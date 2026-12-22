"""Full-batch gradient descent and the edge of stability (after Cohen et al., 2021).

Network 64-40-40-40-10 with tanh (6,290 weights), squared error on 500 digits. The labels of 30% of them are replaced by
random ones, so that there is something left to learn for thousands of steps. We record the training loss and the
sharpness, the largest eigenvalue of the full Hessian (found by power iteration), first for three fixed step sizes, and
then for one run in which the step size is halved twice. Writes data/edge.json.
"""
import functools

import jax
import jax.numpy as jnp
import numpy as np
from jax.flatten_util import ravel_pytree

import common as C

SIZES, N, NOISE, GAIN = (64, 40, 40, 40, 10), 500, 0.3, 0.5
ETAS = [0.4, 0.2, 0.1]
STAIR = [(0.4, 900), (0.2, 1500), (0.1, 5100)]
STEPS, EVERY = 6000, 10


def setup():
    Xtr, ytr, _, _ = C.digits()
    X, y, r = Xtr[:N], np.asarray(ytr[:N]).copy(), np.random.default_rng(5)
    k = r.permutation(N)[:int(NOISE * N)]
    y[k] = r.integers(0, 10, len(k))
    Y = jax.nn.one_hot(jnp.asarray(y), 10)
    w0, unravel = ravel_pytree(C.init_mlp(jax.random.PRNGKey(3), SIZES, gain=GAIN))

    def loss(w):
        return 0.5 * jnp.mean(jnp.sum((C.mlp(unravel(w), X, jnp.tanh) - Y) ** 2, axis=1))
    return w0, loss


def make(loss):
    g = jax.grad(loss)

    def hvp(w, v):
        return jax.jvp(g, (w,), (v,))[1]

    def sharp(w, v):
        def it(v, _):
            u = hvp(w, v)
            return u / (jnp.linalg.norm(u) + 1e-30), None
        v, _ = jax.lax.scan(it, v, None, length=30)   # warm start: v comes from the previous measurement
        return jnp.vdot(v, hvp(w, v)), v

    @functools.partial(jax.jit, static_argnums=2)
    def run(eta, start, steps):
        def block(carry, _):
            w, v = carry
            lam, v = sharp(w, v)

            def step(w, _):
                return w - eta * g(w), loss(w)
            w, ls = jax.lax.scan(step, w, None, length=EVERY)
            return (w, v), (lam, ls)
        end, (lam, ls) = jax.lax.scan(block, start, None, length=steps // EVERY)
        return end, lam, ls.reshape(-1)
    return run


if __name__ == '__main__':
    import time
    w0, loss = setup()
    run = make(loss)
    v0 = jax.random.normal(jax.random.PRNGKey(9), w0.shape)
    begin = (w0, v0 / jnp.linalg.norm(v0))
    g3 = lambda v: [float(f'{x:.3g}') for x in v]
    js = {'every': 30, 'n': int(w0.size), 'runs': []}

    def thin(lam, ls):
        """One record every 30 steps; of the loss we keep the smallest and the largest value inside the 30 steps."""
        lam, ls = np.asarray(lam), np.asarray(ls)
        L = ls[:len(ls) // 30 * 30].reshape(-1, 30)
        return {'sharp': g3(lam[::3][:len(L)]), 'lo': g3(L.min(1)), 'hi': g3(L.max(1))}
    for eta in ETAS:
        t = time.time()
        _, lam, ls = run(eta, begin, STEPS)
        r = thin(lam, ls)
        s = np.asarray(lam)
        up = np.mean(np.diff(np.asarray(ls)[-1000:]) > 0)
        cross = int(np.argmax(s > 2 / eta)) * EVERY if (s > 2 / eta).any() else None
        js['runs'].append({'eta': eta, 'cross': cross, **r})
        print(f'eta {eta}: limit {2 / eta:.2f}, first above it at step {cross}, mean sharpness over the last 1000 steps {s[-100:].mean():.3f}, loss {float(ls[-1]):.4g}, share of steps with rising loss at the end {up:.2f}, {time.time() - t:.0f} s')
        print('   sharp', ' '.join(f'{v:.3g}' for v in r['sharp'][::20]))
        print('   loss ', ' '.join(f'{v:.3g}' for v in r['hi'][::20]), flush=True)
    state, parts = begin, []
    for eta, n in STAIR:
        t = time.time()
        state, lam, ls = run(eta, state, n)
        parts.append({'eta': eta, 'steps': n, **thin(lam, ls)})
        s = np.asarray(lam)
        print(f'staircase {eta}: limit {2 / eta:.2f}, reached after {int(np.argmax(s > 2 / eta)) * EVERY if (s > 2 / eta).any() else None} steps, end {s[-1]:.3g}, loss {float(ls[-1]):.4g}, {time.time() - t:.0f} s')
        print('   sharp', ' '.join(f'{v:.3g}' for v in parts[-1]['sharp'][::20]), flush=True)
    js['stair'] = parts
    C.save('edge.json', js)
