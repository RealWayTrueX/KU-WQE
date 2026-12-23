# Khalifa CS PhD WQE

## 项目简介

哈利法大学（Khalifa University）CS PhD 书面资格考试（WQE）离线复习笔记静态站点。仓库直接维护发布态单页 HTML（无上游 Markdown；脚本只有三处：`tools/pdf/` 下的打印版 PDF 生成器（笔记用 `build_pdf.py`，精讲用 `build_walkthrough_pdf.py`，AI 公式纸用 `build_formula_sheet.py`），以及 `tools/tutorial/`、`tools/tutorial-dl/`、`tools/tutorial-series/` 和 `tools/tutorial-unified/` 下的优化 tutorial 生成器），所有 KaTeX、highlight.js 与教材配图均打包在各科 `notes/` 下，打开 `index.html` 或单科 HTML 即可离线阅读。

> **核心痛点与优先目标**：现有笔记由 AI 初稿生成，存在碎句堆砌、机器翻译腔、长段密集、缺直觉铺垫等问题，读起来很累。后续所有修订与重写须在**保证考点准确、英文可直接用于作答**的前提下，优先优化**语言流畅度、理解门槛与视觉可读性**。

## 科目速查

各科目录结构统一为 `<Dir>/<Short>_WQE_notes.html` + `<Dir>/notes/{assets/{katex,hljs}, img/<BOOK>/fig_<ch>.<num>.png}`。

| 科目 | 笔记文件 | 对标课程 | 主要教材 | 官方考纲模块 | `localStorage` 键 |
| --- | --- | --- | --- | --- | --- |
| Software Engineering | `Software-Engineering/SE_WQE_notes.html` | COSC 336 | Sommerville 10e, Valente | `t01`–`t12` | `wqe-se-lang` |
| Artificial Intelligence | `Artificial-Intelligence/AI_WQE_notes.html` | COSC 330, 434 | AIMA 4e, Lindholm + Frontier AI | `t01`–`t09` | `wqe-ai-lang` |
| Operating Systems | `Operating-Systems/OS_WQE_notes.html` | COSC 354 | Silberschatz OSC 10e | `t01`–`t07` | `wqe-os-lang` |
| Algorithms | `Algorithms/Algorithms_WQE_notes.html` | COSC 312 | CLRS 4e | `t01`–`t10` | `wqe-alg-lang` |
| Security | `Computer-and-Network-Security/Security_WQE_notes.html` | COSC 340, CCEN 446 | Stallings CSPP 5e, CNS 8e | `t01`–`t10` | `wqe-sec-lang` |
| Computer Architecture | `Computer-Architecture/CA_WQE_notes.html` | ECCE 350, ECCE 450 | Hennessy & Patterson 5e, Valvano Vol. 1 5e | `t01`–`t04` | `wqe-ca-lang` |

考试规则：6 科均闭卷且允许基础科学计算器；仅 **AI** 额外允许携带 1 张双面 A4 纯公式纸。每科均配备完整复习套件：
- **大纲精编三模式笔记（`<Short>_WQE_notes.html`）**：严格按官方考纲重构（去冗余、低密度），支持 **`中英对照` / `纯中文` / `纯英文`** 三模式一键切换（含目录与例题同步切换）。
- **多套模拟试卷 PDF 与精讲（共 13 套）**：每科 2 套 100 分 / 3h 纯英文 LaTeX 模拟卷 PDF（`*_WQE_Mock_Exam.pdf`、`*_WQE_Mock_Exam_Set2.pdf`）+ 1-to-1 配套中文精讲与英文满分答案 HTML（`*_WQE_串讲精讲.html` 含 `#fine-details`、`*_WQE_模拟卷2精讲.html`）；**AI** 额外配备第 3 套 2024–2026 前沿 AI 专题模拟卷（`AI_WQE_Mock_Exam_Set3.pdf` + `AI_WQE_模拟卷3精讲.html`）。
- **笔记打印版 PDF（`<Short>_WQE_notes_EN.pdf`、`<Short>_WQE_notes_EN-ZH.pdf`）**：由 `tools/pdf/build_pdf.py` 从笔记 HTML 的英文模式生成（A4、例题解答全部展开）。EN-ZH 版以英文为主，难词与关键术语在每个模块首次出现时标注中文，小标题中英并列，文末附词表；词表源文件为 `tools/pdf/glossary_words.tsv` 与 `tools/pdf/glossary_phrases.tsv`。
- **精讲打印版 PDF（与精讲 HTML 同名的 `.pdf`，共 13 份）**：由 `tools/pdf/build_walkthrough_pdf.py` 从精讲 HTML 生成（A4、答案全部展开、去掉侧边目录、代码块改浅色底）。精讲本身就是“中文精讲 + 英文满分答案”，所以只有一个版本。
- **AI 考场公式纸（`Artificial-Intelligence/AI_WQE_formula_sheet.{html,pdf}`）**：考纲规定只有 AI 可以带 1 张双面 A4、只写公式的纸，这就是排好的成品，所以里面只放公式和名称，不要加定义、例题或中文注释。改 HTML 后运行 `python3 tools/pdf/build_formula_sheet.py`：页面会自动选能放进两面的最大字号；脚本会检查是否正好两页、公式能否渲染、有没有超出栏宽。
- **优化串讲互动幻灯片（`Artificial-Intelligence/AI_Optimization_Tutorial.html`）**：19 页的英文 tutorial《Downhill, from Newton to GPT》（全长约 48 分钟，跳过可选页的短版约 37 分钟），主线是“优化是 AI 的引擎，凸性是分水岭”，从牛顿法、梯度下降、SGD、动量、Adam 讲到反向传播和 GPT 的训练；每页配一个可交互的图，点 “Review and practice” 进入该页的中英复习页（思路、公式、算例、易错点、对应 AI 笔记的模块、讲稿）和练习题。另有 13 页 side trails（不属于讲稿，补上 AI 考纲里 tutorial 没讲到的主题，内容在 `content-side-*.js`、图在 `visuals-side-*.js`）、讲者视图（`P`）和混合练习（`Q`）。页面里“回忆卷”的说法必须和 `reference_materials/` 的原文一致：只有原文注明了年份才写年份，否则写 older recalled papers。这是**生成文件**，不要直接改：内容在 `tools/tutorial/src/content-*.js`，图在 `visuals-*.js`，改完运行 `python3 tools/tutorial/build.py` 和 `node tools/tutorial/check.js`（构建只需 Python 3；KaTeX 取自 AI 笔记自带的那份，字体子集已放在 `tools/tutorial/fonts/`）。同一次构建还会把它原样写到 `docs/index.html`：GitHub Pages 的发布源是 `main` 分支的 `/docs`，所以项目主页 https://realwaytruex.github.io/KU-WQE/ 就是这份 tutorial，仓库里其余文件不经 Pages 发布（整个仓库约 1.5 GB，超过 Pages 1 GB 的上限，不能从根目录发布）。`docs/` 下不要手改；除了这份首页、`docs/deep-learning/`、`docs/series/` 和 `docs/unified/`（见下几条），不要放别的文件。用户要求这一版和下一条的两部分新版都原样保留；要改优化 tutorial，请改再下一条的系列版。
- **优化与深度学习 tutorial，两部分新版（`Artificial-Intelligence/Optimization_for_Deep_Learning_Tutorial.html`）**：按导师意见重做的第二版，主题是“优化在深度学习里作用在哪”，可一次讲完（约 100 分钟）或分两次。第一部分 Convex ground（14 页，凸优化）兼作 AI 备考：复习页写明考什么、标出 AI 考点并配练习题。第二部分 Deep water（19 页）不属于考试范围：SGD/Adam/SOAP/Muon、Leaky ReLU 之后的激活函数、BN、loss landscape 与 Hessian、稳定性边缘、权重衰减与 grokking；复习页配自测问答、推荐论文，目录里有六次学习计划。另有 18 页 side trails 补 AI 考纲。每页有分步演示（`Next` 逐步播放，数字键跳转），讲者视图（`P`）按步骤给讲稿和计时，复习页（`R`）左文右图。这是**生成文件**，不要直接改：内容在 `tools/tutorial-dl/src/one-*.js`、`two-*.js`、`side-*.js`，图在 `figs-*.js`，改完运行 `python3 tools/tutorial-dl/build.py` 和 `node tools/tutorial-dl/check.js`；同一次构建会写到 `docs/deep-learning/index.html`（线上地址 https://realwaytruex.github.io/KU-WQE/deep-learning/ ）。第二部分里标明“真实训练记录”的图，数据在 `tools/tutorial-dl/data/*.json`，由 `experiments/` 里的脚本生成；重跑实验后，要核对 `two-*.js` 正文引用的数字。
- **优化讲座系列（`Artificial-Intelligence/Optimization_Talk_Series.html`）**：同样的内容拆成 11 个独立的讲座，供课题组成员各选一讲：一讲一个主题、一个人讲、45–60 分钟（核心约 50 分钟，另有可选页）。首页是选题目录，标出每讲作用在训练的哪一步、以哪几讲为基础；每讲有固定地址（如 `…/series/#newton`），开场页先重述要用到的结论，所以可以单独讲、不分先后。面向全组，不放考试标记和计分。这是**生成文件**，不要直接改：一讲一个文件，在 `tools/tutorial-series/talks/*.js`；讲者和日期在 `schedule.json`（页面是公开的，写名字前先征得本人同意）；改完运行 `python3 tools/tutorial-series/build.py` 和 `node tools/tutorial-series/check.js`，同一次构建会写到 `docs/series/index.html`（线上地址 https://realwaytruex.github.io/KU-WQE/series/ ）。加新讲座：复制 `talks/_template.js`，目录、编号、前后关系和备讲指南会自动生成，步骤见 `tools/tutorial-series/README.md`。图、实验数据和背景页取自 `tools/tutorial-dl/`（只读，不要为了系列版去改它）；背景页里“第一部分/下一页”之类的说法由 `src/wording.js` 替换，`check.js` 会检查有没有漏掉或对不上的。讲稿是口语英文，句子要连贯；用到的数字要和图上显示的一致。
- **优化与深度学习融合版（`Artificial-Intelligence/Optimization_for_Deep_Learning_Tutorial_Unified.html`）**：以 11 讲讲座系列作为交互式首页目录，并与完整两部分新版（Part 1/2、18 页 AI 考纲支线、6 次自学计划、111 道考纲混合练习 `Q`）无缝融合、支持单页 1-to-1 互跳；对系列版背景页深拷贝隔离，不污染两部版原始考纲文案。生成器在 `tools/tutorial-unified/`，运行 `python3 tools/tutorial-unified/build.py` 同步输出至 `docs/unified/index.html`（线上地址 https://realwaytruex.github.io/KU-WQE/unified/ ），不改动前面三版源码与产物。
- **考纲、教材与整理资料**：`WQE-Syllabus-*.pdf`、`textbooks/`、`reference_materials/`。

## 语言表达与可读性准则（重点）

1. **消除碎句连珠炮，写连贯自然的英文**：避免把一个逻辑拆成七八个无衔接的短平句（staccato style）；用恰当的因果、转折、对比连接句子，同时避免过度嵌套的学术长难句，使英文既顺滑易读，又适合考场直接作答。
2. **先立直觉，再讲定义与步骤**：引入新概念、算法或机制时，先用 1–2 句说清「解决什么问题 / 为什么需要它 / 核心思路是什么」，再展开形式化定义、流程或分类，不干巴巴堆砌条款。
3. **彻底去掉机器翻译腔**：
   - `<span class="zh" lang="zh-CN">` 按自然中文重整语序意译，**严禁逐词直译英文句式**（如生硬的「用文字表述：」「（循环地）」「与……相与」及英文倒装）。
   - 同科内同一术语保持统一译名（例如 `critic`、`performance element` 等不前后混译）。
   - `<aside class="callout cn">` 用来补充直白类比、底层直觉或记忆抓手，不要与正文译文重复复读。
4. **打破「文字墙」，强化扫读层次**：
   - 正文单段尽量控制在 2–4 句，每段只讲一个核心点。
   - 多步演算（trace / 推导）、多条特征对比及较长的参考答案（Practice / Exam-style），须拆分为编号步骤、要点列表、短段或表格，并用 `<strong>` 突出关键词，禁止把整道大题答案或整段演算挤成一坨。
5. **精简套话，提高信息密度**：删去机械重复的过渡语和冗余解释，每一句都服务于「理解概念」或「考场得分」。

## HTML 与格式底线

- **三模式双语结构**：块级正文采用 `<div class="bi"><div class="en">...</div><div class="zh">...</div></div>`，行内标题/目录/表头/标签采用 `<span class="en">...</span><span class="zh">...</span>`；公式卡、代码块与 SVG 图置于 `.en`/`.zh` 外侧以免双语模式下重复渲染，保证 **`中英对照` / `纯中文` / `纯英文`** 三模式 100% 无残留切换。
- **公式（KaTeX）**：行内 `<span class="math">\(...\)</span>`，块级 `<p><span class="math display">\[...\]</span></p>`。**严禁 `$...$` / `$$...$$`**；公式内 `<`、`>`、`&` 须转义为 `&lt;`、`&gt;`、`&amp;`。
- **代码、表格与配图**：代码用 `<pre><code class="language-xxx">`（伪代码用 `language-text`）；表格外包 `<div class="tw">`；配图用 `.figs.n1`（单图）/ `.figs.n2`（双图）+ `<a class="zoom" href="...">` + `<figcaption>`。

## Agent 工作准则

1. **按锚点局部编辑**：各科 HTML 约 2,000–3,000 行（单行很长），先按 `id`（如 `id="c04-s2"`）或关键词定位行号，仅读写局部上下文。
2. **严守离线约束**：不得引入任何 `http://` / `https://` 外部资源；新增配图落盘到对应科目 `notes/img/<BOOK>/`。
3. **多处联动一致**：改动章节/优先级、公式卡或易错点时，同步更新 TOC、导读 `#c00`、文末 `#app-formulas`/`#app-exam` 及更新日期；改共用样式/脚本时同步 5 科并保留各自 `localStorage` 键。
4. **改后校验与提交**：用轻量脚本检查 `id` 唯一与锚点有效、本地资源存在无外链、KaTeX 与 `.zh` 标签闭合；保持 diff 聚焦，不对未涉及章节做无关格式化。
5. **改完笔记后重生成打印版**：运行 `python3 tools/pdf/build_pdf.py <科目>`（SE / AI / OS / ALG / SEC / CA）重新生成该科两份 PDF 并一并提交；脚本若报 `STILL TOO WIDE`，说明有表格或图超出版心，需先修正。新增的难词或术语补进 `tools/pdf/glossary_*.tsv`（第三列可限定科目，用于一词多义）。
6. **改完精讲后重生成精讲打印版**：运行 `python3 tools/pdf/build_walkthrough_pdf.py <科目或单份>`（科目同上；单份写作 `AI3`、`SEC2`，`1` 为串讲、`2`/`3` 为模拟卷）。脚本报 `KATEX ERRORS` 或 `STILL TOO WIDE` 时先修 HTML。分页规则里不要给 `.q`/`.idea` 加 `break-after: avoid`，否则 Chrome 会把整道大题推到新页，留下大片空白。
