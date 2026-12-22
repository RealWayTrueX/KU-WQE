talk({
  id: 'descent', track: 'ground', place: 'optimizer',
  title: 'Gradient descent and momentum', zh: '梯度下降与动量',
  question: ['With nothing but the slope, how large may a step be, and what makes the walk slow?', '只知道坡度的时候，步子最大能迈多大？又是什么让它走得慢？'],
  about: [
    R`Gradient descent needs one gradient per step and no matrix, which is why it still works with billions of weights. The talk explains its one setting, the step size, and derives the limit \(2/L\) that every deep network runs into. It then introduces the condition number, which decides how slow the walk is, and shows how momentum takes its square root.`,
    R`梯度下降每步只要一次梯度、不需要矩阵，所以几十亿个权重也走得动。这一讲讲清它唯一的旋钮——步长，推导出上限 \(2/L\)（深度网络训练时都会撞上它），再引入决定快慢的条件数，最后说明动量怎样把条件数变成它的平方根。`],
  glyph: () => G.svg(G.ring(54, 31, 40, 24, 0), G.ring(54, 31, 28, 16, 0), G.ring(54, 31, 15, 8.5, 0), G.path('M12 12L22 48L30 17L38 43L44 23L49 37L53 31', 'hot'), G.dot(12, 12, 3), G.dot(53.6, 31, 3.4)),
  needs: [
    ['convexity', R`On convex ground every way down ends at the same lowest point. So the only question is how long it takes.`],
    ['newton', R`Newton's method divides the step in each direction by the curvature there. It never zig-zags, but it needs a matrix with \(n^2\) entries.`]
  ],
  open: {
    say: R`Nearly every network you have ever used was trained by some version of the method in this talk. Look at the slope, take a step against it, look again. Cauchy wrote it down in 1847, and it is hard to imagine anything simpler. The interesting part is what can go wrong with something so simple.`,
    place: R`In the training loop we are at the optimizer. The gradient comes in, a step goes out. Gradient descent is the plainest version of this box, and all the others are repairs of its weaknesses. So whoever understands today's talk knows what the repairs are for.`,
    needs: R`Two facts from earlier talks. On convex ground every way down leads to the same point, so today we only talk about speed. And Newton's method shows what perfection would look like: it divides the step in every direction by the curvature in that direction. We cannot pay for that matrix, so we will see what happens without it.`,
    plan: R`First we look at the single setting of the method, the step size, and find the exact point at which it breaks. Then we put the walker into a narrow valley and learn why it takes so long. In the last part we give it some inertia, which costs almost nothing and helps more than you would expect.`
  },
  home: [
    [R`A step must stay below \(2/L\), two divided by the largest curvature. Beyond that, every step lands higher than the last.`, R`If you remember one formula from this talk, take this one. It comes back when we train deep networks, and there it behaves in a surprising way.`],
    [R`The condition number, steepest over flattest curvature, decides how long the walk takes.`, R`The steep direction limits the step, and the flat one has to be covered with it. So the number of steps grows in proportion to the ratio of the two. Most of what people do to make training faster is an attempt to lower this number.`],
    [R`Momentum adds up the slopes that agree and cancels those that alternate. It replaces the condition number by its square root.`, R`This is the best bargain in the whole subject: one extra vector in memory, and a problem that needed a thousand steps needs fewer than a hundred.`]
  ],
  next: [
    ['sgd', R`The same walk, with a gradient that is estimated from a handful of examples.`],
    ['adam', R`One step size per weight, which repairs the condition number where it can.`],
    ['batchnorm', R`Changing the network so that \(L\) becomes smaller.`],
    ['landscape', R`What happens to the limit \(2/L\) when the curvature itself reacts to the step.`]
  ],
  closeSay: R`Four talks pick up a thread from here. One replaces the exact gradient by a cheap estimate. One gives every weight its own step size. One changes the network itself, so that larger steps become possible. And one measures what the limit two over \(L\) does inside a real network.`,
  discuss: [
    [R`Your training loss explodes within the first hundred steps. What does that tell you about the curvature, and what do you try first?`, R`The step is larger than two divided by the largest curvature at that point. Lower the learning rate, or warm it up slowly, since curvature is often largest at the beginning. Clipping the gradient treats the symptom. Normalizing the inputs treats the cause.`],
    [R`Why do we standardize the features for logistic regression, but not for a decision tree?`, R`The scale of a feature enters the curvature, and with it the condition number that gradient descent sees. A tree only compares values within one feature, so the scale never matters.`],
    [R`Why is \(0.9\) such a common value for momentum?`, R`It averages over about ten gradients, which is long enough to cancel the zig-zag and short enough not to overshoot much. On a quadratic the best value is \(\big(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\big)^2\), and for a condition number of 1000 that is 0.88.`]
  ],
  read: [
    { who: 'Goh', yr: 2017, t: 'Why Momentum Really Works', at: 'Distill', why: [R`Interactive and exact. The best preparation for the second half of this talk.`, R`可交互、推导严谨，备讲后半部分首选。`] },
    { who: 'Boyd and Vandenberghe', yr: 2004, t: 'Convex Optimization', at: 'Cambridge University Press, sections 9.2 to 9.4', why: [R`Convergence of gradient descent with proofs, and what the condition number does to it.`, R`梯度下降收敛性的证明，以及条件数的影响。`] },
    { who: 'Bottou, Curtis and Nocedal', yr: 2018, t: 'Optimization Methods for Large-Scale Machine Learning', id: '1606.04838', why: [R`A long survey. Sections 2 to 4 connect this talk with the one on stochastic gradients.`, R`长综述，第 2–4 节把这一讲和随机梯度那一讲连起来。`] }
  ]
}, [
  'One setting: the step size',
  use('gd', { min: 4, title: 'Walk downhill, one step at a time', kicker: 'Forget the curvature and follow the slope. The step size decides everything.',
    say: R`The formula on the left is the whole method. The new point is the old one minus the step size eta times the gradient. One gradient per step, no matrix, and memory for a single copy of the weights. What remains is one number that we have to choose. Let us choose it badly first.`,
    at: { 1: { say: R`With a small step nothing goes wrong, and nothing gets done either. The path is smooth and safe, but most of the steps are spent on the last short stretch, where the slope is almost gone. Many people train like this without noticing it, because the loss looks so well behaved.` },
      2: { say: R`\(L\) is the largest curvature, here it is 4. A step of one over \(L\) removes the error in the steepest direction at once and makes steady progress in the other one. If you know \(L\), this is the safe choice, because theory then promises that the loss falls at every step.` },
      3: { say: R`Now a step of 0.52. That is only a little more than twice the last one, so what do you expect? Each step lands on the opposite wall, higher than before, and after a few steps the walker is gone. The border lies at eta times \(L\) equal to two. Below it the method works, above it the method explodes, and there is nothing in between.` } } }),
  book('limit', 'Where the limit 2/L comes from', { page: 'gd', min: 4, kicker: 'One direction at a time, a step only multiplies the error by a number.',
    say: R`This border is so sharp that there must be a simple reason for it. There is, and we find it by looking at a single direction with a constant curvature lambda.` }, [
    [R`f(x)=\tfrac{\lambda}{2}x^2:\quad x_{k+1}=(1-\eta\lambda)\,x_k`, R`The slope is \(\lambda x\), so each step multiplies the distance to the minimum by the same number.`, R`The function is a parabola with its minimum at zero. The slope is lambda times \(x\). Put that into the formula of gradient descent, and you see that the new distance is the old one times one minus eta lambda. The whole walk is a repeated multiplication.`],
    [R`|1-\eta\lambda|<1\quad\Longleftrightarrow\quad0<\eta<\frac{2}{\lambda}`, R`The distance shrinks if that number lies between \(-1\) and \(1\).`, R`Repeated multiplication shrinks things if the factor is between minus one and one. That gives the condition on eta. Between one over lambda and two over lambda the factor is negative, so the walker jumps from side to side, but it still gets closer.`],
    [R`f=x^2:\quad\begin{array}{ll}\eta=0.25:&4,\;2,\;1,\;0.5\\ \eta=1:&4,\,-4,\;4,\,-4\\ \eta=1.1:&4,\,-4.8,\;5.8,\,-6.9\end{array}`, R`Three step sizes for \(\lambda=2\): halving, bouncing forever, exploding.`, R`Three examples you can check in your head. With a quarter the distance is halved each time. With one, exactly at the limit, the walker jumps back and forth forever. With 1.1 every jump is twenty per cent longer than the last one.`],
    [R`\eta<\frac{2}{L},\qquad L=\lambda_{\max}`, R`With many directions, the steepest one decides for all of them.`, R`A real loss has many directions, each with its own curvature, but there is only one step size. So the steepest direction sets the limit for all the others. That is an unfair rule, and the second part of the talk is about its consequences.`]
  ]),
  book('descent', 'Below the limit the loss always falls', { page: 'gd', min: 3, optional: true, kicker: 'The descent lemma. It does not need convexity.',
    say: R`The calculation on the last slide was for parabolas. The same limit protects us on every function whose curvature is bounded, and that is worth three lines.` }, [
    [R`f(x+d)\le f(x)+\nabla f(x)^\top d+\tfrac L2\lVert d\rVert^2`, R`If no curvature exceeds \(L\), the function stays below this bowl.`, R`If the curvature never exceeds \(L\), the function cannot rise faster than a bowl with curvature \(L\) that touches it at our point. So we have an upper bound that we can calculate with.`],
    [R`f(x_{k+1})\le f(x_k)-\eta\Big(1-\frac{L\eta}{2}\Big)\lVert\nabla f(x_k)\rVert^2`, R`Insert the gradient step \(d=-\eta\nabla f\).`, R`Put the gradient step into the bound. The bracket is positive exactly when eta is smaller than two over \(L\). So below the limit the loss goes down at every step, as long as there is any slope left.`],
    [R`\eta=\tfrac1L:\quad f(x_{k+1})\le f(x_k)-\frac{1}{2L}\lVert\nabla f(x_k)\rVert^2`, R`The best guaranteed decrease. We never used that \(f\) is convex.`, R`The best guarantee is at one over \(L\). And notice what we did not use: convexity. This is why the statement still holds for neural networks, as long as we stay in a region where the curvature is below \(L\).`]
  ]),
  ask('gd', 1),
  'Narrow valleys',
  use('conditioning', { min: 4, title: 'Narrow valleys make it zig-zag', kicker: 'The condition number sets the speed of gradient descent.',
    say: R`Now two directions with different curvature. The steepest one sets the step size, and the flattest one decides how long we walk. The ratio of the two curvatures is called the condition number, and it may be the most important number in this talk. When people say that a problem is hard to optimize, they very often mean that its condition number is large.`,
    at: { 2: { say: R`Now one direction is thirty times steeper than the other. Gradient descent has to keep its step short enough for the steep one, so it bounces between the walls while it creeps along the floor. It takes 79 steps. The number of steps grows in proportion to the condition number, so with a ratio of a thousand you would wait about thirty times as long.` },
      3: { say: R`This is the way out. Divide the step in every direction by the curvature there, and the path becomes a straight line. That is preconditioning. Newton's method does it perfectly, at the price of a full Hessian. Adam, SOAP and Muon are three cheaper ways to come close, and they have talks of their own.` } } }),
  book('compromise', 'The best step is a compromise', { page: 'conditioning', min: 5, kicker: 'Too short for the flat direction, too long for the steep one.',
    say: R`How well can a single step size do? We know the factor for each direction, one minus eta lambda. So we can ask for the step that makes the worst of these factors as small as possible.` }, [
    [R`1-\eta\lambda_{\min}\;=\;-(1-\eta\lambda_{\max})`, R`The best step makes the two extreme directions equally bad: one crawls, one overshoots.`, R`If the step is too short, the flat direction is the slow one. If it is too long, the steep one overshoots. At the best step both have the same factor, once with a plus sign and once with a minus sign.`],
    [R`\eta^\star=\frac{2}{\lambda_{\max}+\lambda_{\min}},\qquad\rho=\frac{\kappa-1}{\kappa+1}`, R`Of all the curvatures only their ratio \(\kappa=\lambda_{\max}/\lambda_{\min}\) is left.`, R`Solving for eta is one line. The factor by which the error shrinks then depends on the ratio of the largest and the smallest curvature and on nothing else. It does not matter how many variables there are.`],
    [R`\kappa=100:\quad\rho=\frac{99}{101}=0.980`, R`Two per cent per step.`, R`Take a condition number of one hundred, which is harmless compared with what you find in practice. Each step removes two per cent of the error.`],
    [R`\frac{\ln 10^6}{\ln(1/0.980)}\approx691\text{ steps}`, R`For six more digits. The number of steps grows in proportion to \(\kappa\).`, R`To gain six digits you need about seven hundred steps. With a condition number of ten thousand it would be about seventy thousand. Remember the number 691, because we will improve it in a few minutes.`]
  ]),
  use('classics', { id: 'regression', min: 3, title: 'Real data are badly conditioned', kicker: 'A straight line through some points. The valley comes from the data.', formula: R`H=\tfrac2n X^\top X`,
    say: R`You might think that narrow valleys are made up for talks. Here is an ordinary regression with one feature. The map shows the loss as a function of intercept and slope, and the small picture shows the data with the current line.`,
    at: { 1: { t: R`Walk: the bowl is stretched and tilted`, say: R`The bowl is stretched, and it is also tilted, although there are only two parameters. A larger intercept can partly make up for a smaller slope, so there is a direction in which the loss hardly changes. That is the flat direction, and the walker spends most of its time there. If we centred the feature first, the tilt would disappear. This is what standardizing the data does for gradient descent.` },
      2: { t: R`Jump: solve the linear system`, say: R`For two parameters we would never walk, of course. The normal equation gives the answer in one move, and it does not care about the condition number until it becomes so large that the computer runs out of digits. The walk becomes interesting when there are too many parameters to solve for.` } } }),
  ask('conditioning', 2),
  'Give the walker inertia',
  use('momentum', { min: 5, title: 'Momentum: average the slopes', kicker: 'Averaging past gradients cancels the zig-zag across the valley and builds up speed along it.', credit: 'Polyak 1964, Nesterov 1983',
    say: R`Look at the zig-zag once more. Across the valley the gradient changes its sign at every step, and along the valley it always points the same way. So let us remember the last few gradients and add them up. The parts that alternate will cancel, and the parts that agree will grow. The dark path is plain gradient descent, the red one has a memory.`,
    beats: [
      { t: R`No memory: 101 steps`, do: ui => { ui.slide('Momentum', 0); ui.press('Walk again'); }, say: R`With beta at zero there is no memory, and the two paths are the same. The condition number is thirty, and it takes 101 steps to get to the bottom.` },
      { t: R`\(\beta=0.7\): fewer than thirty`, do: ui => { ui.slide('Momentum', 0.7); ui.press('Walk again'); }, say: R`Now each step keeps seventy per cent of the previous one. The path still swings a little, but it runs down the valley much faster and arrives after 29 steps. The step size is exactly the same as before. All we added is one extra vector.` },
      { t: R`\(\beta=0.95\): too much of it`, do: ui => { ui.slide('Momentum', 0.95); ui.press('Walk again'); }, say: R`What happens with even more memory? The walker is now so heavy that it shoots past the minimum and has to swing back. It needs 118 steps, which is worse than no momentum at all. So beta is a real setting, and the best value depends on the condition number.` }
    ] }),
  book('inertia', 'What the memory does', { page: 'momentum', min: 5, kicker: R`Two extreme cases explain it: gradients that agree, and gradients that alternate.`,
    say: R`Why does this work so well? It is enough to understand two extreme cases.` }, [
    [R`v\leftarrow\beta v+g,\qquad x\leftarrow x-\eta v`, R`A running sum of past gradients. After \(k\) steps an old one counts \(\beta^k\).`, R`This is the method. The velocity \(v\) is a sum of all past gradients, and older ones fade away. With beta 0.9 a gradient from ten steps ago still counts about a third.`],
    [R`g,\,g,\,g,\dots\;\Rightarrow\;v\to\frac{g}{1-\beta}`, R`Gradients that agree add up. With \(\beta=0.9\) the step becomes ten times as long.`, R`Along the valley floor the gradient is nearly the same at every step. Then the sum is a geometric series, and it grows to one over one minus beta. With 0.9 that is a factor of ten. So the flat direction gets a step ten times as long.`],
    [R`g,\,-g,\,g,\dots\;\Rightarrow\;|v|\to\frac{|g|}{1+\beta}`, R`Gradients that alternate cancel. With \(\beta=0.9\) about half is left.`, R`Across the valley the gradient changes its sign at every step. Then the terms cancel, and what remains is a little more than half of a single gradient. So the steep direction gets a shorter step. We have given the two directions different step sizes without ever computing a curvature.`],
    [R`\rho=\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\qquad(\kappa=100:\;0.82)`, R`On a bowl, with the best \(\beta\), the condition number is replaced by its square root: 69 steps instead of 691.`, R`The exact calculation takes a page, and I only give you the result. With the best choice of beta and eta, the condition number is replaced by its square root. For a condition number of one hundred, the 691 steps from before become 69. It has been known since the early 1980s that no method that only looks at gradients can do better than this in general.`]
  ]),
  ask('momentum', 1, { optional: true }),
  grid('rates', 'How fast? A summary', { min: 3, page: 'gd', kicker: R`\(k\) counts the steps and \(\kappa\) is the condition number.`, table: { head: ['Method', 'Cost of one step', 'Convex function', 'Bowl: the error shrinks by'], rows: [
      ['Gradient descent', 'one gradient', R`loss gap \(\sim 1/k\)`, R`\((\kappa-1)/(\kappa+1)\) per step`],
      ['With momentum', 'one gradient, one extra vector', R`\(\sim 1/k^2\) (Nesterov)`, R`\((\sqrt\kappa-1)/(\sqrt\kappa+1)\) per step`],
      ['Newton’s method', 'the Hessian and a linear system', 'very fast near the minimum', R`everything at once, whatever \(\kappa\) is`]] },
    say: R`Let me put the three methods side by side. The third column is about convex functions in general, and the last one about a quadratic bowl, which is what every smooth function looks like near its minimum.` }, [
    [1, 'Gradient descent', R`On a general convex function the gap to the best loss shrinks like one over the number of steps. That is slow. For ten times the accuracy you pay ten times the steps. On a bowl it is a fixed percentage per step, and the condition number decides which percentage.`],
    [2, 'Momentum', R`Momentum squares the first rate and takes the root of the condition number in the second. For the price of one vector this is remarkable, and it is the reason why almost every optimizer in deep learning has momentum inside.`],
    [3, 'Newton’s method', R`And Newton's method, for comparison. It is better in every column except the one with the cost. That column is why we are still talking about gradient descent, more than 170 years after Cauchy.`]
  ])
]);
