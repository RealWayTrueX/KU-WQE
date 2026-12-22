/* Part 1, slides 1 to 6: why learning is optimization, and how to walk on convex ground. */
ONE.push({
  id: 'trailhead', part: 'start', vis: 'hero', height: 0.93, minutes: 1,
  title: 'Optimization inside deep learning',
  kicker: 'Training a network means walking downhill on a loss surface. Part 1 learns to walk on convex ground. Part 2 goes where there is no map.',
  ai: {
    level: 'background',
    where: R`Used throughout: Module 02 section 2.3 (Hessian and stationary points) and Module 07 section 7.1 (positive semidefinite kernel matrices).`,
    asks: [
      [R`Classify a stationary point from the signs of the Hessian's eigenvalues.`, R`根据 Hessian 特征值的符号判断驻点类型。`],
      [R`Decide whether a small symmetric matrix is positive semidefinite, for example a kernel matrix under Mercer's condition.`, R`判断小矩阵是否半正定，例如 Mercer 条件下的核矩阵。`]
    ]
  },
  say: R`Every line on this map is an algorithm walking downhill. It looks at the slope under its feet, takes a step, and looks again. Learning is that walk. In part 1 we stay on convex ground, where there is one lowest point and a method is judged by how fast it gets there. In part 2 we go under water, where deep networks are trained and nobody can see the bottom. The question is the same in both: what does optimization have to do with learning, and where exactly does it act?`,
  beats: [
    { t: R`Release more walkers`,
      do: ui => ui.tap([-1.2, 2.1], [2.6, 0.2], [-2.2, -0.4]),
      say: R`Each new walker knows only the slope at its own position. Some of them share a valley, some do not. Part 1 is about the maps on which they must all meet.` }
  ],
  idea: [
    [R`Both parts in three sentences. To learn is to minimize a loss. Every algorithm on the trail builds a cheap local model of that loss, steps to where the model says it is lower, and repeats. Convexity is the watershed: on the convex side any downhill path ends at the global minimum; on the other side the answer depends on where you start and on everything that shapes the way, which is what part 2 is about.`,
     R`两部分加起来就三句话：学习就是把损失函数降到最小；一路上的每个算法，都是先在当前位置给损失搭一个便宜的局部近似，朝近似说“更低”的地方走一步，然后重复；凸性是分水岭——凸的一侧怎么往下走都到全局最低点，另一侧走到哪，取决于从哪出发，也取决于沿途改变地形和步法的一切因素，这正是第二部分的内容。`],
    [R`Four tools carry the whole story. The gradient \(\nabla f\) is the vector of partial derivatives; it points in the direction of steepest increase. The Hessian \(H=\nabla^2 f\) is the matrix of second derivatives; it measures curvature. A symmetric matrix is positive semidefinite, \(H\succeq 0\), when \(v^\top H v\ge 0\) for every \(v\), which is the same as all eigenvalues being non-negative. The second-order Taylor expansion ties them together.`,
     R`全程只用四件工具：梯度 \(\nabla f\)（偏导数组成的向量，指向上升最快的方向）；Hessian 矩阵 \(H\)（二阶导数矩阵，刻画弯曲程度）；半正定 \(H\succeq 0\)（对任意 \(v\) 都有 \(v^\top Hv\ge 0\)，等价于特征值全部非负）；以及把它们串起来的二阶泰勒展开。`, 'ai'],
    [R`How to use this page. The figure on the right is the one from the slide, and it keeps working while you read. Under it are the steps of the demo with what there is to see in each; press the number to run a step. Read on the left, try on the right, then do the practice questions at the end. In part 1 the items marked AI are examinable.`,
     R`这一页怎么用：右边就是幻灯片上的那张互动图，边读边可以操作。图下面是演示的几个步骤，以及每一步该看什么；点数字就能重放。左边读，右边试，最后做练习题。第一部分里标了 AI 的条目属于考试范围。`]
  ],
  formulas: [
    [R`f(x+d)\;\approx\; f(x)+\nabla f(x)^\top d+\tfrac12\,d^\top H(x)\,d`,
     R`Second-order Taylor expansion. Keep the first two terms and you get gradient descent; keep all three and you get Newton's method.`,
     R`二阶泰勒展开。只留前两项得到梯度下降，三项全留得到牛顿法。`],
    [R`\nabla f=\Big(\tfrac{\partial f}{\partial x_1},\dots,\tfrac{\partial f}{\partial x_n}\Big)^{\!\top},\qquad H_{ij}=\frac{\partial^2 f}{\partial x_i\,\partial x_j}`,
     R`The gradient has n entries, the Hessian n squared. That difference in size decides which methods scale.`,
     R`梯度有 n 个分量，Hessian 有 n² 个。这个规模差别决定了哪些方法能用在大模型上。`, 'ai'],
    [R`\begin{pmatrix}a&b\\ b&c\end{pmatrix}\succeq 0\iff a\ge 0,\;\; c\ge 0,\;\; ac-b^2\ge 0`,
     R`A quick test for 2 by 2 symmetric matrices. With strict inequalities the matrix is positive definite.`,
     R`2×2 对称矩阵的快速判别；不等号全部取严格时为正定。`, 'ai']
  ],
  example: { ai: true,
    title: 'Gradient, Hessian and a definiteness check',
    en: R`Take \(f(x,y)=x^2+3xy+4y^2\). Then \(\nabla f=(2x+3y,\;3x+8y)\) and \(H=\begin{pmatrix}2&3\\3&8\end{pmatrix}\). Because \(2>0\) and \(\det H=16-9=7>0\), \(H\) is positive definite. The function is a bowl with a single minimum at the origin.`,
    zh: R`\(H\) 的左上角元素为正、行列式为正，所以正定：这是一个只有一个最低点的碗。`
  },
  traps: [
    [R`The gradient points uphill. Every descent method moves along the negative gradient, or along a transformed version of it.`,
     R`梯度指向上坡；所有下降方法走的都是负梯度方向，或者对它做了变换后的方向。`]
  ],
  quiz: [
    { ai: true, type: 'mc', q: R`For \(f(x,y)=x^2+3xy+4y^2\), what is \(\nabla f\) at \((1,-1)\)?`,
      options: [R`\((-1,\,-5)\)`, R`\((5,\,11)\)`, R`\((-1,\,5)\)`, R`\((2,\,8)\)`], answer: 0,
      why: [R`\(\nabla f=(2x+3y,\;3x+8y)=(2-3,\;3-8)=(-1,-5)\).`, R`代入即可：\((2-3,\;3-8)\)。`] },
    { ai: true, type: 'mc', q: R`Which matrix is not positive semidefinite?`,
      options: [R`\(\begin{pmatrix}2&1\\1&2\end{pmatrix}\)`, R`\(\begin{pmatrix}1&2\\2&1\end{pmatrix}\)`, R`\(\begin{pmatrix}1&1\\1&1\end{pmatrix}\)`, R`\(\begin{pmatrix}3&0\\0&0\end{pmatrix}\)`], answer: 1,
      why: [R`Its determinant is \(1-4=-3<0\), so the eigenvalues are \(3\) and \(-1\). A function with this Hessian curves up in one direction and down in another: a saddle.`,
            R`行列式 \(1-4=-3<0\)，特征值是 3 和 −1：一个方向向上弯、一个方向向下弯，是鞍点。`] }
  ]
});

ONE.push({
  id: 'engine', part: 'start', vis: 'engine', height: 0.86, minutes: 2,
  more: ['metrics', 'split'],
  title: 'Every learner is an optimizer',
  kicker: 'Choose a model and a loss. Training is the search for the parameters that make the loss smallest.',
  formula: R`\hat\theta=\arg\min_{\theta}\;\frac1n\sum_{i=1}^{n}\ell\big(f_\theta(x_i),\,y_i\big)+\lambda\,R(\theta)`,
  ai: {
    level: 'core',
    where: R`Module 04 section 4.1 (OLS, ridge, lasso, MLE and MAP), Module 05 section 5.1 (logistic and softmax), Module 07 section 7.1 (hinge loss), Module 08 section 8.1 (K-means objective), Module 06 section 6.2 (knowledge distillation), Module 09 section 9.4 (GAN).`,
    asks: [
      [R`Write the objective that a named method minimizes: OLS, ridge, lasso, cross-entropy, hinge loss, K-means.`, R`写出指定方法最小化的目标函数：OLS、岭回归、Lasso、交叉熵、合页损失、K-means。`],
      [R`Explain why Gaussian noise leads to squared error, and why a Gaussian or Laplace prior leads to ridge or lasso (MLE versus MAP).`, R`解释为什么高斯噪声对应平方误差，高斯/拉普拉斯先验对应岭回归/Lasso（MLE 与 MAP）。`],
      [R`Define in two sentences: knowledge distillation, GAN.`, R`用两句话定义：知识蒸馏、GAN。`]
    ],
    seen: [R`2023 spring asked for definitions of knowledge distillation and GAN.`, R`2023 春季回忆卷考过知识蒸馏和 GAN 的定义。`]
  },
  say: R`Linear regression, logistic regression, the SVM, k-means, a neural network and GPT look like six different topics, and they are usually taught in six different lectures. Written down, each of them is a function to minimize: an average of errors over the data, sometimes with a penalty on the weights. Once you see that, only two questions remain. What is the loss, and how do we walk down it? The first question belongs to statistics. The second one is the subject of this talk.`,
  beats: [
    { t: R`Three with a guarantee`,
      do: (ui, fig) => fig.mark([0, 1, 2]),
      say: R`The first three minimize a convex function. We will see in a moment what that means. The consequence is that every method that works arrives at the same answer, so the choice of the method only decides how long you wait.` },
    { t: R`Three without`,
      do: (ui, fig) => fig.mark([3, 4, 5]),
      say: R`The last three have many valleys. Here the method also decides which answer you get. That is why people who train neural networks argue about optimizers, and people who fit linear regressions do not.` },
    { t: R`Same loss, different model`,
      do: (ui, fig) => fig.mark([1, 4]),
      say: R`Compare logistic regression with the neural network. The loss is the same cross-entropy, letter by letter. Only the model inside it has changed, from a straight line to a stack of nonlinear layers, and that is enough to lose convexity. Keep this row in mind, because part 2 lives in it.` }
  ],
  idea: [
    [R`Empirical risk minimization has three ingredients: a model \(f_\theta\), a loss \(\ell\) that scores one prediction, and a regularizer \(R\) that penalizes complexity. Training means solving the minimization problem on the slide. The algorithms of the AI course differ in what they plug into these three slots, not in the recipe.`,
     R`经验风险最小化只有三样东西：模型 \(f_\theta\)、给单次预测打分的损失 \(\ell\)、惩罚复杂度的正则项 \(R\)。训练就是求解幻灯片上的最小化问题。AI 课里各种算法的区别只在往这三个位置填什么，配方是同一个。`],
    [R`The losses are not arbitrary. Squared error is the negative log-likelihood under Gaussian noise. Cross-entropy is the negative log-likelihood of a Bernoulli or categorical model. A regularizer is a prior: an \(L_2\) penalty is a Gaussian prior and an \(L_1\) penalty is a Laplace prior, which turns maximum likelihood into MAP estimation.`,
     R`损失函数不是随便选的：平方误差是高斯噪声下的负对数似然；交叉熵是伯努利/多项分布的负对数似然；正则项对应先验——\(L_2\) 是高斯先验，\(L_1\) 是拉普拉斯先验，于是最大似然就变成了 MAP 估计。`, 'ai'],
    [R`Honest exceptions. k-nearest neighbours stores the data and optimizes nothing at training time. A decision tree is grown by greedy search, one split at a time, so no global objective is minimized exactly. Naive Bayes is fitted by counting, which is the closed-form solution of a maximum-likelihood problem.`,
     R`几个要说清楚的例外：k 近邻只是把数据存下来，训练时什么都不优化；决策树是一次一个划分的贪心搜索，并没有精确地最小化某个全局目标；朴素贝叶斯靠计数，其实是最大似然问题的闭式解。`],
    [R`Two definitions that examiners like, seen through the same lens. Knowledge distillation trains a small student network to minimize a loss with two parts: cross-entropy to the true labels, and the divergence between its softened output distribution and that of a large teacher. A GAN is the instructive exception: generator and discriminator optimize one value function in opposite directions, \(\min_G\max_D V(D,G)\), so training looks for a saddle point of a game and not for the minimum of a function.`,
     R`两个常考的定义，也可以用同一个视角来看。知识蒸馏：让小的学生网络最小化由两部分组成的损失——对真实标签的交叉熵，以及它与大教师网络“软化”后的输出分布之间的散度。GAN 则是个有启发性的例外：生成器和判别器朝相反方向优化同一个价值函数 \(\min_G\max_D V(D,G)\)，训练找的是博弈的鞍点，而不是某个函数的最小值。`, 'ai']
  ],
  formulas: [
    [R`J_{\text{OLS}}(\theta)=\tfrac1n\lVert y-X\theta\rVert_2^2,\qquad J_{\text{ridge}}=\lVert y-X\theta\rVert_2^2+\lambda\lVert\theta\rVert_2^2`,
     R`Linear regression and ridge.`, R`线性回归与岭回归。`, 'ai'],
    [R`\mathcal L_{\text{BCE}}(w)=-\tfrac1n\sum_i\big[y_i\ln\hat p_i+(1-y_i)\ln(1-\hat p_i)\big],\quad \hat p_i=\sigma(w^\top x_i)`,
     R`Logistic regression. The same cross-entropy, with a softmax, trains neural classifiers and GPT.`,
     R`逻辑回归。同一个交叉熵配上 softmax，就是神经网络分类器和 GPT 的训练目标。`, 'ai'],
    [R`\min_{w,b}\;\tfrac12\lVert w\rVert_2^2+C\sum_i\max\!\big(0,\;1-y_i(w^\top x_i+b)\big)`,
     R`Soft-margin SVM written as an unconstrained hinge-loss problem.`, R`软间隔 SVM 的无约束合页损失形式。`, 'ai'],
    [R`J_{k\text{-means}}=\sum_{k=1}^{K}\sum_{x_i\in C_k}\lVert x_i-\mu_k\rVert_2^2`,
     R`k-means minimizes within-cluster squared distance over both the assignments and the centroids.`,
     R`k-means 同时对“归属”和“质心”最小化簇内平方距离。`, 'ai']
  ],
  example: { ai: true,
    title: 'Why squared error? A two-line derivation',
    en: R`Assume \(y_i=\theta^\top x_i+\varepsilon_i\) with \(\varepsilon_i\sim\mathcal N(0,\sigma^2)\). Then \(-\ln P(\mathcal D\mid\theta)=\frac{1}{2\sigma^2}\sum_i(y_i-\theta^\top x_i)^2+\text{const}\), so maximizing likelihood is minimizing squared error. Add a prior \(\theta_j\sim\mathcal N(0,\tau^2)\) and the extra term \(\frac{1}{2\tau^2}\lVert\theta\rVert^2\) appears: ridge regression with \(\lambda=\sigma^2/\tau^2\).`,
    zh: R`高斯噪声假设下，最大似然等价于最小化平方误差；再加一个高斯先验，就多出 \(L_2\) 惩罚项，正好是岭回归，\(\lambda=\sigma^2/\tau^2\)。`
  },
  traps: [
    [R`The loss you optimize is usually not the metric you report. Accuracy is piecewise constant in the parameters, so its gradient is zero almost everywhere; cross-entropy is a smooth surrogate you can walk down.`,
     R`优化的损失通常不是汇报的指标：准确率对参数是分段常数，梯度几乎处处为零，没法“往下走”；交叉熵是可以下降的光滑替代。`],
    [R`A lower training loss is not the goal. The goal is low error on new data, which is why the regularizer and early stopping are part of the optimization problem.`,
     R`训练损失更低不是目的，目的是新数据上的误差低，所以正则项和早停本身就是优化问题的一部分。`]
  ],
  quiz: [
    { ai: true, type: 'mc', q: R`Minimizing squared error is maximum-likelihood estimation under which noise model?`,
      options: ['Gaussian noise with constant variance', 'Laplace noise', 'Uniform noise', 'Bernoulli noise'], answer: 0,
      why: [R`The Gaussian log-density is a negative squared distance plus a constant. Laplace noise would give absolute error instead.`,
            R`高斯密度取对数就是负的平方距离加常数；若是拉普拉斯噪声，得到的是绝对值误差。`] },
    { ai: true, type: 'mc', q: R`Which learner performs no optimization at training time?`,
      options: ['Logistic regression', 'Support vector machine', 'k-nearest neighbours', 'k-means'], answer: 2,
      why: [R`k-NN is a lazy learner: training just stores the examples, and all the work happens at prediction time.`,
            R`k 近邻是“懒惰学习”：训练只是把样本存起来，计算都发生在预测时。`] },
    { type: 'mc', q: R`Why are classifiers trained on cross-entropy and not directly on accuracy?`,
      options: ['Accuracy is not defined for more than two classes', 'Accuracy is piecewise constant, so it gives no useful gradient', 'Cross-entropy is always convex, whatever the model', 'Cross-entropy needs no labels'], answer: 1,
      why: [R`A tiny change in the weights almost never flips a prediction, so the gradient of accuracy is zero almost everywhere. Cross-entropy is convex only for linear models, not for every model.`,
            R`权重的微小变化几乎不会翻转任何预测，所以准确率的梯度几乎处处为零。注意：交叉熵只对线性模型是凸的，并非对所有模型都凸。`] }
  ]
});

ONE.push({
  id: 'divide', part: 'start', vis: 'divide', height: 0.78, minutes: 3,
  more: ['clusters'],
  title: 'Convexity is the watershed',
  kicker: 'On the convex side every downhill path reaches the same lowest point. Past the divide, where you finish depends on where you start.',
  ai: {
    level: 'part',
    where: R`Module 02 section 2.3 (convex optimization: every local minimum is global), Module 05 section 5.1 (convex cross-entropy), Module 08 section 8.1 (K-means reaches a local minimum; hard versus soft clustering).`,
    asks: [
      [R`Say which methods have a guaranteed global optimum (OLS, logistic regression, SVM) and which only reach a local one (K-means, EM, neural networks).`, R`说出哪些方法有全局最优保证（OLS、逻辑回归、SVM），哪些只能到局部最优（K-means、EM、神经网络）。`],
      [R`Run one iteration of K-means by hand and explain why the result depends on the initial centroids.`, R`手算一轮 K-means，并解释结果为什么依赖初始质心。`]
    ],
    seen: [R`2023 spring: one iteration of K-means from given centroids. Older recalled papers: the limitations of K-means and the names of two soft clustering algorithms.`, R`2023 春季回忆卷：给定初始质心做一轮 K-means。更早的回忆卷：K-means 的局限、两种软聚类算法的名称。`]
  },
  say: R`It is tempting to say that all of AI is convex optimization. It is not, and the difference is the most useful line on the map. Linear regression, logistic regression and the SVM live on the left, where the answer is guaranteed. Neural networks, k-means and mixture models live on the right. The picture is borrowed from the mathematician Tyrrell Rockafellar, who wrote in 1993 that the great watershed in optimization does not lie between linear and nonlinear problems, but between convex and nonconvex ones.`,
  beats: [
    { t: R`Left: many starts, one end`,
      do: ui => { ui.press('Clear'); ui.tap([-4.4, 2.8], [-0.9, 2.7], [-4.2, -2.4], [-1.0, -2.9], [-4.5, 0.2]); },
      say: R`Five walkers start all over the convex side, and all five finish at the same point. Nobody had to choose a good start, and nobody has to ask whether there is a better answer somewhere else.` },
    { t: R`Right: many starts, many ends`,
      do: ui => ui.tap([0.8, 3.0], [4.4, 2.7], [4.3, -0.4], [0.8, -2.9], [2.5, -0.2], [2.7, 3.0]),
      say: R`The same algorithm on the other side. Every walker stops at a point where the ground is level, and they disagree about where that is. If two people train the same network with different random numbers, they get two different networks. The rest of part 1 stays on the left and learns to walk well. Part 2 is about living on the right.` }
  ],
  idea: [
    [R`All of machine learning is optimization, but only part of it is convex optimization. Rockafellar put it this way in 1993: the great divide in optimization is not between linear and nonlinear problems, it is between convex and non-convex ones.`,
     R`机器学习全是优化，但只有一部分是凸优化。Rockafellar 在 1993 年的说法是：优化里真正的分水岭不在线性与非线性之间，而在凸与非凸之间。`],
    [R`On the convex side you get guarantees. Every local minimum is global, the result does not depend on the starting point, algorithms come with convergence rates, and duality lets you certify how close you are. Least squares, ridge, lasso, logistic and softmax regression, and the SVM all live here.`,
     R`凸的一侧有保证：局部最小就是全局最小，结果与起点无关，算法有收敛速率，还能用对偶来验证离最优有多近。最小二乘、岭回归、Lasso、逻辑/softmax 回归、SVM 都在这一侧。`, 'ai'],
    [R`Past the divide the guarantees go, but the tools stay. Neural networks, GPT, k-means and Gaussian mixtures are non-convex: the outcome depends on initialization, step size and noise, and theory only promises a stationary point. In practice we still walk downhill: neural networks with the same gradient methods, k-means and mixtures by alternating two exact steps, neither of which can raise the objective.`,
     R`过了分水岭，保证没了，工具还在。神经网络、GPT、k-means、高斯混合都是非凸的：结果取决于初始化、步长和噪声，理论上只保证到达驻点。实践中照样往下走：神经网络用的还是同一套梯度方法；k-means 和高斯混合则交替做两个精确的小步，每一步都不会让目标变大。`, 'ai'],
    [R`A third territory has no gradient at all. When states are discrete, as in 8-queens, the travelling salesman or exam timetabling, we use local search: hill climbing, random restarts, simulated annealing, genetic algorithms. Simulated annealing is not a convex-optimization method; it was invented because the landscape has traps.`,
     R`还有第三块地盘根本没有梯度：状态是离散的（八皇后、旅行商、排考表），只能用局部搜索——爬山、随机重启、模拟退火、遗传算法。模拟退火不是凸优化方法，它恰恰是为“有陷阱的地形”发明的。`, 'ai'],
    [R`Fine print. Non-convex does not always mean hard: PCA is a non-convex problem as written, yet an eigendecomposition solves it exactly. Convex does not always mean easy: a convex problem with a billion variables still needs a method that scales.`,
     R`补充说明：非凸不一定难——PCA 写出来是非凸问题，但特征分解能精确求解；凸也不一定容易——十亿个变量的凸问题照样需要能扩展的算法。`]
  ],
  table: { ai: true,
    head: ['Method', 'Territory', 'Why'],
    rows: [
      ['Least squares, ridge', 'Convex', R`Hessian \(X^\top X\succeq 0\); closed form exists`],
      ['Lasso', 'Convex, not smooth', R`\(|\theta_j|\) has a kink at zero`],
      ['Logistic and softmax regression', 'Convex', R`log-sum-exp of a linear function`],
      ['SVM, primal and dual', 'Convex', R`quadratic objective, linear constraints`],
      ['k-means, Gaussian mixtures with EM', 'Non-convex', R`cluster assignments; reaches a local optimum`],
      ['PCA', 'Non-convex, solved exactly', R`top eigenvectors of the covariance matrix`],
      ['Neural networks, GPT', 'Non-convex', R`stacked nonlinear layers, permutation symmetry`],
      ['8-queens, TSP, timetabling', 'Discrete, no gradient', R`local search, annealing, genetic algorithms`]
    ]
  },
  traps: [
    [R`“It converges” is not “it finds the global optimum”. k-means and EM decrease their objective at every step and therefore converge, but only to a local optimum that depends on the initial centroids.`,
     R`“收敛”不等于“找到全局最优”。k-means 和 EM 每步都让目标不增，所以一定收敛，但只是收敛到依赖初始质心的局部最优。`, 'ai'],
    [R`A convex loss does not make the training problem convex. Cross-entropy is convex in the model's output; it is convex in the parameters only when the output is linear in them.`,
     R`损失函数是凸的，不代表训练问题是凸的。交叉熵对模型输出是凸的；只有当输出对参数是线性时，它对参数才是凸的。`, 'ai']
  ],
  quiz: [
    { ai: true, type: 'mc', q: R`Which training problem is convex?`,
      options: ['k-means clustering', R`Logistic regression with an \(L_2\) penalty`, 'A two-layer ReLU network', 'A Gaussian mixture fitted by EM'], answer: 1,
      why: [R`The logistic loss is convex in \(w\) and adding \(\lambda\lVert w\rVert^2\) keeps it convex, in fact strictly convex. The other three have multiple local optima.`,
            R`逻辑损失对 \(w\) 是凸的，加上 \(\lambda\lVert w\rVert^2\) 仍然凸（而且严格凸）；其余三个都有多个局部最优。`] },
    { ai: true, type: 'tf', q: R`True or false: simulated annealing is a convex-optimization algorithm.`, answer: false,
      why: [R`False. It is a stochastic local search designed for non-convex or discrete landscapes. On a convex problem plain descent already reaches the global minimum, so annealing has nothing to add.`,
            R`错。它是为非凸或离散地形设计的随机局部搜索；凸问题上普通的下降法就能到全局最小，用不着退火。`] },
    { ai: true, type: 'tf', q: R`True or false: k-means always converges, therefore it always returns the clustering with the smallest within-cluster sum of squares.`, answer: false,
      why: [R`False. The objective never increases, so the algorithm stops, but at a local minimum. This is why k-means++ initialization and several restarts are standard.`,
            R`错。目标函数单调不增所以会停，但停在局部最小；因此才要用 k-means++ 初始化并多次重启。`] },
    { type: 'mc', ai: true, q: R`K-means with \(K=2\). Points: \(A(1,1)\), \(B(2,1)\), \(E(3,1)\), \(C(4,3)\), \(D(5,4)\). Initial centroids: \(\mu_1=(1,1)\), \(\mu_2=(5,4)\). After one iteration (assign, then update), what are the centroids?`,
      options: [R`\(\mu_1=(1.5,\,1),\ \mu_2=(4,\,2.67)\)`, R`\(\mu_1=(2,1),\ \mu_2=(4.5,\,3.5)\)`, R`\(\mu_1=(2,1),\ \mu_2=(5,4)\)`, R`\(\mu_1=(3,2),\ \mu_2=(3,2)\)`], answer: 1,
      why: [R`\(E\) is at squared distance \(4\) from \(\mu_1\) and \(13\) from \(\mu_2\), so the clusters are \(\{A,B,E\}\) and \(\{C,D\}\), with means \((2,1)\) and \((4.5,3.5)\). The objective falls from \(7\) to \(3\). Neither step can raise it, which is why K-means always converges, though only to a local minimum.`,
            R`\(E\) 到 \(\mu_1\) 的平方距离是 4，到 \(\mu_2\) 是 13，所以两个簇是 \(\{A,B,E\}\) 和 \(\{C,D\}\)，均值分别为 \((2,1)\) 和 \((4.5,3.5)\)。目标函数从 7 降到 3。两步都不会让它上升，所以 K-means 一定收敛——但只收敛到局部最小。`] }
  ]
});

ONE.push({
  id: 'convex', part: 'convex', vis: 'chord', height: 0.6, minutes: 3,
  title: 'One valley, no traps',
  kicker: 'A function is convex when every chord lies on or above its graph. Then every local minimum is the global minimum.',
  formula: R`f\big(\theta x+(1-\theta)y\big)\;\le\;\theta f(x)+(1-\theta)f(y),\qquad \theta\in[0,1]`,
  ai: {
    level: 'part',
    where: R`Module 02 section 2.3 and Module 05 section 5.1 (cross-entropy is convex; squared error on a sigmoid output is not).`,
    asks: [
      [R`State what convexity buys: every local minimum is a global minimum.`, R`说出凸性的好处：局部最小即全局最小。`],
      [R`Explain why logistic regression is trained with cross-entropy and not with squared error.`, R`解释逻辑回归为什么用交叉熵而不用平方误差。`]
    ]
  },
  say: R`So what exactly makes a problem convex? Take two points on the curve and join them with a straight line, a chord. If the chord never dips below the curve, wherever you put the two points, the function is convex. The formula on the left says nothing else: the value at a mixture of two points is at most the same mixture of the two values.`,
  beats: [
    { t: R`The chord stays above`,
      do: ui => ui.pick('sq'),
      say: R`For a parabola it is true for every pair of points, as you can check by dragging them. This one picture gives the property we care about: a convex function has no traps. Suppose there were a lower point somewhere else. The chord to it would lead downwards from where we stand, and the curve has to stay below the chord. So if no small step takes you lower, nothing can.` },
    { t: R`A corner is allowed`,
      do: ui => ui.pick('abs'),
      say: R`The absolute value is convex too, although it has a corner where the slope is not defined. So convex does not mean smooth. We will need this corner later, because the lasso uses it to switch weights off.` },
    { t: R`One bad chord is enough`,
      do: ui => ui.pick('well'),
      say: R`This curve has two valleys, and the chord between them runs below the hump. One such chord settles it: not convex. For functions of many variables there is a test with second derivatives. The function is convex when the Hessian has no negative eigenvalue at any point.` }
  ],
  idea: [
    [R`A set is convex if the segment between any two of its points stays inside it. A function is convex if its domain is convex and the chord between any two points of its graph lies on or above the graph. A function \(f\) is concave when \(-f\) is convex.`,
     R`集合是凸的：任意两点的连线仍在集合内。函数是凸的：定义域是凸集，且图像上任意两点的弦都在图像上方（或重合）。\(-f\) 凸则称 \(f\) 为凹函数。`],
    [R`For differentiable functions there are three equivalent tests. The chord test is the definition. The tangent test says every tangent plane lies below the graph. The curvature test says the Hessian is positive semidefinite everywhere. In exams the curvature test is usually the fastest.`,
     R`可微函数有三个等价判别：弦判别（定义）；切线判别（任一点的切平面都在图像下方）；曲率判别（Hessian 处处半正定）。考试里通常曲率判别最快。`],
    [R`Why local means global. Suppose \(x\) is a local minimum but some \(y\) has \(f(y)<f(x)\). Points on the segment from \(x\) towards \(y\) have value at most \(\theta f(y)+(1-\theta)f(x)<f(x)\), and they come arbitrarily close to \(x\). That contradicts local minimality.`,
     R`为什么局部即全局：假设 \(x\) 是局部最小但存在 \(f(y)<f(x)\)。从 \(x\) 到 \(y\) 的线段上，函数值不超过 \(\theta f(y)+(1-\theta)f(x)<f(x)\)，而这些点可以任意接近 \(x\)，与局部最小矛盾。`, 'ai'],
    [R`Convexity is preserved by three operations: non-negative weighted sums, composition with an affine map, and pointwise maximum. That is enough to prove the classics convex. Squared error is the squared norm of an affine function, the logistic loss is a softplus of an affine function, the hinge loss is a maximum of affine functions, and adding \(\lambda\lVert w\rVert^2\) keeps all of them convex.`,
     R`三种运算保持凸性：非负加权求和、与仿射映射复合、逐点取最大。这足以证明经典模型都是凸的：平方误差是仿射函数的范数平方，逻辑损失是仿射函数的 softplus，合页损失是仿射函数取最大，再加 \(\lambda\lVert w\rVert^2\) 仍然凸。`],
    [R`Two stronger versions matter for speed. Strict convexity allows at most one minimizer. Strong convexity, \(\nabla^2 f\succeq\mu I\) with \(\mu>0\), means the bowl is never flatter than a parabola, and that is what buys linear convergence for gradient descent. Ridge regularization makes least squares strongly convex.`,
     R`两个更强的版本决定速度：严格凸保证最小点至多一个；强凸（\(\nabla^2 f\succeq\mu I,\ \mu>0\)）表示碗不会比抛物线更平，梯度下降因此有线性收敛。岭正则让最小二乘变成强凸。`]
  ],
  formulas: [
    [R`f(y)\;\ge\;f(x)+\nabla f(x)^\top(y-x)\quad\text{for all }x,y`,
     R`First-order condition: the tangent is a global underestimator. Set \(\nabla f(x^\star)=0\) and it reads \(f(y)\ge f(x^\star)\): a stationary point of a convex function is a global minimum.`,
     R`一阶条件：切线是全局下界。令 \(\nabla f(x^\star)=0\) 即得 \(f(y)\ge f(x^\star)\)——凸函数的驻点就是全局最小。`],
    [R`\nabla^2 f(x)\succeq 0\quad\text{for all }x`,
     R`Second-order condition. In one dimension this is simply \(f''(x)\ge 0\).`, R`二阶条件；一维时就是 \(f''(x)\ge 0\)。`],
    [R`\min_x\;f_0(x)\quad\text{s.t.}\quad f_i(x)\le 0,\;\;Ax=b`,
     R`A convex optimization problem: \(f_0\) and every \(f_i\) convex, equality constraints affine. The feasible set is then convex.`,
     R`凸优化问题的标准形式：目标和各不等式约束函数是凸的，等式约束是仿射的；此时可行域是凸集。`]
  ],
  example: { ai: true,
    title: 'The logistic loss is convex',
    en: R`For one example write the loss as \(\ell(z)=\ln(1+e^{-z})\) with \(z=y\,w^\top x\) and \(y\in\{-1,+1\}\). Then \(\ell'(z)=-\sigma(-z)\) and \(\ell''(z)=\sigma(z)\,\sigma(-z)>0\), so \(\ell\) is convex in \(z\). Since \(z\) is linear in \(w\), the loss is convex in \(w\), and a sum over examples stays convex. Replace the loss by squared error on \(\sigma(w^\top x)\) and this argument fails: that problem is non-convex.`,
    zh: R`单样本损失 \(\ell(z)=\ln(1+e^{-z})\) 的二阶导 \(\sigma(z)\sigma(-z)>0\)，对 \(z\) 是凸的；\(z\) 对 \(w\) 是线性的，所以对 \(w\) 凸，求和后仍凸。若换成对 \(\sigma(w^\top x)\) 用平方误差，这个论证就不成立——那是非凸问题。`
  },
  traps: [
    [R`Always ask: convex in which variable? A neural network's loss is convex in the network's output, but not in its weights.`,
     R`永远先问“对哪个变量凸”：神经网络的损失对网络输出是凸的，对权重不是。`, 'ai'],
    [R`\(x^3\) is not convex on the whole real line, only for \(x\ge 0\). \(\ln x\) is concave; \(-\ln x\) is convex.`,
     R`\(x^3\) 在整个实轴上不凸（只在 \(x\ge 0\) 上凸）；\(\ln x\) 是凹的，\(-\ln x\) 才是凸的。`],
    [R`“Convex clusters” in k-means refers to convex sets of points. It says nothing about the k-means objective, which is non-convex.`,
     R`k-means 里说的“凸的簇”指点集是凸集，和 k-means 的目标函数（非凸）是两回事。`, 'ai']
  ],
  quiz: [
    { type: 'mc', q: R`Which function is not convex on all of \(\mathbb R\)?`,
      options: [R`\(e^{x}\)`, R`\(|x|\)`, R`\(x^{3}\)`, R`\(\max(0,\,1-x)\)`], answer: 2,
      why: [R`\((x^3)''=6x\) is negative for \(x<0\). The other three have non-negative curvature everywhere, or are maxima of linear functions.`,
            R`\((x^3)''=6x\) 在 \(x<0\) 时为负；其余三个要么二阶导处处非负，要么是线性函数取最大。`] },
    { type: 'mc', q: R`For which values of \(a\) is \(f(x,y)=x^2+a\,xy+y^2\) convex?`,
      options: [R`all real \(a\)`, R`\(|a|\le 2\)`, R`\(|a|\le 1\)`, R`\(a\ge 0\)`], answer: 1,
      why: [R`The Hessian is \(\begin{pmatrix}2&a\\a&2\end{pmatrix}\). It is positive semidefinite exactly when \(4-a^2\ge 0\).`,
            R`Hessian 为 \(\begin{pmatrix}2&a\\a&2\end{pmatrix}\)，半正定当且仅当 \(4-a^2\ge 0\)。`] },
    { ai: true, type: 'tf', q: R`True or false: if \(f\) is convex and differentiable and \(\nabla f(x^\star)=0\), then \(x^\star\) is a global minimizer.`, answer: true,
      why: [R`True. The first-order condition gives \(f(y)\ge f(x^\star)+0\) for every \(y\). Without convexity the same point could be a saddle or a local maximum.`,
            R`对。一阶条件给出对任意 \(y\) 有 \(f(y)\ge f(x^\star)\)。没有凸性时，同样的点可能是鞍点或局部极大。`] }
  ]
});

ONE.push({
  id: 'newton', part: 'convex', vis: 'newton', height: 0.48, minutes: 3,
  title: 'Newton: fit a parabola, jump to its bottom',
  kicker: 'Use slope and curvature. Near the minimum the number of correct digits doubles at every step.',
  formula: R`x_{k+1}=x_k-H(x_k)^{-1}\,\nabla f(x_k)`,
  credit: 'Newton 1669, Raphson 1690',
  ai: {
    level: 'core',
    where: R`Module 02 section 2.3 (Newton–Raphson update, its cost, saddle points) and Module 05 section 5.1 (logistic regression solved by gradient descent or Newton–Raphson).`,
    asks: [
      [R`Write the Newton–Raphson update and apply one step to a given function.`, R`写出 Newton–Raphson 更新式，并对给定函数走一步。`],
      [R`Explain why it is impractical for neural networks: \(O(n^2)\) memory for the Hessian and \(O(n^3)\) time per step.`, R`解释它为什么不适合神经网络：Hessian 要 \(O(n^2)\) 内存，每步 \(O(n^3)\) 时间。`],
      [R`State that it solves a quadratic in one step, and that without safeguards it can converge to a saddle point.`, R`指出它一步解出二次函数；不加保护时可能收敛到鞍点。`]
    ]
  },
  say: R`The oldest method on the trail is also the most ambitious. Newton used it around 1669 to solve equations. For minimization it works like this. At each point we replace the function by the parabola with the same slope and the same curvature, and jump straight to the bottom of that parabola. If the function itself is a parabola, one jump is enough.`,
  beats: [
    { t: R`Fit a parabola, jump to its bottom`,
      do: ui => { ui.pick('bowl'); ui.press('Start again'); ui.press('Take a step'); },
      say: R`The dashed parabola touches the curve at the red point. Its lowest point is where the next step lands. The true curve is a little different there, so we fit a new parabola and jump again.` },
    { t: R`Three more steps`,
      do: ui => { ui.press('Take a step'); ui.press('Take a step'); ui.press('Take a step'); },
      say: R`Watch the error column. After the fourth step Newton is correct to many digits, and each step roughly doubles their number. Gradient descent, in the last column, is still on its way.` },
    { t: R`Start too far out: it flies off`,
      do: ui => { ui.pick('cosh'); ui.press('Take a step'); ui.press('Take a step'); },
      say: R`Another convex function and the same rule. Far from the minimum the curvature is almost zero, so the parabola is nearly flat and its bottom is far away. Newton overshoots, further each time. Curvature is powerful information, but it is only local, so in practice the method gets a safety rope. And it has a second price: with a million variables the Hessian has a million times a million entries. The rest of this talk is about getting some of this power without paying for all of it.` }
  ],
  idea: [
    [R`Newton's method minimizes the second-order Taylor model exactly. Setting the gradient of \(f(x)+\nabla f^\top d+\tfrac12 d^\top H d\) to zero gives \(H d=-\nabla f\), hence the update on the slide. In one dimension it reads \(x_{k+1}=x_k-f'(x_k)/f''(x_k)\). It is the Newton–Raphson root finder applied to the equation \(\nabla f(x)=0\).`,
     R`牛顿法精确地最小化二阶泰勒近似：对 \(f(x)+\nabla f^\top d+\tfrac12 d^\top Hd\) 求梯度并令其为零，得 \(Hd=-\nabla f\)，即幻灯片上的更新式。一维时就是 \(x_{k+1}=x_k-f'(x_k)/f''(x_k)\)，也就是把 Newton–Raphson 求根法用在方程 \(\nabla f(x)=0\) 上。`, 'ai'],
    [R`What you gain. On a strictly convex quadratic the model is exact, so one step reaches the minimum from anywhere. Near the minimum of a smooth, strongly convex function the convergence is quadratic: the error is roughly squared at each step. Newton is also unaffected by a linear change of variables, so narrow valleys do not slow it down.`,
     R`好处：对严格凸的二次函数，近似就是函数本身，从任何地方一步到位；对光滑强凸函数，在最小点附近二次收敛——每步误差大约平方一次。牛顿法对变量的线性变换不敏感，所以狭长山谷拖不慢它。`, 'ai'],
    [R`What it costs. With \(n\) parameters the Hessian has \(n^2\) entries and solving the linear system costs \(O(n^3)\). For a model with a hundred million weights that is out of the question. This single fact is why deep learning is built on first-order methods.`,
     R`代价：\(n\) 个参数时 Hessian 有 \(n^2\) 个元素，解线性方程组要 \(O(n^3)\)。对上亿权重的模型完全不可行——这一点就是深度学习建立在一阶方法之上的原因。`, 'ai'],
    [R`Where it breaks. Far from the minimum the parabola can be a poor model and the full step overshoots, so practical versions shorten it with a line search (damped Newton). On a non-convex function the Hessian may not be positive definite; then the parabola has no bottom and the step can head for a saddle point or a maximum.`,
     R`会出问题的地方：离最小点远时抛物线近似很差，整步会冲过头，实用版本用线搜索缩短步长（阻尼牛顿法）。非凸函数上 Hessian 可能不正定，抛物线没有“底”，这一步可能奔向鞍点甚至极大点。`, 'ai'],
    [R`The family. Quasi-Newton methods such as BFGS and L-BFGS build an approximation of \(H^{-1}\) from successive gradients and keep most of the speed at a fraction of the cost. For logistic regression Newton's method is known as iteratively reweighted least squares.`,
     R`同族方法：拟牛顿法（BFGS、L-BFGS）用相邻两步的梯度差来近似 \(H^{-1}\)，花很小代价保住大部分速度。逻辑回归上的牛顿法又叫迭代重加权最小二乘（IRLS）。`]
  ],
  formulas: [
    [R`x_{k+1}=x_k-\frac{f'(x_k)}{f''(x_k)}`, R`One-dimensional form.`, R`一维形式。`, 'ai'],
    [R`\lVert x_{k+1}-x^\star\rVert\;\le\;c\,\lVert x_k-x^\star\rVert^{2}`,
     R`Quadratic convergence, valid once the iterate is close enough to a minimum with positive definite Hessian.`,
     R`二次收敛：只要迭代点足够接近 Hessian 正定的最小点就成立。`],
    [R`\text{memory }O(n^2),\qquad\text{time per step }O(n^3)`,
     R`The price of curvature. Gradient descent needs \(O(n)\) for both.`, R`用曲率的代价；梯度下降两项都只要 \(O(n)\)。`, 'ai']
  ],
  example: {
    title: R`Four Newton steps on \(f(x)=\tfrac12x^2+e^{-x}\)`,
    en: R`Here \(f'(x)=x-e^{-x}\) and \(f''(x)=1+e^{-x}>0\), so \(f\) is strongly convex with minimizer \(x^\star\approx 0.567143\). From \(x_0=3\): \(x_1=3-\frac{2.9502}{1.0498}=0.1897\), \(x_2=0.5386\), \(x_3=0.56699\), \(x_4=0.5671433\). The errors are \(2.43,\;0.38,\;0.029,\;1.5\times10^{-4},\;4\times10^{-9}\): each is roughly the square of the one before, up to a constant.`,
    zh: R`误差依次约为 2.43、0.38、0.029、1.5×10⁻⁴、4×10⁻⁹，每一步大约是上一步的平方（差一个常数因子）——这就是“二次收敛”。`
  },
  traps: [
    [R`Quadratic convergence needs curvature at the minimum. For \(f(x)=x^4\) the update is \(x_{k+1}=\tfrac23x_k\): only linear, because \(f''(0)=0\).`,
     R`二次收敛要求最小点处有曲率。对 \(f(x)=x^4\)，更新是 \(x_{k+1}=\tfrac23x_k\)，只有线性收敛，因为 \(f''(0)=0\)。`],
    [R`Newton's method looks for a point where the gradient is zero. It does not know the difference between a minimum, a maximum and a saddle.`,
     R`牛顿法找的是“梯度为零的点”，它分不清最小点、最大点和鞍点。`, 'ai']
  ],
  quiz: [
    { ai: true, type: 'num', q: R`Apply one Newton step to \(f(x)=e^{x}-2x\) starting from \(x_0=0\). What is \(x_1\)?`, answer: 1, tol: 0.01,
      why: [R`\(f'(0)=1-2=-1\) and \(f''(0)=1\), so \(x_1=0-(-1)/1=1\). The true minimizer is \(\ln 2\approx0.693\); the next step gives \(0.736\).`,
            R`\(f'(0)=-1,\ f''(0)=1\)，所以 \(x_1=1\)。真正的最小点是 \(\ln2\approx0.693\)，再走一步到 0.736。`] },
    { ai: true, type: 'mc', q: R`How many Newton steps does it take to minimize a strictly convex quadratic in \(n\) variables?`,
      options: ['One', R`\(n\)`, R`about \(\log n\)`, 'It depends on the condition number'], answer: 0,
      why: [R`The second-order model is the function itself, so its minimizer is the answer. Gradient descent, in contrast, depends on the condition number.`,
            R`二阶近似就是函数本身，一步到最小点。梯度下降则受条件数影响。`] },
    { ai: true, type: 'mc', q: R`What is the main reason Newton's method is not used to train deep networks?`,
      options: ['It needs a convex loss to be defined', R`The Hessian has \(n^2\) entries and the solve costs \(O(n^3)\)`, 'It converges more slowly than gradient descent', 'It cannot use automatic differentiation'], answer: 1,
      why: [R`With \(n=10^8\) weights the Hessian would have \(10^{16}\) entries. Saddle points and noisy mini-batch curvature are further obstacles, but cost is the decisive one.`,
            R`\(n=10^8\) 个权重时 Hessian 有 \(10^{16}\) 个元素。鞍点和小批量曲率的噪声也是障碍，但决定性的是计算代价。`] },
    { type: 'num', q: R`Apply one Newton step to \(f(x)=x^4\) from \(x_0=3\). What is \(x_1\)?`, answer: 2, tol: 0.01,
      why: [R`\(x_1=3-\frac{4\cdot27}{12\cdot9}=3-1=2\). In general \(x_{k+1}=\tfrac23x_k\): linear convergence, because the curvature vanishes at the minimum.`,
            R`\(x_1=3-\frac{108}{108}=2\)。一般地 \(x_{k+1}=\tfrac23x_k\)：只有线性收敛，因为最小点处曲率为零。`] }
  ]
});

ONE.push({
  id: 'gd', part: 'convex', vis: 'gd', height: 0.39, minutes: 3,
  more: ['forest'],
  title: 'Gradient descent: just walk downhill',
  kicker: 'Forget curvature and follow the slope. The step size is the one knob, and it decides everything.',
  formula: R`x_{k+1}=x_k-\eta\,\nabla f(x_k)`,
  credit: 'Cauchy, 1847',
  ai: {
    level: 'core',
    where: R`Module 02 section 2.3 (gradient ascent and descent, step size, line search, empirical gradient) and Module 06 (networks trained by gradient descent).`,
    asks: [
      [R`Apply one or two gradient steps to a given function with a given step size.`, R`对给定函数、给定步长做一两步梯度下降。`],
      [R`Explain what goes wrong when the step size is too small or too large, and what a line search does.`, R`解释步长过小、过大各有什么问题，线搜索是做什么的。`]
    ]
  },
  say: R`If curvature is too expensive, drop it. Gradient descent keeps only the slope and takes a step against it. Cauchy proposed this in 1847, with the orbits of planets in mind. It needs one gradient per step and no matrix, which is why it still works with billions of variables. What remains is a single knob, the step size eta.`,
  beats: [
    { t: R`Small step: it crawls`,
      do: ui => { ui.slide('Step size', 0.03); ui.press('Walk again'); },
      say: R`With a small step nothing goes wrong, and nothing gets done either. The path is smooth and safe, but most of the steps are spent on the last short stretch, where the slope is almost gone.` },
    { t: R`\(\eta=1/L\): it glides`,
      do: ui => { ui.slide('Step size', 0.25); ui.press('Walk again'); },
      say: R`L is the largest curvature, here 4. A step of one over L removes the error in the steepest direction at once and makes steady progress in the other. If you know L, this is the safe choice, because theory then promises that the loss falls at every step.` },
    { t: R`Past \(\eta=2/L\): it bounces out`,
      do: ui => { ui.slide('Step size', 0.52); ui.press('Walk again'); },
      say: R`Once eta times the largest curvature passes two, every step lands higher on the opposite wall than the last. Remember this limit, two over the largest curvature. In part 2 deep networks will run straight into it, and something surprising happens there.` }
  ],
  idea: [
    [R`Gradient descent minimizes the first-order Taylor model plus a penalty for moving far: \(x_{k+1}=\arg\min_x\; f(x_k)+\nabla f(x_k)^\top(x-x_k)+\frac{1}{2\eta}\lVert x-x_k\rVert^2\). Compare with Newton: the unknown Hessian is replaced by the crude guess \(\frac1\eta I\). Cheap, and wrong in exactly the way the next slide shows.`,
     R`梯度下降最小化的是“一阶泰勒近似 + 不许走远的惩罚”：\(x_{k+1}=\arg\min_x f(x_k)+\nabla f(x_k)^\top(x-x_k)+\frac1{2\eta}\lVert x-x_k\rVert^2\)。和牛顿法对比：未知的 Hessian 被粗糙地换成了 \(\frac1\eta I\)。便宜，但错得很有规律——下一页就会看到。`],
    [R`The step size. If the gradient is \(L\)-Lipschitz (the curvature never exceeds \(L\)), then \(f(x_{k+1})\le f(x_k)-\eta\big(1-\tfrac{L\eta}{2}\big)\lVert\nabla f(x_k)\rVert^2\). The loss decreases whenever \(\eta<2/L\), and \(\eta=1/L\) gives the best guaranteed decrease. This inequality does not need convexity.`,
     R`步长：若梯度是 \(L\)-Lipschitz 的（曲率不超过 \(L\)），则 \(f(x_{k+1})\le f(x_k)-\eta(1-\tfrac{L\eta}{2})\lVert\nabla f(x_k)\rVert^2\)。只要 \(\eta<2/L\) 损失就下降，\(\eta=1/L\) 时保证的下降量最大。这个不等式并不需要凸性。`],
    [R`How fast. For a convex, \(L\)-smooth function the gap to the optimum shrinks like \(1/k\). If the function is also \(\mu\)-strongly convex, the distance to the minimizer shrinks by a constant factor \(1-\mu/L\) per step, which is called linear convergence.`,
     R`速度：对凸且 \(L\)-光滑的函数，与最优值的差距按 \(1/k\) 缩小；若还是 \(\mu\)-强凸，则到最小点的距离每步乘以常数因子 \(1-\mu/L\)，称为线性收敛。`],
    [R`Choosing \(\eta\) in practice. A constant found by trial, a backtracking (Armijo) line search that halves the step until the loss decreases enough, or a schedule that changes \(\eta\) over time. Each step costs one gradient, \(O(n)\) memory and no matrix, which is why the method scales to billions of parameters.`,
     R`实际怎么选 \(\eta\)：试出来的常数；回溯（Armijo）线搜索——不断减半直到损失下降足够；或者随时间变化的学习率调度。每步只算一次梯度、\(O(n)\) 内存、不需要矩阵，所以能扩展到几十亿参数。`, 'ai'],
    [R`When there is no formula for the gradient, AIMA gives two fallbacks for continuous state spaces. Discretize each coordinate with a step \(\delta\), which yields \(2n\) neighbours and turns the problem back into hill climbing; or estimate an empirical gradient from finite differences. The same update with a plus sign, \(x\leftarrow x+\alpha\nabla f\), is gradient ascent for maximization.`,
     R`没有梯度公式时，AIMA 给了两条退路：把每个坐标按步长 \(\delta\) 离散化，得到 \(2n\) 个邻居，问题就退回爬山法；或者用有限差分估计“经验梯度”。另外，同一个更新式取加号 \(x\leftarrow x+\alpha\nabla f\)，就是用于最大化的梯度上升。`, 'ai']
  ],
  formulas: [
    [R`f(x_k)-f^\star\;\le\;\frac{L\,\lVert x_0-x^\star\rVert^2}{2k}\qquad(\eta=1/L,\ f\text{ convex})`,
     R`Sublinear rate for smooth convex functions.`, R`光滑凸函数的次线性速率。`],
    [R`\lVert x_k-x^\star\rVert^2\;\le\;\Big(1-\frac{\mu}{L}\Big)^{k}\lVert x_0-x^\star\rVert^2`,
     R`Linear rate under strong convexity.`, R`强凸时的线性速率。`],
    [R`0<\eta<\frac{2}{L}`, R`Stability range of a constant step on a quadratic whose largest curvature is \(L\).`,
     R`最大曲率为 \(L\) 的二次函数上，常数步长的稳定范围。`]
  ],
  example: { ai: true,
    title: R`Three step sizes on \(f(x)=x^2\)`,
    en: R`The gradient is \(2x\), so \(x_{k+1}=(1-2\eta)x_k\) and \(L=2\). With \(\eta=0.25\) the factor is \(0.5\): from \(4\) we get \(2,\,1,\,0.5\). With \(\eta=1=2/L\) the factor is \(-1\): the iterate jumps between \(4\) and \(-4\) forever. With \(\eta=1.1\) the factor is \(-1.2\) and the iterates grow without bound.`,
    zh: R`\(\eta=0.25\)：每步减半，稳定收敛；\(\eta=1=2/L\)：在 4 和 −4 之间来回跳；\(\eta=1.1\)：越跳越远，发散。`
  },
  traps: [
    [R`The negative gradient is the steepest direction here, not the direction of the minimum. In a narrow valley it points across the valley.`,
     R`负梯度只是“当前位置最陡的方向”，不是“指向最小点的方向”；在狭长山谷里它指向对面的谷壁。`],
    [R`Gradient descent needs features on comparable scales. Unscaled features stretch the contours and force a tiny step size.`,
     R`梯度下降要求各特征尺度相近；不做标准化，等高线被拉长，步长只能取得很小。`, 'ai']
  ],
  quiz: [
    { ai: true, type: 'mc', q: R`\(f(x,y)=x^2+2y^2\), start at \((2,1)\), \(\eta=0.25\). Where are you after one gradient step?`,
      options: [R`\((1,\,0)\)`, R`\((1.5,\,0.5)\)`, R`\((0,\,0)\)`, R`\((1,\,0.5)\)`], answer: 0,
      why: [R`\(\nabla f=(2x,\,4y)=(4,4)\), so the new point is \((2-1,\;1-1)=(1,0)\).`, R`\(\nabla f=(4,4)\)，新点为 \((2-1,\,1-1)\)。`] },
    { keep: true, type: 'mc', q: R`For \(f(x)=3x^2\), which constant step sizes make gradient descent converge?`,
      options: [R`\(\eta<\tfrac16\)`, R`\(\eta<\tfrac13\)`, R`\(\eta<\tfrac12\)`, R`\(\eta<1\)`], answer: 1,
      why: [R`\(x_{k+1}=(1-6\eta)x_k\) converges when \(|1-6\eta|<1\), that is \(0<\eta<\tfrac13=2/L\) with \(L=6\).`,
            R`\(x_{k+1}=(1-6\eta)x_k\)，收敛需要 \(|1-6\eta|<1\)，即 \(0<\eta<\tfrac13=2/L\)。`] },
    { keep: true, type: 'mc', q: R`On a smooth convex function that is not strongly convex, gradient descent with \(\eta=1/L\) has an error after \(k\) steps of order`,
      options: [R`\(1/\sqrt k\)`, R`\(1/k\)`, R`\(1/k^2\)`, R`\(\rho^k\) with \(\rho<1\)`], answer: 1,
      why: [R`\(1/k\). Nesterov's accelerated method improves this to \(1/k^2\); a geometric rate \(\rho^k\) needs strong convexity; \(1/\sqrt k\) is the rate of stochastic gradient descent.`,
            R`是 \(1/k\)。Nesterov 加速可到 \(1/k^2\)；几何速率 \(\rho^k\) 需要强凸；\(1/\sqrt k\) 是随机梯度下降的速率。`] },
    { type: 'tf', q: R`True or false: the negative gradient always points towards the minimizer.`, answer: false,
      why: [R`False. It is perpendicular to the contour line through the current point. Unless the contours are circles, that direction misses the minimizer.`,
            R`错。负梯度垂直于当前点的等高线；除非等高线是圆，否则这个方向并不指向最小点。`] }
  ]
});
