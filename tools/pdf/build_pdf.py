#!/usr/bin/env python3
"""Build print-ready PDFs from the six *_WQE_notes.html files.

Two editions per subject, written next to the notes:
  <Short>_WQE_notes_EN.pdf      English only
  <Short>_WQE_notes_EN-ZH.pdf   English text + Chinese hints: hard words and key terms are glossed the
                                first time they appear in each module, Chinese sub-headings are shown,
                                and a glossary is appended.

The HTML notes stay the single source of truth: the script opens each file in headless Chrome, switches it
to English mode, expands every worked solution, applies a print stylesheet and prints to A4.

Usage:
  python3 tools/pdf/build_pdf.py                 # all subjects, both editions
  python3 tools/pdf/build_pdf.py OS AI           # selected subjects (SE AI OS ALG SEC CA)
  python3 tools/pdf/build_pdf.py --edition en    # en | enzh | both
  CHROME=/path/to/chrome python3 tools/pdf/build_pdf.py

Requires: pip install playwright lemminflect   (+ a Chrome/Chromium binary; `playwright install chromium`
works too). Glossaries live in glossary_words.tsv and glossary_phrases.tsv in this folder.
"""
import asyncio
import datetime
import json
import os
import re
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))

SUBJECTS = {
    'SE':  ('Software-Engineering', 'SE', 'Software Engineering', '软件工程'),
    'AI':  ('Artificial-Intelligence', 'AI', 'Artificial Intelligence', '人工智能'),
    'OS':  ('Operating-Systems', 'OS', 'Operating Systems', '操作系统'),
    'ALG': ('Algorithms', 'Algorithms', 'Design and Analysis of Algorithms', '算法设计与分析'),
    'SEC': ('Computer-and-Network-Security', 'Security', 'Computer and Network Security', '计算机与网络安全'),
    'CA':  ('Computer-Architecture', 'CA', 'Computer Architecture', '计算机体系结构'),
}

# Printable width of A4 with the margins used below, in CSS px (96 dpi).
MARGIN_MM = {'top': 13, 'bottom': 15, 'left': 14, 'right': 14}
PAGE_W_PX = round((210 - MARGIN_MM['left'] - MARGIN_MM['right']) / 25.4 * 96)


# ----------------------------------------------------------------------------- glossary
def _read_tsv(name):
    rows = []
    with open(os.path.join(HERE, name), encoding='utf-8') as fh:
        for line in fh:
            line = line.rstrip('\n')
            if not line.strip() or line.startswith('#'):
                continue
            parts = line.split('\t')
            term, zh = parts[0].strip(), parts[1].strip()
            scope = set(parts[2].replace(' ', '').split(',')) if len(parts) > 2 and parts[2].strip() else None
            rows.append((term, zh, scope))
    return rows


def _pick(rows, subj):
    """Subject-scoped rows override unscoped ones; rows scoped to other subjects are dropped."""
    out = {}
    for term, zh, scope in rows:
        key = term.lower()
        if scope is None:
            out.setdefault(key, (term, zh, False))
        elif subj in scope:
            out[key] = (term, zh, True)
    return {k: (t, z) for k, (t, z, _) in out.items()}


def _inflections(word):
    forms = {word}
    try:
        from lemminflect import getAllInflections
        for fs in getAllInflections(word).values():
            forms.update(f.lower() for f in fs)
    except Exception:  # lemminflect missing: fall back to the regular endings
        forms.update({word + 's', word + 'es', word + 'ed', word + 'd', word + 'ing'})
        if word.endswith('e'):
            forms.add(word[:-1] + 'ing')
        if word.endswith('y'):
            forms.update({word[:-1] + 'ies', word[:-1] + 'ied'})
    return {f for f in forms if re.fullmatch(r"[a-z][a-z'-]*", f)}


def load_glossary(subj):
    words = _pick(_read_tsv('glossary_words.tsv'), subj)
    phrases = _pick(_read_tsv('glossary_phrases.tsv'), subj)
    surface = {}
    for key, (term, zh) in words.items():
        for form in _inflections(key):
            if form in words and form != key:
                continue  # another headword owns this exact form
            surface.setdefault(form, [term, zh])
        surface[key] = [term, zh]
    phrase_map, patterns = {}, []
    for key, (term, zh) in sorted(phrases.items(), key=lambda kv: -len(kv[0])):
        toks = [re.escape(t) for t in re.split(r'[\s\-–‑]+', key) if t]
        norm = ' '.join(re.split(r'[\s\-–‑]+', key))
        phrase_map[norm] = [term, zh]
        patterns.append(r'[\s\-–‑]+'.join(toks) + r'(?:e?s)?')
    return {'words': surface, 'phrases': phrase_map, 'phrasePattern': '|'.join(patterns)}


# ----------------------------------------------------------------------------- print stylesheet
PRINT_CSS = r"""
html, body { background: #fff !important; }
body {
  font-family: "Inter", -apple-system, "Helvetica Neue", "Segoe UI", Arial, "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif !important;
  font-size: 9.6pt !important; line-height: 1.5 !important; color: #15202b !important; margin: 0 !important;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
#nav, #menu, nav, button, .lang-bar, .tools, .nav-links, .toc-label { display: none !important; }
main { margin: 0 !important; padding: 0 !important; max-width: none !important; }
a { color: inherit !important; text-decoration: none !important; }

/* cover block */
.hero { border: 0 !important; border-radius: 0 !important; box-shadow: none !important; background: none !important;
        padding: 0 0 10pt !important; margin: 0 0 12pt !important; border-bottom: 2.2pt solid #1f3a5f !important; }
.hero .kicker { font-size: 8pt !important; }
.hero h1 { font-size: 22pt !important; line-height: 1.2 !important; margin: 4pt 0 6pt !important; }
.hero > .bi { display: none !important; }
.hero .meta-row .pill, .hero .pill { font-size: 7.6pt !important; padding: 1.5pt 6pt !important; }
.ed-note { font-size: 9pt; line-height: 1.5; color: #334155; margin: 6pt 0 2pt; }
.ed-note b { color: #1f3a5f; }
.ed-note .zhn { display: block; font-size: 8.6pt; color: #5b6b7d; margin-top: 2pt; }

/* module layout */
section.topic, .syl-grid, section { border: 0 !important; border-radius: 0 !important; box-shadow: none !important;
        background: none !important; padding: 0 !important; margin: 0 0 10pt !important; break-inside: auto !important; }
section.topic { break-before: page; }
.topic-head { border-bottom: 1.6pt solid #1f3a5f !important; padding: 0 0 4pt !important; margin: 0 0 8pt !important; break-after: avoid; }
.topic-head h2, section.topic > h2 { font-size: 16pt !important; line-height: 1.25 !important; }
section.topic > h2 { border-bottom: 1.6pt solid #1f3a5f !important; padding-bottom: 4pt !important; margin: 2pt 0 8pt !important; }
.syl-grid h2 { font-size: 12pt !important; }
h3 { font-size: 11.4pt !important; margin: 12pt 0 5pt !important; padding-top: 7pt !important; break-after: avoid; }
h4 { font-size: 10.2pt !important; margin: 9pt 0 4pt !important; break-after: avoid; }
p, .bi { orphans: 3; widows: 3; }
.bi { margin: 5pt 0 !important; }
li > .bi, td > .bi, .intuition .bi { margin: 0 !important; }
ul, ol { margin: 4pt 0 6pt !important; padding-left: 15pt !important; }
li { margin: 2pt 0 !important; }

/* boxes */
.intuition, .formula-box, .example-box, .trap-box { border-radius: 4pt !important; padding: 6pt 9pt !important; margin: 7pt 0 !important; box-shadow: none !important; }
.intuition, .formula-box { break-inside: avoid; }
.example-box, .trap-box { break-inside: auto; }
.box-head, .f-title { break-after: avoid; }
details { display: block !important; border: 0 !important; padding: 0 !important; margin: 5pt 0 0 !important; background: none !important; }
details > summary { list-style: none !important; cursor: default !important; font-weight: 700 !important; font-size: 8.6pt !important;
        letter-spacing: .04em; text-transform: uppercase; color: #0f766e !important; padding: 0 !important; margin: 0 0 3pt !important;
        border-top: .6pt dashed #9fb3c8; padding-top: 4pt !important; break-after: avoid; }
details > summary::before, details > summary::marker, details > summary::-webkit-details-marker { content: "" !important; display: none !important; }

/* tables */
.tw { overflow: visible !important; border: 0 !important; border-radius: 0 !important; margin: 6pt 0 9pt !important; }
table { width: 100% !important; font-size: 8.3pt !important; line-height: 1.42 !important; border-collapse: collapse !important; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
th, td { padding: 3pt 5pt !important; border: .6pt solid #c3ccd8 !important; vertical-align: top; overflow-wrap: break-word; word-break: normal; }
th, td:first-child { hyphens: none; }
th { background: #eef2f7 !important; text-align: left; }

/* code, math, figures */
pre { font-size: 7.6pt !important; line-height: 1.38 !important; white-space: pre-wrap !important; word-break: break-word;
      padding: 6pt 8pt !important; margin: 6pt 0 !important; border-radius: 3pt !important; break-inside: avoid; overflow: visible !important;
      background: #f5f7fa !important; color: #1e293b !important; border: .6pt solid #d5dbe3 !important; }
pre code, pre code.hljs { background: none !important; color: inherit !important; }
code { font-family: "JetBrains Mono", "DejaVu Sans Mono", Menlo, Consolas, monospace !important; font-size: .92em !important; }
.f-math, .svg-wrap { overflow: visible !important; }
.katex-display { margin: .45em 0 !important; overflow: visible !important; }
.katex-display > .katex { white-space: nowrap; }
.svg-wrap, figure { break-inside: avoid; margin: 8pt 0 !important; }
svg, img { max-width: 100% !important; height: auto !important; }
.svg-wrap svg { border: .6pt solid #c3ccd8 !important; }
figcaption { font-size: 8pt !important; }

/* ---- EN-ZH edition ---- */
.gw { border-bottom: .7pt dotted #0f766e; }
.gz { font-family: "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif; font-size: .78em; font-weight: 500; font-style: normal;
      color: #0b5f58; background: #e9f5f3; border-radius: 2.5pt; padding: 0 2.2pt; margin: 0 1pt 0 2pt; white-space: nowrap;
      letter-spacing: 0; text-transform: none; }
body.gloss-ed h2 > .zh, body.gloss-ed h3 > .zh, body.gloss-ed h4 > .zh,
body.gloss-ed .box-head > .zh, body.gloss-ed .f-title > .zh, body.gloss-ed .tbadge > .zh {
  display: inline !important; font-size: .66em !important; font-weight: 500 !important; color: #5b6b7d !important;
  margin-left: .8em !important; letter-spacing: 0 !important; text-transform: none !important; }
body.gloss-ed .tbadge > .zh { font-size: .9em !important; margin-left: .5em !important; }
body.gloss-ed th > .zh { display: block !important; font-size: .88em !important; font-weight: 500 !important; color: #5b6b7d !important; margin: 0 !important; }
.glossary { break-before: page; }
.glossary h2 { font-size: 16pt; border-bottom: 1.6pt solid #1f3a5f; padding-bottom: 4pt; margin: 2pt 0 4pt; }
.glossary p { font-size: 8.6pt; color: #475569; margin: 0 0 8pt; }
.glossary .cols { columns: 3; column-gap: 14pt; font-size: 8pt; line-height: 1.5; }
.glossary .cols div { break-inside: avoid; padding: .6pt 0; border-bottom: .4pt solid #e5e9ef; }
.glossary .cols b { font-weight: 600; }
.glossary .cols span { color: #0b5f58; margin-left: 4pt; font-family: "Noto Sans CJK SC", "PingFang SC", sans-serif; }
"""

# Every module starts on a new page. When its last page would hold only a few lines, the build sets that module
# slightly tighter (spacing first, then at most 3% on the type) so that the lines fit on the page before.
TIGHT_CSS = r"""
section.tight-1 :is(p, li, .bi, .en, .zh) { line-height: 1.45 !important; }
section.tight-2 :is(p, li, .bi, .en, .zh) { line-height: 1.41 !important; }
section.tight-3 :is(p, li, .bi, .en, .zh) { line-height: 1.38 !important; }
section:is(.tight-1, .tight-2, .tight-3) .katex-html :is(.en, .zh) { line-height: normal !important; }
section:is(.tight-1, .tight-2, .tight-3) :is(.intuition, .formula-box, .example-box, .trap-box) { margin: 5pt 0 !important; padding: 5pt 9pt !important; }
section:is(.tight-1, .tight-2, .tight-3) h3 { margin-top: 8pt !important; padding-top: 5pt !important; }
section:is(.tight-2, .tight-3) table { line-height: 1.34 !important; }
section:is(.tight-2, .tight-3) :is(.tw, figure, .svg-wrap) { margin-top: 4pt !important; margin-bottom: 6pt !important; }
section.tight-3 { font-size: .97em !important; }
"""
SPILL_LINES = 7


def spilling_modules(pdf, titles):
    """Indices of the modules whose last page holds at most SPILL_LINES lines of text (needs pdftotext)."""
    if not shutil.which('pdftotext'):
        return []
    pages = subprocess.run(['pdftotext', '-layout', pdf, '-'], capture_output=True, text=True).stdout.split('\f')[:-1]
    flat = [re.sub(r'\s+', '', t) for t in pages]
    count = [len([ln for ln in t.split('\n') if ln.strip() and not re.search(r'\d+ / \d+\s*$', ln)]) for t in pages]
    starts, pos = [], 0
    for title in titles:
        key = re.sub(r'\s+', '', title)
        k = next((i for i in range(pos, len(flat)) if key in flat[i][:len(key) + 90]), None)
        starts.append(k)
        pos = pos if k is None else k + 1
    out = []
    for i, first in enumerate(starts):
        if first is None:
            continue
        nxt = next((k for k in starts[i + 1:] if k is not None), None)
        if nxt is None:                      # last module: ends at the glossary or at the end of the file
            nxt = next((k for k in range(first + 1, len(flat)) if flat[k].startswith('Glossary')), len(flat))
        if nxt - first > 1 and count[nxt - 1] <= SPILL_LINES:
            out.append(i)
    return out


# ----------------------------------------------------------------------------- in-page preparation
PREPARE_JS = r"""
(cfg) => {
  const used = new Map();
  document.body.className = 'lang-en print-ed' + (cfg.gloss ? ' gloss-ed' : '');
  document.querySelectorAll('#nav, #menu, nav, button').forEach(e => e.remove());
  document.querySelectorAll('details').forEach(d => {
    d.open = true;
    const en = d.querySelector(':scope > summary .en');
    if (en) en.textContent = 'Solution';
    const zh = d.querySelector(':scope > summary .zh');
    if (zh) zh.textContent = '解答';
  });
  document.querySelectorAll('.topic[hidden], [data-prio]').forEach(e => { e.hidden = false; e.style.display = ''; });

  // edition note on the cover block
  const hero = document.querySelector('.hero') || document.querySelector('main');
  const note = document.createElement('div');
  note.className = 'ed-note';
  note.innerHTML = cfg.noteHtml;
  const meta = hero.querySelector('.meta-row');
  if (meta) hero.insertBefore(note, meta); else hero.appendChild(note);

  if (cfg.gloss) {
    const SKIP = '.zh, .katex, code, pre, svg, script, style, h1, h2, h3, h4, summary, .box-head, .f-title, th, ' +
                 '.kicker, .tbadge, .tmeta, figcaption, .hero, .syl-grid, #syllabus, .gz, .ed-note, .glossary';
    const phraseRe = cfg.g.phrasePattern
      ? new RegExp('(?<![A-Za-z0-9])(?:' + cfg.g.phrasePattern + ')(?![A-Za-z0-9])', 'gi') : null;
    const wordRe = /[A-Za-z][A-Za-z']*/g;
    const normPhrase = s => s.toLowerCase().replace(/[\s\-–‑]+/g, ' ');
    const lookupPhrase = s => {
      const n = normPhrase(s);
      return cfg.g.phrases[n] || cfg.g.phrases[n.replace(/s$/, '')] || cfg.g.phrases[n.replace(/es$/, '')] || null;
    };
    const sections = [...document.querySelectorAll('main section.topic')];
    (sections.length ? sections : [document.querySelector('main')]).forEach(sec => {
      const seen = new Set();
      const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, {
        acceptNode: n => (!n.nodeValue.trim() || n.parentElement.closest(SKIP)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        const text = node.nodeValue;
        const hits = [];
        const taken = [];
        if (phraseRe) {
          phraseRe.lastIndex = 0;
          let m;
          while ((m = phraseRe.exec(text))) {
            const e = lookupPhrase(m[0]);
            if (e) { hits.push([m.index, m.index + m[0].length, e]); taken.push([m.index, m.index + m[0].length]); }
          }
        }
        wordRe.lastIndex = 0;
        let w;
        while ((w = wordRe.exec(text))) {
          const s = w.index, t = s + w[0].length;
          if (taken.some(([a, b]) => s < b && t > a)) continue;
          if (text[s - 1] === '-' || text[t] === '-') continue;       // part of a hyphenated compound
          if (/^[A-Z]{2,}/.test(w[0])) continue;                      // acronyms
          const e = cfg.g.words[w[0].toLowerCase()];
          if (e) hits.push([s, t, e]);
        }
        if (!hits.length) continue;
        hits.sort((a, b) => a[0] - b[0]);
        const frag = document.createDocumentFragment();
        let pos = 0, changed = false;
        for (const [s, t, e] of hits) {
          const key = e[0].toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key); used.set(key, e); changed = true;
          frag.appendChild(document.createTextNode(text.slice(pos, s)));
          const gw = document.createElement('span'); gw.className = 'gw'; gw.textContent = text.slice(s, t);
          const gz = document.createElement('span'); gz.className = 'gz'; gz.textContent = e[1];
          if (/^[,.;:!?)\]]/.test(text.slice(t))) gz.style.marginRight = '0';   // no gap before punctuation
          frag.appendChild(gw); frag.appendChild(gz);
          pos = t;
        }
        if (changed) { frag.appendChild(document.createTextNode(text.slice(pos))); node.parentNode.replaceChild(frag, node); }
      }
    });
    // glossary appendix
    const items = [...used.values()].sort((a, b) => a[0].toLowerCase().localeCompare(b[0].toLowerCase()));
    const sec = document.createElement('section');
    sec.className = 'glossary';
    sec.innerHTML = '<h2>Glossary <span style="font-size:.6em;font-weight:500;color:#5b6b7d;margin-left:.8em">词表</span></h2>' +
      '<p>All ' + items.length + ' terms glossed in this booklet, in alphabetical order. ' +
      '<span style="font-family:\'Noto Sans CJK SC\',sans-serif">本册标注过的全部词条，按字母顺序排列。</span></p>' +
      '<div class="cols">' + items.map(e => '<div><b></b><span></span></div>').join('') + '</div>';
    const rows = sec.querySelectorAll('.cols div');
    items.forEach((e, i) => { rows[i].querySelector('b').textContent = e[0]; rows[i].querySelector('span').textContent = e[1]; });
    document.querySelector('main').appendChild(sec);
  }
  return used.size;
}
"""

FIT_JS = r"""
() => {
  // shrink display formulas that are wider than the text column
  let n = 0;
  document.querySelectorAll('.katex-display').forEach(d => {
    const k = d.querySelector('.katex');
    if (!k) return;
    const avail = d.clientWidth;
    const inner = k.querySelector('.katex-html') || k;
    const w = Math.max(inner.scrollWidth, k.scrollWidth);
    if (w > avail + 1) { const f = Math.max(0.5, avail / w * 0.985); d.style.fontSize = (f * 100).toFixed(1) + '%'; n++; }
  });
  // wide tables: tighten the font instead of clipping
  document.querySelectorAll('.tw').forEach(t => {
    const tb = t.querySelector('table');
    if (tb && tb.scrollWidth > t.clientWidth + 2) { tb.style.fontSize = '7.4pt'; tb.style.overflowWrap = 'anywhere'; }
    if (tb && tb.scrollWidth > t.clientWidth + 2) tb.style.zoom = (t.clientWidth / tb.scrollWidth * 0.985).toFixed(3);
  });
  // report anything still wider than the page (Chrome would silently shrink the whole document to fit)
  const W = document.documentElement.clientWidth, wide = [];
  document.querySelectorAll('main *').forEach(e => {
    const r = e.getBoundingClientRect();
    if (r.width && r.right > W + 2 && !e.closest('.katex') && !wide.some(x => x.contains(e))) wide.push(e);
  });
  return [n, wide.slice(0, 6).map(e => e.tagName.toLowerCase() + (e.className && e.className.baseVal === undefined ? '.' + String(e.className).split(' ')[0] : '') + ':' + Math.round(e.getBoundingClientRect().right - W))];
}
"""


def footer(subject, edition):
    return ('<div style="width:100%;font-family:Inter,Arial,sans-serif;font-size:7.5px;color:#64748b;'
            'padding:0 14mm;display:flex;justify-content:space-between;">'
            f'<span>KU WQE · {subject} · {edition}</span>'
            '<span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>')


def find_chrome():
    for c in (os.environ.get('CHROME'), shutil.which('google-chrome'), shutil.which('chromium'),
              shutil.which('chromium-browser'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'):
        if c and os.path.exists(c):
            return c
    return None  # let Playwright use its bundled Chromium


def revision():
    try:
        h = subprocess.run(['git', '-C', ROOT, 'rev-parse', '--short', 'HEAD'], capture_output=True, text=True).stdout.strip()
    except Exception:
        h = ''
    return h


async def build(subjects, editions):
    from playwright.async_api import async_playwright
    stamp = datetime.date.today().isoformat()
    async with async_playwright() as pw:
        chrome = find_chrome()
        browser = await pw.chromium.launch(executable_path=chrome, args=['--no-sandbox']) if chrome else await pw.chromium.launch()
        for key in subjects:
            folder, short, name, name_zh = SUBJECTS[key]
            src = os.path.join(ROOT, folder, f'{short}_WQE_notes.html')
            for ed in editions:
                gloss = ed == 'enzh'
                out = os.path.join(ROOT, folder, f'{short}_WQE_notes_{"EN-ZH" if gloss else "EN"}.pdf')
                if gloss:
                    note = ('<b>English edition with Chinese hints.</b> Hard words and key terms carry a Chinese gloss '
                            'the first time they appear in each module, sub-headings are shown in both languages, and every '
                            'gloss is collected in the glossary at the end. Worked solutions are printed in full.'
                            f'<span class="zhn">英文为主、中文提示版：难词与关键术语在每个模块首次出现时标注中文，小标题中英并列，'
                            f'文末附词表；例题解答全部展开。生成日期 {stamp}，源文件 {short}_WQE_notes.html。</span>')
                else:
                    note = ('<b>English edition.</b> Printed from the English mode of the HTML notes; worked solutions are '
                            f'printed in full. Generated {stamp} from {short}_WQE_notes.html.')
                page = await browser.new_page(viewport={'width': PAGE_W_PX, 'height': 1000})
                await page.goto('file://' + src)
                await page.wait_for_function("document.readyState === 'complete'")
                await page.wait_for_timeout(1200)          # KaTeX auto-render + highlight.js
                await page.emulate_media(media='print')
                await page.add_style_tag(content=PRINT_CSS)
                n_gloss = await page.evaluate(PREPARE_JS, {'gloss': gloss, 'noteHtml': note,
                                                           'g': load_glossary(key) if gloss else None})
                await page.wait_for_timeout(300)
                n_fit, wide = await page.evaluate(FIT_JS)

                async def print_pdf():
                    await page.pdf(path=out, format='A4', print_background=True, display_header_footer=True,
                                   header_template='<span></span>',
                                   footer_template=footer(name, 'English + 中文提示' if gloss else 'English edition'),
                                   margin={k: f'{v}mm' for k, v in MARGIN_MM.items()})

                await print_pdf()
                titles = await page.evaluate("""() => [...document.querySelectorAll('main section.topic')].map(e => {
                    const t = e.querySelector('h2 .en') || e.querySelector('h2'); return t ? t.textContent.trim() : ''; })""")
                await page.add_style_tag(content=TIGHT_CSS)
                level = {}
                for _ in range(4):                          # pull back the last few lines of modules that spill over
                    spill = spilling_modules(out, titles)
                    if not spill:
                        break
                    for i in spill:
                        level[i] = (level.get(i, 0) + 1) % 4  # 3 steps, then back to normal spacing
                    await page.evaluate("""(lv) => [...document.querySelectorAll('main section.topic')].forEach((e, i) => {
                        for (const k of [1, 2, 3]) e.classList.toggle('tight-' + k, lv[i] === k); })""", {str(k): v for k, v in level.items()})
                    await print_pdf()
                await page.close()
                size = os.path.getsize(out) / 1e6
                tight = ','.join(f'{i + 1}:{v}' for i, v in sorted(level.items()) if v)
                print(f'{os.path.relpath(out, ROOT):62s} {size:5.1f} MB  glossed={n_gloss:4d}  formulas-shrunk={n_fit}'
                      + (f'  tightened={tight}' if tight else '')
                      + (f'  STILL TOO WIDE: {wide}' if wide else ''))
        await browser.close()


def main(argv):
    editions = ['en', 'enzh']
    subjects = []
    it = iter(argv)
    for a in it:
        if a == '--edition':
            v = next(it)
            editions = ['en', 'enzh'] if v == 'both' else [v]
        elif a.upper() in SUBJECTS:
            subjects.append(a.upper())
        else:
            sys.exit(f'unknown argument: {a}\n{__doc__}')
    asyncio.run(build(subjects or list(SUBJECTS), editions))


if __name__ == '__main__':
    main(sys.argv[1:])
