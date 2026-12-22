/* The outline: two parts of a talk, and the side trails for the AI exam. The slides are added by one-*.js, two-*.js and side-*.js.
   Text conventions: math is written as \( inline \) and \[ display \] and rendered by KaTeX.
   Pairs are [English, 中文]. Slides are English only; the study pages are bilingual. */
const R = String.raw;

const DECK = {
  title: 'Optimization inside deep learning',
  sessions: [
    {
      id: 'one', slides: [],
      groups: { start: 'Setting out', convex: 'Convex country', scale: 'Scaling up', beyond: 'Across the divide', shore: 'The shoreline' },
      lead: 'Part 1 learns to walk downhill where one lowest point is guaranteed, and stops at the shore where that guarantee ends. It doubles as revision for the AI exam: every study page says what the exam asks and has practice questions.'
    },
    {
      id: 'two', slides: [],
      groups: { dive: 'Leaving the shore', walkers: 'Optimizers', acts: 'Activations', norm: 'Normalization', view: 'The loss landscape', rest: 'Weight decay and grokking', home: 'Surfacing' },
      lead: 'Part 2 asks where optimization acts inside a deep network: in the optimizer, in the activation function, in the normalization layer, in the shape of the loss landscape, and in the weight decay that decides where training comes to rest.',
      plan: {
        title: 'If you are learning this from zero',
        lead: 'Six sittings of about an hour. In each one, read the study pages with the figure next to them, do the experiment, and then answer the test question without notes. Every page ends with questions to check yourself and with the papers to read next.',
        leadZh: '从零开始学，大约六次、每次一小时：对着旁边的互动图读复习页，做一个实验，然后不看笔记回答最后一列的问题。每页末尾有自测题和推荐论文。',
        head: ['Sitting', 'Read', 'Do', 'You are done when you can answer'],
        rows: []
      }
    }
  ],
  side: [], aiMap: []
};
const ONE = DECK.sessions[0].slides, TWO = DECK.sessions[1].slides;
