/* Part 2, slides 1 to 7: leaving the shore, and the optimizers.
   Pages of part 2 have no exam marks. Besides the fields of part 1 they use
     open    what is settled and what is not
     data    where the numbers in the figure come from
     read    papers to read next (who, yr, t = title, id = arXiv number or at = venue, why)
     recall  questions to answer without notes, with the answer behind a click
     overlap a pointer to the side trails, where the page touches the AI exam */

/* ---------------------------------------------------------------- 1 */
TWO.push({
  id: 'deep', part: 'dive', vis: 'deep', depth: 0.04, minutes: 2,
  title: 'Deep water',
  kicker: 'The loss of a deep network lives in millions of dimensions. Nobody has seen its bottom. We can only take soundings.',
  say: R`Welcome to part 2. We leave the convex ground. The loss surface of a deep network has as many dimensions as the network has weights, so there is no map. What we have is a sounding line. At any point we can measure the depth, the slope and, with more effort, the curvature. This part is about what those few measurements can do.`,
  beats: [
    { t: R`Take a few soundings`,
      do: (ui, fig) => fig.sound(),
      say: R`One sounding is one forward pass. It gives the loss at a single point, and a single number says very little about a surface with a million dimensions.` },
    { t: R`Add the slope, and walk`,
      do: (ui, fig) => fig.walk(),
      say: R`A backward pass adds the slope for about the price of two more forward passes. That is enough to go down, and it is all that most training runs ever measure. The rest of this part asks how to walk well with so little information.` }
  ],
  idea: [
    [R`What changes after part 1. The loss is no longer convex, so there is no guarantee about where we end. The number of weights \(n\) is so large that nothing of size \(n^2\) can be stored, which rules out Newton's method. And the loss is only ever seen through mini-batches, so every measurement is noisy.`,
     R`和第一部分相比变了什么：损失不再是凸的，终点没有保证；参数个数 \(n\) 太大，\(n^2\) 大小的东西根本存不下，牛顿法因此出局；损失只能通过小批量去看，每次测量都带噪声。`],
    [R`What stays the same. We still build a cheap local model of the loss, step to where the model is lower, and repeat. The three numbers of part 1 are still the ones to watch: the slope, the largest curvature \(\lambda_{\max}\), which limits the step to \(2/\lambda_{\max}\), and the condition number \(\kappa\), which says how unequal the directions are.`,
     R`没变的是什么：仍然是在当前位置给损失搭一个便宜的局部近似，走向近似更低的地方，然后重复。第一部分的三个数依旧是要盯住的：坡度；最大曲率 \(\lambda_{\max}\)，它把步长限制在 \(2/\lambda_{\max}\) 以内；条件数 \(\kappa\)，它说明各个方向有多不均衡。`],
    [R`What can be measured, and at what price. The table is worth remembering, because every method in this part is a decision about which row to pay for. The surprise is the third row: the curvature along one direction costs only about as much as two gradients, although the Hessian itself could never be written down.`,
     R`能测什么、要花多少钱：下面这张表值得记住，这一部分的每个方法都是在决定“为哪一行付钱”。最出人意料的是第三行：沿某一个方向的曲率只需要大约两次梯度的代价，尽管整个 Hessian 永远写不下来。`]
  ],
  table: { title: 'The price of a sounding',
    head: ['Quantity', 'Size', 'Cost'],
    rows: [
      [R`Loss \(L(\theta)\)`, 'one number', 'one forward pass'],
      [R`Gradient \(\nabla L(\theta)\)`, R`\(n\) numbers`, 'about three forward passes, whatever n is'],
      [R`Curvature along one direction, \(Hv\)`, R`\(n\) numbers`, 'about two gradients'],
      [R`Full Hessian \(H\)`, R`\(n^2\) numbers`, R`\(n\) products \(Hv\): possible up to about ten thousand weights`]
    ]
  },
  formulas: [
    [R`Hv=\nabla_\theta\big(\nabla L(\theta)^\top v\big)=\lim_{\varepsilon\to0}\frac{\nabla L(\theta+\varepsilon v)-\nabla L(\theta)}{\varepsilon}`,
     R`Hessian-vector product: differentiate the gradient once more, but only along \(v\). In practice it is computed by automatic differentiation, without the limit.`,
     R`Hessian 与向量的乘积：把梯度再求一次导，但只沿 \(v\) 方向。实际用自动微分直接算，不必取极限。`]
  ],
  traps: [
    [R`Intuition from two dimensions misleads here. On an ordinary landscape about half of all level points are peaks or pits, and the rest are passes. In a million dimensions nearly every level point is a saddle, because for a pit all the curvatures would have to agree in sign.`,
     R`二维的直觉在这里会误导人：普通地形上，水平的点大约一半是山顶或坑底，另一半是山口；到了一百万维，几乎每个水平点都是鞍点，因为坑底要求所有方向的曲率符号都一致，实在太难。`]
  ],
  recall: [
    { q: [R`Why can nobody use Newton's method on a network with a billion weights?`, R`为什么十亿参数的网络没法用牛顿法？`],
      a: [R`The Hessian has \(10^{18}\) entries, so it can be neither stored nor inverted. Methods for deep learning replace it by something of size \(n\).`, R`Hessian 有 \(10^{18}\) 个元素，存不下也求不了逆。深度学习的方法都用规模为 \(n\) 的东西来代替它。`] },
    { q: [R`Which curvature information is still affordable?`, R`哪种曲率信息仍然负担得起？`],
      a: [R`The product \(Hv\) for a chosen direction \(v\). Repeating it gives the largest eigenvalue (power iteration) or an estimate of the whole spectrum (Lanczos).`, R`对选定方向 \(v\) 的乘积 \(Hv\)。反复做就能得到最大特征值（幂迭代），或估计整个谱（Lanczos 方法）。`] }
  ],
  read: [
    { who: 'Goodfellow, Vinyals and Saxe', yr: '2015', t: 'Qualitatively characterizing neural network optimization problems', id: '1412.6544', why: [R`A short, readable paper that takes soundings along straight lines between start and end of training.`, R`一篇短而好读的论文：沿着训练起点到终点的直线去“测深”。`] }
  ]
});

/* ---------------------------------------------------------------- 2 */
TWO.push({
  id: 'step', part: 'dive', vis: 'step', depth: 0.13, minutes: 3,
  title: 'One training step, five places to intervene',
  kicker: 'Every idea in this part changes one piece of the same loop.',
  formula: R`\theta\;\leftarrow\;(1-\eta\lambda)\,\theta\;-\;\eta\,P^{-1}m`,
  say: R`This is one training step. A batch goes forward through the layers and produces a loss. The gradient comes back through the same layers. The optimizer turns it into a step, and the weights change a little. Then it starts again, a million times. Everything we discuss today sits at one of five places in this loop.`,
  beats: [
    { t: R`How do we step?`,
      do: (ui, fig) => fig.focus(0),
      say: R`First, the optimizer. It receives a gradient and decides on a step. SGD, Adam, SOAP and Muon differ in one thing only: what they multiply the gradient by. In the formula that is the matrix P.` },
    { t: R`Does the slope get through?`,
      do: (ui, fig) => fig.focus(1),
      say: R`Second, the activation function. On the way back the gradient passes through every one of them, and each multiplies it by its own slope. So the activation decides whether the first layers hear anything at all.` },
    { t: R`How rough is the ground?`,
      do: (ui, fig) => fig.focus(2),
      say: R`Third, the normalization layer. It does not touch the optimizer. It changes the function we are descending, so that the slope stays true over a longer distance.` },
    { t: R`What does the ground look like?`,
      do: (ui, fig) => fig.focus(3),
      say: R`Fourth, the landscape itself. We will measure its curvature with the Hessian, and we will see training settle at the limit from part 1, two over the largest curvature.` },
    { t: R`Where do we come to rest?`,
      do: (ui, fig) => fig.focus(4),
      say: R`Fifth, weight decay, a tiny pull towards zero at every step. It looks harmless, but it decides which of many perfect solutions we end up with, and that is the story of grokking.` }
  ],
  idea: [
    [R`Read the formula from right to left. \(m\) is the gradient, averaged over recent steps. \(P\) rescales it: the identity for SGD, a diagonal matrix for Adam, a structured matrix for SOAP and Muon. \(\eta\) is the learning rate. The factor \(1-\eta\lambda\) is weight decay, which shrinks every weight a little before the step is added.`,
     R`从右往左读这个公式：\(m\) 是对最近若干步取平均的梯度；\(P\) 负责重新缩放——SGD 是单位阵，Adam 是对角阵，SOAP 和 Muon 是有结构的矩阵；\(\eta\) 是学习率；因子 \(1-\eta\lambda\) 就是权重衰减，在加上这一步之前先把每个权重缩小一点。`],
    [R`Two kinds of levers. The optimizer and weight decay change how we move on a given surface. Activation functions, normalization and skip connections change the surface itself. In deep learning the second kind has mattered at least as much as the first, because we are free to choose the function we minimize.`,
     R`杠杆分两类：优化器和权重衰减改变的是“在给定曲面上怎么走”；激活函数、归一化和跳连改变的是曲面本身。在深度学习里，后一类的作用至少不亚于前一类，因为要最小化的函数是我们自己设计的。`],
    [R`Keep the condition number in mind as the common thread. Adam, SOAP and Muon lower it by rescaling the step. Normalization lowers it by changing the network. The activation function influences it through the mean and the spread of its outputs.`,
     R`用条件数把五件事串起来：Adam、SOAP、Muon 通过缩放步子来降低它；归一化通过改造网络来降低它；激活函数则通过输出的均值和离散程度影响它。`]
  ],
  table: { title: 'Five levers',
    head: ['Lever', 'What it changes', 'The question it answers'],
    rows: [
      ['Optimizer', R`the matrix \(P\)`, 'How do we step?'],
      ['Activation function', 'the factors in the backward pass', 'Does the slope get through?'],
      ['Normalization', 'the loss surface', 'How far ahead can the slope be trusted?'],
      ['Shape of the landscape', 'nothing: it is what we measure', 'What limits the step?'],
      ['Weight decay', 'the resting point', 'Which solution do we get?']
    ]
  },
  recall: [
    { q: [R`Name the five places in a training step where optimization ideas enter, and the question each one answers.`, R`说出一个训练步里优化思想介入的五个位置，以及各自回答的问题。`],
      a: [R`Optimizer (how to step), activation (does the slope get through), normalization (how rough is the ground), landscape (what limits the step), weight decay (where do we come to rest).`, R`优化器（怎么走）、激活函数（坡度传不传得过去）、归一化（地面有多崎岖）、损失地形（什么限制了步长）、权重衰减（最后停在哪）。`] },
    { q: [R`Which of them change the surface, and which change the walk?`, R`哪些改变曲面，哪些改变走法？`],
      a: [R`Activation and normalization change the surface. The optimizer and weight decay change the walk. (With weight decay one can also say that a term is added to the loss, but for Adam the two are not the same.)`, R`激活函数和归一化改变曲面，优化器和权重衰减改变走法。（权重衰减也可以看成给损失加一项，但对 Adam 来说两者并不等价。）`] }
  ]
});

/* ---------------------------------------------------------------- 3 */
TWO.push({
  id: 'sgdm', part: 'walkers', vis: 'valley', visArg: 'sgd', depth: 0.22, minutes: 3,
  title: 'SGD: one step size for every direction',
  kicker: 'The steepest direction limits the step, and the flattest one has to wait. Momentum helps, and noise sets a floor.',
  formula: R`m_t=\beta\,m_{t-1}+g_t,\qquad \theta_t=\theta_{t-1}-\eta\,m_t`,
  credit: 'Robbins and Monro, 1951. Polyak, 1964',
  say: R`We start with the plainest walker. Stochastic gradient descent uses one learning rate for all weights. In a valley that is steep in one direction and flat in the other, the steep direction dictates the step.`,
  beats: [
    { t: R`Momentum runs along the floor`,
      do: (ui, fig) => fig.set({ k: 100, noise: false, decay: false }),
      say: R`The grey path has no memory and crawls. The other one averages past gradients, so the zig-zag cancels, the motion along the floor adds up, and it needs far fewer steps. But it is still one step size for both directions.` },
    { t: R`Mini-batch noise: it never rests`,
      do: (ui, fig) => fig.set({ k: 100, noise: true, decay: false }),
      say: R`Now the gradient comes from a mini-batch, so it is noisy. Look at the small chart. The distance falls quickly, then it stops falling and keeps jumping. The walker circles the minimum in a cloud whose size depends on the learning rate.` },
    { t: R`Shrink the step: the cloud closes`,
      do: (ui, fig) => fig.set({ k: 100, noise: true, decay: true }),
      say: R`Let the learning rate go to zero, and the cloud contracts onto the minimum. That is why every training recipe ends with a small learning rate: the schedule pays for the noise in the gradients.` }
  ],
  idea: [
    [R`One number for all directions. Along an eigenvector of the Hessian with curvature \(\lambda_i\), a gradient step multiplies the error by \(1-\eta\lambda_i\). Stability needs \(\eta<2/\lambda_{\max}\), so the flattest direction shrinks by at most \(1-2/\kappa\) per step. With \(\kappa=1000\) that means thousands of steps.`,
     R`所有方向共用一个数：沿曲率为 \(\lambda_i\) 的特征方向，一步梯度下降把误差乘以 \(1-\eta\lambda_i\)。稳定性要求 \(\eta<2/\lambda_{\max}\)，于是最平的方向每步最多只缩小到 \(1-2/\kappa\)。\(\kappa=1000\) 时就要几千步。`],
    [R`What momentum buys. Averaging past gradients cancels the components that flip sign and adds up those that agree. On a quadratic, well-tuned momentum needs about \(\sqrt\kappa\) steps where plain gradient descent needs \(\kappa\). With \(\beta=0.9\) a constant gradient ends up being applied ten times, so the effective learning rate is \(\eta/(1-\beta)\).`,
     R`动量换来了什么：对历史梯度取平均，来回变号的分量互相抵消，方向一致的分量不断累加。在二次函数上，调好的动量大约需要 \(\sqrt\kappa\) 步，普通梯度下降需要 \(\kappa\) 步。\(\beta=0.9\) 时，一个恒定的梯度最终会被用上十遍，所以有效学习率是 \(\eta/(1-\beta)\)。`],
    [R`Why it never rests. Near the minimum the true gradient vanishes, but the mini-batch noise does not. The step then is noise times learning rate, and the walker settles into a cloud whose variance is proportional to \(\eta\). A larger batch or a smaller learning rate shrinks it.`,
     R`为什么停不下来：靠近最低点时真实梯度趋于零，小批量噪声却不会。这时每一步就是“噪声乘以学习率”，行走者在一团云里打转，方差与 \(\eta\) 成正比。增大批量或减小学习率都能把它收小。`],
    [R`Where SGD stands today. With batch normalization and a good schedule it still trains convolutional networks very well. For Transformers it is clearly behind Adam. One explanation with good evidence is that rare words produce small, seldom gradients, and a single step size leaves them behind.`,
     R`SGD 现在的位置：配上批归一化和合适的学习率计划，它训练卷积网络依然很好；对 Transformer 则明显不如 Adam。一个证据比较充分的解释是：罕见词产生的梯度又小又少，单一步长会把它们落在后面。`]
  ],
  formulas: [
    [R`e^{(i)}_{t+1}=(1-\eta\lambda_i)\,e^{(i)}_t,\qquad \eta<\frac{2}{\lambda_{\max}}`,
     R`Error along the \(i\)-th eigenvector of the Hessian, and the stability limit.`, R`沿 Hessian 第 \(i\) 个特征方向的误差，以及稳定性上限。`],
    [R`\operatorname{Var}\big(e^{(i)}\big)\;\approx\;\frac{\eta\,\sigma^2}{2\lambda_i}\qquad(\eta\lambda_i\ll1)`,
     R`Size of the cloud around the minimum for plain SGD with gradient noise of variance \(\sigma^2\). With momentum, replace \(\eta\) by \(\eta/(1-\beta)\).`,
     R`梯度噪声方差为 \(\sigma^2\) 时，普通 SGD 在最低点附近那团云的大小。用动量时把 \(\eta\) 换成 \(\eta/(1-\beta)\)。`]
  ],
  example: {
    title: 'How long the flat direction waits',
    en: R`Take curvatures 100 and 1, so \(\kappa=100\), and the step \(\eta=1/100\). The steep error disappears after one step. The flat one is multiplied by \(0.99\) at every step and needs \(\ln(100)/0.01\approx 460\) steps to fall to one percent.`,
    zh: R`曲率为 100 和 1，即 \(\kappa=100\)，步长 \(\eta=1/100\)。陡的方向一步就清零；平的方向每步只乘 \(0.99\)，要降到百分之一需要 \(\ln(100)/0.01\approx460\) 步。`
  },
  traps: [
    [R`Momentum does not remove the condition number, it takes its square root. The next slides attack the number itself.`, R`动量并没有消除条件数，只是给它开了平方。接下来几页才是直接对付它。`],
    [R`The learning rates of different optimizers are not comparable. A value of 0.1 is normal for SGD and usually far too large for Adam.`, R`不同优化器的学习率不能直接比较：0.1 对 SGD 很正常，对 Adam 通常就大得离谱了。`]
  ],
  open: [
    [R`Settled: the stability limit, the square-root gain of momentum on quadratics, and the noise floor.`, R`已有定论：稳定性上限、动量在二次函数上的平方根加速、噪声下限。`],
    [R`Open: how much the noise itself helps generalization. There is evidence in both directions, and full-batch training can be made to work with enough care.`, R`尚无定论：噪声本身对泛化有多大帮助。正反证据都有；只要足够仔细，全批量训练也能做好。`]
  ],
  recall: [
    { q: [R`What exactly prevents SGD from taking larger steps along the flat direction?`, R`究竟是什么让 SGD 不能在平的方向上走大步？`],
      a: [R`The step size is shared, and it has to stay below \(2/\lambda_{\max}\) so that the steepest direction does not diverge.`, R`步长是共用的，必须低于 \(2/\lambda_{\max}\)，否则最陡的方向会发散。`] },
    { q: [R`Why does a training loss often drop at the moment the learning rate is lowered?`, R`为什么降低学习率的那一刻，训练损失常常会突然下降？`],
      a: [R`The walker was circling the minimum in a noise cloud. A smaller step contracts the cloud, so the average loss falls.`, R`行走者原本在噪声云里绕着最低点转；步长变小，云收缩，平均损失就下降。`] }
  ],
  read: [
    { who: 'Goh', yr: '2017', t: 'Why Momentum Really Works', at: 'Distill, an online journal', why: [R`Interactive and exact: the best introduction to momentum on quadratics.`, R`可交互、推导完整，是理解动量的最佳入门。`] },
    { who: 'Kunstner et al.', yr: '2024', t: 'Heavy-tailed class imbalance and why Adam outperforms gradient descent on language models', id: '2402.19449', why: [R`The rare-word explanation for the gap between SGD and Adam.`, R`用“罕见词”解释 SGD 与 Adam 的差距。`] }
  ],
  overlap: { text: R`SGD and momentum are examinable (Module 06, section 6.2).`, go: ['sgd', 'momentum'] }
});

/* ---------------------------------------------------------------- 4 */
TWO.push({
  id: 'adamw', part: 'walkers', vis: 'valley', visArg: 'adam', depth: 0.28, minutes: 3,
  title: 'Adam: one step size per weight',
  kicker: 'Divide the step of every weight by the typical size of its gradient. Steep weights brake, flat weights accelerate.',
  formula: R`\theta\leftarrow\theta-\eta\,\frac{\hat m}{\sqrt{\hat v}+\epsilon}-\eta\lambda\,\theta`,
  credit: 'Adam: Kingma and Ba, 2014. AdamW: Loshchilov and Hutter, 2017',
  say: R`Adam keeps the momentum and adds a second average, the average of the squared gradient. Each weight is divided by the square root of its own average. So every weight moves at about the same speed, no matter how steep its direction is.`,
  beats: [
    { t: R`A narrow valley: straight through`,
      do: (ui, fig) => fig.set({ k: 100, deg: 0 }),
      say: R`Here is the valley from the last slide. SGD still has to swing across it. Adam rescales the two weights separately and walks to the bottom.` },
    { t: R`Three times narrower: no difference`,
      do: (ui, fig) => fig.set({ k: 300, deg: 0 }),
      say: R`Make the valley three times narrower. Adam takes the same number of steps, because dividing by the size of the gradient removes the scale. This is why one learning rate works for so many networks.` },
    { t: R`Turn the valley: the advantage is gone`,
      do: (ui, fig) => fig.set({ k: 300, deg: 35 }),
      say: R`Now keep the valley and only turn it. Both weights are now a mixture of the steep and the flat direction, both see large gradients, and Adam slows both of them down. It can only rescale along the axes it was given, and nobody promised that the axes of the problem are the axes of the weights.` }
  ],
  idea: [
    [R`Two running averages. \(m\) is the average gradient and gives the direction. \(v\) is the average squared gradient and gives the scale. Both start at zero, so for the first steps they are too small, and dividing by \(1-\beta^t\) corrects that.`,
     R`两个滑动平均：\(m\) 是梯度的平均，决定方向；\(v\) 是梯度平方的平均，决定尺度。两者都从零开始，前几步会偏小，所以要除以 \(1-\beta^t\) 来校正。`],
    [R`Adam is a preconditioner with a diagonal \(P\). If the gradient of a weight is typically large, its direction is probably steep, and its step is cut. The step of each weight is about \(\eta\), whatever the units of the loss. Multiply the loss by a thousand and Adam does not notice, while SGD needs a learning rate a thousand times smaller.`,
     R`Adam 就是对角形式的预条件：某个权重的梯度通常很大，说明这个方向多半很陡，就把它的步子缩小。每个权重每步大约移动 \(\eta\)，与损失的单位无关。把损失乘以一千，Adam 毫无察觉，SGD 的学习率却要缩小一千倍。`],
    [R`Why AdamW. A squared penalty in the loss adds \(\lambda\theta\) to the gradient, and Adam then divides it by \(\sqrt{\hat v}\), so weights with large gradients are hardly decayed at all. AdamW takes the decay out of the gradient and applies it directly to the weights. That makes \(\eta\) and \(\lambda\) easier to tune separately, and it is the default for language models.`,
     R`为什么要 AdamW：在损失里加平方惩罚，等于往梯度里加 \(\lambda\theta\)，接着又被 Adam 除以 \(\sqrt{\hat v}\)，结果梯度大的权重几乎没有被衰减。AdamW 把衰减从梯度里拿出来，直接作用在权重上。这样 \(\eta\) 和 \(\lambda\) 可以分开调，它也是语言模型的默认选择。`],
    [R`The blind spot. The diagonal of a matrix depends on the coordinate system. If the steep direction is a combination of many weights, no rescaling of single weights can isolate it. In the figure Adam needs 44 steps when the valley is upright, whatever the condition number, and several hundred when it is turned. SGD does not notice the rotation, because it treats all directions alike. The next slide removes this limitation.`,
     R`盲点：矩阵的对角线取决于坐标系。如果陡的方向是许多权重的组合，单独缩放每个权重就没法把它分离出来。图里山谷摆正时，不论条件数多大，Adam 都是 44 步；一旦转个角度就要几百步。SGD 对所有方向一视同仁，所以感觉不到旋转。下一页解决的就是 Adam 的这个限制。`]
  ],
  formulas: [
    [R`m\leftarrow\beta_1m+(1-\beta_1)g,\qquad v\leftarrow\beta_2v+(1-\beta_2)g^2,\qquad \hat m=\frac{m}{1-\beta_1^t},\quad\hat v=\frac{v}{1-\beta_2^t}`,
     R`The two averages and their bias correction. Usual values: \(\beta_1=0.9\), \(\beta_2=0.999\) (often \(0.95\) to \(0.99\) for language models), \(\epsilon=10^{-8}\).`,
     R`两个滑动平均及其偏差校正。常用值：\(\beta_1=0.9\)，\(\beta_2=0.999\)（语言模型常取 0.95 到 0.99），\(\epsilon=10^{-8}\)。`]
  ],
  example: {
    title: 'Two weights with very different gradients',
    en: R`Weight A always has gradient 100, weight B always 0.01. SGD moves A ten thousand times further than B. Adam divides each by its own size, so both move by \(\eta\) per step.`,
    zh: R`权重 A 的梯度总是 100，B 总是 0.01。SGD 让 A 走得比 B 远一万倍；Adam 各自除以自己的大小，两者每步都移动 \(\eta\)。`
  },
  traps: [
    [R`L2 regularization and weight decay are the same thing for plain SGD. For Adam they are not.`, R`对普通 SGD 来说，L2 正则和权重衰减是一回事；对 Adam 则不是。`],
    [R`Adam is not free of tuning. It is insensitive to the scale of the loss, not to the learning rate.`, R`Adam 并不是不用调参：它不敏感的是损失的尺度，不是学习率。`]
  ],
  open: [
    [R`Settled: Adam's step does not depend on the scale of the gradient, and decoupled decay is better behaved.`, R`已有定论：Adam 的步子与梯度的尺度无关；解耦的权重衰减表现更好。`],
    [R`Open: why exactly it beats SGD on Transformers. Heavy-tailed noise, rare classes and closeness to sign descent have all been proposed. Recent experiments give more weight to the last two.`, R`尚无定论：它在 Transformer 上究竟为什么胜过 SGD。候选解释有重尾噪声、罕见类别、以及它近似于符号下降；近年的实验更支持后两种。`]
  ],
  recall: [
    { q: [R`Why does Adam need the same number of steps in a valley that is three times narrower?`, R`山谷变窄三倍，为什么 Adam 需要的步数不变？`],
      a: [R`The gradient of the steep weight triples, and so does the square root of its average square. The ratio, which is the step, stays the same.`, R`陡方向的梯度变成三倍，它的均方根也变成三倍，两者之比（也就是步子）不变。`] },
    { q: [R`Why does turning the valley hurt Adam and not Newton?`, R`为什么把山谷转个角度会难倒 Adam，却难不倒牛顿法？`],
      a: [R`Adam rescales single weights, so it only fits valleys aligned with the axes. Newton uses the full Hessian, which turns with the valley.`, R`Adam 只能逐个权重缩放，所以只适合与坐标轴对齐的山谷；牛顿法用完整的 Hessian，它会跟着山谷一起转。`] },
    { q: [R`What goes wrong when L2 regularization is combined with Adam?`, R`L2 正则和 Adam 一起用会出什么问题？`],
      a: [R`The penalty gradient is divided by \(\sqrt{\hat v}\) as well, so weights with large gradients are regularized less. AdamW applies the decay directly to the weights.`, R`惩罚项的梯度也被除以 \(\sqrt{\hat v}\)，梯度大的权重反而正则得更少。AdamW 把衰减直接作用在权重上。`] }
  ],
  read: [
    { who: 'Loshchilov and Hutter', yr: '2017', t: 'Decoupled Weight Decay Regularization', id: '1711.05101', why: [R`Section 2 explains the difference in two pages.`, R`第 2 节用两页讲清楚区别。`] },
    { who: 'Kunstner et al.', yr: '2023', t: 'Noise is not the main factor behind the gap between SGD and Adam on transformers, but sign descent might be', id: '2304.13960', why: [R`Removes the noise with full batches, and the gap stays.`, R`用全批量去掉噪声后，差距依然存在。`] }
  ],
  overlap: { text: R`Adam and AdamW are core exam material (Module 06, section 6.2).`, go: ['adam'] }
});

/* ---------------------------------------------------------------- 5 */
TWO.push({
  id: 'soap', part: 'walkers', vis: 'valley', visArg: 'soap', depth: 0.34, minutes: 3,
  title: 'SOAP: Adam in the valley’s own axes',
  kicker: 'First learn which directions the gradients come from. Then give each of those directions its own step size.',
  formula: R`\tilde G=Q_L^\top G\,Q_R,\qquad \Delta W=-\eta\;Q_L\,\operatorname{Adam}(\tilde G)\,Q_R^\top`,
  credit: 'Shampoo: Gupta, Koren and Singer, 2018. SOAP: Vyas et al., 2024',
  say: R`The last slide ended with Adam failing on a rotated valley. The first of our two new optimizers repairs exactly that. SOAP stands for Shampoo with Adam in the preconditioner's eigenbasis, and the idea is much shorter than the name.`,
  beats: [
    { t: R`Adam on the turned valley`,
      do: (ui, fig) => fig.set({ k: 300, deg: 35 }),
      say: R`The small crosses show the axes along which each optimizer measures its gradients. Adam's cross is upright, because it is tied to the weights. The valley is not upright, so Adam creeps.` },
    { t: R`SOAP turns its cross`,
      do: (ui, fig) => fig.set({ k: 300, deg: 60 }),
      say: R`SOAP collects the recent gradients and asks in which directions they mostly point. Those are its axes. In that frame the valley is upright again, and Adam does what it is good at.` },
    { t: R`Any angle, the same walk`,
      do: (ui, fig) => fig.set({ k: 100, deg: 80 }),
      say: R`Turn the valley as you like: SOAP follows. That is the sense in which it is robust. Its performance does not depend on a coordinate system that nobody chose deliberately.` }
  ],
  idea: [
    [R`Where the axes come from. The gradient of a layer is a matrix \(G\) with \(m\) rows and \(n\) columns. SOAP keeps running averages of \(GG^\top\) and \(G^\top G\). Their eigenvectors are the directions in which gradients typically point, on the output side and on the input side of the layer.`,
     R`坐标轴从哪来：一层的梯度是一个 \(m\) 行 \(n\) 列的矩阵 \(G\)。SOAP 维护 \(GG^\top\) 和 \(G^\top G\) 的滑动平均，它们的特征向量就是梯度通常指向的方向，一组在该层的输出侧，一组在输入侧。`],
    [R`Why two small matrices are enough. A full preconditioner for the layer would be an \(mn\times mn\) matrix. Shampoo's insight was to treat rows and columns separately, which leaves one \(m\times m\) and one \(n\times n\) matrix. That is affordable, and it still captures directions that mix many weights.`,
     R`为什么两个小矩阵就够：给整层做完整的预条件需要 \(mn\times mn\) 的矩阵。Shampoo 的洞见是把行和列分开处理，只剩一个 \(m\times m\) 和一个 \(n\times n\) 的矩阵。这样既负担得起，又仍能刻画“许多权重混合在一起”的方向。`],
    [R`Adam in the new frame. Rotate the gradient into these axes, run Adam there, and rotate the step back. The authors show that Shampoo in its usual form is itself equivalent to Adafactor, a simplified Adam, in this frame. SOAP makes that explicit, updates the second moments at every step and refreshes the axes only every few steps, because they turn slowly. In the figure it needs between about 20 and 65 steps, for any angle and any condition number.`,
     R`在新坐标系里做 Adam：把梯度转到这组轴上，在那里跑 Adam，再把步子转回来。作者证明，常用形式的 Shampoo 本身就等价于在这个坐标系里跑 Adafactor，也就是一个简化版的 Adam。SOAP 把这一点挑明：二阶矩每步都更新，而坐标轴转得慢，隔几步刷新一次即可。在图里，不论角度和条件数怎么变，它都只要约 20 到 65 步。`],
    [R`What it costs and what it brings. The eigenvectors have to be recomputed regularly, and the two matrices have to be stored. In return the authors report over 40% fewer iterations than AdamW for language-model pretraining with large batches. A 2026 comparison on models of molecular forces found it the most dependable replacement for AdamW without further tuning.`,
     R`代价和收益：要定期重算特征向量，还要存两个矩阵。作为回报，作者在大批量语言模型预训练中报告比 AdamW 少 40% 以上的迭代次数。2026 年一项针对分子力场模型的比较认为：如果不想再调参，SOAP 是替代 AdamW 最可靠的选择。`]
  ],
  formulas: [
    [R`\begin{aligned}L&\leftarrow\beta L+(1-\beta)\,GG^\top=Q_L\Lambda_LQ_L^\top\\ R&\leftarrow\beta R+(1-\beta)\,G^\top G=Q_R\Lambda_RQ_R^\top\end{aligned}`,
     R`The two averages whose eigenvectors serve as axes.`, R`两个滑动平均，它们的特征向量就是坐标轴。`],
    [R`\text{memory: }m^2+n^2\quad\text{instead of}\quad(mn)^2`,
     R`For a layer with \(m=n=1024\): about two million numbers instead of \(10^{12}\).`, R`对 \(m=n=1024\) 的层：约两百万个数，而不是 \(10^{12}\) 个。`]
  ],
  traps: [
    [R`SOAP does not use the Hessian. It uses the covariance of the gradients, which tends to have similar eigenvectors and is much cheaper.`, R`SOAP 用的不是 Hessian，而是梯度的协方差；两者的特征向量往往相近，后者便宜得多。`],
    [R`It keeps Adam's learning rate and betas and adds one more setting, how often the axes are refreshed. Its best learning rate is not the same as Adam's.`, R`它沿用 Adam 的学习率和 β，只多一个设置：坐标轴多久刷新一次。它的最佳学习率和 Adam 不一样。`]
  ],
  open: [
    [R`Settled: in the right axes a diagonal preconditioner is much stronger, and rows and columns are a good approximation of those axes.`, R`已有定论：在合适的坐标轴里，对角预条件要强得多；行、列分开处理是对这组轴的良好近似。`],
    [R`Open: whether the gain survives at the largest scales, where memory and communication cost more. Muon, on the next slide, is lighter and is what most large runs use.`, R`尚无定论：在最大规模上收益还剩多少，因为那时内存和通信更贵。下一页的 Muon 更轻，也是多数大规模训练的选择。`]
  ],
  recall: [
    { q: [R`In one sentence, what does SOAP add to Adam?`, R`用一句话说：SOAP 在 Adam 之上加了什么？`],
      a: [R`It rotates the gradient of each layer into the directions where gradients typically point, and runs Adam in those axes.`, R`它把每层的梯度旋转到“梯度通常指向的方向”上，再在这组轴里跑 Adam。`] },
    { q: [R`Why does it store two small matrices instead of one large one?`, R`为什么存两个小矩阵，而不是一个大矩阵？`],
      a: [R`A full preconditioner of an \(m\times n\) layer has \((mn)^2\) entries. Rows and columns separately need only \(m^2+n^2\).`, R`\(m\times n\) 的层，完整预条件有 \((mn)^2\) 个元素；行、列分开只要 \(m^2+n^2\) 个。`] }
  ],
  read: [
    { who: 'Vyas et al.', yr: '2024', t: 'SOAP: Improving and Stabilizing Shampoo using Adam', id: '2409.11321', why: [R`Read the algorithm box and section 4; the rest is experiments.`, R`重点看算法框和第 4 节，其余是实验。`] },
    { who: 'Gupta, Koren and Singer', yr: '2018', t: 'Shampoo: Preconditioned Stochastic Tensor Optimization', id: '1802.09568', why: [R`The origin of the rows-and-columns idea.`, R`“行、列分开”这一想法的出处。`] },
    { yr: '2026', t: 'Beyond Adam: SOAP and Muon for Faster, Label-Efficient Training of Machine Learning Interatomic Potentials', id: '2607.02499', why: [R`An application outside language models, with an honest look at where Muon fails.`, R`语言模型之外的应用，也如实给出了 Muon 失灵的情形。`] }
  ]
});
