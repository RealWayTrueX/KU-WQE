/* The deck itself: slide rendering, navigation, the review page, practice questions, the slide index,
   the presenter window and the mixed-practice page.
   There are two lists of pages: the talk (DECK.slides) and the side trails (DECK.side), which hold what is on the
   AI exam but not in the talk. Both use the same page layout; only one list is active at a time. */
(function () {
  const TALK = DECK.slides, SIDE = DECK.side || [], ALL = TALK.concat(SIDE);
  const $ = (q, r) => (r || document).querySelector(q);
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ku-wqe-opt-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ku-wqe-opt-' + k, JSON.stringify(v)); } catch (e) { /* storage may be unavailable; the deck works without it */ } }
  };
  let L = TALK, cur = 0, lastTalk = 0, notesOpen = false, indexOpen = false, drillOpen = false;
  let showZh = store.get('zh', true), aiOnly = store.get('aiOnly', false), answers = store.get('answers', {}), short = store.get('short', false);
  const seen = new Set(), resizers = [];
  Anim.instant = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || /[?&]instant\b/.test(location.search);

  const stage = $('#stage'), notes = $('#notes'), index = $('#index'), drill = $('#drill');
  const inTalk = () => L === TALK;
  const mins = list => list.reduce((a, s) => a + s.minutes, 0);
  const total = mins(TALK), core = mins(TALK.filter(s => !s.optional));
  const rightCount = s => { const a = answers[s.id] || {}; return Object.keys(a).filter(j => a[j].right).length; };

  /* ---------------------------------------------------------------- slide */
  function fitFormula(el) {
    let size = 1.32;
    el.style.fontSize = size + 'rem';
    while (el.scrollWidth > el.clientWidth + 1 && size > 0.8) { size -= 0.04; el.style.fontSize = size + 'rem'; }
  }
  function show(i, o) {
    cur = clamp(i, 0, L.length - 1); Anim.stop(); resizers.length = 0;
    if (inTalk()) lastTalk = cur;
    const s = L[cur];
    const formula = s.formula ? h('div', { class: 'formula', html: tex(s.formula, true) }) : null;
    const copy = h('div', { class: 'copy' },
      h('h1', { html: s.title }), h('p', { class: 'kicker', html: s.kicker }), formula,
      s.credit ? h('p', { class: 'credit' }, s.credit) : null,
      h('p', { class: 'cta' }, h('button', { type: 'button', class: 'btn btn--notes', onclick: () => openNotes() }, 'Review and practice'),
        inTalk() && cur === 0 ? h('button', { type: 'button', class: 'btn', onclick: () => step(1) }, 'Start the talk') : null));
    const vis = h('div', { class: 'vis' });
    stage.replaceChildren(h('section', { class: 'slide slide--' + s.vis, 'aria-label': `${inTalk() ? 'Slide' : 'Side trail'} ${cur + 1} of ${L.length}: ${s.title}` }, copy, vis));
    if (formula) { fitFormula(formula); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (formula.isConnected) fitFormula(formula); }); }   /* math fonts load on first use */
    VIS[s.vis](vis, { go, onResize: fn => resizers.push(fn), first: !seen.has(s.id) });
    seen.add(s.id);
    chrome();
    if (notesOpen) renderNotes();
    if (!(o && o.keepHash)) setHash();
    presenter.sync();
  }
  /* Switches to the list that holds the page and shows it. */
  function find(id) { const t = TALK.findIndex(s => s.id === id); if (t >= 0) return [TALK, t]; const k = SIDE.findIndex(s => s.id === id); return k >= 0 ? [SIDE, k] : null; }
  function use(list) { if (L !== list) { L = list; buildTrail(); setAiOnly(aiOnly); } }
  function go(id, o) { const f = find(id); if (!f) return; closeIndex(); closeDrill(); if (notesOpen && !(o && o.keepNotes)) closeNotes(true); use(f[0]); show(f[1], o); }
  /* The next page in a direction; the short version of the talk passes over the optional slides. */
  function neighbour(dir) {
    let k = cur + dir;
    if (inTalk() && short) while (k > 0 && k < L.length - 1 && L[k].optional) k += dir;
    return k >= 0 && k < L.length ? k : -1;
  }
  function step(dir) { const k = neighbour(dir); if (k >= 0) show(k); }
  function setHash() { try { history.replaceState(null, '', '#' + L[cur].id + (notesOpen ? '/review' : '')); } catch (e) { /* file:// in some browsers */ } }

  /* ---------------------------------------------------------------- top bar and trail */
  function chrome() {
    const s = L[cur];
    $('#bar-part').textContent = inTalk() ? DECK.parts[s.part] : 'Side trails: on the AI exam, not in the talk';
    $('#bar-count').textContent = `${cur + 1} / ${L.length}`;
    $('#to-talk').hidden = inTalk();
    document.body.classList.toggle('is-side', !inTalk());
    document.title = `${s.title} (${inTalk() ? '' : 'side trail '}${cur + 1}/${L.length})`;
    document.querySelectorAll('.way').forEach((el, k) => { el.classList.toggle('is-here', k === cur); el.classList.toggle('is-seen', seen.has(L[k].id) && k !== cur); if (k === cur) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); });
    $('#prev').disabled = neighbour(-1) < 0; $('#next').disabled = neighbour(1) < 0;
    document.querySelectorAll('.trail-part').forEach(el => el.classList.toggle('is-here', inTalk() && el.dataset.part === s.part));
  }
  const wayButton = (s, k, x, y, cls) => h('button', { type: 'button', class: 'way' + (cls || ''), style: `left:${x}%;top:${y}%`, title: `${k + 1}. ${s.title}`, 'aria-label': `${inTalk() ? 'Slide' : 'Side trail'} ${k + 1}: ${s.title}`, onclick: () => { if (notesOpen) closeNotes(true); show(k); } });
  function buildTrail() { if (inTalk()) buildProfile(); else buildSideTrail(); }
  function buildProfile() {
    /* The talk as an elevation profile: smooth while the problems are convex, rugged after the divide. */
    const S = TALK, N = S.length, firstRugged = S.findIndex(s => s.part === 'beyond');
    const X = k => 3 + k / (N - 1) * 94, Y = v => 88 - v * 74;
    const hgt = S.map((s, k) => s.height);
    let d = `M0 ${Y(hgt[0] + 0.03)}L${X(0)} ${Y(hgt[0])}`;
    for (let k = 1; k < firstRugged; k++) { const xm = (X(k - 1) + X(k)) / 2; d += `C${xm} ${Y(hgt[k - 1])} ${xm} ${Y(hgt[k])} ${X(k)} ${Y(hgt[k])}`; }
    const xd = (X(firstRugged - 1) + X(firstRugged)) / 2;
    d += `L${xd - 0.9} ${Y(0.50)}L${xd} ${Y(0.60)}L${xd + 0.8} ${Y(0.47)}L${X(firstRugged)} ${Y(hgt[firstRugged])}`;
    for (let k = firstRugged + 1; k < N; k++) { const a = X(k - 1), b = X(k), lo = Math.min(hgt[k - 1], hgt[k]), hi = Math.max(hgt[k - 1], hgt[k]); d += `L${a + (b - a) * 0.3} ${Y(lo - 0.035)}L${a + (b - a) * 0.58} ${Y(hi + 0.05)}L${a + (b - a) * 0.8} ${Y((lo + hi) / 2 - 0.02)}L${b} ${Y(hgt[k])}`; }
    d += `L100 ${Y(hgt[N - 1] + 0.04)}`;
    const svg = sv('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', class: 'trail-profile', 'aria-hidden': 'true' },
      sv('path', { d: d + 'L100 100L0 100Z', class: 'trail-fill' }), sv('path', { d, class: 'trail-line' }),
      sv('line', { x1: xd, x2: xd, y1: 4, y2: Y(0.60), class: 'trail-divide' }));
    const ways = h('div', { class: 'trail-ways' }, svg, h('span', { class: 'trail-divide-label', style: `left:${xd}%` }, 'the divide'));
    S.forEach((s, k) => ways.append(wayButton(s, k, X(k), Y(hgt[k]), s.optional ? ' way--optional' : '')));
    const parts = h('div', { class: 'trail-parts', 'aria-hidden': 'true' });
    let last = null;
    S.forEach((s, k) => { if (s.part !== last) { last = s.part; parts.append(h('span', { class: 'trail-part', 'data-part': s.part, style: `left:${X(k)}%` }, DECK.parts[s.part])); } });
    $('#trail-mid').replaceChildren(ways, parts);
  }
  function buildSideTrail() {
    /* Side trails are drawn as a dashed path with named stops. */
    const N = SIDE.length, X = k => 4.5 + k / Math.max(1, N - 1) * 91, Y = k => 46 + (k % 2 ? 9 : -9);
    let d = `M0 ${Y(1)}`; for (let k = 0; k < N; k++) { const x0 = k ? X(k - 1) : 0, xm = (x0 + X(k)) / 2; d += `C${xm} ${k ? Y(k - 1) : Y(1)} ${xm} ${Y(k)} ${X(k)} ${Y(k)}`; } d += `L100 ${Y(N)}`;
    const ways = h('div', { class: 'trail-ways' }, sv('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', class: 'trail-profile', 'aria-hidden': 'true' }, sv('path', { d, class: 'trail-line trail-line--side' })));
    SIDE.forEach((s, k) => ways.append(wayButton(s, k, X(k), Y(k))));
    const names = h('div', { class: 'trail-parts trail-parts--side', 'aria-hidden': 'true' }, SIDE.map((s, k) => h('span', { class: 'trail-name', style: `left:${X(k)}%` }, s.short)));
    $('#trail-mid').replaceChildren(ways, names);
  }

  /* ---------------------------------------------------------------- review page */
  const bi = (en, zh, tag) => h('div', { class: 'bi' }, h(tag || 'p', { class: 'en', html: mathify(en) }), zh ? h(tag || 'p', { class: 'zh', lang: 'zh-CN', html: mathify(zh) }) : null);
  const TABLE_TITLE = { divide: 'Who lives where', basin: 'Which method when' };
  /* Items that are examinable in the AI WQE carry a trailing 'ai' (pairs) or ai: true (objects).
     On a side trail everything is examinable, so nothing is marked there. */
  const isAi = x => Array.isArray(x) ? x[x.length - 1] === 'ai' : !!(x && x.ai);
  const blk = (el, on) => { el.classList.add('blk'); if (on && inTalk()) { el.classList.add('is-ai'); el.title = 'Examinable in the AI WQE'; } return el; };
  const LEVEL = {
    core: ['Core AI exam material', 'AI 必考重点', 'core'],
    part: ['Partly on the AI exam', '部分内容属于 AI 考点', 'partly'],
    background: ['Background for the AI exam, not examined directly', '背景知识，一般不直接考', 'background']
  };
  const pageLinks = ids => ids.map(id => { const [list, k] = find(id); return h('button', { type: 'button', class: 'link', onclick: () => go(id, { keepNotes: true }) }, (list === TALK ? `slide ${k + 1}, ` : '') + list[k].title); });

  function renderNotes() {
    const s = L[cur], body = $('#notes-body');
    $('#notes-title').textContent = s.title;
    $('#notes-where').textContent = inTalk() ? `Slide ${cur + 1} of ${L.length}, ${DECK.parts[s.part].toLowerCase()}` : `Side trail ${cur + 1} of ${L.length}, not part of the talk`;
    $('#notes-close').textContent = inTalk() ? 'Back to the slide' : 'Back to the figure';
    const read = h('article', { class: 'notes-read' });
    const sec = (title, ...kids) => { const el = h('section', {}, h('h3', { html: mathify(title) }), ...kids); read.append(el); return el; };
    /* what the AI exam asks about this slide, first */
    const lv = LEVEL[s.ai.level], only = h('input', { type: 'checkbox' }); only.checked = aiOnly;
    only.addEventListener('change', () => setAiOnly(only.checked));
    sec('In the AI exam',
      h('p', { class: 'ai-level ai-level--' + s.ai.level }, h('i', { class: 'ai-dot' }), lv[0], h('span', { class: 'zh', lang: 'zh-CN' }, lv[1])),
      h('p', { class: 'exam', html: 'In the AI notes: ' + mathify(s.ai.where) }),
      h('ul', { class: 'asks' }, s.ai.asks.map(a => h('li', {}, bi(a[0], a[1])))),
      s.ai.seen ? h('div', { class: 'seen' }, bi('Recalled papers. ' + s.ai.seen[0], s.ai.seen[1])) : null,
      [[TALK, 'In the talk: '], [SIDE, inTalk() ? 'Side trails for the exam: ' : 'Related side trails: ']].map(([list, label]) => { const ids = (s.more || []).filter(id => find(id)[0] === list); return ids.length ? h('p', { class: 'more' }, label, pageLinks(ids)) : null; }),
      inTalk() ? h('p', { class: 'ai-key' }, h('span', { class: 'ai-tag' }, 'AI'), ' marks what is examinable in the AI WQE. The rest belongs to the talk. ',
        h('label', { class: 'ctl-check' }, only, h('span', {}, 'Show only the marked items'))) : null).classList.add('sec-ai');
    sec('The idea', s.idea.map(p => blk(bi(p[0], p[1]), isAi(p))));
    if (s.formulas && s.formulas.length) sec('Formulas to know', s.formulas.map(f => blk(h('div', { class: 'fx' }, h('div', { class: 'fx-math', html: tex(f[0], true) }), bi(f[1], f[2])), isAi(f))));
    if (s.table) sec(s.table.title || TABLE_TITLE[s.id] || 'At a glance', blk(h('div', { class: 'tw' }, h('table', { class: 'ledger ledger--notes' },
      h('thead', {}, h('tr', {}, s.table.head.map(c => h('th', { html: mathify(c) })))),
      h('tbody', {}, s.table.rows.map(r => h('tr', {}, r.map((c, j) => h(j ? 'td' : 'th', { scope: j ? null : 'row', html: mathify(c) }))))))), isAi(s.table)));
    if (s.example) sec('Worked example: ' + s.example.title, blk(h('div', { class: 'eg' }, bi(s.example.en, s.example.zh)), isAi(s.example)));
    if (s.traps && s.traps.length) sec('Watch out', h('ul', { class: 'traps' }, s.traps.map(t => blk(h('li', {}, bi(t[0], t[1])), isAi(t)))));
    if (s.say) sec('What to say on this slide', h('p', { class: 'say', html: s.say }), h('p', { class: 'mins' }, `About ${s.minutes} ${s.minutes === 1 ? 'minute' : 'minutes'}` + (s.optional ? '. The short version of the talk skips this slide.' : '.')));
    read.querySelectorAll('section:not(.sec-ai)').forEach(el => { if (!el.querySelector('.is-ai')) el.classList.add('sec-plain'); });
    const quiz = h('aside', { class: 'notes-quiz', 'aria-label': 'Practice questions' }, h('h3', {}, 'Practice'), h('ol', { class: 'qs' }, s.quiz.map((q, k) => blk(question(s, q, k), isAi(q)))),
      h('p', { class: 'quiz-foot' }, h('button', { type: 'button', class: 'btn btn--quiet', onclick: () => { delete answers[s.id]; store.set('answers', answers); renderNotes(); } }, 'Clear my answers on this page')));
    body.replaceChildren(read, quiz);
    $('#notes-prev').disabled = neighbour(-1) < 0; $('#notes-next').disabled = neighbour(1) < 0;
    notes.scrollTop = 0;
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
  function openNotes() { notesOpen = true; notes.hidden = false; document.body.classList.add('is-reading'); renderNotes(); setHash(); $('#notes-close').focus({ preventScroll: true }); }
  function closeNotes(quiet) { notesOpen = false; notes.hidden = true; document.body.classList.remove('is-reading'); if (!quiet) { setHash(); const b = $('.btn--notes'); if (b) b.focus({ preventScroll: true }); resizers.forEach(fn => fn()); } }
  function setZh(on) { showZh = on; document.body.classList.toggle('no-zh', !on); $('#zh-toggle').checked = on; store.set('zh', on); }
  function setAiOnly(on) { aiOnly = on; notes.classList.toggle('only-ai', on && inTalk()); store.set('aiOnly', on); }
  function setShort(on) { short = on; store.set('short', on); $('#short-toggle').checked = on; document.body.classList.toggle('is-short', on); chrome(); presenter.sync(); }

  /* ---------------------------------------------------------------- index of slides */
  function card(list, s, k) {
    const right = rightCount(s);
    return h('li', {}, h('button', { type: 'button', class: 'ix' + (list === L && k === cur ? ' is-here' : ''), onclick: () => go(s.id) },
      h('span', { class: 'ix-no' }, String(k + 1)), h('span', { class: 'ix-title' }, s.title),
      h('span', { class: 'ix-meta' }, list === TALK ? h('span', {}, `${s.minutes} min`) : h('span', { class: 'ix-topic' }, s.short), s.optional ? h('span', { class: 'ix-opt' }, 'optional') : null,
        h('span', { class: right === s.quiz.length ? 'ix-done' : '' }, `${right} of ${s.quiz.length} correct`),
        list === TALK ? h('span', { class: 'ix-ai ix-ai--' + s.ai.level }, 'AI exam: ' + LEVEL[s.ai.level][2]) : null)));
  }
  function openIndex() {
    indexOpen = true; index.hidden = false;
    $('#index-grid').replaceChildren(...TALK.map((s, k) => card(TALK, s, k)));
    $('#index-side').replaceChildren(...SIDE.map((s, k) => card(SIDE, s, k)));
    const all = ALL.reduce((a, s) => a + s.quiz.length, 0), ok = ALL.reduce((a, s) => a + rightCount(s), 0);
    $('#index-time').textContent = `The full talk runs about ${total} minutes. The short version leaves out the ${TALK.filter(s => s.optional).length} optional slides and takes about ${core}. Practice so far: ${ok} of ${all} questions correct.`;
    /* the talk and the side trails against the 16 topics of the AI syllabus */
    const M = DECK.aiMap, cnt = k => M.filter(r => r.cover === k).length, WORD = { yes: 'covered', part: 'in part', no: 'not covered' };
    $('#index-map-lead').textContent = `The talk follows the optimization thread of the AI syllabus: of its ${M.length - 1} topics and the frontier supplement, ${cnt('yes')} are covered in the talk, ${cnt('part')} in part and ${cnt('no')} not at all. The side trails fill those gaps, so each of the ${M.length - 1} topics now has a page here; only parts of the supplement are left to the notes. Use this deck as a second pass, not instead of the AI notes.`;
    const jump = id => { const [list, k] = find(id); return h('button', { type: 'button', class: 'map-go', title: list[k].title, onclick: () => go(id) }, String(k + 1)); };
    $('#index-map').replaceChildren(
      h('thead', {}, h('tr', {}, ['', 'Syllabus topic', 'In the talk', 'Side trails', 'In the AI notes', 'In recalled papers'].map(c => h('th', {}, c)))),
      h('tbody', {}, M.map(r => h('tr', { class: 'map-' + r.cover },
        h('td', { class: 'num' }, r.n), h('th', { scope: 'row' }, r.topic),
        h('td', {}, h('span', { class: 'cover cover--' + r.cover }, WORD[r.cover]),
          r.slides.length ? h('span', { class: 'map-slides' }, r.slides.map(jump)) : null,
          r.note ? h('span', { class: 'map-note' }, r.note) : null),
        h('td', {}, (r.side || []).map(id => h('button', { type: 'button', class: 'link', onclick: () => go(id) }, find(id)[0][find(id)[1]].short))),
        h('td', {}, r.study), h('td', {}, r.recalled || '')))));
    $('#index-close').focus({ preventScroll: true });
  }
  function closeIndex() { indexOpen = false; index.hidden = true; }

  /* ---------------------------------------------------------------- mixed practice: AI exam questions from every page */
  const pool = []; ALL.forEach(s => s.quiz.forEach((q, k) => { if (SIDE.includes(s) || q.ai) pool.push({ s, q, k }); }));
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

  /* ---------------------------------------------------------------- presenter window: talk track, clock and next slide */
  const presenter = (() => {
    let w = null, el = {}, elapsed = 0, since = 0, timer = 0;
    const running = () => since > 0, now = () => elapsed + (running() ? Date.now() - since : 0);
    const clock = ms => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
    const start = () => { if (!running()) since = Date.now(); tick(); }, pause = () => { if (running()) { elapsed = now(); since = 0; } tick(); }, reset = () => { elapsed = 0; if (running()) since = Date.now(); tick(); };
    /* planned minute at which the current slide should end */
    const due = () => mins(TALK.slice(0, lastTalk + 1).filter(s => !(short && s.optional)));
    function tick() {
      if (!w || w.closed) { clearInterval(timer); w = null; return; }
      const late = now() > due() * 60000;
      el.time.textContent = clock(now()); el.time.classList.toggle('is-late', late);
      el.plan.textContent = inTalk() ? `Leave this slide by ${due()}:00. The ${short ? 'short version' : 'full talk'} ends at ${short ? core : total}:00.` : `The talk is waiting at slide ${lastTalk + 1}.`;
      el.run.textContent = running() ? 'Pause the clock' : now() ? 'Continue' : 'Start the clock';
    }
    function sync() {
      if (!w || w.closed) return;
      const s = L[cur], k = neighbour(1), next = k >= 0 ? L[k] : null;
      if (inTalk() && lastTalk > 0 && !running() && !elapsed) start();
      el.where.textContent = inTalk() ? `Slide ${cur + 1} of ${L.length}, about ${s.minutes} min${s.optional ? ', optional' : ''}` : 'Side trail, not part of the talk';
      el.title.innerHTML = s.title; el.kicker.innerHTML = s.kicker;
      el.say.innerHTML = s.say || 'There is no talk track for a side trail.';
      el.next.textContent = next ? next.title : 'This is the last slide.';
      el.prev.disabled = neighbour(-1) < 0; el.fwd.disabled = k < 0; el.short.input.checked = short;
      tick();
    }
    function open() {
      if (w && !w.closed) { w.focus(); return; }
      try { w = window.open('', 'downhill-presenter', 'width=1080,height=720'); } catch (e) { w = null; }
      if (!w) { toast('The browser blocked the second window. Allow pop-ups for this page and press P again. The talk track is also at the end of each review page.'); return; }
      const d = w.document;
      d.open(); d.write('<!DOCTYPE html><html lang="en" class="pv-root"><head><meta charset="utf-8"><title>Presenter view</title></head><body class="pv"></body></html>'); d.close();
      document.querySelectorAll('style').forEach(st => d.head.append(d.importNode(st, true)));
      el = { time: h('span', { class: 'pv-time' }), plan: h('p', { class: 'pv-plan' }), run: button('', () => running() ? pause() : start()), where: h('p', { class: 'pv-where' }), title: h('h1', {}), kicker: h('p', { class: 'pv-kicker' }), say: h('p', { class: 'pv-say' }), next: h('span', { class: 'pv-next' }),
        prev: button('Back', () => step(-1)), fwd: button('Next', () => step(1), true), short: check('Short version', short, setShort) };
      d.body.append(h('header', { class: 'pv-head' }, el.time, el.plan, el.run, button('Reset', reset), el.short),
        h('main', { class: 'pv-main' }, el.where, el.title, el.kicker, el.say),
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
  $('#prev').addEventListener('click', () => step(-1));
  $('#next').addEventListener('click', () => step(1));
  $('#bar-home').addEventListener('click', () => { if (notesOpen) closeNotes(true); use(TALK); show(0); });
  $('#to-talk').addEventListener('click', () => { if (notesOpen) closeNotes(true); use(TALK); show(lastTalk); });
  $('#open-index').addEventListener('click', openIndex);
  $('#index-close').addEventListener('click', closeIndex);
  $('#open-drill').addEventListener('click', openDrill);
  $('#drill-close').addEventListener('click', closeDrill);
  $('#open-presenter').addEventListener('click', () => presenter.open());
  $('#notes-close').addEventListener('click', () => closeNotes());
  $('#notes-prev').addEventListener('click', () => step(-1));
  $('#notes-next').addEventListener('click', () => step(1));
  $('#zh-toggle').addEventListener('change', ev => setZh(ev.target.checked));
  $('#short-toggle').addEventListener('change', ev => setShort(ev.target.checked));
  $('#fullscreen').addEventListener('click', () => {
    try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
    catch (e) { /* full screen is not available here */ }
  });

  /* Keys that move between pages; shared with the presenter window. Returns true when the key was used. */
  function navKey(ev) {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return false;
    const tag = ev.target && ev.target.tagName, onButton = tag === 'BUTTON' || tag === 'A';
    switch (ev.key) {
      case 'ArrowRight': case 'PageDown': step(1); return true;
      case 'ArrowLeft': case 'PageUp': step(-1); return true;
      case ' ': if (onButton || tag === 'INPUT' || notesOpen) return false; step(ev.shiftKey ? -1 : 1); return true;
      case 'Home': show(0); return true;
      case 'End': show(L.length - 1); return true;
      default: return false;
    }
  }
  document.addEventListener('keydown', ev => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const t = ev.target, tag = t && t.tagName, typing = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
    if (ev.key === 'Escape') { if (drillOpen) closeDrill(); else if (indexOpen) closeIndex(); else if (notesOpen) closeNotes(); else if (!inTalk()) $('#to-talk').click(); return; }
    if (typing || indexOpen || drillOpen) return;
    if (navKey(ev)) { ev.preventDefault(); return; }
    const onButton = tag === 'BUTTON' || tag === 'A';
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
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { resizers.forEach(fn => fn()); const f = $('.formula'); if (f) fitFormula(f); }, 120); });
  window.addEventListener('hashchange', () => {
    const [id, mode] = location.hash.slice(1).split('/'), f = find(id), review = mode === 'review';
    if (!f) return;
    closeIndex(); closeDrill();
    if (notesOpen && !review) { closeNotes(true); resizers.forEach(fn => fn()); }
    if (f[0] !== L || f[1] !== cur) { use(f[0]); show(f[1], { keepHash: true }); }
    if (review && !notesOpen) openNotes();
  });

  buildTrail(); setZh(showZh); setAiOnly(aiOnly); $('#short-toggle').checked = short; document.body.classList.toggle('is-short', short);
  /* Start on the slide named in the address, or on the one the host page hands back after a reload. */
  const start = saved => {
    const [id0, mode0] = location.hash.slice(1).split('/');
    let f = find(id0), review = mode0 === 'review';
    if (!f && saved && saved.slide) { f = find(saved.slide); review = !!saved.review; }
    if (f) use(f[0]);
    show(f ? f[1] : 0, { keepHash: true });
    if (review) openNotes();
  };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ slide: L[cur].id, review: notesOpen }));
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { resizers.forEach(fn => fn()); const f = $('.formula'); if (f) fitFormula(f); });
  window.__deck = { show, go, openNotes, closeNotes, openIndex, closeIndex, openDrill, closeDrill, presenter, count: TALK.length, side: SIDE.length, ids: ALL.map(s => s.id) };
})();
