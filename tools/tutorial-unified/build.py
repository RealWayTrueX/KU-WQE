#!/usr/bin/env python3
"""Build the unified edition of "Optimization inside deep learning" into one self-contained HTML file.

    python3 tools/tutorial-unified/build.py   # writes Artificial-Intelligence/Optimization_for_Deep_Learning_Tutorial_Unified.html
                                              # and the same file as docs/unified/index.html (GitHub Pages)

Fuses the 11-talk seminar series directory (tools/tutorial-series/) with the full two-part tutorial,
18 AI WQE side trails, 6-sitting self-study plan, and mixed AI exam practice (tools/tutorial-dl/).
Reads both sibling folders strictly read-only and never modifies them.
"""
import importlib.util
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
HERE = ROOT / 'tools' / 'tutorial-unified'
LIB = ROOT / 'tools' / 'tutorial-dl'
SERIES = ROOT / 'tools' / 'tutorial-series'
OUT = ROOT / 'Artificial-Intelligence' / 'Optimization_for_Deep_Learning_Tutorial_Unified.html'
PAGES = ROOT / 'docs' / 'unified' / 'index.html'

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('two_part_build', LIB / 'build.py')
two_part = importlib.util.module_from_spec(spec)
spec.loader.exec_module(two_part)

DL_SHARED = [
    'core.js', 'outline.js',
    'one-1.js', 'one-2.js',
    'side-1.js', 'side-2.js', 'side-3.js',
    'two-1.js', 'two-2.js', 'two-3.js', 'two-4.js', 'two-5.js',
    '@data',
    'figs-one.js', 'figs-side-1.js', 'figs-side-2.js',
    'figs-two-1.js', 'figs-two-2.js', 'figs-two-3.js',
]

SERIES_OWN = ['series.js', 'wording.js', 'figs.js', '@talks', '@schedule']

CLONE_HELPER = """
/* Deep-clone page objects for the Talk Series LIB so wording.js and finishSeries()
   never mutate the original Two-Part Deck (ONE, TWO, DECK.side) texts or AI exam marks. */
function clonePage(x) {
  if (Array.isArray(x)) return x.map(clonePage);
  if (x && typeof x === 'object') {
    const o = {};
    for (const k in x) o[k] = clonePage(x[k]);
    return o;
  }
  return x;
}
"""


def talks():
    return sorted(p for p in (SERIES / 'talks').glob('*.js') if not p.name.startswith('_'))


def patch_series_js(src: str) -> str:
    target = "const LIB = Object.fromEntries([...ONE, ...TWO, ...DECK.side].map(s => [s.id, s]));"
    replacement = "const LIB = Object.fromEntries([...ONE, ...TWO, ...DECK.side].map(s => [s.id, clonePage(s)]));"
    assert target in src, "Expected LIB definition in series.js"
    return CLONE_HELPER + '\n' + src.replace(target, replacement, 1)


def clean_series_css(css: str) -> str:
    replacements = [
        ('.plan { list-style:', 'ol.plan { list-style:'),
        ('.plan li {', 'ol.plan li {'),
        ('.plan li::before {', 'ol.plan li::before {'),
        ('.plan.is-now {', 'ol.plan.is-now {'),
        ('.plan--dt {', 'ol.plan--dt {'),
        ('.plan--dt li {', 'ol.plan--dt li {'),
        ('.plan--dt .plan-min {', 'ol.plan--dt .plan-min {'),
    ]
    for old, new in replacements:
        assert old in css, f"Missing CSS selector in series.css: {old}"
        css = css.replace(old, new)
    return css


def script(skip_app=False):
    schedule = {
        k: v for k, v in json.loads((SERIES / 'schedule.json').read_text(encoding='utf-8')).items()
        if not k.startswith('_')
    }
    parts = [
        two_part.data_js() if n == '@data' else (LIB / 'src' / n).read_text(encoding='utf-8')
        for n in DL_SHARED
    ]
    for n in SERIES_OWN:
        if n == '@talks':
            parts += [p.read_text(encoding='utf-8') for p in talks()]
            parts.append('SERIES.talks.forEach((t, i) => { t.no = i + 1; }); finishSeries();')
        elif n == '@schedule':
            parts.append('const SCHEDULE = ' + json.dumps(schedule, ensure_ascii=False) + ';')
        elif n == 'series.js':
            parts.append(patch_series_js((SERIES / 'src' / n).read_text(encoding='utf-8')))
        else:
            parts.append((SERIES / 'src' / n).read_text(encoding='utf-8'))
    if not skip_app:
        parts.append((HERE / 'src' / 'app.js').read_text(encoding='utf-8'))
    return '\n'.join(parts)


def main():
    titles = [
        re.search(r"^talk\(\{.*?^  title: ['`\"](.+?)['`\"],", p.read_text(encoding='utf-8'), re.M | re.S).group(1)
        for p in talks()
    ]
    search = (
        f'Unified interactive tutorial and seminar series ({len(titles)} talks of 45 to 60 minutes, plus the full two-part '
        f'tutorial Convex ground and Deep water, 18 AI WQE side trails, 6-sitting study plan and mixed AI exam practice): '
        + '; '.join(titles) + '.'
    )
    app_css = (
        (LIB / 'src' / 'style.css').read_text(encoding='utf-8')
        + '\n'
        + clean_series_css((SERIES / 'src' / 'series.css').read_text(encoding='utf-8'))
        + '\n'
        + (HERE / 'src' / 'unified.css').read_text(encoding='utf-8')
    )
    parts = {
        'SEARCH': search.replace('"', '&quot;'),
        'KATEX_CSS': two_part.katex_css(),
        'FONT_CSS': two_part.font_css(),
        'APP_CSS': app_css,
        'KATEX_JS': (two_part.KATEX / 'katex.min.js').read_text(encoding='utf-8').replace('</script', '<\\/script'),
        'APP_JS': script().replace('</script', '<\\/script'),
    }
    html = (HERE / 'src' / 'template.html').read_text(encoding='utf-8')
    for key, value in parts.items():
        token = '/*{{' + key + '}}*/'
        assert token in html, key
        html = html.replace(token, value)
    assert '{{' not in html.split('<script>')[0], 'unfilled placeholder in template'
    external = re.findall(r'(?:src|href)\s*=\s*["\']https?://', html)
    assert not external, f'must not load external resources: {external}'
    for out in (OUT, PAGES):
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(html, encoding='utf-8')
        print(f'wrote {out.relative_to(ROOT)}  ({out.stat().st_size / 1024:.0f} kB, {len(titles)} talks + full 2-part deck + 18 side trails)')


if __name__ == '__main__':
    main()
