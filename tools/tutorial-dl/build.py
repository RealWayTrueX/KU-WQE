#!/usr/bin/env python3
"""Build the two-part tutorial "Optimization inside deep learning" into one self-contained HTML file.

    python3 tools/tutorial-dl/build.py            # writes Artificial-Intelligence/Optimization_for_Deep_Learning_Tutorial.html
                                                  # and the same file as docs/deep-learning/index.html (GitHub Pages)

This is the second edition of the optimization tutorial. The first one, tools/tutorial, is kept as it is; the two share
no files. Sources live in tools/tutorial-dl/src, recorded experiments in data/ (made by the scripts in experiments/).
The output has no external requests: KaTeX (from the copy bundled with the AI notes), its fonts and the two text faces
are inlined, so the file can be copied anywhere and opened offline.
"""
import base64
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
HERE = ROOT / 'tools' / 'tutorial-dl'
SRC, DATA, FONTS = HERE / 'src', HERE / 'data', HERE / 'fonts'
KATEX = ROOT / 'Artificial-Intelligence' / 'notes' / 'assets' / 'katex'
OUT = ROOT / 'Artificial-Intelligence' / 'Optimization_for_Deep_Learning_Tutorial.html'
PAGES = ROOT / 'docs' / 'deep-learning' / 'index.html'

JS_ORDER = ['core.js', 'outline.js', 'one-1.js', 'one-2.js', 'side-1.js', 'side-2.js', 'side-3.js',
            'two-1.js', 'two-2.js', 'two-3.js', 'two-4.js', 'two-5.js', '@data',
            'figs-one.js', 'figs-side-1.js', 'figs-side-2.js', 'figs-two-1.js', 'figs-two-2.js', 'figs-two-3.js', 'app.js']
# KaTeX font families the deck never uses; leaving them out saves about 90 kB.
KATEX_SKIP = ('Fraktur', 'SansSerif', 'Script', 'Typewriter')
# (css family, style, weight, file stem). Gelasio is a variable font, hence the weight range.
TEXT_FONTS = [
    ('Fira Sans', 'normal', '400', 'FiraSans-Regular'),
    ('Fira Sans', 'italic', '400', 'FiraSans-Italic'),
    ('Fira Sans', 'normal', '500', 'FiraSans-Medium'),
    ('Fira Sans', 'normal', '600', 'FiraSans-SemiBold'),
    ('Gelasio', 'normal', '400 700', 'Gelasio'),
    ('Gelasio', 'italic', '400 700', 'Gelasio-Italic'),
]


def b64(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')


def katex_css():
    css = (KATEX / 'katex.min.css').read_text(encoding='utf-8')

    def face(m):
        block = m.group(0)
        name = re.search(r'url\(fonts/([^)]+?)\.woff2\)', block)
        if not name or any(k in name.group(1) for k in KATEX_SKIP):
            return ''
        data = b64(KATEX / 'fonts' / (name.group(1) + '.woff2'))
        return re.sub(r'src:[^;}]+', f'src:url(data:font/woff2;base64,{data}) format("woff2")', block)

    return re.sub(r'@font-face\{[^}]+\}', face, css)


def font_css():
    return '\n'.join(f'@font-face{{font-family:"{family}";font-style:{style};font-weight:{weight};font-display:swap;'
                     f'src:url(data:font/woff2;base64,{b64(FONTS / (stem + ".woff2"))}) format("woff2")}}'
                     for family, style, weight, stem in TEXT_FONTS)


def data_js():
    """The recorded experiments, one entry per file in data/."""
    files = sorted(DATA.glob('*.json'))
    return 'const DATA = {\n' + ',\n'.join(f'{f.stem}: {json.dumps(json.loads(f.read_text(encoding="utf-8")), separators=(",", ":"))}' for f in files) + '\n};'


def main():
    js = '\n'.join(data_js() if name == '@data' else (SRC / name).read_text(encoding='utf-8') for name in JS_ORDER)
    parts = {
        'KATEX_CSS': katex_css(),
        'FONT_CSS': font_css(),
        'APP_CSS': (SRC / 'style.css').read_text(encoding='utf-8'),
        'KATEX_JS': (KATEX / 'katex.min.js').read_text(encoding='utf-8').replace('</script', '<\\/script'),
        'APP_JS': js.replace('</script', '<\\/script'),
    }
    html = (SRC / 'template.html').read_text(encoding='utf-8')
    for key, value in parts.items():
        token = '/*{{' + key + '}}*/'
        assert token in html, key
        html = html.replace(token, value)
    assert '{{' not in html.split('<script>')[0], 'unfilled placeholder'
    external = re.findall(r'(?:src|href)\s*=\s*["\']https?://', html)
    assert not external, 'the tutorial must not load external resources'
    for out in (OUT, PAGES):
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(html, encoding='utf-8')
        print(f'wrote {out.relative_to(ROOT)}  ({out.stat().st_size / 1024:.0f} kB)')


if __name__ == '__main__':
    main()
