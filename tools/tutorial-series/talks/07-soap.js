talk({
  id: 'soap', track: 'deep', place: 'optimizer',
  title: 'SOAP and Muon: two new optimizers', zh: 'SOAP 与 Muon：两个新优化器',
  question: ['What can an optimizer do better if it treats a layer as a matrix?', '把一层的权重当作矩阵来看，优化器能多做些什么？'],
  about: [
    R`Adam rescales single weights, but the weights of a layer form a matrix, and the difficult directions are mixtures of many of them. SOAP learns these directions from the gradients and runs Adam along them. Muon keeps the directions of an update and gives them all the same strength. The talk explains both ideas in pictures and by hand, and then tests four optimizers for robustness in the two senses of the word.`,
    R`Adam 只能逐个缩放权重，而一层的权重是一个矩阵，难走的方向往往是许多权重的混合。SOAP 从梯度里学出这些方向，再沿着它们跑 Adam；Muon 保留更新的方向，但让所有方向的力度一样大。这一讲用图和手算讲清两种想法，然后从“鲁棒”的两层含义出发，对四个优化器做同一组测试。`],
  glyph: () => G.svg(G.ring(28, 32, 25, 8, -32, 'hot'), G.path('M12 42L44 22M22 19L34 45', 'thin'), G.path('M55 32H65M61 27.5L66 32L61 36.5'), G.ring(82, 32, 13, 13, 0, 'hot'), G.path('M69 32H95M82 19V45', 'thin')),
  needs: [
    ['adam', R`Adam divides the step of every weight by the typical size of its gradient. It fails in a turned valley, because it can stretch the axes but not turn them.`],
    ['newton', R`The ideal step is divided by the curvature in every direction. The matrix for that has \(n^2\) entries, which nobody can store for a network.`]
  ],
  open: {
    say: R`There are well over a hundred optimizers for deep learning with a paper of their own, and most of them have disappeared again. Today we look at two that have not. SOAP and Muon both appeared in the second half of 2024. They start from the same observation, that the weights of a layer are a matrix and not just a long list of numbers, and they draw different conclusions from it.`,
    place: R`In the training loop we are at the optimizer again, at the same box as Adam. What comes in is the gradient of a whole layer, a table with rows and columns. The rows belong to the outputs of the layer and the columns to its inputs. Adam does not use this structure. Both methods of today do.`,
    needs: R`We need two facts. From the talk on Adam, that it can stretch the coordinate axes but not turn them, so it gets slow when the valley is turned. And from Newton's method, that the perfect step would divide by the curvature in every direction, and that the matrix for this is far too large. So the question is how much of it we can get for a price that we can pay.`,
    plan: R`First comes SOAP, which turns the axes. We will see where the axes come from and why this costs much less than one would think. Then comes Muon, which evens out the strengths of the directions with a trick that needs only matrix products. In the last part we test both against SGD and Adam, and ask which of them deserves to be called robust.`
  },
  home: [
    [R`SOAP learns the directions in which the gradients of a layer usually point, and runs Adam along them.`, R`So the name is longer than the idea. Everything that Adam can do for a valley along the axes, SOAP can do for a valley in any position.`],
    [R`Muon keeps the directions of an update and gives them all the same strength. It needs only matrix products.`, R`That is the reason why it could be used for very large models so quickly. A graphics card is made for matrix products, and an eigenvalue decomposition is slow on it.`],
    [R`“Robust” means two things: the problem may change, or the settings may be wrong. In our test SOAP did well at both, and Muon had to be tuned.`, R`Please take the second half of this sentence with some care. It is one small network. What carries over is the mechanism: Muon moves every direction at the same speed, and if one of them has a long way to go, it needs a larger step or more time.`]
  ],
  next: [
    ['landscape', R`What the curvature of a real network looks like, with a few steep directions and thousands of flat ones.`]
  ],
  closeSay: R`The talk on the loss landscape continues from here. It measures the curvature of a real network, and finds a few steep directions and thousands of nearly flat ones. After that picture it is easier to understand why it pays off to treat directions separately.`,
  discuss: [
    [R`When would you try one of the two in your own project, instead of AdamW?`, R`When the training time is the bottleneck and most of the weights sit in matrices. Start from the authors' code, tune the learning rate again, and keep AdamW for embeddings, biases and normalization. For a model that trains in ten minutes it is rarely worth the trouble.`],
    [R`Muon moves the weak directions as fast as the strong ones. When could that do harm?`, R`When the weak directions are mostly noise, which is the case with small batches and little momentum. Large batches or strong momentum make them meaningful. This fits what people observe, but it is an explanation and not a theorem.`],
    [R`How would you set up a fair comparison between two optimizers?`, R`The same model, the same data, and the same number of trials for tuning each of them, including the learning rate, the schedule and the decay. Several random seeds. And report the time as well as the number of steps, because SOAP and Muon do more work per step than Adam.`]
  ],
  read: []
}, [
  'SOAP turns the axes',
  use('soap', { min: 4, title: 'Adam, but along the valley’s own axes', kicker: 'First learn which directions the gradients come from. Then give each of those directions its own step size.',
    say: R`Here is the valley on which Adam gave up, narrow and turned. There are two walkers, Adam and SOAP. The name stands for Shampoo with Adam in the preconditioner's eigenbasis, and the idea is much shorter than the name. Shampoo, by the way, is an older optimizer from 2018 on which it builds.`,
    at: { 3: { say: R`Turn the valley as you like, SOAP follows. Its performance does not depend on a coordinate system that nobody has chosen on purpose. And that is the first of the two meanings of robust that we will discuss at the end.` } } }),
  book('axes', 'Where the axes come from', { page: 'soap', min: 5, kicker: 'The gradient of a layer has two sides, and each side has its own directions.',
    say: R`How does SOAP know where the valley points, if it never computes a second derivative? It looks at the gradients. Let us see what the gradient of a layer is made of.` }, [
    [R`G=\delta\,a^\top`, R`For one example, the gradient of a layer is the error at its output times its input.`, R`Take a layer with \(n\) inputs and \(m\) outputs. For a single example, backpropagation gives the gradient as a column times a row. The column delta is the error at the outputs, and the row \(a\) is the input of the layer.`],
    [R`GG^\top=\lVert a\rVert^2\,\delta\delta^\top,\qquad G^\top G=\lVert\delta\rVert^2\,aa^\top`, R`One product knows only the output side, the other one only the input side.`, R`Multiply this matrix with its own transpose. In one order the input disappears, apart from its length, and only the errors are left. In the other order only the inputs are left. So we can look at the two sides separately.`],
    [R`\begin{aligned}L&\leftarrow\beta L+(1-\beta)\,GG^\top=Q_L\Lambda_LQ_L^\top\\R&\leftarrow\beta R+(1-\beta)\,G^\top G=Q_R\Lambda_RQ_R^\top\end{aligned}`, R`Average both over many steps. The eigenvectors are the directions in which gradients usually point.`, R`Now average over many steps, as Adam does with the squared gradients. The eigenvectors of these two matrices are the directions from which gradients typically come. If the inputs of a layer mostly vary along a few directions, for example, the right matrix will find them. These are our new axes.`],
    [R`\begin{aligned}\tilde G&=Q_L^\top G\,Q_R\\\Delta W&=-\eta\;Q_L\,\operatorname{Adam}(\tilde G)\,Q_R^\top\end{aligned}`, R`Rotate the gradient into these axes, run Adam there, and rotate the step back.`, R`And the rest is one line. Rotate the gradient into the new axes, let Adam do its work there, and rotate the result back. In the new frame the valley is upright, and that is the situation in which Adam is good.`]
  ]),
  book('price', 'Why this is affordable', { page: 'soap', min: 4, kicker: 'A layer with 1,024 inputs and 1,024 outputs.',
    say: R`In the talk on Newton's method the matrix was the problem. Here we have matrices again, so let us check the price.` }, [
    [R`(mn)^2=(1024^2)^2\approx10^{12}\text{ numbers}`, R`A full preconditioner for one layer: about four terabytes.`, R`This layer has about a million weights. A matrix that connects every weight with every other one has a million times a million entries. In single precision that is four terabytes, for one layer.`],
    [R`m^2+n^2=2\cdot1024^2\approx2\times10^{6}\text{ numbers}`, R`One matrix for the rows and one for the columns: eight megabytes.`, R`SOAP keeps one matrix for the output side and one for the input side. Together that is two million numbers, or eight megabytes. That is only about twice as much as the weights themselves.`],
    [R`P\approx L\otimes R`, R`What we give up: rows and columns are treated as if they were independent.`, R`Of course we lose something. We assume that what happens on the input side has nothing to do with what happens on the output side. This is an approximation, but it still covers directions that mix a thousand weights, and Adam cannot mix even two.`],
    [R`\text{new axes every few steps}`, R`The axes turn slowly, so the expensive part is done only now and then.`, R`The expensive part is to compute the eigenvectors. Fortunately these directions change slowly, so it is enough to refresh them every few steps, in the original experiments every ten. In between, a step costs a few extra matrix products.`]
  ]),
  askOpen('soap', 0),
  'Muon evens out the directions',
  use('muon', { min: 5, title: 'Every direction at the same speed', say: R`Muon goes a different way. It does not look for better axes. It takes the momentum of a layer and asks what this matrix does. A matrix acts on directions, and it acts on some of them much more strongly than on others. These strengths are the singular values. Several of the largest open language models of 2026 were trained with this method, so let us look at a real example.` }),
  book('one', 'What the polynomial does', { page: 'muon', min: 4, kicker: 'How a polynomial of a matrix can change its singular values and leave the directions alone.',
    say: R`The step with the polynomial looks like magic, so let us do it slowly. The key is what happens when we multiply a matrix with itself in the right order.` }, [
    [R`X=U\Sigma V^\top`, R`Input direction \(v_i\) goes to output direction \(u_i\), with strength \(\sigma_i\).`, R`Every matrix can be written like this. The columns of \(V\) are input directions, the columns of \(U\) are output directions, and sigma says how strongly one is mapped to the other.`],
    [R`XX^\top X=U\Sigma V^\top\,V\Sigma U^\top\,U\Sigma V^\top=U\Sigma^3V^\top`, R`An odd power keeps the directions and cubes the strengths.`, R`Multiply \(X\), its transpose and \(X\) again. The inner matrices cancel, because their columns are orthogonal. What is left has the same directions, and every strength has been cubed. So a polynomial with odd powers acts on each singular value separately, as if the matrix were not there.`],
    [R`\sigma\leftarrow3.4445\,\sigma-4.7750\,\sigma^3+2.0315\,\sigma^5`, R`Steep at zero, and flat around one. These are the numbers in Muon.`, R`Now we choose the polynomial. Near zero only the first term counts, so small strengths are multiplied by about three and a half. Around one the terms balance, so large strengths stay where they are. The strange numbers were found by numerical optimization.`],
    [R`0.01\to0.034\to0.118\to0.40\to1.09\to0.70`, R`Five rounds for a direction that was a hundred times too weak.`, R`Follow a direction that starts with one hundredth of the full strength. After five rounds it has 0.7. It does not become exactly one, and it does not have to. A direction that was a hundred times weaker now moves at nearly the same speed as the others. And it took nothing but matrix products.`]
  ]),
  grid('rulers', 'Three optimizers, three rulers', { page: 'muon', min: 4, kicker: 'The steepest step of length one depends on how length is measured.', table: { head: ['How long is a step?', 'Steepest step of length 1', 'Its relative'], rows: [
      [R`Root of the sum of squares, \(\lVert S\rVert_F\)`, R`\(-G/\lVert G\rVert_F\)`, 'SGD with a normalized gradient'],
      [R`Largest single entry, \(\max|S_{ij}|\)`, R`\(-\operatorname{sign}(G)\)`, 'Adam without its averages'],
      [R`Largest stretch of any input, \(\lVert S\rVert_2\)`, R`\(-UV^\top\)`, 'Muon without momentum']] },
    say: R`There is a nice way to see all these methods as one. We always ask for the step of length one that makes the loss fall as fast as possible. The answer depends on what we mean by length.` }, [
    [1, 'Sum of squares', R`If we measure length as usual, with the root of the sum of squares, the answer is the gradient itself, scaled to length one. That is SGD.`],
    [2, 'Largest entry', R`If length means the largest change of any single weight, then every weight may use its full allowance, and only the sign of the gradient matters. That is very close to what Adam does.`],
    [3, 'Largest stretch', R`And if length means how much the step can change the output of the layer for any input, then every direction may use its full allowance. The answer is \(U\) times \(V\) transposed, which is Muon. So Adam evens out the entries, and Muon evens out the directions. It is the same idea with a different ruler.`]
  ]),
  askOpen('muon', 1, { optional: true, q: R`Why does Muon use a polynomial instead of a singular value decomposition?`, a: R`A polynomial needs only matrix products, which are fast on graphics cards. It acts on each singular value separately and leaves the directions unchanged.` }),
  'Which of them is robust?',
  use('robust', { min: 4, steps: [1, 2, 3] }),
  use('robust', { id: 'forgiving', min: 3, steps: [4], title: 'Robust against wrong settings', kicker: 'The problem stays the same. Now the learning rate is wrong.', init: (ui, fig) => fig.show(['sgd', 'adam', 'soap', 'muon']),
    say: R`So far we changed the problem and left the settings alone. In daily work it is often the other way round. The problem is fixed, and we do not know the right learning rate. Which of the four would you trust to forgive a bad guess?`,
    at: { 4: { say: R`Every curve is shifted so that its best learning rate is in the middle. Adam has a gentle slope on the left, so even a learning rate ten times too small still gives a usable network. SOAP and Muon forgive on the other side. With a step five times too large, SOAP still ends below the best that Adam can do. SGD breaks down first. Three times too large is already too much.` } } }),
  grid('verdict', 'What we know so far', { page: 'robust', min: 4, kicker: 'Both methods are from 2024. The picture may change.', table: { head: ['', 'SOAP', 'Muon'], rows: [
      ['Idea', 'turn the axes, then run Adam', 'same strength for every direction'],
      ['Memory', 'that of Adam, two square matrices per layer and their eigenvectors', 'one number per weight, half of what Adam needs'],
      ['Extra work', 'new eigenvectors every few steps', 'about fifteen matrix products per step'],
      ['In our test', 'best at every conditioning, not retuned', 'nearly as good after tuning, last without'],
      ['Reported gain over AdamW', 'over 40% fewer steps', 'from about 10% up to half of the computation'],
      ['Used for', 'models of molecular forces, among others', 'several of the largest open language models']] },
    say: R`Let me collect what can be said today. These methods are young, so read the table as a snapshot.` }, [
    [3, 'Price', R`SOAP stores more and computes more. Muon keeps only one momentum per weight, so it needs even less memory than Adam, and its extra work consists of matrix products, which are cheap on a graphics card.`],
    [4, 'Our test', R`In our small experiment SOAP was the best at every conditioning without being tuned again. Muon was next to it on the easy problems and last on the hard ones, until we tuned it again.`],
    [6, 'Elsewhere', R`The authors of SOAP report more than forty per cent fewer steps than AdamW on language models with large batches. For Muon the reports go from about ten per cent in a very careful benchmark to one half in the paper of a company that uses it. In a comparison from 2026 on models of molecular forces, SOAP was the most dependable replacement for AdamW. For the largest language models people use Muon, because it is lighter.`]
  ])
]);
