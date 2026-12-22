/* The deck itself: slides, guided demos, study pages, contents, presenter window and mixed practice.
   Pages live in three lists: the two parts of the talk (DECK.sessions[0..1].slides) and the side trails (DECK.side),
   which hold what is on the AI exam but not in the talk. One list is active at a time.
   A slide may have `beats`: steps of a guided demo. Next runs them one by one and then moves on. */
(function () {
  const PARTS = DECK.sessions, SIDE = DECK.side, TALK = PARTS.map(p => p.slides), LISTS = TALK.concat([SIDE]), ALL = LISTS.flat();
  const $ = (q, r) => (r || document).querySelector(q), $$ = (q, r) => Array.from((r || document).querySelectorAll(q));
  const fill = (el, ...kids) => { el.replaceChildren(...kids.flat().filter(k => k != null && k !== false)); return el; };
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ku-wqe-dl-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ku-wqe-dl-' + k, JSON.stringify(v)); } catch (e) { /* storage may be unavailable; the deck works without it */ } }
  };
  let L = TALK[0], cur = 0, bt = 0, fig = null, visEl = null;
  const last = TALK.map(() => 0);                       /* the slide last shown in each part */
  let lastPart = 0, notesOpen = false, indexOpen = false, drillOpen = false;
  let showZh = store.get('zh', true), aiOnly = store.get('aiOnly', false), answers = store.get('answers', {}), known = store.get('known', {}),
      short = store.get('short', false), stepDemos = store.get('demos', true), tab = 'one';
  const seen = new Set(), resizers = [];
  Anim.instant = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || /[?&]instant\b/.test(location.search);

  const stage = $('#stage'), notes = $('#notes'), index = $('#index'), drill = $('#drill');
  const partNo = list => TALK.indexOf(list), inTalk = () => partNo(L) >= 0, isDeep = () => partNo(L) === 1;
  const mins = list => list.reduce((a, s) => a + s.minutes, 0), planned = list => list.filter(s => !(short && s.optional));
  const rightCount = s => { const a = answers[s.id] || {}; return Object.keys(a).filter(j => a[j].right).length; };
  const beatsOf = s => s.beats || [];

  /* ---------------------------------------------------------------- stage directions
     Beats drive a figure through the same controls the reader uses, so a demo can always be repeated by hand. */
  function hands(vis) {
    const low = t => String(t || '').trim().toLowerCase();
    const must = (el, what) => { if (!el) throw new Error('demo step: no control called ' + what); return el; };
    return {
      slide(name, v) {
        const n = low(name), el = must($$('.ctl-slider', vis).find(e => low($('.ctl-name', e).textContent).startsWith(n) || low($('input', e).getAttribute('aria-label')).startsWith(n)), name), i = $('input', el);
        i.value = v; i.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('change'));
      },
      press(name) { must($$('button', vis).find(b => low(b.textContent).startsWith(low(name))), name).click(); },
      check(name, on) { const i = $('input', must($$('.ctl-check', vis).find(e => low(e.textContent).includes(low(name))), name)); if (i.checked !== !!on) i.click(); },
      pick(value) { const i = must($(`input[type=radio][value="${value}"]`, vis), value); if (!i.checked) i.click(); },
      tap(...pts) { const cv = must($('.map-cv', vis), 'the map'); for (const [x, y] of pts) { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new MouseEvent('click', { clientX: r.left + cv.land.X(x), clientY: r.top + cv.land.Y(y), bubbles: true })); } }
    };
  }
  function runBeat(k) {
    const s = L[cur], b = beatsOf(s)[k - 1]; if (!b) return;
    bt = k; Anim.stop();
    b.do(hands(visEl), fig);
    markBeats();
  }
  function markBeats() {
    const n = beatsOf(L[cur]).length;
    $$('.beat').forEach(el => { const k = +el.dataset.k; el.classList.toggle('is-now', k === bt); el.classList.toggle('is-done', k < bt); if (k === bt) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); });
    const nx = neighbour(1);
    $('#next-sub').textContent = stepDemos && bt < n ? `demo ${bt + 1} of ${n}` : nx >= 0 ? 'next page' : 'end of this part';
    $('#next').disabled = nx < 0 && !(stepDemos && bt < n);
    $('#prev').disabled = neighbour(-1) < 0 && bt === 0;
    if (notesOpen) renderDemo();
    presenter.sync();
  }
  const beatList = s => beatsOf(s).length ? h('ol', { class: 'beats', 'aria-label': 'Steps of the demo' }, beatsOf(s).map((b, k) =>
    h('li', {}, h('button', { type: 'button', class: 'beat', 'data-k': k + 1, onclick: () => runBeat(k + 1) }, h('span', { class: 'beat-n' }, String(k + 1)), h('span', { class: 'beat-t', html: mathify(b.t) }))))) : null;

  /* ---------------------------------------------------------------- slide */
  function fitFormula(el) {
    let size = 1.32;
    el.style.fontSize = size + 'rem';
    while (el.scrollWidth > el.clientWidth + 1 && size > 0.8) { size -= 0.04; el.style.fontSize = size + 'rem'; }
  }
  function dress() {
    /* part 1 and the side trails are printed as a land map, part 2 as a sea chart */
    setTheme(isDeep() ? 'sea' : 'land');
    document.body.classList.toggle('theme-sea', isDeep());
  }
  function show(i, o) {
    cur = clamp(i, 0, L.length - 1); bt = 0; Anim.stop(); resizers.length = 0; dress();
    const p = partNo(L); if (p >= 0) { last[p] = cur; lastPart = p; }
    const s = L[cur];
    const formula = s.formula ? h('div', { class: 'formula', html: tex(s.formula, true) }) : null;
    const copy = h('div', { class: 'copy' },
      h('h1', { html: s.title }), h('p', { class: 'kicker', html: mathify(s.kicker) }), formula, beatList(s),
      s.credit ? h('p', { class: 'credit' }, s.credit) : null,
      h('p', { class: 'cta' }, inTalk() && cur === 0 ? h('button', { type: 'button', class: 'btn btn--go', onclick: () => step(1) }, 'Start part ' + (p + 1)) : null,
        h('button', { type: 'button', class: 'btn btn--notes', title: 'Notes, formulas and questions for this page (R)', onclick: () => openNotes() }, 'Study this page'),
        (s.links || []).map(([label, id]) => h('button', { type: 'button', class: 'btn', onclick: () => go(id) }, label))));
    visEl = h('div', { class: 'vis' });
    stage.replaceChildren(h('section', { class: 'slide slide--' + s.vis + (beatsOf(s).length ? ' has-beats' : ''), 'aria-label': `${inTalk() ? 'Slide' : 'Side trail'} ${cur + 1} of ${L.length}: ${s.title}` }, copy, visEl));
    if (notesOpen) $('#notes-fig').replaceChildren(visEl);
    if (formula) { fitFormula(formula); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (formula.isConnected) fitFormula(formula); }); }   /* math fonts load on first use */
    fig = VIS[s.vis](visEl, { go, onResize: fn => resizers.push(fn), first: !seen.has(s.id), arg: s.visArg }) || null;
    seen.add(s.id);
    chrome();
    if (notesOpen) renderNotes();
    if (!(o && o.keepHash)) setHash();
  }
  /* a formula on a study page that is wider than its column is set smaller, down to 70%; beyond that it scrolls */
  const fitNotes = () => $$('#notes-read .fx-math').forEach(el => { el.style.fontSize = ''; const r = el.clientWidth / el.scrollWidth; if (r < 0.995) el.style.fontSize = 1.08 * Math.max(0.7, r * 0.98) + 'rem'; });
  const refit = () => { resizers.forEach(fn => fn()); const f = $('.formula'); if (f) fitFormula(f); if (notesOpen) fitNotes(); };

  /* ---------------------------------------------------------------- moving between pages */
  function find(id) { for (const list of LISTS) { const k = list.findIndex(s => s.id === id); if (k >= 0) return [list, k]; } return null; }
  function use(list) { if (L !== list) { L = list; dress(); buildTrail(); setAiOnly(aiOnly); } }
  function go(id, o) { const f = find(id); if (!f) return; closeIndex(); closeDrill(); if (notesOpen && !(o && o.keepNotes)) closeNotes(true); use(f[0]); show(f[1], o); }
  /* The neighbouring page; the short version of the talk passes over the optional slides. */
  function neighbour(dir) {
    let k = cur + dir;
    if (inTalk() && short) while (k > 0 && k < L.length - 1 && L[k].optional) k += dir;
    return k >= 0 && k < L.length ? k : -1;
  }
  function step(dir) {
    if (dir > 0 && stepDemos && bt < beatsOf(L[cur]).length) { runBeat(bt + 1); return; }
    if (dir < 0 && bt > 0) { show(cur); return; }          /* first press: back to the start of this page */
    const k = neighbour(dir); if (k >= 0) show(k);
  }
  const page = dir => { const k = neighbour(dir); if (k >= 0) show(k); };
  function toPart(p) { if (notesOpen) closeNotes(true); closeIndex(); closeDrill(); use(TALK[p]); show(last[p]); }
  function setHash() { try { history.replaceState(null, '', '#' + L[cur].id + (notesOpen ? '/study' : '')); } catch (e) { /* file:// in some browsers */ } }

  /* ---------------------------------------------------------------- top bar and trail */
  function chrome() {
    const s = L[cur], p = partNo(L);
    $$('.part-tab').forEach((b, k) => { b.classList.toggle('is-here', k === p); if (k === p) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    $('#bar-part').textContent = p >= 0 ? PARTS[p].groups[s.part] : 'Side trails: on the AI exam, not in the talk';
    $('#bar-count').textContent = `${cur + 1} / ${L.length}`;
    $('#to-talk').hidden = p >= 0;
    document.body.classList.toggle('is-side', p < 0);
    document.title = `${s.title} (${p >= 0 ? 'part ' + (p + 1) + ', ' : 'side trail '}${cur + 1}/${L.length})`;
    $$('.way').forEach((el, k) => { el.classList.toggle('is-here', k === cur); el.classList.toggle('is-seen', seen.has(L[k].id) && k !== cur); if (k === cur) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); });
    $$('.trail-part').forEach(el => el.classList.toggle('is-here', p >= 0 && el.dataset.part === s.part));
    markBeats();
  }
  const wayButton = (s, k, x, y, cls) => h('button', { type: 'button', class: 'way' + (cls || ''), style: `left:${x}%;top:${y}%`, title: `${k + 1}. ${s.title}`, 'aria-label': `${inTalk() ? 'Slide' : 'Side trail'} ${k + 1}: ${s.title}`, onclick: () => { if (notesOpen) closeNotes(true); show(k); } });
  function buildTrail() { const p = partNo(L); if (p < 0) buildSideTrail(); else if (p === 0) buildProfile(); else buildSeabed(); }
  const NS = { viewBox: '0 0 100 100', preserveAspectRatio: 'none', class: 'trail-profile', 'aria-hidden': 'true' };
  function groupLabels(S, X, names) {
    const parts = h('div', { class: 'trail-parts', 'aria-hidden': 'true' }); let lastG = null;
    S.forEach((s, k) => { if (s.part !== lastG) { lastG = s.part; parts.append(h('span', { class: 'trail-part', 'data-part': s.part, style: `left:${X(k)}%` }, names[s.part])); } });
    return parts;
  }
  function buildProfile() {
    /* Part 1 as an elevation profile: smooth while the problems are convex, rugged after the divide. */
    const S = L, N = S.length, first = S.findIndex(s => s.part === 'beyond');
    const X = k => 3 + k / (N - 1) * 94, Y = v => 88 - v * 74, hgt = S.map(s => s.height);
    let d = `M0 ${Y(hgt[0] + 0.03)}L${X(0)} ${Y(hgt[0])}`;
    for (let k = 1; k < first; k++) { const xm = (X(k - 1) + X(k)) / 2; d += `C${xm} ${Y(hgt[k - 1])} ${xm} ${Y(hgt[k])} ${X(k)} ${Y(hgt[k])}`; }
    const xd = (X(first - 1) + X(first)) / 2;
    d += `L${xd - 0.9} ${Y(0.50)}L${xd} ${Y(0.60)}L${xd + 0.8} ${Y(0.47)}L${X(first)} ${Y(hgt[first])}`;
    for (let k = first + 1; k < N; k++) { const a = X(k - 1), b = X(k), lo = Math.min(hgt[k - 1], hgt[k]), hi = Math.max(hgt[k - 1], hgt[k]); d += `L${a + (b - a) * 0.3} ${Y(lo - 0.035)}L${a + (b - a) * 0.58} ${Y(hi + 0.05)}L${a + (b - a) * 0.8} ${Y((lo + hi) / 2 - 0.02)}L${b} ${Y(hgt[k])}`; }
    d += `L100 ${Y(hgt[N - 1] - 0.04)}`;
    const svg = sv('svg', NS, sv('path', { d: d + 'L100 100L0 100Z', class: 'trail-fill' }), sv('path', { d, class: 'trail-line' }), sv('line', { x1: xd, x2: xd, y1: 4, y2: Y(0.60), class: 'trail-divide' }));
    const ways = h('div', { class: 'trail-ways' }, svg, h('span', { class: 'trail-divide-label', style: `left:${xd}%` }, 'the divide'));
    S.forEach((s, k) => ways.append(wayButton(s, k, X(k), Y(hgt[k]), s.optional ? ' way--optional' : '')));
    $('#trail-mid').replaceChildren(ways, groupLabels(S, X, PARTS[0].groups));
  }
  function buildSeabed() {
    /* Part 2 as a section through the sea: the surface on top, the stops on an uneven bed. */
    const S = L, N = S.length, X = k => 3 + k / (N - 1) * 94, Y = v => 14 + v * 76, dep = S.map(s => s.depth), r = rng(5);
    let d = `M0 ${Y(Math.max(0, dep[0] - 0.06))}L${X(0)} ${Y(dep[0])}`;
    for (let k = 1; k < N; k++) { const a = X(k - 1), b = X(k); d += `L${a + (b - a) * 0.36} ${Y((dep[k - 1] * 2 + dep[k]) / 3 + r.range(0.03, 0.1))}L${a + (b - a) * 0.66} ${Y((dep[k - 1] + 2 * dep[k]) / 3 - r.range(0.04, 0.12))}L${b} ${Y(dep[k])}`; }
    d += `L100 ${Y(dep[N - 1] - 0.05)}`;
    const top = Y(0) - 8, svg = sv('svg', NS, sv('path', { d: d + `L100 ${top}L0 ${top}Z`, class: 'trail-water' }), sv('path', { d: d + 'L100 100L0 100Z', class: 'trail-fill' }), sv('line', { x1: 0, x2: 100, y1: top, y2: top, class: 'trail-surface' }), sv('path', { d, class: 'trail-line' }));
    const ways = h('div', { class: 'trail-ways' }, svg);
    S.forEach((s, k) => ways.append(wayButton(s, k, X(k), Y(dep[k]), s.optional ? ' way--optional' : '')));
    $('#trail-mid').replaceChildren(ways, groupLabels(S, X, PARTS[1].groups));
  }
  function buildSideTrail() {
    const N = SIDE.length, X = k => 3.6 + k / Math.max(1, N - 1) * 92.8, Y = k => 46 + (k % 2 ? 9 : -9);
    let d = `M0 ${Y(1)}`; for (let k = 0; k < N; k++) { const x0 = k ? X(k - 1) : 0, xm = (x0 + X(k)) / 2; d += `C${xm} ${k ? Y(k - 1) : Y(1)} ${xm} ${Y(k)} ${X(k)} ${Y(k)}`; } d += `L100 ${Y(N)}`;
    const ways = h('div', { class: 'trail-ways' }, sv('svg', NS, sv('path', { d, class: 'trail-line trail-line--side' })));
    SIDE.forEach((s, k) => ways.append(wayButton(s, k, X(k), Y(k))));
    $('#trail-mid').replaceChildren(ways, h('div', { class: 'trail-parts trail-parts--side', 'aria-hidden': 'true' }, SIDE.map((s, k) => h('span', { class: 'trail-name', style: `left:${X(k)}%` }, s.short))));
  }

  /* ---------------------------------------------------------------- study page: text on the left, the live figure on the right */
  const bi = (en, zh, tag) => h('div', { class: 'bi' }, h(tag || 'p', { class: 'en', html: mathify(en) }), zh ? h(tag || 'p', { class: 'zh', lang: 'zh-CN', html: mathify(zh) }) : null);
  /* On the slides of part 1 what is examinable in the AI WQE carries a trailing 'ai' (pairs) or ai: true (objects).
     On a side trail everything is examinable unless the page says mixed: true. Part 2 has no exam marks. */
  const marked = s => L === TALK[0] || !!s.mixed;
  const isAi = x => Array.isArray(x) ? x[x.length - 1] === 'ai' : !!(x && x.ai);
  const blk = (el, on) => { el.classList.add('blk'); if (on && marked(L[cur])) { el.classList.add('is-ai'); el.title = 'Examinable in the AI WQE'; } return el; };
  const LEVEL = {
    core: ['Core AI exam material', 'AI 必考重点', 'core'],
    part: ['Partly on the AI exam', '部分内容属于 AI 考点', 'partly'],
    background: ['Background for the AI exam, not examined directly', '背景知识，一般不直接考', 'background']
  };
  const nameOf = id => { const [list, k] = find(id), p = partNo(list); return (p >= 0 ? `part ${p + 1}, slide ${k + 1}: ` : '') + list[k].title; };
  const pageLinks = ids => ids.map(id => h('button', { type: 'button', class: 'link', onclick: () => go(id, { keepNotes: true }) }, nameOf(id)));

  function renderNotes() {
    const s = L[cur], p = partNo(L);
    $('#notes-title').textContent = s.title;
    $('#notes-where').textContent = p >= 0 ? `Part ${p + 1}, slide ${cur + 1} of ${L.length}: ${PARTS[p].groups[s.part]}` : `Side trail ${cur + 1} of ${L.length}, not part of the talk`;
    $('#notes-close').textContent = p >= 0 ? 'Back to the slide' : 'Back to the figure';
    const read = h('article', { class: 'notes-read' });
    const sec = (title, ...kids) => { const el = h('section', {}, h('h3', { html: mathify(title) }), ...kids); read.append(el); return el; };
    if (s.ai) {
      const lv = LEVEL[s.ai.level], only = h('input', { type: 'checkbox' }); only.checked = aiOnly;
      only.addEventListener('change', () => setAiOnly(only.checked));
      const more = (label, test) => { const ids = (s.more || []).filter(id => test(find(id)[0])); return ids.length ? h('p', { class: 'more' }, label, pageLinks(ids)) : null; };
      sec('In the AI exam',
        h('p', { class: 'ai-level ai-level--' + s.ai.level }, h('i', { class: 'ai-dot' }), lv[0], h('span', { class: 'zh', lang: 'zh-CN' }, lv[1])),
        h('p', { class: 'exam', html: 'In the AI notes: ' + mathify(s.ai.where) }),
        h('ul', { class: 'asks' }, s.ai.asks.map(a => h('li', {}, bi(a[0], a[1])))),
        s.ai.seen ? h('div', { class: 'seen' }, bi('Recalled papers. ' + s.ai.seen[0], s.ai.seen[1])) : null,
        more('In the talk: ', l => partNo(l) >= 0), more(p >= 0 ? 'Side trails for the exam: ' : 'Related side trails: ', l => l === SIDE),
        marked(s) ? h('p', { class: 'ai-key' }, h('span', { class: 'ai-tag' }, 'AI'), ' marks what is examinable in the AI WQE. ',
          h('label', { class: 'ctl-check' }, only, h('span', {}, 'Show only the marked items'))) : null).classList.add('sec-ai');
    }
    sec(s.ai ? 'The idea' : 'The idea, step by step', s.idea.map(q => blk(bi(q[0], q[1]), isAi(q))));
    if (s.formulas && s.formulas.length) sec('Formulas to know', s.formulas.map(f => blk(h('div', { class: 'fx' }, h('div', { class: 'fx-math', html: tex(f[0], true) }), bi(f[1], f[2])), isAi(f))));
    if (s.table) sec(s.table.title || 'At a glance', blk(h('div', { class: 'tw' }, h('table', { class: 'ledger ledger--notes' },
      h('thead', {}, h('tr', {}, s.table.head.map(c => h('th', { html: mathify(c) })))),
      h('tbody', {}, s.table.rows.map(r => h('tr', {}, r.map((c, j) => h(j ? 'td' : 'th', { scope: j ? null : 'row', html: mathify(c) }))))))), isAi(s.table)));
    if (s.example) sec('Worked example: ' + s.example.title, blk(h('div', { class: 'eg' }, bi(s.example.en, s.example.zh)), isAi(s.example)));
    if (s.traps && s.traps.length) sec('Watch out', h('ul', { class: 'traps' }, s.traps.map(t => blk(h('li', {}, bi(t[0], t[1])), isAi(t)))));
    if (s.open) sec('Settled, and still open', h('ul', { class: 'traps' }, s.open.map(t => h('li', {}, bi(t[0], t[1])))));
    if (s.data) sec('Where the figure comes from', bi(s.data[0], s.data[1]));
    if (s.read) sec('Read next', h('ol', { class: 'refs' }, s.read.map(r => h('li', {}, h('p', { class: 'ref' }, r.who ? r.who + ' (' + r.yr + '). ' : null, h('cite', {}, r.t), r.who ? null : ' (' + r.yr + '). ', r.id ? h('a', { href: 'https:' + '//arxiv.org/abs/' + r.id, target: '_blank', rel: 'noopener' }, 'arXiv:' + r.id) : r.at ? h('span', {}, r.at) : null), r.why ? bi(r.why[0], r.why[1]) : null))));
    if (s.overlap) sec('If the AI exam is close', h('p', { class: 'exam', html: mathify(s.overlap.text) }), h('p', { class: 'more' }, 'Practise on: ', pageLinks(s.overlap.go)));
    $$('section:not(.sec-ai)', read).forEach(el => { if (!$('.is-ai', el)) el.classList.add('sec-plain'); });
    if (s.quiz) read.append(h('section', { class: 'notes-quiz', 'aria-label': 'Practice questions' }, h('h3', {}, 'Practice'), h('ol', { class: 'qs' }, s.quiz.map((q, k) => blk(question(s, q, k), isAi(q)))),
      h('p', { class: 'quiz-foot' }, h('button', { type: 'button', class: 'btn btn--quiet', onclick: () => { delete answers[s.id]; store.set('answers', answers); renderNotes(); } }, 'Clear my answers on this page'))));
    if (s.recall) read.append(h('section', { class: 'notes-quiz', 'aria-label': 'Check yourself' }, h('h3', {}, 'Check yourself'),
      h('p', { class: 'recall-lead' }, 'Say the answer out loud before you open it.'),
      s.recall.map(r => h('details', { class: 'recall' }, h('summary', {}, bi(r.q[0], r.q[1], 'span')), bi(r.a[0], r.a[1])))));
    if (!s.quiz) { const box = h('input', { type: 'checkbox' }); box.checked = !!known[s.id]; box.addEventListener('change', () => { if (box.checked) known[s.id] = 1; else delete known[s.id]; store.set('known', known); });
      read.append(h('section', { class: 'sec-known' }, h('label', { class: 'ctl-check' }, box, h('span', {}, 'I can explain this page without the notes'), h('span', { class: 'zh', lang: 'zh-CN' }, '不看笔记也能讲清楚')))); }
    $('#notes-read').replaceChildren(read);
    $('#notes-prev').disabled = neighbour(-1) < 0; $('#notes-next').disabled = neighbour(1) < 0;
    renderDemo(); notes.scrollTop = 0; fitNotes(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNotes);
  }
  /* The demo steps next to the live figure, each with what there is to see in it (the talk track). */
  function renderDemo() {
    const s = L[cur], B = beatsOf(s), box = $('#notes-demo');
    if (!s.say) { box.replaceChildren(); return; }
    const text = bt ? B[bt - 1].say : s.say;
    fill(box,
      B.length ? h('div', { class: 'demo-steps', role: 'group', 'aria-label': 'Guided demo' }, h('button', { type: 'button', class: 'demo-b' + (bt ? '' : ' is-now'), onclick: () => show(cur) }, 'Start'),
        B.map((b, k) => h('button', { type: 'button', class: 'demo-b' + (bt === k + 1 ? ' is-now' : ''), title: b.t.replace(/\\[()]/g, ''), onclick: () => runBeat(k + 1) }, String(k + 1)))) : null,
      bt ? h('p', { class: 'demo-t', html: mathify(B[bt - 1].t) }) : null,
      h('p', { class: 'say', html: mathify(text) }),
      bt === 0 && s.minutes ? h('p', { class: 'mins' }, `In the talk: about ${s.minutes} ${s.minutes === 1 ? 'minute' : 'minutes'}` + (s.optional ? ', skipped in the short version.' : '.')) : null);
  }
  function record(s, k, right, extra) { (answers[s.id] = answers[s.id] || {})[k] = Object.assign({ right }, extra); store.set('answers', answers); }
  /* One practice question. onDone is called once the question has been answered or its solution shown. */
  function question(s, q, k, onDone) {
    const saved = (answers[s.id] || {})[k], done = right => { if (onDone) onDone(right); };
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
    const reveal = right => { fb.replaceChildren(h('p', { class: 'verdict ' + (right ? 'is-right' : 'is-wrong') }, right ? 'Correct.' : 'Not quite.'), bi(q.why[0], q.why[1])); };
    const li = h('li', { class: 'q' }, h('p', { class: 'q-text', html: mathify(q.q) }));
    if (q.type === 'num') {
      const input = h('input', { type: 'text', inputmode: 'decimal', class: 'q-input', 'aria-label': 'Your answer', autocomplete: 'off' });
      const checkIt = () => {
        const v = parseFloat(input.value.replace(',', '.').replace('\u2212', '-'));
        if (!isFinite(v)) { fb.replaceChildren(h('p', { class: 'verdict' }, 'Type a number, for example 0.25.')); return; }
        const right = Math.abs(v - q.answer) <= q.tol + 1e-12;
        record(s, k, right, { value: input.value });
        if (right) { reveal(true); done(true); } else fb.replaceChildren(h('p', { class: 'verdict is-wrong' }, 'Not yet. Try again, or show the solution.'));
      };
      input.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') checkIt(); });
      li.append(h('div', { class: 'q-num' }, input, h('button', { type: 'button', class: 'btn', onclick: checkIt }, 'Check'),
        h('button', { type: 'button', class: 'btn btn--quiet', onclick: () => { fb.replaceChildren(h('p', { class: 'verdict' }, 'Solution'), bi(q.why[0], q.why[1])); if (!((answers[s.id] || {})[k] || {}).right) record(s, k, false, { value: input.value }); done(false); } }, 'Show the solution')), fb);
      if (saved) { input.value = saved.value || ''; if (saved.right) reveal(true); }
    } else {
      const opts = q.type === 'tf' ? ['True', 'False'] : q.options, ans = q.type === 'tf' ? (q.answer ? 0 : 1) : q.answer;
      const list = h('div', { class: 'q-opts' + (q.type === 'tf' ? ' q-opts--tf' : '') });
      /* Options are shown in a fixed shuffled order (the same on every visit), unless they form a sequence. */
      const order = opts.map((_, j) => j);
      if (q.type === 'mc' && !q.keep) { const r = rng(Array.from(s.id).reduce((a, c) => a * 31 + c.charCodeAt(0), 7 + k * 101)); for (let i = order.length - 1; i > 0; i--) { const j = r.int(i + 1); [order[i], order[j]] = [order[j], order[i]]; } }
      const mark = choice => {
        Array.from(list.children).forEach(b => { const j = +b.dataset.j; b.disabled = true; b.classList.toggle('is-answer', j === ans); b.classList.toggle('is-miss', j === choice && j !== ans); });
        reveal(choice === ans);
      };
      order.forEach(j => list.append(h('button', { type: 'button', class: 'q-opt', 'data-j': j, html: mathify(opts[j]), onclick: () => { record(s, k, j === ans, { choice: j }); mark(j); done(j === ans); } })));
      li.append(list, fb);
      if (saved && saved.choice != null) mark(saved.choice);
    }
    return li;
  }
  function openNotes() {
    notesOpen = true; notes.hidden = false; document.body.classList.add('is-reading');
    $('#notes-fig').replaceChildren(visEl); renderNotes(); setHash(); refit();          /* the figure moves over with its state */
    $('#notes-close').focus({ preventScroll: true });
  }
  function closeNotes(quiet) {
    notesOpen = false; notes.hidden = true; document.body.classList.remove('is-reading');
    const sl = $('.slide'); if (sl && visEl) sl.append(visEl);
    if (!quiet) { setHash(); refit(); markBeats(); const b = $('.btn--notes'); if (b) b.focus({ preventScroll: true }); }
  }
  function setZh(on) { showZh = on; document.body.classList.toggle('no-zh', !on); $('#zh-toggle').checked = on; store.set('zh', on); }
  function setAiOnly(on) { aiOnly = on; notes.classList.toggle('only-ai', on && L !== TALK[1] && (L === TALK[0] || !!L[cur].mixed)); store.set('aiOnly', on); }
  function setShort(on) { short = on; store.set('short', on); $('#short-toggle').checked = on; document.body.classList.toggle('is-short', on); chrome(); if (indexOpen) renderIndex(); }
  function setDemos(on) { stepDemos = on; store.set('demos', on); $('#demo-toggle').checked = on; markBeats(); }

  /* ---------------------------------------------------------------- contents */
  function card(list, s, k) {
    const deep = list === TALK[1], done = deep ? !!known[s.id] : s.quiz && rightCount(s) === s.quiz.length;
    return h('li', {}, h('button', { type: 'button', class: 'ix' + (list === L && k === cur ? ' is-here' : ''), onclick: () => go(s.id) },
      h('span', { class: 'ix-no' }, String(k + 1)), h('span', { class: 'ix-title' }, s.title),
      h('span', { class: 'ix-meta' }, s.minutes ? h('span', {}, `${s.minutes} min`) : h('span', { class: 'ix-topic' }, s.short), s.optional ? h('span', { class: 'ix-opt' }, 'optional') : null,
        s.quiz ? h('span', { class: done ? 'ix-done' : '' }, `${rightCount(s)} of ${s.quiz.length} correct`) : deep ? h('span', { class: done ? 'ix-done' : '' }, done ? 'can explain it' : 'not ticked yet') : null,
        s.ai && list !== SIDE ? h('span', { class: 'ix-ai ix-ai--' + s.ai.level }, 'AI exam: ' + LEVEL[s.ai.level][2]) : null)));
  }
  function grouped(list, names) {
    const out = []; let g = null, ol = null;
    list.forEach((s, k) => { if (s.part !== g) { g = s.part; ol = h('ol', { class: 'ix-grid' }); out.push(h('h4', { class: 'ix-group' }, names[g]), ol); } ol.append(card(list, s, k)); });
    return out;
  }
  function renderIndex() {
    $$('.ix-tab').forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle('is-here', on); b.setAttribute('aria-selected', on); });
    const body = $('#index-body');
    if (tab === 'one' || tab === 'two') {
      const p = tab === 'one' ? 0 : 1, S = TALK[p], P = PARTS[p], full = mins(S), fast = mins(S.filter(s => !s.optional)), nOpt = S.filter(s => s.optional).length;
      fill(body,
        h('section', { class: 'index-part' }, h('p', { class: 'ix-lead' }, P.lead),
          h('p', {}, `About ${full} minutes. The short version leaves out ${nOpt === 1 ? 'the optional slide' : `the ${nOpt} optional slides`} and takes about ${fast}.`),
          h('p', {}, h('button', { type: 'button', class: 'btn btn--go', onclick: () => { last[p] = 0; toPart(p); } }, `Start part ${p + 1}`)),
          grouped(S, P.groups)),
        P.plan ? h('section', { class: 'index-part' }, h('h3', {}, P.plan.title), h('p', {}, P.plan.lead), h('p', { class: 'zh', lang: 'zh-CN' }, P.plan.leadZh),
          h('div', { class: 'tw' }, h('table', { class: 'ledger ledger--notes plan' }, h('thead', {}, h('tr', {}, P.plan.head.map(c => h('th', {}, c)))),
            h('tbody', {}, P.plan.rows.map(r => h('tr', {}, h('th', { scope: 'row' }, r.name), h('td', {}, r.go.map(id => h('button', { type: 'button', class: 'link', onclick: () => { go(id); openNotes(); } }, find(id)[0][find(id)[1]].title))), h('td', {}, r.doIt), h('td', {}, r.test))))))) : null);
    } else {
      /* the AI exam: side trails, mixed practice, and the 16 topics of the syllabus */
      const M = DECK.aiMap, WORD = { yes: 'covered', part: 'in part', no: 'not covered' };
      const jump = id => { const [list, k] = find(id); return h('button', { type: 'button', class: 'map-go', title: list[k].title, onclick: () => go(id) }, String(k + 1)); };
      const qs = pool.length, ok = pool.filter(it => status(it) === 'right').length;
      body.replaceChildren(
        h('section', { class: 'index-part' }, h('p', { class: 'ix-lead' }, 'Part 1 follows the optimization thread of the AI syllabus. These side trails cover the topics that the talk leaves out, each with a live figure, a study page and practice questions.'),
          h('p', {}, h('button', { type: 'button', class: 'btn btn--go', onclick: openDrill }, 'Mixed practice'), ` ${qs} exam questions, ${ok} correct so far.`),
          h('ol', { class: 'ix-grid' }, SIDE.map((s, k) => card(SIDE, s, k)))),
        h('section', { class: 'index-part index-map' }, h('h3', {}, 'Where each exam topic is'),
          h('p', {}, `Every one of the ${M.length - 1} topics has a page here. Use this deck as a second pass, not instead of the AI notes.`),
          h('div', { class: 'tw' }, h('table', { id: 'index-map', class: 'ledger ledger--notes' },
            h('thead', {}, h('tr', {}, ['', 'Syllabus topic', 'In part 1', 'Side trails', 'In the AI notes', 'In recalled papers'].map(c => h('th', {}, c)))),
            h('tbody', {}, M.map(r => h('tr', { class: 'map-' + r.cover },
              h('td', { class: 'num' }, r.n), h('th', { scope: 'row' }, r.topic),
              h('td', {}, h('span', { class: 'cover cover--' + r.cover }, WORD[r.cover]), r.slides.length ? h('span', { class: 'map-slides' }, r.slides.map(jump)) : null, r.note ? h('span', { class: 'map-note' }, r.note) : null),
              h('td', {}, (r.side || []).map(id => h('button', { type: 'button', class: 'link', onclick: () => go(id) }, find(id)[0][find(id)[1]].short))),
              h('td', {}, r.study), h('td', {}, r.recalled || ''))))))));
    }
  }
  function openIndex(t) { tab = typeof t === 'string' ? t : isDeep() ? 'two' : inTalk() ? 'one' : 'exam'; indexOpen = true; index.hidden = false; renderIndex(); index.scrollTop = 0; $('#index-close').focus({ preventScroll: true }); }
  function closeIndex() { indexOpen = false; index.hidden = true; }

  /* ---------------------------------------------------------------- mixed practice: AI exam questions from part 1 and the side trails */
  const pool = [];
  TALK[0].forEach(s => (s.quiz || []).forEach((q, k) => { if (q.ai) pool.push({ s, q, k }); }));
  SIDE.forEach(s => (s.quiz || []).forEach((q, k) => { if (!s.mixed || q.ai) pool.push({ s, q, k }); }));
  { const r = rng(Date.now() & 0xffffff); for (let i = pool.length - 1; i > 0; i--) { const j = r.int(i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; } }
  const status = it => { const a = (answers[it.s.id] || {})[it.k]; return a ? (a.right ? 'right' : 'wrong') : 'new'; };
  let drillNow = null;
  function drillNext() {
    /* unanswered questions first, then the ones answered wrongly; never the same one twice in a row */
    const rest = pool.filter(it => it !== drillNow), it = rest.find(x => status(x) === 'new') || rest.find(x => status(x) === 'wrong');
    drillNow = it || null; renderDrill();
  }
  function renderDrill() {
    const n = { right: 0, wrong: 0, new: 0 }; pool.forEach(it => n[status(it)]++);
    const body = $('#drill-body'), bar = `${pool.length} exam questions: ${n.right} correct, ${n.wrong} to repeat, ${n.new} not tried yet.`;
    if (!drillNow) {
      body.replaceChildren(h('p', { class: 'drill-bar' }, bar), h('p', { class: 'drill-end' }, n.wrong ? 'Only the question you just answered is left to repeat.' : 'You have answered every question correctly.'),
        h('p', {}, h('button', { type: 'button', class: 'btn', onclick: () => { pool.forEach(it => { if (answers[it.s.id]) delete answers[it.s.id][it.k]; }); store.set('answers', answers); drillNow = null; drillNext(); } }, 'Start again from zero')));
      return;
    }
    const it = drillNow; if (status(it) === 'wrong') { delete answers[it.s.id][it.k]; }        /* ask it afresh */
    const nextB = h('button', { type: 'button', class: 'btn btn--go', onclick: drillNext }, 'Next question');
    const li = question(it.s, it.q, it.k, () => { nextB.focus({ preventScroll: true }); });
    body.replaceChildren(h('p', { class: 'drill-bar' }, bar), h('ol', { class: 'qs qs--one' }, li),
      h('p', { class: 'drill-foot' }, nextB, h('button', { type: 'button', class: 'link', onclick: () => { go(it.s.id); openNotes(); } }, 'Open the page it comes from: ' + it.s.title)));
  }
  function openDrill() { closeIndex(); drillOpen = true; drill.hidden = false; if (!drillNow) drillNext(); else renderDrill(); $('#drill-close').focus({ preventScroll: true }); }
  function closeDrill() { drillOpen = false; drill.hidden = true; }

  /* ---------------------------------------------------------------- presenter window: script by demo step, clock for the current part, next slide */
  const presenter = (() => {
    let w = null, el = {}, timer = 0;
    const clocks = TALK.map(() => ({ elapsed: 0, since: 0 }));
    const C = () => clocks[lastPart], running = () => C().since > 0, now = () => C().elapsed + (running() ? Date.now() - C().since : 0);
    const clock = ms => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
    const start = () => { if (!running()) C().since = Date.now(); tick(); }, pause = () => { if (running()) { C().elapsed = now(); C().since = 0; } tick(); }, reset = () => { C().elapsed = 0; if (running()) C().since = Date.now(); tick(); };
    /* planned minute at which the current slide should end, counted from the start of this part */
    const due = () => mins(planned(TALK[lastPart].slice(0, last[lastPart] + 1)));
    function tick() {
      if (!w || w.closed) { clearInterval(timer); w = null; return; }
      const late = now() > due() * 60000;
      el.time.textContent = clock(now()); el.time.classList.toggle('is-late', late);
      el.plan.textContent = inTalk() ? `Leave this slide by ${due()}:00. Part ${lastPart + 1} ends at ${mins(planned(TALK[lastPart]))}:00.` : `The talk is waiting at part ${lastPart + 1}, slide ${last[lastPart] + 1}.`;
      el.run.textContent = running() ? 'Pause the clock' : now() ? 'Continue' : 'Start the clock';
    }
    function sync() {
      if (!w || w.closed) return;
      const s = L[cur], B = beatsOf(s), k = neighbour(1), next = k >= 0 ? L[k] : null;
      w.document.body.className = 'pv' + (isDeep() ? ' theme-sea' : '');
      if (inTalk() && (cur > 0 || bt > 0) && !running() && !C().elapsed) start();
      el.where.textContent = inTalk() ? `Part ${partNo(L) + 1}, slide ${cur + 1} of ${L.length}, about ${s.minutes} min${s.optional ? ', optional' : ''}` : 'Side trail, not part of the talk';
      el.title.innerHTML = s.title; el.kicker.innerHTML = mathify(s.kicker);
      el.script.replaceChildren(h('p', { class: 'pv-say' + (bt === 0 ? ' is-now' : ' is-done'), html: mathify(s.say || 'There is no talk track for a side trail.') }),
        ...B.map((b, j) => h('div', { class: 'pv-beat' + (bt === j + 1 ? ' is-now' : j + 1 < bt ? ' is-done' : '') }, h('p', { class: 'pv-cue' }, h('b', {}, String(j + 1)), h('span', { html: mathify(b.t) })), h('p', { class: 'pv-say', html: mathify(b.say) }))));
      if (bt === 0) el.script.parentNode.scrollTop = 0; else $('.is-now', el.script).scrollIntoView({ block: 'start' });
      el.next.innerHTML = bt < B.length && stepDemos ? 'demo ' + (bt + 1) + ', ' + mathify(B[bt].t) : next ? next.title : 'This is the last slide of the part.';
      el.prev.disabled = $('#prev').disabled; el.fwd.disabled = $('#next').disabled; el.short.input.checked = short;
      tick();
    }
    function open() {
      if (w && !w.closed) { w.focus(); return; }
      try { w = window.open('', 'dl-presenter', 'width=1100,height=760'); } catch (e) { w = null; }
      if (!w) { toast('The browser blocked the second window. Allow pop-ups for this page and press P again. The talk track is also on each study page, under the figure.'); return; }
      const d = w.document;
      d.open(); d.write('<!DOCTYPE html><html lang="en" class="pv-root"><head><meta charset="utf-8"><title>Presenter view</title></head><body class="pv"></body></html>'); d.close();
      $$('style').forEach(st => d.head.append(d.importNode(st, true)));
      el = { time: h('span', { class: 'pv-time' }), plan: h('p', { class: 'pv-plan' }), run: button('', () => running() ? pause() : start()), where: h('p', { class: 'pv-where' }), title: h('h1', {}), kicker: h('p', { class: 'pv-kicker' }), script: h('div', { class: 'pv-script' }), next: h('span', { class: 'pv-next' }),
        prev: button('Back', () => step(-1)), fwd: button('Next', () => step(1), true), short: check('Short version', short, setShort) };
      d.body.append(h('header', { class: 'pv-head' }, el.time, el.plan, el.run, button('Reset', reset), el.short),
        h('main', { class: 'pv-main' }, el.where, el.title, el.kicker, el.script),
        h('footer', { class: 'pv-foot' }, h('p', {}, 'Next: ', el.next), el.prev, el.fwd));
      w.addEventListener('keydown', ev => { if (navKey(ev)) ev.preventDefault(); });
      clearInterval(timer); timer = setInterval(tick, 500);
      window.addEventListener('pagehide', () => { if (w && !w.closed) w.close(); });
      sync();
    }
    return { open, sync };
  })();

  let toastT = 0;
  function toast(text) { const t = $('#toast'); t.textContent = text; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 9000); }

  /* ---------------------------------------------------------------- wiring */
  const on = (id, fn) => $(id).addEventListener('click', fn);
  on('#prev', () => step(-1)); on('#next', () => step(1));
  $$('.part-tab').forEach((b, p) => b.addEventListener('click', () => { if (partNo(L) === p) { if (notesOpen) closeNotes(true); show(0); } else toPart(p); }));
  on('#to-talk', () => toPart(lastPart));
  on('#open-index', openIndex); on('#index-close', closeIndex);
  $$('.ix-tab').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; renderIndex(); index.scrollTop = 0; }));
  on('#drill-close', closeDrill); on('#open-presenter', () => presenter.open());
  on('#notes-close', () => closeNotes()); on('#notes-prev', () => page(-1)); on('#notes-next', () => page(1));
  $('#zh-toggle').addEventListener('change', ev => setZh(ev.target.checked));
  $('#short-toggle').addEventListener('change', ev => setShort(ev.target.checked));
  $('#demo-toggle').addEventListener('change', ev => setDemos(ev.target.checked));
  on('#fullscreen', () => {
    try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
    catch (e) { /* full screen is not available here */ }
  });

  /* Keys that move the talk; shared with the presenter window. Returns true when the key was used. */
  function navKey(ev) {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return false;
    const tag = ev.target && ev.target.tagName, onButton = tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY', move = notesOpen ? page : step;
    switch (ev.key) {
      case 'ArrowRight': case 'PageDown': if (ev.shiftKey) page(1); else move(1); return true;
      case 'ArrowLeft': case 'PageUp': if (ev.shiftKey) page(-1); else move(-1); return true;
      case ' ': if (onButton || tag === 'INPUT' || notesOpen) return false; step(ev.shiftKey ? -1 : 1); return true;
      case 'Home': show(0); return true;
      case 'End': show(L.length - 1); return true;
      default: if (/^[1-9]$/.test(ev.key) && beatsOf(L[cur])[+ev.key - 1]) { runBeat(+ev.key); return true; } return false;
    }
  }
  document.addEventListener('keydown', ev => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const t = ev.target, tag = t && t.tagName, typing = (tag === 'INPUT' && t.type !== 'checkbox' && t.type !== 'radio') || tag === 'SELECT' || tag === 'TEXTAREA';
    if (ev.key === 'Escape') { if (drillOpen) closeDrill(); else if (indexOpen) closeIndex(); else if (notesOpen) closeNotes(); else if (!inTalk()) toPart(lastPart); return; }
    if (typing || indexOpen || drillOpen) return;
    if (tag === 'INPUT' && /^(Arrow|Home|End|Page)/.test(ev.key)) return;        /* arrows on a slider or a radio group belong to it */
    if (navKey(ev)) { ev.preventDefault(); return; }
    const onButton = tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY';
    switch (ev.key) {
      case 'Enter': if (onButton) return; if (!notesOpen) openNotes(); break;
      case 'r': case 'R': if (notesOpen) closeNotes(); else openNotes(); break;
      case 'g': case 'G': openIndex(); break;
      case 'q': case 'Q': openDrill(); break;
      case 'p': case 'P': presenter.open(); break;
      case 'f': case 'F': $('#fullscreen').click(); break;
      case 'c': case 'C': setZh(!showZh); break;
      default: return;
    }
    ev.preventDefault();
  });
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(refit, 120); });
  const parse = () => { const [id, mode] = location.hash.slice(1).split('/'); return [find(id), mode === 'study' || mode === 'review']; };
  window.addEventListener('hashchange', () => {
    const [f, study] = parse(); if (!f) return;
    closeIndex(); closeDrill();
    if (notesOpen && !study) { closeNotes(true); refit(); }
    if (f[0] !== L || f[1] !== cur) { use(f[0]); show(f[1], { keepHash: true }); }
    if (study && !notesOpen) openNotes();
  });

  setZh(showZh); $('#short-toggle').checked = short; $('#demo-toggle').checked = stepDemos; document.body.classList.toggle('is-short', short);
  /* Start on the page named in the address, or on the one the host page hands back after a reload. */
  const start = saved => {
    let [f, study] = parse();
    if (!f && saved && saved.slide) { f = find(saved.slide); study = !!saved.study; }
    if (f) L = f[0];
    buildTrail(); show(f ? f[1] : 0, { keepHash: true }); setAiOnly(aiOnly);
    if (study) openNotes();
  };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ slide: L[cur].id, study: notesOpen }));
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
  window.__deck = { show, go, step, runBeat, openNotes, closeNotes, openIndex, closeIndex, openDrill, closeDrill, presenter, setDemos, setShort, ids: ALL.map(s => s.id), beats: id => { const f = find(id); return beatsOf(f[0][f[1]]).length; }, state: () => ({ id: L[cur].id, beat: bt, part: partNo(L) }) };
})();
