talk({
  id: 'convexity', track: 'ground', place: 'loss',
  title: 'Convexity', zh: '凸性',
  question: ['When is a point that looks like the minimum really the minimum?', '看起来像最小点的地方，什么时候真的是最小点？'],
  about: [
    R`Learning means minimizing a loss. If that loss is convex, every way down leads to the same lowest point, and the only question left is how fast you get there. The talk explains what convex means, how to test it in one line, which models in machine learning are convex, and why a neural network is not. It is the natural first talk of the series.`,
    R`学习就是把损失最小化。如果损失是凸的，不管从哪里往下走，最后都到同一个最低点，剩下的问题只有快慢。这一讲说明什么是凸、怎样一行判别、机器学习里哪些模型是凸的，以及神经网络为什么不是。适合作为整个系列的第一讲。`],
  glyph: () => G.svg(G.curve(x => x * x, [-1.35, 1.35], [-0.12, 1.75]), G.path('M15.4 25L68.7 42.8', 'hot'), G.dot(15.4, 25, 3.4), G.dot(68.7, 42.8, 3.4)),
  open: {
    say: R`Whenever we train a model, we stop at some point and say that this is the best it can do. How do we know? We only looked at the ground around us. There may be a much better place somewhere else, and nobody told us. Today is about the one situation in which this cannot happen.`,
    place: R`In the training loop this talk is about the loss, the surface that we walk down. All other talks in the series are about how to walk, or how to change the surface. This one asks what we could wish for: a surface with a single valley and no traps.`,
    plan: R`We start with the observation that most of machine learning is minimization. Then we make the word convex precise and find three tests for it. After that we go through the models that pass the test. The last part is about what goes wrong with neural networks, and why it goes wrong for a very simple reason.`
  },
  home: [
    [R`A function is convex if every chord lies on or above its graph. Then every local minimum is the global one.`, R`This is the definition and its main consequence. If you remember the picture of the chord, you can reconstruct everything else from it.`],
    [R`Least squares, logistic regression, the lasso and the SVM are convex. For them the method only decides how long you wait.`, R`So if two people disagree about the result of a logistic regression, one of them has stopped too early or uses a different loss. The model itself leaves no room for disagreement.`],
    [R`A network with a hidden layer is never convex in its weights, because its hidden units can be swapped.`, R`This one is good for discussions. The reason is a symmetry, so no choice of a nicer loss will repair it.`]
  ],
  next: [
    ['newton', R`On convex ground a point with zero slope is enough. Newton's method finds it in a handful of steps.`],
    ['descent', R`How fast the simplest walk gets there, and what slows it down.`],
    ['constraints', R`Convex problems with a corner or a wall, where the slope alone no longer decides.`],
    ['landscape', R`What the surface looks like when the guarantee is gone.`]
  ],
  closeSay: R`From here the series splits. Three talks stay on convex ground and ask how to walk well: with curvature, with the slope only, and with constraints. The other direction leads to the loss landscape of a real network, where we have to measure what we can no longer prove.`,
  discuss: [
    [R`Most of the models you use are not convex. What is convexity still good for?`, R`Close to a minimum almost every smooth loss looks like a convex bowl, so the analysis applies there. Many parts are convex: the last layer with the others fixed, a linear probe, an SVM on embeddings, calibration. And convex problems are the test case in which a new optimizer has to work first.`],
    [R`Two people fit the same logistic regression with different software and get different weights. What could be the reason?`, R`One of them stopped too early, they use different penalties, one scales the features, or one penalizes the intercept. The interesting case is separable data: then there is no finite minimum, and the weights grow for as long as you let them.`],
    [R`Is a network with two linear layers and squared error convex in its weights?`, R`No, although it can only represent linear functions. The smallest example is \((ab-1)^2\): the points \((1,1)\) and \((-1,-1)\) are both minima, and the point between them is not. @grokking uses exactly this function.`]
  ],
  read: [
    { who: 'Boyd and Vandenberghe', yr: 2004, t: 'Convex Optimization', at: 'Cambridge University Press, chapters 2 and 3', why: [R`The standard text, free on the authors' page. Chapter 3 has all the tests and many more examples.`, R`标准教材，作者主页可免费下载。第 3 章有全部判别法和更多例子。`] },
    { who: 'Rockafellar', yr: 1993, t: 'Lagrange Multipliers and Optimality', at: 'SIAM Review 35', why: [R`The source of the sentence about the great watershed in optimization.`, R`“优化真正的分水岭在凸与非凸之间”这句话的出处。`] }
  ]
}, [
  'Learning is minimizing',
  use('engine', { min: 4,
    say: R`Linear regression, logistic regression, the SVM, k-means, a neural network and GPT look like six different topics, and they are usually taught in six different lectures. Written down, each of them is a function to minimize: an average of errors over the data, sometimes with a penalty on the weights. Once you see that, only two questions remain. What is the loss, and how do we walk down it? The first question belongs to statistics. The second one is the subject of this series.`,
    at: { 1: { say: R`The first three minimize a convex function. We will make that word precise in a moment. The consequence is that every method that works arrives at the same answer, so the choice of the method only decides how long you wait.` },
      3: { say: R`Compare logistic regression with the neural network. The loss is the same cross-entropy, letter by letter. Only the model inside it has changed, from a straight line to a stack of nonlinear layers, and that is enough to lose convexity. At the end of this talk you will know why.` } } }),
  book('noise', 'Where a loss comes from', { page: 'engine', min: 3, optional: true, kicker: 'Squared error and its penalty are not arbitrary choices.',
    say: R`If somebody asks why we square the errors, this is the answer. It takes three lines, and it also explains the penalty.` }, [
    [R`y_i=\theta^\top x_i+\varepsilon_i,\qquad\varepsilon_i\sim\mathcal N(0,\sigma^2)`, R`Assume that the data follow the model, apart from Gaussian noise.`, R`We assume that the true relation is linear and that every measurement carries some noise with a bell-shaped distribution.`],
    [R`-\ln P(\text{data}\mid\theta)=\frac{1}{2\sigma^2}\sum_i(y_i-\theta^\top x_i)^2+\text{const}`, R`The logarithm turns the bell curve into a square and the product into a sum.`, R`Now we ask which weights make the data most probable. The logarithm of a bell curve is minus a square, so the most probable weights are those with the smallest sum of squared errors.`],
    [R`\theta_j\sim\mathcal N(0,\tau^2)\;\Rightarrow\;+\frac{1}{2\tau^2}\lVert\theta\rVert^2`, R`A prior that expects small weights adds a penalty. This is ridge regression with \(\lambda=\sigma^2/\tau^2\).`, R`And if we believe beforehand that the weights are probably small, the same calculation adds the square of their length. So a penalty is a belief about the weights, written as a loss.`]
  ]),
  'What convex means',
  use('convex', { min: 4, title: 'Convex: the chord stays above the graph', kicker: 'Then every local minimum is the global minimum.',
    at: { 2: { say: R`The absolute value is convex too, although it has a corner where the slope is not defined. So convex does not mean smooth. That is good news, because one of the most useful penalties in statistics has exactly this corner. It gets its own chapter in @constraints.` } } }),
  book('tests', 'Three tests, from slow to fast', { page: 'convex', min: 5, kicker: 'For smooth functions they are equivalent. Use the one that is easiest to check.',
    say: R`Dragging points along a curve is fine for a picture, but it proves nothing. Here are the three tests that people really use.` }, [
    [R`f\big(\theta x+(1-\theta)y\big)\le\theta f(x)+(1-\theta)f(y)`, R`The chord test. It is the definition and needs no derivative.`, R`The first is the definition from the last slide. It works for every function, also for those with corners, but it asks you to check all pairs of points.`],
    [R`f(y)\ge f(x)+\nabla f(x)^\top(y-x)`, R`The tangent test. Every tangent stays below the graph, everywhere and not only nearby.`, R`The second needs one derivative. Look at how strong it is. From the slope at a single point we learn something about the function at every other point, however far away. No other class of functions gives you that.`],
    [R`\nabla^2 f(x)\succeq 0\quad\text{for all }x`, R`The curvature test. In no direction does the function bend downwards.`, R`The third needs two derivatives and is usually the quickest by hand. In one dimension it says that the second derivative is never negative. In many dimensions it says that no eigenvalue of the Hessian is negative.`],
    [R`x^2+a\,xy+y^2:\quad H=\begin{pmatrix}2&a\\a&2\end{pmatrix}\succeq0\iff|a|\le2`, R`An example. The determinant \(4-a^2\) must not be negative.`, R`An example with a trap in it. The function \(x\) squared plus \(y\) squared is a bowl. Add the mixed term \(a\) times \(xy\), and it stays a bowl only as long as \(a\) is at most two in absolute value. Beyond that it is a saddle, although it still curves upwards along both axes. The curvature along the axes is not enough.`]
  ]),
  book('global', 'Why there are no traps', { page: 'convex', min: 4, kicker: 'A proof by walking along the chord.',
    say: R`Now the statement that makes all of this worthwhile. On a convex function, a local minimum is a global minimum. The proof is short enough to remember.` }, [
    [R`x\text{ a local minimum},\qquad f(y)<f(x)`, R`Suppose that somewhere else, perhaps far away, there is a lower point \(y\).`, R`Suppose we stand at a local minimum, and somebody tells us that there is a lower point far away. We want to show that this is impossible.`],
    [R`f\big(\theta y+(1-\theta)x\big)\le\theta f(y)+(1-\theta)f(x)<f(x)`, R`Walk from \(x\) towards \(y\). The chord goes down at once, and the function lies below the chord.`, R`We walk in the direction of that point. The chord to it goes downhill from the very first step, because its other end is lower. And the function is never above the chord. So the function is lower than where we stand, already after the smallest step.`],
    [R`\theta\to0:\quad\text{lower points arbitrarily close to }x`, R`So \(x\) was not a local minimum after all.`, R`That means there are lower points as close to us as we like, and we were not standing at a local minimum. So on convex ground it is enough to look around your feet. If nothing nearby is lower, nothing at all is lower.`],
    [R`\nabla f(x^\star)=0\;\Rightarrow\;f(y)\ge f(x^\star)\quad\text{for all }y`, R`With the tangent test it takes one line: put slope zero into it.`, R`For smooth functions there is an even shorter way. Put a zero slope into the tangent test, and it says that no point is lower than this one. This is the sentence that the other talks will borrow: where a convex function is level, it is at its lowest point.`]
  ]),
  ask('convex', 0, { say: R`Give everybody half a minute. If the room is quiet, ask first for the ones that are certainly convex.` }),
  'Convex models you know',
  use('classics', { min: 3, title: 'Least squares: one bowl, one best line', kicker: 'Every point on the map is a line through the data. The loss has a single lowest point.', formula: R`\tfrac1n\lVert y-X\theta\rVert^2,\qquad\nabla^2=\tfrac2n X^\top X\succeq0`,
    say: R`Here is a real regression problem. The small picture shows the data and the current line. The map shows the loss as a function of intercept and slope, so every point on the map is one line. The Hessian of this loss is the matrix \(X\) transposed \(X\). It never has a negative eigenvalue, and it is the same everywhere. That makes the landscape a single bowl.`,
    at: { 1: { say: R`Gradient descent walks to the bottom, and every step on the map changes the line in the small picture a little. You can see that the bowl is stretched and tilted. That makes the walk slower, and @descent is about why. For us only one thing matters: wherever the walk starts, it ends at the same line.` },
      2: { say: R`For this problem we do not even have to walk. Setting the gradient to zero gives a linear system, and solving it lands on the same point in one move. That is the normal equation. Two methods that have nothing in common give the same answer, because there is only one answer.` } } }),
  book('logistic', 'Logistic regression is convex too', { page: 'convex', min: 4, kicker: 'It has no formula for the solution. It has a guarantee.',
    say: R`Logistic regression has no closed-form solution, so we have to walk. Is that dangerous? Let us test the loss of a single example.` }, [
    [R`\ell(z)=\ln(1+e^{-z}),\qquad z=y\,w^\top x`, R`One example with label \(y=\pm1\). A large positive \(z\) means right and confident.`, R`We write the loss of one example as a function of a single number \(z\), which says how confidently right the model is. If \(z\) is large and positive, the loss is almost zero. If it is large and negative, the loss grows like a straight line.`],
    [R`\ell'(z)=-\sigma(-z),\qquad\ell''(z)=\sigma(z)\,\sigma(-z)>0`, R`The second derivative is a product of two positive numbers.`, R`Two derivatives. The first is minus a sigmoid, the second is a product of two sigmoids. A sigmoid lies between zero and one, so the product is positive, and the loss is convex in \(z\).`],
    [R`z\text{ linear in }w\;\Rightarrow\;\ell(y\,w^\top x)\text{ convex in }w`, R`Putting a linear function inside a convex one keeps it convex. So does a sum over the data.`, R`But we want it to be convex in the weights. Here \(z\) is a linear function of the weights, and a chord in \(w\) becomes a chord in \(z\). So the property is passed on. Adding up many examples keeps it as well.`],
    [R`\big(\sigma(w^\top x)-y\big)^2:\;\text{not convex in }w`, R`Squared error on the same sigmoid fails the test. The loss has to fit the model.`, R`And here is why we do not use squared error for classification. Squared error on top of a sigmoid flattens out where the model is confidently wrong. There it bends downwards, so it is not convex, and the gradient almost disappears exactly where we would need it most.`]
  ]),
  book('rules', 'Three ways to build convex functions', { page: 'convex', min: 3, optional: true, kicker: 'Nobody tests a large loss from the definition. You take it apart.',
    say: R`In practice you recognise a convex loss by the way it is put together. Three operations are safe.` }, [
    [R`\sum_i c_i f_i(x),\qquad c_i\ge0`, R`Sums with positive weights: many examples, or a loss plus a penalty.`, R`First, sums. That is why the loss over a data set is convex if the loss of a single example is, and why adding the squared length of the weights does no harm.`],
    [R`f(Ax+b)`, R`Linear maps inside: \(\lVert X\theta-y\rVert^2\), or the logistic loss.`, R`Second, a linear map inside. We just used that for logistic regression.`],
    [R`\max_i f_i(x)`, R`Maxima: the hinge loss \(\max(0,\,1-y\,w^\top x)\) of the SVM.`, R`Third, the largest of several convex functions. The hinge loss of the support vector machine is the larger of two straight lines, so it is convex although it has a corner.`],
    [R`(x^2-1)^2`, R`Other compositions can break it. Both parts are convex, and the result has two valleys.`, R`And a warning. Here is a convex function put into another convex function, and the result has two valleys. Composition in general is not safe. A deep network is one long composition, so this should make us suspicious.`]
  ]),
  ask('classics', 1),
  'Where the guarantee ends',
  use('divide', { min: 4, title: 'Convex or not: that is the watershed',
    at: { 2: { say: R`The same algorithm on the other side. Every walker stops at a point where the ground is level, and they disagree about where that is. If two people train the same network with different random numbers, they get two different networks. The talks on foundations stay on the left and learn to walk well there. The talks on deep networks are about living on the right.` } } }),
  use('nonconvex', { min: 2, title: 'A network has many valleys', kicker: 'A zero gradient used to mean “done”. Now it only means “level”.',
    say: R`Here is a landscape of the second kind, with valleys of different depth and passes between them. Before I release twelve walkers: how many different end points do you expect? The algorithm is the same for all of them, and so is the step size. Only the starting point differs.` }),
  book('symmetry', 'Why a network cannot be convex', { page: 'nonconvex', min: 4, kicker: 'Two hidden units and one exchange are enough.',
    say: R`One might hope that a better loss function repairs this. It cannot, and the reason is so simple that you can explain it at dinner. We only need two hidden units.` }, [
    [R`\theta=(u_1,u_2)\;\longrightarrow\;\theta'=(u_2,u_1),\qquad L(\theta')=L(\theta)`, R`Swap two hidden units together with all their weights. The output is the same.`, R`Take a trained network and swap two hidden units, with their incoming and outgoing weights. The output is a sum over the units, so nothing changes. In weight space, however, we have moved to a different point. So every minimum has a twin.`],
    [R`L\text{ convex}\;\Rightarrow\;L\big(\tfrac12\theta+\tfrac12\theta'\big)\le L(\theta)`, R`If the loss were convex, the point halfway between the twins would be just as good.`, R`If the loss were convex, the chord between the two would be level, and the function could not be above it. So the point in the middle would have to be a minimum as well.`],
    [R`\tfrac12\theta+\tfrac12\theta'=\big(\tfrac{u_1+u_2}{2},\,\tfrac{u_1+u_2}{2}\big)`, R`But there both units are the same. The network has lost one of them.`, R`But look at that point. Both units have become the average of the two, so they compute the same thing. We are left with a network that has one unit less, and in general it cannot do the job.`],
    [R`L\big(\tfrac12\theta+\tfrac12\theta'\big)>L(\theta)\;\Rightarrow\;\text{not convex}`, R`This holds for every loss. With 100 units there are \(100!\) copies of each minimum.`, R`So the middle is worse, and the loss is not convex. We never said which loss it is, and it does not matter. With a hundred hidden units there are a hundred factorial copies of every minimum, and there must be ridges between them.`]
  ]),
  ask('divide', 2, { optional: true, say: R`Many people know that k-means always converges. The question is whether that is enough. Ask for a show of hands before you uncover the answer.` })
]);
