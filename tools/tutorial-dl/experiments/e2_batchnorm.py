"""What batch normalization does to the ground under gradient descent (after Santurkar et al., 2018).

A plain ReLU network with nine weight layers is trained twice with the same start and the same batches, once without
and once with batch normalization. At every recorded step we look ahead along the negative gradient and note how much
the loss of the same batch varies over a range of step lengths, and how far the gradient turns. Writes data/bn.json.
"""
import functools

import jax
import jax.numpy as jnp
import numpy as np

import common as C

DEPTH, WIDTH = 8, 64
SIZES = (64,) + (WIDTH,) * DEPTH + (10,)
STEPS, BATCH, SEEDS = 300, 128, 5
LRS = np.logspace(-3, 1, 17)
SHOW = 0.0316                                    # learning rate of the runs in which we look ahead
LOOK = jnp.linspace(0.0, 0.5, 11)[1:]            # step lengths tried when looking ahead


def net(params, scales, x, bn):
    """Batch norm uses the statistics of the current batch; gamma and beta are trained."""
    for (W, b), (g, s) in zip(params[:-1], scales):
        z = x @ W + b
        if bn:
            z = (z - z.mean(0)) / jnp.sqrt(z.var(0) + 1e-5) * g + s
        x = jax.nn.relu(z)
    W, b = params[-1]
    return x @ W + b


def loss_fn(theta, x, y, bn):
    params, scales = theta
    return C.cross_entropy(net(params, scales, x, bn), y)


def run(bn, look, lr, seed, Xtr, ytr):
    key = jax.random.PRNGKey(seed)
    k0, k1 = jax.random.split(key)
    theta = (C.init_mlp(k0, SIZES), [(jnp.ones(WIDTH), jnp.zeros(WIDTH)) for _ in range(DEPTH)])
    vg = jax.value_and_grad(functools.partial(loss_fn, bn=bn))

    def step(carry, _):
        theta, key = carry
        key, sub = jax.random.split(key)
        idx = jax.random.randint(sub, (BATCH,), 0, Xtr.shape[0])
        x, y = Xtr[idx], ytr[idx]
        l, g = vg(theta, x, y)
        if not look:
            return (jax.tree.map(lambda p, gi: p - lr * gi, theta, g), key), l

        def ahead(h):
            t2 = jax.tree.map(lambda p, gi: p - h * gi, theta, g)
            l2, g2 = vg(t2, x, y)
            num = sum(jnp.vdot(a, b) for a, b in zip(jax.tree.leaves(g), jax.tree.leaves(g2)))
            na = jnp.sqrt(sum(jnp.vdot(a, a) for a in jax.tree.leaves(g)))
            nb = jnp.sqrt(sum(jnp.vdot(b, b) for b in jax.tree.leaves(g2)))
            return l2, num / (na * nb + 1e-12)
        ls, cs = jax.vmap(ahead)(LOOK)
        theta = jax.tree.map(lambda p, gi: p - lr * gi, theta, g)
        return (theta, key), (l, ls, cs)

    (theta, _), rec = jax.lax.scan(step, (theta, k1), None, length=STEPS)
    return loss_fn(theta, Xtr, ytr, bn), rec


def export(res, every=3):
    g3 = lambda v: [float(f'{min(x, 1e6):.3g}') if np.isfinite(x) else 1e6 for x in v]
    js = {'lr': g3(LRS), 'bandLr': SHOW, 'look': float(LOOK[-1]), 'steps': list(range(0, STEPS, every))}
    for bn, (final, l, ls, cs) in res.items():
        fin = np.where(np.isfinite(final), final, np.inf)
        path = np.concatenate([l[:, :, None], ls], axis=2)                   # seeds x steps x step lengths, 0 included
        med = lambda a: g3(np.median(a, axis=0)[::every])
        j = js['bn' if bn else 'plain'] = {'final': g3(np.median(fin, 1)), 'lo': g3(fin.min(1)), 'hi': g3(fin.max(1)), 'loss': med(l),
                                           'min': med(path.min(2)), 'max': med(path.max(2)), 'cos': med(cs[:, :, 1])}
        print('bn' if bn else 'plain', 'step/loss/min/max/cos(0.1)')
        for t in range(0, len(j['loss']), 8):
            print('   ', js['steps'][t], j['loss'][t], j['min'][t], j['max'][t], j['cos'][t])
    C.save('bn.json', js)


if __name__ == '__main__':
    import time
    Xtr, ytr, Xte, yte = C.digits()
    res = {}
    for bn in (False, True):
        t = time.time()
        f = jax.vmap(jax.vmap(functools.partial(run, bn, False), in_axes=(None, 0, None, None)), in_axes=(0, None, None, None))
        final = np.asarray(jax.jit(f)(jnp.asarray(LRS, jnp.float32), jnp.arange(SEEDS), Xtr, ytr)[0])
        _, rec = jax.jit(jax.vmap(functools.partial(run, bn, True, SHOW), in_axes=(0, None, None)))(jnp.arange(SEEDS), Xtr, ytr)
        res[bn] = (final, *map(np.asarray, rec))
        med = np.median(np.where(np.isfinite(final), final, np.inf), axis=1)
        print('BN' if bn else 'plain', round(time.time() - t, 1), 's')
        print('  final loss by lr', ' '.join(f'{lr:.3g}:{m:.3g}' for lr, m in zip(LRS, med)), flush=True)
    export(res)
