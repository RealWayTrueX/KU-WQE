# Optimization tutorial: sources and build

`Artificial-Intelligence/AI_Optimization_Tutorial.html` is generated from this folder. It is one self-contained file
(KaTeX, its fonts and the two text faces are inlined), so it can be copied to any machine and opened offline.

```
python3 tools/tutorial/build.py
```

Only Python 3 is needed. KaTeX is read from `Artificial-Intelligence/notes/assets/katex/`.

The build writes the same file twice: the tutorial itself and `docs/index.html`. GitHub Pages publishes the `docs/`
folder of `main`, so the project page <https://realwaytruex.github.io/KU-WQE/> is this tutorial and nothing else in the
repository. Do not edit `docs/` by hand; `node tools/tutorial/check.js` fails if the two copies differ.

## What to edit

| File | Holds |
| --- | --- |
| `src/content-1.js`, `content-2.js`, `content-3.js` | Slide titles, one-line messages, formulas, review notes (English and Chinese), worked examples, traps, talk track, minutes, practice questions |
| `src/visuals-core.js` | The contour-map renderer, the optimizers (gradient descent, momentum, RMSProp, Adam, Newton) and small UI controls |
| `src/visuals-slides.js` | One interactive figure per slide (`VIS.<name>`, referenced by a slide's `vis` field) |
| `src/app.js` | Navigation, the review page, practice questions, the slide index, keyboard shortcuts |
| `src/style.css`, `src/template.html` | Layout and look |

Conventions in the content files:

- Text pairs are `[English, 中文]`. Slides themselves are English only; the Chinese appears on the review page and can be
  switched off there (or with the `C` key).
- Math is written as `\( inline \)` and `\[ display \]` inside `String.raw` templates (the `R` tag), so backslashes are
  written once. Never use `$`.
- A slide marked `optional: true` is skipped in the short version of the talk; `minutes` feeds the timing shown in the
  slide index (`G` key).
- Question types: `mc` (options + index of the answer), `tf` (boolean answer), `num` (numeric answer with a tolerance).
  Options of an `mc` question are shown in a shuffled order that is the same on every visit; add `keep: true` when the
  options form a sequence that should stay in order.

### Marking what is on the AI exam

Each slide has an `ai` object, shown first on its review page:

- `level`: `core` (examinable as taught), `part` (partly) or `background`.
- `where`: the modules and sections of `AI_WQE_notes.html` that cover it.
- `asks`: what an exam question on this looks like, as `[English, 中文]` pairs.
- `seen` (optional): where it appeared in the recalled papers under `Artificial-Intelligence/reference_materials/`.

Single items are marked by a trailing `'ai'` in a pair (`[en, zh, 'ai']`, `[tex, en, zh, 'ai']`) or by `ai: true` in an
object (questions, `example`, `table`). Marked items get an "AI" tag in the margin, and the review page can be filtered
to show only them. Mark an item only when the AI notes, the official reading list or a recalled paper supports it.

`DECK.aiMap` at the end of `content-3.js` lists the official syllabus topics with the slides that treat each one. It
feeds the table at the bottom of the slide list (`G` key), including the topics the talk does not cover.

## Checks after an edit

- `node tools/tutorial/check.js` renders every formula with the bundled KaTeX in strict mode and checks that each
  review item has its Chinese gloss and each question a well-formed answer. Node is only needed for this check.
- Open the rebuilt file once and click through the figures you touched; their numbers are computed live in the page.
- The build stops if the output would load anything over http(s).

## Fonts

`fonts/` holds Latin and Greek subsets of Fira Sans and Gelasio (both under the SIL Open Font License). They were
produced with `python3 tools/tutorial/build.py --fonts`, which needs `fonttools`, `brotli` and the original TTF files;
rebuilding the deck does not.
