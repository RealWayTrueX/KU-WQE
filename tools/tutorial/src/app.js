/* The deck itself: slide rendering, navigation, the review page, practice questions and the slide index. */
(function () {
  const S = DECK.slides, N = S.length;
  const $ = (q, r) => (r || document).querySelector(q);
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ku-wqe-opt-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ku-wqe-opt-' + k, JSON.stringify(v)); } catch (e) { /* storage may be unavailable; the deck works without it */ } }
  };
  let cur = 0, notesOpen = false, indexOpen = false;
  let showZh = store.get('zh', true), aiOnly = store.get('aiOnly', false), answers = store.get('answers', {});
  const seen = new Set(), resizers = [];
  Anim.instant = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || /[?&]instant\b/.test(location.search);

  const stage = $('#stage'), notes = $('#notes'), index = $('#index');
  const total = S.reduce((a, s) => a + s.minutes, 0), core = S.reduce((a, s) => a + (s.optional ? 0 : s.minutes), 0);

  /* ---------------------------------------------------------------- slide */
  function fitFormula(el) {
    let size = 1.32;
    el.style.fontSize = size + 'rem';
    while (el.scrollWidth > el.clientWidth + 1 && size > 0.8) { size -= 0.04; el.style.fontSize = size + 'rem'; }
  }
  function show(i, o) {
    cur = clamp(i, 0, N - 1); Anim.stop(); resizers.length = 0;
    const s = S[cur];
    const formula = s.formula ? h('div', { class: 'formula', html: tex(s.formula, true) }) : null;
    const copy = h('div', { class: 'copy' },
      h('h1', { html: s.title }), h('p', { class: 'kicker', html: s.kicker }), formula,
      s.credit ? h('p', { class: 'credit' }, s.credit) : null,
      h('p', { class: 'cta' }, h('button', { type: 'button', class: 'btn btn--notes', onclick: () => openNotes() }, 'Review and practice'),
        cur === 0 ? h('button', { type: 'button', class: 'btn', onclick: () => show(1) }, 'Start the talk') : null));
    const vis = h('div', { class: 'vis' });
    stage.replaceChildren(h('section', { class: 'slide slide--' + s.vis, 'aria-label': `Slide ${cur + 1} of ${N}: ${s.title}` }, copy, vis));
    if (formula) fitFormula(formula);
    VIS[s.vis](vis, { go, onResize: fn => resizers.push(fn), first: !seen.has(cur) });
    seen.add(cur);
    chrome();
    if (notesOpen) renderNotes();
    if (!(o && o.keepHash)) setHash();
  }
  function go(id) { const k = S.findIndex(s => s.id === id); if (k >= 0) { closeIndex(); if (notesOpen) closeNotes(true); show(k); } }
  function setHash() { try { history.replaceState(null, '', '#' + S[cur].id + (notesOpen ? '/review' : '')); } catch (e) { /* file:// in some browsers */ } }

  /* ---------------------------------------------------------------- top bar and trail */
  function chrome() {
    const s = S[cur];
    $('#bar-part').textContent = DECK.parts[s.part];
    $('#bar-count').textContent = `${cur + 1} / ${N}`;
    document.title = `${s.title} (${cur + 1}/${N})`;
    document.querySelectorAll('.way').forEach((el, k) => { el.classList.toggle('is-here', k === cur); el.classList.toggle('is-seen', seen.has(k) && k !== cur); if (k === cur) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); });
    $('#prev').disabled = cur === 0; $('#next').disabled = cur === N - 1;
    document.querySelectorAll('.trail-part').forEach(el => el.classList.toggle('is-here', el.dataset.part === s.part));
  }
  function buildTrail() {
    /* The talk as an elevation profile: smooth while the problems are convex, rugged after the divide. */
    const hgt = [0.93, 0.86, 0.78, 0.60, 0.48, 0.39, 0.33, 0.28, 0.245, 0.215, 0.195, 0.18, 0.36, 0.23, 0.31, 0.17, 0.215, 0.05];
    const firstRugged = S.findIndex(s => s.part === 'beyond');
    const X = k => 3 + k / (N - 1) * 94, Y = v => 88 - v * 74;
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
    S.forEach((s, k) => ways.append(h('button', { type: 'button', class: 'way' + (s.optional ? ' way--optional' : ''), style: `left:${X(k)}%;top:${Y(hgt[k])}%`, title: `${k + 1}. ${s.title}`, 'aria-label': `Slide ${k + 1}: ${s.title}`, onclick: () => { if (notesOpen) closeNotes(true); show(k); } })));
    const parts = h('div', { class: 'trail-parts', 'aria-hidden': 'true' });
    let last = null;
    S.forEach((s, k) => { if (s.part !== last) { last = s.part; parts.append(h('span', { class: 'trail-part', 'data-part': s.part, style: `left:${X(k)}%` }, DECK.parts[s.part])); } });
    $('#trail-mid').replaceChildren(ways, parts);
  }

  /* ---------------------------------------------------------------- review page */
  const bi = (en, zh, tag) => h('div', { class: 'bi' }, h(tag || 'p', { class: 'en', html: mathify(en) }), zh ? h(tag || 'p', { class: 'zh', lang: 'zh-CN', html: mathify(zh) }) : null);
  const TABLE_TITLE = { divide: 'Who lives where', basin: 'Which method when' };
  /* Items that are examinable in the AI WQE carry a trailing 'ai' (pairs) or ai: true (objects). */
  const isAi = x => Array.isArray(x) ? x[x.length - 1] === 'ai' : !!(x && x.ai);
  const blk = (el, on) => { el.classList.add('blk'); if (on) { el.classList.add('is-ai'); el.title = 'Examinable in the AI WQE'; } return el; };
  const LEVEL = {
    core: ['Core AI exam material', 'AI 必考重点', 'core'],
    part: ['Partly on the AI exam', '部分内容属于 AI 考点', 'partly'],
    background: ['Background for the AI exam, not examined directly', '背景知识，一般不直接考', 'background']
  };

  function renderNotes() {
    const s = S[cur], body = $('#notes-body');
    $('#notes-title').textContent = s.title;
    $('#notes-where').textContent = `Slide ${cur + 1} of ${N}, ${DECK.parts[s.part].toLowerCase()}`;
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
      h('p', { class: 'ai-key' }, h('span', { class: 'ai-tag' }, 'AI'), ' marks what is examinable in the AI WQE. The rest belongs to the talk. ',
        h('label', { class: 'ctl-check' }, only, h('span', {}, 'Show only the marked items')))).classList.add('sec-ai');
    sec('The idea', s.idea.map(p => blk(bi(p[0], p[1]), isAi(p))));
    if (s.formulas && s.formulas.length) sec('Formulas to know', s.formulas.map(f => blk(h('div', { class: 'fx' }, h('div', { class: 'fx-math', html: tex(f[0], true) }), bi(f[1], f[2])), isAi(f))));
    if (s.table) sec(TABLE_TITLE[s.id] || 'At a glance', blk(h('div', { class: 'tw' }, h('table', { class: 'ledger ledger--notes' },
      h('thead', {}, h('tr', {}, s.table.head.map(c => h('th', {}, c)))),
      h('tbody', {}, s.table.rows.map(r => h('tr', {}, r.map((c, j) => h(j ? 'td' : 'th', { scope: j ? null : 'row', html: mathify(c) }))))))), isAi(s.table)));
    if (s.example) sec('Worked example: ' + s.example.title, blk(h('div', { class: 'eg' }, bi(s.example.en, s.example.zh)), isAi(s.example)));
    if (s.traps && s.traps.length) sec('Watch out', h('ul', { class: 'traps' }, s.traps.map(t => blk(h('li', {}, bi(t[0], t[1])), isAi(t)))));
    sec('What to say on this slide', h('p', { class: 'say', html: s.say }), h('p', { class: 'mins' }, `About ${s.minutes} ${s.minutes === 1 ? 'minute' : 'minutes'}` + (s.optional ? '. Skip this slide for the short version of the talk.' : '.')));
    read.querySelectorAll('section:not(.sec-ai)').forEach(el => { if (!el.querySelector('.is-ai')) el.classList.add('sec-plain'); });
    const quiz = h('aside', { class: 'notes-quiz', 'aria-label': 'Practice questions' }, h('h3', {}, 'Practice'), h('ol', { class: 'qs' }, s.quiz.map((q, k) => blk(question(s, q, k), isAi(q)))),
      h('p', { class: 'quiz-foot' }, h('button', { type: 'button', class: 'btn btn--quiet', onclick: () => { delete answers[s.id]; store.set('answers', answers); renderNotes(); } }, 'Clear my answers on this slide')));
    body.replaceChildren(read, quiz);
    $('#notes-prev').disabled = cur === 0; $('#notes-next').disabled = cur === N - 1;
    notes.scrollTop = 0;
  }
  function record(s, k, right, extra) { (answers[s.id] = answers[s.id] || {})[k] = Object.assign({ right }, extra); store.set('answers', answers); }
  function question(s, q, k) {
    const saved = (answers[s.id] || {})[k];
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
        if (right) reveal(true); else fb.replaceChildren(h('p', { class: 'verdict is-wrong' }, 'Not yet. Try again, or show the solution.'));
      };
      input.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') checkIt(); });
      li.append(h('div', { class: 'q-num' }, input, h('button', { type: 'button', class: 'btn', onclick: checkIt }, 'Check'),
        h('button', { type: 'button', class: 'btn btn--quiet', onclick: () => { fb.replaceChildren(h('p', { class: 'verdict' }, 'Solution'), bi(q.why[0], q.why[1])); } }, 'Show the solution')), fb);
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
      order.forEach(j => list.append(h('button', { type: 'button', class: 'q-opt', 'data-j': j, html: mathify(opts[j]), onclick: () => { record(s, k, j === ans, { choice: j }); mark(j); } })));
      li.append(list, fb);
      if (saved) mark(saved.choice);
    }
    return li;
  }
  function openNotes() { notesOpen = true; notes.hidden = false; document.body.classList.add('is-reading'); renderNotes(); setHash(); $('#notes-close').focus({ preventScroll: true }); }
  function closeNotes(quiet) { notesOpen = false; notes.hidden = true; document.body.classList.remove('is-reading'); if (!quiet) { setHash(); const b = $('.btn--notes'); if (b) b.focus({ preventScroll: true }); resizers.forEach(fn => fn()); } }
  function setZh(on) { showZh = on; document.body.classList.toggle('no-zh', !on); $('#zh-toggle').checked = on; store.set('zh', on); }
  function setAiOnly(on) { aiOnly = on; notes.classList.toggle('only-ai', on); store.set('aiOnly', on); }

  /* ---------------------------------------------------------------- index of slides */
  function openIndex() {
    indexOpen = true; index.hidden = false;
    const grid = $('#index-grid'); grid.replaceChildren();
    S.forEach((s, k) => {
      const a = answers[s.id] || {}, right = Object.keys(a).filter(j => a[j].right).length;
      grid.append(h('li', {}, h('button', { type: 'button', class: 'ix' + (k === cur ? ' is-here' : ''), onclick: () => { closeIndex(); if (notesOpen) closeNotes(true); show(k); } },
        h('span', { class: 'ix-no' }, String(k + 1)), h('span', { class: 'ix-title' }, s.title),
        h('span', { class: 'ix-meta' }, h('span', {}, `${s.minutes} min`), s.optional ? h('span', { class: 'ix-opt' }, 'optional') : null, h('span', { class: right === s.quiz.length ? 'ix-done' : '' }, `${right} of ${s.quiz.length} correct`),
          h('span', { class: 'ix-ai ix-ai--' + s.ai.level }, 'AI exam: ' + LEVEL[s.ai.level][2])))));
    });
    /* the talk against the 16 topics of the AI syllabus */
    const M = DECK.aiMap, cnt = k => M.filter(r => r.cover === k).length, WORD = { yes: 'covered', part: 'in part', no: 'not covered' };
    $('#index-map-lead').textContent = `The talk follows the optimization thread of the AI syllabus. Of its ${M.length - 1} topics and the frontier supplement, ${cnt('yes')} are covered, ${cnt('part')} are covered in part and ${cnt('no')} are not in the talk at all. Naive Bayes, search, and agents and environments carried the most marks in the recalled papers, and none of them is here: study those from the AI notes.`;
    $('#index-map').replaceChildren(
      h('thead', {}, h('tr', {}, ['', 'Syllabus topic', 'In this talk', 'In the AI notes', 'In recalled papers'].map(c => h('th', {}, c)))),
      h('tbody', {}, M.map(r => h('tr', { class: 'map-' + r.cover },
        h('td', { class: 'num' }, r.n), h('th', { scope: 'row' }, r.topic),
        h('td', {}, h('span', { class: 'cover cover--' + r.cover }, WORD[r.cover]),
          r.slides.length ? h('span', { class: 'map-slides' }, r.slides.map(id => { const k = S.findIndex(x => x.id === id); return h('button', { type: 'button', class: 'map-go', title: S[k].title, onclick: () => go(id) }, String(k + 1)); })) : null,
          r.note ? h('span', { class: 'map-note' }, r.note) : null),
        h('td', {}, r.study), h('td', {}, r.recalled || '')))));
    $('#index-time').textContent = `The full talk runs about ${total} minutes. Skipping the ${S.filter(s => s.optional).length} optional slides brings it to about ${core}.`;
    $('#index-close').focus({ preventScroll: true });
  }
  function closeIndex() { indexOpen = false; index.hidden = true; }

  /* ---------------------------------------------------------------- wiring */
  $('#prev').addEventListener('click', () => show(cur - 1));
  $('#next').addEventListener('click', () => show(cur + 1));
  $('#bar-home').addEventListener('click', () => { if (notesOpen) closeNotes(true); show(0); });
  $('#open-index').addEventListener('click', openIndex);
  $('#index-close').addEventListener('click', closeIndex);
  $('#notes-close').addEventListener('click', () => closeNotes());
  $('#notes-prev').addEventListener('click', () => show(cur - 1));
  $('#notes-next').addEventListener('click', () => show(cur + 1));
  $('#zh-toggle').addEventListener('change', ev => setZh(ev.target.checked));
  $('#fullscreen').addEventListener('click', () => {
    try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
    catch (e) { /* full screen is not available here */ }
  });

  document.addEventListener('keydown', ev => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const t = ev.target, tag = t && t.tagName, typing = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
    if (ev.key === 'Escape') { if (indexOpen) closeIndex(); else if (notesOpen) closeNotes(); return; }
    if (typing) return;
    const onButton = tag === 'BUTTON' || tag === 'A';
    if (indexOpen) return;
    switch (ev.key) {
      case 'ArrowRight': case 'PageDown': show(cur + 1); break;
      case 'ArrowLeft': case 'PageUp': show(cur - 1); break;
      case ' ': if (onButton || notesOpen) return; show(cur + (ev.shiftKey ? -1 : 1)); break;
      case 'Home': show(0); break;
      case 'End': show(N - 1); break;
      case 'Enter': if (onButton) return; if (!notesOpen) openNotes(); break;
      case 'r': case 'R': if (notesOpen) closeNotes(); else openNotes(); break;
      case 'g': case 'G': openIndex(); break;
      case 'f': case 'F': $('#fullscreen').click(); break;
      case 'c': case 'C': setZh(!showZh); break;
      default: return;
    }
    ev.preventDefault();
  });
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { resizers.forEach(fn => fn()); const f = $('.formula'); if (f) fitFormula(f); }, 120); });
  window.addEventListener('hashchange', () => { const [id, mode] = location.hash.slice(1).split('/'); const k = S.findIndex(s => s.id === id); if (k >= 0 && k !== cur) show(k, { keepHash: true }); if (mode === 'review' && !notesOpen) openNotes(); });

  buildTrail(); setZh(showZh); setAiOnly(aiOnly);
  /* Start on the slide named in the address, or on the one the host page hands back after a reload. */
  const start = saved => {
    const [id0, mode0] = location.hash.slice(1).split('/');
    let k0 = S.findIndex(s => s.id === id0), review = mode0 === 'review';
    if (k0 < 0 && saved && saved.slide) { k0 = S.findIndex(s => s.id === saved.slide); review = !!saved.review; }
    show(k0 >= 0 ? k0 : 0, { keepHash: true });
    if (review) openNotes();
  };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ slide: S[cur].id, review: notesOpen }));
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { resizers.forEach(fn => fn()); const f = $('.formula'); if (f) fitFormula(f); });
  window.__deck = { show, openNotes, closeNotes, openIndex, closeIndex, count: N };
})();
