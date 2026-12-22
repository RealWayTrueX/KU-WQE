/* The series: what a talk is made of, and the registry that every file in talks/ writes to.
   A talk file calls talk({...}, [...slides]). Slides come from five constructors:
     use(id, {...})            a slide with a live figure from the two-part edition (tools/tutorial-dl), with what changes for this talk
     book(id, title, {...}, rows)   a derivation or a worked example, one line at a time: [formula, why, script]
     grid(id, title, {...}, steps)  a table, uncovered in steps
     ask(id, k, {...})         practice question k of page id, put to the audience
     askOpen(id, k, {...})     the same with an open question (recall list of page id), or with { q, a } written here
   The opening, the closing and the discussion slide are made from the description of the talk, so every talk starts and ends alike.
   Text conventions are those of the two-part edition: math in \( \), pairs are [English, 中文], slides and scripts are in English. */
const SERIES = {
  title: 'Optimization inside deep learning',
  lead: ['A seminar series. One talk is one topic for one speaker, 45 to 60 minutes, with the slides, the live demos and the script ready.',
         '一个系列讲座：一讲就是一个主题、一个人讲，45–60 分钟，幻灯片、互动演示和讲稿都已备好。'],
  /* A track is a group of talks. Its theme is the printing of the maps: land or sea. */
  tracks: {
    ground: { name: 'Foundations', zh: '基础：能证明的部分', theme: 'land' },
    deep: { name: 'Inside deep networks', zh: '深度网络里：靠测量的部分', theme: 'sea' }
  },
  /* The places in one training step where a talk can act. x, y, w, h: the box in the drawing (see loopMap in figs.js). */
  places: {
    data: { name: 'the batch', zh: '数据批次' },
    normalize: { name: 'normalization', zh: '归一化' },
    activate: { name: 'the activation', zh: '激活函数' },
    loss: { name: 'the loss surface', zh: '损失曲面' },
    optimizer: { name: 'the optimizer', zh: '优化器' },
    weights: { name: 'the weights', zh: '权重' }
  },
  /* A talk should fill the slot without the optional slides, and fit into it with them. */
  slot: { min: 45, max: 60 },
  talks: []
};
/* The background pages, by id. Those of the two-part edition are here from the start; a talk about something new adds its own with
   page('name', { title, idea: [[en, 中文], …] }) and, as needed, formulas, table, example, traps, open, data, read, quiz and recall
   (see tools/tutorial-dl/README.md for their form). With `vis` and `beats` it can also be shown by use('name', …). */
const LIB = Object.fromEntries([...ONE, ...TWO, ...DECK.side].map(s => [s.id, s]));
function page(id, p) { if (LIB[id]) throw new Error('there is already a page called ' + id); return LIB[id] = Object.assign({ id }, p); }
const libPage = id => { if (!LIB[id]) throw new Error('no background page called ' + id); return LIB[id]; };

/* o.steps picks some of the page's demo steps, o.at changes single ones ({ 2: { say: '…' } } for the page's second step), o.beats replaces them all,
   o.init sets the figure up when the slide appears. */
function use(id, o = {}) {
  const s = libPage(id), pick = o.steps || (s.beats || []).map((_, i) => i + 1);
  for (const k in o.at || {}) if (!pick.includes(+k)) throw new Error(`slide ${o.id || id}: "at" changes step ${k}, which is not shown (it counts the steps of the page)`);
  const beats = o.beats || pick.map(k => Object.assign({}, s.beats[k - 1], (o.at || {})[k]));
  return Object.assign({}, s, { kind: 'demo', page: id, optional: false }, o, { id: o.id || id, minutes: o.min, beats });
}
function book(id, title, o, rows) {
  return Object.assign({ kind: 'book', vis: 'book', formula: null }, o, { id, title, page: o.page, minutes: o.min, rows,
    beats: rows.map((r, i) => ({ t: r[1], say: r[2], do: (ui, fig) => fig.to(i + 1) })) });
}
/* steps: [[number of rows uncovered so far, short name, script], …] */
function grid(id, title, o, steps) {
  const t = o.table || libPage(o.page).table;
  return Object.assign({ kind: 'grid', vis: 'grid' }, o, { id, title, minutes: o.min, table: t,
    beats: steps.map(([n, name, say]) => ({ t: name, say, do: (ui, fig) => fig.to(n) })) });
}
function ask(id, k, o = {}) {
  const q = libPage(id).quiz[k];
  return Object.assign({ kind: 'ask', vis: 'ask', page: id, say: 'Read the question out loud, give everybody half a minute, and ask for a show of hands before you uncover the answer.' }, o,
    { id: o.id || `ask-${id}-${k + 1}`, title: 'Ask the room', q, minutes: o.min || 2, beats: [{ t: 'Uncover the answer', say: o.after || q.why[0], do: (ui, fig) => fig.to(1) }] });
}
function askOpen(id, k, o = {}) {
  const r = o.q ? { q: [o.q], a: [o.a] } : libPage(id).recall[k];
  return Object.assign({ kind: 'ask', vis: 'ask', page: id, say: 'Read the question out loud and let two people try before you uncover the answer.' }, o,
    { id: o.id || `ask-${id}-${k + 1}`, title: 'Ask the room', oq: r, q: null, minutes: o.min || 2, beats: [{ t: 'Uncover the answer', say: o.after || r.a[0], do: (ui, fig) => fig.to(1) }] });
}

/* The description of a talk:
     id        short name for the address (#newton) and for the links between talks
     track, place   keys of SERIES.tracks and SERIES.places
     title, zh, question: [en, 中文], about: [en, 中文]
     glyph     a small drawing for the list, made with the helpers of G (figs.js)
     needs     [[id of an earlier talk, the fact to recall from it], …]
     open      { say, needs, plan }: the script of the opening slide
     home      three sentences to take home: [sentence, script]
     next      [[id of a later talk, how it continues], …]; closeSay: script for them
     discuss   [[question, hint for the speaker], …]
     read      papers or book chapters beyond those on the study pages */
function talk(d, list) {
  const t = Object.assign({ needs: [], next: [], read: [] }, d), parts = []; let part = null;
  const slides = [];
  const add = s => { slides.push(Object.assign(s, { part: parts.length - 1, talk: t.id })); };
  parts.push('Opening');
  add({ kind: 'open', vis: 'open', id: 'start', title: t.title, kicker: t.question[0], minutes: 3, say: t.open.say, beats: [
    { t: 'Its place in training', say: t.open.place, do: (ui, fig) => fig.to(1) },
    t.needs.length ? { t: 'What we borrow', say: t.open.needs, do: (ui, fig) => fig.to(2) } : null,
    { t: 'The plan', say: t.open.plan, do: (ui, fig) => fig.to(3) }].filter(Boolean) });
  for (const x of list) { if (typeof x === 'string') parts.push(x); else add(x); }
  parts.push('Closing');
  add({ kind: 'close', vis: 'close', id: 'home', title: 'What to take home', kicker: `Three sentences from “${t.title}”`, minutes: 3, say: 'Uncover the three sentences one at a time, and pause after each. If you had to cut something, this slide is not the place.',
    beats: t.home.map((x, i) => ({ t: 'Sentence ' + (i + 1), say: x[1], do: (ui, fig) => fig.to(i + 1) })).concat(t.next.length ? [{ t: 'Where it goes next', say: t.closeSay || t.next.map(n => n[1]).join(' '), do: (ui, fig) => fig.to(t.home.length + 1) }] : []) });
  add({ kind: 'discuss', vis: 'discuss', id: 'discussion', title: 'Discussion', kicker: 'Questions to start from, if nobody has one.', minutes: t.talkover || 6, say: 'Ask first whether there are questions about the talk. If it stays quiet, uncover the first one below. The hints are for you.',
    beats: t.discuss.map((x, i) => ({ t: 'Question ' + (i + 1), say: 'Hint: ' + x[1], do: (ui, fig) => fig.to(i + 1) })) });
  Object.assign(t, { parts, slides });
  SERIES.talks.push(t);
}
const talkOf = id => SERIES.talks.find(t => t.id === id);
const minutesOf = (list, all) => list.reduce((a, s) => a + (all || !s.optional ? s.minutes : 0), 0);

/* Called once all talks are loaded and numbered. In the texts of a talk, @newton stands for “talk 2” and @@newton for “第 2 讲”, so that
   the numbers stay right when talks are added or moved. */
function finishSeries() {
  const noOf = id => { const t = talkOf(id); if (!t) throw new Error('no talk called ' + id); return t.no; };
  const fix = o => { if (typeof o === 'string') return o.replace(/@@([a-z]+)/g, (m, id) => `第 ${noOf(id)} 讲`).replace(/@([a-z]+)/g, (m, id) => 'talk ' + noOf(id)); if (Array.isArray(o)) return o.map(fix); return o; };
  const own = (o, keys) => keys.forEach(k => { if (o[k] != null) o[k] = fix(o[k]); });
  for (const t of SERIES.talks) {
    own(t, ['question', 'about', 'needs', 'home', 'next', 'closeSay', 'discuss']);
    for (const s of t.slides) {
      own(s, ['title', 'kicker', 'say', 'rows', 'note']);
      if (s.table) s.table = Object.assign({}, s.table, { head: fix(s.table.head), rows: fix(s.table.rows) });
      if (s.oq) s.oq = { q: fix(s.oq.q), a: fix(s.oq.a) };
      s.beats.forEach(b => own(b, ['t', 'say']));
    }
  }
  const pages = new Set(SERIES.talks.flatMap(t => t.slides.map(s => s.page)).filter(Boolean));
  for (const id of pages) own(libPage(id), ['idea', 'traps', 'open', 'data']);
}
