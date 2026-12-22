"""Two-dimensional slices through the loss of a deep network (after Li et al., 2018).

Three networks with the same depth and width: plain layers, layers with a skip connection around every pair, and the
same with batch normalization. Each is trained, and the loss is then evaluated on a plane through the trained weights.
The two directions are random and rescaled neuron by neuron ("filter normalization"), so the pictures are comparable.
Writes data/slice.json.
"""
import functools

import jax
import jax.numpy as jnp
import numpy as np

import common as C

WIDTH, BLOCKS = 48, 14                            # 14 blocks of two layers = 28 hidden layers
STEPS, BATCH = 1200, 128
KINDS = {'plain': (False, False), 'skip': (True, False), 'skipbn': (True, True)}


def init(key):
    ks = jax.random.split(key, 2 * BLOCKS + 2)
    he = lambda k, a, b, g=2.0: jax.random.normal(k, (a, b)) * jnp.sqrt(g / a)
    return {'in': (he(ks[0], 64, WIDTH), jnp.zeros(WIDTH)),
            'W': jnp.stack([he(k, WIDTH, WIDTH) for k in ks[1:-1]]), 'b': jnp.zeros((2 * BLOCKS, WIDTH)),
            'g': jnp.ones((2 * BLOCKS, WIDTH)),
            'out': (he(ks[-1], WIDTH, 10, 1.0), jnp.zeros(10))}


def net(p, x, skip, bn):
    def norm(z, g):
        return (z - z.mean(0)) / jnp.sqrt(z.var(0) + 1e-5) * g if bn else z
    h = jax.nn.relu(x @ p['in'][0] + p['in'][1])
    scale = 1.0 if (bn or not skip) else 1 / np.sqrt(BLOCKS)       # keeps the residual sum bounded without normalization
    for k in range(BLOCKS):
        i, j = 2 * k, 2 * k + 1
        z = jax.nn.relu(norm(h @ p['W'][i] + p['b'][i], p['g'][i]))
        z = norm(z @ p['W'][j] + p['b'][j], p['g'][j])
        h = jax.nn.relu(h + scale * z) if skip else jax.nn.relu(z)
    return h @ p['out'][0] + p['out'][1]


def loss_fn(p, x, y, skip, bn):
    return C.cross_entropy(net(p, x, skip, bn), y)


def train(kind, seed, X, y, lr=1e-3):
    skip, bn = KINDS[kind]
    key = jax.random.PRNGKey(seed)
    k0, k1 = jax.random.split(key)
    p = init(k0)
    f = functools.partial(loss_fn, skip=skip, bn=bn)
    m = jax.tree.map(jnp.zeros_like, p)
    v = jax.tree.map(jnp.zeros_like, p)

    def step(c, t):
        p, m, v, key = c
        key, s = jax.random.split(key)
        i = jax.random.randint(s, (BATCH,), 0, X.shape[0])
        l, g = jax.value_and_grad(f)(p, X[i], y[i])
        m = jax.tree.map(lambda m, g: .9 * m + .1 * g, m, g)
        v = jax.tree.map(lambda v, g: .999 * v + .001 * g * g, v, g)
        r = lr * (1 - t / STEPS)
        p = jax.tree.map(lambda p, m, v: p - r * (m / (1 - .9 ** (t + 1))) / (jnp.sqrt(v / (1 - .999 ** (t + 1))) + 1e-8), p, m, v)
        return (p, m, v, key), l
    (p, _, _, _), ls = jax.lax.scan(step, (p, m, v, k1), jnp.arange(STEPS, dtype=jnp.float32))
    return p, ls


def direction(p, seed):
    """Gaussian direction, rescaled so that the weights into every neuron have the length they have in p."""
    leaves, tree = jax.tree.flatten(p)
    keys = jax.random.split(jax.random.PRNGKey(seed), len(leaves))
    out = []
    for k, w in zip(keys, leaves):
        if w.ndim >= 2 and w.shape[-1] != 1 and w.shape[-2] >= 10 and not (w.ndim == 2 and w.shape[0] == 2 * BLOCKS):
            d = jax.random.normal(k, w.shape)
            out.append(d * jnp.linalg.norm(w, axis=-2, keepdims=True) / (jnp.linalg.norm(d, axis=-2, keepdims=True) + 1e-9))
        else:
            out.append(jnp.zeros_like(w))          # biases and normalization scales stay put, as in the paper
    return jax.tree.unflatten(tree, out)


def surface(kind, p, X, y, n=41, r=1.0, seeds=(11, 12)):
    skip, bn = KINDS[kind]
    d1, d2 = direction(p, seeds[0]), direction(p, seeds[1])
    ax = jnp.linspace(-r, r, n)

    def at(a, b):
        return loss_fn(jax.tree.map(lambda w, u, v: w + a * u + b * v, p, d1, d2), X, y, skip, bn)
    return np.asarray(jax.jit(lambda: jax.lax.map(lambda a: jax.vmap(lambda b: at(a, b))(ax), ax))())


if __name__ == '__main__':
    import time
    Xtr, ytr, Xte, yte = C.digits()
    out, meta = {}, {}
    for kind in KINDS:
        t = time.time()
        p, ls = jax.jit(functools.partial(train, kind))(0, Xtr, ytr)
        skip, bn = KINDS[kind]
        final = float(loss_fn(p, Xtr, ytr, skip, bn))
        S = surface(kind, p, Xtr[:512], ytr[:512])
        out[kind] = S
        meta[kind] = {'loss': float(f'{final:.3g}'), 'acc': round(float(C.accuracy(net(p, Xte, skip, bn), yte)), 3)}
        q = np.quantile(S, [0, .1, .25, .5, .75, .9, 1])
        print(f'{kind:7s} {time.time() - t:5.1f}s train loss {final:.4g} test acc {float(C.accuracy(net(p, Xte, skip, bn), yte)):.3f} first losses {float(ls[:20].mean()):.2f} | surface quantiles', ' '.join(f'{v:.3g}' for v in q))
    np.savez('/tmp/e3.npz', **out)
    js = {'r': 1.0, 'n': 41}
    for kind, S in out.items():
        js[kind] = {'z': [float(f'{v:.3g}') for v in np.minimum(S, 1e4).ravel()], **meta[kind]}
    C.save('slice.json', js)
