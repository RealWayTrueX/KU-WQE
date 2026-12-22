talk({
  id: 'adam', track: 'deep', place: 'optimizer',
  title: 'From SGD to Adam', zh: '从 SGD 到 Adam',
  question: ['Why does every weight get its own step size, and when does that not help?', '为什么要给每个权重单独的步长？什么时候这么做也没用？'],
  about: [
    R`Adam is the standard optimizer for Transformers. This talk builds it from three small repairs of SGD and computes its first steps by hand, so that nobody has to take the formula on trust. It then shows the one situation in which Adam loses its advantage, explains why weight decay had to be separated from it, and ends with an honest comparison of the two.`,
    R`Adam 是训练 Transformer 的标准优化器。这一讲从 SGD 的三处小修补把它一步步搭出来，并手算前两步，公式不再需要死记。接着展示它唯一会失去优势的情形，说明权重衰减为什么要从它里面单独拿出来，最后给 SGD 和 Adam 一个公平的比较。`],
  glyph: () => G.svg(G.ring(62, 32, 34, 13, 0), G.ring(62, 32, 22, 8, 0), G.ring(62, 32, 10, 3.6, 0), G.path('M8 8L15 48L21 16L27 42L33 21L39 38', 'dash'), G.path('M8 8C20 22 36 30 62 32', 'hot'), G.dot(8, 8, 3), G.dot(62, 32, 3.4)),
  needs: [
    ['descent', R`One step size for all directions has to stay below \(2/\lambda_{\max}\), so the flat directions wait. Momentum adds up the slopes that agree.`],
    ['sgd', R`Mini-batch gradients are noisy, and with a constant step the walker ends in a cloud around the minimum.`]
  ],
  open: {
    say: R`Whoever trains a Transformer today uses Adam or one of its close relatives, and this has been so for about ten years. The formula looks a little arbitrary, with its two betas, its square root and its hats. Today we take it apart. It consists of three small repairs, and each of them answers a complaint about SGD.`,
    place: R`In the training loop we are at the optimizer. The gradients of all the weights arrive here, and the only thing left to decide is how far each weight moves. SGD multiplies all of them by the same number. Adam gives each weight a number of its own.`,
    needs: R`We borrow two things. From the talk on gradient descent, that a single step size has to respect the steepest direction, so the flat directions have to wait. And from the talk on stochastic gradients, that the gradient is noisy and that the learning rate must go down at the end. Both facts will show up again inside the formula.`,
    plan: R`First we look at the problem once more, this time with numbers. Then we build Adam in three steps and calculate its first two moves by hand. After that we look for its weak spot, which turns out to be a question of geometry, and we see why it does not get along with a penalty in the loss. In the last part we ask whether it really is better than SGD, and in what sense.`
  },
  home: [
    [R`Adam moves every weight by its average gradient, divided by the typical size of that gradient.`, R`If you can say this sentence, you can write down the formula. The rest are details: two running averages, a correction for the first steps, and a tiny number that prevents a division by zero.`],
    [R`It removes differences in scale between weights. It cannot help when the steep direction is a mixture of many weights.`, R`Stretching the coordinates is all that Adam can do. It cannot turn them. So in a narrow valley that runs along an axis it is excellent, and in the same valley turned by forty degrees it is slow.`],
    [R`Weight decay belongs outside the division. That is the difference between Adam and AdamW.`, R`This is the practical message. If your library offers both, take AdamW, and do not add a squared penalty to the loss on top of it.`]
  ],
  next: [
    ['soap', R`Turn the axes first, or treat a layer as a matrix. Two optimizers without this weak spot.`],
    ['grokking', R`What the small decay term does during a very long training run.`]
  ],
  closeSay: R`Two talks continue from here. SOAP and Muon are two answers to the weak spot that we found today. One of them turns the axes before it applies Adam, and the other one treats the weights of a layer as a matrix. And the talk on weight decay looks at the small term at the end of the AdamW formula, which has a large effect if you wait long enough.`,
  discuss: [
    [R`By mistake, your loss is a thousand times too large. What happens with SGD, and what happens with Adam?`, R`The steps of SGD become a thousand times too long, and it diverges. Adam divides the factor out again and does not notice it. Only the small \(\epsilon\) in the denominator matters a little less than before.`],
    [R`People say that Adam generalizes worse than SGD. How would you find out whether that is true?`, R`Give both the same budget for tuning, including the learning rate, the schedule and the weight decay. Many early comparisons used Adam with a penalty in the loss, or with default settings. Compare the test error. In careful studies the gap mostly disappears for convolutional networks, and for Transformers Adam is ahead.`],
    [R`Why do nearly all recipes warm up the learning rate when they use Adam?`, R`In the first steps the average of the squared gradient rests on a handful of batches, so the division is unreliable, and still every weight moves by about the full learning rate. The curvature is often largest at the beginning as well. A slow start helps with both.`]
  ],
  read: [
    { who: 'Kingma and Ba', yr: 2014, t: 'Adam: A Method for Stochastic Optimization', id: '1412.6980', why: [R`The original paper. Section 2 is short and contains everything that is in this talk.`, R`原始论文，第 2 节很短，包含了这一讲的全部公式。`] },
    { who: 'Choi et al.', yr: 2019, t: 'On Empirical Comparisons of Optimizers for Deep Learning', id: '1910.05446', why: [R`Shows how much the result of a comparison depends on what was tuned.`, R`说明“谁更好”在多大程度上取决于调了哪些参数。`] }
  ]
}, [
  'One step size for all',
  use('sgdm', { min: 3, steps: [1], title: 'One step size for every direction', kicker: 'The steepest direction limits the step, and the flattest one has to wait.',
    say: R`We start with the plainest walker. SGD has one learning rate for all the weights. This valley is a hundred times steeper across than along. The learning rate has to be small enough for the steep direction, and then the same small number is used for the flat one, where it is far too small. How many steps do you think it takes to get to the bottom?`,
    at: { 1: { say: R`The grey walker has no memory, and it needs several hundred steps. The other one uses momentum. It averages the last gradients, so the zig-zag cancels, the movement along the floor adds up, and it gets there much sooner. But notice what momentum did not change. There is still one step size for both directions, and it is still the steep one that sets the limit.` } } }),
  book('clocks', 'Every direction has its own clock', { page: 'sgdm', min: 4, kicker: 'Two weights with curvature 100 and 1, and one learning rate.',
    say: R`Let us do the calculation for exactly this valley. We take two weights, one with curvature one hundred and the other with curvature one.` }, [
    [R`e_{t+1}=(1-\eta\lambda)\,e_t`, R`A step multiplies the error in each direction by \(1-\eta\lambda\).`, R`This is the formula we borrowed from the talk on gradient descent. Every direction has its own factor, and it depends on the learning rate and on the curvature.`],
    [R`\lambda=100,\;\eta=\tfrac1{100}:\quad 1-\eta\lambda=0`, R`The best step for the steep weight removes its error at once.`, R`For the steep weight a learning rate of one hundredth is perfect. Its error is gone after a single step.`],
    [R`\lambda=1,\;\eta=\tfrac1{100}:\quad 1-\eta\lambda=0.99`, R`The same step leaves 99 per cent of the error in the flat one.`, R`For the flat weight the same learning rate means that one per cent disappears per step, and ninety-nine per cent stay.`],
    [R`\frac{\ln100}{0.01}\approx460\text{ steps}\qquad\text{or}\qquad\eta_2=1:\;\text{one step}`, R`It waits for 460 steps, unless it gets a learning rate of its own.`, R`To bring the error down to one per cent, it needs about 460 steps. With a learning rate of one it would need a single step. So both weights are easy, and only the shared number makes the problem hard. That is the whole motivation for Adam: give each of them its own.`]
  ]),
  'One step size per weight',
  book('family', 'Three small repairs', { page: 'adamw', min: 5, kicker: 'AdaGrad 2011, RMSProp 2012, Adam 2014.',
    say: R`We do not know the curvature of each weight, and we do not want to compute it. But we see the gradients go by. A weight whose gradients are always large probably sits in a steep direction. So we use the size of the past gradients as a substitute.` }, [
    [R`s\leftarrow s+g^2,\qquad\theta\leftarrow\theta-\frac{\eta}{\sqrt s+\epsilon}\,g`, R`AdaGrad: divide each weight by the root of the sum of its squared gradients. The sum only grows, so the steps die out.`, R`The first repair is AdaGrad. For every weight we add up the squared gradients and divide by the square root of the sum. Weights with large gradients get shorter steps. This is very good for rare features. But the sum can only grow, so after a while all the steps become tiny, whether we have arrived or not.`],
    [R`v\leftarrow\beta_2v+(1-\beta_2)\,g^2`, R`RMSProp: use a running average in place of the sum. Old gradients are forgotten.`, R`The second repair replaces the sum by a running average. Old gradients fade away, and the denominator tells us the typical size of the recent ones. This method was never published as a paper. It comes from a slide in Geoffrey Hinton's online course.`],
    [R`m\leftarrow\beta_1m+(1-\beta_1)\,g`, R`Adam: average the gradient as well. This is momentum.`, R`The third repair adds what we already know. The gradient itself is averaged too, so we get momentum. The letter \(m\) stands for the average gradient, and \(v\) for the average squared gradient.`],
    [R`\theta\leftarrow\theta-\eta\,\frac{\hat m}{\sqrt{\hat v}+\epsilon},\quad\hat m=\frac{m}{1-\beta_1^t},\;\hat v=\frac{v}{1-\beta_2^t}`, R`Both averages start at zero, so they are too small at first. The hats correct that.`, R`There is one more detail. Both averages start at zero, so in the first steps they are much too small. The hats correct for this. And that is the complete formula: the average gradient, divided by its typical size, times the learning rate.`]
  ]),
  book('twosteps', 'The first two steps by hand', { page: 'adam', min: 4, kicker: R`One weight, \(g_1=4\) and \(g_2=1\), with \(\beta_1=0.9\) and \(\beta_2=0.999\).`,
    say: R`Let us calculate two steps for a single weight. The first gradient is four and the second one is one. Before we start, what is your guess for the length of the first step?` }, [
    [R`m_1=0.1\cdot4=0.4,\qquad v_1=0.001\cdot16=0.016`, R`Both averages have only just begun to fill.`, R`The averages start at zero and take in a small part of the new value. So \(m\) is 0.4, although the gradient was four, and \(v\) is even further away from sixteen.`],
    [R`\hat m_1=\frac{0.4}{0.1}=4,\qquad\hat v_1=\frac{0.016}{0.001}=16`, R`The correction restores the right size.`, R`Now the hats. We divide by one minus beta to the power of one, and get back exactly four and sixteen.`],
    [R`\text{step}_1=\eta\cdot\frac{4}{\sqrt{16}}=\eta`, R`The first step always has length \(\eta\), whatever the gradient was.`, R`Four divided by the root of sixteen is one, so the step is exactly the learning rate. And it would have been the same with a gradient of four hundred, or of 0.004. In the first step Adam only looks at the sign.`],
    [R`\text{step}_2=\eta\cdot\frac{2.42}{\sqrt{8.50}}=0.83\,\eta`, R`From then on it is the average divided by the typical size, usually a bit less than \(\eta\).`, R`In the second step the gradients are no longer equal, so the average is smaller than the typical size, and the step is 0.83 times the learning rate. If the gradients keep changing their sign, the average goes to zero and so does the step. That is a useful way to read the formula: Adam takes long steps when the gradients agree, and short ones when they do not.`]
  ]),
  ask('adam', 0),
  use('adamw', { min: 3, steps: [1, 2], title: 'A narrow valley is no longer a problem', kicker: 'Divide the step of every weight by the typical size of its gradient.', formula: R`\theta\leftarrow\theta-\eta\,\frac{\hat m}{\sqrt{\hat v}+\epsilon}`,
    say: R`Here is the valley from the beginning, with two walkers. One of them is SGD with momentum, the best we had so far. The other one is Adam.`,
    at: { 1: { say: R`SGD still has to swing across the valley. Adam rescales the two weights separately, so for Adam the walls are not steep any more, and it walks almost straight to the bottom.` },
      2: { say: R`Now I make the valley three times narrower. What happens to the two of them? SGD needs more steps, because the steep direction became steeper. Adam takes exactly the same number as before. The gradient across the valley is three times larger, but so is the number by which it is divided. This is a good part of the reason why one learning rate works for so many different networks.` } } }),
  'Where it does not help',
  use('adamw', { id: 'turned', min: 3, steps: [3], title: 'The same valley, turned', kicker: 'Adam can stretch the axes. It cannot turn them.', formula: null,
    say: R`Now I do something that looks harmless. The valley keeps its shape, and I only turn it by 35 degrees. For SGD nothing changes, because it treats all directions alike. What do you expect for Adam?`,
    at: { 3: { t: R`Turn the valley by 35 degrees`, say: R`Adam becomes slow. Both weights are now a mixture of the steep direction and the flat one. Both see large gradients, so Adam slows both of them down. It can only rescale along the axes that it was given, and nobody promised us that the difficult directions of the problem are the axes of the weights.` } } }),
  book('diagonal', 'Why turning the valley hurts', { page: 'adamw', min: 4, kicker: R`Curvatures \(\kappa\) and \(1\), turned by 45 degrees.`,
    say: R`We can see this in the matrix of second derivatives. Adam is a preconditioner that knows one number per weight, so the question is what a diagonal can tell us.` }, [
    [R`H=\begin{pmatrix}\kappa&0\\0&1\end{pmatrix}`, R`Upright: the diagonal contains both curvatures. Divide by it, and the valley is round.`, R`When the valley is upright, the two curvatures are on the diagonal. One number per weight is all you need. Divide each weight by its own number, and the valley becomes a round bowl.`],
    [R`H=\frac12\begin{pmatrix}\kappa+1&\kappa-1\\\kappa-1&\kappa+1\end{pmatrix}`, R`Turned by 45 degrees: the two diagonal entries are equal.`, R`Now turn it by 45 degrees. It is the same valley with the same two curvatures, but look at the diagonal. Both entries are the same. Weight by weight, there is no difference left that Adam could correct.`],
    [R`\text{divide by the diagonal:}\quad\frac{\lambda_{\max}}{\lambda_{\min}}=\kappa,\;\text{as before}`, R`Dividing both weights by the same number changes nothing.`, R`If both weights are divided by the same number, the shape of the valley stays as it is, and the condition number is still kappa. All the information about the valley is in the two numbers off the diagonal, and Adam never sees them. To use them, one has to turn the axes first. That is the idea behind SOAP, in @soap.`]
  ]),
  book('decoupled', 'Weight decay and Adam', { page: 'adamw', min: 4, kicker: 'Loshchilov and Hutter, 2017. One line of code that became the default.',
    say: R`There is a second thing that people got wrong for a while, and it concerns weight decay. Most of us want to keep the weights small, and there are two ways to write that down.` }, [
    [R`\begin{aligned}\theta&\leftarrow\theta-\eta\,(g+\lambda\theta)\\&=(1-\eta\lambda)\,\theta-\eta\,g\end{aligned}`, R`For SGD a squared penalty and a decay of the weights are the same thing.`, R`We can add a squared penalty to the loss. Its gradient is lambda times theta. For SGD this is the same as multiplying the weights by a number slightly below one in every step. So for a long time the two words were used as if they meant the same.`],
    [R`\text{Adam with a penalty:}\quad\theta\leftarrow\theta-\eta\,\frac{\dots+\lambda\theta}{\sqrt{\hat v}}`, R`In Adam the penalty is divided by the size of the gradient, like everything else.`, R`In Adam everything in the gradient gets divided by the root of \(v\), and the penalty is in the gradient. So it is divided too.`],
    [R`\begin{aligned}\sqrt{\hat v}=1&:\;\text{decay }\,\eta\lambda\\\sqrt{\hat v}=0.01&:\;\text{decay }\,100\,\eta\lambda\end{aligned}`, R`A weight with large gradients is hardly decayed, and one with small gradients a hundred times more.`, R`Take two weights, one with gradients of size one and the other with gradients of size 0.01. The second one is decayed a hundred times more strongly than the first. Nobody wanted that. The amount of regularization now depends on the size of the gradient.`],
    [R`\text{AdamW:}\quad\theta\leftarrow(1-\eta\lambda)\,\theta-\eta\,\frac{\hat m}{\sqrt{\hat v}+\epsilon}`, R`Take the decay out of the gradient and apply it directly.`, R`AdamW takes the decay out of the gradient and applies it directly to the weights. Now every weight decays at the same rate, and one can tune the learning rate and the decay separately. This is the version that is used for language models.`]
  ]),
  ask('adam', 2, { optional: true }),
  'Is it better than SGD?',
  use('robust', { id: 'forgiving', min: 3, title: 'How wrong may the learning rate be?', kicker: 'The same small network, trained with learning rates from far too small to far too large.', steps: [4],
    init: (ui, fig) => { fig.show(['sgd']); ui.pick('lr'); },
    say: R`We trained a small network on handwritten digits with many different learning rates. The picture shows the loss at the end, and the curves are shifted so that the best learning rate is in the middle. Everything below the dashed line is a useful network. Here is SGD. Three times too large is already too much, and with a step ten times too small the loss is still four times above the line.`,
    at: { 4: { t: 'Add Adam', do: (ui, fig) => { fig.show(['sgd', 'adam']); ui.pick('lr'); }, say: R`And this is Adam. Its slope on the left is much gentler. Even with a learning rate ten times too small you get a usable network. The range of learning rates that work is more than three times as wide. This is probably a good part of its success. You start on a new problem without any idea of the right learning rate, and Adam forgives you.` } } }),
  grid('compare', 'SGD or Adam?', { min: 4, page: 'adamw', kicker: 'What each of them needs, and where it is used.', table: { head: ['', 'SGD with momentum', 'AdamW'], rows: [
      ['Extra memory', 'one number per weight', 'two numbers per weight'],
      ['Scale of the loss', 'matters', 'does not matter'],
      ['A turned valley', 'as slow as an upright one', 'loses its advantage'],
      ['A usual start', R`\(\eta=0.1\), momentum \(0.9\)`, R`\(\eta=10^{-4}\) to \(10^{-3}\), \(\beta_1=0.9\)`],
      ['Where it is used', 'convolutional networks with batch norm', 'Transformers, and most new projects'],
      ['Still open', 'whether its noise helps generalization', 'why it wins on Transformers']] },
    say: R`So which one should you use? Let me put them side by side.` }, [
    [3, 'What they need', R`Adam needs one more number per weight. In return it does not care about the scale of the loss. In a turned valley both have the same difficulty, so there Adam gives you nothing extra.`],
    [5, 'Where they are used', R`The usual learning rates are very different, and you should not carry a number over from one to the other. In practice SGD is still a very good choice for convolutional networks with batch normalization. For Transformers it is clearly behind, and nearly everybody uses AdamW.`],
    [6, 'What we do not know', R`And here is something that surprises many people. We do not know exactly why Adam is better on Transformers. Heavy-tailed noise was the first explanation, and recent experiments speak rather against it. Two others have more support at the moment: rare words, which produce small and infrequent gradients, and the fact that Adam is close to a method that only uses the sign of the gradient.`]
  ])
]);
