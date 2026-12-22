# Talk series "Optimization inside deep learning": sources and build

`Artificial-Intelligence/Optimization_Talk_Series.html` is generated from this folder. It is a list of talks from which the
members of a group pick: one talk is one topic for one speaker, 45 to 60 minutes, with slides, live demos, derivations,
questions to the room, a script and a guide for the speaker. One self-contained file, works offline.

```
python3 tools/tutorial-series/build.py       # Python 3 only
node tools/tutorial-series/check.js
```

The build writes the same file twice: the page itself and `docs/series/index.html`, which GitHub Pages serves at
<https://realwaytruex.github.io/KU-WQE/series/>. Do not edit `docs/` by hand.

## The talks

| No. | Address | Talk | Builds on |
| --- | --- | --- | --- |
| 1 | `#convexity` | Convexity | |
| 2 | `#newton` | Newton's method | 1 |
| 3 | `#descent` | Gradient descent and momentum | 1, 2 |
| 4 | `#constraints` | Penalties and constraints: lasso, KKT, SVM | 1, 3 |
| 5 | `#sgd` | Stochastic gradients and random search | 1, 3 |
| 6 | `#adam` | From SGD to Adam | 3, 5 |
| 7 | `#soap` | SOAP and Muon: two new optimizers | 2, 6 |
| 8 | `#activations` | Activation functions after Leaky ReLU | 3 |
| 9 | `#batchnorm` | Batch normalization | 3, 8 |
| 10 | `#landscape` | The loss landscape and the Hessian | 2, 3 |
| 11 | `#grokking` | Weight decay and grokking | 4, 10 |

An address opens the talk directly, for example `…/series/#newton`; `#newton/guide` opens the guide for its speaker and
`#newton/squared` a single slide. Addresses use the id of a talk and not its number, so they stay valid when talks are added.

Every talk starts by repeating the facts it needs from the others, so it can be given on its own and in any order.

## Adding a talk

1. Copy `talks/_template.js` to `talks/12-yourtopic.js`. The files are read in alphabetical order, and that order gives the
   numbers. To put a talk between two others, rename files (`06b-…` works); links between talks use ids and follow.
2. Fill it in. The template explains every part. `node tools/tutorial-series/check.js pages` lists the live figures, tables
   and practice questions that exist already and can be used with `use`, `grid`, `ask` and `askOpen`.
3. Build and check. `check.js` prints the length of every talk and says what is missing: a talk needs at least 45 minutes
   without its optional slides and at most 60 with them, a script for every step, three sentences to take home, and links
   to talks that exist.
4. Click through the talk once. A demo step that names a control that does not exist stops with an error in the console.

The list on the first page, the numbers in the training loop, "builds on" and "leads to", the guide and the presenter window
are made from the talk's file. The only other thing to edit is the table above; `check.js` prints the line it needs.

For a topic that is new to the project, the same file can add its own background page (`page('name', {…})`) and its own
live figure (`VIS.name = (host, ctx) => {…}`); both are shown in the template. A new group of talks is one entry in
`SERIES.tracks` in `src/series.js`. A new place in the training loop needs an entry in `SERIES.places` and a box in `loopMap`
in `src/figs.js`.

中文速览：加一讲只需要一个文件。复制 `talks/_template.js`，改名为 `talks/12-主题.js`，按里面的注释填写，然后运行上面两条命令；
目录、编号、前后关系、备讲指南都会自动生成。`check.js` 会指出还缺什么、时长是否在 45–60 分钟之内。

## Who speaks when

`schedule.json` holds the speaker and the date of a talk, by its id, and whether it has been given:

```json
{ "newton": { "speaker": "Name", "date": "14 Jan", "done": false } }
```

All three are optional. The names appear in the list; talks that are done are greyed out and stay available. The page is
public, so ask people before you print their names.

## What to edit

| File | Holds |
| --- | --- |
| `talks/*.js` | One talk each: its description, slides and scripts |
| `schedule.json` | Speakers, dates, and what has been given |
| `src/series.js` | Title, tracks, places in the training loop, and the constructors `talk`, `use`, `book`, `grid`, `ask`, `askOpen`, `page` |
| `src/wording.js` | Replacements for the background pages, which were written for a deck in two parts |
| `src/figs.js` | The drawings in the list, the training loop, and the slides made of text |
| `src/app.js`, `series.css`, `template.html` | List, navigation, guide, background pages, presenter window, look |

The live figures, the recorded experiments, the background pages and the fonts are read from [`tools/tutorial-dl/`](../tutorial-dl/),
the edition in two parts. That folder is not changed from here. If a text there is changed, `check.js` reports the entries of
`src/wording.js` that no longer match.

Conventions: slides and scripts in English, `[English, 中文]` pairs everywhere else; math as `\( inline \)` inside texts written
with the `R` tag; `@newton` in a text becomes "talk 2" and `@@newton` becomes "第 2 讲". There are no exam marks and no scores
in this edition, because it is for the whole group.
