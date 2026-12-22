/* Shared drawing code: DOM helpers, the two map themes, the contour-map renderer, optimizers and the animation clock. */

/* Part 1 is printed as a land map and part 2 as a sea chart. PAL and LUT hold the theme in use; setTheme swaps them.
   In both, dark ground is low ground, so a low loss is always the dark place on the map. */
const THEMES = {
  land: {
    pal: { ink: '#16242b', paper: '#eef1ec', sheet: '#f8f9f5', trail: '#d2342a', contour: '#7a5f3c', basin: '#1e6e72', heather: '#5d4a8a', blue: '#1f5fa6', mute: '#5b6a70', rule: '#c5ccc3', casing: 'rgba(250,251,246,.9)' },
    ramp: [[0, [36, 110, 120]], [0.13, [84, 154, 152]], [0.3, [158, 198, 180]], [0.5, [216, 226, 198]], [0.7, [238, 227, 186]], [0.87, [234, 211, 163]], [1, [224, 193, 146]]],
    line: ['rgba(104,78,46,.42)', 'rgba(104,78,46,.78)'], deepLine: null
  },
  sea: {
    pal: { ink: '#0f2738', paper: '#e6eef3', sheet: '#f6fafc', trail: '#b5176b', contour: '#3d6b85', basin: '#14506f', heather: '#b86200', blue: '#1c6ea4', mute: '#4b6373', rule: '#bccdd6', casing: 'rgba(246,250,252,.92)' },
    ramp: [[0, [13, 54, 84]], [0.12, [26, 92, 128]], [0.3, [74, 150, 180]], [0.5, [146, 200, 215]], [0.7, [201, 228, 232]], [0.87, [232, 239, 226]], [1, [240, 227, 188]]],
    line: ['rgba(12,48,74,.34)', 'rgba(12,48,74,.66)'], deepLine: ['rgba(225,240,247,.38)', 'rgba(225,240,247,.72)']
  }
};
const PAL = {};
let LUT = null, THEME = null;
/* The four optimizers of part 2 keep one colour each on every slide. */
const WALK = { sgd: '#0f2738', adam: '#d07c00', soap: '#00806a', muon: '#b5176b' };

/* ---------- DOM helpers ---------- */
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  setAttrs(e, attrs);
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}
function sv(tag, attrs, ...kids) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  setAttrs(e, attrs);
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}
function setAttrs(e, attrs) {
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.setAttribute('class', v);
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'text') e.textContent = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
}
function tex(src, display) {
  try { return katex.renderToString(src, { displayMode: !!display, throwOnError: false, strict: 'ignore', output: 'html' }); }
  catch (err) { return src; }
}
/* Turn \( ... \) and \[ ... \] inside a string into rendered math. */
function mathify(str) {
  /* Punctuation right after inline math is kept on the same line as the math. */
  return String(str).replace(/\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)([,.;:!?)\u3001\u3002\uff0c\uff1b\uff1a\uff09\u201d]*)/g,
    (m, d, i, tail) => d != null ? tex(d, true) : !tail ? tex(i, false) : i.length <= 30 ? '<span class="nw">' + tex(i, false) + tail + '</span>' : tex(i, false) + '\u2060' + tail);
}
const remPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (v, d = 2) => (Math.abs(v) < 5e-7 ? 0 : v).toFixed(d).replace('-', '\u2212');
function sci(v) {
  if (!isFinite(v)) return '\u221e';
  const a = Math.abs(v);
  if (a === 0) return '0';
  if (a >= 0.01 && a < 1000) return a >= 10 ? a.toFixed(1) : a.toPrecision(2);
  const e = Math.floor(Math.log10(a)), m = a / Math.pow(10, e);
  return m.toFixed(1) + '\u00d710' + String(e).replace('-', '\u207b').replace(/\d/g, d => '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079'[d]);
}

/* ---------- seeded random numbers ---------- */
function rng(seed) {
  let a = seed >>> 0, spare = null;
  const next = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return {
    next,
    range: (lo, hi) => lo + (hi - lo) * next(),
    int: n => Math.floor(next() * n),
    gauss() {
      if (spare != null) { const s = spare; spare = null; return s; }
      let u = 0, v = 0; while (u === 0) u = next(); v = next();
      const r = Math.sqrt(-2 * Math.log(u)); spare = r * Math.sin(2 * Math.PI * v); return r * Math.cos(2 * Math.PI * v);
    }
  };
}

/* ---------- animation clock: one running animation at a time ---------- */
const Anim = {
  tok: 0, raf: 0, instant: false,
  stop() { this.tok++; cancelAnimationFrame(this.raf); },
  every(ms, fn) {
    this.stop();
    const tok = this.tok;
    if (this.instant) { let g = 0; while (fn() !== false && ++g < 40000); return; }
    let last = performance.now(), acc = ms;
    const loop = now => {
      if (tok !== this.tok) return;
      acc += now - last; last = now;
      let n = 0;
      while (acc >= ms && n < 4) { acc -= ms; n++; if (fn() === false) return; if (tok !== this.tok) return; }
      if (acc > ms * 4) acc = 0;
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
};

/* ---------- hypsometric tint: 256 colours from the lowest to the highest ground ---------- */
function makeLut(ramp) {
  const a = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = i / 255; let k = 0;
    while (k < ramp.length - 2 && t > ramp[k + 1][0]) k++;
    const [t0, c0] = ramp[k], [t1, c1] = ramp[k + 1], u = clamp((t - t0) / (t1 - t0), 0, 1);
    for (let j = 0; j < 3; j++) a[i * 3 + j] = c0[j] + (c1[j] - c0[j]) * u;
  }
  return a;
}
function setTheme(name) {
  if (THEME === name) return;
  THEME = name; const t = THEMES[name];
  Object.assign(PAL, t.pal); LUT = t.lut || (t.lut = makeLut(t.ramp));
}
setTheme('land');
function tintColor(t) { const i = Math.round(clamp(t, 0, 1) * 255) * 3; return `rgb(${LUT[i]},${LUT[i + 1]},${LUT[i + 2]})`; }

/* Sample f over a view to choose the tint range and contour levels. */
function autoLevels(f, view, o = {}) {
  let lo = Infinity, hi = -Infinity;
  for (let j = 0; j <= 48; j++) for (let i = 0; i <= 64; i++) {
    const v = f(view[0] + i / 64 * (view[1] - view[0]), view[2] + j / 48 * (view[3] - view[2]));
    if (v < lo) lo = v; if (v > hi) hi = v;
  }
  if (o.lo != null) lo = o.lo;
  const n = o.n || 14, pw = o.power || 1, levels = [];
  for (let i = 1; i < n; i++) levels.push(lo + (hi - lo) * Math.pow(i / n, pw));
  return { lo, hi, levels, gamma: o.gamma || 1 / pw };
}

/* ---------- the contour map ---------- */
class Landscape {
  constructor(canvas, spec) {
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.spec = spec;
    canvas.land = this;                                       /* lets a scripted demo click on map coordinates */
    this.base = document.createElement('canvas');
    this.fit();
  }
  fit() {
    const r = this.cv.getBoundingClientRect();
    this.W = Math.max(40, r.width); this.H = Math.max(30, r.height);
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr);
    if (this.spec.fitView) this.spec.view = this.spec.fitView(this.W, this.H);
    this.renderBase();
  }
  set(spec) { Object.assign(this.spec, spec); this.renderBase(); }
  X(x) { const v = this.spec.view; return (x - v[0]) / (v[1] - v[0]) * this.W; }
  Y(y) { const v = this.spec.view; return (v[3] - y) / (v[3] - v[2]) * this.H; }
  wx(px) { const v = this.spec.view; return v[0] + px / this.W * (v[1] - v[0]); }
  wy(py) { const v = this.spec.view; return v[3] - py / this.H * (v[3] - v[2]); }
  pct(x, y) { return [this.X(x) / this.W * 100, this.Y(y) / this.H * 100]; }
  outside(p, margin = 0) { const v = this.spec.view; return p[0] < v[0] - margin || p[0] > v[1] + margin || p[1] < v[2] - margin || p[1] > v[3] + margin; }
  fromEvent(ev) { const r = this.cv.getBoundingClientRect(); return [this.wx(ev.clientX - r.left), this.wy(ev.clientY - r.top)]; }

  renderBase() {
    const { f, view, levels, lo, hi } = this.spec, gamma = this.spec.gamma || 1;
    const W = this.W, H = this.H, dpr = this.dpr;
    const gw = clamp(Math.round(W / 4), 40, 230), gh = clamp(Math.round(H / 4), 30, 175), nx = gw + 1;
    const vals = new Float32Array(nx * (gh + 1));
    for (let j = 0; j <= gh; j++) {
      const y = view[3] - j / gh * (view[3] - view[2]);
      for (let i = 0; i <= gw; i++) vals[j * nx + i] = f(view[0] + i / gw * (view[1] - view[0]), y);
    }
    const img = new ImageData(nx, gh + 1), d = img.data, span = (hi - lo) || 1;
    for (let k = 0; k < vals.length; k++) {
      const t = Math.pow(clamp((vals[k] - lo) / span, 0, 1), gamma), c = Math.round(t * 255) * 3;
      d[k * 4] = LUT[c]; d[k * 4 + 1] = LUT[c + 1]; d[k * 4 + 2] = LUT[c + 2]; d[k * 4 + 3] = 255;
    }
    const tmp = document.createElement('canvas'); tmp.width = nx; tmp.height = gh + 1; tmp.getContext('2d').putImageData(img, 0, 0);
    const b = this.base; b.width = this.cv.width; b.height = this.cv.height;
    const g = b.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const cw = W / gw, ch = H / gh;
    g.drawImage(tmp, -cw / 2, -ch / 2, W + cw, H + ch);

    /* contour lines by marching squares; every fourth line is an index contour */
    const SEG = [[], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[0, 3], [2, 1]], [[0, 2]], [[0, 3]], [[0, 3]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], []];
    g.lineCap = 'round';
    const every = this.spec.indexEvery || 4;
    (levels || []).forEach((L, li) => {
      const index = (li + 1) % every === 0;
      g.beginPath();
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const a = vals[j * nx + i], bb = vals[j * nx + i + 1], c = vals[(j + 1) * nx + i + 1], dd = vals[(j + 1) * nx + i];
        const code = (a > L ? 8 : 0) | (bb > L ? 4 : 0) | (c > L ? 2 : 0) | (dd > L ? 1 : 0);
        if (code === 0 || code === 15) continue;
        const x0 = i * cw, y0 = j * ch;
        const pt = e => e === 0 ? [x0 + cw * (L - a) / (bb - a), y0] : e === 1 ? [x0 + cw, y0 + ch * (L - bb) / (c - bb)] : e === 2 ? [x0 + cw * (L - dd) / (c - dd), y0 + ch] : [x0, y0 + ch * (L - a) / (dd - a)];
        for (const s of SEG[code]) { const p = pt(s[0]), q = pt(s[1]); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }
      }
      const T = THEMES[THEME], low = T.deepLine && Math.pow(clamp((L - lo) / span, 0, 1), gamma) < 0.24;
      g.strokeStyle = (low ? T.deepLine : T.line)[index ? 1 : 0];
      g.lineWidth = index ? 1.25 : 0.8;
      g.stroke();
    });
  }

  clear() { const c = this.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.base, 0, 0); c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); }

  /* An optimizer's path: a coloured line with a pale casing, as roads are drawn on maps. */
  trail(pts, color, o = {}) {
    if (!pts.length) return;
    const c = this.ctx, w = o.width || 2.4;
    const path = () => { c.beginPath(); pts.forEach((p, i) => { const x = this.X(p[0]), y = this.Y(p[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); };
    c.lineJoin = 'round'; c.lineCap = 'round';
    path(); c.strokeStyle = PAL.casing; c.lineWidth = w + 2.6; c.stroke();
    path(); c.strokeStyle = color; c.lineWidth = w; c.stroke();
    if (o.dots !== false && pts.length <= 70) {
      for (let i = 1; i < pts.length - 1; i++) { c.beginPath(); c.arc(this.X(pts[i][0]), this.Y(pts[i][1]), w * 0.95, 0, 7); c.fillStyle = color; c.fill(); }
    }
    const s = pts[0];
    c.beginPath(); c.arc(this.X(s[0]), this.Y(s[1]), w * 1.9, 0, 7); c.fillStyle = PAL.sheet; c.fill(); c.strokeStyle = color; c.lineWidth = 1.8; c.stroke();
    const e = pts[pts.length - 1];
    if (pts.length > 1 && !this.outside(e)) { c.beginPath(); c.arc(this.X(e[0]), this.Y(e[1]), w * 2.1, 0, 7); c.fillStyle = color; c.fill(); c.strokeStyle = PAL.sheet; c.lineWidth = 1.6; c.stroke(); }
  }

  /* A surveyed point: a small triangle, optionally with a height printed next to it. */
  spot(x, y, text, o = {}) {
    const c = this.ctx, px = this.X(x), py = this.Y(y), r = o.r || 4.5;
    c.beginPath(); c.moveTo(px, py - r); c.lineTo(px + r * 0.95, py + r * 0.75); c.lineTo(px - r * 0.95, py + r * 0.75); c.closePath();
    c.fillStyle = o.fill || PAL.ink; c.fill();
    if (text) {
      c.font = `${o.bold ? 600 : 500} ${Math.round(remPx() * 0.82)}px "Fira Sans", sans-serif`;
      c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = 'rgba(248,249,245,.85)'; c.lineJoin = 'round';
      const tx = px + r + (o.plate ? 11 : 4);
      if (o.plate) { const w = c.measureText(text).width, q = remPx() * 0.66; c.fillStyle = PAL.sheet; c.fillRect(tx - 6, py - q, w + 12, 2 * q); } else c.strokeText(text, tx, py + 1);
      c.fillStyle = PAL.ink; c.fillText(text, tx, py + 1);
    }
  }
  cross(x, y, color) {
    const c = this.ctx, px = this.X(x), py = this.Y(y), r = 6;
    c.lineCap = 'round';
    for (const [w, col] of [[5, PAL.casing], [2.2, color || PAL.ink]]) {
      c.beginPath(); c.moveTo(px - r, py - r); c.lineTo(px + r, py + r); c.moveTo(px - r, py + r); c.lineTo(px + r, py - r);
      c.lineWidth = w; c.strokeStyle = col; c.stroke();
    }
  }
}

/* ---------- optimizers on a two-variable function ---------- */
const numGrad = f => (x, y) => { const e = 1e-4; return [(f(x + e, y) - f(x - e, y)) / (2 * e), (f(x, y + e) - f(x, y - e)) / (2 * e)]; };

function walker(kind, start, grad, par = {}, extra = {}) {
  let p = start.slice(), v = [0, 0], m = [0, 0], s = [0, 0], t = 0;
  const eta = par.eta, beta = par.beta == null ? 0.9 : par.beta;
  const step = () => {
    t++;
    let g = kind === 'nesterov' ? grad(p[0] - eta * beta * v[0], p[1] - eta * beta * v[1]) : grad(p[0], p[1]);
    if (par.noise) { const sd = typeof par.noise === 'function' ? par.noise(t) : par.noise; g = [g[0] + sd * par.rand.gauss(), g[1] + sd * par.rand.gauss()]; }
    if (kind === 'gd') p = [p[0] - eta * g[0], p[1] - eta * g[1]];
    else if (kind === 'momentum' || kind === 'nesterov') { v = [beta * v[0] + g[0], beta * v[1] + g[1]]; p = [p[0] - eta * v[0], p[1] - eta * v[1]]; }
    else if (kind === 'rmsprop') { s = [0.9 * s[0] + 0.1 * g[0] * g[0], 0.9 * s[1] + 0.1 * g[1] * g[1]]; p = [p[0] - eta * g[0] / (Math.sqrt(s[0]) + 1e-8), p[1] - eta * g[1] / (Math.sqrt(s[1]) + 1e-8)]; }
    else if (kind === 'adam') {
      m = [0.9 * m[0] + 0.1 * g[0], 0.9 * m[1] + 0.1 * g[1]]; s = [0.999 * s[0] + 0.001 * g[0] * g[0], 0.999 * s[1] + 0.001 * g[1] * g[1]];
      const c1 = 1 - Math.pow(0.9, t), c2 = 1 - Math.pow(0.999, t);
      p = [p[0] - eta * (m[0] / c1) / (Math.sqrt(s[0] / c2) + 1e-8), p[1] - eta * (m[1] / c1) / (Math.sqrt(s[1] / c2) + 1e-8)];
    } else if (kind === 'newton') {
      const [a, b, c] = par.hess(p[0], p[1]), det = a * c - b * b;
      p = [p[0] - (c * g[0] - b * g[1]) / det, p[1] - (a * g[1] - b * g[0]) / det];
    }
    return p;
  };
  return Object.assign({ pts: [start.slice()], step, color: par.color || PAL.trail }, extra);
}

/* Runs any number of walkers on one map and redraws after every tick.
   Finished paths are painted once onto a separate layer, so a tick only draws the walkers still moving.
   The returned object carries the hooks onIdle and perTick, which a figure may change between runs. */
function walkerLoop(land, o = {}) {
  const ws = [], layer = document.createElement('canvas');
  let running = false, quiet = false, stale = true;
  const paintLayer = () => {
    layer.width = land.cv.width; layer.height = land.cv.height;
    const g = layer.getContext('2d'); g.setTransform(land.dpr, 0, 0, land.dpr, 0, 0);
    const keep = land.ctx; land.ctx = g;
    for (const w of ws) if (w.done && !w.hidden) land.trail(w.pts, w.color, w.style);
    land.ctx = keep; stale = false;
  };
  const api = {
    ws, perTick: o.perTick || 1, onIdle: null,
    draw() {
      if (stale || layer.width !== land.cv.width || layer.height !== land.cv.height) paintLayer();
      land.clear(); if (o.under) o.under(land, ws);
      const c = land.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layer, 0, 0); c.setTransform(land.dpr, 0, 0, land.dpr, 0, 0);
      for (const w of ws) if (!w.done && !w.hidden) land.trail(w.pts, w.color, w.style);
      if (o.over) o.over(land, ws);
    },
    add(...w) { ws.push(...w); stale = true; if (!running) { running = true; quiet = Anim.instant; Anim.every(o.ms || 34, tick); } },
    finish() { Anim.stop(); quiet = true; let g = 0; if (ws.some(w => !w.done)) while (tick() !== false && ++g < 40000); running = false; quiet = false; api.draw(); },
    put(...w) { ws.push(...w); stale = true; api.draw(); },          /* add finished paths without starting the clock */
    drop(n) { ws.splice(0, n); stale = true; },
    clear() { ws.length = 0; Anim.stop(); running = false; stale = true; api.draw(); }
  };
  function tick() {
    for (let k = 0; k < api.perTick; k++) for (const w of ws) {
      if (w.done) continue;
      const p = w.step();
      if (!p || !isFinite(p[0]) || !isFinite(p[1])) { w.done = true; w.diverged = true; }
      else {
        w.pts.push(p);
        if (land.outside(p, o.margin || 0.4)) { w.done = true; w.diverged = true; }
        else if (w.pts.length > (w.max || o.max || 400) || (w.stop && w.stop(p, w))) w.done = true;
      }
      if (w.done) { stale = true; if (w.onDone) w.onDone(w); }
    }
    const alive = ws.some(w => !w.done);
    if (!quiet || !alive) api.draw();
    if (o.onTick) o.onTick(ws);
    if (!alive) { running = false; quiet = false; if (api.onIdle) api.onIdle(ws); return false; }
  }
  return api;
}

/* ---------- small control builders ---------- */
function slider(o) {
  const out = h('output', { class: 'ctl-val' });
  const input = h('input', { type: 'range', min: o.min, max: o.max, step: o.step, value: o.value, 'aria-label': o.aria || o.label });
  const show = () => { out.innerHTML = o.format ? o.format(+input.value) : input.value; };
  input.addEventListener('input', () => { show(); o.oninput(+input.value); });
  if (o.onchange) input.addEventListener('change', () => o.onchange(+input.value));
  show();
  const el = h('label', { class: 'ctl-slider' }, h('span', { class: 'ctl-name', html: o.label }), input, out);
  el.input = input; el.set = v => { input.value = v; show(); };
  return el;
}
function button(label, onclick, primary) { return h('button', { type: 'button', class: 'btn' + (primary ? ' btn--go' : ''), onclick }, label); }
function check(label, on, onchange) {
  const input = h('input', { type: 'checkbox' }); input.checked = !!on;
  input.addEventListener('change', () => onchange(input.checked));
  const el = h('label', { class: 'ctl-check' }, input, h('span', { html: label }));
  el.input = input; return el;
}
function segmented(name, options, value, onchange) {
  const el = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': name });
  options.forEach(([val, label]) => {
    const input = h('input', { type: 'radio', name, value: val }); input.checked = val === value;
    input.addEventListener('change', () => { if (input.checked) onchange(val); });
    el.append(h('label', {}, input, h('span', { html: label })));
  });
  return el;
}
function legend(items) {
  return h('ul', { class: 'legend' }, items.map(([color, label, shape]) => h('li', {}, h('i', { class: 'chip' + (shape ? ' chip--' + shape : ''), style: `--c:${color}` }), h('span', { html: label }))));
}
/* A framed map with optional place-name overlays. Returns the canvas and its Landscape. */
function makeMap(host, spec, o = {}) {
  const cv = h('canvas', { class: 'map-cv', role: 'img', 'aria-label': o.aria || 'Contour map of a loss function. Low ground is dark, high ground is pale.' });
  const labels = h('div', { class: 'map-labels', 'aria-hidden': 'true' });
  const box = h('div', { class: 'map' + (o.cls ? ' ' + o.cls : '') }, cv, labels);
  host.append(box);
  const land = new Landscape(cv, spec);
  const place = (x, y, text, cls) => { const [l, t] = land.pct(x, y); const el = h('span', { class: 'place' + (cls ? ' ' + cls : ''), style: `left:${l}%;top:${t}%`, html: text }); labels.append(el); return el; };
  return { box, cv, land, labels, place };
}
