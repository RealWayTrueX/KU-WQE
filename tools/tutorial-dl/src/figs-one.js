/* One interactive figure per slide. Each VIS.<name>(host, ctx) builds its figure inside host.
   ctx.go(id) jumps to a slide; ctx.onResize(fn) registers a redraw; ctx.first is true the first time a slide is shown. */
const VIS = {};

/* ---------- shared landscapes ---------- */
const WELLS = [[2.2, 1.6, -0.6, 0.9], [1.4, -1.8, 1.0, 0.8], [1.0, -0.9, -1.7, 0.6], [0.8, 0.6, 1.8, 0.55], [-0.9, 0.0, 0.2, 0.7]];
function fRange(x, y) {
  let v = 0.10 * (x * x + 1.3 * y * y);
  for (const [A, a, b, s] of WELLS) v -= A * Math.exp(-((x - a) * (x - a) + (y - b) * (y - b)) / (2 * s * s));
  return v;
}
const gRange = numGrad(fRange);
const RANGE_MINIMA = [[1.54, -0.57, -1.87], [-1.69, 0.91, -0.96], [-0.82, -1.55, -0.60], [0.60, 1.66, -0.37]];
const RANGE_LEVELS = (() => { const a = []; for (let v = -1.8; v <= 3.01; v += 0.2) a.push(+v.toFixed(2)); return a; })();
const nearestMin = p => { let best = 0, bd = Infinity; RANGE_MINIMA.forEach((m, i) => { const d = Math.hypot(p[0] - m[0], p[1] - m[1]); if (d < bd) { bd = d; best = i; } }); return bd < 0.35 ? best : -1; };

const DIV_WELLS = [[1.35, 1.5, -0.95, 0.6], [1.05, 3.3, 0.85, 0.55], [0.95, 1.45, 1.55, 0.5], [0.75, 3.5, -1.6, 0.45]];
function fDivide(x, y) {
  const s = 1 / (1 + Math.exp(-3 * x));
  const B = 0.22 * ((x + 2.4) * (x + 2.4) + 1.1 * y * y) - 1.2;
  let N = 0.10 * ((x - 2.4) * (x - 2.4) + y * y) - 0.1;
  for (const [A, a, b, w] of DIV_WELLS) N -= A * Math.exp(-((x - a) * (x - a) + (y - b) * (y - b)) / (2 * w * w));
  return (1 - s) * B + s * N + 0.9 * Math.exp(-x * x / (2 * 0.4 * 0.4));
}
const gDivide = numGrad(fDivide);

function quad(a, b, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot);
  return {
    f: (x, y) => { const u = c * x + s * y, v = -s * x + c * y; return 0.5 * (a * u * u + b * v * v); },
    grad: (x, y) => { const u = c * x + s * y, v = -s * x + c * y; return [c * a * u - s * b * v, s * a * u + c * b * v]; },
    hess: () => [a * c * c + b * s * s, (a - b) * c * s, a * s * s + b * c * c]
  };
}
const LAB_VIEW = [-4.3, 4.3, -3, 3];
const quadSpec = q => Object.assign({ f: q.f, view: LAB_VIEW }, autoLevels(q.f, LAB_VIEW, { n: 13, power: 2, lo: 0 }));
const stepsWord = n => n + (n === 1 ? ' step' : ' steps');

/* ================================================================ 1 hero */
VIS.hero = (host, ctx) => {
  const lv = []; for (let v = -1.8; v <= 5.61; v += 0.2) lv.push(+v.toFixed(2));
  const spec = { f: fRange, lo: -1.9, hi: 4.4, gamma: 0.8, levels: lv, indexEvery: 5,
    fitView: (W, H) => { const w = 11.2, hh = w * H / W; return [-7.3, 3.9, -hh / 2, hh / 2]; } };
  const m = makeMap(host, spec, { cls: 'map--bleed', aria: 'A loss landscape with several valleys. Red lines are gradient-descent paths running downhill.' });
  const loop = walkerLoop(m.land, { perTick: 2, ms: 30 });
  const drop = p => {
    if (loop.ws.length >= 9) loop.drop(1);
    loop.add(walker('gd', p, gRange, { eta: 0.09 }, { max: 500, style: { dots: false, width: 2.6 }, stop: q => { const g = gRange(q[0], q[1]); return Math.hypot(g[0], g[1]) < 2e-3; } }));
  };
  [[-3.3, 1.9], [3.4, 1.7], [0.1, -2.1], [-3.0, -1.4], [3.3, -1.9]].forEach(drop);
  m.cv.addEventListener('click', ev => drop(m.land.fromEvent(ev)));
  m.cv.style.cursor = 'crosshair';
  host.append(h('p', { class: 'hero-hint' }, 'Click the map to start a descent'));
  ctx.onResize(() => { m.land.fit(); loop.draw(); });
};

/* ================================================================ 2 engine */
VIS.engine = host => {
  const rows = [
    ['Linear regression', R`\tfrac1n\lVert y-X\theta\rVert^2`, 'closed form', 1],
    ['Logistic regression', R`-\tfrac1n\textstyle\sum_i\ln p_\theta(y_i\mid x_i)`, 'gradient steps', 1],
    ['Support vector machine', R`\tfrac12\lVert w\rVert^2+C\textstyle\sum_i\max\big(0,\,1-y_if(x_i)\big)`, 'quadratic program', 1],
    ['k-means', R`\textstyle\sum_k\sum_{i\in C_k}\lVert x_i-\mu_k\rVert^2`, 'alternating steps', 0],
    ['Neural network', R`-\tfrac1n\textstyle\sum_i\ln p_\theta(y_i\mid x_i)`, 'SGD', 0],
    ['GPT', R`-\tfrac1T\textstyle\sum_t\ln p_\theta(x_t\mid x_{<t})`, 'AdamW', 0]
  ];
  host.append(
    h('table', { class: 'ledger' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Learner'), h('th', {}, 'What it minimizes'), h('th', {}, 'How'))),
      h('tbody', {}, rows.map(r => h('tr', {},
        h('th', { scope: 'row' }, h('i', { class: 'chip', style: `--c:${r[3] ? PAL.basin : PAL.heather}` }), r[0]),
        h('td', { html: tex(r[1]) }), h('td', {}, r[2]))))),
    legend([[PAL.basin, 'convex problem'], [PAL.heather, 'non-convex problem']]));
  const trs = Array.from(host.querySelectorAll('tbody tr'));
  return { mark: list => trs.forEach((tr, k) => tr.classList.toggle('is-dim', !list.includes(k))) };
};

/* ================================================================ 3 divide */
VIS.divide = (host, ctx) => {
  const view = [-4.8, 4.8, -3.34, 3.34];
  const spec = Object.assign({ f: fDivide, view, indexEvery: 5 }, autoLevels(fDivide, view, { n: 24 }), { gamma: 0.9 });
  const m = makeMap(host, spec, { aria: 'A map split by a ridge. Left of the ridge is one smooth basin; right of it are several separate valleys.' });
  m.place(-2.4, 3.15, 'Convex country', 'place--region');
  m.place(2.5, 3.15, 'Non-convex ranges', 'place--region');
  m.place(0, -3.2, 'the divide', 'place--ridge');
  [[-3.35, 1.25, 'Least squares'], [-1.35, 1.2, 'Logistic regression'], [-3.3, -1.3, 'Ridge, lasso'], [-1.45, -1.25, 'SVM'],
   [1.45, 2.25, 'k-means'], [3.35, 1.55, 'Neural networks'], [1.55, -1.75, 'Gaussian mixtures'], [3.5, -2.3, 'GPT']].forEach(p => m.place(p[0], p[1], p[2]));
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const ends = { L: [], R: [] }, count = { L: 0, R: 0 };
  const report = () => {
    const part = (n, k, side) => n ? `${side}: ${n} ${n === 1 ? 'path' : 'paths'}, ${k} ${k === 1 ? 'destination' : 'destinations'}.` : '';
    read.textContent = [part(count.L, ends.L.length, 'Left of the divide'), part(count.R, ends.R.length, 'Right')].filter(Boolean).join(' ') || 'Click either side of the divide to release a walker.';
  };
  const loop = walkerLoop(m.land, { perTick: 2, ms: 30 });
  const drop = p => {
    const side = p[0] < 0 ? 'L' : 'R';
    loop.add(walker('gd', p, gDivide, { eta: 0.1 }, {
      max: 600, style: { dots: false }, stop: q => { const g = gDivide(q[0], q[1]); return Math.hypot(g[0], g[1]) < 2e-3; },
      onDone: w => { const e = w.pts[w.pts.length - 1], s2 = e[0] < 0 ? 'L' : 'R'; count[side]++; if (!ends[s2].some(q => Math.hypot(q[0] - e[0], q[1] - e[1]) < 0.3)) ends[s2].push(e); report(); }
    }));
  };
  [[-4.3, 2.9], [-0.75, -3.0], [-3.9, -2.6], [0.8, 3.0], [4.4, 2.6], [0.75, -0.2], [4.3, -0.6], [2.4, -3.2]].forEach(drop);
  m.cv.addEventListener('click', ev => drop(m.land.fromEvent(ev)));
  m.cv.style.cursor = 'crosshair';
  host.append(h('div', { class: 'ctl' }, button('Clear the paths', () => { loop.clear(); ends.L.length = ends.R.length = 0; count.L = count.R = 0; report(); })), read);
  report();
  ctx.onResize(() => { m.land.fit(); loop.draw(); });
};

/* ================================================================ 4 chord */
VIS.chord = host => {
  const FN = {
    sq: { label: R`x^2`, f: x => x * x, dom: [-2.4, 2.4], convex: true },
    abs: { label: R`|x|`, f: Math.abs, dom: [-2.4, 2.4], convex: true },
    soft: { label: R`\ln(1+e^{x})`, f: x => Math.log(1 + Math.exp(x)), dom: [-4, 4], convex: true },
    well: { label: R`x^4-3x^2`, f: x => x * x * x * x - 3 * x * x, dom: [-2.05, 2.05], convex: false }
  };
  const W = 720, H = 500, L = 36, Rr = 700, T = 28, B = 462;
  let key = 'sq', ta = 0.14, tb = 0.8;           /* handle positions as fractions of the domain */
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot', role: 'img', 'aria-label': 'A curve with a chord between two draggable points.' });
  const gFill = sv('g'), curve = sv('path', { class: 'pl-curve' }), chord = sv('line', { class: 'pl-chord' }), axis = sv('line', { class: 'pl-axis' });
  const ha = sv('circle', { r: 10, class: 'pl-handle', tabindex: 0, role: 'slider', 'aria-label': 'First point' }), hb = sv('circle', { r: 10, class: 'pl-handle', tabindex: 0, role: 'slider', 'aria-label': 'Second point' });
  const la = sv('text', { class: 'pl-label', 'text-anchor': 'middle' }, 'x'), lb = sv('text', { class: 'pl-label', 'text-anchor': 'middle' }, 'y');
  svg.append(axis, gFill, curve, chord, ha, hb, la, lb);
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const draw = () => {
    const F = FN[key], [d0, d1] = F.dom, f = F.f;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i <= 200; i++) { const v = f(d0 + (d1 - d0) * i / 200); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    const pad = (hi - lo) * 0.1; lo -= pad; hi += pad;
    const X = x => L + (x - d0) / (d1 - d0) * (Rr - L), Y = y => B - (y - lo) / (hi - lo) * (B - T);
    let d = '';
    for (let i = 0; i <= 240; i++) { const x = d0 + (d1 - d0) * i / 240; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); }
    curve.setAttribute('d', d);
    const y0 = clamp(Y(0), T, B); setAttrs(axis, { x1: L, x2: Rr, y1: y0, y2: y0 });
    const a = d0 + (d1 - d0) * Math.min(ta, tb), b = d0 + (d1 - d0) * Math.max(ta, tb), fa = f(a), fb = f(b);
    const line = x => fa + (fb - fa) * (x - a) / ((b - a) || 1e-9);
    let good = '', bad = '', dips = false; const N = 90;
    for (let i = 0; i < N; i++) {
      const x1 = a + (b - a) * i / N, x2 = a + (b - a) * (i + 1) / N, mid = (x1 + x2) / 2, below = line(mid) < f(mid) - 1e-9;
      const q = `M${X(x1).toFixed(1)} ${Y(line(x1)).toFixed(1)}L${X(x2).toFixed(1)} ${Y(line(x2)).toFixed(1)}L${X(x2).toFixed(1)} ${Y(f(x2)).toFixed(1)}L${X(x1).toFixed(1)} ${Y(f(x1)).toFixed(1)}Z`;
      if (below) { bad += q; dips = true; } else good += q;
    }
    gFill.replaceChildren(sv('path', { d: good, class: 'pl-good' }), sv('path', { d: bad, class: 'pl-bad' }));
    setAttrs(chord, { x1: X(a), y1: Y(fa), x2: X(b), y2: Y(fb), class: 'pl-chord' + (dips ? ' is-bad' : '') });
    const pa = [X(d0 + (d1 - d0) * ta), Y(f(d0 + (d1 - d0) * ta))], pb = [X(d0 + (d1 - d0) * tb), Y(f(d0 + (d1 - d0) * tb))];
    setAttrs(ha, { cx: pa[0], cy: pa[1] }); setAttrs(hb, { cx: pb[0], cy: pb[1] });
    setAttrs(la, { x: pa[0], y: pa[1] - 20 }); setAttrs(lb, { x: pb[0], y: pb[1] - 20 });
    read.textContent = F.convex ? 'The chord stays on or above the curve wherever you put the points: convex.'
      : dips ? 'This chord passes under the curve. One failing chord is enough: not convex.'
      : 'This chord is fine. Drag a point across the hump in the middle to find one that fails.';
  };
  let drag = null;
  const frac = ev => { const r = svg.getBoundingClientRect(); return clamp(((ev.clientX - r.left) / r.width * W - L) / (Rr - L), 0, 1); };
  svg.addEventListener('pointerdown', ev => { const t = frac(ev); drag = Math.abs(t - ta) <= Math.abs(t - tb) ? 'a' : 'b'; svg.setPointerCapture(ev.pointerId); if (drag === 'a') ta = t; else tb = t; draw(); });
  svg.addEventListener('pointermove', ev => { if (!drag) return; if (drag === 'a') ta = frac(ev); else tb = frac(ev); draw(); });
  svg.addEventListener('pointerup', () => { drag = null; });
  const keymove = which => ev => { const s = ev.key === 'ArrowLeft' ? -0.02 : ev.key === 'ArrowRight' ? 0.02 : 0; if (!s) return; ev.preventDefault(); ev.stopPropagation(); if (which === 'a') ta = clamp(ta + s, 0, 1); else tb = clamp(tb + s, 0, 1); draw(); };
  ha.addEventListener('keydown', keymove('a')); hb.addEventListener('keydown', keymove('b'));
  host.append(h('div', { class: 'map map--plot' }, svg),
    h('div', { class: 'ctl' }, segmented('chordfn', Object.keys(FN).map(k => [k, tex(FN[k].label)]), key, k => { key = k; draw(); })), read);
  draw();
};

/* ================================================================ 5 newton */
VIS.newton = host => {
  const NF = {
    bowl: { label: R`\tfrac12x^2+e^{-x}`, f: x => 0.5 * x * x + Math.exp(-x), d1: x => x - Math.exp(-x), d2: x => 1 + Math.exp(-x), dom: [-1.6, 3.6], yr: [0.1, 6.9], xs: 0.5671432904, start: 3 },
    cosh: { label: R`\ln(e^{x}+e^{-x})`, f: x => Math.log(Math.exp(x) + Math.exp(-x)), d1: Math.tanh, d2: x => 1 / (Math.cosh(x) * Math.cosh(x)), dom: [-3.4, 3.4], yr: [0.35, 3.75], xs: 0, start: 1.25 }
  };
  const ETA = 0.3, W = 720, H = 372, L = 30, Rr = 700, T = 18, B = 340;
  let key = 'bowl', F, xn, xg, hist;
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot', role: 'img', 'aria-label': 'A curve, the current point, and the parabola Newton fits at that point.' });
  svg.append(sv('defs', {}, sv('clipPath', { id: 'nwclip' }, sv('rect', { x: L, y: T, width: Rr - L, height: B - T }))));
  const layer = sv('g'); svg.append(layer);
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const tbody = h('tbody');
  const table = h('table', { class: 'ledger ledger--tight' }, h('thead', {}, h('tr', {}, h('th', {}, 'Step'), h('th', {}, 'Newton: distance to the minimum'), h('th', {}, `Gradient descent, η = ${ETA}`))), tbody);
  const X = x => L + (x - F.dom[0]) / (F.dom[1] - F.dom[0]) * (Rr - L), Y = y => B - (y - F.yr[0]) / (F.yr[1] - F.yr[0]) * (B - T);
  const reset = x0 => { F = NF[key]; xn = xg = (x0 == null ? F.start : x0); hist = [[xn, xg]]; draw(); };
  const draw = () => {
    const kids = [sv('line', { class: 'pl-axis', x1: L, x2: Rr, y1: B, y2: B })];
    let d = '';
    for (let i = 0; i <= 240; i++) { const x = F.dom[0] + (F.dom[1] - F.dom[0]) * i / 240; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(F.f(x)).toFixed(1); }
    kids.push(sv('path', { class: 'pl-curve', d }));
    kids.push(sv('path', { class: 'pl-spot', d: `M${X(F.xs)} ${B - 9}l7 11h-14z` }), sv('text', { class: 'pl-note', x: X(F.xs), y: B + 22, 'text-anchor': 'middle' }, 'minimum'));
    const off = !isFinite(xn) || xn < F.dom[0] || xn > F.dom[1];
    if (xg >= F.dom[0] && xg <= F.dom[1]) kids.push(sv('circle', { class: 'pl-gd', r: 6.5, cx: X(xg), cy: Y(F.f(xg)) }));
    if (!off) {
      const f0 = F.f(xn), g = F.d1(xn), c = F.d2(xn), nx = xn - g / c;
      let q = '';
      for (let i = 0; i <= 160; i++) { const x = F.dom[0] + (F.dom[1] - F.dom[0]) * i / 160, v = f0 + g * (x - xn) + 0.5 * c * (x - xn) * (x - xn); q += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + clamp(Y(v), -400, 900).toFixed(1); }
      kids.push(sv('path', { class: 'pl-model', d: q, 'clip-path': 'url(#nwclip)' }));
      const nxc = clamp(nx, F.dom[0], F.dom[1]), vy = f0 - 0.5 * g * g / c;
      if (nx >= F.dom[0] && nx <= F.dom[1]) kids.push(sv('line', { class: 'pl-drop', x1: X(nx), x2: X(nx), y1: clamp(Y(vy), T, B), y2: Y(F.f(nx)) }), sv('circle', { class: 'pl-next', r: 7, cx: X(nx), cy: Y(F.f(nx)) }));
      else kids.push(sv('text', { class: 'pl-note pl-note--warn', x: X(nxc) + (nx > 0 ? -8 : 8), y: T + 18, 'text-anchor': nx > 0 ? 'end' : 'start' }, nx > 0 ? 'next step lands off the map \u2192' : '\u2190 next step lands off the map'));
      kids.push(sv('circle', { class: 'pl-newton', r: 8, cx: X(xn), cy: Y(f0) }));
    }
    layer.replaceChildren(...kids);
    const k = hist.length - 1, first = Math.max(0, hist.length - 4);
    tbody.replaceChildren(...hist.slice(first).map((r, i) => h('tr', {}, h('td', {}, String(first + i)), h('td', { class: 'num' }, sci(Math.abs(r[0] - F.xs))), h('td', { class: 'num' }, sci(Math.abs(r[1] - F.xs))))));
    read.textContent = off ? 'Newton has left the map. This far out the parabola was a poor model; a damped step would have been shorter.'
      : k === 0 ? 'The dashed parabola matches the slope and curvature at the red point. Its lowest point is where Newton goes next.'
      : Math.abs(xn - F.xs) < 1e-9 ? `After ${stepsWord(k)} Newton is at the minimum to nine digits. Gradient descent is still ${sci(Math.abs(xg - F.xs))} away.`
      : `After ${stepsWord(k)}: Newton is ${sci(Math.abs(xn - F.xs))} from the minimum, gradient descent ${sci(Math.abs(xg - F.xs))}.`;
  };
  const step = () => { if (isFinite(xn) && Math.abs(xn) < 1e6) xn = xn - F.d1(xn) / F.d2(xn); xg = xg - ETA * F.d1(xg); hist.push([xn, xg]); draw(); };
  svg.addEventListener('click', ev => { const r = svg.getBoundingClientRect(); const x = F.dom[0] + ((ev.clientX - r.left) / r.width * W - L) / (Rr - L) * (F.dom[1] - F.dom[0]); reset(clamp(x, F.dom[0] + 0.05, F.dom[1] - 0.05)); });
  svg.style.cursor = 'crosshair';
  host.append(h('div', { class: 'map map--plot map--short' }, svg),
    h('div', { class: 'ctl' }, button('Take a step', step, true), button('Start again', () => reset()),
      segmented('newtonfn', [['bowl', tex(NF.bowl.label)], ['cosh', tex(NF.cosh.label)]], key, k => { key = k; reset(); }),
      legend([[PAL.trail, 'Newton'], [PAL.ink, 'gradient descent']])),
    read, table);
  reset();
};

/* ================================================================ 6 gradient descent */
VIS.gd = (host, ctx) => {
  const Lc = 4, q = quad(1, Lc), m = makeMap(host, quadSpec(q));
  let eta = 0.12, start = [-3.3, 2.2];
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const loop = walkerLoop(m.land, { ms: 48, over: l => l.cross(0, 0) });
  const mk = () => walker('gd', start, q.grad, { eta }, { max: 160, stop: p => Math.hypot(p[0], p[1]) < 0.02 });
  const report = () => {
    const w = loop.ws[0]; if (!w) return;
    const n = w.pts.length - 1, e = eta * Lc;
    read.textContent = `η × L = ${e.toFixed(2)}. ` + (e >= 2 ? 'Past the limit of 2: every step lands higher on the far wall than the last. It diverges.'
      : !w.done ? 'Walking…'
      : e > 1 ? `Each step overshoots the valley floor and comes back. It still converges, in ${stepsWord(n)}.`
      : n >= 160 ? 'Safe, but so slow that 160 steps were not enough.' : `Every step undershoots: safe and steady, ${stepsWord(n)}.`);
  };
  loop.onIdle = report;
  const run = animate => { loop.clear(); const w = mk(); w.onDone = report; loop.add(w); if (!animate) loop.finish(); report(); };
  const sl = slider({ label: 'Step size η', min: 0.02, max: 0.56, step: 0.01, value: eta, format: v => v.toFixed(2), oninput: v => { eta = v; run(false); } });
  m.cv.addEventListener('click', ev => { start = m.land.fromEvent(ev); run(true); });
  m.cv.style.cursor = 'crosshair';
  m.place(-3.75, -2.75, tex(R`f(x,y)=\tfrac12(x^2+4y^2)`), 'place--formula');
  host.append(h('div', { class: 'ctl' }, sl, button('Walk again', () => run(true))), read);
  run(true);
  ctx.onResize(() => { m.land.fit(); loop.draw(); });
};

/* ================================================================ 7 conditioning */
VIS.conditioning = (host, ctx) => {
  let kappa = 12, pre = false; const start = [-3.4, 1.6];
  let q = quad(1, kappa);
  const m = makeMap(host, quadSpec(q));
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const loop = walkerLoop(m.land, { ms: 45, over: l => l.cross(0, 0) });
  const run = animate => {
    q = quad(1, kappa); m.land.set(quadSpec(q)); loop.clear();
    const stop = p => Math.hypot(p[0], p[1]) < 0.02;
    const gd = walker('gd', start, q.grad, { eta: 2 / (1 + kappa) }, { max: 500, stop });
    const nw = walker('newton', start, q.grad, { hess: q.hess, color: PAL.ink }, { max: 3, stop });
    /* preconditioned: the gradient is divided by the curvature of each direction, then a cautious step of 0.4 */
    const pg = walker('gd', start, (x, y) => { const g = q.grad(x, y); return [g[0], g[1] / kappa]; }, { eta: 0.4, color: PAL.blue }, { max: 60, stop });
    loop.onIdle = () => {
      const n = gd.pts.length - 1;
      read.textContent = pre ? `κ = ${kappa}. Gradient descent: ${stepsWord(n)}. With every direction divided by its curvature: ${stepsWord(pg.pts.length - 1)}, whatever κ is.`
        : `κ = ${kappa}. Gradient descent with its best constant step: ${stepsWord(n)}. Newton: 1 step.`;
    };
    read.textContent = `κ = ${kappa}. Walking…`;
    loop.add(...(pre ? [gd, pg] : [nw, gd])); if (!animate) loop.finish();
  };
  host.append(h('div', { class: 'ctl' },
    slider({ label: 'Condition number κ', min: 1, max: 40, step: 1, value: kappa, format: v => String(v), oninput: v => { kappa = v; run(false); } }),
    check('Precondition', pre, v => { pre = v; run(true); }),
    button('Walk again', () => run(true)),
    legend([[PAL.trail, 'gradient descent'], [PAL.ink, 'Newton'], [PAL.blue, 'preconditioned']])), read);
  run(true);
  ctx.onResize(() => { m.land.fit(); loop.draw(); });
};

/* ---------- a small regression problem shared by slides 8 and 10 ---------- */
function regression(n, seed) {
  const r = rng(seed), xs = [], ys = [];
  for (let i = 0; i < n; i++) { const x = r.range(0, 3); xs.push(x); ys.push(0.8 + 1.1 * x + 0.45 * r.gauss()); }
  let mx = 0, my = 0, mxx = 0, mxy = 0, myy = 0;
  for (let i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; mxx += xs[i] * xs[i]; mxy += xs[i] * ys[i]; myy += ys[i] * ys[i]; }
  mx /= n; my /= n; mxx /= n; mxy /= n; myy /= n;
  const f = (a, b) => 0.5 * (a * a + 2 * a * b * mx + b * b * mxx) - a * my - b * mxy + 0.5 * myy;
  const grad = (a, b) => [a + b * mx - my, a * mx + b * mxx - mxy];
  const det = mxx - mx * mx, min = [(my * mxx - mx * mxy) / det, (mxy - mx * my) / det];
  const batchGrad = (a, b, idx) => { let g0 = 0, g1 = 0; for (const i of idx) { const e = a + b * xs[i] - ys[i]; g0 += e; g1 += e * xs[i]; } return [g0 / idx.length, g1 / idx.length]; };
  return { n, xs, ys, f, grad, min, fmin: f(min[0], min[1]), batchGrad };
}
const REG_VIEW = [-2.4, 3.6, -1.0, 3.17];
function regSpec(D) { const a = autoLevels(D.f, REG_VIEW, { n: 13, power: 2, lo: D.fmin }); return Object.assign({ f: D.f, view: REG_VIEW }, a); }
/* The inset shows the data and the line for the current parameters. */
function regInset(box, D) {
  const cv = h('canvas', { class: 'inset', role: 'img', 'aria-label': 'The data points and the line given by the current intercept and slope.' });
  box.append(cv);
  return (theta, batch) => {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(r.width * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
    const c = cv.getContext('2d'), W = r.width, H = r.height; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = PAL.sheet; c.fillRect(0, 0, W, H);
    const X = x => 10 + x / 3 * (W - 20), Y = y => H - 10 - (y + 3.4) / 9.6 * (H - 20);
    c.fillStyle = 'rgba(22,36,43,.62)';
    for (let i = 0; i < D.n; i++) { c.beginPath(); c.arc(X(D.xs[i]), Y(D.ys[i]), D.n > 100 ? 1.5 : 2.2, 0, 7); c.fill(); }
    if (batch) { c.fillStyle = PAL.trail; for (const i of batch) { c.beginPath(); c.arc(X(D.xs[i]), Y(D.ys[i]), 3.2, 0, 7); c.fill(); } }
    c.save(); c.beginPath(); c.rect(1, 1, W - 2, H - 2); c.clip();
    c.beginPath(); c.moveTo(X(0), Y(theta[0])); c.lineTo(X(3), Y(theta[0] + 3 * theta[1])); c.strokeStyle = PAL.trail; c.lineWidth = 2.2; c.stroke(); c.restore();
  };
}

/* ================================================================ 8 classics */
VIS.classics = (host, ctx) => {
  const D = regression(40, 7), m = makeMap(host, regSpec(D), { aria: 'Loss of a straight-line fit as a function of intercept and slope: a single elongated bowl.' });
  const inset = regInset(m.box, D), start = [-1.7, -0.5], eta = 0.3;
  m.place(REG_VIEW[1] - 0.12, REG_VIEW[2] + 0.2, 'intercept θ₀ →', 'place--axis place--right');
  m.place(REG_VIEW[0] + 0.15, REG_VIEW[3] - 0.22, '↑ slope θ₁', 'place--axis place--left');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const cur = () => { const w = loop.ws[0]; return w ? w.pts[w.pts.length - 1] : start; };
  const loop = walkerLoop(m.land, { ms: 40, over: l => l.cross(D.min[0], D.min[1]), onTick: () => inset(cur()) });
  const idle = () => { loop.clear(); inset(start); read.textContent = 'The cross marks the least-squares solution. Choose how to get there.'; };
  const walk = () => {
    loop.clear();
    const w = walker('gd', start, D.grad, { eta }, { max: 300, stop: p => Math.hypot(p[0] - D.min[0], p[1] - D.min[1]) < 0.015 });
    w.onDone = () => { const p = cur(); read.textContent = `Gradient descent: ${stepsWord(w.pts.length - 1)} to reach loss ${D.f(p[0], p[1]).toFixed(3)}. The minimum is ${D.fmin.toFixed(3)}.`; };
    read.textContent = 'Walking…'; loop.add(w);
  };
  const jump = () => {
    loop.clear(); const w = { pts: [start.slice(), D.min.slice()], step: () => null, color: PAL.trail, done: true };
    loop.put(w); inset(D.min);
    read.textContent = `Normal equation: one linear solve, loss ${D.fmin.toFixed(3)}. Intercept ${D.min[0].toFixed(2)}, slope ${D.min[1].toFixed(2)}.`;
  };
  host.append(h('div', { class: 'ctl' }, button('Walk with gradient descent', walk, true), button('Jump with the normal equation', jump), button('Reset', idle)), read);
  idle();
  ctx.onResize(() => { m.land.fit(); loop.draw(); inset(cur()); });
};

/* ================================================================ 9 lasso */
VIS.lasso = (host, ctx) => {
  const c = [2.3, 0.95], A = 1, B = 0.35, C = 0.9;             /* least-squares solution and Hessian of the smooth loss */
  const f = (x, y) => { const u = x - c[0], v = y - c[1]; return 0.5 * (A * u * u + 2 * B * u * v + C * v * v); };
  const grad = (x, y) => { const u = x - c[0], v = y - c[1]; return [A * u + B * v, B * u + C * v]; };
  const soft = (z, t) => Math.sign(z) * Math.max(Math.abs(z) - t, 0);
  const view = [-1.75, 3.6, -1.65, 2.07], start = [-1.25, 1.75], ETA = 0.16;
  let kind = 'lasso', mode = 'penalty', lam = 1.3, plain = false;
  const pen = (x, y) => kind === 'lasso' ? lam * (Math.abs(x) + Math.abs(y)) : lam * (x * x + y * y);
  const F = (x, y) => f(x, y) + pen(x, y);
  const prox = p => { const g = grad(p[0], p[1]), z = [p[0] - ETA * g[0], p[1] - ETA * g[1]]; return kind === 'lasso' ? z.map(v => soft(v, ETA * lam)) : z.map(v => v / (1 + 2 * ETA * lam)); };
  const solve = () => { let p = start; for (let i = 0; i < 3000; i++) p = prox(p); return p; };
  let sol = solve();
  const spec = () => { const g = mode === 'penalty' ? F : f, lo = mode === 'penalty' ? F(sol[0], sol[1]) : 0; return Object.assign({ f: g, view }, autoLevels(g, view, { n: 15, power: 1.9, lo })); };
  const m = makeMap(host, spec(), { aria: 'Contour map of a loss with a penalty on two weights. The contour lines bend sharply along both axes.' });
  m.place(view[1] - 0.1, -0.16, 'θ₁', 'place--axis place--right'); m.place(0.1, view[3] - 0.14, 'θ₂', 'place--axis place--left');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const under = l => {
    const g = l.ctx, line = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(l.X(x1), l.Y(y1)); g.lineTo(l.X(x2), l.Y(y2)); g.stroke(); };
    g.strokeStyle = 'rgba(22,36,43,.75)'; g.lineWidth = 1.1; line(view[0], 0, view[1], 0); line(0, view[2], 0, view[3]);
    if (mode === 'constraint') {
      const s = kind === 'lasso' ? Math.abs(sol[0]) + Math.abs(sol[1]) : Math.hypot(sol[0], sol[1]);
      g.beginPath();
      if (kind === 'lasso') { [[s, 0], [0, s], [-s, 0], [0, -s]].forEach((q, i) => i ? g.lineTo(l.X(q[0]), l.Y(q[1])) : g.moveTo(l.X(q[0]), l.Y(q[1]))); g.closePath(); }
      else g.ellipse(l.X(0), l.Y(0), l.X(s) - l.X(0), l.Y(0) - l.Y(s), 0, 0, 7);
      g.fillStyle = 'rgba(248,249,245,.62)'; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = 2; g.stroke();
      /* the contour of the loss that just touches the region */
      const v0 = f(sol[0], sol[1]); g.beginPath();
      for (let i = 0; i <= 160; i++) { const t = i / 160 * 2 * Math.PI, dx = Math.cos(t), dy = Math.sin(t), r = Math.sqrt(2 * v0 / (A * dx * dx + 2 * B * dx * dy + C * dy * dy)), x = l.X(c[0] + r * dx), y = l.Y(c[1] + r * dy); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.strokeStyle = PAL.trail; g.lineWidth = 2.2; g.stroke();
    }
    l.spot(c[0], c[1], 'no penalty');
  };
  const loop = walkerLoop(m.land, { ms: 45, under, over: l => { if (mode === 'constraint') { const g = l.ctx; g.beginPath(); g.arc(l.X(sol[0]), l.Y(sol[1]), 6, 0, 7); g.fillStyle = PAL.trail; g.fill(); g.strokeStyle = PAL.sheet; g.lineWidth = 1.8; g.stroke(); } } });
  const say = steps => {
    const z = sol.map(v => Math.abs(v) < 5e-7), name = kind === 'lasso' ? 'Lasso' : 'Ridge', where = `θ = (${fmt(sol[0])}, ${fmt(sol[1])})`;
    if (lam === 0) { read.textContent = `No penalty: the minimum is the least-squares solution, ${where}.`; return; }
    const what = kind === 'ridge' ? 'Both weights are smaller, and neither is zero.' : z[0] && z[1] ? 'The penalty is so strong that both weights are zero.' : z[1] || z[0] ? `The ${z[1] ? 'second' : 'first'} weight is exactly zero.` : 'Both weights are smaller. Raise λ until one of them reaches its crease.';
    read.textContent = mode === 'constraint' ? `${name} as a constraint: the red contour is the lowest one that touches the region, at ${where}. ${kind === 'lasso' && (z[0] !== z[1]) ? 'It touches at a corner.' : what}`
      : `${name}, λ = ${lam.toFixed(1)}: the minimum is ${where}${steps ? `, reached in ${stepsWord(steps)}` : ''}. ${what}` + (plain && kind === 'lasso' ? ' The dark path takes plain subgradient steps and keeps hopping over the crease.' : '');
  };
  const run = animate => {
    loop.clear(); sol = solve(); m.land.set(spec()); loop.draw();
    if (mode === 'constraint') { say(0); return; }
    const w = { pts: [start.slice()], color: PAL.trail, max: 90, step: () => prox(w.pts[w.pts.length - 1]), stop: p => Math.hypot(p[0] - sol[0], p[1] - sol[1]) < 4e-3 };
    const ws = [w];
    if (plain && kind === 'lasso') {
      const u = { pts: [start.slice()], color: PAL.ink, max: 45, style: { width: 1.8 }, step: () => { const p = u.pts[u.pts.length - 1], g = grad(p[0], p[1]); return [p[0] - ETA * (g[0] + lam * (Math.sign(p[0]) || 1)), p[1] - ETA * (g[1] + lam * (Math.sign(p[1]) || 1))]; } };
      ws.unshift(u);
    }
    w.onDone = () => say(w.pts.length - 1);
    if (animate) { read.textContent = 'Walking…'; loop.add(...ws); } else { loop.add(...ws); loop.finish(); }
  };
  const lamS = slider({ label: 'λ', aria: 'Penalty strength', min: 0, max: 3, step: 0.1, value: lam, format: v => v.toFixed(1), oninput: v => { lam = v; run(false); } });
  host.append(h('div', { class: 'ctl' },
    segmented('lassokind', [['lasso', 'Lasso'], ['ridge', 'Ridge']], kind, k => { kind = k; run(true); }), lamS,
    segmented('lassoview', [['penalty', 'Penalty'], ['constraint', 'Constraint']], mode, k => { mode = k; run(false); }),
    check('Compare plain subgradient steps', plain, v => { plain = v; run(true); })), read);
  run(true);
  ctx.onResize(() => { m.land.fit(); loop.draw(); });
};

/* ================================================================ 10 svm */
VIS.svm = host => {
  const pts = [[3.5, 2.5, 1, .125], [2.5, 3.5, 1, .125], [4.6, 3.4, 1, 0], [3.8, 5.0, 1, 0], [5.3, 4.7, 1, 0], [5.6, 2.9, 1, 0],
               [1, 1, -1, .25], [0.1, 1.1, -1, 0], [1.7, -0.5, -1, 0], [-0.5, 2.1, -1, 0], [0.5, -0.3, -1, 0], [-0.6, 0.3, -1, 0]];
  const S = 70, X = x => 110 + (x + 1.4) * S, Y = y => 22 + (6.0 - y) * S;
  const svg = sv('svg', { viewBox: '0 0 720 540', class: 'plot', role: 'img', 'aria-label': 'Two classes of points, the separating line, and the margin on either side of it.' });
  svg.append(sv('defs', {}, sv('clipPath', { id: 'svmclip' }, sv('rect', { x: 14, y: 14, width: 692, height: 512 })),
    sv('marker', { id: 'arr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, sv('path', { d: 'M0 0L10 5L0 10z', fill: PAL.ink }))));
  const g = sv('g', { 'clip-path': 'url(#svmclip)' }); svg.append(g);
  const lineAt = c => [X(-5), Y(c + 5), X(13), Y(c - 13)];                  /* x + y = c, drawn past the frame on both sides */
  const band = `M${X(-5)} ${Y(7)}L${X(13)} ${Y(-11)}L${X(13)} ${Y(-7)}L${X(-5)} ${Y(11)}Z`;
  g.append(sv('path', { d: band, class: 'svm-band' }));
  for (const [c, cls] of [[4, 'svm-edge'], [6, 'svm-edge'], [2, 'svm-edge']]) { const l = lineAt(c); g.append(sv('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], class: cls })); }
  { const l = lineAt(4); g.append(sv('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], class: 'svm-line' })); }
  /* margin dimension, drawn perpendicular to the boundary */
  g.append(sv('line', { x1: X(2.7), y1: Y(-0.7), x2: X(4.7), y2: Y(1.3), class: 'svm-dim', 'marker-start': 'url(#arr)', 'marker-end': 'url(#arr)' }));
  svg.append(sv('text', { x: X(4.95), y: Y(1.5), class: 'pl-label' }, 'margin'), sv('text', { x: X(4.95), y: Y(1.5) + 21, class: 'pl-label' }, '2/‖w‖ = 2.83'));
  const read = h('p', { class: 'read', 'aria-live': 'polite' }, 'Click a point to see its Lagrange multiplier.');
  const marks = pts.map(p => {
    const sup = p[3] > 0, cls = (p[2] > 0 ? 'svm-pos' : 'svm-neg') + (sup ? ' is-sv' : '');
    const el = p[2] > 0 ? sv('circle', { cx: X(p[0]), cy: Y(p[1]), r: 9, class: cls, tabindex: 0 }) : sv('rect', { x: X(p[0]) - 8, y: Y(p[1]) - 8, width: 16, height: 16, class: cls, tabindex: 0 });
    const ring = sup ? sv('circle', { cx: X(p[0]), cy: Y(p[1]), r: 17, class: 'svm-ring' }) : null;
    const pick = () => {
      marks.forEach(mk => mk.el.classList.remove('is-picked')); el.classList.add('is-picked');
      read.textContent = sup ? `α = ${p[3]}: a support vector. It lies exactly on the margin, and w is built from points like it.`
        : 'α = 0: not a support vector. Delete this point and the boundary does not move.';
    };
    el.addEventListener('click', pick); el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); pick(); } });
    if (ring) svg.append(ring); svg.append(el);
    return { el, pick };
  });
  host.append(h('div', { class: 'map map--plot' }, svg),
    h('div', { class: 'ctl' }, legend([[PAL.basin, 'class +1'], [PAL.ink, 'class −1', 'square'], [PAL.trail, 'support vector', 'ring']])), read);
  return { pick: i => marks[i].pick() };
};

/* ================================================================ 11 sgd */
VIS.sgd = (host, ctx) => {
  const D = regression(200, 11), m = makeMap(host, regSpec(D));
  const inset = regInset(m.box, D), start = [-1.7, -0.5], ETA = 0.12, PASSES = 5, SIZES = [1, 4, 16, 64, 200];
  let bi = 1, decay = false, seed = 3, lastBatch = null;
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const cur = () => { const w = loop.ws[0]; return w ? w.pts[w.pts.length - 1] : start; };
  const loop = walkerLoop(m.land, { ms: 30, over: l => l.cross(D.min[0], D.min[1]), onTick: () => inset(cur(), lastBatch) });
  const run = animate => {
    loop.clear();
    const Bsz = SIZES[bi], r = rng(seed), total = Math.ceil(PASSES * D.n / Bsz);
    let p = start.slice(), t = 0, order = [], pos = 0;
    const step = () => {
      if (pos + Bsz > order.length) { order = Array.from({ length: D.n }, (_, i) => i); for (let i = D.n - 1; i > 0; i--) { const j = r.int(i + 1); [order[i], order[j]] = [order[j], order[i]]; } pos = 0; }
      lastBatch = order.slice(pos, pos + Bsz); pos += Bsz;
      const g = D.batchGrad(p[0], p[1], lastBatch), e = decay ? ETA / (1 + 4 * t / total) : ETA; t++;
      p = [p[0] - e * g[0], p[1] - e * g[1]]; return p;
    };
    const w = { pts: [start.slice()], step, color: PAL.trail, max: total, style: { dots: total <= 60, width: total > 300 ? 1.5 : 2.2 } };
    const report = () => { const q = cur(); read.textContent = `Batch size ${Bsz}: ${PASSES} passes over ${D.n} points give ${total.toLocaleString('en-US')} ${total === 1 ? 'update' : 'updates'}. Loss ${D.f(q[0], q[1]).toFixed(3)}; the minimum is ${D.fmin.toFixed(3)}.`; };
    w.onDone = report;
    loop.perTick = Math.max(1, Math.round(total / 140));
    loop.add(w); if (!animate) loop.finish(); else read.textContent = 'Walking…';
    if (w.done) report();
  };
  host.append(h('div', { class: 'ctl' },
    slider({ label: 'Batch size', min: 0, max: 4, step: 1, value: bi, format: v => String(SIZES[v]) + (SIZES[v] === 200 ? ' (all the data)' : ''), oninput: v => { bi = v; run(false); } }),
    check('Decay the step size', decay, v => { decay = v; run(false); }),
    button('Run again', () => { seed++; run(true); }, true)), read);
  run(true);
  ctx.onResize(() => { m.land.fit(); loop.draw(); inset(cur(), lastBatch); });
};

/* ================================================================ 12 momentum */
VIS.momentum = (host, ctx) => {
  const q = quad(1, 30), m = makeMap(host, quadSpec(q)), start = [-3.5, 1.2], ETA = 0.05;
  let beta = 0.7;
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const loop = walkerLoop(m.land, { ms: 45, over: l => l.cross(0, 0) });
  const stop = p => Math.hypot(p[0], p[1]) < 0.02;
  const run = animate => {
    loop.clear();
    const gd = walker('gd', start, q.grad, { eta: ETA, color: PAL.ink }, { max: 400, stop });
    const mo = walker('momentum', start, q.grad, { eta: ETA, beta }, { max: 400, stop });
    const done = () => {
      const a = mo.pts.length - 1, b = gd.pts.length - 1;
      read.textContent = `β = ${beta.toFixed(2)}: ${stepsWord(a)} with momentum, ${b} without. ` + (beta === 0 ? 'With β = 0 the two methods are the same.' : a > b ? 'Too much inertia: the walker overshoots the minimum and has to swing back.' : beta >= 0.85 ? 'It arrives sooner, but it is starting to overshoot.' : '');
    };
    loop.onIdle = done; read.textContent = 'Walking…';
    loop.add(gd, mo); if (!animate) loop.finish();
  };
  host.append(h('div', { class: 'ctl' },
    slider({ label: 'Momentum β', min: 0, max: 0.95, step: 0.05, value: beta, format: v => v.toFixed(2), oninput: v => { beta = v; run(false); } }),
    button('Walk again', () => run(true)),
    legend([[PAL.trail, 'with momentum'], [PAL.ink, 'plain gradient descent']])), read);
  run(true);
  ctx.onResize(() => { m.land.fit(); loop.draw(); });
};

/* ================================================================ 13 adam */
VIS.adam = (host, ctx) => {
  const Bc = 6, U0 = [-3.3, 1.1], KAPPAS = [50, 150, 400, 1000, 2500], MAXS = 200;
  const KIND = [['gd', 'gradient descent', PAL.ink, { eta: 0.3 }], ['momentum', 'momentum', PAL.blue, { eta: 0.3, beta: 0.9 }], ['adam', 'Adam', PAL.trail, { eta: 0.15 }]];
  let ki = 1, rot = false, q = quad(Bc / KAPPAS[ki], Bc, 0);
  const m = makeMap(host, quadSpec(q));
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const loop = walkerLoop(m.land, { ms: 40, max: MAXS, over: l => l.cross(0, 0) });
  /* settling time: the first step after which the walker stays within 0.1 of the minimum */
  const settle = w => { let last = -1; w.pts.forEach((p, i) => { if (Math.hypot(p[0], p[1]) >= 0.1) last = i; }); return last + 1 >= w.pts.length ? null : last + 1; };
  const run = animate => {
    const ang = rot ? Math.PI / 4 : 0, c = Math.cos(ang), s = Math.sin(ang);
    q = quad(Bc / KAPPAS[ki], Bc, ang); m.land.set(quadSpec(q)); loop.clear();
    const start = [c * U0[0] - s * U0[1], s * U0[0] + c * U0[1]];
    const ws = KIND.map(([kind, name, color, par]) => walker(kind, start, q.grad, Object.assign({ color }, par), { name, max: MAXS, style: { dots: false, width: kind === 'adam' ? 2.6 : 2 } }));
    loop.onIdle = () => {
      const txt = ws.map(w => { const n = settle(w); return `${w.name} ${n == null ? 'more than ' + MAXS : n}`; }).join(', ');
      read.textContent = `κ = ${KAPPAS[ki]}${rot ? ', valley rotated by 45°' : ''}. Steps to settle at the minimum: ${txt}.` + (rot ? ' Rescaling each coordinate separately no longer matches the shape of the valley.' : '');
    };
    read.textContent = 'Walking…';
    loop.add(...ws); if (!animate) loop.finish();
  };
  host.append(h('div', { class: 'ctl' },
    slider({ label: 'Condition number κ', min: 0, max: KAPPAS.length - 1, step: 1, value: ki, format: v => String(KAPPAS[v]), oninput: v => { ki = v; run(false); } }),
    check('Rotate the valley by 45°', false, v => { rot = v; run(false); })),
    legend(KIND.map(k => [k[2], k[1]])), read);
  run(true);
  ctx.onResize(() => { m.land.fit(); loop.draw(); });
};

/* ================================================================ 14 non-convex */
VIS.nonconvex = (host, ctx) => {
  const spec = { f: fRange, view: LAB_VIEW, lo: -1.9, hi: 2.8, gamma: 0.85, levels: RANGE_LEVELS, indexEvery: 5 };
  const m = makeMap(host, spec, { aria: 'A loss landscape with four valleys of different depth.' });
  let tally = [0, 0, 0, 0], lost = 0;
  const r = rng(21);
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const report = () => {
    const n = tally.reduce((a, b) => a + b, 0) + lost;
    read.textContent = n ? `${n} ${n === 1 ? 'walker' : 'walkers'} so far: ${tally[0]} reached the deepest valley, ${n - tally[0]} stopped somewhere shallower.` : 'Click the map to release a walker, or release twelve at random.';
  };
  const loop = walkerLoop(m.land, { perTick: 2, ms: 30, over: l => RANGE_MINIMA.forEach((p, i) => l.spot(p[0], p[1], fmt(p[2]) + (i === 0 ? '  deepest' : ''), { bold: i === 0 })) });
  const drop = p => {
    if (loop.ws.length >= 48) loop.drop(loop.ws.length - 47);
    loop.add(walker('gd', p, gRange, { eta: 0.1 }, {
      max: 500, style: { dots: false, width: 2 },
      stop: q => { const g = gRange(q[0], q[1]); return Math.hypot(g[0], g[1]) < 2e-3; },
      onDone: w => { const k = nearestMin(w.pts[w.pts.length - 1]); if (k >= 0) tally[k]++; else lost++; report(); }
    }));
  };
  m.cv.addEventListener('click', ev => drop(m.land.fromEvent(ev)));
  m.cv.style.cursor = 'crosshair';
  host.append(h('div', { class: 'ctl' },
    button('Release twelve walkers', () => { for (let i = 0; i < 12; i++) drop([r.range(-4.1, 4.1), r.range(-2.8, 2.8)]); }, true),
    button('Clear', () => { loop.clear(); tally = [0, 0, 0, 0]; lost = 0; report(); })), read);
  report(); loop.draw();
  [[-3.6, 2.3], [3.7, 2.2], [-0.2, -2.6]].forEach(drop);
  ctx.onResize(() => { m.land.fit(); loop.draw(); });
};

/* ================================================================ 15 annealing */
VIS.anneal = (host, ctx) => {
  const WL = [[0.55, 1.4, 0.45], [0.75, 3.3, 0.5], [1.45, 6.5, 0.6], [0.6, 8.7, 0.45]];
  const E = x => { let v = 1.7 + 0.025 * (x - 5) * (x - 5); for (const [A, c, s] of WL) v -= A * Math.exp(-(x - c) * (x - c) / (2 * s * s)); return v; };
  const XG = 6.48, X0 = 1.45, STEPS = 800, ALPHA = 0.994, SIG = 0.5;
  const cv = h('canvas', { class: 'map-cv', role: 'img', 'aria-label': 'A cross-section of an energy landscape with four valleys. A red marker shows the current state.' });
  const box = h('div', { class: 'map map--section' }, cv); host.append(box);
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  let T0 = 1.0, x = X0, T = T0, best = X0, trace = [], seed = 5, runs = {}, note = '';
  const draw = () => {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), W = r.width, H = r.height;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const PX = v => v / 10 * W, PY = e => H * 0.93 - (e - 0.1) / 2.5 * H * 0.7;
    c.fillStyle = PAL.sheet; c.fillRect(0, 0, W, H);
    /* ground, tinted by height like the maps */
    const grd = c.createLinearGradient(0, PY(2.4), 0, PY(0.3));
    for (let i = 0; i <= 6; i++) grd.addColorStop(i / 6, tintColor(0.95 - 0.8 * i / 6));
    c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 300; i++) { const v = i / 30; c.lineTo(PX(v), PY(E(v))); } c.lineTo(W, H); c.closePath();
    c.fillStyle = grd; c.fill();
    c.beginPath(); for (let i = 0; i <= 300; i++) { const v = i / 30; i ? c.lineTo(PX(v), PY(E(v))) : c.moveTo(PX(v), PY(E(v))); } c.strokeStyle = 'rgba(104,78,46,.9)'; c.lineWidth = 1.6; c.stroke();
    const fs = Math.round(remPx() * 0.85);
    c.font = `500 ${fs}px "Fira Sans", sans-serif`; c.fillStyle = PAL.ink; c.textAlign = 'center'; c.textBaseline = 'top';
    c.fillText('deepest valley', PX(XG), PY(E(XG)) + 12); c.fillText('start', PX(X0), PY(E(X0)) + 12);
    /* recent positions */
    trace.forEach((v, i) => { c.beginPath(); c.arc(PX(v), PY(E(v)) - 7, 2.4, 0, 7); c.fillStyle = `rgba(210,52,42,${0.08 + 0.5 * i / trace.length})`; c.fill(); });
    c.beginPath(); c.arc(PX(x), PY(E(x)) - 9, 8, 0, 7); c.fillStyle = PAL.trail; c.fill(); c.strokeStyle = PAL.sheet; c.lineWidth = 2; c.stroke();
    /* thermometer */
    const tw = W * 0.3, tx = W * 0.05, ty = H * 0.08, th = Math.max(8, H * 0.022);
    c.fillStyle = 'rgba(22,36,43,.12)'; c.fillRect(tx, ty, tw, th);
    c.fillStyle = PAL.trail; c.fillRect(tx, ty, tw * clamp(T / 2, 0, 1), th);
    c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillStyle = PAL.ink; c.font = `500 ${fs}px "Fira Sans", sans-serif`;
    c.fillText(`Temperature T = ${T.toFixed(2)}`, tx, ty - 5);
  };
  const run = () => {
    const r = rng(seed++); x = X0; T = T0; best = X0; trace = []; let k = 0; const key = T0.toFixed(1);
    Anim.every(16, () => {
      for (let j = 0; j < 4 && k < STEPS; j++, k++) {
        let xn = x + SIG * r.gauss(); if (xn < 0) xn = -xn; if (xn > 10) xn = 20 - xn;
        const dE = E(xn) - E(x), pAcc = dE <= 0 ? 1 : (T > 1e-9 ? Math.exp(-dE / T) : 0), take = r.next() < pAcc;
        if (dE > 0) note = `Last uphill proposal: worse by ${dE.toFixed(2)}, acceptance probability ${pAcc.toFixed(2)}${take ? ', accepted' : ', rejected'}.`;
        if (take) { x = xn; trace.push(x); if (trace.length > 60) trace.shift(); }
        T *= ALPHA;
      }
      draw();
      if (k >= STEPS) {
        const ok = Math.abs(x - XG) < 0.6; runs[key] = runs[key] || [0, 0]; runs[key][1]++; if (ok) runs[key][0]++;
        read.textContent = (ok ? 'Finished in the deepest valley. ' : 'Finished in a shallower valley. ') + `With a starting temperature of ${key}: ${runs[key][0]} of ${runs[key][1]} ${runs[key][1] === 1 ? 'run' : 'runs'} found the deepest valley.`;
        return false;
      }
      read.textContent = T0 === 0 ? 'Temperature zero: only improving moves are accepted.' : note || 'Hot: almost every move is accepted.';
    });
  };
  const idle = () => { Anim.stop(); x = X0; T = T0; trace = []; draw(); read.textContent = T0 === 0 ? 'Starting temperature 0 is hill climbing. Press Run.' : 'Press Run. Set the starting temperature to 0 to see plain hill climbing.'; };
  host.append(h('div', { class: 'ctl' },
    slider({ label: 'Starting temperature T₀', min: 0, max: 2, step: 0.1, value: T0, format: v => v.toFixed(1) + (v === 0 ? ' (hill climbing)' : ''), oninput: v => { T0 = v; idle(); } }),
    button('Run', run, true)), read);
  idle();
  ctx.onResize(draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
};

/* ================================================================ 16 backprop */
VIS.backprop = host => {
  const INIT = { w1: 0.5, b1: 0, w2: 1, b2: -1 }, x = 2, y = 1, ETA = 0.2;
  let P = Object.assign({}, INIT), stage = 0, losses = [];
  const fwd = () => { const z1 = P.w1 * x + P.b1, a1 = Math.max(0, z1), z2 = P.w2 * a1 + P.b2, yh = 1 / (1 + Math.exp(-z2)), Ls = -Math.log(yh); return { z1, a1, z2, yh, L: Ls }; };
  const bwd = F => { const dz2 = F.yh - y, da1 = P.w2 * dz2, dz1 = F.z1 > 0 ? da1 : 0; return { dz2, da1, dz1, dyh: -1 / F.yh, dw2: dz2 * F.a1, db2: dz2, dw1: dz1 * x, db1: dz1 }; };
  const svg = sv('svg', { viewBox: '0 0 720 430', class: 'plot plot--graph', role: 'img', 'aria-label': 'A chain of six nodes from the input x to the loss L, with values above and gradients below each node.' });
  svg.append(sv('defs', {}, sv('marker', { id: 'bpa', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, sv('path', { d: 'M0 0L10 5L0 10z', fill: PAL.ink }))));
  const NX = [100, 211, 322, 433, 544, 655], NY = 150, names = ['x', 'z₁', 'a₁', 'z₂', 'ŷ', 'L'], ops = ['× w₁ + b₁', 'ReLU', '× w₂ + b₂', 'σ', '−ln ŷ'];
  const layer = sv('g'); svg.append(layer);
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const btn = button('', () => advance(), true);
  const draw = () => {
    const F = fwd(), G = bwd(F), kids = [];
    for (let i = 0; i < 5; i++) kids.push(sv('line', { x1: NX[i] + 30, x2: NX[i + 1] - 32, y1: NY, y2: NY, class: 'bp-edge', 'marker-end': 'url(#bpa)' }), sv('text', { x: (NX[i] + NX[i + 1]) / 2, y: NY - 44, class: 'bp-op', 'text-anchor': 'middle' }, ops[i]));
    const vals = [x, F.z1, F.a1, F.z2, F.yh, F.L], grads = [null, G.dz1, G.da1, G.dz2, G.dyh, 1];
    names.forEach((nm, i) => {
      kids.push(sv('circle', { cx: NX[i], cy: NY, r: 28, class: 'bp-node' + (i === 5 ? ' bp-node--loss' : '') }), sv('text', { x: NX[i], y: NY + 7, class: 'bp-name', 'text-anchor': 'middle' }, nm));
      if (stage >= 1 || i === 0) kids.push(sv('text', { x: NX[i], y: NY - 76, class: 'bp-val', 'text-anchor': 'middle' }, fmt(vals[i], i === 0 ? 0 : 3)));
      if (stage >= 2 && grads[i] != null) kids.push(sv('text', { x: NX[i], y: NY + 66, class: 'bp-grad', 'text-anchor': 'middle' }, fmt(grads[i], 2)));
    });
    kids.push(sv('text', { x: 14, y: NY - 76, class: 'bp-row' }, 'value'), sv('text', { x: 14, y: NY + 66, class: 'bp-row bp-row--grad' }, '∂L/∂'));
    /* parameters hang below the two linear nodes */
    const par = (cx, lines) => lines.forEach(([nm, v, g], j) => {
      const yy = 288 + j * 62;
      kids.push(sv('rect', { x: cx - 86, y: yy - 24, width: 172, height: 48, class: 'bp-par' }), sv('text', { x: cx - 72, y: yy + 6, class: 'bp-pname' }, `${nm} = ${fmt(v, 2)}`));
      if (stage >= 2) kids.push(sv('text', { x: cx + 74, y: yy + 6, class: 'bp-grad', 'text-anchor': 'end' }, fmt(g, 2)));
    });
    kids.push(sv('line', { x1: NX[1], x2: NX[1], y1: NY + 84, y2: 262, class: 'bp-tie' }), sv('line', { x1: NX[3], x2: NX[3], y1: NY + 84, y2: 262, class: 'bp-tie' }));
    par(NX[1], [['w₁', P.w1, G.dw1], ['b₁', P.b1, G.db1]]); par(NX[3], [['w₂', P.w2, G.dw2], ['b₂', P.b2, G.db2]]);
    kids.push(sv('text', { x: NX[5], y: 294, class: 'bp-pname', 'text-anchor': 'middle' }, 'target y = 1'));
    layer.replaceChildren(...kids);
    btn.textContent = stage === 0 ? 'Run the forward pass' : stage === 1 ? 'Run the backward pass' : `Take the SGD step, η = ${ETA}`;
    const trail = losses.length ? ' Loss so far: ' + losses.concat(stage >= 1 ? [F.L] : []).map(v => v.toFixed(3)).join(' → ') + '.' : '';
    read.textContent = (stage === 0 ? 'Values flow left to right.' : stage === 1 ? `Forward pass done: the prediction is ${F.yh.toFixed(3)} and the loss is ${F.L.toFixed(3)}.` : 'Backward pass done: every red number is the derivative of the loss with respect to that quantity.') + (stage === 1 && !losses.length ? '' : trail);
  };
  const advance = () => {
    if (stage < 2) stage++;
    else { const F = fwd(), G = bwd(F); losses.push(F.L); if (losses.length > 5) losses.shift(); P = { w1: P.w1 - ETA * G.dw1, b1: P.b1 - ETA * G.db1, w2: P.w2 - ETA * G.dw2, b2: P.b2 - ETA * G.db2 }; stage = 1; }
    draw();
  };
  host.append(h('div', { class: 'map map--plot map--mid' }, svg), h('div', { class: 'ctl' }, btn, button('Reset', () => { P = Object.assign({}, INIT); stage = 0; losses = []; draw(); })), read);
  draw();
};

/* ================================================================ 17 schedule */
VIS.schedule = host => {
  const PEAK = 3e-4, N = 10000, WARM = 600;
  const S = {
    constant: ['Constant', t => PEAK],
    step: ['Step decay', t => PEAK * Math.pow(0.5, Math.floor(t / 2500))],
    cosine: ['Cosine decay', t => PEAK * 0.5 * (1 + Math.cos(Math.PI * t / N))],
    warm: ['Warm-up, then cosine', t => t < WARM ? PEAK * t / WARM : PEAK * (0.1 + 0.9 * 0.5 * (1 + Math.cos(Math.PI * (t - WARM) / (N - WARM))))]
  };
  let key = 'warm', hover = null;
  const W = 720, H = 470, L = 84, Rr = 690, T = 30, B = 400;
  const X = t => L + t / N * (Rr - L), Y = v => B - v / (PEAK * 1.12) * (B - T);
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot', role: 'img', 'aria-label': 'Learning rate against training step for four schedules.' });
  const layer = sv('g'); svg.append(layer);
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const pathOf = fn => { let d = ''; for (let i = 0; i <= 500; i++) { const t = i / 500 * N; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(fn(t)).toFixed(1); } return d; };
  const draw = () => {
    const kids = [];
    for (let i = 0; i <= 3; i++) { const v = PEAK * i / 3; kids.push(sv('line', { x1: L, x2: Rr, y1: Y(v), y2: Y(v), class: i ? 'pl-grid' : 'pl-axis' }), sv('text', { x: L - 10, y: Y(v) + 5, class: 'pl-tick', 'text-anchor': 'end' }, i ? (i + '×10⁻⁴') : '0')); }
    for (let i = 0; i <= 4; i++) { const t = N * i / 4; kids.push(sv('text', { x: X(t), y: B + 24, class: 'pl-tick', 'text-anchor': 'middle' }, t.toLocaleString('en-US'))); }
    kids.push(sv('text', { x: (L + Rr) / 2, y: B + 54, class: 'pl-label', 'text-anchor': 'middle' }, 'training step'), sv('text', { x: L, y: T - 10, class: 'pl-label' }, 'learning rate'));
    for (const k in S) if (k !== key) kids.push(sv('path', { d: pathOf(S[k][1]), class: 'pl-ghost' }));
    kids.push(sv('path', { d: pathOf(S[key][1]), class: 'pl-main' }));
    if (key === 'warm') kids.push(sv('text', { x: X(WARM) + 10, y: Y(PEAK) - 10, class: 'pl-note' }, 'peak after the warm-up'), sv('text', { x: X(N) - 4, y: Y(PEAK * 0.29), class: 'pl-note', 'text-anchor': 'end' }, 'ends at 10% of the peak'));
    if (hover != null) { const v = S[key][1](hover); kids.push(sv('line', { x1: X(hover), x2: X(hover), y1: T, y2: B, class: 'pl-drop' }), sv('circle', { cx: X(hover), cy: Y(v), r: 6, class: 'pl-newton' })); }
    layer.replaceChildren(...kids);
    const t = hover == null ? null : Math.round(hover / 50) * 50;
    read.textContent = hover == null ? 'Move the pointer over the chart to read the learning rate at any step.' : `Step ${t.toLocaleString('en-US')}: learning rate ${sci(S[key][1](t))}, which is ${Math.round(S[key][1](t) / PEAK * 100)}% of the peak.`;
  };
  const at = ev => { const r = svg.getBoundingClientRect(); hover = clamp(((ev.clientX - r.left) / r.width * W - L) / (Rr - L), 0, 1) * N; draw(); };
  svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at);
  svg.addEventListener('pointerleave', () => { hover = null; draw(); });
  host.append(h('div', { class: 'map map--plot map--mid' }, svg), h('div', { class: 'ctl' }, segmented('sched', Object.keys(S).map(k => [k, S[k][0]]), key, k => { key = k; draw(); })), read);
  draw();
};

/* ================================================================ 18 gpt */
VIS.gpt = host => {
  const TEXT = 'the model predicts the next token. the loss measures the surprise. the gradient points uphill. the optimizer steps downhill. repeat. ';
  const chars = Array.from(new Set(TEXT)).sort(), V = chars.length, ix = {}; chars.forEach((c, i) => ix[c] = i);
  const Ncount = Array.from({ length: V }, () => new Float64Array(V)), rowN = new Float64Array(V), M = TEXT.length - 1;
  for (let i = 0; i < M; i++) { Ncount[ix[TEXT[i]]][ix[TEXT[i + 1]]]++; rowN[ix[TEXT[i]]]++; }
  let best = 0; for (let a = 0; a < V; a++) for (let b = 0; b < V; b++) if (Ncount[a][b]) best -= Ncount[a][b] * Math.log(Ncount[a][b] / rowN[a]); best /= M;
  const LR = 0.1; let Wt, m1, v2, t, hist, sampleSeed = 9;
  const probs = () => Wt.map(row => { let mx = -Infinity; for (const z of row) mx = Math.max(mx, z); let s = 0; const p = row.map(z => { const e = Math.exp(z - mx); s += e; return e; }); return p.map(e => e / s); });
  const lossOf = P => { let l = 0; for (let a = 0; a < V; a++) for (let b = 0; b < V; b++) if (Ncount[a][b]) l -= Ncount[a][b] * Math.log(P[a][b]); return l / M; };
  const reset = () => { Wt = Array.from({ length: V }, () => new Float64Array(V)); m1 = Wt.map(r => new Float64Array(V)); v2 = Wt.map(r => new Float64Array(V)); t = 0; hist = [lossOf(probs())]; };
  const trainStep = () => {
    const P = probs(); t++;
    const c1 = 1 - Math.pow(0.9, t), c2 = 1 - Math.pow(0.999, t);
    for (let a = 0; a < V; a++) for (let b = 0; b < V; b++) {
      const g = (P[a][b] * rowN[a] - Ncount[a][b]) / M;                      /* softmax cross-entropy gradient: p - y */
      m1[a][b] = 0.9 * m1[a][b] + 0.1 * g; v2[a][b] = 0.999 * v2[a][b] + 0.001 * g * g;
      Wt[a][b] -= LR * (m1[a][b] / c1) / (Math.sqrt(v2[a][b] / c2) + 1e-8);
    }
    hist.push(lossOf(probs()));
  };
  const sample = () => { const P = probs(), r = rng(sampleSeed); let c = ix['.'], out = ''; for (let i = 0; i < 52; i++) { let u = r.next(), k = 0; while (k < V - 1 && (u -= P[c][k]) > 0) k++; c = k; out += chars[c]; } return out.trim(); };

  /* the loop diagram */
  const nodes = ['A batch of text', 'Transformer', 'Next-token probabilities', 'Cross-entropy loss', 'Backward pass', 'AdamW step'];
  const svg = sv('svg', { viewBox: '0 0 720 150', class: 'plot plot--loop', role: 'img', 'aria-label': 'The training loop: text, Transformer, probabilities, loss, backpropagation, optimizer step, and back to the Transformer.' });
  svg.append(sv('defs', {}, sv('marker', { id: 'lpa', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, sv('path', { d: 'M0 0L10 5L0 10z', fill: PAL.ink }))));
  const bw = 104, gap = 16, x0 = 8, by = 16, bh = 62, boxes = [];
  nodes.forEach((nm, i) => {
    const xx = x0 + i * (bw + gap), words = nm.split(' '), half = Math.ceil(words.length / 2);
    const lines = words.length > 1 ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [nm];
    const rect = sv('rect', { x: xx, y: by, width: bw, height: bh, class: 'lp-box' }); boxes.push(rect);
    svg.append(rect, ...lines.map((ln, j) => sv('text', { x: xx + bw / 2, y: by + bh / 2 + 5 + (j - (lines.length - 1) / 2) * 18, class: 'lp-name', 'text-anchor': 'middle' }, ln)));
    if (i < 5) svg.append(sv('line', { x1: xx + bw + 1, x2: xx + bw + gap - 2, y1: by + bh / 2, y2: by + bh / 2, class: 'bp-edge', 'marker-end': 'url(#lpa)' }));
  });
  const xa = x0 + 5 * (bw + gap) + bw / 2, xb = x0 + (bw + gap) + bw / 2;
  svg.append(sv('path', { d: `M${xa} ${by + bh + 1}V${by + bh + 34}H${xb}V${by + bh + 3}`, class: 'bp-edge', fill: 'none', 'marker-end': 'url(#lpa)' }),
    sv('text', { x: (xa + xb) / 2, y: by + bh + 56, class: 'lp-note', 'text-anchor': 'middle' }, 'new weights, next batch'));

  /* the live toy model */
  const chart = sv('svg', { viewBox: '0 0 720 262', class: 'plot plot--loss', role: 'img', 'aria-label': 'Loss of the toy model against training step.' });
  const out = h('p', { class: 'gpt-out' }), read = h('p', { class: 'read', 'aria-live': 'polite' });
  const drawChart = () => {
    const L = 60, Rr = 700, T = 16, B = 208, nmax = Math.max(100, hist.length - 1), X = k => L + k / nmax * (Rr - L), Y = v => B - (v - 1.2) / (3.3 - 1.2) * (B - T);
    const kids = [sv('line', { x1: L, x2: Rr, y1: B, y2: B, class: 'pl-axis' })];
    for (const [v, lab] of [[Math.log(V), `uniform guessing, ln ${V} = ${Math.log(V).toFixed(2)}`], [best, `best possible for this model, ${best.toFixed(2)}`]]) kids.push(sv('line', { x1: L, x2: Rr, y1: Y(v), y2: Y(v), class: 'pl-grid pl-grid--dash' }), sv('text', { x: Rr - 4, y: Y(v) - 7, class: 'pl-note', 'text-anchor': 'end' }, lab));
    for (const v of [1.5, 2, 2.5, 3]) kids.push(sv('text', { x: L - 8, y: Y(v) + 5, class: 'pl-tick', 'text-anchor': 'end' }, v.toFixed(1)));
    for (let k = 0; k <= nmax; k += nmax / 4) kids.push(sv('text', { x: X(k), y: B + 22, class: 'pl-tick', 'text-anchor': 'middle' }, String(Math.round(k))));
    kids.push(sv('text', { x: (L + Rr) / 2, y: B + 46, class: 'pl-label', 'text-anchor': 'middle' }, 'training step'));
    kids.push(sv('path', { class: 'pl-main', d: hist.map((v, k) => (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(v).toFixed(1)).join('') }), sv('circle', { class: 'pl-newton', r: 5.5, cx: X(hist.length - 1), cy: Y(hist[hist.length - 1]) }));
    chart.replaceChildren(...kids);
    out.replaceChildren(h('span', { class: 'gpt-out-label' }, t === 0 ? 'Before training it writes: ' : `After ${stepsWord(t)} it writes: `), h('span', { class: 'gpt-out-text' }, '“' + sample() + '”'));
    read.textContent = t === 0 ? `A real, tiny language model: ${V} characters, a ${V} × ${V} table of logits, one paragraph of text. Its loss starts at ln ${V}.`
      : `Step ${t}: loss ${hist[hist.length - 1].toFixed(2)} nats per character, down from ${hist[0].toFixed(2)}.`;
  };
  const light = k => boxes.forEach((b, i) => b.classList.toggle('is-on', i === k));
  const train = n => {
    let done = 0, phase = 0;
    Anim.every(26, () => {
      light(phase % 6); phase++;
      if (phase % 6 === 0) { trainStep(); done++; drawChart(); }
      if (done >= n) { light(-1); return false; }
    });
    if (Anim.instant) { light(-1); drawChart(); }
  };
  host.append(h('div', { class: 'map map--plot map--loop' }, svg), h('div', { class: 'map map--plot map--loss' }, chart), out,
    h('div', { class: 'ctl' }, button('Train 25 steps', () => train(25), true), button('Reset the model', () => { Anim.stop(); light(-1); reset(); drawChart(); })), read);
  reset(); drawChart();
};

/* ================================================================ 19 timeline */
VIS.timeline = (host, ctx) => {
  const items = [
    ['1669', "Newton's method", 'newton'], ['1847', 'Gradient descent', 'gd'], ['1951', 'KKT conditions', 'kkt'], ['1951', 'Stochastic gradient', 'sgd'],
    ['1964', 'Momentum', 'momentum'], ['1983', 'Simulated annealing', 'anneal'], ['1986', 'Backpropagation', 'backprop'], ['1995', 'Support vector machines', 'kkt'],
    ['2012', 'Deep nets on GPUs, trained by SGD', 'trainable'], ['2014', 'Adam', 'adam'], ['2017', 'Transformer and AdamW', 'gpt'], ['2020', 'GPT-3', 'gpt']
  ];
  /* a trail descending in three switchbacks */
  const W = 720, H = 540, xs = [96, 272, 448, 624], ys = [96, 270, 444];
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot plot--trail', 'aria-hidden': 'true' });
  const d = `M${xs[0] - 60} ${ys[0]}H${xs[3] + 20}a${(ys[1] - ys[0]) / 2} ${(ys[1] - ys[0]) / 2} 0 0 1 0 ${ys[1] - ys[0]}H${xs[0] - 20}a${(ys[2] - ys[1]) / 2} ${(ys[2] - ys[1]) / 2} 0 0 0 0 ${ys[2] - ys[1]}H${xs[3] + 50}`;
  svg.append(sv('path', { d, class: 'tl-case' }), sv('path', { d, class: 'tl-path' }));
  const wrap = h('div', { class: 'map map--plot map--timeline' }, svg);
  items.forEach((it, i) => {
    const row = Math.floor(i / 4), col = row === 1 ? 3 - (i % 4) : i % 4;
    wrap.append(h('button', { type: 'button', class: 'tl-stop', style: `left:${xs[col] / W * 100}%;top:${ys[row] / H * 100}%`, onclick: () => ctx.go(it[2]) },
      h('span', { class: 'tl-dot' }), h('span', { class: 'tl-year' }, it[0]), h('span', { class: 'tl-name' }, it[1])));
  });
  host.append(wrap, h('p', { class: 'read' }, 'Each stop opens its slide.'));
};

/* ================================================================ 14 bridge: the equipment list between the two parts */
VIS.bridge = (host, ctx) => {
  const rows = [
    ['Gradient', R`\nabla L`, 'points downhill', 'has to survive fifty layers', 'signal'],
    ['Step limit', R`2/\lambda_{\max}`, 'above it, descent diverges', 'networks train right at it', 'edge'],
    ['Condition number', R`\kappa`, 'sets the speed', 'why Adam, SOAP and Muon exist', 'adamw'],
    ['Mini-batch noise', R`\hat g=\nabla L+\xi`, 'makes steps cheap', 'why the step has to shrink', 'sgdm'],
    ['Squared penalty', R`\tfrac\lambda2\lVert\theta\rVert^2`, 'shrinks the weights', 'decides where training ends', 'decay'],
    ['One lowest point', '', 'every method finds it', 'gone', null]
  ];
  const trs = rows.map(r => h('tr', { class: r[4] ? '' : 'is-lost' }, h('th', { scope: 'row' }, r[0]), h('td', { html: r[1] ? tex(r[1]) : '' }), h('td', {}, r[2]),
    h('td', {}, r[4] ? h('button', { type: 'button', class: 'link', onclick: () => ctx.go(r[4]) }, r[3]) : r[3])));
  host.append(h('table', { class: 'ledger ledger--bridge' }, h('thead', {}, h('tr', {}, h('th', {}, 'Tool'), h('th', {}, ''), h('th', {}, 'On convex ground'), h('th', {}, 'In deep water'))), h('tbody', {}, trs)));
  return { mark: what => trs.forEach((tr, k) => tr.classList.toggle('is-dim', what === 'keep' ? k === 5 : k !== 5)) };
};
