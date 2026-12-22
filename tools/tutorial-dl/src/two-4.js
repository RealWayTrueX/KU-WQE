/* Part 2, slides 12 to 15: the loss landscape. */

/* ---------------------------------------------------------------- 12 */
TWO.push({
  id: 'slice', part: 'view', vis: 'slice', depth: 0.74, minutes: 3,
  title: 'A landscape nobody can see, cut open',
  kicker: 'Take the trained weights, choose two random directions, and draw the loss on the plane they span.',
  formula: R`f(\alpha,\beta)=L\big(\theta^\ast+\alpha\,\delta+\beta\,\eta\big)`,
  credit: 'Li, Xu, Taylor, Studer and Goldstein, 2018',
  say: R`So far we have talked about the ground without seeing it. We cannot draw a function of seventy thousand variables, but we can cut it. The magenta dot is a trained network. From there I go out in two random directions and compute the loss at 41 by 41 points. You can turn the picture with the mouse.`,
  beats: [
    { t: R`28 plain layers`,
      do: (ui, fig) => fig.kind('plain'),
      say: R`This is a network with 28 layers and nothing else. The good region is a narrow pit. The height is logarithmic, so on the way to the rim the loss grows from a thousandth to more than ten thousand.` },
    { t: R`The same depth with skip connections`,
      do: (ui, fig) => fig.kind('skip'),
      say: R`Now I add skip connections and change nothing else: same depth, same width, same data. The pit opens up into a wide basin. The architecture has changed the landscape, and the optimizer has not been touched.` },
    { t: R`And with batch norm`,
      do: (ui, fig) => fig.kind('skipbn'),
      say: R`With batch norm on top, the basin becomes a smooth bowl. This is what we measured along a line in the chapter on normalization, now as a picture.` },
    { t: R`Turn it around, and be careful`,
      do: (ui, fig) => fig.turn(),
      say: R`A warning. This is a plane in a space with seventy thousand dimensions. Two random directions almost never hit the few steep ones, so such a picture always looks calmer than the ground really is. To find the steep directions we have to look for them, and that is the next slide.` }
  ],
  idea: [
    [R`How the picture is made. Take the trained weights \(\theta^\ast\) and two random directions \(\delta\) and \(\eta\) of the same shape. Change the weights to \(\theta^\ast+\alpha\delta+\beta\eta\), compute the loss, and repeat this for a grid of values of \(\alpha\) and \(\beta\). Here that means 1,681 evaluations for each network, and no training is involved.`,
     R`这张图是怎么做的：取训练好的权重 \(\theta^\ast\)，再取两个形状相同的随机方向 \(\delta\)、\(\eta\)；把权重改成 \(\theta^\ast+\alpha\delta+\beta\eta\)，计算损失；对 \(\alpha\)、\(\beta\) 的网格重复。这里每个网络算了 1,681 次损失，不涉及任何训练。`],
    [R`Why the directions have to be rescaled. A network with large weights hardly notices a step of length one, and a network with small weights is destroyed by it. To compare networks, every random direction is rescaled neuron by neuron to the length of the weights in \(\theta^\ast\). One unit on the axes then means a change as large as the weights themselves. This is called filter normalization.`,
     R`为什么要重新缩放方向：权重大的网络几乎感觉不到长度为 1 的一步，权重小的网络却会被它毁掉。为了能互相比较，每个随机方向都要逐个神经元地缩放到 \(\theta^\ast\) 中对应权重的长度。这样坐标轴上的 1 就表示“和权重本身一样大的改变”。这叫 filter normalization。`],
    [R`What the three pictures show. Half way to the edge the typical loss is 93 for the plain network, 9 with skip connections and 3 with batch norm as well. In the plain network, small changes in 28 layers multiply. A skip connection turns the product into a sum of many shorter paths, so a disturbance in one layer no longer passes through all the others.`,
     R`三张图说明了什么：走到边缘的一半时，普通网络的典型损失是 93，加了跳连是 9，再加批归一化是 3。普通网络里，28 层的微小改变会连乘起来；跳连把连乘变成许多较短路径的和，一层的扰动不再必须穿过其他所有层。`],
    [R`What they cannot show. The curvature along a random direction is on average the mean of all Hessian eigenvalues. In the small network of the next slide that mean is 220 times smaller than the largest eigenvalue. So a random cut misses the steep walls. It also misses that good solutions are connected: between two separately trained networks there is usually a curved path of low loss, which no flat cut contains.`,
     R`它们显示不了什么：沿随机方向的曲率，平均来说等于 Hessian 所有特征值的平均数。在下一页的小网络里，这个平均数只有最大特征值的 1/220。所以随机切面会错过陡墙。它也看不出好的解其实是连通的：两个分别训练的网络之间通常有一条低损失的弯曲路径，而任何平直的切面都不包含它。`]
  ],
  formulas: [
    [R`\delta_i\leftarrow\frac{\delta_i}{\lVert\delta_i\rVert}\,\lVert\theta^\ast_i\rVert`,
     R`Filter normalization; \(i\) runs over the neurons and \(\theta^\ast_i\) holds the weights into neuron \(i\).`,
     R`filter normalization；\(i\) 遍历所有神经元，\(\theta^\ast_i\) 是进入神经元 \(i\) 的权重。`],
    [R`\mathbb E_v\big[v^\top Hv\big]=\frac{\operatorname{tr}H}{n}=\frac1n\sum_i\lambda_i\qquad(v\text{ a random unit vector})`,
     R`What a random direction sees: the average curvature, not the largest one.`,
     R`随机方向看到的是平均曲率，而不是最大曲率。`]
  ],
  traps: [
    [R`A smoother picture does not mean a better network. In this experiment the network with the smoothest landscape had the lowest accuracy on new digits, 90%, against 92% for the plain one and 97% with skip connections alone.`,
     R`图更平滑不等于网络更好：在这个实验里，地形最平滑的网络在新数字上的准确率反而最低，为 90%；普通网络 92%，只加跳连的 97%。`],
    [R`Never compare two such pictures if the directions were not normalized. The visible width of a valley can then be an effect of the size of the weights.`,
     R`方向没有归一化时，不要比较两张这样的图：看到的山谷宽窄可能只是权重大小造成的。`]
  ],
  open: [
    [R`Settled: skip connections and normalization make deep networks far less sensitive to disturbances of their weights.`, R`已有定论：跳连和归一化让深层网络对权重扰动的敏感度大大降低。`],
    [R`Open: how much a two-dimensional cut tells us about the path that training takes, and whether the shape around the solution predicts generalization.`, R`尚无定论：二维切面能在多大程度上反映训练走过的路径；解附近的形状能否预测泛化。`]
  ],
  data: [R`Three networks with 28 hidden layers of 48 ReLU units (about 70,000 weights), each trained for 1,200 steps with Adam on the handwritten digits; loss on 512 training digits. In the network with skip connections and no normalization each block is scaled by \(1/\sqrt{14}\), as its 14 blocks would otherwise add up to very large outputs. Script: tools/tutorial-dl/experiments/e3_slices.py.`,
    R`三个网络，都是 28 个隐藏层、每层 48 个 ReLU 单元（约 7 万个权重），用 Adam 在手写数字上各训练 1,200 步；损失在 512 张训练数字上计算。只有跳连、没有归一化的网络，每个残差块乘以 \(1/\sqrt{14}\)，否则 14 个块加起来输出会非常大。脚本：tools/tutorial-dl/experiments/e3_slices.py。`],
  recall: [
    { q: [R`How do you draw the loss of a network with a million weights?`, R`一百万个权重的网络，怎么画它的损失？`],
      a: [R`Choose two random directions in weight space, rescale them neuron by neuron, and compute the loss on a grid in the plane through the trained weights.`, R`在权重空间取两个随机方向，逐个神经元缩放，再在经过训练好的权重的那个平面上按网格计算损失。`] },
    { q: [R`Why does such a picture look calmer than the ground really is?`, R`为什么这样的图看起来比真实地形平静？`],
      a: [R`A random direction sees the average curvature. The few steep directions are a tiny part of the space, so two random directions almost never point along them.`, R`随机方向看到的是平均曲率；少数陡的方向只占空间极小的一部分，两个随机方向几乎不会指向它们。`] }
  ],
  read: [
    { who: 'Li, Xu, Taylor, Studer and Goldstein', yr: '2018', t: 'Visualizing the Loss Landscape of Neural Nets', id: '1712.09913', why: [R`The pictures that everybody has seen, and how to read them.`, R`那些人人都见过的图，以及该怎么读。`] },
    { who: 'Garipov et al.', yr: '2018', t: 'Loss Surfaces, Mode Connectivity, and Fast Ensembling of DNNs', id: '1802.10026', why: [R`Paths of low loss between separately trained networks.`, R`分别训练的网络之间的低损失路径。`] }
  ]
});

/* ---------------------------------------------------------------- 13 */
TWO.push({
  id: 'hessian', part: 'view', vis: 'hessian', depth: 0.8, minutes: 4,
  title: 'The Hessian: a few steep walls, a vast flat floor',
  kicker: 'Each square is one direction in weight space, coloured by its curvature. This network has only 1,930 weights, so we can compute them all.',
  formula: R`H=\nabla^2L(\theta),\qquad Hv_i=\lambda_iv_i`,
  credit: 'Sagun et al., 2016. Ghorbani, Krishnan and Xiao, 2019',
  say: R`In part 1 the Hessian told us everything about a quadratic: its eigenvectors are the axes of the valley, and its eigenvalues are the curvatures. For a deep network it is too large to write down. So I took a network small enough to compute it exactly, at eleven moments of its training. The squares are sorted from the steepest direction to the one that bends down most.`,
  beats: [
    { t: R`At the start: a saddle`,
      do: (ui, fig) => fig.set(0, 1),
      say: R`Before training there is everything: directions that curve up, in blue, and at the end of the list almost four hundred that curve down, in orange. So the network starts on a saddle, where it is easy to find a way down.` },
    { t: R`During training: walls rise, the rest turns flat`,
      do: (ui, fig) => fig.set(2000, 1),
      say: R`Watch the squares while the network learns. The orange ones disappear. A few directions become steep, and nearly everything else fades to white. At the end, 32 of 1,930 directions are steep, and 95% are flat. On the right you see the loss along the steepest one, a narrow valley.` },
    { t: R`Walk along a flat one`,
      do: (ui, fig) => fig.set(2000, 500),
      say: R`And this is direction 500. I can walk two units along it, which is a large change of the weights, and the loss hardly moves. Most of what you could do to this network makes no difference to its answers. That is the floor, and the last chapter takes place on it.` }
  ],
  idea: [
    [R`How to read it. Near a point where the slope is small, the loss is \(L(\theta+s\,v_i)\approx L(\theta)+\tfrac12\lambda_is^2\). So each eigenvalue says how fast the loss grows when we walk along its eigenvector. Large eigenvalues are walls, eigenvalues near zero are floor, and negative ones are ways down.`,
     R`怎么读这张图：在坡度很小的点附近，\(L(\theta+s\,v_i)\approx L(\theta)+\tfrac12\lambda_is^2\)。所以每个特征值说明沿它的特征向量走时损失涨得多快：大的是墙，接近零的是地面，负的是下坡路。`],
    [R`What the figure shows. Before training, 393 directions curve clearly downwards. After 2,000 steps none do. The largest eigenvalue first rises, from 0.33 to 1.7 after 300 steps, and then falls to 0.86 as the loss gets small. Meanwhile the share of flat directions grows from 57% to 95%.`,
     R`图里能看到什么：训练前有 393 个方向明显向下弯，2,000 步之后一个也没有了。最大特征值先从 0.33 升到第 300 步的 1.7，之后随损失变小又降到 0.86。与此同时，平坦方向的比例从 57% 升到 95%。`],
    [R`Why so few steep directions. The steep ones separate the classes from each other: moving along them changes many predictions at once. There are about as many as there are classes, or a small multiple of that. The flat ones are redundancy, because many combinations of weights give the same answers. Networks with millions of weights show the same picture, as far as it has been measured with approximate methods.`,
     R`为什么陡的方向这么少：陡的方向负责把各个类别分开，沿着它们移动会同时改变许多预测，数量大约等于类别数，或是它的小倍数。平的方向是冗余：许多不同的权重组合给出同样的答案。对数百万参数的网络，用近似方法测出来的也是同一幅景象。`],
    [R`What it means for training. The few walls set the largest safe step, \(2/\lambda_{\max}\). The large floor means that solutions are not isolated points but wide connected regions. And the gradient spends most of its strength on the walls: in our run, 30% to 70% of its squared length lies in the ten steepest directions once the network has started to learn, although they are 0.5% of all directions.`,
     R`这对训练意味着什么：少数几堵墙决定了最大的安全步长 \(2/\lambda_{\max}\)；大片平地说明解不是孤立的点，而是宽阔的连通区域；梯度又把大部分力气花在墙上——在我们的训练里，网络开始学会之后，梯度长度平方的 30% 到 70% 落在最陡的十个方向上，而它们只占全部方向的 0.5%。`]
  ],
  formulas: [
    [R`L(\theta+d)\approx L(\theta)+\nabla L^\top d+\tfrac12\sum_i\lambda_i\,(v_i^\top d)^2`,
     R`The second-order model in the axes of the Hessian: one independent parabola per direction.`,
     R`在 Hessian 坐标轴下的二阶近似：每个方向一条独立的抛物线。`],
    [R`v\leftarrow\frac{Hv}{\lVert Hv\rVert}\;\Rightarrow\;v^\top Hv\to\lambda_{\max}`,
     R`Power iteration: how to find the steepest direction of a network with millions of weights, using only products \(Hv\).`,
     R`幂迭代：只用乘积 \(Hv\)，就能在数百万参数的网络里找到最陡的方向。`]
  ],
  traps: [
    [R`A saddle is not a trap. As long as one direction curves down, gradient noise finds it. Bad local minima are far rarer in wide networks than people once feared.`, R`鞍点并不是陷阱：只要还有一个方向向下弯，梯度噪声就能找到它。在宽网络里，糟糕的局部极小远没有人们曾经担心的那么多。`],
    [R`Eigenvalues depend on how the network is written. Rescaling two ReLU layers against each other changes the Hessian without changing the function, so compare curvatures only within the same architecture and training setup.`, R`特征值依赖于网络的写法：把两层 ReLU 的权重此消彼长地缩放，函数不变，Hessian 却变了。所以只能在同一架构、同一训练设置里比较曲率。`]
  ],
  open: [
    [R`Settled: a few large eigenvalues, a bulk near zero and very little negative curvature late in training, across architectures.`, R`已有定论：在各种架构上，训练后期都是“少数几个大特征值、一大堆接近零、几乎没有负曲率”。`],
    [R`Open: how much of learning happens in the steep directions. If the gradient is restricted to them, training stalls, which suggests that the real progress is made in the small remainder.`, R`尚无定论：学习究竟有多少发生在陡的方向上。如果只允许沿这些方向更新，训练反而停滞，这说明真正的进展来自剩下那一小部分。`]
  ],
  data: [R`Network 64-20-20-10 with GELU, cross-entropy on 1,437 handwritten digits, SGD with momentum 0.9. The full Hessian was computed in double precision and diagonalized at eleven training steps. Script: tools/tutorial-dl/experiments/e4_hessian.py. The figure stores 107 of the eigenvalues per step and interpolates the others.`, R`64-20-20-10 的 GELU 网络，在 1,437 张手写数字上用交叉熵训练，动量 0.9 的 SGD。在十一个训练时刻用双精度算出完整 Hessian 并对角化。脚本：tools/tutorial-dl/experiments/e4_hessian.py。图中每个时刻存了 107 个特征值，其余用插值补上。`],
  recall: [
    { q: [R`Describe the Hessian of a trained network in one sentence.`, R`用一句话描述训练好的网络的 Hessian。`],
      a: [R`A few large positive eigenvalues, a very large number close to zero, and almost no clearly negative ones.`, R`少数几个大的正特征值，极多接近零的特征值，几乎没有明显为负的。`] },
    { q: [R`You are told that a network is at a point with zero gradient. How would you tell a minimum from a saddle, if you can only afford gradients?`, R`网络停在梯度为零的点。如果只算得起梯度，怎么区分极小点和鞍点？`],
      a: [R`Compute products \(Hv\) from gradients and run power iteration on \(H-cI\) with a large \(c\) to find the smallest eigenvalue. If it is negative, the point is a saddle.`, R`用梯度算出乘积 \(Hv\)，对 \(H-cI\)（\(c\) 取大）做幂迭代，求出最小特征值；若为负，就是鞍点。`] }
  ],
  read: [
    { who: 'Ghorbani, Krishnan and Xiao', yr: '2019', t: 'An Investigation into Neural Net Optimization via Hessian Eigenvalue Density', id: '1901.10159', why: [R`Measures the whole spectrum of ImageNet networks and shows what batch norm does to the outliers.`, R`测出 ImageNet 规模网络的整个谱，并说明 BN 对那些离群特征值做了什么。`] },
    { who: 'Gur-Ari, Roberts and Dyer', yr: '2018', t: 'Gradient Descent Happens in a Tiny Subspace', id: '1812.04754', why: [R`The gradient lives in the steep directions. Short and clear.`, R`梯度活在陡的方向里；短小清楚。`] },
    { who: 'Dauphin et al.', yr: '2014', t: 'Identifying and attacking the saddle point problem in high-dimensional non-convex optimization', id: '1406.2572', why: [R`The paper that moved the worry from local minima to saddles.`, R`让大家的担心从局部极小转向鞍点的那篇论文。`] }
  ],
  overlap: { text: R`Eigenvalues of the Hessian and types of stationary points are examinable (Module 02, section 2.3).`, go: ['trailhead', 'conditioning'] }
});

/* ---------------------------------------------------------------- 14 */
TWO.push({
  id: 'edge', part: 'view', vis: 'edge', depth: 0.87, minutes: 4,
  title: 'Training lives at the edge of stability',
  kicker: 'Part 1 said: keep the step below \\(2/\\lambda_{\\max}\\). A deep network turns this around. It gets sharper until the rule is exactly met.',
  formula: R`\lambda_{\max}\big(H(\theta_t)\big)\;\longrightarrow\;\frac{2}{\eta}`,
  credit: 'Cohen, Kaur, Li, Kolter and Talwalkar, 2021',
  say: R`This may be the most surprising measurement in the field. We train a network with plain gradient descent on the full data, so there is no noise at all. The upper chart is the loss. The lower one is the largest curvature, which people call sharpness. The dashed line is the limit from part 1, two divided by the step size. Above it, gradient descent on a quadratic would blow up.`,
  beats: [
    { t: R`The network sharpens, all the way to the limit`,
      do: (ui, fig) => fig.show(0.2),
      say: R`At first the loss goes down smoothly and the curvature slowly rises. The network moves into narrower and narrower parts of the valley. Then it reaches the limit. By everything we learned in part 1, it should now diverge. Instead the curvature stops at the line and stays there. The loss starts to jump up and down, but over longer times it still falls.` },
    { t: R`A smaller step: a higher limit`,
      do: (ui, fig) => fig.show(0.1),
      say: R`Take half the step size. The limit is twice as high, and the network climbs to the new one. It simply takes longer. So how sharp the solution becomes is decided by the step size at least as much as by the landscape.` },
    { t: R`Halve the step twice in one run`,
      do: (ui, fig) => fig.show('stair'),
      say: R`And here is the proof, in one single run. Each time I halve the step size, the limit doubles, and the sharpness follows it up the stairs. In part 1 we chose the step to fit the curvature. In a deep network the curvature adapts to the step.` }
  ],
  idea: [
    [R`Two phases. In the first, the sharpness is below \(2/\eta\), and gradient descent behaves as in part 1: every step lowers the loss. During this phase the sharpness tends to rise, which is called progressive sharpening. In the second phase it hovers at \(2/\eta\). The loss is no longer monotone, but it keeps falling on average.`,
     R`两个阶段：第一阶段锐度低于 \(2/\eta\)，梯度下降的表现和第一部分一样，每一步都让损失下降；这期间锐度往往不断上升，称为“渐进锐化”。第二阶段锐度停在 \(2/\eta\) 附近徘徊，损失不再单调，但平均来看仍在下降。`],
    [R`Why it does not blow up. When the sharpness exceeds the limit, the iterate starts to oscillate across the steepest valley, and the oscillation grows. But the loss is not a quadratic. Far out on the walls the third derivative matters, and there the gradient has a component that points towards flatter ground. So growing oscillation pushes the network back to a place where the sharpness is just below the limit. The system regulates itself, like a thermostat.`,
     R`为什么不爆炸：锐度超过上限后，迭代点开始在最陡的方向上来回振荡，幅度越来越大。但损失不是二次函数，离谷底远了三阶导数就起作用，那里的梯度有一个分量指向更平的地方。于是振荡越大，网络越会被推回锐度略低于上限的位置。整个系统像恒温器一样自我调节。`],
    [R`What follows for practice. A larger learning rate does not only save time. It keeps the network out of sharp regions, because it cannot stay where \(\lambda_{\max}>2/\eta\). This is one reason why training with a large step first and a small step later works well. It also explains why a loss curve that goes up now and then is normal and no reason to panic.`,
     R`对实践的意义：大学习率不只是省时间，它还让网络远离尖锐的区域，因为在 \(\lambda_{\max}>2/\eta\) 的地方根本待不住。这是“先大步、后小步”效果好的原因之一。它也说明损失曲线偶尔上升很正常，不必惊慌。`],
    [R`Beyond full-batch gradient descent. Adam reaches an edge of its own, measured in its rescaled coordinates. With mini-batches the sharpness settles somewhat below the limit, depending on the batch size. In 2026 the effect was measured during the training of language models with up to seven billion weights.`,
     R`不只是全批量梯度下降：Adam 也有自己的稳定性边缘，要在它缩放后的坐标里测量；用小批量时，锐度会停在上限以下，低多少取决于批量大小。2026 年，人们在多达七十亿参数的语言模型训练中也测到了这一现象。`]
  ],
  formulas: [
    [R`x_{t+1}=(1-\eta\lambda)\,x_t:\qquad \eta\lambda>2\;\Rightarrow\;|x_t|\text{ grows}`,
     R`The rule from part 1. It holds exactly for a quadratic, and only locally for a network.`, R`第一部分的规则：对二次函数严格成立，对网络只在局部成立。`]
  ],
  example: {
    title: 'Reading the figure',
    en: R`With \(\eta=0.2\) the limit is \(2/0.2=10\). The sharpness starts at 4.6, crosses 10 after about 1,200 steps and then averages 10.4. With \(\eta=0.1\) the limit is 20, and the network needs more than 4,000 steps to get there.`,
    zh: R`\(\eta=0.2\) 时上限为 \(2/0.2=10\)。锐度从 4.6 开始，约 1,200 步后越过 10，之后平均为 10.4。\(\eta=0.1\) 时上限为 20，网络用了 4,000 多步才到达。`
  },
  traps: [
    [R`Do not conclude that sharp is bad and flat is good. This slide is about what the optimizer can hold on to. Whether flat solutions generalize better is the question of the next one.`, R`不要由此得出“尖锐就坏、平坦就好”：这一页讲的是优化器待得住哪里；平坦的解是否泛化更好，是下一页的问题。`],
    [R`The classical advice “choose \(\eta<2/L\)” is not wrong. It just cannot be applied in advance, because \(L\) is a result of training and not a constant of the problem.`, R`“取 \(\eta<2/L\)”这条经典建议并没有错，只是没法事先使用，因为 \(L\) 是训练的结果，而不是问题自带的常数。`]
  ],
  open: [
    [R`Settled: the effect itself, for many architectures, losses and optimizers. The self-regulation is understood for the moment when one direction becomes unstable.`, R`已有定论：现象本身，在多种架构、损失和优化器上都成立；当只有一个方向变得不稳定时，自我调节的机制已经弄清楚。`],
    [R`Open: why networks sharpen in the first place. A theory called central flows (2024) describes the averaged motion at the edge very accurately, but it takes the sharpening as given.`, R`尚无定论：网络一开始为什么会不断变陡。2024 年提出的 central flows 理论能很准确地描述边缘上的平均运动，但它把“变陡”当作给定的事实。`]
  ],
  data: [R`Network 64-40-40-40-10 with tanh (6,290 weights), squared error on 500 handwritten digits, plain full-batch gradient descent. The labels of 30% of the digits were replaced by random ones, so that the network keeps learning for thousands of steps. Sharpness from power iteration on Hessian-vector products every 10 steps. Script: tools/tutorial-dl/experiments/e5_edge.py.`, R`64-40-40-40-10 的 tanh 网络（6,290 个权重），500 张手写数字，平方误差，普通全批量梯度下降。其中 30% 的标签换成了随机标签，好让网络在几千步内一直有东西可学。锐度每 10 步用 Hessian-向量乘积做幂迭代得到。脚本：tools/tutorial-dl/experiments/e5_edge.py。`],
  recall: [
    { q: [R`What happens to the sharpness if you halve the learning rate in the middle of training?`, R`训练中途把学习率减半，锐度会怎样？`],
      a: [R`The limit \(2/\eta\) doubles, and the sharpness starts to rise again until it reaches the new limit, provided that the loss is still falling.`, R`上限 \(2/\eta\) 加倍，只要损失还在下降，锐度就会重新上升，直到新的上限。`] },
    { q: [R`Why does gradient descent not diverge at the edge, although the rule for quadratics says so?`, R`按二次函数的规则应当发散，为什么在边缘上梯度下降不发散？`],
      a: [R`Because the loss is not quadratic. Large oscillations across the steep direction create a push towards flatter regions, which lowers the sharpness below the limit again.`, R`因为损失不是二次函数。沿陡方向的大幅振荡会产生一个推向平坦区域的力，使锐度重新回到上限以下。`] }
  ],
  read: [
    { who: 'Cohen et al.', yr: '2021', t: 'Gradient Descent on Neural Networks Typically Occurs at the Edge of Stability', id: '2103.00065', why: [R`Look at the figures first. They make the case on their own.`, R`先看图，图本身就足以说服人。`] },
    { who: 'Damian, Nichani and Lee', yr: '2022', t: 'Self-Stabilization: The Implicit Bias of Gradient Descent at the Edge of Stability', id: '2209.15594', why: [R`The thermostat, derived from the third derivative.`, R`用三阶导数推出“恒温器”。`] },
    { who: 'Cohen et al.', yr: '2024', t: 'Understanding Optimization in Deep Learning with Central Flows', id: '2410.24206', why: [R`The averaged motion at the edge, also for RMSProp.`, R`边缘上的平均运动，也包括 RMSProp。`] }
  ],
  overlap: { text: R`The step limit for gradient descent is examinable (Module 02, section 2.3).`, go: ['gd'] }
});

/* ---------------------------------------------------------------- 15 */
TWO.push({
  id: 'sam', part: 'view', vis: 'sam', depth: 0.84, minutes: 3,
  title: 'Flat valleys forgive',
  kicker: 'New data shift the landscape a little. In a wide valley that hardly matters. In a narrow one it can cost everything.',
  formula: R`\min_\theta\;\max_{\lVert\epsilon\rVert\le\rho}\,L(\theta+\epsilon)`,
  credit: 'Hochreiter and Schmidhuber, 1997. Sharpness-aware minimization: Foret et al., 2020',
  say: R`Can we improve the landscape, or at least look for the better parts of it? This loss has two minima. One is narrow and deep. The other is wide and a little higher. On the training data the narrow one wins.`,
  beats: [
    { t: R`Shift the loss a little`,
      do: (ui, fig) => { fig.reset(); fig.shift(0.3); },
      say: R`New data are a different sample from the same source, so the test loss is almost the same function, only slightly moved. At the wide minimum the test loss is almost as good as before. At the narrow one we are suddenly standing on the wall.` },
    { t: R`Ask for the worst loss nearby`,
      do: (ui, fig) => { fig.shift(0); fig.rho(0.3); },
      say: R`Sharpness-aware minimization, SAM for short, uses this idea during training. Before every step it goes a short distance uphill, looks at the slope there, and takes that slope for the real step. In effect it descends on the upper curve, the worst loss within a small radius. In that landscape the narrow minimum has almost disappeared.` }
  ],
  idea: [
    [R`The argument for flat minima. The test loss is not exactly the training loss. If we model the difference as a small shift, the loss after the shift is about \(L(\theta^\ast)+\tfrac12\,d^\top Hd\). A large curvature turns a small shift into a large loss. A flat minimum also needs fewer digits to describe its weights, which was the original argument in 1997.`,
     R`支持平坦极小的理由：测试损失并不等于训练损失。把两者的差别看成一个小位移 \(d\)，位移后的损失约为 \(L(\theta^\ast)+\tfrac12d^\top Hd\)，曲率大时，小位移就会变成大损失。平坦的极小点还意味着描述权重需要的位数更少，这是 1997 年最初的论证。`],
    [R`How SAM works. The worst point inside a small ball is approximately one step along the normalized gradient, \(\epsilon^\ast=\rho\,\nabla L/\lVert\nabla L\rVert\). SAM computes the gradient at \(\theta+\epsilon^\ast\) and uses it to update \(\theta\). That takes two gradients per step, so training costs about twice as much. On image classification it has improved the test accuracy reliably, and it helps with noisy labels.`,
     R`SAM 怎么做：小球内最坏的点近似就是沿归一化梯度走一步，\(\epsilon^\ast=\rho\,\nabla L/\lVert\nabla L\rVert\)。SAM 在 \(\theta+\epsilon^\ast\) 处算梯度，再用它更新 \(\theta\)。每步要算两次梯度，训练成本约翻倍。在图像分类上它能稳定提高测试准确率，对带噪标签也有帮助。`],
    [R`The objection. In a ReLU network we can multiply one layer by ten and divide the next by ten. The function stays the same, and so does its test error, but the curvature changes completely. So curvature by itself cannot be the cause of good generalization. Fair measures of flatness have to be corrected for the size of the weights. With this correction the link becomes better, but it is not a law.`,
     R`反对意见：在 ReLU 网络里，把某一层乘以十、下一层除以十，函数不变，测试误差也不变，曲率却完全变了。所以单凭曲率不可能是泛化好的原因。公平的平坦度量必须对权重的大小做修正；修正之后两者的联系更好，但仍不是定律。`],
    [R`Other roads to flat ground. The last slide showed one: a large step cannot stay where the curvature exceeds \(2/\eta\). Small batches add noise that shakes the weights out of narrow pits. Averaging the weights over the last part of training moves them to the middle of a valley. Skip connections and normalization make the whole landscape flatter to begin with.`,
     R`走向平坦的其他途径：上一页就有一条——步子大，就待不住曲率超过 \(2/\eta\) 的地方；小批量的噪声会把权重从窄坑里晃出来；对训练后期的权重取平均，会落到山谷中间；跳连和归一化则让整片地形从一开始就更平。`]
  ],
  formulas: [
    [R`\epsilon^\ast=\rho\,\frac{\nabla L(\theta)}{\lVert\nabla L(\theta)\rVert},\qquad \theta\leftarrow\theta-\eta\,\nabla L(\theta+\epsilon^\ast)`,
     R`One step of SAM: up by \(\rho\), then down with the slope found there. A usual value is \(\rho=0.05\).`,
     R`SAM 的一步：先上坡 \(\rho\)，再用那里的坡度下坡。常用 \(\rho=0.05\)。`]
  ],
  traps: [
    [R`The drawing has one dimension and exaggerates. In a real network most directions are flat anyway, and “sharp” refers to a handful of them.`, R`这张图只有一维，而且做了夸张。真实网络里大多数方向本来就是平的，“尖锐”只涉及少数几个方向。`],
    [R`Plain SAM is not used to pretrain large language models. Doubling the cost of a step is hard to justify there.`, R`大语言模型的预训练并不用原版 SAM：每一步成本翻倍，在那里很难划算。`]
  ],
  open: [
    [R`Settled: SAM improves image classifiers at twice the cost, and naive flatness depends on how the network is written.`, R`已有定论：SAM 能以两倍成本改进图像分类器；朴素的平坦度依赖于网络的写法。`],
    [R`Open: whether SAM works because it finds flat minima or for another reason, and which measure of flatness predicts generalization best.`, R`尚无定论：SAM 有效到底是因为找到了平坦的极小点，还是别的原因；哪种平坦度最能预测泛化。`]
  ],
  data: [R`An invented one-dimensional loss, computed in the page. It illustrates the argument and is not a measurement.`, R`页面里现算的一维假想损失，用来说明论点，不是测量结果。`],
  recall: [
    { q: [R`What does SAM compute in one step, and what does it cost?`, R`SAM 一步要算什么，代价是多少？`],
      a: [R`The gradient at the current weights, a small step uphill, the gradient there, and the update with that second gradient. Two gradients per step, so about twice the cost.`, R`先算当前权重处的梯度，往上坡走一小步，在那里再算一次梯度，并用第二次的梯度更新。每步两次梯度，成本约翻倍。`] },
    { q: [R`Give the counterexample against “flat minima generalize better”.`, R`给出反对“平坦极小泛化更好”的反例。`],
      a: [R`Scale one ReLU layer up and the next one down by the same factor. The function is unchanged, but the minimum becomes as sharp as you like.`, R`把一层 ReLU 的权重放大、下一层按同样倍数缩小，函数不变，但极小点可以变得任意尖锐。`] }
  ],
  read: [
    { who: 'Foret, Kleiner, Mobahi and Neyshabur', yr: '2020', t: 'Sharpness-Aware Minimization for Efficiently Improving Generalization', id: '2010.01412', why: [R`The method and the first strong results.`, R`方法本身和最初的有力结果。`] },
    { who: 'Dinh, Pascanu, Bengio and Bengio', yr: '2017', t: 'Sharp Minima Can Generalize For Deep Nets', id: '1703.04933', why: [R`The counterexample. Read it right after the SAM paper.`, R`那个反例；读完 SAM 接着读它。`] }
  ]
});
