/* Figures of the series: the small drawings in the list of talks, the training loop that shows where a talk belongs, the pages made
   of text (opening, book, table, question, closing, discussion), and the few live figures that the two-part edition does not have.
   Every VIS.<name>(host, ctx) builds a figure and returns the actions that its slide's steps use; ctx.slide is the slide itself. */

/* apostrophes in running text are set as such; formulas keep their primes */
{ const plain = mathify; mathify = s => plain(String(s).split(/(\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/).map((t, i) => i % 2 ? t : t.replace(/([A-Za-z])'(?=[A-Za-z\s.,;:)]|$)/g, '$1\u2019')).join('')); }
const put = (host, ...kids) => host.append(...kids.filter(k => k != null && k !== false));

/* ---------- small drawings, 96 by 60, one per talk ---------- */
const G = {
  svg: (...kids) => sv('svg', { viewBox: '0 0 96 60', class: 'glyph', 'aria-hidden': 'true' }, ...kids),
  path: (d, cls) => sv('path', { d, class: 'g-' + (cls || 'ink') }),
  dot: (x, y, r, cls) => sv('circle', { cx: x, cy: y, r: r || 3, class: 'g-' + (cls || 'dot') }),
  ring: (x, y, rx, ry, turn, cls) => sv('ellipse', { cx: x, cy: y, rx, ry, transform: `rotate(${turn || 0} ${x} ${y})`, class: 'g-' + (cls || 'soft') }),
  /* the graph of f over [x0, x1], with [y0, y1] mapped to the height of the drawing */
  curve(f, [x0, x1], [y0, y1], cls) {
    let d = '', up = true;
    for (let i = 0; i <= 60; i++) { const x = x0 + (x1 - x0) * i / 60, y = f(x), py = 56 - (y - y0) / (y1 - y0) * 52; if (!isFinite(py) || py < 1 || py > 59) { up = true; continue; } d += (up ? 'M' : 'L') + (4 + i / 60 * 88).toFixed(1) + ' ' + py.toFixed(1); up = false; }
    return G.path(d, cls);
  }
};

/* ---------- one training step, with the number of every talk at the place it is about ---------- */
function loopMap(host, o = {}) {
  const W = 760, H = 386, BOX = {
    data: [14, 74, 100, 56, 'batch'], normalize: [268, 74, 112, 56, 'normalize'], activate: [402, 74, 100, 56, 'activate'],
    loss: [578, 42, 172, 124, 'loss'], optimizer: [214, 272, 200, 58, 'optimizer'], weights: [520, 272, 190, 58, 'new weights']
  };
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot stp loop', role: 'img', 'aria-label': 'One training step: a batch passes through normalized layers with an activation function to the loss, the gradient flows back to the optimizer, and the optimizer updates the weights. Each numbered talk sits at the place it is about.' });
  const uid = 'lp' + (loopMap.n = (loopMap.n || 0) + 1);
  const head = (id, color) => sv('marker', { id: uid + id, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, sv('path', { d: 'M0 0L10 5L0 10z', fill: color }));
  svg.append(sv('defs', {}, head('A', PAL.ink), head('B', PAL.trail)));
  const arrow = (d, back) => svg.append(sv('path', { d, class: back ? 'stp-back' : 'stp-fwd', 'marker-end': `url(#${uid}${back ? 'B' : 'A'})` }));
  const small = (x, y, t, cls) => svg.append(sv('text', { x, y, class: cls || 'stp-small', 'text-anchor': 'middle' }, t));
  for (const k of [16, 8, 0]) svg.append(sv('rect', { x: 138 + k, y: 32 + k, width: 380, height: 122, rx: 6, class: 'stp-stack' }));
  svg.append(sv('text', { x: 150, y: 50, class: 'stp-small' }, 'one layer, repeated many times'));
  const boxes = {};
  const box = (x, y, w, hh, t, cls) => { const g = sv('g', { class: 'stp-box ' + (cls || '') }, sv('rect', { x, y, width: w, height: hh, rx: 4 }), sv('text', { x: x + w / 2, y: y + hh / 2 + 6, 'text-anchor': 'middle' }, t)); svg.append(g); return g; };
  arrow('M114 102H148'); box(152, 74, 94, 56, 'weights'); arrow('M246 102H264'); arrow('M380 102H398'); arrow('M502 102H574');
  for (const k of ['data', 'normalize', 'activate', 'optimizer', 'weights']) boxes[k] = box(...BOX[k], 'is-hot');
  const L = BOX.loss, lossG = boxes.loss = sv('g', { class: 'stp-box is-hot' }, sv('rect', { x: L[0], y: L[1], width: L[2], height: L[3], rx: 4 }));
  [[52, 34], [39, 25], [26, 16], [12, 7]].forEach(([a, b], k) => lossG.append(sv('ellipse', { cx: 664, cy: 106, rx: a * 1.2, ry: b * 1.2, transform: 'rotate(-18 664 106)', class: 'stp-iso', style: `fill:${tintColor([0.62, 0.42, 0.24, 0.08][k])}` })));
  lossG.append(sv('text', { x: 590, y: 156, class: 'stp-small stp-ink' }, 'loss')); svg.append(lossG);
  arrow('M664 166V220H522', true); small(596, 212, 'gradient', 'stp-grad');
  svg.append(sv('path', { d: 'M522 220H118', class: 'stp-back is-thin' })); small(320, 212, 'back through every layer', 'stp-grad');
  arrow('M118 220V301H210', true);
  arrow('M414 301H516'); small(464, 292, 'step');
  arrow('M610 330V378H56V146H199V134'); small(330, 371, 'and again, a million times');
  svg.append(sv('path', { d: 'M710 286C754 280 754 322 714 317', class: 'stp-back', 'marker-end': `url(#${uid}B)` })); small(738, 274, 'decay');
  const marks = {};
  for (const place in BOX) SERIES.talks.filter(t => t.place === place).forEach((t, i) => {
    const x = BOX[place][0] + 20 + i * 31, y = BOX[place][1];
    const g = marks[t.id] = sv('g', Object.assign({ class: 'lp-mark lp-mark--' + t.track }, o.onpick ? { tabindex: 0, role: 'button', 'aria-label': `Talk ${t.no}: ${t.title}` } : {}),
      sv('title', {}, `Talk ${t.no}: ${t.title}`), sv('circle', { cx: x, cy: y, r: 14 }), sv('text', { x, y: y + 6, 'text-anchor': 'middle' }, String(t.no)));
    if (o.onpick) { g.addEventListener('click', () => o.onpick(t.id)); g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); o.onpick(t.id); } }); }
    if (o.onhover) { g.addEventListener('mouseenter', () => o.onhover(t.id)); g.addEventListener('mouseleave', () => o.onhover(null)); }
    svg.append(g);
  });
  host.append(svg);
  return {
    /* here: the talk in question; near: talks it is linked to */
    mark(here, near = []) {
      const t = talkOf(here);
      for (const k in boxes) boxes[k].classList.toggle('is-on', !!t && t.place === k);
      for (const id in marks) { marks[id].classList.toggle('is-here', id === here); marks[id].classList.toggle('is-near', near.includes(id)); marks[id].classList.toggle('is-far', !!t && id !== here && !near.includes(id)); }
    }
  };
}
const talkTag = t => h('span', { class: 'tag-no tag-no--' + t.track }, String(t.no));

/* ---------- pages made of text; `to(k)` uncovers the first k steps ---------- */
const uncover = (els, k) => els.forEach((e, i) => { e.classList.toggle('is-off', i >= k); e.classList.toggle('is-now', i === k - 1); });

VIS.open = (host, ctx) => {
  const t = talkOf(ctx.slide.talk), map = h('div', { class: 'map map--plot map--bare' });
  const facts = t.needs.map(([id, fact]) => { const n = talkOf(id); return h('li', {}, talkTag(n), h('div', {}, h('p', { class: 'fact-from' }, n.title), h('p', { class: 'fact', html: mathify(fact) }))); });
  const box = h('div', { class: 'facts' }, h('h2', {}, 'What we borrow'), h('ol', {}, facts));
  host.append(map, facts.length ? box : h('p', { class: 'facts-none' }, 'This talk needs nothing from the others. Slopes, second derivatives and a little linear algebra are enough.'));
  const loop = loopMap(map, { onpick: id => ctx.talk(id) }), near = t.needs.map(n => n[0]), steps = ctx.slide.beats.length;
  const to = k => { loop.mark(k ? t.id : null, k > 1 ? near : []); if (facts.length) box.classList.toggle('is-off', k < 2); document.querySelectorAll('.plan').forEach(e => e.classList.toggle('is-now', k === steps)); };
  to(0);
  return { to: k => to(k === 3 && !facts.length ? 2 : k), all: () => to(steps) };
};
VIS.book = (host, ctx) => {
  const s = ctx.slide, rows = s.rows.map((r, i) => h('li', { class: 'bk', onclick: () => ctx.run(i + 1) }, h('span', { class: 'bk-n' }, String(i + 1)), h('div', { class: 'bk-tex', html: tex(r[0], true) }), h('div', { class: 'bk-why', html: mathify(r[1]) })));
  const list = h('ol', { class: 'book' }, rows); put(host, list, s.note ? h('p', { class: 'read', html: mathify(s.note) }) : null);
  /* Long formulas get a wider column; one that still does not fit is set smaller. */
  const fit = () => {
    const T = rows.map(r => r.children[1]), over = () => T.some(e => e.scrollWidth > e.clientWidth + 1);
    T.forEach(e => { e.style.fontSize = ''; }); list.classList.remove('book--wide'); if (over()) list.classList.add('book--wide');
    const base = parseFloat(getComputedStyle(T[0]).fontSize) / remPx();
    T.forEach(e => { const k = e.clientWidth / Math.max(1, e.scrollWidth); if (k < 0.995) e.style.fontSize = base * Math.max(0.55, k * 0.98) + 'rem'; });
  };
  fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); ctx.onResize(fit);
  uncover(rows, 0);
  return { to: k => uncover(rows, k), all: () => rows.forEach(r => r.classList.remove('is-off', 'is-now')) };
};
VIS.grid = (host, ctx) => {
  const T = ctx.slide.table, rows = T.rows.map(r => h('tr', {}, r.map((c, j) => h(j ? 'td' : 'th', { scope: j ? null : 'row', html: mathify(c) }))));
  put(host, h('div', { class: 'tw' }, h('table', { class: 'ledger ledger--big' }, h('thead', {}, h('tr', {}, T.head.map(c => h('th', { html: mathify(c) })))), h('tbody', {}, rows))), ctx.slide.note ? h('p', { class: 'read', html: mathify(ctx.slide.note) }) : null);
  let last = 0; uncover(rows, 0);
  return { to: k => { rows.forEach((r, i) => { r.classList.toggle('is-off', i >= k); r.classList.toggle('is-now', i >= last && i < k); }); last = k; }, all: () => rows.forEach(r => r.classList.remove('is-off', 'is-now')) };
};
/* the options of a question in a fixed shuffled order, the same on every visit */
function optionOrder(id, k, q) {
  const order = q.options.map((_, j) => j);
  if (!q.keep) { const r = rng(Array.from(id).reduce((a, c) => a * 31 + c.charCodeAt(0), 7 + k * 101)); for (let i = order.length - 1; i > 0; i--) { const j = r.int(i + 1); [order[i], order[j]] = [order[j], order[i]]; } }
  return order;
}
VIS.ask = (host, ctx) => {
  const s = ctx.slide, q = s.q, why = h('div', { class: 'ask-why is-off' });
  let list = null, right = null;
  if (q && q.type !== 'num') {
    const opts = q.type === 'tf' ? ['True', 'False'] : q.options, ans = q.type === 'tf' ? (q.answer ? 0 : 1) : q.answer, order = q.type === 'tf' ? [0, 1] : optionOrder(s.page, +s.id.split('-').pop() - 1, q);
    list = h('ol', { class: 'ask-opts' }, order.map((j, i) => { const e = h('li', {}, h('b', {}, 'ABCDEF'[i]), h('span', { html: mathify(opts[j]) })); if (j === ans) right = e; return e; }));
  }
  why.append(h('p', { html: mathify(q ? (q.type === 'num' ? `<b>${String(q.answer).replace('-', '\u2212')}.</b> ` : '') + q.why[0] : s.oq.a[0]) }));
  put(host, h('p', { class: 'ask-q', html: mathify(q ? q.q : s.oq.q[0]) }), list, why);
  const to = k => { why.classList.toggle('is-off', !k); if (list) { list.classList.toggle('is-open', !!k); right.classList.toggle('is-right', !!k); } };
  return { to, all: () => to(1) };
};
VIS.close = (host, ctx) => {
  const t = talkOf(ctx.slide.talk), items = t.home.map((x, i) => h('li', {}, h('span', { class: 'bk-n' }, String(i + 1)), h('p', { html: mathify(x[0]) })));
  const next = t.next.length ? h('div', { class: 'goes' }, h('h2', {}, 'Where it goes next'), h('ul', {}, t.next.map(([id, how]) => { const n = talkOf(id); return h('li', {}, talkTag(n), h('div', {}, h('button', { type: 'button', class: 'link', onclick: () => ctx.talk(id) }, n.title), h('p', { html: mathify(how) }))); }))) : null;
  put(host, h('ol', { class: 'home3' }, items), next);
  const els = next ? items.concat([next]) : items; uncover(els, 0);
  return { to: k => uncover(els, k), all: () => els.forEach(e => e.classList.remove('is-off', 'is-now')) };
};
VIS.discuss = (host, ctx) => {
  const t = talkOf(ctx.slide.talk), items = t.discuss.map((x, i) => h('li', {}, h('span', { class: 'bk-n' }, String(i + 1)), h('p', { html: mathify(x[0]) })));
  host.append(h('ol', { class: 'home3 home3--q' }, items)); uncover(items, 0);
  return { to: k => uncover(items, k), all: () => items.forEach(e => e.classList.remove('is-off', 'is-now')) };
};

/* ---------- Newton's original use: follow the tangent to zero ----------
   The equation is x = exp(-x). Its left side minus its right side is the slope of the function in VIS.newton, so both figures show the same numbers. */
VIS.tangent = host => {
  const g = x => x - Math.exp(-x), d = x => 1 + Math.exp(-x), F = x => 0.5 * x * x + Math.exp(-x), DOM = [-1.35, 3.5], YR = [-4.6, 6.6], START = 3, ROOT = 0.5671432904;
  const W = 720, H = 430, L = 26, Rr = 700, T = 14, B = 416, X = x => L + (x - DOM[0]) / (DOM[1] - DOM[0]) * (Rr - L), Y = y => B - (y - YR[0]) / (YR[1] - YR[0]) * (B - T);
  let xs = [START], slope = false;
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot', role: 'img', 'aria-label': 'The curve x minus e to the minus x, and the tangents that lead to its zero.' }), layer = sv('g');
  svg.append(sv('defs', {}, sv('clipPath', { id: 'tgclip' }, sv('rect', { x: L, y: T, width: Rr - L, height: B - T }))), layer);
  const read = h('p', { class: 'read', 'aria-live': 'polite' });
  const curve = (f, cls) => { let q = ''; for (let i = 0; i <= 200; i++) { const x = DOM[0] + (DOM[1] - DOM[0]) * i / 200; q += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + clamp(Y(f(x)), -300, 900).toFixed(1); } return sv('path', { class: cls, d: q, 'clip-path': 'url(#tgclip)' }); };
  const draw = () => {
    const kids = [sv('line', { class: 'pl-axis', x1: L, x2: Rr, y1: Y(0), y2: Y(0) }), sv('text', { class: 'pl-note', x: Rr, y: Y(0) + 22, 'text-anchor': 'end' }, 'zero')];
    if (slope) kids.push(curve(F, 'pl-other'), sv('text', { class: 'pl-note', x: X(-0.84), y: Y(3.25), 'text-anchor': 'start' }, 'a function with this slope'), sv('line', { class: 'pl-drop', x1: X(ROOT), x2: X(ROOT), y1: Y(F(ROOT)), y2: Y(0) }), sv('circle', { class: 'pl-next', r: 6, cx: X(ROOT), cy: Y(F(ROOT)) }));
    kids.push(curve(g, 'pl-curve'));
    const n = xs.length - 1;
    for (let k = Math.max(0, n - 1); k <= n; k++) {
      const a = xs[k], b = a - g(a) / d(a), now = k === n, s = d(a), lo = Math.min(a, b) - 0.5, hi = Math.max(a, b) + 0.35;
      if (Math.abs(g(a)) < 1e-6) continue;
      kids.push(sv('line', { class: now ? 'pl-tan' : 'pl-tan is-old', x1: X(lo), y1: Y(g(a) + s * (lo - a)), x2: X(hi), y2: Y(g(a) + s * (hi - a)), 'clip-path': 'url(#tgclip)' }));
      kids.push(sv('circle', { class: 'pl-next', r: now ? 7 : 5, cx: X(b), cy: Y(0) }));
    }
    xs.forEach((x, k) => { if (k < n - 1) return; kids.push(sv('line', { class: 'pl-drop', x1: X(x), x2: X(x), y1: Y(0), y2: Y(g(x)) }), sv('circle', { class: 'pl-newton', r: k === n ? 8 : 5, cx: X(x), cy: Y(g(x)) })); });
    if (n < 3) kids.push(sv('text', { class: 'pl-note pl-note--b', x: X(xs[n]) + (xs[n] < ROOT ? -12 : 14), y: Y(g(xs[n])) + (xs[n] < ROOT ? 20 : 4), 'text-anchor': xs[n] < ROOT ? 'end' : 'start' }, 'x' + '\u2080\u2081\u2082\u2083'[n]));
    layer.replaceChildren(...kids);
    read.textContent = (n === 0 ? 'We look for the point where the curve crosses zero. The tangent at x\u2080 = 3 is drawn; it crosses zero at the open circle.' : `x = ${xs.map(v => v.toFixed(n > 2 ? 6 : 3)).slice(-3).join(' \u2192 ')}. Distance to the solution: ${sci(Math.abs(xs[n] - ROOT))}.`) + (slope ? ' The upper curve is lowest exactly where its slope, the lower curve, is zero.' : '');
  };
  const step = () => { const a = xs[xs.length - 1]; if (Math.abs(g(a)) > 1e-12) xs.push(a - g(a) / d(a)); draw(); }, box = check('Show a function with this slope', false, v => { slope = v; draw(); });
  host.append(h('div', { class: 'map map--plot map--mid' }, svg), h('div', { class: 'ctl' }, button('Follow the tangent', step, true), button('Start again', () => { xs = [START]; draw(); }), box), read);
  draw();
};

/* The backpropagation figure of the two-part edition, for a talk that is printed in the colours of the sea. */
VIS.chain = (host, ctx) => {
  const r = VIS.backprop(host, ctx), read = host.querySelector('.read');
  const fix = () => { if (read.textContent.includes('every red number')) read.textContent = read.textContent.replace('every red number', 'every coloured number'); };
  new MutationObserver(fix).observe(read, { childList: true }); return r;
};
