# Two-part tutorial "Optimization inside deep learning": sources and build

`Artificial-Intelligence/Optimization_for_Deep_Learning_Tutorial.html` is generated from this folder. It is one
self-contained file (KaTeX, its fonts, the two text faces and the recorded experiments are inlined), so it can be copied
to any machine and opened offline.

```
python3 tools/tutorial-dl/build.py      # Python 3 only
node tools/tutorial-dl/check.js
```

The build writes the same file twice: the tutorial itself and `docs/deep-learning/index.html`, which GitHub Pages serves
at <https://realwaytruex.github.io/KU-WQE/deep-learning/>. Do not edit `docs/` by hand.

This is the second edition of the optimization tutorial. The first one ("Downhill, from Newton to GPT",
`tools/tutorial/`, the home page of the project site) is kept unchanged, and the two share no files.

## What the deck holds

- **Part 1, Convex ground** (14 slides, about 36 minutes): convex optimization, printed as a land survey map. It follows
  the AI syllabus; every study page says what the exam asks and has practice questions.
- **Part 2, Deep water** (19 slides, about 61 minutes): where optimization acts inside a deep network, printed as a sea
  chart. SGD, Adam, SOAP, Muon; activation functions after Leaky ReLU; batch norm; the loss landscape, the Hessian and
  the edge of stability; weight decay and grokking. Not exam material: its study pages have recall questions, papers to
  read and, in the contents, a plan of six sittings.
- **Side trails** (18 pages): what the AI exam asks and the talk leaves out, including the slides on momentum, Adam,
  backpropagation, initialization and GPT from the first edition.
- **Guided demos**: a slide can have up to five steps. `Next` (or a presentation remote) runs them one after the other
  and then turns the page; the number keys jump to a step.
- **Study pages** (`R`): text on the left, the live figure and the script of each demo step on the right.
- **Presenter view** (`P`): the script for every step, a clock for each part and the next step, in a second window.

Answers, ticks and switches are remembered in the browser (`localStorage`, prefix `ku-wqe-dl-`).

## What to edit

| File | Holds |
| --- | --- |
| `src/outline.js` | The two parts, their chapters and the text conventions |
| `src/one-1.js`, `one-2.js` | Slides of part 1 |
| `src/two-1.js` to `two-5.js` | Slides of part 2; the study plan is at the end of `two-5.js` |
| `src/side-1.js` to `side-3.js` | Side trails and the map of the AI syllabus |
| `src/core.js` | The two colour themes, the contour-map renderer, optimizers, animation clock, controls |
| `src/figs-one.js`, `figs-side-*.js`, `figs-two-*.js` | One figure per page (`VIS.<name>`, named by the page's `vis` field) |
| `src/app.js`, `style.css`, `template.html` | Navigation, study pages, contents, presenter window, look |
| `data/*.json` | Recorded experiments, written by the scripts in `experiments/` |

Conventions:

- Text pairs are `[English, 中文]`. Slides are English only; the Chinese appears on the study pages (`C` switches it off).
- Math is written as `\( inline \)` and `\[ display \]` inside `String.raw` templates (the `R` tag). Never use `$`.
- `beats: [{ t, do, say }]` are the steps of a demo. `do` gets two arguments: `ui`, which works the controls of the
  figure (`slide`, `press`, `check`, `pick`, `tap`), and `fig`, the actions that the figure itself returns.
- A figure is a function `VIS.name(host, ctx)`. It draws into `host`, registers `ctx.onResize(fn)` and may return an
  object with actions for the demo. All scripts end up in one scope, so top-level names must be unique; `check.js` tests it.
- In part 1 a trailing `'ai'` on a pair, or `ai: true` on an object, marks what is examinable. Part 2 has no such marks.
- In part 2, `open` holds two items, what is settled and what is still open; `data` says where the numbers of a figure
  come from; `read` lists papers with their arXiv number.

## The experiments

The figures on SOAP and Muon, batch norm, the loss slices, the Hessian, the edge of stability and grokking show runs that
were really made, on networks small enough for a laptop. Nothing has to be downloaded: the data are the 1,797 handwritten
digits that ship with scikit-learn, and addition modulo 47.

| Script | Writes | Time on one CPU core |
| --- | --- | --- |
| `e1_optimizers.py` | `lr.json`: final loss for 21 learning rates and four optimizers | 4 min |
| `e1b_conditioning.py` | `cond.json`: tuned once, then worse conditioning | about 10 min |
| `e1b_conditioning.py long` | adds to `cond.json` the hardest problem again with 1,200 steps | 30 s |
| `e1c_update_spectrum.py` | `update.json`: singular values of one real update | 10 s |
| `e2_batchnorm.py` | `bn.json`: how the loss varies along the gradient, with and without batch norm | 2 min |
| `e3_slices.py` | `slice.json`: the loss on a plane through three trained networks | 2 min |
| `e4_hessian.py` | `hess.json`: the full Hessian at eleven moments of training | 2 min |
| `e5_edge.py` | `edge.json`: sharpness under full-batch gradient descent | 2 min |
| `e6_grokking.py curves` | `grok.json`: four recorded grokking runs | 7 min |
| `e6_grokking.py delay` | `delay.json`: the delay for nine weight decays, three seeds each | about 15 min |

They need `jax`, `numpy` and `scikit-learn`. Run them inside `experiments/` (they import `common.py`), then build again.
If a run changes, check the numbers quoted in `src/two-*.js`: the texts name values from these files.
