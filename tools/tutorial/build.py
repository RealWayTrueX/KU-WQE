#!/usr/bin/env python3
"""Build the optimization tutorial into one self-contained HTML file.

    python3 tools/tutorial/build.py            # writes Artificial-Intelligence/AI_Optimization_Tutorial.html
                                               # and the same file as docs/index.html (the GitHub Pages site)
    python3 tools/tutorial/build.py --fonts    # also re-subset the text fonts (needs fonttools + brotli and the TTFs)

Sources live in tools/tutorial/src:
    content-1.js, content-2.js, content-3.js   slide text, review notes and practice questions
    visuals-core.js, visuals-slides.js         the interactive figures
    app.js, style.css, template.html           the deck itself

The output has no external requests: KaTeX (taken from the copy bundled with the AI notes),
its fonts and the two text faces are inlined, so the file can be copied anywhere and opened offline.
"""
import base64
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
HERE = ROOT / 'tools' / 'tutorial'
SRC = HERE / 'src'
FONTS = HERE / 'fonts'
KATEX = ROOT / 'Artificial-Intelligence' / 'notes' / 'assets' / 'katex'
OUT = ROOT / 'Artificial-Intelligence' / 'AI_Optimization_Tutorial.html'
# GitHub Pages serves the docs/ folder of main, so the project page is this one file and nothing else in the repository.
PAGES = ROOT / 'docs' / 'index.html'

JS_ORDER = ['visuals-core.js', 'content-1.js', 'content-2.js', 'content-3.js', 'content-side-1.js',
            'content-side-2.js', 'visuals-slides.js', 'visuals-side-1.js', 'visuals-side-2.js', 'app.js']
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
# Where the original TTFs live on the machine that made the subsets (only needed for --fonts).
FONT_SOURCES = {
    'FiraSans-Regular': '/usr/share/fonts/truetype/google-fonts/ofl/firasans/FiraSans-Regular.ttf',
    'FiraSans-Italic': '/usr/share/fonts/truetype/google-fonts/ofl/firasans/FiraSans-Italic.ttf',
    'FiraSans-Medium': '/usr/share/fonts/truetype/google-fonts/ofl/firasans/FiraSans-Medium.ttf',
    'FiraSans-SemiBold': '/usr/share/fonts/truetype/google-fonts/ofl/firasans/FiraSans-SemiBold.ttf',
    'Gelasio': '/usr/share/fonts/truetype/google-fonts/ofl/gelasio/Gelasio[wght].ttf',
    'Gelasio-Italic': '/usr/share/fonts/truetype/google-fonts/ofl/gelasio/Gelasio-Italic[wght].ttf',
}
UNICODES = ('U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+0177,U+0370-03FF,U+2010-2027,U+2030-203A,'
            'U+2070-2079,U+207A-207B,U+2080-2089,U+2190-2193,U+2202,U+2207,U+2212,U+221A,U+221E,U+2248,U+2260,U+2264-2265')


def b64(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')


def subset_fonts():
    from fontTools import subset
    FONTS.mkdir(exist_ok=True)
    for stem, src in FONT_SOURCES.items():
        out = FONTS / (stem + '.woff2')
        subset.main([src, '--unicodes=' + UNICODES, '--flavor=woff2', '--layout-features=kern,liga,tnum,lnum,frac,sups,subs',
                     '--output-file=' + str(out)])
        print(f'  subset {stem}: {out.stat().st_size / 1024:.0f} kB')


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
    out = []
    for family, style, weight, stem in TEXT_FONTS:
        f = FONTS / (stem + '.woff2')
        out.append(f'@font-face{{font-family:"{family}";font-style:{style};font-weight:{weight};font-display:swap;'
                   f'src:url(data:font/woff2;base64,{b64(f)}) format("woff2")}}')
    return '\n'.join(out)


def main():
    if '--fonts' in sys.argv:
        subset_fonts()
    js = '\n'.join((SRC / name).read_text(encoding='utf-8') for name in JS_ORDER)
    katex_js = (KATEX / 'katex.min.js').read_text(encoding='utf-8')
    parts = {
        'KATEX_CSS': katex_css(),
        'FONT_CSS': font_css(),
        'APP_CSS': (SRC / 'style.css').read_text(encoding='utf-8'),
        'KATEX_JS': katex_js.replace('</script', '<\\/script'),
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
    OUT.write_text(html, encoding='utf-8')
    print(f'wrote {OUT.relative_to(ROOT)}  ({OUT.stat().st_size / 1024:.0f} kB)')
    PAGES.parent.mkdir(exist_ok=True)
    PAGES.write_text(html, encoding='utf-8')
    (PAGES.parent / '.nojekyll').touch()      # plain static file: skip the Jekyll build
    print(f'wrote {PAGES.relative_to(ROOT)}  (same file, published by GitHub Pages)')


if __name__ == '__main__':
    main()
