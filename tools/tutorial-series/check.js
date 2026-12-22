#!/usr/bin/env node
/* Check the talk series before it is published:

       node tools/tutorial-series/check.js
       node tools/tutorial-series/check.js pages      lists the figures, tables and questions that a talk can use

   Every formula must render in KaTeX strict mode; every talk must fill its slot, be complete (question, plan, script for every step, three
   sentences to take home, questions for the discussion) and point to talks that exist; the background pages must not speak of “part 1” or
   “the next slide” any more; and the two built files must be the same and up to date. It prints one line per talk with its length. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..', '..');
const katex = require(path.join(root, 'Artificial-Intelligence/notes/assets/katex/katex.min.js'));
const js = execFileSync('python3', ['-B', '-c', 'import sys; sys.path.insert(0, "."); import build; print(build.script(True))'], { cwd: __dirname, maxBuffer: 1e8 }).toString();
const el = '({ setAttribute() {}, append() {} })';
const stub = `const document = { createElement: () => ${el}, createElementNS: () => ${el}, createTextNode: () => ({}), documentElement: {} }, window = { matchMedia: null }, katex = { renderToString: () => '' }, localStorage = {};`;
const { SERIES, LIB, VIS, SCHEDULE, WORDING_MISSED } = new Function(stub + js + '\nreturn { SERIES, LIB, VIS, SCHEDULE, WORDING_MISSED };')();

if (process.argv[2] === 'pages') { /* what use(), ask() and askOpen() can take */
  for (const id in LIB) { const p = LIB[id]; console.log(`${id.padEnd(14)} ${p.title}` + (p.beats || []).map((b, i) => `\n${' '.repeat(15)}step ${i + 1}: ${b.t}`).join('') + `\n${' '.repeat(15)}${(p.quiz || []).length} quiz questions, ${(p.recall || []).length} recall questions${p.table ? ', a table' : ''}`); }
  process.exit(0);
}
let problems = 0, math = 0;
const fail = (where, msg) => { problems++; console.log(`${where}: ${msg}`); };
const render = (tex, display, where) => { math++; try { katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: 'error' }); } catch (e) { fail(where, `KaTeX rejects "${tex.slice(0, 70)}": ${e.message.slice(0, 110)}`); } };
/* words that point to a neighbouring page, to the two-part edition or to an exam */
const LOST = /\b[Pp]art (1|2|one|two)\b|\bexams?\b(?! timetabling)|\bexaminers?\b|\bAIMA\b|\bAI course\b|\bsyllabus\b|第[一二]部分|考试|考点|考纲|常考/, NEAR = /\b(next|last|previous) (slides?|page)\b|上一页|下一页|幻灯片上/;
const scan = (str, where, page) => {
  if (typeof str !== 'string') { fail(where, 'text expected, got ' + typeof str); return; }
  const re = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g; let m;
  while ((m = re.exec(str))) render(m[1] != null ? m[1] : m[2], m[1] != null, where);
  const rest = str.replace(re, ''), near = (r, t) => { const k = t.match(r); return t.slice(Math.max(0, k.index - 25), k.index + k[0].length + 25); };
  if (/\\[a-zA-Z]+|\$/.test(rest)) fail(where, 'TeX outside \\( \\) near "' + near(/\\[a-zA-Z]+|\$/, rest) + '"');
  if (/ — | – /.test(rest)) fail(where, 'dash used as punctuation near "' + near(/ — | – /, rest) + '"');
  if (/@[a-z]+/.test(rest)) fail(where, 'unresolved link near "' + near(/@[a-z]+/, rest) + '"');
  if (LOST.test(rest)) fail(where, 'speaks of a part or an exam: "' + near(LOST, rest) + '"');
  if (page && NEAR.test(rest)) fail(where, 'speaks of a neighbouring page: "' + near(NEAR, rest) + '"');
};
const pair = (p, where, page) => { if (!Array.isArray(p) || !p[0] || !p[1]) { fail(where, 'needs English and Chinese'); return; } if (!/[\u4e00-\u9fff]/.test(p[1]) && /[A-Za-z]{4}/.test(p[1].replace(/\\\(.*?\\\)|\\\[.*?\\\]/g, ''))) fail(where, 'the second text is not Chinese'); if (/[\u4e00-\u9fff]/.test(p[0])) fail(where, 'Chinese inside the English text'); scan(p[0], where, page); scan(p[1], where, page); };
const table = (t, where) => t.rows.forEach((r, i) => { if (r.length !== t.head.length) fail(where, `table row ${i + 1} has ${r.length} cells, the head has ${t.head.length}`); r.forEach(c => scan(c, where + ' table')); });

/* ---- the talks */
const T = SERIES.talks, no = Object.fromEntries(T.map(t => [t.id, t.no])), used = new Set(), papers = {}, lines = [];
const paper = (r, where) => { if (!r.t || !r.yr || !(r.id || r.at)) fail(where, `paper "${r.t}" needs a title, a year and a place`); if (r.id) { if (!/^\d{4}\.\d{4,5}$/.test(r.id)) fail(where, `odd arXiv number ${r.id}`); if (papers[r.id] && papers[r.id] !== r.t) fail(where, `arXiv:${r.id} has two titles`); papers[r.id] = r.t; } if (r.why) pair(r.why, where + ' reading'); };
const words = s => (s || '').replace(/\\\(.*?\\\)/g, 'x').split(/\s+/).filter(Boolean).length;
T.forEach(t => {
  const w = `talk ${t.no} (${t.id})`;
  if (T.filter(x => x.id === t.id).length > 1) fail(w, 'two talks have this id');
  if (!/^[a-z]+$/.test(t.id)) fail(w, 'the id may contain only the letters a to z');
  for (const f of ['title', 'zh', 'question', 'about', 'glyph', 'open', 'home', 'discuss']) if (!t[f]) fail(w, `missing ${f}`);
  if (!SERIES.tracks[t.track]) fail(w, `unknown track ${t.track}`);
  if (!SERIES.places[t.place]) fail(w, `unknown place ${t.place}`);
  scan(t.title, w); pair(t.question, w + ' question'); pair(t.about, w + ' about');
  for (const f of ['say', 'place', 'plan'].concat(t.needs.length ? ['needs'] : [])) if (!t.open[f]) fail(w, `open.${f} is missing`);
  if (t.home.length !== 3) fail(w, 'three sentences to take home, please');
  if (t.next.length && !t.closeSay) fail(w, 'closeSay is missing');
  t.needs.forEach(([id, text]) => { if (!no[id]) fail(w, `builds on ${id}, which does not exist`); else if (no[id] >= t.no) fail(w, `builds on talk ${no[id]}, which comes later`); scan(text, w + ' needs'); });
  t.next.forEach(([id, text]) => { if (!no[id]) fail(w, `leads to ${id}, which does not exist`); else if (no[id] <= t.no) fail(w, `leads to talk ${no[id]}, which comes earlier`); scan(text, w + ' next'); });
  t.discuss.forEach(([q, hint]) => { if (!q || !hint) fail(w, 'a discussion question needs a hint'); });
  t.read.forEach(r => paper(r, w));
  t.parts.forEach(p => scan(p, w));
  let spoken = 0;
  t.slides.forEach((s, k) => {
    const ws = `${w}, slide ${k + 1} (${s.id})`;
    if (t.slides.filter(x => x.id === s.id).length > 1) fail(ws, 'two slides of this talk have the same id');
    if (!VIS[s.vis]) fail(ws, `no figure called ${s.vis}`);
    if (!(s.minutes > 0)) fail(ws, 'needs minutes (min)');
    if (!s.title || !s.say) fail(ws, 'needs a title and a script');
    if (['demo', 'book', 'grid', 'ask'].includes(s.kind) && !s.page) fail(ws, 'needs a background page (page)');
    if (s.page) used.add(s.page);
    scan(s.title, ws); if (s.kicker) scan(s.kicker, ws); scan(s.say || '', ws);
    if (s.formula) render(s.formula, true, ws + ' formula');
    if (s.kind !== 'ask' && !s.beats.length) fail(ws, 'has no steps');
    s.beats.forEach((b, j) => { const wb = `${ws}, step ${j + 1}`; if (!b.t || !b.say || typeof b.do !== 'function') fail(wb, 'needs t, say and do'); else { scan(b.t, wb); scan(b.say, wb); } });
    if (s.kind === 'demo') s.beats.forEach((b, j) => { if (b.t && b.t.replace(/\\\(.*?\\\)/g, 'xxx').length > 62) fail(`${ws}, step ${j + 1}`, 'the name of the step is long: ' + b.t.length); });
    if (s.kind === 'book') s.rows.forEach((r, j) => { if (r.length !== 3) fail(`${ws}, line ${j + 1}`, 'needs formula, reason and script'); render(r[0], true, `${ws}, line ${j + 1}`); });
    if (s.kind === 'grid') table(s.table, ws);
    if (s.q) { scan(s.q.q, ws); (s.q.options || []).forEach(o => scan(o, ws)); scan(s.q.why[0], ws); }
    if (s.oq) { scan(s.oq.q[0], ws); scan(s.oq.a[0], ws); }
    /* a slide that refers to its neighbour must not stand next to one that can be skipped */
    const all = [s.say].concat(s.beats.map(b => b.say)).join(' '), prev = t.slides[k - 1], next = t.slides[k + 1];
    if (/\b(last|previous) slides?\b/.test(all) && prev && prev.optional && !s.optional) fail(ws, 'speaks of the last slide, but that one is optional');
    if (/\bnext slide\b/.test(all) && next && next.optional) fail(ws, 'speaks of the next slide, but that one is optional');
    const n = words(s.say) + s.beats.reduce((a, b) => a + words(b.say), 0);
    if (!s.optional) spoken += n / 115 + ({ book: 0.45, demo: 0.45, grid: 0.4 }[s.kind] || 0.15) * s.beats.length + (s.kind === 'ask' ? 1.1 : 0) + (s.kind === 'discuss' ? 4 : 0);
  });
  const sum = all => t.slides.reduce((a, s) => a + (all || !s.optional ? s.minutes : 0), 0), core = sum(false), full = sum(true);
  if (core < SERIES.slot.min) fail(w, `only ${core} minutes without the optional slides`);
  if (full > SERIES.slot.max) fail(w, `${full} minutes with the optional slides`);
  if (spoken < 0.65 * core || spoken > core) fail(w, `the script takes about ${spoken.toFixed(0)} minutes to say, the plan has ${core}`);
  const n = k => t.slides.filter(s => s.kind === k).length;
  lines.push(`${String(t.no).padStart(2)} ${t.id.padEnd(12)} ${String(core).padStart(2)} to ${full} min (reading the script: ${spoken.toFixed(0)}), ${n('demo')} demos, ${n('book')} board pages, ${n('grid')} tables, ${n('ask')} questions`);
});

/* ---- the background pages in use */
WORDING_MISSED.forEach(x => fail('src/wording.js', 'no unique match for ' + x));
used.forEach(id => {
  const p = LIB[id], w = 'background page ' + id; if (!p) { fail(w, 'does not exist'); return; }
  scan(p.title, w, true); if (!p.idea) fail(w, 'has no text');
  for (const f of ['idea', 'traps', 'open']) (p[f] || []).forEach(x => pair(x, `${w} ${f}`, true));
  (p.formulas || []).forEach(f => { render(f[0], true, w + ' formulas'); pair([f[1], f[2]], w + ' formula note', true); });
  if (p.example) { scan(p.example.title, w); pair([p.example.en, p.example.zh], w + ' example', true); }
  if (p.data) pair(p.data, w + ' data', true);
  if (p.table) table(p.table, w);
  (p.read || []).forEach(r => paper(r, w));
  (p.recall || []).forEach(r => { pair(r.q, w + ' recall', true); pair(r.a, w + ' recall answer', true); });
  (p.quiz || []).forEach(q => { scan(q.q, w + ' quiz', true); (q.options || []).forEach(o => scan(o, w + ' quiz')); pair(q.why, w + ' quiz', true); });
});
for (const id in SCHEDULE) if (!no[id]) fail('schedule.json', `no talk called ${id}`);
const readme = fs.readFileSync(path.join(__dirname, 'README.md'), 'utf8');
T.forEach(t => { const row = `| ${t.no} | \`#${t.id}\` | ${t.title.replace(/\u2019/g, "'")} | ${t.needs.map(n => no[n[0]]).sort((a, b) => a - b).join(', ')} |`.replace('|  |', '| |'); if (!readme.includes(row)) fail('README.md', 'the table of talks needs the line ' + row); });

/* ---- the built files */
const out = ['Artificial-Intelligence/Optimization_Talk_Series.html', 'docs/series/index.html'].map(f => path.join(root, f)).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8'));
if (out.length !== 2) fail('output', 'not built yet, run build.py');
else { if (out[0] !== out[1]) fail('output', 'the two files differ, run build.py'); if (!out[0].includes(js.trim().replace(/<\/script/g, '<\\/script').slice(-20000))) fail('output', 'older than the sources, run build.py'); if (/(?:src|href)\s*=\s*["']https?:\/\//.test(out[0])) fail('output', 'loads something from the network'); }

console.log(lines.join('\n'));
console.log(`${T.length} talks, ${T.reduce((a, t) => a + t.slides.length, 0)} slides, ${used.size} background pages, ${math} formulas, ${Object.keys(papers).length} papers: ` + (problems ? `${problems} problem${problems > 1 ? 's' : ''}` : 'no problems'));
process.exit(problems ? 1 : 0);
