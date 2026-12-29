# akuya 的知识库

[打开知识树](https://steinsgatee.github.io/akuya-knowledge/)　·　[23 个配套代码项目](https://github.com/SteinsGatee/akuya-code-lab/tree/main/projects)　·　[原作者的 B 站投稿页](https://space.bilibili.com/479332937/upload/video)

这是 akuya 整理的个人知识库，记录 AI、开发、产品和创业实践。第一批笔记来自肖恩君 Sean 从 2019 年 10 月到 2026 年 12 月的 100 期公开视频。每篇中文笔记有一个核心问题、分解要点、动手练习和原片入口。可以搜工具名、正文、章节或 BV 号。

## [Agent 项目实操](https://steinsgatee.github.io/akuya-knowledge/#agent-labs)

前 13 题跟着「搭一个能办事的 Agent」学习路线走，后 10 题继续练习记忆、协作和结果核对。共覆盖 22 篇 Agent 工程笔记和 1 篇模型成本笔记。每题都能打开项目或对应的工具说明，也能回到原笔记。答题结果和阅读进度分别保存在当前浏览器。

- [核对真实交易](https://steinsgatee.github.io/akuya-knowledge/#agent-labs/BV1WoeozgEyn)。同一天售出和冲销各 80,995 件，能据此判断退款到账吗？
- [复核两份不同的周报](https://steinsgatee.github.io/akuya-knowledge/#agent-labs/BV1M3ZnBUEMA)。一份写着 1,284 单，另一份却是 1,248 单，怎样保留核对依据？
- [算一算换模型的成本](https://steinsgatee.github.io/akuya-knowledge/#agent-labs/BV1Y52nzjEFr)。对照四个模型的实测，区分工具选择错误和人工返工。

这些练习由 Akuya 根据配套项目补充，独立于原视频与笔记计数。交易案例采用 [Shelf Pilot 清洗的历史数据](https://github.com/SteinsGatee/shelf-pilot/blob/main/DATA.md)，原始来源为 Chen, D. (2015). [Online Retail](https://doi.org/10.24432/C5BW33). UCI Machine Learning Repository. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。案例中的商品指标已筛选并汇总。

## 从一个问题开始

- [自我进化的 Agent 如何验收改动](https://steinsgatee.github.io/akuya-knowledge/#BV1TSmDzZEBT)　分清记忆、技能、代码和模型，再用八道情景题练习独立评测。
- [换模型后，返工几次会亏？](https://steinsgatee.github.io/akuya-knowledge/#BV1Y52nzjEFr)　拖动返工率，比较两种方案每月的实际花费。
- [用 React 的数据流排查界面错误](https://steinsgatee.github.io/akuya-knowledge/#BV1etMZzZEqG)　从状态和副作用入手，按章节找到对应的代码讲解。
- [Antler 创业第一周](https://steinsgatee.github.io/akuya-knowledge/#BV1FiqXYSE8F)　进入「学习路线」可按周回看九次创业复盘。

## 怎么读

点开知识树上的六个主题，沿着 25 个子主题找到感兴趣的笔记。带有配套代码的笔记会直接打开 akuya-code-lab 中的对应目录。

按 ⌘ K、Ctrl K 或 / 开始搜索，按 Esc 关闭笔记。每篇笔记都有独立链接。收藏、阅读进度和视图偏好保存在当前浏览器。网站使用静态文件，阅读和搜索无需登录。

截至 2026 年 12 月 29 日，按作者投稿页公开可见的视频编号去重，共 100 条单 P 视频，原片合计 38 小时 31 分 46 秒。共整理 351 个要点，56 篇带有 774 个章节或片段定位。分类、阅读顺序、举例和练习由本站编辑整理。

当前收录内容为非官方学习笔记。内容依据作者公开的视频简介、章节及部分原片画面与口述整理。部分英文标题译为中文，补充定位取自对应片段。笔记旨在提炼知识和应用方法，细节请回看原片。视频和原作权利归原作者所有。站内插图为本项目单独生成。

## 维护

修改 `notes.json` 中的笔记，保持已有的 `bv` 和 `index` 不变。知识树的分支在 `topics.json` 中维护。学习路线在 `paths.json` 中引用这些编号。新增内容时同步调整收录数量和时长测试。项目实操在 `projects.json` 中按 BV 号关联，`projects.jsx` 负责答题、复习和笔记跳转。

```sh
npm ci
npm test
npm run build
python3 -m http.server 8000
```

访问 [本地预览](http://localhost:8000/)。GitHub Pages 直接读取 main 分支根目录，请随源码提交生成的 `site.js`。第三方依赖说明见 [NOTICE.txt](./NOTICE.txt)。
