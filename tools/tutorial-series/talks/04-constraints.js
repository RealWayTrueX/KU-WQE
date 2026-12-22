talk({
  id: 'constraints', track: 'ground', place: 'weights',
  title: 'Penalties and constraints: lasso, KKT, SVM', zh: '惩罚与约束',
  question: ['How do we minimize when the weights have a price, or when some of them are not allowed?', '权重要付代价、或者有些取值不允许时，怎么求最小？'],
  about: [
    R`Two things can keep the weights from going where the data pull them: a penalty in the loss, or a constraint next to it. The talk shows that they are two descriptions of the same thing, and that a Lagrange multiplier is the exchange rate between them. The lasso explains why some weights become exactly zero, and the support vector machine why only a few data points matter. The squared penalty returns in deep learning as weight decay.`,
    R`有两种办法不让权重被数据随意拉走：在损失里加惩罚项，或者在旁边加约束。这一讲说明它们其实是同一件事的两种说法，拉格朗日乘子就是两者之间的“汇率”。Lasso 解释为什么有些权重会恰好等于零，支持向量机解释为什么只有少数样本起作用。平方惩罚到了深度学习里，就是权重衰减。`],
  glyph: () => G.svg(G.path('M30 10L52 32L30 54L8 32Z', 'fill'), G.path('M30 10L52 32L30 54L8 32Z'), G.path('M4 32H92', 'dash'), G.ring(72, 21, 23, 11, -24, 'hot'), G.ring(72, 21, 12, 5.6, -24), G.dot(52, 32, 4)),
  needs: [
    ['convexity', R`A convex function may have a corner, as \(|x|\) does. Every local minimum is still global.`],
    ['descent', R`A gradient step, \(\theta-\eta\nabla f(\theta)\), needs a slope. At a corner there is none.`]
  ],
  open: {
    say: R`In the other talks the weights can go wherever the data pull them. In practice we often do not want that. We want small weights, or few weights, or a safety margin around a decision. Today is about what happens to a minimum when we put a price or a wall in its way.`,
    place: R`In the training loop we are at the weights. There is a little arrow there, called decay, which pulls the weights back a bit after every step. That arrow is the simplest penalty there is. By the end of the hour you will know what it does, what its relatives do, and why one of them can switch weights off.`,
    needs: R`We need two facts. A convex function is allowed to have a corner, and it still has no traps. And the gradient step needs a slope, which does not exist at a corner. So the first half of the talk is about walking on ground that has a crease in it.`,
    plan: R`We begin with two penalties and see that one of them makes weights exactly zero. Then we replace the penalty by a wall and find out that the two are connected by a number, the multiplier. In the last part we use this machinery on the support vector machine, which is where most people meet it for the first time.`
  },
  home: [
    [R`A penalty with a corner at zero can hold a weight at exactly zero. A smooth penalty can only make it small.`, R`This is the whole difference between the lasso and ridge regression. It is a question of the slope at zero: the absolute value has one, and the square does not.`],
    [R`A constraint has a price, its multiplier. The price is zero unless the constraint is active.`, R`This is complementary slackness, and it is the most useful of the four KKT conditions. Either the wall is touched, or you can take it away without anybody noticing.`],
    [R`In a support vector machine only the points on the margin pay, so the answer rests on a few data points.`, R`And this is the same sentence for a concrete model. All the other points could be deleted, and the boundary would stay where it is.`]
  ],
  next: [
    ['adam', R`Why the squared penalty and weight decay are the same for gradient descent and different for Adam.`],
    ['grokking', R`The squared penalty in a deep network, where it decides which of many perfect solutions we get.`]
  ],
  closeSay: R`Two talks continue from here. In the one on Adam you will see that a squared penalty in the loss and a decay of the weights are no longer the same thing, and that it matters. And in the talk on grokking this small pull towards zero turns out to decide whether a network understands or only memorizes.`,
  discuss: [
    [R`Two features are almost copies of each other. What does the lasso do with them, and what does ridge do?`, R`The lasso keeps one of them, more or less by accident, and drops the other. Ridge shares the weight between them. So do not read a lasso result as “this feature does not matter”. The elastic net adds both penalties to soften this.`],
    [R`A multiplier is a price. What would you do with that information in a problem of your own?`, R`It tells you which constraint is worth relaxing. If a budget constraint has a large multiplier, a bit more budget helps a lot. If a multiplier is zero, spending effort on that constraint is wasted.`],
    [R`Deep networks use a squared penalty almost everywhere, and hardly ever an absolute one. Why?`, R`Exact zeros only save work if the hardware can skip them, which is hard with single weights. Corners do not go well with noisy gradients. And adaptive optimizers change what the penalty means. Sparsity is usually obtained by pruning after training.`]
  ],
  read: [
    { who: 'Tibshirani', yr: 1996, t: 'Regression Shrinkage and Selection via the Lasso', at: 'Journal of the Royal Statistical Society B 58', why: [R`The original paper. Its picture of the diamond is the one in this talk.`, R`原始论文，这一讲的菱形图就出自这里。`] },
    { who: 'Boyd and Vandenberghe', yr: 2004, t: 'Convex Optimization', at: 'Cambridge University Press, chapter 5', why: [R`Duality and the KKT conditions. Sections 5.4 and 5.6 explain why multipliers are prices.`, R`对偶与 KKT 条件；5.4 和 5.6 节讲乘子为什么是“价格”。`] },
    { who: 'Hastie, Tibshirani and Friedman', yr: 2009, t: 'The Elements of Statistical Learning', at: 'Springer, 2nd edition, sections 3.4 and 12.2', why: [R`Ridge and lasso side by side, and the support vector machine in the same notation.`, R`岭回归与 lasso 的对照，以及同一套记号下的 SVM。`] }
  ]
}, [
  'A price on the weights',
  use('lasso', { min: 4, steps: [1, 2], title: 'Two penalties, two behaviours', kicker: 'The squared penalty shrinks every weight. The absolute one folds the landscape along the axes.', formula: R`\min_\theta\;f(\theta)+\lambda\lVert\theta\rVert_2^2\qquad\text{or}\qquad\min_\theta\;f(\theta)+\lambda\lVert\theta\rVert_1`, credit: 'Ridge: Hoerl and Kennard, 1970. Lasso: Tibshirani, 1996',
    init: ui => { ui.pick('penalty'); ui.pick('ridge'); },
    say: R`The map shows the loss of a model with two weights. The small triangle marks the best weights if nobody interferes. Now we charge for large weights. In the first version the price is the square of the weights, in the second it is their absolute value. That looks like a detail. Let us see whether it is.`,
    at: { 1: { say: R`With the squared penalty the minimum moves towards the origin. Both weights get smaller, and neither of them becomes zero. If you make the penalty ten times stronger, they get smaller again, and still neither is zero. This is ridge regression.` },
      2: { say: R`With absolute values the landscape has a crease along each axis. The minimum slides into the crease and stays there. The second weight is now exactly zero, and not only close to it. In a regression with a thousand features and a strong enough penalty, most of them drop out in this way, so the lasso also tells you which ones to look at.` } } }),
  book('balance', 'Why the zeros are exact', { page: 'lasso', min: 5, kicker: 'A tug of war at zero.',
    say: R`An exact zero is strange. Usually a minimum lies somewhere on the axis, and hitting zero exactly would be a coincidence. To see why it is none, look at the forces on a single weight that sits at zero.` }, [
    [R`\text{pull of the data: }\;g=-\frac{\partial f}{\partial\theta_j}`, R`The data pull the weight away from zero with some force \(g\).`, R`The slope of the loss pulls at the weight. Call this force \(g\). If the feature is useful, \(g\) is large, and if it is only noise, \(g\) is small.`],
    [R`\lambda\theta_j^2:\quad\text{slope at zero}=0`, R`The squared penalty does not resist at zero. The weakest pull moves the weight.`, R`The squared penalty is flat at zero. It has no force there at all, so even the weakest pull moves the weight away. The further it goes, the more the penalty resists, and somewhere they balance. That is a small weight, but never a zero.`],
    [R`\lambda|\theta_j|:\quad\text{slope }-\lambda\text{ on the left},\;+\lambda\text{ on the right}`, R`The absolute value resists with its full force from the first millimetre, on both sides.`, R`The absolute value is different. Its slope jumps from minus lambda to plus lambda. So whichever way the data pull, the penalty holds against it with its full strength from the very beginning.`],
    [R`|g|\le\lambda\quad\Longleftrightarrow\quad\theta_j=0`, R`A weight stays at zero as long as the data pull with less than \(\lambda\).`, R`So we get a threshold. If the data pull with less than lambda, the weight does not move, and it is exactly zero. That is why the zeros are no coincidence: there is a whole range of forces that all lead to the same answer. For people who know subgradients, this is the statement that zero is one of the subgradients.`]
  ]),
  book('three', 'Three weights under both penalties', { page: 'lasso', min: 3, kicker: R`Orthonormal features, \(\lambda=2\). The least-squares weights are \((3,\,-0.4,\,1.2)\).`,
    say: R`A small example with numbers. If the features do not overlap, both problems can be solved weight by weight, and you can do it in your head.` }, [
    [R`\text{lasso: }\;\theta_j=\operatorname{sign}(z_j)\max(|z_j|-\tfrac\lambda2,\,0)`, R`Subtract a fixed amount and cut at zero.`, R`The lasso takes the same amount off every weight, here one, and stops at zero. This function is called soft-thresholding.`],
    [R`(3,\,-0.4,\,1.2)\;\to\;(2,\;0,\;0.2)`, R`The second feature is gone.`, R`So three becomes two, 1.2 becomes 0.2, and the weight in the middle is too small to survive.`],
    [R`\text{ridge: }\;\theta_j=\frac{z_j}{1+\lambda}`, R`Divide by a fixed factor.`, R`For the squared penalty the solution is a division. Every weight is divided by the same number, here three.`],
    [R`(3,\,-0.4,\,1.2)\;\to\;(1,\,-0.13,\,0.4)`, R`All three stay.`, R`So all of them stay, and the small one is still there, only smaller. Notice that the lasso changed the large weight by a third, and ridge by two thirds. Each penalty has its own idea of what is expensive.`]
  ]),
  ask('lasso', 1),
  book('crease', 'How to walk on a crease', { page: 'lasso', min: 4, optional: true, kicker: 'Gradient step on the smooth part, threshold for the rest.',
    say: R`How do you minimize something that has no gradient at the most interesting place? The plain answer, to use some slope at the corner, works badly: the walker hops back and forth across the crease. There is a better way.` }, [
    [R`z=\theta-\eta\nabla f(\theta)`, R`Take a gradient step on the loss alone, as if there were no penalty.`, R`We split the problem in two. First a normal gradient step on the smooth part, without looking at the penalty.`],
    [R`\theta\leftarrow\arg\min_u\;\tfrac{1}{2\eta}\lVert u-z\rVert^2+\lambda\lVert u\rVert_1=S_{\eta\lambda}(z)`, R`Then minimize the penalty near that point, exactly. The answer is the soft threshold.`, R`Then we solve the penalty part exactly, with the condition that we stay close to where we are. We have already seen the solution. It is the soft threshold, with the step size times lambda.`],
    [R`f=\tfrac12(\theta-3)^2,\;\lambda=1,\;\eta=\tfrac12:\quad0\to1.5\to1`, R`One step by hand: walk to 1.5, then take off 0.5.`, R`A single step by hand. We start at zero, the gradient step takes us to 1.5, and the threshold takes off a half. The final answer of this problem is two, so we are on the way.`],
    [R`\text{error}\sim\frac1k,\qquad\text{with momentum}\sim\frac1{k^2}`, R`As fast as gradient descent without the crease. The names are ISTA and FISTA.`, R`This converges as fast as gradient descent does on a smooth problem, and with momentum even faster. So a corner does not have to be slow, as long as you treat it separately.`]
  ]),
  'A wall instead of a price',
  use('lasso', { id: 'corner', min: 3, title: 'The same result, seen as a constraint', kicker: 'Let the contour of the loss grow until it touches the allowed region.', formula: R`\min_\theta\;f(\theta)\quad\text{s.t.}\quad\lVert\theta\rVert_1\le s`, credit: null,
    init: ui => { ui.pick('constraint'); ui.pick('lasso'); ui.slide('Penalty strength', 1.3); },
    say: R`Now we describe the problem in another way. Nobody pays for large weights any more, but they have to stay inside a region. For the absolute values this region is a diamond. The red line is the lowest contour of the loss that still touches it.`,
    beats: [
      { t: R`A diamond is touched at a corner`, do: ui => { ui.pick('constraint'); ui.pick('lasso'); ui.slide('Penalty strength', 1.3); }, say: R`Imagine that you blow up a balloon around the free minimum until it touches the diamond. Where does it touch? Usually at a corner, because the corners stick out. And a corner lies on an axis, which means that one of the weights is zero.` },
      { t: R`A disc has no corner to touch`, do: ui => ui.pick('ridge'), say: R`For the squared penalty the region is a disc. It has no corners, so the balloon touches it somewhere on the side, and both weights are different from zero. In three dimensions the diamond becomes an octahedron with corners and edges, and in a thousand dimensions it has so many of them that the balloon nearly always touches one.` }
    ] }),
  book('lagrange', 'From a wall to a price', { page: 'kkt', min: 5, kicker: R`The smallest example: minimize \(x^2\) subject to \(x\ge1\).`,
    say: R`We have solved the same problem once with a price and once with a wall. How do we get from one to the other? The tool for this goes back to Lagrange and is more than two hundred years old, and the smallest example has a single variable. The minimum of \(x\) squared is at zero, but we are not allowed to go below one.` }, [
    [R`\mathcal L(x,\lambda)=x^2+\lambda\,(1-x),\qquad\lambda\ge0`, R`Take the wall down and charge \(\lambda\) for every unit by which it is violated.`, R`We remove the wall and add a price instead. Whoever goes below one pays lambda for every unit. If we find the right price, nobody wants to cross the line, and the wall is no longer needed.`],
    [R`\frac{\partial\mathcal L}{\partial x}=0:\quad2x=\lambda`, R`With this price, everybody settles where the slope equals the price.`, R`With the price in place we have an ordinary minimum. The slope of \(x\) squared has to be equal to the price.`],
    [R`\lambda\,(1-x)=0`, R`Either the wall is touched, or the price is zero.`, R`And the price must fit the situation. If we are not at the wall, there is no reason to charge anything. So either \(x\) is one, or lambda is zero. If lambda were zero, \(x\) would be zero as well, and that is forbidden. So we are at the wall.`],
    [R`x^\star=1,\quad\lambda^\star=2`, R`The price is what one unit of wall is worth: \(\dfrac{d}{dc}\,c^2\Big|_{c=1}=2\).`, R`The solution is one, and the price is two. What does the two tell us? Move the wall a little, from one to \(c\). The best value is then \(c\) squared, and its derivative at one is two. So the multiplier says how much the result improves per unit if the wall gives way. That is why I call it a price.`]
  ]),
  book('kkt', 'Four conditions for a constrained minimum', { page: 'kkt', min: 4, kicker: 'Karush 1939, Kuhn and Tucker 1951. For convex problems they are the whole truth.',
    say: R`What we just did works for any number of constraints. The four steps have names, and together they are called the KKT conditions. For a convex problem, a point that satisfies them is a solution.` }, [
    [R`\nabla f(x)+\sum_i\lambda_i\nabla g_i(x)=0`, R`The forces balance: the pull of the loss and the pressure of the walls.`, R`Think of a ball that rolls down and comes to rest against some walls. The gravity that pulls it and the pressure of the walls cancel each other. That is the first condition.`],
    [R`g_i(x)\le0`, R`The point is allowed.`, R`The second says that the ball is not inside a wall.`],
    [R`\lambda_i\ge0`, R`Walls push, they do not pull.`, R`The third says that a wall can push the ball away, but it cannot hold on to it. A multiplier with the wrong sign means that you would like to leave the wall, so you are not at the minimum yet.`],
    [R`\lambda_i\,g_i(x)=0`, R`A wall that is not touched exerts no pressure.`, R`And the fourth one is the most useful in practice. A wall that the ball does not touch exerts no pressure. So for every constraint, either it is active or its price is zero. This lets you drop most constraints, and in a moment it will let us drop most of the data.`]
  ]),
  'The support vector machine',
  use('kkt', { id: 'svm', min: 4, title: 'The widest street between two classes', kicker: 'Every data point is a constraint, and only the points at the edge of the street pay.', credit: 'Cortes and Vapnik, 1995',
    say: R`This is the example for which most of us learned the KKT conditions. We want to separate two classes with a street that is as wide as possible, and no point may stand on the street. So every data point is one constraint. The width of the street is two divided by the length of \(w\), which means that a wide street needs short weights. It is the squared penalty again. Click on a point to see its price.` }),
  book('dual', 'Few points carry the solution', { page: 'kkt', min: 5, kicker: 'The four conditions, applied to the street.',
    say: R`Let us put the conditions to work. This explains the name support vector, and at the end we get kernels as a present.` }, [
    [R`\min\tfrac12\lVert w\rVert^2\;\;\text{s.t.}\;\;y_i(w^\top x_i+b)\ge1`, R`One constraint per data point, with multiplier \(\alpha_i\).`, R`The problem has as many constraints as there are data points, and each of them gets a multiplier alpha.`],
    [R`w=\sum_i\alpha_i\,y_i\,x_i`, R`The balance of forces: the boundary is a weighted sum of data points.`, R`The balance of forces says that the weight vector is a sum over the data points, each with its price. So the solution is made of data.`],
    [R`\alpha_i\,\big[y_i(w^\top x_i+b)-1\big]=0`, R`Points away from the street have \(\alpha_i=0\) and drop out of the sum.`, R`And now slackness. A point that does not touch the street has price zero, so it does not appear in the sum. Only the points at the edge are left. They are the support vectors. You could throw away all the other data and get the same boundary.`],
    [R`\max_\alpha\sum_i\alpha_i-\tfrac12\sum_{i,j}\alpha_i\alpha_jy_iy_j\;x_i^\top x_j`, R`Written in the prices alone, the data appear only as inner products. A kernel \(K(x_i,x_j)\) can take their place.`, R`If we put the sum back into the problem, the weights disappear and only the prices are left. In this version the data appear only as inner products. So we can replace the inner product by another measure of similarity, a kernel, and get a curved boundary. The problem stays convex.`]
  ]),
  ask('kkt', 1),
  book('soft', 'What if the classes overlap?', { page: 'kkt', min: 3, optional: true, kicker: 'Then the prices get an upper limit.',
    say: R`Real classes overlap, and then there is no street without points on it. So we allow violations and charge for them.` }, [
    [R`\min\tfrac12\lVert w\rVert^2+C\sum_i\max\big(0,\,1-y_i(w^\top x_i+b)\big)`, R`A penalty for every point on the street, with price \(C\) per unit.`, R`We are back at a penalty. The sum charges \(C\) for every unit by which a point stands on the street or on the wrong side.`],
    [R`0\le\alpha_i\le C`, R`No point can pay more than \(C\).`, R`In the version with prices, only one thing changes. No multiplier can be larger than \(C\). A single outlier can therefore no longer move the boundary as far as it likes.`],
    [R`C\text{ large: narrow street}\qquad C\text{ small: wide street}`, R`Large \(C\) follows every point, small \(C\) ignores some of them.`, R`With a large \(C\) the machine tries to get every point right and ends up with a narrow street. With a small one it accepts a few mistakes and gets a wider and calmer boundary. Choosing \(C\) is the same question as choosing lambda in the first part of this talk.`]
  ])
]);
