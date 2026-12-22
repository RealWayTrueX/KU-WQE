/* Part 2, slides 16 to 19: weight decay, grokking and the summary; then the study plan. */

/* ---------------------------------------------------------------- 16 */
TWO.push({
  id: 'decay', part: 'rest', vis: 'floor', depth: 0.93, minutes: 3,
  title: 'Weight decay pulls along the valley floor',
  kicker: 'A large network has many perfect solutions. The gradient stops at the first one it meets. Weight decay keeps walking.',
  formula: R`\theta\leftarrow(1-\eta\lambda)\,\theta-\eta\,\nabla L(\theta)`,
  credit: 'Two phases: Lyu et al., 2023. Boursier, Pesme and Dragomir, 2025',
  say: R`Now the fifth lever, weight decay. This is the smallest model with many perfect solutions. It has two weights, a and b, its output is a times b, and the target is one. Every point on the dotted curve has zero loss. The dashed circles mark weights of equal length.`,
  beats: [
    { t: R`No decay: it stops at the first solution`,
      do: (ui, fig) => fig.set(0),
      say: R`Without decay it takes a few steps to reach the curve, and there the gradient is zero. Nothing will ever move again. The solution is perfect on the training data, but it is lopsided: one weight is large and the other small, only because we happened to start there.` },
    { t: R`A little decay: a second, slow walk`,
      do: (ui, fig) => fig.set(0.01),
      say: R`With a little decay the first phase looks the same. Then a second one begins. The walker creeps along the floor towards the shortest weights, and that takes more than a thousand steps. During all this time the training loss is almost zero. If you only watch the loss, you think that nothing is happening.` },
    { t: R`Four times the decay, a quarter of the time`,
      do: (ui, fig) => fig.set(0.04),
      say: R`Make the decay four times stronger, and the slow walk is four times shorter. Keep this picture in mind: a fast fall onto the floor, a slow walk along it, and a speed that is set by weight decay. It is the whole explanation of grokking in two dimensions.` }
  ],
  idea: [
    [R`Why there are many solutions. A network with more weights than constraints can fit its training data in infinitely many ways, and these solutions form connected valleys of zero loss. On such a floor the gradient vanishes, so the data have nothing more to say about which point is best. Something else has to choose.`,
     R`为什么有很多解：权重数量多于约束时，拟合训练数据的方式有无穷多种，这些解连成损失为零的谷底。在谷底梯度为零，数据不再能说明哪一点更好，必须由别的东西来选。`],
    [R`Two clocks. Falling to the floor takes about \(1/(\eta\,\lambda_{\text{curv}})\) steps, where \(\lambda_{\text{curv}}\) is the curvature across the valley. Moving along the floor takes about \(1/(\eta\lambda)\) steps, where \(\lambda\) is the weight decay. The second number is often a thousand times larger, so the two phases look like separate events.`,
     R`两个时钟：落到谷底大约需要 \(1/(\eta\,\lambda_{\text{curv}})\) 步，其中 \(\lambda_{\text{curv}}\) 是横穿山谷方向的曲率；沿谷底移动大约需要 \(1/(\eta\lambda)\) 步，其中 \(\lambda\) 是权重衰减。后者常常大上千倍，所以两个阶段看起来像两件不相干的事。`],
    [R`Where it ends. On the floor, weight decay solves a cleaner problem: among all solutions with zero loss, find the one with the smallest weights. In this example that is \(a=b=1\). It is also the flattest point of the floor, because the curvature across the valley equals \(a^2+b^2\), the squared length of the weights. Here “short”, “balanced” and “flat” mean the same solution. In real networks they are related, but not identical.`,
     R`终点在哪：在谷底，权重衰减解的是一个更干净的问题：在所有零损失的解里，找权重最小的那个。这个例子里就是 \(a=b=1\)。它同时也是谷底最平的地方，因为横穿山谷的曲率等于 \(a^2+b^2\)，正是权重长度的平方。这里“短”“均衡”“平坦”指的是同一个解；真实网络里三者相关，但并不等同。`],
    [R`Three jobs of weight decay. In part 1 it was a penalty that trades a little training error for smaller weights. In front of a normalization layer it sets the effective learning rate. On a floor of perfect solutions it decides where training ends. Modern networks have all three at once, which is why its effect is so hard to explain in one sentence.`,
     R`权重衰减的三份工作：在第一部分，它是一个惩罚项，用一点训练误差换更小的权重；在归一化层前面，它决定有效学习率；在全是完美解的谷底，它决定训练停在哪。现代网络里三者同时存在，所以很难用一句话说清它的作用。`]
  ],
  formulas: [
    [R`L(a,b)=\tfrac12(ab-1)^2,\qquad \lambda_{\max}(H)=a^2+b^2\;\text{ on the floor }ab=1`,
     R`The toy loss and its curvature across the valley.`, R`玩具损失，以及横穿山谷方向的曲率。`],
    [R`a_t^2-b_t^2\;\approx\;(a_0^2-b_0^2)\,e^{-2\eta\lambda t}`,
     R`For small steps the gradient leaves \(a^2-b^2\) unchanged, and only weight decay shrinks it. This is the slow clock, in a formula.`,
     R`步长很小时，梯度不改变 \(a^2-b^2\)，只有权重衰减在缩小它。这就是慢时钟的公式。`]
  ],
  example: {
    title: 'How long is the slow walk?',
    en: R`With \(\eta=0.1\) and \(\lambda=0.01\) the imbalance \(a^2-b^2\) halves every \(\ln 2/(2\cdot0.1\cdot0.01)\approx 350\) steps. The fast phase was over after a handful of steps.`,
    zh: R`\(\eta=0.1\)、\(\lambda=0.01\) 时，不平衡量 \(a^2-b^2\) 每 \(\ln2/(2\cdot0.1\cdot0.01)\approx350\) 步减半；而快的阶段只用了几步。`
  },
  traps: [
    [R`Zero training loss is not the end of training. With weight decay the weights keep moving, and the network can still change what it does on new data.`, R`训练损失到零并不是训练的终点。有权重衰减时权重仍在移动，网络对新数据的表现还可能变化。`],
    [R`Weight decay is not the only force along the floor. The noise of mini-batches also pushes, usually towards flatter places, and large steps at the edge of stability do so too.`, R`沿谷底的力不只权重衰减一种：小批量噪声也会推，通常推向更平的地方；在稳定性边缘的大步子也有类似作用。`]
  ],
  data: [R`Computed live: gradient descent with weight decay on \(\tfrac12(ab-1)^2\) from the start \((0.4,\,2.15)\) with \(\eta=0.1\). One frame of the animation covers more and more steps, so that both phases can be seen.`, R`实时计算：从 \((0.4,\,2.15)\) 出发，对 \(\tfrac12(ab-1)^2\) 做带权重衰减的梯度下降，\(\eta=0.1\)。动画里每一帧跨越的步数越来越多，这样两个阶段都看得到。`],
  recall: [
    { q: [R`Training loss has been zero for a long time. What can still change, and what drives it?`, R`训练损失早就是零了，还有什么会变？由什么推动？`],
      a: [R`The position on the floor of perfect solutions. Weight decay moves the weights along it towards smaller norm, at a speed proportional to \(\eta\lambda\).`, R`在“完美解”谷底上的位置。权重衰减以正比于 \(\eta\lambda\) 的速度，把权重沿谷底推向更小的范数。`] },
    { q: [R`Name three different jobs that weight decay can do.`, R`说出权重衰减可能承担的三种不同作用。`],
      a: [R`A penalty against large weights, the regulator of the effective step size before a normalization layer, and the force that selects one of many perfect solutions.`, R`限制权重变大的惩罚；归一化层前有效步长的调节器；在众多完美解中做选择的那股力。`] }
  ],
  read: [
    { who: 'Boursier, Pesme and Dragomir', yr: '2025', t: 'A Theoretical Framework for Grokking: Interpolation followed by Riemannian Norm Minimisation', id: '2505.20172', why: [R`The two phases of this slide, proved in general.`, R`在一般情形下证明了这一页的两个阶段。`] },
    { who: 'D’Angelo et al.', yr: '2023', t: 'Why Do We Need Weight Decay in Modern Deep Learning?', id: '2310.04415', why: [R`Argues that it is not classical regularization, for vision networks and for language models.`, R`从视觉网络和语言模型两方面论证：它并不是传统意义上的正则化。`] }
  ],
  overlap: { text: R`L2 and L1 regularization are examinable (Module 02 and Module 05).`, go: ['lasso', 'trainable'] }
});

/* ---------------------------------------------------------------- 17 */
TWO.push({
  id: 'grok', part: 'rest', vis: 'grok', depth: 1.0, minutes: 4,
  title: 'Grokking: first it memorizes, then it understands',
  kicker: 'A small network learns addition modulo 47. It answers every training problem correctly long before it can solve a single new one.',
  credit: 'Power et al., 2022',
  say: R`This is the most striking example of the slow walk. The task is addition modulo 47, like adding hours on a clock with 47 hours. On the left is the whole addition table. The network is shown 70% of the problems. The others are the test. It knows nothing about numbers. For the network, 5 and 6 are just two different symbols.`,
  beats: [
    { t: R`A few hundred steps: it has memorized`,
      do: (ui, fig) => fig.play(0.1, 0, 500),
      say: R`After a few hundred steps every problem it has seen is answered correctly, the blue cells. The new ones are all wrong. In a textbook this is overfitting, and here you would stop the training.` },
    { t: R`Ten times as long: almost nothing`,
      do: (ui, fig) => fig.play(0.1, 500, 3100),
      say: R`Suppose you forget to stop it. Ten times as many steps later, hardly anything has changed. The training accuracy is a hundred per cent, the training loss is tiny, and of the new problems about one in twenty-five is right.` },
    { t: R`Then it understands`,
      do: (ui, fig) => fig.play(0.1, 3100, 30000),
      say: R`And then, long after it has learned the training set by heart, the network starts to solve problems it has never seen. First a few, then many, and in the end practically all of them. This was named grokking.` },
    { t: R`Without weight decay it never comes`,
      do: (ui, fig) => fig.play(0, 0, 30000),
      say: R`Now the same network without weight decay. It memorizes just as fast. But then there is no force along the floor. Even after thirty thousand steps it does no better on new problems than guessing.` }
  ],
  idea: [
    [R`What is surprising. We are used to a test curve that follows the training curve, or that gets worse once the network overfits. Here the two are separated by thousands of steps. The training curve gives no hint that anything is still going on.`,
     R`令人意外的地方：我们习惯的测试曲线要么跟着训练曲线走，要么在过拟合后变差。这里两者相隔几千步，而训练曲线完全看不出还有什么在发生。`],
    [R`The explanation of the last slide applies. Memorizing and understanding are both perfect solutions on the training set, so both lie on the floor. Memorizing is found first, because it can be built quickly, one problem at a time. But it needs large weights, because every problem costs extra. The general rule is slower to build and needs smaller weights for the same confidence. Weight decay therefore pulls from the first solution towards the second.`,
     R`上一页的解释在这里适用：死记和理解在训练集上都是完美解，所以都在谷底。死记先被找到，因为它可以一题一题很快地搭起来；但每道题都要额外花权重，代价是权重很大。通用的规则搭得慢，但达到同样的把握只需要更小的权重。于是权重衰减把网络从前者拉向后者。`],
    [R`It is not as sudden as it looks. Accuracy only counts what is right in the end, so it hides slow progress. If you look inside the network, the part that solves the task grows steadily during the quiet period. The jump comes when it finally outweighs the memorized answers.`,
     R`其实没有看上去那么突然：准确率只统计最后答对没有，掩盖了缓慢的进展。打开网络看，真正会解题的那部分在平静期一直在长，等它终于压过死记的答案，准确率才跳上去。`],
    [R`Should you train longer, then? Usually not for this reason. Grokking is clean on small, exact tasks with little data and a suitable weight decay. In large language models there are signs of similar delays for single skills, but the total loss falls smoothly. The value of grokking is that it is a small model of a large question: why does training find solutions that generalize?`,
     R`那是不是该训练得更久？通常不必为此。Grokking 在规则精确、数据少、权重衰减合适的小任务上才这么干净。大语言模型里有迹象表明单项技能也存在类似的延迟，但总损失是平滑下降的。Grokking 的价值在于，它是一个大问题的小模型：训练为什么会找到能泛化的解？`]
  ],
  traps: [
    [R`Grokking is not the same as double descent. There the test error rises and falls as the model or the training time grows. Here the test accuracy simply waits and then jumps. The two are probably related.`, R`Grokking 不等于双下降：后者是测试误差随模型大小或训练时间先升后降；这里则是测试准确率先原地等待、再突然跳升。两者很可能有联系。`],
    [R`Read the axis: the steps are on a logarithmic scale. On a linear scale the memorizing phase would be a thin line at the left edge.`, R`注意横轴是对数刻度：换成线性刻度，死记阶段只是左边缘的一条细线。`]
  ],
  data: [R`Recorded runs. The network has one vector of 64 numbers for each of the 47 symbols, adds the two vectors, and passes the sum through 128 ReLU units. A problem and its mirror image, such as 3 + 5 and 5 + 3, count as one and are always on the same side of the split, which leaves 789 problems for training and 339 for the test. AdamW with a learning rate of 0.001 on the whole training set, 30,000 steps, double precision. Script: tools/tutorial-dl/experiments/e6_grokking.py.`,
    R`真实训练记录。网络给 47 个符号各配一个 64 维向量，把两个向量相加，再经过 128 个 ReLU 单元。互为镜像的题目（如 3 + 5 和 5 + 3）算同一道，总是分在同一边，因此训练题 789 道、测试题 339 道。用 AdamW、学习率 0.001、每步使用全部训练题，共 30,000 步，双精度计算。脚本：tools/tutorial-dl/experiments/e6_grokking.py。`],
  recall: [
    { q: [R`Why does the network memorize first, if the general rule is the better solution?`, R`既然通用规则更好，网络为什么先去死记？`],
      a: [R`Both give zero training loss, and memorizing is faster to build. The gradient takes the first solution it can reach.`, R`两者的训练损失都是零，而死记搭得更快；梯度会停在最先到达的那个解。`] },
    { q: [R`What does weight decay contribute?`, R`权重衰减起了什么作用？`],
      a: [R`It moves the weights along the floor of perfect solutions towards smaller norm. The general rule needs less norm than a memorized table, so the network ends up there.`, R`它把权重沿“完美解”的谷底推向更小的范数。通用规则所需的范数比死记一张表小，网络最终就停在那里。`] }
  ],
  read: [
    { who: 'Power et al.', yr: '2022', t: 'Grokking: Generalization Beyond Overfitting on Small Algorithmic Datasets', id: '2201.02177', why: [R`Ten pages, and the discovery itself.`, R`只有十页，就是最初的发现。`] },
    { who: 'Liu, Michaud and Tegmark', yr: '2022', t: 'Omnigrok: Grokking Beyond Algorithmic Data', id: '2210.01117', why: [R`Explains it by the length of the weights and produces it on images and text.`, R`用权重长度来解释，并在图像和文本上也造出了 grokking。`] }
  ]
});

/* ---------------------------------------------------------------- 18 */
TWO.push({
  id: 'why', part: 'rest', vis: 'why', depth: 0.96, minutes: 4,
  title: 'Weight decay sets the clock',
  kicker: 'More decay, less waiting, up to a point. The length of the weights shows when the change happens, and the numbers inside the network show what it learned.',
  formula: R`t_{\text{understood}}-t_{\text{memorized}}\;\propto\;\frac{1}{\eta\lambda}`,
  credit: 'Nanda et al., 2023. Varma et al., 2023',
  say: R`If the slow walk is the right explanation, it makes a prediction that we can test. The speed along the floor is proportional to the weight decay, so twice the decay should mean half the waiting time.`,
  beats: [
    { t: R`More decay, less waiting`,
      do: (ui, fig) => fig.view('delay'),
      say: R`Each dot is one training run. Blue is the step at which the training set is memorized, and for moderate decay that hardly changes. Magenta is the step at which the test problems are solved. The gap shrinks as the decay grows, just as predicted. At the far right it stops shrinking. The decay is now so strong that it disturbs the memorizing itself, and at five the network never gets as far as the rule.` },
    { t: R`The weights get long, then shorter`,
      do: (ui, fig) => fig.view('norm'),
      say: R`This is the length of the weight vector. While the network memorizes, it grows. With decay it then turns around and falls. Look at the dots, where the test problems are solved: they lie at nearly the same height for all three decays. It looks as if the weights have to come down to a certain length before the rule can take over. Without decay they never do.` },
    { t: R`What it learned: numbers on a circle`,
      do: (ui, fig) => fig.view('ring'),
      say: R`And what did it learn? These are the 47 numbers as the network stores them, seen from one side. At first they are scattered at random. In the end they sit on a circle, in a regular order. Adding a number has become a rotation. Nobody told the network that arithmetic on a clock is about angles. It arrived there because the weights that do it this way are short.` }
  ],
  idea: [
    [R`The clock. Along the floor the weights shrink by the fraction \(\eta\lambda\) per step, so every event there happens on the time scale \(1/(\eta\lambda)\). In our runs this holds almost exactly up to \(\lambda=1\): ten times the decay, a tenth of the wait. Beyond that the curve flattens. By the same argument, halving the learning rate should act like halving the decay.`,
     R`时钟：沿谷底，权重每步缩小 \(\eta\lambda\) 的比例，所以那里发生的一切都以 \(1/(\eta\lambda)\) 为时间尺度。在我们的实验里，直到 \(\lambda=1\) 都几乎严格成立：衰减大十倍，等待缩到十分之一；再往后曲线变平。按同样的道理，学习率减半应当与衰减减半效果相同。`],
    [R`What the circle means. To add \(a\) and \(b\) modulo \(P\), represent each number by an angle, \(2\pi k a/P\). Adding numbers then means adding angles, and full turns drop out by themselves, which is exactly what “modulo” asks for. The network uses a few such circles with different \(k\) at the same time and combines them. Nanda and co-authors took a trained network apart and found precisely this algorithm.`,
     R`圆圈意味着什么：要算 \(a+b\) 对 \(P\) 取模，可以把每个数表示成角度 \(2\pi ka/P\)。数相加就成了角度相加，转满一圈自动消去，这正是“取模”。网络同时用几个不同 \(k\) 的圆，再把结果合起来。Nanda 等人把训练好的网络拆开，发现的正是这个算法。`],
    [R`Efficiency in numbers. Varma and co-authors compare the two solutions by the norm they need to reach the same confidence. A memorized table needs more norm for every additional training example. The rule does not. So beyond a certain amount of data the rule is cheaper, and weight decay prefers it. Below that amount the network never groks, however long you wait.`,
     R`用数字看效率：Varma 等人比较两种解达到同样把握所需的范数。死记的表每多一个训练样本就要更多范数，规则则不用。所以数据超过某个量之后规则更便宜，权重衰减会偏向它；低于这个量，等多久也不会 grok。`],
    [R`Weight decay is not the only way. A 2025 paper shows that networks without any regularization fail for a more mundane reason: the logits grow until the softmax runs out of floating-point precision and the gradient becomes zero. If that is repaired, they can grok without weight decay. What matters is that some force keeps acting after the training loss has become small, and that it favours simple solutions.`,
     R`权重衰减不是唯一途径：2025 年的一篇论文指出，没有任何正则化的网络失败，有一个更平凡的原因：logits 越长越大，直到 softmax 超出浮点精度，梯度变成零。修好这一点，不用权重衰减也能 grok。关键在于：训练损失变得很小之后，仍要有某种力在起作用，并且偏向简单的解。`]
  ],
  formulas: [
    [R`\cos\!\Big(\tfrac{2\pi k(a+b-c)}{P}\Big)\;\text{is largest for }c\equiv a+b\pmod P`,
     R`How the network reads off the answer: it scores every candidate \(c\) by such cosines, summed over a few frequencies \(k\).`,
     R`网络怎样读出答案：用这样的余弦给每个候选 \(c\) 打分，再对几个频率 \(k\) 求和。`]
  ],
  traps: [
    [R`“More weight decay is better” does not follow. At \(\lambda=5\) our network needs far longer to memorize and never reaches the rule, because it cannot keep weights that are large enough. Larger studies also find that the useful range is narrow.`, R`不能由此推出“权重衰减越大越好”：\(\lambda=5\) 时，我们的网络光是死记就慢得多，而且始终没学到规则，因为它维持不住足够大的权重。更大规模的研究也发现有用的范围很窄。`],
    [R`The circle is what this network learned in this run. With other settings, networks find other representations of the same rule.`, R`圆圈是这个网络在这次训练里学到的；换一种设置，网络可能用别的表示来实现同一条规则。`]
  ],
  open: [
    [R`Settled: the waiting time shortens with stronger decay in a certain range, and in modular addition the final algorithm is known in detail.`, R`已有定论：在一定范围内，衰减越强等待越短；模加法任务里，网络最终的算法已经被完整拆解。`],
    [R`Open: whether weight norm causes grokking or only accompanies it. One group reports experiments in which setting the norm by hand sets the delay. Others obtain grokking without weight decay at all. It is also unclear how much of this carries over to large models.`, R`尚无定论：权重范数究竟是 grokking 的原因，还是只是伴随现象。有研究人为设定范数，发现延迟随之改变；也有研究完全不用权重衰减就得到了 grokking。这些结论有多少能推广到大模型，也还不清楚。`]
  ],
  data: [R`The same network and task as on the last page. First view: nine weight decays with three random starts each; “memorized” means more than 99% of the training problems right, “understood” more than 95% of the test problems. Runs with a decay below 0.3 were given 40,000 steps, the others 20,000. Third view: the stored vectors projected on the plane of the strongest frequency of the finished network.`,
    R`网络和任务与上一页相同。第一个视图：九种权重衰减，每种三个随机起点；“memorized”指训练题正确率超过 99%，“understood”指测试题正确率超过 95%。衰减小于 0.3 的最多跑 40,000 步，其余 20,000 步。第三个视图：把存储的向量投影到训练结束时最强频率所在的平面上。`],
  recall: [
    { q: [R`Predict: you double the learning rate and halve the weight decay. What happens to the waiting time?`, R`预测：学习率加倍、权重衰减减半，等待时间怎么变？`],
      a: [R`To a first approximation nothing, because the speed along the floor depends on the product \(\eta\lambda\).`, R`一阶近似下不变，因为沿谷底的速度取决于乘积 \(\eta\lambda\)。`] },
    { q: [R`Why is a circle a good way to store numbers for modular addition?`, R`对模加法来说，把数存成一个圆为什么是好办法？`],
      a: [R`Adding becomes a rotation, and a full turn brings you back to the start, which is what “modulo” means.`, R`加法变成旋转，转满一圈就回到起点，这正是“取模”的意思。`] },
    { q: [R`What evidence speaks against “weight decay is the cause of grokking”?`, R`有什么证据反对“权重衰减是 grokking 的原因”？`],
      a: [R`Networks can grok without weight decay when the softmax is kept from running out of precision. So weight decay is one sufficient force among several.`, R`只要防止 softmax 精度耗尽，网络不用权重衰减也能 grok。所以权重衰减是几种够用的力之一，而不是唯一的原因。`] }
  ],
  read: [
    { who: 'Nanda et al.', yr: '2023', t: 'Progress measures for grokking via mechanistic interpretability', id: '2301.05217', why: [R`The network taken apart, circle by circle.`, R`把网络一个圆一个圆地拆开看。`] },
    { who: 'Varma et al.', yr: '2023', t: 'Explaining grokking through circuit efficiency', id: '2309.02390', why: [R`Why the general solution wins under weight decay, with predictions that come true.`, R`解释有权重衰减时为什么通用解会胜出，并给出了被验证的预测。`] },
    { t: 'Grokking at the Edge of Numerical Stability', who: 'Prieto et al.', yr: '2025', id: '2501.04697', why: [R`Grokking without weight decay, and the role of the softmax.`, R`不用权重衰减的 grokking，以及 softmax 的作用。`] }
  ]
});

/* ---------------------------------------------------------------- 19 */
TWO.push({
  id: 'home', part: 'home', vis: 'step', visArg: 'answers', depth: 0.42, minutes: 2,
  title: 'Five levers, one loop',
  kicker: 'Optimization does not end with the choice of an optimizer. It is in the activation, in the normalization, in the shape of the ground and in the place where training stops.',
  formula: R`\theta\;\leftarrow\;(1-\eta\lambda)\,\theta\;-\;\eta\,P^{-1}m`,
  say: R`Back to the picture from the beginning. It is still one loop, and now each of the five questions has an answer.`,
  beats: [
    { t: R`The optimizer rescales the slope`,
      do: (ui, fig) => fig.focus(0),
      say: R`The optimizer rescales the slope so that steep directions do not hold back the flat ones. Adam does it weight by weight, SOAP and Muon direction by direction.` },
    { t: R`The activation lets the slope through`,
      do: (ui, fig) => fig.focus(1),
      say: R`The activation function decides whether the slope survives the way back. The newer ones are smooth, so that the slope is still right a little further on.` },
    { t: R`Normalization makes the slope last`,
      do: (ui, fig) => fig.focus(2),
      say: R`Normalization changes the ground itself, so that the slope can be trusted over a longer step.` },
    { t: R`The landscape sets the limit`,
      do: (ui, fig) => fig.focus(3),
      say: R`The landscape has a few steep walls and a vast flat floor, and training runs right at the limit that the steepest wall allows.` },
    { t: R`Weight decay chooses the destination`,
      do: (ui, fig) => fig.focus(4),
      say: R`And weight decay chooses among the perfect solutions, sometimes the one that understands. So when a training run does not behave, ask these five questions. One of them is usually the right one. Thank you.` }
  ],
  idea: [
    [R`One thread through both parts. Convex optimization gave us three numbers: the slope, the largest curvature and the condition number. Deep learning cannot rely on convexity, but it still lives by these numbers. Optimizers lower the effective condition number. Activations and normalization keep the slope alive and valid. The edge of stability is the old limit \(2/\lambda_{\max}\), reached from below. Weight decay is the squared penalty from part 1, now acting on a floor of many solutions.`,
     R`贯穿两部分的一条线：凸优化给了我们三个数：坡度、最大曲率、条件数。深度学习不能指望凸性，却仍然靠这三个数活着。优化器降低有效条件数；激活函数和归一化让坡度传得到、信得过；稳定性边缘就是老的上限 \(2/\lambda_{\max}\)，只不过是从下方碰到它；权重衰减就是第一部分的平方惩罚，现在作用在一片有许多解的谷底上。`],
    [R`If you train a network tomorrow. Start with AdamW, a short warm-up and a learning rate that decays to zero. Use a normalization layer and skip connections, and a smooth activation, gated if it is a Transformer. Tune the learning rate first and the weight decay second. Try SOAP or Muon when training time matters and you can afford to tune again. If training is unstable, estimate the sharpness before you change the architecture.`,
     R`如果明天就要训练一个网络：先用 AdamW，加短暂的 warm-up，学习率逐渐降到零；用归一化层和跳连，配光滑的激活函数，Transformer 就用门控的；先调学习率，再调权重衰减。训练时间要紧、又有余力重新调参时，再试 SOAP 或 Muon。训练不稳定时，先估一下锐度，再考虑改结构。`],
    [R`What nobody knows yet. Why gates in activation functions help. Why networks sharpen until they reach the edge. How much of the advantage of the new optimizers remains at the largest scale. Whether the length of the weights causes grokking. Each of these questions has a page in this deck, and each would make a good project.`,
     R`目前还没人知道的：激活函数里的门为什么有用；网络为什么会一直变陡、直到稳定性边缘；新优化器的优势在最大规模上还剩多少；权重长度是不是 grokking 的原因。每个问题在这里都有对应的一页，每一个也都是不错的课题。`]
  ],
  table: { title: 'When training misbehaves',
    head: ['Symptom', 'First question', 'Page'],
    rows: [
      ['The loss explodes', R`Is the step above \(2/\lambda_{\max}\)?`, 'The edge of stability'],
      ['The early layers do not change', 'Does the slope get through?', 'The slope has to survive the depth'],
      ['The loss falls, but very slowly', 'Is the problem badly conditioned?', 'Adam, SOAP and Muon'],
      ['The loss is noisy and does not settle', 'Has the learning rate been lowered?', 'SGD'],
      ['Training is perfect, the test is poor', 'Is anything still acting on the floor?', 'Weight decay and grokking']
    ]
  },
  recall: [
    { q: [R`Explain the update formula to someone who has not seen this talk, symbol by symbol.`, R`把更新公式逐个符号讲给没听过这次报告的人。`],
      a: [R`\(m\) is the averaged gradient, \(P\) rescales it, \(\eta\) is the size of the step, and \(1-\eta\lambda\) shrinks all weights a little before the step is added.`, R`\(m\) 是取平均的梯度，\(P\) 负责缩放，\(\eta\) 是步子大小，\(1-\eta\lambda\) 在加上这一步之前先把所有权重缩小一点。`] },
    { q: [R`Which ideas of part 1 survived in part 2, and which did not?`, R`第一部分的哪些想法在第二部分仍然成立，哪些不成立？`],
      a: [R`The gradient, the limit \(2/\lambda_{\max}\), the condition number, mini-batch noise and the squared penalty survived. The promise of a single lowest point did not.`, R`仍然成立的有梯度、上限 \(2/\lambda_{\max}\)、条件数、小批量噪声和平方惩罚；不再成立的是“只有一个最低点”的保证。`] }
  ]
});

/* ---------------------------------------------------------------- six sittings for learning part 2 from zero */
DECK.sessions[1].plan.rows = [
  { name: '1. The ground rules', go: ['deep', 'step', 'sgdm'], doIt: 'On the SGD page set κ to 300 and compare the two paths. Then switch the noise on and off.', test: 'Why does one step size for all directions make training slow, and why must the step shrink at the end?' },
  { name: '2. Optimizers', go: ['adamw', 'soap', 'muon', 'robust'], doIt: 'On the SOAP page turn the valley in steps of 15° and write down the number of steps Adam and SOAP need.', test: 'What does each of the four optimizers know about the ground, and where does each of them fail?' },
  { name: '3. Slopes that arrive and last', go: ['signal', 'acts', 'bn', 'scale'], doIt: 'On the gradient page find the weight size at which SiLU passes the slope through 50 layers. Draw new weights five times.', test: 'Why does a smooth activation need normalization more than ReLU does?' },
  { name: '4. The landscape', go: ['slice', 'hessian', 'edge', 'sam'], doIt: 'On the Hessian page follow direction 1 and direction 500 from the first to the last training step.', test: 'What limits the learning rate of a deep network, and how can the network move that limit?' },
  { name: '5. Weight decay and grokking', go: ['decay', 'grok', 'why'], doIt: 'Before you look, predict how long the slow walk takes for λ = 0.02. Check it on the first page.', test: 'Tell the story of grokking in four sentences: memorize, floor, decay, circle.' },
  { name: '6. Give the talk', go: ['home'], doIt: 'Open the presenter view and give part 2 aloud, with the clock running.', test: 'Can you answer each of the five questions on the last slide in one sentence, without looking?' }
];
