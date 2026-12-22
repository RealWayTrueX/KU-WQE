/* The background pages come from the two-part edition and speak of “part 1”, “the next slide” or the exam. In a series of separate talks
   those words point nowhere, so they are replaced here: [page, words in that edition, words in the series]. Every entry has to match in
   exactly one place of its page; check.js reports the ones that no longer do, and also any such words that are left in a page in use.
   @newton becomes “talk 2” and @@newton becomes “第 2 讲” (see finishSeries in series.js). */
const WORDING = [
  ['engine', R`Training means solving the minimization problem on the slide. The algorithms of the AI course differ in`, R`Training means minimizing the average loss plus the regularizer. The classical learning algorithms differ in`],
  ['engine', R`训练就是求解幻灯片上的最小化问题。AI 课里各种算法的区别只在`, R`训练就是把“平均损失 + 正则项”降到最小。各种经典学习算法的区别只在`],
  ['engine', R`Two definitions that examiners like, seen through the same lens. Knowledge`, R`Two more methods, seen through the same lens. Knowledge`],
  ['engine', R`两个常考的定义，也可以用同一个视角来看。`, R`再用同一个视角看两种方法。`],
  ['convex', R`In exams the curvature test is usually the fastest.`, R`With pencil and paper the curvature test is usually the fastest.`],
  ['convex', R`考试里通常曲率判别最快。`, R`手算时通常曲率判别最快。`],
  ['classics', R`gradient descent with the gradient on the slide, or`, R`gradient descent with the gradient \(\tfrac1nX^\top(\sigma(Xw)-y)\), or`],
  ['classics', R`用幻灯片上的梯度做梯度下降`, R`用梯度 \(\tfrac1nX^\top(\sigma(Xw)-y)\) 做梯度下降`],
  ['nonconvex', R`the architectural tricks of part 2 do the rest`, R`architectural tricks such as skip connections and normalization do the rest`],
  ['nonconvex', R`加上第二部分会讲到的结构技巧`, R`加上跳跃连接、归一化这类结构技巧`],
  ['newton', R`hence the update on the slide.`, R`hence the update \(x_{k+1}=x_k-H^{-1}\nabla f(x_k)\).`],
  ['newton', R`即幻灯片上的更新式。`, R`即更新式 \(x_{k+1}=x_k-H^{-1}\nabla f(x_k)\)。`],
  ['conditioning', R`There are three cures, and the third is a main theme of part 2.`, R`There are three cures, and the third is the subject of @adam and @soap.`],
  ['conditioning', R`对策有三种，第三种是第二部分的主线。`, R`对策有三种，第三种就是@@adam和@@soap的内容。`],
  ['gd', R`Cheap, and wrong in exactly the way the next slide shows.`, R`Cheap, and wrong whenever the curvature is not the same in all directions.`],
  ['gd', R`便宜，但错得很有规律——下一页就会看到。`, R`便宜，但只要各方向的曲率不一样，它就是错的。`],
  ['gd', R`When there is no formula for the gradient, AIMA gives two fallbacks for continuous state spaces.`, R`When there is no formula for the gradient, there are two classical fallbacks.`],
  ['gd', R`没有梯度公式时，AIMA 给了两条退路：`, R`没有梯度公式时，有两条经典的退路：`],
  ['lasso', R`which is the soft-threshold \(S\) on the slide.`, R`which is the soft threshold.`],
  ['lasso', R`结果就是幻灯片上的软阈值 \(S\)。`, R`结果就是软阈值。`],
  ['kkt', R`Kernels in the exam. A symmetric function`, R`What counts as a kernel. A symmetric function`],
  ['kkt', R`考试里的核函数：对称函数是合法的核，当且仅当`, R`什么样的函数能当核：对称函数是合法的核，当且仅当`],
  ['kkt', R`Linear programming is the other constrained family on the syllabus: a linear`, R`Linear programming is another classical family of constrained problems: a linear`],
  ['kkt', R`线性规划是考纲里另一类带约束的问题：`, R`线性规划是另一类经典的带约束问题：`],
  ['kkt', R`；常考“给定`, R`；所以要会“给定`],
  ['sgd', R`Vocabulary that exams ask for. One iteration`, R`Vocabulary. One iteration`],
  ['sgd', R`考试常问的术语：一次迭代`, R`术语：一次迭代`],
  ['sgdm', R`it takes its square root. The next slides attack the number itself.`, R`it takes its square root. Adam, SOAP and Muon attack the number itself.`],
  ['sgdm', R`只是给它开了平方。接下来几页才是直接对付它。`, R`只是给它开了平方。Adam、SOAP 和 Muon 才是直接对付它的。`],
  ['anneal', R`The link to the rest of the talk. Annealing`, R`How it relates to SGD. Annealing`],
  ['anneal', R`和整场报告的联系：退火`, R`和 SGD 的关系：退火`],
  ['anneal', R`AIMA (Figure 4.5) prints a third version,`, R`The textbook by Russell and Norvig (Figure 4.5) prints a third version,`],
  ['anneal', R`AIMA 图 4.5 印的是第三种写法：`, R`Russell 和 Norvig 的教材（图 4.5）印的是第三种写法：`],
  ['adamw', R`The next slide removes this limitation.`, R`SOAP removes this limitation (@soap).`],
  ['adamw', R`下一页解决的就是 Adam 的这个限制。`, R`SOAP 解决的就是 Adam 的这个限制（@@soap）。`],
  ['robust', R`is a separate question, and the last slides are about it.`, R`is a separate question.`],
  ['robust', R`解能不能泛化是另一个问题，最后几页会讲。`, R`解能不能泛化是另一个问题。`],
  ['soap', R`Muon, on the next slide, is lighter and is what most large runs use.`, R`Muon is lighter and is what most large runs use.`],
  ['soap', R`下一页的 Muon 更轻，也是多数大规模训练的选择。`, R`Muon 更轻，也是多数大规模训练的选择。`],
  ['backprop', R`ReLU, careful initialization, normalization and skip connections appear on the next page.`, R`ReLU, careful initialization, normalization and skip connections were needed.`],
  ['backprop', R`也是下一页出现 ReLU、精心初始化、归一化和跳连的原因。`, R`也是后来需要 ReLU、精心初始化、归一化和跳跃连接的原因。`],
  ['backprop', R`Local derivatives of the two most examined activations.`, R`Local derivatives of the two classical activations.`],
  ['backprop', R`最常考的两个激活函数的局部导数。`, R`两个经典激活函数的局部导数。`],
  ['backprop', R`这就是幻灯片上的那张计算图：`, R`这就是图里的那张计算图：`],
  ['signal', R`for exactly this reason, and that is where the next slide starts.`, R`for exactly this reason.`],
  ['signal', R`正是为了这个。下一页就从这里开始。`, R`正是为了这个。`],
  ['acts', R`can be harder to train than ReLU, as the previous slide shows.`, R`can be harder to train than ReLU. Try GELU in the figure with the fifty layers.`],
  ['acts', R`光滑函数可能比 ReLU 更难训练，上一页已经看到了。`, R`光滑函数可能比 ReLU 更难训练，可以在五十层的那张图里换成 GELU 试试。`],
  ['bn', R`In the words of part 1, the effective \(L\)`, R`In the words of @descent, the effective \(L\)`],
  ['bn', R`用第一部分的话说，步长上限`, R`用@@descent的话说，步长上限`],
  ['bn', R`All of them share the property on the next slide: the output`, R`All of them share one property: the output`],
  ['bn', R`它们都有下一页要讲的性质：`, R`它们都有一个共同的性质：`],
  ['bn', R`the automatic step size of the next slide, and`, R`the automatic step size that comes from the length of the weights, and`],
  ['bn', R`平滑、下一页的自动步长、以及`, R`平滑、由权重长度带来的自动步长、以及`],
  ['bn', R`into the language of part 1.`, R`into the language of gradient descent.`],
  ['bn', R`用第一部分的语言说明`, R`用梯度下降的语言说明`],
  ['bn', R`The paper behind this slide. Figure 4`, R`The paper behind this experiment. Figure 4`],
  ['bn', R`这一页依据的论文，图 4`, R`这个实验依据的论文，图 4`],
  ['scale', R`keep the mechanism of this slide in mind`, R`keep this mechanism in mind`],
  ['scale', R`记住这一页的机制：`, R`记住这里的机制：`],
  ['slice', R`In the small network of the next slide that mean`, R`In the small network with 1,930 weights whose Hessian we compute, that mean`],
  ['slice', R`在下一页的小网络里，这个平均数`, R`在那个能算出完整 Hessian 的小网络（1,930 个权重）里，这个平均数`],
  ['deep', R`What changes after part 1. The loss`, R`What changes compared with convex problems. The loss`],
  ['deep', R`和第一部分相比变了什么：`, R`和凸问题相比变了什么：`],
  ['deep', R`The three numbers of part 1 are still`, R`The three numbers of the classical theory are still`],
  ['deep', R`第一部分的三个数依旧是要盯住的：`, R`经典理论里的三个数依旧是要盯住的：`],
  ['edge', R`Part 1 said: keep the step below`, R`The theory says: keep the step below`],
  ['edge', R`gradient descent behaves as in part 1: every step`, R`gradient descent behaves as the theory says: every step`],
  ['edge', R`梯度下降的表现和第一部分一样，`, R`梯度下降的表现和理论一致，`],
  ['edge', R`The rule from part 1. It holds`, R`The rule for a parabola. It holds`],
  ['edge', R`第一部分的规则：对二次函数`, R`抛物线上的规则：对二次函数`],
  ['edge', R`This slide is about what the optimizer can hold on to. Whether flat solutions generalize better is the question of the next one.`, R`The edge of stability is about what the optimizer can hold on to. Whether flat solutions generalize better is a different question.`],
  ['edge', R`这一页讲的是优化器待得住哪里；平坦的解是否泛化更好，是下一页的问题。`, R`稳定边缘讲的是优化器待得住哪里；平坦的解是否泛化更好，是另一个问题。`],
  ['sam', R`The last slide showed one: a large step`, R`The edge of stability shows one: a large step`],
  ['sam', R`上一页就有一条——步子大，`, R`稳定边缘就是一条——步子大，`],
  ['decay', R`In part 1 it was a penalty that trades`, R`In a small model it is a penalty that trades`],
  ['decay', R`在第一部分，它是一个惩罚项，`, R`在小模型里，它是一个惩罚项，`],
  ['decay', R`The two phases of this slide, proved in general.`, R`The two phases, proved in general.`],
  ['decay', R`在一般情形下证明了这一页的两个阶段。`, R`在一般情形下证明了这两个阶段。`],
  ['grok', R`The explanation of the last slide applies. Memorizing`, R`Weight decay explains it. Memorizing`],
  ['grok', R`上一页的解释在这里适用：死记和理解`, R`可以用权重衰减来解释：死记和理解`],
  ['why', R`The same network and task as on the last page.`, R`The same network and task as in the grokking figure.`],
  ['why', R`网络和任务与上一页相同。`, R`网络和任务与 grokking 那张图相同。`]
];

/* Replace `from` by `to` in every string of o, and count the places. */
function reword(o, from, to) {
  let n = 0;
  const walk = x => {
    for (const k in x) {
      const v = x[k];
      if (typeof v === 'string') { if (v.includes(from)) { n += v.split(from).length - 1; x[k] = v.split(from).join(to); } }
      else if (v && typeof v === 'object') walk(v);
    }
  };
  walk(o); return n;
}
const WORDING_MISSED = WORDING.filter(([id, from, to]) => reword(libPage(id), from, to) !== 1).map(w => w[0] + ': ' + w[1]);
