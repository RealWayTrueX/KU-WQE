/* Side trails, part 2: overfitting, k-NN, trees, ensembles, CNNs, clustering and PCA. */

/* ---------------------------------------------------------------- overfitting */
DECK.side.push({
  id: 'overfit', short: 'Overfitting', vis: 'overfit',
  title: 'Too simple, too clever',
  kicker: 'A model can miss the pattern or memorize the noise. The error on new data splits into exactly these two failures, plus noise that nobody can remove.',
  formula: R`\mathbb E\big[(y-\hat f(x))^2\big]=\text{bias}^2+\text{variance}+\sigma^2`,
  more: ['classics', 'lasso', 'trainable'],
  ai: {
    level: 'core',
    where: R`Module 04 sections 4.1 and 4.2 (polynomial features, ridge and lasso, the bias–variance decomposition, weight decay, early stopping).`,
    asks: [
      [R`Read training and validation error, name the problem and propose two remedies.`, R`根据训练误差和验证误差判断是欠拟合还是过拟合，并给出两条对策。`],
      [R`Write the bias–variance decomposition and say how each term changes with model complexity and with \(\lambda\).`, R`写出偏差–方差分解，说明各项随模型复杂度和 \(\lambda\) 如何变化。`],
      [R`Say whether collecting more data will help.`, R`判断增加数据有没有用。`]
    ]
  },
  idea: [
    [R`Fit a curve to a few noisy points. A straight line misses the wave whichever sample you draw: that systematic miss is bias. A polynomial of degree 11 passes through all twelve points, swings wildly in between and looks completely different for the next sample: that instability is variance. Press “New sample” a few times at degree 1, 3 and 11 and watch the grey curves.`,
     R`用曲线拟合几个带噪声的点。直线无论换哪组样本都跟不上波形，这种系统性的偏离就是偏差。11 次多项式穿过全部 12 个点，中间却剧烈摆动，换一组样本就完全变样，这种不稳定就是方差。分别在 1、3、11 次时多按几次 “New sample”，观察灰色曲线。`],
    [R`Where the formula comes from. Average over all training sets of the same size. Write the error at \(x\) as noise, plus the distance from the truth to the average prediction, plus the distance from the average prediction to this particular one. The three parts are uncorrelated, so the cross terms vanish and the squares simply add up.`,
     R`公式的来历：对所有同样大小的训练集取平均。把 \(x\) 处的误差拆成三段——噪声、真值到平均预测的距离、平均预测到本次预测的距离。三段互不相关，交叉项的期望为 0，所以平方直接相加。`],
    [R`Reading the curves. As the model becomes more flexible, the training error keeps falling, while the error on new data falls first and then rises. Both errors high and close together means underfitting. A low training error with a large gap means overfitting.`,
     R`看曲线：模型越灵活，训练误差一直下降，新数据上的误差则先降后升。两个误差都高且接近，是欠拟合；训练误差很低而差距很大，是过拟合。`],
    [R`Choosing the remedy. More data shrinks the variance and leaves the bias as it is, so it cures overfitting only. Against underfitting use richer features, a larger model or less regularization. Against overfitting use more data, a smaller model, a larger \(\lambda\), dropout, early stopping or bagging.`,
     R`对症下药：增加数据只能减小方差，对偏差没有作用，所以只能治过拟合。欠拟合要用更丰富的特征、更大的模型或更弱的正则化；过拟合则增加数据、缩小模型、增大 \(\lambda\)、使用 dropout、早停或 bagging。`],
    [R`Regularization is a dial between the two. Raising the ridge parameter \(\lambda\) makes the curve calmer: variance falls and bias grows. The best value sits where their sum is smallest, and it is found on validation data, never on the training error, which always prefers \(\lambda=0\).`,
     R`正则化就是两者之间的旋钮：增大岭回归的 \(\lambda\)，曲线变得平稳，方差下降、偏差上升。最佳值在两者之和最小处，要用验证数据来找；训练误差永远偏爱 \(\lambda=0\)，不能拿来选。`]
  ],
  formulas: [
    [R`\mathbb E\big[(y-\hat f)^2\big]=\big(\mathbb E[\hat f]-f\big)^2+\mathbb E\big[(\hat f-\mathbb E[\hat f])^2\big]+\sigma^2`,
     R`At a fixed point \(x\). The expectation runs over training sets and over the noise in \(y\).`, R`在固定的 \(x\) 处；期望是对训练集和 \(y\) 的噪声取的。`],
    [R`\frac1n\sum_{i=1}^{n}\operatorname{Var}\big[\hat f(x_i)\big]=\frac{p}{n}\,\sigma^2`,
     R`Least squares with \(p\) parameters on \(n\) points: variance grows with every parameter and shrinks with every example.`, R`\(n\) 个样本、\(p\) 个参数的最小二乘：参数越多方差越大，样本越多方差越小。`]
  ],
  table: { title: 'Diagnosis',
    head: ['Training error', 'Validation error', 'Problem', 'What helps'],
    rows: [
      ['high', 'about as high', 'underfitting, high bias', 'richer model or features, less regularization, longer training'],
      ['low', 'much higher', 'overfitting, high variance', R`more data, larger \(\lambda\), dropout, early stopping, bagging`],
      ['high', 'higher still', 'both', 'a better model first, then regularization'],
      ['low', 'about as low', 'none', 'confirm once on the test set']
    ]
  },
  example: {
    title: 'The three terms at one point',
    en: R`At some \(x\) the true value is \(f=2\) and the noise variance is \(\sigma^2=0.25\). Three training sets give the predictions \(1.0,\ 1.4,\ 1.8\). The mean is \(1.4\), so the squared bias is \((1.4-2)^2=0.36\). The variance is \((0.16+0+0.16)/3=0.107\). The expected squared error is \(0.36+0.107+0.25=0.717\). Bias dominates, so a richer model is the first thing to try.`,
    zh: R`平均预测为 1.4，偏差平方 0.36，方差 0.107，噪声 0.25，期望平方误差 0.717。偏差占主导，所以先换更灵活的模型。`
  },
  traps: [
    [R`Variance here means variation from one training set to the next at the same \(x\). It is not the spread of the predictions over different inputs.`,
     R`这里的方差是指同一个 \(x\) 处、换不同训练集时预测的波动，不是模型对不同输入的预测有多分散。`],
    [R`Polynomial regression is still linear regression, because it is linear in the weights. The normal equation applies unchanged to the features \(1,x,x^2,\dots\)`,
     R`多项式回归仍然是线性回归，因为它对权重是线性的；把 \(1,x,x^2,\dots\) 当作特征，正规方程照用。`],
    [R`Very large neural networks can fit the training data perfectly and still do well on new data (double descent). The U-shaped curve describes models with fewer parameters than the data can pin down.`,
     R`非常大的神经网络可以完全拟合训练数据，在新数据上依然表现良好（双下降现象）。U 形曲线描述的是参数量还没有超过数据所能确定的那类模型。`]
  ],
  quiz: [
    { type: 'mc', q: R`Training error \(2\%\), validation error \(15\%\). Which step is most likely to help?`,
      options: [R`Increase the regularization strength \(\lambda\)`, 'Add more layers to the network', 'Train for more epochs', R`Decrease the regularization strength \(\lambda\)`], answer: 0,
      why: [R`A low training error with a large gap means high variance. More regularization lowers it. The other three make the model fit the training data even more closely.`,
            R`训练误差低、差距大，说明方差高；加强正则化可以降低方差，另外三项只会让模型更贴合训练数据。`] },
    { type: 'num', q: R`At a point the true value is \(5\) and \(\sigma^2=1\). Over many training sets the predictions average \(4\) and have variance \(0.5\). What is the expected squared error on a new observation?`, answer: 2.5, tol: 0.01,
      why: [R`\((4-5)^2+0.5+1=2.5\).`, R`\((4-5)^2+0.5+1=2.5\)。`] },
    { type: 'mc', q: R`You raise the ridge parameter \(\lambda\). What happens?`,
      options: ['Bias rises and variance falls', 'Bias falls and variance rises', 'Both fall', 'The training error falls'], answer: 0,
      why: [R`Stronger shrinkage makes the fit less dependent on the sample and pulls it away from the truth. The training error can only rise.`,
            R`收缩越强，拟合结果越不依赖具体样本，同时离真值越远；训练误差只升不降。`] },
    { type: 'tf', q: R`True or false: a model with high bias will improve a lot if it is given ten times more training data.`, answer: false,
      why: [R`False. More data reduces variance. A straight line fitted to a wave stays a straight line, however many points it sees.`,
            R`错。数据增多只减小方差；用直线拟合波形，点再多也还是直线。`] }
  ]
});

/* ---------------------------------------------------------------- k-NN */
DECK.side.push({
  id: 'knn', short: 'k-NN', vis: 'knn',
  title: 'Ask the neighbours',
  kicker: 'k-nearest neighbours stores the data and starts working only when a question arrives. The number k decides between a nervous boundary and a sluggish one.',
  formula: R`\hat y(x)=\text{majority}\{\,y_i:\ i\in N_k(x)\,\},\qquad d(x,z)=\sqrt{\textstyle\sum_j(x_j-z_j)^2}`,
  more: ['bayes', 'clusters'],
  ai: {
    level: 'core',
    where: R`Module 08 section 8.2 (k-NN, the role of \(k\), feature scaling, the curse of dimensionality).`,
    asks: [
      [R`Classify a new point by hand for \(k=1\) and \(k=3\).`, R`手算 \(k=1\) 和 \(k=3\) 时新样本的类别。`],
      [R`Explain how \(k\) moves the balance between bias and variance.`, R`说明 \(k\) 如何影响偏差与方差。`],
      [R`Say why features must be scaled and why k-NN struggles in high dimensions.`, R`解释为什么要做特征缩放，以及为什么 k-NN 在高维下效果变差。`]
    ],
    seen: [R`2024 fall: k-NN, 5 marks.`, R`2024 秋季回忆卷：k-NN 占 5 分。`]
  },
  idea: [
    [R`There is no training phase. The method keeps all \(n\) examples, and for a new point it finds the \(k\) closest ones and takes a majority vote, or the average for regression. This makes it a lazy, non-parametric learner: storing costs nothing to compute, while every prediction costs \(O(nd)\).`,
     R`它没有训练阶段：保存全部 \(n\) 个样本，来了新点就找最近的 \(k\) 个，分类用多数投票，回归取平均。因此它是惰性的、非参数的学习器：存储不需要计算，每次预测却要 \(O(nd)\)。`],
    [R`The number \(k\) is a complexity dial that turns backwards. With \(k=1\) every point rules its own cell, the training error is zero and one noisy label creates an island: low bias, high variance. With \(k=n\) everyone votes and the larger class always wins: high bias, low variance. Choose \(k\) by cross-validation, and take it odd for two classes to avoid ties.`,
     R`\(k\) 是个方向相反的复杂度旋钮。\(k=1\) 时每个点统治自己的一小块，训练误差为 0，一个错标的点就造出一座“孤岛”：低偏差、高方差。\(k=n\) 时所有点一起投票，永远是多数类获胜：高偏差、低方差。用交叉验证选 \(k\)；二分类取奇数可避免平票。`],
    [R`The distance is the model. A feature measured in thousands drowns one measured in fractions, so standardize first. Tick the box in the figure: when \(x_2\) is written in units ten times smaller, the regions collapse into horizontal stripes. For categories use the Hamming distance, and give closer neighbours more weight if you like, for example \(1/d\).`,
     R`距离就是模型本身。以“千”计的特征会淹没以小数计的特征，所以要先标准化。勾选图中的选项：把 \(x_2\) 换成小十倍的单位后，决策区域就塌缩成横条。类别特征用汉明距离；也可以给近的邻居更大权重，例如 \(1/d\)。`],
    [R`The curse of dimensionality. To capture a share \(r\) of points spread evenly in a unit cube, a neighbourhood needs edge length \(r^{1/d}\). For \(10\%\) of the data that is \(0.32\) in two dimensions, \(0.79\) in ten and \(0.98\) in a hundred. The “nearest” neighbours are then no longer near, and all distances look alike.`,
     R`维度灾难：样本均匀分布在单位立方体里，要圈住比例为 \(r\) 的点，邻域边长需要 \(r^{1/d}\)。圈住 10% 的数据，二维时边长 0.32，十维 0.79，一百维 0.98。这时“最近”的邻居其实并不近，所有距离都差不多。`]
  ],
  formulas: [
    [R`\hat y(x)=\arg\max_c\sum_{i\in N_k(x)}\frac{1}{d(x,x_i)}\,\mathbb 1[y_i=c]`, R`Distance-weighted vote.`, R`按距离加权的投票。`],
    [R`\ell(r,d)=r^{1/d}`, R`Edge length of a cube that holds a share \(r\) of the volume in \(d\) dimensions.`, R`\(d\) 维空间中体积占比为 \(r\) 的小立方体的边长。`]
  ],
  example: {
    title: 'One query, two answers',
    en: R`Class \(+\): \(A(3,3),\ B(1,1)\). Class \(-\): \(C(4,3),\ D(4,1),\ E(6,2)\). Query \((3,2)\). The squared distances are \(A\,1,\ B\,5,\ C\,2,\ D\,2,\ E\,9\). For \(k=1\) the nearest is \(A\), so the answer is \(+\). For \(k=3\) the voters are \(A,C,D\), so the answer is \(-\) by two votes to one. Squared distances are enough for the ranking; there is no need to take roots.`,
    zh: R`平方距离为 A 1、B 5、C 2、D 2、E 9。\(k=1\) 时最近的是 A，判为 +；\(k=3\) 时投票的是 A、C、D，以 2 比 1 判为 −。排序只需要平方距离，不必开方。`
  },
  traps: [
    [R`A larger \(k\) means a simpler model. Most other dials (depth, degree, number of units) work the other way round.`,
     R`\(k\) 越大模型越简单，和树深、多项式次数、神经元个数这些旋钮的方向正好相反。`],
    [R`Do not mix up k-NN and K-means. The first is supervised and \(k\) counts voters; the second is unsupervised and \(K\) counts clusters.`,
     R`别把 k-NN 和 K-means 弄混：前者是监督学习，\(k\) 是投票的邻居数；后者是无监督学习，\(K\) 是簇的个数。`],
    [R`Zero training error at \(k=1\) is no achievement, because every point is its own nearest neighbour. Judge by left-out points.`,
     R`\(k=1\) 时训练误差为 0 不说明任何问题，因为每个点的最近邻就是它自己；要用留出的点来评价。`]
  ],
  quiz: [
    { type: 'mc', q: R`What happens when \(k\) grows from \(1\) to \(n\)?`,
      options: ['Variance falls and bias rises', 'Variance rises and bias falls', 'Both fall', 'The training error falls to zero'], answer: 0,
      why: [R`Averaging over more neighbours is steadier but blurs real structure, until only the overall majority is left. The training error is zero at \(k=1\), not at \(k=n\).`,
            R`邻居越多越稳定，但会抹平真实结构，最后只剩整体多数类；训练误差为 0 的是 \(k=1\)，不是 \(k=n\)。`] },
    { type: 'num', q: R`Points are spread evenly in a \(10\)-dimensional unit cube. What edge length does a small cube need to contain \(1\%\) of them? Give two decimals.`, answer: 0.63, tol: 0.006,
      why: [R`\(0.01^{1/10}=10^{-0.2}\approx0.63\): almost two thirds of every axis for one percent of the data.`, R`\(0.01^{1/10}\approx0.63\)：为了 1% 的数据，每条轴都要占去近三分之二。`] },
    { type: 'mc', q: R`One feature is age in years, the other is income in dollars. What should you do before using k-NN?`,
      options: ['Standardize both features', 'Delete the income feature', 'Choose a larger k', 'Nothing, k-NN has no parameters to train'], answer: 0,
      why: [R`Income differences are thousands of times larger and would decide every distance on their own.`, R`收入的差值比年龄大上千倍，会单独决定所有距离。`] },
    { type: 'tf', q: R`True or false: k-NN is slow to train and fast to use.`, answer: false,
      why: [R`False, it is the other way round. Training only stores the data, while each query compares with all \(n\) examples unless an index such as a k-d tree helps, and that works in low dimensions only.`,
            R`错，正好相反：训练只是存数据，而每次查询都要和全部 \(n\) 个样本比较；k-d 树之类的索引能加速，但只在低维有效。`] }
  ]
});

/* ---------------------------------------------------------------- decision trees */
DECK.side.push({
  id: 'split', short: 'Trees', vis: 'split',
  title: 'Twenty questions',
  kicker: 'A decision tree asks the question that leaves the least doubt about the answer, then asks again inside every branch.',
  formula: R`\text{Gain}=H(S)-\sum_v\frac{|S_v|}{|S|}H(S_v),\qquad\text{Gini}(S)=1-\sum_kp_k^2`,
  more: ['forest', 'overfit'],
  ai: {
    level: 'core',
    where: R`Module 07 section 7.3 (entropy, gain ratio, Gini, pruning) and worked example 7.1(b).`,
    asks: [
      [R`Compute entropy, information gain or Gini for candidate splits and choose the root.`, R`计算各候选划分的熵、信息增益或基尼不纯度，选出根节点。`],
      [R`Give the largest and smallest possible Gini and entropy.`, R`写出基尼不纯度和熵的最大值与最小值。`],
      [R`Explain why an ID column is a bad root, and compare pre-pruning with post-pruning.`, R`解释为什么 ID 列不适合作根节点；比较预剪枝和后剪枝。`]
    ],
    seen: [R`Older recalled papers: the root chosen by Gini from a table with four features and twenty rows, the largest and smallest Gini for two classes, why an ID column should not be the root, and an information gain computed from counts.`, R`更早的回忆卷：由 4 个特征、20 行的表用基尼选根节点；二分类基尼的最大值与最小值；为什么 ID 列不该作为根节点；由计数求信息增益。`]
  },
  idea: [
    [R`Growing a tree is a greedy recursion. At each node, try every feature and every threshold, keep the split with the largest gain, and repeat inside the two halves until the nodes are pure or a limit is reached. Finding the smallest correct tree is NP-hard, which is why practical algorithms settle for the greedy one.`,
     R`建树是贪心递归：在每个节点尝试所有特征和所有阈值，保留增益最大的划分，再在两半里重复，直到节点纯净或达到上限。求最小的正确决策树是 NP 难问题，所以实际算法都满足于贪心得到的树。`],
    [R`Two ways to measure doubt. Entropy is the average number of yes-or-no questions needed to learn the class: \(0\) for a pure node, \(1\) bit for an even mix of two classes. Gini is the chance of being wrong if you label a random example by drawing a class from the node's own proportions. They nearly always choose the same split, and Gini is cheaper because it needs no logarithm.`,
     R`衡量“不确定”的两种方法。熵是猜出类别平均需要多少个是非问题：纯节点为 0，两类各半为 1 比特。基尼是按节点自身的类别比例随机贴标签时贴错的概率。两者选出的划分几乎总是相同，基尼不用算对数，更快。`],
    [R`Beware of attributes with many values. An ID column splits the data into single examples, every branch is pure and the gain is maximal, yet the tree has learned nothing about new examples. C4.5 divides the gain by the split information to punish such attributes, and CART avoids the problem in part by always splitting in two.`,
     R`当心取值很多的属性。ID 列把数据切成一个个单独样本，每个分支都是纯的，增益最大，却对新样本毫无用处。C4.5 用分裂信息去除增益来惩罚这种属性；CART 每次只分两支，也能部分避免这个问题。`],
    [R`Pruning. A tree grown to the end fences off every noisy point. Pre-pruning stops early, for example at a maximum depth, but may stop just before a weak split that would have opened up two strong ones. Post-pruning grows the full tree first and then removes the branches that do not pay for their leaves on validation data.`,
     R`剪枝：长到底的树会给每个噪声点都围上篱笆。预剪枝提前停止（如限制最大深度），但可能恰好停在一个“本身很弱、却能引出两个强划分”的位置之前。后剪枝先长满，再剪掉在验证数据上得不偿失的分支。`],
    [R`Why people like trees, and why they do not stop there. A tree can be read aloud, needs no scaling and handles mixed features. But its boundaries run parallel to the axes, and it is unstable: a few changed examples can change the root and everything below it. That instability is exactly what ensembles exploit.`,
     R`为什么喜欢树，又为什么不止步于树：树可以直接读出来，不需要缩放，能处理混合类型特征。但它的边界只能平行于坐标轴，而且不稳定——改动几个样本就可能换掉根节点以及下面的一切。集成学习正是利用了这种不稳定。`]
  ],
  formulas: [
    [R`H(S)=-\sum_kp_k\log_2p_k\in[0,\log_2K],\qquad\text{Gini}(S)\in\big[0,\,1-\tfrac1K\big]`,
     R`For two classes the maxima are \(1\) and \(\frac12\), both at an even mix. Take \(0\log0=0\).`, R`二分类时最大值分别为 1 和 \(\frac12\)，都在两类各半时取得；约定 \(0\log0=0\)。`],
    [R`\text{GainRatio}=\frac{\text{Gain}}{-\sum_v\frac{|S_v|}{|S|}\log_2\frac{|S_v|}{|S|}}`, R`The denominator is the entropy of the branch sizes; it is large when there are many small branches.`, R`分母是各分支大小的熵，分支又多又小时它就很大。`],
    [R`R_\alpha(T)=R(T)+\alpha\,|T|`, R`Cost-complexity pruning: training error plus a price \(\alpha\) for each of the \(|T|\) leaves.`, R`代价复杂度剪枝：训练误差加上每片叶子的价格 \(\alpha\)，\(|T|\) 是叶子数。`]
  ],
  table: { title: 'Three classic algorithms',
    head: ['', 'ID3', 'C4.5', 'CART'],
    rows: [
      ['Criterion', 'information gain', 'gain ratio', 'Gini, or squared error for regression'],
      ['Branches', 'one per value', 'one per value, or a threshold', 'always two'],
      ['Numeric features', 'no', 'yes', 'yes'],
      ['Pruning', 'none', 'after growing', 'cost-complexity, after growing']
    ]
  },
  example: {
    title: 'The split from the notes',
    en: R`The root holds \(4+,4-\), and a split gives \((3+,1-)\) and \((1+,3-)\). Entropy: \(1-\big(\frac48\cdot0.811+\frac48\cdot0.811\big)=0.189\) bits. Gini: \(0.5-\big(\frac48\cdot0.375+\frac48\cdot0.375\big)=0.125\). The two numbers are not comparable with each other. Compare splits with the same measure only.`,
    zh: R`根节点 4 正 4 负，划分成 (3+,1−) 和 (1+,3−)。信息增益 0.189 比特，基尼增益 0.125。这两个数不能互相比较，只能用同一种度量比较不同的划分。`
  },
  traps: [
    [R`Weight the children by their size. The plain average of the two child entropies is right only when both children are equally large.`,
     R`子节点要按大小加权；只有两个子节点一样大时，直接取平均才对。`],
    [R`The gain ratio punishes an ID column but does not forbid it. With \(8\) examples its gain of \(1\) is divided by \(\log_28=3\), which still leaves \(0.33\), more than the \(0.19\) of the useful split above. Remove identifiers before training.`,
     R`增益率会惩罚 ID 列，但并不禁止它：8 个样本时，它的增益 1 除以 \(\log_28=3\) 仍有 0.33，比上面那个有用划分的 0.19 还高。训练前应直接删掉标识符列。`],
    [R`For a numeric feature only the midpoints between neighbouring values matter, and the best one lies between two examples of different classes.`,
     R`数值特征只需考察相邻取值的中点，而且最佳阈值一定落在两个不同类别的样本之间。`]
  ],
  quiz: [
    { type: 'num', q: R`What is the largest possible Gini impurity of a node with four classes?`, answer: 0.75, tol: 0.001,
      why: [R`At an even mix, \(1-4\cdot\big(\frac14\big)^2=1-\frac14=0.75\). For two classes it is \(0.5\).`, R`四类均匀时 \(1-4\times\frac1{16}=0.75\)；二分类时是 0.5。`] },
    { type: 'num', q: R`A node with \(5+,5-\) is split into \((4+,0-)\) and \((1+,5-)\). What is the information gain in bits? Give two decimals.`, answer: 0.61, tol: 0.006,
      why: [R`The parent has entropy \(1\), the left child \(0\) and the right child \(H(\frac16)=0.650\). The gain is \(1-\frac{6}{10}\cdot0.650=0.61\).`, R`父节点熵为 1，左子节点 0，右子节点 \(H(\frac16)=0.650\)，增益 \(1-0.6\times0.650=0.61\)。`] },
    { type: 'mc', q: R`Why is a customer ID a poor root although it has the highest information gain?`,
      options: ['It creates one pure branch per example and says nothing about new customers', 'Its entropy cannot be computed', 'It always has a lower gain than the class label', 'Trees cannot handle numbers'], answer: 0,
      why: [R`The gain rewards purity on the training data. A unique value makes every branch pure by construction, which is memorizing and not learning.`,
            R`增益奖励的是训练数据上的纯度；取值唯一必然使每个分支都纯，这是记忆而不是学习。`] },
    { type: 'mc', q: R`What is the main risk of pre-pruning?`,
      options: ['It can stop before a weak split that would make later splits strong', 'It always produces deeper trees', 'It needs a test set', 'It raises the variance of the tree'], answer: 0,
      why: [R`XOR is the standard example: neither feature helps on its own, but after splitting on one of them the other separates the classes perfectly.`,
            R`典型例子是异或：单看任何一个特征都没有增益，但按其中一个划分后，另一个就能把两类完全分开。`] }
  ]
});

/* ---------------------------------------------------------------- ensembles */
DECK.side.push({
  id: 'forest', short: 'Ensembles', vis: 'forest',
  title: 'The wisdom of many trees',
  kicker: 'Average many deep trees to remove variance, or add up many tiny ones to remove bias. Random forests do the first, boosting does the second.',
  formula: R`\operatorname{Var}=\rho\,\sigma^2+\frac{1-\rho}{B}\,\sigma^2,\qquad\alpha_t=\tfrac12\ln\frac{1-\varepsilon_t}{\varepsilon_t}`,
  more: ['split', 'gd'],
  ai: {
    level: 'core',
    where: R`Module 07 section 7.4 (bagging, random forests, out-of-bag error, AdaBoost, gradient boosting) and worked example 7.1(c).`,
    asks: [
      [R`Define bagging, boosting, random forest and decision stump, and compare them with a single tree.`, R`解释 bagging、boosting、随机森林和决策树桩，并与单棵树比较。`],
      [R`Carry out one round of AdaBoost: error, \(\alpha\), new weights.`, R`手算一轮 AdaBoost：错误率、\(\alpha\)、新权重。`],
      [R`Explain why a random forest also picks features at random.`, R`解释随机森林为什么还要随机选特征。`]
    ],
    seen: [R`2024 fall: ensembles, 5 marks: boosting, bagging, advantages of a random forest, stump against a single tree. Another recalled paper: a majority vote, why one tree is not enough, and why too many trees are not worth it.`, R`2024 秋季回忆卷：集成学习 5 分，涉及 boosting、bagging、随机森林的优点、树桩与单棵树的比较。另一份回忆卷：多数投票；为什么只用一棵树不好；为什么树太多也不划算。`]
  },
  idea: [
    [R`Bagging is short for bootstrap aggregating. Draw \(B\) samples of size \(n\) with replacement, grow a deep tree on each, and let them vote. Each tree has low bias and makes its own mistakes, and the vote cancels many of them. A bootstrap sample misses about \(36.8\%\) of the examples, and these out-of-bag examples test the tree for free.`,
     R`Bagging 是 bootstrap aggregating 的缩写：有放回地抽 \(B\) 份大小为 \(n\) 的样本，每份长一棵深树，最后投票。每棵树偏差低、各有各的错误，投票会抵消其中很多。每份自助样本大约漏掉 36.8% 的样本，这些袋外样本可以免费用来检验这棵树。`],
    [R`A random forest adds one trick. Bagged trees resemble one another, because a strong feature ends up at the root of all of them, and averaging similar trees stops helping at \(\rho\sigma^2\). So each split may choose only among a random subset of the features, about \(\sqrt p\) for classification and \(p/3\) for regression. Single trees get slightly worse, the correlation \(\rho\) drops, and the average gets better.`,
     R`随机森林多加了一招。Bagging 得到的树彼此很像，因为强特征总会占据所有树的根节点，而对相似的树取平均，方差降到 \(\rho\sigma^2\) 就降不动了。所以每次划分只允许在随机抽出的一部分特征里选：分类约 \(\sqrt p\) 个，回归约 \(p/3\) 个。单棵树略差一点，相关性 \(\rho\) 下降，平均之后反而更好。`],
    [R`Boosting works in sequence. It starts with a weak learner, often a decision stump (a tree with a single split), and every new learner concentrates on what the previous ones got wrong. The weighted sum of many weak rules becomes a strong one, so boosting mainly removes bias.`,
     R`Boosting 是串行的：从弱学习器开始，常用决策树桩（只有一次划分的树），每个新学习器都专注于前面做错的地方。许多弱规则的加权和变成强规则，所以 boosting 主要降低偏差。`],
    [R`Boosting is optimization. AdaBoost minimizes \(\sum_ie^{-y_iF(x_i)}\) by adding one term at a time, and \(\alpha_t\) is the exact best step length for the new term. Gradient boosting carries the idea to any loss: it fits the next tree to the negative gradient and takes a small step \(\nu\), which is gradient descent with trees as directions.`,
     R`Boosting 也是优化：AdaBoost 每次加一项来最小化 \(\sum_ie^{-y_iF(x_i)}\)，\(\alpha_t\) 就是新加项的精确最优步长。梯度提升把这个想法推广到任意损失：让下一棵树去拟合负梯度，再走一小步 \(\nu\)，相当于以树为方向的梯度下降。`],
    [R`Which one to use. A forest is hard to get wrong: it trains in parallel, tolerates noise and needs little tuning. Boosting is often more accurate on tables of data but must be tuned, and AdaBoost suffers from wrong labels, because it keeps raising the weight of points that cannot be right. Flip some labels in the figure to see it.`,
     R`怎么选：森林很难用错——可并行训练、耐噪声、几乎不用调参。Boosting 在表格数据上往往更准，但需要调参；AdaBoost 还怕错标，因为它会不断加大那些永远分不对的点的权重。在图中翻转一部分标签就能看到。`]
  ],
  formulas: [
    [R`P(\text{out of bag})=\Big(1-\frac1n\Big)^n\to e^{-1}\approx0.368`, R`Chance that a given example is missing from a bootstrap sample.`, R`某个样本不出现在一份自助样本中的概率。`],
    [R`w_i\leftarrow\frac{w_i\,e^{-\alpha_ty_ih_t(x_i)}}{Z_t},\qquad Z_t=2\sqrt{\varepsilon_t(1-\varepsilon_t)}`, R`AdaBoost update with \(y_i,h_t\in\{-1,+1\}\).`, R`AdaBoost 的权重更新，\(y_i,h_t\in\{-1,+1\}\)。`],
    [R`F_m=F_{m-1}+\nu\,h_m,\qquad h_m\approx-\frac{\partial L}{\partial F}\Big|_{F_{m-1}}`, R`Gradient boosting. For squared error the target is simply the residual \(y-F_{m-1}\).`, R`梯度提升；平方误差时，拟合目标就是残差 \(y-F_{m-1}\)。`]
  ],
  table: { title: 'Side by side',
    head: ['', 'Bagging', 'Random forest', 'Boosting'],
    rows: [
      ['Base learner', 'deep trees', 'deep trees, random features at each split', 'stumps or shallow trees'],
      ['Training', 'in parallel', 'in parallel', 'one after another'],
      ['Mainly reduces', 'variance', 'variance, more strongly', 'bias'],
      ['More trees', 'never hurt', 'never hurt', 'can overfit in the end'],
      ['Wrong labels', 'tolerant', 'tolerant', 'sensitive, above all AdaBoost']
    ]
  },
  example: {
    title: 'One round of AdaBoost',
    en: R`Five examples start with weight \(0.2\) each, and the stump gets one wrong: \(\varepsilon=0.2\). Then \(\alpha=\frac12\ln\frac{0.8}{0.2}=\ln2=0.693\). The wrong example becomes \(0.2\cdot2=0.4\), each correct one \(0.2\cdot\frac12=0.1\). The sum is \(0.8\), so after normalizing the weights are \(0.5\) and \(4\times0.125\).`,
    zh: R`5 个样本权重各 0.2，树桩错 1 个：\(\varepsilon=0.2\)，\(\alpha=0.693\)。错分样本变为 0.4，其余各为 0.1，总和 0.8；归一化后错分样本 0.5，其余各 0.125。`
  },
  traps: [
    [R`After every AdaBoost update the examples that were just misclassified carry exactly half of the total weight. Use it to check your arithmetic.`,
     R`每次更新后，刚被错分的样本恰好占总权重的一半，可以用来验算。`],
    [R`Bagging does not repair bias. Averaging a thousand stumps trained in parallel gives little more than one stump.`,
     R`Bagging 治不了偏差：并行训练一千个树桩再平均，比一个树桩好不了多少。`],
    [R`Why not use a million trees? Not because of overfitting: the variance of a forest levels off at \(\rho\sigma^2\) and the bias stays the same, so the error does not rise again. But every tree costs training time, memory and prediction time, and after a few hundred the gain is close to nothing.`,
     R`为什么不用一百万棵树？不是因为过拟合：森林的方差会在 \(\rho\sigma^2\) 处走平，偏差又不变，所以误差不会回升。但每棵树都要花训练时间、内存和预测时间，几百棵之后收益就几乎为零。`]
  ],
  quiz: [
    { type: 'num', q: R`A weak learner has weighted error \(\varepsilon=0.1\). What is its AdaBoost weight \(\alpha\)? Give two decimals.`, answer: 1.10, tol: 0.006,
      why: [R`\(\frac12\ln\frac{0.9}{0.1}=\frac12\ln9=\ln3\approx1.10\).`, R`\(\frac12\ln9=\ln3\approx1.10\)。`] },
    { type: 'num', q: R`Each tree has variance \(\sigma^2=4\), and any two trees have correlation \(\rho=0.25\). Towards which value does the variance of the average tend as the number of trees grows?`, answer: 1, tol: 0.01,
      why: [R`The second term vanishes and \(\rho\sigma^2=0.25\cdot4=1\) remains. Only a smaller \(\rho\) can lower it further.`, R`第二项趋于 0，剩下 \(\rho\sigma^2=1\)；要再降低，只能减小 \(\rho\)。`] },
    { type: 'mc', q: R`What is a decision stump?`,
      options: ['A tree with a single split', 'A tree that has been pruned back completely', 'The root shared by all trees in a forest', 'A tree trained on out-of-bag examples'], answer: 0,
      why: [R`One question, two leaves. It is the usual weak learner for AdaBoost.`, R`只问一个问题、两片叶子，是 AdaBoost 最常用的弱学习器。`] },
    { type: 'mc', q: R`Why does a random forest try only a random subset of features at each split?`,
      options: ['To make the trees less alike, so that averaging helps more', 'To make every single tree more accurate', 'To avoid the need for bootstrap samples', 'To reduce the bias of the trees'], answer: 0,
      why: [R`Averaging can only remove the part of the variance that the trees do not share. A smaller correlation \(\rho\) lowers the floor \(\rho\sigma^2\).`,
            R`平均只能消掉各树之间不共享的那部分方差；相关性 \(\rho\) 越小，下限 \(\rho\sigma^2\) 越低。`] },
    { type: 'tf', q: R`True or false: the trees of a random forest can be trained in parallel, but the learners of AdaBoost cannot.`, answer: true,
      why: [R`True. Each forest tree needs only its own bootstrap sample, whereas each AdaBoost learner needs the weights left by the one before.`,
            R`对。森林的每棵树只需要自己的自助样本，而 AdaBoost 的每个学习器都要用上一个留下的权重。`] }
  ]
});

/* ---------------------------------------------------------------- CNN */
DECK.side.push({
  id: 'cnn', short: 'CNNs', vis: 'cnn',
  title: 'One small window, the whole picture',
  kicker: 'A convolution slides the same few weights across the image. It needs far fewer parameters and recognizes a pattern wherever it appears.',
  formula: R`O=\Big\lfloor\frac{W-K+2P}{S}\Big\rfloor+1,\qquad\#\text{params}=(K^2C_{\text{in}}+1)\,C_{\text{out}}`,
  more: ['backprop', 'trainable'],
  ai: {
    level: 'core',
    where: R`Module 06 section 6.3 (output size, parameter count, receptive field, \(1\times1\) convolution) and worked example 6.1(b), which is the network on this page.`,
    asks: [
      [R`Work out the output size and the number of parameters of every layer.`, R`逐层计算输出尺寸和参数量。`],
      [R`Apply a small filter, ReLU and max-pooling by hand.`, R`手算一个小卷积核、ReLU 和最大池化的结果。`],
      [R`Explain convolution, pooling, softmax and zero-shot in a sentence or two each.`, R`用一两句话分别解释卷积、池化、softmax 和零样本。`]
    ],
    seen: [R`2024 fall: basics of CNNs: a feed-forward calculation, convolution, pooling, zero-shot, softmax, activation functions. 2023 spring: the definition of a CNN.`, R`2024 秋季回忆卷：CNN 基础，包括一次前向计算、卷积、池化、零样本、softmax、激活函数。2023 春季回忆卷：CNN 的定义。`]
  },
  idea: [
    [R`The problem with fully connected layers is size. Connecting a \(224\times224\times3\) image to \(1000\) units takes \(150\) million weights, and a cat learned in one corner is unknown in the others. Sixty-four \(3\times3\) filters need \(1{,}792\) parameters, and each of them looks for its own pattern everywhere in the image.`,
     R`全连接层的问题是太大：把 \(224\times224\times3\) 的图像连到 1000 个单元要 1.5 亿个权重，而且在一个角落学会的猫，换个角落就不认识。64 个 \(3\times3\) 卷积核只要 1792 个参数，每个核都在整张图上寻找自己的那种模式。`],
    [R`What one filter does. At each position it multiplies its weights with the pixels underneath and adds up the results. The sum is large when the patch looks like the filter, so the output is a map of where the pattern occurs. Early layers find edges, later layers combine them into textures, parts and objects.`,
     R`一个卷积核做什么：在每个位置把权重和下方像素逐个相乘再求和。图像块越像这个卷积核，和就越大，所以输出就是“该模式出现在哪里”的地图。浅层找边缘，深层再把它们组合成纹理、部件和物体。`],
    [R`Three built-in assumptions. Local connectivity: nearby pixels belong together. Weight sharing: a useful pattern is useful everywhere, so shifting the input shifts the feature map (translation equivariance). Pooling: the exact position matters little, so small shifts hardly change the result (approximate translation invariance).`,
     R`三个内置假设。局部连接：相邻像素关系密切。权重共享：有用的模式在哪里都有用，因此输入平移，特征图也跟着平移（平移等变）。池化：精确位置不重要，小幅平移几乎不改变结果（近似平移不变）。`],
    [R`Why small filters are stacked. Two \(3\times3\) layers see a \(5\times5\) area, just like one \(5\times5\) layer, but use \(18C^2\) weights instead of \(25C^2\) and add a second nonlinearity. A \(1\times1\) convolution looks at one pixel and mixes its channels, which is a cheap way to change the depth.`,
     R`为什么堆叠小卷积核：两层 \(3\times3\) 的感受野和一层 \(5\times5\) 相同，权重却是 \(18C^2\) 而不是 \(25C^2\)，还多一次非线性。\(1\times1\) 卷积只看一个像素、混合它的各个通道，是改变通道数的廉价办法。`],
    [R`The end of the network. The last feature maps are flattened or averaged (global average pooling), a fully connected layer turns them into one score per class, and softmax turns the scores into probabilities. Training minimizes cross-entropy by backpropagation, exactly as in the talk.`,
     R`网络的末端：最后的特征图被展平或取平均（全局平均池化），经全连接层得到每类一个分数，再由 softmax 变成概率。训练仍然是用反向传播最小化交叉熵，和正文讲的一样。`],
    [R`Zero-shot means recognizing classes that never occurred in training. CLIP does it by comparing the image with a sentence for each class, such as “a photo of a zebra”, and choosing the closest one. Few-shot means that a handful of examples per class are given.`,
     R`零样本（zero-shot）指识别训练中从未出现过的类别。CLIP 的做法是把图像和每个类别的一句描述（如 “a photo of a zebra”）作比较，选最接近的。少样本（few-shot）则是每类给少量例子。`]
  ],
  formulas: [
    [R`r_\ell=r_{\ell-1}+(K_\ell-1)\prod_{i<\ell}S_i,\qquad r_0=1`, R`Receptive field after layer \(\ell\): how much of the input one unit sees.`, R`第 \(\ell\) 层之后的感受野：一个单元能看到多大范围的输入。`],
    [R`P=\frac{K-1}{2}\ \ (S=1)\quad\Rightarrow\quad O=W`, R`“Same” padding keeps the size for an odd filter.`, R`奇数卷积核的 “same” 填充：输出尺寸不变。`],
    [R`\text{softmax}(z)_k=\frac{e^{z_k}}{\sum_je^{z_j}}`, R`Scores to probabilities.`, R`把分数变成概率。`]
  ],
  table: { title: 'Size and parameters, layer by layer',
    head: ['Layer', 'Output size', 'Parameters'],
    rows: [
      ['Convolution', R`\(\lfloor(W-K+2P)/S\rfloor+1\), depth \(C_{\text{out}}\)`, R`\((K^2C_{\text{in}}+1)\,C_{\text{out}}\)`],
      ['Max or average pooling', 'same formula, depth unchanged', '0'],
      ['Global average pooling', R`\(1\times1\times C\)`, '0'],
      ['Batch normalization', 'unchanged', R`\(2C\) (scale and shift)`],
      ['Fully connected', R`\(n_{\text{out}}\)`, R`\((n_{\text{in}}+1)\,n_{\text{out}}\)`]
    ]
  },
  example: {
    title: 'The network from the notes',
    en: R`Input \(32\times32\times3\). Conv \(5\times5\), \(16\) filters, \(P=2\): \(32\times32\times16\), \((75+1)\cdot16=1216\). Pool: \(16\times16\times16\). Conv \(3\times3\), \(32\) filters, \(P=0\): \(14\times14\times32\), \((144+1)\cdot32=4640\). Pool: \(7\times7\times32\). Global average pooling: \(32\). Fully connected, \(10\) classes: \(33\cdot10=330\). Total \(6186\). Flattening instead would cost \(1569\cdot10=15{,}690\) in the last layer alone.`,
    zh: R`两层卷积参数为 1216 和 4640，全连接层 330，合计 6186；若改用展平，仅最后一层就要 15,690 个参数。`
  },
  traps: [
    [R`A filter is as deep as its input. A “\(3\times3\)” filter on \(64\) channels has \(3\cdot3\cdot64=576\) weights and one bias.`,
     R`卷积核的深度等于输入通道数：作用在 64 通道上的 “\(3\times3\)” 卷积核有 576 个权重，外加 1 个偏置。`],
    [R`The parameter count does not depend on the image size. The amount of computation does.`,
     R`参数量与图像大小无关，计算量才有关。`],
    [R`Round down before you add one. For \(W=28,\ K=5,\ P=1,\ S=2\) the fraction is \(12.5\), so the size is \(13\).`,
     R`先向下取整再加 1：\(W=28,K=5,P=1,S=2\) 时分式为 12.5，输出尺寸是 13。`]
  ],
  quiz: [
    { type: 'num', q: R`A \(3\times3\) convolution with bias maps \(64\) channels to \(128\). How many parameters does it have?`, answer: 73856, tol: 0.5,
      why: [R`\((3\cdot3\cdot64+1)\cdot128=577\cdot128=73{,}856\).`, R`\((3\times3\times64+1)\times128=73856\)。`] },
    { type: 'num', q: R`A \(64\times64\) image passes a \(7\times7\) convolution with stride \(2\) and padding \(3\), then \(2\times2\) max-pooling with stride \(2\). What is the width of the result?`, answer: 16, tol: 0.1,
      why: [R`\(\lfloor(64-7+6)/2\rfloor+1=31+1=32\), and pooling halves it to \(16\).`, R`\(\lfloor63/2\rfloor+1=32\)，再经池化减半为 16。`] },
    { type: 'num', q: R`The filter with rows \((0,1,0),(1,-4,1),(0,1,0)\) lies on the patch with rows \((1,2,0),(0,1,3),(2,1,1)\). What is the output before ReLU?`, answer: 2, tol: 0.01,
      why: [R`Only the centre and its four neighbours count: \(2+0-4\cdot1+3+1=2\).`, R`只有中心和上下左右四个位置有权重：\(2+0-4+3+1=2\)。`] },
    { type: 'mc', q: R`How large is the receptive field after three stacked \(3\times3\) convolutions with stride \(1\)?`,
      options: [R`\(7\times7\)`, R`\(9\times9\)`, R`\(5\times5\)`, R`\(3\times3\)`], answer: 0,
      why: [R`Each layer adds \(K-1=2\): \(1\to3\to5\to7\).`, R`每层增加 \(K-1=2\)：1→3→5→7。`] },
    { type: 'mc', q: R`What does zero-shot classification mean?`,
      options: ['Assigning classes that were not in the training data, for example from their descriptions', 'Training with a learning rate of zero', 'Classifying without any hidden layer', 'Classifying images that contain no object'], answer: 0,
      why: [R`No labelled example of the new class is available. The model uses other knowledge about it, such as a text description.`,
            R`新类别没有任何带标签的样本，模型依靠其他信息（如文字描述）来识别。`] }
  ]
});

/* ---------------------------------------------------------------- clustering */
DECK.side.push({
  id: 'clusters', short: 'Clusters', vis: 'clusters',
  title: 'Groups that nobody labelled',
  kicker: 'K-means improves until it cannot, which is not the same as finding the best answer. Hierarchical clustering keeps every answer and lets you choose.',
  formula: R`J=\sum_{k=1}^{K}\sum_{x\in C_k}\lVert x-\mu_k\rVert^2,\qquad s=\frac{b-a}{\max(a,b)}`,
  more: ['divide', 'engine'],
  ai: {
    level: 'core',
    where: R`Module 08 section 8.1 (K-means, choosing \(K\), Gaussian mixtures and EM, linkages, self-organizing maps) and worked example 8.1(b).`,
    asks: [
      [R`Carry out one iteration of K-means: assignments, new centroids, SSE.`, R`手算一轮 K-means：分配、新质心、SSE。`],
      [R`List the weaknesses of K-means and name a method that avoids each of them.`, R`列举 K-means 的缺点，并指出能避开它的方法。`],
      [R`Name two soft clustering algorithms; describe a self-organizing map.`, R`说出两种软聚类算法；描述自组织映射。`]
    ],
    seen: [R`2023 spring: one iteration of K-means. Older recalled papers: two soft clustering algorithms, self-organizing maps, and how K-means copes with outliers, non-convex shapes and different densities.`, R`2023 春季回忆卷：手算一轮 K-means。更早的回忆卷：两种软聚类算法、自组织映射、K-means 遇到离群点、非凸形状和不同密度时会怎样。`]
  },
  idea: [
    [R`K-means alternates two easy problems. With the centroids fixed, each point joins the nearest one. With the assignment fixed, the best centroid is the mean of its points. Both steps can only lower the SSE, and there are finitely many assignments, so the algorithm must stop.`,
     R`K-means 交替解决两个容易的问题：质心固定时，每个点归入最近的质心；分配固定时，最优质心就是簇内均值。两步都只会降低 SSE，而分配方式只有有限种，所以算法一定会停。`],
    [R`It stops at a local minimum. A poor start can leave two centroids sharing one group while a third serves two groups. Use several starts and keep the lowest SSE, or K-means++, which picks each new centre from the data with probability proportional to the squared distance from the nearest centre already chosen.`,
     R`它停在局部最小。起点不好时，可能两个质心挤在同一组里，另一个质心却要管两组。对策是多次随机启动取 SSE 最小的，或用 K-means++：从数据点里选下一个中心，概率与“到最近已有中心的距离的平方”成正比。`],
    [R`What K-means assumes without saying so: round groups of similar size and density, no outliers, a known \(K\), and features on the same scale. Its cells are convex, so it cuts the two moons in half, and one far point can pull a centroid away.`,
     R`K-means 没有明说的假设：簇是圆的，大小和密度相近，没有离群点，\(K\) 已知，特征尺度一致。它的每个区域都是凸的，所以会把两个月牙切成两半；一个远处的点就能把质心拽走。`],
    [R`Choosing \(K\). The SSE always falls as \(K\) grows and reaches zero at \(K=n\), so look for the elbow and not for the minimum. The silhouette compares the mean distance \(a\) to the point's own cluster with the mean distance \(b\) to the nearest other cluster. Values near \(1\) are good, values below \(0\) suggest a wrong cluster.`,
     R`选 \(K\)：SSE 总是随 \(K\) 增大而下降，\(K=n\) 时为 0，所以要找“肘部”而不是最小值。轮廓系数比较点到本簇的平均距离 \(a\) 和到最近的其他簇的平均距离 \(b\)：接近 1 好，小于 0 说明可能分错了簇。`],
    [R`Hierarchical clustering starts with every point on its own and keeps merging the two closest clusters. The dendrogram records every merge, so any number of clusters can be read off afterwards. The linkage decides what “closest” means, and with it the kind of cluster you get.`,
     R`层次聚类从每个点自成一簇开始，不断合并最近的两个簇。树状图记录了每次合并，事后可以读出任意簇数。“最近”怎么定义由链接方式决定，它也决定了得到什么样的簇。`],
    [R`Soft clustering gives every point a degree of membership. The two standard algorithms are the Gaussian mixture model, fitted with EM, and fuzzy C-means. A self-organizing map is a grid of neurons: for each input the best-matching neuron and its neighbours on the grid move towards the input, so that similar inputs end up close together on the map.`,
     R`软聚类给每个点一个隶属程度，两种标准算法是用 EM 拟合的高斯混合模型和模糊 C 均值。自组织映射（SOM）是一张神经元网格：对每个输入，最匹配的神经元和它在网格上的邻居都向该输入靠近，于是相似的输入在图上也彼此靠近。`]
  ],
  formulas: [
    [R`\gamma_{ik}=\frac{\pi_k\,\mathcal N(x_i\mid\mu_k,\Sigma_k)}{\sum_j\pi_j\,\mathcal N(x_i\mid\mu_j,\Sigma_j)},\qquad\mu_k=\frac{\sum_i\gamma_{ik}x_i}{\sum_i\gamma_{ik}}`,
     R`EM for a Gaussian mixture: compute the responsibilities (E), then weighted means (M). K-means is the limit of equal round Gaussians whose width goes to zero.`, R`高斯混合的 EM：先算责任度（E 步），再算加权均值（M 步）。让所有高斯都是同样大小的圆形、宽度趋于 0，就得到 K-means。`]
  ],
  table: { title: 'Linkages',
    head: ['Linkage', 'Distance between two clusters', 'What you get'],
    rows: [
      ['Single', 'closest pair of points', 'follows long shapes; chains groups that are joined by a few points'],
      ['Complete', 'farthest pair of points', 'compact clusters; one outlier can keep two parts of a group apart'],
      ['Average', 'mean over all pairs', 'a compromise'],
      ['Ward', 'increase in SSE after merging', 'compact clusters of similar size, like K-means']
    ]
  },
  example: {
    title: 'Two iterations by hand',
    en: R`Points \(1,2,6,7,12\), centroids \(1\) and \(2\). First assignment: \(\{1\}\) and \(\{2,6,7,12\}\). New centroids: \(1\) and \(27/4=6.75\), SSE \(50.75\). Second assignment: \(2\) is now closer to \(1\) (distance \(1\) against \(4.75\)), so the clusters are \(\{1,2\}\) and \(\{6,7,12\}\) with centroids \(1.5\) and \(8.33\), SSE \(0.5+20.67=21.17\). No point changes after that.`,
    zh: R`第一轮：分成 {1} 和 {2,6,7,12}，质心变为 1 和 6.75，SSE 50.75。第二轮：2 离 1 更近，分成 {1,2} 和 {6,7,12}，质心 1.5 和 8.33，SSE 21.17；此后不再变化。`
  },
  traps: [
    [R`“Converges” does not mean “finds the optimum”. K-means is guaranteed to stop, not to be right.`,
     R`“收敛”不等于“找到最优”：K-means 保证会停，不保证结果最好。`],
    [R`Use the old centroids for all assignments of one round, and only then recompute the means.`,
     R`同一轮的所有分配都用旧质心，全部分完之后再重新计算均值。`],
    [R`Cluster numbers carry no meaning. Two runs can find the same groups under different numbers.`,
     R`簇的编号没有含义：两次运行可能得到同样的分组，只是编号不同。`]
  ],
  quiz: [
    { type: 'num', q: R`Points \(2,4,10,12\) with initial centroids \(2\) and \(4\). What is the second centroid after one full iteration? Give two decimals.`, answer: 8.67, tol: 0.006,
      why: [R`Points \(4,10,12\) are closer to \(4\), so the new centroid is \(26/3\approx8.67\). The first stays at \(2\).`, R`4、10、12 都离 4 更近，新质心为 \(26/3\approx8.67\)；第一个质心仍为 2。`] },
    { type: 'num', q: R`A point has mean distance \(a=2\) to its own cluster and \(b=8\) to the nearest other cluster. What is its silhouette?`, answer: 0.75, tol: 0.001,
      why: [R`\((8-2)/8=0.75\).`, R`\((8-2)/8=0.75\)。`] },
    { type: 'mc', q: R`Which linkage is known for chaining distinct groups together through a few points in between?`,
      options: ['Single linkage', 'Complete linkage', 'Average linkage', 'Ward linkage'], answer: 0,
      why: [R`Single linkage looks only at the closest pair, so a thin bridge of points is enough to merge two groups.`, R`单链接只看最近的一对点，一条细细的“点桥”就足以把两组并在一起。`] },
    { type: 'mc', q: R`Which pair consists of two soft clustering algorithms?`,
      options: ['Gaussian mixture model and fuzzy C-means', 'K-means and Ward clustering', 'K-means++ and single linkage', 'PCA and k-NN'], answer: 0,
      why: [R`Both give every point a degree of membership in every cluster. The others assign each point to exactly one cluster or are not clustering at all.`, R`两者都给出每个点对每个簇的隶属度；其余要么是硬划分，要么根本不是聚类。`] },
    { type: 'tf', q: R`True or false: running K-means until nothing changes guarantees the lowest possible SSE for that \(K\).`, answer: false,
      why: [R`False. It guarantees a point where neither step can improve. Another start may reach a lower SSE.`, R`错。它只保证两步都无法再改进，换个起点可能得到更低的 SSE。`] }
  ]
});

/* ---------------------------------------------------------------- PCA */
DECK.side.push({
  id: 'pca', short: 'PCA', vis: 'pca',
  title: 'The best shadow',
  kicker: 'Project the cloud onto a line. The line that keeps the most variance is also the line that loses the least.',
  formula: R`\max_{\lVert u\rVert=1}u^{\!\top}Su=\lambda_1,\qquad\text{share kept}=\frac{\lambda_1+\cdots+\lambda_k}{\lambda_1+\cdots+\lambda_d}`,
  more: ['conditioning', 'kkt'],
  ai: {
    level: 'core',
    where: R`Module 08 section 8.2 (PCA, explained variance, SVD) and worked example 8.1(a).`,
    asks: [
      [R`Center a small data set, compute the covariance matrix, its eigenvalues and the share of variance explained by the first component.`, R`对小数据集做中心化，计算协方差矩阵、特征值和第一主成分的方差解释率。`],
      [R`Say how many components keep, for example, \(90\%\) of the variance.`, R`判断保留多少个主成分才能解释例如 90% 的方差。`],
      [R`Explain why the data must be centered and often standardized, and what PCA ignores.`, R`说明为什么要中心化、常常还要标准化，以及 PCA 忽略了什么。`]
    ]
  },
  idea: [
    [R`Two goals, one answer. For a centered point \(x\) and a unit vector \(u\), Pythagoras gives \(\lVert x\rVert^2=(u^\top x)^2+\lVert x-(u^\top x)u\rVert^2\). The left side does not depend on \(u\), so keeping the most variance and losing the least in reconstruction are the same problem. Turn the axis and watch the two bars trade places.`,
     R`两个目标，一个答案。对中心化后的点 \(x\) 和单位向量 \(u\)，由勾股定理 \(\lVert x\rVert^2=(u^\top x)^2+\lVert x-(u^\top x)u\rVert^2\)。左边与 \(u\) 无关，所以“保留方差最多”和“重构损失最小”是同一个问题。转动坐标轴，看两段条形此消彼长。`],
    [R`Where the eigenvectors come from. Maximize \(u^\top Su\) subject to \(u^\top u=1\). The Lagrange condition is \(Su=\lambda u\), and the variance along such a direction is \(\lambda\) itself. So the best axis is the eigenvector with the largest eigenvalue, the second best is the next one, orthogonal to the first, and so on.`,
     R`特征向量从哪里来：在 \(u^\top u=1\) 的约束下最大化 \(u^\top Su\)，拉格朗日条件就是 \(Su=\lambda u\)，沿该方向的方差恰好等于 \(\lambda\)。所以最好的轴是最大特征值对应的特征向量，其次是与它正交的下一个，依此类推。`],
    [R`This is a pleasant exception in the story of the talk. The problem is not convex, since we maximize a convex function over a sphere, yet it has no bad local maxima and linear algebra solves it exactly.`,
     R`这是正文故事里一个令人愉快的例外：在球面上最大化凸函数，问题并不是凸的，却没有坏的局部极大值，线性代数可以精确求解。`],
    [R`The recipe. Subtract the mean, and divide by the standard deviation if the units differ. Compute \(S\) and its eigenvectors, or the SVD of the centered data, which is numerically safer. Keep the first \(k\) and project: \(Z=\tilde XV_k\). Choose \(k\) so that \(90\) to \(95\%\) of the variance is kept, or where the eigenvalues level off.`,
     R`步骤：减去均值，单位不同时再除以标准差；计算 \(S\) 及其特征向量，或对中心化数据做 SVD（数值上更稳）；保留前 \(k\) 个并投影 \(Z=\tilde XV_k\)。\(k\) 取到能保留 90% 至 95% 的方差，或取在特征值开始变平的地方。`],
    [R`What PCA does not know. It never sees the labels, so the direction of largest variance may be useless for separating the classes; linear discriminant analysis looks for that direction instead. It is linear, it reacts to outliers, and every component mixes all features, so it extracts features and does not select them.`,
     R`PCA 不知道的事：它看不到标签，方差最大的方向可能对分类毫无用处，要找分类方向应当用线性判别分析（LDA）。它是线性的，对离群点敏感；每个主成分都混合了所有特征，所以它是特征提取，不是特征选择。`]
  ],
  formulas: [
    [R`S=\frac{1}{n-1}\tilde X^{\!\top}\tilde X,\qquad Sv_j=\lambda_jv_j,\qquad\lambda_j=\frac{\sigma_j^2}{n-1}`, R`Covariance of the centered data \(\tilde X\); \(\sigma_j\) are its singular values.`, R`中心化数据 \(\tilde X\) 的协方差矩阵；\(\sigma_j\) 是 \(\tilde X\) 的奇异值。`],
    [R`\hat x=\bar x+V_kV_k^{\!\top}(x-\bar x),\qquad\sum_i\lVert x_i-\hat x_i\rVert^2=(n-1)\sum_{j>k}\lambda_j`, R`Reconstruction, and what it loses in total.`, R`重构公式，以及总共损失多少。`]
  ],
  example: {
    title: 'Four points from the notes',
    en: R`Points \((1,2),(2,1),(4,5),(5,4)\) with mean \((3,3)\). Centered: \((-2,-1),(-1,-2),(1,2),(2,1)\), so \(S=\frac13\begin{pmatrix}10&8\\8&10\end{pmatrix}\). For a matrix of this form the eigenvalues are \(\frac{10\pm8}{3}\), that is \(6\) and \(\frac23\), with \(v_1=\frac{1}{\sqrt2}(1,1)\). The first component keeps \(6/(6+\frac23)=90\%\). The point \((1,2)\) is reconstructed as \((1.5,1.5)\); the squared error is \(0.5\) for each point, together \(2=(n-1)\lambda_2\).`,
    zh: R`均值 (3,3)，协方差矩阵 \(\frac13\begin{pmatrix}10&8\\8&10\end{pmatrix}\)，特征值 6 和 \(\frac23\)，第一主成分沿 (1,1) 方向，保留 90% 的方差。点 (1,2) 重构为 (1.5,1.5)；每个点的平方误差为 0.5，合计 2，正好等于 \((n-1)\lambda_2\)。`
  },
  traps: [
    [R`Forgetting to center. The first direction is then drawn from the origin towards the mean and says little about the spread. Untick the box in the figure and look for the best axis again.`,
     R`忘记中心化：第一个方向会被拉向“从原点到均值”的方向，不再反映数据的散布。取消图中的勾选，再找一次最佳轴就能看到。`],
    [R`Mixed units. The same length written in millimetres instead of metres has a million times the variance. Standardize, or the feature with the largest numbers becomes the first component.`,
     R`单位混用：同一个长度用毫米而不是米来记，方差会放大一百万倍。要先标准化，否则数值最大的特征就成了第一主成分。`],
    [R`The sign of an eigenvector is arbitrary: \(v\) and \(-v\) describe the same axis. And compute the mean and the axes on the training data only.`,
     R`特征向量的正负号是任意的，\(v\) 和 \(-v\) 表示同一条轴。另外，均值和主轴只能用训练数据计算。`]
  ],
  quiz: [
    { type: 'num', q: R`The eigenvalues of a covariance matrix are \(5,\ 3,\ 1.5,\ 0.5\). How many components are needed to keep at least \(90\%\) of the variance?`, answer: 3, tol: 0.1,
      why: [R`The total is \(10\). The cumulative shares are \(50\%\), \(80\%\) and \(95\%\).`, R`总和为 10，累计占比依次为 50%、80%、95%。`] },
    { type: 'num', q: R`\(S=\begin{pmatrix}4&2\\2&4\end{pmatrix}\). Which share of the variance does the first component keep? Give two decimals.`, answer: 0.75, tol: 0.001,
      why: [R`The eigenvalues are \(4\pm2\), that is \(6\) and \(2\), so \(6/8=0.75\).`, R`特征值为 \(4\pm2\)，即 6 和 2，\(6/8=0.75\)。`] },
    { type: 'tf', q: R`True or false: the first principal component is always the best single direction for separating two classes.`, answer: false,
      why: [R`False. PCA does not use the labels. Two long parallel clusters differ along the short direction, which PCA would throw away.`, R`错。PCA 不使用标签。两个平行的细长簇是沿短方向区分的，而 PCA 恰恰会丢掉这个方向。`] },
    { type: 'mc', q: R`Data are projected onto the first principal component. Which statement is correct?`,
      options: ['No other line gives a smaller sum of squared distances to the points', 'The projected values are uncorrelated with the labels', 'No information is lost', 'The result is the same for every scaling of the features'], answer: 0,
      why: [R`Largest variance along the line and smallest squared distance to it are the same condition. Scaling a feature changes the covariance matrix and with it the axes.`, R`沿线方差最大与到线的平方距离最小是同一个条件；缩放某个特征会改变协方差矩阵，主轴也随之改变。`] }
  ]
});
