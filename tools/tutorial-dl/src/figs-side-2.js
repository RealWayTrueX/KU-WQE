/* Figures for the side trails, part 2: overfitting, k-NN, decision trees, ensembles, convolution, clustering and PCA.
   Same contract as visuals-slides.js: VIS.<name>(host, ctx) builds its figure inside host. */

/* ---------- shared pieces ---------- */
const TINT = { base: [248, 249, 245], pos: [176, 211, 201], neg: [238, 226, 186] };
const mixRGB = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/* p is the share of votes for the positive class: teal above one half, sand below, paler near the boundary */
const voteTint = p => { const t = Math.abs(p - 0.5) * 2; return mixRGB(TINT.base, p >= 0.5 ? TINT.pos : TINT.neg, 0.4 + 0.6 * t); };

/* A coarse coloured raster behind the marks of a plot, scaled up by the browser. */
function shade(x, y, w, hh, gw, gh) {
  const cv = document.createElement('canvas'); cv.width = gw; cv.height = gh;
  const c = cv.getContext('2d'), im = c.createImageData(gw, gh), el = sv('image', { x, y, width: w, height: hh, preserveAspectRatio: 'none', class: 'rg-image' });
  return { el, paint(color) { for (let j = 0, k = 0; j < gh; j++) for (let i = 0; i < gw; i++, k += 4) { const p = color((i + 0.5) / gw, 1 - (j + 0.5) / gh); im.data[k] = p[0]; im.data[k + 1] = p[1]; im.data[k + 2] = p[2]; im.data[k + 3] = 255; } c.putImageData(im, 0, 0); el.setAttribute('href', cv.toDataURL()); } };
}
/* Class marks as on the SVM slide: filled circle for +, open square for −. */
const mark = (x, y, c, r = 6, cls = '') => c > 0 ? sv('circle', { cx: x, cy: y, r, class: 'cl-pos ' + cls }) : sv('rect', { x: x - r + 0.6, y: y - r + 0.6, width: 2 * r - 1.2, height: 2 * r - 1.2, class: 'cl-neg ' + cls });
/* A small chart: frame, ticks and the mapping from data to pixels. */
function chart(o) {
  const f = o.logx ? Math.log10 : v => v, g = o.logy ? Math.log10 : v => v, [a, b] = o.xr.map(f), [c, d] = o.yr.map(g);
  const X = v => o.x + (f(v) - a) / (b - a) * o.w, Y = v => o.y + o.h - clamp((g(Math.max(v, 1e-12)) - c) / (d - c), 0, 1) * o.h, kids = [];
  if (o.title) kids.push(txt(o.x - (o.inset || 0), o.y - 10, 'pl-label', o.title));
  for (const t of o.yt || []) kids.push(sv('line', { x1: o.x, x2: o.x + o.w, y1: Y(t), y2: Y(t), class: 'pl-grid' }), txt(o.x - 7, Y(t) + 5, 'pl-tick', (o.yf || String)(t), 'end'));
  for (const t of o.xt || []) kids.push(txt(X(t), o.y + o.h + 17, 'pl-tick', (o.xf || String)(t), 'middle'));
  kids.push(sv('line', { x1: o.x, x2: o.x + o.w, y1: o.y + o.h, y2: o.y + o.h, class: 'pl-axis' }));
  if (o.xl) kids.push(txt(o.x + o.w, o.y + o.h + 34, 'pl-note', o.xl, 'end'));
  return { X, Y, kids, line: (pts, cls) => sv('polyline', { points: pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' '), class: cls }), at: v => sv('line', { x1: X(v), x2: X(v), y1: o.y, y2: o.y + o.h, class: 'pl-drop' }) };
}
/* Pointer dragging inside an SVG whose viewBox is W wide: fn receives viewBox coordinates. */
function dragOn(svg, W, start, move) {
  let on = false;
  const at = ev => { const r = svg.getBoundingClientRect(), s = W / r.width; return [(ev.clientX - r.left) * s, (ev.clientY - r.top) * s]; };
  svg.addEventListener('pointerdown', ev => { const p = at(ev); if (start(p) === false) return; on = true; svg.setPointerCapture(ev.pointerId); move(p); });
  svg.addEventListener('pointermove', ev => { if (on) move(at(ev)); });
  svg.addEventListener('pointerup', () => { on = false; }); svg.addEventListener('pointercancel', () => { on = false; });
}
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;

/* ================================================================ overfitting */
VIS.overfit = host => {
  const N = 12, SD = 0.28, G = 81, DMAX = 11, truth = x => Math.sin(2 * Math.PI * x), LAM = [0, 1e-4, 1e-3, 1e-2, 0.1, 1];
  const xs = Array.from({ length: N }, (_, i) => 0.03 + 0.94 * i / (N - 1)), gx = Array.from({ length: G }, (_, i) => i / (G - 1));
  const basis = (x, d) => { const z = 2 * x - 1, t = [1, z]; for (let j = 2; j <= d; j++) t.push(2 * z * t[j - 1] - t[j - 2]); return t.slice(0, d + 1); };
  /* (AᵀA + λR)⁻¹Aᵀ by Cholesky, where R leaves the intercept alone */
  const solver = (d, lam) => {
    const A = xs.map(x => basis(x, d)), p = d + 1, S = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => A.reduce((s, r) => s + r[i] * r[j], 0) + (i === j && i ? lam : 0))), L = S.map(r => r.map(() => 0));
    for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) { let s = S[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j]; }
    return xs.map((_, n) => { const u = []; for (let i = 0; i < p; i++) { let s = A[n][i]; for (let k = 0; k < i; k++) s -= L[i][k] * u[k]; u[i] = s / L[i][i]; } const v = Array(p); for (let i = p - 1; i >= 0; i--) { let s = u[i]; for (let k = i + 1; k < p; k++) s -= L[k][i] * v[k]; v[i] = s / L[i][i]; } return v; });   /* column n: coefficients per unit of y_n */
  };
  let deg = 9, li = 0, seed = 4, models = []; const samples = [];
  const draw1 = () => { const r = rng(seed); samples.push(xs.map(x => truth(x) + SD * r.gauss())); if (samples.length > 9) samples.shift(); };
  const prepare = () => {
    models = Array.from({ length: DMAX + 1 }, (_, d) => {
      const M = solver(d, LAM[li]), at = x => { const b = basis(x, d); return M.map(col => col.reduce((s, v, i) => s + v * b[i], 0)); }, S = gx.map(at), T = xs.map(at);
      let bias = 0, vr = 0;
      S.forEach((row, g) => { let m = 0, q = 0; row.forEach((w, n) => { m += w * truth(xs[n]); q += w * w; }); bias += (m - truth(gx[g])) ** 2 / G; vr += SD * SD * q / G; });
      return { S, T, bias, vr };
    });
  };
  const fit = (d, y) => models[d].S.map(row => row.reduce((s, w, n) => s + w * y[n], 0));
  const svg = plot(720, 480, 'Polynomial fit to twelve noisy points, with training and test error and the split into bias, variance and noise for every degree.'), read = h('p', { class: 'read', 'aria-live': 'polite' });
  const draw = () => {
    const y = samples[samples.length - 1], X = v => 14 + v * 692, Y = v => 126 - v * 56, path = f => 'M' + f.map((v, i) => X(gx[i]).toFixed(1) + ' ' + Y(clamp(v, -9, 9)).toFixed(1)).join('L');
    const kids = [sv('defs', {}, sv('clipPath', { id: 'ovclip' }, sv('rect', { x: 0, y: 0, width: 720, height: 252 })))], g = sv('g', { 'clip-path': 'url(#ovclip)' });
    samples.slice(0, -1).forEach(s => g.append(sv('path', { d: path(fit(deg, s)), class: 'pl-ghost' })));
    g.append(sv('path', { d: path(gx.map(truth)), class: 'pl-truth' }), sv('path', { d: path(fit(deg, y)), class: 'pl-main' }), ...xs.map((x, i) => sv('circle', { cx: X(x), cy: Y(y[i]), r: 5.5, class: 'pl-gd' })));
    kids.push(g, sv('line', { x1: 0, x2: 720, y1: 252, y2: 252, class: 'pl-axis' }));
    /* errors of the current sample */
    const err = models.map((m, d) => { const f = fit(d, y), tr = mean(m.T.map((row, i) => (row.reduce((s, w, n) => s + w * y[n], 0) - y[i]) ** 2)), te = SD * SD + mean(f.map((v, i) => (v - truth(gx[i])) ** 2)); return [tr, te]; });
    const C = chart({ x: 56, y: 292, w: 284, h: 138, inset: 42, title: 'Error on this sample', xr: [0, DMAX], yr: [0.003, 10], logy: true, yt: [0.01, 0.1, 1, 10], xt: [0, 3, 6, 9, 11], xl: 'degree' });
    kids.push(...C.kids, C.at(deg), C.line(err.map((e, d) => [d, e[0]]), 'pl-curve'), C.line(err.map((e, d) => [d, e[1]]), 'pl-main'), sv('circle', { cx: C.X(deg), cy: C.Y(err[deg][0]), r: 5.5, class: 'pl-gd' }), sv('circle', { cx: C.X(deg), cy: C.Y(err[deg][1]), r: 5.5, class: 'pl-newton' }), txt(C.X(5.1), C.Y(err[5][0]) + 22, 'pl-label', 'training', 'end'), txt(C.X(5.6), C.Y(err[6][1]) - 14, 'pl-label pl-red', 'new points', 'middle'));
    /* the decomposition, exact for this design */
    const TOP = 0.6, D = chart({ x: 416, y: 292, w: 290, h: 138, inset: 28, title: 'Average over all samples', xr: [-0.5, DMAX + 0.5], yr: [0, TOP], yt: [0.2, 0.4, 0.6], xt: [0, 3, 6, 9, 11], xl: 'degree' }), bw = 290 / 12 - 5;
    kids.push(...D.kids);
    models.forEach((m, d) => { let b = 0; [[SD * SD, 'ov-noise'], [m.bias, 'ov-bias'], [m.vr, 'ov-var']].forEach(([v, c]) => { const y1 = D.Y(b), y2 = D.Y(b + v); if (y1 - y2 > 0.4) kids.push(sv('rect', { x: D.X(d) - bw / 2, y: y2, width: bw, height: y1 - y2, class: c + (d === deg ? ' is-now' : '') })); b += v; }); if (b > TOP) kids.push(txt(D.X(d), 290, 'pl-tick', '↑', 'middle')); });
    svg.replaceChildren(...kids);
    const m = models[deg], [tr, te] = err[deg], sum = models.map(q => q.bias + q.vr + SD * SD);
    read.textContent = `Training error ${tr < 1e-6 ? '0' : sci(tr)}, error on new points ${sci(te)}. ` + (sum[deg] < 1.15 * Math.min(...sum) ? 'On average this is close to the best trade-off between bias and variance.' : m.bias > m.vr ? 'Mostly bias: the model underfits. More data will not help, a richer model will.' : 'Mostly variance: the model overfits. More data, a lower degree or a larger λ helps.');
  };
  host.append(h('div', { class: 'map map--plot' }, svg),
    h('div', { class: 'ctl' }, slider({ label: 'Degree', min: 0, max: DMAX, step: 1, value: deg, oninput: v => { deg = v; draw(); } }), slider({ label: 'Ridge λ', min: 0, max: LAM.length - 1, step: 1, value: li, format: v => String(LAM[v]), oninput: v => { li = v; prepare(); draw(); } })), h('div', { class: 'ctl' }, button('New sample', () => { draw1(); seed++; draw(); }, true), legend([['#b9c1bb', 'noise'], [PAL.heather, 'bias²'], [PAL.basin, 'variance']])), read);
  for (let i = 0; i < 4; i++) { draw1(); seed++; }
  prepare(); draw();
};

/* ================================================================ k nearest neighbours */
VIS.knn = host => {
  const r = rng(30), P = [], N = 60, KS = [1, 3, 5, 7, 9, 13, 19, 27, 39, 59];
  for (let i = 0; i < N; i++) {                                                              /* two interleaved arcs, a few labels wrong */
    const c = i < 34 ? 1 : 0, t = Math.PI * r.next(), p = c ? [3.9 + 2.9 * Math.cos(t) + 0.6 * r.gauss(), 2.0 + 2.7 * Math.sin(t) + 0.6 * r.gauss(), 1] : [6.4 + 2.9 * Math.cos(t) + 0.6 * r.gauss(), 3.6 - 2.7 * Math.sin(t) + 0.6 * r.gauss(), 0];
    p[0] = clamp(p[0], 0.3, 10.1); p[1] = clamp(p[1], 0.3, 5.3); if (r.next() < 0.06) p[2] = 1 - p[2]; P.push(p);
  }
  const W = 10.4, H = 5.6, PW = 720, PH = PW * H / W, X = v => v / W * PW, Y = v => PH - v / H * PH;
  let ki = 2, unit = 1, q = [5.3, 2.75];
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (unit * (a[1] - b[1])) ** 2;
  const near = (p, skip) => { const a = []; for (let i = 0; i < N; i++) if (i !== skip) a.push([d2(p, P[i]), i]); return a.sort((u, v) => u[0] - v[0]).map(u => u[1]); };
  const votes = (order, k) => { let s = 0; for (let i = 0; i < k; i++) s += P[order[i]][2]; return s / k; };
  const svg = plot(720, 545, 'Decision regions of the k-nearest-neighbour classifier, a movable query point, and the error for every k.'), bg = shade(0, 0, PW, PH, 130, 70), top = sv('g', {}), read = h('p', { class: 'read', 'aria-live': 'polite' });
  svg.append(sv('defs', {}, sv('clipPath', { id: 'knclip' }, sv('rect', { x: 0, y: 0, width: PW, height: PH }))), bg.el, top);
  let errs = [];
  const region = () => {
    const k = KS[ki], dist = new Float64Array(N);
    bg.paint((u, v) => {
      const p = [u * W, v * H]; let s = 0;
      for (let i = 0; i < N; i++) dist[i] = d2(p, P[i]);
      const lim = Float64Array.from(dist).sort()[k - 1];
      for (let i = 0; i < N; i++) if (dist[i] <= lim) s += P[i][2];
      return voteTint(s / k);
    });
  };
  const measure = () => { const all = P.map(p => near(p)), loo = P.map((p, i) => near(p, i)); errs = KS.map(k => [k, mean(P.map((p, i) => (votes(all[i], k) > 0.5 ? 1 : 0) !== p[2] ? 1 : 0)), mean(P.map((p, i) => (votes(loo[i], k) > 0.5 ? 1 : 0) !== p[2] ? 1 : 0))]); };
  const draw = () => {
    const k = KS[ki], order = near(q).slice(0, k), p = votes(order, k), g = sv('g', { 'clip-path': 'url(#knclip)' });
    order.forEach(i => g.append(sv('line', { x1: X(q[0]), y1: Y(q[1]), x2: X(P[i][0]), y2: Y(P[i][1]), class: 'kn-link' })));
    P.forEach(a => g.append(mark(X(a[0]), Y(a[1]), a[2], 6)));
    g.append(sv('circle', { cx: X(q[0]), cy: Y(q[1]), r: 12, class: 'pl-handle' }), txt(X(q[0]), Y(q[1]) + 6, 'kn-q', '?', 'middle'));
    const C = chart({ x: 196, y: PH + 34, w: 500, h: 78, xr: [1, 59], yr: [0, 0.5], logx: true, xt: KS, yt: [0, 0.25, 0.5], yf: v => Math.round(v * 100) + '%' });
    const kids = [g, sv('line', { x1: 0, x2: PW, y1: PH, y2: PH, class: 'pl-axis' }), ...C.kids, C.at(k), C.line(errs.map(e => [e[0], e[1]]), 'pl-curve'), C.line(errs.map(e => [e[0], e[2]]), 'pl-main'), sv('circle', { cx: C.X(k), cy: C.Y(errs[ki][1]), r: 5.5, class: 'pl-gd' }), sv('circle', { cx: C.X(k), cy: C.Y(errs[ki][2]), r: 5.5, class: 'pl-newton' }), txt(8, PH + 56, 'pl-label', 'Error for each k'), txt(8, PH + 80, 'pl-note', 'training'), txt(8, PH + 100, 'pl-note pl-red', 'left-out point')];
    top.replaceChildren(...kids);
    const e = errs[ki], nPos = Math.round(p * k);
    read.textContent = (k === 1 ? 'The nearest neighbour is ' : `${nPos} of the ${k} nearest neighbours are teal, so the query is labelled `) + `${p > 0.5 ? 'teal' : 'white'}. ` + (unit > 1 ? 'With x₂ in smaller units its numbers are ten times larger and x₁ hardly counts any more. Standardize first.' : k === 1 ? `With k = 1 the training error is zero, yet ${pct(e[2])} of the points are misjudged when they are left out.` : k === 59 ? 'Almost everyone votes, so the larger class wins everywhere: underfitting.' : k > 25 ? `Training error ${pct(e[1])}, left-out error ${pct(e[2])}: with so many voters the shape of the arcs is lost.` : `Training error ${pct(e[1])}, left-out error ${pct(e[2])}.`);
  };
  dragOn(svg, 720, p => p[1] < PH, p => { q = [clamp(p[0] / PW * W, 0.1, W - 0.1), clamp((PH - p[1]) / PH * H, 0.1, H - 0.1)]; draw(); });
  host.append(h('div', { class: 'map map--plot' }, svg), h('div', { class: 'ctl' }, slider({ label: 'Neighbours <i>k</i>', aria: 'Number of neighbours k', min: 0, max: KS.length - 1, step: 1, value: ki, format: v => String(KS[v]), oninput: v => { ki = v; region(); draw(); } }), check('Measure x₂ in units ten times smaller', false, v => { unit = v ? 10 : 1; region(); measure(); draw(); })), read, h('p', { class: 'tip' }, 'Drag the query point.'));
  region(); measure(); draw();
};

/* ================================================================ decision trees */
const impurity = { entropy: (a, b) => { const n = a + b; let s = 0; for (const c of [a, b]) if (c) s -= c / n * Math.log2(c / n); return s; }, gini: (a, b) => { const n = a + b; return n ? 1 - (a / n) ** 2 - (b / n) ** 2 : 0; } };
/* Best threshold on feature f for the (weighted) points idx: midpoints between neighbouring values. */
function bestSplit(P, idx, f, imp, w) {
  const s = idx.slice().sort((a, b) => P[a][f] - P[b][f]); let A = 0, B = 0;
  for (const i of s) { const v = w ? w[i] : 1; if (P[i][2]) A += v; else B += v; }
  const n = A + B, base = imp(A, B); let a = 0, b = 0, best = { gain: -1 };
  for (let k = 0; k < s.length - 1; k++) {
    const v = w ? w[s[k]] : 1; if (P[s[k]][2]) a += v; else b += v;
    if (P[s[k]][f] === P[s[k + 1]][f]) continue;
    const l = a + b, gain = base - l / n * imp(a, b) - (n - l) / n * imp(A - a, B - b);
    if (gain > best.gain + 1e-12) best = { gain, f, t: (P[s[k]][f] + P[s[k + 1]][f]) / 2 };
  }
  return best;
}
/* pick(depth) returns the features that may be tried at a node */
function growTree(P, idx, depth, imp, pick) {
  const pos = idx.reduce((s, i) => s + P[i][2], 0), node = { n: idx.length, pos, p: pos / idx.length };
  if (!depth || !pos || pos === idx.length) return node;
  const best = pick().map(f => bestSplit(P, idx, f, imp)).sort((a, b) => b.gain - a.gain)[0];
  if (!best || best.gain < 1e-9) return node;
  Object.assign(node, best); node.L = growTree(P, idx.filter(i => P[i][best.f] < best.t), depth - 1, imp, pick); node.R = growTree(P, idx.filter(i => P[i][best.f] >= best.t), depth - 1, imp, pick);
  return node;
}
const runTree = (t, x) => { while (t.L) t = x[t.f] < t.t ? t.L : t.R; return t.p; };
VIS.split = host => {
  const gen = (r, n, flip) => Array.from({ length: n }, () => { const x = 10 * r.next(), y = 10 * r.next(); let c = x > 4.4 && y > 3.6 ? 1 : 0; if (r.next() < flip) c = 1 - c; return [x, y, c]; });
  const P = gen(rng(17), 44, 0.09), T = gen(rng(77), 1500, 0.09), all = P.map((_, i) => i), S = 376, OX = 14, OY = 14, X = v => OX + v / 10 * S, Y = v => OY + S - v / 10 * S;
  let mode = 'one', crit = 'entropy', f = 0, t = 6.6, depth = 2;
  const svg = plot(720, 440, 'Training points with the current split, and what the split does to the class mixture.'), bg = shade(OX, OY, S, S, 94, 94), top = sv('g', {}), read = h('p', { class: 'read', 'aria-live': 'polite' }), extra = h('span', { class: 'ctl-group' });
  svg.append(bg.el, top);
  const name = i => i ? 'x₂' : 'x₁', unit = () => crit === 'entropy' ? 'H' : 'Gini', both = () => [0, 1];
  const count = idx => { const a = idx.reduce((s, i) => s + P[i][2], 0); return [a, idx.length - a]; };
  const gainAt = v => { const l = count(all.filter(i => P[i][f] < v)), r = count(all.filter(i => P[i][f] >= v)), n = all.length, imp = impurity[crit], nl = l[0] + l[1]; return [imp(...count(all)) - nl / n * imp(...l) - (n - nl) / n * imp(...r), l, r]; };
  const frame = () => [sv('rect', { x: OX, y: OY, width: S, height: S, class: 'sp-frame' }), txt(OX + S, OY + S + 22, 'pl-note', 'x₁', 'end'), txt(OX + 4, OY + S + 22, 'pl-note', 'x₂ upwards')];
  const drawOne = () => {
    const [g, l, r] = gainAt(t), imp = impurity[crit], kids = frame(), best = bestSplit(P, all, f, imp);
    const share = c => c[0] + c[1] ? c[0] / (c[0] + c[1]) : 0.5; bg.paint((u, v) => voteTint((f ? v : u) * 10 < t ? share(l) : share(r)));
    kids.push(...P.map(p => mark(X(p[0]), Y(p[1]), p[2], 5.6)));
    const ln = f ? { x1: OX, x2: OX + S, y1: Y(t), y2: Y(t) } : { x1: X(t), x2: X(t), y1: OY, y2: OY + S };
    kids.push(sv('line', Object.assign({ class: 'mt-thr' }, ln)), sv('circle', { cx: f ? OX + S - 14 : X(t), cy: f ? Y(t) : OY + S - 14, r: 9, class: 'pl-handle' }));
    const bar = (y, label, c) => { const k = 226 / all.length, n = c[0] + c[1]; kids.push(txt(424, y, 'pl-label', label), txt(706, y, 'bp-val', n ? `${unit()} ${imp(...c).toFixed(3)}` : 'empty', 'end'), sv('rect', { x: 424, y: y + 9, width: c[0] * k, height: 17, class: 'sp-pos' }), sv('rect', { x: 424 + c[0] * k, y: y + 9, width: c[1] * k, height: 17, class: 'sp-neg' }), txt(424 + n * k + 8, y + 23, 'pl-tick', `${c[0]} : ${c[1]}`)); };
    bar(28, 'Before the split', count(all)); bar(84, f ? 'Below the line' : 'Left of the line', l); bar(140, f ? 'Above the line' : 'Right of the line', r);
    const C = chart({ x: 466, y: 226, w: 240, h: 164, inset: 42, title: `Gain for every threshold on ${name(f)}`, xr: [0, 10], yr: [0, crit === 'entropy' ? 0.5 : 0.25], yt: crit === 'entropy' ? [0, 0.25, 0.5] : [0, 0.1, 0.2], xt: [0, 5, 10] }), pts = [];
    for (let v = 0.05; v < 10; v += 0.05) pts.push([v, Math.max(0, gainAt(v)[0])]);
    kids.push(...C.kids, C.line(pts, 'pl-curve'), C.at(t), sv('circle', { cx: C.X(t), cy: C.Y(g), r: 6, class: 'pl-newton' })); top.replaceChildren(...kids);
    const nl = l[0] + l[1], n = all.length;
    read.textContent = `Gain = ${imp(...count(all)).toFixed(3)} − ${nl}/${n} · ${imp(...l).toFixed(3)} − ${n - nl}/${n} · ${imp(...r).toFixed(3)} = ${g.toFixed(3)}. ` + (g > best.gain - 5e-4 ? `This is the best split on ${name(f)}.` : `The best threshold on ${name(f)} is ${best.t.toFixed(2)}, with a gain of ${best.gain.toFixed(3)}.`);
  };
  const drawTree = () => {
    const imp = impurity[crit], tree = growTree(P, all, depth, imp, both), kids = frame(), err = (D, tr) => mean(D.map(p => (runTree(tr, p) >= 0.5 ? 1 : 0) !== p[2] ? 1 : 0)); let leaf = 0;
    bg.paint((u, v) => voteTint(runTree(tree, [u * 10, v * 10]))); kids.push(...P.map(p => mark(X(p[0]), Y(p[1]), p[2], 5.6)));
    const leaves = (function c(q) { return q.L ? c(q.L) + c(q.R) : 1; })(tree), deep = (function c(q) { return q.L ? 1 + Math.max(c(q.L), c(q.R)) : 0; })(tree), step = Math.min(46, 170 / Math.max(1, deep)), nodes = [];
    const lay = (q, d) => { q.y = 36 + d * step; if (q.L) { lay(q.L, d + 1); lay(q.R, d + 1); q.x = (q.L.x + q.R.x) / 2; for (const s of [q.L, q.R]) kids.push(sv('line', { x1: q.x, y1: q.y, x2: s.x, y2: s.y, class: 'gm-edge' })); } else q.x = 436 + (leaf++ + 0.5) * 262 / leaves; nodes.push(q); }; lay(tree, 0);
    nodes.forEach(q => { if (q.L) { kids.push(sv('circle', { cx: q.x, cy: q.y, r: 5, class: 'pl-gd' })); if (deep <= 3) kids.push(txt(q.x + 10, q.y - 4, 'pl-tick', `${name(q.f)} < ${q.t.toFixed(1)}`)); } else kids.push(mark(q.x, q.y, q.p >= 0.5 ? 1 : 0, 4 + Math.min(5, Math.sqrt(q.n)))); });
    const runs = Array.from({ length: 8 }, (_, d) => { const tr = growTree(P, all, d, imp, both); return [d, err(P, tr), err(T, tr)]; });
    const C = chart({ x: 466, y: 268, w: 240, h: 122, inset: 42, title: 'Error by depth', xr: [0, 7], yr: [0, 0.5], yt: [0, 0.25, 0.5], yf: v => Math.round(v * 100) + '%', xt: [0, 1, 2, 3, 4, 5, 6, 7] });
    kids.push(...C.kids, C.at(depth), C.line(runs.map(e => [e[0], e[1]]), 'pl-curve'), C.line(runs.map(e => [e[0], e[2]]), 'pl-main'), txt(C.X(6.9), C.Y(runs[6][1]) - 8, 'pl-note', 'training', 'end'), txt(C.X(6.9), C.Y(runs[6][2]) - 9, 'pl-note pl-red', 'new points', 'end')); top.replaceChildren(...kids);
    const b = runs.reduce((m, e) => e[2] < m[2] - 1e-9 ? e : m); read.textContent = `Depth ${depth}: ${leaves} ${leaves === 1 ? 'leaf' : 'leaves'}, training error ${pct(runs[depth][1])}, error on new points ${pct(runs[depth][2])}. ` + (depth > b[0] ? 'The extra leaves fence off single noisy points. Pruning removes them.' : depth === b[0] ? 'Going deeper only fits the noise.' : 'Still too simple.');
  };
  const draw = () => mode === 'one' ? drawOne() : drawTree();
  const tools = () => extra.replaceChildren(...(mode === 'one' ? [segmented('spfeat', [['0', 'Split on x₁'], ['1', 'on x₂']], String(f), v => { f = +v; draw(); }), button('Best threshold', () => { t = bestSplit(P, all, f, impurity[crit]).t; draw(); }, true)] : [slider({ label: 'Maximum depth', min: 0, max: 7, step: 1, value: depth, oninput: v => { depth = v; draw(); } })]));
  dragOn(svg, 720, p => mode === 'one' && p[0] < OX + S + 10 && p[1] < OY + S + 6, p => { t = clamp((f ? OY + S - p[1] : p[0] - OX) / S * 10, 0.1, 9.9); draw(); });
  host.append(h('div', { class: 'map map--plot' }, svg), h('div', { class: 'ctl' }, segmented('spmode', [['one', 'One split'], ['tree', 'Whole tree']], mode, v => { mode = v; tools(); draw(); }), segmented('spcrit', [['entropy', 'Entropy'], ['gini', 'Gini']], crit, v => { crit = v; draw(); })), h('div', { class: 'ctl' }, extra), read);
  tools(); draw();
};

/* ================================================================ ensembles */
VIS.forest = host => {
  const NTR = 200, NTE = 1200, TMAX = 100, GRID = 84, STEPS = [1, 2, 3, 5, 8, 12, 20, 35, 60, 100], S = 392, OX = 14, OY = 14, X = v => OX + v / 10 * S, Y = v => OY + S - v / 10 * S;
  const cls = (x, y) => (x - 5) ** 2 + (y - 5) ** 2 < 12 ? 1 : 0, gen = (r, n, flip) => Array.from({ length: n }, () => { const x = 10 * r.next(), y = 10 * r.next(); let c = cls(x, y); if (r.next() < flip) c = 1 - c; return [x, y, c]; });
  const clean = gen(rng(7), NTR, 0.08), test = gen(rng(91), NTE, 0), rf = rng(404), noisy = clean.map(p => rf.next() < 0.15 ? [p[0], p[1], 1 - p[2], 1] : p), cache = {};
  const cells = []; for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) cells.push([(i + 0.5) / GRID * 10, (j + 0.5) / GRID * 10]);
  /* per learner: votes on the test set and on the grid, plus the weight of its vote */
  const train = (kind, bad) => cache[kind + bad] || (cache[kind + bad] = (() => {
    const P = bad ? noisy : clean, all = P.map((_, i) => i), r = rng(31), out = { L: [], a: [], w: [], err: [] }, sum = new Float64Array(NTE);
    if (kind === 'forest') for (let b = 0; b < TMAX; b++) { const boot = all.map(() => r.int(NTR)); out.L.push(growTree(P, boot, 30, impurity.gini, () => [r.int(2)])); out.a.push(1); }
    else if (kind === 'tree') { out.L.push(growTree(P, all, 30, impurity.gini, () => [0, 1])); out.a.push(1); }
    else {
      let w = all.map(() => 1 / NTR);
      for (let b = 0; b < TMAX; b++) {
        out.w.push(w);
        /* best stump by weighted error */
        let best = { e: 9 };
        for (const f of [0, 1]) { const s = all.slice().sort((p, q) => P[p][f] - P[q][f]); let e = all.reduce((t, i) => t + (P[i][2] ? 0 : w[i]), 0); for (let k = 0; k < s.length - 1; k++) { e += P[s[k]][2] ? w[s[k]] : -w[s[k]]; const t = (P[s[k]][f] + P[s[k + 1]][f]) / 2; if (e < best.e) best = { e, f, t, up: 1 }; if (1 - e < best.e) best = { e: 1 - e, f, t, up: 0 }; } }
        const e = Math.max(best.e, 1e-6), a = 0.5 * Math.log((1 - e) / e); out.L.push({ f: best.f, t: best.t, L: { p: 1 - best.up }, R: { p: best.up } }); out.a.push(a);
        w = w.map((v, i) => v * Math.exp(((P[i][best.f] >= best.t ? best.up : 1 - best.up) === P[i][2] ? -1 : 1) * a)); const z = w.reduce((p, q) => p + q, 0); w = w.map(v => v / z);
      }
      out.w.push(w);
    }
    out.L.forEach((t, b) => { let bad1 = 0; for (let i = 0; i < NTE; i++) { sum[i] += out.a[b] * (runTree(t, test[i]) >= 0.5 ? 1 : -1); if ((sum[i] > 0 ? 1 : 0) !== test[i][2]) bad1++; } out.err.push([b + 1, bad1 / NTE]); });
    out.votes = out.L.map(t => { const v = new Int8Array(cells.length); cells.forEach((c, i) => { v[i] = runTree(t, c) >= 0.5 ? 1 : -1; }); return v; });
    return out;
  })());
  let kind = 'forest', ti = 0, bad = false;
  const svg = plot(720, 446, 'Decision regions of the ensemble and its error on new points as the number of trees grows.'), bg = shade(OX, OY, S, S, GRID, GRID), top = sv('g', {}), read = h('p', { class: 'read', 'aria-live': 'polite' });
  svg.append(bg.el, top);
  const draw = () => {
    const M = train(kind, bad), n = kind === 'tree' ? 1 : STEPS[ti], P = bad ? noisy : clean, acc = new Float64Array(cells.length); let tot = 0;
    for (let b = 0; b < n; b++) { tot += Math.abs(M.a[b]); const v = M.votes[b], a = M.a[b]; for (let i = 0; i < v.length; i++) acc[i] += a * v[i]; }
    bg.paint((u, v) => voteTint(0.5 + 0.5 * acc[Math.floor(v * GRID) * GRID + Math.floor(u * GRID)] / tot));
    const kids = [sv('rect', { x: OX, y: OY, width: S, height: S, class: 'sp-frame' })], w = kind === 'boost' ? M.w[n] : null;
    kids.push(sv('circle', { cx: X(5), cy: Y(5), r: Math.sqrt(12) / 10 * S, class: 'pl-truth' }));
    P.map((p, i) => [p, w ? clamp(4.6 * Math.sqrt(w[i] * NTR), 1.6, 15) : 4.6]).sort((a, b) => b[1] - a[1]).forEach(([p, r]) => kids.push(mark(X(p[0]), Y(p[1]), p[2], r, p[3] ? 'is-flipped' : '')));
    const C = chart({ x: 466, y: 44, w: 240, h: 230, inset: 34, title: 'Error on new points', xr: [1, 100], yr: [0, 0.45], logx: true, xt: [1, 3, 10, 30, 100], yt: [0, 0.1, 0.2, 0.3, 0.4], yf: v => Math.round(v * 100) + '%', xl: 'number of trees' });
    const F = train('forest', bad).err, B = train('boost', bad).err, one = train('tree', bad).err[0][1], cur = M.err[n - 1];
    kids.push(...C.kids, sv('line', { x1: C.X(1), x2: C.X(100), y1: C.Y(one), y2: C.Y(one), class: 'fo-one' }), C.line(F, 'fo-forest' + (kind === 'forest' ? ' is-now' : '')), C.line(B, 'fo-boost' + (kind === 'boost' ? ' is-now' : '')), sv('circle', { cx: C.X(n), cy: C.Y(cur[1]), r: 6.5, class: 'pl-newton' }));
    [['fo-forest is-now', 'random forest', F[TMAX - 1][1]], ['fo-boost is-now', 'AdaBoost, stumps', B[TMAX - 1][1]], ['fo-one', 'one deep tree', one]].forEach(([c, t, e], i) => { const y = 344 + i * 25; kids.push(sv('line', { x1: 432, x2: 466, y1: y - 5, y2: y - 5, class: c }), txt(476, y, 'pl-label', t), txt(706, y, 'bp-val', pct(e), 'end')); });
    top.replaceChildren(...kids);
    read.textContent = kind === 'tree' ? `One deep tree fits every training point and gets ${pct(cur[1])} of new points wrong. Low bias, high variance: it has a leaf for every wrong label.`
      : kind === 'forest' ? `${n} ${n === 1 ? 'tree' : 'trees'}, each grown on its own bootstrap sample with random features: ${pct(cur[1])} of new points wrong. Averaging removes variance, and more trees never hurt.`
      : `${n} ${n === 1 ? 'stump' : 'stumps'}: ${pct(cur[1])} of new points wrong. The size of a point is its weight. ${bad ? 'Flipped points (red rims) keep growing, because no stump can satisfy them.' : 'A single stump cannot describe a disc, but their weighted sum can.'}`;
  };
  const sl = slider({ label: 'Trees', min: 0, max: STEPS.length - 1, step: 1, value: ti, format: v => String(STEPS[v]), oninput: v => { ti = v; draw(); } });
  const grow = () => { ti = 0; sl.set(0); draw(); if (kind !== 'tree') Anim.every(420, () => { ti++; sl.set(ti); draw(); return ti < STEPS.length - 1; }); };
  host.append(h('div', { class: 'map map--plot' }, svg), h('div', { class: 'ctl' }, segmented('fokind', [['tree', 'One tree'], ['forest', 'Random forest'], ['boost', 'AdaBoost']], kind, v => { kind = v; Anim.stop(); sl.input.disabled = v === 'tree'; draw(); }), button('Grow', grow, true)), h('div', { class: 'ctl' }, sl, check('Flip 15% of the labels', false, v => { bad = v; draw(); })), read);
  grow();
};

/* ================================================================ convolution */
VIS.cnn = host => {
  const IMG = ['00000000', '01111110', '01111110', '00001100', '00011000', '00110000', '00110000', '00000000'].map(r => [...r].map(Number));
  const KER = { v: ['Vertical edges', [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]], h: ['Horizontal edges', [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]], s: ['Sharpen', [[0, -1, 0], [-1, 5, -1], [0, -1, 0]]] };
  let view = 'slide', ker = 'v', S = 1, P = 0, relu = false;
  const body = h('div', { class: 'cn-body' }), tools = h('div', { class: 'cn-tools' }), read = h('p', { class: 'read', 'aria-live': 'polite' }), num = v => String(v).replace('-', '−');
  const px = (i, j) => (i >= 0 && j >= 0 && i < 8 && j < 8) ? IMG[i][j] : 0, size = () => Math.floor((8 - 3 + 2 * P) / S) + 1;
  const conv = (a, b) => { let s = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += KER[ker][1][i][j] * px(a * S - P + i, b * S - P + j); return s; };
  /* ---- view 1: slide the filter ---- */
  const svg = plot(720, 316, 'A 3 by 3 filter slides over an 8 by 8 image and fills the feature map, which is then max-pooled.');
  const step = stepper({ count: () => size() ** 2, ms: 90, draw: k => {
    const O = size(), n = 8 + 2 * P, c = 256 / n, kids = [], x0 = 14, y0 = 40, val = (a, b) => relu ? Math.max(0, conv(a, b)) : conv(a, b), cur = k ? [Math.floor((k - 1) / O), (k - 1) % O] : null;
    kids.push(txt(x0, 26, 'pl-label', P ? 'Image 8×8, padded with zeros' : 'Image 8×8'));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i - P, b = j - P, inside = a >= 0 && b >= 0 && a < 8 && b < 8, v = px(a, b); kids.push(sv('rect', { x: x0 + j * c, y: y0 + i * c, width: c, height: c, class: 'cn-px' + (inside ? v ? ' is-1' : '' : ' is-pad') }), txt(x0 + (j + 0.5) * c, y0 + (i + 0.5) * c + 5, 'cn-num' + (v ? ' fr-inv' : ''), String(v), 'middle')); }
    if (cur) kids.push(sv('rect', { x: x0 + cur[1] * S * c, y: y0 + cur[0] * S * c, width: 3 * c, height: 3 * c, class: 'cn-win' }));
    kids.push(txt(300, 26, 'pl-label', 'Filter 3×3')); KER[ker][1].forEach((r, i) => r.forEach((v, j) => kids.push(sv('rect', { x: 300 + j * 32, y: 40 + i * 32, width: 32, height: 32, class: 'cn-ker' }), txt(316 + j * 32, 61 + i * 32, 'cn-num', num(v), 'middle'))));
    kids.push(txt(348, 164, 'pl-note', 'multiply', 'middle'), txt(348, 184, 'pl-note', 'and add up', 'middle'));
    const oc = 176 / O, ox = 414; kids.push(txt(ox, 26, 'pl-label', `Feature map ${O}×${O}`));
    for (let i = 0; i < O; i++) for (let j = 0; j < O; j++) { const done = i * O + j < k, v = done ? val(i, j) : 0, now = cur && cur[0] === i && cur[1] === j; kids.push(sv('rect', { x: ox + j * oc, y: 40 + i * oc, width: oc, height: oc, class: 'cn-out' + (now ? ' is-now' : ''), style: done ? `fill:rgb(${mixRGB(TINT.base, v >= 0 ? [120, 180, 168] : [226, 178, 120], Math.min(1, Math.abs(v) / 4)).map(Math.round)})` : null })); if (done && O <= 8) kids.push(txt(ox + (j + 0.5) * oc, 40 + (i + 0.5) * oc + 5, 'cn-num', num(v), 'middle')); }
    const full = k === O * O, Q = Math.floor((O - 2) / 2) + 1, qc = Math.min(30, 100 / Q), qx = 610; kids.push(txt(qx, 26, 'pl-label', 'Max-pool 2×2'));
    for (let i = 0; i < Q; i++) for (let j = 0; j < Q; j++) { const v = full ? Math.max(val(2 * i, 2 * j), val(2 * i, 2 * j + 1), val(2 * i + 1, 2 * j), val(2 * i + 1, 2 * j + 1)) : 0; kids.push(sv('rect', { x: qx + j * qc, y: 40 + i * qc, width: qc, height: qc, class: 'cn-out', style: full ? `fill:rgb(${mixRGB(TINT.base, v >= 0 ? [120, 180, 168] : [226, 178, 120], Math.min(1, Math.abs(v) / 4)).map(Math.round)})` : null })); if (full) kids.push(txt(qx + (j + 0.5) * qc, 40 + (i + 0.5) * qc + 5, 'cn-num', num(v), 'middle')); }
    kids.push(txt(qx, 40 + Q * qc + 20, 'pl-note', `${Q}×${Q}, stride 2`), txt(ox, 246, 'pl-note', `⌊(8 − 3 + 2·${P}) / ${S}⌋ + 1 = ${O}`), txt(ox, 270, 'pl-note', '3·3·1 + 1 = 10 parameters'), txt(ox, 294, 'pl-note', 'pooling: 0 parameters'));
    svg.replaceChildren(...kids);
    if (!cur) read.textContent = 'Press Step to place the filter in the top left corner. Work out the sum before you look.';
    else { const parts = []; KER[ker][1].forEach((r, i) => r.forEach((w, j) => { if (w) parts.push(`${w < 0 ? `(${num(w)})` : w}·${px(cur[0] * S - P + i, cur[1] * S - P + j)}`); })); const s = conv(...cur); read.textContent = `Row ${cur[0] + 1}, column ${cur[1] + 1}: ${parts.join(' + ')} = ${num(s)}${relu && s < 0 ? ', and ReLU turns it into 0' : ''}.${full ? ' One small set of weights has scanned the whole image.' : ''}`; }
  } });
  /* ---- view 2: count sizes and parameters ---- */
  const NOTES = { inp: [32, 3], layers: [['conv', 5, 16, 1, 2], ['pool'], ['conv', 3, 32, 1, 0], ['pool'], ['gap'], ['fc', 10]] };
  let net = NOTES, seed = 1;
  const newNet = () => { const r = rng(++seed * 97), K = [3, 5][r.int(2)], F = [6, 8, 16][r.int(3)], same = r.next() < 0.5; return { inp: [[28, 1], [32, 3], [64, 3]][r.int(3)], layers: [['conv', K, F, r.next() < 0.25 ? 2 : 1, same ? (K - 1) / 2 : 0], ['pool'], ['conv', 3, 2 * F, 1, r.int(2)], ['pool'], [r.next() < 0.5 ? 'gap' : 'flat'], ['fc', 10]] }; };
  const table = () => {
    const rows = []; let [w, c] = net.inp, flat = 0;
    for (const L of net.layers) {
      if (L[0] === 'conv') { const [, K, F, s, p] = L, o = Math.floor((w - K + 2 * p) / s) + 1; rows.push([`Conv ${K}×${K}, ${F} filters, stride ${s}, padding ${p}`, `${o}×${o}×${F}`, `⌊(${w} − ${K} + 2·${p}) / ${s}⌋ + 1 = ${o}, one map per filter.`, (K * K * c + 1) * F, `(${K}·${K}·${c} + 1)·${F} = ${((K * K * c + 1) * F).toLocaleString('en-US')}. Each filter covers all ${c} input ${c === 1 ? 'channel' : 'channels'} and has one bias.`]); w = o; c = F; }
      else if (L[0] === 'pool') { const o = Math.floor((w - 2) / 2) + 1; rows.push(['Max-pool 2×2, stride 2', `${o}×${o}×${c}`, `⌊(${w} − 2) / 2⌋ + 1 = ${o}. The depth does not change.`, 0, 'Pooling has nothing to learn.']); w = o; }
      else if (L[0] === 'gap') { rows.push(['Global average pooling', String(c), `Each ${w}×${w} map becomes its average, so ${c} numbers are left.`, 0, 'An average has nothing to learn.']); flat = c; }
      else if (L[0] === 'flat') { flat = w * w * c; rows.push(['Flatten', flat.toLocaleString('en-US'), `${w}·${w}·${c} = ${flat.toLocaleString('en-US')}.`, 0, 'Reshaping has nothing to learn.']); }
      else rows.push([`Fully connected, ${L[1]} classes`, String(L[1]), 'One score per class.', (flat + 1) * L[1], `(${flat.toLocaleString('en-US')} + 1)·${L[1]} = ${((flat + 1) * L[1]).toLocaleString('en-US')}.`]);
    }
    const total = rows.reduce((s, r) => s + r[3], 0), cells = [], cell = (text, why) => { const td = h('td', { class: 'num' }), open = () => { td.replaceChildren(h('button', { type: 'button', class: 'cn-seen', onclick: () => { read.textContent = why; } }, text)); }; td.append(h('button', { type: 'button', class: 'nb-flip', 'aria-label': 'Show the answer', onclick: () => { open(); read.textContent = why; } }, '?')); cells.push(open); return td; };
    body.replaceChildren(h('table', { class: 'ledger ledger--tight cn-table' }, h('thead', {}, h('tr', {}, h('th', {}, `Input ${net.inp[0]}×${net.inp[0]}×${net.inp[1]}`), h('th', {}, 'Output size'), h('th', {}, 'Parameters'))), h('tbody', {}, rows.map(r => h('tr', {}, h('th', { scope: 'row' }, r[0]), cell(r[1], r[2]), cell(r[3].toLocaleString('en-US'), r[4]))), h('tr', { class: 'nb-new' }, h('th', { scope: 'row' }, 'Total'), h('td', {}), cell(total.toLocaleString('en-US'), rows.filter(r => r[3]).map(r => r[3].toLocaleString('en-US')).join(' + ') + ` = ${total.toLocaleString('en-US')}.`)))));
    read.textContent = 'Work out a cell on paper, then click its question mark. The calculation appears here.'; return () => cells.forEach(f => f());
  };
  const build = () => {
    Anim.stop();
    if (view === 'slide') {
      body.replaceChildren(h('div', { class: 'map map--plot' }, svg));
      tools.replaceChildren(h('div', { class: 'ctl' }, segmented('cnker', Object.keys(KER).map(k => [k, KER[k][0]]), ker, v => { ker = v; step.reset(); }), h('span', { class: 'ctl-group' }, step.buttons)), h('div', { class: 'ctl' }, segmented('cns', [['1', 'Stride 1'], ['2', '2']], String(S), v => { S = +v; step.reset(); }), segmented('cnp', [['0', 'Padding 0'], ['1', '1']], String(P), v => { P = +v; step.reset(); }), check('ReLU', relu, v => { relu = v; step.reset(); step.play(); }))); step.reset();
    } else { let all = table(); tools.replaceChildren(h('div', { class: 'ctl' }, button('New network', () => { net = newNet(); all = table(); }, true), button('Show all answers', () => all()), button('Network from the notes', () => { net = NOTES; all = table(); }))); }
  };
  host.append(body, h('div', { class: 'ctl' }, segmented('cnview', [['slide', 'Slide a filter'], ['count', 'Count sizes and parameters']], view, v => { view = v; build(); })), tools, read);
  build(); step.play();
};

/* ================================================================ clustering */
VIS.clusters = host => {
  const HUE = ['#1e6e72', '#8a4f9e', '#c0841a', '#1f5fa6', '#5d8a3a', '#a2543c'], rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const gauss = (r, n, cx, cy, s) => Array.from({ length: n }, () => [clamp(cx + s * r.gauss(), 0.35, 9.65), clamp(cy + s * r.gauss(), 0.35, 9.65)]);
  const DATA = {
    groups: (() => { const r = rng(8); return [[2.1, 7.9], [7.9, 8.0], [5.0, 5.2], [2.2, 2.2], [8.0, 2.3]].flatMap(c => gauss(r, 11, c[0], c[1], 0.62)); })(),
    moons: (() => { const r = rng(3), a = []; for (let i = 0; i < 25; i++) { const t = Math.PI * i / 24; a.push([3.9 + 2.7 * Math.cos(t) + 0.17 * r.gauss(), 4.7 + 2.9 * Math.sin(t) + 0.17 * r.gauss()], [6.3 - 2.7 * Math.cos(t) + 0.17 * r.gauss(), 5.5 - 2.9 * Math.sin(t) + 0.17 * r.gauss()]); } return a; })(),
    outlier: (() => { const r = rng(21); return [...gauss(r, 24, 2.7, 3.3, 0.72), ...gauss(r, 24, 5.4, 3.5, 0.72), [9.5, 9.5]]; })()
  };
  const S = 392, OX = 14, OY = 14, X = v => OX + v / 10 * S, Y = v => OY + S - v / 10 * S, d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  const nearest = (p, C) => { let b = 0; for (let k = 1; k < C.length; k++) if (d2(p, C[k]) < d2(p, C[b])) b = k; return b; }, sse = (P, C, a) => P.reduce((s, p, i) => s + d2(p, C[a[i]]), 0);
  const centre = (P, a, k, old) => { const q = P.filter((_, i) => a[i] === k); return q.length ? [mean(q.map(p => p[0])), mean(q.map(p => p[1]))] : old; };
  /* every half-step of Lloyd's algorithm */
  const lloyd = (P, K, r) => { let C = [], a; while (C.length < K) { const p = P[r.int(P.length)]; if (!C.some(c => d2(c, p) < 1e-9)) C.push(p.slice()); } const T = [{ C, a: null, note: 'start' }]; for (let g = 0; g < 60; g++) { const b = P.map(p => nearest(p, C)); if (a && b.every((v, i) => v === a[i])) break; a = b; T.push({ C, a, note: 'assign', J: sse(P, C, a) }); const D = C.map((c, k) => centre(P, a, k, c)); T.push({ C: D, from: C, a, note: 'move', J: sse(P, D, a) }); C = D; } return T; };
  const silhouette = (P, a) => { const ks = [...new Set(a)]; if (ks.length < 2) return NaN; return mean(P.map((p, i) => { const m = ks.map(k => { let s = 0, n = 0; P.forEach((q, j) => { if (a[j] === k && j !== i) { s += Math.sqrt(d2(p, q)); n++; } }); return n ? s / n : 0; }), own = ks.indexOf(a[i]); if (!P.some((_, j) => j !== i && a[j] === a[i])) return 0; const b = Math.min(...m.filter((_, k) => k !== own)); return (b - m[own]) / Math.max(b, m[own]); })); };
  /* agglomerative clustering: merge the closest pair until one cluster is left */
  const LINK = { single: 'Single', complete: 'Complete', average: 'Average', ward: 'Ward' };
  const agglomerate = (P, link) => {
    let live = P.map((p, i) => ({ id: i, m: [i], h: 0, c: p })); const D = P.map(p => P.map(q => Math.sqrt(d2(p, q))));
    const dist = (A, B) => { if (link === 'ward') return Math.sqrt(2 * A.m.length * B.m.length / (A.m.length + B.m.length) * d2(A.c, B.c)); let s = 0, lo = 9e9, hi = 0; for (const i of A.m) for (const j of B.m) { const v = D[i][j]; s += v; if (v < lo) lo = v; if (v > hi) hi = v; } return link === 'single' ? lo : link === 'complete' ? hi : s / (A.m.length * B.m.length); };
    const M = P.map((_, i) => P.map((_, j) => i < j ? dist(live[i], live[j]) : 9e9)); let slot = live.slice(), merges = [];
    for (let g = 0; g < P.length - 1; g++) { let bi = 0, bj = 0, bv = 9e9; for (let i = 0; i < slot.length; i++) if (slot[i]) for (let j = i + 1; j < slot.length; j++) if (slot[j] && M[i][j] < bv) { bv = M[i][j]; bi = i; bj = j; } const A = slot[bi], B = slot[bj], n = A.m.length, k = B.m.length, N = { L: A, R: B, m: A.m.concat(B.m), h: bv, c: [(n * A.c[0] + k * B.c[0]) / (n + k), (n * A.c[1] + k * B.c[1]) / (n + k)] }; merges.push(N); slot[bi] = N; slot[bj] = null; for (let i = 0; i < slot.length; i++) if (slot[i] && i !== bi) { const v = dist(slot[i], N); if (i < bi) M[i][bi] = v; else M[bi][i] = v; } }
    return { root: merges[merges.length - 1], heights: merges.map(m => m.h) };
  };
  let mode = 'kmeans', data = 'groups', K = 5, seed = 2, link = 'single', cut = 5, T = [], elbow = {};
  const svg = plot(720, 446, 'Points grouped into clusters, with the clustering error or the merge tree beside them.'), bg = shade(OX, OY, S, S, 98, 98), top = sv('g', {}), read = h('p', { class: 'read', 'aria-live': 'polite' }), tools = h('div', { class: 'cn-tools' });
  svg.append(bg.el, top);
  const dots = a => DATA[data].map((p, i) => sv('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5.4, class: 'cu-dot', style: a ? `fill:${HUE[a[i] % 6]}` : null }));
  const drawK = k => {
    const P = DATA[data], f = T[k], kids = [sv('rect', { x: OX, y: OY, width: S, height: S, class: 'sp-frame' })];
    bg.paint((u, v) => f.a ? mixRGB(TINT.base, rgb(HUE[nearest([u * 10, v * 10], f.note === 'move' ? f.from : f.C)]), 0.17) : TINT.base);
    kids.push(...dots(f.a)); if (f.from) f.C.forEach((c, i) => { if (d2(c, f.from[i]) > 1e-3) kids.push(sv('line', { x1: X(f.from[i][0]), y1: Y(f.from[i][1]), x2: X(c[0]), y2: Y(c[1]), class: 'cu-move' })); });
    f.C.forEach((c, i) => kids.push(sv('path', { d: `M${X(c[0])} ${Y(c[1]) - 13}l13 13l-13 13l-13 -13Z`, class: 'cu-centre', style: `fill:${HUE[i]}` })));
    const J = T.slice(1).map((t, i) => [i + 1, t.J]), hi = Math.max(...J.map(j => j[1])) * 1.06, C = chart({ x: 476, y: 40, w: 230, h: 130, inset: 44, title: 'SSE after each half-step', xr: [1, Math.max(4, J.length)], yr: [0, hi], yt: [0, Math.round(hi / 2)], xt: J.length > 12 ? [1, 6, 12] : J.map(j => j[0]) });
    kids.push(...C.kids, C.line(J, 'pl-ghost'), C.line(J.slice(0, k), 'pl-main'), ...J.slice(0, k).map((j, i) => sv('circle', { cx: C.X(j[0]), cy: C.Y(j[1]), r: 4.4, class: i % 2 ? 'pl-gd' : 'pl-newton' })));
    const E = elbow[data] || (elbow[data] = [1, 2, 3, 4, 5, 6].map(q => { const r = rng(50 + q); let b = 9e9; for (let g = 0; g < 25; g++) { const t = lloyd(P, q, r).slice(-1)[0]; if (t.J < b) b = t.J; } return [q, b]; })), D = chart({ x: 476, y: 250, w: 230, h: 130, inset: 44, title: 'Best SSE for each K', xr: [1, 6], yr: [0, E[0][1] * 1.06], yt: [0, Math.round(E[0][1] / 2)], xt: [1, 2, 3, 4, 5, 6] });
    kids.push(...D.kids, D.at(K), D.line(E, 'pl-curve'), ...E.map(e => sv('circle', { cx: D.X(e[0]), cy: D.Y(e[1]), r: 4.4, class: e[0] === K ? 'pl-newton' : 'pl-gd' }))); top.replaceChildren(...kids);
    const end = k === T.length - 1;
    read.textContent = !k ? `${K} ${K === 1 ? 'centroid starts' : 'centroids start'} on random data points.` : end ? `Settled at SSE ${f.J.toFixed(1)}${K > 1 ? `, mean silhouette ${silhouette(P, f.a).toFixed(2)}` : ''}. ` + (K > 1 && f.J > E[K - 1][1] * 1.02 ? `The best of 25 starts reaches ${E[K - 1][1].toFixed(1)}: this one is stuck in a local minimum.` : data === 'moons' && K === 2 ? 'The cells of K-means are convex, so it cuts both moons in half.' : data === 'outlier' && K === 2 ? 'One far point drags a centroid away from its group.' : data === 'outlier' && K === 3 ? 'A whole centroid is spent on the single far point.' : 'None of 25 starts does better.') : f.note === 'assign' ? 'Assign: every point joins its nearest centroid. This can only lower the SSE.' : 'Update: every centroid moves to the mean of its points. This can only lower the SSE.';
  };
  const step = stepper({ count: () => T.length - 1, draw: drawK, ms: 620 }), restart = () => { T = lloyd(DATA[data], K, rng(seed * 13 + K)); step.reset(); };
  const drawH = () => {
    const P = DATA[data], A = agglomerate(P, link), n = P.length, kids = [sv('rect', { x: OX, y: OY, width: S, height: S, class: 'sp-frame' })], hs = A.heights.slice().sort((a, b) => a - b), top1 = hs[n - 2], line = cut === 1 ? top1 * 1.03 : (hs[n - cut] + hs[n - 1 - cut]) / 2, lab = Array(n), groups = [];
    (function walk(q) { if (q.L && q.h > line) { walk(q.L); walk(q.R); } else { q.m.forEach(i => { lab[i] = groups.length; }); groups.push(q.m.length); } })(A.root);
    bg.paint(() => TINT.base); kids.push(...dots(lab)); let leaf = 0; const LX = 436, LW = 270, LY = v => 400 - v / (top1 * 1.05) * 350, edges = (q, parent) => { const col = q.L && q.h > line ? PAL.ink : HUE[lab[q.m[0]] % 6]; if (q.L) { edges(q.L); edges(q.R); q.x = (q.L.x + q.R.x) / 2; kids.push(sv('path', { d: `M${q.L.x.toFixed(1)} ${LY(q.L.h).toFixed(1)}V${LY(q.h).toFixed(1)}H${q.R.x.toFixed(1)}V${LY(q.R.h).toFixed(1)}`, class: 'cu-tree', style: `stroke:${col}` })); } else q.x = LX + (leaf++ + 0.5) * LW / n; }; edges(A.root);
    kids.push(txt(LX, 28, 'pl-label', 'Dendrogram: height = merge distance'), sv('line', { x1: LX - 6, x2: LX + LW, y1: LY(line), y2: LY(line), class: 'pl-model' })); top.replaceChildren(...kids);
    const sizes = groups.slice().sort((a, b) => b - a).join(', '), say = data === 'moons' && cut === 2 ? (link === 'single' ? 'Single linkage follows a chain of close neighbours, so it recovers both moons.' : 'This linkage prefers compact groups and cuts across the moons.') : data === 'outlier' && link === 'single' ? 'A few points between the groups act as a bridge: single linkage chains the groups together and leaves stragglers alone.' : data === 'outlier' && groups.includes(1) ? 'The far point joins last, so this cut leaves it on its own.' : data === 'outlier' && link === 'ward' && cut === 2 ? 'Ward counts the rise in SSE. Adding one point to a group costs less than merging two large groups.' : link === 'single' && groups.some(g => g < 3) ? 'Single linkage tends to split off stragglers and chain the rest.' : data === 'groups' && cut === 5 ? 'The long vertical gap in the tree shows that five clusters are a natural choice.' : 'You can cut the tree at any height without running it again.';
    read.textContent = `${cut} ${cut === 1 ? 'cluster' : 'clusters'} with ${sizes} points. ${say}`;
  };
  const build = () => {
    Anim.stop();
    const pick = segmented('cudata', [['groups', 'Five groups'], ['moons', 'Two moons'], ['outlier', 'An outlier']], data, v => { data = v; mode === 'kmeans' ? restart() : drawH(); });
    if (mode === 'kmeans') { tools.replaceChildren(h('div', { class: 'ctl' }, pick, slider({ label: 'K', min: 1, max: 6, step: 1, value: K, oninput: v => { K = v; restart(); } })), h('div', { class: 'ctl' }, step.buttons, button('New start', () => { seed++; restart(); step.play(); }))); restart(); }
    else { tools.replaceChildren(h('div', { class: 'ctl' }, pick, slider({ label: 'Clusters', min: 1, max: 6, step: 1, value: cut, oninput: v => { cut = v; drawH(); } })), h('div', { class: 'ctl' }, segmented('culink', Object.entries(LINK), link, v => { link = v; drawH(); }))); drawH(); }
  };
  host.append(h('div', { class: 'map map--plot' }, svg), h('div', { class: 'ctl' }, segmented('cumode', [['kmeans', 'K-means'], ['hier', 'Hierarchical']], mode, v => { mode = v; build(); })), tools, read);
  build(); step.play();
};

/* ================================================================ principal components */
VIS.pca = host => {
  const r = rng(17), SETS = { notes: { P: [[1, 2], [2, 1], [4, 5], [5, 4]], W: 6 }, cloud: { P: Array.from({ length: 46 }, () => { const a = 2.0 * r.gauss(), b = 0.7 * r.gauss(), t = 2.25; return [5.9 + a * Math.cos(t) - b * Math.sin(t), 4.3 + a * Math.sin(t) + b * Math.cos(t)]; }), W: 10 } };
  const S = 404, OX = 12, OY = 12; let set = 'cloud', ang = 25, centred = true;
  const svg = plot(720, 428, 'Points, a rotatable axis with the projections onto it, and the variance captured for every angle.'), read = h('p', { class: 'read', 'aria-live': 'polite' });
  const stats = () => { const { P } = SETS[set], m = [mean(P.map(p => p[0])), mean(P.map(p => p[1]))], c = centred ? m : [0, 0], n = P.length - 1; let a = 0, b = 0, d = 0; P.forEach(p => { const u = p[0] - c[0], v = p[1] - c[1]; a += u * u / n; b += u * v / n; d += v * v / n; }); const R = Math.hypot((a - d) / 2, b), mid = (a + d) / 2; return { m, c, a, b, d, l1: mid + R, l2: mid - R, best: Math.atan2(2 * b, a - d) / 2 * 180 / Math.PI, v: t => { const x = Math.cos(t * Math.PI / 180), y = Math.sin(t * Math.PI / 180); return a * x * x + 2 * b * x * y + d * y * y; } }; };
  const norm = t => ((t % 180) + 180) % 180;
  const draw = () => {
    const { P, W } = SETS[set], X = v => OX + v / W * S, Y = v => OY + S - v / W * S, s = stats(), t = ang * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], v = s.v(ang), tot = s.a + s.d, kids = [];
    kids.push(sv('defs', {}, sv('clipPath', { id: 'pcclip' }, sv('rect', { x: OX, y: OY, width: S, height: S }))), sv('rect', { x: OX, y: OY, width: S, height: S, class: 'sp-frame' })); const g = sv('g', { 'clip-path': 'url(#pcclip)' });
    g.append(sv('line', { x1: X(s.c[0] - 20 * u[0]), y1: Y(s.c[1] - 20 * u[1]), x2: X(s.c[0] + 20 * u[0]), y2: Y(s.c[1] + 20 * u[1]), class: 'pc-axis' }));
    P.forEach(p => { const z = (p[0] - s.c[0]) * u[0] + (p[1] - s.c[1]) * u[1], q = [s.c[0] + z * u[0], s.c[1] + z * u[1]]; g.append(sv('line', { x1: X(p[0]), y1: Y(p[1]), x2: X(q[0]), y2: Y(q[1]), class: 'pc-drop' }), sv('circle', { cx: X(q[0]), cy: Y(q[1]), r: 3.6, class: 'pc-proj' })); });
    P.forEach(p => g.append(sv('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5.6, class: 'cl-pos' }))); g.append(sv('path', { d: `M${X(s.m[0]) - 8} ${Y(s.m[1])}h16m-8 -8v16`, class: 'pc-mean' }));
    const L = 0.36 * W, hx = s.c[0] + L * u[0], hy = s.c[1] + L * u[1]; g.append(sv('circle', { cx: X(hx), cy: Y(hy), r: 10, class: 'pl-handle' })); kids.push(g);
    const top = s.l1 * 1.12, C = chart({ x: 476, y: 42, w: 230, h: 160, inset: 38, title: centred ? 'Variance along the axis' : 'Mean square from the origin', xr: [0, 180], yr: [0, top], xt: [0, 45, 90, 135], xf: q => q + '°', xl: 'angle of the axis', yt: [0, +(s.l1).toFixed(1)] });
    kids.push(...C.kids, C.line(Array.from({ length: 91 }, (_, i) => [2 * i, s.v(2 * i)]), 'pl-curve'), C.at(norm(ang)), sv('circle', { cx: C.X(norm(ang)), cy: C.Y(v), r: 6.5, class: 'pl-newton' }), sv('path', { d: `M${C.X(norm(s.best))} ${C.Y(s.l1) - 13}l5 -8h-10Z`, class: 'pc-peak' }));
    const w = 268 * v / tot; kids.push(txt(438, 262, 'pl-label', 'Total = kept + lost'), sv('rect', { x: 438, y: 274, width: w, height: 26, class: 'nb-pos' }), sv('rect', { x: 438 + w, y: 274, width: 268 - w, height: 26, class: 'pc-lost' }), txt(438, 322, 'pl-note', `kept ${v.toFixed(2)}`), txt(706, 322, 'pl-note', `lost ${(tot - v).toFixed(2)}`, 'end'), txt(438, 366, 'pl-label', `λ₁ = ${s.l1.toFixed(2)}`), txt(572, 366, 'pl-label', `λ₂ = ${s.l2.toFixed(2)}`), txt(438, 394, 'pl-label', `λ₁ / (λ₁ + λ₂) = ${pct(s.l1 / tot)}`));
    svg.replaceChildren(...kids);
    const off = Math.abs(((ang - s.best) % 180 + 270) % 180 - 90);
    read.textContent = !centred ? (off < 1.5 ? 'Without centering the best axis runs from the origin towards the mean. It describes where the cloud lies, not how it spreads.' : 'The axis now goes through the origin. Snap to the best direction and see where it points.') : off < 1.5 ? `This is the first principal component. It keeps ${pct(v / tot)} of the variance, and the squared distances to the axis are as small as they can be.` : `This axis keeps ${pct(v / tot)} of the variance. Whatever it does not keep is the squared reconstruction error.`;
  };
  dragOn(svg, 720, p => p[0] < OX + S, p => { const { W } = SETS[set], c = stats().c; ang = Math.atan2((OY + S - p[1]) / S * W - c[1], (p[0] - OX) / S * W - c[0]) * 180 / Math.PI; draw(); });
  const snap = () => { const goal = ang + (((stats().best - ang) % 180 + 270) % 180 - 90), from = ang; let k = 0; Anim.every(28, () => { k++; const e = 1 - Math.pow(1 - k / 24, 3); ang = from + (goal - from) * e; draw(); return k < 24; }); };
  host.append(h('div', { class: 'map map--plot' }, svg), h('div', { class: 'ctl' }, button('Find the best axis', snap, true), segmented('pcset', [['cloud', 'A cloud'], ['notes', 'Example from the notes']], set, v => { set = v; Anim.stop(); draw(); }), check('Center the data', true, v => { centred = v; Anim.stop(); draw(); })), read, h('p', { class: 'tip' }, 'Drag the red ring to turn the axis.'));
  draw();
};
