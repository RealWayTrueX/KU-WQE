/* The pages around the slides: the list of talks (home), the slides of one talk, its guide for the speaker, the background pages and the
   presenter window. One talk is open at a time; L is its list of slides. A slide has `beats`: steps that Next runs one by one before it
   turns the page. Addresses: #newton (a talk), #newton/root (a slide), #newton/root/study (its background page), #newton/guide. */
(function () {
  const TALKS = SERIES.talks;
  const $ = (q, r) => (r || document).querySelector(q), $$ = (q, r) => Array.from((r || document).querySelectorAll(q));
  const fill = (el, ...kids) => { el.replaceChildren(...kids.flat().filter(k => k != null && k !== false)); return el; };
  const store = {
    get(k, d) { try { const v = localStorage.getItem('opt-series-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('opt-series-' + k, JSON.stringify(v)); } catch (e) { /* the page works without storage */ } }
  };
  let T = null, L = [], cur = 0, bt = 0, fig = null, visEl = null;
  const last = {}, seen = new Set(), resizers = [];
  let homeOpen = false, notesOpen = false, guideOpen = false;
  let showZh = store.get('zh', true), short = store.get('short', false), stepDemos = store.get('demos', true);
  Anim.instant = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || /[?&]instant\b/.test(location.search);

  const stage = $('#stage'), notes = $('#notes'), guide = $('#guide'), home = $('#home');
  const track = t => SERIES.tracks[t.track], isSea = () => !!T && !homeOpen && track(T).theme === 'sea';
  const core = t => minutesOf(t.slides), full = t => minutesOf(t.slides, true);
  const mins = t => core(t) === full(t) ? `${core(t)} min` : `${core(t)} to ${full(t)} min`;
  const beatsOf = s => s.beats || [], KIND = { demo: 'live demo', book: 'on the board', grid: 'table', ask: 'question to the room', open: 'opening', close: 'closing', discuss: 'discussion' };
  const plain = s => s.replace(/\\\(|\\\)/g, '');

  /* ---------------------------------------------------------------- stage directions: the steps work the same controls as the reader */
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
    const b = beatsOf(L[cur])[k - 1]; if (!b) return;
    bt = k; Anim.stop(); b.do(hands(visEl), fig); markBeats();
  }
  function markBeats() {
    const n = beatsOf(L[cur]).length;
    $$('.beat').forEach(el => { const k = +el.dataset.k; el.classList.toggle('is-now', k === bt); el.classList.toggle('is-done', k < bt); if (k === bt) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); });
    const nx = neighbour(1);
    $('#next-sub').textContent = stepDemos && bt < n ? `step ${bt + 1} of ${n}` : nx >= 0 ? 'next slide' : 'end of the talk';
    $('#next').disabled = nx < 0 && !(stepDemos && bt < n);
    $('#prev').disabled = neighbour(-1) < 0 && bt === 0;
    if (notesOpen) renderDemo();
    presenter.sync();
  }
  const beatList = s => s.kind === 'demo' && beatsOf(s).length ? h('ol', { class: 'beats', 'aria-label': 'Steps of the demo' }, beatsOf(s).map((b, k) =>
    h('li', {}, h('button', { type: 'button', class: 'beat', 'data-k': k + 1, onclick: () => runBeat(k + 1) }, h('span', { class: 'beat-n' }, String(k + 1)), h('span', { class: 'beat-t', html: mathify(b.t) }))))) : null;

  /* ---------------------------------------------------------------- slide */
  function fitFormula(el) {
    let size = 1.32; el.style.fontSize = size + 'rem';
    while (el.scrollWidth > el.clientWidth + 1 && size > 0.8) { size -= 0.04; el.style.fontSize = size + 'rem'; }
  }
  function dress() { setTheme(isSea() ? 'sea' : 'land'); document.body.classList.toggle('theme-sea', isSea()); }
  const chapters = t => t.parts.map((name, p) => { const S = t.slides.filter(s => s.part === p); return { name, slides: S, core: minutesOf(S), full: minutesOf(S, true) }; });
  function planList(t) {
    return h('ol', { class: 'plan' }, chapters(t).slice(1, -1).map(c => h('li', {}, h('span', {}, c.name), h('span', { class: 'plan-min' }, `${short ? c.core : c.full} min`))));
  }
  function show(i, o) {
    cur = clamp(i, 0, L.length - 1); bt = 0; Anim.stop(); resizers.length = 0; dress(); last[T.id] = cur;
    const s = L[cur], opening = s.kind === 'open';
    const formula = s.formula ? h('div', { class: 'formula', html: tex(s.formula, true) }) : null;
    const copy = h('div', { class: 'copy' }, opening ? h('p', { class: 'talk-no' }, `Talk ${T.no}`) : null,
      h('h1', { html: mathify(s.title) }), s.kicker ? h('p', { class: 'kicker', html: mathify(s.kicker) }) : null, opening ? planList(T) : null, formula, beatList(s),
      s.credit ? h('p', { class: 'credit' }, s.credit) : null,
      h('p', { class: 'cta' }, opening ? h('button', { type: 'button', class: 'btn btn--go', onclick: () => step(1) }, 'Start') : null,
        opening ? h('button', { type: 'button', class: 'btn', onclick: () => openGuide() }, 'How to prepare') : null,
        s.page ? h('button', { type: 'button', class: 'btn btn--notes', title: 'Background, formulas and questions for this slide (R)', onclick: () => openNotes() }, 'Study this page') : null));
    visEl = h('div', { class: 'vis' });
    stage.replaceChildren(h('section', { class: `slide slide--${s.vis} slide--k-${s.kind}` + (beatsOf(s).length ? ' has-beats' : ''), 'aria-label': `Slide ${cur + 1} of ${L.length}: ${plain(s.title)}` }, copy, visEl));
    if (notesOpen) { if (s.page) $('#notes-fig').replaceChildren(visEl); else closeNotes(true); }
    if (formula) { fitFormula(formula); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (formula.isConnected) fitFormula(formula); }); }
    const key = T.id + '/' + s.id;
    fig = VIS[s.vis](visEl, { slide: s, go: () => {}, talk: id => openTalk(id, 0), run: runBeat, onResize: fn => resizers.push(fn), first: !seen.has(key), arg: s.visArg }) || null;
    if (s.init) s.init(hands(visEl), fig);
    if (!stepDemos && s.kind !== 'demo' && fig && fig.all) fig.all();
    seen.add(key);
    chrome();
    if (notesOpen) renderNotes();
    if (!(o && o.keepHash)) setHash();
  }
  const fitNotes = () => $$('#notes-read .fx-math').forEach(el => { el.style.fontSize = ''; const r = el.clientWidth / el.scrollWidth; if (r < 0.995) el.style.fontSize = 1.08 * Math.max(0.7, r * 0.98) + 'rem'; });
  const refit = () => { if (homeOpen) drawCoast(); resizers.forEach(fn => fn()); const f = $('.formula'); if (f) fitFormula(f); if (notesOpen) fitNotes(); };

  /* ---------------------------------------------------------------- moving about */
  /* The neighbouring slide; the short version of a talk passes over the optional slides. */
  function neighbour(dir) {
    let k = cur + dir;
    if (short) while (k > 0 && k < L.length - 1 && L[k].optional) k += dir;
    return k >= 0 && k < L.length ? k : -1;
  }
  function step(dir) {
    if (dir > 0 && stepDemos && bt < beatsOf(L[cur]).length) { runBeat(bt + 1); return; }
    if (dir < 0 && bt > 0) { show(cur); return; }          /* first press: back to the start of this slide */
    const k = neighbour(dir); if (k >= 0) show(k);
  }
  const page = dir => { const k = neighbour(dir); if (k >= 0) show(k); };
  /* on a background page, Next goes to the next slide that has one */
  function studyPage(dir) { let k = cur + dir; while (k >= 0 && k < L.length && !L[k].page) k += dir; if (k >= 0 && k < L.length) show(k); }
  function openTalk(id, slide, o) {
    const t = talkOf(id); if (!t) return false;
    if (notesOpen) closeNotes(true); closeGuide(); homeOpen = false; home.hidden = true; $('#app').hidden = false; document.body.classList.remove('at-home');
    T = t; L = t.slides; dress(); buildTrail(); show(slide == null ? last[id] || 0 : slide, o); return true;
  }
  function setHash() { try { history.replaceState(null, '', homeOpen || !T ? '#' : '#' + T.id + (guideOpen ? '/guide' : (cur || notesOpen ? '/' + L[cur].id : '') + (notesOpen ? '/study' : ''))); } catch (e) { /* file:// in some browsers */ } }

  /* ---------------------------------------------------------------- top bar and trail */
  function chrome() {
    const s = L[cur];
    fill($('#bar-talk'), h('b', {}, `Talk ${T.no}`), ' ' + T.title);
    $('#bar-part').textContent = T.parts[s.part];
    $('#bar-count').textContent = `${cur + 1} / ${L.length}`;
    document.title = `${plain(s.title)} (talk ${T.no}, ${cur + 1}/${L.length})`;
    $$('.way').forEach((el, k) => { el.classList.toggle('is-here', k === cur); el.classList.toggle('is-seen', seen.has(T.id + '/' + L[k].id) && k !== cur); if (k === cur) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); });
    $$('.trail-part').forEach(el => el.classList.toggle('is-here', +el.dataset.part === s.part));
    markBeats();
  }
  /* The slides of the talk as stops: on a slope that runs downhill on land, on an uneven sea bed under water. */
  function buildTrail() {
    const N = L.length, sea = track(T).theme === 'sea', X = k => 3 + k / (N - 1) * 94, r = rng(11 + T.no * 7), Y = v => sea ? 14 + v * 76 : 88 - v * 74;
    const hgt = L.map((s, k) => { const u = k / (N - 1); return sea ? 0.1 + 0.62 * Math.sin(Math.min(1, u * 1.25) * Math.PI / 2) - (u > 0.86 ? (u - 0.86) * 2.6 : 0) + r.range(-0.05, 0.05) : 0.84 - 0.6 * Math.pow(u, 0.75) + r.range(-0.03, 0.03); });
    let d;
    if (sea) { d = `M0 ${Y(Math.max(0, hgt[0] - 0.05))}L${X(0)} ${Y(hgt[0])}`; for (let k = 1; k < N; k++) { const a = X(k - 1), b = X(k); d += `L${a + (b - a) * 0.36} ${Y((hgt[k - 1] * 2 + hgt[k]) / 3 + r.range(0.03, 0.09))}L${a + (b - a) * 0.66} ${Y((hgt[k - 1] + 2 * hgt[k]) / 3 - r.range(0.03, 0.1))}L${b} ${Y(hgt[k])}`; } d += `L100 ${Y(hgt[N - 1] - 0.05)}`; }
    else { d = `M0 ${Y(hgt[0] + 0.03)}L${X(0)} ${Y(hgt[0])}`; for (let k = 1; k < N; k++) { const xm = (X(k - 1) + X(k)) / 2; d += `C${xm} ${Y(hgt[k - 1])} ${xm} ${Y(hgt[k])} ${X(k)} ${Y(hgt[k])}`; } d += `L100 ${Y(hgt[N - 1] - 0.03)}`; }
    const top = Y(0) - 8, svg = sv('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', class: 'trail-profile', 'aria-hidden': 'true' },
      sea ? sv('path', { d: d + `L100 ${top}L0 ${top}Z`, class: 'trail-water' }) : null, sv('path', { d: d + 'L100 100L0 100Z', class: 'trail-fill' }), sea ? sv('line', { x1: 0, x2: 100, y1: top, y2: top, class: 'trail-surface' }) : null, sv('path', { d, class: 'trail-line' }));
    const ways = h('div', { class: 'trail-ways' }, svg);
    L.forEach((s, k) => ways.append(h('button', { type: 'button', class: `way way--${s.kind}` + (s.optional ? ' way--optional' : ''), style: `left:${X(k)}%;top:${Y(hgt[k])}%`, title: `${k + 1}. ${plain(s.title)} (${KIND[s.kind]}${s.optional ? ', optional' : ''})`, 'aria-label': `Slide ${k + 1}: ${plain(s.title)}`, onclick: () => { if (notesOpen) closeNotes(true); show(k); } })));
    const at = T.parts.map((_, p) => X(L.findIndex(s => s.part === p))), names = h('div', { class: 'trail-parts', 'aria-hidden': 'true' }, T.parts.map((n, p) => h('span', { class: 'trail-part', 'data-part': p, style: p === T.parts.length - 1 ? 'right:0' : `left:${at[p]}%;max-width:${at[p + 1] - at[p] - 0.6}%` }, n)));
    $('#trail-mid').replaceChildren(ways, names);
  }

  /* ---------------------------------------------------------------- background page: text on the left, the slide's figure and script on the right */
  const bi = (en, zh, tag) => h('div', { class: 'bi' }, h(tag || 'p', { class: 'en', html: mathify(en) }), zh ? h(tag || 'p', { class: 'zh', lang: 'zh-CN', html: mathify(zh) }) : null);
  const reference = r => h('li', {}, h('p', { class: 'ref' }, r.who ? `${r.who} (${r.yr}). ` : null, h('cite', {}, r.t), r.who ? null : ` (${r.yr}). `, r.id ? h('a', { href: 'https:' + '//arxiv.org/abs/' + r.id, target: '_blank', rel: 'noopener' }, 'arXiv:' + r.id) : r.at ? h('span', {}, r.at) : null), r.why ? bi(r.why[0], r.why[1]) : null);
  function renderNotes() {
    const s = L[cur], p = libPage(s.page);
    $('#notes-title').innerHTML = mathify(p.title);
    $('#notes-where').textContent = `Background for slide ${cur + 1} of talk ${T.no}${plain(s.title) === plain(p.title) ? '' : ', “' + plain(s.title) + '”'}`;
    const read = h('article', { class: 'notes-read' });
    const sec = (title, ...kids) => { const el = h('section', {}, h('h3', { html: mathify(title) }), ...kids); read.append(el); return el; };
    sec('The idea, step by step', p.idea.map(q => bi(q[0], q[1])));
    if (p.formulas && p.formulas.length) sec('Formulas', p.formulas.map(f => h('div', { class: 'fx' }, h('div', { class: 'fx-math', html: tex(f[0], true) }), bi(f[1], f[2]))));
    if (p.table) sec(p.table.title || 'At a glance', h('div', { class: 'tw' }, h('table', { class: 'ledger ledger--notes' }, h('thead', {}, h('tr', {}, p.table.head.map(c => h('th', { html: mathify(c) })))), h('tbody', {}, p.table.rows.map(r => h('tr', {}, r.map((c, j) => h(j ? 'td' : 'th', { scope: j ? null : 'row', html: mathify(c) }))))))));
    if (p.example) sec('Worked example: ' + p.example.title, h('div', { class: 'eg' }, bi(p.example.en, p.example.zh)));
    if (p.traps && p.traps.length) sec('Watch out', h('ul', { class: 'traps' }, p.traps.map(t => h('li', {}, bi(t[0], t[1])))));
    if (p.open) sec('Settled, and still open', h('ul', { class: 'traps' }, p.open.map(t => h('li', {}, bi(t[0], t[1])))));
    if (p.data) sec('Where the figure comes from', bi(p.data[0], p.data[1]));
    if (p.read) sec('Read next', h('ol', { class: 'refs' }, p.read.map(reference)));
    if (p.quiz) read.append(h('section', { class: 'notes-quiz', 'aria-label': 'Questions' }, h('h3', {}, 'Test yourself'), h('ol', { class: 'qs' }, p.quiz.map((q, k) => question(p, q, k)))));
    if (p.recall) read.append(h('section', { class: 'notes-quiz', 'aria-label': 'Questions' }, h('h3', {}, 'Test yourself'), h('p', { class: 'recall-lead' }, 'Say the answer out loud before you open it.'), p.recall.map(openQuestion)));
    $('#notes-read').replaceChildren(read);
    const near = d => { let k = cur + d; while (k >= 0 && k < L.length && !L[k].page) k += d; return k >= 0 && k < L.length; };
    $('#notes-prev').disabled = !near(-1); $('#notes-next').disabled = !near(1);
    renderDemo(); notes.scrollTop = 0; fitNotes(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNotes);
  }
  const openQuestion = r => h('details', { class: 'recall' }, h('summary', {}, bi(r.q[0], r.q[1], 'span')), bi(r.a[0], r.a[1]));
  /* The steps next to the figure, each with its script. */
  function renderDemo() {
    const s = L[cur], B = beatsOf(s);
    fill($('#notes-demo'),
      B.length ? h('div', { class: 'demo-steps', role: 'group', 'aria-label': 'Steps' }, h('button', { type: 'button', class: 'demo-b' + (bt ? '' : ' is-now'), onclick: () => show(cur) }, 'Start'),
        B.map((b, k) => h('button', { type: 'button', class: 'demo-b' + (bt === k + 1 ? ' is-now' : ''), title: plain(b.t), onclick: () => runBeat(k + 1) }, String(k + 1)))) : null,
      bt ? h('p', { class: 'demo-t', html: mathify(B[bt - 1].t) }) : null, h('p', { class: 'say', html: mathify(bt ? B[bt - 1].say : s.say) }),
      bt === 0 ? h('p', { class: 'mins' }, `In the talk: about ${s.minutes} minutes${s.optional ? ', optional' : ''}.`) : null);
  }
  /* A practice question for the speaker. Nothing is stored. */
  function question(p, q, k) {
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' }), li = h('li', { class: 'q' }, h('p', { class: 'q-text', html: mathify(q.q) }));
    const reveal = right => fb.replaceChildren(h('p', { class: 'verdict' + (right == null ? '' : right ? ' is-right' : ' is-wrong') }, right == null ? 'Solution' : right ? 'Correct.' : 'Not quite.'), bi(q.why[0], q.why[1]));
    if (q.type === 'num') {
      const input = h('input', { type: 'text', inputmode: 'decimal', class: 'q-input', 'aria-label': 'Your answer', autocomplete: 'off' });
      const checkIt = () => { const v = parseFloat(input.value.replace(',', '.').replace('\u2212', '-')); if (!isFinite(v)) fb.replaceChildren(h('p', { class: 'verdict' }, 'Type a number, for example 0.25.')); else if (Math.abs(v - q.answer) <= q.tol + 1e-12) reveal(true); else fb.replaceChildren(h('p', { class: 'verdict is-wrong' }, 'Not yet. Try again, or show the solution.')); };
      input.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') checkIt(); });
      li.append(h('div', { class: 'q-num' }, input, h('button', { type: 'button', class: 'btn', onclick: checkIt }, 'Check'), h('button', { type: 'button', class: 'btn btn--quiet', onclick: () => reveal(null) }, 'Show the solution')), fb);
    } else {
      const opts = q.type === 'tf' ? ['True', 'False'] : q.options, ans = q.type === 'tf' ? (q.answer ? 0 : 1) : q.answer, order = q.type === 'tf' ? [0, 1] : optionOrder(p.id, k, q), list = h('div', { class: 'q-opts' + (q.type === 'tf' ? ' q-opts--tf' : '') });
      order.forEach(j => list.append(h('button', { type: 'button', class: 'q-opt', 'data-j': j, html: mathify(opts[j]), onclick: () => { Array.from(list.children).forEach(b => { const i = +b.dataset.j; b.disabled = true; b.classList.toggle('is-answer', i === ans); b.classList.toggle('is-miss', i === j && j !== ans); }); reveal(j === ans); } })));
      li.append(list, fb);
    }
    return li;
  }
  function openNotes() {
    if (!L[cur].page) return;
    notesOpen = true; notes.hidden = false; document.body.classList.add('is-reading');
    $('#notes-fig').replaceChildren(visEl); renderNotes(); setHash(); refit(); $('#notes-close').focus({ preventScroll: true });
  }
  function closeNotes(quiet) {
    if (!notesOpen) return;
    notesOpen = false; notes.hidden = true; document.body.classList.remove('is-reading');
    const sl = $('.slide'); if (sl && visEl) sl.append(visEl);
    if (!quiet) { setHash(); refit(); markBeats(); const b = $('.btn--notes'); if (b) b.focus({ preventScroll: true }); }
  }

  /* ---------------------------------------------------------------- guide for the speaker: the plan of the talk, how to prepare it, what people will ask */
  /* where a talk leads: what its closing slide names, and every later talk that builds on it */
  const leads = t => TALKS.filter(x => x !== t).map(x => { const said = t.next.find(n => n[0] === x.id); return said || (x.needs.some(n => n[0] === t.id) ? [x.id, x.question[0]] : null); }).filter(Boolean);
  const pagesOf = t => { const m = new Map(); t.slides.forEach((s, k) => { if (s.page) m.set(s.page, (m.get(s.page) || []).concat(k)); }); return [...m]; };
  const talkLink = (id, text) => { const t = talkOf(id); return h('li', {}, talkTag(t), h('div', {}, h('button', { type: 'button', class: 'link', onclick: () => homeOpen ? pick(id) : openTalk(id, 0) }, t.title), text ? h('p', { html: mathify(text) }) : null)); };
  function renderGuide() {
    const t = T, P = pagesOf(t), n = k => t.slides.filter(s => s.kind === k).length, opt = full(t) - core(t);
    $('#guide-title').textContent = `Talk ${t.no}: ${t.title}`;
    const slides = h('div', { class: 'gd-plan' }, h('h3', {}, 'The slides'),
      h('p', { class: 'gd-sum' }, `${core(t)} minutes, ${L[L.length - 1].minutes} of them for the discussion.` + (opt ? ` The slides marked optional add ${opt}.` : '')),
      chapters(t).map(c => h('section', {}, h('h4', {}, h('span', {}, c.name), h('span', {}, `${c.core === c.full ? c.core : c.core + ' to ' + c.full} min`)), h('ol', {}, c.slides.map(s => { const k = t.slides.indexOf(s); return h('li', {}, h('button', { type: 'button', class: 'gd-slide' + (k === cur ? ' is-here' : ''), onclick: () => { closeGuide(); show(k); } }, h('span', { class: `way-key way-key--${s.kind}` }), h('span', { class: 'gd-no' }, String(k + 1)), h('span', { class: 'gd-t', html: mathify(s.title === 'Ask the room' ? 'Ask the room: ' + (s.q ? s.q.q : s.oq.q[0]) : s.title) }), h('span', { class: 'gd-m' }, `${s.minutes} min${s.optional ? ', optional' : ''}`))); })))),
      h('ul', { class: 'gd-key' }, [['demo', 'live demo'], ['book', 'on the board'], ['grid', 'table'], ['ask', 'question to the room']].map(([k, w]) => h('li', {}, h('span', { class: `way-key way-key--${k}` }), w))));
    const work = [
      ['Read the background', `Every slide with a figure or a formula has a background page: the idea step by step, the formulas, a worked example and the usual mistakes. This talk uses ${P.length} of them.`, `先读背景页：有图或公式的幻灯片都配一页背景，包括思路、公式、算例和常见误区，中英对照。这一讲用到 ${P.length} 页。`,
        h('p', { class: 'gd-pages' }, P.map(([id, ks]) => h('button', { type: 'button', class: 'link', html: mathify(libPage(id).title), onclick: () => { closeGuide(); show(ks[0]); openNotes(); } })))],
      ['Play every demo, and guess first', `There ${n('demo') === 1 ? 'is one live demo' : `are ${n('demo')} live demos`}. Before each step, say what you expect to see. Then do the same with your audience.`, `把互动演示都跑一遍，每一步之前先猜结果；讲的时候也这样问听众。`],
      n('book') ? ['Do the board pages by hand', `Cover the formulas and write the next line yourself. Once you can do that for the ${n('book')} board pages, you no longer depend on the slides.`, `板书页要自己动手推：遮住公式，自己写出下一行。${n('book')} 页都能写出来，就不再依赖幻灯片。`] : null,
      ['Rehearse with the clock', `Press P for the presenter window. It has the script, the next step and the minute at which you should leave each slide. The main path takes about ${core(t)} minutes${opt ? `, and the short version, a setting at the top of this page, leaves out the optional slides` : ''}.`, `按 P 打开讲者窗口排练：里面有讲稿、下一步和每页该结束的时间。主线约 ${core(t)} 分钟${opt ? '，勾选页面顶部的 Short version 可以跳过可选页' : ''}。`],
      ['Make it yours', 'The script is a starting point. Replace examples by ones from your own work, and leave out what your audience knows.', '讲稿只是起点：可以换成自己研究里的例子，听众已经知道的就略过。']
    ].filter(Boolean);
    const traps = P.flatMap(([id]) => (libPage(id).traps || []).slice(0, 2)), qa = P.flatMap(([id]) => (libPage(id).recall || []).concat((libPage(id).quiz || []).filter(q => q.type === 'mc' && !/\d/.test(q.q)).slice(0, 1).map(q => ({ q: [q.q.replace(/ ____.*/, '')], a: q.why })).filter(q => /\?$/.test(q.q[0]))));
    const refs = []; t.read.concat(P.flatMap(([id]) => libPage(id).read || [])).forEach(r => { if (!refs.some(x => x.t === r.t)) refs.push(r); });
    fill($('#guide-body'), slides, h('div', { class: 'gd-prep notes-read' },
      h('section', {}, h('h3', {}, 'What this talk is about'), bi(t.about[0], t.about[1])),
      h('section', {}, h('h3', {}, 'How it connects'), t.needs.length ? h('div', { class: 'gd-links' }, h('p', {}, 'It builds on'), h('ul', { class: 'links' }, t.needs.map(([id, f]) => talkLink(id, f)))) : h('p', { class: 'en' }, 'It builds on none of the other talks.'),
        leads(t).length ? h('div', { class: 'gd-links' }, h('p', {}, 'It leads to'), h('ul', { class: 'links' }, leads(t).map(([id, f]) => talkLink(id, f)))) : null,
        bi('The opening slide repeats what is needed, so the talk can be given on its own.', '开场页会把要用到的结论重述一遍，所以这一讲可以单独讲。')),
      h('section', {}, h('h3', {}, 'How to prepare'), h('ol', { class: 'gd-work' }, work.map(([a, en, zh, more]) => h('li', {}, h('h4', {}, a), bi(en, zh), more || null)))),
      traps.length ? h('section', {}, h('h3', {}, 'Where people get stuck'), h('ul', { class: 'traps' }, traps.map(x => h('li', {}, bi(x[0], x[1]))))) : null,
      qa.length ? h('section', { class: 'notes-quiz' }, h('h3', {}, 'Questions you may get'), qa.map(openQuestion)) : null,
      refs.length ? h('section', {}, h('h3', {}, 'Read'), h('ol', { class: 'refs' }, refs.map(reference))) : null));
  }
  function openGuide() { if (!T) return; guideOpen = true; guide.hidden = false; renderGuide(); guide.scrollTop = 0; setHash(); $('#guide-close').focus({ preventScroll: true }); }
  function closeGuide() { if (!guideOpen) return; guideOpen = false; guide.hidden = true; setHash(); }

  /* ---------------------------------------------------------------- home: the list of talks, and where in training each one acts */
  let picked = null, loop = null, coast = null;
  THEMES.coast = { pal: THEMES.land.pal, line: ['rgba(60,72,60,.30)', 'rgba(60,72,60,.52)'], deepLine: null,
    ramp: [[0, [20, 72, 106]], [0.2, [58, 128, 160]], [0.38, [126, 188, 206]], [0.495, [190, 224, 230]], [0.505, [240, 230, 192]], [0.56, [208, 222, 184]], [0.72, [226, 224, 180]], [0.88, [232, 212, 164]], [1, [222, 190, 142]]] };
  /* a coast: land on the left, sea on the right */
  const COAST = [[0.9, -5.2, 0.9, 1.0], [1.2, -3.2, -1.0, 0.8], [0.7, -7.6, -0.8, 1.1], [0.8, -1.7, 1.1, 0.7], [-0.9, 2.2, 0.7, 0.9], [-1.1, 4.6, -0.8, 1.1], [-0.9, 7.2, 0.7, 1.2], [0.75, 3.4, -1.2, 0.5], [0.5, 6.0, 1.3, 0.45]];
  const fCoast = (x, y) => { let v = -1.5 * Math.tanh((x - 0.35 * Math.sin(1.6 * y) - 0.2 * Math.sin(3.7 * y + 1)) / 3.2); for (const [a, cx, cy, s] of COAST) v += a * Math.exp(-((x - cx) * (x - cx) + (y - cy) * (y - cy)) / (2 * s * s)); return v; };
  function drawCoast() {
    const cv = $('.hm-coast'); if (!cv) return;
    const keep = THEME, lv = []; for (let v = -2.8; v < 2.9; v += 0.28) lv.push(+v.toFixed(2));
    setTheme('coast'); coast = new Landscape(cv, { f: fCoast, view: [-8.4, 8.4, -1, 1], lo: -2.7, hi: 2.7, levels: lv, indexEvery: 5, fitView: (W, H) => { const w = 16.8, hh = w * H / W; return [-8.4, 8.4, -hh / 2, hh / 2]; } }); coast.clear(); setTheme(keep === 'coast' ? 'land' : keep);
  }
  const who = t => { const s = SCHEDULE[t.id] || {}; return s.done ? `given${s.date ? ' ' + s.date : ''}${s.speaker ? ', ' + s.speaker : ''}` : s.speaker ? s.speaker + (s.date ? ', ' + s.date : '') : s.date || ''; };
  function row(t) {
    const w = who(t), done = (SCHEDULE[t.id] || {}).done;
    return h('li', { class: 'tk-li' + (done ? ' is-done' : '') }, h('button', { type: 'button', class: 'tk', 'data-id': t.id, 'aria-pressed': 'false', onclick: () => pick(t.id, true), ondblclick: () => openTalk(t.id, 0), onmouseenter: () => loop.mark(t.id), onmouseleave: () => loop.mark(picked, linked(picked)) },
      h('span', { class: 'tk-no' }, String(t.no)), h('span', { class: 'tk-glyph' }, t.glyph()),
      h('span', { class: 'tk-main' }, h('span', { class: 'tk-title' }, t.title, h('span', { class: 'zh', lang: 'zh-CN' }, t.zh)), h('span', { class: 'tk-q', html: mathify(t.question[0]) })),
      h('span', { class: 'tk-meta' }, h('span', { class: 'tk-min' }, mins(t)), t.needs.length ? h('span', { class: 'tk-needs' }, 'builds on ' + t.needs.map(n => talkOf(n[0]).no).sort((a, b) => a - b).join(', ')) : null, w ? h('span', { class: 'tk-who' }, w) : null)));
  }
  const linked = id => { const t = talkOf(id); return t ? t.needs.concat(leads(t)).map(x => x[0]) : []; };
  function detail(t) {
    const n = k => t.slides.filter(s => s.kind === k).length, count = (k, one, many) => { const m = n(k); return m ? `${m} ${m === 1 ? one : many}` : null; };
    const copy = button('Copy the link', () => { const url = location.href.split('#')[0] + '#' + t.id, say = x => { copy.textContent = x; setTimeout(() => { copy.textContent = 'Copy the link'; }, 2200); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(() => say('Copied'), () => say('#' + t.id)); else say('#' + t.id); });
    return [h('p', { class: 'dt-no' }, `Talk ${t.no}, about ${SERIES.places[t.place].name}`), h('h2', {}, t.title, h('span', { class: 'zh', lang: 'zh-CN' }, t.zh)),
      h('p', { class: 'cta' }, h('button', { type: 'button', class: 'btn btn--go', onclick: () => openTalk(t.id, 0) }, 'Open the slides'), h('button', { type: 'button', class: 'btn', onclick: () => { openTalk(t.id, 0); openGuide(); } }, 'How to prepare'), copy),
      bi(t.about[0], t.about[1]),
      h('div', { class: 'dt-cols' },
        h('div', {}, h('h3', {}, `Plan, ${mins(t)}`), h('ol', { class: 'plan plan--dt' }, chapters(t).slice(1, -1).map(c => h('li', {}, h('span', {}, c.name), h('span', { class: 'plan-min' }, `${c.full} min`)))),
          h('p', { class: 'dt-what' }, 'You show ' + [count('demo', 'live demo', 'live demos'), count('book', 'derivation', 'derivations'), count('grid', 'table', 'tables'), count('ask', 'question to the room', 'questions to the room')].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.')),
        h('div', {}, h('h3', {}, 'Builds on'), t.needs.length ? h('ul', { class: 'links' }, t.needs.map(([id]) => talkLink(id))) : h('p', { class: 'dt-none' }, 'nothing before it'), h('h3', {}, 'Leads to'), leads(t).length ? h('ul', { class: 'links' }, leads(t).map(([id]) => talkLink(id))) : h('p', { class: 'dt-none' }, 'the end of a line'))) ];
  }
  /* On a wide screen the talk opens next to the list. On a phone it unfolds inside the list, and a second tap folds it up again. */
  const isNarrow = () => window.matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1)').matches;
  function pick(id, scroll) {
    const t = talkOf(id), box = $('.hm-detail'), li = $(`.tk[data-id="${id}"]`).parentNode, narrow = isNarrow();
    if (narrow && scroll && picked === id && box.childNodes.length) { picked = null; box.replaceChildren(); $$('.tk').forEach(b => { b.classList.remove('is-here'); b.setAttribute('aria-pressed', false); }); loop.mark(null, []); return; }
    picked = id;
    $$('.tk').forEach(b => { const on = b.dataset.id === id; b.classList.toggle('is-here', on); b.setAttribute('aria-pressed', on); });
    fill(box, detail(t)); box.classList.toggle('is-sea', track(t).theme === 'sea');
    if (narrow) li.append(box); else if (box.parentNode !== $('.hm-side')) $('.hm-side').append(box);
    if (scroll && narrow) li.scrollIntoView({ block: 'start' });
    loop.mark(id, linked(id));
  }
  function renderHome() {
    const lists = Object.entries(SERIES.tracks).map(([key, tr]) => { const S = TALKS.filter(t => t.track === key); return S.length ? h('section', { class: 'hm-track hm-track--' + tr.theme }, h('h2', {}, tr.name, h('span', { class: 'zh', lang: 'zh-CN' }, tr.zh)), h('ol', {}, S.map(row))) : null; });
    const map = h('div', { class: 'map map--plot map--bare' });
    fill(home, h('header', { class: 'hm-head' }, h('canvas', { class: 'hm-coast', 'aria-hidden': 'true' }), h('div', { class: 'hm-title' }, h('h1', {}, SERIES.title), bi(SERIES.lead[0], SERIES.lead[1]))),
      h('main', { class: 'hm-main' },
        h('div', { class: 'hm-list' }, lists),
        h('aside', { class: 'hm-side' }, h('figure', { class: 'hm-loop' }, map, h('figcaption', {}, bi('One training step. Every number is a talk, placed where it acts.', '训练网络的一步。每个编号是一讲，标在它起作用的位置。'))), h('div', { class: 'hm-detail', 'aria-live': 'polite' }))),
      h('footer', { class: 'hm-foot' }, settings('home'),
        h('p', {}, 'In a talk, the right arrow or a presentation remote runs the demos step by step and then turns the page. P opens the presenter window with script and clock, G the guide of the talk, R the background of a slide, and H comes back here.'),
        h('p', { class: 'zh', lang: 'zh-CN' }, '讲的时候按右方向键（或翻页笔）逐步播放，播完自动翻页。P 打开讲者窗口（讲稿和计时），G 看这一讲的备讲指南，R 看当前页的背景知识，H 回到这里。'),
        h('p', {}, 'The figures in the talks on deep networks show recorded runs of small networks. They explain mechanisms and do not rank methods for large models.')));
    dress(); loop = loopMap(map, { onpick: id => pick(id, true), onhover: id => loop.mark(id || picked, id ? [] : linked(picked)) });
    drawCoast();
    if (picked) pick(picked); else if (!isNarrow()) pick((TALKS.find(t => !(SCHEDULE[t.id] || {}).done) || TALKS[0]).id);
  }
  function openHome(o) {
    if (notesOpen) closeNotes(true); closeGuide(); Anim.stop();
    if (T) picked = T.id;
    homeOpen = true; home.hidden = false; $('#app').hidden = true; document.body.classList.add('at-home'); dress(); renderHome(); document.title = SERIES.title;
    if (!(o && o.keepHash)) setHash();
  }

  /* ---------------------------------------------------------------- settings, shown on the home page and in the guide */
  function setZh(on) { showZh = on; document.body.classList.toggle('no-zh', !on); store.set('zh', on); syncSettings(); }
  function setShort(on) { short = on; store.set('short', on); document.body.classList.toggle('is-short', on); syncSettings(); if (T && !homeOpen) { if (L[cur].kind === 'open' && !notesOpen) show(cur); else chrome(); } }
  function setDemos(on) { stepDemos = on; store.set('demos', on); syncSettings(); if (T && !homeOpen) show(cur); }
  const boxes = [];
  function settings(where) {
    const mk = (label, get, set, cls) => { const c = check(label, get(), set); if (cls) c.classList.add(cls); boxes.push([c.input, get]); return c; };
    return h('div', { class: 'settings settings--' + where }, mk('<span lang="zh-CN">中文注释</span>', () => showZh, setZh), mk('Short version: skip the optional slides', () => short, setShort), mk('Next runs the steps before it turns the page', () => stepDemos, setDemos));
  }
  const syncSettings = () => { for (let i = boxes.length - 1; i >= 0; i--) if (!boxes[i][0].isConnected && boxes[i][0].dataset.keep == null) boxes.splice(i, 1); boxes.forEach(([input, get]) => { input.checked = get(); }); };

  /* ---------------------------------------------------------------- presenter window: script by step, a clock for each talk, the next step */
  const presenter = (() => {
    let w = null, el = {}, timer = 0;
    const clocks = {}, C = () => clocks[T.id] || (clocks[T.id] = { elapsed: 0, since: 0 }), running = () => C().since > 0, now = () => C().elapsed + (running() ? Date.now() - C().since : 0);
    const clock = ms => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
    const start = () => { if (!running()) C().since = Date.now(); tick(); }, pause = () => { if (running()) { C().elapsed = now(); C().since = 0; } tick(); }, reset = () => { C().elapsed = 0; if (running()) C().since = Date.now(); tick(); };
    const due = () => L.slice(0, cur + 1).reduce((a, s) => a + (short && s.optional ? 0 : s.minutes), 0);
    function tick() {
      if (!w || w.closed) { clearInterval(timer); w = null; return; }
      if (!T) return;
      const late = now() > due() * 60000;
      el.time.textContent = clock(now()); el.time.classList.toggle('is-late', late);
      el.plan.textContent = homeOpen ? 'The list of talks is open.' : `Leave this slide by ${due()}:00. The talk ends at ${short ? core(T) : full(T)}:00.`;
      el.run.textContent = running() ? 'Pause the clock' : now() ? 'Continue' : 'Start the clock';
    }
    function sync() {
      if (!w || w.closed || !T) return;
      const s = L[cur], B = beatsOf(s), k = neighbour(1), next = k >= 0 ? L[k] : null;
      w.document.body.className = 'pv' + (isSea() ? ' theme-sea' : '');
      if ((cur > 0 || bt > 0) && !running() && !C().elapsed) start();
      el.where.textContent = `Talk ${T.no}, slide ${cur + 1} of ${L.length}, ${KIND[s.kind]}, about ${s.minutes} min${s.optional ? ', optional' : ''}`;
      el.title.innerHTML = mathify(s.title); el.kicker.innerHTML = mathify(s.kicker || (s.kind === 'ask' ? (s.q ? s.q.q : s.oq.q[0]) : ''));
      el.script.replaceChildren(h('p', { class: 'pv-say' + (bt === 0 ? ' is-now' : ' is-done'), html: mathify(s.say) }),
        ...B.map((b, j) => h('div', { class: 'pv-beat' + (bt === j + 1 ? ' is-now' : j + 1 < bt ? ' is-done' : '') }, h('p', { class: 'pv-cue' }, h('b', {}, String(j + 1)), h('span', { html: mathify(b.t) })), h('p', { class: 'pv-say', html: mathify(b.say) }))));
      if (bt === 0) el.script.parentNode.scrollTop = 0; else $('.is-now', el.script).scrollIntoView({ block: 'start' });
      el.next.innerHTML = bt < B.length && stepDemos ? 'step ' + (bt + 1) + ', ' + mathify(B[bt].t) : next ? mathify(next.title) : 'This is the last slide.';
      el.prev.disabled = $('#prev').disabled; el.fwd.disabled = $('#next').disabled;
      tick();
    }
    function open() {
      if (w && !w.closed) { w.focus(); return; }
      try { w = window.open('', 'series-presenter', 'width=1100,height=760'); } catch (e) { w = null; }
      if (!w) { toast('The browser blocked the second window. Allow pop-ups for this page and press P again. The script is also on the background page of each slide, under the figure.'); return; }
      const d = w.document;
      d.open(); d.write('<!DOCTYPE html><html lang="en" class="pv-root"><head><meta charset="utf-8"><title>Presenter window</title></head><body class="pv"></body></html>'); d.close();
      $$('style').forEach(st => d.head.append(d.importNode(st, true)));
      el = { time: h('span', { class: 'pv-time' }), plan: h('p', { class: 'pv-plan' }), run: button('', () => running() ? pause() : start()), where: h('p', { class: 'pv-where' }), title: h('h1', {}), kicker: h('p', { class: 'pv-kicker' }), script: h('div', { class: 'pv-script' }), next: h('span', { class: 'pv-next' }),
        prev: button('Back', () => step(-1)), fwd: button('Next', () => step(1), true) };
      d.body.append(h('header', { class: 'pv-head' }, el.time, el.plan, el.run, button('Reset', reset)), h('main', { class: 'pv-main' }, el.where, el.title, el.kicker, el.script), h('footer', { class: 'pv-foot' }, h('p', {}, 'Next: ', el.next), el.prev, el.fwd));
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
  on('#prev', () => step(-1)); on('#next', () => step(1)); on('#go-home', () => openHome()); on('#open-guide', openGuide); on('#guide-close', closeGuide); on('#guide-start', () => { closeGuide(); show(0); });
  on('#open-presenter', () => presenter.open()); on('#notes-close', () => closeNotes()); on('#notes-prev', () => studyPage(-1)); on('#notes-next', () => studyPage(1));
  $('#guide-settings').append(settings('guide')); boxes.forEach(b => { b[0].dataset.keep = 1; });
  on('#fullscreen', () => { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* full screen is not available here */ } });

  /* Keys that move the talk; shared with the presenter window. Returns true when the key was used. */
  function navKey(ev) {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || homeOpen || guideOpen) return false;
    const tag = ev.target && ev.target.tagName, onButton = tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY', move = notesOpen ? studyPage : step;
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
    if (ev.key === 'Escape') { if (guideOpen) closeGuide(); else if (notesOpen) closeNotes(); else if (!homeOpen) openHome(); return; }
    if (typing) return;
    if (ev.key === 'c' || ev.key === 'C') { setZh(!showZh); ev.preventDefault(); return; }
    if (homeOpen) return;
    if (ev.key === 'h' || ev.key === 'H') { openHome(); ev.preventDefault(); return; }
    if (ev.key === 'g' || ev.key === 'G') { if (guideOpen) closeGuide(); else openGuide(); ev.preventDefault(); return; }
    if (guideOpen || (tag === 'INPUT' && /^(Arrow|Home|End|Page)/.test(ev.key))) return;        /* arrows on a slider or a radio group belong to it */
    if (navKey(ev)) { ev.preventDefault(); return; }
    const onButton = tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY';
    switch (ev.key) {
      case 'Enter': if (onButton) return; if (!notesOpen) openNotes(); break;
      case 'r': case 'R': if (notesOpen) closeNotes(); else openNotes(); break;
      case 'p': case 'P': presenter.open(); break;
      case 'f': case 'F': $('#fullscreen').click(); break;
      default: return;
    }
    ev.preventDefault();
  });
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(refit, 120); });
  function route(o) {
    const [id, slide, mode] = location.hash.slice(1).split('/'), t = talkOf(id);
    if (!t) { openHome(o); return; }
    const k = t.slides.findIndex(s => s.id === slide);
    openTalk(id, k >= 0 ? k : 0, o);
    if (slide === 'guide') openGuide(); else if (mode === 'study') openNotes();
  }
  window.addEventListener('hashchange', () => route({ keepHash: true }));

  document.body.classList.toggle('no-zh', !showZh); document.body.classList.toggle('is-short', short);
  /* Start at the page named in the address, or at the one the host page hands back after a reload. */
  const begin = saved => { if (!location.hash.slice(1) && saved && saved.hash) { try { history.replaceState(null, '', saved.hash); } catch (e) { /* no matter */ } } route({ keepHash: true }); };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ hash: location.hash }));
  if (hot && hot.ready) hot.ready(begin); else begin((hot && hot.data) || {});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
  window.__series = { openTalk, openHome, openGuide, closeGuide, openNotes, closeNotes, show, step, runBeat, pick, setShort, setDemos, setZh, presenter,
    state: () => ({ talk: T && T.id, slide: T && L[cur].id, k: cur, beat: bt, home: homeOpen, notes: notesOpen, guide: guideOpen }), talks: () => TALKS.map(t => ({ id: t.id, slides: t.slides.map(s => ({ id: s.id, kind: s.kind, beats: beatsOf(s).length, page: s.page || null })) })) };
})();
