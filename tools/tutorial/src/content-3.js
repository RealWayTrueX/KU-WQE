/* Deck content, part 3 of 3: slides 13 to 18. */

/* ---------------------------------------------------------------- 13 */
DECK.slides.push({
  id: 'nonconvex', part: 'beyond', vis: 'nonconvex', minutes: 3,
  title: 'Across the divide',
  kicker: 'Stack nonlinear layers and the single bowl breaks into many valleys, saddles and plateaus. The tools stay the same; the guarantee goes.',
  formula: R`\nabla f(\theta)=0\;\;\not\Rightarrow\;\;\theta\text{ is a global minimum}`,
  exam: 'AI notes Module 02 (section 2.3, stationary points and saddle points), Module 06 (weight initialization and symmetry breaking), Module 08 (k-means local minima).',
  say: R`This is the loss surface of nothing in particular, but it has the features of a neural network's: several valleys of different depth, with passes between them. Click anywhere to release a walker. Each one runs plain gradient descent, each one stops where the gradient is zero, and they do not agree on where that is. Everything from here to GPT happens on terrain like this.`,
  idea: [
    [R`Why a neural network's loss is non-convex. Swap two hidden units, together with their incoming and outgoing weights, and the network computes exactly the same function. So every minimum has many mirror images with the same loss. If the loss were convex, every point on the segment between two such minima would also be a minimum; in general that averaged network is much worse. Hence the loss cannot be convex.`,
     R`为什么神经网络的损失非凸：把两个隐藏单元连同它们的输入、输出权重一起交换，网络计算的函数完全不变，所以每个极小点都有许多损失相同的“镜像”。如果损失是凸的，两个镜像极小点连线上的所有点也都得是极小点；而一般来说“取平均后的网络”要差得多。所以损失不可能是凸的。`],
    [R`Stationary points come in three kinds, told apart by the Hessian: all eigenvalues positive is a local minimum, all negative a local maximum, mixed signs a saddle point. In high dimensions saddles vastly outnumber minima, since a minimum needs every one of millions of directions to curve upward. Gradient methods slow down on the flat region around a saddle.`,
     R`驻点有三种，用 Hessian 区分：特征值全正是局部极小，全负是局部极大，有正有负是鞍点。高维空间里鞍点远多于极小点——极小点要求上百万个方向全都向上弯。梯度方法在鞍点附近的平坦区域会变慢。`],
    [R`What survives the crossing. With a step size below \(2/L\), gradient descent still decreases the loss at every step, and the gradient norm still goes to zero. What is lost is the last line of the convex story: a zero gradient no longer certifies the global minimum. The result now depends on the starting point, the step size and the noise.`,
     R`过了分水岭还剩什么：步长小于 \(2/L\) 时，梯度下降仍然每步都让损失下降，梯度范数仍然趋于零。丢掉的是凸情形的最后一句话——梯度为零不再保证是全局最小。结果现在取决于起点、步长和噪声。`],
    [R`Why it works anyway. Modern networks have far more parameters than training examples, so there are many settings that fit the data, and experiments suggest that most local minima reached in practice have loss close to the best. Good initialization, the noise of SGD and the architectural tricks two slides ahead do the rest. This is an empirical finding, not a theorem.`,
     R`为什么仍然有效：现代网络的参数远多于训练样本，能拟合数据的参数配置很多；实验表明，实际到达的局部极小点，损失大多接近最好的水平。好的初始化、SGD 的噪声，加上后面两页要讲的结构技巧，补齐了剩下的部分。这是经验结论，不是定理。`]
  ],
  formulas: [
    [R`H\succ0:\ \text{local minimum}\qquad H\prec0:\ \text{local maximum}\qquad H\text{ indefinite}:\ \text{saddle}`,
     R`Second-order classification of a stationary point.`, R`驻点的二阶分类。`],
    [R`\min_{0\le t<k}\lVert\nabla f(\theta_t)\rVert^2\;\le\;\frac{2L\,\big(f(\theta_0)-f^\star\big)}{k}`,
     R`What gradient descent with \(\eta=1/L\) still guarantees without convexity: an approximately stationary point.`,
     R`没有凸性时，\(\eta=1/L\) 的梯度下降仍能保证的事：找到一个近似驻点。`]
  ],
  example: {
    title: R`A double well: \(f(x)=x^4-2x^2\)`,
    en: R`\(f'(x)=4x^3-4x\) vanishes at \(x=-1,\,0,\,1\). Since \(f''(x)=12x^2-4\), the point \(x=0\) is a local maximum and \(x=\pm1\) are minima with \(f=-1\). Gradient descent from \(x_0=0.5\) ends at \(+1\); from \(x_0=-0.5\) it ends at \(-1\); started exactly at \(0\) it never moves. In two dimensions \(f(x,y)=x^2-y^2\) has \(H=\operatorname{diag}(2,-2)\) at the origin: a saddle.`,
    zh: R`\(x=0\) 是局部极大，\(x=\pm1\) 是两个极小。从 0.5 出发到 +1，从 −0.5 出发到 −1，恰好从 0 出发则一步都不动。二维的 \(x^2-y^2\) 在原点 Hessian 为 \(\operatorname{diag}(2,-2)\)，是鞍点。`
  },
  traps: [
    [R`Never initialize all weights of a layer to the same value. Identical hidden units receive identical gradients and stay identical: the symmetry is never broken.`,
     R`同一层的权重绝不能初始化成相同的值：相同的隐藏单元收到相同的梯度，永远保持相同，对称性打不破。`],
    [R`Non-convex does not mean gradient methods are useless. It means their result is a stationary point whose quality has to be checked empirically.`,
     R`非凸不代表梯度方法没用，只代表它给出的是一个驻点，质量要靠实验来检验。`]
  ],
  quiz: [
    { type: 'mc', q: R`At a stationary point the Hessian has eigenvalues \(3,\,-1,\,2\). What kind of point is it?`,
      options: ['Local minimum', 'Local maximum', 'Saddle point', 'Global minimum'], answer: 2,
      why: [R`Mixed signs: the function curves up in two directions and down in one. That is a saddle.`, R`特征值有正有负：两个方向向上弯、一个方向向下弯，是鞍点。`] },
    { type: 'mc', q: R`Which argument shows that the loss of a network with hidden units is not convex in its weights?`,
      options: ['The loss function is cross-entropy', 'Permuting hidden units gives different weight vectors with the same loss, and their average is generally worse', 'The network has more weights than examples', 'ReLU is not differentiable at zero'], answer: 1,
      why: [R`A convex function that takes its minimum value at two points takes it on the whole segment between them. The average of two permuted networks does not, in general, have minimal loss.`,
            R`凸函数若在两点取到最小值，则在两点连线上处处取到最小值；而两个置换网络取平均后，损失一般并不最小。`] },
    { type: 'num', q: R`\(f(x)=x^4-2x^2\), start at \(x_0=0.5\), \(\eta=0.1\). What is \(x_1\) after one gradient step?`, answer: 0.65, tol: 0.006,
      why: [R`\(f'(0.5)=4(0.125)-4(0.5)=-1.5\), so \(x_1=0.5+0.15=0.65\). The iterates continue to the minimum at \(x=1\).`, R`\(f'(0.5)=-1.5\)，所以 \(x_1=0.65\)，之后继续走向 \(x=1\) 处的极小点。`] },
    { type: 'tf', q: R`True or false: on a smooth non-convex function, gradient descent with a small enough step size still decreases the function value at every step.`, answer: true,
      why: [R`True. The descent inequality only needs a Lipschitz gradient. What fails without convexity is the conclusion that the limit is a global minimum.`,
            R`对。下降不等式只需要梯度 Lipschitz；没有凸性时失效的是“极限点是全局最小”这个结论。`] }
  ]
});

/* ---------------------------------------------------------------- 14 */
DECK.slides.push({
  id: 'anneal', part: 'beyond', vis: 'anneal', minutes: 3,
  title: 'No gradient? Sometimes accept a worse step',
  kicker: 'Hill climbing stops in the first dip it finds. Simulated annealing starts hot and wanders, then cools into a deep valley.',
  formula: R`P(\text{accept})=\min\!\big(1,\;e^{-\Delta E/T}\big)`,
  credit: 'Metropolis 1953, Kirkpatrick, Gelatt and Vecchi 1983',
  exam: 'AI notes Module 02 (section 2.2, hill climbing, random restarts, beam search, genetic algorithms and the annealing acceptance rule; worked example 2.1).',
  say: R`Some problems have no gradient to follow: the states are discrete, or the objective is a black box. Local search tries a random neighbour and keeps it if it is better. Set the temperature to zero and that is hill climbing: it stops in the first dip. Raise the starting temperature and the walker also accepts worse moves, often at first and more and more rarely as it cools. That is how it gets out of the shallow valleys. It is a different answer to non-convexity from the one deep learning chose, and it is in the syllabus.`,
  idea: [
    [R`Local search keeps one current state and moves to neighbours. Hill climbing accepts only improvements and stops when there are none, which may be a local optimum, a ridge or a plateau. Random restarts fix this by brute force: if one run succeeds with probability \(p\), the expected number of runs is \(1/p\). Local beam search keeps \(k\) states, and genetic algorithms recombine them.`,
     R`局部搜索只保留一个当前状态，在邻居间移动。爬山法只接受变好的移动，没有更好的邻居就停——可能停在局部最优、山脊或平台上。随机重启用蛮力解决：单次成功概率为 \(p\) 时，期望需要 \(1/p\) 次。局部束搜索同时保留 \(k\) 个状态，遗传算法再对它们做重组。`],
    [R`Simulated annealing accepts every improving move and accepts a worsening move with probability \(e^{-\Delta E/T}\), where \(\Delta E>0\) is how much worse the neighbour is and \(T\) is the temperature. Small deteriorations are accepted often, large ones rarely. The temperature is lowered step by step according to a cooling schedule.`,
     R`模拟退火：变好的移动一律接受；变差的移动以概率 \(e^{-\Delta E/T}\) 接受，其中 \(\Delta E>0\) 是变差的幅度，\(T\) 是温度。小幅变差常被接受，大幅变差很少被接受。温度按冷却计划逐步降低。`],
    [R`The two limits explain the behaviour. As \(T\to\infty\) every move is accepted: a random walk that explores everything and settles nowhere. As \(T\to0\) no worsening move is accepted: hill climbing. Annealing moves gradually from the first regime to the second, from exploration to exploitation.`,
     R`两个极限解释了它的行为：\(T\to\infty\) 时什么移动都接受，是随机游走，到处探索但哪也不停；\(T\to0\) 时变差的移动一概不接受，就是爬山法。退火从前者逐渐过渡到后者，即从探索过渡到利用。`],
    [R`What is guaranteed. If the temperature is lowered slowly enough, the probability of ending in a global optimum tends to one, but the schedules that guarantee this are far too slow to use. In practice geometric cooling \(T\leftarrow\alpha T\) with \(\alpha\) just below one is common, and the method is a heuristic for travelling-salesman tours, chip placement and timetabling.`,
     R`理论保证：只要降温足够慢，最终落在全局最优的概率趋于 1；但能保证这一点的降温计划慢到没法用。实践中常用几何降温 \(T\leftarrow\alpha T\)（\(\alpha\) 略小于 1），作为旅行商、芯片布局、排课排考等问题的启发式方法。`],
    [R`The link to the rest of the talk. Annealing and SGD both use randomness to avoid being trapped, and the learning rate of SGD plays a role similar to a temperature. The difference is that SGD's noise is centred on the true downhill direction, which is why it scales to billions of dimensions where blind proposals would not.`,
     R`和整场报告的联系：退火和 SGD 都用随机性来避免被困住，SGD 的学习率扮演着类似温度的角色。区别在于 SGD 的噪声以真实的下降方向为中心，所以它能扩展到几十亿维，而盲目的随机提议做不到。`]
  ],
  formulas: [
    [R`\text{Maximization (AIMA): }\Delta E=\text{value(next)}-\text{value(current)},\quad P=\begin{cases}1,&\Delta E>0\\ e^{\Delta E/T},&\Delta E\le0\end{cases}`,
     R`The textbook writes the rule for maximization, so a worse move has negative \(\Delta E\) and the exponent has no minus sign. For minimization of a cost the exponent is \(-\Delta E/T\). Both say the same thing.`,
     R`教材按“最大化”来写：变差的移动 \(\Delta E<0\)，指数里没有负号；若是最小化代价，指数是 \(-\Delta E/T\)。两种写法说的是同一件事。`],
    [R`T_{k+1}=\alpha\,T_k,\qquad0<\alpha<1`, R`Geometric cooling schedule.`, R`几何降温计划。`],
    [R`\mathbb E[\text{number of restarts}]=\frac1p`, R`Random-restart hill climbing when one run succeeds with probability \(p\).`, R`单次成功概率为 \(p\) 时，随机重启爬山法的期望重启次数。`]
  ],
  example: {
    title: 'The acceptance probability at two temperatures',
    en: R`A neighbour is worse by \(4\). At \(T=10\) it is accepted with probability \(e^{-4/10}=e^{-0.4}\approx0.670\). At \(T=2\) the probability is \(e^{-4/2}=e^{-2}\approx0.135\). The same bad move that is taken two times in three while hot is taken about one time in seven once the system has cooled.`,
    zh: R`邻居差了 4：\(T=10\) 时接受概率约 0.670，\(T=2\) 时约 0.135。同一个“坏”移动，热的时候三次里接受两次，冷下来之后大约七次才接受一次。`
  },
  traps: [
    [R`Check the sign convention before computing. A probability above one means the sign of \(\Delta E\) has been mixed up.`,
     R`计算前先确认符号约定；算出大于 1 的“概率”，就是把 \(\Delta E\) 的符号弄反了。`],
    [R`Annealing is not gradient descent with noise. It needs only the ability to evaluate the objective and to propose a neighbour, which is why it applies to discrete problems.`,
     R`退火不是“带噪声的梯度下降”：它只需要能计算目标值、能提出一个邻居，所以适用于离散问题。`]
  ],
  quiz: [
    { type: 'num', q: R`Minimization. The current cost is \(20\), a proposed neighbour costs \(23\), and \(T=6\). With what probability is the move accepted? Give two decimals.`, answer: 0.61, tol: 0.006,
      why: [R`\(\Delta E=3\), so \(P=e^{-3/6}=e^{-0.5}\approx0.61\).`, R`\(\Delta E=3\)，\(P=e^{-0.5}\approx0.61\)。`] },
    { type: 'mc', q: R`As the temperature approaches zero, simulated annealing behaves like`,
      options: ['a random walk', 'hill climbing', 'breadth-first search', 'gradient descent with momentum'], answer: 1,
      why: [R`With \(T\to0\) the acceptance probability of any worsening move goes to zero, so only improvements are taken.`, R`\(T\to0\) 时，任何变差移动的接受概率都趋于零，只剩下“变好才走”。`] },
    { type: 'num', q: R`Steepest-ascent hill climbing solves a random 8-queens instance with probability about \(0.14\). How many runs does random-restart hill climbing need on average? Round to the nearest integer.`, answer: 7, tol: 0.5,
      why: [R`\(1/p=1/0.14\approx7.1\), so about seven runs.`, R`\(1/p=1/0.14\approx7.1\)，约 7 次。`] },
    { type: 'tf', q: R`True or false: simulated annealing is guaranteed to find the global optimum in polynomial time.`, answer: false,
      why: [R`False. The guarantee holds only in the limit of infinitely slow cooling. With a practical schedule it is a heuristic that often does well.`,
            R`错。保证只在“无限慢降温”的极限下成立；实际的降温计划下，它是一种常常表现不错的启发式方法。`] }
  ]
});

/* ---------------------------------------------------------------- 15 */
DECK.slides.push({
  id: 'backprop', part: 'beyond', vis: 'backprop', minutes: 3,
  title: 'Backpropagation: every slope for the price of two passes',
  kicker: 'The chain rule, applied from the output backwards, reuses every intermediate result.',
  formula: R`\delta^{[l]}=\big(W^{[l+1]\top}\delta^{[l+1]}\big)\odot g'(z^{[l]}),\qquad\frac{\partial\mathcal L}{\partial W^{[l]}}=\delta^{[l]}\,a^{[l-1]\top}`,
  credit: 'Rumelhart, Hinton and Williams, 1986',
  exam: 'AI notes Module 06 (section 6.1, backpropagation formulas, activations, initialization; worked example 6.1 uses the same numbers as this slide).',
  say: R`Deep learning chose gradients over blind search, so it needs the gradient of a function with millions of parameters. Backpropagation delivers it. Run the forward pass and every node stores its value. Run the backward pass and every node receives the derivative of the loss with respect to itself, computed from its successor by one multiplication. Then take the SGD step and watch the loss fall. The whole gradient costs about as much as two forward passes, whatever the number of weights.`,
  idea: [
    [R`A network is a composition of simple functions. The forward pass computes and stores \(z^{[l]}=W^{[l]}a^{[l-1]}+b^{[l]}\) and \(a^{[l]}=g(z^{[l]})\) layer by layer. The backward pass computes \(\delta^{[l]}=\partial\mathcal L/\partial z^{[l]}\) from the last layer to the first, each from the one after it. The gradient of every weight is then a product of two stored quantities.`,
     R`网络是简单函数的复合。前向传播逐层计算并保存 \(z^{[l]}=W^{[l]}a^{[l-1]}+b^{[l]}\) 和 \(a^{[l]}=g(z^{[l]})\)；反向传播从最后一层往前算 \(\delta^{[l]}=\partial\mathcal L/\partial z^{[l]}\)，每一层都由后一层得到。于是每个权重的梯度就是两个已保存量的乘积。`],
    [R`Why backwards. The loss is a single number that depends on millions of weights. Reverse-mode differentiation gets all the partial derivatives in one sweep at a cost of a small constant times the forward pass. Perturbing each weight in turn would need one forward pass per weight.`,
     R`为什么要“反向”：损失是一个数，却依赖上百万个权重。反向模式求导一趟就得到全部偏导，代价是前向传播的一个小常数倍；若逐个扰动权重，每个权重都要一次前向传播。`],
    [R`A convenient cancellation. With a sigmoid output and binary cross-entropy, or a softmax output and cross-entropy, the output error is simply \(\delta^{[L]}=\hat y-y\).`,
     R`一个方便的化简：sigmoid 输出配二元交叉熵，或 softmax 输出配交叉熵时，输出层误差就是 \(\delta^{[L]}=\hat y-y\)。`],
    [R`How depth makes it hard. The backward pass multiplies by \(W^\top\) and by \(g'(z)\) at every layer. If these factors are mostly below one the gradient vanishes; if above one it explodes. The sigmoid's derivative never exceeds \(0.25\), which is why deep sigmoid networks would not train and why ReLU, careful initialization, normalization and skip connections appear on the next slide.`,
     R`深度带来的困难：反向传播每经过一层就乘一次 \(W^\top\) 和 \(g'(z)\)。这些因子大多小于 1 则梯度消失，大于 1 则梯度爆炸。sigmoid 的导数不超过 0.25，这就是深层 sigmoid 网络训练不动的原因，也是下一页出现 ReLU、精心初始化、归一化和跳连的原因。`]
  ],
  formulas: [
    [R`z^{[l]}=W^{[l]}a^{[l-1]}+b^{[l]},\qquad a^{[l]}=g\big(z^{[l]}\big)`, R`Forward pass.`, R`前向传播。`],
    [R`\delta^{[L]}=\frac{\partial\mathcal L}{\partial a^{[L]}}\odot g'\big(z^{[L]}\big),\qquad\frac{\partial\mathcal L}{\partial b^{[l]}}=\delta^{[l]}`,
     R`Output error and bias gradient.`, R`输出层误差与偏置的梯度。`],
    [R`\sigma'(z)=\sigma(z)\big(1-\sigma(z)\big)\le\tfrac14,\qquad\operatorname{ReLU}'(z)=\mathbb 1[z>0]`,
     R`Local derivatives of the two most examined activations.`, R`最常考的两个激活函数的局部导数。`]
  ],
  example: {
    title: 'One neuron per layer, by hand',
    en: R`Input \(x=2\), target \(y=1\), weights \(w_1=0.5,\ b_1=0,\ w_2=1,\ b_2=-1\), ReLU then sigmoid. Forward: \(z_1=1\), \(a_1=1\), \(z_2=0\), \(\hat y=0.5\), \(\mathcal L=-\ln0.5=0.693\). Backward: \(\delta_2=\hat y-y=-0.5\), so \(\partial\mathcal L/\partial w_2=\delta_2a_1=-0.5\) and \(\partial\mathcal L/\partial b_2=-0.5\). Then \(\delta_1=w_2\delta_2\cdot\operatorname{ReLU}'(z_1)=-0.5\), so \(\partial\mathcal L/\partial w_1=\delta_1x=-1\) and \(\partial\mathcal L/\partial b_1=-0.5\). An SGD step with \(\eta=0.2\) gives \(w_1=0.7,\ b_1=0.1,\ w_2=1.1,\ b_2=-0.9\), and the loss drops to \(0.387\).`,
    zh: R`这就是幻灯片上的那张计算图：前向得到损失 0.693，反向依次得到 \(\delta_2=-0.5\)、\(\delta_1=-0.5\) 和四个参数的梯度；用 \(\eta=0.2\) 走一步后损失降到 0.387。`
  },
  traps: [
    [R`Backpropagation is not an optimizer. It computes the gradient; SGD, momentum or Adam decide what to do with it.`,
     R`反向传播不是优化器：它只负责算梯度，拿梯度怎么走是 SGD、动量或 Adam 的事。`],
    [R`A ReLU with negative input passes no gradient at all. A unit whose input stays negative for every example never recovers: the dying ReLU problem.`,
     R`输入为负的 ReLU 不传任何梯度；若一个单元对所有样本的输入都为负，它就再也恢复不了——这就是“ReLU 死亡”问题。`]
  ],
  quiz: [
    { type: 'num', q: R`Sigmoid output with binary cross-entropy: \(\hat y=0.8\), \(y=1\), and the activation feeding the output weight is \(a=3\). What is \(\partial\mathcal L/\partial w\)?`, answer: -0.6, tol: 0.006,
      why: [R`\(\delta=\hat y-y=-0.2\), and the weight gradient is \(\delta\,a=-0.6\).`, R`\(\delta=\hat y-y=-0.2\)，权重梯度为 \(\delta a=-0.6\)。`] },
    { type: 'mc', q: R`In a 10-layer sigmoid network, by at most what factor do the activation derivatives alone scale a gradient that travels through all ten layers?`,
      options: [R`\(0.25\)`, R`\(2.5\)`, R`about \(10^{-6}\)`, R`about \(10^{-3}\)`], answer: 2,
      why: [R`\(0.25^{10}\approx9.5\times10^{-7}\). This is the vanishing-gradient problem.`, R`\(0.25^{10}\approx9.5\times10^{-7}\)，这就是梯度消失。`] },
    { type: 'mc', q: R`Which statement describes backpropagation correctly?`,
      options: ['An optimizer that replaces gradient descent', 'An algorithm that computes the gradient of the loss with respect to all weights', 'A method for choosing the learning rate', 'A regularization technique'], answer: 1,
      why: [R`It is reverse-mode automatic differentiation applied to a network. The update rule is a separate choice.`, R`它是把反向模式自动微分用在网络上；怎么更新参数是另一回事。`] },
    { type: 'num', q: R`A ReLU unit has input \(z=-0.3\) and receives an upstream gradient of \(5\). What gradient does it pass back to \(z\)?`, answer: 0, tol: 0.001,
      why: [R`\(\operatorname{ReLU}'(-0.3)=0\), so the gradient is \(5\cdot0=0\).`, R`\(\operatorname{ReLU}'(-0.3)=0\)，所以传回的梯度是 0。`] }
  ]
});

/* ---------------------------------------------------------------- 16 */
DECK.slides.push({
  id: 'trainable', part: 'beyond', vis: 'schedule', minutes: 2, optional: true,
  title: 'Reshape the landscape instead of fighting it',
  kicker: 'Initialization, normalization, skip connections and a learning-rate schedule turn a hostile loss surface into one that gradient methods can walk.',
  exam: 'AI notes Module 06 (sections 6.1 and 6.2: Xavier and He initialization, dropout, BatchNorm and LayerNorm, ResNet), Module 04 (weight decay and early stopping).',
  say: R`Nobody found a better optimizer for deep networks than noisy gradient descent. What changed is the terrain. Initialization puts the walker somewhere gradients are healthy. Normalization and skip connections smooth the surface and keep gradients flowing through a hundred layers. And the step size is no longer a constant: it warms up, peaks, and decays. Pick the schedules on the right; the last one is what trains GPT.`,
  idea: [
    [R`Initialization. Weights are drawn at random to break symmetry, with a variance chosen so that signals neither die nor blow up from layer to layer: Xavier initialization for tanh and sigmoid, He initialization for ReLU.`,
     R`初始化：权重随机抽取以打破对称，方差的选取让信号逐层传播时既不消失也不爆炸——tanh/sigmoid 用 Xavier，ReLU 用 He。`],
    [R`Normalization. Batch normalization standardizes each channel over the mini-batch and is the norm in convolutional networks; layer normalization standardizes over the features of one example and is the norm in Transformers. Both keep activations in a well-scaled range, which in the language of this talk improves the conditioning of the problem.`,
     R`归一化：BatchNorm 在小批量上对每个通道标准化，是卷积网络的常规做法；LayerNorm 在单个样本的特征上标准化，是 Transformer 的常规做法。两者都把激活值保持在合适的尺度——用这场报告的话说，就是改善了问题的条件数。`],
    [R`Skip connections. A residual block computes \(y=x+\mathcal F(x)\), so \(\partial y/\partial x=I+\partial\mathcal F/\partial x\). The identity term gives the gradient a direct path to early layers. Before ResNet, very deep plain networks had higher training error than shallower ones: a failure of optimization, not overfitting.`,
     R`跳连：残差块计算 \(y=x+\mathcal F(x)\)，于是 \(\partial y/\partial x=I+\partial\mathcal F/\partial x\)，恒等项给梯度留了一条直达前层的通路。ResNet 之前，很深的普通网络训练误差反而比浅的高——那是优化失败，不是过拟合。`],
    [R`Learning-rate schedules. A warm-up phase raises the step size from near zero, because early gradients are large and Adam's variance estimates are still unreliable. A decay phase, often a cosine, lowers it again so that the noise of SGD stops preventing convergence. Gradient clipping caps the norm of an occasional huge gradient.`,
     R`学习率调度：预热阶段把步长从接近零逐渐抬高，因为早期梯度大、Adam 的方差估计还不可靠；衰减阶段（常用余弦）再把它降下来，让 SGD 的噪声不再妨碍收敛。梯度裁剪则给偶尔出现的超大梯度的范数封顶。`],
    [R`Regularization lives inside the optimization. Weight decay shrinks the weights at every step. Dropout trains a random sub-network at every step. Early stopping halts when the validation loss turns upward, and acts as an implicit \(L_2\) penalty.`,
     R`正则化就藏在优化过程里：权重衰减每步都收缩权重；Dropout 每步训练一个随机子网络；早停在验证损失开始回升时停止，相当于隐式的 \(L_2\) 惩罚。`]
  ],
  formulas: [
    [R`\text{Xavier: }\operatorname{Var}(W)=\frac{2}{n_{\text{in}}+n_{\text{out}}},\qquad\text{He: }\operatorname{Var}(W)=\frac{2}{n_{\text{in}}}`,
     R`Variance-preserving initializations.`, R`保持方差的初始化。`],
    [R`\eta_t=\eta_{\min}+\tfrac12\big(\eta_{\max}-\eta_{\min}\big)\Big(1+\cos\frac{\pi t}{T}\Big)`,
     R`Cosine decay from \(\eta_{\max}\) at \(t=0\) to \(\eta_{\min}\) at \(t=T\).`, R`余弦衰减：从 \(t=0\) 的 \(\eta_{\max}\) 降到 \(t=T\) 的 \(\eta_{\min}\)。`],
    [R`g\leftarrow g\cdot\min\!\Big(1,\;\frac{c}{\lVert g\rVert}\Big)`,
     R`Gradient clipping by norm: the direction is kept, the length is capped at \(c\).`, R`按范数裁剪梯度：方向不变，长度不超过 \(c\)。`],
    [R`\theta_{t+1}=(1-\eta\lambda)\,\theta_t-\eta\,\nabla\mathcal L(\theta_t)`, R`Weight decay under plain SGD, equivalent to an \(L_2\) penalty \(\tfrac\lambda2\lVert\theta\rVert^2\).`, R`普通 SGD 下的权重衰减，等价于 \(L_2\) 惩罚 \(\tfrac\lambda2\lVert\theta\rVert^2\)。`]
  ],
  example: {
    title: 'Reading a schedule',
    en: R`Linear warm-up over \(1000\) steps to a peak of \(3\times10^{-4}\): at step \(250\) the learning rate is \(0.25\times3\times10^{-4}=7.5\times10^{-5}\). Cosine decay to zero over \(T\) steps: a quarter of the way through, the rate is \(\tfrac12(1+\cos\tfrac\pi4)\approx0.854\) of the peak; halfway through it is exactly half.`,
    zh: R`线性预热 1000 步到峰值 \(3\times10^{-4}\)：第 250 步时是 \(7.5\times10^{-5}\)。余弦衰减走完四分之一时还剩峰值的 85.4%，走到一半时正好剩一半。`
  },
  traps: [
    [R`Batch normalization behaves differently at test time: it uses running averages instead of batch statistics. Layer normalization is the same in training and testing.`,
     R`BatchNorm 在测试时行为不同：用的是滑动平均而不是当前批的统计量；LayerNorm 训练和测试完全一样。`],
    [R`If a deeper network has higher training error, the cause is optimization, not overfitting. Overfitting shows as low training error and high validation error.`,
     R`更深的网络训练误差反而更高，原因是优化问题而不是过拟合；过拟合的表现是训练误差低而验证误差高。`]
  ],
  quiz: [
    { type: 'num', q: R`He initialization for a ReLU layer with \(n_{\text{in}}=200\) inputs: what standard deviation should the weights have?`, answer: 0.1, tol: 0.002,
      why: [R`\(\sqrt{2/200}=\sqrt{0.01}=0.1\).`, R`\(\sqrt{2/200}=0.1\)。`] },
    { type: 'mc', q: R`A linear warm-up reaches \(3\times10^{-4}\) at step \(1000\). What is the learning rate at step \(250\)?`,
      options: [R`\(3\times10^{-4}\)`, R`\(1.5\times10^{-4}\)`, R`\(7.5\times10^{-5}\)`, R`\(1.2\times10^{-3}\)`], answer: 2,
      why: [R`A quarter of the way up a straight line: \(0.25\times3\times10^{-4}\).`, R`直线走了四分之一：\(0.25\times3\times10^{-4}\)。`] },
    { type: 'mc', q: R`A 56-layer plain network has higher training error than a 20-layer one. What is the most likely cause, and the standard fix?`,
      options: ['Overfitting; add dropout', 'An optimization difficulty; add residual connections', 'Too little data; collect more', 'Too large a batch size; reduce it'], answer: 1,
      why: [R`Overfitting cannot raise the training error. This degradation is an optimization failure, and identity skip connections were introduced to remove it.`,
            R`过拟合不会让训练误差升高。这种“退化”是优化失败，恒等跳连就是为消除它而提出的。`] },
    { type: 'mc', q: R`A gradient of norm \(8\) is clipped at threshold \(1\). What happens to it?`,
      options: ['Each component is set to 1', 'It is scaled by 1/8, keeping its direction', 'It is discarded', 'Only its largest component is kept'], answer: 1,
      why: [R`Clipping by norm rescales the whole vector to length \(1\). The direction of the step is preserved.`, R`按范数裁剪是把整个向量缩放到长度 1，方向不变。`] }
  ]
});

/* ---------------------------------------------------------------- 17 */
DECK.slides.push({
  id: 'gpt', part: 'beyond', vis: 'gpt', minutes: 3,
  title: 'GPT: the same loop at the scale of the internet',
  kicker: 'Predict the next token, measure the surprise, backpropagate, take an AdamW step. Repeat.',
  formula: R`\mathcal L(\theta)=-\frac1T\sum_{t=1}^{T}\log p_\theta\big(x_t\mid x_{<t}\big)`,
  credit: 'Transformer 2017, GPT 2018, GPT-3 2020',
  exam: 'AI notes Module 09 (Transformers, decoding and perplexity, LoRA, scaling laws), Module 05 (softmax and cross-entropy gradient).',
  say: R`Here is the end of the trail. A large language model is trained by exactly the loop we have been building: a mini-batch of text goes in, the model assigns a probability to every possible next token, cross-entropy measures how surprised it was, backpropagation returns the gradient, and AdamW takes a step under a warm-up and cosine schedule. The box on the right runs that loop on a toy model with twenty-two characters. GPT-3 ran it on a hundred and seventy-five billion parameters. Nothing in the loop is new; the scale is.`,
  idea: [
    [R`The objective is maximum likelihood again. A language model factorizes the probability of a text into next-token predictions, and training minimizes the average negative log-probability of the token that actually came next. That is the cross-entropy of slide two with the vocabulary as the set of classes. Its exponential is the perplexity.`,
     R`目标仍然是最大似然：语言模型把一段文本的概率分解为逐个“下一个 token”的预测，训练就是最小化真实下一个 token 的平均负对数概率——正是第二页的交叉熵，只不过类别集合是整个词表。它取指数就是困惑度（perplexity）。`],
    [R`The model is a Transformer, a deep non-convex network, so we are far past the divide. Every tool from the last slides is in use: backpropagation for the gradient, mini-batches for scale, Adam with decoupled weight decay, warm-up and cosine decay, gradient clipping, layer normalization and residual connections in every block.`,
     R`模型是 Transformer——一个深层非凸网络，早已越过分水岭。前面几页的工具全部在用：反向传播求梯度、小批量应对规模、带解耦权重衰减的 Adam、预热加余弦衰减、梯度裁剪，以及每个模块里的 LayerNorm 和残差连接。`],
    [R`The numbers for GPT-3, as reported in its paper (Brown et al., 2020): 175 billion parameters in 96 layers, trained on about 300 billion tokens, with Adam (\(\beta_1=0.9\), \(\beta_2=0.95\)), gradient clipping at \(1.0\), a linear warm-up followed by cosine decay, and weight decay \(0.1\).`,
     R`GPT-3 论文（Brown 等，2020）给出的数字：96 层、1750 亿参数，训练约 3000 亿 token；优化器是 Adam（\(\beta_1=0.9,\ \beta_2=0.95\)），梯度裁剪阈值 1.0，线性预热后接余弦衰减，权重衰减 0.1。`],
    [R`Where convexity still shows up. Given the features of the last layer, the loss is a convex function of the output logits: the final layer is a softmax regression. And fine-tuning with LoRA freezes the trained weights \(W\) and optimizes only a low-rank update \(BA\), which shrinks the search space by orders of magnitude.`,
     R`凸性还在哪里露面：给定最后一层的特征，损失对输出 logits 是凸函数——最后一层就是一个 softmax 回归。用 LoRA 微调时冻结训练好的 \(W\)，只优化一个低秩增量 \(BA\)，搜索空间缩小好几个数量级。`]
  ],
  formulas: [
    [R`\text{perplexity}=\exp\big(\mathcal L\big)`, R`With the loss in nats per token. A model that guesses uniformly over a vocabulary of size \(V\) has loss \(\ln V\) and perplexity \(V\).`,
     R`损失以“每 token 的奈特数”计。对大小为 \(V\) 的词表均匀乱猜的模型，损失为 \(\ln V\)、困惑度为 \(V\)。`],
    [R`\frac{\partial\mathcal L}{\partial z_k}=p_k-y_k`, R`Gradient at the output logits: predicted distribution minus the one-hot target.`, R`输出 logits 处的梯度：预测分布减去 one-hot 目标。`],
    [R`W'=W+BA,\qquad B\in\mathbb R^{d\times r},\;A\in\mathbb R^{r\times k},\qquad\text{trainable parameters}=r\,(d+k)`,
     R`LoRA: a rank-\(r\) update in place of a full \(d\times k\) matrix.`, R`LoRA：用秩为 \(r\) 的增量代替完整的 \(d\times k\) 矩阵。`]
  ],
  example: {
    title: 'Two sanity checks every practitioner uses',
    en: R`At random initialization a model with a vocabulary of \(50{,}257\) tokens should report a loss near \(\ln50257\approx10.82\); anything else points to a bug. And for LoRA on a \(4096\times4096\) weight matrix with rank \(16\): \(16\,(4096+4096)=131{,}072\) trainable parameters instead of \(16{,}777{,}216\), a reduction by a factor of \(128\).`,
    zh: R`两个常用的检查：词表 50,257、随机初始化时损失应接近 \(\ln50257\approx10.82\)，否则多半有 bug；对 \(4096\times4096\) 的矩阵做秩 16 的 LoRA，只训练 131,072 个参数，是原来的 1/128。`
  },
  traps: [
    [R`Training a language model is an optimization problem; generating text with it is not. Decoding uses sampling or search over the model's fixed probabilities.`,
     R`训练语言模型是优化问题，用它生成文本不是：解码是在模型固定的概率上做采样或搜索。`],
    [R`A lower training loss does not have to mean a better model. Language models are evaluated on held-out text and on downstream tasks.`,
     R`训练损失更低不一定模型更好；语言模型要在留出文本和下游任务上评估。`]
  ],
  quiz: [
    { type: 'num', q: R`A model with a vocabulary of \(50{,}257\) tokens outputs a uniform distribution. What is its cross-entropy loss in nats? Give two decimals.`, answer: 10.82, tol: 0.02,
      why: [R`\(-\ln(1/50257)=\ln50257\approx10.82\).`, R`\(-\ln(1/50257)=\ln 50257\approx10.82\)。`] },
    { type: 'num', q: R`LoRA with rank \(r=8\) on a \(4096\times4096\) matrix. How many trainable parameters?`, answer: 65536, tol: 1,
      why: [R`\(8\,(4096+4096)=65{,}536\), which is \(1/256\) of the \(16{,}777{,}216\) entries of the full matrix.`, R`\(8\times(4096+4096)=65{,}536\)，是完整矩阵 16,777,216 个元素的 1/256。`] },
    { type: 'mc', q: R`Which statement about the training problem of a GPT model is correct?`,
      options: ['It is convex in all parameters because cross-entropy is convex', 'It is non-convex in the parameters, but convex in the output logits for fixed features', 'It is convex because AdamW is used', 'It has no stationary points'], answer: 1,
      why: [R`Cross-entropy with softmax is convex in the logits. The logits are a highly nonlinear function of the weights, so the problem as a whole is non-convex.`,
            R`softmax 交叉熵对 logits 是凸的；但 logits 是权重的高度非线性函数，所以整体问题非凸。`] },
    { type: 'mc', q: R`A language model has an average loss of \(3.0\) nats per token. What is its perplexity?`,
      options: ['About 3', 'About 8', 'About 20', 'About 1000'], answer: 2,
      why: [R`\(e^{3}\approx20.1\): on average the model is as uncertain as if it chose uniformly among twenty tokens.`, R`\(e^3\approx20.1\)：平均而言，模型的不确定程度相当于在 20 个 token 里均匀选一个。`] }
  ]
});

/* ---------------------------------------------------------------- 18 */
DECK.slides.push({
  id: 'basin', part: 'basin', vis: 'timeline', minutes: 2,
  title: 'Three and a half centuries, one idea',
  kicker: 'Model the loss near where you stand, take a step, repeat. Convexity tells you what the answer is worth.',
  exam: 'A map from this talk to the AI notes: Module 02 (local search, gradient and Newton), 04 (regression), 05 (logistic), 06 (backprop and optimizers), 07 (SVM), 08 (k-means), 09 (Transformers).',
  say: R`Look back along the trail. Newton modelled the loss with a parabola. Cauchy kept only the slope. Robbins and Monro showed a noisy slope is enough. Momentum and Adam repaired what a single step size gets wrong. Backpropagation made the slope affordable for networks, and GPT is that recipe at scale. Three things to take away: learning is optimization; on the convex side you can trust the answer, on the other side you trust the process; and every method here models, steps and repeats.`,
  idea: [
    [R`One sentence per method. Newton: second-order model, exact jump, too expensive at scale. Gradient descent: first-order model, cheap, slowed by ill-conditioning. SGD: a noisy gradient from a mini-batch, the only thing that scales to large data. Momentum and Adam: memory of past gradients to fix direction and scale. Annealing and local search: for landscapes with no gradient. Backpropagation: the gradient of a network at the cost of two passes.`,
     R`每种方法一句话。牛顿法：二阶近似、精确跳跃、规模大了太贵。梯度下降：一阶近似、便宜、怕病态条件。SGD：用小批量得到带噪梯度，是唯一能扩展到大数据的办法。动量与 Adam：记住过去的梯度来修正方向和尺度。退火与局部搜索：对付没有梯度的地形。反向传播：用两趟传播的代价得到网络的梯度。`],
    [R`What convexity buys, one last time. On a convex problem a zero gradient certifies the global optimum, the answer does not depend on initialization, and the rates above are theorems. On a non-convex problem the same algorithms return a stationary point, and its quality is an empirical question answered by validation data.`,
     R`最后再说一次凸性换来什么：凸问题里，梯度为零就证明到了全局最优，答案与初始化无关，上面的速率都是定理；非凸问题里，同样的算法只给出一个驻点，它好不好是经验问题，要靠验证数据回答。`]
  ],
  table: {
    head: ['If the problem is', 'Reach for', 'Because'],
    rows: [
      ['Small, smooth, convex', 'Newton or L-BFGS', 'curvature gives quadratic convergence'],
      ['Large, smooth, convex', 'Gradient descent with momentum, or SGD', R`\(O(n)\) per step; SGD when the data are large`],
      ['Convex with constraints', 'Lagrangian and KKT; QP or LP solvers', 'duality turns constraints into prices'],
      [R`Convex but not smooth (\(L_1\), hinge)`, 'Coordinate descent, subgradient or proximal steps', 'the kink has no gradient'],
      ['Differentiable, non-convex (neural networks)', 'SGD with momentum, or AdamW, with a schedule', 'cheap noisy gradients, no guarantee needed'],
      ['Discrete or black box', 'Hill climbing with restarts, annealing, genetic algorithms', 'only function values are available']
    ]
  },
  traps: [
    [R`The slogan to avoid: “all of AI is convex optimization”. The accurate version: all of machine learning is optimization, and convexity is what separates the problems we can solve with a guarantee from the ones we solve in practice.`,
     R`要避免的口号是“AI 的本质都是凸优化”。准确的说法是：机器学习全是优化，而凸性把“有保证能解的问题”和“实践中解得不错的问题”分开。`]
  ],
  quiz: [
    { type: 'mc', q: R`You must minimize a smooth, strictly convex function of 20 variables to ten correct digits. Which method fits best?`,
      options: ['Simulated annealing', 'SGD with a constant learning rate', 'Newton or a quasi-Newton method', 'Random-restart hill climbing'], answer: 2,
      why: [R`With 20 variables the Hessian is tiny, and quadratic convergence delivers ten digits in a handful of steps.`, R`20 个变量时 Hessian 很小，二次收敛几步就能给出十位有效数字。`] },
    { type: 'mc', q: R`You must train a 25-million-parameter image classifier on a million images. Which method fits best?`,
      options: ['Newton with the exact Hessian', 'Batch gradient descent over all images per step', 'Mini-batch SGD with momentum, or AdamW, with a learning-rate schedule', 'The normal equation'], answer: 2,
      why: [R`The Hessian has about \(6\times10^{14}\) entries and one full-batch gradient costs a million backward passes. Mini-batch first-order methods are the only practical choice.`,
            R`Hessian 约有 \(6\times10^{14}\) 个元素，一次全批量梯度要做一百万次反向传播；只有小批量一阶方法可行。`] },
    { type: 'mc', q: R`You must schedule 40 exams into rooms and time slots with no clashes. Which family of methods applies?`,
      options: ['Gradient descent', 'Newton', 'Local search such as hill climbing with restarts or simulated annealing', 'The normal equation'], answer: 2,
      why: [R`The states are discrete assignments, so there is no gradient. Local search only needs a way to score a timetable and to change it slightly.`, R`状态是离散的分配方案，没有梯度；局部搜索只需要能给方案打分、能做小改动。`] },
    { type: 'tf', q: R`True or false: because training a neural network is a non-convex problem, gradient-based methods cannot be used for it.`, answer: false,
      why: [R`False. They are the standard tool. Non-convexity removes the guarantee of global optimality, not the usefulness of the gradient.`, R`错。梯度方法正是标准工具；非凸拿走的是“全局最优”的保证，而不是梯度的用处。`] },
    { type: 'mc', q: R`Which ordering by year of publication is correct?`,
      options: ['Gradient descent, Newton, SGD, Adam, backpropagation, Transformer', 'Newton, gradient descent, SGD, backpropagation, Adam, Transformer', 'Newton, SGD, gradient descent, backpropagation, Transformer, Adam', 'Newton, gradient descent, backpropagation, SGD, Adam, Transformer'], answer: 1,
      why: [R`1669, 1847, 1951, 1986, 2014, 2017.`, R`依次是 1669、1847、1951、1986、2014、2017。`] }
  ]
});
