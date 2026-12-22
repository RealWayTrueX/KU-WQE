#!/usr/bin/env python3
"""Build print-ready PDFs from the 13 walkthrough files (串讲精讲 / 模拟卷精讲).

One PDF per walkthrough, written next to its HTML with the same name:
  <Dir>/<Short>_WQE_串讲精讲.pdf, <Dir>/<Short>_WQE_模拟卷2精讲.pdf, AI also 模拟卷3精讲.pdf

The walkthroughs are already bilingual by design (Chinese recap and hints, English full-mark answers),
so there is a single edition. The HTML stays the source of truth: the script opens each file in headless
Chrome, shows every answer, drops the side navigation, applies a print stylesheet and prints to A4.

Usage:
  python3 tools/pdf/build_walkthrough_pdf.py              # all 13
  python3 tools/pdf/build_walkthrough_pdf.py OS SEC       # all walkthroughs of the named subjects
  python3 tools/pdf/build_walkthrough_pdf.py AI3 SEC2     # single files: <SUBJ>1 = 串讲, 2 / 3 = mock sets

Requires the same setup as build_pdf.py (playwright + a Chrome/Chromium binary).
"""
import asyncio
import datetime
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_pdf import MARGIN_MM, PAGE_W_PX, ROOT, SUBJECTS, find_chrome  # noqa: E402

KINDS = {'1': ('串讲精讲', '考纲串讲精讲'), '2': ('模拟卷2精讲', '模拟卷 2 精讲'), '3': ('模拟卷3精讲', '模拟卷 3 精讲')}


def targets():
    out = {}
    for key, (folder, short, name, _zh) in SUBJECTS.items():
        for k, (suffix, label) in KINDS.items():
            src = os.path.join(ROOT, folder, f'{short}_WQE_{suffix}.html')
            if os.path.exists(src):
                out[key + k] = (src, name, label)
    return out


PRINT_CSS = r"""
@page { size: A4; }
html, body { background: #fff !important; }
body { font-size: 9.4pt !important; line-height: 1.5 !important; color: #111 !important; }
nav.toc, .nav-tools { display: none !important; }
.wrap { display: block !important; max-width: none !important; padding: 0 !important; margin: 0 !important; }
main { width: 100% !important; max-width: none !important; margin: 0 !important; padding: 0 !important; }

header.hero { background: none !important; color: #111 !important; border: 0 !important; border-bottom: 1.2pt solid #1d4ed8 !important;
  border-radius: 0 !important; padding: 0 0 6pt !important; margin: 0 0 8pt !important; box-shadow: none !important; }
header.hero * { color: #111 !important; }
header.hero h1 { font-size: 15pt !important; line-height: 1.25 !important; margin: 0 0 3pt !important; }
header.hero p, header.hero .sub { font-size: 8.4pt !important; margin: 2pt 0 !important; color: #444 !important; }
header.hero .how { font-size: 8.4pt !important; background: none !important; border: 0 !important; padding: 0 !important; margin: 3pt 0 0 !important; }
.pdfnote { font-size: 8pt; color: #444; border: 0.6pt solid #c9d3e6; border-radius: 4pt; padding: 4pt 7pt; margin: 6pt 0 8pt; }

section.prob, section.cov, section.ref { border: 0 !important; border-radius: 0 !important; padding: 0 !important; margin: 0 0 10pt !important;
  background: none !important; box-shadow: none !important; break-inside: auto !important; }
section.prob + section.prob { border-top: 0.8pt solid #9aa6b8 !important; padding-top: 2pt !important; }
h2.ph, section.cov h2, section.ref h2 { margin: 8pt 0 6pt !important; padding: 0 0 3pt !important; font-size: 12.2pt !important;
  line-height: 1.3 !important; border-bottom: 0.6pt solid #c9d3e6 !important; break-after: avoid; break-inside: avoid; }
h2.ph .pn { font-size: 8.2pt !important; padding: 1pt 5pt !important; }
h2.ph .pm { font-size: 8.2pt !important; }
.tags { margin: 0 0 5pt !important; gap: 3pt !important; break-after: avoid; }
/* A question block stays whole. Do not add break-after: avoid here: together with the heading rules it makes
   Chrome give up and start the whole problem on a new page, leaving pages three-quarters empty. */
.q, .idea { break-inside: avoid; }
.tag { font-size: 7.4pt !important; padding: 0 5pt !important; }
h3.sh, h3 { margin: 9pt 0 4pt !important; font-size: 10.4pt !important; break-after: avoid; }
h4 { margin: 8pt 0 3pt !important; font-size: 9.8pt !important; break-after: avoid; }
p { margin: 3pt 0 !important; orphans: 2; widows: 2; }
ul, ol { margin: 3pt 0 !important; padding-left: 14pt !important; }
li { margin: 1.5pt 0 !important; }
b { padding: 0 1.5pt !important; }
code { font-size: .88em !important; padding: 0 2.5pt !important; overflow-wrap: anywhere; }

.f, .sym, .note, .trap, .memo, .api { padding: 5pt 8pt !important; margin: 5pt 0 !important; font-size: 8.9pt !important; break-inside: avoid; }
.f .lg, .api .pl, .api .use, .api .sig { font-size: 8.5pt !important; }
.q { padding: 5pt 8pt !important; margin: 7pt 0 4pt !important; font-size: 9pt !important; }
.idea { font-size: 8.8pt !important; margin: 4pt 0 !important; }
.ans { padding: 6pt 9pt !important; margin: 4pt 0 5pt !important; break-inside: auto; }
.ans .al { font-size: 7.4pt !important; padding: 1pt 5pt !important; margin-bottom: 3pt !important; }
/* The label of an answer box must not be left alone at the foot of a page. */
.ans > .al { display: table !important; break-after: avoid; }
.ans .en { font-size: 9.2pt !important; display: block !important; }
.ans::after { display: none !important; }
.ln { margin: 2pt 0 !important; line-height: 1.55 !important; }

.tw { overflow: visible !important; margin: 5pt 0 !important; }
table { font-size: 8.3pt !important; }
th, td { padding: 2.6pt 5pt !important; }
th { font-size: 8.1pt !important; }   /* stays nowrap unless FIT_JS finds the table too wide */
tr, figure, .katex-display { break-inside: avoid; }
thead { display: table-header-group; }

/* code: light background, so it prints cleanly and does not eat toner */
pre { background: #f4f6fa !important; color: #111 !important; border: 0.6pt solid #c9d3e6 !important; border-radius: 4pt !important;
  padding: 5pt 7pt !important; margin: 5pt 0 !important; font-size: 7.9pt !important; line-height: 1.42 !important;
  white-space: pre-wrap !important; overflow-wrap: anywhere !important; overflow: visible !important; break-inside: avoid; }
pre code { color: #111 !important; }
pre .c { color: #4b5563 !important; }
pre b { color: #8a3b00 !important; }

figure { margin: 6pt 0 !important; }
figure svg { max-width: 100% !important; max-height: 118mm !important; height: auto !important; }
figcaption { font-size: 8pt !important; margin-top: 2pt !important; }
.katex { font-size: 1.02em !important; }
.katex-display { margin: 4pt 0 !important; overflow: visible !important; }
.f .fm { overflow: visible !important; }
a { color: inherit !important; text-decoration: none !important; }
"""

PREPARE_JS = r"""
(noteHtml) => {
  document.body.classList.remove('hide-ans');
  document.querySelectorAll('details').forEach(d => d.open = true);
  const hero = document.querySelector('header.hero') || document.querySelector('main');
  const n = document.createElement('div');
  n.className = 'pdfnote';
  n.innerHTML = noteHtml;
  if (hero && hero.matches('header.hero')) hero.after(n); else if (hero) hero.prepend(n);
  // the "jump to" column of the coverage table is useless on paper
  document.querySelectorAll('section.cov table').forEach(t => {
    const heads = [...t.querySelectorAll('thead th')];
    const idx = heads.findIndex(th => /跳转|Jump/i.test(th.textContent));
    if (idx >= 0) t.querySelectorAll('tr').forEach(tr => { const c = tr.children[idx]; if (c) c.remove(); });
  });
}
"""

FIT_JS = r"""
() => {
  let n = 0;
  // display formulas wider than the column: shrink the formula, never the page
  document.querySelectorAll('.katex-display').forEach(d => {
    const k = d.querySelector('.katex');
    if (!k) return;
    const avail = d.clientWidth;
    const inner = k.querySelector('.katex-html') || k;
    const w = Math.max(inner.scrollWidth, k.scrollWidth);
    if (w > avail + 1) { d.style.fontSize = (Math.max(0.5, avail / w * 0.985) * 100).toFixed(1) + '%'; n++; }
  });
  // inline formulas wider than their line
  document.querySelectorAll('p > .katex, li > .katex, td > .katex, div > .katex').forEach(k => {
    const box = k.parentElement.getBoundingClientRect();
    const w = k.getBoundingClientRect().width;
    if (w > box.width + 1) { k.style.fontSize = (Math.max(0.55, box.width / w * 0.97) * 100).toFixed(1) + '%'; n++; }
  });
  // wide tables: let cells wrap, then tighten the font, then scale as a last resort
  document.querySelectorAll('table').forEach(tb => {
    const box = tb.parentElement;
    if (tb.scrollWidth > box.clientWidth + 2) { tb.querySelectorAll('th,td').forEach(c => { c.style.whiteSpace = 'normal'; c.style.overflowWrap = 'anywhere'; }); }
    if (tb.scrollWidth > box.clientWidth + 2) tb.style.fontSize = '7.2pt';
    if (tb.scrollWidth > box.clientWidth + 2) { tb.style.zoom = (box.clientWidth / tb.scrollWidth * 0.985).toFixed(3); n++; }
  });
  const W = document.documentElement.clientWidth, wide = [];
  document.querySelectorAll('main *').forEach(e => {
    const r = e.getBoundingClientRect();
    if (r.width && r.right > W + 2 && !e.closest('.katex') && !e.closest('svg') && !wide.some(x => x.contains(e))) wide.push(e);
  });
  return [n, wide.slice(0, 6).map(e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : '') + ':' + Math.round(e.getBoundingClientRect().right - W))];
}
"""


def footer(subject, label):
    return ('<div style="width:100%;font-family:Inter,Arial,sans-serif;font-size:7.5px;color:#64748b;'
            'padding:0 14mm;display:flex;justify-content:space-between;">'
            f'<span>KU WQE · {subject} · {label}</span>'
            '<span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>')


async def build(keys):
    from playwright.async_api import async_playwright
    all_t = targets()
    stamp = datetime.date.today().isoformat()
    async with async_playwright() as pw:
        chrome = find_chrome()
        browser = await pw.chromium.launch(executable_path=chrome, args=['--no-sandbox']) if chrome else await pw.chromium.launch()
        for key in keys:
            src, name, label = all_t[key]
            out = src[:-5] + '.pdf'
            note = (f'<b>打印版</b>：中文知识精讲与思路 + 英文满分答案，答案全部展开。生成日期 {stamp}，'
                    f'源文件 {os.path.basename(src)}（内容以 HTML 为准，改完 HTML 后重新生成本 PDF）。')
            page = await browser.new_page(viewport={'width': PAGE_W_PX, 'height': 1000})
            await page.goto('file://' + src)
            await page.wait_for_function("document.readyState === 'complete'")
            await page.wait_for_timeout(1200)              # KaTeX auto-render
            await page.emulate_media(media='print')
            await page.add_style_tag(content=PRINT_CSS)
            await page.evaluate(PREPARE_JS, note)
            await page.wait_for_timeout(300)
            n_fit, wide = await page.evaluate(FIT_JS)
            kerr = await page.evaluate("document.querySelectorAll('.katex-error').length")
            await page.pdf(path=out, format='A4', print_background=True, display_header_footer=True,
                           header_template='<span></span>', footer_template=footer(name, label),
                           margin={k: f'{v}mm' for k, v in MARGIN_MM.items()})
            await page.close()
            print(f'{os.path.relpath(out, ROOT):64s} {os.path.getsize(out) / 1e6:5.1f} MB  shrunk={n_fit}'
                  + (f'  KATEX ERRORS: {kerr}' if kerr else '') + (f'  STILL TOO WIDE: {wide}' if wide else ''))
        await browser.close()


def main(argv):
    all_t = targets()
    keys = []
    for a in argv:
        a = a.upper()
        if a in all_t:
            keys.append(a)
        elif a in SUBJECTS:
            keys += [k for k in all_t if k[:-1] == a]
        else:
            sys.exit(f'unknown argument: {a}\nknown: {" ".join(all_t)}\n{__doc__}')
    asyncio.run(build(keys or list(all_t)))


if __name__ == '__main__':
    main(sys.argv[1:])
