#!/usr/bin/env python3
"""Build the seminar series "Optimization inside deep learning" into one self-contained HTML file.

    python3 tools/tutorial-series/build.py       # writes Artificial-Intelligence/Optimization_Talk_Series.html
                                                 # and the same file as docs/series/index.html (GitHub Pages)

One file in talks/ is one talk; every *.js there that does not start with an underscore is included, in alphabetical order, and that
order numbers the talks. To add a talk, copy talks/_template.js (see README.md). Who speaks when is in schedule.json.

The live figures, their recorded data, the background pages and the fonts belong to the two-part edition in tools/tutorial-dl and are
read from there. This script never writes to that folder. The output has no external requests.
"""
import importlib.util
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
HERE, LIB = ROOT / 'tools' / 'tutorial-series', ROOT / 'tools' / 'tutorial-dl'
OUT = ROOT / 'Artificial-Intelligence' / 'Optimization_Talk_Series.html'
PAGES = ROOT / 'docs' / 'series' / 'index.html'

sys.dont_write_bytecode = True                    # nothing is written into the other folder, not even a cache
spec = importlib.util.spec_from_file_location('two_part_build', LIB / 'build.py')
two_part = importlib.util.module_from_spec(spec)
spec.loader.exec_module(two_part)

# From the two-part edition: drawing code, background pages, recorded experiments, figures. Its own page logic (app.js) is not used.
SHARED = ['core.js', 'outline.js', 'one-1.js', 'one-2.js', 'side-3.js', 'two-1.js', 'two-2.js', 'two-3.js', 'two-4.js', 'two-5.js', '@data',
          'figs-one.js', 'figs-side-1.js', 'figs-two-1.js', 'figs-two-2.js', 'figs-two-3.js']
OWN = ['series.js', 'wording.js', 'figs.js', '@talks', '@schedule', 'app.js']


def talks():
    return sorted(p for p in (HERE / 'talks').glob('*.js') if not p.name.startswith('_'))


def script(skip_app=False):
    """The whole JavaScript of the page, in order. check.js asks for it without the page logic."""
    schedule = {k: v for k, v in json.loads((HERE / 'schedule.json').read_text(encoding='utf-8')).items() if not k.startswith('_')}
    parts = [two_part.data_js() if n == '@data' else (LIB / 'src' / n).read_text(encoding='utf-8') for n in SHARED]
    for n in OWN:
        if n == '@talks':
            parts += [p.read_text(encoding='utf-8') for p in talks()]
            parts.append('SERIES.talks.forEach((t, i) => { t.no = i + 1; }); finishSeries();')
        elif n == '@schedule':
            parts.append('const SCHEDULE = ' + json.dumps(schedule, ensure_ascii=False) + ';')
        elif not (skip_app and n == 'app.js'):
            parts.append((HERE / 'src' / n).read_text(encoding='utf-8'))
    return '\n'.join(parts)


def main():
    titles = [re.search(r"^talk\(\{.*?^  title: ['`\"](.+?)['`\"],", p.read_text(encoding='utf-8'), re.M | re.S).group(1) for p in talks()]
    search = f'A seminar series of {len(titles)} talks on optimization and deep learning, each prepared for one speaker: ' + '; '.join(titles) + '. Live demos, derivations, scripts and a presenter window.'
    parts = {
        'SEARCH': search.replace('"', '&quot;'),
        'KATEX_CSS': two_part.katex_css(),
        'FONT_CSS': two_part.font_css(),
        'APP_CSS': (LIB / 'src' / 'style.css').read_text(encoding='utf-8') + (HERE / 'src' / 'series.css').read_text(encoding='utf-8'),
        'KATEX_JS': (two_part.KATEX / 'katex.min.js').read_text(encoding='utf-8').replace('</script', '<\\/script'),
        'APP_JS': script().replace('</script', '<\\/script'),
    }
    html = (HERE / 'src' / 'template.html').read_text(encoding='utf-8')
    for key, value in parts.items():
        token = '/*{{' + key + '}}*/'
        assert token in html, key
        html = html.replace(token, value)
    assert not re.findall(r'(?:src|href)\s*=\s*["\']https?://', html), 'the page must not load external resources'
    for out in (OUT, PAGES):
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(html, encoding='utf-8')
        print(f'wrote {out.relative_to(ROOT)}  ({out.stat().st_size / 1024:.0f} kB, {len(titles)} talks)')


if __name__ == '__main__':
    main()
