#!/usr/bin/env python3
"""Print the AI formula sheet (one A4 sheet, two sides) to PDF.

    python3 tools/pdf/build_formula_sheet.py

Source: Artificial-Intelligence/AI_WQE_formula_sheet.html. The page chooses the largest type size that still fits
each side, so after adding or removing formulas just run this again. The build fails if the result is not exactly
two pages, if a formula does not render, or if a line is wider than its column.

Requires the same setup as build_pdf.py (playwright + a Chrome/Chromium binary).
"""
import asyncio
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_pdf import ROOT, find_chrome  # noqa: E402

SRC = os.path.join(ROOT, 'Artificial-Intelligence', 'AI_WQE_formula_sheet.html')
OUT = SRC[:-5] + '.pdf'

CHECK_JS = r"""
() => {
  const bad = [...document.querySelectorAll('.cols > *, .d')].filter(e => e.scrollWidth > e.clientWidth + 1.5)
    .map(e => e.textContent.slice(0, 60) + ' (+' + (e.scrollWidth - e.clientWidth) + 'px)');
  return { errors: document.querySelectorAll('.katex-error').length, formulas: document.querySelectorAll('.katex').length,
           pt: [...document.querySelectorAll('.side')].map(s => s.dataset.pt), bad };
}
"""


async def main():
    from playwright.async_api import async_playwright
    async with async_playwright() as pw:
        chrome = find_chrome()
        browser = await pw.chromium.launch(executable_path=chrome, args=['--no-sandbox']) if chrome else await pw.chromium.launch()
        page = await browser.new_page(viewport={'width': 1000, 'height': 1200})
        await page.goto('file://' + SRC)
        await page.wait_for_function("document.body.dataset.ready === '1'")
        r = await page.evaluate(CHECK_JS)
        await page.pdf(path=OUT, format='A4', print_background=True, prefer_css_page_size=True)
        await browser.close()
    pages = len(re.findall(rb'/Type\s*/Page[^s]', open(OUT, 'rb').read()))
    print(f'{os.path.relpath(OUT, ROOT)}  {os.path.getsize(OUT) / 1e6:.1f} MB, {pages} pages, {r["formulas"]} formulas, '
          f'type size {" / ".join(r["pt"])} pt')
    problems = [f'{r["errors"]} formulas do not render'] if r['errors'] else []
    problems += ['wider than the column: ' + b for b in r['bad']]
    if pages != 2:
        problems.append(f'{pages} pages instead of 2')
    if problems:
        sys.exit('\n'.join(problems))


if __name__ == '__main__':
    asyncio.run(main())
