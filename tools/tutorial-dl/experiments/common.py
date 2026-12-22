"""Shared pieces of the small experiments behind part 2 of the tutorial.

Everything runs on a laptop CPU in a few minutes. The "guinea pig" is a small fully connected network on the 1,797
handwritten digits (8x8 pixels) that ship with scikit-learn, so nothing has to be downloaded.
"""
import json
import pathlib

import jax
import jax.numpy as jnp
import numpy as np
from sklearn.datasets import load_digits

OUT = pathlib.Path(__file__).resolve().parents[1] / 'data'


def digits(n_test=360, seed=0):
    X, y = load_digits(return_X_y=True)
    X = (X / 16.0).astype(np.float32)
    order = np.random.default_rng(seed).permutation(len(X))
    X, y = X[order], y[order]
    mu = X[n_test:].mean(0)
    X = X - mu                                   # centred with the training mean
    return (jnp.asarray(X[n_test:]), jnp.asarray(y[n_test:]), jnp.asarray(X[:n_test]), jnp.asarray(y[:n_test]))


def init_mlp(key, sizes, gain=2.0):
    """He initialization (gain 2) for hidden layers, small weights for the output layer."""
    params = []
    for k, (a, b) in enumerate(zip(sizes[:-1], sizes[1:])):
        key, sub = jax.random.split(key)
        g = gain if k < len(sizes) - 2 else 1.0
        params.append((jax.random.normal(sub, (a, b)) * jnp.sqrt(g / a), jnp.zeros(b)))
    return params


def mlp(params, x, phi=jax.nn.relu):
    for W, b in params[:-1]:
        x = phi(x @ W + b)
    W, b = params[-1]
    return x @ W + b


def cross_entropy(logits, y):
    return -jnp.mean(jnp.take_along_axis(jax.nn.log_softmax(logits), y[:, None], axis=1))


def accuracy(logits, y):
    return jnp.mean(jnp.argmax(logits, axis=-1) == y)


# ---------------------------------------------------------------- optimizers, one leaf at a time
# Each optimizer is (init, update); update returns the direction that is multiplied by the learning rate.

def sgd_momentum(beta=0.9):
    def init(p):
        return {'m': jnp.zeros_like(p)}

    def update(g, s, t):
        m = beta * s['m'] + g
        return m, {'m': m}
    return init, update


def adam(b1=0.9, b2=0.999, eps=1e-8):
    def init(p):
        return {'m': jnp.zeros_like(p), 'v': jnp.zeros_like(p)}

    def update(g, s, t):
        m = b1 * s['m'] + (1 - b1) * g
        v = b2 * s['v'] + (1 - b2) * g * g
        return (m / (1 - b1 ** t)) / (jnp.sqrt(v / (1 - b2 ** t)) + eps), {'m': m, 'v': v}
    return init, update


def soap(b1=0.95, b2=0.95, eps=1e-8):
    """Adam in the eigenbasis of the running averages of G G^T and G^T G (Vyas et al., 2024).

    As in the authors' code, the first gradient only sets up the basis, and every later step is projected on the basis
    of the gradients before it. The basis is refreshed at every step here; the paper does it every few steps to save time.
    Vectors (biases) fall back to Adam.
    """
    a_init, a_update = adam(b1, b2, eps)

    def init(p):
        s = a_init(p)
        if p.ndim == 2:
            s['L'], s['R'] = jnp.zeros((p.shape[0],) * 2), jnp.zeros((p.shape[1],) * 2)
            s['QL'], s['QR'] = jnp.eye(p.shape[0]), jnp.eye(p.shape[1])
        return s

    def update(g, s, t):
        if g.ndim != 2:
            return a_update(g, s, t)
        live = (t > 1).astype(g.dtype)               # 0 at the first step: no movement, only statistics
        QL, QR, k = s['QL'], s['QR'], jnp.maximum(t - 1, 1.0)
        m = (b1 * s['m'] + (1 - b1) * g) * live
        gr, mr = QL.T @ g @ QR, QL.T @ m @ QR
        v = (b2 * s['v'] + (1 - b2) * gr * gr) * live
        d = (mr / (1 - b1 ** k)) / (jnp.sqrt(v / (1 - b2 ** k)) + eps)
        L = b2 * s['L'] + (1 - b2) * g @ g.T
        R = b2 * s['R'] + (1 - b2) * g.T @ g
        out = {'m': m, 'v': v, 'L': L, 'R': R, 'QL': jnp.linalg.eigh(L)[1], 'QR': jnp.linalg.eigh(R)[1]}
        return live * (QL @ d @ QR.T), out
    return init, update


def newton_schulz(M, steps=5):
    """Jordan's quintic: pushes every singular value of M towards 1 without an SVD."""
    transpose = M.shape[0] > M.shape[1]
    X = M.T if transpose else M
    X = X / (jnp.linalg.norm(X) + 1e-7)
    for _ in range(steps):
        A = X @ X.T
        X = 3.4445 * X - 4.7750 * A @ X + 2.0315 * A @ A @ X
    return X.T if transpose else X


def muon(beta=0.95, steps=5, adam_lr_ratio=None):
    """Muon with Nesterov momentum (Jordan et al., 2024); vectors use Adam."""
    a_init, a_update = adam()

    def init(p):
        return {'m': jnp.zeros_like(p)} if p.ndim == 2 else a_init(p)

    def update(g, s, t):
        if g.ndim != 2:
            return a_update(g, s, t)
        m = beta * s['m'] + g
        return newton_schulz(g + beta * m, steps), {'m': m}
    return init, update


def save(name, obj):
    OUT.mkdir(exist_ok=True)
    (OUT / name).write_text(json.dumps(obj, separators=(',', ':')), encoding='utf-8')
    print(f'saved {name}: {(OUT / name).stat().st_size / 1024:.1f} kB')
