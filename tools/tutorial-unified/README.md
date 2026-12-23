# Unified Edition: Optimization inside deep learning

`Artificial-Intelligence/Optimization_for_Deep_Learning_Tutorial_Unified.html` is built from this folder by combining:
- The **11-talk seminar series directory** (`tools/tutorial-series/`, 45–60 min standalone talks, training-loop map, derivations, room questions, speaker guide)
- The **full two-part tutorial & AI exam companion** (`tools/tutorial-dl/`, Part 1 Convex ground, Part 2 Deep water, 18 AI WQE side trails, 6-sitting self-study plan, AI syllabus map, and 111 mixed AI exam practice questions)

Both sibling folders are read-only inputs and remain unchanged.

```bash
python3 tools/tutorial-unified/build.py
```

The build writes the same self-contained offline HTML twice:
- `Artificial-Intelligence/Optimization_for_Deep_Learning_Tutorial_Unified.html`
- `docs/unified/index.html` (served by GitHub Pages at <https://realwaytruex.github.io/KU-WQE/unified/>)

## Routes

- `#` or `#home` — 11-talk interactive directory + quick access strip to Part 1, Part 2, AI exam side trails, 6-sitting plan, and Mixed practice
- `#<talkId>` / `#<talkId>/<slideId>` / `#<talkId>/guide` — any of the 11 standalone 45–60 min talks (e.g. `#newton`, `#adam`, `#grokking`)
- `#deck/<slideId>` / `#deck/<slideId>/study` — any slide in Part 1, Part 2, or the 18 AI side trails
- `#deck/plan` / `#deck/exam` / `#deck/drill` — direct shortcuts to the 6-sitting study plan, AI syllabus map, and mixed exam practice
