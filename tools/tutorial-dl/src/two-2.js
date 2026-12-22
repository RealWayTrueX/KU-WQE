/* Part 2, slides 6 and 7: Muon, and a test of what "robust" means. */

/* ---------------------------------------------------------------- 6 */
TWO.push({
  id: 'muon', part: 'walkers', vis: 'muon', depth: 0.4, minutes: 4,
  title: 'Muon: every direction at the same speed',
  kicker: 'The update of a layer is a matrix, and a few directions dominate it. Muon keeps the directions and evens out their sizes.',
  formula: R`M=U\Sigma V^\top\;\longrightarrow\;\Delta W=-\eta\,UV^\top`,
  credit: 'Jordan et al., 2024. Bernstein and Newhouse, 2024',
  say: R`The second new optimizer is Muon, from the end of 2024. Several of the largest open language models of 2026 are trained with it. The idea starts from a fact that Adam ignores: the weights of a layer are a matrix, and so is the momentum. A matrix acts on directions, and it acts on some of them much more strongly than on others. These strengths are the singular values.`,
  beats: [
    { t: R`The raw momentum: a few directions dominate`,
      do: (ui, fig) => { fig.with('none'); fig.steps(0); },
      say: R`On the right are the 64 singular values of a real layer, caught in the middle of training. Mind the logarithmic scale. If we stepped along this matrix as it is, the first five directions would get almost 80% of the squared step, and the rest would hardly learn. On the left is the same thing in two dimensions: a circle of inputs is squeezed into an ellipse.` },
    { t: R`One matrix polynomial lifts the weak ones`,
      do: (ui, fig) => fig.steps(1),
      say: R`We could compute the singular values and set them all to one, but that is slow on a GPU. Muon uses a trick from numerical algebra. It plugs the matrix into a polynomial, which needs only matrix products. The polynomial acts on every singular value separately, and it multiplies the small ones by about three and a half.` },
    { t: R`Five times: the ellipse is a circle`,
      do: (ui, fig) => fig.steps(5),
      say: R`After five rounds three quarters of the directions have a size between 0.7 and 1.2, and only a few very weak ones are left behind. The layer now learns in almost every direction at the same speed. The directions are still those of the gradient, but their sizes have been evened out.` },
    { t: R`Adam’s update of the same layer`,
      do: (ui, fig) => fig.with('adam'),
      say: R`For comparison, the orange line is Adam's update for the same layer. Adam evens out the single entries of the matrix. But seen as directions, its update is as uneven as the raw momentum. The two methods even out different things: Adam the entries, Muon the directions.` }
  ],
  idea: [
    [R`What the singular values mean here. Write the momentum of a layer as \(M=U\Sigma V^\top\). It takes the input direction \(v_i\) to the output direction \(u_i\) with strength \(\sigma_i\). If we step along \(M\) itself, the layer changes mostly in the few directions with large \(\sigma_i\), which are the common patterns in the data. Directions that are rare but useful receive tiny steps. Muon replaces every \(\sigma_i\) by one.`,
     R`奇异值在这里的含义：把一层的动量写成 \(M=U\Sigma V^\top\)，它把输入方向 \(v_i\) 映到输出方向 \(u_i\)，强度为 \(\sigma_i\)。如果直接沿 \(M\) 走，这一层主要只在少数 \(\sigma_i\) 很大的方向上变化，也就是数据里的常见模式；那些少见但有用的方向只分到极小的步子。Muon 把所有 \(\sigma_i\) 都换成 1。`],
    [R`How to do it without a singular value decomposition. An odd polynomial of a matrix, such as \(aX+bXX^\top X\), leaves \(U\) and \(V\) alone and applies the scalar polynomial to each singular value. Muon uses a fifth-degree polynomial that is steep near zero, so that small values grow fast, and that keeps large values near one. This is called a Newton–Schulz iteration. It consists of matrix products only, which is what GPUs do best.`,
     R`不做奇异值分解怎么办：矩阵的奇次多项式（比如 \(aX+bXX^\top X\)）不改变 \(U\) 和 \(V\)，只是把标量多项式作用在每个奇异值上。Muon 用的是一个五次多项式：在零附近很陡，小的值迅速长大；又能把大的值留在 1 附近。这叫 Newton–Schulz 迭代，全程只有矩阵乘法，正是 GPU 最擅长的。`],
    [R`Why this counts as steepest descent. “The best step of length one” depends on how we measure the length of a step. If length is the root of the sum of squares, the best step is the gradient itself, scaled. If length is the largest entry, the best step is the sign of the gradient, which is close to what Adam does. If length is the largest stretch of the matrix, the best step is \(UV^\top\). So SGD, Adam and Muon are the same idea with three different rulers.`,
     R`为什么它也是最速下降：“长度为 1 的最好的一步”取决于怎么量步子的长度。用平方和开根号来量，最好的一步是缩放后的梯度；用最大的元素来量，最好的一步是梯度的符号，和 Adam 的做法接近；用矩阵的最大拉伸来量，最好的一步就是 \(UV^\top\)。所以 SGD、Adam、Muon 是同一个想法配了三把不同的尺子。`],
    [R`How it is used. Muon handles the weight matrices of the hidden layers. Embeddings, biases, normalization parameters and usually the output layer stay with AdamW. Weight decay is applied directly to the weights, as in AdamW. Five rounds cost about fifteen extra matrix products per layer and step, which is little compared with the forward and backward pass when batches are large.`,
     R`实际怎么用：Muon 只负责隐藏层的权重矩阵；词嵌入、偏置、归一化参数，通常还有输出层，仍交给 AdamW。权重衰减和 AdamW 一样直接作用在权重上。五轮迭代使每层每步多出约十五次矩阵乘法；批量大时，与前向、反向传播相比开销很小。`]
  ],
  table: { title: 'Steepest descent with three rulers',
    head: ['How the length of a step is measured', 'Best step of length 1', 'Close relative'],
    rows: [
      [R`Root of the sum of squares, \(\lVert S\rVert_F\)`, R`\(-G/\lVert G\rVert_F\)`, 'SGD with a normalized gradient'],
      [R`Largest entry, \(\max|S_{ij}|\)`, R`\(-\operatorname{sign}(G)\)`, 'Adam without its averages'],
      [R`Largest stretch, \(\lVert S\rVert_2\)`, R`\(-UV^\top\)`, 'Muon without momentum']
    ]
  },
  formulas: [
    [R`X_0=\frac{M}{\lVert M\rVert_F},\qquad X\leftarrow 3.4445\,X-4.7750\,XX^\top X+2.0315\,(XX^\top)^2X`,
     R`The Newton–Schulz iteration of Muon, repeated five times. It does not converge exactly to one. It is tuned to be fast and to land in a band around one.`,
     R`Muon 的 Newton–Schulz 迭代，重复五次。它并不精确收敛到 1，而是调成“快，并且落在 1 附近的一条带子里”。`],
    [R`\sigma\;\leftarrow\;3.4445\,\sigma-4.7750\,\sigma^3+2.0315\,\sigma^5`,
     R`The same step, seen by a single singular value.`, R`同一步，从单个奇异值的角度看。`],
    [R`\max_{\lVert S\rVert_2\le1}\langle G,S\rangle=\sum_i\sigma_i(G),\quad\text{attained at }S=UV^\top`,
     R`Why \(UV^\top\) is the steepest step when length is the largest stretch.`, R`用最大拉伸量长度时，\(UV^\top\) 为什么是最陡的一步。`]
  ],
  example: {
    title: 'A direction a hundred times weaker',
    en: R`Follow \(\sigma=0.01\) through five rounds: \(0.01\to0.034\to0.118\to0.40\to1.09\to0.70\). A direction that started a hundred times weaker now moves at about the same speed as the strongest. Below about \(0.003\) five rounds are no longer enough.`,
    zh: R`跟踪 \(\sigma=0.01\) 走五轮：\(0.01\to0.034\to0.118\to0.40\to1.09\to0.70\)。原本弱一百倍的方向，现在和最强的方向速度差不多。小于约 \(0.003\) 时，五轮就不够了。`
  },
  traps: [
    [R`Muon is not a second-order method. It never measures curvature. It only changes the geometry in which “steepest” is defined.`, R`Muon 不是二阶方法：它从不测量曲率，只是换了一种定义“最陡”的几何。`],
    [R`“Every direction at the same speed” includes directions that are mostly noise. That is a likely reason why it works best with large batches or strong momentum.`, R`“每个方向速度相同”也包括那些主要是噪声的方向，这很可能就是它在大批量或较强动量下效果最好的原因。`]
  ],
  open: [
    [R`Settled: Muon trains large language models. Kimi K2, GLM-5 and DeepSeek-V4 use it.`, R`已有定论：Muon 能训练大语言模型，Kimi K2、GLM-5、DeepSeek-V4 都在用。`],
    [R`Open: the size of the advantage. The authors of Moonlight report that it needs about half the computation of AdamW. A benchmark in which every method was tuned with the same care found a lead of about 10% at 1.2 billion weights, shrinking as models grow.`, R`尚无定论：优势有多大。Moonlight 的作者报告只需 AdamW 一半左右的计算量；而一项对所有方法都同样认真调参的评测发现，在 12 亿参数时领先约 10%，而且随模型变大而缩小。`]
  ],
  data: [R`The 64 × 64 weight matrix in the middle of a small ReLU network after 120 steps of training on the handwritten digits. Momentum 0.95 for Muon. The curves of the raw momentum, of Adam and of SOAP are divided by their largest value; the bars after Newton–Schulz steps are shown as they are. Script: tools/tutorial-dl/experiments/e1c_update_spectrum.py. The ellipse on the left is a 2 × 2 example computed in the page.`, R`取自一个小 ReLU 网络中间的 64 × 64 权重矩阵，在手写数字上训练 120 步之后；Muon 的动量为 0.95。原始动量、Adam、SOAP 的曲线都除以各自的最大值；经过 Newton–Schulz 之后的柱子则是原值。脚本：tools/tutorial-dl/experiments/e1c_update_spectrum.py。左侧椭圆是页面里现算的 2 × 2 例子。`],
  recall: [
    { q: [R`What does Muon keep from the momentum matrix, and what does it discard?`, R`Muon 保留了动量矩阵的什么，丢掉了什么？`],
      a: [R`It keeps the singular directions \(U\) and \(V\) and discards the singular values, which it sets to about one.`, R`保留奇异方向 \(U\)、\(V\)，丢掉奇异值，把它们都设成约等于 1。`] },
    { q: [R`Why does it use a polynomial instead of a singular value decomposition?`, R`为什么用多项式而不用奇异值分解？`],
      a: [R`A polynomial needs only matrix products, which are fast on GPUs. It acts on each singular value separately and leaves the directions unchanged.`, R`多项式只需要矩阵乘法，在 GPU 上很快；它分别作用于每个奇异值，方向不变。`] },
    { q: [R`In what sense are SGD, Adam and Muon the same method?`, R`在什么意义上 SGD、Adam 和 Muon 是同一个方法？`],
      a: [R`Each takes roughly the steepest step of a given length. They differ in how the length of a step is measured: sum of squares, largest entry, or largest stretch.`, R`它们大致都在走“给定长度下最陡的一步”，区别在于长度怎么量：平方和、最大元素，还是最大拉伸。`] }
  ],
  read: [
    { who: 'Jordan et al.', yr: '2024', t: 'Muon: An optimizer for hidden layers in neural networks', at: 'blog post, kellerjordan.github.io', why: [R`The original description, with the reasoning behind every design choice.`, R`最初的说明，每个设计选择都讲了理由。`] },
    { who: 'Bernstein and Newhouse', yr: '2024', t: 'Old Optimizer, New Norm: An Anthology', id: '2409.20325', why: [R`The three rulers, derived in a few pages.`, R`用几页篇幅推导“三把尺子”。`] },
    { who: 'Liu et al.', yr: '2025', t: 'Muon is Scalable for LLM Training', id: '2502.16982', why: [R`Moonlight: weight decay and per-layer scaling for large models.`, R`Moonlight：大模型上的权重衰减与逐层缩放。`] },
    { who: 'Wen et al.', yr: '2025', t: 'Fantastic Pretraining Optimizers and Where to Find Them', id: '2509.02046', why: [R`The comparison with equal tuning. Read it before you quote a speed-up.`, R`同等调参下的公平比较；引用任何加速倍数之前先读它。`] }
  ]
});

/* ---------------------------------------------------------------- 7 */
TWO.push({
  id: 'robust', part: 'walkers', vis: 'robust', depth: 0.45, minutes: 3,
  title: 'Which of them is robust?',
  kicker: 'Tune each optimizer once on an easy problem. Then make the problem worse and leave the settings alone.',
  say: R`Papers on optimizers like the word robust, so let us test it. The task is again the handwritten digits and a small network. At the left end the inputs are prepared so that all directions are equally strong, and there every optimizer gets its best learning rate. Moving to the right, I shrink some input directions, in the end by a factor of a thousand. The network could undo this, so the task is not harder in principle. Only the conditioning is worse.`,
  beats: [
    { t: R`SGD and Adam: the loss climbs`,
      do: (ui, fig) => fig.show(['sgd', 'adam']),
      say: R`With SGD and with Adam the final loss climbs by a factor of about a hundred. Adam is a little better, but it follows the same curve, because the weak directions are not aligned with single weights.` },
    { t: R`SOAP: lower at every point`,
      do: (ui, fig) => fig.show(['sgd', 'adam', 'soap']),
      say: R`SOAP also gets worse, but it stays at least twenty times below Adam, all the way. This is the turned valley from before, now with thousands of weights.` },
    { t: R`Muon: strong start, then too slow`,
      do: (ui, fig) => fig.show(['sgd', 'adam', 'soap', 'muon']),
      say: R`Muon starts next to SOAP and ends up last. It is not lost, only late. It moves every direction at the same speed, and here some weights have a long way to go. With four times as many steps it ends far below Adam, second only to SOAP. Tuning its learning rate again for each problem has a similar effect. So on this test the robust one is SOAP. Muon can be very fast, but it has to be tuned for the problem.` },
    { t: R`A wrong learning rate: who forgives it?`,
      do: (ui, fig) => fig.lr(),
      say: R`There is a second meaning of robust: how wrong may the learning rate be? Here each curve is shifted so that its best learning rate is in the middle. Adam has a gentle slope on the left, so even a learning rate ten times too small still gives a usable network. That is a good part of why it has been the default for ten years. SOAP forgives on the other side: with a step five times too large, it still ends below the best that Adam can do. SGD breaks down soonest. Three times too large is already too much.` }
  ],
  idea: [
    [R`Two questions hide behind one word. Robust to the problem: does the method still work when the scale, the rotation or the conditioning of the problem changes? Robust to its settings: does it still work when the learning rate is wrong by a factor of ten? A method can have one property without the other, and papers do not always say which one they mean.`,
     R`一个词背后有两个问题。对问题稳健：尺度、旋转、条件数变了，方法还管用吗？对设置稳健：学习率错了十倍，还管用吗？一个方法可以只具备其中一种，而论文并不总是说清楚是哪一种。`],
    [R`What the first view shows. All four start from their own best learning rate at condition number 1. At the right end, 1,000, the final losses are about 0.026 for SGD, 0.011 for Adam, 0.0002 for SOAP and 0.094 for Muon. Tick the box to see each method tuned again for every problem. SGD, Adam and SOAP hardly change, because their old learning rate was still the best or close to it. Muon falls from 0.094 to 0.0007.`,
     R`第一个视图说明了什么：四个方法都从条件数为 1 时各自的最佳学习率出发。到 1,000 时，最终损失约为 SGD 0.026、Adam 0.011、SOAP 0.0002、Muon 0.094。勾选方框可以看到针对每个问题重新调参的结果：SGD、Adam、SOAP 几乎不变，因为原来的学习率仍是最佳或接近最佳；Muon 则从 0.094 降到 0.0007。`],
    [R`Why Muon falls behind. To use an input that has become a thousand times weaker, the weights on it have to become much larger. Muon moves every direction by the same small amount per step, so with a fixed learning rate it needs time. We checked this at the right end: with 1,200 steps instead of 300 and the same settings, its loss falls to \(10^{-7}\), against \(2\times10^{-4}\) for Adam and \(2\times10^{-9}\) for SOAP. A larger learning rate also helps, as the second set of curves shows.`,
     R`Muon 为什么落后：要利用弱了一千倍的输入，对应的权重必须变大很多。Muon 每一步让每个方向都移动同样小的一段，学习率固定时就需要时间。我们在最右端验证过：设置不变，把 300 步加到 1,200 步，它的损失降到 \(10^{-7}\)，而 Adam 是 \(2\times10^{-4}\)，SOAP 是 \(2\times10^{-9}\)。把学习率调大也有用，重新调参的曲线说明了这一点。`],
    [R`What the second view shows. A final loss below 0.01 is reached over a range of learning rates that spans a factor of about 50 for SOAP, 36 for Adam, 20 for Muon and 10 for SGD. The sides differ, though. Adam forgives a step that is too small: ten times below its best value, it still reaches 0.007. SOAP and Muon forgive a step that is too large. With a step five times too large, SOAP still ends below Adam's best.`,
     R`第二个视图说明了什么：最终损失能低于 0.01 的学习率范围，SOAP 跨约 50 倍，Adam 36 倍，Muon 20 倍，SGD 10 倍。不过宽容的方向不同：Adam 能容忍步子太小，比最佳值小十倍时仍能降到 0.007；SOAP 和 Muon 能容忍步子太大，SOAP 的步子大了五倍，结果仍然好过 Adam 的最佳值。`],
    [R`Does this carry over to larger models? The order agrees with a 2026 comparison on models of molecular forces, where SOAP was the most dependable replacement for AdamW. For language models at scale, Muon is used far more often, because it is lighter and those runs are tuned with care anyway. Our experiment is small. It explains the mechanism, and it does not rank optimizers for your problem.`,
     R`能推广到更大的模型吗？这个排序与 2026 年一项针对分子力场模型的比较一致：SOAP 是替代 AdamW 最可靠的选择。在大规模语言模型上，Muon 用得多得多，因为它更轻，而且这类训练本来就会仔细调参。我们的实验很小，它说明的是机制，不能替你的问题给优化器排名。`]
  ],
  traps: [
    [R`A learning rate that is best for one optimizer says nothing about another. Every fair comparison tunes each method with the same budget.`, R`对某个优化器最好的学习率，对另一个毫无参考价值。公平的比较要给每个方法同样的调参预算。`],
    [R`The loss here is the training loss. A lower training loss is what an optimizer is responsible for. Whether the solution also generalizes is a separate question, and the last slides are about it.`, R`这里的损失是训练损失：把训练损失降下去是优化器的职责，解能不能泛化是另一个问题，最后几页会讲。`]
  ],
  data: [R`Network with 51 inputs, three hidden layers of 64 ReLU units and 10 outputs; 300 steps with batches of 128 and a learning rate that falls linearly to zero; median of 5 seeds. First view: whitened digits, then stretched along random directions. Second view: the original digits, a grid of 21 learning rates per optimizer. An earlier run with other random numbers gave the same order at the right end, with smaller gaps, so trust the ranking more than the exact factors. Scripts: e1b_conditioning.py and e1_optimizers.py in tools/tutorial-dl/experiments.`, R`网络为 51 维输入、三个 64 单元的 ReLU 隐藏层、10 个输出；批量 128，训练 300 步，学习率线性降到零；取 5 个随机种子的中位数。第一个视图：先把手写数字白化，再沿随机方向拉伸。第二个视图：原始手写数字，每个优化器各试 21 个学习率。之前换一组随机数的试跑，右端的名次相同，差距小一些，所以名次比具体倍数更可信。脚本：tools/tutorial-dl/experiments 里的 e1b_conditioning.py 和 e1_optimizers.py。`],
  recall: [
    { q: [R`Name the two meanings of “robust” for an optimizer.`, R`优化器的“稳健”有哪两种含义？`],
      a: [R`Robust to the problem (scale, rotation, conditioning) and robust to its own settings (a learning rate that is not the best one).`, R`对问题稳健（尺度、旋转、条件数），以及对自身设置稳健（学习率不是最佳值时）。`] },
    { q: [R`Why does Adam not profit more in this test, although it rescales every weight?`, R`Adam 会缩放每个权重，为什么在这个测试里没有占到更多便宜？`],
      a: [R`The inputs are stretched along random directions, so the steep and flat directions are mixtures of weights. A rescaling of single weights cannot separate them.`, R`输入是沿随机方向拉伸的，陡和平的方向都是许多权重的混合，逐个权重缩放分不开它们。`] }
  ],
  read: [
    { who: 'Schmidt, Schneider and Hennig', yr: '2020', t: 'Descending through a Crowded Valley: Benchmarking Deep Learning Optimizers', id: '2007.01547', why: [R`Fifteen optimizers, tuned fairly. The answer is humbling.`, R`公平调参比较十五个优化器，结论很让人清醒。`] },
    { yr: '2026', t: 'Beyond Adam: SOAP and Muon for Faster, Label-Efficient Training of Machine Learning Interatomic Potentials', id: '2607.02499', why: [R`The comparison outside language models quoted above.`, R`上文提到的、语言模型之外的比较。`] }
  ]
});
