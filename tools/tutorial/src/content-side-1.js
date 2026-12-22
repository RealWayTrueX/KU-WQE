/* Side trails, part 1: what is on the AI exam but not in the talk.
   Same shape as a slide, without part, minutes, height and say. `short` is the name on the side-trail strip.
   Everything here is examinable, so single items are not marked with 'ai'. */
DECK.side = [];

/* ---------------------------------------------------------------- agents */
DECK.side.push({
  id: 'agents', short: 'Agents', vis: 'agents',
  title: 'What kind of world, what kind of agent',
  kicker: 'Describe the environment first. Its properties decide how much memory, foresight and learning the agent needs.',
  formula: R`f:\ \mathcal P^{*}\to\mathcal A\qquad\text{(percept sequence}\ \mapsto\ \text{action)}`,
  ai: {
    level: 'core',
    where: R`Module 01 sections 1.1 to 1.3 (rationality, PEAS, seven environment dimensions, five agent types, atomic, factored and structured states).`,
    asks: [
      [R`Fill in a yes-or-no table of environment properties for two or three tasks.`, R`给两三个任务，填写环境属性的“是/否”表。`],
      [R`Give the PEAS description of a named agent.`, R`写出指定智能体的 PEAS 描述。`],
      [R`Match definitions to agent types, or say which type a described agent is and why.`, R`把定义与智能体类型配对，或判断题目描述的是哪一类智能体并说明理由。`]
    ],
    seen: [R`2023 spring: a yes-or-no table for chess and autonomous cars (deterministic, episodic, multi-agent and two more). 2024 fall: agents, 4 marks; environments with examples to classify, 3 marks. Older recalled papers: matching definitions of agent types, properties, agent program and agent function.`,
           R`2023 春季回忆卷：对国际象棋和自动驾驶填“是/否”表（确定性、片段式、多智能体等五项）。2024 秋季回忆卷：智能体 4 分；环境类型（给例子判断）3 分。更早的回忆卷：把智能体类型、属性、智能体程序、智能体函数与定义配对。`]
  },
  idea: [
    [R`An agent perceives through sensors and acts through actuators. The agent function maps every percept sequence to an action; the agent program is the concrete code that implements it on some hardware. A rational agent picks the action that maximizes the expected value of its performance measure, given what it has perceived and what it knows. Rational does not mean all-knowing: a sensible decision can still turn out badly.`,
     R`智能体通过传感器感知、通过执行器行动。智能体函数把每个感知序列映射到一个动作，智能体程序则是在具体硬件上实现它的代码。理性智能体根据已有感知和知识，选择使性能度量期望值最大的动作。理性不等于全知：决策合理，结果仍可能不好。`],
    [R`PEAS is the checklist for specifying a task: Performance measure, Environment, Actuators, Sensors. Write the performance measure in terms of what should be true in the world (clean floors, safe arrival), not in terms of how you expect the agent to behave.`,
     R`PEAS 是描述任务的清单：性能度量（Performance）、环境（Environment）、执行器（Actuators）、传感器（Sensors）。性能度量应写“世界应当变成什么样”（地面干净、安全到达），而不是写你希望智能体怎么动作。`],
    [R`Each environment property removes or adds a burden. Partial observability calls for memory, chance calls for probabilities, a sequential task calls for looking ahead, a dynamic world limits thinking time, and other agents call for game theory or cooperation. Known or unknown describes the agent's knowledge of the rules rather than the world itself: solitaire is known but partially observable.`,
     R`每个环境属性都对应一份负担：部分可观察需要记忆，随机性需要概率，序贯任务需要向前看，动态环境限制了思考时间，多智能体则需要博弈或协作。“已知/未知”说的是智能体是否了解规则，而不是世界本身：纸牌接龙规则已知，但仍是部分可观察的。`],
    [R`The five agent types form a ladder. Each one answers a question the previous one could not: what is happening out of sight (model-based), which actions lead where I want (goal-based), which of several ways is best (utility-based), and how do I get better (learning).`,
     R`五类智能体像一架梯子，每一级都回答了上一级答不了的问题：看不见的地方正在发生什么（基于模型）；哪些动作能到达目标（基于目标）；几条路里哪条最好（基于效用）；怎样越做越好（学习型）。`],
    [R`A lookup table from percept sequences to actions would also define an agent, but with \(|\mathcal P|\) possible percepts and a lifetime of \(T\) steps it needs \(\sum_{t=1}^{T}|\mathcal P|^t\) rows. The whole point of AI is to get the same behaviour from a small program.`,
     R`把“感知序列→动作”列成一张大表也能定义一个智能体，但若有 \(|\mathcal P|\) 种感知、寿命为 \(T\) 步，就需要 \(\sum_{t=1}^{T}|\mathcal P|^t\) 行。人工智能要做的，就是用一个小程序产生同样的行为。`]
  ],
  table: { title: 'The seven properties',
    head: ['Property', 'Question to ask', 'Examples'],
    rows: [
      ['Fully or partially observable', 'Do the sensors give the complete relevant state?', 'chess; poker, driving'],
      ['Single or multi-agent', 'Does another agent’s goal depend on what I do?', 'crossword; chess (competitive), driving (mixed)'],
      ['Deterministic or stochastic', 'Do state and action fix the next state?', 'chess; backgammon, driving'],
      ['Episodic or sequential', 'Does this decision affect later ones?', 'defect inspection; chess, driving'],
      ['Static, semidynamic or dynamic', 'Does the world, or only my score, change while I think?', 'crossword; chess with a clock; driving'],
      ['Discrete or continuous', 'Are states, time, percepts and actions countable?', 'chess; driving'],
      ['Known or unknown', 'Does the agent know the rules of the world?', 'solitaire; a new video game']
    ]
  },
  example: {
    title: 'PEAS for a robot vacuum cleaner',
    en: R`Performance: share of the floor that is clean, little time and energy used, no damage. Environment: rooms, furniture, dirt, people and pets. Actuators: wheels, suction, brushes. Sensors: dirt sensor, bump sensor, wheel odometer, battery level. If its program is “if the square is dirty, suck; otherwise move at random”, it is a simple reflex agent, because the action depends only on the current percept.`,
    zh: R`性能度量：地面干净的比例、耗时和耗电少、不损坏物品；环境：房间、家具、灰尘、人和宠物；执行器：轮子、吸尘口、刷子；传感器：灰尘传感器、碰撞传感器、里程计、电量。若程序是“脚下脏就吸，否则随机走”，它就是简单反射型，因为动作只取决于当前感知。`
  },
  traps: [
    [R`Chess is deterministic even though you cannot predict the opponent. Uncertainty that comes only from another agent's choices does not make an environment stochastic; dice and shuffled cards do.`,
     R`国际象棋是确定性的，尽管你猜不到对手怎么走。只来自其他智能体选择的不确定性不算随机；掷骰子、洗牌才算。`],
    [R`Chess with a clock is semidynamic: the board does not change while you think, but your score does. Driving is dynamic.`,
     R`带计时的国际象棋是半动态的：思考时棋盘不变，但你的得分会随时间变化。驾驶则是动态的。`],
    [R`A learning agent without a problem generator keeps doing what already works and may never discover something better.`,
     R`没有“问题生成器”的学习型智能体只会重复已经有效的做法，可能永远发现不了更好的办法。`]
  ],
  quiz: [
    { type: 'mc', q: R`Which row describes autonomous driving correctly?`,
      options: ['Partially observable, stochastic, sequential, dynamic, continuous, multi-agent', 'Fully observable, stochastic, sequential, dynamic, continuous, multi-agent', 'Partially observable, deterministic, episodic, dynamic, continuous, multi-agent', 'Partially observable, stochastic, sequential, static, discrete, single-agent'], answer: 0,
      why: [R`Sensors miss occluded objects and other drivers' intentions, outcomes are uncertain, each manoeuvre affects later ones, and traffic moves while the car computes.`,
            R`传感器看不到被遮挡的物体和其他司机的意图，结果不确定，每个动作影响后续，而且计算时车流仍在移动。`] },
    { type: 'mc', q: R`An agent keeps a map of the rooms it has cleaned, but it has no goal and does not plan. Which type is it?`,
      options: ['Simple reflex agent', 'Model-based reflex agent', 'Goal-based agent', 'Utility-based agent'], answer: 1,
      why: [R`The map is internal state that goes beyond the current percept, which is what makes an agent model-based. Without a goal to search for, it is still a reflex agent.`,
            R`地图是超出当前感知的内部状态，这正是“基于模型”的标志；没有要搜索的目标，所以仍属于反射型。`] },
    { type: 'tf', q: R`True or false: a rational agent always achieves the best possible outcome.`, answer: false,
      why: [R`False. Rationality maximizes the expected performance given the percepts so far. Only an omniscient agent, which knows the actual outcome in advance, could always get the best one.`,
            R`错。理性是在已有感知下使期望性能最大；只有事先知道实际结果的“全知”智能体才能保证最好的结果。`] },
    { type: 'mc', q: R`Which component of a learning agent suggests actions that may be worse now but lead to new experience?`,
      options: ['Performance element', 'Critic', 'Learning element', 'Problem generator'], answer: 3,
      why: [R`The problem generator proposes exploratory actions. The critic gives feedback, the learning element changes the agent, and the performance element chooses the everyday actions.`,
            R`问题生成器提出探索性动作；评论者给反馈，学习元件修改智能体，性能元件负责平时选动作。`] }
  ]
});

/* ---------------------------------------------------------------- graph search */
DECK.side.push({
  id: 'frontier', short: 'Graph search', vis: 'frontier',
  title: 'One loop, five searches',
  kicker: 'Take a node from the frontier, test it, expand it, repeat. The algorithms differ only in which node leaves the frontier next.',
  more: ['anneal'],
  ai: {
    level: 'core',
    where: R`Module 01 section 1.4 (complexity and optimality table, iterative deepening, bidirectional search, worked example 1.1) and Module 02 section 2.1 (greedy best-first and A*).`,
    asks: [
      [R`Trace BFS, DFS, UCS, greedy or A* on a given graph: order of expansion, path found, its cost, and whether it is guaranteed to be optimal.`, R`在给定的图上手工运行 BFS、DFS、UCS、贪心或 A*：写出扩展顺序、找到的路径、代价，以及是否保证最优。`],
      [R`Compare completeness, optimality, time and space, with \(b\), \(d\) and \(m\).`, R`用 \(b\)、\(d\)、\(m\) 比较各算法的完备性、最优性、时间和空间复杂度。`],
      [R`Give the maximum number of nodes BFS generates down to depth \(d\).`, R`写出 BFS 搜到深度 \(d\) 时最多生成多少个节点。`]
    ],
    seen: [R`2024 fall: a given graph with A*, UCS and DFS (path, expanded nodes, optimality), 9 marks; basics of BFS and DFS, 5 marks. 2023 spring: BFS, best-first and A* on a fairly complex graph. Older recalled papers: completeness of BFS, DFS and iterative deepening, and the largest number of nodes BFS can visit.`,
           R`2024 秋季回忆卷：给定一张图，用 A*、UCS、DFS 求路径、扩展的节点、是否保证最优，共 9 分；BFS/DFS 基础 5 分。2023 春季回忆卷：在一张比较复杂的图上运行 BFS、最佳优先和 A*。更早的回忆卷：BFS、DFS、迭代加深的完备性，以及 BFS 最多访问多少个节点。`]
  },
  idea: [
    [R`A search problem has an initial state, the actions available in each state, a transition model that says where an action leads, a goal test and a cost for each step. The frontier holds the nodes that have been generated but not yet expanded. Graph search also remembers the states it has reached, so that it does not go round in circles.`,
     R`搜索问题由五部分组成：初始状态、每个状态可用的动作、说明动作通向哪里的转移模型、目标测试、每一步的代价。边界（frontier）里是已经生成但还没扩展的节点。图搜索还会记住到达过的状态，避免原地绕圈。`],
    [R`The frontier rule is the whole difference. BFS uses a queue and expands the shallowest node. DFS uses a stack and expands the deepest. UCS takes the smallest path cost \(g\), greedy search the smallest estimate \(h\), and A* the smallest sum \(g+h\).`,
     R`全部区别就在边界的取出规则：BFS 用队列，先扩展最浅的节点；DFS 用栈，先扩展最深的节点；UCS 取路径代价 \(g\) 最小的，贪心搜索取估计值 \(h\) 最小的，A* 取两者之和 \(g+h\) 最小的。`],
    [R`When to test for the goal matters. UCS and A* must test a node when it is taken out of the frontier, not when it is generated: the first path that generates the goal may be expensive while a cheaper one is still waiting. In the example from the notes, \(G\) is generated with cost \(11\) and later improved to \(7\). BFS may test at generation, which saves one level.`,
     R`目标测试的时机很重要：UCS 和 A* 必须在节点从边界取出时测试，而不是在生成时测试——第一次生成目标的那条路径可能很贵，更便宜的路径还在边界里等着。笔记的例子里，\(G\) 先以代价 11 生成，后来才改进为 7。BFS 可以在生成时测试，能省下一层。`],
    [R`Iterative deepening runs depth-limited DFS with limit \(0\), then \(1\), then \(2\) and so on. It repeats the shallow levels, but most nodes live on the deepest level, so the overhead is small: about \(11\%\) for \(b=10\). It combines the \(O(bd)\) memory of DFS with the completeness of BFS, which makes it the usual choice when the depth of the goal is unknown and all steps cost the same.`,
     R`迭代加深依次用深度上限 \(0,1,2,\dots\) 运行深度受限的 DFS。浅层会被重复访问，但绝大多数节点都在最深一层，所以额外开销很小（\(b=10\) 时约 11%）。它兼有 DFS 的 \(O(bd)\) 内存和 BFS 的完备性，在目标深度未知、每步代价相同时是首选。`]
  ],
  formulas: [
    [R`N_{\text{BFS}}=b+b^2+\cdots+b^d=O(b^d),\qquad N_{\text{IDS}}=d\,b+(d-1)\,b^2+\cdots+1\cdot b^d`,
     R`Nodes generated to reach depth \(d\) with branching factor \(b\), not counting the root. For \(b=10,\ d=5\): \(111{,}110\) against \(123{,}450\).`,
     R`分支因子 \(b\)、搜到深度 \(d\) 时生成的节点数（不计根节点）。\(b=10,\ d=5\) 时分别是 111,110 和 123,450。`]
  ],
  table: { title: 'What is guaranteed',
    head: ['Algorithm', 'Complete', 'Optimal', 'Time', 'Space'],
    rows: [
      ['BFS', R`if \(b\) is finite`, 'if all steps cost the same', R`\(O(b^d)\)`, R`\(O(b^d)\)`],
      ['DFS (tree)', 'no: loops and infinite branches', 'no', R`\(O(b^m)\)`, R`\(O(bm)\)`],
      ['Iterative deepening', R`if \(b\) is finite`, 'if all steps cost the same', R`\(O(b^d)\)`, R`\(O(bd)\)`],
      ['UCS', R`if every step costs at least \(\varepsilon>0\)`, 'yes, under the same condition', R`\(O(b^{1+\lfloor C^*/\varepsilon\rfloor})\)`, 'same as time'],
      ['Greedy best-first', 'on finite graphs', 'no', R`\(O(b^m)\) at worst`, R`\(O(b^m)\) at worst`],
      ['A* (graph search)', R`if every step costs at least \(\varepsilon>0\)`, R`if \(h\) is consistent`, R`depends on \(h\)`, 'keeps every node in memory']
    ]
  },
  example: {
    title: 'UCS on the graph from the notes',
    en: R`Edges: \(S\to A\,(2)\), \(S\to B\,(1)\), \(A\to C\,(2)\), \(A\to D\,(6)\), \(B\to G\,(10)\), \(C\to G\,(3)\). Expand \(S\): frontier \(B1,A2\). Expand \(B\): \(A2,G11\). Expand \(A\): \(C4,D8,G11\). Expand \(C\): the path through \(C\) reaches \(G\) at \(7<11\), so the frontier is \(G7,D8\). Expand \(G\): done, path \(S\to A\to C\to G\) with cost \(7\). BFS returns \(S\to B\to G\) with cost \(11\), because it counts steps and not cost.`,
    zh: R`依次扩展 \(S,B,A,C,G\)。关键在扩展 \(C\) 时：经过 \(C\) 到 \(G\) 的代价 7 比原来的 11 小，于是替换边界里的旧条目。最终路径 \(S\to A\to C\to G\)，代价 7；BFS 只数步数，返回代价 11 的 \(S\to B\to G\)。`
  },
  traps: [
    [R`State your conventions before you trace: tie-breaking (usually alphabetical), whether successors already in the frontier are updated, and when the goal is tested. Marks are often given for the frontier after each step, not only for the path.`,
     R`手工运行前先写明约定：平局怎么处理（通常按字母顺序）、边界里已有的后继是否更新、什么时候做目标测试。评分往往看每一步之后的边界，而不只是最后的路径。`],
    [R`DFS saves memory only as a tree search, which forgets finished branches. Graph search with DFS stores every state it has reached.`,
     R`DFS 省内存只对树搜索成立（走完的分支可以忘掉）；用 DFS 做图搜索仍要保存所有到达过的状态。`],
    [R`Negative step costs break UCS for the same reason they break Dijkstra's algorithm: a finished node could still become cheaper.`,
     R`负的步代价会让 UCS 出错，原因和 Dijkstra 算法一样：已经完成的节点之后还可能变得更便宜。`]
  ],
  quiz: [
    { type: 'mc', q: R`Edges: \(S\to A\,(1)\), \(S\to B\,(4)\), \(A\to B\,(2)\), \(A\to G\,(9)\), \(B\to G\,(3)\). In which order does UCS expand the nodes, and what is the cost of the path?`,
      options: [R`\(S,A,B,G\); cost \(6\)`, R`\(S,A,B,G\); cost \(7\)`, R`\(S,B,A,G\); cost \(7\)`, R`\(S,A,G\); cost \(10\)`], answer: 0,
      why: [R`After \(A\,(1)\) the frontier is \(B3,G10\), since \(1+2=3<4\). Expanding \(B\) gives \(G\) at \(3+3=6\). The path is \(S\to A\to B\to G\).`,
            R`扩展 \(A\,(1)\) 后边界为 \(B3,G10\)（\(1+2=3<4\)）；扩展 \(B\) 得到 \(G\) 的代价 \(3+3=6\)。路径为 \(S\to A\to B\to G\)。`] },
    { type: 'mc', q: R`Which statement about breadth-first search is correct?`,
      options: ['It is optimal whenever all steps have the same cost', 'It is optimal for any positive step costs', 'It needs less memory than depth-first search', R`It is complete even when the branching factor is infinite`], answer: 0,
      why: [R`BFS finds the path with the fewest steps, which is the cheapest one only for equal costs. Its memory is \(O(b^d)\), the main drawback, and an infinite branching factor keeps it on the first level forever.`,
            R`BFS 找到的是步数最少的路径，只有代价相等时才等于最便宜的路径。它的内存 \(O(b^d)\) 是主要缺点；分支因子无限时它会永远停在第一层。`] },
    { type: 'num', q: R`With branching factor \(b=3\), how many nodes does BFS generate in total for depths \(1\) to \(4\)?`, answer: 120, tol: 0.5,
      why: [R`\(3+9+27+81=120\). In general \((b^{d+1}-b)/(b-1)\).`, R`\(3+9+27+81=120\)，一般公式为 \((b^{d+1}-b)/(b-1)\)。`] },
    { type: 'tf', q: R`True or false: UCS may stop as soon as the goal is generated, because the frontier is ordered by cost.`, answer: false,
      why: [R`False. The frontier may still hold a node through which a cheaper path runs. The goal is certain to be optimal only when it is the smallest entry and is taken out.`,
            R`错。边界里可能还有节点，经过它的路径更便宜；只有当目标是边界里最小的条目并被取出时，才能确定最优。`] }
  ]
});

/* ---------------------------------------------------------------- A* */
DECK.side.push({
  id: 'astar', short: 'A*', vis: 'astar',
  title: 'A* leans towards the goal',
  kicker: 'Uniform-cost search spreads in every direction. An estimate of the distance that remains pulls the search towards the goal, and stays safe as long as it never overestimates.',
  formula: R`f(n)=g(n)+W\,h(n),\qquad 0\le h(n)\le h^{*}(n)`,
  ai: {
    level: 'core',
    where: R`Module 02 section 2.1 (greedy, A*, admissibility and consistency, dominance, relaxed problems, weighted A*, IDA*) and worked example 2.1.`,
    asks: [
      [R`Check whether a heuristic is admissible or consistent, and correct the values that are not.`, R`判断启发式是否可采纳、是否一致，并改正不满足的数值。`],
      [R`Say why A* is optimal and what each condition is needed for.`, R`说明 A* 为什么最优，每个条件分别起什么作用。`],
      [R`Compare two heuristics for the 8-puzzle.`, R`比较八数码问题的两个启发式。`]
    ],
    seen: [R`2023 spring: a tree with heuristic values and distances in which up to three values had to be corrected; one of them was the goal, whose heuristic must be 0.`,
           R`2023 春季回忆卷：给一棵标有启发值和距离的树，改正最多三个错误的启发值；其中一个就是目标节点，它的启发值必须为 0。`]
  },
  idea: [
    [R`The sum \(f(n)=g(n)+h(n)\) estimates the cost of the best path through \(n\): what has been paid plus what is still expected. With \(h=0\) A* is uniform-cost search. The better the estimate, the fewer nodes are expanded; with a perfect one, only the nodes on an optimal path would be.`,
     R`\(f(n)=g(n)+h(n)\) 估计的是经过 \(n\) 的最好路径的总代价：已经付出的，加上预计还要付的。\(h=0\) 时 A* 就是一致代价搜索；估计越准，扩展的节点越少；估计完全准确时，只会扩展最优路径上的节点。`],
    [R`Admissible means the estimate never exceeds the true remaining cost, \(h(n)\le h^*(n)\). Then A* cannot be fooled into returning a worse goal: before a goal with cost \(C>C^*\) could leave the frontier, some node of the optimal path would be waiting there with \(f\le C^*\) and would go first.`,
     R`可采纳指估计从不超过真实剩余代价：\(h(n)\le h^*(n)\)。这样 A* 就不会错误地返回更差的目标：代价 \(C>C^*\) 的目标出队之前，最优路径上总有某个节点在边界里，它的 \(f\le C^*\)，会先被取出。`],
    [R`Consistent means the estimate drops by at most the step cost along every edge, \(h(n)\le c(n,a,n')+h(n')\). It makes \(f\) non-decreasing along every path, so the first time a node is expanded its \(g\) is already optimal. Graph search without reopening closed nodes needs this stronger condition. Every consistent heuristic with \(h(G)=0\) is admissible; the converse fails.`,
     R`一致指沿每条边估计值的下降不超过该边代价：\(h(n)\le c(n,a,n')+h(n')\)。它保证 \(f\) 沿任意路径不减，所以节点第一次被扩展时 \(g\) 就已经最优。不重新打开已关闭节点的图搜索需要这个更强的条件。一致（且 \(h(G)=0\)）必定可采纳，反过来不成立。`],
    [R`Where estimates come from. Drop some of the rules and solve the easier problem exactly: its cost can only be lower, so it is admissible and even consistent. For the 8-puzzle, letting tiles jump anywhere gives the number of misplaced tiles, and letting them slide over one another gives the Manhattan distance, which dominates it. The maximum of several admissible heuristics is again admissible.`,
     R`估计从哪里来：去掉一些规则，把变简单的问题精确解出来——代价只会更低，所以可采纳，而且一致。八数码里，允许棋子瞬移得到“错位棋子数”，允许棋子互相穿过得到“曼哈顿距离”，后者处处不小于前者，占优。几个可采纳启发式取最大值，仍然可采纳。`],
    [R`Leaning harder. With \(W>1\) weighted A* trusts the estimate more, expands fewer nodes and may return a path up to \(W\) times too expensive. As \(W\) grows it turns into greedy best-first search. Move the slider to see the search area shrink and, in the pocket of the lake, the path get worse.`,
     R`更相信估计：\(W>1\) 的加权 A* 扩展更少的节点，但路径可能贵到最优的 \(W\) 倍；\(W\) 越大越接近贪心搜索。拖动滑块可以看到搜索范围缩小，而在湖湾里路径会变差。`]
  ],
  formulas: [
    [R`\begin{aligned}h\ \text{admissible}\ &\Rightarrow\ \text{tree-search A* is optimal}\\ h\ \text{consistent}\ &\Rightarrow\ \text{graph-search A* is optimal}\end{aligned}`,
     R`Quote the condition that matches the version of the algorithm you use.`, R`答题时写清所用版本对应的条件。`],
    [R`C\le W\,C^{*}\qquad(W\ge1,\ h\ \text{admissible})`, R`Guarantee of weighted A*.`, R`加权 A* 的保证。`],
    [R`N+1=1+b^{*}+(b^{*})^2+\cdots+(b^{*})^d`, R`Effective branching factor \(b^*\) after generating \(N\) nodes for a goal at depth \(d\). The closer to \(1\), the better the heuristic.`,
     R`为找到深度 \(d\) 的目标生成了 \(N\) 个节点时的有效分支因子 \(b^*\)；越接近 1，启发式越好。`]
  ],
  example: {
    title: 'Admissible but not consistent',
    en: R`Edges \(S\to A\,(1)\), \(S\to B\,(2)\), \(A\to C\,(3)\), \(B\to C\,(1)\), \(C\to G\,(2)\), with \(h(S)=4\), \(h(A)=1\), \(h(B)=3\) and \(h(C)=h(G)=0\). No value exceeds the true distance, so \(h\) is admissible. But \(h(B)=3>c(B,C)+h(C)=1\), so it is not consistent. A* expands \(S,A\) and then \(C\) with \(g=4\) before it has seen the cheaper route through \(B\). If closed nodes are never reopened it returns cost \(6\) instead of \(5\). With \(h(S)=5\), \(h(A)=4\), \(h(B)=3\) and \(h(C)=2\), which is consistent, it returns \(5\).`,
    zh: R`每个 \(h\) 都不超过真实距离，所以可采纳；但 \(h(B)=3>1+h(C)=1\)，不一致。A* 先扩展 \(S,A\)，再以 \(g=4\) 扩展 \(C\)，此时还没发现经过 \(B\) 的便宜路线；若不重新打开已关闭节点，就返回代价 6，而最优是 5。把 \(S,A,B,C\) 的估计值换成 5、4、3、2（一致），就能得到 5。`
  },
  traps: [
    [R`To correct a heuristic, compute the true distance to the nearest goal for every node, lower each value that exceeds it, and set the goal's value to \(0\).`,
     R`改正启发式的步骤：先算出每个节点到最近目标的真实距离，把超过它的估计值降下来，再把目标节点的值设为 0。`],
    [R`Do not claim that an admissible heuristic is enough for graph search. It is enough only if closed nodes may be reopened when a cheaper path appears.`,
     R`不要说“可采纳就足以保证图搜索最优”；只有允许在发现更便宜路径时重新打开已关闭节点，这句话才成立。`],
    [R`A* usually runs out of memory before it runs out of time, because it keeps every generated node. IDA* and RBFS trade repeated work for linear memory.`,
     R`A* 往往先耗尽内存而不是时间，因为它保存所有生成过的节点；IDA* 和 RBFS 用重复计算换取线性内存。`]
  ],
  quiz: [
    { type: 'mc', q: R`The true distances to the goal are \(S:7,\ A:5,\ B:3,\ G:0\). A student proposes \(h=\{S:6,\ A:6,\ B:3,\ G:1\}\). Which values must be corrected for \(h\) to be admissible?`,
      options: [R`\(A\) and \(G\)`, R`only \(A\)`, R`only \(G\)`, R`\(S\), \(A\) and \(G\)`], answer: 0,
      why: [R`\(h(A)=6>5\) and \(h(G)=1>0\) overestimate. \(h(S)=6\le7\) and \(h(B)=3\le3\) are fine: an exact value is allowed.`,
            R`\(h(A)=6>5\)、\(h(G)=1>0\) 高估了；\(h(S)=6\le7\) 和 \(h(B)=3\le3\) 没问题，等于真实值是允许的。`] },
    { type: 'mc', q: R`For the 8-puzzle, \(h_1\) counts misplaced tiles and \(h_2\) sums Manhattan distances. Which statement is correct?`,
      options: [R`Both are admissible and \(h_2\) dominates \(h_1\)`, R`Both are admissible and \(h_1\) dominates \(h_2\)`, R`Only \(h_1\) is admissible`, R`\(h_1+h_2\) is admissible and better than both`], answer: 0,
      why: [R`Every misplaced tile needs at least its Manhattan distance, which is at least one, so \(h_1\le h_2\le h^*\). The sum can overestimate.`,
            R`每个错位的棋子至少要移动它的曼哈顿距离，而这个距离至少为 1，所以 \(h_1\le h_2\le h^*\)。两者相加则可能高估。`] },
    { type: 'num', q: R`The optimal path costs \(40\). Weighted A* runs with \(W=1.5\) and an admissible heuristic. What is the largest cost it can return?`, answer: 60, tol: 0.5,
      why: [R`\(C\le W\,C^*=1.5\cdot40=60\).`, R`\(C\le W\,C^*=1.5\times40=60\)。`] },
    { type: 'tf', q: R`True or false: if \(h(n)=0\) for every node, A* is no longer optimal.`, answer: false,
      why: [R`False. The zero heuristic is admissible and consistent. A* then behaves exactly like uniform-cost search: optimal, but without any guidance.`,
            R`错。零启发式既可采纳又一致，此时 A* 就是一致代价搜索：仍然最优，只是没有任何方向指引。`] }
  ]
});

/* ---------------------------------------------------------------- games */
DECK.side.push({
  id: 'games', short: 'Games', vis: 'games',
  title: 'When someone pushes back',
  kicker: 'Minimax assumes the best reply at every turn. Alpha–beta reaches the same answer and skips the branches that cannot matter.',
  formula: R`\text{prune at MAX if }v\ge\beta,\qquad\text{prune at MIN if }v\le\alpha`,
  ai: {
    level: 'core',
    where: R`Module 03 (minimax, alpha–beta, evaluation functions, quiescence, expectimax) and worked example 3.1, which uses the tree on this page.`,
    asks: [
      [R`Fill in the minimax values of a given tree and name the best move at the root.`, R`填写给定博弈树的极小极大值，并指出根节点的最佳走法。`],
      [R`Run alpha–beta from left to right: give \(\alpha\) and \(\beta\) at each node and list the pruned branches.`, R`从左到右运行 α–β 剪枝：写出每个节点的 \(\alpha\)、\(\beta\)，列出被剪掉的分支。`],
      [R`Say which games need expectiminimax.`, R`说明哪些游戏需要期望极小极大（expectiminimax）。`]
    ],
    seen: [R`Older recalled papers: several questions on a given minimax tree, and which games suit expectiminimax (chess, backgammon, Monopoly and others were listed).`,
           R`更早的回忆卷：给定极小极大树的好几个小问；哪些游戏适合用期望极小极大（列出了国际象棋、双陆棋、大富翁等）。`]
  },
  idea: [
    [R`In a two-player zero-sum game MAX tries to raise the final score and MIN to lower it. The minimax value of a position is the score that results when both play perfectly from there on. It is computed depth-first: leaves report their utility, MAX nodes take the maximum of their children and MIN nodes the minimum.`,
     R`在双人零和博弈中，MAX 想让最终得分高，MIN 想让它低。一个局面的极小极大值，就是双方此后都走最佳着法时的结果。计算按深度优先进行：叶节点返回效用，MAX 节点取子节点的最大值，MIN 节点取最小值。`],
    [R`Alpha–beta carries two promises down the tree. \(\alpha\) is the best value MAX can already guarantee somewhere on the path to the root, and \(\beta\) the best MIN can guarantee. As soon as a node's value shows that one of the players would avoid it, the rest of its children cannot change the result and are skipped.`,
     R`α–β 剪枝带着两个“承诺”往下走：\(\alpha\) 是到根的路径上 MAX 已能保证的最好值，\(\beta\) 是 MIN 已能保证的最好值。一旦某个节点的值说明有一方会避开它，它剩下的子节点就不可能影响结果，可以跳过。`],
    [R`The root value and move are always the same as with plain minimax. Only the work changes, and it depends on the order of the moves: \(O(b^m)\) in the worst case, about \(O(b^{3m/4})\) for random order and \(O(b^{m/2})\) with the best move first. Perfect ordering lets the program look twice as deep in the same time. Try the two ordering buttons.`,
     R`根节点的值和走法与普通极小极大完全相同，变的只是计算量，而它取决于着法的顺序：最坏 \(O(b^m)\)，随机顺序约 \(O(b^{3m/4})\)，最佳着法排在最前时为 \(O(b^{m/2})\)。顺序完美时，同样的时间可以看两倍深。用两个排序按钮试试。`],
    [R`Real games are too deep to search to the end. The search stops at some depth and applies an evaluation function, often a weighted sum of features, to the positions there. It should not stop in the middle of an exchange: quiescence search continues until the position is calm. The horizon effect is the related failure in which the program delays an unavoidable loss beyond its search depth.`,
     R`真实棋类太深，搜不到底。程序在某个深度停下，对那里的局面用评估函数打分，通常是特征的加权和。不能停在兑子的中途：静态搜索（quiescence search）会继续搜到局面平静为止。地平线效应是与此相关的失败：程序只是把不可避免的损失推迟到搜索深度之外。`],
    [R`With dice or shuffled cards, chance nodes are added that take the probability-weighted average of their children. This is expectiminimax, or expectimax when there is no opponent. Averages depend on the actual numbers and not just on their order, so the utilities must be meaningful up to a positive linear transformation.`,
     R`有骰子或洗牌时，要加入机会节点，它取子节点按概率加权的平均值，这就是期望极小极大（没有对手时叫 expectimax）。平均值取决于具体数值而不只是大小顺序，所以效用值只在正线性变换下保持等价。`]
  ],
  formulas: [
    [R`V(s)=\begin{cases}\text{Utility}(s)&\text{terminal}\\ \max_aV(\text{Result}(s,a))&\text{MAX to move}\\ \min_aV(\text{Result}(s,a))&\text{MIN to move}\\ \sum_rP(r)\,V(\text{Result}(s,r))&\text{chance}\end{cases}`,
     R`Minimax, with the chance case that turns it into expectiminimax.`, R`极小极大的递推；加上机会节点那一行就是期望极小极大。`],
    [R`\text{MAX: }\alpha\leftarrow\max(\alpha,v),\qquad\text{MIN: }\beta\leftarrow\min(\beta,v)`,
     R`Each node updates only its own bound and passes copies of both to its children.`, R`每个节点只更新自己那一侧的界，并把两个界的副本传给子节点。`]
  ],
  example: {
    title: 'The tree on this page',
    en: R`Leaves \([3,5],[6,9],[1,2],[7,8]\). \(D=\max(3,5)=5\), so \(\beta=5\) at \(B\). At \(E\) the first leaf \(6\ge\beta\), so leaf \(9\) is pruned and \(B=\min(5,6)=5\). Now \(\alpha=5\) at the root. \(F=\max(1,2)=2\), so \(C\le2\le\alpha\) and the whole subtree \(G\) is pruned. The root value is \(5\), the move is \(B\), and \(5\) of \(8\) leaves were evaluated.`,
    zh: R`\(D=5\)，于是 \(B\) 处 \(\beta=5\)；\(E\) 的第一片叶子 \(6\ge\beta\)，剪掉 9，\(B=5\)。根节点 \(\alpha=5\)；\(F=2\)，所以 \(C\le2\le\alpha\)，整棵子树 \(G\) 被剪掉。根值为 5，走 \(B\)，8 片叶子只评估了 5 片。`
  },
  traps: [
    [R`Equality prunes too: the tests are \(v\ge\beta\) and \(v\le\alpha\). A tie cannot improve on what the ancestor already has.`,
     R`相等也剪：条件是 \(v\ge\beta\) 和 \(v\le\alpha\)。平局不可能比祖先已有的结果更好。`],
    [R`The value of a node where a cut happened is only a bound. Write \(C\le2\), not \(C=2\).`,
     R`发生剪枝的节点，它的值只是一个界：要写 \(C\le2\)，不要写 \(C=2\)。`],
    [R`Chess needs plain minimax, because nothing is random. Backgammon and Monopoly have dice and need chance nodes.`,
     R`国际象棋没有随机因素，用普通极小极大；双陆棋、大富翁要掷骰子，需要机会节点。`]
  ],
  quiz: [
    { type: 'num', q: R`A MAX root has three MIN children with leaves \([4,7]\), \([2,9]\) and \([5,6]\). What is the minimax value of the root?`, answer: 5, tol: 0.01,
      why: [R`The MIN nodes are worth \(4\), \(2\) and \(5\), and MAX takes the largest, \(5\).`, R`三个 MIN 节点的值是 4、2、5，MAX 取最大值 5。`] },
    { type: 'mc', q: R`In the same tree, searched from left to right with alpha–beta, which leaf is pruned?`,
      options: [R`leaf \(9\)`, R`leaf \(7\)`, R`leaf \(6\)`, 'no leaf'], answer: 0,
      why: [R`After the first child \(\alpha=4\). In the second, leaf \(2\le\alpha\) makes the node worthless for MAX, so leaf \(9\) is skipped. In the third, \(5>4\) allows no cut.`,
            R`第一个子节点之后 \(\alpha=4\)；第二个子节点里叶子 \(2\le\alpha\)，MAX 不会选它，跳过 9；第三个里 \(5>4\)，不能剪。`] },
    { type: 'mc', q: R`Which game calls for expectiminimax and not plain minimax?`,
      options: ['Backgammon', 'Chess', 'Tic-tac-toe', 'Go'], answer: 0,
      why: [R`Backgammon has dice, so chance nodes average over the rolls. The other three are deterministic with perfect information.`,
            R`双陆棋要掷骰子，机会节点对点数取平均；另外三个都是确定性的完全信息博弈。`] },
    { type: 'tf', q: R`True or false: alpha–beta pruning can return a different move from minimax when the move ordering is poor.`, answer: false,
      why: [R`False. Pruning removes only branches that cannot affect the root value. Poor ordering costs time, never correctness.`,
            R`错。剪掉的只是不可能影响根节点值的分支；顺序不好只会多花时间，不会影响正确性。`] }
  ]
});

/* ---------------------------------------------------------------- naive Bayes */
DECK.side.push({
  id: 'bayes', short: 'Naive Bayes', vis: 'bayes',
  title: 'Counting is learning',
  kicker: 'Naive Bayes multiplies one small probability per feature. A single zero count silences all the others, and smoothing gives them their voice back.',
  formula: R`P(c\mid x)\ \propto\ P(c)\prod_jP(x_j\mid c),\qquad\hat P(x_j\mid c)=\frac{n_{jc}+m\,p}{n_c+m}`,
  more: ['classics', 'knn'],
  ai: {
    level: 'core',
    where: R`Module 05 section 5.2 (MAP rule, Laplace and \(m\)-estimate, Gaussian naive Bayes, worked example 5.1) and section 5.1 (discriminative against generative models).`,
    asks: [
      [R`State Bayes' theorem, name its terms and explain why the classifier is called naive.`, R`写出贝叶斯定理，说明各项的名称，并解释为什么叫“朴素”。`],
      [R`Classify a new example from a small table by hand, without smoothing and with the \(m\)-estimate.`, R`根据一张小数据表手算新样本的类别：不做平滑算一次，再用 \(m\)-估计算一次。`],
      [R`Compare generative and discriminative classifiers.`, R`比较生成式与判别式分类器。`]
    ],
    seen: [R`2024 fall: 18 marks, the largest question of the paper: a table with 5 features and 6 samples, \(P(C\mid X)\), Bayes' theorem and the \(m\)-estimate. 2023 spring: why it is called naive, the terms of Bayes' theorem, a small numerical case. Other recalled papers: a fire alarm, and coloured dots counted in total and near the new point.`,
           R`2024 秋季回忆卷：18 分，全卷最大的一题——5 个特征、6 个样本的表，求 \(P(C\mid X)\)，写贝叶斯定理和 \(m\)-估计。2023 春季回忆卷：为什么叫朴素、贝叶斯定理各项的含义、一道小计算题。其他回忆卷：火灾报警器的计算题；给出两种颜色的点的总数和新点附近的个数，判断新点的类别。`]
  },
  idea: [
    [R`Bayes' theorem turns a question we cannot count into questions we can: \(P(c\mid x)=P(x\mid c)\,P(c)/P(x)\), or posterior equals likelihood times prior divided by evidence. The evidence is the same for every class, so it can be ignored when we only compare classes, and recovered at the end by making the posteriors sum to one.`,
     R`贝叶斯定理把无法直接数出来的问题换成能数的问题：\(P(c\mid x)=P(x\mid c)P(c)/P(x)\)，即后验 = 似然 × 先验 ÷ 证据。证据对所有类别都一样，只比较类别时可以忽略，最后让各后验之和等于 1 就能补回来。`],
    [R`The naive assumption is that the features are conditionally independent given the class, so \(P(x\mid c)=\prod_jP(x_j\mid c)\). It is rarely true: fever and headache come together. But it cuts the number of parameters for \(d\) binary features from about \(2^d\) per class to \(d\) per class, which is what makes learning from a small table possible.`,
     R`“朴素”指的是假设：给定类别后各特征条件独立，于是 \(P(x\mid c)=\prod_jP(x_j\mid c)\)。现实中很少成立（发烧和头痛常一起出现），但它把 \(d\) 个二值特征的参数量从每类约 \(2^d\) 个降到 \(d\) 个，小数据表才学得动。`],
    [R`Training is counting. The prior is the share of each class, and each conditional probability is the share of that class with the given feature value. These fractions are the maximum-likelihood estimates, so this is an optimization problem that happens to have a closed-form solution.`,
     R`训练就是数数：先验是各类所占比例，条件概率是该类样本中取这个特征值的比例。这些比例正是最大似然估计，所以它其实是个恰好有闭式解的优化问题。`],
    [R`Zero counts and the cure. If a value never occurred together with a class, its estimate is \(0\) and the whole product vanishes. The \(m\)-estimate adds \(m\) imaginary examples that follow a prior guess \(p\). With \(V\) possible values, \(p=1/V\) and \(m=V\) give Laplace's “add one” rule.`,
     R`零计数与对策：某个取值从未和某类一起出现，估计就是 0，整个乘积归零。\(m\)-估计相当于加入 \(m\) 个虚拟样本，它们服从先验猜测 \(p\)。特征有 \(V\) 种取值时，取 \(p=1/V,\ m=V\) 就是拉普拉斯的“加一”规则。`],
    [R`The same rule with dots in a plane. Suppose there are \(30\) green and \(20\) red dots, and a circle around the new point holds \(2\) green and \(4\) red ones. Take the prior from all dots and the likelihood from the share of each class that lies in the circle: green \(\frac{30}{50}\cdot\frac{2}{30}=\frac{2}{50}\), red \(\frac{20}{50}\cdot\frac{4}{20}=\frac{4}{50}\). Red wins with a posterior of \(\frac46\). The class totals cancel, so this is simply the vote inside the circle, which is what k-NN does.`,
     R`平面上的点也用同一条规则。设共有 30 个绿点、20 个红点，新点周围的圆里有 2 个绿点、4 个红点。先验取自全部点，似然取“该类有多大比例落在圆内”：绿 \(\frac{30}{50}\cdot\frac{2}{30}=\frac{2}{50}\)，红 \(\frac{20}{50}\cdot\frac{4}{20}=\frac{4}{50}\)，红色胜出，后验为 \(\frac46\)。各类总数正好约掉，结果就是圆内的投票，也就是 k-NN 的做法。`],
    [R`Generative against discriminative. Naive Bayes models how each class produces data, \(P(x\mid c)P(c)\), and inverts it. Logistic regression models \(P(c\mid x)\) directly. The generative route needs fewer examples and copes with missing features; the discriminative one makes fewer assumptions and usually wins when data are plentiful.`,
     R`生成式与判别式：朴素贝叶斯先建模每个类别如何产生数据 \(P(x\mid c)P(c)\)，再反过来求后验；逻辑回归直接建模 \(P(c\mid x)\)。生成式需要的样本少，也能处理缺失特征；判别式假设更少，数据充足时通常更准。`],
    [R`For numbers instead of categories, Gaussian naive Bayes fits a mean and a variance per feature and class. If the two classes share the same variances the decision boundary is linear, otherwise it is quadratic.`,
     R`特征是数值时，高斯朴素贝叶斯为每个类别的每个特征拟合均值和方差。两类方差相同时决策边界是线性的，否则是二次的。`]
  ],
  formulas: [
    [R`\hat y=\arg\max_c\Big[\ln P(c)+\sum_j\ln P(x_j\mid c)\Big]`,
     R`The rule in logarithms. It gives the same class and avoids underflow when there are many features.`, R`取对数的形式：结果相同，特征很多时不会下溢。`],
    [R`\hat P(x_j\mid c)=\frac{n_{jc}+1}{n_c+V_j}\quad\text{(Laplace)}`,
     R`Add one to every count, and the number of possible values \(V_j\) to the denominator, so that the estimates still sum to one.`, R`每个计数加 1，分母加上可能取值的个数 \(V_j\)，这样各估计之和仍为 1。`]
  ],
  example: {
    title: 'The new patient on this page',
    en: R`Three patients with flu and three without; the new one has no runny nose but all other symptoms. Without smoothing \(P(\text{nose}-\mid\text{flu})=0/3\), so flu scores \(0\) and the answer is “no flu” with certainty. With \(m=2,\ p=\frac12\): flu scores \(\frac12\cdot\frac15\cdot\frac45\cdot\frac35\cdot\frac35\cdot\frac45=0.0230\) and no flu scores \(\frac12\cdot\frac35\cdot\big(\frac25\big)^4=0.0077\). The posterior is \(0.0230/(0.0230+0.0077)=75\%\) for flu.`,
    zh: R`患流感和未患流感的各 3 人；新病人没有流鼻涕，其他症状都有。不平滑时 \(P(\text{不流鼻涕}\mid\text{流感})=0/3\)，流感得分为 0，结论“一定不是流感”。取 \(m=2,\ p=\frac12\) 后：流感得分 0.0230，非流感 0.0077，流感的后验概率为 75%，结论反转。`
  },
  traps: [
    [R`Independence is assumed given the class, not in general. Two features may be strongly correlated overall and still satisfy the assumption.`,
     R`独立性是“给定类别之后”的，不是一般意义上的独立：两个特征总体上可以强相关，仍然满足这个假设。`],
    [R`Laplace adds \(V_j\) to the denominator, not \(1\). For a yes-or-no feature that is \(2\).`,
     R`拉普拉斯平滑分母加的是 \(V_j\)，不是 1；二值特征就是加 2。`],
    [R`Do not forget the prior, and normalize if the question asks for a probability and not only for the class.`,
     R`别漏掉先验；如果题目问的是概率而不只是类别，最后还要归一化。`]
  ],
  quiz: [
    { type: 'num', q: R`In class \(c\) there are \(8\) examples and the value “red” occurs \(0\) times. The feature has \(4\) possible values. What is the Laplace estimate of \(P(\text{red}\mid c)\)? Give three decimals.`, answer: 0.083, tol: 0.0011,
      why: [R`\((0+1)/(8+4)=1/12\approx0.083\).`, R`\((0+1)/(8+4)=1/12\approx0.083\)。`] },
    { type: 'num', q: R`Same class, but with an \(m\)-estimate using \(m=2\) and \(p=0.25\). What is \(P(\text{red}\mid c)\)?`, answer: 0.05, tol: 0.0011,
      why: [R`\((0+2\cdot0.25)/(8+2)=0.5/10=0.05\).`, R`\((0+2\times0.25)/(8+2)=0.05\)。`] },
    { type: 'mc', q: R`Ten emails, four of them spam. “Free” occurs in three spam and one normal email. A new email contains “free”. With no smoothing, what is \(P(\text{spam}\mid\text{free})\)?`,
      options: [R`\(0.75\)`, R`\(0.40\)`, R`\(0.30\)`, R`\(0.67\)`], answer: 0,
      why: [R`Spam: \(0.4\cdot\frac34=0.3\). Normal: \(0.6\cdot\frac16=0.1\). The posterior is \(0.3/(0.3+0.1)=0.75\).`,
            R`垃圾邮件：\(0.4\times\frac34=0.3\)；正常邮件：\(0.6\times\frac16=0.1\)；后验 \(0.3/0.4=0.75\)。`] },
    { type: 'num', q: R`A fire breaks out on \(1\%\) of days. The alarm sounds in \(95\%\) of fires and, by mistake, on \(4\%\) of the days without a fire. It is sounding now. What is the probability of a fire? Give two decimals.`, answer: 0.19, tol: 0.006,
      why: [R`\(\frac{0.01\cdot0.95}{0.01\cdot0.95+0.99\cdot0.04}=\frac{0.0095}{0.0491}\approx0.19\). The alarm is good, but fires are rare, so most alarms are false. Forgetting the prior is the classic mistake.`,
            R`\(\frac{0.0095}{0.0095+0.0396}\approx0.19\)。报警器本身不错，但火灾很少见，所以大多数警报是误报；忽略先验是最典型的错误。`] },
    { type: 'mc', q: R`Why is naive Bayes called naive?`,
      options: ['It assumes that the features are independent of one another given the class', 'It assumes that all classes are equally likely', 'It ignores the prior probabilities', 'It can only separate classes with a straight line'], answer: 0,
      why: [R`Conditional independence given the class is the simplifying assumption. Priors are estimated and used, and for discrete features the assumption says nothing about equal classes.`,
            R`“给定类别后特征条件独立”就是那个简化假设。先验是要估计并使用的，也没有假设各类等概率。`] },
    { type: 'tf', q: R`True or false: logistic regression is a generative classifier because it outputs probabilities.`, answer: false,
      why: [R`False. It models \(P(c\mid x)\) directly and says nothing about how \(x\) is produced, which makes it discriminative. Naive Bayes models \(P(x\mid c)P(c)\) and is generative.`,
            R`错。它直接建模 \(P(c\mid x)\)，不描述 \(x\) 如何产生，属于判别式；朴素贝叶斯建模 \(P(x\mid c)P(c)\)，才是生成式。`] }
  ]
});

/* ---------------------------------------------------------------- metrics */
DECK.side.push({
  id: 'metrics', short: 'Metrics', vis: 'metrics',
  title: 'How good is it, really?',
  kicker: 'One classifier gives many confusion matrices, one for every threshold. Precision and recall describe a threshold; the ROC curve describes them all.',
  formula: R`\text{precision}=\frac{TP}{TP+FP},\quad\text{recall}=\frac{TP}{TP+FN},\quad F_1=\frac{2\,TP}{2\,TP+FP+FN}`,
  more: ['engine'],
  ai: {
    level: 'core',
    where: R`Module 04 section 4.3 (cross-validation, data leakage, confusion matrix, \(F_1\), ROC and PR curves) and worked example 4.1.`,
    asks: [
      [R`Compute accuracy, precision, recall, specificity and \(F_1\) from a confusion matrix.`, R`由混淆矩阵计算准确率、精确率、召回率、特异度和 \(F_1\)。`],
      [R`Explain why accuracy misleads on imbalanced data and which measure to report instead.`, R`解释类别不平衡时准确率为什么误导，应该改用什么指标。`],
      [R`Say what the area under the ROC curve means and what a random classifier scores.`, R`说明 ROC 曲线下面积的含义，以及随机分类器的取值。`]
    ]
  },
  idea: [
    [R`Read precision and recall as answers to two questions. Precision: of the cases I flagged, how many were right? Recall: of the cases I should have flagged, how many did I find? Lowering the threshold flags more cases, so recall can only go up, while precision usually falls.`,
     R`把精确率和召回率看成对两个问题的回答。精确率：我标出来的里面有多少是对的？召回率：应该标出来的里面我找到了多少？降低阈值会标出更多样本，召回率只升不降，精确率通常会下降。`],
    [R`Accuracy hides rare classes. With \(5\%\) fraud, a program that never flags anything is \(95\%\) accurate and useless. \(F_1\), the harmonic mean of precision and recall, is high only when both are high. \(F_\beta\) with \(\beta>1\) gives recall more weight, as in medical screening.`,
     R`准确率会掩盖稀有类别：欺诈占 5% 时，什么都不标的程序准确率也有 95%，却毫无用处。\(F_1\) 是精确率和召回率的调和平均，只有两者都高才会高；\(\beta>1\) 的 \(F_\beta\) 更看重召回率，适合疾病筛查这类场合。`],
    [R`The ROC curve plots the true positive rate against the false positive rate over all thresholds. Its area, the AUC, is the probability that a randomly chosen positive gets a higher score than a randomly chosen negative: \(0.5\) for guessing, \(1\) for a perfect ranking. It does not depend on the class proportions.`,
     R`ROC 曲线画出所有阈值下的真阳性率与假阳性率。曲线下面积 AUC 的含义是：随机抽一个正例和一个负例，正例得分更高的概率——瞎猜是 0.5，排序完美是 1。它与类别比例无关。`],
    [R`That independence can flatter a model. When negatives vastly outnumber positives, a tiny false positive rate still means many false alarms. The precision–recall curve shows them, and its baseline for guessing is the share of positives. Set the positives to \(1\%\) in the figure: the ROC curve stays the same while precision collapses.`,
     R`这种“与比例无关”也可能美化模型：负例远多于正例时，很小的假阳性率仍意味着大量误报。精确率–召回率曲线能暴露这一点，它的瞎猜基线就是正例所占的比例。把图中的正例比例调到 1%：ROC 曲线不变，精确率却垮了。`],
    [R`Choose models without fooling yourself. Tune on a validation set or with \(k\)-fold cross-validation, use stratified folds for imbalanced data, and touch the test set once at the very end. Fit scalers, imputers and feature selection inside each training fold; computing them on all the data first is leakage.`,
     R`选模型时别骗自己：用验证集或 \(k\) 折交叉验证调参，类别不平衡时用分层折，测试集只在最后用一次。标准化、缺失值填补、特征选择都要在每个训练折内部拟合；先用全部数据算好就是数据泄漏。`]
  ],
  formulas: [
    [R`\text{specificity}=\frac{TN}{TN+FP},\qquad\text{FPR}=1-\text{specificity}=\frac{FP}{FP+TN}`, R`The \(x\)-axis of the ROC curve is the false positive rate.`, R`ROC 曲线的横轴是假阳性率。`],
    [R`F_\beta=\frac{(1+\beta^2)\,PR}{\beta^2P+R},\qquad\text{AUC}=P(s^{+}>s^{-})`, R`Weighted harmonic mean, and the ranking meaning of the AUC.`, R`加权调和平均；以及 AUC 的“排序”含义。`],
    [R`\text{macro-}F_1=\frac1K\sum_kF_1^{(k)},\qquad\text{micro-}F_1=\frac{2\sum_kTP_k}{2\sum_kTP_k+\sum_kFP_k+\sum_kFN_k}`,
     R`Macro averages the classes equally; micro pools the counts and equals accuracy when every example has exactly one label.`, R`宏平均对各类一视同仁；微平均先合并计数，在单标签多分类中等于准确率。`]
  ],
  example: {
    title: 'A fraud detector',
    en: R`Of \(1000\) transactions \(50\) are fraud: \(TP=40\), \(FN=10\), \(FP=45\), \(TN=905\). Accuracy \(945/1000=94.5\%\), below the \(95\%\) of doing nothing. Precision \(40/85=47.1\%\), recall \(40/50=80\%\), specificity \(905/950=95.3\%\), \(F_1=80/135=0.593\). The detector finds most of the fraud, but more than half of its alarms are false.`,
    zh: R`1000 笔交易中 50 笔欺诈。准确率 94.5%，还不如什么都不做的 95%；精确率 47.1%，召回率 80%，特异度 95.3%，\(F_1=0.593\)。它能找出大部分欺诈，但一半以上的警报是误报。`
  },
  traps: [
    [R`\(F_1\) is a harmonic mean. With precision \(1\) and recall \(0.01\) it is about \(0.02\), not \(0.5\).`, R`\(F_1\) 是调和平均：精确率 1、召回率 0.01 时约为 0.02，而不是 0.5。`],
    [R`True positive rate, sensitivity and recall are three names for the same number.`, R`真阳性率、灵敏度、召回率是同一个量的三个名字。`],
    [R`Leave-one-out cross-validation needs \(n\) training runs. It is nearly unbiased, but expensive and high in variance; \(k=5\) or \(10\) is the usual compromise.`,
     R`留一法要训练 \(n\) 次，几乎无偏，但代价高、方差大；通常折中取 \(k=5\) 或 10。`]
  ],
  quiz: [
    { type: 'num', q: R`\(TP=30,\ FP=10,\ FN=20,\ TN=140\). What is the \(F_1\) score? Give two decimals.`, answer: 0.67, tol: 0.006,
      why: [R`\(F_1=60/(60+10+20)=60/90\approx0.67\). Precision is \(0.75\) and recall \(0.60\).`, R`\(F_1=60/90\approx0.67\)；精确率 0.75，召回率 0.60。`] },
    { type: 'mc', q: R`You raise the decision threshold, so fewer cases are flagged. What happens to recall?`,
      options: ['It falls or stays the same', 'It rises or stays the same', 'It cannot be predicted', 'It always equals precision afterwards'], answer: 0,
      why: [R`Flagging fewer cases can only lose true positives, and the number of actual positives does not change. Precision, in contrast, usually rises but need not.`,
            R`标得更少只会失去真阳性，而实际正例总数不变，所以召回率不会上升；精确率通常上升，但不一定。`] },
    { type: 'mc', q: R`Two models are tested on the same data with \(1\%\) positives. Which plot separates them best if you care about false alarms among the flagged cases?`,
      options: ['The precision–recall curve', 'The ROC curve', 'A plot of training loss', 'A plot of accuracy against the threshold'], answer: 0,
      why: [R`False alarms among the flagged cases are what precision measures. In the ROC curve they are divided by the huge number of negatives and almost disappear.`,
            R`“标出来的里面有多少误报”正是精确率衡量的；ROC 曲线里误报要除以数量巨大的负例，几乎看不出来。`] },
    { type: 'tf', q: R`True or false: it is safe to standardize the whole data set first and then run cross-validation.`, answer: false,
      why: [R`False. The means and variances would contain information from the validation folds. Fit the scaler on each training fold and apply it to the held-out fold.`,
            R`错。这样算出的均值和方差含有验证折的信息，属于数据泄漏；应在每个训练折上拟合标准化参数，再用到留出的折上。`] }
  ]
});
