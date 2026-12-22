"""Grokking on modular addition, and how weight decay sets its clock (after Power et al., 2022, and Nanda et al., 2023).

Task: (a + b) mod P. A pair and its mirror image (b, a) count as one problem and are always on the same side of the
split, because the network cannot tell them apart; otherwise almost half of the test set would leak from training.
Network: one embedding per number, the two embeddings are added, one hidden ReLU layer, one output layer. It is trained
on the whole training set with AdamW. Everything runs in double precision: once the training loss is below about 1e-7, the
softmax in single precision returns mostly rounding error, and Adam turns that into large random steps.

    python3 e6_grokking.py curves     # four weight decays, everything recorded       -> data/grok.json
    python3 e6_grokking.py delay      # when memorized, when understood, 3 seeds each -> data/delay.json
"""
import base64
import functools
import sys
import time

import jax
import jax.numpy as jnp
import numpy as np

import common as C

jax.config.update('jax_enable_x64', True)
P, D, H = 47, 64, 128
FRAC, LR, B1, B2 = 0.70, 1e-3, 0.9, 0.98
A, B = np.triu_indices(P)                       # all pairs with a <= b: 1,128 problems
Y = (A + B) % P


def split(seed=0):
    order = np.random.default_rng(seed).permutation(len(A))
    n = int(FRAC * len(A))
    return np.sort(order[:n]), np.sort(order[n:])


TRAIN, TEST = split()


def init(key):
    k = jax.random.split(key, 3)
    return {'E': jax.random.normal(k[0], (P, D)) / np.sqrt(D), 'W': jax.random.normal(k[1], (D, H)) / np.sqrt(D),
            'b': jnp.zeros(H), 'U': jax.random.normal(k[2], (H, P)) / np.sqrt(H)}


def net(p, a, b):
    return jax.nn.relu((p['E'][a] + p['E'][b]) @ p['W'] + p['b']) @ p['U']


def loss_fn(p, ids):
    lp = jax.nn.log_softmax(net(p, A[ids], B[ids]))
    return -jnp.mean(jnp.take_along_axis(lp, Y[ids][:, None], 1))


def right(p, ids):
    return jnp.argmax(net(p, A[ids], B[ids]), 1) == Y[ids]


def adamw(carry, _, wd):
    p, m, v, t = carry
    g = jax.grad(loss_fn)(p, TRAIN)
    t = t + 1
    m = jax.tree.map(lambda m, g: B1 * m + (1 - B1) * g, m, g)
    v = jax.tree.map(lambda v, g: B2 * v + (1 - B2) * g * g, v, g)
    c1, c2 = 1 - B1 ** t, 1 - B2 ** t
    p = jax.tree.map(lambda p, m, v: p - LR * ((m / c1) / (jnp.sqrt(v / c2) + 1e-8) + wd * p), p, m, v)
    return (p, m, v, t), None


def start(seed):
    p = init(jax.random.PRNGKey(seed))
    zero = jax.tree.map(jnp.zeros_like, p)
    return (p, zero, zero, jnp.float64(0.0))


def norm(p):
    return jnp.sqrt(sum(jnp.vdot(v, v) for v in jax.tree.leaves(p)))


# ---------------------------------------------------------------- 1. the movie
def curves(wds=(0.0, 0.1, 0.3, 1.0), last=30000, per_decade=13, seed=1):
    k = int(np.ceil(per_decade * np.log10(last / 10)))
    steps = np.r_[0, np.unique(np.round(np.logspace(1, np.log10(last), k + 1)).astype(int))]
    record = jax.jit(lambda p: {'ok': right(p, np.arange(len(A))), 'train_loss': loss_fn(p, TRAIN), 'test_loss': loss_fn(p, TEST), 'norm': norm(p), 'E': p['E']})
    out = {'P': P, 'steps': steps.tolist(), 'train': pack(np.isin(np.arange(len(A)), TRAIN)), 'runs': []}
    keep = {}
    for wd in wds:
        t0 = time.time()
        walk = {}
        carry, rec = start(seed), []
        for i, s in enumerate(steps):
            if i:
                n = int(s - steps[i - 1])
                if n not in walk:
                    walk[n] = jax.jit(lambda c, n=n: jax.lax.scan(functools.partial(adamw, wd=wd), c, None, length=n)[0])
                carry = walk[n](carry)
            rec.append(jax.tree.map(np.asarray, record(carry[0])))
        ok = np.array([r['ok'] for r in rec])
        tr, te = ok[:, TRAIN].mean(1), ok[:, TEST].mean(1)
        E = np.array([r['E'] for r in rec])
        F = np.abs(np.fft.rfft(E, axis=1)) ** 2                 # frames x frequencies x D
        power = F[:, 1:].sum(2)
        power = power / power.sum(1, keepdims=True)
        keep[wd] = E
        out['runs'].append({'wd': wd, 'ok': [pack(o) for o in ok], 'tr': rnd(tr), 'te': rnd(te), 'ltr': sig([r['train_loss'] for r in rec]),
                            'lte': sig([r['test_loss'] for r in rec]), 'norm': sig([r['norm'] for r in rec]), 'top5': rnd(np.sort(power, 1)[:, -5:].sum(1))})
        mem = steps[np.argmax(tr > 0.99)] if (tr > 0.99).any() else None
        gen = steps[np.argmax(te > 0.95)] if (te > 0.95).any() else None
        top5 = np.sort(power, 1)[:, -5:].sum(1)
        print(f'wd {wd}: {time.time() - t0:.0f} s, memorized {mem}, test > 0.95 at {gen}, final test {te[-1]:.3f}, '
              f'norm {rec[0]["norm"]:.1f} -> max {max(r["norm"] for r in rec):.1f} -> {rec[-1]["norm"]:.1f}, share of the five strongest frequencies {top5[0]:.2f} -> {top5[-1]:.2f}')
        print('   step ', ' '.join(str(s) for s in steps[::3]))
        print('   test ', ' '.join(f'{v:.2f}' for v in te[::3]))
        print('   top5 ', ' '.join(f'{v:.2f}' for v in top5[::3]))
        print('   ltest', ' '.join(f'{r["test_loss"]:.3g}' for r in rec[::3]), flush=True)
    # The numbers on the plane of the strongest frequency of the finished network, for the run with decay 1
    E = keep[1.0]
    F = np.fft.rfft(E[-1], axis=0)
    freq = int(1 + np.argmax((np.abs(F[1:]) ** 2).sum(1)))
    ang = 2 * np.pi * freq * np.arange(P) / P
    basis, _ = np.linalg.qr(np.stack([np.cos(ang) @ E[-1], np.sin(ang) @ E[-1]], 1))
    ring = E @ basis                                              # frames x P x 2
    ring = ring / np.abs(ring[-1]).max()
    out['ring'] = {'wd': 1.0, 'freq': freq, 'xy': [[rnd(q, 2) for q in fr] for fr in ring]}
    print('strongest frequency', freq, 'share of its plane in the final embedding', round(float((ring[-1] ** 2).sum() * np.abs(E[-1] @ basis).max() ** 2 / (E[-1] ** 2).sum()), 3))
    C.save('grok.json', out)


def pack(bits):
    return base64.b64encode(np.packbits(np.asarray(bits, bool)).tobytes()).decode()


def rnd(v, d=3):
    return [round(float(x), d) for x in v]


def sig(v, d=3):
    return [float(f'{float(x):.{d}g}') for x in v]


# ---------------------------------------------------------------- 2. the clock
def delay(wds=(1.0, 0.3, 3.0, 0.1, 0.5, 2.0, 5.0, 0.2, 10.0), seeds=(1, 2, 3), every=50):
    @jax.jit
    def run(wd, seed, limit):
        def cond(s):
            carry, mem, gen, *_ = s
            return (gen < 0) & (carry[3] < limit)

        def body(s):
            carry, mem, gen, nm, ng = s
            carry = jax.lax.scan(functools.partial(adamw, wd=wd), carry, None, length=every)[0]
            tr, te, t = right(carry[0], TRAIN).mean(), right(carry[0], TEST).mean(), carry[3]
            first = (mem < 0) & (tr > 0.99)
            done = (gen < 0) & (te > 0.95)
            r = norm(carry[0])
            return carry, jnp.where(first, t, mem), jnp.where(done, t, gen), jnp.where(first, r, nm), jnp.where(done, r, ng)
        s = jax.lax.while_loop(cond, body, (start(seed), -1.0, -1.0, 0.0, 0.0))
        return s[1:]
    rows, limit = [], lambda wd: 40000 if wd < 0.3 else 20000        # give up after so many steps
    for wd in wds:
        t0, got = time.time(), []
        for sd in seeds:
            got.append([float(q) for q in run(jnp.float64(wd), sd, float(limit(wd)))])
        rows.append({'wd': wd, 'limit': limit(wd), 'mem': [int(g[0]) for g in got], 'gen': [int(g[1]) for g in got], 'nmem': sig([g[2] for g in got]), 'ngen': sig([g[3] for g in got])})
        print(f'wd {wd}: memorized {rows[-1]["mem"]}, understood {rows[-1]["gen"]}, norm {rows[-1]["nmem"]} -> {rows[-1]["ngen"]}, {time.time() - t0:.0f} s', flush=True)
        C.save('delay.json', {'rows': sorted(rows, key=lambda r: r['wd'])})


if __name__ == '__main__':
    {'curves': curves, 'delay': delay}[sys.argv[1]]()
