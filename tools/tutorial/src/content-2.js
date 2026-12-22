/* Deck content, part 2: slides 7 to 13. */

/* ---------------------------------------------------------------- 7 */
DECK.slides.push({
  id: 'conditioning', part: 'convex', vis: 'conditioning', height: 0.33, minutes: 2, optional: true,
  more: ['pca'],
  title: 'Narrow valleys make it zig-zag',
  kicker: 'The condition number sets the speed of gradient descent. Newton does not notice it.',
  formula: R`\kappa=\frac{\lambda_{\max}(H)}{\lambda_{\min}(H)},\qquad\text{error}_{k+1}\approx\frac{\kappa-1}{\kappa+1}\;\text{error}_k`,
  ai: {
    level: 'part',
    where: R`Module 02 section 2.3 (elongated ravines) and Module 04 section 4.1 (feature-scaling checklist).`,
    asks: [
      [R`List which learners need standardized features and which do not.`, R`列出哪些学习器需要特征标准化，哪些不需要。`]
    ]
  },
  say: R`Stretch the valley with the slider. Gradient descent keeps the best step size it is allowed, and still spends its time bouncing between the walls while it creeps along the floor. Newton rescales the valley into a round bowl and arrives in one step. The ratio of the steepest to the flattest curvature is the condition number, and it explains half of what follows: feature scaling, momentum and Adam are all ways of fighting it.`,
  idea: [
    [R`On a quadratic bowl the curvatures along the principal axes are the eigenvalues of the Hessian. One step size must serve all of them: it has to be small enough for the steepest direction, which makes it far too small for the flattest one. The ratio \(\kappa=\lambda_{\max}/\lambda_{\min}\) measures this mismatch.`,
     R`在二次“碗”上，沿各主轴的曲率就是 Hessian 的特征值。一个步长要同时照顾所有方向：对最陡的方向必须足够小，对最平的方向就远远不够。比值 \(\kappa=\lambda_{\max}/\lambda_{\min}\)（条件数）衡量这种不匹配。`],
    [R`With the best constant step \(\eta=2/(\lambda_{\max}+\lambda_{\min})\), every step multiplies the error by \((\kappa-1)/(\kappa+1)\). For \(\kappa=1\) (circular contours) one step is enough. For \(\kappa=100\) the factor is \(0.98\), and the path zig-zags because the steep direction overshoots at every step.`,
     R`取最优常数步长 \(\eta=2/(\lambda_{\max}+\lambda_{\min})\) 时，每步误差乘以 \((\kappa-1)/(\kappa+1)\)。\(\kappa=1\)（等高线是圆）一步到位；\(\kappa=100\) 时因子是 0.98，而且陡方向每步都冲过头，所以路径呈锯齿形。`],
    [R`Three cures appear in the rest of the talk. Rescale the problem: standardizing features makes the contours rounder, which is why gradient-based learners need it. Use curvature: Newton multiplies the gradient by \(H^{-1}\) and removes \(\kappa\) altogether. Approximate curvature cheaply: momentum averages out the zig-zag, and Adam rescales each coordinate separately.`,
     R`后面会出现三种对策。重新缩放问题：特征标准化让等高线变圆，这就是基于梯度的学习器必须做标准化的原因。利用曲率：牛顿法给梯度乘上 \(H^{-1}\)，彻底消掉 \(\kappa\)。便宜地近似曲率：动量把锯齿平均掉，Adam 对每个坐标单独缩放。`, 'ai']
  ],
  formulas: [
    [R`\eta^\star=\frac{2}{\lambda_{\max}+\lambda_{\min}},\qquad\rho_{\text{GD}}=\frac{\kappa-1}{\kappa+1}`,
     R`Best constant step and the resulting contraction factor on a quadratic.`, R`二次函数上的最优常数步长与对应的收缩因子。`],
    [R`\rho_{\text{momentum}}=\frac{\sqrt\kappa-1}{\sqrt\kappa+1}`,
     R`With optimally tuned momentum the condition number is replaced by its square root.`, R`动量调到最优时，条件数被换成它的平方根。`]
  ],
  example: {
    title: R`How many steps for six digits when \(\kappa=100\)?`,
    en: R`Gradient descent contracts by \(99/101\approx0.980\) per step, so reducing the error by \(10^{-6}\) takes \(\ln(10^{-6})/\ln(0.980)\approx691\) steps. With optimal momentum the factor is \(9/11\approx0.818\) and \(69\) steps suffice. Newton's method needs one.`,
    zh: R`梯度下降每步乘 0.980，误差降到 10⁻⁶ 要约 691 步；最优动量每步乘 0.818，只要约 69 步；牛顿法 1 步。`
  },
  traps: [
    [R`A smaller learning rate does not fix bad conditioning. It removes the zig-zag and makes the crawl along the valley floor even slower.`,
     R`把学习率调小治不了病态条件：锯齿是没了，但沿谷底的爬行更慢。`],
    [R`Feature scaling matters for gradient descent, ridge and lasso, SVM, k-NN, k-means and PCA. Unregularized least squares solved in closed form, decision trees and naive Bayes do not care.`,
     R`需要标准化的：梯度下降、岭/Lasso、SVM、k-NN、k-means、PCA。闭式解的普通最小二乘、决策树、朴素贝叶斯对尺度不敏感。`, 'ai']
  ],
  quiz: [
    { type: 'num', q: R`A quadratic has Hessian \(\operatorname{diag}(2,\,50)\). With the best constant step, by what factor does gradient descent shrink the error each step? Give two decimals.`, answer: 0.92, tol: 0.006,
      why: [R`\(\kappa=50/2=25\), so the factor is \((25-1)/(25+1)=24/26\approx0.92\).`, R`\(\kappa=25\)，因子为 \(24/26\approx0.92\)。`] },
    { type: 'mc', q: R`Which change does not improve the conditioning of the problem gradient descent sees?`,
      options: ['Standardizing the input features', R`Multiplying the gradient by \(H^{-1}\)`, 'Giving each coordinate its own step size, as Adam does', 'Using a smaller learning rate'], answer: 3,
      why: [R`A smaller learning rate rescales every direction equally and leaves \(\kappa\) unchanged. The other three reshape the problem so that directions become comparable.`,
            R`学习率调小是所有方向等比例缩放，\(\kappa\) 不变；另外三种都在改变问题的形状，让各方向可比。`] },
    { ai: true, type: 'mc', q: R`In a linear regression, feature \(x_1\) ranges over \([0,1]\) and feature \(x_2\) over \([0,1000]\). What does gradient descent do before the features are standardized?`,
      options: ['It converges in one step', 'It needs a tiny step size and makes slow progress along one direction', 'It finds a different minimizer than the normal equation', 'It cannot be applied'], answer: 1,
      why: [R`The curvature along \(w_2\) is about a million times larger than along \(w_1\), so the stable step size is tiny and \(w_1\) barely moves. The minimizer itself is the same; only the path to it is slow.`,
            R`沿 \(w_2\) 的曲率比沿 \(w_1\) 大约一百万倍，稳定步长极小，\(w_1\) 几乎不动。最小点本身不变，只是走过去很慢。`] }
  ]
});

/* ---------------------------------------------------------------- 8 */
DECK.slides.push({
  id: 'classics', part: 'convex', vis: 'classics', height: 0.28, minutes: 3,
  more: ['overfit', 'bayes', 'metrics'],
  title: 'Two classics from convex country',
  kicker: 'Least squares has a closed-form answer. Logistic regression is just as convex but has none, so it has to walk.',
  formula: R`\hat\theta=(X^\top X)^{-1}X^\top y\qquad\quad\nabla\mathcal L_{\text{logistic}}=\tfrac1n X^\top(\hat p-y)`,
  ai: {
    level: 'core',
    where: R`Module 04 section 4.1 (normal equations, ridge and lasso) and Module 05 section 5.1 (logistic and softmax regression).`,
    asks: [
      [R`Solve a small least-squares problem with the normal equations, then again with ridge.`, R`用正规方程解一个小的最小二乘问题，再用岭回归解一次。`],
      [R`Compare ridge and lasso: closed form, sparsity, behaviour with correlated features.`, R`比较岭回归与 Lasso：有无闭式解、稀疏性、特征相关时的表现。`],
      [R`Write the gradient of the logistic loss, take one gradient step, and explain why there is no closed form.`, R`写出逻辑损失的梯度、走一步梯度下降，并解释为什么没有闭式解。`]
    ]
  },
  say: R`Here is a real regression problem. On the left the data and the current line; on the right the loss as a function of intercept and slope. It is a bowl, so there is one answer. The normal equation jumps to it in one move, and gradient descent walks to the same point. Logistic regression has the same kind of bowl, but no formula for its bottom, and that is the moment iterative optimization stops being optional.`,
  idea: [
    [R`Least squares. The loss \(\tfrac1n\lVert y-X\theta\rVert^2\) has gradient \(\tfrac2nX^\top(X\theta-y)\) and Hessian \(\tfrac2nX^\top X\succeq0\). Setting the gradient to zero gives the normal equations \(X^\top X\,\theta=X^\top y\): the minimum of a convex quadratic is the solution of a linear system.`,
     R`最小二乘：损失 \(\tfrac1n\lVert y-X\theta\rVert^2\) 的梯度是 \(\tfrac2nX^\top(X\theta-y)\)，Hessian 是 \(\tfrac2nX^\top X\succeq0\)。令梯度为零得到正规方程 \(X^\top X\theta=X^\top y\)：凸二次函数的最小点就是一个线性方程组的解。`, 'ai'],
    [R`Closed form or iterations? The normal equation costs about \(O(np^2+p^3)\) for \(n\) examples and \(p\) features. Gradient descent costs \(O(np)\) per pass. With a few hundred features, solve; with millions of features or examples that do not fit in memory, walk.`,
     R`闭式解还是迭代？正规方程代价约 \(O(np^2+p^3)\)（\(n\) 个样本、\(p\) 个特征），梯度下降每遍 \(O(np)\)。几百个特征就直接解；特征上百万或数据放不进内存，就迭代。`],
    [R`Ridge and lasso. Ridge adds \(\lambda\lVert\theta\rVert_2^2\): still a quadratic, still closed form, and now strongly convex even when \(X^\top X\) is singular. Lasso adds \(\lambda\lVert\theta\rVert_1\): convex but not differentiable at zero, so it has no closed form and is solved by coordinate descent or proximal steps. That kink is what produces exact zeros. Seen as constrained problems, ridge keeps \(\theta\) inside a ball and lasso inside a diamond whose corners lie on the axes; the optimum tends to land on a corner, and that is where the zeros come from.`,
     R`岭回归与 Lasso：岭回归加 \(\lambda\lVert\theta\rVert_2^2\)，仍是二次、仍有闭式解，而且即使 \(X^\top X\) 奇异也是强凸的。Lasso 加 \(\lambda\lVert\theta\rVert_1\)，凸但在零点不可导，没有闭式解，要用坐标下降或近端方法；正是这个尖点带来了精确的零。从约束的角度看：岭回归把 \(\theta\) 限制在一个球内，Lasso 限制在一个顶点落在坐标轴上的菱形内；最优解容易落在顶点上，零就是这么来的。`, 'ai'],
    [R`Logistic regression. The cross-entropy loss is convex in \(w\), so every minimum is global. (If the classes are linearly separable there is no finite minimum: the weights grow without bound, and an \(L_2\) penalty fixes that.) But the stationarity condition \(X^\top(\sigma(Xw)-y)=0\) is nonlinear in \(w\) and has no closed-form solution. We iterate: gradient descent with the gradient on the slide, or Newton's method, whose Hessian is \(\tfrac1nX^\top SX\) with \(S=\operatorname{diag}(\hat p_i(1-\hat p_i))\).`,
     R`逻辑回归：交叉熵对 \(w\) 是凸的，任何最小点都是全局最小。（若两类线性可分，则没有有限的最小点，权重会无限增大，加 \(L_2\) 惩罚即可解决。）但驻点方程 \(X^\top(\sigma(Xw)-y)=0\) 对 \(w\) 是非线性的，没有闭式解，只能迭代——用幻灯片上的梯度做梯度下降，或用牛顿法（Hessian 为 \(\tfrac1nX^\top SX\)，\(S=\operatorname{diag}(\hat p_i(1-\hat p_i))\)）。`, 'ai']
  ],
  formulas: [
    [R`\hat\theta_{\text{ridge}}=(X^\top X+\lambda I')^{-1}X^\top y`,
     R`Ridge solution. \(I'\) is the identity with a zero in the intercept position: the intercept is not penalized.`,
     R`岭回归的解。\(I'\) 是把截距位置置零的单位阵：截距不参与惩罚。`, 'ai'],
    [R`\frac{\partial\mathcal L_{\text{CE}}}{\partial z_k}=p_k-y_k`,
     R`Softmax with cross-entropy: the gradient with respect to the logits is prediction minus target. The same expression drives the output layer of every neural classifier.`,
     R`softmax 配交叉熵：对 logits 的梯度就是“预测减目标”。所有神经网络分类器的输出层用的都是这个式子。`, 'ai']
  ],
  example: { ai: true,
    title: 'Normal equation, ridge, and one gradient step',
    en: R`Data \((x,y)\): \((-2,1),\,(0,2),\,(2,9)\) with an intercept column. Then \(X^\top X=\operatorname{diag}(3,8)\) and \(X^\top y=(12,16)^\top\), so \(\hat\theta=(4,\,2)\). Ridge with \(\lambda=2\) on the slope only gives slope \(16/(8+2)=1.6\) and leaves the intercept at \(4\). Gradient descent on \(\tfrac12\lVert y-X\theta\rVert^2\) from \(\theta=0\) with \(\eta=0.1\): the gradient is \(-X^\top y=(-12,-16)\), so \(\theta_1=(1.2,\,1.6)\).`,
    zh: R`\(X^\top X=\operatorname{diag}(3,8)\)，\(X^\top y=(12,16)\)，所以 \(\hat\theta=(4,2)\)。只惩罚斜率的岭回归（\(\lambda=2\)）把斜率压到 1.6，截距仍是 4。从零出发走一步梯度下降（\(\eta=0.1\)）到 \((1.2,1.6)\)。`
  },
  traps: [
    [R`Convex does not mean closed form. Logistic regression is the standard example of a convex problem that must be solved iteratively.`,
     R`凸不等于有闭式解：逻辑回归就是“凸但必须迭代求解”的标准例子。`, 'ai'],
    [R`Sigmoid output with squared error is non-convex in the weights and its gradient vanishes when the model is confidently wrong. Use cross-entropy.`,
     R`sigmoid 输出配平方误差对权重是非凸的，而且在“自信地错”时梯度消失；应该用交叉熵。`, 'ai'],
    [R`\(X^\top X\) is not invertible when features are collinear or when there are more features than examples. Ridge repairs this.`,
     R`特征共线或特征数多于样本数时 \(X^\top X\) 不可逆；岭回归可以修复。`, 'ai']
  ],
  quiz: [
    { ai: true, type: 'mc', q: R`Fit \(y=\theta_0+\theta_1x\) by least squares to the points \((-1,0),\,(0,1),\,(1,4)\). What are \((\theta_0,\theta_1)\)?`,
      options: [R`\((1,\;2)\)`, R`\((\tfrac53,\;2)\)`, R`\((\tfrac53,\;4)\)`, R`\((1,\;4)\)`], answer: 1,
      why: [R`\(X^\top X=\operatorname{diag}(3,2)\) and \(X^\top y=(0+1+4,\;0+0+4)=(5,4)\), so \(\theta_0=5/3\) and \(\theta_1=2\).`,
            R`\(X^\top X=\operatorname{diag}(3,2)\)，\(X^\top y=(5,4)\)，所以 \(\theta_0=5/3,\ \theta_1=2\)。`] },
    { ai: true, type: 'mc', q: R`Why is logistic regression trained iteratively?`,
      options: ['Its loss is non-convex', 'Setting its gradient to zero gives equations with no closed-form solution', 'Its Hessian does not exist', 'The normal equation would overfit'], answer: 1,
      why: [R`The loss is convex, so iterations do reach the global minimum. They are needed only because \(X^\top(\sigma(Xw)-y)=0\) cannot be solved in closed form.`,
            R`损失是凸的，所以迭代确实能到全局最小；需要迭代只是因为 \(X^\top(\sigma(Xw)-y)=0\) 解不出闭式。`] },
    { ai: true, type: 'mc', q: R`Logistic regression, one example \(x=(1,2)\), \(y=1\), current weights \(w=(0,0)\), \(\eta=0.2\). What is \(w\) after one gradient step?`,
      options: [R`\((0.1,\;0.2)\)`, R`\((-0.1,\;-0.2)\)`, R`\((0.2,\;0.4)\)`, R`\((0.5,\;1)\)`], answer: 0,
      why: [R`\(\hat p=\sigma(0)=0.5\), gradient \((\hat p-y)\,x=(-0.5,\,-1)\), so \(w=(0,0)-0.2\,(-0.5,-1)=(0.1,\,0.2)\).`,
            R`\(\hat p=0.5\)，梯度 \((\hat p-y)x=(-0.5,-1)\)，所以 \(w=(0.1,0.2)\)。`] },
    { ai: true, type: 'tf', q: R`True or false: a sigmoid output trained with squared error gives a convex training problem.`, answer: false,
      why: [R`False. Squared error composed with the sigmoid is not convex in \(w\). Cross-entropy is the loss that pairs with the sigmoid to give a convex problem.`,
            R`错。平方误差与 sigmoid 复合后对 \(w\) 不是凸的；与 sigmoid 配对得到凸问题的是交叉熵。`] }
  ]
});

/* ---------------------------------------------------------------- 9 */
DECK.slides.push({
  id: 'lasso', part: 'convex', vis: 'lasso', height: 0.262, minutes: 2, optional: true,
  title: 'A valley with a crease',
  kicker: 'The lasso penalty folds the landscape along the axes. The minimum settles in a fold, and a weight becomes exactly zero.',
  formula: R`\theta\leftarrow S_{\eta\lambda}\big(\theta-\eta\nabla f(\theta)\big),\qquad S_t(z)=\operatorname{sign}(z)\max(|z|-t,\,0)`,
  credit: 'Lasso: Tibshirani, 1996',
  more: ['overfit'],
  ai: {
    level: 'core',
    where: R`Module 04 section 4.1 (ridge against lasso, constraint geometry, MLE and MAP with Gaussian and Laplace priors, feature scaling).`,
    asks: [
      [R`Explain with a sketch why an \(L_1\) penalty gives sparse weights and an \(L_2\) penalty does not.`, R`画图说明为什么 \(L_1\) 惩罚会得到稀疏权重，而 \(L_2\) 不会。`],
      [R`Compare ridge and lasso: closed form, sparsity, behaviour with correlated features, and the matching prior.`, R`比较岭回归与 Lasso：有无闭式解、稀疏性、特征相关时的表现，以及对应的先验。`]
    ]
  },
  say: R`Every valley so far was smooth. Add the absolute values of the weights to the loss and the landscape gets a crease along each axis: look at how the contour lines bend where a weight is zero. Turn up lambda and the minimum slides into the crease and stays there, which is how the lasso switches features off. Ridge has no crease, so it shrinks every weight and removes none. To walk on a creased landscape we take a gradient step on the smooth part and then shrink the result, and that pair is called a proximal step.`,
  idea: [
    [R`Why the zeros are exact. The penalty \(\lambda|\theta_j|\) has slope \(+\lambda\) on one side of zero and \(-\lambda\) on the other. A weight sitting at zero therefore stays there as long as the data pull on it with a force weaker than \(\lambda\), that is \(|\partial f/\partial\theta_j|\le\lambda\). The ridge penalty \(\lambda\theta_j^2\) has slope zero at zero, so even the weakest pull moves the weight away.`,
     R`为什么恰好等于零：惩罚项 \(\lambda|\theta_j|\) 在零的一侧斜率是 \(+\lambda\)，另一侧是 \(-\lambda\)。只要数据对这个权重的“拉力”不超过 \(\lambda\)（即 \(|\partial f/\partial\theta_j|\le\lambda\)），停在零的权重就不会离开。岭惩罚 \(\lambda\theta_j^2\) 在零点斜率为零，再弱的拉力也会把权重拉走。`, 'ai'],
    [R`The same answer as a picture. Penalizing \(\lVert\theta\rVert_1\) is equivalent to minimizing the loss inside a diamond \(\lVert\theta\rVert_1\le s\), and penalizing \(\lVert\theta\rVert_2^2\) to minimizing it inside a disc. The optimum is where a contour of the loss first touches the region. A diamond has corners on the axes and contours tend to hit a corner first, whereas a disc has no corners to hit. Switch the figure to the constraint view to see both.`,
     R`换成图来看：惩罚 \(\lVert\theta\rVert_1\) 等价于在菱形 \(\lVert\theta\rVert_1\le s\) 内最小化损失，惩罚 \(\lVert\theta\rVert_2^2\) 等价于在圆盘内最小化。最优解是损失等高线第一次碰到这个区域的地方。菱形的顶点落在坐标轴上，等高线往往先碰到顶点；圆盘没有顶点。把图切换到 Constraint 视图就能看到这两种情形。`, 'ai'],
    [R`Choosing between them. Ridge has a closed form, keeps every feature and shares the weight among correlated ones, which makes it the safer default for prediction. Lasso selects features but has no closed form, and among strongly correlated features it keeps one more or less arbitrarily. The elastic net adds both penalties to get selection with some of ridge's stability.`,
     R`怎么选：岭回归有闭式解，保留全部特征，并把权重分摊给相关的特征，用于预测时更稳妥；Lasso 能做特征选择，但没有闭式解，而且在强相关的特征里几乎是随机留下一个。弹性网把两种惩罚加在一起，既能选特征，又保留一部分岭回归的稳定性。`, 'ai'],
    [R`Walking on a crease. Where the slope is undefined we use a subgradient: any \(g\) whose line stays below the function. The plain subgradient method converges, but only at \(O(1/\sqrt k)\) with shrinking steps, and it hops across the crease without landing on it. The proximal gradient method treats the two parts separately: a gradient step on the smooth loss, then the exact minimizer of the penalty near that point, which is the soft-threshold \(S\) on the slide. It keeps the \(O(1/k)\) rate of gradient descent, and adding Nesterov momentum (FISTA) improves it to \(O(1/k^2)\).`,
     R`怎么在折痕上走：斜率没有定义的地方改用次梯度——任何一条始终在函数下方的直线的斜率 \(g\)。普通的次梯度法会收敛，但步长必须递减，速率只有 \(O(1/\sqrt k)\)，而且会在折痕两侧来回跳，落不到上面。近端梯度法把两部分分开处理：先对光滑的损失走一步梯度，再精确求解“惩罚项加上不许走远”的小问题，结果就是幻灯片上的软阈值 \(S\)。它保持了梯度下降的 \(O(1/k)\) 速率；再加上 Nesterov 动量（FISTA）可提高到 \(O(1/k^2)\)。`],
    [R`Coordinate descent is the other standard solver. It updates one weight at a time while the rest stay fixed; each of these one-dimensional problems has a closed-form answer, again a soft-threshold. It suits the lasso because the penalty separates over the coordinates.`,
     R`另一种标准解法是坐标下降：一次只更新一个权重，其余固定；每个一维小问题都有闭式解，同样是软阈值。它特别适合 Lasso，因为惩罚项可以按坐标拆开。`, 'ai']
  ],
  formulas: [
    [R`X^\top X=I:\qquad\hat\theta^{\text{lasso}}_j=S_{\lambda/2}\big(\hat\theta^{\text{OLS}}_j\big),\qquad\hat\theta^{\text{ridge}}_j=\frac{\hat\theta^{\text{OLS}}_j}{1+\lambda}`,
     R`With orthonormal features and the loss \(\lVert y-X\theta\rVert^2\), lasso subtracts a fixed amount and cuts at zero, while ridge divides by a fixed factor.`,
     R`特征标准正交、损失为 \(\lVert y-X\theta\rVert^2\) 时：Lasso 减去一个固定值并在零处截断，岭回归除以一个固定倍数。`, 'ai'],
    [R`f(y)\ge f(x)+g^\top(y-x)\ \text{ for all }y,\qquad\partial|x|=\begin{cases}\{1\}&x>0\\ [-1,1]&x=0\\ \{-1\}&x<0\end{cases}`,
     R`Definition of a subgradient \(g\), and the subgradients of the absolute value. A point is a minimum of a convex function exactly when \(0\) is one of its subgradients.`,
     R`次梯度 \(g\) 的定义，以及绝对值函数的次梯度。对凸函数，某点是最小点当且仅当 0 是它的一个次梯度。`],
    [R`\operatorname{prox}_{t}(z)=\arg\min_\theta\ \tfrac12\lVert\theta-z\rVert^2+t\lVert\theta\rVert_1=S_t(z)`,
     R`The proximal step for the \(L_1\) penalty is the soft-threshold, applied to each coordinate.`, R`\(L_1\) 惩罚的近端步就是逐坐标做软阈值。`]
  ],
  example: { ai: true,
    title: 'Three weights under both penalties',
    en: R`Take orthonormal features with least-squares weights \((3,\,-0.4,\,1.2)\) and \(\lambda=2\). Lasso subtracts \(\lambda/2=1\) from each magnitude and cuts at zero, which gives \((2,\,0,\,0.2)\): the second feature is gone. Ridge divides by \(1+\lambda=3\), which gives \((1,\,-0.13,\,0.4)\): all three features stay, only smaller.`,
    zh: R`特征标准正交，最小二乘权重 \((3,-0.4,1.2)\)，\(\lambda=2\)。Lasso 把每个权重的绝对值减去 \(\lambda/2=1\) 并在零处截断，得到 \((2,0,0.2)\)，第二个特征被剔除；岭回归全部除以 3，得到 \((1,-0.13,0.4)\)，三个特征都在，只是变小了。`
  },
  traps: [
    [R`Standardize the features first and leave the intercept out of the penalty. Both penalties compare weights with each other, and that is only fair when the features share a scale.`,
     R`先做标准化，截距不参与惩罚。两种惩罚都在把权重放在一起比大小，只有特征尺度一致时才公平。`, 'ai'],
    [R`The lasso problem is convex but not always strictly convex. With duplicated features, or more features than examples, several weight vectors can be optimal.`,
     R`Lasso 是凸问题，但不一定严格凸。有重复特征，或特征比样本多时，最优的权重向量可能不止一个。`, 'ai'],
    [R`A subgradient step can increase the loss, so do not use “the loss went up” as a sign of a bug here.`,
     R`次梯度法的单步可能让损失上升，所以这里不能把“损失变大”当成程序出错的信号。`]
  ],
  quiz: [
    { ai: true, type: 'mc', q: R`Why can the lasso set a weight to exactly zero while ridge regression cannot?`,
      options: ['Its penalty has a kink at zero that can balance a whole range of pulls from the data', 'It always uses a larger penalty strength than ridge regression does', 'Its training problem is non-convex, so it stops at a corner', 'It removes features with small variance before it fits the model'], answer: 0,
      why: [R`At zero the slope of \(\lambda|\theta|\) jumps from \(-\lambda\) to \(+\lambda\), so any pull weaker than \(\lambda\) is balanced there. The slope of \(\lambda\theta^2\) is zero at zero, so it balances nothing. Both problems are convex.`,
            R`在零点，\(\lambda|\theta|\) 的斜率从 \(-\lambda\) 跳到 \(+\lambda\)，任何比 \(\lambda\) 弱的拉力都能被抵住；\(\lambda\theta^2\) 在零点斜率为零，什么都抵不住。两个问题都是凸的。`] },
    { ai: true, type: 'mc', q: R`Orthonormal features, loss \(\lVert y-X\theta\rVert^2\), least-squares weights \((2,\,-0.3)\), \(\lambda=1\). What does the lasso return?`,
      options: [R`\((1.5,\;0)\)`, R`\((1,\;-0.15)\)`, R`\((1.5,\;0.2)\)`, R`\((1,\;0)\)`], answer: 0,
      why: [R`Subtract \(\lambda/2=0.5\) from each magnitude: \(2\to1.5\), and \(0.3-0.5<0\) is cut to \(0\). The option \((1,-0.15)\) is the ridge solution.`,
            R`每个权重的绝对值减去 \(\lambda/2=0.5\)：\(2\to1.5\)；\(0.3-0.5<0\)，截断为 0。选项 \((1,-0.15)\) 是岭回归的解。`] },
    { type: 'num', q: R`One proximal step in one dimension: \(f(\theta)=\tfrac12(\theta-3)^2\), \(\lambda=1\), \(\eta=0.5\), starting from \(\theta=0\). What is the new \(\theta\)?`, answer: 1, tol: 0.005,
      why: [R`The gradient step gives \(0-0.5(0-3)=1.5\), and the soft-threshold with \(\eta\lambda=0.5\) gives \(1.5-0.5=1\). The minimizer is \(3-\lambda=2\).`,
            R`梯度步得到 \(0-0.5(0-3)=1.5\)，再用 \(\eta\lambda=0.5\) 做软阈值，得 \(1.5-0.5=1\)。最小点是 \(3-\lambda=2\)。`] },
    { ai: true, type: 'mc', q: R`Seen as MAP estimation with Gaussian noise, the lasso corresponds to which prior on the weights?`,
      options: ['A Laplace prior centred at zero', 'A Gaussian prior centred at zero', 'A uniform prior', 'A Bernoulli prior'], answer: 0,
      why: [R`The negative log of the Laplace density is \(|\theta|/b\) plus a constant, which is the \(L_1\) penalty. A Gaussian prior gives ridge, and a uniform prior gives plain least squares.`,
            R`拉普拉斯密度取负对数是 \(|\theta|/b\) 加常数，正是 \(L_1\) 惩罚；高斯先验对应岭回归，均匀先验对应普通最小二乘。`] }
  ]
});

/* ---------------------------------------------------------------- 10 */
DECK.slides.push({
  id: 'kkt', part: 'convex', vis: 'svm', height: 0.245, minutes: 3, optional: true,
  more: ['pca', 'knn'],
  title: 'Constraints become prices',
  kicker: 'A Lagrange multiplier is the price of a constraint. In the SVM only the points on the margin pay.',
  formula: R`\min_{w,b}\;\tfrac12\lVert w\rVert^2\quad\text{s.t.}\quad y_i\,(w^\top x_i+b)\ge 1`,
  credit: 'Karush 1939, Kuhn and Tucker 1951',
  ai: {
    level: 'core',
    where: R`Module 07 section 7.1 (margin, primal and dual, KKT table, kernels, the roles of \(C\) and \(\gamma\)) and Module 02 section 2.3 (linear programming, constrained optimization).`,
    asks: [
      [R`From two or three points, draw the maximum-margin boundary, mark the support vectors and compute the margin \(2/\lVert w\rVert\).`, R`给两三个点，画出最大间隔边界、标出支持向量、计算间隔 \(2/\lVert w\rVert\)。`],
      [R`Write the primal problem; say how many constraints it has, of which type, and which of them are active.`, R`写出原始问题；说明有多少个约束、是什么类型、哪些约束起作用。`],
      [R`Explain what happens when a point that is not a support vector is added or removed.`, R`解释增加或删除一个非支持向量会发生什么。`],
      [R`Explain the kernel trick, write the Gaussian (RBF) kernel, and describe the effect of \(C\) and \(\gamma\).`, R`解释核技巧，写出高斯（RBF）核，说明 \(C\) 和 \(\gamma\) 的作用。`]
    ],
    seen: [R`2023 spring: boundary and margin from two points, a check with Lagrange multipliers, the effect of adding points that are not support vectors. 2024 fall: SVM basics and how the Gaussian kernel works. Older recalled papers: the number and type of the constraints; whether given values of \(w\), \(b\) and \(x\) satisfy them, and what to do if they do not.`, R`2023 春季回忆卷：两个点求边界和间隔、用拉格朗日乘子验证、加入非支持向量的影响。2024 秋季回忆卷：SVM 基本概念、高斯核如何起作用。其他回忆卷：约束的个数和类型；给定 \(w,b,x\) 判断约束是否满足，不满足时怎么办。`]
  },
  say: R`So far nothing stopped us from walking anywhere. Real problems have constraints, and the convex answer is to give each constraint a price. The support vector machine is the cleanest example in the course: maximize the margin subject to every point being on the right side. Click the points. Only the ones touching the margin have a non-zero price, and they alone decide the boundary.`,
  idea: [
    [R`The Lagrangian adds each constraint to the objective with a multiplier: \(\mathcal L(x,\lambda)=f(x)+\sum_i\lambda_i\,g_i(x)\) for constraints \(g_i(x)\le0\) and \(\lambda_i\ge0\). Minimizing over \(x\) gives the dual function, which is a lower bound on the optimal value. For convex problems that satisfy a mild condition (Slater's), the best lower bound equals the optimum: strong duality.`,
     R`拉格朗日函数把每个约束乘上一个乘子加进目标：对约束 \(g_i(x)\le0\)，\(\mathcal L(x,\lambda)=f(x)+\sum_i\lambda_ig_i(x)\)，\(\lambda_i\ge0\)。对 \(x\) 取最小得到对偶函数，它是最优值的下界。满足一个温和条件（Slater 条件）的凸问题，最好的下界就等于最优值，即强对偶。`],
    [R`The KKT conditions describe the optimum: stationarity of the Lagrangian, feasibility of the primal variables, non-negative multipliers, and complementary slackness \(\lambda_i\,g_i(x)=0\). The last one says a constraint either holds with equality or has price zero. For a convex problem any point that satisfies them is optimal, and under Slater's condition every optimum satisfies them.`,
     R`KKT 条件刻画最优解：拉格朗日函数的驻点条件、原始可行、乘子非负、互补松弛 \(\lambda_ig_i(x)=0\)。最后一条的意思是：约束要么取等号，要么价格为零。对凸问题，满足这些条件的点一定最优；在 Slater 条件下，最优点也一定满足它们。`, 'ai'],
    [R`The SVM is a convex quadratic program. Its margin is \(2/\lVert w\rVert\), so maximizing the margin is minimizing \(\tfrac12\lVert w\rVert^2\). Stationarity gives \(w=\sum_i\alpha_iy_ix_i\); complementary slackness gives \(\alpha_i>0\) only for points with \(y_i(w^\top x_i+b)=1\). Those are the support vectors. Every other point can be deleted without moving the boundary.`,
     R`SVM 是凸二次规划。间隔是 \(2/\lVert w\rVert\)，最大化间隔就是最小化 \(\tfrac12\lVert w\rVert^2\)。驻点条件给出 \(w=\sum_i\alpha_iy_ix_i\)；互补松弛说明只有满足 \(y_i(w^\top x_i+b)=1\) 的点才有 \(\alpha_i>0\)——这些就是支持向量，其余点删掉也不会改变边界。`, 'ai'],
    [R`Why the dual matters. In the dual problem the data appear only through inner products \(x_i^\top x_j\). Replacing them by a kernel \(K(x_i,x_j)\) fits a nonlinear boundary while the optimization problem stays convex. With slack variables and a penalty \(C\) the same machinery gives the soft-margin SVM, where \(0\le\alpha_i\le C\).`,
     R`对偶为什么重要：对偶问题里数据只以内积 \(x_i^\top x_j\) 的形式出现，把它换成核函数 \(K(x_i,x_j)\) 就能拟合非线性边界，而优化问题仍然是凸的。加上松弛变量和惩罚系数 \(C\) 就是软间隔 SVM，此时 \(0\le\alpha_i\le C\)。`, 'ai'],
    [R`Kernels in the exam. A symmetric function is a valid kernel exactly when every Gram matrix \(K_{ij}=k(x_i,x_j)\) it produces is positive semidefinite (Mercer's condition). The Gaussian or RBF kernel is \(k(x,x')=\exp(-\gamma\lVert x-x'\rVert^2)\): it equals \(1\) when the points coincide, tends to \(0\) as they move apart, and corresponds to an infinite-dimensional feature space. A large \(\gamma\) makes each support vector's influence very local and overfits; a small \(\gamma\) gives a smooth, nearly linear boundary.`,
     R`考试里的核函数：对称函数是合法的核，当且仅当它生成的每个 Gram 矩阵 \(K_{ij}=k(x_i,x_j)\) 都半正定（Mercer 条件）。高斯（RBF）核 \(k(x,x')=\exp(-\gamma\lVert x-x'\rVert^2)\)：两点重合时为 1，相距越远越趋于 0，对应无限维的特征空间。\(\gamma\) 大，每个支持向量只影响很小的邻域，容易过拟合；\(\gamma\) 小，边界平滑、接近线性。`, 'ai'],
    [R`Linear programming is the other constrained family on the syllabus: a linear objective with linear constraints. The feasible region is a convex polytope, an optimum lies at one of its vertices, and the simplex and interior-point methods find it.`,
     R`线性规划是考纲里另一类带约束的问题：目标和约束都是线性的。可行域是凸多面体，最优解在它的某个顶点上取到，用单纯形法或内点法求解。`, 'ai'],
    [R`How interior-point methods walk. They replace each wall \(g_i(x)\le0\) by a smooth repulsion and minimize \(t\,f(x)-\sum_i\ln(-g_i(x))\) with Newton's method, then increase \(t\) and start again from the point just found. The iterates stay strictly inside the feasible region and follow a curve, the central path, to the constrained optimum; with \(m\) constraints the remaining error is at most \(m/t\). This is the standard way to solve linear and quadratic programs to high accuracy.`,
     R`内点法怎么走：把每面“墙” \(g_i(x)\le0\) 换成一个光滑的排斥项，用牛顿法最小化 \(t\,f(x)-\sum_i\ln(-g_i(x))\)，再把 \(t\) 调大，从刚得到的点继续。迭代点始终严格在可行域内部，沿着一条叫“中心路径”的曲线走向约束最优解；有 \(m\) 个约束时，剩余误差不超过 \(m/t\)。这是高精度求解线性规划和二次规划的标准方法。`],
    [R`The same machinery fits numbers instead of labels. Support vector regression looks for the flattest line for which errors up to \(\varepsilon\) cost nothing, using the loss \(\max(0,\,|y-\hat y|-\varepsilon)\). Complementary slackness again makes the solution sparse: points strictly inside the \(\varepsilon\)-tube have zero multipliers, and only points on or outside its edge are support vectors.`,
     R`同一套机制也能拟合数值：支持向量回归寻找最平的直线，允许 \(\varepsilon\) 以内的误差不计代价，损失为 \(\max(0,\,|y-\hat y|-\varepsilon)\)。互补松弛同样带来稀疏性：严格落在 \(\varepsilon\) 管道内的点乘子为零，只有在管道边缘或之外的点才是支持向量。`, 'ai']
  ],
  formulas: [
    [R`\nabla f(x^\star)+\sum_i\lambda_i\nabla g_i(x^\star)=0,\quad g_i(x^\star)\le0,\quad\lambda_i\ge0,\quad\lambda_i\,g_i(x^\star)=0`,
     R`The four KKT conditions for inequality constraints.`, R`不等式约束下的四条 KKT 条件。`, 'ai'],
    [R`\max_{\alpha}\;\sum_i\alpha_i-\tfrac12\sum_{i,j}\alpha_i\alpha_jy_iy_j\,K(x_i,x_j)\quad\text{s.t.}\;\;0\le\alpha_i\le C,\;\;\sum_i\alpha_iy_i=0`,
     R`Soft-margin SVM dual. Concave objective, linear constraints.`, R`软间隔 SVM 的对偶：目标是凹的，约束是线性的。`, 'ai'],
    [R`\begin{array}{rl}\alpha_i=0&\text{on or outside the margin}\\ 0<\alpha_i<C&\text{exactly on the margin}\\ \alpha_i=C&\text{on the margin, inside it or misclassified}\end{array}`,
     R`Reading the multipliers of a soft-margin SVM.`, R`软间隔 SVM 中乘子的含义。`, 'ai']
  ],
  example: { ai: true,
    title: 'Complementary slackness in one line',
    en: R`Minimize \(x^2\) subject to \(x\ge1\), written as \(g(x)=1-x\le0\). The Lagrangian is \(x^2+\lambda(1-x)\). Stationarity gives \(2x=\lambda\); slackness gives \(\lambda(1-x)=0\). If \(\lambda=0\) then \(x=0\), which is infeasible, so the constraint is active: \(x^\star=1\) and \(\lambda^\star=2>0\). Change the constraint to \(x\ge-1\) and the unconstrained minimum \(x=0\) is feasible, so \(\lambda^\star=0\): an inactive constraint costs nothing.`,
    zh: R`约束 \(x\ge1\) 起作用，所以 \(x^\star=1,\ \lambda^\star=2\)；若约束改成 \(x\ge-1\)，无约束最小点 \(x=0\) 本来就可行，\(\lambda^\star=0\)——不起作用的约束价格为零。`
  },
  traps: [
    [R`Maximizing the margin \(2/\lVert w\rVert\) and minimizing \(\tfrac12\lVert w\rVert^2\) are the same problem. Examiners like to ask for the margin from a given \(w\).`,
     R`最大化间隔 \(2/\lVert w\rVert\) 与最小化 \(\tfrac12\lVert w\rVert^2\) 是同一个问题；常考“给定 \(w\) 求间隔”。`, 'ai'],
    [R`Large \(C\) punishes margin violations heavily: narrow margin, low bias, high variance. Small \(C\) does the opposite.`,
     R`\(C\) 大则重罚越界：间隔窄、偏差低、方差高；\(C\) 小则相反。`, 'ai']
  ],
  quiz: [
    { ai: true, type: 'num', q: R`A trained linear SVM has \(w=(3,4)\). What is the width of its margin?`, answer: 0.4, tol: 0.005,
      why: [R`\(\lVert w\rVert=5\), so the margin is \(2/5=0.4\).`, R`\(\lVert w\rVert=5\)，间隔为 \(2/5=0.4\)。`] },
    { ai: true, type: 'mc', q: R`A training point has \(\alpha_i=0\) in the SVM solution. You delete it and retrain. What happens to the decision boundary?`,
      options: ['It does not change', 'It moves towards the deleted point', 'It moves away from the deleted point', 'It rotates by an unpredictable amount'], answer: 0,
      why: [R`\(w=\sum_i\alpha_iy_ix_i\) only involves the support vectors. A point with \(\alpha_i=0\) lies outside the margin and contributes nothing.`,
            R`\(w=\sum_i\alpha_iy_ix_i\) 只含支持向量；\(\alpha_i=0\) 的点在间隔之外，没有任何贡献。`] },
    { ai: true, type: 'mc', q: R`Minimize \(x^2+y^2\) subject to \(x+y=2\). What is the optimal point?`,
      options: [R`\((2,\,0)\)`, R`\((1,\,1)\)`, R`\((0,\,0)\)`, R`\((\sqrt2,\,\sqrt2)\)`], answer: 1,
      why: [R`Stationarity of \(x^2+y^2+\nu(x+y-2)\) gives \(2x=2y=-\nu\), so \(x=y\); the constraint then gives \(x=y=1\) with optimal value \(2\).`,
            R`由 \(x^2+y^2+\nu(x+y-2)\) 的驻点条件得 \(x=y\)，代入约束得 \(x=y=1\)，最优值为 2。`] },
    { ai: true, type: 'mc', q: R`In a soft-margin SVM a point has \(0<\alpha_i<C\). Where is it?`,
      options: ['Strictly outside the margin', 'Exactly on the margin boundary', 'Inside the margin but correctly classified', 'Misclassified'], answer: 1,
      why: [R`A multiplier strictly between \(0\) and \(C\) means zero slack and an active margin constraint: \(y_if(x_i)=1\). Such free support vectors are the ones used to compute \(b\).`,
            R`乘子严格介于 0 与 \(C\) 之间，说明松弛为零且间隔约束取等号：\(y_if(x_i)=1\)。计算 \(b\) 用的就是这类自由支持向量。`] },
    { type: 'mc', ai: true, q: R`Two training points: \(x_1=(1,1)\) with \(y_1=-1\) and \(x_2=(3,3)\) with \(y_2=+1\). Which line is the maximum-margin boundary, and how wide is the margin?`,
      options: [R`\(x+y=4\), margin \(\sqrt2\approx1.41\)`, R`\(x=2\), margin \(2\)`, R`\(x+y=4\), margin \(2\sqrt2\approx2.83\)`, R`\(y=x\), margin \(0\)`], answer: 2,
      why: [R`With two points the boundary is the perpendicular bisector of the segment joining them, \(x+y=4\), and both points are support vectors. Solving \(w^\top x_1+b=-1\) and \(w^\top x_2+b=+1\) with \(w\) along \((1,1)\) gives \(w=(\tfrac12,\tfrac12)\) and \(b=-2\), so the margin is \(2/\lVert w\rVert=2\sqrt2\), the distance between the two points.`,
            R`只有两个点时，边界就是两点连线的垂直平分线 \(x+y=4\)，两个点都是支持向量。令 \(w\) 沿 \((1,1)\) 方向，解 \(w^\top x_1+b=-1\)、\(w^\top x_2+b=+1\) 得 \(w=(\tfrac12,\tfrac12)\)、\(b=-2\)，间隔 \(2/\lVert w\rVert=2\sqrt2\)，正好是两点间的距离。`] },
    { type: 'mc', ai: true, q: R`A hard-margin SVM is trained on \(n\) points. How many constraints does the primal problem have, and of which type?`,
      options: [R`\(n\) equality constraints, one per training point`, R`\(n\) inequality constraints, one per training point`, R`One inequality constraint for each support vector only`, R`\(d+1\) constraints, one per parameter`], answer: 1,
      why: [R`Every point contributes \(y_i(w^\top x_i+b)\ge1\). The constraint is active, that is, holds with equality, for the support vectors, and inactive with \(\alpha_i=0\) for all other points.`,
            R`每个点贡献一个约束 \(y_i(w^\top x_i+b)\ge1\)。对支持向量，约束起作用（取等号）；对其余的点，约束不起作用，\(\alpha_i=0\)。`] },
    { type: 'mc', ai: true, q: R`Given \(w=(1,1)\), \(b=-3\) and the training point \(x=(2,1.5)\) with \(y=+1\). Does it satisfy the hard-margin constraint, and what can be done if it does not?`,
      options: ['No: the value is 0.5, less than 1. Solve the problem again for w and b, or allow a slack of 0.5', 'Yes: the point lies on the correct side of the boundary', 'Yes: the value 0.5 is positive', 'No: the point has to be removed from the training set'], answer: 0,
      why: [R`\(y(w^\top x+b)=2+1.5-3=0.5\). The point is classified correctly but lies inside the margin, and the constraint asks for at least \(1\). Either \(w\) and \(b\) have to change, which is what the Lagrangian dual computes, or the soft margin pays for \(\xi=1-0.5=0.5\).`,
            R`\(y(w^\top x+b)=0.5\)：点分类正确，但落在间隔之内，而约束要求至少为 1。要么改变 \(w\) 和 \(b\)（由拉格朗日对偶求出），要么用软间隔，付出松弛 \(\xi=0.5\)。`] },
    { type: 'mc', ai: true, q: R`For the Gaussian kernel \(k(x,x')=\exp(-\gamma\lVert x-x'\rVert^2)\), what happens to \(k(x,x')\) as the two points move far apart?`,
      options: [R`It tends to 1`, R`It grows without bound`, R`It tends to 0`, R`It tends to \(-1\)`], answer: 2,
      why: [R`The kernel measures similarity: \(1\) for identical points and close to \(0\) for distant ones, so a far-away training point has almost no influence on the prediction. A larger \(\gamma\) makes the fall-off faster and the boundary more irregular.`,
            R`核函数度量相似度：两点相同时为 1，相距很远时接近 0，所以远处的训练点对预测几乎没有影响。\(\gamma\) 越大衰减越快，边界越不规则。`] }
  ]
});

/* ---------------------------------------------------------------- 11 */
DECK.slides.push({
  id: 'sgd', part: 'scale', vis: 'sgd', height: 0.215, minutes: 3,
  title: 'SGD: do not read all the data before every step',
  kicker: 'A small random batch gives a noisy but unbiased gradient at a fraction of the cost.',
  formula: R`\theta_{t+1}=\theta_t-\eta_t\,\frac{1}{|B_t|}\sum_{i\in B_t}\nabla\ell_i(\theta_t)`,
  credit: 'Robbins and Monro, 1951',
  ai: {
    level: 'part',
    where: R`Module 06 section 6.2 (batch, stochastic and mini-batch gradient descent; the optimizer box) and Module 05 section 5.1 (perceptron update).`,
    asks: [
      [R`Distinguish batch, stochastic and mini-batch gradient descent, and define an epoch.`, R`区分批量、随机、小批量梯度下降，并定义 epoch。`],
      [R`Apply one perceptron or SGD update to a single example.`, R`对单个样本做一步感知机或 SGD 更新。`]
    ]
  },
  say: R`The loss is an average over the data, so its gradient is too. With a million examples one exact step costs a million gradient evaluations. Stochastic gradient descent estimates the gradient from a handful of examples and steps immediately. Set the batch size to all 200 points: five passes through the data buy five steps. Set it to four: the same five passes buy 250 steps. The path is drunk, but it gets there. This trade is the foundation of deep learning.`,
  idea: [
    [R`The objective is a finite sum, \(f(\theta)=\frac1n\sum_i\ell_i(\theta)\). A mini-batch \(B\) drawn at random gives the estimate \(g=\frac{1}{|B|}\sum_{i\in B}\nabla\ell_i\). It is unbiased, \(\mathbb E[g]=\nabla f\), and its variance falls like \(1/|B|\). The cost of a step falls from \(n\) gradient evaluations to \(|B|\).`,
     R`目标是有限和 \(f(\theta)=\frac1n\sum_i\ell_i(\theta)\)。随机抽一个小批量 \(B\)，得到估计 \(g=\frac1{|B|}\sum_{i\in B}\nabla\ell_i\)。它是无偏的（\(\mathbb E[g]=\nabla f\)），方差按 \(1/|B|\) 下降；每步的代价从 \(n\) 次梯度计算降到 \(|B|\) 次。`, 'ai'],
    [R`Vocabulary that exams ask for. One iteration is one parameter update. One epoch is one pass over the whole training set, that is \(\lceil n/|B|\rceil\) iterations. Batch gradient descent uses \(|B|=n\); stochastic gradient descent in the strict sense uses \(|B|=1\); everything in between is mini-batch.`,
     R`考试常问的术语：一次迭代（iteration）是一次参数更新；一个 epoch 是把训练集完整过一遍，即 \(\lceil n/|B|\rceil\) 次迭代。批量梯度下降 \(|B|=n\)，严格意义的随机梯度下降 \(|B|=1\)，介于两者之间的叫小批量。`, 'ai'],
    [R`The noise has a price. With a constant step size the iterates do not settle; they hover in a region around the minimum whose size grows with \(\eta\) and shrinks with \(|B|\). To converge exactly, the step size must decay: the Robbins–Monro conditions ask for \(\sum_t\eta_t=\infty\) and \(\sum_t\eta_t^2<\infty\), for example \(\eta_t\propto1/t\).`,
     R`噪声是有代价的：步长不变时迭代点不会停下来，而是在最小点附近徘徊，范围随 \(\eta\) 增大、随 \(|B|\) 减小。要精确收敛，步长必须衰减：Robbins–Monro 条件要求 \(\sum_t\eta_t=\infty\) 且 \(\sum_t\eta_t^2<\infty\)，例如 \(\eta_t\propto1/t\)。`],
    [R`Rates. Per iteration SGD is slower than gradient descent: \(O(1/\sqrt k)\) for convex problems and \(O(1/k)\) for strongly convex ones. Per unit of computation it is usually far faster, because each iteration is \(n/|B|\) times cheaper. The noise is also useful past the divide: it helps the iterate leave saddle points and narrow minima.`,
     R`速率：按迭代次数算，SGD 比梯度下降慢——凸问题 \(O(1/\sqrt k)\)，强凸 \(O(1/k)\)；按计算量算通常快得多，因为每次迭代便宜 \(n/|B|\) 倍。过了分水岭，噪声还有用处：帮助迭代点离开鞍点和狭窄的极小点。`],
    [R`The perceptron is the oldest example. For each misclassified point, \(y_i(w^\top x_i+b)\le0\), it updates \(w\leftarrow w+\eta\,y_ix_i\) and \(b\leftarrow b+\eta\,y_i\). That is one stochastic gradient step on the loss \(\max\big(0,-y_i(w^\top x_i+b)\big)\), taken one example at a time. If the data are linearly separable it stops after finitely many mistakes; if they are not, as with XOR, it never settles.`,
     R`感知机是最早的例子：对每个分错的点（\(y_i(w^\top x_i+b)\le0\)），更新 \(w\leftarrow w+\eta y_ix_i\)、\(b\leftarrow b+\eta y_i\)。这正是对损失 \(\max\big(0,-y_i(w^\top x_i+b)\big)\) 逐个样本做的一步随机梯度下降。数据线性可分时，犯有限次错误后停止；不可分（如 XOR）时永远停不下来。`, 'ai']
  ],
  formulas: [
    [R`\mathbb E\big[g_B(\theta)\big]=\nabla f(\theta),\qquad\operatorname{Var}\big[g_B\big]\propto\frac{1}{|B|}`,
     R`Unbiased, with variance inversely proportional to the batch size.`, R`无偏；方差与批量大小成反比。`],
    [R`\text{iterations per epoch}=\Big\lceil\frac{n}{|B|}\Big\rceil`, R`Bookkeeping for training runs.`, R`训练过程的计数关系。`, 'ai'],
    [R`\sum_{t}\eta_t=\infty,\qquad\sum_{t}\eta_t^2<\infty`,
     R`Robbins–Monro step-size conditions: far enough to reach the minimum, small enough to average out the noise.`,
     R`Robbins–Monro 步长条件：总步长足以走到最小点，同时小到能把噪声平均掉。`]
  ],
  example: { ai: true,
    title: 'Counting updates',
    en: R`A training set of \(n=50{,}000\) images with batch size \(100\) gives \(500\) iterations per epoch. Twenty epochs are \(10{,}000\) parameter updates. Batch gradient descent would have made \(20\) updates with the same number of gradient evaluations.`,
    zh: R`5 万张图、批量 100：每个 epoch 500 次迭代，20 个 epoch 共 1 万次更新；同样的计算量，批量梯度下降只能更新 20 次。`
  },
  traps: [
    [R`“Stochastic” does not mean the method ignores the gradient. On average each step follows it exactly; only the individual steps are noisy.`,
     R`“随机”不是说不看梯度：平均而言每一步都精确沿着梯度，只是单步带噪声。`],
    [R`Shuffle the data every epoch. If the batches are not random, the estimate is biased and the argument above fails.`,
     R`每个 epoch 都要打乱数据；批次不随机，梯度估计就有偏，上面的论证就不成立。`]
  ],
  quiz: [
    { ai: true, type: 'num', q: R`A dataset has \(60{,}000\) examples and the batch size is \(128\). How many iterations make one epoch, counting the final smaller batch?`, answer: 469, tol: 0.4,
      why: [R`\(60000/128=468.75\), so \(469\) iterations: \(468\) full batches and one of \(96\) examples.`, R`\(60000/128=468.75\)，向上取整为 469：468 个满批加一个 96 条的小批。`] },
    { type: 'mc', q: R`The mini-batch gradient is ____ of the full gradient, and doubling the batch size ____ its variance.`,
      options: ['a biased estimate; halves', 'an unbiased estimate; halves', 'an unbiased estimate; leaves unchanged', 'a biased estimate; doubles'], answer: 1,
      why: [R`Averaging \(|B|\) independent unbiased terms keeps the mean and divides the variance by \(|B|\).`, R`对 \(|B|\) 个独立无偏项取平均：均值不变，方差除以 \(|B|\)。`] },
    { type: 'mc', q: R`With a constant learning rate, what does SGD do on a convex problem after many iterations?`,
      options: ['It converges exactly to the minimizer', 'It keeps moving inside a region around the minimizer whose size depends on the learning rate', 'It diverges', 'It returns to the starting point'], answer: 1,
      why: [R`The gradient noise never vanishes, so the iterates fluctuate. A decaying learning rate or iterate averaging removes the fluctuation.`,
            R`梯度噪声不会消失，所以迭代点一直抖动；让学习率衰减或对迭代点取平均才能消除抖动。`] },
    { ai: true, type: 'mc', q: R`Linear model, loss \(\tfrac12(w^\top x-y)^2\), one example \(x=(1,2)\), \(y=3\), \(w=(0,0)\), \(\eta=0.1\). What is \(w\) after one SGD step?`,
      options: [R`\((0.3,\;0.6)\)`, R`\((-0.3,\;-0.6)\)`, R`\((0.1,\;0.2)\)`, R`\((3,\;6)\)`], answer: 0,
      why: [R`The gradient is \((w^\top x-y)\,x=(-3)(1,2)=(-3,-6)\), so \(w=(0,0)+0.1\,(3,6)=(0.3,\,0.6)\).`, R`梯度为 \((w^\top x-y)x=(-3,-6)\)，所以 \(w=(0.3,0.6)\)。`] },
    { type: 'mc', ai: true, q: R`Perceptron with \(w=(0,0)\), \(b=0\), \(\eta=1\). The next example is \(x=(2,1)\) with label \(y=-1\). What are \(w\) and \(b\) after processing it?`,
      options: [R`\(w=(2,1),\ b=1\)`, R`\(w=(0,0),\ b=0\)`, R`\(w=(-2,-1),\ b=0\)`, R`\(w=(-2,-1),\ b=-1\)`], answer: 3,
      why: [R`\(y(w^\top x+b)=0\le0\) counts as a mistake, so \(w\leftarrow w+\eta yx=(-2,-1)\) and \(b\leftarrow b+\eta y=-1\). A correctly classified example would leave the weights unchanged.`,
            R`\(y(w^\top x+b)=0\le0\) 算分错，所以 \(w\leftarrow w+\eta yx=(-2,-1)\)，\(b\leftarrow b+\eta y=-1\)。如果分对了，权重保持不变。`] },
    { type: 'tf', ai: true, q: R`True or false: a perceptron can learn XOR if it is trained for enough epochs.`, answer: false,
      why: [R`False. XOR is not linearly separable: no straight line puts \((0,0)\) and \((1,1)\) on one side and \((0,1)\) and \((1,0)\) on the other, so the updates never stop. One hidden layer with a nonlinear activation, or the extra feature \(x_1x_2\), solves it.`,
            R`错。XOR 线性不可分：没有一条直线能把 \((0,0)\)、\((1,1)\) 和 \((0,1)\)、\((1,0)\) 分在两侧，所以更新永远停不下来。加一个带非线性激活的隐藏层，或者加一个特征 \(x_1x_2\)，就能解决。`] }
  ]
});

/* ---------------------------------------------------------------- 12 */
DECK.slides.push({
  id: 'momentum', part: 'scale', vis: 'momentum', height: 0.195, minutes: 2,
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
  say: R`Plain gradient descent has no memory, so in a narrow valley it makes the same mistake at every step. Momentum remembers. Gradients that keep flipping sign across the valley cancel; gradients that agree along the valley add up. Raise beta and the red path straightens and speeds up. Raise it too far and the walker overshoots the bottom and has to come back.`,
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

/* ---------------------------------------------------------------- 13 */
DECK.slides.push({
  id: 'adam', part: 'scale', vis: 'adam', height: 0.18, minutes: 2, optional: true,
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
  say: R`Momentum fixes the direction, but one learning rate still has to fit every weight. Adaptive methods divide each coordinate's step by the typical size of its own gradient, so steep coordinates take small steps and flat ones take large steps. Make the valley flatter with the slider: gradient descent and momentum slow down, while Adam needs about the same number of steps every time. Now tick the box that rotates the valley and the advantage disappears, because Adam only knows how to rescale along the coordinate axes.`,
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
