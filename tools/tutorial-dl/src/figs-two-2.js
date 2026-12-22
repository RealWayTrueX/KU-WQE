/* Part 2, figures 2: gradients through depth, activation functions, scale invariance, flat minima, the valley floor.
   Everything here is computed live in the page. */

/* ---------- activation functions with first derivatives ---------- */
/* PHI, the normal distribution function, comes from figs-side-1.js */
const pdfN = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), sig = x => 1 / (1 + Math.exp(-x)), softplus = x => x > 30 ? x : Math.log1p(Math.exp(x));
const numD = f => x => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;
const ACT = {
  sigmoid: { n: 'Sigmoid', f: sig, d: x => sig(x) * (1 - sig(x)), sw: 1 },
  tanh: { n: 'Tanh', f: Math.tanh, d: x => 1 - Math.tanh(x) * Math.tanh(x), sw: 1 },
  relu: { n: 'ReLU', f: x => Math.max(0, x), d: x => x > 0 ? 1 : 0, sw: Math.SQRT2 },
  leaky: { n: 'Leaky ReLU', f: x => x > 0 ? x : 0.1 * x, d: x => x > 0 ? 1 : 0.1, sw: Math.sqrt(2 / 1.01) },
  elu: { n: 'ELU', f: x => x > 0 ? x : Math.expm1(x), d: x => x > 0 ? 1 : Math.exp(x) },
  gelu: { n: 'GELU', f: x => x * PHI(x), d: x => PHI(x) + x * pdfN(x), sw: 1.46 },
  silu: { n: 'SiLU', f: x => x * sig(x), d: x => sig(x) * (1 + x * (1 - sig(x))), sw: 1.55 },
  mish: { n: 'Mish', f: x => x * Math.tanh(softplus(x)) },
  golu: { n: 'GoLU', f: x => x * Math.exp(-Math.exp(-x)), d: x => Math.exp(-Math.exp(-x)) * (1 + x * Math.exp(-x)) },
  xielu: { n: 'xIELU', f: x => x > 0 ? 0.8 * x * x + 0.5 * x : 0.8 * (Math.expm1(x) - x) + 0.5 * x, d: x => x > 0 ? 1.6 * x + 0.5 : 0.8 * Math.expm1(x) + 0.5 }
};
ACT.mish.d = numD(ACT.mish.f);
/* A framed chart: a .map box with one canvas in it. */
function chartBox(host, aria, cls) { const box = h('div', { class: 'map map--chart' + (cls ? ' ' + cls : '') }); host.append(box); return plotCanvas(box, 'pc--fill', aria); }

/* ================================================================ signal: the gradient on its way back through fifty layers */
VIS.signal = (host, ctx) => {
  const D = 50, n = 64, B = 16, KEYS = ['sigmoid', 'tanh', 'relu', 'leaky', 'gelu', 'silu'];
  let key = 'relu', scale = 1, seed = 1, curves = [];            /* the last curve is the current one, the others stay as ghosts */
  function sweep(k, sw) {
    const A = ACT[k], r = rng(seed), W = [], Z = [];
    for (let l = 0; l < D; l++) { const w = new Float32Array(n * n); for (let i = 0; i < n * n; i++) w[i] = r.gauss() * sw / Math.sqrt(n); W.push(w); }
    let H = new Float64Array(B * n); for (let i = 0; i < B * n; i++) H[i] = r.gauss();
    for (let l = 0; l < D; l++) {
      const z = new Float64Array(B * n), w = W[l];
      for (let b = 0; b < B; b++) for (let i = 0; i < n; i++) { const v = H[b * n + i]; if (v) for (let j = 0; j < n; j++) z[b * n + j] += v * w[i * n + j]; }
      Z.push(z); H = z.map(A.f);
    }
    let G = new Float64Array(B * n); for (let i = 0; i < B * n; i++) G[i] = r.gauss();
    const out = new Array(D);
    for (let l = D - 1; l >= 0; l--) {
      const w = W[l], z = Z[l], g2 = new Float64Array(B * n); let s = 0;
      for (let i = 0; i < B * n; i++) { G[i] *= A.d(z[i]); s += G[i] * G[i]; }
      out[l] = Math.sqrt(s / (B * n));
      for (let b = 0; b < B; b++) for (let i = 0; i < n; i++) { let q = 0; for (let j = 0; j < n; j++) q += G[b * n + j] * w[i * n + j]; g2[b * n + i] = q; }
      G = g2;
    }
    const top = out[D - 1]; return out.map(v => v / top);
  }
  const P = chartBox(host, 'Size of the gradient in each of fifty layers, relative to the last layer, on a logarithmic scale.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const words = v => { const e = Math.floor(Math.log10(v)); return v >= 0.01 && v < 100 ? v.toPrecision(2) : `${(v / Math.pow(10, e)).toFixed(0)} × ${sup10(e)}`; };
  const draw = () => {
    P.fit(); P.clear();
    /* the vertical range follows the curves: a dying gradient needs sixteen decades, a balanced one eight */
    const low = Math.min(...curves.map(g => g.v[0])), high = Math.max(...curves.map(g => g.v[0])), e0 = low < 1e-8 ? -16 : low < 1e-3 / 3 ? -8 : -4, e1 = high > 1e4 ? 8 : 4, yt = []; for (let e = e0; e <= e1; e += e1 - e0 > 12 ? 4 : 2) yt.push([Math.pow(10, e), e === 0 ? '1' : sup10(e)]);
    const A = axes(P, { x: [1, D], y: [Math.pow(10, e0), Math.pow(10, e1)], ys: 'log', left: P.font * 4, right: P.font * 6.2, yt, xt: [1, 10, 20, 30, 40, 50], xl: 'layer, from the input to the loss', yl: 'size of the gradient, relative to the last layer' });
    const c = P.c; c.save(); c.beginPath(); c.rect(A.L, A.T, A.R - A.L + 4, A.B - A.T); c.clip();
    const curve = (v, col, w) => P.line(v.map((q, l) => [A.X(l + 1), A.Y(q)]), col, w), now = curves[curves.length - 1];
    curves.slice(0, -1).forEach(g => curve(g.v, 'rgba(75,99,115,.5)', 1.7));
    curve(now.v, PAL.trail, 3.2); c.restore();
    /* the ghosts carry their name near the place where they leave the chart, or at the first layer */
    const used = [];
    curves.slice(0, -1).reverse().forEach(g => {
      let l = 0; while (l < D - 1 && (g.v[l] < 2 * Math.pow(10, e0) || g.v[l] > Math.pow(10, e1) / 2)) l++;
      const at = l ? Math.min(D - 1, l + 3) : 1, x = A.X(at + 1) + 6, up = g.v[0] > now.v[0], y = clamp(A.Y(g.v[at]) + (l ? 0 : up ? -P.font * 0.7 : P.font * 1.3), A.T + 12, A.B - 8);
      if (!used.some(u => Math.abs(u[1] - y) < P.font * 1.1 && Math.abs(u[0] - x) < P.font * 7)) { P.text(name(g), x, y, { color: PAL.mute, halo: true, size: 0.95 }); used.push([x, y]); }
    });
    P.dot(A.X(1), clamp(A.Y(now.v[0]), A.T, A.B), 5, PAL.trail, true);
    const first = now.v[0], sw = ACT[key].sw * scale;
    P.text(name(now), A.R + 8, A.Y(1) + 4, { bold: true, color: PAL.trail });
    read.textContent = `${ACT[key].n}, weights of size ${sw.toFixed(2)}/√n. ` + (first <= 1 ? `The first layer receives ${words(first)} of the gradient at the last layer. ` : `At the first layer the gradient is ${words(first)} times as large as at the last. `)
      + (first < 1e-4 ? 'It cannot learn.' : first > 1e4 ? 'It explodes.' : first < 0.1 ? 'Weak, and a deeper network would lose it.' : first > 10 ? 'Too large, and a deeper network would explode.' : 'It arrives.');
  };
  const name = g => ACT[g.key].n + (g.scale === 1 ? '' : ` ${g.scale > 1 ? '+' : '\u2212'}${Math.round(Math.abs(g.scale - 1) * 100)}%`);
  const run = replace => { const id = key + '|' + scale; if (replace) curves.pop(); curves = curves.filter(g => g.id !== id); curves.push({ id, key, scale, v: sweep(key, ACT[key].sw * scale) }); if (curves.length > 6) curves.shift(); draw(); };
  const seg = segmented('sigact', KEYS.map(k => [k, ACT[k].n]), key, k => { key = k; run(); });
  const sS = slider({ label: 'Weight size', aria: 'Weight size relative to the balanced start', min: 0.7, max: 1.3, step: 0.05, value: 1, format: v => (v === 1 ? 'balanced' : (v > 1 ? '+' : '\u2212') + Math.round(Math.abs(v - 1) * 100) + '%'), oninput: v => { scale = v; run(true); } });
  host.append(h('div', { class: 'ctl' }, seg), h('div', { class: 'ctl' }, sS, button('New random weights', () => { seed++; curves = []; run(); })), read);
  const set = (k, s) => { key = k; scale = s; sS.set(s); seg.querySelectorAll('input').forEach(i => { i.checked = i.value === k; }); run(); };
  run();
  ctx.onResize(draw);
  return { set, clear() { curves = []; } };
};

/* ================================================================ acts: the shapes after Leaky ReLU, and what the optimizer feels */
VIS.acts = (host, ctx) => {
  const KINDS = ['relu', 'leaky', 'elu', 'gelu', 'silu', 'mish', 'golu', 'xielu'];
  let key = 'relu', ref = true;
  /* a tiny network: 2 inputs, 5 hidden units, 6 examples; the loss along one line through its weights */
  const r = rng(21), W0 = Array.from({ length: 5 }, () => [r.gauss(), r.gauss(), r.gauss() * 0.6, r.gauss() * 0.9]), DW = Array.from({ length: 5 }, () => [r.gauss(), r.gauss(), r.gauss(), r.gauss() * 0.3]);
  const EX = Array.from({ length: 6 }, () => { const a = r.range(-2, 2), b = r.range(-2, 2); return [a, b, Math.sin(a) + 0.5 * b]; });
  const slope = (A, t) => { let s = 0; for (const [a, b, y] of EX) { let o = 0, d = 0; for (let j = 0; j < 5; j++) { const w = W0[j], v = DW[j], z = (w[0] + t * v[0]) * a + (w[1] + t * v[1]) * b + w[2] + t * v[2], dz = v[0] * a + v[1] * b + v[2], u = w[3] + t * v[3]; o += u * A.f(z); d += v[3] * A.f(z) + u * A.d(z) * dz; } s += (o - y) * d; } return s / EX.length; };
  const box = h('div', { class: 'map map--chart act-box' }); host.append(box);
  const P = plotCanvas(box, 'act-left', 'The activation function and its slope.'), Q = plotCanvas(box, 'act-right', 'The slope of the loss of a tiny network along a line through its weights.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const NOTE = {
    relu: 'A corner at zero, and no slope at all on the left: a unit that is always negative stops learning.',
    leaky: 'A small slope on the left keeps every unit alive. The corner is still there. (Drawn with 0.1; 0.01 is usual.)',
    elu: 'Smooth at zero, and it saturates at −1, which keeps the average output closer to zero.',
    gelu: 'x times the probability that a normal variable is below x. No corner, and a small dip on the left. BERT, GPT-2, Gemma.',
    silu: 'x times a sigmoid, also called Swish. Inside SwiGLU it is the default of most open language models.',
    mish: 'Close to SiLU with a slightly deeper dip.',
    golu: '2025: x times a Gompertz curve, which is not symmetric and passes small negative inputs less than GELU does.',
    xielu: '2024: the slope itself grows on the right and may turn negative on the left. Its three shape parameters are trained. Used in Apertus.'
  };
  const draw = () => {
    P.fit(); Q.fit(); P.clear(); Q.clear();
    const A = ACT[key], X = [-4, 3], a = axes(P, { x: X, y: [-1.2, 3], left: P.font * 2.2, right: P.font * 0.8, top: P.font * 2.2, yt: [-1, 0, 1, 2, 3], xt: [-4, -2, 0, 2], yl: 'function and slope', xl: 'input z' });
    const c = P.c, cur = (f, col, w, dash, brk) => { const pts = []; for (let i = 0; i <= 420; i++) { const x = X[0] + (X[1] - X[0]) * i / 420; if (brk && Math.abs(x) < 0.009) pts.push(null); pts.push([a.X(x), a.Y(f(x))]); } c.save(); c.beginPath(); c.rect(a.L, a.T - 4, a.R - a.L, a.B - a.T + 4); c.clip(); P.line(pts, col, w, dash); c.restore(); };
    P.line([[a.X(0), a.T], [a.X(0), a.B]], PAL.rule, 1);
    if (ref && key !== 'relu') cur(ACT.relu.f, 'rgba(75,99,115,.5)', 1.6, [5, 5]);
    cur(A.f, PAL.ink, 3); cur(A.d, PAL.trail, 2.6, null, key === 'relu' || key === 'leaky');
    P.text(A.n, a.L + P.font * 0.5, a.T + P.font * 1.1, { bold: true, size: 1.15 });
    P.text('function', a.L + P.font * 0.5, a.T + P.font * 2.6, {}); P.text('slope', a.L + P.font * 0.5, a.T + P.font * 3.9, { color: PAL.trail });
    /* slope of the loss along the line */
    const N = 900, ys = [], rel = []; let m = 0;
    for (let i = 0; i <= N; i++) { const t = -1.6 + 3.2 * i / N; ys.push(slope(A, t)); rel.push(slope(ACT.relu, t)); }
    [ys, rel].forEach(v => v.forEach(q => { m = Math.max(m, Math.abs(q)); })); if (key === 'xielu') m = Math.max(...ys.map(Math.abs));
    const b = axes(Q, { x: [-1.6, 1.6], y: [-m * 1.08, m * 1.08], left: Q.font * 1, right: Q.font * 0.8, top: Q.font * 2.2, yt: [[0, '']], xt: [], xl: 'position along the line', yl: 'slope of the loss, in a tiny network' });
    Q.line([[b.L, b.Y(0)], [b.R, b.Y(0)]], PAL.rule, 1.2);
    const seg = v => { const out = []; for (let i = 0; i <= N; i++) { if (i && Math.abs(v[i] - v[i - 1]) > m * 0.03) out.push(null); out.push([b.X(-1.6 + 3.2 * i / N), b.Y(v[i])]); } return out; };
    if (ref && key !== 'relu') Q.line(seg(rel), 'rgba(75,99,115,.5)', 1.6);
    Q.line(seg(ys), PAL.trail, 2.8);
    const jumps = ys.filter((v, i) => i && Math.abs(v - ys[i - 1]) > m * 0.03).length;
    Q.text(jumps ? `${jumps} jumps` : 'no jumps', b.R, b.T + Q.font * 1.1, { align: 'right', bold: true, color: jumps ? PAL.trail : PAL.basin });
    read.textContent = NOTE[key];
  };
  const seg = segmented('actkind', KINDS.map(k => [k, ACT[k].n]), key, k => { key = k; draw(); });
  host.append(h('div', { class: 'ctl' }, seg), h('div', { class: 'ctl' }, check('Compare with ReLU', ref, v => { ref = v; draw(); })), read);
  draw(); ctx.onResize(draw);
  return { set(k) { key = k; seg.querySelectorAll('input').forEach(i => { i.checked = i.value === k; }); draw(); } };
};

/* ================================================================ scale: a loss that depends only on the direction of the weights */
VIS.scale = (host, ctx) => {
  const BEST = 1.05, S = 1.0, T = 600, KEEP = [];
  let mode = 'none', eta = 0.2, lam = 0.02, seed = 2;
  const f = (x, y) => { const q = Math.hypot(x, y); return q < 1e-6 ? 1 : 1 - Math.cos(Math.atan2(y, x) - BEST); };
  const view = [-1.35, 3.25, -0.62, 2.58];
  const m = makeMap(host, { f, view, lo: 0, hi: 2, gamma: 0.75, levels: [0.03, 0.12, 0.27, 0.47, 0.7, 0.95, 1.2, 1.45, 1.7, 1.9], indexEvery: 3 }, { aria: 'A loss that depends only on the direction of the weight vector. Its contour lines are rays from the origin.' });
  const Pin = plotCanvas(m.box, 'inset inset--scale', 'Length of the weights and turn per step.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const hist = { r: [], turn: [] };
  const loop = walkerLoop(m.land, { ms: 30, perTick: 3, under: l => {
    const c = l.ctx, ring = (R0, col, dash, w) => { c.save(); c.beginPath(); c.setLineDash(dash || []); c.ellipse(l.X(0), l.Y(0), l.X(R0) - l.X(0), l.Y(0) - l.Y(R0), 0, 0, 7); c.strokeStyle = col; c.lineWidth = w || 1.4; c.stroke(); c.restore(); };
    if (mode === 'decay') ring(Math.pow(eta * S * S / (2 * lam), 0.25), 'rgba(246,250,252,.95)', [7, 6], 2.4);
    if (mode === 'fixed') ring(Math.hypot(1, 0.25), 'rgba(246,250,252,.95)', null, 2.4);
    c.beginPath(); c.arc(l.X(0), l.Y(0), 4, 0, 7); c.fillStyle = PAL.ink; c.fill();
  }, over: l => { const w = loop.ws[0]; if (!w) return; const e = w.pts[w.pts.length - 1], c = l.ctx; c.beginPath(); c.moveTo(l.X(0), l.Y(0)); c.lineTo(l.X(e[0]), l.Y(e[1])); c.strokeStyle = PAL.sheet; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = PAL.ink; c.lineWidth = 2.2; c.stroke(); }, onTick: () => side() });
  const mean = (a, k) => { const b = a.slice(-k); return Math.sqrt(b.reduce((x, y) => x + y * y, 0) / Math.max(1, b.length)); };
  const side = () => {
    const P = Pin; P.clear(); const A = axes(P, { x: [0, T], y: [0, 3], left: P.font * 1.6, right: P.font * 0.6, top: P.font * 1.7, bottom: P.font * 1.7, yt: [0, 1, 2, 3], xt: [[T * 0.86, T + ' steps']], yl: P.W < P.font * 12 ? 'length' : 'length of the weights' });
    P.line(hist.r.map((v, i) => [A.X(i), A.Y(v)]), PAL.ink, 2.2);
  };
  const racer = () => {
    const r = rng(seed); let w = [1.0, -0.25]; hist.r.length = hist.turn.length = 0; hist.r.push(Math.hypot(w[0], w[1]));
    return { pts: [w.slice()], color: PAL.trail, max: T, style: { dots: false, width: 1.7 }, step() {
      const R0 = Math.hypot(w[0], w[1]), ph = Math.atan2(w[1], w[0]), gt = (Math.sin(ph - BEST) + S * r.gauss()) / R0, k = mode === 'decay' ? 1 - eta * lam : 1;
      w = [w[0] * k + eta * gt * Math.sin(ph), w[1] * k - eta * gt * Math.cos(ph)];
      if (mode === 'fixed') { const q = Math.hypot(w[0], w[1]); w = [w[0] / q * R0, w[1] / q * R0]; }
      hist.turn.push(Math.abs(Math.atan2(w[1], w[0]) - ph)); hist.r.push(Math.hypot(w[0], w[1])); return w.slice();
    } };
  };
  loop.onIdle = () => {
    side(); const R1 = hist.r[hist.r.length - 1], t1 = mean(hist.turn.slice(0, 40), 40), t2 = mean(hist.turn, 150), deg = v => (v * 180 / Math.PI).toFixed(1) + '°';
    read.textContent = mode === 'none' ? `Length ${hist.r[0].toFixed(1)} → ${R1.toFixed(1)}. The turn per step fell from ${deg(t1)} to ${deg(t2)}, although the learning rate never changed.`
      : mode === 'decay' ? `The length settles near ${mean(hist.r, 150).toFixed(2)}. Turn per step ${deg(t2)}; the formula √(2ηλ) gives ${deg(Math.sqrt(2 * eta * lam))}.`
      : `The length is held at ${R1.toFixed(2)}. Now the learning rate alone sets the turn per step: ${deg(t2)}.`;
  };
  const run = animate => { loop.clear(); if (animate) read.textContent = 'Walking…'; loop.add(racer()); if (!animate) loop.finish(); };
  const seg = segmented('scalemode', [['none', 'No decay'], ['decay', 'Weight decay'], ['fixed', 'Fixed length']], mode, k => { mode = k; run(true); });
  const eS = slider({ label: 'η', aria: 'Learning rate', min: 0.05, max: 0.3, step: 0.05, value: eta, format: v => v.toFixed(2), oninput: v => { eta = v; run(false); } });
  const lS = slider({ label: 'λ', aria: 'Weight decay', min: 0.01, max: 0.08, step: 0.01, value: lam, format: v => v.toFixed(2), oninput: v => { lam = v; run(false); } });
  host.append(h('div', { class: 'ctl' }, seg, eS, lS), read);
  run(true);
  ctx.onResize(() => { m.land.fit(); Pin.fit(); loop.draw(); side(); });
  return { set(k) { mode = k; seg.querySelectorAll('input').forEach(i => { i.checked = i.value === k; }); run(true); } };
};

/* ================================================================ sam: sharp and wide minima, a shifted test loss, and what SAM sees */
VIS.sam = (host, ctx) => {
  const f = w => 1.32 + 0.012 * w * w - 1.12 * Math.exp(-Math.pow((w + 1.35) / 0.11, 2) / 2) - 0.98 * Math.exp(-Math.pow((w - 1.05) / 0.6, 2) / 2) - 0.1 * Math.exp(-Math.pow((w + 0.55) / 0.35, 2) / 2);
  const X = [-2.7, 3], N = 760, xs = Array.from({ length: N + 1 }, (_, i) => X[0] + (X[1] - X[0]) * i / N), ys = xs.map(f);
  let shift = 0, rho = 0;
  const P = chartBox(host, 'A loss with one narrow deep minimum and one wide minimum.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const env = r => xs.map((x, i) => { const k = Math.round(r / (X[1] - X[0]) * N); let v = -Infinity; for (let j = Math.max(0, i - k); j <= Math.min(N, i + k); j++) if (ys[j] > v) v = ys[j]; return v; });
  const low = (v, a, b) => { let k = -1; xs.forEach((x, i) => { if (x >= a && x <= b && (k < 0 || v[i] < v[k])) k = i; }); return k; };
  const iS = low(ys, -2, -0.9), iW = low(ys, 0.2, 2);
  const draw = () => {
    P.fit(); P.clear();
    const A = axes(P, { x: X, y: [0, 1.75], left: P.font * 2.4, right: P.font, yt: [0, 0.5, 1, 1.5], xt: [], xl: 'one direction in weight space', yl: 'loss' });
    if (rho > 0) {
      const e = env(rho), c = P.c; c.beginPath(); xs.forEach((x, i) => { i ? c.lineTo(A.X(x), A.Y(e[i])) : c.moveTo(A.X(x), A.Y(e[i])); }); for (let i = N; i >= 0; i--) c.lineTo(A.X(xs[i]), A.Y(ys[i])); c.closePath(); c.fillStyle = 'rgba(181,23,107,.1)'; c.fill();
      P.line(xs.map((x, i) => [A.X(x), A.Y(e[i])]), PAL.trail, 3);
      const k = low(e, X[0] + 0.2, X[1] - 0.2); const px = A.X(xs[k]), py = A.Y(e[k]), ty = A.Y(1.12); P.line([[px, py], [px, ty + P.font * 0.5]], PAL.trail, 1.4); P.dot(px, py, 8, PAL.trail, true); P.text('lowest for SAM', px, ty, { align: 'center', color: PAL.trail, bold: true, halo: true });
    }
    if (shift) P.line(xs.map(x => [A.X(x), A.Y(f(x - shift))]), PAL.heather, 2.6, [8, 6]);
    P.line(xs.map((x, i) => [A.X(x), A.Y(ys[i])]), PAL.ink, 3);
    const mark = (i, t, side) => {
      const x = A.X(xs[i]), y = A.Y(ys[i]); P.dot(x, y, 7, PAL.ink, true); P.text(t, x, A.Y(0) - P.font * 0.5, { align: 'center', halo: true });
      if (shift) { const y2 = A.Y(f(xs[i] - shift)); P.line([[x, y], [x, y2]], PAL.heather, 2.2, [3, 4]); P.dot(x, y2, 7, PAL.heather, true); }
    };
    mark(iS, 'narrow'); mark(iW, 'wide');
    const tS = f(xs[iS] - shift), tW = f(xs[iW] - shift), e = rho > 0 ? env(rho) : null;
    read.textContent = rho > 0 ? `Within a distance of ρ = ${rho.toFixed(2)}, the worst loss around the narrow minimum is ${e[iS].toFixed(2)}, around the wide one ${e[iW].toFixed(2)}.` + (e[iW] < e[iS] ? ' SAM settles in the wide one.' : '')
      : shift ? `Shift the loss by ${shift.toFixed(2)}, as test data would: the narrow minimum goes from ${ys[iS].toFixed(2)} to ${tS.toFixed(2)}, the wide one from ${ys[iW].toFixed(2)} to ${tW.toFixed(2)}.`
      : `Training loss: ${ys[iS].toFixed(2)} at the narrow minimum, ${ys[iW].toFixed(2)} at the wide one.`;
  };
  const dS = slider({ label: 'Shift to test data', min: 0, max: 0.4, step: 0.02, value: 0, format: v => v.toFixed(2), oninput: v => { shift = v; draw(); } });
  const rS = slider({ label: 'SAM radius ρ', min: 0, max: 0.6, step: 0.02, value: 0, format: v => v.toFixed(2), oninput: v => { rho = v; draw(); } });
  host.append(h('div', { class: 'ctl' }, dS, rS), h('div', { class: 'ctl' }, legend([[PAL.ink, 'training loss'], [PAL.heather, 'test loss'], [PAL.trail, 'worst loss within ρ']])), read);
  draw(); ctx.onResize(draw);
  /* a demo step moves a slider smoothly */
  const glide = (get, set, to) => { const from = get(); let t = 0; Anim.every(30, () => { t = Math.min(1, t + 0.06); set(+(from + (to - from) * (1 - Math.pow(1 - t, 2))).toFixed(3)); draw(); return t < 1; }); };
  return { shift(v) { rho = 0; rS.set(0); glide(() => shift, q => { shift = q; dS.set(q); }, v); }, rho(v) { glide(() => rho, q => { rho = q; rS.set(q); }, v); }, reset() { shift = rho = 0; dS.set(0); rS.set(0); draw(); } };
};

/* ================================================================ floor: weight decay on a valley of perfect solutions */
VIS.floor = (host, ctx) => {
  const LAM = [0, 0.005, 0.01, 0.02, 0.04], ETA = 0.1, T = 4000, view = [-0.15, 3.1, 0, 2.26];
  let li = 2;
  const f = (a, b) => 0.5 * (a * b - 1) * (a * b - 1);
  const m = makeMap(host, { f, view, lo: 0, hi: 6, gamma: 0.42, levels: [0.01, 0.05, 0.15, 0.4, 0.9, 1.6, 2.6, 4, 6, 9], indexEvery: 3 }, { aria: 'The loss of a two-weight network. Its minimum is a whole curve, the hyperbola a times b equals one.' });
  m.place(2.42, 0.66, 'a × b = 1: zero loss', 'place--axis');
  m.place(view[1] - 0.05, 0.08, 'weight a →', 'place--axis place--right'); m.place(-0.1, view[3] - 0.12, '↑ weight b', 'place--axis place--left');
  const Pin = plotCanvas(m.box, 'inset inset--floor', 'Training loss and squared length of the weights against the step number.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  let H = [];
  const loop = walkerLoop(m.land, { ms: 26, under: l => {
    const c = l.ctx, pts = []; for (let i = 0; i <= 160; i++) { const a = 0.36 + (3.1 - 0.36) * i / 160; pts.push([l.X(a), l.Y(1 / a)]); }
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = 'rgba(246,250,252,.95)'; c.lineWidth = 2; c.setLineDash([2, 7]); c.lineCap = 'round'; c.stroke(); c.setLineDash([]);
    /* lines of equal length of the weights */
    for (const R0 of [Math.SQRT2, 2, 2.6]) { c.beginPath(); c.ellipse(l.X(0), l.Y(0), l.X(R0) - l.X(0), l.Y(0) - l.Y(R0), 0, -Math.PI / 2, 0); c.strokeStyle = 'rgba(15,39,56,.38)'; c.lineWidth = 1.1; c.setLineDash([5, 5]); c.stroke(); c.setLineDash([]); }
  }, over: l => l.spot(1, 1, 'smallest weights', { plate: true }), onTick: () => side() });
  const side = () => {
    const P = Pin; P.clear(); const A = axes(P, { x: [1, T], xs: 'log', y: [0, 6.4], left: P.font * 1.5, right: P.font * 0.7, top: P.font * 1.7, bottom: P.font * 2.2, yt: [0, 2, 4, 6], xt: [[1, '1'], [10, '10'], [100, '100'], [1000, '1000']], yl: P.W < P.font * 15 ? 'a² + b²' : 'a² + b²: length², sharpness', xl: '' });
    P.line(H.map((v, i) => [A.X(Math.max(1, v[0])), A.Y(v[1])]), PAL.trail, 2.4);
    if (H.length) { const e = H[H.length - 1]; P.dot(A.X(Math.max(1, e[0])), A.Y(e[1]), 4, PAL.trail, true); P.text(`step ${e[0]}`, A.R, A.T + P.font, { align: 'right', color: PAL.mute }); }
  };
  const racer = () => {
    let a = 0.4, b = 2.15, t = 0, next = 1; const lam = LAM[li]; H = [[0, a * a + b * b]];
    return { pts: [[a, b]], color: PAL.trail, max: 400, stop: () => t >= T, at: null, zero: null, style: { dots: false, width: 3 }, step() {
      /* log-spaced frames: every frame covers 6% more steps than the last, so fast and slow phases can both be seen */
      const to = Math.min(T, Math.max(t + 1, Math.round(next))); next = to * 1.06;
      while (t < to) { const e = a * b - 1; const ga = e * b + lam * a, gb = e * a + lam * b; a -= ETA * ga; b -= ETA * gb; t++; if (this.zero == null && f(a, b) < 1e-3) this.zero = t; if (this.at == null && Math.abs(a - b) < 0.1) this.at = t; }
      H.push([t, a * a + b * b]); return [a, b];
    } };
  };
  loop.onIdle = () => {
    side(); const w = loop.ws[0]; if (!w) return; const lam = LAM[li], e = w.pts[w.pts.length - 1];
    read.textContent = lam === 0 ? `Zero loss after ${w.zero} steps, and then nothing moves: a = ${e[0].toFixed(2)}, b = ${e[1].toFixed(2)} for ever.`
      : `The gradient needs ${w.zero || 'a few'} steps to the floor, weight decay ${w.at ? w.at.toLocaleString('en-US') : 'more than ' + T.toLocaleString('en-US')} steps along it (λ = ${lam}).`;
  };
  const run = animate => { loop.clear(); if (animate) read.textContent = 'Walking…'; loop.add(racer()); if (!animate) loop.finish(); };
  const lS = slider({ label: 'Weight decay λ', min: 0, max: LAM.length - 1, step: 1, value: li, format: v => String(LAM[v]), oninput: v => { li = v; run(false); } });
  host.append(h('div', { class: 'ctl' }, lS, button('Walk again', () => run(true))), read);
  run(true);
  ctx.onResize(() => { m.land.fit(); Pin.fit(); loop.draw(); side(); });
  return { set(v) { li = LAM.indexOf(v); lS.set(li); run(true); } };
};
