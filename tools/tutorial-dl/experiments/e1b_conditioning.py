"""Tune once, then make the problem worse.

The digits are whitened, so every input direction has variance 1, and then stretched by a random rotation of
diag(1 ... 1/kappa). The network can undo the stretch exactly, so the task is no harder in principle; only the
conditioning changes. Each optimizer keeps the learning rate that was best at kappa = 1. Writes data/cond.json.

    python3 e1b_conditioning.py          # the whole table
    python3 e1b_conditioning.py long     # adds the hardest problem again with the same learning rates and 1,200 steps
"""
import functools
import json
import sys

import jax
import jax.numpy as jnp
import numpy as np

import common as C
import e1_optimizers as E1

KAPPA = [1, 3, 10, 30, 100, 300, 1000]
LRS = {'sgd': np.logspace(-2.5, 0.5, 13), 'adam': np.logspace(-4, -1, 13), 'soap': np.logspace(-3.5, -1.5, 9), 'muon': np.logspace(-3, 0, 13)}


def whitened():
    Xtr, ytr, Xte, yte = C.digits()
    cov = np.cov(np.asarray(Xtr).T)
    lam, Q = np.linalg.eigh(cov)
    keep = lam > 1e-3 * lam[-1]                      # drop the pixels that are (almost) always blank
    W = Q[:, keep] / np.sqrt(lam[keep])
    return (np.asarray(Xtr) @ W).astype(np.float32), ytr, (np.asarray(Xte) @ W).astype(np.float32), yte


def stretch(X, kappa, seed=0):
    d = X.shape[1]
    Q, _ = np.linalg.qr(np.random.default_rng(seed).normal(size=(d, d)))
    return jnp.asarray(X @ (Q * np.logspace(0, -np.log10(kappa), d)) @ Q.T, jnp.float32)


def longer(steps=1200):
    Xtr, ytr, Xte, yte = whitened()
    E1.SIZES = (Xtr.shape[1], 64, 64, 64, 10)
    js = json.loads((C.OUT / 'cond.json').read_text(encoding='utf-8'))
    A, B, js['long'] = stretch(Xtr, KAPPA[-1]), stretch(Xte, KAPPA[-1]), {'steps': steps}
    for name in E1.OPT:
        lr = LRS[name][int(np.argmin(abs(LRS[name] - js[name]['lr'])))]
        f = jax.jit(jax.vmap(lambda s: E1.run(name, jnp.float32(lr), s, A, ytr, B, yte, steps=steps)[0]))
        js['long'][name] = float(f'{float(np.median(f(jnp.arange(5)))):.3g}')
        print(name, 'learning rate', round(float(lr), 4), 'loss at kappa', KAPPA[-1], 'after', steps, 'steps:', js['long'][name], flush=True)
    C.save('cond.json', js)


if __name__ == '__main__' and sys.argv[1:] == ['long']:
    longer()
elif __name__ == '__main__':
    import time
    Xtr, ytr, Xte, yte = whitened()
    d = Xtr.shape[1]
    E1.SIZES = (d, 64, 64, 64, 10)
    print('input dimensions kept', d)
    res = {}
    for name in E1.OPT:
        t = time.time()
        f = functools.partial(E1.run, name)
        f = jax.jit(jax.vmap(jax.vmap(f, in_axes=(None, 0, None, None, None, None)), in_axes=(0, None, None, None, None, None)))
        lrs, seeds = jnp.asarray(LRS[name], jnp.float32), jnp.arange(5)
        table = []
        for kap in KAPPA:
            loss, acc, _ = f(lrs, seeds, stretch(Xtr, kap), ytr, stretch(Xte, kap), yte)
            table.append(np.minimum(np.where(np.isfinite(loss), loss, np.inf), 1e6))
        full = np.array(table)                       # kappa x learning rate x seed
        table = np.median(full, axis=2)
        k = int(np.argmin(table[0]))
        g3 = lambda v: [float(f'{x:.3g}') for x in v]
        res[name] = {'lr': float(f'{LRS[name][k]:.3g}'), 'fixed': g3(table[:, k]), 'lo': g3(full[:, k].min(1)), 'hi': g3(full[:, k].max(1)),
                     'tuned': g3(table.min(1)), 'tunedLr': g3(LRS[name][table.argmin(1)])}
        print(f'{name:5s} {time.time() - t:5.1f}s best lr at kappa=1: {LRS[name][k]:.3g}')
        print('   fixed lr  ', ' '.join(f'{v:.3g}' for v in table[:, k]))
        print('   retuned   ', ' '.join(f'{v:.3g}' for v in table.min(1)), '  at', ' '.join(f'{LRS[name][j]:.2g}' for j in table.argmin(1)))
    C.save('cond.json', {'kappa': KAPPA, 'dim': d, **res})
