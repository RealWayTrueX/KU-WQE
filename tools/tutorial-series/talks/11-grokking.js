talk({
  id: 'grokking', track: 'deep', place: 'weights',
  title: 'Weight decay and grokking', zh: '权重衰减与 grokking（顿悟）',
  question: ['Why does a network sometimes understand long after it has memorized everything?', '为什么网络有时会在“全背下来”很久之后才真正学会？'],
  about: [
    R`A large network has many perfect solutions, and the training data cannot choose between them. Weight decay can, but it works slowly. The talk shows this with a model of two weights, derives the two time scales, and then turns to a network that learns to add on a clock. It memorizes the table in a few hundred steps and understands the rule only after many thousands. In the end we look inside the network and find numbers arranged in a circle.`,
    R`大网络有许多个“完美解”，训练数据无法在它们之间做选择；权重衰减可以，只是很慢。这一讲先用只有两个权重的模型把这件事看清楚，推导出一快一慢两个时间尺度，再来看一个学习“钟表加法”的网络：几百步就背下整张表，几千上万步之后才学会规则。最后打开网络内部，会看到数字排成了一个圆。`],
  glyph: () => G.svg(G.path('M4 54H92', 'dash'), G.path('M4 50C10 50 12 10 20 10H92', 'thin'), G.path('M4 50H52C64 50 64 12 76 12H92', 'hot'), G.dot(20, 10, 3), G.dot(74, 13, 3.4)),
  needs: [
    ['constraints', R`A squared penalty makes the weights smaller, but not zero. For gradient descent it is the same as letting the weights decay a little in every step.`],
    ['landscape', R`A trained network stands on a vast flat floor. Along most directions the loss hardly changes.`]
  ],
  open: {
    say: R`Imagine that you train a network. The accuracy on the training data is one hundred per cent, the accuracy on new data is no better than guessing, and for a long time nothing has changed. Every textbook tells you to stop here, because the network has overfitted. In 2022 a group at OpenAI published a paper about what can happen if you do not stop. Long after everything seemed to be over, the network suddenly got it right.`,
    place: R`In the training loop we are at the weights, at the small arrow that says decay. After every step of the optimizer all the weights are multiplied by a number slightly below one. It is one term in one line of code, and most people never think about it. Today it plays the main role.`,
    needs: R`We need two facts from earlier talks. A squared penalty keeps the weights small, and for gradient descent this is the same as letting them decay. And a trained network does not sit at the bottom of a pit. It stands on a large flat floor, where one can walk a long way without changing the loss. The two together make the story of today.`,
    plan: R`First we study the smallest model that has many perfect solutions. It has two weights, so we can see everything. We will find a fast clock and a slow one. Then we look at the real phenomenon, which was named grokking, in a network that learns to add. And in the last part we test the explanation, look at what the network has actually learned, and ask how much of this is still open.`
  },
  home: [
    [R`A large network has many perfect solutions. Once the training loss is close to zero, the data no longer choose between them.`, R`The gradient stops at the first perfect solution that it meets. That is rarely the best one. It is only the nearest one.`],
    [R`Weight decay keeps walking along the floor, slowly, at a speed proportional to \(\eta\lambda\).`, R`So a training run with weight decay has two phases, a fast one that you see in the loss and a slow one that you do not see there.`],
    [R`Grokking is this slow walk. Memorizing is found first, and the general rule needs smaller weights.`, R`This is the explanation that most people accept at the moment. We also saw what speaks against making weight decay the only cause.`]
  ],
  next: [],
  discuss: [
    [R`Should we train our own models much longer, in the hope that they grok?`, R`Usually not. The effect is clean on small and exact tasks with little data. More data is the cheaper way, because the rule then pays off sooner. In large language models single skills seem to appear late in some cases, but the total loss falls smoothly.`],
    [R`The test accuracy jumps after a long plateau. Has the network learned something suddenly?`, R`Not necessarily. Accuracy counts only complete successes and hides slow progress. Look at the test loss, or at a measure inside the network. Nanda and co-authors found that the part that solves the task grows steadily during the plateau.`],
    [R`Which other forces can move a network along the floor?`, R`The noise of mini-batches and large steps at the edge of stability, both usually towards flatter places. And the start matters: networks that begin with small weights are closer to the simple solutions, and the delay can disappear.`]
  ],
  read: [
    { who: 'Zhang, Bengio, Hardt, Recht and Vinyals', yr: 2016, t: 'Understanding deep learning requires rethinking generalization', id: '1611.03530', why: [R`Networks can memorize random labels. The best introduction to the question behind this talk.`, R`网络连随机标签都能背下来：理解这一讲背后问题的最好入门。`] }
  ]
}, [
  'A floor of perfect solutions',
  use('decay', { min: 5, title: 'Weight decay walks along the valley floor', kicker: 'The gradient stops at the first perfect solution. Weight decay keeps walking.',
    say: R`This is the smallest model with many perfect solutions. It has two weights, \(a\) and \(b\). Its output is the product of the two, and the target is one. Two times one half is a perfect solution, and so is ten times one tenth. All of them lie on the dotted curve, where the loss is zero. The dashed circles mark weights of equal length. The walker starts with one large weight and a small one. Where will it stop?`,
    at: { 3: { say: R`Make the decay four times stronger, and the slow walk is about four times shorter. Please keep this picture in mind: a fast fall onto the floor, and then a slow walk along it, with a speed that is set by weight decay. The rest of the talk is this picture in a network with many more weights.` } } }),
  book('clocks', 'Two clocks', { page: 'decay', min: 5, kicker: R`The model with two weights, \(L=\tfrac12(ab-1)^2\).`,
    say: R`We saw a fast phase and a slow one. With two weights we can calculate both.` }, [
    [R`\frac{\partial L}{\partial a}=(ab-1)\,b,\qquad\frac{\partial L}{\partial b}=(ab-1)\,a`, R`Both slopes vanish as soon as \(ab=1\).`, R`Both derivatives contain the error, the product minus one. The error shrinks within a few steps, because the valley is steep across. And when it is zero, both derivatives are zero. The data have nothing more to say.`],
    [R`a\,\frac{\partial L}{\partial a}=b\,\frac{\partial L}{\partial b}\;\;\Rightarrow\;\;a^2-b^2\text{ is constant}`, R`The gradient never changes the imbalance between the two weights.`, R`Now something nice. Multiply the first derivative by \(a\) and the second one by \(b\), and they are equal. This means that small gradient steps change the squares of both weights by the same amount, so the difference of the squares stays the same. Whoever starts lopsided ends lopsided.`],
    [R`\begin{aligned}a&\leftarrow(1-\eta\lambda)\,a,\quad b\leftarrow(1-\eta\lambda)\,b\\&\Rightarrow\;a^2-b^2\;\propto\;e^{-2\eta\lambda t}\end{aligned}`, R`Only weight decay reduces it, a little in every step.`, R`Weight decay shrinks both weights by the same factor, and with them the difference of the squares. It falls exponentially, with the product of learning rate and decay in the exponent. This is the slow clock.`],
    [R`\eta=0.1,\;\lambda=0.01:\quad\frac{\ln2}{2\eta\lambda}\approx350\text{ steps}`, R`The imbalance halves every 350 steps. The first phase took only a handful.`, R`With the numbers from the figure, the imbalance is cut in half every 350 steps. The first phase was over after a handful of steps. So there are two clocks, and the slow one is about a hundred times slower. If you watch only the loss, you see only the fast one.`]
  ]),
  book('short', 'Short, balanced and flat', { page: 'decay', min: 3, optional: true, kicker: 'Where the slow walk ends in this model.',
    say: R`Where does the walk end? In this model we can say it exactly, and we find a connection to the talk on the loss landscape.` }, [
    [R`ab=1:\qquad a^2+b^2\ge2ab=2`, R`The shortest solution is \(a=b=1\).`, R`Among all pairs with product one, which has the smallest length? The sum of the squares is at least two, and it is exactly two when both are one. So weight decay ends at the balanced solution.`],
    [R`\lambda_{\max}(H)=a^2+b^2\;\text{ on the floor}`, R`The curvature across the valley is the same number.`, R`The curvature across the valley is also the sum of the squares. So the shortest solution is at the same time the flattest one.`],
    [R`\text{short}=\text{balanced}=\text{flat}`, R`In this model the three are the same. In a real network they are related, but not identical.`, R`Here all three words describe the same point. In a real network they are only related. That is why it is so hard to find out which of the three matters for new data.`]
  ]),
  askOpen('decay', 0),
  grid('jobs', 'Three jobs of weight decay', { page: 'decay', min: 4, kicker: 'One term in the update, and three different effects.', table: { head: ['Where', 'What it does', 'More about it'], rows: [
      ['Small models and output layers', 'trades a little training error for smaller weights', '@constraints'],
      ['In front of a normalization', R`sets the turn per step, \(\sqrt{2\eta\lambda}\)`, '@batchnorm'],
      ['On a floor of perfect solutions', 'decides where training ends', 'today']] },
    say: R`People often say that weight decay prevents overfitting by keeping the model simple. This is only one part of the story. The same line of code does three different jobs, depending on where it acts.` }, [
    [1, 'A penalty', R`In a small model it is what the textbook says. It is a price on the size of the weights. The fit to the training data gets a little worse, and the model gets smoother.`],
    [2, 'A speed control', R`In front of a normalization layer the size of the weights has no influence on the output, so it cannot make the function simpler. There it controls how fast the weights turn.`],
    [3, 'A tie-breaker', R`And if there are many perfect solutions, it costs nothing to make the weights smaller, so the decay can do it completely, given enough time. A modern network has all three effects at once. This is why it is so hard to say in one sentence what weight decay does.`]
  ]),
  'Grokking',
  use('grok', { min: 5, title: 'First it memorizes, then it understands',
    say: R`Now the real phenomenon. The task is addition modulo 47, like adding hours on a clock that has 47 hours. On the left is the whole table. The network is shown seventy per cent of the problems, and the others are the test. It knows nothing about numbers. For the network, five and six are just two different symbols.` }),
  book('prices', 'Two perfect solutions, two prices', { page: 'grok', min: 4, kicker: 'The explanation by Varma and co-authors, 2023, in four lines.',
    say: R`Why does it memorize first and understand later, and not the other way round? Let us count what each of the two solutions costs.` }, [
    [R`\begin{aligned}47^2&=2{,}209\text{ problems}\\70\%&=1{,}546\text{ for training}\end{aligned}`, R`Both a memorized table and the rule give zero loss on these 1,546.`, R`There are 2,209 problems, and the network sees 1,546 of them. For the training loss it makes no difference whether it has memorized them or knows the rule. Both are perfect, so both lie on the floor.`],
    [R`\begin{aligned}\lVert\theta\rVert_{\text{table}}&\;\text{ grows with every example}\\\lVert\theta\rVert_{\text{rule}}&\;\text{ stays the same}\end{aligned}`, R`Every memorized problem costs something extra. The rule costs the same for ten problems and for ten thousand.`, R`But they cost a different amount. To memorize one more problem, the network needs a bit more weight, and so on for each of them. The rule has a fixed price. Once it is there, it works for all the problems.`],
    [R`\begin{aligned}\text{few examples: }&\text{the table is cheaper}\\\text{many examples: }&\text{the rule is cheaper}\end{aligned}`, R`Beyond a certain amount of data the rule wins. Weight decay prefers whatever is cheaper.`, R`So there is a point at which the rule becomes the cheaper solution. With less data than that, weight decay prefers the table, and the network never groks, however long you wait. With more data it is drawn to the rule.`],
    [R`\begin{aligned}\text{fast: }&\text{memorize the table}\\\text{slow, }\propto\tfrac{1}{\eta\lambda}\text{: }&\text{move to the rule}\end{aligned}`, R`The gradient finds the table first, because it can be built one problem at a time.`, R`And why the delay? The table can be built one problem at a time, so the gradient finds it first. After that the loss is almost zero, and only the decay is left to do the work. That is the slow clock from our model with two weights.`]
  ]),
  askOpen('grok', 0),
  'Testing the explanation',
  use('why', { min: 5, title: 'Weight decay sets the clock' }),
  book('turning', 'Adding by turning', { page: 'why', min: 4, kicker: 'What the circle inside the network is good for.',
    say: R`The numbers sit on a circle. Why should that help with adding? You all know the answer, because you have used it on a clock.` }, [
    [R`a\;\mapsto\;\text{angle }\;a\cdot\frac{360^\circ}{12}=30^\circ a`, R`On a clock every number is an angle.`, R`On a clock with twelve hours every number is an angle, and one hour is thirty degrees.`],
    [R`9+5:\quad270^\circ+150^\circ=420^\circ=60^\circ\;\mapsto\;2`, R`Adding numbers is adding angles. Full turns disappear by themselves.`, R`What is nine o'clock plus five hours? We add the angles and get 420 degrees. A full turn is the same as no turn, so 60 degrees are left, and that is two o'clock. Nobody had to divide by twelve. The circle did it.`],
    [R`\text{score}(c)=\cos\!\Big(\frac{2\pi k\,(a+b-c)}{47}\Big)`, R`The network gives every candidate \(c\) a score. The right one has angle zero and the highest score.`, R`The network does the same with 47 hours. For every possible answer it computes how far this answer is away from the sum, as an angle, and takes the cosine. The right answer has angle zero, so it gets the highest score.`],
    [R`\begin{aligned}k=1&:\;\cos(7.7^\circ)=0.99\\k=10&:\;\cos(76.6^\circ)=0.23\end{aligned}`, R`On one circle the neighbour of the right answer is nearly as good. Several circles together tell them apart.`, R`One circle is not enough, because the neighbour of the right answer scores 0.99, almost as much as the right one. So the network uses a few circles that turn at different speeds. On a circle that turns ten times as fast, the same neighbour scores only 0.23. Together they leave no doubt. Neel Nanda and co-authors took such a network apart in 2023 and found exactly this method.`]
  ]),
  askOpen('why', 0, { optional: true }),
  grid('cause', 'Is weight decay the cause?', { page: 'why', min: 4, kicker: 'The evidence so far, on both sides.', table: { head: ['Observation', 'Weight decay as the cause?'], rows: [
      ['Ten times the decay, a tenth of the wait, up to a decay of 1', 'speaks for it'],
      ['Without decay the network does not grok in 30,000 steps', 'speaks for it'],
      ['Setting the size of the weights by hand sets the delay', 'speaks for the size of the weights'],
      ['With a more precise softmax, networks grok without any decay', 'speaks against it as the only cause'],
      ['Large language models: the total loss falls smoothly', 'open how much carries over']] },
    say: R`We have an explanation that fits our figures. Does that prove it? Let us collect what is known, and be fair to both sides.` }, [
    [2, 'What speaks for it', R`The first two lines you have seen today. The waiting time follows the decay as predicted, and without decay the network never gets to the rule in the time that we gave it.`],
    [3, 'A closer look', R`One group reports experiments in which they set the size of the weights directly, and the delay followed. So perhaps the size of the weights matters, and the decay is only one way to change it.`],
    [4, 'What speaks against it', R`In 2025 another group found a more ordinary reason why networks without decay fail. The numbers in front of the softmax grow until the computer runs out of digits, and the gradient becomes zero. When they repaired this, the networks did grok, without any weight decay. So the decay is one force that can do it, but not the only one.`],
    [5, 'What we do not know', R`And the largest question is open. In big language models the loss falls smoothly, and nobody sees one big jump. Whether single skills are learned in this way, hidden in the average, is something people are working on right now.`]
  ])
]);
