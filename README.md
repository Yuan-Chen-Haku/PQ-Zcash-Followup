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

研究任务每天 08:00 跟踪变更，周一 09:00 复盘七天，时区为 UTC+8。任务将提交编号、覆盖范围和检查结果写入项目专用的 Vercel Global Config。每日和每周独立写入，不在应用中设置额外定时器。页面打开时可另行采集个人快照。研究简报留在维护者的 ChatGPT 账户中。任务暂停或检查不完整时，请回到最近可信版本查证。

- 上游版本取自 zcash/pqzcash 的 main。原书公开网页可能滞后。
- 已检查版本以完整核查的提交和时间为准。自动观察不能替代人工结论。待复核只统计任务记录的不同提交，最多 24 条。
- 已发布版本取自 data/manifest.json。报告是选取的研究记录，原文全文见上游链接。纯章节迁移保留在文本层。
- 公开状态接口只允许 GET，并对实时结果做短暂缓存。接口故障不影响离线导读。访问 /api/research、/api/research?view=changes 和 /api/research?view=week 可核对来源，周视图提供 9 天候选记录，按报告截止时间另行裁切。GitHub 分页、文件截断或限流需从原站补查。
- 只读配置通过服务端生产环境变量 PQZ_RESEARCH_ID 和 PQZ_RESEARCH_READER 注入，缺少时不展示远端任务状态。配置只放状态元数据。私人草案、凭据、设备信息及个人笔记不进入公开档案。

## 编辑与复核 · Review workflow

Node.js 22.12+，无需额外依赖。运行 `node build.mjs && node test.mjs`。静态输出在 dist，API 由 Vercel 提供。单文件 PQZcash.html 包含读者程序和数据副本，构建时以 data 和 history 为准。更新知识数据后，运行 `node build.mjs --sync` 同步单文件，保留原有页面 ID 和书签。

1. 每项建议分别列原文证据、修订前后、解释、未变项、影响范围和置信度，附上游提交与作者 PR。未合并的讨论单列。等维护者选择要采纳的项目。
2. 从个人仓库 main 创建 review-报告编号 分支。更新 data/chapters.json、glossary.json、relations.json。ID 只追加。术语索引对应词条行序，每条边最后一项指向证据章节。
3. 向 history/text-changes.json 追加带稳定编号和出处的文本事件，i 为连续下标。纯文字变动只写 annotation。其他事件关联 history/claim-changes.json 的独立判断；使用 data/claims.json 的稳定问题 ID 继续时间线，按时间从旧到新写入 timeline。不要覆写历史。多个变动指向同一问题时复核各自的前提和范围。
4. 按 history/reports/ 中样例新增报告，kind 设为 daily 或 weekly。记录复核事实、解释、待核实问题、变更编号与来源。在 data/manifest.json 末尾追加版本，在 reports 开头登记报告编号，并同步 files、published 和 editorialDate。保留所有已发布档案。
5. 同步并测试。运行 `node proposal.mjs` 只生成提案和 GitHub 比较链接。具备 Git、已登录的 GitHub CLI 并明确要发起审阅时，提交选定文件后运行 `node proposal.mjs --submit 报告编号`。脚本验证目标仓库、分支、文件和已存在的 PR，创建草稿，永不自动合并。也可使用网页提交分支及比较链接。
6. 验收预览、核对批准范围后合并。核实 Vercel 生产提交、发布基线、引用和页面。出错时用独立回退 PR 保留历史。调度任务不得合并、改生产正文或对外发送内部报告。

The reader shows upstream activity, the last complete check and the published guide independently. Only reviewed changes enter the archive. The public API has no write endpoint. Browser snapshots and private drafts are never uploaded by this site.
