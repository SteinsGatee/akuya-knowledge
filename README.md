[![akuya 的知识库](banner.svg)](https://steinsgatee.github.io/akuya-knowledge/)

# akuya 的知识库

100 study notes on AI, software, products and startups, in Chinese and English. **[English README](README.en.md)**

每篇笔记讲清一个问题，配一道练习和原片入口。内容整理自肖恩君 Sean 从 2019 年 10 月到 2026 年 12 月的 100 期公开视频，全部有中英两版。

**[打开知识树](https://steinsgatee.github.io/akuya-knowledge/)** · [23 道 Agent 实操题](https://steinsgatee.github.io/akuya-knowledge/#agent-labs) · [23 个配套代码项目](https://github.com/SteinsGatee/akuya-code-lab/tree/main/projects) · [原作者的 B 站投稿页](https://space.bilibili.com/479332937/upload/video)

[![首页：一本打开的书上长出一棵树，六枝树冠是六个主题](preview.png)](https://steinsgatee.github.io/akuya-knowledge/)

## 从一个问题开始

- [自我进化的 Agent 如何验收改动](https://steinsgatee.github.io/akuya-knowledge/#BV1TSmDzZEBT)：分清记忆、技能、代码和模型，再做八道情景题。
- [换模型后，返工几次会亏？](https://steinsgatee.github.io/akuya-knowledge/#BV1Y52nzjEFr)：拖动返工率，比较两种方案每月花多少钱。
- [用 React 的数据流排查界面错误](https://steinsgatee.github.io/akuya-knowledge/#BV1etMZzZEqG)：从状态和副作用入手，按章节找到对应的代码。
- [Antler 第 1 周 · 如何找队友](https://steinsgatee.github.io/akuya-knowledge/#BV1FiqXYSE8F)：沿着「Antler 创业九周」可以按周读完九次复盘。

树上有六个主题、25 个问题，另有六条从头读到尾的学习路线：

| 路线 | 篇数 |
| --- | ---: |
| [搭一个能办事的 Agent](https://steinsgatee.github.io/akuya-knowledge/#paths/1) | 13 |
| [从空白项目到全栈上线](https://steinsgatee.github.io/akuya-knowledge/#paths/2) | 10 |
| [读懂并选用大模型](https://steinsgatee.github.io/akuya-knowledge/#paths/3) | 8 |
| [把 AI 做成可用的产品](https://steinsgatee.github.io/akuya-knowledge/#paths/4) | 10 |
| [Antler 创业九周](https://steinsgatee.github.io/akuya-knowledge/#paths/5) | 9 |
| [从数据科学走向创业](https://steinsgatee.github.io/akuya-knowledge/#paths/6) | 10 |

## 动手实操

23 道题都先去真实的工具里试一次，再回来选答案。前 13 题跟着第一条路线走，后 10 题练记忆、协作和结果核对。

- [核对真实交易](https://steinsgatee.github.io/akuya-knowledge/#agent-labs/BV1WoeozgEyn)：同一天售出和冲销各 80,995 件，能据此判断退款到账吗？
- [合并两份对不上的记录](https://steinsgatee.github.io/akuya-knowledge/#agent-labs/BV1M3ZnBUEMA)：一个角色查到 1,284 单，另一个查到 1,248 单，怎样保留核对依据？
- [算一算换模型的成本](https://steinsgatee.github.io/akuya-knowledge/#agent-labs/BV1Y52nzjEFr)：对照四个模型的实测，区分选错工具和人工返工。

题目由 Akuya 补充，和原视频无关。交易案例用的是 [Shelf Pilot 清洗过的历史数据](https://github.com/SteinsGatee/shelf-pilot/blob/main/DATA.md)，原始数据来自 Chen, D. (2015). [Online Retail](https://doi.org/10.24432/C5BW33). UCI Machine Learning Repository. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。案例中的商品指标经过筛选和汇总。

## 怎么用

| 操作 | 按键 |
| --- | --- |
| 搜索 | `/`、`⌘ K` 或 `Ctrl K`，工具名、章节、BV 号都能搜 |
| 上一篇、下一篇 | `←` `→` |
| 回到来处 | `Esc` |

每个主题、每篇笔记、每次搜索都有自己的网址，可以直接分享。收藏、阅读进度和答题结果只保存在当前浏览器，不用登录。

## 关于内容

截至 2026 年 12 月 29 日，按作者投稿页公开可见的视频编号去重，共 100 条单 P 视频，合计 38 小时 31 分 46 秒。整理出 351 个要点，56 篇带有 774 个章节或片段定位。

这是非官方学习笔记，依据作者公开的视频简介、章节和部分原片的画面与口述整理。分类、阅读顺序、举例和练习由本站编辑。英文版由中文笔记翻译而来，原片只有中文。细节请回看原片，视频和原作的权利归原作者所有。站内插图为本项目单独生成。

## 维护

| 文件 | 内容 |
| --- | --- |
| [notes.json](notes.json) | 笔记正文。已有的 `bv` 和 `index` 不要改，其他文件和外部链接都靠它们定位 |
| [en.json](en.json) | 全部英文，按同样的 BV 号对应。改了中文要同步改这里，测试会查漏译 |
| [topics.json](topics.json)、[paths.json](paths.json) | 知识树的 25 个问题，六条路线 |
| [projects.json](projects.json)、[quiz.json](quiz.json) | 实操题和情景题，答案只写在这里 |
| [words.mjs](words.mjs)、[route.mjs](route.mjs) | 两种语言的取词和搜索，网址和返回位置 |

需要 Node.js 22 以上。

```sh
npm ci
npm test
npm run build
python3 -m http.server 8000 --bind 127.0.0.1
```

然后打开 <http://127.0.0.1:8000/>。GitHub Pages 直接读取 main 分支根目录，所以生成的 `site.js` 要和源码一起提交。第三方依赖见 [NOTICE.txt](NOTICE.txt)。
