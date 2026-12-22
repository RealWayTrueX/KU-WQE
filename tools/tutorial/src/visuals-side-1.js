/* Figures for the side trails, part 1: agents, graph search, A*, games, naive Bayes and metrics.
   Same contract as visuals-slides.js: VIS.<name>(host, ctx) builds its figure inside host. */

const plot = (W, H, label, cls) => sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot' + (cls ? ' ' + cls : ''), role: 'img', 'aria-label': label });
const txt = (x, y, cls, s, anchor) => sv('text', { x, y, class: cls, 'text-anchor': anchor || null }, s);
const pct = v => (100 * v).toFixed(v > 0 && v < 0.1 ? 1 : 0) + '%';

/* A figure that is worked through step by step: total steps, a draw(k) function, and the usual three buttons. */
function stepper(o) {
  let k = 0;
  const next = button('Step', () => { Anim.stop(); if (k < o.count()) { k++; paint(); } }, true), end = button('Run', () => play()), back = button('Reset', () => { Anim.stop(); k = 0; paint(); });
  function paint() { next.disabled = end.disabled = k >= o.count(); back.disabled = k === 0; o.draw(k); }
  function play() { Anim.every(o.ms || 650, () => { if (k < o.count()) { k++; paint(); } return k < o.count(); }); }
  return { buttons: [next, end, back], reset() { Anim.stop(); k = 0; paint(); }, play, get at() { return k; } };
}

/* ================================================================ agents */
VIS.agents = host => {
  const TASKS = ['Chess', 'Self-driving car', 'Poker', 'Part-picking robot'];
  const PROPS = [
    ['Fully observable', [[1, 'The board shows the complete state of the game.'], [0, 'Sensors miss what is around the corner, and no sensor shows what other drivers intend.'], [0, 'The other players’ cards are hidden.'], [0, 'The camera is noisy, and parts hide one another in the bin.']]],
    ['Deterministic', [[1, 'The rules fix the next position once a move is chosen. The opponent’s reply is another agent’s choice, not chance.'], [0, 'Traffic, pedestrians and road grip cannot be predicted exactly.'], [0, 'The shuffled deck makes the next card a matter of chance.'], [0, 'A grasp can slip, so the same action can have different results.']]],
    ['Episodic', [[0, 'Every move shapes all later positions: sequential.'], [0, 'A lane change now decides which exits are reachable later: sequential.'], [0, 'Bets carry over from one round to the next: sequential.'], [1, 'Each part is a new, independent decision. How the last one was sorted does not matter.']]],
    ['Static', [[1, 'The board waits while the player thinks. With a clock running it would be semidynamic: the board waits, but the score depends on time.'], [0, 'Traffic keeps moving while the car computes.'], [1, 'Nothing changes until the player acts.'], [0, 'The conveyor belt keeps running while the robot decides.']]],
    ['Discrete', [[1, 'There are finitely many positions and moves, and time passes in turns.'], [0, 'Speed, steering angle and time are continuous.'], [1, 'There are finitely many cards and bets.'], [0, 'Joint angles and positions are continuous.']]],
    ['Multi-agent', [[1, 'The opponent wants the opposite result: competitive.'], [1, 'Other drivers pursue their own goals: partly cooperative, partly competitive.'], [1, 'Several players compete for the same pot.'], [0, 'The robot works alone. The belt does not choose its actions.']]]
  ];
  const TYPES = {
    reflex: ['Simple reflex', 'Acts on the current percept with fixed if–then rules and remembers nothing. It is fast, but when part of the state is hidden it can repeat the same mistake forever.', []],
    model: ['Model-based', 'Adds memory and a model of how the world changes, so it can keep track of what it cannot see right now. It still does not look ahead.', ['mem']],
    goal: ['Goal-based', 'Adds a goal and asks which action sequence reaches it. This is where search and planning live. A goal only says reached or not reached, so it cannot weigh one route against another.', ['mem', 'goal']],
    utility: ['Utility-based', 'Replaces the yes-or-no goal by a number for every outcome and maximizes its expected value. It can trade speed against safety and act sensibly under uncertainty.', ['mem', 'goal', 'util']],
    learn: ['Learning', 'Wraps any of the others. A critic judges the results against a fixed standard, the learning element improves the agent, and the problem generator proposes exploratory actions.', ['mem', 'goal', 'util', 'learn']]
  };
  let view = 'env', type = 'reflex';
  const done = {}, body = h('div', { class: 'ag-body' }), read = h('p', { class: 'read', 'aria-live': 'polite' }), extra = h('span', { class: 'ctl-group' });
  const score = () => { const v = Object.values(done); return `${v.filter(Boolean).length} of ${v.length} right so far.`; };
  const envTable = () => {
    const cell = (p, t) => {
      const key = p + '-' + t, [ans, why] = PROPS[p][1][t], td = h('td', {});
      const settle = () => td.replaceChildren(h('button', { type: 'button', class: 'ag-ans ' + (done[key] ? 'is-right' : 'is-wrong'), onclick: () => { read.textContent = `${TASKS[t]}, ${PROPS[p][0].toLowerCase()}: ${ans ? 'yes' : 'no'}. ${why}`; } }, ans ? 'Yes' : 'No'));
      const pick = v => { done[key] = v === ans; settle(); read.textContent = `${v === ans ? 'Right.' : 'Not quite.'} ${why} ${score()}`; };
      if (key in done) settle(); else td.append(h('span', { class: 'ag-pick' }, h('button', { type: 'button', 'aria-label': `${TASKS[t]}, ${PROPS[p][0]}: yes`, onclick: () => pick(1) }, 'Yes'), h('button', { type: 'button', 'aria-label': `${TASKS[t]}, ${PROPS[p][0]}: no`, onclick: () => pick(0) }, 'No')));
      return td;
    };
    return h('table', { class: 'ledger ledger--tight ag-table' }, h('thead', {}, h('tr', {}, h('th', {}, ''), TASKS.map(t => h('th', {}, t)))), h('tbody', {}, PROPS.map((r, p) => h('tr', {}, h('th', { scope: 'row' }, r[0] + '?'), TASKS.map((_, t) => cell(p, t))))));
  };
  const diagram = () => {
    const on = new Set(TYPES[type][2]), svg = plot(720, 430, 'Block diagram of an agent and its environment. The parts that the chosen agent type adds are highlighted.');
    const box = (x, y, w, hh, name, note, state) => { svg.append(sv('rect', { x, y, width: w, height: hh, rx: 4, class: 'ag-box ' + (state || '') }), txt(x + w / 2, y + (note ? hh / 2 - 4 : hh / 2 + 5), 'lp-name' + (state === 'is-off' ? ' is-off' : ''), name, 'middle')); if (note) svg.append(txt(x + w / 2, y + hh / 2 + 15, 'lp-note' + (state === 'is-off' ? ' is-off' : ''), note, 'middle')); };
    const arrow = (d, off) => svg.append(sv('path', { d, class: 'ag-arrow' + (off ? ' is-off' : ''), 'marker-end': off ? 'url(#agoff)' : 'url(#ag)' }));
    svg.append(sv('defs', {}, ['ag', 'agoff'].map(id => sv('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, sv('path', { d: 'M0 0L10 5L0 10z', fill: id === 'ag' ? PAL.ink : PAL.rule })))));
    svg.append(sv('rect', { x: 16, y: 16, width: 506, height: 398, rx: 6, class: 'ag-frame' }), txt(30, 40, 'pl-label', 'Agent'));
    const st = id => on.has(id) ? 'is-on' : 'is-off';
    box(570, 16, 134, 398, 'Environment');
    box(330, 52, 170, 48, 'Sensors', 'current percept'); box(330, 346, 170, 48, 'Actuators', 'action');
    box(330, 132, 170, 48, 'State now', on.has('mem') ? 'percept plus memory' : 'percept only');
    box(330, 256, 170, 54, 'Decision', on.has('util') ? 'highest expected utility' : on.has('goal') ? 'does it reach the goal?' : 'if–then rules');
    box(56, 132, 190, 48, 'Memory and model', 'how the world changes', st('mem'));
    box(56, 200, 190, 44, 'Goal', 'and a look ahead', st('goal')); box(56, 256, 190, 44, 'Utility', 'a number for each outcome', st('util'));
    if (on.has('learn')) { box(56, 62, 190, 44, 'Critic', 'fixed performance standard', 'is-on'); box(56, 324, 190, 34, 'Learning element', '', 'is-on'); box(56, 370, 190, 34, 'Problem generator', '', 'is-on'); arrow('M330 72H250'); arrow('M56 84H36V341H52'); arrow('M246 341H290V300H326'); arrow('M246 387H310V318H372V312'); }
    arrow('M570 76H504'); arrow('M415 100V128'); arrow('M415 180V252'); arrow('M415 310V342'); arrow('M500 370H566');
    arrow('M246 156H326', !on.has('mem')); arrow('M246 222H288V268H326', !on.has('goal')); arrow('M246 283H326', !on.has('util'));
    return h('div', { class: 'map map--plot' }, svg);
  };
  const draw = () => {
    if (view === 'env') {
      body.replaceChildren(envTable());
      extra.replaceChildren(button('Show all answers', () => { PROPS.forEach((r, p) => r[1].forEach((_, t) => { if (!((p + '-' + t) in done)) done[p + '-' + t] = true; })); draw(); read.textContent = 'Click an answer to see the reason.'; }), button('Clear', () => { for (const k in done) delete done[k]; draw(); }));
      read.textContent = 'Answer yes or no for every cell. The reason appears here.';
    } else {
      body.replaceChildren(diagram());
      extra.replaceChildren(segmented('agtype', Object.keys(TYPES).map(k => [k, TYPES[k][0]]), type, k => { type = k; draw(); }));
      read.textContent = TYPES[type][1];
    }
  };
  host.append(body, h('div', { class: 'ctl' }, segmented('agview', [['env', 'Environments'], ['types', 'Agent types']], view, v => { view = v; draw(); }), extra), read);
  draw();
};

/* ================================================================ graph search */
/* A trace records, for every expansion, the node taken and the frontier left behind (next node first). */
function searchTrace(G, alg) {
  const key = { ucs: e => e.g, greedy: e => G.h[e.n], astar: e => e.g + G.h[e.n] }[alg];
  let front = [{ n: 'S', g: 0, path: ['S'] }]; const closed = new Set(), steps = [];
  while (front.length) {
    if (key) front.sort((a, b) => key(a) - key(b) || (a.n < b.n ? -1 : 1));
    const e = front.shift(); closed.add(e.n);
    if (e.n !== 'G') {
      const fresh = [];
      for (const [a, b, c] of G.edges.filter(x => x[0] === e.n).sort((x, y) => x[1] < y[1] ? -1 : 1)) {
        if (closed.has(b)) continue;
        const g = e.g + c, old = front.find(x => x.n === b), node = { n: b, g, path: e.path.concat(b) };
        if (!old) fresh.push(node); else if ((alg === 'ucs' || alg === 'astar') && g < old.g) Object.assign(old, node, { better: true });
      }
      front = alg === 'dfs' ? fresh.concat(front) : front.concat(fresh);
      if (key) front.sort((a, b) => key(a) - key(b) || (a.n < b.n ? -1 : 1));
    }
    steps.push({ e: Object.assign({}, e), front: front.map(x => Object.assign({}, x)), closed: new Set(closed) }); front.forEach(x => { delete x.better; });
    if (e.n === 'G') break;
  }
  return steps;
}
const GRAPH_NOTES = { pos: { S: [58, 130], A: [250, 60], B: [250, 205], C: [450, 60], D: [450, 145], G: [662, 170] },
  edges: [['S', 'A', 2], ['S', 'B', 1], ['A', 'C', 2], ['A', 'D', 6], ['B', 'G', 10], ['C', 'G', 3]], h: { S: 5, A: 5, B: 4, C: 3, D: 4, G: 0 }, below: 'B' };
function randomGraph(r) {
  const pos = { S: [58, 135], A: [210, 62], B: [210, 212], C: [372, 52], D: [372, 142], E: [380, 214], F: [540, 78], G: [662, 150] };
  const pairs = ['SA', 'SB', 'AC', 'AD', 'BD', 'BE', 'CD', 'CF', 'DF', 'DG', 'EG', 'FG'];
  let G = null;
  for (let tries = 0; tries < 600; tries++) {
    const edges = pairs.map(p => [p[0], p[1], 1 + r.int(9)]), best = { G: 0 };
    for (let k = 0; k < 8; k++) for (const [a, b, c] of edges) if (best[b] != null && (best[a] == null || best[b] + c < best[a])) best[a] = best[b] + c;
    const hh = {}; for (const n in pos) hh[n] = Math.floor(0.75 * best[n]);
    G = { pos, edges, h: hh, below: 'BDE' };
    const last = a => { const t = searchTrace(G, a); return { cost: t[t.length - 1].e.g, n: t.length }; }, u = last('ucs');
    /* keep a graph on which the algorithms really differ */
    if (last('bfs').cost > u.cost && last('greedy').cost > u.cost && last('dfs').cost > u.cost && last('astar').n < u.n && u.n >= 7) break;
  }
  return G;
}
VIS.frontier = host => {
  const ALG = {
    bfs: ['BFS', 'first in, first out', 'Breadth-first search finds the path with the fewest steps. That is the cheapest path only when all steps cost the same.'],
    dfs: ['DFS', 'last in, first out', 'Depth-first search follows one branch to its end. It needs little memory but promises nothing about cost.'],
    ucs: ['UCS', 'smallest g', 'Uniform-cost search is optimal when every step cost is positive.'],
    greedy: ['Greedy', 'smallest h', 'Greedy best-first search looks only at the estimate h and ignores the cost already paid, so it is not optimal.'],
    astar: ['A*', 'smallest g + h', 'A* is optimal here because h is consistent: along every edge it drops by no more than the edge costs.']
  };
  const rand = rng(5); let G = GRAPH_NOTES, alg = 'ucs', T = searchTrace(G, alg);
  const svg = plot(720, 266, 'A directed graph with step costs on the edges and heuristic values at the nodes.');
  const rows = h('tbody', {}), read = h('p', { class: 'read', 'aria-live': 'polite' });
  const show1 = x => alg === 'ucs' ? `${x.n} ${x.g}` : alg === 'greedy' ? `${x.n} ${G.h[x.n]}` : alg === 'astar' ? `${x.n} ${x.g}+${G.h[x.n]}=${x.g + G.h[x.n]}` : x.n;
  const table = h('table', { class: 'ledger ledger--tight fr-table' }, h('thead', {}, h('tr', {}, h('th', {}, 'Step'), h('th', {}, 'Expand'), h('th', { class: 'fr-head' }, ''))), rows);
  const draw = k => {
    const st = k ? T[k - 1] : null, closed = st ? st.closed : new Set(), front = st ? st.front : [{ n: 'S', g: 0 }], inF = new Set(front.map(x => x.n)), end = k === T.length, path = end ? st.e.path : [];
    const kids = [sv('defs', {}, ['fr', 'frp'].map(id => sv('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: 'auto' }, sv('path', { d: 'M0 0L10 5L0 10z', fill: id === 'fr' ? PAL.mute : PAL.trail }))))];
    for (const [a, b, c] of G.edges) {
      const [x1, y1] = G.pos[a], [x2, y2] = G.pos[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, on = path.indexOf(a) >= 0 && path[path.indexOf(a) + 1] === b;
      kids.push(sv('line', { x1: x1 + ux * 23, y1: y1 + uy * 23, x2: x2 - ux * 25, y2: y2 - uy * 25, class: 'fr-edge' + (on ? ' is-path' : ''), 'marker-end': `url(#${on ? 'frp' : 'fr'})` }));
      const mx = x1 + (x2 - x1) * 0.45, my = y1 + (y2 - y1) * 0.45;
      kids.push(sv('rect', { x: mx - 12, y: my - 12, width: 24, height: 23, class: 'fr-cost-bg' }), txt(mx, my + 6, 'pl-label', String(c), 'middle'));
    }
    for (const n in G.pos) { const [x, y] = G.pos[n]; kids.push(sv('circle', { cx: x, cy: y, r: 22, class: 'fr-node' + (closed.has(n) ? ' is-closed' : inF.has(n) ? ' is-front' : '') }), txt(x, y + 7, 'bp-name' + (closed.has(n) ? ' fr-inv' : ''), n, 'middle')); if (alg === 'greedy' || alg === 'astar') kids.push(txt(x, y + (G.below.includes(n) ? 40 : -29), 'pl-note', 'h = ' + G.h[n], 'middle')); }
    svg.replaceChildren(...kids);
    rows.replaceChildren(...T.slice(0, Math.max(k, 0)).map((s, i) => h('tr', { class: i === k - 1 ? 'is-now' : '' }, h('td', { class: 'num' }, String(i + 1)), h('th', { scope: 'row' }, show1(s.e)), h('td', {}, s.e.n === 'G' ? 'goal reached' : s.front.length ? s.front.map((x, j) => h('span', { class: x.better ? 'fr-better' : '' }, (j ? ', ' : '') + show1(x))) : 'empty'))));
    table.querySelector('.fr-head').textContent = `Frontier afterwards (${ALG[alg][1]})`;
    const best = searchTrace(G, 'ucs').slice(-1)[0].e.g;
    read.textContent = !k ? `The frontier holds S. ${ALG[alg][0]} takes the node with the rule “${ALG[alg][1]}”. Work out the next line of the table, then check it.`
      : end ? `Path ${st.e.path.join(' → ')}, cost ${st.e.g}, ${T.length} nodes expanded. ${st.e.g > best ? `The cheapest path costs ${best}. ` : alg === 'bfs' || alg === 'dfs' || alg === 'greedy' ? 'It is the cheapest path here, but only by luck. ' : ''}${ALG[alg][2]}`
      : `${st.e.n} leaves the frontier${st.front.some(x => x.better) ? `, and a cheaper path to ${st.front.filter(x => x.better).map(x => x.n).join(' and ')} replaces the old entry` : ''}.`;
  };
  const step = stepper({ count: () => T.length, draw, ms: 750 });
  const again = () => { T = searchTrace(G, alg); step.reset(); };
  host.append(h('div', { class: 'map map--plot fr-map' }, svg), h('div', { class: 'fr-wrap' }, table),
    h('div', { class: 'ctl' }, segmented('fralg', Object.keys(ALG).map(k => [k, ALG[k][0]]), alg, k => { alg = k; again(); }), h('span', { class: 'ctl-group' }, step.buttons, button('New graph', () => { G = randomGraph(rand); again(); }))), read);
  again(); if (Anim.instant) step.play();
};

/* ================================================================ A* on a map */
VIS.astar = (host, ctx) => {
  const NX = 46, NY = 32, S = [5, 17], T = [40, 14], id = (x, y) => y * NX + x;
  const water = new Uint8Array(NX * NY);
  const lake = () => { water.fill(0); for (let y = 6; y <= 26; y++) for (let x = 26; x <= 28; x++) water[id(x, y)] = 1; for (let x = 15; x <= 28; x++) for (const y of [6, 7, 25, 26]) water[id(x, y)] = 1; for (let y = 0; y <= 2; y++) for (let x = 30; x <= 36; x++) water[id(x, y)] = 1; };
  lake();
  let W = 1, run = null;
  const cv = h('canvas', { class: 'map-cv', role: 'img', 'aria-label': 'A map of square cells with a lake between the start on the left and the goal on the right. Shaded cells have been expanded.' });
  const box = h('div', { class: 'map' }, cv), read = h('p', { class: 'read', 'aria-live': 'polite' }), g = cv.getContext('2d');
  let cw = 1, dpr = 1;
  const fit = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); cw = r.width / NX; };
  const est = i => Math.abs(i % NX - T[0]) + Math.abs(Math.floor(i / NX) - T[1]);
  function search(w) {
    const gs = new Float64Array(NX * NY).fill(Infinity), from = new Int32Array(NX * NY).fill(-1), shut = new Uint8Array(NX * NY), order = [], heap = [];
    const less = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
    const push = e => { heap.push(e); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (less(heap[i], heap[p]) >= 0) break; [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && less(heap[c + 1], heap[c]) < 0) c++; if (less(heap[c], heap[i]) >= 0) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } } return top; };
    const s = id(...S), t = id(...T); gs[s] = 0; push([w * est(s), est(s), s]);
    while (heap.length) {
      const i = pop()[2]; if (shut[i]) continue; shut[i] = 1; order.push(i); if (i === t) break;
      const x = i % NX, y = Math.floor(i / NX);
      for (const [dx, dy] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= NX || b >= NY) continue; const j = id(a, b); if (water[j] || shut[j] || gs[i] + 1 >= gs[j]) continue; gs[j] = gs[i] + 1; from[j] = i; push([gs[j] + w * est(j), est(j), j]); }
    }
    const path = []; if (shut[t]) for (let i = t; i >= 0; i = from[i]) path.push(i);
    return { order, path: path.reverse(), cost: gs[t] };
  }
  const draw = n => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = tintColor(0.72); g.fillRect(0, 0, cw * NX, cw * NY);
    const cell = (i, c) => { g.fillStyle = c; g.fillRect(i % NX * cw, Math.floor(i / NX) * cw, cw + 0.5, cw + 0.5); };
    for (let k = 0; k < n; k++) cell(run.order[k], tintColor(0.46 - 0.3 * k / run.order.length));
    for (let i = 0; i < water.length; i++) if (water[i]) cell(i, '#16414a');
    g.strokeStyle = 'rgba(104,78,46,.16)'; g.lineWidth = 0.7; g.beginPath(); for (let x = 1; x < NX; x++) { g.moveTo(x * cw, 0); g.lineTo(x * cw, NY * cw); } for (let y = 1; y < NY; y++) { g.moveTo(0, y * cw); g.lineTo(NX * cw, y * cw); } g.stroke();
    if (n >= run.order.length && run.path.length) for (const [w, c] of [[5.6, 'rgba(250,251,246,.9)'], [3, PAL.trail]]) { g.beginPath(); run.path.forEach((i, k) => { const x = (i % NX + 0.5) * cw, y = (Math.floor(i / NX) + 0.5) * cw; k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; g.stroke(); }
    [[S, 'start'], [T, 'goal']].forEach(([p, name]) => { const x = (p[0] + 0.5) * cw, y = (p[1] + 0.5) * cw; g.beginPath(); g.arc(x, y, cw * 0.62, 0, 7); g.fillStyle = name === 'goal' ? PAL.trail : PAL.sheet; g.fill(); g.lineWidth = 2.2; g.strokeStyle = name === 'goal' ? PAL.sheet : PAL.trail; g.stroke(); g.font = `600 ${Math.round(remPx() * 0.95)}px "Fira Sans", sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(248,249,245,.9)'; g.strokeText(name, x, y - cw * 1.1); g.fillStyle = PAL.ink; g.fillText(name, x, y - cw * 1.1); });
    g.textAlign = 'left';
  };
  const NAME = w => w === 0 ? 'Uniform-cost search' : w === 1 ? 'A*' : w < 1 ? 'A* with a weakened estimate' : 'Weighted A*';
  const report = () => {
    const best = search(0).cost, land = water.length - water.reduce((a, b) => a + b, 0);
    read.textContent = !run.path.length ? 'The water cuts the goal off, so every reachable cell was expanded and there is no path.'
      : `${NAME(W)}: ${run.order.length.toLocaleString('en-US')} of ${land.toLocaleString('en-US')} land cells expanded, path cost ${run.cost}. ${run.cost > best ? `The cheapest path costs ${best}; the bound W·C* allows up to ${Math.floor(W * best)}.` : W > 1 ? 'The path happens to be optimal here, but only W·C* is guaranteed.' : 'This is the cheapest path.'}`;
  };
  const go = animate => {
    Anim.stop(); run = search(W); let n = 0; const total = run.order.length, per = Math.max(3, Math.round(total / 95));
    if (!animate) { draw(total); report(); return; }
    read.textContent = 'Expanding…';
    Anim.every(16, () => { n = Math.min(total, n + per); if (!Anim.instant || n === total) draw(n); if (n === total) { report(); return false; } });
  };
  let paint = null;
  const at = ev => { const r = cv.getBoundingClientRect(), x = Math.floor((ev.clientX - r.left) / r.width * NX), y = Math.floor((ev.clientY - r.top) / r.height * NY); if (x < 0 || y < 0 || x >= NX || y >= NY) return; const i = id(x, y); if (i === id(...S) || i === id(...T)) return; if (paint === null) paint = water[i] ? 0 : 1; if (water[i] !== paint) { water[i] = paint; go(false); } };
  cv.addEventListener('pointerdown', ev => { paint = null; cv.setPointerCapture(ev.pointerId); at(ev); }); cv.addEventListener('pointermove', ev => { if (ev.buttons) at(ev); }); cv.style.cursor = 'crosshair'; cv.style.touchAction = 'none';
  const ws = slider({ label: 'Weight <i>W</i>', aria: 'Weight W on the estimate', min: 0, max: 3, step: 0.5, value: W, format: v => v === 0 ? '0 (UCS)' : v === 1 ? '1 (A*)' : String(v), oninput: v => { W = v; go(false); }, onchange: () => go(true) });
  host.append(box, h('div', { class: 'ctl' }, ws, button('Run again', () => go(true), true), button('Restore the lake', () => { lake(); go(false); })), read, h('p', { class: 'tip' }, 'Draw on the map to add or remove water.'));
  fit(); go(true);
  ctx.onResize(() => { fit(); draw(run.order.length); });
};

/* ================================================================ games: minimax and alpha–beta */
VIS.games = host => {
  const POS = { A: [360, 46], B: [190, 142], C: [530, 142], D: [100, 246], E: [280, 246], F: [440, 246], G: [620, 246] }, KIDS = { A: ['B', 'C'], B: ['D', 'E'], C: ['F', 'G'], D: [0, 1], E: [2, 3], F: [4, 5], G: [6, 7] };
  const leafX = i => [58, 142, 238, 322, 398, 482, 578, 662][i], isMax = n => n === 'A' || 'DEFG'.includes(n);
  let leaves = [3, 5, 6, 9, 1, 2, 7, 8], prune = true, EV = [];
  const inf = v => v === Infinity ? '∞' : v === -Infinity ? '−∞' : String(v), r = rng(12);
  function trace() {
    const ev = [], val = {}, win = {}, bound = {}, cut = new Set(), done = new Set();
    const snap = (cur, text) => ev.push({ cur, text, val: Object.assign({}, val), win: Object.assign({}, win), bound: Object.assign({}, bound), cut: new Set(cut), done: new Set(done) });
    const hide = c => { cut.add(c); if (KIDS[c]) KIDS[c].forEach(hide); };
    const go = (n, a, b) => {
      const mx = isMax(n), kids = KIDS[n]; let v = mx ? -Infinity : Infinity; win[n] = [a, b];
      if (n !== 'A') snap(n, `${n} is a ${mx ? 'MAX' : 'MIN'} node. It inherits α = ${inf(a)}, β = ${inf(b)}.`);
      for (let i = 0; i < kids.length; i++) {
        const c = kids[i]; let u;
        if (typeof c === 'number') { u = leaves[c]; done.add(c); } else u = go(c, a, b);
        v = mx ? Math.max(v, u) : Math.min(v, u); val[n] = v;
        const rest = kids.slice(i + 1);
        if (prune && rest.length && (mx ? v >= b : v <= a)) {
          rest.forEach(hide); bound[n] = mx ? '≥' : '≤';
          snap(n, mx ? `${n} is already worth at least ${v}, and β = ${inf(b)}: MIN above has a better option and will never come here. ${typeof rest[0] === 'number' ? `Leaf ${leaves[rest[0]]} is` : `${rest[0]} is`} pruned.`
            : `${n} is worth at most ${v}, and α = ${inf(a)}: MAX above already has something as good. The whole subtree ${rest[0]} is pruned.`);
          return v;
        }
        if (mx) a = Math.max(a, v); else b = Math.min(b, v); win[n] = [a, b];
        snap(n, `${n} sees ${typeof c === 'number' ? 'leaf ' + u : `${c} = ${u}`}: v = ${v}${prune ? `, so ${mx ? 'α' : 'β'} = ${inf(mx ? a : b)}` : ''}.`);
      }
      return v;
    };
    const v = go('A', -Infinity, Infinity), best = val.B >= (val.C == null ? -Infinity : val.C) ? 'B' : 'C';
    snap('A', `The value of the game is ${v}, and MAX moves to ${best}. ${done.size} of 8 leaves were evaluated${prune ? cut.size ? '; plain minimax needs all 8 and gets the same answer' : '; with this ordering nothing could be pruned' : ''}.`);
    return ev;
  }
  const svg = plot(720, 372, 'A game tree with a MAX root, two MIN nodes, four MAX nodes and eight leaves.'), read = h('p', { class: 'read', 'aria-live': 'polite' });
  const draw = k => {
    const s = k ? EV[k - 1] : { cur: 'A', val: {}, win: { A: [-Infinity, Infinity] }, bound: {}, cut: new Set(), done: new Set() }, kids = [];
    [['MAX', 46], ['MIN', 142], ['MAX', 246]].forEach(([t, y]) => kids.push(txt(8, y + 5, 'pl-note', t)));
    const edge = (x1, y1, x2, y2, c) => { const off = s.cut.has(c); kids.push(sv('line', { x1, y1, x2, y2, class: 'gm-edge' + (off ? ' is-cut' : '') })); };
    for (const n in KIDS) KIDS[n].forEach(c => typeof c === 'number' ? edge(POS[n][0], POS[n][1] + 18, leafX(c), 322, c) : edge(POS[n][0], POS[n][1] + 18, POS[c][0], POS[c][1] - 18, c));
    /* a stroke across the branch where a cut was made */
    for (const n in KIDS) KIDS[n].forEach(c => { if (s.cut.has(c) && !s.cut.has(n)) { const p = POS[n], q = typeof c === 'number' ? [leafX(c), 322] : [POS[c][0], POS[c][1] - 18], x = (p[0] + q[0]) / 2, y = (p[1] + 18 + q[1]) / 2; kids.push(sv('path', { d: `M${x - 9} ${y - 7}L${x + 9} ${y + 7}M${x + 9} ${y - 7}L${x - 9} ${y + 7}`, class: 'gm-cut' })); } });
    for (const n in POS) {
      const [x, y] = POS[n], up = isMax(n), cls = 'gm-node' + (s.cur === n ? ' is-now' : '') + (s.cut.has(n) ? ' is-cut' : '');
      kids.push(sv('path', { d: up ? `M${x} ${y - 24}L${x + 28} ${y + 18}L${x - 28} ${y + 18}Z` : `M${x} ${y + 24}L${x + 28} ${y - 18}L${x - 28} ${y - 18}Z`, class: cls }), txt(x, y + (up ? 11 : 1), 'bp-val', s.val[n] == null ? '' : (s.bound[n] || '') + s.val[n], 'middle'), txt(x - 34, y - 8, 'pl-label', n, 'end'));
      if (prune && s.win[n] && !s.cut.has(n)) kids.push(txt(x + 34, y - 6, 'bp-grad gm-win', 'α ' + inf(s.win[n][0])), txt(x + 34, y + 13, 'bp-grad gm-win', 'β ' + inf(s.win[n][1])));
    }
    leaves.forEach((v, i) => kids.push(sv('rect', { x: leafX(i) - 19, y: 322, width: 38, height: 32, class: 'gm-leaf' + (s.done.has(i) ? ' is-seen' : '') + (s.cut.has(i) ? ' is-cut' : '') }), txt(leafX(i), 344, 'bp-val' + (s.cut.has(i) ? ' is-off' : ''), String(v), 'middle')));
    svg.replaceChildren(...kids);
    read.textContent = k ? s.text : 'MAX moves at the root and wants a high value, MIN wants a low one. Leaves are visited from left to right.';
  };
  const step = stepper({ count: () => EV.length, draw, ms: 900 }), again = () => { EV = trace(); step.reset(); };
  const order = best => { /* put the strongest move first or last at every node */
    const val = n => typeof n === 'number' ? leaves[n] : isMax(n) ? Math.max(...KIDS[n].map(val)) : Math.min(...KIDS[n].map(val));
    const arrange = n => { if (typeof n === 'number') return [leaves[n]]; const k = KIDS[n].slice().sort((p, q) => (isMax(n) === best ? val(q) - val(p) : val(p) - val(q))); return k.flatMap(arrange); };
    leaves = arrange('A'); again();
  };
  host.append(h('div', { class: 'map map--plot' }, svg),
    h('div', { class: 'ctl' }, step.buttons, check('Prune with α and β', prune, v => { prune = v; again(); })),
    h('div', { class: 'ctl' }, button('Best moves first', () => order(true)), button('Worst moves first', () => order(false)), button('New leaves', () => { leaves = Array.from({ length: 8 }, () => 1 + r.int(9)); again(); }), button('Example from the notes', () => { leaves = [3, 5, 6, 9, 1, 2, 7, 8]; again(); })), read);
  again(); if (Anim.instant) step.play();
};

/* ================================================================ naive Bayes */
VIS.bayes = host => {
  const F = ['Runny nose', 'Fever', 'Cough', 'Headache', 'Fatigue'], ROWS = [[1, 1, 1, 0, 1, 1], [1, 1, 0, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 0, 0, 0, 0, 0], [0, 1, 0, 1, 0, 0], [0, 0, 1, 0, 1, 0]];
  const x = [0, 1, 1, 1, 1]; let m = 0;
  const n = c => ROWS.filter(r => r[5] === c).length, cnt = (j, v, c) => ROWS.filter(r => r[5] === c && r[j] === v).length, P = (j, v, c) => (cnt(j, v, c) + m * 0.5) / (n(c) + m);
  const sign = v => v ? '+' : '−', svg = plot(720, 262, 'Bars show how much each feature of the new patient speaks for or against the flu.'), read = h('p', { class: 'read', 'aria-live': 'polite' }), tb = h('div', {});
  const table = () => tb.replaceChildren(h('table', { class: 'ledger ledger--tight nb-table' },
    h('thead', {}, h('tr', {}, h('th', {}, ''), F.map(f => h('th', {}, f)), h('th', {}, 'Flu'))),
    h('tbody', {}, ROWS.map((r, i) => h('tr', {}, h('th', { scope: 'row' }, 'Patient ' + (i + 1)), r.slice(0, 5).map(v => h('td', {}, sign(v))), h('td', { class: r[5] ? 'nb-yes' : 'nb-no' }, r[5] ? 'yes' : 'no'))),
      h('tr', { class: 'nb-new' }, h('th', { scope: 'row' }, 'New patient'), x.map((v, j) => h('td', {}, h('button', { type: 'button', class: 'nb-flip', 'aria-label': `${F[j]}: ${v ? 'present' : 'absent'}. Click to change.`, onclick: () => { x[j] = 1 - x[j]; table(); draw(); tb.querySelectorAll('.nb-flip')[j].focus(); } }, sign(v)))), h('td', {}, '?')))));
  const draw = () => {
    const mid = 400, U = 105, kids = [sv('line', { x1: mid, x2: mid, y1: 24, y2: 212, class: 'pl-axis' }), txt(mid - 12, 16, 'pl-note', '← speaks for “no flu”', 'end'), txt(mid + 12, 16, 'pl-note', 'speaks for “flu” →')];
    let sum = 0, zero = 0, one = 0;
    const row = (k, name, l, fr) => {
      const y = 28 + k * 31, w = isFinite(l) ? l * U : Math.sign(l) * 235, bx = Math.min(mid, mid + clamp(w, -235, 235));
      kids.push(txt(10, y + 18, 'pl-label', name), sv('rect', { x: bx, y: y + 3, width: Math.max(1.5, Math.abs(clamp(w, -235, 235))), height: 21, class: l >= 0 ? 'nb-pos' : 'nb-neg' }));
      const label = isFinite(l) ? (l >= 0 ? '+' : '') + fmt(l) : (l > 0 ? '+∞' : '−∞');
      kids.push(txt(w >= 0 ? mid + Math.min(w, 235) + 7 : mid + Math.max(w, -235) - 7, y + 19, 'pl-tick', label, w >= 0 ? 'start' : 'end'), txt(712, y + 18, 'pl-tick', fr, 'end'));
    };
    row(0, 'Prior', Math.log(n(1) / n(0)), `${n(1)}/6 : ${n(0)}/6`); sum += Math.log(n(1) / n(0));
    F.forEach((f, j) => { const a = P(j, x[j], 1), b = P(j, x[j], 0), l = Math.log(a / b); if (a === 0) zero++; if (b === 0) one++; sum += l; row(j + 1, `${f} ${sign(x[j])}`, l, `${a.toFixed(2)} : ${b.toFixed(2)}`); });
    const s1 = F.reduce((p, _, j) => p * P(j, x[j], 1), n(1) / 6), s0 = F.reduce((p, _, j) => p * P(j, x[j], 0), n(0) / 6), post = s1 + s0 ? s1 / (s1 + s0) : NaN;
    kids.push(txt(10, 243, 'pl-label', 'P(flu | symptoms)'), sv('rect', { x: 165, y: 226, width: 470, height: 24, class: 'nb-track' }), sv('rect', { x: 165, y: 226, width: 470 * (isNaN(post) ? 0 : post), height: 24, class: 'nb-pos' }), txt(712, 244, 'bp-val', isNaN(post) ? '0/0' : pct(post), 'end'), sv('line', { x1: 400, x2: 400, y1: 222, y2: 254, class: 'pl-grid--dash' }));
    svg.replaceChildren(...kids);
    read.textContent = isNaN(post) ? 'Both products are zero, so there is no posterior at all. Any smoothing fixes this.'
      : zero || one ? `One symptom was never counted in the ${zero ? '“flu”' : '“no flu”'} class. Its zero wipes out everything the other symptoms say. Raise m to smooth the counts.`
      : `Scores: ${s1.toPrecision(3)} for flu, ${s0.toPrecision(3)} for no flu. Predict ${post >= 0.5 ? 'flu' : 'no flu'} with ${pct(Math.max(post, 1 - post))}.${m === 2 ? ' With two values per feature, m = 2 is Laplace smoothing.' : ''}`;
  };
  host.append(tb, h('div', { class: 'map map--plot' }, svg), h('div', { class: 'ctl' }, slider({ label: 'Smoothing <i>m</i> (with p = ½)', min: 0, max: 10, step: 1, value: m, format: v => v === 2 ? '2 (Laplace)' : String(v), oninput: v => { m = v; draw(); } })), read, h('p', { class: 'tip' }, 'Click the signs in the last row to change the new patient’s symptoms.'));
  table(); draw();
};

/* ================================================================ classification metrics */
const PHI = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804 * Math.exp(-z * z / 2), p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
VIS.metrics = host => {
  let thr = 1.0, sep = 1.8, prev = 0.1; const N = 1000;
  const svg = plot(720, 480, 'Score distributions of the two classes with a movable threshold, the confusion matrix, four metrics and the ROC curve.'), read = h('p', { class: 'read', 'aria-live': 'polite' });
  const x0 = -3.2, x1 = 5.6, L = 20, R = 440, B = 205, X = s => L + (s - x0) / (x1 - x0) * (R - L), pdf = (s, mu) => Math.exp(-(s - mu) * (s - mu) / 2) * 0.3989, Y = v => B - v / 0.42 * 150;
  const area = (mu, a, b) => { let d = `M${X(a)} ${B}`; for (let i = 0; i <= 90; i++) { const s = a + (b - a) * i / 90; d += `L${X(s).toFixed(1)} ${Y(pdf(s, mu)).toFixed(1)}`; } return d + `L${X(b)} ${B}Z`; };
  const draw = () => {
    const tpr = 1 - PHI(thr - sep), fpr = 1 - PHI(thr), pos = Math.round(N * prev), neg = N - pos, TP = Math.round(pos * tpr), FP = Math.round(neg * fpr), FN = pos - TP, TN = neg - FP;
    const acc = (TP + TN) / N, prec = TP + FP ? TP / (TP + FP) : NaN, rec = TP / pos, f1 = 2 * TP / (2 * TP + FP + FN), auc = PHI(sep / Math.SQRT2);
    const k = [];
    k.push(txt(L, 24, 'pl-label', 'Score of each case, by true class'), sv('path', { d: area(0, x0, x1), class: 'mt-neg' }), sv('path', { d: area(sep, x0, x1), class: 'mt-pos' }), sv('path', { d: area(0, thr, x1), class: 'mt-neg is-hit' }), sv('path', { d: area(sep, thr, x1), class: 'mt-pos is-hit' }), sv('line', { x1: L, x2: R, y1: B, y2: B, class: 'pl-axis' }));
    k.push(txt(X(0) - 40, Y(0.42) + 2, 'pl-note', 'negatives', 'end'), txt(X(sep) + 44, Y(0.42) + 2, 'pl-note', 'positives'));
    k.push(sv('line', { x1: X(thr), x2: X(thr), y1: 34, y2: B + 10, class: 'mt-thr' }), sv('circle', { cx: X(thr), cy: B + 10, r: 9, class: 'pl-handle' }), txt(X(thr) + 18, B + 22, 'pl-label', 'flagged →'), txt(X(thr) - 18, B + 22, 'pl-label', '← not flagged', 'end'));
    /* ROC */
    const Q = 210, rx = 490, ry = 34, RX = v => rx + v * Q, RY = v => ry + (1 - v) * Q; let d = '';
    for (let i = 0; i <= 120; i++) { const t = 7 - 12 * i / 120; d += (i ? 'L' : 'M') + RX(1 - PHI(t)).toFixed(1) + ' ' + RY(1 - PHI(t - sep)).toFixed(1); }
    k.push(txt(rx, 24, 'pl-label', 'ROC curve'), sv('rect', { x: rx, y: ry, width: Q, height: Q, class: 'mt-frame' }), sv('path', { d: d + `L${RX(1)} ${RY(0)}L${RX(0)} ${RY(0)}Z`, class: 'mt-auc' }), sv('line', { x1: RX(0), y1: RY(0), x2: RX(1), y2: RY(1), class: 'pl-grid--dash' }), sv('path', { d, class: 'pl-curve' }), sv('circle', { cx: RX(fpr), cy: RY(tpr), r: 7, class: 'pl-newton' }), txt(RX(1), RY(0) + 18, 'pl-note', 'false positive rate', 'end'), txt(RX(0.95), RY(0.08), 'pl-label', 'AUC ' + auc.toFixed(2), 'end'), txt(rx - 8, ry + 12, 'pl-note', 'TPR', 'end'));
    /* confusion matrix */
    const mx = 108, my = 306, cw = 122, ch = 62;
    k.push(txt(L, 288, 'pl-label', `${N.toLocaleString('en-US')} cases`), txt(mx + cw / 2, my - 8, 'pl-note', 'flagged', 'middle'), txt(mx + cw * 1.5, my - 8, 'pl-note', 'not flagged', 'middle'), txt(mx - 10, my + ch / 2 + 5, 'pl-note', 'positive', 'end'), txt(mx - 10, my + ch * 1.5 + 5, 'pl-note', 'negative', 'end'));
    [[0, 0, 'TP', TP, 1], [1, 0, 'FN', FN, 0], [0, 1, 'FP', FP, 0], [1, 1, 'TN', TN, 1]].forEach(([i, j, nme, v, ok]) => k.push(sv('rect', { x: mx + i * cw, y: my + j * ch, width: cw, height: ch, class: 'mt-cell' + (ok ? ' is-ok' : '') }), txt(mx + i * cw + 12, my + j * ch + 25, 'pl-note', nme), txt(mx + (i + 1) * cw - 12, my + j * ch + 40, 'mt-num', String(v), 'end')));
    /* metrics as bars */
    [['Accuracy', acc], ['Precision', prec], ['Recall', rec], ['F1', f1]].forEach(([nme, v], i) => { const y = 306 + i * 36; k.push(txt(410, y + 17, 'pl-label', nme), sv('rect', { x: 490, y: y + 3, width: 150, height: 18, class: 'nb-track' }), sv('rect', { x: 490, y: y + 3, width: 150 * (isNaN(v) ? 0 : v), height: 18, class: 'nb-pos' }), txt(706, y + 18, 'bp-val', isNaN(v) ? '0/0' : v.toFixed(2), 'end')); });
    svg.replaceChildren(...k);
    const lazy = 1 - prev;
    read.textContent = prev <= 0.1 && acc < lazy + 0.02 ? `${pct(prev)} of the cases are positive, so a classifier that never flags anything already has ${pct(lazy)} accuracy. Precision ${isNaN(prec) ? 'is undefined' : prec.toFixed(2)} tells you more.` : `At this threshold recall is ${rec.toFixed(2)} and precision ${isNaN(prec) ? 'undefined' : prec.toFixed(2)}. Moving the line trades one for the other; the ROC curve and its area do not change.`;
  };
  const drag = ev => { const r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * 720; thr = clamp(x0 + (px - L) / (R - L) * (x1 - x0), -3, 5.4); draw(); };
  let on = false;
  svg.addEventListener('pointerdown', ev => { const r = svg.getBoundingClientRect(); if ((ev.clientY - r.top) / r.height * 480 < 260 && (ev.clientX - r.left) / r.width * 720 < 455) { on = true; svg.setPointerCapture(ev.pointerId); drag(ev); } }); svg.addEventListener('pointermove', ev => { if (on) drag(ev); }); svg.addEventListener('pointerup', () => { on = false; });
  host.append(h('div', { class: 'map map--plot' }, svg), h('div', { class: 'ctl' },
    slider({ label: 'Positives', aria: 'Share of positive cases', min: 0, max: 5, step: 1, value: 2, format: v => pct([0.01, 0.05, 0.1, 0.2, 0.35, 0.5][v]), oninput: v => { prev = [0.01, 0.05, 0.1, 0.2, 0.35, 0.5][v]; draw(); } }),
    slider({ label: 'Class separation', min: 0, max: 3.5, step: 0.1, value: sep, format: v => v.toFixed(1), oninput: v => { sep = v; draw(); } })), read, h('p', { class: 'tip' }, 'Drag the red line to move the threshold.'));
  draw();
};
