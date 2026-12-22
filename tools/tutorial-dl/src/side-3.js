/* Side trails, part 3: optimizers, backpropagation, trainable networks and GPT for the AI exam.
   They were slides of the first version of this deck. Not everything on them is examinable, so they say mixed: true
   and mark the examinable items with 'ai', as the slides of part 1 do. */
DECK.side.push({
  id: 'momentum', short: 'Momentum', vis: 'momentum', mixed: true,
  title: 'Momentum: give the walker inertia',
  kicker: 'Averaging past gradients cancels the zig-zag across the valley and builds speed along it.',
  formula: R`v_{t+1}=\beta\,v_t+\nabla f(\theta_t),\qquad\theta_{t+1}=\theta_t-\eta\,v_{t+1}`,
  credit: 'Polyak 1964, Nesterov 1983',
  ai: {
    level: 'part',
    where: R`Module 06 section 6.2 (optimizer box: momentum damps oscillations in steep ravines).`,
    asks: [
      [R`Explain in a sentence what momentum adds to SGD and why it helps in a ravine.`, R`用一句话说明动量给 SGD 增加了什么，为什么在狭谷里有用。`]
    ]
  },
  idea: [
    [R`The heavy-ball method keeps a velocity \(v\) that is an exponentially weighted sum of past gradients. With decay \(\beta\) the velocity remembers roughly the last \(1/(1-\beta)\) gradients: about 10 for \(\beta=0.9\) and about 100 for \(\beta=0.99\).`,
     R`重球法维护一个速度 \(v\)，它是过去梯度的指数加权和。衰减系数为 \(\beta\) 时，速度大约记住最近 \(1/(1-\beta)\) 个梯度：\(\beta=0.9\) 约 10 个，\(\beta=0.99\) 约 100 个。`],
    [R`Why it helps. Across a narrow valley successive gradients point in opposite directions and cancel in the average. Along the valley they agree, and a constant gradient \(g\) builds up to a velocity \(g/(1-\beta)\). The flat direction gets an effective step size \(1/(1-\beta)\) times larger without destabilizing the steep one.`,
     R`为什么有用：横跨狭谷时，相邻两步的梯度方向相反，取平均就抵消了；沿着谷底时方向一致，恒定梯度 \(g\) 会累积成速度 \(g/(1-\beta)\)。于是平坦方向的有效步长放大 \(1/(1-\beta)\) 倍，而陡峭方向不会因此失稳。`, 'ai'],
    [R`On quadratics, optimally tuned momentum improves the contraction factor from \((\kappa-1)/(\kappa+1)\) to \((\sqrt\kappa-1)/(\sqrt\kappa+1)\). Nesterov's variant evaluates the gradient at the look-ahead point \(\theta_t-\eta\beta v_t\) and achieves the \(O(1/k^2)\) rate, which is the best any first-order method can do on smooth convex functions.`,
     R`在二次函数上，调到最优的动量把收缩因子从 \((\kappa-1)/(\kappa+1)\) 改进到 \((\sqrt\kappa-1)/(\sqrt\kappa+1)\)。Nesterov 变体在“前瞻点” \(\theta_t-\eta\beta v_t\) 处计算梯度，达到 \(O(1/k^2)\) 的速率——这是一阶方法在光滑凸函数上的最优速率。`],
    [R`In deep learning, SGD with momentum \(0.9\) was the default optimizer of the convolutional-network era, including AlexNet in 2012 and ResNet in 2015, and it is still a strong baseline in vision.`,
     R`在深度学习里，动量 0.9 的 SGD 是卷积网络时代的默认优化器（2012 年的 AlexNet、2015 年的 ResNet 都用它），至今仍是视觉任务的强基线。`]
  ],
  formulas: [
    [R`v_\infty=\frac{g}{1-\beta}`, R`Terminal velocity under a constant gradient \(g\).`, R`恒定梯度 \(g\) 下的极限速度。`],
    [R`\tilde g_t=\nabla f(\theta_t-\eta\beta v_t),\qquad v_{t+1}=\beta v_t+\tilde g_t`,
     R`Nesterov momentum: look ahead, then correct.`, R`Nesterov 动量：先前瞻，再修正。`],
    [R`m_t=\beta\,m_{t-1}+(1-\beta)\,g_t`,
     R`The other common convention, an exponential moving average. It differs from the heavy-ball form only by a rescaling of the learning rate.`,
     R`另一种常见写法（指数滑动平均），与重球写法只差学习率的一个缩放。`, 'ai']
  ],
  example: {
    title: 'Terminal velocity',
    en: R`Let every gradient equal \(1\) and \(\beta=0.9\). The velocity is \(1,\;1.9,\;2.71,\;3.44,\dots\) and tends to \(1/(1-0.9)=10\). On a long, gentle slope momentum ends up taking steps ten times longer than plain gradient descent with the same learning rate.`,
    zh: R`梯度恒为 1、\(\beta=0.9\) 时，速度依次为 1、1.9、2.71、3.44……趋于 10：在又长又缓的坡上，动量的步子是同学习率下普通梯度下降的十倍。`
  },
  traps: [
    [R`More momentum is not always better. With \(\beta\) close to one the iterate overshoots the minimum and oscillates along the valley before settling.`,
     R`动量不是越大越好：\(\beta\) 接近 1 时会冲过最小点，沿着山谷来回摆动才慢慢停下。`],
    [R`Check which convention a question uses before computing: with the factor \((1-\beta)\) or without it.`,
     R`计算前先看题目用哪种写法：带不带 \((1-\beta)\) 因子。`, 'ai']
  ],
  quiz: [
    { type: 'num', q: R`Heavy-ball momentum with \(\beta=0.9\), \(\eta=0.1\), \(v_0=0\). The first two gradients are both \(2\). How far has the parameter moved in total after two steps?`, answer: 0.58, tol: 0.006,
      why: [R`\(v_1=2\), step \(0.2\). \(v_2=0.9\cdot2+2=3.8\), step \(0.38\). Total \(0.58\); plain gradient descent would have moved \(0.4\).`,
            R`\(v_1=2\)，走 0.2；\(v_2=0.9\times2+2=3.8\)，走 0.38；合计 0.58。普通梯度下降只走 0.4。`] },
    { keep: true, type: 'mc', q: R`With \(\beta=0.99\), roughly how many past gradients does the velocity average over?`,
      options: ['About 1', 'About 10', 'About 100', 'About 1000'], answer: 2,
      why: [R`The weights decay like \(\beta^k\), whose effective length is \(1/(1-\beta)=100\).`, R`权重按 \(\beta^k\) 衰减，有效长度为 \(1/(1-\beta)=100\)。`] },
    { keep: true, type: 'mc', q: R`On a quadratic with \(\kappa=100\), optimally tuned momentum changes the per-step contraction factor from about \(0.98\) to about`,
      options: [R`\(0.96\)`, R`\(0.82\)`, R`\(0.50\)`, R`\(0.10\)`], answer: 1,
      why: [R`\((\sqrt{100}-1)/(\sqrt{100}+1)=9/11\approx0.82\). The condition number is effectively replaced by its square root.`, R`\((10-1)/(10+1)=9/11\approx0.82\)：条件数相当于被开了平方。`] }
  ]
});

DECK.side.push({
  id: 'adam', short: 'Adam', vis: 'adam', mixed: true,
  title: 'Adam: every coordinate gets its own step size',
  kicker: 'Momentum chooses the direction. A running average of squared gradients sets the scale of each coordinate.',
  formula: R`\theta_t=\theta_{t-1}-\eta\,\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon}`,
  credit: 'AdaGrad 2011, RMSProp 2012, Adam 2014, AdamW 2017',
  ai: {
    level: 'core',
    where: R`Module 06 section 6.2 (the Adam and AdamW formula box).`,
    asks: [
      [R`Write the Adam update with both moment estimates and the bias correction.`, R`写出 Adam 的更新式，包括两个矩估计和偏差修正。`],
      [R`Explain why the bias correction is needed, and how AdamW differs from Adam with an \(L_2\) penalty.`, R`解释为什么需要偏差修正，以及 AdamW 与“Adam 加 \(L_2\) 惩罚”的区别。`]
    ]
  },
  idea: [
    [R`Three steps lead to Adam. AdaGrad divides each coordinate's step by the square root of the sum of all its past squared gradients, so frequently updated coordinates slow down. RMSProp replaces the sum by an exponential moving average so the step size does not decay to zero. Adam adds momentum and a bias correction on top of RMSProp.`,
     R`三步走到 Adam：AdaGrad 把每个坐标的步长除以它历史平方梯度之和的平方根，更新频繁的坐标会慢下来；RMSProp 把“求和”换成指数滑动平均，步长不再衰减到零；Adam 在 RMSProp 上再加动量和偏差修正。`, 'ai'],
    [R`Bias correction. Both averages start at zero, so the early estimates are too small: \(\mathbb E[m_t]=(1-\beta_1^t)\,\mathbb E[g]\). Dividing by \(1-\beta_1^t\) and \(1-\beta_2^t\) removes the bias. A consequence worth remembering: the first Adam step has size \(\eta\) in every coordinate, whatever the scale of the gradient.`,
     R`偏差修正：两个滑动平均都从零开始，早期估计偏小：\(\mathbb E[m_t]=(1-\beta_1^t)\mathbb E[g]\)。除以 \(1-\beta_1^t\) 和 \(1-\beta_2^t\) 就消除了偏差。一个值得记住的推论：Adam 的第一步在每个坐标上的大小都是 \(\eta\)，与梯度的量级无关。`, 'ai'],
    [R`Adam as a cheap preconditioner. Dividing by \(\sqrt{\hat v}\) is a diagonal approximation of what Newton does with \(H^{-1}\): it equalizes the scales of the coordinates. It costs \(O(n)\) memory. It cannot undo a valley that runs diagonally across the coordinates, because a diagonal matrix cannot rotate.`,
     R`把 Adam 看作便宜的预条件：除以 \(\sqrt{\hat v}\) 相当于对牛顿法 \(H^{-1}\) 的对角近似，把各坐标的尺度拉齐，只需 \(O(n)\) 内存。但它对付不了斜着穿过坐标轴的山谷，因为对角矩阵不能旋转。`],
    [R`AdamW. Adding an \(L_2\) penalty to the loss puts \(\lambda\theta\) inside the gradient, where it is divided by \(\sqrt{\hat v}\); weights with large gradients are then barely regularized. AdamW applies the decay directly to the weights, outside the adaptive scaling. It is the standard optimizer for Transformers.`,
     R`AdamW：把 \(L_2\) 惩罚加进损失，\(\lambda\theta\) 就进了梯度、会被 \(\sqrt{\hat v}\) 除，梯度大的权重几乎没被正则化。AdamW 把衰减直接作用在权重上，放在自适应缩放之外；它是 Transformer 的标准优化器。`, 'ai']
  ],
  formulas: [
    [R`m_t=\beta_1m_{t-1}+(1-\beta_1)g_t,\qquad v_t=\beta_2v_{t-1}+(1-\beta_2)g_t^2`,
     R`First and second moment estimates. Defaults: \(\beta_1=0.9\), \(\beta_2=0.999\), \(\epsilon=10^{-8}\).`,
     R`一阶、二阶矩估计。默认 \(\beta_1=0.9,\ \beta_2=0.999,\ \epsilon=10^{-8}\)。`, 'ai'],
    [R`\hat m_t=\frac{m_t}{1-\beta_1^t},\qquad\hat v_t=\frac{v_t}{1-\beta_2^t}`, R`Bias correction.`, R`偏差修正。`, 'ai'],
    [R`\text{AdamW:}\quad\theta_t=(1-\eta\lambda)\,\theta_{t-1}-\eta\,\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon}`,
     R`Decoupled weight decay.`, R`解耦的权重衰减。`, 'ai']
  ],
  example: { ai: true,
    title: 'The first two Adam steps',
    en: R`Let \(g_1=4\) and \(g_2=1\) with the default \(\beta\)s. Step 1: \(m_1=0.4\), \(v_1=0.016\); after correction \(\hat m_1=4\), \(\hat v_1=16\), so the step is \(\eta\cdot4/4=\eta\). Step 2: \(m_2=0.9\cdot0.4+0.1=0.46\), \(\hat m_2=0.46/0.19=2.42\); \(v_2=0.016984\), \(\hat v_2=0.016984/0.001999=8.50\); the step is \(\eta\cdot2.42/2.92=0.83\,\eta\).`,
    zh: R`第一步无论梯度多大，步长都是 \(\eta\)；第二步是 \(0.83\,\eta\)。Adam 的步长由 \(\eta\) 决定，而不是由梯度的量级决定。`
  },
  traps: [
    [R`Adam is not automatically better. With a constant learning rate it hovers around the minimum at a scale set by \(\eta\), so it still needs a schedule, and in some vision tasks SGD with momentum generalizes better.`,
     R`Adam 并不总是更好：学习率不变时它会在最小点附近以 \(\eta\) 的量级徘徊，所以仍然需要学习率调度；在一些视觉任务上，带动量的 SGD 泛化更好。`],
    [R`Adam with an \(L_2\) penalty is not AdamW. Only under plain SGD are an \(L_2\) penalty and weight decay the same thing.`,
     R`Adam 加 \(L_2\) 惩罚不等于 AdamW；只有在普通 SGD 下，\(L_2\) 惩罚和权重衰减才是一回事。`, 'ai']
  ],
  quiz: [
    { ai: true, type: 'mc', q: R`Adam with \(\eta=0.001\) and default \(\beta\)s takes its first step with gradient \(g_1=-250\). By how much does the parameter change?`,
      options: [R`\(+0.001\)`, R`\(+0.25\)`, R`\(+250\)`, R`\(+0.0001\)`], answer: 0,
      why: [R`After bias correction \(\hat m_1=g_1\) and \(\hat v_1=g_1^2\), so the update is \(-\eta\,g_1/|g_1|=+0.001\). The size of the gradient cancels.`,
            R`偏差修正后 \(\hat m_1=g_1,\ \hat v_1=g_1^2\)，更新量为 \(-\eta\,g_1/|g_1|=+0.001\)，梯度的大小被约掉了。`] },
    { ai: true, type: 'mc', q: R`Why does Adam need bias correction?`,
      options: ['To keep the learning rate positive', 'Because the moving averages start at zero and are biased towards zero in early steps', 'To make the method invariant to rotations', 'To remove the gradient noise'], answer: 1,
      why: [R`With \(m_0=v_0=0\), \(m_t\) underestimates the mean gradient by the factor \(1-\beta_1^t\), and similarly for \(v_t\). Dividing by these factors corrects it.`,
            R`\(m_0=v_0=0\) 时，\(m_t\) 低估平均梯度，差一个因子 \(1-\beta_1^t\)，\(v_t\) 同理；除以这些因子即可修正。`] },
    { ai: true, type: 'mc', q: R`How does AdamW differ from Adam with an \(L_2\) penalty added to the loss?`,
      options: ['It uses a larger learning rate', 'It applies weight decay directly to the weights, outside the adaptive scaling', 'It drops the momentum term', 'It replaces the second moment by the Hessian'], answer: 1,
      why: [R`In Adam with \(L_2\), the term \(\lambda\theta\) is divided by \(\sqrt{\hat v}\) like the rest of the gradient, so the amount of regularization varies from weight to weight. AdamW decouples the two.`,
            R`Adam 加 \(L_2\) 时，\(\lambda\theta\) 和梯度一起被 \(\sqrt{\hat v}\) 除，各权重的正则强度不一致；AdamW 把两者解耦。`] },
    { type: 'mc', q: R`What is the main weakness of AdaGrad in long training runs?`,
      options: ['It needs the Hessian', 'Its accumulated sum of squared gradients keeps growing, so the step size shrinks towards zero', 'It cannot handle sparse features', 'It has no theoretical guarantee on convex problems'], answer: 1,
      why: [R`RMSProp and Adam replace the sum by an exponential moving average so that old gradients are forgotten. AdaGrad's strength is in fact sparse features.`,
            R`RMSProp 和 Adam 把累加换成指数滑动平均，让旧梯度被遗忘。AdaGrad 的强项恰恰是稀疏特征。`] }
  ]
});

DECK.side.push({
  id: 'backprop', short: 'Backprop', vis: 'backprop', mixed: true,
  more: ['cnn'],
  title: 'Backpropagation: every slope for the price of two passes',
  kicker: 'The chain rule, applied from the output backwards, reuses every intermediate result.',
  formula: R`\delta^{[l]}=\big(W^{[l+1]\top}\delta^{[l+1]}\big)\odot g'(z^{[l]}),\qquad\frac{\partial\mathcal L}{\partial W^{[l]}}=\delta^{[l]}\,a^{[l-1]\top}`,
  credit: 'Rumelhart, Hinton and Williams, 1986',
  ai: {
    level: 'core',
    where: R`Module 06 section 6.1 (backpropagation formulas, activations, initialization) and worked example 6.1, which uses the same numbers as this slide.`,
    asks: [
      [R`Given the weights of a small network, compute its output.`, R`给定小网络的权重，计算输出（前向传播）。`],
      [R`Compute the gradients by backpropagation and take one SGD step.`, R`用反向传播求梯度，并走一步 SGD。`],
      [R`Explain why ReLU is preferred to the sigmoid, and what the dying-ReLU problem is.`, R`解释为什么 ReLU 优于 sigmoid，什么是 ReLU 死亡问题。`]
    ],
    seen: [R`2023 spring: compute a network's output from given weights, and explain why ReLU is preferred to the sigmoid. Another recalled paper: one-sentence definitions of a neural network, a feed-forward network, backpropagation and the learning rate.`, R`2023 春季回忆卷：给定权重求网络输出；解释为什么 ReLU 优于 sigmoid。另一份回忆卷：用一句话定义神经网络、前馈网络、反向传播和学习率。`]
  },
  idea: [
    [R`A network is a composition of simple functions. The forward pass computes and stores \(z^{[l]}=W^{[l]}a^{[l-1]}+b^{[l]}\) and \(a^{[l]}=g(z^{[l]})\) layer by layer. The backward pass computes \(\delta^{[l]}=\partial\mathcal L/\partial z^{[l]}\) from the last layer to the first, each from the one after it. The gradient of every weight is then a product of two stored quantities.`,
     R`网络是简单函数的复合。前向传播逐层计算并保存 \(z^{[l]}=W^{[l]}a^{[l-1]}+b^{[l]}\) 和 \(a^{[l]}=g(z^{[l]})\)；反向传播从最后一层往前算 \(\delta^{[l]}=\partial\mathcal L/\partial z^{[l]}\)，每一层都由后一层得到。于是每个权重的梯度就是两个已保存量的乘积。`, 'ai'],
    [R`Definitions to have ready. A neural network is a stack of layers of units; each unit adds up its weighted inputs and a bias and applies a nonlinear activation, and the weights are learned from data. It is feed-forward if information flows from input to output without loops. Backpropagation computes the gradient of the loss with respect to every weight. The learning rate is the size of the step taken along the negative gradient.`,
     R`先备好几个定义。神经网络：由一层层单元组成，每个单元把加权输入与偏置相加，再经过非线性激活，权重从数据中学到。前馈网络：信息从输入流向输出，没有回路。反向传播：计算损失对每个权重的梯度。学习率：沿负梯度方向每一步走多远。`, 'ai'],
    [R`Why backwards. The loss is a single number that depends on millions of weights. Reverse-mode differentiation gets all the partial derivatives in one sweep at a cost of a small constant times the forward pass. Perturbing each weight in turn would need one forward pass per weight.`,
     R`为什么要“反向”：损失是一个数，却依赖上百万个权重。反向模式求导一趟就得到全部偏导，代价是前向传播的一个小常数倍；若逐个扰动权重，每个权重都要一次前向传播。`],
    [R`A convenient cancellation. With a sigmoid output and binary cross-entropy, or a softmax output and cross-entropy, the output error is simply \(\delta^{[L]}=\hat y-y\).`,
     R`一个方便的化简：sigmoid 输出配二元交叉熵，或 softmax 输出配交叉熵时，输出层误差就是 \(\delta^{[L]}=\hat y-y\)。`, 'ai'],
    [R`How depth makes it hard. The backward pass multiplies by \(W^\top\) and by \(g'(z)\) at every layer. If these factors are mostly below one the gradient vanishes; if above one it explodes. The sigmoid's derivative never exceeds \(0.25\), which is why deep sigmoid networks would not train and why ReLU, careful initialization, normalization and skip connections appear on the next page.`,
     R`深度带来的困难：反向传播每经过一层就乘一次 \(W^\top\) 和 \(g'(z)\)。这些因子大多小于 1 则梯度消失，大于 1 则梯度爆炸。sigmoid 的导数不超过 0.25，这就是深层 sigmoid 网络训练不动的原因，也是下一页出现 ReLU、精心初始化、归一化和跳连的原因。`, 'ai'],
    [R`Why the nonlinearity is mandatory. Without an activation function the layers multiply into a single matrix, \(W^{[L]}\cdots W^{[1]}x\), and the deep network is only a linear model. With one hidden layer and a nonlinear activation, a network can already approximate any continuous function (the universal approximation theorem); depth makes the representation far more economical.`,
     R`为什么非线性必不可少：没有激活函数，各层相乘就塌缩成一个矩阵 \(W^{[L]}\cdots W^{[1]}x\)，深层网络只是个线性模型。有一个隐藏层加非线性激活，网络就已经能逼近任意连续函数（万能逼近定理）；加深则让表示省得多。`, 'ai']
  ],
  formulas: [
    [R`z^{[l]}=W^{[l]}a^{[l-1]}+b^{[l]},\qquad a^{[l]}=g\big(z^{[l]}\big)`, R`Forward pass.`, R`前向传播。`, 'ai'],
    [R`\delta^{[L]}=\frac{\partial\mathcal L}{\partial a^{[L]}}\odot g'\big(z^{[L]}\big),\qquad\frac{\partial\mathcal L}{\partial b^{[l]}}=\delta^{[l]}`,
     R`Output error and bias gradient.`, R`输出层误差与偏置的梯度。`, 'ai'],
    [R`\sigma'(z)=\sigma(z)\big(1-\sigma(z)\big)\le\tfrac14,\qquad\operatorname{ReLU}'(z)=\mathbb 1[z>0]`,
     R`Local derivatives of the two most examined activations.`, R`最常考的两个激活函数的局部导数。`, 'ai']
  ],
  example: { ai: true,
    title: 'One neuron per layer, by hand',
    en: R`Input \(x=2\), target \(y=1\), weights \(w_1=0.5,\ b_1=0,\ w_2=1,\ b_2=-1\), ReLU then sigmoid. Forward: \(z_1=1\), \(a_1=1\), \(z_2=0\), \(\hat y=0.5\), \(\mathcal L=-\ln0.5=0.693\). Backward: \(\delta_2=\hat y-y=-0.5\), so \(\partial\mathcal L/\partial w_2=\delta_2a_1=-0.5\) and \(\partial\mathcal L/\partial b_2=-0.5\). Then \(\delta_1=w_2\delta_2\cdot\operatorname{ReLU}'(z_1)=-0.5\), so \(\partial\mathcal L/\partial w_1=\delta_1x=-1\) and \(\partial\mathcal L/\partial b_1=-0.5\). An SGD step with \(\eta=0.2\) gives \(w_1=0.7,\ b_1=0.1,\ w_2=1.1,\ b_2=-0.9\), and the loss drops to \(0.387\).`,
    zh: R`这就是幻灯片上的那张计算图：前向得到损失 0.693，反向依次得到 \(\delta_2=-0.5\)、\(\delta_1=-0.5\) 和四个参数的梯度；用 \(\eta=0.2\) 走一步后损失降到 0.387。`
  },
  traps: [
    [R`Backpropagation is not an optimizer. It computes the gradient; SGD, momentum or Adam decide what to do with it.`,
     R`反向传播不是优化器：它只负责算梯度，拿梯度怎么走是 SGD、动量或 Adam 的事。`, 'ai'],
    [R`A ReLU with negative input passes no gradient at all. A unit whose input stays negative for every example never recovers: the dying ReLU problem.`,
     R`输入为负的 ReLU 不传任何梯度；若一个单元对所有样本的输入都为负，它就再也恢复不了——这就是“ReLU 死亡”问题。`, 'ai']
  ],
  quiz: [
    { ai: true, type: 'num', q: R`Sigmoid output with binary cross-entropy: \(\hat y=0.8\), \(y=1\), and the activation feeding the output weight is \(a=3\). What is \(\partial\mathcal L/\partial w\)?`, answer: -0.6, tol: 0.006,
      why: [R`\(\delta=\hat y-y=-0.2\), and the weight gradient is \(\delta\,a=-0.6\).`, R`\(\delta=\hat y-y=-0.2\)，权重梯度为 \(\delta a=-0.6\)。`] },
    { ai: true, type: 'mc', q: R`In a 10-layer sigmoid network, by at most what factor do the activation derivatives alone scale a gradient that travels through all ten layers?`,
      options: [R`\(0.25\)`, R`\(2.5\)`, R`about \(10^{-6}\)`, R`about \(10^{-3}\)`], answer: 2,
      why: [R`\(0.25^{10}\approx9.5\times10^{-7}\). This is the vanishing-gradient problem.`, R`\(0.25^{10}\approx9.5\times10^{-7}\)，这就是梯度消失。`] },
    { ai: true, type: 'mc', q: R`Which statement describes backpropagation correctly?`,
      options: ['An optimizer that replaces gradient descent', 'An algorithm that computes the gradient of the loss with respect to all weights', 'A method for choosing the learning rate', 'A regularization technique'], answer: 1,
      why: [R`It is reverse-mode automatic differentiation applied to a network. The update rule is a separate choice.`, R`它是把反向模式自动微分用在网络上；怎么更新参数是另一回事。`] },
    { ai: true, type: 'num', q: R`A ReLU unit has input \(z=-0.3\) and receives an upstream gradient of \(5\). What gradient does it pass back to \(z\)?`, answer: 0, tol: 0.001,
      why: [R`\(\operatorname{ReLU}'(-0.3)=0\), so the gradient is \(5\cdot0=0\).`, R`\(\operatorname{ReLU}'(-0.3)=0\)，所以传回的梯度是 0。`] },
    { type: 'num', ai: true, q: R`A network has inputs \(x=(1,2)\), two ReLU hidden units \(h_1=\operatorname{ReLU}(x_1-x_2)\) and \(h_2=\operatorname{ReLU}(0.5x_1+0.5x_2)\), and output \(\hat y=\sigma(2h_1+h_2-1.5)\). What is \(\hat y\)?`, answer: 0.5, tol: 0.006,
      why: [R`\(h_1=\operatorname{ReLU}(-1)=0\) and \(h_2=\operatorname{ReLU}(1.5)=1.5\), so the output unit receives \(0+1.5-1.5=0\) and \(\hat y=\sigma(0)=0.5\).`,
            R`\(h_1=\operatorname{ReLU}(-1)=0\)，\(h_2=\operatorname{ReLU}(1.5)=1.5\)，输出单元的输入是 \(0+1.5-1.5=0\)，所以 \(\hat y=\sigma(0)=0.5\)。`] }
  ]
});

DECK.side.push({
  id: 'trainable', short: 'Init and norm', vis: 'schedule', mixed: true,
  more: ['overfit', 'cnn'],
  title: 'Reshape the landscape instead of fighting it',
  kicker: 'Initialization, normalization, skip connections and a learning-rate schedule turn a hostile loss surface into one that gradient methods can walk.',
  ai: {
    level: 'core',
    where: R`Module 06 sections 6.1 and 6.2 (Xavier and He initialization, inverted dropout, BatchNorm versus LayerNorm, ResNet), Module 04 section 4.2 (weight decay, early stopping), Module 09 section 9.1 (gradient clipping). Learning-rate schedules are not in the AI notes.`,
    asks: [
      [R`Choose and compute an initialization, Xavier or He, for a given layer.`, R`为给定的层选择并计算初始化（Xavier 或 He）。`],
      [R`Compare BatchNorm and LayerNorm, including what happens at test time.`, R`比较 BatchNorm 与 LayerNorm，包括测试时的行为。`],
      [R`Explain the degradation problem and how a skip connection removes it.`, R`解释“退化”问题，以及跳连如何消除它。`],
      [R`Explain weight decay, dropout and early stopping as regularizers.`, R`把权重衰减、Dropout、早停作为正则化手段来解释。`]
    ]
  },
  idea: [
    [R`Initialization. Weights are drawn at random to break symmetry, with a variance chosen so that signals neither die nor blow up from layer to layer: Xavier initialization for tanh and sigmoid, He initialization for ReLU.`,
     R`初始化：权重随机抽取以打破对称，方差的选取让信号逐层传播时既不消失也不爆炸——tanh/sigmoid 用 Xavier，ReLU 用 He。`, 'ai'],
    [R`Normalization. Batch normalization standardizes each channel over the mini-batch and is the norm in convolutional networks; layer normalization standardizes over the features of one example and is the norm in Transformers. Both keep activations in a well-scaled range, which in the language of part 1 improves the conditioning of the problem.`,
     R`归一化：BatchNorm 在小批量上对每个通道标准化，是卷积网络的常规做法；LayerNorm 在单个样本的特征上标准化，是 Transformer 的常规做法。两者都把激活值保持在合适的尺度——用第一部分的话说，就是改善了问题的条件数。`, 'ai'],
    [R`Skip connections. A residual block computes \(y=x+\mathcal F(x)\), so \(\partial y/\partial x=I+\partial\mathcal F/\partial x\). The identity term gives the gradient a direct path to early layers. Before ResNet, very deep plain networks had higher training error than shallower ones: a failure of optimization, not overfitting.`,
     R`跳连：残差块计算 \(y=x+\mathcal F(x)\)，于是 \(\partial y/\partial x=I+\partial\mathcal F/\partial x\)，恒等项给梯度留了一条直达前层的通路。ResNet 之前，很深的普通网络训练误差反而比浅的高——那是优化失败，不是过拟合。`, 'ai'],
    [R`Learning-rate schedules. A warm-up phase raises the step size from near zero, because early gradients are large and Adam's variance estimates are still unreliable. A decay phase, often a cosine, lowers it again so that the noise of SGD stops preventing convergence. Gradient clipping caps the norm of an occasional huge gradient.`,
     R`学习率调度：预热阶段把步长从接近零逐渐抬高，因为早期梯度大、Adam 的方差估计还不可靠；衰减阶段（常用余弦）再把它降下来，让 SGD 的噪声不再妨碍收敛。梯度裁剪则给偶尔出现的超大梯度的范数封顶。`],
    [R`Regularization lives inside the optimization. Weight decay shrinks the weights at every step. Dropout zeroes each hidden unit with probability \(p\) during training; in its inverted form the survivors are divided by \(1-p\), so nothing has to be rescaled at test time. Early stopping halts when the validation loss turns upward, and acts as an implicit \(L_2\) penalty.`,
     R`正则化就藏在优化过程里：权重衰减每步都收缩权重；Dropout 训练时以概率 \(p\) 把每个隐藏单元置零，“反向 Dropout”再把保留下来的除以 \(1-p\)，测试时就无需任何缩放；早停在验证损失开始回升时停止，相当于隐式的 \(L_2\) 惩罚。`, 'ai']
  ],
  formulas: [
    [R`\text{Xavier: }\operatorname{Var}(W)=\frac{2}{n_{\text{in}}+n_{\text{out}}},\qquad\text{He: }\operatorname{Var}(W)=\frac{2}{n_{\text{in}}}`,
     R`Variance-preserving initializations.`, R`保持方差的初始化。`, 'ai'],
    [R`\eta_t=\eta_{\min}+\tfrac12\big(\eta_{\max}-\eta_{\min}\big)\Big(1+\cos\frac{\pi t}{T}\Big)`,
     R`Cosine decay from \(\eta_{\max}\) at \(t=0\) to \(\eta_{\min}\) at \(t=T\).`, R`余弦衰减：从 \(t=0\) 的 \(\eta_{\max}\) 降到 \(t=T\) 的 \(\eta_{\min}\)。`],
    [R`g\leftarrow g\cdot\min\!\Big(1,\;\frac{c}{\lVert g\rVert}\Big)`,
     R`Gradient clipping by norm: the direction is kept, the length is capped at \(c\).`, R`按范数裁剪梯度：方向不变，长度不超过 \(c\)。`, 'ai'],
    [R`\theta_{t+1}=(1-\eta\lambda)\,\theta_t-\eta\,\nabla\mathcal L(\theta_t)`, R`Weight decay under plain SGD, equivalent to an \(L_2\) penalty \(\tfrac\lambda2\lVert\theta\rVert^2\).`, R`普通 SGD 下的权重衰减，等价于 \(L_2\) 惩罚 \(\tfrac\lambda2\lVert\theta\rVert^2\)。`, 'ai']
  ],
  example: {
    title: 'Reading a schedule',
    en: R`Linear warm-up over \(1000\) steps to a peak of \(3\times10^{-4}\): at step \(250\) the learning rate is \(0.25\times3\times10^{-4}=7.5\times10^{-5}\). Cosine decay to zero over \(T\) steps: a quarter of the way through, the rate is \(\tfrac12(1+\cos\tfrac\pi4)\approx0.854\) of the peak; halfway through it is exactly half.`,
    zh: R`线性预热 1000 步到峰值 \(3\times10^{-4}\)：第 250 步时是 \(7.5\times10^{-5}\)。余弦衰减走完四分之一时还剩峰值的 85.4%，走到一半时正好剩一半。`
  },
  traps: [
    [R`Batch normalization behaves differently at test time: it uses running averages instead of batch statistics. Layer normalization is the same in training and testing.`,
     R`BatchNorm 在测试时行为不同：用的是滑动平均而不是当前批的统计量；LayerNorm 训练和测试完全一样。`, 'ai'],
    [R`If a deeper network has higher training error, the cause is optimization, not overfitting. Overfitting shows as low training error and high validation error.`,
     R`更深的网络训练误差反而更高，原因是优化问题而不是过拟合；过拟合的表现是训练误差低而验证误差高。`, 'ai'],
    [R`Gradient clipping cures exploding gradients only. It does nothing for vanishing gradients, which need a change of architecture: ReLU, residual connections, or gated units such as the LSTM.`,
     R`梯度裁剪只治梯度爆炸，对梯度消失无能为力；后者要靠结构上的改变：ReLU、残差连接，或 LSTM 这类门控单元。`, 'ai']
  ],
  quiz: [
    { ai: true, type: 'num', q: R`He initialization for a ReLU layer with \(n_{\text{in}}=200\) inputs: what standard deviation should the weights have?`, answer: 0.1, tol: 0.002,
      why: [R`\(\sqrt{2/200}=\sqrt{0.01}=0.1\).`, R`\(\sqrt{2/200}=0.1\)。`] },
    { keep: true, type: 'mc', q: R`A linear warm-up reaches \(3\times10^{-4}\) at step \(1000\). What is the learning rate at step \(250\)?`,
      options: [R`\(3\times10^{-4}\)`, R`\(1.5\times10^{-4}\)`, R`\(7.5\times10^{-5}\)`, R`\(1.2\times10^{-3}\)`], answer: 2,
      why: [R`A quarter of the way up a straight line: \(0.25\times3\times10^{-4}\).`, R`直线走了四分之一：\(0.25\times3\times10^{-4}\)。`] },
    { ai: true, type: 'mc', q: R`A 56-layer plain network has higher training error than a 20-layer one. What is the most likely cause, and the standard fix?`,
      options: ['Overfitting; add dropout', 'An optimization difficulty; add residual connections', 'Too little data; collect more', 'Too large a batch size; reduce it'], answer: 1,
      why: [R`Overfitting cannot raise the training error. This degradation is an optimization failure, and identity skip connections were introduced to remove it.`,
            R`过拟合不会让训练误差升高。这种“退化”是优化失败，恒等跳连就是为消除它而提出的。`] },
    { ai: true, type: 'mc', q: R`A gradient of norm \(8\) is clipped at threshold \(1\). What happens to it?`,
      options: ['Each component is set to 1', 'It is scaled by 1/8, keeping its direction', 'It is discarded', 'Only its largest component is kept'], answer: 1,
      why: [R`Clipping by norm rescales the whole vector to length \(1\). The direction of the step is preserved.`, R`按范数裁剪是把整个向量缩放到长度 1，方向不变。`] }
  ]
});

DECK.side.push({
  id: 'gpt', short: 'GPT', vis: 'gpt', mixed: true,
  title: 'GPT: the same loop at the scale of the internet',
  kicker: 'Predict the next token, measure the surprise, backpropagate, take an AdamW step. Repeat.',
  formula: R`\mathcal L(\theta)=-\frac1T\sum_{t=1}^{T}\log p_\theta\big(x_t\mid x_{<t}\big)`,
  credit: 'Transformer 2017, GPT 2018, GPT-3 2020',
  ai: {
    level: 'part',
    where: R`Module 09 sections 9.1 to 9.3 (RNN and LSTM, attention, decoding and perplexity, LoRA) and Module 05 section 5.1 (softmax and cross-entropy).`,
    asks: [
      [R`Write scaled dot-product attention and explain the division by \(\sqrt{d_k}\).`, R`写出缩放点积注意力，并解释为什么要除以 \(\sqrt{d_k}\)。`],
      [R`Define an RNN and an LSTM, and say what attention does better.`, R`定义 RNN 和 LSTM，并说明注意力好在哪里。`],
      [R`Compute a perplexity from a loss, or the number of trainable parameters of a LoRA adapter.`, R`由损失计算困惑度，或计算 LoRA 的可训练参数量。`]
    ],
    seen: [R`2023 spring asked for the definition of an RNN, an older recalled paper for the attention mechanism, and another one for large language models.`, R`2023 春季回忆卷考过 RNN 的定义，更早的一份考过注意力机制，另一份考过大语言模型。`]
  },
  idea: [
    [R`The objective is maximum likelihood again. A language model factorizes the probability of a text into next-token predictions, and training minimizes the average negative log-probability of the token that actually came next. That is the cross-entropy from the start of part 1 with the vocabulary as the set of classes. Its exponential is the perplexity.`,
     R`目标仍然是最大似然：语言模型把一段文本的概率分解为逐个“下一个 token”的预测，训练就是最小化真实下一个 token 的平均负对数概率——正是第一部分开头的交叉熵，只不过类别集合是整个词表。它取指数就是困惑度（perplexity）。`, 'ai'],
    [R`The model is a Transformer, a deep non-convex network, so we are far past the divide. Every tool from the pages before this one is in use: backpropagation for the gradient, mini-batches for scale, Adam with decoupled weight decay, warm-up and cosine decay, gradient clipping, layer normalization and residual connections in every block.`,
     R`模型是 Transformer——一个深层非凸网络，早已越过分水岭。前面几页的工具全部在用：反向传播求梯度、小批量应对规模、带解耦权重衰减的 Adam、预热加余弦衰减、梯度裁剪，以及每个模块里的 LayerNorm 和残差连接。`],
    [R`What came before. A recurrent neural network (RNN) reads a sequence one element at a time and carries a hidden state \(h_t=\tanh(W_{hh}h_{t-1}+W_{xh}x_t+b)\), with the same weights at every step. Backpropagation through time multiplies by \(W_{hh}\) again and again, so over long sequences the gradient vanishes or explodes. The LSTM adds a cell state that is updated by addition and controlled by a forget, an input and an output gate, which lets the gradient survive. Both must work step by step. Attention connects all positions at once, so it runs in parallel and reaches any distance in one step.`,
     R`在它之前：循环神经网络（RNN）逐个读入序列元素，用每一步都相同的权重更新隐状态 \(h_t=\tanh(W_{hh}h_{t-1}+W_{xh}x_t+b)\)。随时间反向传播要反复乘 \(W_{hh}\)，序列一长，梯度就消失或爆炸。LSTM 增加了以加法更新的细胞状态，由遗忘门、输入门和输出门控制，梯度因此能保留下来。两者都只能一步一步地算；注意力一次连接所有位置，可以并行，任意距离都一步到达。`, 'ai'],
    [R`The numbers for GPT-3, as reported in its paper (Brown et al., 2020): 175 billion parameters in 96 layers, trained on about 300 billion tokens, with Adam (\(\beta_1=0.9\), \(\beta_2=0.95\)), gradient clipping at \(1.0\), a linear warm-up followed by cosine decay, and weight decay \(0.1\).`,
     R`GPT-3 论文（Brown 等，2020）给出的数字：96 层、1750 亿参数，训练约 3000 亿 token；优化器是 Adam（\(\beta_1=0.9,\ \beta_2=0.95\)），梯度裁剪阈值 1.0，线性预热后接余弦衰减，权重衰减 0.1。`],
    [R`Where convexity still shows up. Given the features of the last layer, the loss is a convex function of the output logits: the final layer is a softmax regression. And fine-tuning with LoRA freezes the trained weights \(W\) and optimizes only a low-rank update \(BA\), which shrinks the search space by orders of magnitude.`,
     R`凸性还在哪里露面：给定最后一层的特征，损失对输出 logits 是凸函数——最后一层就是一个 softmax 回归。用 LoRA 微调时冻结训练好的 \(W\)，只优化一个低秩增量 \(BA\)，搜索空间缩小好几个数量级。`, 'ai']
  ],
  formulas: [
    [R`\text{perplexity}=\exp\big(\mathcal L\big)`, R`With the loss in nats per token. A model that guesses uniformly over a vocabulary of size \(V\) has loss \(\ln V\) and perplexity \(V\).`,
     R`损失以“每 token 的奈特数”计。对大小为 \(V\) 的词表均匀乱猜的模型，损失为 \(\ln V\)、困惑度为 \(V\)。`, 'ai'],
    [R`\frac{\partial\mathcal L}{\partial z_k}=p_k-y_k`, R`Gradient at the output logits: predicted distribution minus the one-hot target.`, R`输出 logits 处的梯度：预测分布减去 one-hot 目标。`, 'ai'],
    [R`W'=W+\tfrac{\alpha}{r}BA,\qquad B\in\mathbb R^{d\times r},\;A\in\mathbb R^{r\times k},\qquad\text{trainable parameters}=r\,(d+k)`,
     R`LoRA: a rank-\(r\) update in place of a full \(d\times k\) matrix. \(B\) starts at zero, so training begins from the pretrained model, and afterwards the update can be merged into \(W\) at no extra inference cost.`, R`LoRA：用秩为 \(r\) 的增量代替完整的 \(d\times k\) 矩阵。\(B\) 初始化为零，所以训练从预训练模型出发；训练完可以把增量并回 \(W\)，推理没有额外开销。`, 'ai'],
    [R`\operatorname{Attention}(Q,K,V)=\operatorname{softmax}\!\Big(\frac{QK^\top}{\sqrt{d_k}}\Big)V`,
     R`Scaled dot-product attention, the building block of the Transformer: each token forms a weighted average of the values of the others, with weights given by the similarity of query and key. Dividing by \(\sqrt{d_k}\) keeps the variance of the scores at one, so the softmax does not saturate and its gradients do not vanish.`,
     R`缩放点积注意力，Transformer 的基本构件：每个 token 按“查询—键”的相似度，对其他 token 的值做加权平均。除以 \(\sqrt{d_k}\) 让打分的方差保持为 1，softmax 不会饱和，梯度也就不会消失。`, 'ai']
  ],
  example: { ai: true,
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
    { ai: true, type: 'num', q: R`A model with a vocabulary of \(50{,}257\) tokens outputs a uniform distribution. What is its cross-entropy loss in nats? Give two decimals.`, answer: 10.82, tol: 0.02,
      why: [R`\(-\ln(1/50257)=\ln50257\approx10.82\).`, R`\(-\ln(1/50257)=\ln 50257\approx10.82\)。`] },
    { ai: true, type: 'num', q: R`LoRA with rank \(r=8\) on a \(4096\times4096\) matrix. How many trainable parameters?`, answer: 65536, tol: 1,
      why: [R`\(8\,(4096+4096)=65{,}536\), which is \(1/256\) of the \(16{,}777{,}216\) entries of the full matrix.`, R`\(8\times(4096+4096)=65{,}536\)，是完整矩阵 16,777,216 个元素的 1/256。`] },
    { ai: true, type: 'mc', q: R`Why do gradients survive longer in an LSTM than in a plain RNN?`,
      options: ['Its cell state is updated by addition, so the gradient is not multiplied by the same matrix at every step', 'It uses a smaller learning rate', 'It clips every gradient to length one', 'It reads the whole sequence at once'], answer: 0,
      why: [R`Along the cell state the derivative is roughly the forget gate, which can stay close to one. Clipping helps against exploding gradients only, and reading everything at once is what attention does.`,
            R`沿细胞状态求导，结果大约就是遗忘门的值，可以保持接近 1。裁剪只能对付梯度爆炸；一次读入整个序列的是注意力，不是 LSTM。`] },
    { type: 'mc', q: R`Which statement about the training problem of a GPT model is correct?`,
      options: ['It is convex in all parameters because cross-entropy is convex', 'It is non-convex in the parameters, but convex in the output logits for fixed features', 'It is convex because AdamW is used', 'It has no stationary points'], answer: 1,
      why: [R`Cross-entropy with softmax is convex in the logits. The logits are a highly nonlinear function of the weights, so the problem as a whole is non-convex.`,
            R`softmax 交叉熵对 logits 是凸的；但 logits 是权重的高度非线性函数，所以整体问题非凸。`] },
    { keep: true, ai: true, type: 'mc', q: R`A language model has an average loss of \(3.0\) nats per token. What is its perplexity?`,
      options: ['About 3', 'About 8', 'About 20', 'About 1000'], answer: 2,
      why: [R`\(e^{3}\approx20.1\): on average the model is as uncertain as if it chose uniformly among twenty tokens.`, R`\(e^3\approx20.1\)：平均而言，模型的不确定程度相当于在 20 个 token 里均匀选一个。`] }
  ]
});

/* ---------------------------------------------------------------- the talk against the AI WQE syllabus
   One row per official syllabus topic. cover: 'yes', 'part' or 'no'. slides: ids of the slides that treat it.
   recalled: where the topic appeared in the two recalled papers kept under reference_materials. */
DECK.aiMap = [
  { n: '1', topic: 'Intelligent agents and environments', cover: 'no', slides: [], side: ['agents'], note: '', study: 'Module 01, sections 1.1 to 1.3', recalled: '2023 spring, 2024 fall, older papers' },
  { n: '2', topic: 'Uninformed search', cover: 'no', slides: [], side: ['frontier'], note: '', study: 'Module 01, section 1.4', recalled: '2023 spring, 2024 fall, older papers' },
  { n: '3', topic: 'Informed search: greedy, A*, admissibility', cover: 'no', slides: [], side: ['astar', 'frontier'], note: '', study: 'Module 02, section 2.1', recalled: '2023 spring, 2024 fall' },
  { n: '4', topic: 'Hill climbing and simulated annealing', cover: 'yes', slides: ['anneal', 'gd', 'newton', 'nonconvex'], side: [], note: 'with local search in continuous spaces', study: 'Module 02, sections 2.2 and 2.3', recalled: '' },
  { n: '5', topic: 'Minimax search', cover: 'no', slides: [], side: ['games'], note: '', study: 'Module 03, section 3.1', recalled: 'older papers' },
  { n: '6', topic: 'Alpha–beta pruning', cover: 'no', slides: [], side: ['games'], note: '', study: 'Module 03, sections 3.1 to 3.3', recalled: '' },
  { n: '7', topic: 'Linear classifiers', cover: 'part', slides: ['classics', 'sgd'], side: ['bayes'], note: 'logistic and softmax regression, perceptron and XOR', study: 'Module 05, section 5.1', recalled: 'older papers (XOR)' },
  { n: '8', topic: 'Model selection, precision and recall, AUC', cover: 'no', slides: [], side: ['metrics', 'overfit'], note: '', study: 'Module 04, section 4.3', recalled: '' },
  { n: '9', topic: 'Naive Bayes classifier', cover: 'no', slides: [], side: ['bayes'], note: '', study: 'Module 05, section 5.2', recalled: '2023 spring, 2024 fall (18 marks), older papers' },
  { n: '10', topic: 'Linear regression, underfitting and overfitting', cover: 'part', slides: ['engine', 'classics', 'lasso'], side: ['overfit', 'trainable'], note: 'OLS, ridge, lasso, MLE and MAP, weight decay, early stopping', study: 'Module 04, sections 4.1 and 4.2', recalled: '' },
  { n: '11', topic: 'Non-linear regression, neural networks and gradient descent', cover: 'part', slides: ['gd', 'sgd', 'nonconvex'], side: ['backprop'], note: '', study: 'Module 06, section 6.1', recalled: '2023 spring, older papers (definitions)' },
  { n: '12', topic: 'Deep learning', cover: 'no', slides: [], side: ['momentum', 'adam', 'trainable', 'cnn', 'gpt'], note: 'optimizers, initialization, normalization, dropout, ResNet, RNN and LSTM', study: 'Module 06, section 6.2, and Module 09, section 9.1', recalled: '2023 spring (definitions)' },
  { n: '13', topic: 'Convolutional neural networks', cover: 'no', slides: [], side: ['cnn'], note: '', study: 'Module 06, section 6.3', recalled: '2023 spring (definition), 2024 fall' },
  { n: '14', topic: 'Support vector machines', cover: 'yes', slides: ['kkt'], side: [], note: 'with kernels, soft margin and support vector regression', study: 'Module 07, sections 7.1 and 7.2', recalled: '2023 spring, 2024 fall, older papers' },
  { n: '15', topic: 'Decision trees and random forests', cover: 'no', slides: [], side: ['split', 'forest'], note: '', study: 'Module 07, sections 7.3 and 7.4', recalled: '2024 fall (ensembles), older papers (Gini, ID column)' },
  { n: '16', topic: 'Unsupervised learning', cover: 'part', slides: ['engine', 'divide'], side: ['clusters', 'pca', 'knn'], note: 'K-means as alternating minimization, with one worked iteration', study: 'Module 08', recalled: '2023 spring (K-means), 2024 fall (k-NN), older papers (soft clustering, SOM)' },
  { n: '+', topic: 'Frontier AI: Transformers, language models, generative models', cover: 'part', slides: ['engine'], side: ['gpt'], note: 'attention, perplexity, LoRA, GAN as a minimax game. VAE, diffusion, RAG and alignment are only in the notes', study: 'Module 09', recalled: '2023 spring (GAN), older papers (attention, language models)' }
];
