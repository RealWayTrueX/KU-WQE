"""The full Hessian of a small network while it trains, and the loss along single eigenvectors.

Network 64-20-20-10 with GELU: 1,930 weights, so the Hessian is a 1930 x 1930 matrix that fits in memory and can be
diagonalized exactly. Loss: cross-entropy on the 1,437 training digits. Trained with SGD and momentum.
Writes data/hess.json: the eigenvalues at eleven moments of training, sampled along the rank axis, and the loss along a
few of the eigenvectors.
"""
import jax
import jax.numpy as jnp
import numpy as np
from jax.flatten_util import ravel_pytree

import common as C

SIZES = (64, 20, 20, 10)
CHECK = [0, 10, 30, 60, 100, 150, 200, 300, 500, 1000, 2000]     # moments of training that are recorded
PICK = [1, 3, 10, 30, 100, 500, 1500, 1900, 1930]                # ranks along which the loss is followed, 1 = steepest
LR, BATCH = 0.1, 64
ALONG = np.linspace(-2.0, 2.0, 25)


def main():
    jax.config.update('jax_enable_x64', True)
    Xtr, ytr, Xte, yte = C.digits()
    Xtr, Xte = Xtr.astype(jnp.float64), Xte.astype(jnp.float64)
    params = jax.tree.map(lambda a: a.astype(jnp.float64), C.init_mlp(jax.random.PRNGKey(1), SIZES))
    w0, unravel = ravel_pytree(params)
    n = w0.size
    print('weights', n)

    def full(w):
        return C.cross_entropy(C.mlp(unravel(w), Xtr, jax.nn.gelu), ytr)

    def batch_loss(w, idx):
        return C.cross_entropy(C.mlp(unravel(w), Xtr[idx], jax.nn.gelu), ytr[idx])

    full, hess = jax.jit(full), jax.jit(jax.hessian(full))
    grad, gfull = jax.jit(jax.grad(batch_loss)), jax.jit(jax.grad(full))
    many = jax.jit(jax.vmap(full))
    rng, w, m = np.random.default_rng(0), w0, jnp.zeros_like(w0)
    ranks = np.unique(np.round(np.r_[np.arange(1, 25), np.logspace(np.log10(25), np.log10(n), 60), n + 1 - np.logspace(0, np.log10(700), 26)]).astype(int))
    js = {'n': int(n), 'steps': CHECK, 'ranks': ranks.tolist(), 'ev': [], 'loss': [], 'acc': [], 'share': [], 'along': [round(float(a), 2) for a in ALONG], 'pick': PICK, 'profiles': {}}
    for t in range(CHECK[-1] + 1):
        if t in CHECK:
            H = np.asarray(hess(w))
            lam, V = np.linalg.eigh((H + H.T) / 2)
            lam, V = lam[::-1], V[:, ::-1]                 # steepest first
            js['ev'].append([float(f'{lam[r - 1]:.3g}') for r in ranks])
            js['loss'].append(float(f'{float(full(w)):.3g}'))
            js['acc'].append(round(float(C.accuracy(C.mlp(unravel(w), Xte, jax.nn.gelu), yte)), 3))
            top = lam[0]
            steep, flat, neg = int((lam > 0.05 * top).sum()), float((abs(lam) < 0.01 * top).mean()), int((lam < -0.01 * top).sum())
            js['share'].append([steep, round(flat, 3), neg])
            g = np.asarray(gfull(w))
            in10 = float((V[:, :10].T @ g) @ (V[:, :10].T @ g) / (g @ g))
            print(f't={t:5d} loss {js["loss"][-1]:.4g} acc {js["acc"][-1]:.3f} top {top:.3f} 10th {lam[9]:.3f} 30th {lam[29]:.4f} min {lam[-1]:.3f} | '
                  f'above 5% of top {steep}, |lam| < 1% of top {flat:.3f}, below -1% of top {neg}, gradient energy in the top 10: {in10:.2f}')
            pts = np.asarray(w)[None, None, :] + ALONG[None, :, None] * V[:, [p - 1 for p in PICK]].T[:, None, :]
            L = np.asarray(many(jnp.asarray(pts.reshape(-1, n)))).reshape(len(PICK), len(ALONG))
            js['profiles'][str(t)] = [[float(f'{v:.4g}') for v in row] for row in L]
            print('   along eigenvectors', PICK, 'loss at distance 2:', ' '.join(f'{row[-1]:.3g}' for row in L), '| curvature', ' '.join(f'{lam[p - 1]:.3g}' for p in PICK))
        g = grad(w, jnp.asarray(rng.integers(0, Xtr.shape[0], BATCH)))
        m = 0.9 * m + g
        w = w - LR * 0.1 * m                       # momentum 0.9, so the effective rate is LR
    C.save('hess.json', js)


if __name__ == '__main__':
    import time
    t = time.time()
    main()
    print(round(time.time() - t, 1), 's')
