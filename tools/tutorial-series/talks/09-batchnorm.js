talk({
  id: 'batchnorm', track: 'deep', place: 'normalize',
  title: 'Batch normalization', zh: '批归一化',
  question: ['Why can a network with batch norm take steps ten times as long?', '加了批归一化，步长为什么能大十倍？'],
  about: [
    R`Batch normalization is two lines of arithmetic, and it changed what could be trained. The talk computes the layer by hand, tells how its first explanation was refuted by a simple experiment, and measures the explanation that held: the loss becomes smoother, so longer steps are stable. The last part shows a side effect that surprises most people. In front of a normalization only the direction of the weights counts, and weight decay turns into a speed control.`,
    R`批归一化只有两行算术，却改变了什么样的网络能被训练出来。这一讲先手算这一层，再讲它最初的解释怎样被一个简单实验推翻，然后实测站得住的那个解释：损失变得更平滑，所以更长的步子也稳定。最后一部分是多数人想不到的副作用：在归一化前面，只有权重的方向起作用，权重衰减变成了控制速度的旋钮。`],
  glyph: () => G.svg(G.path('M4 54H92', 'dash'), G.path('M4 54C14 54 16 22 22 22C28 22 30 54 40 54', 'thin'), G.path('M52 54C56 54 57 40 60 40C63 40 64 54 68 54', 'thin'), G.path('M22 54C34 54 38 8 48 8C58 8 62 54 74 54', 'hot'), G.path('M48 8V54', 'dash')),
  needs: [
    ['descent', R`A step is stable below \(2/L\), where \(L\) is the largest curvature.`],
    ['activations', R`The scale of every layer matters, because fifty factors multiply. The right start is a knife edge.`]
  ],
  open: {
    say: R`In 2015 two people at Google published a layer that consists of two lines of arithmetic. Subtract the mean, divide by the standard deviation. Soon it was in nearly every vision network, because in the authors' comparison the same accuracy was reached with fourteen times fewer steps. The explanation in the paper sounded convincing, and it was wrong. So today is about how it works, and also a little about how one finds out that a good story is not true.`,
    place: R`In the training loop we are inside the layer, between the weights and the activation. The weights produce a number for every unit and every example, and normalization brings these numbers to a common scale before the activation sees them. It has its own small parameters, but its effect is on everything else, above all on how long the optimizer's steps can be.`,
    needs: R`We borrow two facts. From gradient descent, that a step has to stay below two over \(L\), where \(L\) is the largest curvature. If something makes \(L\) smaller, we may take longer steps. And from the talk on activation functions, that the scale of a layer matters a lot, because a small error per layer is multiplied fifty times.`,
    plan: R`First we calculate the layer by hand and compare it with its relatives, which differ only in what they average over. Then we ask why it helps, look at the first explanation and at the experiment that refuted it, and measure the better one ourselves. In the last part we look at a side effect: with normalization the length of the weights no longer matters for the output, and it becomes a hidden step size.`
  },
  home: [
    [R`Batch norm standardizes every unit over the mini-batch and then learns a new scale and offset. In test mode it uses stored averages.`, R`If you take one practical thing with you, take the last sentence. A forgotten switch between training mode and test mode is behind a large number of strange results.`],
    [R`It makes the loss smoother along the path, so the steps can be about ten times longer. Drifting inputs are not the reason.`, R`This is the explanation that has survived so far. You saw the measurement, and it can be repeated on a laptop in a few minutes.`],
    [R`In front of a normalization only the direction of the weights counts. Their length is a hidden step size, and weight decay controls it.`, R`So in such a layer weight decay does not make the function simpler. It keeps the weights short, and thereby it keeps them turning.`]
  ],
  next: [
    ['landscape', R`Pictures of the loss with and without batch norm, and what the limit \(2/L\) does during training.`],
    ['grokking', R`What weight decay does where no normalization follows.`]
  ],
  closeSay: R`Two talks continue from here. The one on the loss landscape shows you the surface of a deep network with and without batch normalization, and you will not need a trained eye to see the difference. And the one on weight decay asks what the decay does in all the places where no normalization follows, because there it changes the solution itself.`,
  discuss: [
    [R`With a batch size of two, batch norm gets much worse. Why, and what would you use?`, R`A mean and a variance from two numbers are very noisy, and in test mode this noise is missing, so the two modes disagree. Group norm or layer norm do not look at other examples. If the batch is split over several graphics cards, the statistics can also be computed over all of them.`],
    [R`Why do language models use layer norm or RMSNorm, and not batch norm?`, R`Sentences have different lengths, and when a model writes, it handles one token at a time. Statistics over a batch are then unavailable or unstable. Normalizing within one example works in the same way in training and in use.`],
    [R`Is batch norm also a regularizer?`, R`A weak one. The statistics of an example depend on the other examples in its batch, and that is a kind of noise. The effect becomes smaller with larger batches. It is a side effect and not the reason to use it.`]
  ],
  read: [
    { who: 'Ioffe and Szegedy', yr: 2015, t: 'Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift', id: '1502.03167', why: [R`The original paper. The method is as good as ever, the explanation in the title is not.`, R`原始论文。方法至今好用，标题里的解释却没站住。`] },
    { who: 'Ba, Kiros and Hinton', yr: 2016, t: 'Layer Normalization', id: '1607.06450', why: [R`The version for sequences. Short, and helpful for the comparison table.`, R`适合序列的版本，很短，备讲对比表时有用。`] }
  ]
}, [
  'What the layer does',
  book('hand', 'Batch norm by hand', { page: 'bn', min: 5, kicker: 'One unit, and a mini-batch of four examples.', formula: R`\hat z=\frac{z-\mu_B}{\sigma_B},\qquad\mathrm{BN}(z)=\gamma\,\hat z+\beta`,
    say: R`The formula has two parts. First standardize, then give the network a chance to change its mind. We do it for a single unit, whose values for the four examples of a small batch are two, four, six and eight.` }, [
    [R`z=(2,\,4,\,6,\,8):\qquad\mu_B=5,\quad\sigma_B^2=\tfrac{9+1+1+9}{4}=5`, R`Mean and variance of this unit over the batch.`, R`The mean is five. The deviations are minus three, minus one, one and three, so the variance is twenty divided by four, which is five. Notice that we average over the examples in the batch, separately for every unit.`],
    [R`\hat z=(-1.34,\,-0.45,\,0.45,\,1.34)`, R`After standardizing: mean zero, variance one. Every unit now has the same scale.`, R`Subtract the mean and divide by the standard deviation, and the numbers have mean zero and variance one. If all the values had been a thousand times larger, we would get exactly the same result. This will be important in the last part.`],
    [R`\gamma=2,\;\beta=1:\quad(-1.68,\;0.11,\;1.89,\;3.68)`, R`A trainable scale and offset follow, so the network can choose the scale that it needs.`, R`Then come two trainable numbers, a scale and an offset. Why would we standardize and then change the scale again? Because now the scale is a single number that the optimizer can set directly. Before, it was the result of all the layers in front.`],
    [R`\text{test: }\;\hat z=\frac{z-\bar\mu}{\bar\sigma},\qquad\bar\mu\leftarrow0.9\,\bar\mu+0.1\,\mu_B`, R`In test mode running averages from training replace the batch.`, R`What if we want a prediction for a single image? Then there is no batch. So during training the layer keeps running averages of the mean and the variance, and in test mode it uses those. The layer therefore computes two different things, depending on a switch. Every library has this switch, and everybody forgets it once.`]
  ]),
  grid('family', 'Over what do we average?', { page: 'bn', min: 4, kicker: 'Four layers with the same formula.', table: { head: ['Layer', 'Mean and variance over', 'Depends on the batch?', 'Typical use'], rows: [
      ['Batch norm, 2015', 'the examples of the batch, for each feature', 'yes', 'convolutional networks'],
      ['Layer norm, 2016', 'the features of one example', 'no', 'BERT, GPT-2 and other early Transformers'],
      ['Group norm, 2018', 'groups of channels of one example', 'no', 'detection and segmentation, diffusion models'],
      ['RMSNorm, 2019', 'the features of one example, without the mean', 'no', 'most language models of today']] },
    say: R`Batch norm has a family. All of its members use nearly the same formula, and the difference is only over which numbers the average is taken. Imagine a table with one row per example and one column per feature.` }, [
    [1, 'Down the columns', R`Batch norm goes down the columns. For every feature it averages over the examples. That is why an example influences the others in the same batch, and why the layer needs the running averages for testing.`],
    [2, 'Along the rows', R`Layer norm goes along the rows. For every example it averages over its own features. Nothing depends on the batch any more, so it works with a batch of one, with sentences of different length, and in the same way for training and testing.`],
    [4, 'Variations', R`Group norm is something in between, for images and small batches. And RMSNorm is layer norm without subtracting the mean, which saves a little time and works just as well. This is what you find in most language models. The two effects that we discuss in the rest of the talk hold for all four.`]
  ]),
  askOpen('bn', 0, { id: 'mode', q: R`Your network is excellent during training and useless when you test it with one image at a time. What do you check first?`, a: R`Whether the network is in test mode. In training mode the layer computes mean and variance from the batch, and with a single image these numbers have nothing to do with those from training.`,
    after: R`Check whether the network is in test mode. If it is still in training mode, the layer takes mean and variance from a batch of one. In a fully connected layer every feature is then equal to its own mean, so the standardized value is zero, whatever the image shows.` }),
  'Why it helps',
  grid('drift', 'The first explanation, and how it fell', { page: 'bn', min: 4, kicker: 'An experiment by Santurkar, Tsipras, Ilyas and Madry, 2018.', table: { head: ['Network', 'Inputs of the layers', 'Training'], rows: [
      ['without batch norm', 'drift while the earlier layers learn', 'slow, only small steps are possible'],
      ['with batch norm', 'drift about as much', 'fast'],
      ['batch norm, then random noise added', 'drift even more than without batch norm', 'still fast']] },
    say: R`The original paper explained the success like this. While the network learns, the inputs of every layer keep changing, because the layers before it are learning too. So each layer has to follow a moving target. Batch norm holds the inputs still, and that helps. They called this internal covariate shift. Does that sound convincing? How would you test it?` }, [
    [2, 'Measure the drift', R`Three years later a group at MIT measured it. The first surprise was that the drift with batch norm is about as large as without it. The layer standardizes the inputs, but the distributions keep moving anyway.`],
    [3, 'Make it worse on purpose', R`Then they did something clever. They kept the batch norm and added random noise behind it, with a mean and a variance that changed in every step. Now the inputs drifted more than in the network without batch norm. If the story were true, training should have become slow. It stayed fast. So the drift cannot be the reason, and we need another explanation.`]
  ]),
  use('bn', { min: 5, title: 'With batch norm the slope can be trusted', kicker: 'How the loss changes when we look ahead along the gradient.',
    at: { 1: { say: R`This is the network without batch norm. The line is the loss, and the band around it shows what lies ahead along the gradient. For about sixty steps everything looks harmless, and then the band explodes. The gradient promises a way down, and a little further on the loss is ten times higher. So here we have to take very small steps.` } },
    say: R`The same group had a better suggestion. Perhaps batch norm changes the shape of the loss, in such a way that the gradient is valid over a longer distance. We can measure that. I trained a small network with eight hidden layers, once without and once with batch norm. At every step I look ahead along the negative gradient, up to half a unit, and record the lowest and the highest loss on the way.` }),
  book('smoother', 'Smoother means longer steps', { page: 'bn', min: 3, kicker: 'The measurement, in the language of gradient descent.',
    say: R`We can connect this with what we know from the talk on gradient descent.` }, [
    [R`f(x+d)\le f(x)+\nabla f(x)^\top d+\tfrac L2\lVert d\rVert^2`, R`The slope is a good guide as long as the last term is small.`, R`The smaller \(L\) is, the longer the slope remains a good guide. The narrow band in the picture says that along the path of training the effective \(L\) is much smaller with batch norm.`],
    [R`\eta<\frac2L`, R`A smaller \(L\) allows a larger step.`, R`And we know what \(L\) does to the step size. So batch norm does not improve the optimizer. It improves the ground, and then the same optimizer can walk faster.`],
    [R`\eta_{\max}\approx\begin{cases}0.32&\text{without batch norm}\\3.2&\text{with batch norm}\end{cases}`, R`Ten times longer steps. At a rate of 0.1 both networks end with a similar loss.`, R`In our network the largest learning rate that still works is ten times larger. But look at the other side as well. With a learning rate that suits both, the two networks end up about equally good. So for a small network that is tuned with care, batch norm brings little. It pays off when the network is deep, or when nobody has time to tune.`]
  ]),
  askOpen('bn', 1, { id: 'remove', q: R`You remove the batch norm from a network that trains well and leave everything else as it is. What will probably happen, and what do you have to change?`, a: R`Training becomes unstable, because the learning rate was chosen for a smoother loss. Lower it, perhaps by a factor of ten, start with balanced weights, and clip large gradients.`,
    after: R`It will probably diverge in the first steps. The learning rate was chosen for a smoother loss, and now it is above the limit. So you lower the learning rate, perhaps by a factor of ten. You also have to take care of the initialization yourself, because nobody resets the scale any more.` }),
  'Only the direction counts',
  use('scale', { min: 5, title: 'The length of the weights is a hidden step size', kicker: 'Doubling the weights in front of a normalization changes nothing at the output.',
    say: R`Now for the side effect. If a layer is followed by normalization, we can multiply all of its weights by two, and the output does not change, because the normalization divides by two again. So the loss depends only on the direction of the weight vector. On the map all the contour lines are rays from the origin, and the dark ray is the best direction. What does the optimizer do on such a map?` }),
  book('sideways', 'The gradient points sideways', { page: 'scale', min: 4, kicker: 'Two lines of calculus from one property.',
    say: R`Why does the walker always move sideways? It follows from a single property.` }, [
    [R`L(cw)=L(w)\quad\text{for every }c>0`, R`The length of \(w\) does not matter.`, R`This is the property. Whatever positive number we multiply the weights with, the loss stays the same.`],
    [R`\frac{d}{dc}\Big|_{c=1}:\quad\nabla L(w)^\top w=0`, R`Along the radius nothing changes, so the gradient is perpendicular to the weights.`, R`Take the derivative with respect to \(c\). On the right side it is zero, and on the left side we get the gradient times \(w\). So the two are perpendicular. By Pythagoras every step makes the vector longer, never shorter.`],
    [R`\nabla L(cw)=\tfrac1c\,\nabla L(w)`, R`Twice the length, half the gradient.`, R`Now take the derivative with respect to \(w\). If the weights are twice as long, the gradient is half as large.`],
    [R`\text{angle per step}\;\approx\;\frac{\eta\,\lVert\nabla L(w)\rVert}{\lVert w\rVert}\;\propto\;\frac{\eta}{\lVert w\rVert^2}`, R`What counts is the angle by which the vector turns, and that shrinks with the square of the length.`, R`And only the angle counts. A gradient that is half as large, seen from twice the distance, turns the vector by a quarter of the angle. So the length works like a learning-rate schedule that nobody has written down. As the weights grow, the learning gets slower.`]
  ]),
  book('balance', 'How weight decay sets the speed', { page: 'scale', min: 4, kicker: 'Two forces on the length of the vector, and a balance between them.',
    say: R`Weight decay works against this growth. Let us see where the two come to a balance.` }, [
    [R`\lVert w\rVert^2\;\leftarrow\;(1-\eta\lambda)^2\lVert w\rVert^2+\eta^2\lVert g\rVert^2`, R`Decay shortens the vector, and the sideways step lengthens it.`, R`The decay multiplies the vector by a number slightly below one. The step is perpendicular to it, so by Pythagoras its square is simply added.`],
    [R`2\eta\lambda\,\lVert w\rVert^2=\eta^2\lVert g\rVert^2`, R`At the balance the two are equal.`, R`After a while the length does not change any more. Then what the decay takes away is equal to what the step adds.`],
    [R`\text{angle per step}=\frac{\eta\lVert g\rVert}{\lVert w\rVert}=\sqrt{2\eta\lambda}`, R`The speed depends only on the product of learning rate and weight decay.`, R`Solve this for the angle, and something surprising comes out. The gradient has disappeared. The speed at which the weights turn is the root of two times eta times lambda. So in a normalized layer the learning rate and the weight decay are not two settings. In the long run only their product counts.`],
    [R`\eta=0.1,\;\lambda=5\times10^{-4}:\quad\sqrt{10^{-4}}=0.01\text{ rad}\approx0.6^\circ`, R`A common setting for ResNets: about half a degree per step.`, R`With the usual numbers for a residual network we get one hundredth of a radian, a little more than half a degree per step. This is a nice check for your own experiments, because the angle is easy to measure.`]
  ]),
  askOpen('scale', 1, { optional: true, q: R`In front of a normalization layer, what is the effect of doubling the weight decay?`, a: R`At the new balance the weights are shorter, and they turn \(\sqrt2\) times as fast. It acts like a larger learning rate.` }),
  book('without', 'Can we do without it?', { page: 'bn', min: 3, optional: true, kicker: 'Since 2025 there are Transformers without any normalization layer.',
    say: R`Normalization has been so successful that for ten years hardly anybody tried to remove it from a Transformer. In 2025 somebody did.` }, [
    [R`\mathrm{DyT}(x)=\gamma\tanh(\alpha x)+\beta`, R`Dynamic Tanh: squeeze every number by itself. No mean, no variance.`, R`The replacement is called Dynamic Tanh. Every number is squeezed by a tanh with a trainable scale. There is no mean and no variance, so the numbers do not have to know anything about each other.`],
    [R`\text{layer norm}\;\approx\;\text{an S-shaped curve}`, R`The idea came from plotting what layer norm does: large values are pulled in, small ones are left alone.`, R`The authors had plotted the inputs and outputs of the normalization layers in trained Transformers and found that they look like an S. Large values are pulled in, and small ones pass almost unchanged. So they replaced the layer by the curve.`],
    [R`\text{same accuracy, in vision and language models}`, R`So the layer is one way to get the effect, and not the only one.`, R`The results were about as good as with normalization. This does not make batch norm wrong. It shows that what we need is the effect, a bounded scale and a smooth loss, and that there is more than one way to get it.`]
  ])
]);
