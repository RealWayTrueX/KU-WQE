/* Part 2, slides 8 to 11: activation functions and normalization. */

/* ---------------------------------------------------------------- 8 */
TWO.push({
  id: 'signal', part: 'acts', vis: 'signal', depth: 0.5, minutes: 3,
  title: 'The slope has to survive the depth',
  kicker: 'On the way back, every layer multiplies the gradient by the slope of its activation. After fifty layers a small bias has become everything.',
  formula: R`\frac{\lVert\delta^{(l)}\rVert^2}{\lVert\delta^{(l+1)}\rVert^2}\;\approx\;\chi=\sigma^2\,\mathbb E\big[\varphi'(z)^2\big]`,
  credit: 'Glorot and Bengio, 2010. He et al., 2015',
  say: R`We leave the walker and look at the ground. An optimizer can only use the gradient it receives, so the first question is whether the gradient reaches the early layers at all. The figure is a real random network with fifty layers. It shows the size of the gradient in every layer, relative to the last one.`,
  beats: [
    { t: R`Sigmoid: gone after a few layers`,
      do: (ui, fig) => { fig.clear(); fig.set('sigmoid', 1); },
      say: R`The slope of a sigmoid is never larger than one quarter. Going back from layer fifty, the gradient loses at least three quarters of its size at every step and is gone long before the first layer. No optimizer can help here, because the early layers receive no information.` },
    { t: R`ReLU with the right start: it arrives`,
      do: (ui, fig) => fig.set('relu', 1),
      say: R`ReLU has slope one or zero. Half of the units are silent, so the weights have to be a little larger to make up for it, and that is exactly what He initialization does. Now the gradient arrives.` },
    { t: R`Ten per cent off: the balance is gone`,
      do: (ui, fig) => { fig.clear(); fig.set('relu', 0.9); fig.set('relu', 1.1); fig.set('relu', 1); },
      say: R`Change the size of the weights by ten per cent. A factor of 0.9 or 1.1 per layer looks harmless, but it is raised to the power of fifty, and the gradient ends up a hundred times too small or a hundred times too large. On such a knife edge very deep networks could not be trained reliably. That is what normalization and skip connections changed.` }
  ],
  idea: [
    [R`The chain rule is a product. Going back through one layer multiplies the gradient by the weights and by \(\varphi'(z)\). Averaged over many units, its squared size changes by the factor \(\chi=\sigma^2\,\mathbb E[\varphi'(z)^2]\) per layer, where \(\sigma^2/n\) is the variance of a weight. After \(L\) layers that is \(\chi^L\). Only \(\chi\approx1\) keeps the gradient alive.`,
     R`链式法则就是连乘：往回穿过一层，梯度要乘以权重，再乘以 \(\varphi'(z)\)。对大量单元取平均，它的平方大小每层变化一个因子 \(\chi=\sigma^2\,\mathbb E[\varphi'(z)^2]\)，其中 \(\sigma^2/n\) 是单个权重的方差。经过 \(L\) 层就是 \(\chi^L\)。只有 \(\chi\approx1\) 时梯度才活得下来。`],
    [R`Every activation has its own right start. For ReLU half of the slopes are one and half are zero, so \(\mathbb E[\varphi'^2]=\tfrac12\) and the right choice is \(\sigma^2=2\), He initialization. For tanh near zero the slope is one, so \(\sigma^2=1\). For the sigmoid the slope is at most \(0.25\), and no reasonable choice repairs that.`,
     R`每种激活函数都有自己合适的起点：ReLU 有一半斜率为 1、一半为 0，\(\mathbb E[\varphi'^2]=\tfrac12\)，所以应取 \(\sigma^2=2\)，这就是 He 初始化；tanh 在零附近斜率为 1，取 \(\sigma^2=1\)；sigmoid 的斜率最多 0.25，怎么取都救不回来。`],
    [R`Smooth activations sit on a narrower ridge. Try GELU or SiLU in the figure with new random weights: at the same setting the gradient sometimes dies and sometimes grows. These functions are not used in plain networks. They rely on normalization, which resets the scale in every layer, and on skip connections, which give the gradient a path with factor one.`,
     R`光滑的激活函数站在更窄的山脊上：在图里选 GELU 或 SiLU，多换几次随机权重，同样的设置下梯度有时消失、有时增长。它们并不单独用在普通网络里，而是依靠归一化（每层把尺度重置一次）和跳连（给梯度一条因子为 1 的通路）。`],
    [R`Dead units. A ReLU unit whose input is negative for every example has slope zero everywhere. It receives no gradient, so it never changes again. One step that is too large can switch off many units at once. Leaky ReLU keeps a small slope on the left for exactly this reason, and that is where the next slide starts.`,
     R`死神经元：如果某个 ReLU 单元对所有样本的输入都是负的，它的斜率处处为零，收不到梯度，也就再也不会变化。步子迈得太大，一步就可能关掉一大批单元。Leaky ReLU 在左侧保留一个小斜率，正是为了这个。下一页就从这里开始。`]
  ],
  formulas: [
    [R`\delta^{(l)}=\big(W^{(l+1)\top}\delta^{(l+1)}\big)\odot\varphi'\big(z^{(l)}\big),\qquad \lVert\delta^{(1)}\rVert\approx\chi^{(L-1)/2}\,\lVert\delta^{(L)}\rVert`,
     R`Backpropagation through one layer, and what is left after \(L-1\) of them.`, R`反向传播穿过一层，以及穿过 \(L-1\) 层之后剩下多少。`],
    [R`\text{ReLU: }\sigma^2=2\qquad \text{Leaky ReLU: }\sigma^2=\frac{2}{1+a^2}\qquad \tanh:\ \sigma^2\approx1`,
     R`Balanced initial variances, where a weight has variance \(\sigma^2/n\) and \(a\) is the slope on the left.`, R`使前后平衡的初始方差；单个权重的方差为 \(\sigma^2/n\)，\(a\) 是左侧斜率。`]
  ],
  example: {
    title: 'What ten per cent does in fifty layers',
    en: R`Take ReLU weights ten per cent too small. The gradient shrinks by \(0.9\) per layer, and \(0.9^{49}\approx0.006\). Ten per cent too large gives \(1.1^{49}\approx107\). Between the two lies a factor of almost twenty thousand.`,
    zh: R`ReLU 的权重小 10%，梯度每层乘 \(0.9\)，\(0.9^{49}\approx0.006\)；大 10% 则是 \(1.1^{49}\approx107\)。两者相差近两万倍。`
  },
  traps: [
    [R`Vanishing gradients are a problem of the early layers. The last layers still learn, so the loss falls a little and the failure is easy to miss.`, R`梯度消失伤的是前面的层。最后几层照样在学，损失会下降一点，所以这种失败容易被忽略。`],
    [R`Adam rescales small gradients, but it does not repair this. A gradient of \(10^{-30}\) is below the \(\epsilon\) in its denominator, and it is mostly rounding error.`, R`Adam 能放大小梯度，但救不了这种情况：\(10^{-30}\) 的梯度比分母里的 \(\epsilon\) 还小，而且基本只剩舍入误差。`]
  ],
  data: [R`Computed in your browser: a random fully connected network with 50 layers of 64 units and 16 random inputs. The numbers change with the random weights; press the button to see how much.`, R`在浏览器里实时计算：50 层、每层 64 个单元的随机全连接网络，16 个随机输入。数值会随随机权重变化，按按钮可以看到变化有多大。`],
  recall: [
    { q: [R`Why is the initial weight variance for ReLU twice that for tanh?`, R`为什么 ReLU 的初始权重方差是 tanh 的两倍？`],
      a: [R`Half of the ReLU units have slope zero, so only half of the squared gradient passes. Doubling the variance compensates.`, R`一半 ReLU 单元斜率为零，梯度平方只通过一半；方差加倍正好补回来。`] },
    { q: [R`A 50-layer network without normalization has a factor of 0.95 per layer. What reaches the first layer?`, R`没有归一化的 50 层网络，每层因子为 0.95，第一层还能收到多少？`],
      a: [R`About \(0.95^{49}\approx0.08\) of the gradient. Still usable, but at 200 layers it would be \(4\times10^{-5}\).`, R`约 \(0.95^{49}\approx0.08\)，还能用；到 200 层就只剩 \(4\times10^{-5}\) 了。`] }
  ],
  read: [
    { who: 'He et al.', yr: '2015', t: 'Delving Deep into Rectifiers: Surpassing Human-Level Performance on ImageNet Classification', id: '1502.01852', why: [R`Section 2.2 derives the initialization in one page.`, R`第 2.2 节用一页推出这个初始化。`] },
    { who: 'Schoenholz et al.', yr: '2016', t: 'Deep Information Propagation', id: '1611.01232', why: [R`The theory behind the factor χ and the balance between vanishing and exploding.`, R`因子 χ 以及“消失与爆炸之间的平衡”背后的理论。`] }
  ],
  overlap: { text: R`Vanishing gradients, ReLU and initialization are examinable (Module 06, section 6.1).`, go: ['backprop', 'trainable'] }
});

/* ---------------------------------------------------------------- 9 */
TWO.push({
  id: 'acts', part: 'acts', vis: 'acts', depth: 0.56, minutes: 4,
  title: 'After Leaky ReLU: smooth, gated, learned',
  kicker: 'The newer functions keep the open right side of ReLU and rebuild the left: no corner, no dead zone, often a small dip.',
  formula: R`\mathrm{SwiGLU}(x)=\mathrm{SiLU}(W_1x)\odot(W_2x)`,
  say: R`On the left is the activation function and its slope. On the right is what the optimizer feels: I take a tiny network, move its weights along a straight line, and plot the slope of the loss on the way.`,
  beats: [
    { t: R`ReLU: a corner and a dead half`,
      do: (ui, fig) => fig.set('relu'),
      say: R`ReLU has a corner, so the slope of the loss jumps whenever one example crosses the corner of one unit. The optimizer walks over smooth patches that are joined by creases, and inside one patch nothing tells it what the next one looks like.` },
    { t: R`GELU and SiLU: the corner is gone`,
      do: (ui, fig) => fig.set('silu'),
      say: R`The Gaussian and the sigmoid version round the corner off. Now the slope changes continuously, so the gradient at this point says something about the gradient a little further on. There is also a small dip on the left, where the function turns down before it goes back to zero.` },
    { t: R`GoLU and xIELU: the latest shapes`,
      do: (ui, fig) => fig.set('golu'),
      say: R`GoLU, from 2025, uses an asymmetric gate. xIELU, from late 2024, was designed the other way round: choose the slope you want, integrate, and let the network train the shape. A Swiss open model with 70 billion weights uses it.` },
    { t: R`In practice: one stream gates another`,
      do: (ui, fig) => fig.set('silu'),
      say: R`And what do today's language models use? Mostly SiLU inside a gate, called SwiGLU. One linear map of the input passes through SiLU and multiplies a second linear map. The author of that paper wrote that he attributes the success of these layers to divine benevolence, and a better theory is still missing.` }
  ],
  idea: [
    [R`Three things an optimizer wants from an activation. The slope should not vanish where the inputs live. The outputs should be centred near zero, because a constant offset adds one very steep direction to the loss and raises the condition number. And the slope should change continuously, so that a gradient remains valid a little further along.`,
     R`优化器希望激活函数具备三点：在输入经常落到的地方斜率不要消失；输出的平均值接近零，因为恒定的偏移会给损失加上一个非常陡的方向、抬高条件数；斜率要连续变化，这样梯度往前走一小段仍然有效。`],
    [R`From Leaky ReLU to GELU. Leaky ReLU (2013) and PReLU repair the dead half with a small slope. ELU (2015) saturates at \(-1\), which pulls the mean towards zero. GELU (2016) and SiLU or Swish (2017) multiply the input by a smooth gate between zero and one. They keep the large slope on the right, are smooth everywhere and pass small negative values. Mish (2019) is a close relative.`,
     R`从 Leaky ReLU 到 GELU：Leaky ReLU（2013）和 PReLU 用一个小斜率救活左半边；ELU（2015）在 \(-1\) 处饱和，把均值拉向零；GELU（2016）和 SiLU，也叫 Swish（2017），用一个 0 到 1 之间的光滑门去乘输入。它们右侧斜率依旧大，处处光滑，还允许小的负值通过。Mish（2019）是它们的近亲。`],
    [R`Gated units. In a GLU the gate and the signal come from two different linear maps, so the network learns when to let a feature through. The output is a product of two functions of the input, which is a richer building block than a single bent line. The price is a third weight matrix, so the hidden width is cut to about two thirds to keep the number of weights equal.`,
     R`门控单元：在 GLU 里，门和信号来自两个不同的线性映射，网络自己学会什么时候放行某个特征。输出是输入的两个函数之积，比单独一条折线的表达力更强。代价是多了一个权重矩阵，所以隐藏层宽度要缩到约三分之二，参数量才持平。`],
    [R`The newest proposals. xIELU (2024) starts from the slope: growing on the right, allowed to become negative on the left, with trainable parameters. GoLU (2025) uses the asymmetric Gompertz curve as its gate. Dynamic Tanh, or DyT, (2025) goes further and replaces the normalization layer itself by an element-wise function. The gains over GELU that these papers report are small, often a fraction of a per cent in accuracy.`,
     R`最新的方案：xIELU（2024）从斜率出发来设计——右侧递增，左侧允许变负，参数可训练；GoLU（2025）用不对称的 Gompertz 曲线做门；Dynamic Tanh（DyT，2025）更进一步，用逐元素的函数直接取代归一化层。这些论文报告的相对 GELU 的提升都不大，准确率往往只差零点几个百分点。`]
  ],
  table: { title: 'Which one is used where',
    head: ['Function', 'Formula', 'Examples'],
    rows: [
      ['ReLU, 2010', R`\(\max(0,z)\)`, 'T5; still common in vision networks'],
      ['GELU, 2016', R`\(z\,\Phi(z)\)`, 'BERT, GPT-2, ViT; gated in Gemma 3 and 4'],
      ['SiLU or Swish, 2017', R`\(z\,\sigma(z)\)`, 'inside SwiGLU: Llama, Mistral, Qwen3, DeepSeek-V4, GLM, gpt-oss'],
      ['Squared ReLU, 2021', R`\(\max(0,z)^2\)`, 'Nemotron'],
      ['xIELU, 2024', R`\(\alpha_pz^2+\beta z\) for \(z>0\)`, 'Apertus 8B and 70B'],
      ['GoLU, 2025', R`\(z\,e^{-e^{-z}}\)`, 'research']
    ]
  },
  formulas: [
    [R`\mathrm{GELU}(z)=z\,\Phi(z),\qquad \mathrm{SiLU}(z)=\frac{z}{1+e^{-z}},\qquad \mathrm{GoLU}(z)=z\,e^{-e^{-z}}`,
     R`Three self-gated functions: the input times a smooth step.`, R`三种自门控函数：输入乘以一个光滑的台阶。`],
    [R`\mathrm{SwiGLU}(x)=\big(\mathrm{SiLU}(xW_1)\odot xW_2\big)W_3,\qquad d_{\text{hidden}}\approx\tfrac23\cdot4d`,
     R`The feed-forward layer of most current language models.`, R`目前多数语言模型的前馈层。`]
  ],
  traps: [
    [R`Smooth does not mean better by itself. A smooth function without normalization can be harder to train than ReLU, as the previous slide shows.`, R`光滑本身并不等于更好：没有归一化时，光滑函数可能比 ReLU 更难训练，上一页已经看到了。`],
    [R`Do not expect the activation to rescue a run. Among GELU, SiLU and their gated forms the differences are small compared with those between learning rates.`, R`别指望换个激活函数就能救活训练：GELU、SiLU 及其门控形式之间的差别，远小于学习率不同带来的差别。`]
  ],
  open: [
    [R`Settled: no slope means no learning; gated smooth units win small but repeatable improvements in Transformers.`, R`已有定论：没有斜率就没有学习；在 Transformer 里，光滑的门控单元能带来不大但可重复的提升。`],
    [R`Open: why gates help. Swish was found by automatic search, GLU variants by trial. Nobody can yet compute the best activation for a given network.`, R`尚无定论：门控为什么有效。Swish 是自动搜索搜出来的，GLU 变体是试出来的，目前没有人能替一个给定的网络算出最好的激活函数。`]
  ],
  data: [R`The curves are drawn from the formulas; xIELU with the initial parameters of its reference implementation. The right chart is a network with 2 inputs, 5 hidden units and 6 examples. The table lists the default setting of each model in the Hugging Face transformers library, version 5.27.`, R`曲线按公式绘制，xIELU 用的是参考实现的初始参数。右图是一个 2 输入、5 隐藏单元、6 个样本的小网络。表格列的是 Hugging Face transformers 库 5.27 版中各模型的默认设置。`],
  recall: [
    { q: [R`Name two ways in which GELU or SiLU is kinder to an optimizer than ReLU.`, R`说出 GELU 或 SiLU 比 ReLU 对优化器更友好的两点。`],
      a: [R`There is no dead region with exactly zero slope for moderate negative inputs, and the slope is continuous, so the gradient changes gradually along a step.`, R`中等大小的负输入处没有斜率恰好为零的死区；斜率连续，沿着一步走时梯度是逐渐变化的。`] },
    { q: [R`What is the difference between SiLU and SwiGLU?`, R`SiLU 和 SwiGLU 有什么区别？`],
      a: [R`SiLU gates an input by itself. SwiGLU passes one linear map of the input through SiLU and multiplies it with a second linear map, so signal and gate are learned separately.`, R`SiLU 是输入给自己当门；SwiGLU 把输入的一个线性映射过 SiLU，再与另一个线性映射相乘，信号和门分别学习。`] },
    { q: [R`Why does an activation with a positive mean output make optimization harder?`, R`为什么输出均值为正的激活函数会让优化更难？`],
      a: [R`The common offset creates one direction in weight space in which all units add up. The loss is very steep there, so \(\lambda_{\max}\) and the condition number grow.`, R`共同的偏移让权重空间里出现一个“所有单元同向叠加”的方向，损失在那里特别陡，\(\lambda_{\max}\) 和条件数都变大。`] }
  ],
  read: [
    { who: 'Shazeer', yr: '2020', t: 'GLU Variants Improve Transformer', id: '2002.05202', why: [R`Five pages; the source of SwiGLU and of the joke.`, R`只有五页，SwiGLU 和那句玩笑都出自这里。`] },
    { who: 'Huang and Schlag', yr: '2024', t: 'Deriving Activation Functions Using Integration', id: '2411.13010', why: [R`xIELU: design the slope first.`, R`xIELU：先设计斜率。`] },
    { t: 'Gompertz Linear Units (GoLU)', yr: '2025', id: '2502.03654', why: [R`Compares many activations across vision and language tasks.`, R`在视觉和语言任务上比较了多种激活函数。`] },
    { who: 'Zhu, Chen, He, LeCun and Liu', yr: '2025', t: 'Transformers without Normalization', id: '2503.10622', why: [R`DyT: an activation-like function in place of LayerNorm.`, R`DyT：用类似激活函数的运算取代 LayerNorm。`] }
  ]
});

/* ---------------------------------------------------------------- 10 */
TWO.push({
  id: 'bn', part: 'norm', vis: 'bn', depth: 0.63, minutes: 4,
  title: 'Batch norm makes the slope trustworthy',
  kicker: 'It was introduced to stop layer inputs from drifting. What it changes is how far ahead the gradient can be believed.',
  formula: R`\hat z=\frac{z-\mu_B}{\sqrt{\sigma_B^2+\epsilon}},\qquad \mathrm{BN}(z)=\gamma\,\hat z+\beta`,
  credit: 'Ioffe and Szegedy, 2015. Santurkar et al., 2018',
  say: R`Batch normalization subtracts the mean and divides by the standard deviation of each unit over the mini-batch, and then learns a new scale and offset. The original paper said it works because the inputs of each layer stop drifting. Three years later a careful study found that the drift hardly matters. What matters is the shape of the loss, and we can measure that on a small network.`,
  beats: [
    { t: R`Without it: the slope soon lies`,
      do: (ui, fig) => fig.view('plain'),
      say: R`This is a network with eight hidden layers. At every training step I look ahead along the negative gradient, up to half a unit, and record the lowest and the highest loss I would meet. Without batch norm the band explodes after about sixty steps. The gradient promises a way down, and a little further on the loss is ten times higher.` },
    { t: R`With it: the slope keeps its word`,
      do: (ui, fig) => fig.view('both'),
      say: R`The same network with batch norm, same start, same learning rate. The band is narrow, and it stays below the current loss. Wherever you stop within that distance, you are better off than before.` },
    { t: R`So the step may be ten times longer`,
      do: (ui, fig) => fig.view('lr'),
      say: R`That is what we gain. Each point is the final loss for one learning rate. Without batch norm, training breaks down above 0.3. With it, a learning rate of 3 still works. At small learning rates the two networks end up equally good, so what batch norm really gives you is the longer step.` }
  ],
  idea: [
    [R`What the layer does. For every unit it computes the mean \(\mu_B\) and the variance \(\sigma_B^2\) over the current mini-batch, standardizes the input and applies a trainable scale \(\gamma\) and offset \(\beta\). At test time running averages take the place of the batch statistics.`,
     R`这一层做了什么：对每个单元，在当前小批量上算出均值 \(\mu_B\) 和方差 \(\sigma_B^2\)，把输入标准化，再乘以可训练的 \(\gamma\)、加上 \(\beta\)。测试时用滑动平均代替批统计量。`],
    [R`The first explanation, and why it fell. Ioffe and Szegedy argued that the distribution of a layer's inputs keeps shifting while the layers before it learn, and called this internal covariate shift. Santurkar and co-authors added random noise after the batch-norm layers, so that the distributions shifted even more than without normalization, and training was still fast. The shift cannot be the reason.`,
     R`最初的解释为什么站不住：Ioffe 和 Szegedy 认为，前面的层在学习时，后面层的输入分布会不断漂移，他们称之为内部协变量偏移。Santurkar 等人在 BN 层之后故意加入随机噪声，让分布漂移得比不用 BN 时还厉害，训练依然很快。所以漂移不是原因。`],
    [R`The explanation that held. Batch norm makes the loss smoother along the path of training: its value and its gradient change more slowly as we move. In the words of part 1, the effective \(L\) in the step limit \(2/L\) becomes smaller, so larger steps are stable. The figure repeats their measurement on a network small enough to run on a laptop.`,
     R`站得住的解释：BN 让训练路径上的损失更平滑，移动时损失值和梯度都变化得更慢。用第一部分的话说，步长上限 \(2/L\) 里的有效 \(L\) 变小了，所以更大的步子也稳定。图里用一个笔记本就能跑的小网络重复了他们的测量。`],
    [R`Its relatives. Layer norm standardizes over the units of one example instead of over the batch, so it works for any batch size and for sequences. RMSNorm drops the mean and only rescales, and it is what most language models use. All of them share the property on the next slide: the output does not change when the incoming weights are rescaled.`,
     R`它的近亲：Layer norm 在单个样本的各单元之间做标准化，不依赖批量大小，适合序列；RMSNorm 连均值也不减，只做缩放，是多数语言模型的选择。它们都有下一页要讲的性质：把输入侧的权重整体放大或缩小，输出不变。`]
  ],
  formulas: [
    [R`\mu_B=\frac1B\sum_{i}z_i,\qquad \sigma_B^2=\frac1B\sum_i(z_i-\mu_B)^2`,
     R`Statistics of one unit over the mini-batch.`, R`一个单元在小批量上的统计量。`],
    [R`\max_{0\le s\le S}L\big(\theta-s\,\nabla L(\theta)\big)\;-\;\min_{0\le s\le S}L\big(\theta-s\,\nabla L(\theta)\big)`,
     R`What the first two views show: how much the loss varies when we look ahead along the gradient. Here \(S=0.5\).`, R`前两个视图画的就是它：沿梯度往前看时损失的变化幅度，这里 \(S=0.5\)。`]
  ],
  traps: [
    [R`Batch norm does not make a well-tuned small network better. In our experiment both reach about the same loss at a learning rate of 0.1.`, R`BN 并不会让调好的小网络变得更好：在我们的实验里，学习率为 0.1 时两者的损失差不多。`],
    [R`Examples in a batch influence each other through \(\mu_B\) and \(\sigma_B\). With very small batches the statistics are noisy, and in training and test mode the layer computes different things. Many bugs come from forgetting to switch the mode.`, R`同一批的样本会通过 \(\mu_B\)、\(\sigma_B\) 互相影响；批量很小时统计量噪声大；训练和测试模式下这一层算的东西不同，忘记切换模式是常见的 bug。`]
  ],
  open: [
    [R`Settled: it allows larger learning rates, it makes the loss smoother along the path, and drift is not the main reason.`, R`已有定论：它允许更大的学习率，让路径上的损失更平滑；分布漂移不是主要原因。`],
    [R`Open: a full theory for deep networks. Several mechanisms act together: smoothing, the automatic step size of the next slide, and better behaviour of the signal at the start. Since 2025, networks without any normalization layer (DyT, Derf) match or beat it, which shows that the layer is one way to get these effects and not the only one.`, R`尚无定论：深层网络的完整理论。几种机制同时在起作用：平滑、下一页的自动步长、以及初始阶段信号更健康。2025 年以来，完全没有归一化层的网络（DyT、Derf）也能追平甚至超过它，说明这一层只是获得这些效果的途径之一。`]
  ],
  data: [R`Recorded runs: a ReLU network with 8 hidden layers of 64 units on the 1,437 training digits of scikit-learn, plain SGD, batches of 128, 300 steps, median of 5 seeds. The bands use a learning rate of 0.03 for both networks. Script: tools/tutorial-dl/experiments/e2_batchnorm.py.`, R`数据来自实际训练记录：8 个隐藏层、每层 64 个单元的 ReLU 网络，scikit-learn 自带的 1,437 张手写数字，普通 SGD，批量 128，训练 300 步，取 5 个随机种子的中位数。前两个视图里两个网络的学习率都是 0.03。脚本：tools/tutorial-dl/experiments/e2_batchnorm.py。`],
  recall: [
    { q: [R`How did Santurkar et al. show that internal covariate shift is not the reason?`, R`Santurkar 等人怎样说明“内部协变量偏移”不是原因？`],
      a: [R`They injected noise after batch norm, so that the distributions drifted more than without it, and training stayed as fast as with ordinary batch norm.`, R`他们在 BN 之后注入噪声，使分布比不用 BN 时漂移得更厉害，训练速度却和正常 BN 一样快。`] },
    { q: [R`Translate “batch norm smooths the loss” into the language of part 1.`, R`用第一部分的语言说明“BN 让损失更平滑”。`],
      a: [R`The gradient changes more slowly along the path, so the effective smoothness constant \(L\) is smaller and the stable step \(2/L\) is larger.`, R`梯度沿路径变化更慢，有效的光滑常数 \(L\) 更小，稳定步长 \(2/L\) 更大。`] }
  ],
  read: [
    { who: 'Santurkar, Tsipras, Ilyas and Madry', yr: '2018', t: 'How Does Batch Normalization Help Optimization?', id: '1805.11604', why: [R`The paper behind this slide. Figure 4 is the measurement you see here.`, R`这一页依据的论文，图 4 就是这里看到的测量。`] },
    { who: 'Bjorck et al.', yr: '2018', t: 'Understanding Batch Normalization', id: '1806.02375', why: [R`Argues from the other side: the main benefit is the larger learning rate it permits.`, R`从另一个角度论证：主要好处是允许更大的学习率。`] }
  ],
  overlap: { text: R`Batch norm and layer norm are examinable (Module 06, section 6.2).`, go: ['trainable'] }
});

/* ---------------------------------------------------------------- 11 */
TWO.push({
  id: 'scale', part: 'norm', vis: 'scale', depth: 0.69, minutes: 3, optional: true,
  title: 'With normalization, only direction counts',
  kicker: 'Doubling the weights changes nothing, so their length turns into a hidden step size. Weight decay is what controls it.',
  formula: R`L(cw)=L(w)\;\Rightarrow\;\nabla L\perp w,\qquad \eta_{\text{eff}}=\frac{\eta}{\lVert w\rVert^2}`,
  credit: 'Van Laarhoven, 2017. Li, Lyu and Arora, 2020. Hyperball: Wen et al., 2026',
  say: R`If a layer is followed by normalization, multiplying its weights by two changes nothing. So the loss depends only on the direction of the weight vector. On the map all contour lines are rays from the origin, and the dark ray is the best direction.`,
  beats: [
    { t: R`No decay: the steps wither`,
      do: (ui, fig) => fig.set('none'),
      say: R`The gradient always points sideways, never along the radius. By Pythagoras every sideways step makes the vector a little longer. A longer vector turns less for the same step, so progress slows down, although nobody touched the learning rate.` },
    { t: R`Weight decay: a balance`,
      do: (ui, fig) => fig.set('decay'),
      say: R`Weight decay pulls the vector back. After a while the two effects cancel, the length settles, and the vector turns by the same angle at every step. That angle is the square root of two times learning rate times decay. So in front of a normalization layer the role of weight decay is to set the speed, and the usual explanation, that it keeps the model simple, does not apply.` },
    { t: R`Or fix the length outright`,
      do: (ui, fig) => fig.set('fixed'),
      say: R`If the length is only a hidden step size, why let it float? One of the newest ideas, called Hyperball, from June 2026, keeps the length of every weight matrix fixed and drops weight decay. The authors report that language models reach the same loss with twenty to thirty per cent less training text. Six weeks later another group replied with a paper called Hyperball May Not Be a Free Lunch, so this debate is still going on.` }
  ],
  idea: [
    [R`Scale invariance. Write \(L(cw)=L(w)\) for all \(c>0\) and differentiate with respect to \(c\) at \(c=1\): the result is \(\nabla L(w)^\top w=0\). The gradient is perpendicular to the weights. Differentiating with respect to \(w\) gives \(\nabla L(cw)=\nabla L(w)/c\): longer weights have smaller gradients.`,
     R`尺度不变性：对任意 \(c>0\) 有 \(L(cw)=L(w)\)。在 \(c=1\) 处对 \(c\) 求导，得到 \(\nabla L(w)^\top w=0\)，即梯度与权重垂直；对 \(w\) 求导则得到 \(\nabla L(cw)=\nabla L(w)/c\)，权重越长，梯度越小。`],
    [R`The hidden step size. What counts is the angle by which the weights turn. A step of size \(\eta\) times a gradient that shrinks like \(1/\lVert w\rVert\), seen from a distance \(\lVert w\rVert\), turns the vector by an angle proportional to \(\eta/\lVert w\rVert^2\). So the length of the weights acts as a learning-rate schedule that nobody wrote down.`,
     R`隐藏的步长：真正起作用的是权重转过的角度。步长 \(\eta\) 乘以随 \(1/\lVert w\rVert\) 缩小的梯度，再从距离 \(\lVert w\rVert\) 处看过去，转角正比于 \(\eta/\lVert w\rVert^2\)。所以权重的长度相当于一个谁也没写下来的学习率计划。`],
    [R`The balance. Per step, weight decay shrinks \(\lVert w\rVert^2\) by the fraction \(2\eta\lambda\), and the sideways step increases it by \(\eta^2\lVert g\rVert^2\). Setting the two equal gives a turn of \(\sqrt{2\eta\lambda}\) per step. It depends on the product \(\eta\lambda\) only. In normalized networks the two settings are really one, and people call the product the intrinsic learning rate.`,
     R`平衡点：每一步，权重衰减使 \(\lVert w\rVert^2\) 按比例缩小 \(2\eta\lambda\)，侧向的一步使它增加 \(\eta^2\lVert g\rVert^2\)。两者相等时，每步转角为 \(\sqrt{2\eta\lambda}\)，只取决于乘积 \(\eta\lambda\)。在有归一化的网络里，这两个超参数其实是一个，这个乘积也叫内在学习率。`],
    [R`What follows in 2026. Instead of letting weight decay find a balance, Wen and co-authors fix the length of both the weights and the update. They report that the same loss is reached with 20 to 30% fewer tokens, and that a learning rate tuned on a small model carries over better to a larger one. A reply, Hyperball May Not Be a Free Lunch, appeared six weeks later. When you read the two, keep the mechanism of this slide in mind: a fixed length makes the learning rate the only thing that sets the turn per step.`,
     R`2026 年的后续：Wen 等人不再让权重衰减去找平衡，而是把权重和更新量的长度都固定下来。他们报告说，达到同样的损失可以少用 20% 到 30% 的 token，而且在小模型上调好的学习率更容易搬到大模型上。六周后出现了一篇回应《Hyperball May Not Be a Free Lunch》。读这两篇时，记住这一页的机制：长度固定之后，每步转角就只由学习率决定。`]
  ],
  formulas: [
    [R`\lVert w_{t+1}\rVert^2=(1-\eta\lambda)^2\lVert w_t\rVert^2+\eta^2\lVert g_t\rVert^2`,
     R`Length after one step, because the gradient is perpendicular to the weights.`, R`因为梯度与权重垂直，一步之后的长度由勾股定理给出。`],
    [R`\text{turn per step at balance}\;\approx\;\frac{\eta\lVert g\rVert}{\lVert w\rVert}=\sqrt{2\eta\lambda}`,
     R`Rotational equilibrium for SGD. Check it in the figure with other values of \(\eta\) and \(\lambda\).`, R`SGD 的旋转平衡。可以在图里换别的 \(\eta\)、\(\lambda\) 验证。`]
  ],
  example: {
    title: 'How fast does a normalized layer turn?',
    en: R`With \(\eta=0.1\) and \(\lambda=5\times10^{-4}\), a common setting for ResNets, the turn is \(\sqrt{2\cdot0.1\cdot5\times10^{-4}}=0.01\) radians, or about \(0.6^\circ\) per step.`,
    zh: R`ResNet 的常用设置 \(\eta=0.1\)、\(\lambda=5\times10^{-4}\) 下，每步转角为 \(\sqrt{2\cdot0.1\cdot5\times10^{-4}}=0.01\) 弧度，约 \(0.6^\circ\)。`
  },
  traps: [
    [R`“Weight decay prevents overfitting by keeping weights small” is not the right story for a normalized layer. Its function does not depend on the size of the weights.`, R`对带归一化的层来说，“权重衰减让权重变小从而防止过拟合”这个说法不成立：它的函数与权重大小无关。`],
    [R`Not every weight is scale-invariant. The last layer, the embeddings and the parameters of the normalization itself are not, and there weight decay does act as a penalty.`, R`并非所有权重都具有尺度不变性：最后一层、词嵌入、归一化层自身的参数都没有，在那里权重衰减确实起惩罚作用。`]
  ],
  recall: [
    { q: [R`Why does the length of a normalized weight vector grow without weight decay?`, R`没有权重衰减时，带归一化的权重向量为什么会越来越长？`],
      a: [R`The gradient is perpendicular to the vector, so each step adds a sideways piece, and by Pythagoras the length can only increase.`, R`梯度与向量垂直，每一步都加上一段侧向位移，由勾股定理，长度只增不减。`] },
    { q: [R`In such a layer, what is the effect of doubling the weight decay?`, R`对这样的层，权重衰减加倍会怎样？`],
      a: [R`The equilibrium length falls and the turn per step grows by \(\sqrt2\). It acts like a larger learning rate.`, R`平衡长度变短，每步转角增大到 \(\sqrt2\) 倍，效果相当于更大的学习率。`] }
  ],
  read: [
    { who: 'Van Laarhoven', yr: '2017', t: 'L2 Regularization versus Batch and Weight Normalization', id: '1706.05350', why: [R`Nine pages, and the first clear statement of the effect.`, R`九页，最早把这个效应讲清楚。`] },
    { who: 'Li, Lyu and Arora', yr: '2020', t: 'Reconciling Modern Deep Learning with Traditional Optimization Analyses: The Intrinsic Learning Rate', id: '2010.02916', why: [R`The product ηλ as the quantity that matters.`, R`说明真正起作用的是乘积 ηλ。`] },
    { who: 'Wen, Dang, Lyu, Ma and Liang', yr: '2026', t: 'Fantastic Pretraining Optimizers and Where to Find Them II: Hyperball Optimization', id: '2606.16899', why: [R`Fix the norm instead of decaying it.`, R`不做衰减，直接固定范数。`] },
    { t: 'Hyperball May Not Be a Free Lunch', yr: '2026', id: '2607.22444', why: [R`The reply. Read the two side by side.`, R`对上一篇的回应，建议两篇对照着读。`] }
  ]
});
