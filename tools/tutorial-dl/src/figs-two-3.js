/* Part 2, figures 3: recorded experiments. The numbers come from data/*.json (constant DATA), made by the scripts in
   tools/tutorial-dl/experiments. Nothing here is drawn by hand. */

const NICE = { sgd: 'SGD', adam: 'Adam', soap: 'SOAP', muon: 'Muon' };
/* Lets a chart draw itself from left to right: calls paint(t) with t going from 0 to 1. */
function reveal(paint, ms) { const t0 = performance.now(); if (Anim.instant) { Anim.stop(); paint(1); return; } Anim.every(16, () => { const t = Math.min(1, (performance.now() - t0) / (ms || 1400)); paint(t); return t < 1; }); }
const inBox = (P, A, fn) => { const c = P.c; c.save(); c.beginPath(); c.rect(A.L, A.T - 1, A.R - A.L + 1, A.B - A.T + 1); c.clip(); fn(c); c.restore(); };
function bandPath(P, A, xs, lo, hi, color) { const c = P.c; c.beginPath(); xs.forEach((x, i) => { const px = A.X(x), py = A.Y(hi[i]); i ? c.lineTo(px, py) : c.moveTo(px, py); }); for (let i = xs.length - 1; i >= 0; i--) c.lineTo(A.X(xs[i]), A.Y(lo[i])); c.closePath(); c.fillStyle = color; c.fill(); }
/* Labels at the right end of curves, pushed apart so that they never overlap. */
function endLabels(P, x, items) {
  const s = items.slice().sort((a, b) => a.y - b.y), gap = P.font * 1.22;
  for (let g = 0; g < 40; g++) for (let i = 1; i < s.length; i++) { const d = s[i].y - s[i - 1].y; if (d < gap) { s[i].y += (gap - d) / 2; s[i - 1].y -= (gap - d) / 2; } }
  s.forEach(q => P.text(q.t, x, q.y, { color: q.c, bold: q.bold, base: 'middle' }));
}
const compact = v => v >= 1000 ? Math.round(v).toLocaleString('en-US') : v >= 100 ? String(Math.round(v)) : v >= 1 ? v.toPrecision(2) : v >= 0.001 ? String(+v.toPrecision(2)) : sci(v);

/* ================================================================ muon: the singular values of one real update */
VIS.muon = (host, ctx) => {
  const U = DATA.update, N = U.raw.length, S2 = [0.99, 0.139], A1 = 0.55, A2 = -0.5;
  const poly = s => 3.4445 * s - 4.7750 * s * s * s + 2.0315 * Math.pow(s, 5);
  let k = 0, other = 'none';
  const box = h('div', { class: 'map map--chart act-box muon-box' }); host.append(box);
  const L = plotCanvas(box, 'act-left', 'A two by two example: the update turns a circle of inputs into an ellipse, and Newton-Schulz steps make the ellipse round.');
  const Q = plotCanvas(box, 'act-right', 'The 64 singular values of a real momentum matrix, before and after Newton-Schulz steps.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const sig2 = j => { let s = S2.slice(); for (let i = 0; i < j; i++) s = s.map(poly); return s; };
  const draw = (jj = k) => {
    L.fit(); Q.fit(); L.clear(); Q.clear();
    /* left: circle to ellipse */
    const c = L.c, cx = L.W / 2, cy = L.H * 0.53, r = Math.min(L.W * 0.37, L.H * 0.36), j0 = Math.floor(jj), u = jj - j0, a = sig2(j0), b = sig2(Math.min(5, j0 + 1)), s = a.map((v, i) => v + (b[i] - v) * u);
    L.text('Where the update sends', L.font, L.font * 1.6, {}); L.text('a circle of inputs', L.font, L.font * 2.85, {});
    c.save(); c.setLineDash([5, 5]); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.strokeStyle = PAL.mute; c.lineWidth = 1.4; c.stroke(); c.restore();
    c.beginPath(); c.ellipse(cx, cy, r * s[0], r * s[1], -A1, 0, 7); c.fillStyle = 'rgba(181,23,107,.13)'; c.fill(); c.strokeStyle = WALK.muon; c.lineWidth = 3; c.stroke();
    [[A1, s[0], 'strong'], [A1 + Math.PI / 2, s[1], 'weak']].forEach(([t, len, name]) => {
      const x = cx + r * len * Math.cos(t), y = cy - r * len * Math.sin(t); c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.strokeStyle = PAL.ink; c.lineWidth = 2.2; c.stroke(); L.dot(x, y, 5, PAL.ink, true);
      L.text(name, cx + (r * len + L.font * 1.1) * Math.cos(t), cy - (r * len + L.font * 1.1) * Math.sin(t), { align: 'center', base: 'middle', halo: true });
    });
    /* right: the spectrum of the real matrix */
    const A = axes(Q, { x: [0, N], y: [0.0008, 2.2], ys: 'log', left: Q.font * 3.1, right: Q.font * 0.9, top: Q.font * 3.4, yt: [[1, '1'], [0.1, '0.1'], [0.01, '0.01'], [0.001, '0.001']], xt: [[0.5, '1'], [16, '16'], [32, '32'], [48, '48'], [63.5, '64']], xl: 'directions of a real 64 × 64 layer' });
    Q.text('Size of the update', A.L, Q.font * 1.6, {}); Q.text('in each direction', A.L, Q.font * 2.85, {});
    const norm = v => { const m = Math.max(...v); return v.map(q => q / m); }, na = U.ns[j0], nb = U.ns[Math.min(5, j0 + 1)], now = j0 === 0 && u === 0 ? U.raw : na.map((v, i) => Math.exp(Math.log(v) + (Math.log(nb[i]) - Math.log(v)) * u));
    const w = (A.R - A.L) / N;
    inBox(Q, A, g => { g.fillStyle = WALK.muon; now.forEach((v, i) => { const y = A.Y(v); g.globalAlpha = 0.82; g.fillRect(A.X(i) + w * 0.12, y, w * 0.76, A.B - y); }); g.globalAlpha = 1; });
    if (jj > 0) inBox(Q, A, () => Q.line(U.raw.map((v, i) => [A.X(i + 0.5), A.Y(v)]), PAL.mute, 1.8, [5, 4]));
    if (other !== 'none') inBox(Q, A, () => Q.line(norm(U[other]).map((v, i) => [A.X(i + 0.5), A.Y(v)]), WALK[other], 3));
  };
  const spread = v => { const s = v.slice().sort((a, b) => b - a), q = Math.round(N * 0.9) - 1; return s[0] / s[q]; };
  const say = () => {
    const v = k ? U.ns[k] : U.raw, t = compact(spread(v));
    read.textContent = (k === 0 ? 'The momentum as it is. ' : `After ${k} Newton–Schulz ${k === 1 ? 'step' : 'steps'}. `) + `The strongest direction moves ${t} times as fast as number ${Math.round(N * 0.9)} of ${N}.` + (other === 'none' ? '' : ` In ${NICE[other]}’s update of the same layer the factor is ${compact(spread(U[other]))}.`);
  };
  const to = target => { const from = k; k = target; kS.set(k); const t0 = Math.abs(target - from) * 260 + 1; reveal(t => draw(from + (target - from) * t), t0); say(); };
  const kS = slider({ label: 'Newton–Schulz steps', min: 0, max: 5, step: 1, value: 0, oninput: v => { k = v; Anim.stop(); draw(); say(); } });
  const seg = segmented('muoncmp', [['none', 'Muon alone'], ['adam', 'With Adam'], ['soap', 'With SOAP']], other, v => { other = v; draw(); say(); });
  host.append(h('div', { class: 'ctl' }, kS, seg), read);
  draw(); say(); ctx.onResize(() => draw());
  return { steps(v) { to(v); }, with(v) { other = v; seg.querySelectorAll('input').forEach(i => { i.checked = i.value === v; }); draw(); say(); } };
};

/* ================================================================ robust: tune once, then make the problem worse */
VIS.robust = (host, ctx) => {
  const C = DATA.cond, G = DATA.lr, KEYS = ['sgd', 'adam', 'soap', 'muon'], on = { sgd: true, adam: true, soap: true, muon: true };
  let view = 'cond', tuned = false, prog = 1;
  const P = chartBox(host, 'Final training loss of four optimizers.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const cap = v => Math.min(v, 9);
  /* largest over smallest learning rate whose final loss stays below a level, interpolated on the logarithmic grid */
  const width = (k, lv) => {
    const v = G[k].med.map(cap), lr = G[k].lr, b = v.indexOf(Math.min(...v)), cross = (i, j) => { const u = Math.log(lv / v[i]) / Math.log(v[j] / v[i]); return lr[i] * Math.pow(lr[j] / lr[i], u); };
    let a = b, z = b; while (a > 0 && v[a - 1] < lv) a--; while (z < v.length - 1 && v[z + 1] < lv) z++;
    return (z < v.length - 1 ? cross(z, z + 1) : lr[z]) / (a > 0 ? cross(a, a - 1) : lr[a]);
  };
  const draw = () => {
    P.fit(); P.clear(); const f = P.font;
    if (view === 'cond') {
      const all = KEYS.flatMap(k => C[k].fixed.concat(C[k].tuned)), lo = Math.pow(10, Math.floor(Math.log10(Math.min(...all)))), hi = Math.pow(10, Math.ceil(Math.log10(Math.max(...all))));
      const yt = []; for (let e = Math.log10(lo); e <= Math.log10(hi) + 1e-9; e++) yt.push([Math.pow(10, e), sup10(Math.round(e))]);
      const A = axes(P, { x: [1, 1000], xs: 'log', y: [lo, hi], ys: 'log', left: f * 3.4, right: f * 4.8, yt, xt: C.kappa.map(v => [v, v.toLocaleString('en-US')]), xl: 'how unequal the input directions are (condition number of the data)', yl: 'training loss after 300 steps' });
      const ends = [];
      KEYS.filter(k => on[k]).forEach(k => {
        const v = C[k].fixed, n = Math.max(1, prog * (v.length - 1)), pts = []; for (let i = 0; i <= Math.floor(n); i++) pts.push([A.X(C.kappa[i]), A.Y(v[i])]);
        const fr = n - Math.floor(n), i = Math.floor(n); if (fr > 0 && i + 1 < v.length) pts.push([A.X(C.kappa[i] * Math.pow(C.kappa[i + 1] / C.kappa[i], fr)), A.Y(v[i] * Math.pow(v[i + 1] / v[i], fr))]);
        if (tuned) P.line(C[k].tuned.map((q, i2) => [A.X(C.kappa[i2]), A.Y(q)]), WALK[k], 2, [3, 5]);
        P.line(pts, WALK[k], 3.4); pts.slice(0, Math.floor(n) + 1).forEach(q => P.dot(q[0], q[1], 4.6, WALK[k], true));
        const e = pts[pts.length - 1]; ends.push({ y: e[1], t: NICE[k], c: WALK[k], bold: true });
      });
      endLabels(P, A.R + f * 0.7, ends);
    } else {
      const A = axes(P, { x: [1 / 300, 300], xs: 'log', y: [1e-6, 10], ys: 'log', left: f * 3.4, right: f * 1.4, yt: [1, 1e-2, 1e-4, 1e-6].map(v => [v, v === 1 ? '1' : sup10(Math.round(Math.log10(v)))]), xt: [[0.01, '÷100'], [0.1, '÷10'], [1, 'best'], [10, '×10'], [100, '×100']], xgrid: true, xl: 'learning rate, compared with the best one for this optimizer', yl: 'training loss after 300 steps' });
      P.line([[A.L, A.Y(0.01)], [A.R, A.Y(0.01)]], PAL.ink, 1.4, [6, 5]);
      inBox(P, A, () => KEYS.filter(k => on[k]).forEach(k => {
        const v = G[k].med, b = v.indexOf(Math.min(...v)), pts = v.map((q, i) => [A.X(G[k].lr[i] / G[k].lr[b]), A.Y(cap(q))]).filter((_, i) => G[k].lr[i] / G[k].lr[b] >= 1 / 310 && G[k].lr[i] / G[k].lr[b] <= 310);
        P.line(pts, WALK[k], 3.2); pts.forEach(q => P.dot(q[0], q[1], 3.8, WALK[k]));
      }));
    }
    say();
  };
  const say = () => {
    if (view === 'cond') { const e = C.kappa.length - 1, S = KEYS.filter(k => on[k]); read.textContent = (tuned ? 'Dotted: learning rate tuned again for every problem. ' : 'Each optimizer keeps the learning rate that was best at the left end. ') + 'Final loss at the right end: ' + S.map(k => `${NICE[k]} ${compact(tuned ? C[k].tuned[e] : C[k].fixed[e])}`).join(', ') + '.'; }
    else read.textContent = 'Left of “best” training is only slower. Right of it, it breaks down. Learning rates that end below a loss of 0.01 (dashed line) span a factor of ' + KEYS.filter(k => on[k]).map(k => `${compact(width(k, 0.01))} for ${NICE[k]}`).join(', ') + '.';
  };
  const boxes = KEYS.map(k => { const el = check(NICE[k], true, v => { on[k] = v; draw(); }); el.classList.add('ctl-check--chip'); el.style.setProperty('--c', WALK[k]); return el; });
  const seg = segmented('robview', [['cond', 'Worse conditioning'], ['lr', 'Wrong learning rate']], view, v => { view = v; prog = 1; tC.hidden = v !== 'cond'; Anim.stop(); draw(); });
  const tC = check('Tuned again for every problem', false, v => { tuned = v; draw(); });
  host.append(h('div', { class: 'ctl' }, seg, tC), h('div', { class: 'ctl' }, boxes), read);
  draw(); ctx.onResize(draw);
  const setSeg = v => { view = v; tC.hidden = v !== 'cond'; seg.querySelectorAll('input').forEach(i => { i.checked = i.value === v; }); };
  return {
    show(list) { setSeg('cond'); tuned = false; tC.input.checked = false; KEYS.forEach((k, i) => { on[k] = list.includes(k); boxes[i].input.checked = on[k]; }); reveal(t => { prog = t; draw(); }, 1500); },
    lr() { Anim.stop(); prog = 1; KEYS.forEach((k, i) => { on[k] = true; boxes[i].input.checked = true; }); setSeg('lr'); draw(); },
    tuned() { Anim.stop(); prog = 1; setSeg('cond'); tuned = true; tC.input.checked = true; draw(); }
  };
};

/* ================================================================ bn: how far ahead the slope can be trusted */
VIS.bn = (host, ctx) => {
  const D = DATA.bn, COL = { plain: PAL.heather, bn: PAL.basin }, FILL = { plain: 'rgba(184,98,0,.22)', bn: 'rgba(20,80,111,.26)' }, NAME = { plain: 'without batch norm', bn: 'with batch norm' };
  let view = 'plain', prog = 1;
  const P = chartBox(host, 'What the loss does when we look ahead along the gradient, with and without batch normalization.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const key = h('div', { class: 'ctl' });
  const at = s => { let i = 0; while (i < D.steps.length - 1 && D.steps[i] < s) i++; return i; };
  const draw = () => {
    P.fit(); P.clear(); const f = P.font;
    if (view === 'lr') {
      const cap = v => Math.min(v, 8), A = axes(P, { x: [0.0009, 11], xs: 'log', y: [5e-4, 10], ys: 'log', left: f * 3.6, right: f * 1.4, yt: [10, 1, 0.1, 0.01, 0.001].map(v => [v, String(v)]), xt: [0.001, 0.01, 0.1, 1, 10].map(v => [v, String(v)]), xl: 'learning rate', yl: 'training loss after 300 steps' });
      inBox(P, A, () => ['plain', 'bn'].forEach(k => { bandPath(P, A, D.lr, D[k].lo.map(cap), D[k].hi.map(cap), FILL[k]); }));
      inBox(P, A, () => ['plain', 'bn'].forEach(k => { P.line(D.lr.map((x, i) => [A.X(x), A.Y(cap(D[k].final[i]))]), COL[k], 3.2); D.lr.forEach((x, i) => P.dot(A.X(x), A.Y(cap(D[k].final[i])), 4, COL[k], true)); }));
      const lim = k => { let i = D.lr.length - 1; while (i > 0 && D[k].final[i] > 0.1) i--; return i; }, a = lim('plain'), b = lim('bn'), y = A.Y(5);
      P.line([[A.X(D.lr[a]), y], [A.X(D.lr[b]), y]], PAL.ink, 1.6); [a, b].forEach(i => P.line([[A.X(D.lr[i]), y - 6], [A.X(D.lr[i]), y + 6]], PAL.ink, 1.6));
      P.text(`${Math.round(D.lr[b] / D.lr[a])} times`, (A.X(D.lr[a]) + A.X(D.lr[b])) / 2, y - f * 0.55, { align: 'center', bold: true, halo: true });
      read.textContent = `Largest learning rate that still trains: ${D.lr[a].toPrecision(2)} without batch norm, ${D.lr[b].toPrecision(2)} with it. With small steps the two networks end up equally good.`;
    } else {
      const X = D.steps, A = axes(P, { x: [0, X[X.length - 1]], y: [0.008, 30], ys: 'log', left: f * 3.6, right: f * 1.4, yt: [10, 1, 0.1, 0.01].map(v => [v, String(v)]), xt: [0, 100, 200, 297].map(v => [v, v === 297 ? '300' : String(v)]), xl: 'training step', yl: 'loss of the batch, and what lies ahead along the negative gradient' });
      const n = Math.max(2, Math.round(prog * X.length)), kinds = view === 'plain' ? ['plain'] : ['plain', 'bn'];
      inBox(P, A, () => { kinds.forEach(k => bandPath(P, A, X.slice(0, n), D[k].min.slice(0, n).map(v => Math.max(v, 0.004)), D[k].max.slice(0, n), FILL[k])); kinds.forEach(k => P.line(X.slice(0, n).map((x, i) => [A.X(x), A.Y(D[k].loss[i])]), COL[k], 3.2)); });
      const i = at(150), v = D.plain, w = D.bn, t = D.steps[i];
      if (prog >= 1) P.text('range of the loss up to half a unit ahead', A.X(X[X.length - 1]) - 6, A.Y(v.max[X.length - 1]) + (A.B - A.T) * 0.09, { align: 'right', color: COL.plain, halo: true });
      read.textContent = view === 'plain' ? `At step ${t} the loss is ${v.loss[i].toPrecision(2)}. Up to half a unit ahead it reaches ${v.max[i].toPrecision(2)}.`
        : `At step ${t}, highest loss up to half a unit ahead: ${v.max[i].toPrecision(2)} without batch norm (now ${v.loss[i].toPrecision(2)}), ${w.max[i].toPrecision(2)} with it (now ${w.loss[i].toPrecision(2)}).`;
    }
    key.replaceChildren(legend((view === 'plain' ? ['plain'] : ['plain', 'bn']).map(k => [COL[k], NAME[k]])));
  };
  const seg = segmented('bnview', [['plain', 'Without'], ['both', 'With and without'], ['lr', 'Learning rates']], view, v => { view = v; go(); });
  const go = () => { if (view === 'lr') { Anim.stop(); prog = 1; draw(); } else reveal(t => { prog = t; draw(); }, 1600); };
  host.append(h('div', { class: 'ctl' }, seg, key), read);
  draw(); ctx.onResize(draw);
  return { view(v) { view = v; seg.querySelectorAll('input').forEach(i => { i.checked = i.value === v; }); go(); } };
};

/* ================================================================ slice: a plane cut through the loss, drawn as terrain */
VIS.slice = (host, ctx) => {
  const D = DATA.slice, n = D.n, KIND = { plain: '28 plain layers', skip: 'with skip connections', skipbn: 'skip connections and batch norm' };
  let kind = 'plain', yaw = 0.62, pitch = 0.52, mix = 1, prev = null, spin = false;
  const top = 5.2, H = {}; for (const k in KIND) H[k] = D[k].z.map(v => Math.log(1 + Math.min(v, 1e4)) / Math.log(1 + 1e4) * top);
  /* one common height scale: ln(1 + loss), so that the three surfaces can be compared by eye */
  const all = Object.values(H).flat(), hMax = Math.max(...all.map(v => v));
  const P = chartBox(host, 'The loss on a two-dimensional plane through the trained weights, drawn as a landscape. Drag to turn it.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const surf = () => mix >= 1 || !prev ? H[kind] : H[kind].map((v, i) => prev[i] + (v - prev[i]) * mix);
  const draw = () => {
    P.fit(); P.clear(); const c = P.c, Z = surf(), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), S = Math.min(P.W * 0.36, P.H * 0.52), hs = 0.96 / hMax;
    const pr = (x, y, z) => { const a = x * cy - y * sy, b = x * sy + y * cy; return [P.W / 2 + a * S, P.H * 0.75 + (b * sp - z * hs * cp) * S, b]; };
    const g = i => -1 + 2 * i / (n - 1), pts = new Array(n * n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pts[i * n + j] = pr(g(i), g(j), Z[i * n + j]);
    /* the floor: a frame at loss 0 */
    const fr = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => pr(q[0], q[1], 0)); c.beginPath(); fr.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.strokeStyle = PAL.rule; c.lineWidth = 1.4; c.stroke();
    const cells = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < n - 1; j++) { const a = pts[i * n + j], b = pts[(i + 1) * n + j], d = pts[(i + 1) * n + j + 1], e = pts[i * n + j + 1]; cells.push([a[2] + b[2] + d[2] + e[2], i, j]); }
    cells.sort((a, b) => a[0] - b[0]);
    c.lineJoin = 'round';
    for (const [, i, j] of cells) {
      const k = i * n + j, z = (Z[k] + Z[k + n] + Z[k + n + 1] + Z[k + 1]) / 4, dx = (Z[k + n] - Z[k]) * hs * (n - 1) / 2, dy = (Z[k + 1] - Z[k]) * hs * (n - 1) / 2;
      const t = Math.round(Math.pow(clamp(z / hMax, 0, 1), 0.75) * 255) * 3, sh = clamp(1 + (dx * 0.55 + dy * 0.35) / Math.sqrt(1 + dx * dx + dy * dy) * 0.34, 0.68, 1.18);
      const a = pts[k], b = pts[k + n], d = pts[k + n + 1], e = pts[k + 1];
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath();
      c.fillStyle = `rgb(${Math.min(255, LUT[t] * sh)},${Math.min(255, LUT[t + 1] * sh)},${Math.min(255, LUT[t + 2] * sh)})`; c.fill();
      c.strokeStyle = 'rgba(12,48,74,.3)'; c.lineWidth = 0.6; c.stroke();
    }
    /* the trained weights sit in the middle of the plane */
    const m = (n - 1) / 2 * n + (n - 1) / 2, q = pr(0, 0, Z[m]), up = pr(0, 0, Z[m] + hMax * 0.62);
    c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(up[0], up[1]); c.strokeStyle = PAL.casing; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = PAL.trail; c.lineWidth = 2; c.stroke(); P.dot(q[0], q[1], 5.5, PAL.trail, true);
    P.text('trained weights', up[0], up[1] - P.font * 0.6, { align: 'center', color: PAL.trail, halo: true, bold: true });
    P.text(KIND[kind], P.font, P.font * 1.7, { bold: true, size: 1.12, halo: true });
    P.text('height: loss, logarithmic', P.font, P.font * 3, { color: PAL.mute, halo: true });
    P.text('cut off at 10,000', P.font, P.font * 4.35, { color: PAL.mute, halo: true });
  };
  const say = () => {
    const Z = D[kind].z, r = (n - 1) / 2, near = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const d = Math.hypot(i - r, j - r) / r; if (d > 0.45 && d < 0.55) near.push(Z[i * n + j]); }
    near.sort((a, b) => a - b); read.textContent = `Loss at the trained weights: ${sci(D[kind].loss)}. Half way to the edge the typical loss is ${compact(near[Math.floor(near.length / 2)])}, the worst ${compact(near[near.length - 1])}.`;
  };
  const show = k => { prev = surf(); kind = k; mix = 0; reveal(t => { mix = 1 - Math.pow(1 - t, 3); draw(); }, 900); say(); };
  const seg = segmented('slicekind', [['plain', 'Plain'], ['skip', 'Skip connections'], ['skipbn', 'Skip + batch norm']], kind, show);
  let grab = null; const cv = P.cv; cv.style.cursor = 'grab'; cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', ev => { Anim.stop(); mix = 1; grab = [ev.clientX, ev.clientY, yaw, pitch]; try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* a scripted click has no pointer */ } });
  cv.addEventListener('pointermove', ev => { if (!grab) return; yaw = grab[2] + (ev.clientX - grab[0]) * 0.008; pitch = clamp(grab[3] + (ev.clientY - grab[1]) * 0.006, 0.12, 1.35); draw(); });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { grab = null; }));
  const tS = slider({ label: 'Turn', min: -180, max: 180, step: 5, value: Math.round(yaw * 180 / Math.PI), format: v => v + '°', oninput: v => { Anim.stop(); mix = 1; yaw = v * Math.PI / 180; draw(); } });
  host.append(h('div', { class: 'ctl' }, seg, tS), read);
  draw(); say(); ctx.onResize(draw);
  const pick = k => { seg.querySelectorAll('input').forEach(i => { i.checked = i.value === k; }); show(k); };
  return { kind: pick, turn() { const from = yaw; reveal(t => { mix = 1; yaw = from + (1 - Math.cos(Math.PI * t)) / 2 * 2 * Math.PI; draw(); }, 3200); } };
};

/* ================================================================ hessian: every direction of weight space, sorted by curvature */
VIS.hessian = (host, ctx) => {
  const D = DATA.hess, n = D.n, COLS = 44, ROWS = Math.ceil(n / COLS), peak = Math.max(...D.ev.map(e => e[0]));
  let ti = 0, pi = 0, frac = 1;
  /* eigenvalues between the stored ranks are interpolated; the list is sorted, so the error is small */
  const full = D.ev.map(e => { const out = new Float32Array(n); let q = 0; for (let r = 1; r <= n; r++) { while (q < D.ranks.length - 2 && D.ranks[q + 1] < r) q++; const a = D.ranks[q], b = D.ranks[q + 1]; out[r - 1] = e[q] + (e[q + 1] - e[q]) * clamp((r - a) / (b - a), 0, 1); } return out; });
  const box = h('div', { class: 'map map--chart hess-box' }); host.append(box);
  const P = plotCanvas(box, 'hess-left', 'One small square for each of the 1,930 directions, coloured by curvature.'), Q = plotCanvas(box, 'hess-right', 'The loss when we walk along the chosen direction.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const mixc = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`, FLAT = [229, 235, 239];
  const col = v => mixc(FLAT, v >= 0 ? [13, 44, 82] : [200, 84, 0], Math.pow(clamp((Math.log10(Math.abs(v) + 1e-9) - Math.log10(peak * 0.004)) / -Math.log10(0.004), 0, 1), 0.85));
  let geo = null;
  const draw = () => {
    P.fit(); Q.fit(); P.clear(); Q.clear(); const f = P.font, c = P.c, ev = full[ti], s = Math.min((P.W - f * 2) / COLS, (P.H - f * 6.2) / ROWS), x0 = f, y0 = f * 2.5;
    geo = { s, x0, y0 };
    P.text(`${n.toLocaleString('en-US')} directions, steepest first`, x0, f * 1.6, {});
    for (let i = 0; i < n; i++) { c.fillStyle = col(ev[i]); c.fillRect(x0 + (i % COLS) * s, y0 + Math.floor(i / COLS) * s, s * 0.88, s * 0.88); }
    const r = D.pick[pi] - 1, px = x0 + (r % COLS) * s, py = y0 + Math.floor(r / COLS) * s; c.strokeStyle = PAL.trail; c.lineWidth = 2.6; c.strokeRect(px - 2.4, py - 2.4, s * 0.88 + 4.8, s * 0.88 + 4.8);
    /* colour key */
    const ky = y0 + ROWS * s + f * 0.9, kw = Math.min(P.W - f * 2, f * 21), kx = x0; for (let i = 0; i < 90; i++) { const u = (i + 0.5) / 90 * 2 - 1, v = Math.sign(u) * peak * Math.pow(0.004, 1 - Math.abs(u)); c.fillStyle = col(v); c.fillRect(kx + i / 90 * kw, ky, kw / 90 + 0.6, f * 0.62); }
    P.text('curves down', kx, ky + f * 1.85, { color: PAL.mute }); P.text('flat', kx + kw / 2, ky + f * 1.85, { align: 'center', color: PAL.mute }); P.text('steep', kx + kw, ky + f * 1.85, { align: 'right', color: PAL.mute });
    /* the loss along the chosen direction */
    const L0 = D.loss[ti], prof = D.profiles[String(D.steps[ti])][pi], mid = prof[(prof.length - 1) / 2], amax = D.along[D.along.length - 1], yR = Math.max(0.6, 1.15 * Math.max(...prof.map(v => Math.abs(v - mid)))), yy = Math.min(yR, 3);
    const A = axes(Q, { x: [-amax, amax], y: [mid - yy * 0.55, mid + yy], left: Q.font * 1.2, right: Q.font * 0.9, top: Q.font * 3.4, yt: [], xt: [[-amax, String(-amax).replace('-', '−')], [0, '0'], [amax, String(amax)]], xl: 'steps along it' });
    Q.text(`Loss along direction ${D.pick[pi].toLocaleString('en-US')}`, A.L, Q.font * 1.6, {}); Q.text(`curvature ${sci(ev[r]).replace('-', '−')}`, A.L, Q.font * 2.85, { color: PAL.trail });
    Q.line([[A.L, A.Y(mid)], [A.R, A.Y(mid)]], PAL.rule, 1.4);
    inBox(Q, A, () => Q.line(prof.map((v, i) => [A.X(D.along[i]), A.Y(v)]), PAL.trail, 3.2)); Q.dot(A.X(0), A.Y(mid), 6, PAL.ink, true);
    const [steep, flat, neg] = D.share[ti];
    read.textContent = `Step ${D.steps[ti].toLocaleString('en-US')}, loss ${sci(L0)}. ${steep} directions are steep (above 5% of the largest curvature), ${Math.round(flat * 100)}% are flat (below 1% of it), ${neg} clearly curve downwards.`;
  };
  P.cv.style.cursor = 'pointer';
  P.cv.addEventListener('click', ev => { const r = P.cv.getBoundingClientRect(), i = Math.floor((ev.clientX - r.left - geo.x0) / geo.s), j = Math.floor((ev.clientY - r.top - geo.y0) / geo.s); if (i < 0 || i >= COLS || j < 0 || j >= ROWS) return; const rank = j * COLS + i + 1; let b = 0; D.pick.forEach((p, k) => { if (Math.abs(Math.log(p / rank)) < Math.abs(Math.log(D.pick[b] / rank))) b = k; }); pi = b; dS.set(pi); draw(); });
  const tS = slider({ label: 'Training step', min: 0, max: D.steps.length - 1, step: 1, value: 0, format: v => D.steps[v].toLocaleString('en-US'), oninput: v => { ti = v; draw(); } });
  const dS = slider({ label: 'Direction', min: 0, max: D.pick.length - 1, step: 1, value: 0, format: v => D.pick[v].toLocaleString('en-US'), oninput: v => { pi = v; draw(); } });
  host.append(h('div', { class: 'ctl' }, tS, dS), read);
  draw(); ctx.onResize(draw);
  return { set(step, dir) { const target = D.steps.indexOf(step); pi = D.pick.indexOf(dir); dS.set(pi); if (target === ti || Anim.instant) { Anim.stop(); ti = target; tS.set(ti); draw(); return; } const s = Math.sign(target - ti); Anim.every(170, () => { ti += s; tS.set(ti); draw(); return ti !== target; }); } };
};

/* ================================================================ edge: sharpness rises until it hits the limit of the step */
VIS.edge = (host, ctx) => {
  const D = DATA.edge, E = D.every, RUNS = D.runs;
  let sel = String(RUNS[1].eta), prog = 1;
  const P = chartBox(host, 'Training loss and largest curvature during full-batch gradient descent.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const series = () => {
    if (sel !== 'stair') { const r = RUNS.find(q => String(q.eta) === sel); return { sharp: r.sharp, lo: r.lo, hi: r.hi, limit: [[0, r.sharp.length, 2 / r.eta]], run: r }; }
    const out = { sharp: [], lo: [], hi: [], limit: [] }; D.stair.forEach(p => { const a = out.sharp.length; ['sharp', 'lo', 'hi'].forEach(k => out[k].push(...p[k])); out.limit.push([a, out.sharp.length, 2 / p.eta]); }); return out;
  };
  const draw = () => {
    P.fit(); P.clear(); const f = P.font, S = series(), N = S.sharp.length, T = N * E, n = Math.max(2, Math.round(prog * N)), mid = P.H * 0.4;
    const xt = []; const st = T > 9000 ? 6000 : 2000; for (let v = 0; v <= T; v += st) xt.push([v, v.toLocaleString('en-US')]);
    const top = axes(P, { x: [0, T], y: [0.008, 0.7], ys: 'log', left: f * 3.4, right: f * 1.4, top: f * 1.9, bottom: P.H - mid, yt: [[0.5, '0.5'], [0.1, '0.1'], [0.01, '0.01']], yl: 'training loss' });
    const X = S.sharp.map((_, i) => i * E), clipN = a => a.slice(0, n);
    inBox(P, top, () => { bandPath(P, top, clipN(X), clipN(S.lo), clipN(S.hi), 'rgba(15,39,56,.28)'); P.line(clipN(S.hi).map((v, i) => [top.X(X[i]), top.Y(v)]), PAL.ink, 1.6); });
    const ymax = Math.max(...S.limit.map(l => l[2]), ...S.sharp) * 1.14;
    const yt = []; const dy = ymax > 9 ? 4 : ymax > 5 ? 2 : 1; for (let v = 0; v <= ymax; v += dy) yt.push(v);
    const bot = axes(P, { x: [0, T], y: [0, ymax], left: f * 3.4, right: f * 1.4, top: mid + f * 3.1, bottom: f * 2.7, yt, xt, xl: 'training step', yl: 'sharpness: the largest curvature' });
    S.limit.forEach(([a, b, v]) => { P.line([[bot.X(a * E), bot.Y(v)], [bot.X(b * E), bot.Y(v)]], PAL.trail, 2.2, [8, 6]); });
    inBox(P, bot, () => P.line(clipN(S.sharp).map((v, i) => [bot.X(X[i]), bot.Y(v)]), PAL.basin, 3));
    S.limit.forEach(([a, b, v]) => P.text(sel === 'stair' ? `2/η = ${+v.toFixed(1)}` : `limit 2/η = ${+v.toFixed(1)}`, bot.X(a * E) + f * 0.5, bot.Y(v) - f * 0.55, { color: PAL.trail, bold: true, halo: true }));
    if (sel === 'stair') read.textContent = 'The step size is halved twice during one run. Each time the limit doubles, and the sharpness climbs to the new one.';
    else { const e = S.sharp.slice(-33), m = e.reduce((a, b) => a + b, 0) / e.length; read.textContent = `Step size η = ${sel}. The sharpness reaches ${+(2 / +sel).toFixed(1)} at step ${S.run.cross == null ? '(not in this run)' : S.run.cross.toLocaleString('en-US')} and stays there: ${m.toFixed(2)} on average over the last 1,000 steps.`; }
  };
  const go = () => reveal(t => { prog = t; draw(); }, sel === 'stair' ? 3600 : 2200);
  const seg = segmented('edgeeta', RUNS.map(r => [String(r.eta), 'η = ' + r.eta]).concat([['stair', 'Halve the step twice']]), sel, v => { sel = v; go(); });
  host.append(h('div', { class: 'ctl' }, seg), read);
  draw(); ctx.onResize(draw);
  return { show(v) { sel = String(v); seg.querySelectorAll('input').forEach(i => { i.checked = i.value === sel; }); go(); }, upTo(q) { reveal(t => { prog = q * t; draw(); }, 1600); } };
};

/* ================================================================ grok: the addition table while the network learns it */
const unpack = (s, n) => { const b = atob(s), out = new Uint8Array(n); for (let i = 0; i < n; i++) out[i] = b.charCodeAt(i >> 3) >> (7 - (i & 7)) & 1; return out; };
VIS.grok = (host, ctx) => {
  const D = DATA.grok, p = D.P, M = p * (p + 1) / 2, F = D.steps.length, train = unpack(D.train, M), LAM = D.runs.map(r => r.wd);
  const ok = D.runs.map(r => r.ok.map(s => unpack(s, M))), idx = (a, b) => { if (a > b) [a, b] = [b, a]; return a * p - a * (a - 1) / 2 + (b - a); };
  let li = 1, fi = F - 1;
  const box = h('div', { class: 'map map--chart act-box grok-box' }); host.append(box);
  const L = plotCanvas(box, 'act-left', 'The addition table modulo 47. Every cell is one problem, coloured by whether the network answers it correctly.'), Q = plotCanvas(box, 'act-right', 'Accuracy on the training and the test problems against the training step.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const COL = { t1: '#7fb3c8', t0: '#dde9ee', g1: PAL.trail, g0: '#f1e4ea' };
  const draw = () => {
    L.fit(); Q.fit(); L.clear(); Q.clear(); const f = L.font, O = ok[li][fi], Rn = D.runs[li];
    const s = Math.min((L.W - f * 2.4) / p, (L.H - f * 5.4) / p), x0 = (L.W - s * p) / 2, y0 = f * 2.5, c = L.c;
    L.text('a + b mod 47: each cell is one problem', x0, f * 1.6, {});
    for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) { const k = idx(a, b), t = train[k]; c.fillStyle = t ? (O[k] ? COL.t1 : COL.t0) : (O[k] ? COL.g1 : COL.g0); c.fillRect(x0 + b * s, y0 + a * s, s * 0.9, s * 0.9); }
    const ky = y0 + p * s + f * 1.3; let kx = x0; [[COL.t1, 'seen, right'], [COL.g1, 'new, right'], [COL.g0, 'new, wrong']].forEach(([q, t]) => { c.fillStyle = q; c.fillRect(kx, ky - f * 0.62, f * 0.72, f * 0.72); L.text(t, kx + f * 1.05, ky, { size: 0.95 }); kx += f * 1.9 + t.length * f * 0.47; });
    const g = Q.font, A = axes(Q, { x: [10, D.steps[F - 1]], xs: 'log', y: [0, 1], left: g * 3, right: g * 1, top: g * 3.2, yt: [[0, '0%'], [0.5, '50%'], [1, '100%']], xt: [[10, '10'], [100, '100'], [1000, '1,000'], [10000, '10,000']], xl: 'training step' });
    Q.text('accuracy', A.L, g * 1.6, {}); Q.text('training', A.L + g * 5, g * 1.6, { color: '#2f7f9e', bold: true }); Q.text('test', A.L + g * 9.6, g * 1.6, { color: PAL.trail, bold: true });
    const X = i => A.X(Math.max(10, D.steps[i]));
    Q.line([[X(fi), A.T], [X(fi), A.B]], PAL.mute, 1.6);
    [['tr', '#2f7f9e'], ['te', PAL.trail]].forEach(([k, q]) => { Q.line(Rn[k].map((v, i) => [X(i), A.Y(v)]), 'rgba(75,99,115,.28)', 2); Q.line(Rn[k].slice(0, fi + 1).map((v, i) => [X(i), A.Y(v)]), q, 3.4); Q.dot(X(fi), A.Y(Rn[k][fi]), 5.5, q, true); });
    const tr = Rn.tr[fi], te = Rn.te[fi]; read.textContent = `Weight decay λ = ${LAM[li]}, step ${D.steps[fi].toLocaleString('en-US')}. Problems it has seen: ${Math.round(tr * 100)}% right. New problems: ${Math.round(te * 100)}% right.`;
  };
  const near = step => { let b = 0; D.steps.forEach((s, i) => { if (Math.abs(Math.log((s + 1) / (step + 1))) < Math.abs(Math.log((D.steps[b] + 1) / (step + 1)))) b = i; }); return b; };
  const tS = slider({ label: 'Training step', min: 0, max: F - 1, step: 1, value: fi, format: v => D.steps[v].toLocaleString('en-US'), oninput: v => { Anim.stop(); fi = v; draw(); } });
  const seg = segmented('grokwd', LAM.map((v, i) => [String(i), v === 0 ? 'no decay' : 'λ = ' + v]), String(li), v => { li = +v; Anim.stop(); draw(); });
  host.append(h('div', { class: 'ctl' }, seg), h('div', { class: 'ctl' }, tS, button('Play', () => play(0, F - 1))), read);
  function play(from, to) { fi = from; tS.set(fi); draw(); if (from === to) return; Anim.every(110, () => { fi++; tS.set(fi); draw(); return fi < to; }); }
  fi = 0; tS.set(0); draw(); ctx.onResize(draw);
  return { play(wd, from, to) { li = LAM.indexOf(wd); seg.querySelectorAll('input').forEach(i => { i.checked = +i.value === li; }); Anim.stop(); play(from == null ? fi : near(from), near(to)); } };
};

/* ================================================================ why: the clock, the length of the weights, and the ring */
VIS.why = (host, ctx) => {
  const W = DATA.delay, G = DATA.grok, RING = G.ring, F = G.steps.length, p = G.P;
  let view = 'delay', fi = F - 1, prog = 1;
  const P = chartBox(host, 'How weight decay controls the delay between memorizing and understanding.');
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const med = a => { const s = a.filter(v => v > 0).sort((x, y) => x - y); return s.length * 2 > a.length ? s[Math.floor((s.length - 1) / 2)] : null; };
  const LC = ['#4b6373', '#7a9db0', '#d07c00', '#b5176b'];
  const draw = () => {
    P.fit(); P.clear(); const f = P.font;
    if (view === 'delay') {
      const rows = W.rows, x = [rows[0].wd * 0.8, rows[rows.length - 1].wd * 1.25], A = axes(P, { x, xs: 'log', y: [100, Math.max(...rows.map(r => r.limit))], ys: 'log', left: f * 4.2, right: f * 2.4, yt: [100, 1000, 10000].map(v => [v, v.toLocaleString('en-US')]), xt: [0.1, 0.3, 1, 3, 10].filter(v => v >= x[0] && v <= x[1]).map(v => [v, String(v)]), xl: 'weight decay λ', yl: 'training step' });
      const m = rows.map(r => med(r.mem)), g = rows.map(r => med(r.gen));
      inBox(P, A, c => { c.beginPath(); const I = rows.map((_, i) => i).filter(i => m[i] && g[i]); I.forEach((i, q) => q ? c.lineTo(A.X(rows[i].wd), A.Y(g[i])) : c.moveTo(A.X(rows[i].wd), A.Y(g[i]))); I.slice().reverse().forEach(i => c.lineTo(A.X(rows[i].wd), A.Y(m[i]))); c.closePath(); c.fillStyle = 'rgba(181,23,107,.1)'; c.fill(); });
      [['mem', '#2f7f9e', m], ['gen', PAL.trail, g]].forEach(([k, q, v]) => { P.line(rows.map((r, i) => v[i] ? [A.X(r.wd), A.Y(v[i])] : null), q, 3.2); rows.forEach(r => r[k].forEach(s => { if (s > 0) P.dot(A.X(r.wd), A.Y(s), 4, q, true); })); });
      /* runs that never solved the test problems: a cross at the step where they were stopped */
      const lost = rows.filter((r, i) => !g[i]); lost.forEach(r => { const x = A.X(r.wd), y = A.Y(r.limit), q = f * 0.42; P.line([[x - q, y - q], [x + q, y + q], null, [x - q, y + q], [x + q, y - q]], PAL.trail, 2.6); });
      if (lost.length) P.text(`never, in ${lost[0].limit.toLocaleString('en-US')} steps`, A.X(lost[0].wd) - f * 0.6, A.Y(lost[0].limit) - f * 0.9, { color: PAL.trail, halo: true, align: 'center' });
      const near = (v, t, c, dy) => { let i = Math.round(rows.length * 0.3); while (!v[i] && i > 0) i--; P.text(t, A.X(rows[i].wd) + f * 0.6, A.Y(v[i]) + dy, { color: c, bold: true, halo: true }); };
      near(g, 'understood', PAL.trail, -f * 0.9); near(m, 'memorized', '#2f7f9e', f * 1.5);
      const a = rows.find(r => r.wd === 0.1), b = rows.find(r => r.wd === 1); if (a && b) read.textContent = `Gap between memorizing and understanding: ${(med(a.gen) - med(a.mem)).toLocaleString('en-US')} steps at λ = 0.1, ${(med(b.gen) - med(b.mem)).toLocaleString('en-US')} at λ = 1. Without decay the network had not understood after ${G.steps[F - 1].toLocaleString('en-US')} steps.`;
    } else if (view === 'norm') {
      const hi = Math.max(...G.runs.flatMap(r => r.norm)) * 1.08, A = axes(P, { x: [10, G.steps[F - 1]], xs: 'log', y: [0, hi], left: f * 3, right: f * 6.6, yt: [0, 20, 40, 60], xt: [[10, '10'], [100, '100'], [1000, '1,000'], [10000, '10,000']], xl: 'training step', yl: 'length of the weight vector' });
      const X = i => A.X(Math.max(10, G.steps[i])), n = Math.max(2, Math.round(prog * F)), ends = [];
      G.runs.forEach((r, k) => {
        P.line(r.norm.slice(0, n).map((v, i) => [X(i), A.Y(v)]), LC[k], 3.2);
        const mi = r.tr.findIndex(v => v > 0.99), gi = r.te.findIndex(v => v > 0.95);
        if (mi >= 0 && mi < n) { const x = X(mi), y = A.Y(r.norm[mi]); P.dot(x, y, 6.5, PAL.sheet); P.c.beginPath(); P.c.arc(x, y, 6, 0, 7); P.c.strokeStyle = LC[k]; P.c.lineWidth = 3; P.c.stroke(); }
        if (gi >= 0 && gi < n) P.dot(X(gi), A.Y(r.norm[gi]), 7.5, LC[k], true);
        ends.push({ y: A.Y(r.norm[Math.min(n, F) - 1]), t: r.wd ? 'λ = ' + r.wd : 'no decay', c: LC[k], bold: true });
      });
      endLabels(P, A.R + f * 0.6, ends);
      const g = G.runs.filter(r => r.wd).map(r => r.norm[r.te.findIndex(v => v > 0.95)]); read.textContent = `Ring: the training set is memorized. Dot: the test problems are solved, each time at a length between ${Math.floor(Math.min(...g))} and ${Math.ceil(Math.max(...g))}. Without decay the weights only grow.`;
    } else {
      const fr = RING.xy[fi], S = Math.min(P.W, P.H) * 0.4, cx = P.W / 2, cy = P.H / 2 + f * 0.8, c = P.c, inv = (() => { for (let q = 1; q < p; q++) if (RING.freq * q % p === 1) return q; return 1; })();
      const pt = a => [cx + fr[a][0] * S, cy - fr[a][1] * S];
      c.beginPath(); for (let i = 0; i <= p; i++) { const q = pt(i * inv % p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.strokeStyle = 'rgba(181,23,107,.42)'; c.lineWidth = 1.6; c.stroke();
      for (let a = 0; a < p; a++) { const [x, y] = pt(a); P.dot(x, y, f * 0.72, PAL.sheet); c.beginPath(); c.arc(x, y, f * 0.72, 0, 7); c.strokeStyle = PAL.trail; c.lineWidth = 1.5; c.stroke(); P.text(String(a), x, y + 0.5, { align: 'center', base: 'middle', size: 0.8 }); }
      P.text('the 47 numbers as the network stores them, seen from one side', f, f * 1.7, {});
      const r = G.runs.find(q => q.wd === RING.wd); read.textContent = `λ = ${RING.wd}, step ${G.steps[fi].toLocaleString('en-US')}: training problems ${Math.round(r.tr[fi] * 100)}% right, test problems ${Math.round(r.te[fi] * 100)}%. Neighbours on the line differ by ${Math.min(inv, p - inv)}.`;
    }
  };
  const tS = slider({ label: 'Training step', min: 0, max: F - 1, step: 1, value: fi, format: v => G.steps[v].toLocaleString('en-US'), oninput: v => { Anim.stop(); fi = v; draw(); } });
  const seg = segmented('whyview', [['delay', 'The delay'], ['norm', 'Length of the weights'], ['ring', 'What it learned']], view, v => { view = v; go(); });
  const go = () => { tS.hidden = view !== 'ring'; prog = 1; if (view === 'norm') reveal(t => { prog = t; draw(); }, 1800); else if (view === 'ring') { fi = 0; tS.set(0); draw(); Anim.every(120, () => { fi++; tS.set(fi); draw(); return fi < F - 1; }); } else { Anim.stop(); draw(); } };
  host.append(h('div', { class: 'ctl' }, seg, tS), read); tS.hidden = true;
  draw(); ctx.onResize(draw);
  return { view(v) { view = v; seg.querySelectorAll('input').forEach(i => { i.checked = i.value === v; }); go(); } };
};
