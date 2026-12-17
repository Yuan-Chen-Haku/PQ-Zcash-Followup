# PQ-Zcash Followup

[Post-Quantum Zcash](https://zcash.github.io/pqzcash/) 的独立中英双语导读。通过原文节选、术语图谱和版本记录，追踪 Zcash 抗量子研究中的论据与判断。

An independent bilingual (中文 / English) reading guide to [Post-Quantum Zcash](https://zcash.github.io/pqzcash/). Explore the glossary and its connections, compare proposals, and trace how the authors’ reasoning evolves.

## 开始阅读 · Quick start

下载 [PQZcash.html](./PQZcash.html)，用浏览器打开，无需安装依赖。按 `/` 搜索，点术语查看释义与来源。打开「知识图谱」可追踪两个概念之间的路径。

Download [PQZcash.html](./PQZcash.html) and open it in a modern browser. Press `/` to search, select a term for its definition and sources, or use the graph to explore connections. Reading works offline. External links and update checks require internet access.

## 追踪变化 · Tracking changes

- **原文修订 · Text revisions** — 在「演进记录」中核对原句、提交与差异。可以导入[原书打印版 HTML](https://zcash.github.io/pqzcash/print.html)，对照两次快照。
- **观点演变 · Changes in reasoning** — 分开记录判断、适用范围与证据。单独删改一句话并不意味着作者改变了立场。

The history view separates textual edits from changes in scope or conclusions. It covers selected upstream revisions. Local snapshots and personal notes stay in your browser. Optional daily checks run only while the page is open.

## 来源 · Sources

[原书 · Book](https://zcash.github.io/pqzcash/) · [上游仓库 · Source repository](https://github.com/zcash/pqzcash) · [修订记录 · Commit history](https://github.com/zcash/pqzcash/commits/)

英文引文归原作者所有。译文、导读和关系标注为独立整理。引用请核对对应版本的原文。

English excerpts belong to their respective authors. Translations and annotations are independent editorial work. Refer to the original version for citations.

## 持续研究 · Research tracking

[在线阅读](https://pq-zcash-followup.vercel.app/) · [研究状态](https://pq-zcash-followup.vercel.app/#history/status) · [已发布报告](https://pq-zcash-followup.vercel.app/#history/reports) · [原文与观点对照](https://pq-zcash-followup.vercel.app/#history/view)

每日跟踪原书与上游仓库，每周复查最近七天。只公开经过核实的研究变化和进度摘要。检查不完整时，请回到最近可信版本查证。

- 上游版本取自 zcash/pqzcash 的 main。原书公开网页可能滞后。
- 已检查版本以完整核查的提交和时间为准。观察结果和研究结论分别核实。待复核只统计任务记录的不同提交，最多 24 条。
- 已发布版本取自 data/manifest.json。报告是选取的研究记录，原文全文见上游链接。纯章节迁移保留在文本层。
- 公开状态接口只允许 GET，并对实时结果做短暂缓存。接口故障不影响离线导读。访问 /api/research、/api/research?view=changes 和 /api/research?view=week 可核对来源，周视图提供 9 天候选记录，按报告截止时间另行裁切。GitHub 分页、文件截断或限流需从原站补查。
- 只读配置通过服务端生产环境变量 PQZ_RESEARCH_ID 和 PQZ_RESEARCH_READER 注入，缺少时不展示远端任务状态。配置只放状态元数据。私人草案、凭据、设备信息及个人笔记不进入公开档案。

## 编辑与复核 · Review workflow

Node.js 22.12+，无需额外依赖。运行 `node build.mjs && node test.mjs`。静态输出在 dist，API 由 Vercel 提供。单文件 PQZcash.html 包含读者程序和数据副本，构建时以 data 和 history 为准。更新知识数据后，运行 `node build.mjs --sync` 同步单文件，保留原有页面 ID 和书签。

1. 每项建议分别列原文证据、修订前后、解释、未变项、影响范围和置信度，附上游提交与作者 PR。未合并的讨论单列。核实通过后逐项采纳，证据不足的保留为待核实。
2. 从个人仓库 main 创建 review-报告编号 分支。更新 data/chapters.json、glossary.json、relations.json。ID 只追加。术语索引对应词条行序，每条边最后一项指向证据章节。
3. 向 history/text-changes.json 追加带稳定编号和出处的文本事件，i 为连续下标。纯文字变动只写 annotation。其他事件关联 history/claim-changes.json 的独立判断；使用 data/claims.json 的稳定问题 ID 继续时间线，按时间从旧到新写入 timeline。不要覆写历史。多个变动指向同一问题时复核各自的前提和范围。
4. 按 history/reports/ 中样例新增报告，kind 设为 daily 或 weekly。记录复核事实、解释、待核实问题、变更编号与来源。在 data/manifest.json 末尾追加版本，在 reports 开头登记报告编号，并同步 files、published 和 editorialDate。保留所有已发布档案。
5. 同步并测试。运行 `node proposal.mjs` 生成本地提案。通过本地变量 PQZ_REPOSITORY 指定个人仓库后可生成比较链接。具备 Git、已登录的 GitHub CLI 并明确要发起审阅时，提交选定文件后运行 `node proposal.mjs --submit 报告编号`。脚本验证目标仓库、分支、文件和已存在的 PR，创建草稿，永不自动合并。也可使用网页提交分支及比较链接。
6. 核对变更范围，逐项验证并验收预览后合并。核实 Vercel 生产提交、发布基线、引用和页面。出错时用独立回退 PR 保留历史。不得发布内部报告。

The reader shows upstream activity, the last complete check and the published guide independently. Only reviewed changes enter the archive. The public API has no write endpoint. Browser snapshots and private drafts are never uploaded by this site.

## 发布前检查 · Privacy checks

公开接口保留上游提交、讨论编号、变动数量与原文链接。完整补丁请从上游比较页查看。任务记录按 UTC 日期展示，过期状态由服务端计算。浏览器快照使用本地时间。

Before uploading any files, run `node privacy.mjs` and inspect the complete diff, proposal and commit identities. In a fresh Git clone, run `npm run privacy:install` to install local pre-commit, commit-msg and pre-push checks. Existing hooks are never overwritten. Configure a GitHub noreply address or a neutral project identity locally. Set PQZ_PRIVATE_MARKERS locally to additional terms, one per line. Do not commit that list.

Run `node privacy.mjs --range origin/main` to inspect all outgoing snapshots and author and committer emails, including intermediate commits. Re-clone after a history rewrite. Local hooks do not cover web edits or other clones. The build check is a second line of defense. Always review public text, links, generated output and deployment comments separately.

## 章节研究动态 · Chapter updates

读者可以在章节摘要下查看双语研究动态，按日期核对当时的提议状态，再进入报告或上游 PR。报告中的「相关章节」可返回导读。搜索框支持报告内容与 PR 编号。原书基线和报告日期分别展示。

更新时检查全部章节、术语、图谱关系、对比表、历史判断和概括文案，追踪直接及间接影响。每周结合近期变化重新核对原始依据。构建测试只验证结构和行为，内容判断需要独立复核。

在 data/manifest.json 的 chapterUpdates 数组中维护当前注释。report 指向归档报告，chapters 是稳定的章节 ID 数组，prs 是报告 references 中有依据的上游 PR 编号数组。status 取 open、merged 或 closed，表示报告发布时的状态。zh 和 en 分别存放中英文解释。同一报告、章节和 PR 的组合只能出现一次。后续进展取代旧说明时，更新或移除当前注释，保留历史报告。未合并的研究动态不推进原书版本。

Run `node build.mjs --sync`, `node build.mjs` and `node test.mjs` after editing. Verify the chapter in all three reading modes and follow its links to the report, cited proposal and back to the chapter.
