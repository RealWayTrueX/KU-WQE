/* Part 2, figures 1: the opening chart, the training step, and the valley shared by SGD, Adam and SOAP.
   Each VIS.<name>(host, ctx) builds a figure and returns the actions its guided demo uses. */

/* ---------- small helpers for charts drawn on a canvas ---------- */
function plotCanvas(host, cls, aria) {
  const cv = h('canvas', { class: 'pc ' + (cls || ''), role: 'img', 'aria-label': aria || 'Chart' });
  host.append(cv);
  const api = {
    cv, W: 0, H: 0, c: null, font: 15,
    fit() {
      const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      api.W = Math.max(40, r.width); api.H = Math.max(30, r.height);
      cv.width = Math.round(api.W * dpr); cv.height = Math.round(api.H * dpr);
      api.c = cv.getContext('2d'); api.c.setTransform(dpr, 0, 0, dpr, 0, 0); api.font = Math.max(10, remPx() * 0.92);
      return api;
    },
    clear(fill) { api.c.fillStyle = fill || PAL.sheet; api.c.fillRect(0, 0, api.W, api.H); },
    text(s, x, y, o = {}) {
      const c = api.c; c.font = `${o.italic ? 'italic ' : ''}${o.bold ? 600 : 400} ${(o.size || 1) * api.font}px "Fira Sans", sans-serif`;
      c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic';
      if (o.halo) { c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = PAL.sheet; c.strokeText(s, x, y); }
      c.fillStyle = o.color || PAL.ink; c.fillText(s, x, y);
    },
    line(pts, color, w, dash) {
      const c = api.c; c.save(); c.beginPath(); let up = true;
      for (const p of pts) { if (!p || !isFinite(p[1])) { up = true; continue; } if (up) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); up = false; }
      c.strokeStyle = color || PAL.ink; c.lineWidth = w || 2; c.lineJoin = 'round'; c.lineCap = dash ? 'butt' : 'round'; c.setLineDash(dash || []); c.stroke(); c.restore();
    },
    dot(x, y, r, color, ring) { const c = api.c; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); if (ring) { c.strokeStyle = PAL.sheet; c.lineWidth = 1.6; c.stroke(); } }
  };
  return api.fit();
}
const sup10 = e => '10' + String(e).replace('-', '\u207b').replace(/\d/g, d => '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079'[d]);
/* Axes for a chart: maps data to pixels, draws grid lines and labels. Scales are 'lin' or 'log'. */
function axes(P, o) {
  const f = P.font, L = o.left == null ? f * 3.6 : o.left, Rr = P.W - (o.right == null ? f * 1.2 : o.right), T = o.top == null ? f * 1.5 : o.top, B = P.H - (o.bottom == null ? f * 2.7 : o.bottom);
  const lx = o.xs === 'log', ly = o.ys === 'log', u = (v, d, lg) => lg ? (Math.log(v) - Math.log(d[0])) / (Math.log(d[1]) - Math.log(d[0])) : (v - d[0]) / (d[1] - d[0]);
  const X = v => L + u(v, o.x, lx) * (Rr - L), Y = v => B - u(v, o.y, ly) * (B - T);
  const c = P.c; c.lineWidth = 1;
  (o.yt || []).forEach(t => { const [v, s] = Array.isArray(t) ? t : [t, String(t)], y = Y(v); c.strokeStyle = PAL.rule; c.beginPath(); c.moveTo(L, y); c.lineTo(Rr, y); c.stroke(); P.text(s, L - f * 0.45, y, { align: 'right', base: 'middle', color: PAL.mute }); });
  (o.xt || []).forEach(t => { const [v, s] = Array.isArray(t) ? t : [t, String(t)], x = X(v); if (o.xgrid) { c.strokeStyle = PAL.rule; c.beginPath(); c.moveTo(x, T); c.lineTo(x, B); c.stroke(); } P.text(s, x, B + f * 1.25, { align: 'center', color: PAL.mute }); });
  c.strokeStyle = PAL.ink; c.lineWidth = 1.2; c.beginPath(); c.moveTo(L, B); c.lineTo(Rr, B); c.stroke();
  if (o.xl) P.text(o.xl, Rr, B + f * 2.4, { align: 'right', color: PAL.ink });
  if (o.yl) P.text(o.yl, L, T - f * 0.55, { align: 'left', color: PAL.ink });
  return { X, Y, L, R: Rr, T, B, ix: px => { const t = (px - L) / (Rr - L); return lx ? Math.exp(Math.log(o.x[0]) + t * (Math.log(o.x[1]) - Math.log(o.x[0]))) : o.x[0] + t * (o.x[1] - o.x[0]); } };
}

/* ================================================================ 1 deep: the opening chart */
VIS.deep = (host, ctx) => {
  const WELL = [[1.9, 2.3, -0.9, 0.85], [1.35, -0.4, 1.5, 0.7], [1.5, 0.3, -1.7, 0.75], [1.0, 3.3, 1.35, 0.6], [1.1, -2.5, -0.5, 0.8], [0.8, 1.6, 0.8, 0.45], [0.9, -4.4, 1.3, 0.8], [0.7, -5.3, -1.5, 0.7]];
  const f = (x, y) => {
    let v = 3.1 + 0.035 * (x - 0.5) * (x - 0.5) + 0.06 * y * y + 0.16 * Math.sin(1.7 * x + 0.8 * y) * Math.cos(1.3 * y - 0.6 * x) + 0.08 * Math.sin(3.1 * x - 1.1) * Math.sin(2.7 * y + 0.4);
    for (const [A, a, b, s] of WELL) v -= A * Math.exp(-((x - a) * (x - a) + (y - b) * (y - b)) / (2 * s * s));
    return Math.max(0.05, v);
  };
  const g = numGrad(f), lv = []; for (let v = 0.4; v < 6; v += 0.24) lv.push(+v.toFixed(2));
  const spec = { f, lo: 0.9, hi: 4.6, gamma: 1, levels: lv, indexEvery: 4, fitView: (W, H) => { const w = 12.6, hh = w * H / W; return [-7.9, 4.7, -hh / 2, hh / 2]; } };
  const m = makeMap(host, spec, { cls: 'map--bleed', aria: 'A sea chart of a loss surface. Dark water is low loss. Small numbers give the loss at single points.' });
  const mine = [];
  const label = (x, y, big) => {
    const c = m.land.ctx, px = m.land.X(x), py = m.land.Y(y), v = f(x, y), t = clamp((v - spec.lo) / (spec.hi - spec.lo), 0, 1);
    c.font = `${big ? 600 : 'italic 400'} ${Math.round(remPx() * (big ? 1.25 : 0.86))}px "Fira Sans", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (big) { c.beginPath(); c.arc(px, py, remPx() * 0.32, 0, 7); c.fillStyle = PAL.trail; c.fill(); c.strokeStyle = PAL.sheet; c.lineWidth = 2; c.stroke(); c.lineWidth = 5; c.strokeStyle = PAL.casing; c.lineJoin = 'round'; c.strokeText(v.toFixed(2), px, py - remPx() * 1.25); c.fillStyle = PAL.trail; c.fillText(v.toFixed(2), px, py - remPx() * 1.25); }
    else { c.fillStyle = t < 0.3 ? 'rgba(226,240,246,.8)' : 'rgba(15,39,56,.62)'; c.fillText(v.toFixed(1), px, py); }
  };
  const under = () => {
    const r = rng(8), v = m.land.spec.view, nx = 13, ny = Math.max(4, Math.round(nx * m.land.H / m.land.W * 1.25));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) label(v[0] + (i + 0.5 + r.range(-0.3, 0.3)) / nx * (v[1] - v[0]), v[2] + (j + 0.5 + r.range(-0.28, 0.28)) / ny * (v[3] - v[2]));
  };
  const loop = walkerLoop(m.land, { perTick: 2, ms: 30, under, over: () => mine.forEach(p => label(p[0], p[1], true)) });
  const walk = p => { if (loop.ws.length >= 8) loop.drop(1); loop.add(walker('gd', p, g, { eta: 0.07 }, { max: 500, style: { dots: false, width: 2.8 }, stop: q => { const d = g(q[0], q[1]); return Math.hypot(d[0], d[1]) < 4e-3; } })); };
  loop.draw();
  m.cv.addEventListener('click', ev => { const p = m.land.fromEvent(ev); mine.push(p); if (mine.length > 6) mine.shift(); walk(p); });
  m.cv.style.cursor = 'crosshair';
  host.append(h('p', { class: 'hero-hint' }, 'Click the chart to take a sounding and follow the slope'));
  ctx.onResize(() => { m.land.fit(); loop.draw(); });
  const at = [[1.0, 2.0], [3.7, 0.2], [0.7, -0.5], [2.4, -2.5]];
  return { sound() { mine.length = 0; loop.clear(); mine.push(...at); loop.draw(); }, walk() { mine.length = 0; mine.push(...at); loop.clear(); at.forEach(walk); } };
};

/* ================================================================ 2 step: the training loop and its five levers */
VIS.step = (host, ctx) => {
  const done = ctx.arg === 'answers';
  const INFO = [
    { n: 'Optimizer', q: 'How do we step?', a: 'It rescales the slope: per weight (Adam) or per direction (SOAP, Muon).', go: 'sgdm' },
    { n: 'Activation', q: 'Does the slope get through?', a: 'Its slope is multiplied in at every layer, so it decides whether the first layers learn.', go: 'signal' },
    { n: 'Normalization', q: 'How rough is the ground?', a: 'It makes the slope valid further ahead, so longer steps are safe.', go: 'bn' },
    { n: 'Loss landscape', q: 'What does the ground look like here?', a: 'A few steep walls and a vast flat floor, with training at the edge of stability.', go: 'slice' },
    { n: 'Weight decay', q: 'Where do we come to rest?', a: 'A slow pull along the floor towards small weights, and sometimes to understanding.', go: 'decay' }
  ];
  const W = 760, H = 470;
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot stp', role: 'img', 'aria-label': 'One training step: a batch passes through normalized layers with an activation function to the loss; the gradient flows back to the optimizer, which updates the weights.' });
  svg.append(sv('defs', {}, sv('marker', { id: 'stpA', viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, sv('path', { d: 'M0 0L10 5L0 10z', fill: PAL.ink })),
    sv('marker', { id: 'stpB', viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, sv('path', { d: 'M0 0L10 5L0 10z', fill: PAL.trail }))));
  const arrow = (d, back) => svg.append(sv('path', { d, class: back ? 'stp-back' : 'stp-fwd', 'marker-end': `url(#stp${back ? 'B' : 'A'})` }));
  const box = (x, y, w, hh, t, cls) => { const g = sv('g', { class: 'stp-box ' + (cls || '') }, sv('rect', { x, y, width: w, height: hh, rx: 4 }), sv('text', { x: x + w / 2, y: y + hh / 2 + 6, 'text-anchor': 'middle' }, t)); svg.append(g); return g; };
  /* the forward pass */
  svg.append(sv('rect', { x: 150, y: 62, width: 372, height: 132, rx: 6, class: 'stp-stack' }), sv('rect', { x: 142, y: 54, width: 372, height: 132, rx: 6, class: 'stp-stack' }), sv('rect', { x: 134, y: 46, width: 372, height: 132, rx: 6, class: 'stp-stack' }));
  svg.append(sv('text', { x: 146, y: 65, class: 'stp-small' }, 'one layer, repeated many times'));
  box(16, 86, 84, 52, 'batch'); box(150, 86, 96, 52, 'weights');
  const nB = box(268, 86, 104, 52, 'normalize', 'is-hot'), aB = box(396, 86, 92, 52, 'activate', 'is-hot');
  arrow('M100 112H146'); arrow('M246 112H264'); arrow('M372 112H392'); arrow('M488 112H566');
  /* the loss as a small chart */
  const lossG = sv('g', { class: 'stp-box is-hot' }, sv('rect', { x: 570, y: 52, width: 172, height: 120, rx: 4 }));
  [[52, 34], [39, 25], [26, 16], [12, 7]].forEach(([a, b], k) => lossG.append(sv('ellipse', { cx: 650, cy: 116, rx: a * 1.25, ry: b * 1.25, transform: 'rotate(-18 650 116)', class: 'stp-iso', style: `fill:${tintColor([0.62, 0.42, 0.24, 0.08][k])}` })));
  lossG.append(sv('text', { x: 584, y: 72, class: 'stp-small stp-ink' }, 'loss')); svg.append(lossG);
  /* the backward pass and the update */
  arrow('M656 172V252H514', true); svg.append(sv('text', { x: 586, y: 243, 'text-anchor': 'middle', class: 'stp-grad' }, 'gradient'));
  svg.append(sv('path', { d: 'M514 252H120', class: 'stp-back is-thin' }));
  svg.append(sv('text', { x: 316, y: 243, 'text-anchor': 'middle', class: 'stp-grad' }, 'back through every layer'));
  arrow('M120 252V338H232', true);
  const oB = box(236, 308, 178, 60, 'optimizer', 'is-hot'), tB = box(520, 308, 178, 60, 'new weights', 'is-hot is-decay');
  arrow('M414 338H516'); svg.append(sv('text', { x: 464, y: 329, 'text-anchor': 'middle', class: 'stp-small' }, 'step'));
  arrow('M610 368V430H52V160H198V142'); svg.append(sv('text', { x: 330, y: 422, 'text-anchor': 'middle', class: 'stp-small' }, 'and again, a million times'));
  svg.append(sv('path', { d: 'M698 322C742 316 742 360 702 354', class: 'stp-back', 'marker-end': 'url(#stpB)' }), sv('text', { x: 734, y: 312, 'text-anchor': 'middle', class: 'stp-small' }, 'decay'));
  /* numbered marks */
  const spot = [[236, 308, oB], [396, 86, aB], [268, 86, nB], [742, 52, lossG], [520, 308, tB]];
  const read = h('div', { class: 'stp-read', 'aria-live': 'polite' });
  let now = -1;
  const focus = k => {
    now = k; spot.forEach((s, i) => { s[2].classList.toggle('is-on', i === k); marks[i].classList.toggle('is-on', i === k); });
    const I = INFO[k];
    read.replaceChildren(h('p', { class: 'stp-q' }, h('b', {}, `${k + 1}  ${I.n}. `), done ? I.a : I.q), h('p', {}, h('button', { type: 'button', class: 'link', onclick: () => ctx.go(I.go) }, done ? 'Back to these slides' : 'Go to these slides')));
  };
  const marks = spot.map(([x, y, box0], i) => {
    const g = sv('g', { class: 'stp-mark', tabindex: 0, role: 'button', 'aria-label': `${INFO[i].n}: ${INFO[i].q}` }, sv('circle', { cx: x, cy: y, r: 15 }), sv('text', { x, y: y + 6, 'text-anchor': 'middle' }, String(i + 1)));
    const pick = () => focus(i); g.addEventListener('click', pick); box0.addEventListener('click', pick);
    g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); pick(); } });
    svg.append(g); return g;
  });
  host.append(h('div', { class: 'map map--plot map--bare' }, svg), read);
  read.append(h('p', { class: 'stp-q' }, done ? 'Click a number to see what it does for training.' : 'Click a number to see the question it answers.'));
  return { focus };
};

/* ================================================================ 3 to 5 the valley: SGD, Adam and SOAP on the same ground */
VIS.valley = (host, ctx) => {
  const mode = ctx.arg, KS = [10, 30, 100, 300], start = [-3.4, 1.7], TOL = 0.12;
  let ki = 1, deg = mode === 'soap' ? 35 : 0, noise = false, decay = false, seed = 3, q, plan;
  const kinds = mode === 'sgd' ? ['plain', 'sgd'] : mode === 'adam' ? ['sgd', 'adam'] : ['adam', 'soap'];
  const NAME = { plain: 'without momentum', sgd: mode === 'sgd' ? 'with momentum 0.9' : 'SGD with momentum', adam: 'Adam', soap: 'SOAP' };
  const COL = { plain: PAL.mute, sgd: mode === 'sgd' ? PAL.trail : WALK.sgd, adam: WALK.adam, soap: WALK.soap };
  const lead = (a, b, d) => 0.5 * Math.atan2(2 * b, a - d);                   /* angle of the leading eigenvector of [[a,b],[b,d]] */
  function racer(kind) {
    let p = start.slice(), m = [0, 0], v = [0, 0], t = 0, S = [0, 0, 0], th = 0;
    const r = rng(seed), K = KS[ki], N = plan;
    const w = {
      kind, color: COL[kind], pts: [start.slice()], max: N, hit: null, axis: () => kind === 'soap' ? th : 0, style: { dots: false, width: 2.5 },
      step() {
        t++; let g = q.grad(p[0], p[1]);
        if (noise) { const sd = 0.12 * Math.sqrt(K); g = [g[0] + sd * r.gauss(), g[1] + sd * r.gauss()]; }
        const f = decay ? Math.max(0, 1 - t / N) : 1;
        if (kind === 'plain') { const e = 1 / K * f; p = [p[0] - e * g[0], p[1] - e * g[1]]; }
        else if (kind === 'sgd') { const e = 1 / K * f; m = [0.9 * m[0] + g[0], 0.9 * m[1] + g[1]]; p = [p[0] - e * m[0], p[1] - e * m[1]]; }
        else {
          const e = 0.2 * f, b1 = 0.9, b2 = 0.99, c1 = 1 - Math.pow(b1, t), c2 = 1 - Math.pow(b2, t);
          if (kind === 'soap') { S = [0.95 * S[0] + 0.05 * g[0] * g[0], 0.95 * S[1] + 0.05 * g[0] * g[1], 0.95 * S[2] + 0.05 * g[1] * g[1]]; if (t === 1) th = lead(S[0], S[1], S[2]); }
          const C = Math.cos(th), D = Math.sin(th);
          m = [b1 * m[0] + (1 - b1) * g[0], b1 * m[1] + (1 - b1) * g[1]];
          const gr = [C * g[0] + D * g[1], -D * g[0] + C * g[1]], mr = [C * m[0] + D * m[1], -D * m[0] + C * m[1]];
          v = [b2 * v[0] + (1 - b2) * gr[0] * gr[0], b2 * v[1] + (1 - b2) * gr[1] * gr[1]];
          const d0 = mr[0] / c1 / (Math.sqrt(v[0] / c2) + 1e-8), d1 = mr[1] / c1 / (Math.sqrt(v[1] / c2) + 1e-8);
          p = [p[0] - e * (C * d0 - D * d1), p[1] - e * (D * d0 + C * d1)];
          if (kind === 'soap') th = lead(S[0], S[1], S[2]);
        }
        if (w.hit == null && Math.hypot(p[0], p[1]) < TOL) w.hit = t;
        return p;
      }
    };
    if (!noise) w.stop = (_, me) => me.hit != null && me.pts.length > me.hit + (mode === 'sgd' ? 12 : 3);
    return w;
  }
  const spec = () => { q = quad(1, KS[ki], deg * Math.PI / 180); return quadSpec(q); };
  const m = makeMap(host, spec());
  const inset = plotCanvas(m.box, 'inset inset--log', 'Distance to the minimum against the step number, on a logarithmic scale.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const drawInset = () => {
    const P = inset; P.clear();
    const N = Math.max(40, ...loop.ws.map(w => w.pts.length - 1)), A = axes(P, { x: [0, N], y: [0.004, 6], ys: 'log', left: P.font * 2.6, right: P.font * 0.6, top: P.font * 1.6, bottom: P.font * 1.7, yt: [[1, '1'], [0.1, '0.1'], [0.01, '0.01']], xt: [[N, N + ' steps']].map(([v, s]) => [v * 0.86, s]), yl: P.W < P.font * 14 ? 'distance' : 'distance to the minimum' });
    P.c.save(); P.c.beginPath(); P.c.rect(A.L, A.T - 2, A.R - A.L, A.B - A.T + 2); P.c.clip();
    for (const w of loop.ws) P.line(w.pts.map((p, i) => [A.X(i), A.Y(Math.max(1e-4, Math.hypot(p[0], p[1])))]), w.color, 1.8);
    P.c.restore();
  };
  /* the axes along which Adam and SOAP measure their gradients, drawn at the walker */
  const cross = (land, w) => {
    if (w.kind !== 'adam' && w.kind !== 'soap') return;
    const n = w.pts.length - 1, show = [0, Math.round(n * 0.5), n].filter((v, i, a) => a.indexOf(v) === i);
    const c = land.ctx, r = remPx() * 2.1, th = w.axis();
    const e = w.pts[show[show.length - 1]], x = land.X(e[0]), y = land.Y(e[1]);
    for (const [wd, col] of [[4.6, PAL.casing], [1.8, w.color]]) { c.beginPath(); for (const a of [th, th + Math.PI / 2]) { c.moveTo(x - r * Math.cos(a), y + r * Math.sin(a)); c.lineTo(x + r * Math.cos(a), y - r * Math.sin(a)); } c.lineWidth = wd; c.strokeStyle = col; c.stroke(); }
  };
  const loop = walkerLoop(m.land, { ms: 34, margin: 9, over: l => { l.cross(0, 0); if (mode === 'soap') loop.ws.forEach(w => cross(l, w)); }, onTick: drawInset });
  const say = () => {
    const K = KS[ki], S = w => w.hit == null ? `not there after ${stepsWord(w.pts.length - 1)}` : stepsWord(w.hit);
    if (mode === 'sgd') {
      const w = loop.ws[1], tail = w.pts.slice(-60).map(p => Math.hypot(p[0], p[1])), far = tail.reduce((a, b) => a + b, 0) / tail.length;
      read.textContent = !noise ? `κ = ${K}. To the bottom: ${S(loop.ws[1])} with momentum, ${S(loop.ws[0])} without.`
        : decay ? `The step shrinks to zero over ${plan} steps. Over the last 60 steps the walker is ${far.toFixed(2)} from the minimum on average.`
        : `With mini-batch noise the walker never rests. Over the last 60 steps it is ${far.toFixed(2)} from the minimum on average.`;
    } else read.textContent = `κ = ${K}, valley turned by ${deg}°. To the bottom: ` + loop.ws.map(w => `${NAME[w.kind]} ${S(w)}`).join(', ') + '.';
  };
  loop.onIdle = () => { drawInset(); say(); };
  const run = animate => {
    m.land.set(spec()); loop.clear(); plan = noise ? 260 : 420; loop.perTick = noise ? 2 : 1;
    const ws = kinds.map(racer);
    if (animate) { read.textContent = 'Walking…'; loop.add(...ws); } else { loop.add(...ws); loop.finish(); }
  };
  const kS = slider({ label: 'Condition number κ', min: 0, max: KS.length - 1, step: 1, value: ki, format: v => String(KS[v]), oninput: v => { ki = v; run(false); } });
  const aS = mode === 'sgd' ? null : slider({ label: 'Turn the valley', min: 0, max: 90, step: 5, value: deg, format: v => v + '°', oninput: v => { deg = v; run(false); } });
  const nC = mode === 'sgd' ? check('Mini-batch noise', noise, v => { noise = v; run(true); }) : null, dC = mode === 'sgd' ? check('Shrink the step', decay, v => { decay = v; run(true); }) : null;
  host.append(h('div', { class: 'ctl' }, kS, aS, nC, dC, button('Walk again', () => { seed++; run(true); })), h('div', { class: 'ctl' }, legend(kinds.map(k => [COL[k], NAME[k]]))), read);
  const set = o => {
    if (o.k != null) { ki = KS.indexOf(o.k); kS.set(ki); } if (o.deg != null) { deg = o.deg; aS.set(deg); }
    if (o.noise != null) { noise = o.noise; nC.input.checked = noise; } if (o.decay != null) { decay = o.decay; dC.input.checked = decay; }
    seed = 3; run(true);
  };
  run(true);
  ctx.onResize(() => { m.land.fit(); inset.fit(); loop.draw(); drawInset(); });
  return { set };
};
