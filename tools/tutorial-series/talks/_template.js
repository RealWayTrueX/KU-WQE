/* Template for a new talk. Copy this file to talks/12-attention.js (the number decides its place in the list), change everything in it,
   then run

       python3 tools/tutorial-series/build.py && node tools/tutorial-series/check.js

   Files that start with an underscore are not built. Nothing else has to be edited: the list, the numbers, the training loop, the links
   “builds on” and “leads to”, the guide and the plan are made from this file. check.js says what is missing.

   Texts
     - One topic, one speaker, 45 to 60 minutes. Plan about 50 without the optional slides; they include 3 minutes for the opening, 3 for the
       closing and 6 for the discussion.
     - Titles say what the slide is about, in words that a stranger understands. Little text on the slide, the rest goes into the script.
     - `say` is spoken English: whole sentences that hang together, and a question before every surprise. 120 words are about one minute.
     - Pairs are [English, 中文]. Slides and scripts are in English.
     - Formulas: \( … \) inside a text, bare TeX where a formula is expected. Always write texts with the R in front of the backquote.
     - @newton becomes “talk 2”, whatever number that talk has later. */

/* Only for a topic without a background page: the page behind “Study this page”. Same fields as in tools/tutorial-dl (see its README). */
page('attention', {
  title: 'Attention in one page',
  idea: [
    [R`Write the idea in three to six short paragraphs. Start with the picture, then the formula.`, R`用三到六小段把思路讲清楚，先画面后公式。`]
  ],
  formulas: [
    [R`\operatorname{softmax}\Big(\frac{QK^\top}{\sqrt d}\Big)V`, R`One line on what the formula says.`, R`一句话说明这个公式。`]
  ],
  traps: [[R`What people get wrong.`, R`大家常在哪里出错。`]],
  read: [{ who: 'Vaswani et al.', yr: 2017, t: 'Attention Is All You Need', id: '1706.03762', why: [R`Why one should read it.`, R`为什么值得读。`] }],
  recall: [{ q: [R`A question to test yourself?`, R`自测问题？`], a: [R`The answer in two sentences.`, R`两句话的答案。`] }]
});

/* Only for a new live figure: a function that draws into `host` and returns the actions that the steps use. h, sv, slider, button, segmented,
   makeMap, walkerLoop, plotCanvas and chartBox are described in tools/tutorial-dl/src/core.js; PAL holds the colours of the theme. */
VIS.attention = (host, ctx) => {
  const read = h('p', { class: 'read', 'aria-live': 'polite' }, 'What the figure shows right now.');
  const svg = sv('svg', { viewBox: '0 0 720 430', class: 'plot', role: 'img', 'aria-label': 'Say what is to be seen.' });
  const bar = sv('rect', { x: 120, y: 190, width: 120, height: 50, fill: PAL.basin }); svg.append(bar);
  const set = v => { bar.setAttribute('width', 48 * v); read.textContent = `The value is ${v}.`; };
  const s = slider({ label: 'Value', min: 0, max: 10, step: 1, value: 2.5, format: v => String(v), oninput: v => set(+v) });
  host.append(h('div', { class: 'map map--plot map--mid' }, svg), h('div', { class: 'ctl' }, s), read);
  return { grow() { s.set(8); set(8); } };
};

talk({
  id: 'attention',              // lower-case letters only; it is the address (…/series/#attention) and never changes
  track: 'deep',                // a key of SERIES.tracks in src/series.js; add a new track there if you need one
  place: 'activate',            // where in a training step it acts: data, normalize, activate, loss, optimizer or weights
  title: 'Attention', zh: '注意力机制',
  question: [R`The question that the talk answers, in one sentence?`, R`这一讲要回答的问题？`],
  about: [R`Three or four sentences for somebody who is choosing a topic.`, R`写给正在选题的人的三四句话。`],
  glyph: () => G.svg(G.curve(x => x * x, [-1, 1], [0, 1]), G.dot(48, 56)),     // 96 by 60; G.path, G.dot, G.ring, G.curve
  needs: [                      // earlier talks, each with the one fact that this talk uses; [] if there is none
    ['activations', R`The fact to recall, in one or two sentences.`]
  ],
  open: {
    say: R`How you begin. What does the audience know already, and what is strange about it?`,
    place: R`Where we are in the training loop.`,
    needs: R`The facts from the other talks, so that nobody has to have heard them.`,
    plan: R`The chapters, in three or four sentences.`
  },
  home: [                       // exactly three sentences to take home, each with a script
    [R`First sentence.`, R`What you say about it.`], [R`Second sentence.`, R`…`], [R`Third sentence.`, R`…`]
  ],
  next: [],                     // later talks: ['grokking', R`How it continues there.`], and closeSay with the script for them
  discuss: [                    // questions to start from, with hints for the speaker
    [R`A question with more than one good answer?`, R`What you could say.`]
  ],
  read: []                      // papers and chapters, in addition to those of the background pages
}, [
  'First chapter',              // a text starts a chapter; two to four chapters

  /* a live figure. Every step has a name, an action and a script. ui works the controls: ui.slide('Value', 8), ui.press('Run'),
     ui.check('Noise', true), ui.pick('lasso'), ui.tap([x, y]); fig has the actions that the figure returns. */
  use('attention', { vis: 'attention', min: 4, title: 'What is to be seen', kicker: 'One sentence under the title.', formula: R`a^2+b^2=c^2`,
    say: R`What the figure shows, and a question: what will happen when I move this?`,
    beats: [
      { t: 'Small', do: ui => ui.slide('Value', 2), say: R`…` },
      { t: 'Large', do: (ui, fig) => fig.grow(), say: R`…` }
    ] }),

  /* a figure that exists already (all of them: node check.js pages). steps picks some of its steps, at changes single ones. */
  use('signal', { min: 4, steps: [1, 2], at: { 2: { say: R`A script that fits this talk.` } } }),

  /* a derivation, line by line: formula, reason (shown), script (spoken). At most four lines. */
  book('derivation', 'A derivation', { page: 'attention', min: 5, kicker: 'What it shows.', say: R`Why it is worth doing.` }, [
    [R`(a+b)^2=a^2+2ab+b^2`, R`Why this line follows.`, R`What you say while you uncover it.`],
    [R`(a-b)^2=a^2-2ab+b^2`, R`…`, R`…`]
  ]),

  'Second chapter',

  /* a table, uncovered in steps: how many rows are visible, name, script */
  grid('comparison', 'A comparison', { page: 'attention', min: 4, kicker: 'What is compared.', table: { head: ['', 'One', 'Other'], rows: [['Cost', 'low', 'high'], ['Use', 'often', 'rarely']] }, say: R`…` }, [
    [1, 'Cost', R`…`], [2, 'Use', R`…`]
  ]),

  /* a question to the room: ask(page, number of a quiz question), askOpen(page, number of a recall question), or your own */
  askOpen('attention', 0, { q: R`Your question?`, a: R`The answer that is shown.`, after: R`What you say about it.` }),

  /* optional: true on any slide: it is left out in the short version */
  book('extra', 'An extra', { page: 'attention', min: 3, optional: true, kicker: 'If there is time.', say: R`…` }, [[R`1+1=2`, R`…`, R`…`]])
]);
