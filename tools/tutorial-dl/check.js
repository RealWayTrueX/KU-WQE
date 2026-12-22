#!/usr/bin/env node
/* Validate the content of the two-part tutorial: every formula must render in KaTeX strict mode, no TeX may sit
   outside math delimiters, every study item needs its Chinese gloss, every demo step needs an action and a script,
   every question needs a well-formed answer, every figure, link, paper and data file must exist, the study plan must
   reach every page of part 2, and the syllabus map must reach every topic of the AI exam.

       node tools/tutorial-dl/check.js
*/
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..');
const katex = require(path.join(root, 'Artificial-Intelligence/notes/assets/katex/katex.min.js'));
const dir = f => path.join(__dirname, 'src', f), read = f => fs.readFileSync(dir(f), 'utf8');
const files = fs.readdirSync(path.join(__dirname, 'src')).sort();
const content = ['outline.js'].concat(files.filter(f => /^(one|two|side)-.*\.js$/.test(f)));
const DECK = new Function(content.map(read).join('\n') + '\nreturn DECK;')();
const figs = files.filter(f => /^figs-.*\.js$/.test(f)).map(read).join('\n');
const FIGURES = new Set(figs.match(/VIS\.\w+(?= = )/g).map(x => x.slice(4)));

let math = 0, questions = 0, recalls = 0, beats = 0, papers = 0, problems = 0;
const fail = (where, msg) => { problems++; console.log(`${where}: ${msg}`); };
const render = (tex, display, where) => {
  math++;
  try { katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: 'error' }); }
  catch (e) { fail(where, `KaTeX rejects "${tex.slice(0, 70)}": ${e.message.slice(0, 110)}`); }
};
const scan = (str, where) => {
  if (typeof str !== 'string') return;
  const re = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g; let m;
  while ((m = re.exec(str))) render(m[1] != null ? m[1] : m[2], m[1] != null, where);
  const rest = str.replace(re, '');
  if (/\\[a-zA-Z]+|\$/.test(rest)) fail(where, 'TeX outside math delimiters near "' + rest.match(/.{0,25}(\\[a-zA-Z]+|\$).{0,25}/)[0] + '"');
  if (/ — | – /.test(rest)) fail(where, 'dash used as punctuation near "' + rest.match(/.{0,25}( — | – ).{0,25}/)[0] + '"');
};
const pair = (p, where) => { if (!p || !p[0] || !p[1]) { fail(where, 'missing English or Chinese text'); return; } if (!/[\u4e00-\u9fff]/.test(p[1]) && /[A-Za-z]{4}/.test(p[1].replace(/\\\(.*?\\\)|\\\[.*?\\\]/g, ''))) fail(where, 'the second text is not Chinese'); if (/[\u4e00-\u9fff]/.test(p[0])) fail(where, 'Chinese inside the English text'); [p[0], p[1]].forEach(t => scan(t, where)); };

const [A, B] = DECK.sessions, SIDE = DECK.side, ALL = [...A.slides, ...B.slides, ...SIDE], all = ALL.map(s => s.id);
ALL.forEach(s => {
  const list = A.slides.includes(s) ? 1 : B.slides.includes(s) ? 2 : 0, k = [SIDE, A.slides, B.slides][list].indexOf(s) + 1, w = list ? `part ${list}, slide ${k} (${s.id})` : `side trail ${k} (${s.id})`;
  const need = ['id', 'vis', 'title', 'kicker', 'idea'].concat(list ? ['part', 'minutes', 'say', 'beats'] : ['short'], list === 1 ? ['height'] : list === 2 ? ['depth', 'recall'] : [], list === 2 ? [] : ['ai', 'quiz', 'traps']);
  for (const f of need) if (!s[f] || (Array.isArray(s[f]) && !s[f].length)) fail(w, `missing ${f}`);
  if (!FIGURES.has(s.vis)) fail(w, `no figure called ${s.vis}`);
  for (const id of s.more || []) if (!all.includes(id) || id === s.id) fail(w, `"more" points to ${id}`);
  for (const [, id] of s.links || []) if (!all.includes(id)) fail(w, `a button points to ${id}`);
  if (list && !DECK.sessions[list - 1].groups[s.part]) fail(w, `unknown group ${s.part}`);
  ['title', 'kicker', 'say'].forEach(f => scan(s[f], `${w} ${f}`));
  if (s.formula) render(s.formula, true, `${w} formula`);
  (s.beats || []).forEach((b, j) => { beats++; const wb = `${w} demo step ${j + 1}`; if (!b.t || !b.say || typeof b.do !== 'function') fail(wb, 'needs t, do and say'); scan(b.t, wb); scan(b.say, wb); if (b.t.replace(/\\\(.*?\\\)/g, 'xxx').length > 62) fail(wb, 'title is long: ' + b.t.length); });
  if (s.ai) {
    if (!['core', 'part', 'background'].includes(s.ai.level)) fail(w, 'ai.level must be core, part or background');
    scan(s.ai.where, `${w} ai.where`); if (!s.ai.where) fail(w, 'ai.where is empty');
    if (!(s.ai.asks && s.ai.asks.length)) fail(w, 'ai.asks is empty'); else s.ai.asks.forEach(p => pair(p, `${w} ai.asks`));
    if (s.ai.seen) pair(s.ai.seen, `${w} ai.seen`);
  }
  (s.idea || []).forEach(p => pair(p, `${w} idea`));
  (s.formulas || []).forEach(f => { render(f[0], true, `${w} formulas`); pair([f[1], f[2]], `${w} formula note`); });
  if (s.example) { scan(s.example.title, `${w} example`); pair([s.example.en, s.example.zh], `${w} example`); }
  for (const f of ['traps', 'open']) (s[f] || []).forEach(p => pair(p, `${w} ${f}`));
  if (s.open && s.open.length !== 2) fail(w, 'open needs two items: settled, open');
  if (s.data) pair(s.data, `${w} data`);
  if (s.table) s.table.rows.forEach(r => { if (r.length !== s.table.head.length) fail(w, 'table row length'); r.forEach(c => scan(c, `${w} table`)); });
  (s.read || []).forEach(r => { papers++; if (!r.t || !r.yr || !(r.id || r.at)) fail(w, `paper "${r.t}" needs a title, a year and a place`); if (r.id && !/^\d{4}\.\d{4,5}$/.test(r.id)) fail(w, `odd arXiv number ${r.id}`); if (r.why) pair(r.why, `${w} read`); });
  if (s.overlap) { scan(s.overlap.text, `${w} overlap`); s.overlap.go.forEach(id => { if (!all.includes(id)) fail(w, `"overlap" points to ${id}`); }); }
  (s.recall || []).forEach(r => { recalls++; pair(r.q, `${w} recall`); pair(r.a, `${w} recall answer`); });
  (s.quiz || []).forEach((q, j) => {
    questions++;
    const wq = `${w} question ${j + 1}`;
    scan(q.q, wq); (q.options || []).forEach(o => scan(o, wq)); pair(q.why, wq);
    if (q.type === 'mc' && !(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)) fail(wq, 'answer index out of range');
    else if (q.type === 'num' && !(typeof q.answer === 'number' && q.tol > 0)) fail(wq, 'numeric answer needs a tolerance');
    else if (q.type === 'tf' && typeof q.answer !== 'boolean') fail(wq, 'true/false answer must be boolean');
    else if (!['mc', 'num', 'tf'].includes(q.type)) fail(wq, `unknown type ${q.type}`);
  });
});
/* one arXiv number, one title */
const cited = {}; ALL.forEach(s => (s.read || []).forEach(r => { if (r.id) { if (cited[r.id] && cited[r.id] !== r.t) fail(s.id, `arXiv:${r.id} has two titles`); cited[r.id] = r.t; } }));
const planned = new Set();
(B.plan.rows || []).forEach(r => { r.go.forEach(id => { planned.add(id); if (!B.slides.some(s => s.id === id)) fail('study plan', `unknown page ${id}`); }); if (!r.doIt || !r.test) fail('study plan', `${r.name} is incomplete`); });
B.slides.forEach(s => { if (!planned.has(s.id)) fail('study plan', `no sitting reads ${s.id}`); });
const reached = new Set(), ids = A.slides.map(s => s.id);
for (const r of DECK.aiMap) {
  if (!['yes', 'part', 'no'].includes(r.cover)) fail('aiMap ' + r.n, 'cover must be yes, part or no');
  for (const id of r.slides) if (!ids.includes(id)) fail('aiMap ' + r.n, `unknown slide ${id}`);
  for (const id of r.side || []) { reached.add(id); if (!SIDE.some(s => s.id === id)) fail('aiMap ' + r.n, `unknown side trail ${id}`); }
  if (r.cover !== 'yes' && !(r.side || []).length && !r.note) fail('aiMap ' + r.n, 'not fully covered, and neither a side trail nor a note says where to study it');
  if ((r.cover === 'no') !== (r.slides.length === 0)) fail('aiMap ' + r.n, 'a topic is "no" exactly when it lists no slides');
}
for (const s of SIDE) if (!reached.has(s.id)) fail('aiMap', `no row leads to the side trail ${s.id}`);
if (new Set(all).size !== all.length) fail('deck', 'duplicate page ids');
/* every recorded data set that a figure reads must be there, and nothing else */
const used = new Set((figs.match(/\bDATA\.\w+/g) || []).map(x => x.slice(5))), have = new Set(fs.readdirSync(path.join(__dirname, 'data')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)));
used.forEach(d => { if (!have.has(d)) fail('data', `${d}.json is missing: run the experiment that writes it`); }); have.forEach(d => { if (!used.has(d)) fail('data', `${d}.json is not used by any figure`); });
/* names must be unique, because all scripts end up in one scope */
const names = {}; files.filter(f => f.endsWith('.js')).forEach(f => (read(f).match(/^(?:const|let|function|class) +[A-Za-z_$][\w$]*/gm) || []).forEach(m => { const n = m.split(/ +/)[1]; if (names[n]) fail(f, `${n} is already declared in ${names[n]}`); names[n] = f; }));
/* the GitHub Pages copy must be the same build as the tutorial file */
const built = path.join(root, 'Artificial-Intelligence/Optimization_for_Deep_Learning_Tutorial.html'), pages = path.join(root, 'docs/deep-learning/index.html');
if (!fs.existsSync(built) || !fs.existsSync(pages)) fail('build', 'not built yet: run python3 tools/tutorial-dl/build.py');
else {
  if (!fs.readFileSync(built).equals(fs.readFileSync(pages))) fail('docs/deep-learning/index.html', 'differs from the built tutorial: run python3 tools/tutorial-dl/build.py');
  const newest = Math.max(...files.map(f => fs.statSync(dir(f)).mtimeMs), ...[...have].map(d => fs.statSync(path.join(__dirname, 'data', d + '.json')).mtimeMs));
  if (fs.statSync(built).mtimeMs < newest) console.log('note: the build is older than the sources');
}
const min = (l, f) => l.filter(f).reduce((a, s) => a + s.minutes, 0);
console.log(`Part 1: ${A.slides.length} slides, ${min(A.slides, () => 1)} min (${min(A.slides, s => !s.optional)} short). Part 2: ${B.slides.length} slides, ${min(B.slides, () => 1)} min (${min(B.slides, s => !s.optional)} short). ${SIDE.length} side trails.`);
console.log(`${beats} demo steps, ${math} formulas, ${questions} exam questions, ${recalls} recall questions, ${papers} papers: ${problems ? problems + ' problem(s)' : 'all good'}`);
process.exit(problems ? 1 : 0);
