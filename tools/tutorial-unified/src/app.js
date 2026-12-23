/* Unified Optimization inside deep learning application:
   Fuses the 11-talk Seminar Series (45–60 min slices, interactive directory, speaker guide)
   with the full Two-Part Tutorial (Part 1 Convex ground, Part 2 Deep water, 18 AI WQE side trails,
   6-sitting study plan, AI syllabus map, and 133 mixed exam practice questions).

   Routes:
     # or #home                        Directory home (11 talks + training loop + full-deck strip)
     #<talkId>                         Seminar talk (e.g. #newton, #adam, #grokking)
     #<talkId>/<slideId>               Specific slide in a seminar talk
     #<talkId>/<slideId>/study         Background page of that slide
     #<talkId>/guide                   Speaker guide of that talk
     #deck/<slideId>                   Full two-part deck or AI side trail slide (e.g. #deck/newton, #deck/astar)
     #deck/<slideId>/study             Full study page with AI exam marks & persisted practice
     #deck/plan                        Contents scrolled to the 6-sitting self-study plan
     #deck/exam                        Contents on the AI exam & 18 side trails tab
     #deck/drill                       Mixed AI exam practice drill (133 questions)
*/
(function () {
  const TALKS = SERIES.talks;
  const PARTS = DECK.sessions, SIDE = DECK.side, DECK_TALK = PARTS.map(p => p.slides);
  const DECK_LISTS = DECK_TALK.concat([SIDE]), DECK_ALL = DECK_LISTS.flat();

  const $ = (q, r) => (r || document).querySelector(q);
  const $$ = (q, r) => Array.from((r || document).querySelectorAll(q));
  const fill = (el, ...kids) => { el.replaceChildren(...kids.flat().filter(k => k != null && k !== false)); return el; };

  /* Storage: unified namespace with seamless one-way fallback to existing ku-wqe-dl- progress */
  const store = {
    get(k, d, fallbackKey) {
      try {
        const v = localStorage.getItem('opt-unified-' + k);
        if (v != null) return JSON.parse(v);
        if (fallbackKey) {
          const old = localStorage.getItem(fallbackKey);
          if (old != null) return JSON.parse(old);
        }
        return d;
      } catch (e) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem('opt-unified-' + k, JSON.stringify(v)); } catch (e) { /* works without storage */ }
    }
  };

  /* ---------------------------------------------------------------- state */
  let mode = 'home';          /* 'home' | 'talk' | 'deck' */
  let T = null;               /* active seminar talk (or last visited talk) */
  let L = DECK_TALK[0];       /* active slide array */
  let cur = 0, bt = 0, fig = null, visEl = null;

  const lastTalk = {};        /* talk.id -> last slide index */
  const lastDeck = DECK_TALK.map(() => 0);
  let lastPart = 0;
  let lastResume = null;      /* { label, go() } for Home quick-resume pill */

  let notesOpen = false, guideOpen = false, indexOpen = false, drillOpen = false;
  let tab = 'series';
  let showZh = store.get('zh', true, 'ku-wqe-dl-zh');
  let short = store.get('short', false, 'ku-wqe-dl-short');
  let stepDemos = store.get('demos', true, 'ku-wqe-dl-demos');
  let aiOnly = store.get('aiOnly', false, 'ku-wqe-dl-aiOnly');
  let answers = store.get('answers', {}, 'ku-wqe-dl-answers');
  let known = store.get('known', {}, 'ku-wqe-dl-known');

  const seen = new Set(), resizers = [];
  Anim.instant = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || /[?&]instant\b/.test(location.search);

  const stage = $('#stage'), notes = $('#notes'), guide = $('#guide'), home = $('#home'), index = $('#index'), drill = $('#drill');

  /* ---------------------------------------------------------------- helpers */
  const track = t => SERIES.tracks[t.track];
  const partNo = list => DECK_TALK.indexOf(list);
  const inDeckTalk = () => mode === 'deck' && partNo(L) >= 0;
  const isSea = () => (mode === 'talk' && !!T && track(T).theme === 'sea') || (mode === 'deck' && partNo(L) === 1);
  const coreMin = t => minutesOf(t.slides), fullMin = t => minutesOf(t.slides, true);
  const minsRange = t => coreMin(t) === fullMin(t) ? `${coreMin(t)} min` : `${coreMin(t)} to ${fullMin(t)} min`;
  const listMins = list => list.reduce((a, s) => a + (s.minutes || 0), 0);
  const planned = list => list.filter(s => !(short && s.optional));
  const rightCount = s => { const a = answers[s.id] || {}; return Object.keys(a).filter(j => a[j].right).length; };
  const beatsOf = s => s.beats || [];
  const plain = s => String(s || '').replace(/\\\(|\\\)/g, '');
  const KIND = { demo: 'live demo', book: 'on the board', grid: 'table', ask: 'question to the room', open: 'opening', close: 'closing', discuss: 'discussion' };
  const bi = (en, zh, tag) => h('div', { class: 'bi' }, h(tag || 'p', { class: 'en', html: mathify(en) }), zh ? h(tag || 'p', { class: 'zh', lang: 'zh-CN', html: mathify(zh) }) : null);
  const reference = r => h('li', {}, h('p', { class: 'ref' }, r.who ? `${r.who} (${r.yr}). ` : null, h('cite', {}, r.t), r.who ? null : ` (${r.yr}). `, r.id ? h('a', { href: 'https:' + '//arxiv.org/abs/' + r.id, target: '_blank', rel: 'noopener' }, 'arXiv:' + r.id) : r.at ? h('span', {}, r.at) : null), r.why ? bi(r.why[0], r.why[1]) : null);

  function findDeck(id) {
    for (const list of DECK_LISTS) {
      const k = list.findIndex(s => s.id === id);
      if (k >= 0) return [list, k];
    }
    return null;
  }

  /* Cross-mapping between Full Deck slides and the 11 Seminar Talks */
  const pageToTalks = new Map();
  TALKS.forEach(t => {
    const byPage = new Map();
    t.slides.forEach((s, k) => {
      if (!s.page) return;
      /* Prefer exact slide id match, then live demo slide, when a talk reuses a background page */
      const prev = byPage.get(s.page);
      const score = x => (x.id === s.page ? 2 : 0) + (x.kind === 'demo' ? 1 : 0);
      if (!prev || score(s) > score(prev.slide)) {
        byPage.set(s.page, { talk: t, slideIndex: k, slide: s });
      }
    });
    byPage.forEach((entry, pid) => {
      if (!pageToTalks.has(pid)) pageToTalks.set(pid, []);
      pageToTalks.get(pid).push(entry);
    });
  });
  const talksForPage = pageId => pageToTalks.get(pageId) || [];

  function deckTargetForTalk(t, slide) {
    if (slide && slide.page && findDeck(slide.page)) return slide.page;
    for (const s of t.slides) if (s.kind === 'demo' && s.page && findDeck(s.page)) return s.page;
    for (const s of t.slides) if (s.page && findDeck(s.page)) return s.page;
    return t.track === 'deep' ? DECK_TALK[1][0].id : DECK_TALK[0][0].id;
  }

  /* ---------------------------------------------------------------- stage directions (demo steps) */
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
    if (mode === 'home') return;
    const b = beatsOf(L[cur])[k - 1]; if (!b) return;
    bt = k; Anim.stop(); b.do(hands(visEl), fig); markBeats();
  }
  function markBeats() {
    if (mode === 'home') return;
    const n = beatsOf(L[cur]).length;
    $$('.beat').forEach(el => {
      const k = +el.dataset.k;
      el.classList.toggle('is-now', k === bt);
      el.classList.toggle('is-done', k < bt);
      if (k === bt) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
    });
    const nx = neighbour(1);
    const stepWord = mode === 'talk' ? 'step' : 'demo';
    const nextWord = mode === 'talk' ? 'next slide' : 'next page';
    const endWord = mode === 'talk' ? 'end of the talk' : 'end of this part';
    $('#next-sub').textContent = stepDemos && bt < n ? `${stepWord} ${bt + 1} of ${n}` : nx >= 0 ? nextWord : endWord;
    $('#next').disabled = nx < 0 && !(stepDemos && bt < n);
    $('#prev').disabled = neighbour(-1) < 0 && bt === 0;
    if (notesOpen) renderDemo();
    presenter.sync();
  }
  const beatList = s => {
    const showBeats = mode === 'talk' ? (s.kind === 'demo' && beatsOf(s).length) : beatsOf(s).length;
    return showBeats ? h('ol', { class: 'beats', 'aria-label': 'Steps of the demo' }, beatsOf(s).map((b, k) =>
      h('li', {}, h('button', { type: 'button', class: 'beat', 'data-k': k + 1, onclick: () => runBeat(k + 1) },
        h('span', { class: 'beat-n' }, String(k + 1)), h('span', { class: 'beat-t', html: mathify(b.t) }))))) : null;
  };

  /* ---------------------------------------------------------------- theme & slide rendering */
  function fitFormula(el) {
    let size = 1.32; el.style.fontSize = size + 'rem';
    while (el.scrollWidth > el.clientWidth + 1 && size > 0.8) { size -= 0.04; el.style.fontSize = size + 'rem'; }
  }
  function dress() {
    const sea = isSea();
    setTheme(sea ? 'sea' : 'land');
    document.body.classList.toggle('theme-sea', sea);
    document.body.classList.toggle('at-home', mode === 'home');
    document.body.classList.toggle('mode-talk', mode === 'talk');
    document.body.classList.toggle('mode-deck', mode === 'deck');
    if (mode !== 'deck') document.body.classList.remove('is-side');
  }

  const chapters = t => t.parts.map((name, p) => {
    const S = t.slides.filter(s => s.part === p);
    return { name, slides: S, core: minutesOf(S), full: minutesOf(S, true) };
  });
  function planList(t) {
    return h('ol', { class: 'plan' }, chapters(t).slice(1, -1).map(c =>
      h('li', {}, h('span', {}, c.name), h('span', { class: 'plan-min' }, `${short ? c.core : c.full} min`))));
  }

  function show(i, o) {
    cur = clamp(i, 0, L.length - 1); bt = 0; Anim.stop(); resizers.length = 0; dress();
    const s = L[cur];
    if (mode === 'talk') {
      lastTalk[T.id] = cur;
      lastResume = { label: `Talk ${T.no} (${cur + 1}/${L.length})`, go: () => openTalk(T.id, cur, { push: true }) };
      const opening = s.kind === 'open';
      const formula = s.formula ? h('div', { class: 'formula', html: tex(s.formula, true) }) : null;
      const copy = h('div', { class: 'copy' },
        opening ? h('p', { class: 'talk-no' }, `Talk ${T.no}`) : null,
        h('h1', { html: mathify(s.title) }),
        s.kicker ? h('p', { class: 'kicker', html: mathify(s.kicker) }) : null,
        opening ? planList(T) : null,
        formula, beatList(s),
        s.credit ? h('p', { class: 'credit' }, s.credit) : null,
        h('p', { class: 'cta' },
          opening ? h('button', { type: 'button', class: 'btn btn--go', onclick: () => step(1) }, 'Start') : null,
          opening ? h('button', { type: 'button', class: 'btn', onclick: () => openGuide() }, 'How to prepare') : null,
          s.page ? h('button', { type: 'button', class: 'btn btn--notes', title: 'Background, formulas and questions for this slide (R)', onclick: () => openNotes() }, 'Study this page') : null));
      visEl = h('div', { class: 'vis' });
      stage.replaceChildren(h('section', { class: `slide slide--${s.vis} slide--k-${s.kind}` + (beatsOf(s).length ? ' has-beats' : ''), 'aria-label': `Slide ${cur + 1} of ${L.length}: ${plain(s.title)}` }, copy, visEl));
      if (notesOpen) { if (s.page) $('#notes-fig').replaceChildren(visEl); else closeNotes(true); }
      if (formula) { fitFormula(formula); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (formula.isConnected) fitFormula(formula); }); }
      const key = 'talk:' + T.id + '/' + s.id;
      fig = VIS[s.vis](visEl, {
        slide: s,
        go: id => { const k = L.findIndex(x => x.id === id || x.page === id); if (k >= 0) show(k); else openDeckSlide(id, { push: true }); },
        talk: id => openTalk(id, 0, { push: true }),
        run: runBeat,
        onResize: fn => resizers.push(fn),
        first: !seen.has(key),
        arg: s.visArg
      }) || null;
      if (s.init) s.init(hands(visEl), fig);
      if (!stepDemos && s.kind !== 'demo' && fig && fig.all) fig.all();
      seen.add(key);
    } else {
      const p = partNo(L);
      if (p >= 0) { lastDeck[p] = cur; lastPart = p; }
      lastResume = {
        label: p >= 0 ? `Part ${p + 1} · ${plain(s.title)}` : `Side trail · ${s.short || plain(s.title)}`,
        go: () => openDeckSlide(s.id, { push: true })
      };
      const formula = s.formula ? h('div', { class: 'formula', html: tex(s.formula, true) }) : null;
      const copy = h('div', { class: 'copy' },
        h('h1', { html: mathify(s.title) }),
        h('p', { class: 'kicker', html: mathify(s.kicker) }),
        formula, beatList(s),
        s.credit ? h('p', { class: 'credit' }, s.credit) : null,
        h('p', { class: 'cta' },
          inDeckTalk() && cur === 0 ? h('button', { type: 'button', class: 'btn btn--go', onclick: () => step(1) }, 'Start part ' + (p + 1)) : null,
          h('button', { type: 'button', class: 'btn btn--notes', title: 'Notes, formulas and questions for this page (R)', onclick: () => openNotes() }, 'Study this page'),
          (s.links || []).map(([label, id]) => h('button', { type: 'button', class: 'btn', onclick: () => openDeckSlide(id) }, label))));
      visEl = h('div', { class: 'vis' });
      stage.replaceChildren(h('section', { class: 'slide slide--' + s.vis + (beatsOf(s).length ? ' has-beats' : ''), 'aria-label': `${inDeckTalk() ? 'Slide' : 'Side trail'} ${cur + 1} of ${L.length}: ${plain(s.title)}` }, copy, visEl));
      if (notesOpen) $('#notes-fig').replaceChildren(visEl);
      if (formula) { fitFormula(formula); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (formula.isConnected) fitFormula(formula); }); }
      const key = 'deck:' + s.id;
      fig = VIS[s.vis](visEl, {
        go: id => openDeckSlide(id),
        talk: id => openTalk(id, 0, { push: true }),
        onResize: fn => resizers.push(fn),
        first: !seen.has(key),
        arg: s.visArg
      }) || null;
      seen.add(key);
    }
    chrome();
    if (notesOpen) renderNotes();
    if (!(o && o.keepHash)) setHash(!!(o && o.push));
  }

  const fitNotes = () => $$('#notes-read .fx-math').forEach(el => { el.style.fontSize = ''; const r = el.clientWidth / el.scrollWidth; if (r < 0.995) el.style.fontSize = 1.08 * Math.max(0.7, r * 0.98) + 'rem'; });
  const refit = () => { if (mode === 'home') drawCoast(); resizers.forEach(fn => fn()); const f = $('.formula'); if (f) fitFormula(f); if (notesOpen) fitNotes(); };

  /* ---------------------------------------------------------------- navigation */
  function neighbour(dir) {
    let k = cur + dir;
    if ((mode === 'talk' || inDeckTalk()) && short) {
      while (k > 0 && k < L.length - 1 && L[k].optional) k += dir;
    }
    return k >= 0 && k < L.length ? k : -1;
  }
  function step(dir) {
    if (mode === 'home') return;
    if (dir > 0 && stepDemos && bt < beatsOf(L[cur]).length) { runBeat(bt + 1); return; }
    if (dir < 0 && bt > 0) { show(cur); return; }
    const k = neighbour(dir); if (k >= 0) show(k);
  }
  const page = dir => { const k = neighbour(dir); if (k >= 0) show(k); };
  function studyPage(dir) {
    if (mode === 'deck') { page(dir); return; }
    let k = cur + dir;
    while (k >= 0 && k < L.length && !L[k].page) k += dir;
    if (k >= 0 && k < L.length) show(k);
  }

  function closeAllModals(except) {
    if (except !== 'notes' && notesOpen) closeNotes(true);
    if (except !== 'guide' && guideOpen) closeGuide(true);
    if (except !== 'index' && indexOpen) closeIndex(true);
    if (except !== 'drill' && drillOpen) closeDrill(true);
  }

  function openTalk(id, slide, o) {
    const t = talkOf(id); if (!t) return false;
    const keepNotes = !!(o && o.keepNotes);
    closeAllModals(keepNotes ? 'notes' : null);
    mode = 'talk'; T = t; L = t.slides;
    home.hidden = true; $('#app').hidden = false;
    dress(); buildTrail();
    show(slide == null ? lastTalk[id] || 0 : slide, o);
    if (keepNotes && L[cur].page) openNotes(true);
    return true;
  }

  function useDeckList(list) {
    const changed = mode !== 'deck' || L !== list;
    mode = 'deck'; L = list;
    home.hidden = true; $('#app').hidden = false;
    if (changed) { dress(); buildTrail(); setAiOnly(aiOnly); }
  }

  function openDeckSlide(id, o) {
    const f = findDeck(id); if (!f) return false;
    const keepNotes = !!(o && o.keepNotes);
    closeAllModals(keepNotes ? 'notes' : null);
    useDeckList(f[0]);
    show(f[1], o);
    if (keepNotes && !notesOpen) openNotes(true);
    return true;
  }

  function toPart(p, o) {
    closeAllModals();
    useDeckList(DECK_TALK[p]);
    show(o && o.slide != null ? o.slide : lastDeck[p], o);
  }

  function currentHash() {
    if (drillOpen) return '#deck/drill';
    if (mode === 'home') {
      if (indexOpen) return tab === 'exam' ? '#deck/exam' : tab === 'two' ? '#deck/plan' : '#home';
      return '#';
    }
    if (mode === 'talk' && T) {
      return '#' + T.id + (guideOpen ? '/guide' : (cur || notesOpen ? '/' + L[cur].id : '') + (notesOpen ? '/study' : ''));
    }
    if (mode === 'deck') {
      return '#deck/' + L[cur].id + (notesOpen ? '/study' : '');
    }
    return '#';
  }
  function setHash(push) {
    const target = currentHash();
    if (location.hash === target || (target === '#' && !location.hash)) return;
    try {
      if (push) history.pushState(null, '', target);
      else history.replaceState(null, '', target);
    } catch (e) { /* file:// in restricted browsers */ }
  }

  /* ---------------------------------------------------------------- top bar & trail */
  function chrome() {
    const s = L[cur];
    const switchBtn = $('#bar-switch');
    if (mode === 'talk') {
      $('#bar-talk').hidden = false;
      $('#parts').hidden = true;
      $('#to-talk').hidden = true;
      $('#open-guide').hidden = false;
      fill($('#bar-talk'), h('b', {}, `Talk ${T.no}`), ' ' + T.title);
      $('#bar-part').textContent = T.parts[s.part];
      $('#bar-count').textContent = `${cur + 1} / ${L.length}`;
      const deckId = deckTargetForTalk(T, s), f = findDeck(deckId), p = f ? partNo(f[0]) : -1;
      switchBtn.hidden = false;
      switchBtn.textContent = p === 0 ? 'Part 1 deck →' : p === 1 ? 'Part 2 deck →' : 'Full deck →';
      switchBtn.title = 'Jump to the matching slide in the full two-part tutorial (with AI exam marks & study plan)';
      switchBtn.onclick = () => openDeckSlide(deckId, { push: true });
      document.title = `${plain(s.title)} (talk ${T.no}, ${cur + 1}/${L.length})`;
      $$('.way').forEach((el, k) => {
        el.classList.toggle('is-here', k === cur);
        el.classList.toggle('is-seen', seen.has('talk:' + T.id + '/' + L[k].id) && k !== cur);
        if (k === cur) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
      });
      $$('.trail-part').forEach(el => el.classList.toggle('is-here', +el.dataset.part === s.part));
    } else {
      const p = partNo(L);
      $('#bar-talk').hidden = true;
      $('#parts').hidden = false;
      $('#to-talk').hidden = p >= 0;
      $('#open-guide').hidden = true;
      $$('.part-tab').forEach((b, k) => {
        b.classList.toggle('is-here', k === p);
        if (k === p) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      });
      $('#bar-part').textContent = p >= 0 ? PARTS[p].groups[s.part] : 'Side trails: on the AI exam, not in the talk';
      $('#bar-count').textContent = `${cur + 1} / ${L.length}`;
      document.body.classList.toggle('is-side', p < 0);
      const matches = talksForPage(s.id);
      if (matches.length) {
        const m = matches[0];
        switchBtn.hidden = false;
        switchBtn.textContent = `Talk ${m.talk.no} →`;
        switchBtn.title = `Open Talk ${m.talk.no}: ${m.talk.title} (45–60 min seminar slice)`;
        switchBtn.onclick = () => openTalk(m.talk.id, m.slideIndex, { push: true });
      } else {
        switchBtn.hidden = true;
        switchBtn.onclick = null;
      }
      document.title = `${plain(s.title)} (${p >= 0 ? 'part ' + (p + 1) + ', ' : 'side trail '}${cur + 1}/${L.length})`;
      $$('.way').forEach((el, k) => {
        el.classList.toggle('is-here', k === cur);
        el.classList.toggle('is-seen', seen.has('deck:' + L[k].id) && k !== cur);
        if (k === cur) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
      });
      $$('.trail-part').forEach(el => el.classList.toggle('is-here', p >= 0 && el.dataset.part === s.part));
    }
    markBeats();
  }

  const NS = { viewBox: '0 0 100 100', preserveAspectRatio: 'none', class: 'trail-profile', 'aria-hidden': 'true' };
  const wayButton = (s, k, x, y, cls) => h('button', {
    type: 'button', class: 'way' + (cls || ''), style: `left:${x}%;top:${y}%`,
    title: `${k + 1}. ${plain(s.title)}` + (mode === 'talk' ? ` (${KIND[s.kind]}${s.optional ? ', optional' : ''})` : ''),
    'aria-label': `${mode === 'talk' || inDeckTalk() ? 'Slide' : 'Side trail'} ${k + 1}: ${plain(s.title)}`,
    onclick: () => { if (notesOpen) closeNotes(true); show(k); }
  });
  function groupLabels(S, X, names) {
    const parts = h('div', { class: 'trail-parts', 'aria-hidden': 'true' }); let lastG = null;
    S.forEach((s, k) => { if (s.part !== lastG) { lastG = s.part; parts.append(h('span', { class: 'trail-part', 'data-part': s.part, style: `left:${X(k)}%` }, names[s.part])); } });
    return parts;
  }
  function buildTrail() {
    if (mode === 'talk') { buildTalkTrail(); return; }
    const p = partNo(L);
    if (p < 0) buildSideTrail(); else if (p === 0) buildProfile(); else buildSeabed();
  }
  function buildTalkTrail() {
    const N = L.length, sea = track(T).theme === 'sea', X = k => 3 + k / (N - 1) * 94, r = rng(11 + T.no * 7), Y = v => sea ? 14 + v * 76 : 88 - v * 74;
    const hgt = L.map((s, k) => { const u = k / (N - 1); return sea ? 0.1 + 0.62 * Math.sin(Math.min(1, u * 1.25) * Math.PI / 2) - (u > 0.86 ? (u - 0.86) * 2.6 : 0) + r.range(-0.05, 0.05) : 0.84 - 0.6 * Math.pow(u, 0.75) + r.range(-0.03, 0.03); });
    let d;
    if (sea) { d = `M0 ${Y(Math.max(0, hgt[0] - 0.05))}L${X(0)} ${Y(hgt[0])}`; for (let k = 1; k < N; k++) { const a = X(k - 1), b = X(k); d += `L${a + (b - a) * 0.36} ${Y((hgt[k - 1] * 2 + hgt[k]) / 3 + r.range(0.03, 0.09))}L${a + (b - a) * 0.66} ${Y((hgt[k - 1] + 2 * hgt[k]) / 3 - r.range(0.03, 0.1))}L${b} ${Y(hgt[k])}`; } d += `L100 ${Y(hgt[N - 1] - 0.05)}`; }
    else { d = `M0 ${Y(hgt[0] + 0.03)}L${X(0)} ${Y(hgt[0])}`; for (let k = 1; k < N; k++) { const xm = (X(k - 1) + X(k)) / 2; d += `C${xm} ${Y(hgt[k - 1])} ${xm} ${Y(hgt[k])} ${X(k)} ${Y(hgt[k])}`; } d += `L100 ${Y(hgt[N - 1] - 0.03)}`; }
    const top = Y(0) - 8, svg = sv('svg', NS,
      sea ? sv('path', { d: d + `L100 ${top}L0 ${top}Z`, class: 'trail-water' }) : null,
      sv('path', { d: d + 'L100 100L0 100Z', class: 'trail-fill' }),
      sea ? sv('line', { x1: 0, x2: 100, y1: top, y2: top, class: 'trail-surface' }) : null,
      sv('path', { d, class: 'trail-line' }));
    const ways = h('div', { class: 'trail-ways' }, svg);
    L.forEach((s, k) => ways.append(wayButton(s, k, X(k), Y(hgt[k]), ` way--${s.kind}` + (s.optional ? ' way--optional' : ''))));
    const at = T.parts.map((_, p) => X(L.findIndex(s => s.part === p)));
    const names = h('div', { class: 'trail-parts', 'aria-hidden': 'true' }, T.parts.map((n, p) => h('span', { class: 'trail-part', 'data-part': p, style: p === T.parts.length - 1 ? 'right:0' : `left:${at[p]}%;max-width:${at[p + 1] - at[p] - 0.6}%` }, n)));
    $('#trail-mid').replaceChildren(ways, names);
  }
  function buildProfile() {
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

  /* ---------------------------------------------------------------- study / background page (#notes) */
  const marked = s => mode === 'deck' && (L === DECK_TALK[0] || !!s.mixed);
  const isAi = x => Array.isArray(x) ? x[x.length - 1] === 'ai' : !!(x && x.ai);
  const blk = (el, on) => { el.classList.add('blk'); if (on && marked(L[cur])) { el.classList.add('is-ai'); el.title = 'Examinable in the AI WQE'; } return el; };
  const LEVEL = {
    core: ['Core AI exam material', 'AI 必考重点', 'core'],
    part: ['Partly on the AI exam', '部分内容属于 AI 考点', 'partly'],
    background: ['Background for the AI exam, not examined directly', '背景知识，一般不直接考', 'background']
  };
  const deckNameOf = id => { const [list, k] = findDeck(id), p = partNo(list); return (p >= 0 ? `part ${p + 1}, slide ${k + 1}: ` : '') + list[k].title; };
  const deckPageLinks = ids => ids.map(id => h('button', { type: 'button', class: 'link', onclick: () => openDeckSlide(id, { keepNotes: true }) }, deckNameOf(id)));
  const openQuestion = r => h('details', { class: 'recall' }, h('summary', {}, bi(r.q[0], r.q[1], 'span')), bi(r.a[0], r.a[1]));

  function renderNotes() {
    const s = L[cur];
    const read = h('article', { class: 'notes-read' });
    const sec = (title, ...kids) => { const el = h('section', {}, h('h3', { html: mathify(title) }), ...kids); read.append(el); return el; };

    if (mode === 'talk') {
      notes.classList.remove('only-ai');
      const p = libPage(s.page);
      $('#notes-title').innerHTML = mathify(p.title);
      $('#notes-where').textContent = `Background for slide ${cur + 1} of talk ${T.no}${plain(s.title) === plain(p.title) ? '' : ', “' + plain(s.title) + '”'}`;
      $('#notes-close').textContent = 'Back to the slide';
      const deckMatch = findDeck(s.page);
      if (deckMatch) {
        const dp = partNo(deckMatch[0]), whereLabel = dp >= 0 ? `Part ${dp + 1}` : 'AI side trails';
        read.append(h('div', { class: 'bridge-bar' },
          h('span', { class: 'bridge-bar-label' }, `Full two-part deck (${whereLabel}):`),
          h('button', { type: 'button', class: 'link', onclick: () => openDeckSlide(s.page, { keepNotes: true, push: true }) },
            `Open “${plain(deckMatch[0][deckMatch[1]].title)}” with AI exam marks & saved practice →`)));
      }
      sec('The idea, step by step', p.idea.map(q => bi(q[0], q[1])));
      if (p.formulas && p.formulas.length) sec('Formulas', p.formulas.map(f => h('div', { class: 'fx' }, h('div', { class: 'fx-math', html: tex(f[0], true) }), bi(f[1], f[2]))));
      if (p.table) sec(p.table.title || 'At a glance', h('div', { class: 'tw' }, h('table', { class: 'ledger ledger--notes' }, h('thead', {}, h('tr', {}, p.table.head.map(c => h('th', { html: mathify(c) })))), h('tbody', {}, p.table.rows.map(r => h('tr', {}, r.map((c, j) => h(j ? 'td' : 'th', { scope: j ? null : 'row', html: mathify(c) }))))))));
      if (p.example) sec('Worked example: ' + p.example.title, h('div', { class: 'eg' }, bi(p.example.en, p.example.zh)));
      if (p.traps && p.traps.length) sec('Watch out', h('ul', { class: 'traps' }, p.traps.map(t => h('li', {}, bi(t[0], t[1])))));
      if (p.open) sec('Settled, and still open', h('ul', { class: 'traps' }, p.open.map(t => h('li', {}, bi(t[0], t[1])))));
      if (p.data) sec('Where the figure comes from', bi(p.data[0], p.data[1]));
      if (p.read) sec('Read next', h('ol', { class: 'refs' }, p.read.map(reference)));
      if (p.quiz) read.append(h('section', { class: 'notes-quiz', 'aria-label': 'Questions' }, h('h3', {}, 'Test yourself'), h('ol', { class: 'qs' }, p.quiz.map((q, k) => question(p, q, k, null, false)))));
      if (p.recall) read.append(h('section', { class: 'notes-quiz', 'aria-label': 'Questions' }, h('h3', {}, 'Test yourself'), h('p', { class: 'recall-lead' }, 'Say the answer out loud before you open it.'), p.recall.map(openQuestion)));
      const near = d => { let k = cur + d; while (k >= 0 && k < L.length && !L[k].page) k += d; return k >= 0 && k < L.length; };
      $('#notes-prev').disabled = !near(-1); $('#notes-next').disabled = !near(1);
    } else {
      const p = partNo(L);
      $('#notes-title').innerHTML = mathify(s.title);
      $('#notes-where').textContent = p >= 0 ? `Part ${p + 1}, slide ${cur + 1} of ${L.length}: ${PARTS[p].groups[s.part]}` : `Side trail ${cur + 1} of ${L.length}, not part of the talk`;
      $('#notes-close').textContent = p >= 0 ? 'Back to the slide' : 'Back to the figure';
      const talkMatches = talksForPage(s.id);
      if (talkMatches.length) {
        read.append(h('div', { class: 'bridge-bar' },
          h('span', { class: 'bridge-bar-label' }, '45–60 min seminar slice:'),
          talkMatches.map(m => h('button', { type: 'button', class: 'link', onclick: () => openTalk(m.talk.id, m.slideIndex, { keepNotes: false, push: true }) },
            talkTag(m.talk), `Talk ${m.talk.no}: ${m.talk.title} →`))));
      }
      if (s.ai) {
        const lv = LEVEL[s.ai.level], only = h('input', { type: 'checkbox' }); only.checked = aiOnly;
        only.addEventListener('change', () => setAiOnly(only.checked));
        const more = (label, test) => { const ids = (s.more || []).filter(id => test(findDeck(id)[0])); return ids.length ? h('p', { class: 'more' }, label, deckPageLinks(ids)) : null; };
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
      if (s.read) sec('Read next', h('ol', { class: 'refs' }, s.read.map(reference)));
      if (s.overlap) sec('If the AI exam is close', h('p', { class: 'exam', html: mathify(s.overlap.text) }), h('p', { class: 'more' }, 'Practise on: ', deckPageLinks(s.overlap.go)));
      $$('section:not(.sec-ai)', read).forEach(el => { if (!$('.is-ai', el) && !el.classList.contains('bridge-bar')) el.classList.add('sec-plain'); });
      if (s.quiz) read.append(h('section', { class: 'notes-quiz', 'aria-label': 'Practice questions' }, h('h3', {}, 'Practice'), h('ol', { class: 'qs' }, s.quiz.map((q, k) => blk(question(s, q, k, null, true), isAi(q)))),
        h('p', { class: 'quiz-foot' }, h('button', { type: 'button', class: 'btn btn--quiet', onclick: () => { delete answers[s.id]; store.set('answers', answers); renderNotes(); } }, 'Clear my answers on this page'))));
      if (s.recall) read.append(h('section', { class: 'notes-quiz', 'aria-label': 'Check yourself' }, h('h3', {}, 'Check yourself'),
        h('p', { class: 'recall-lead' }, 'Say the answer out loud before you open it.'),
        s.recall.map(openQuestion)));
      if (!s.quiz) {
        const box = h('input', { type: 'checkbox' }); box.checked = !!known[s.id];
        box.addEventListener('change', () => { if (box.checked) known[s.id] = 1; else delete known[s.id]; store.set('known', known); });
        read.append(h('section', { class: 'sec-known' }, h('label', { class: 'ctl-check' }, box, h('span', {}, 'I can explain this page without the notes'), h('span', { class: 'zh', lang: 'zh-CN' }, '不看笔记也能讲清楚'))));
      }
      setAiOnly(aiOnly);
      $('#notes-prev').disabled = neighbour(-1) < 0; $('#notes-next').disabled = neighbour(1) < 0;
    }

    $('#notes-read').replaceChildren(read);
    renderDemo(); notes.scrollTop = 0; fitNotes();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNotes);
  }

  function renderDemo() {
    const s = L[cur], B = beatsOf(s), box = $('#notes-demo');
    if (mode === 'deck' && !s.say) { box.replaceChildren(); return; }
    const text = bt ? B[bt - 1].say : s.say;
    fill(box,
      B.length ? h('div', { class: 'demo-steps', role: 'group', 'aria-label': 'Steps' },
        h('button', { type: 'button', class: 'demo-b' + (bt ? '' : ' is-now'), onclick: () => show(cur) }, 'Start'),
        B.map((b, k) => h('button', { type: 'button', class: 'demo-b' + (bt === k + 1 ? ' is-now' : ''), title: plain(b.t), onclick: () => runBeat(k + 1) }, String(k + 1)))) : null,
      bt ? h('p', { class: 'demo-t', html: mathify(B[bt - 1].t) }) : null,
      text ? h('p', { class: 'say', html: mathify(text) }) : null,
      bt === 0 && s.minutes ? h('p', { class: 'mins' }, `In the talk: about ${s.minutes} ${s.minutes === 1 ? 'minute' : 'minutes'}` + (s.optional ? (mode === 'talk' ? ', optional.' : ', skipped in the short version.') : '.')) : null);
  }

  function record(s, k, right, extra) {
    (answers[s.id] = answers[s.id] || {})[k] = Object.assign({ right }, extra);
    store.set('answers', answers);
  }
  function question(s, q, k, onDone, persist) {
    const saved = persist ? (answers[s.id] || {})[k] : null;
    const done = right => { if (onDone) onDone(right); };
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
    const reveal = right => fb.replaceChildren(h('p', { class: 'verdict' + (right == null ? '' : right ? ' is-right' : ' is-wrong') }, right == null ? 'Solution' : right ? 'Correct.' : 'Not quite.'), bi(q.why[0], q.why[1]));
    const li = h('li', { class: 'q' }, h('p', { class: 'q-text', html: mathify(q.q) }));
    if (q.type === 'num') {
      const input = h('input', { type: 'text', inputmode: 'decimal', class: 'q-input', 'aria-label': 'Your answer', autocomplete: 'off' });
      const checkIt = () => {
        const v = parseFloat(input.value.replace(',', '.').replace('\u2212', '-'));
        if (!isFinite(v)) { fb.replaceChildren(h('p', { class: 'verdict' }, 'Type a number, for example 0.25.')); return; }
        const right = Math.abs(v - q.answer) <= q.tol + 1e-12;
        if (persist) record(s, k, right, { value: input.value });
        if (right) { reveal(true); done(true); } else fb.replaceChildren(h('p', { class: 'verdict is-wrong' }, 'Not yet. Try again, or show the solution.'));
      };
      input.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') checkIt(); });
      li.append(h('div', { class: 'q-num' }, input, h('button', { type: 'button', class: 'btn', onclick: checkIt }, 'Check'),
        h('button', { type: 'button', class: 'btn btn--quiet', onclick: () => { reveal(null); if (persist && !((answers[s.id] || {})[k] || {}).right) record(s, k, false, { value: input.value }); done(false); } }, 'Show the solution')), fb);
      if (saved) { input.value = saved.value || ''; if (saved.right) reveal(true); }
    } else {
      const opts = q.type === 'tf' ? ['True', 'False'] : q.options;
      const ans = q.type === 'tf' ? (q.answer ? 0 : 1) : q.answer;
      const order = q.type === 'tf' ? [0, 1] : optionOrder(s.id, k, q);
      const list = h('div', { class: 'q-opts' + (q.type === 'tf' ? ' q-opts--tf' : '') });
      const mark = choice => {
        Array.from(list.children).forEach(b => {
          const j = +b.dataset.j; b.disabled = true;
          b.classList.toggle('is-answer', j === ans);
          b.classList.toggle('is-miss', j === choice && j !== ans);
        });
        reveal(choice === ans);
      };
      order.forEach(j => list.append(h('button', { type: 'button', class: 'q-opt', 'data-j': j, html: mathify(opts[j]), onclick: () => { if (persist) record(s, k, j === ans, { choice: j }); mark(j); done(j === ans); } })));
      li.append(list, fb);
      if (saved && saved.choice != null) mark(saved.choice);
    }
    return li;
  }

  function openNotes(quiet) {
    if (mode === 'home') return;
    if (mode === 'talk' && !L[cur].page) return;
    notesOpen = true; notes.hidden = false; document.body.classList.add('is-reading');
    $('#notes-fig').replaceChildren(visEl);
    renderNotes();
    if (!quiet) setHash();
    refit();
    $('#notes-close').focus({ preventScroll: true });
  }
  function closeNotes(quiet) {
    if (!notesOpen) return;
    notesOpen = false; notes.hidden = true; document.body.classList.remove('is-reading');
    const sl = $('.slide'); if (sl && visEl) sl.append(visEl);
    if (!quiet) { setHash(); refit(); markBeats(); const b = $('.btn--notes'); if (b) b.focus({ preventScroll: true }); }
  }

  /* ---------------------------------------------------------------- speaker guide (#guide, talk mode) */
  const leads = t => TALKS.filter(x => x !== t).map(x => { const said = t.next.find(n => n[0] === x.id); return said || (x.needs.some(n => n[0] === t.id) ? [x.id, x.question[0]] : null); }).filter(Boolean);
  const pagesOf = t => { const m = new Map(); t.slides.forEach((s, k) => { if (s.page) m.set(s.page, (m.get(s.page) || []).concat(k)); }); return [...m]; };
  const talkLink = (id, text) => { const t = talkOf(id); return h('li', {}, talkTag(t), h('div', {}, h('button', { type: 'button', class: 'link', onclick: () => mode === 'home' ? pick(id) : openTalk(id, 0, { push: true }) }, t.title), text ? h('p', { html: mathify(text) }) : null)); };

  function renderGuide() {
    const t = T, P = pagesOf(t), n = k => t.slides.filter(s => s.kind === k).length, opt = fullMin(t) - coreMin(t);
    $('#guide-title').textContent = `Talk ${t.no}: ${t.title}`;
    const slides = h('div', { class: 'gd-plan' }, h('h3', {}, 'The slides'),
      h('p', { class: 'gd-sum' }, `${coreMin(t)} minutes, ${t.slides[t.slides.length - 1].minutes} of them for the discussion.` + (opt ? ` The slides marked optional add ${opt}.` : '')),
      chapters(t).map(c => h('section', {}, h('h4', {}, h('span', {}, c.name), h('span', {}, `${c.core === c.full ? c.core : c.core + ' to ' + c.full} min`)), h('ol', {}, c.slides.map(s => { const k = t.slides.indexOf(s); return h('li', {}, h('button', { type: 'button', class: 'gd-slide' + (mode === 'talk' && k === cur ? ' is-here' : ''), onclick: () => { closeGuide(true); show(k); } }, h('span', { class: `way-key way-key--${s.kind}` }), h('span', { class: 'gd-no' }, String(k + 1)), h('span', { class: 'gd-t', html: mathify(s.title === 'Ask the room' ? 'Ask the room: ' + (s.q ? s.q.q : s.oq.q[0]) : s.title) }), h('span', { class: 'gd-m' }, `${s.minutes} min${s.optional ? ', optional' : ''}`))); })))),
      h('ul', { class: 'gd-key' }, [['demo', 'live demo'], ['book', 'on the board'], ['grid', 'table'], ['ask', 'question to the room']].map(([k, w]) => h('li', {}, h('span', { class: `way-key way-key--${k}` }), w))));
    const work = [
      ['Read the background', `Every slide with a figure or a formula has a background page: the idea step by step, the formulas, a worked example and the usual mistakes. This talk uses ${P.length} of them.`, `先读背景页：有图或公式的幻灯片都配一页背景，包括思路、公式、算例和常见误区，中英对照。这一讲用到 ${P.length} 页。`,
        h('p', { class: 'gd-pages' }, P.map(([id, ks]) => h('button', { type: 'button', class: 'link', html: mathify(libPage(id).title), onclick: () => { closeGuide(true); show(ks[0]); openNotes(); } })))],
      ['Play every demo, and guess first', `There ${n('demo') === 1 ? 'is one live demo' : `are ${n('demo')} live demos`}. Before each step, say what you expect to see. Then do the same with your audience.`, `把互动演示都跑一遍，每一步之前先猜结果；讲的时候也这样问听众。`],
      n('book') ? ['Do the board pages by hand', `Cover the formulas and write the next line yourself. Once you can do that for the ${n('book')} board pages, you no longer depend on the slides.`, `板书页要自己动手推：遮住公式，自己写出下一行。${n('book')} 页都能写出来，就不再依赖幻灯片。`] : null,
      ['Rehearse with the clock', `Press P for the presenter window. It has the script, the next step and the minute at which you should leave each slide. The main path takes about ${coreMin(t)} minutes${opt ? `, and the short version, a setting at the top of this page, leaves out the optional slides` : ''}.`, `按 P 打开讲者窗口排练：里面有讲稿、下一步和每页该结束的时间。主线约 ${coreMin(t)} 分钟${opt ? '，勾选页面顶部的 Short version 可以跳过可选页' : ''}。`],
      ['Make it yours', 'The script is a starting point. Replace examples by ones from your own work, and leave out what your audience knows.', '讲稿只是起点：可以换成自己研究里的例子，听众已经知道的就略过。']
    ].filter(Boolean);
    const traps = P.flatMap(([id]) => (libPage(id).traps || []).slice(0, 2));
    const qa = P.flatMap(([id]) => (libPage(id).recall || []).concat((libPage(id).quiz || []).filter(q => q.type === 'mc' && !/\d/.test(q.q)).slice(0, 1).map(q => ({ q: [q.q.replace(/ ____.*/, '')], a: q.why })).filter(q => /\?$/.test(q.q[0]))));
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
  function openGuide(quiet) {
    if (!T) return;
    if (indexOpen) closeIndex(true);
    if (drillOpen) closeDrill(true);
    guideOpen = true; guide.hidden = false; renderGuide(); guide.scrollTop = 0;
    if (!quiet) setHash();
    $('#guide-close').focus({ preventScroll: true });
  }
  function closeGuide(quiet) {
    if (!guideOpen) return;
    guideOpen = false; guide.hidden = true;
    if (!quiet) setHash();
  }

  /* ---------------------------------------------------------------- contents (#index) */
  function deckCard(list, s, k) {
    const deep = list === DECK_TALK[1], done = deep ? !!known[s.id] : s.quiz && rightCount(s) === s.quiz.length;
    return h('li', {}, h('button', { type: 'button', class: 'ix' + (mode === 'deck' && list === L && k === cur ? ' is-here' : ''), onclick: () => openDeckSlide(s.id, { push: true }) },
      h('span', { class: 'ix-no' }, String(k + 1)), h('span', { class: 'ix-title' }, plain(s.title)),
      h('span', { class: 'ix-meta' }, s.minutes ? h('span', {}, `${s.minutes} min`) : h('span', { class: 'ix-topic' }, s.short), s.optional ? h('span', { class: 'ix-opt' }, 'optional') : null,
        s.quiz ? h('span', { class: done ? 'ix-done' : '' }, `${rightCount(s)} of ${s.quiz.length} correct`) : deep ? h('span', { class: done ? 'ix-done' : '' }, done ? 'can explain it' : 'not ticked yet') : null,
        s.ai && list !== SIDE ? h('span', { class: 'ix-ai ix-ai--' + s.ai.level }, 'AI exam: ' + LEVEL[s.ai.level][2]) : null)));
  }
  function groupedDeck(list, names) {
    const out = []; let g = null, ol = null;
    list.forEach((s, k) => { if (s.part !== g) { g = s.part; ol = h('ol', { class: 'ix-grid' }); out.push(h('h4', { class: 'ix-group' }, names[g]), ol); } ol.append(deckCard(list, s, k)); });
    return out;
  }
  function renderIndex() {
    $$('.ix-tab').forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle('is-here', on); b.setAttribute('aria-selected', on); });
    const body = $('#index-body');
    if (tab === 'series') {
      fill(body,
        h('section', { class: 'index-part' },
          h('p', { class: 'ix-lead' }, 'Eleven standalone talks of 45 to 60 minutes, one topic and one speaker each. Every talk opens with what it borrows, includes live demos, line-by-line derivations, room questions and a speaker guide.'),
          h('p', {}, h('button', { type: 'button', class: 'btn btn--go', onclick: () => openHome({ push: true }) }, 'Open visual directory & training-loop map')),
          ...Object.entries(SERIES.tracks).flatMap(([key, tr]) => [
            h('h4', { class: 'ix-group' }, `${tr.name} — `, h('span', { class: 'zh', lang: 'zh-CN', style: 'margin:0;font-weight:400' }, tr.zh)),
            h('ol', { class: 'ix-series-grid' }, TALKS.filter(t => t.track === key).map(t =>
              h('li', {}, h('button', { type: 'button', class: 'ix-series-item' + (mode === 'talk' && T && T.id === t.id ? ' is-here' : ''), onclick: () => openTalk(t.id, 0, { push: true }) },
                h('span', { class: 'ix-no' }, String(t.no)),
                h('span', {}, h('span', { class: 'ix-series-title' }, t.title, h('span', { class: 'zh', lang: 'zh-CN' }, t.zh)), h('span', { class: 'ix-series-q', html: mathify(t.question[0]) })),
                h('span', { class: 'ix-series-min' }, minsRange(t))))))
          ])));
    } else if (tab === 'one' || tab === 'two') {
      const p = tab === 'one' ? 0 : 1, S = DECK_TALK[p], P = PARTS[p], full = listMins(S), fast = listMins(S.filter(s => !s.optional)), nOpt = S.filter(s => s.optional).length;
      fill(body,
        h('section', { class: 'index-part' }, h('p', { class: 'ix-lead' }, P.lead),
          h('p', {}, `About ${full} minutes. The short version leaves out ${nOpt === 1 ? 'the optional slide' : `the ${nOpt} optional slides`} and takes about ${fast}.`),
          h('p', {}, h('button', { type: 'button', class: 'btn btn--go', onclick: () => { lastDeck[p] = 0; toPart(p, { push: true }); } }, `Start part ${p + 1}`)),
          groupedDeck(S, P.groups)),
        P.plan ? h('section', { class: 'index-part', id: 'study-plan-section' }, h('h3', {}, P.plan.title), h('p', {}, P.plan.lead), h('p', { class: 'zh', lang: 'zh-CN' }, P.plan.leadZh),
          h('div', { class: 'tw' }, h('table', { class: 'ledger ledger--notes plan' }, h('thead', {}, h('tr', {}, P.plan.head.map(c => h('th', {}, c)))),
            h('tbody', {}, P.plan.rows.map(r => h('tr', {}, h('th', { scope: 'row' }, r.name), h('td', {}, r.go.map(id => h('button', { type: 'button', class: 'link', onclick: () => openDeckSlide(id, { keepNotes: true, push: true }) }, findDeck(id)[0][findDeck(id)[1]].title))), h('td', {}, r.doIt), h('td', {}, r.test))))))) : null);
    } else {
      const M = DECK.aiMap, WORD = { yes: 'covered', part: 'in part', no: 'not covered' };
      const jump = id => { const [list, k] = findDeck(id); return h('button', { type: 'button', class: 'map-go', title: list[k].title, onclick: () => openDeckSlide(id, { push: true }) }, String(k + 1)); };
      const qs = pool.length, ok = pool.filter(it => poolStatus(it) === 'right').length;
      body.replaceChildren(
        h('section', { class: 'index-part' }, h('p', { class: 'ix-lead' }, 'Part 1 follows the optimization thread of the AI syllabus. These 18 side trails cover the topics that the talk leaves out, each with a live figure, a study page and practice questions.'),
          h('p', {}, h('button', { type: 'button', class: 'btn btn--go', onclick: () => openDrill() }, 'Mixed practice'), ` ${qs} exam questions, ${ok} correct so far.`),
          h('ol', { class: 'ix-grid' }, SIDE.map((s, k) => deckCard(SIDE, s, k)))),
        h('section', { class: 'index-part index-map' }, h('h3', {}, 'Where each exam topic is'),
          h('p', {}, `Every one of the ${M.length - 1} topics has a page here. Use this deck as a second pass, not instead of the AI notes.`),
          h('div', { class: 'tw' }, h('table', { id: 'index-map', class: 'ledger ledger--notes' },
            h('thead', {}, h('tr', {}, ['', 'Syllabus topic', 'In part 1', 'Side trails', 'In the AI notes', 'In recalled papers'].map(c => h('th', {}, c)))),
            h('tbody', {}, M.map(r => h('tr', { class: 'map-' + r.cover },
              h('td', { class: 'num' }, r.n), h('th', { scope: 'row' }, r.topic),
              h('td', {}, h('span', { class: 'cover cover--' + r.cover }, WORD[r.cover]), r.slides.length ? h('span', { class: 'map-slides' }, r.slides.map(jump)) : null, r.note ? h('span', { class: 'map-note' }, r.note) : null),
              h('td', {}, (r.side || []).map(id => h('button', { type: 'button', class: 'link', onclick: () => openDeckSlide(id, { push: true }) }, findDeck(id)[0][findDeck(id)[1]].short))),
              h('td', {}, r.study), h('td', {}, r.recalled || ''))))))));
    }
  }
  function openIndex(t, scrollToId) {
    if (guideOpen) closeGuide(true);
    if (drillOpen) closeDrill(true);
    tab = typeof t === 'string' ? t : (mode === 'talk' ? 'series' : mode === 'deck' ? (partNo(L) === 1 ? 'two' : partNo(L) === 0 ? 'one' : 'exam') : 'one');
    indexOpen = true; index.hidden = false; renderIndex();
    $('#index-close').focus({ preventScroll: true });
    if (scrollToId) {
      const target = $('#' + scrollToId, index);
      if (target) {
        const headH = ($('.notes-head', index) || {}).offsetHeight || 80;
        requestAnimationFrame(() => {
          index.scrollTop = Math.max(0, target.offsetTop - headH - 12);
        });
      } else index.scrollTop = 0;
    } else {
      index.scrollTop = 0;
    }
  }
  function closeIndex(quiet) {
    if (!indexOpen) return;
    indexOpen = false; index.hidden = true;
    if (!quiet && mode === 'home') setHash();
  }

  /* ---------------------------------------------------------------- mixed practice drill (#drill) */
  const pool = [];
  DECK_TALK[0].forEach(s => (s.quiz || []).forEach((q, k) => { if (q.ai) pool.push({ s, q, k }); }));
  SIDE.forEach(s => (s.quiz || []).forEach((q, k) => { if (!s.mixed || q.ai) pool.push({ s, q, k }); }));
  { const r = rng(Date.now() & 0xffffff); for (let i = pool.length - 1; i > 0; i--) { const j = r.int(i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; } }
  const poolStatus = it => { const a = (answers[it.s.id] || {})[it.k]; return a ? (a.right ? 'right' : 'wrong') : 'new'; };
  let drillNow = null;
  function drillNext() {
    const rest = pool.filter(it => it !== drillNow), it = rest.find(x => poolStatus(x) === 'new') || rest.find(x => poolStatus(x) === 'wrong');
    drillNow = it || null; renderDrill();
  }
  function renderDrill() {
    const n = { right: 0, wrong: 0, new: 0 }; pool.forEach(it => n[poolStatus(it)]++);
    const body = $('#drill-body'), bar = `${pool.length} exam questions: ${n.right} correct, ${n.wrong} to repeat, ${n.new} not tried yet.`;
    if (!drillNow) {
      body.replaceChildren(h('p', { class: 'drill-bar' }, bar), h('p', { class: 'drill-end' }, n.wrong ? 'Only the question you just answered is left to repeat.' : 'You have answered every question correctly.'),
        h('p', {}, h('button', { type: 'button', class: 'btn', onclick: () => { pool.forEach(it => { if (answers[it.s.id]) delete answers[it.s.id][it.k]; }); store.set('answers', answers); drillNow = null; drillNext(); } }, 'Start again from zero')));
      return;
    }
    const it = drillNow; if (poolStatus(it) === 'wrong') { delete answers[it.s.id][it.k]; }
    const barEl = h('p', { class: 'drill-bar' }, bar);
    const updateBar = () => {
      const c = { right: 0, wrong: 0, new: 0 }; pool.forEach(x => c[poolStatus(x)]++);
      barEl.textContent = `${pool.length} exam questions: ${c.right} correct, ${c.wrong} to repeat, ${c.new} not tried yet.`;
    };
    const nextB = h('button', { type: 'button', class: 'btn btn--go', onclick: drillNext }, 'Next question');
    const li = question(it.s, it.q, it.k, () => { updateBar(); nextB.focus({ preventScroll: true }); }, true);
    body.replaceChildren(barEl, h('ol', { class: 'qs qs--one' }, li),
      h('p', { class: 'drill-foot' }, nextB, h('button', { type: 'button', class: 'link', onclick: () => openDeckSlide(it.s.id, { keepNotes: true, push: true }) }, 'Open the page it comes from: ' + it.s.title)));
  }
  function openDrill(quiet) {
    closeIndex(true); closeGuide(true);
    drillOpen = true; drill.hidden = false;
    if (!drillNow) drillNext(); else renderDrill();
    if (!quiet) setHash(true);
    $('#drill-close').focus({ preventScroll: true });
  }
  function closeDrill(quiet) {
    if (!drillOpen) return;
    drillOpen = false; drill.hidden = true;
    if (mode === 'home') renderHome();
    if (!quiet) setHash();
  }

  /* ---------------------------------------------------------------- home directory (#home) */
  let picked = null, loop = null, coast = null;
  THEMES.coast = {
    pal: THEMES.land.pal, line: ['rgba(60,72,60,.30)', 'rgba(60,72,60,.52)'], deepLine: null,
    ramp: [[0, [20, 72, 106]], [0.2, [58, 128, 160]], [0.38, [126, 188, 206]], [0.495, [190, 224, 230]], [0.505, [240, 230, 192]], [0.56, [208, 222, 184]], [0.72, [226, 224, 180]], [0.88, [232, 212, 164]], [1, [222, 190, 142]]]
  };
  const COAST = [[0.9, -5.2, 0.9, 1.0], [1.2, -3.2, -1.0, 0.8], [0.7, -7.6, -0.8, 1.1], [0.8, -1.7, 1.1, 0.7], [-0.9, 2.2, 0.7, 0.9], [-1.1, 4.6, -0.8, 1.1], [-0.9, 7.2, 0.7, 1.2], [0.75, 3.4, -1.2, 0.5], [0.5, 6.0, 1.3, 0.45]];
  const fCoast = (x, y) => { let v = -1.5 * Math.tanh((x - 0.35 * Math.sin(1.6 * y) - 0.2 * Math.sin(3.7 * y + 1)) / 3.2); for (const [a, cx, cy, s] of COAST) v += a * Math.exp(-((x - cx) * (x - cx) + (y - cy) * (y - cy)) / (2 * s * s)); return v; };
  function drawCoast() {
    const cv = $('.hm-coast'); if (!cv) return;
    const keep = THEME, lv = []; for (let v = -2.8; v < 2.9; v += 0.28) lv.push(+v.toFixed(2));
    setTheme('coast');
    coast = new Landscape(cv, { f: fCoast, view: [-8.4, 8.4, -1, 1], lo: -2.7, hi: 2.7, levels: lv, indexEvery: 5, fitView: (W, H) => { const w = 16.8, hh = w * H / W; return [-8.4, 8.4, -hh / 2, hh / 2]; } });
    coast.clear();
    setTheme(keep === 'coast' ? 'land' : keep);
  }
  const who = t => { const s = SCHEDULE[t.id] || {}; return s.done ? `given${s.date ? ' ' + s.date : ''}${s.speaker ? ', ' + s.speaker : ''}` : s.speaker ? s.speaker + (s.date ? ', ' + s.date : '') : s.date || ''; };
  function talkRow(t) {
    const w = who(t), done = (SCHEDULE[t.id] || {}).done;
    return h('li', { class: 'tk-li' + (done ? ' is-done' : '') }, h('button', {
      type: 'button', class: 'tk', 'data-id': t.id, 'aria-pressed': 'false',
      onclick: () => pick(t.id, true),
      ondblclick: () => openTalk(t.id, 0, { push: true }),
      onmouseenter: () => loop.mark(t.id),
      onmouseleave: () => loop.mark(picked, linked(picked))
    },
      h('span', { class: 'tk-no' }, String(t.no)), h('span', { class: 'tk-glyph' }, t.glyph()),
      h('span', { class: 'tk-main' }, h('span', { class: 'tk-title' }, t.title, h('span', { class: 'zh', lang: 'zh-CN' }, t.zh)), h('span', { class: 'tk-q', html: mathify(t.question[0]) })),
      h('span', { class: 'tk-meta' }, h('span', { class: 'tk-min' }, minsRange(t)), t.needs.length ? h('span', { class: 'tk-needs' }, 'builds on ' + t.needs.map(n => talkOf(n[0]).no).sort((a, b) => a - b).join(', ')) : null, w ? h('span', { class: 'tk-who' }, w) : null)));
  }
  const linked = id => { const t = talkOf(id); return t ? t.needs.concat(leads(t)).map(x => x[0]) : []; };
  function detail(t) {
    const n = k => t.slides.filter(s => s.kind === k).length;
    const count = (k, one, many) => { const m = n(k); return m ? `${m} ${m === 1 ? one : many}` : null; };
    const deckId = deckTargetForTalk(t, null), f = findDeck(deckId), p = f ? partNo(f[0]) : -1;
    const copy = button('Copy link', () => {
      const url = location.href.split('#')[0] + '#' + t.id;
      const say = x => { copy.textContent = x; setTimeout(() => { copy.textContent = 'Copy link'; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(() => say('Copied'), () => say('#' + t.id)); else say('#' + t.id);
    });
    return [
      h('p', { class: 'dt-no' }, `Talk ${t.no}, about ${SERIES.places[t.place].name}`),
      h('h2', {}, t.title, h('span', { class: 'zh', lang: 'zh-CN' }, t.zh)),
      h('p', { class: 'cta' },
        h('button', { type: 'button', class: 'btn btn--go', onclick: () => openTalk(t.id, 0, { push: true }) }, 'Open the slides'),
        h('button', { type: 'button', class: 'btn', onclick: () => { openTalk(t.id, 0, { push: true }); openGuide(); } }, 'How to prepare'),
        h('button', { type: 'button', class: 'btn', onclick: () => openDeckSlide(deckId, { push: true }) }, p >= 0 ? `In Part ${p + 1}` : 'In full deck'),
        copy),
      bi(t.about[0], t.about[1]),
      h('div', { class: 'dt-cols' },
        h('div', {}, h('h3', {}, `Plan, ${minsRange(t)}`), h('ol', { class: 'plan plan--dt' }, chapters(t).slice(1, -1).map(c => h('li', {}, h('span', {}, c.name), h('span', { class: 'plan-min' }, `${c.full} min`)))),
          h('p', { class: 'dt-what' }, 'You show ' + [count('demo', 'live demo', 'live demos'), count('book', 'derivation', 'derivations'), count('grid', 'table', 'tables'), count('ask', 'question to the room', 'questions to the room')].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.')),
        h('div', {}, h('h3', {}, 'Builds on'), t.needs.length ? h('ul', { class: 'links' }, t.needs.map(([id]) => talkLink(id))) : h('p', { class: 'dt-none' }, 'nothing before it'),
          h('h3', {}, 'Leads to'), leads(t).length ? h('ul', { class: 'links' }, leads(t).map(([id]) => talkLink(id))) : h('p', { class: 'dt-none' }, 'the end of a line')))
    ];
  }

  const isNarrow = () => window.matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1)').matches;
  function pick(id, scroll) {
    const t = talkOf(id), box = $('.hm-detail'), btn = $(`.tk[data-id="${id}"]`), narrow = isNarrow();
    if (!t || !btn) return;
    const li = btn.parentNode;
    if (narrow && scroll && picked === id && box.childNodes.length) {
      picked = null; box.replaceChildren();
      $$('.tk').forEach(b => { b.classList.remove('is-here'); b.setAttribute('aria-pressed', false); });
      loop.mark(null, []); return;
    }
    picked = id;
    $$('.tk').forEach(b => { const on = b.dataset.id === id; b.classList.toggle('is-here', on); b.setAttribute('aria-pressed', on); });
    fill(box, detail(t)); box.classList.toggle('is-sea', track(t).theme === 'sea');
    if (narrow) li.append(box); else if (box.parentNode !== $('.hm-side')) $('.hm-side').append(box);
    if (scroll && narrow) li.scrollIntoView({ block: 'start' });
    loop.mark(id, linked(id));
  }

  function renderHome() {
    const lists = Object.entries(SERIES.tracks).map(([key, tr]) => {
      const S = TALKS.filter(t => t.track === key);
      return S.length ? h('section', { class: 'hm-track hm-track--' + tr.theme }, h('h2', {}, tr.name, h('span', { class: 'zh', lang: 'zh-CN' }, tr.zh)), h('ol', {}, S.map(talkRow))) : null;
    });
    const map = h('div', { class: 'map map--plot map--bare' });
    const qs = pool.length, ok = pool.filter(it => poolStatus(it) === 'right').length;
    const p1Min = listMins(DECK_TALK[0]), p2Min = listMins(DECK_TALK[1]);

    const strip = h('nav', { class: 'hm-strip', 'aria-label': 'Full two-part tutorial and AI exam' },
      h('span', { class: 'hm-strip-label' }, 'Full deck & AI exam', h('span', { class: 'zh', lang: 'zh-CN' }, '完整两部教程与 AI 考纲')),
      h('div', { class: 'hm-strip-actions' },
        h('button', { type: 'button', class: 'hm-pill', onclick: () => toPart(0, { push: true }) },
          'Part 1 · Convex ground', h('small', {}, `${DECK_TALK[0].length} slides · ${p1Min} min`)),
        h('button', { type: 'button', class: 'hm-pill hm-pill--sea', onclick: () => toPart(1, { push: true }) },
          'Part 2 · Deep water', h('small', {}, `${DECK_TALK[1].length} slides · ${p2Min} min`)),
        h('button', { type: 'button', class: 'hm-pill hm-pill--exam', onclick: () => openIndex('exam') },
          'AI exam & 18 side trails', h('small', {}, `${DECK.aiMap.length - 1} topics`)),
        h('button', { type: 'button', class: 'hm-pill', onclick: () => openIndex('two', 'study-plan-section') },
          '6-sitting study plan'),
        h('button', { type: 'button', class: 'hm-pill hm-pill--exam', onclick: () => openDrill() },
          'Mixed practice (Q)', h('small', {}, `${ok}/${qs}`)),
        lastResume ? h('button', { type: 'button', class: 'hm-pill hm-pill--resume', onclick: () => lastResume.go() }, 'Resume: ' + lastResume.label) : null));

    fill(home,
      h('header', { class: 'hm-head' }, h('canvas', { class: 'hm-coast', 'aria-hidden': 'true' }),
        h('div', { class: 'hm-title' }, h('h1', {}, SERIES.title),
          bi(`Eleven 45–60 min seminar talks as your directory — fused with the full two-part tutorial, 18 AI WQE side trails and ${qs} exam practice questions.`,
            `以 11 讲（每讲 45–60 分钟）为总目录，并与完整两部分深度教程、18 条 AI 考纲支线及 ${qs} 道自测题无缝融合。`))),
      strip,
      h('main', { class: 'hm-main' },
        h('div', { class: 'hm-list' }, lists),
        h('aside', { class: 'hm-side' },
          h('figure', { class: 'hm-loop' }, map, h('figcaption', {}, bi('One training step. Every number is a talk, placed where it acts.', '训练网络的一步。每个编号是一讲，标在它起作用的位置。'))),
          h('div', { class: 'hm-detail', 'aria-live': 'polite' }))),
      h('footer', { class: 'hm-foot' }, settings('home'),
        h('p', {}, 'Click any talk to preview it and double-click (or press Open the slides) to enter. Inside any talk or full-deck slide, use the right arrow or remote to step through demos, R for the study page, G for the talk guide or contents, Q for mixed AI exam practice, P for the presenter window, and H to return to this directory.'),
        h('p', { class: 'zh', lang: 'zh-CN' }, '单击任一讲可预览大纲，双击或点 Open the slides 直接进入；随时可从顶部切到完整两部教程或 AI 考纲支线。按右方向键（或翻页笔）逐步演示，R 看背景/复习页，G 看备讲指南或总目录，Q 做 AI 考纲混合刷题，P 打开讲者窗口，H 回到本目录。'),
        h('p', {}, 'The figures in the talks on deep networks show recorded runs of small networks. They explain mechanisms and do not rank methods for large models.')));

    dress();
    loop = loopMap(map, { onpick: id => pick(id, true), onhover: id => loop.mark(id || picked, id ? [] : linked(picked)) });
    drawCoast();
    if (picked && talkOf(picked)) pick(picked);
    else if (!isNarrow()) pick((TALKS.find(t => !(SCHEDULE[t.id] || {}).done) || TALKS[0]).id);
  }

  function openHome(o) {
    closeAllModals(); Anim.stop();
    if (T) picked = T.id;
    mode = 'home'; home.hidden = false; $('#app').hidden = true;
    dress(); renderHome();
    document.title = SERIES.title + ' — Directory';
    presenter.sync();
    if (!(o && o.keepHash)) setHash(!!(o && o.push));
  }

  /* ---------------------------------------------------------------- unified settings */
  const boxes = [];
  function setZh(on) {
    showZh = on; document.body.classList.toggle('no-zh', !on);
    $('#zh-toggle').checked = on; store.set('zh', on); syncSettings();
  }
  function setShort(on) {
    short = on; store.set('short', on); document.body.classList.toggle('is-short', on);
    $('#short-toggle').checked = on; syncSettings();
    if (mode === 'talk') { if (L[cur].kind === 'open' && !notesOpen) show(cur); else chrome(); }
    else if (mode === 'deck') { chrome(); }
    if (indexOpen) renderIndex();
  }
  function setDemos(on) {
    stepDemos = on; store.set('demos', on); $('#demo-toggle').checked = on; syncSettings();
    if (mode === 'talk') show(cur); else if (mode === 'deck') markBeats();
  }
  function setAiOnly(on) {
    aiOnly = on;
    notes.classList.toggle('only-ai', on && mode === 'deck' && L !== DECK_TALK[1] && (L === DECK_TALK[0] || !!(L[cur] && L[cur].mixed)));
    store.set('aiOnly', on);
  }
  function settings(where) {
    const mk = (label, get, set, cls) => { const c = check(label, get(), set); if (cls) c.classList.add(cls); boxes.push([c.input, get]); return c; };
    return h('div', { class: 'settings settings--' + where },
      mk('<span lang="zh-CN">中文注释</span>', () => showZh, setZh),
      mk('Short version: skip the optional slides', () => short, setShort),
      mk('Next runs the steps before it turns the page', () => stepDemos, setDemos));
  }
  const syncSettings = () => {
    for (let i = boxes.length - 1; i >= 0; i--) if (!boxes[i][0].isConnected && boxes[i][0].dataset.keep == null) boxes.splice(i, 1);
    boxes.forEach(([input, get]) => { input.checked = get(); });
  };

  /* ---------------------------------------------------------------- unified presenter window (works in both Talk & Deck modes) */
  const presenter = (() => {
    let w = null, el = {}, timer = 0;
    const clocks = {};
    const clockKey = () => mode === 'talk' && T ? 'talk:' + T.id : 'part:' + lastPart;
    const C = () => { const k = clockKey(); return clocks[k] || (clocks[k] = { elapsed: 0, since: 0 }); };
    const running = () => C().since > 0;
    const now = () => C().elapsed + (running() ? Date.now() - C().since : 0);
    const fmt = ms => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
    const start = () => { if (!running()) C().since = Date.now(); tick(); };
    const pause = () => { if (running()) { C().elapsed = now(); C().since = 0; } tick(); };
    const reset = () => { C().elapsed = 0; if (running()) C().since = Date.now(); tick(); };
    const due = () => {
      if (mode === 'talk' && T) return L.slice(0, cur + 1).reduce((a, s) => a + (short && s.optional ? 0 : s.minutes), 0);
      return listMins(planned(DECK_TALK[lastPart].slice(0, lastDeck[lastPart] + 1)));
    };
    function tick() {
      if (!w || w.closed) { clearInterval(timer); w = null; return; }
      const late = now() > due() * 60000;
      el.time.textContent = fmt(now()); el.time.classList.toggle('is-late', late);
      if (mode === 'home') {
        el.plan.textContent = 'The directory of talks is open.';
      } else if (mode === 'talk' && T) {
        el.plan.textContent = `Leave this slide by ${due()}:00. Talk ${T.no} ends at ${short ? coreMin(T) : fullMin(T)}:00.`;
      } else if (inDeckTalk()) {
        el.plan.textContent = `Leave this slide by ${due()}:00. Part ${lastPart + 1} ends at ${listMins(planned(DECK_TALK[lastPart]))}:00.`;
      } else {
        el.plan.textContent = `The talk is waiting at part ${lastPart + 1}, slide ${lastDeck[lastPart] + 1}.`;
      }
      el.run.textContent = running() ? 'Pause the clock' : now() ? 'Continue' : 'Start the clock';
    }
    function sync() {
      if (!w || w.closed) return;
      w.document.body.className = 'pv' + (isSea() ? ' theme-sea' : '');
      if (mode === 'home') {
        el.where.textContent = 'Directory home';
        el.title.textContent = SERIES.title;
        el.kicker.textContent = 'Pick any of the 11 talks or jump into Part 1 / Part 2.';
        el.script.replaceChildren();
        el.next.textContent = 'Select a talk on the main window.';
        el.prev.disabled = true; el.fwd.disabled = true; el.short.input.checked = short;
        tick(); return;
      }
      const s = L[cur], B = beatsOf(s), k = neighbour(1), next = k >= 0 ? L[k] : null;
      if ((mode === 'talk' || inDeckTalk()) && (cur > 0 || bt > 0) && !running() && !C().elapsed) start();
      el.where.textContent = mode === 'talk'
        ? `Talk ${T.no}, slide ${cur + 1} of ${L.length}, ${KIND[s.kind]}, about ${s.minutes} min${s.optional ? ', optional' : ''}`
        : inDeckTalk()
          ? `Part ${partNo(L) + 1}, slide ${cur + 1} of ${L.length}, about ${s.minutes} min${s.optional ? ', optional' : ''}`
          : 'Side trail, not part of the talk';
      el.title.innerHTML = mathify(s.title);
      el.kicker.innerHTML = mathify(s.kicker || (s.kind === 'ask' ? (s.q ? s.q.q : s.oq.q[0]) : ''));
      el.script.replaceChildren(
        h('p', { class: 'pv-say' + (bt === 0 ? ' is-now' : ' is-done'), html: mathify(s.say || 'There is no talk track for a side trail.') }),
        ...B.map((b, j) => h('div', { class: 'pv-beat' + (bt === j + 1 ? ' is-now' : j + 1 < bt ? ' is-done' : '') },
          h('p', { class: 'pv-cue' }, h('b', {}, String(j + 1)), h('span', { html: mathify(b.t) })),
          h('p', { class: 'pv-say', html: mathify(b.say) }))));
      if (bt === 0) el.script.parentNode.scrollTop = 0; else { const nEl = $('.is-now', el.script); if (nEl) nEl.scrollIntoView({ block: 'start' }); }
      el.next.innerHTML = bt < B.length && stepDemos
        ? `${mode === 'talk' ? 'step' : 'demo'} ${bt + 1}, ` + mathify(B[bt].t)
        : next ? mathify(next.title) : (mode === 'talk' ? 'This is the last slide.' : 'This is the last slide of the part.');
      el.prev.disabled = $('#prev').disabled; el.fwd.disabled = $('#next').disabled; el.short.input.checked = short;
      tick();
    }
    function open() {
      if (w && !w.closed) { w.focus(); return; }
      try { w = window.open('', 'unified-presenter', 'width=1100,height=760'); } catch (e) { w = null; }
      if (!w) { toast('The browser blocked the second window. Allow pop-ups for this page and press P again. The script is also on the study page of each slide, under the figure.'); return; }
      const d = w.document;
      d.open(); d.write('<!DOCTYPE html><html lang="en" class="pv-root"><head><meta charset="utf-8"><title>Presenter window</title></head><body class="pv"></body></html>'); d.close();
      $$('style').forEach(st => d.head.append(d.importNode(st, true)));
      el = {
        time: h('span', { class: 'pv-time' }), plan: h('p', { class: 'pv-plan' }), run: button('', () => running() ? pause() : start()),
        where: h('p', { class: 'pv-where' }), title: h('h1', {}), kicker: h('p', { class: 'pv-kicker' }),
        script: h('div', { class: 'pv-script' }), next: h('span', { class: 'pv-next' }),
        prev: button('Back', () => step(-1)), fwd: button('Next', () => step(1), true),
        short: check('Short version', short, setShort)
      };
      d.body.append(
        h('header', { class: 'pv-head' }, el.time, el.plan, el.run, button('Reset', reset), el.short),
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
  on('#go-home', () => openHome({ push: true }));
  $$('.part-tab').forEach((b, p) => b.addEventListener('click', () => {
    if (mode === 'deck' && partNo(L) === p) { if (notesOpen) closeNotes(true); show(0); }
    else toPart(p, { push: true });
  }));
  on('#to-talk', () => toPart(lastPart, { push: true }));
  on('#open-guide', () => openGuide());
  on('#guide-close', () => closeGuide());
  on('#guide-home', () => openHome({ push: true }));
  on('#guide-start', () => { closeGuide(true); show(0); });
  on('#open-index', () => openIndex());
  on('#index-close', () => closeIndex());
  on('#index-home', () => openHome({ push: true }));
  $$('.ix-tab').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; renderIndex(); index.scrollTop = 0; }));
  on('#drill-close', () => closeDrill());
  on('#open-presenter', () => presenter.open());
  on('#notes-close', () => closeNotes());
  on('#notes-prev', () => studyPage(-1));
  on('#notes-next', () => studyPage(1));
  $('#zh-toggle').addEventListener('change', ev => setZh(ev.target.checked));
  $('#short-toggle').addEventListener('change', ev => setShort(ev.target.checked));
  $('#demo-toggle').addEventListener('change', ev => setDemos(ev.target.checked));
  $('#guide-settings').append(settings('guide')); boxes.forEach(b => { b[0].dataset.keep = 1; });
  on('#fullscreen', () => {
    try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
    catch (e) { /* full screen unavailable */ }
  });

  /* Keyboard shortcuts */
  function navKey(ev) {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || mode === 'home' || guideOpen || indexOpen || drillOpen) return false;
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
    if (ev.key === 'Escape') {
      if (drillOpen) closeDrill();
      else if (guideOpen) closeGuide();
      else if (indexOpen) closeIndex();
      else if (notesOpen) closeNotes();
      else if (mode === 'deck' && !inDeckTalk()) toPart(lastPart);
      else if (mode !== 'home') openHome({ push: true });
      return;
    }
    if (typing) return;
    if (ev.key === 'c' || ev.key === 'C') { setZh(!showZh); ev.preventDefault(); return; }
    if (ev.key === 'q' || ev.key === 'Q') { if (drillOpen) closeDrill(); else openDrill(); ev.preventDefault(); return; }
    if (drillOpen) return;
    if (ev.key === 'h' || ev.key === 'H') { if (mode !== 'home' || indexOpen || guideOpen) openHome({ push: true }); ev.preventDefault(); return; }
    if (ev.key === 'g' || ev.key === 'G') {
      if (mode === 'talk') { if (guideOpen) closeGuide(); else openGuide(); }
      else { if (indexOpen) closeIndex(); else openIndex(); }
      ev.preventDefault(); return;
    }
    if (mode === 'home' || guideOpen || indexOpen) return;
    if (tag === 'INPUT' && /^(Arrow|Home|End|Page)/.test(ev.key)) return;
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

  /* ---------------------------------------------------------------- hash routing */
  function route(o) {
    const raw = location.hash.slice(1);
    const parts = raw ? raw.split('/') : [];
    const [a, b, c] = parts;
    if (!a || a === 'home') { openHome(o); return; }
    if (a === 'deck') {
      if (b === 'drill') { if (mode === 'home') openHome(Object.assign({}, o, { keepHash: true })); openDrill(true); return; }
      if (b === 'exam') { openHome(Object.assign({}, o, { keepHash: true })); openIndex('exam'); return; }
      if (b === 'plan') { openHome(Object.assign({}, o, { keepHash: true })); openIndex('two', 'study-plan-section'); return; }
      if (b === 'one') { toPart(0, o); return; }
      if (b === 'two') { toPart(1, o); return; }
      if (b && findDeck(b)) {
        openDeckSlide(b, Object.assign({}, o, { keepNotes: c === 'study' || c === 'review' }));
        return;
      }
      openHome(o); return;
    }
    const t = talkOf(a);
    if (t) {
      const k = b && b !== 'guide' ? t.slides.findIndex(s => s.id === b) : 0;
      openTalk(a, k >= 0 ? k : 0, o);
      if (b === 'guide') openGuide(true);
      else if (c === 'study' || c === 'review') openNotes(true);
      return;
    }
    /* Compatibility fallback for bare deck/side-trail hashes (e.g. #astar, #adamw) */
    if (findDeck(a)) {
      openDeckSlide(a, Object.assign({}, o, { keepNotes: b === 'study' || b === 'review' }));
      return;
    }
    openHome(o);
  }
  window.addEventListener('hashchange', () => route({ keepHash: true }));
  window.addEventListener('popstate', () => route({ keepHash: true }));

  /* Boot */
  setZh(showZh); $('#short-toggle').checked = short; $('#demo-toggle').checked = stepDemos; document.body.classList.toggle('is-short', short);
  const begin = saved => {
    if (!location.hash.slice(1) && saved && saved.hash) {
      try { history.replaceState(null, '', saved.hash); } catch (e) { /* no matter */ }
    }
    route({ keepHash: true });
  };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ hash: location.hash }));
  if (hot && hot.ready) hot.ready(begin); else begin((hot && hot.data) || {});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);

  const api = {
    openHome, openTalk, openDeckSlide, toPart, openGuide, closeGuide, openIndex, closeIndex, openDrill, closeDrill,
    openNotes, closeNotes, show, step, runBeat, pick, setShort, setDemos, setZh, presenter,
    state: () => ({
      mode, talk: T && T.id, part: mode === 'deck' ? partNo(L) : null,
      slide: mode === 'home' ? null : L[cur].id, k: cur, beat: bt,
      home: mode === 'home', notes: notesOpen, guide: guideOpen, index: indexOpen, drill: drillOpen,
      wordingMissed: typeof WORDING_MISSED !== 'undefined' ? WORDING_MISSED.length : 0
    }),
    talks: () => TALKS.map(t => ({ id: t.id, no: t.no, slides: t.slides.length })),
    deck: () => ({ part1: DECK_TALK[0].length, part2: DECK_TALK[1].length, side: SIDE.length, drill: pool.length })
  };
  window.__unified = api;
  window.__series = api;
  window.__deck = api;
})();
