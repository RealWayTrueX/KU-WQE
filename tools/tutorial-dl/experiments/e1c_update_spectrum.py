"""How unequal are the directions inside one update? The singular values of a real momentum matrix.

The network of e1 is trained with Adam for a while. Then we take the 64 x 64 weight matrix in the middle, form the
updates that the four optimizers would make from the same gradients, and compare their singular values.
Writes data/update.json.
"""
import jax
import jax.numpy as jnp
import numpy as np

import common as C
import e1_optimizers as E1

STEPS, LAYER, LR = 120, 2, 3e-3          # leaf 2 is the second weight matrix, 64 x 64


def main():
    Xtr, ytr, _, _ = C.digits()
    key = jax.random.PRNGKey(0)
    k0, key = jax.random.split(key)
    leaves, tree = jax.tree.flatten(C.init_mlp(k0, E1.SIZES))
    a_init, a_up = C.adam()
    s_init, s_up = C.soap()
    st = [a_init(p) for p in leaves]
    soap = s_init(leaves[LAYER])
    m = jnp.zeros_like(leaves[LAYER])
    grad = jax.jit(jax.grad(lambda ls, x, y: E1.loss_fn(jax.tree.unflatten(tree, ls), x, y)))
    for t in range(1, STEPS + 1):
        key, sub = jax.random.split(key)
        i = jax.random.randint(sub, (E1.BATCH,), 0, Xtr.shape[0])
        g = grad(leaves, Xtr[i], ytr[i])
        m = 0.95 * m + g[LAYER]
        d_soap, soap = s_up(g[LAYER], soap, jnp.float32(t))
        new = []
        for k, (p, gi, s) in enumerate(zip(leaves, g, st)):
            d, st[k] = a_up(gi, s, jnp.float32(t))
            if k == LAYER:
                d_adam = d
            new.append(p - LR * d)
        leaves = new
    sv = lambda M: np.linalg.svd(np.asarray(M), compute_uv=False)
    raw, ad, so = sv(m), sv(d_adam), sv(d_soap)
    ns = [sv(C.newton_schulz(m, k)) for k in range(0, 6)]       # 0 steps: only divided by the Frobenius norm
    print('loss', float(E1.loss_fn(jax.tree.unflatten(tree, leaves), Xtr, ytr)), 'matrix', m.shape)
    show = [0, 1, 3, 7, 15, 31, 47, 63]
    for name, s in [('momentum', raw), ('adam', ad), ('soap', so)] + [(f'NS {k}', s) for k, s in enumerate(ns)]:
        e = s ** 2 / (s ** 2).sum()
        print(f'{name:9s} s/s1 ' + ' '.join(f'{s[i] / s[0]:.3g}' for i in show) + f' | top {s[0]:.3g}, energy in the first 5 of 64: {e[:5].sum():.3f}, stable rank {(s ** 2).sum() / s[0] ** 2:.1f}')
    g3 = lambda s: [float(f'{v:.3g}') for v in s]
    C.save('update.json', {'raw': g3(raw / raw[0]), 'adam': g3(ad / ad[0]), 'soap': g3(so / so[0]), 'ns': [g3(s) for s in ns]})


if __name__ == '__main__':
    main()
