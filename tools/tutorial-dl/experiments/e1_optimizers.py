"""Learning-rate sweep for four optimizers on the same small network.

One network (64-64-64-64-10, ReLU, 13,130 weights), one budget, five seeds. Each optimizer is run on its own grid of
learning rates. The question is how far the learning rate may be off before training suffers. Writes data/lr.json.
"""
import functools

import jax
import jax.numpy as jnp
import numpy as np

import common as C

SIZES = (64, 64, 64, 64, 10)
STEPS, BATCH, SEEDS = 300, 128, 5
OPT = {'sgd': C.sgd_momentum(), 'adam': C.adam(), 'soap': C.soap(), 'muon': C.muon()}
GRID = {'sgd': np.logspace(-4, 1, 21), 'adam': np.logspace(-5, 0, 21), 'soap': np.logspace(-5, 0, 21), 'muon': np.logspace(-4, 1, 21)}
VEC_LR = 1e-3                                   # learning rate of the biases under Muon, which are left to Adam


def loss_fn(p, x, y):
    return C.cross_entropy(C.mlp(p, x), y)


def run(name, lr, seed, Xtr, ytr, Xte, yte, steps=STEPS):
    init, update = OPT[name]
    key = jax.random.PRNGKey(seed)
    k0, k1 = jax.random.split(key)
    params = C.init_mlp(k0, SIZES)
    leaves, tree = jax.tree.flatten(params)
    states = [init(p) for p in leaves]

    def step(carry, t):
        leaves, states, key = carry
        key, sub = jax.random.split(key)
        idx = jax.random.randint(sub, (BATCH,), 0, Xtr.shape[0])
        l, g = jax.value_and_grad(loss_fn)(jax.tree.unflatten(tree, leaves), Xtr[idx], ytr[idx])
        g = jax.tree.leaves(g)
        decay = 1 - t / steps                     # linear decay to zero, the same for everybody
        new_l, new_s = [], []
        for p, gi, s in zip(leaves, g, states):
            d, s2 = update(gi, s, t + 1.0)
            r = VEC_LR if (name == 'muon' and p.ndim != 2) else lr
            new_l.append(p - r * decay * d)
            new_s.append(s2)
        return (new_l, new_s, key), l

    (leaves, _, _), curve = jax.lax.scan(step, (leaves, states, k1), jnp.arange(steps, dtype=jnp.float32))
    p = jax.tree.unflatten(tree, leaves)
    return loss_fn(p, Xtr, ytr), C.accuracy(C.mlp(p, Xte), yte), curve


def sweep(name, data):
    f = functools.partial(run, name)
    f = jax.vmap(jax.vmap(f, in_axes=(None, 0, None, None, None, None)), in_axes=(0, None, None, None, None, None))
    lrs, seeds = jnp.asarray(GRID[name], jnp.float32), jnp.arange(SEEDS)
    return [np.asarray(a) for a in jax.jit(f)(lrs, seeds, *data)]


if __name__ == '__main__':
    import time
    data, out = C.digits(), {}
    for name in OPT:
        t = time.time()
        loss, acc, curve = sweep(name, data)
        out[name] = (loss, acc, curve)
        med = np.nanmedian(np.where(np.isfinite(loss), loss, np.inf), axis=1)
        k = int(np.argmin(med))
        print(f'{name:5s} {time.time() - t:6.1f}s  best lr {GRID[name][k]:.2e}  loss {med[k]:.5f}  test acc {np.median(acc[k]):.4f}')
        print('      ' + ' '.join(f'{v:.3g}' for v in med))
    js = {}
    for name, (loss, acc, curve) in out.items():
        loss = np.where(np.isfinite(loss), loss, np.inf)
        q = np.quantile(np.minimum(loss, 1e6), [0.0, 0.5, 1.0], axis=1, method='nearest')
        js[name] = {'lr': [float(f'{v:.3g}') for v in GRID[name]], **{k: [float(f'{v:.3g}') for v in r] for k, r in zip(('lo', 'med', 'hi'), q)}}
    C.save('lr.json', js)
