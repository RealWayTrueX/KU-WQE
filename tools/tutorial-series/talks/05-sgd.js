talk({
  id: 'sgd', track: 'ground', place: 'data',
  title: 'Stochastic gradients and random search', zh: '随机梯度与随机搜索',
  question: ['What does randomness cost an optimizer, and what does it buy?', '随机性让优化付出什么代价，又换来什么？'],
  about: [
    R`A gradient estimated from a few examples is noisy, but it is right on average and hundreds of times cheaper. The talk explains why this trade is worth it, why the walker then never comes to rest, and how a shrinking learning rate cures that. The second half leaves convex ground: noise can carry the walker out of a poor valley, and simulated annealing turns this into a method that needs no gradient at all.`,
    R`只用几个样本估计的梯度有噪声，但平均来说是对的，而且便宜几百倍。这一讲说明这笔交易为什么划算、为什么走到底也停不下来，以及学习率衰减怎样解决这个问题。后半部分离开凸的地形：噪声能把人从浅谷里带出来，模拟退火则把这一点做成了一种完全不需要梯度的方法。`],
  glyph: () => G.svg(G.ring(60, 32, 32, 22, 0), G.ring(60, 32, 21, 14, 0), G.ring(60, 32, 10, 6.5, 0), G.path('M8 10L17 13L15 22L27 20L30 30L38 25L43 35L50 29L55 37L63 30L58 26L66 33L61 38L57 31', 'hot'), G.dot(8, 10, 3), G.dot(57, 31, 3.4)),
  needs: [
    ['descent', R`A gradient step multiplies the error in a direction with curvature \(\lambda\) by \(1-\eta\lambda\). It is stable for \(\eta<2/\lambda\).`],
    ['convexity', R`On convex ground a level point is the global minimum. Without convexity it can be a poor valley or a saddle.`]
  ],
  open: {
    say: R`In theory we compute the gradient of the loss and take a step. In practice nobody has computed the exact gradient of a large model for many years. We look at a few examples, guess the direction, and go. This talk is about why a guess is good enough, and about the surprising fact that it is sometimes better than the exact answer.`,
    place: R`In the training loop we are at the very beginning, at the batch. Nothing else in the picture is random. The layers, the loss and the optimizer do exactly what they are told. All the noise in training comes in here, through the choice of the examples.`,
    needs: R`From the talk on gradient descent we take one formula: a step multiplies the error in each direction by one minus eta lambda. We will use it to calculate how far from the minimum a noisy walker ends up. And from convexity we take the warning that a level point is not always the best point, because the second half of the talk is about escaping from such places.`,
    plan: R`We begin with the bargain itself: cheap, noisy steps instead of expensive, exact ones. Then we look at the price, a walker that cannot stand still. After that we leave convex ground, where the noise becomes useful, and finish with a method that consists of nothing but well-dosed noise.`
  },
  home: [
    [R`A mini-batch gradient is right on average. For the price of one exact step you can take hundreds of noisy ones.`, R`This is the bargain. The variance falls only like one over the batch size, while the cost grows in proportion to it. So beyond a certain size a larger batch is wasted money.`],
    [R`With a constant step the walker ends in a cloud around the minimum, whose variance is proportional to the learning rate.`, R`That is why every training recipe ends with a small learning rate. When you see the loss drop at the moment the rate is lowered, you are watching the cloud contract.`],
    [R`Without convexity, noise is also a way out. Annealing starts hot and cools down, and SGD does something similar for free.`, R`The learning rate plays the role of the temperature. High at the beginning, to get out of poor places, and low at the end, to settle in a good one.`]
  ],
  next: [
    ['adam', R`The noise is not the same for all weights. Adam measures it, one weight at a time.`],
    ['batchnorm', R`Batch statistics are another place where the choice of the batch enters the network.`],
    ['landscape', R`What the valleys and saddles of a real network look like.`]
  ],
  closeSay: R`Three talks continue from here. Adam keeps a running average of the squared gradients, and most of what it measures is the noise we talked about today. In batch normalization the random choice of the batch enters the network a second time. And the talk on the loss landscape shows what the ground looks like on which all these walkers move.`,
  discuss: [
    [R`You double the batch size. What should you do with the learning rate?`, R`The noise in the gradient has half the variance, so a learning rate twice as large gives a cloud of the same size. This linear rule works well up to a point. It breaks down when the step reaches the stability limit of the steepest direction, or when the noise was not the limiting factor any more.`],
    [R`Is it a good idea to go through the data in the same fixed order in every epoch?`, R`Shuffling is safer. If the data are sorted, for example by class, consecutive batches pull in different directions and the estimate is biased for a long time. In practice one shuffles once per epoch and goes through without replacement, which is even a bit better than independent sampling.`],
    [R`Where in your own work is there an objective without a gradient? Would annealing be your first choice?`, R`Typical cases are schedules, layouts, discrete designs and simulators. Annealing is easy to try and hard to tune. If one evaluation is expensive, Bayesian optimization is usually better. If the problem can be written with linear constraints, an integer programming solver often wins.`]
  ],
  read: [
    { who: 'Bottou, Curtis and Nocedal', yr: 2018, t: 'Optimization Methods for Large-Scale Machine Learning', id: '1606.04838', why: [R`The standard survey. Section 4 has the analysis behind the first half of this talk.`, R`标准综述，第 4 节就是这一讲前半部分的理论依据。`] },
    { who: 'Kirkpatrick, Gelatt and Vecchi', yr: 1983, t: 'Optimization by Simulated Annealing', at: 'Science 220', why: [R`The original paper, with chip design and the travelling salesman as examples. Very readable.`, R`原始论文，以芯片布线和旅行商问题为例，很好读。`] },
    { who: 'Smith, Kindermans, Ying and Le', yr: 2018, t: 'Don’t Decay the Learning Rate, Increase the Batch Size', id: '1711.00489', why: [R`Shows in experiments that a smaller step and a larger batch have the same effect on the noise.`, R`用实验说明：减小步长和增大批量，对噪声的作用是一样的。`] }
  ]
}, [
  'A gradient from a few examples',
  use('sgd', { min: 5, title: 'Do not read all the data before every step', kicker: 'A small random batch gives a noisy gradient at a fraction of the cost.',
    at: { 3: { say: R`The trembling is proportional to the step size, so a shrinking step lets the walker come to rest. Every learning-rate schedule in deep learning has this in it. We will come back to it in a few minutes and calculate how strong the trembling is.` } } }),
  book('unbiased', 'Right on average, and much cheaper', { page: 'sgd', min: 4, kicker: 'The loss is an average over the data. So is its gradient, and an average can be estimated from a sample.',
    say: R`Why does this work? It is the same reason why a survey of a thousand people tells you something about a whole country. Let me write it down.` }, [
    [R`\nabla f(\theta)=\frac1n\sum_{i=1}^{n}\nabla\ell_i(\theta)`, R`The exact gradient is an average over all \(n\) examples.`, R`The loss is the average of the losses of all examples, so its gradient is the average of their gradients. To get it exactly, you have to look at every example once.`],
    [R`g_B=\frac{1}{|B|}\sum_{i\in B}\nabla\ell_i(\theta),\qquad\mathbb E[g_B]=\nabla f(\theta)`, R`The average over a random batch has the right expected value.`, R`Take a random batch instead. Sometimes its average points too far to the left and sometimes too far to the right, but on average it is correct. People say that it is an unbiased estimate. This only holds if the batch is chosen at random.`],
    [R`\operatorname{Var}[g_B]\approx\frac{\sigma^2}{|B|}`, R`Four times the batch, half the typical error.`, R`The variance falls like one over the batch size, and the typical error like one over its square root. So the first examples in the batch help a lot, and the later ones less and less.`],
    [R`\text{one exact step}\;=\;\frac{n}{|B|}\text{ noisy steps}`, R`The cost grows in proportion to the batch. The benefit does not.`, R`The cost, however, grows in proportion. For the price of one exact step you can take \(n\) divided by the batch size noisy ones. With fifty thousand images and batches of one hundred that is five hundred steps in place of one. The direction of each step is worse, but there are five hundred of them.`]
  ]),
  ask('sgd', 1),
  book('count', 'Counting steps', { page: 'sgd', min: 2, optional: true, kicker: 'The words iteration and epoch, with numbers.',
    say: R`These words are used all the time, so let us make sure that we mean the same thing.` }, [
    [R`\frac{50{,}000}{100}=500\text{ iterations}=1\text{ epoch}`, R`An iteration is one update. An epoch is one pass through the data.`, R`An iteration is one update of the weights. An epoch is one pass through the whole training set, here 500 updates.`],
    [R`20\text{ epochs}=10{,}000\text{ updates}`, R`Gradient descent on all the data would have made 20 updates for the same price.`, R`Twenty epochs give ten thousand updates. With the exact gradient, the same amount of computing would have bought twenty.`]
  ]),
  'The price: it never rests',
  use('sgdm', { id: 'cloud', min: 4, steps: [2, 3], title: 'Near the minimum only the noise is left', kicker: 'The slope vanishes at the bottom. The noise does not.', formula: R`\operatorname{Var}(e)\;\approx\;\frac{\eta\,\sigma^2}{2\lambda}`, credit: null,
    init: (ui, fig) => fig.set({ k: 100, noise: false, decay: false }),
    say: R`Here is a long valley, and for the moment the gradient is exact. The red walker runs to the bottom and stays there, because the slope is zero and nothing moves it any more. The small chart shows its distance to the minimum on a logarithmic scale, and it goes straight down. Now I switch on the noise of the mini-batches. What will the chart do?`,
    at: { 2: { t: R`Mini-batch noise: the walker circles`, say: R`The distance falls quickly at first, and then it stops falling. The walker circles the minimum in a cloud. The true gradient at the bottom is almost zero, but the estimate from a few examples is not, so there is always a small random step. In a training curve you see this as a loss that goes down fast, then flattens, and keeps trembling.` },
      3: { say: R`If the learning rate goes to zero, the cloud contracts onto the minimum. That is why every training recipe ends with a small learning rate. The early part, with large steps, gets you into the right region. The late part, with small steps, takes away the noise.` } } }),
  book('floor', 'How large is the cloud?', { page: 'sgdm', min: 5, kicker: 'One direction with curvature \\(\\lambda\\), and noise with variance \\(\\sigma^2\\).',
    say: R`We can calculate the size of this cloud. We only need the formula that we borrowed at the beginning, plus a noise term.` }, [
    [R`e_{t+1}=(1-\eta\lambda)\,e_t-\eta\,\xi_t`, R`The old rule for the error, plus a random kick of size \(\eta\) times the noise.`, R`This is the error after one step. The first part shrinks it, as before. The second part is the noise in the gradient, multiplied by the learning rate, because that is how a gradient enters the step.`],
    [R`v=(1-\eta\lambda)^2\,v+\eta^2\sigma^2`, R`When the cloud no longer changes, shrinking and kicking balance.`, R`We ask for the variance. The shrinking factor enters squared, and the kicks are independent, so they add their own variance. After a long time the size of the cloud no longer changes, so the variance is the same on both sides.`],
    [R`v\approx\frac{\eta\,\sigma^2}{2\lambda}\qquad(\eta\lambda\ll1)`, R`Half the learning rate, half the variance. Flat directions have wide clouds.`, R`Solve for \(v\) and drop a small term. The variance is proportional to the learning rate. It is also larger in flat directions, because there the slope that pulls the walker back is weak. And with momentum the cloud grows as well. For the walker in the figure, with beta 0.9, it is as if the learning rate were ten times as high.`],
    [R`\sum_t\eta_t=\infty,\qquad\sum_t\eta_t^2<\infty`, R`To get rid of the cloud the step must shrink, but not too fast. Robbins and Monro, 1951.`, R`For the cloud to disappear, the learning rate has to go to zero, but not too quickly, otherwise the walker stops before it arrives. This condition is from 1951. The first sum says that you can still reach any point, and the second one says that the total noise stays finite. One over \(t\) satisfies both.`]
  ]),
  ask('sgd', 2),
  'Noise as a way out',
  use('nonconvex', { min: 3, title: 'Beyond convexity: where you start decides', kicker: 'Gradient descent stops at the first level point it meets.',
    say: R`So far the noise was a nuisance that we accepted because it is cheap. Now we leave convex ground. Here is a landscape with several valleys of different depth. Twelve walkers start at random, and all of them follow the exact gradient, without any noise.`,
    at: { 1: { say: R`Each of them stops at the first level point it meets, and they do not agree on where that is. The labels give the height of each valley. Some walkers have ended in a shallow one, with a much better place just behind the next ridge. The exact gradient will never take them there, because every way out leads uphill first.` } } }),
  book('kinds', 'Minimum, maximum or saddle?', { page: 'nonconvex', min: 4, kicker: R`Two small examples: \(x^4-2x^2\) and \(x^2-y^2\).`,
    say: R`What kinds of level points are there? The slope is zero in all of them, so the second derivatives have to decide.` }, [
    [R`f=x^4-2x^2:\quad4x^3-4x=0`, R`Three level points on one curve, at \(-1\), \(0\) and \(1\).`, R`This is the simplest function with two valleys. Its slope vanishes at three points.`],
    [R`f''=12x^2-4:\quad f''(\pm1)=8,\;f''(0)=-4`, R`Two minima, and a maximum between them. From \(0.5\) you end at \(1\), from \(-0.5\) at \(-1\).`, R`At plus and minus one the curvature is positive, so these are minima. At zero it is negative, a maximum. Where you end depends only on the side on which you start. If you start exactly at zero, you never move, which is a good reason to start at random.`],
    [R`f=x^2-y^2:\quad H=\begin{pmatrix}2&0\\0&-2\end{pmatrix}`, R`A saddle: up in one direction, down in the other.`, R`In two dimensions there is a third kind. This point is a minimum along \(x\) and a maximum along \(y\). It looks like a mountain pass.`],
    [R`\text{minimum: }\;\lambda_1>0,\;\dots,\;\lambda_n>0`, R`All \(n\) curvatures have to be positive. With a million directions nearly every level point is a saddle, and a little noise is enough to leave it.`, R`With many dimensions the pass becomes the normal case. For a minimum, all of a million directions have to curve upwards, and that is a lot to ask. The good news is that a saddle has a way down. The exact gradient can get very slow near it, but the noise of a mini-batch pushes the walker to the side, and then it rolls away.`]
  ]),
  use('anneal', { min: 5, title: 'Simulated annealing: noise on purpose', kicker: 'Start hot and wander, then cool down and settle.',
    say: R`If noise helps to get out, we can add it on purpose and control it. And if we do that, we no longer need a gradient. That is useful for problems where there is none, such as the order of the cities on a tour. We try a random neighbour, look at its value, and decide whether to go there.` }),
  book('hot', 'Hot and cold', { page: 'anneal', min: 4, kicker: 'One formula, two extremes.',
    say: R`The formula on the last slide is the whole method. Let us see what the temperature does in it.` }, [
    [R`P(\text{accept})=e^{-\Delta E/T}`, R`For a move that is worse by \(\Delta E\). Better moves are always accepted.`, R`A move that improves things is always accepted. A move that makes things worse by delta \(E\) is accepted with this probability.`],
    [R`\Delta E=4:\quad T=10:\;0.67\qquad T=2:\;0.135`, R`The same bad move: taken two times in three when hot, one time in seven when cold.`, R`Take a move that is worse by four. At temperature ten it is accepted two times out of three. At temperature two it is accepted about one time in seven.`],
    [R`\begin{aligned}T\to\infty&:\;\text{random walk}\\T\to0&:\;\text{hill climbing}\end{aligned}`, R`Between pure exploration and pure greed. Cooling takes you from one to the other.`, R`At a very high temperature everything is accepted, and the walker wanders around without any plan. At zero only improvements are accepted, and it gets stuck in the first dip. Neither of them is any good alone. The method works because it moves slowly from the first to the second.`],
    [R`T\leftarrow\alpha\,T,\qquad\alpha=0.95\text{ to }0.999`, R`The usual cooling. The guarantee of finding the best state needs a schedule that is far too slow to use.`, R`In practice one multiplies the temperature by a number slightly below one after each round. There is a theorem that says the best state is found if you cool slowly enough. But slowly enough means so slow that you could also have tried everything. So treat annealing as a good heuristic.`]
  ]),
  grid('two', 'Two kinds of noise', { min: 3, optional: true, page: 'anneal', kicker: 'Why SGD scales to billions of weights and annealing does not.', table: { head: ['', 'Simulated annealing', 'SGD'], rows: [
      ['A step is', 'a random proposal, accepted or not', 'the true slope plus noise'],
      ['It needs', 'only values of the objective', 'a gradient'],
      ['The noise is set by', 'the temperature', 'learning rate divided by batch size'],
      ['Cooling is', 'the temperature schedule', 'the learning-rate schedule'],
      ['With many dimensions', 'almost every proposal is bad', 'the slope still points down']] },
    say: R`Annealing and SGD both use randomness, and people like to compare them. The comparison is good, as long as one keeps an eye on the difference.` }, [
    [2, 'What a step is', R`Annealing proposes a blind step and asks afterwards whether it was a good one. SGD starts from the true slope and disturbs it a little. That needs a gradient, so annealing can be used for more problems.`],
    [4, 'What plays the temperature', R`In SGD the noise is controlled by the learning rate divided by the batch size. So lowering the learning rate is a form of cooling, and increasing the batch size has the same effect. This has been tested in experiments with large networks.`],
    [5, 'Many dimensions', R`And this is the line that matters for deep learning. With a million weights, a random direction is almost certainly a bad one. The slope is right on average, whatever the number of weights. That is why one method trains language models and the other plans timetables.`]
  ])
]);
