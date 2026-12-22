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

## What the deck holds

- **The talk**: 19 slides (`DECK.slides`), about 48 minutes, or 37 in the short version, which passes over the slides
  marked `optional`. The switch is on the contents page (`G`).
- **Side trails**: 13 pages (`DECK.side`) for what the AI exam asks and the talk leaves out: agents, graph search, A*,
  games, naive Bayes, metrics, overfitting, k-NN, trees, ensembles, CNNs, clustering, PCA. They look like slides and have
  their own review pages, but are not part of the talk; its Next button never leads into them.
- **Mixed practice** (`Q`): draws from every question of the side trails and every marked question of the talk, first the
  unanswered ones, then the ones answered wrongly.
- **Presenter view** (`P`): a second window with the talk track, a clock with the planned time for each slide, and the
  title of the next slide. It follows the deck and can move it. The browser has to allow pop-ups.

Answers, the language switch and the short-version switch are remembered in the browser (`localStorage`).

## What to edit

| File | Holds |
| --- | --- |
| `src/content-1.js`, `content-2.js`, `content-3.js` | Slide titles, one-line messages, formulas, review notes (English and Chinese), worked examples, traps, talk track, minutes, practice questions |
| `src/content-side-1.js`, `content-side-2.js` | The same for the side trails |
| `src/visuals-core.js` | The contour-map renderer, the optimizers (gradient descent, momentum, RMSProp, Adam, Newton) and small UI controls |
| `src/visuals-slides.js`, `visuals-side-1.js`, `visuals-side-2.js` | One interactive figure per page (`VIS.<name>`, referenced by the page's `vis` field) |
| `src/app.js` | Navigation, the review page, practice questions, the contents page, mixed practice, the presenter window, keyboard shortcuts |
| `src/style.css`, `src/template.html` | Layout and look |

Conventions in the content files:

- Text pairs are `[English, 中文]`. Slides themselves are English only; the Chinese appears on the review page and can be
  switched off there (or with the `C` key).
- Math is written as `\( inline \)` and `\[ display \]` inside `String.raw` templates (the `R` tag), so backslashes are
  written once. Never use `$`.
- A slide marked `optional: true` is skipped in the short version of the talk; `minutes` feeds the timing on the contents
  page and the clock of the presenter view; `height` is the slide's height on the trail at the bottom.
- A side trail has no `part`, `minutes`, `height` or `say`. It needs `short`, the name on its trail, and everything on it
  counts as examinable, so nothing is marked with `'ai'`.
- `more: ['id', ...]` lists related pages, slides or side trails; they appear as links on the review page.
- Question types: `mc` (options + index of the answer), `tf` (boolean answer), `num` (numeric answer with a tolerance).
  Options of an `mc` question are shown in a shuffled order that is the same on every visit; add `keep: true` when the
  options form a sequence that should stay in order.

### Marking what is on the AI exam

Each slide has an `ai` object, shown first on its review page:

- `level`: `core` (examinable as taught), `part` (partly) or `background`.
- `where`: the modules and sections of `AI_WQE_notes.html` that cover it.
- `asks`: what an exam question on this looks like, as `[English, 中文]` pairs.
- `seen` (optional): where it appeared in the recalled papers under `Artificial-Intelligence/reference_materials/`.
  Name the paper only if the source does (2023 spring, 2024 fall); the undated recollections are "older recalled papers".

Single items are marked by a trailing `'ai'` in a pair (`[en, zh, 'ai']`, `[tex, en, zh, 'ai']`) or by `ai: true` in an
object (questions, `example`, `table`). Marked items get an "AI" tag in the margin, and the review page can be filtered
to show only them. Mark an item only when the AI notes, the official reading list or a recalled paper supports it.

`DECK.aiMap` at the end of `content-3.js` lists the official syllabus topics with the slides that treat each one. It
feeds the table at the bottom of the contents page (`G` key). `cover` describes the talk alone; `side` lists the side trails
that fill the gap. The checker insists that every topic has a slide, a side trail or a note that says where to study it.

## Checks after an edit

- `node tools/tutorial/check.js` renders every formula with the bundled KaTeX in strict mode and checks that each
  review item has its Chinese gloss, each question a well-formed answer, each page a figure, and that all links and the
  syllabus map are complete. Node is only needed for this check.
- Open the rebuilt file once and click through the figures you touched; their numbers are computed live in the page.
- The build stops if the output would load anything over http(s).

## Fonts

`fonts/` holds Latin and Greek subsets of Fira Sans and Gelasio (both under the SIL Open Font License). They were
produced with `python3 tools/tutorial/build.py --fonts`, which needs `fonttools`, `brotli` and the original TTF files;
rebuilding the deck does not.
