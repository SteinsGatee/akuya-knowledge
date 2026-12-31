[![Akuya's knowledge base](banner.svg)](https://steinsgatee.github.io/akuya-knowledge/?lang=en)

# Akuya's knowledge base

**[中文 README](README.md)**

Each note answers one question and ends with something to try. They are study notes on 100 public videos that Sean (肖恩君) published between October 2019 and December 2026. Every note comes in Chinese and English.

**[Open the tree](https://steinsgatee.github.io/akuya-knowledge/?lang=en)** · [23 hands-on agent labs](https://steinsgatee.github.io/akuya-knowledge/?lang=en#agent-labs) · [23 matching code projects](https://github.com/SteinsGatee/akuya-code-lab/tree/main/projects) · [The original videos, in Chinese](https://space.bilibili.com/479332937/upload/video)

[![The front page. A tree grows from an open book, and its six crowns are the six subjects.](preview-en.png)](https://steinsgatee.github.io/akuya-knowledge/?lang=en)

## Start with a question

- [How a self-improving agent should have its changes checked](https://steinsgatee.github.io/akuya-knowledge/?lang=en#BV1TSmDzZEBT): tell memory, skills, code and weights apart, then work through eight situations.
- [After a model switch, how much rework wipes out the savings?](https://steinsgatee.github.io/akuya-knowledge/?lang=en#BV1Y52nzjEFr) Drag the rework rate and compare what two models cost each month.
- [Finding interface bugs by following React’s data flow](https://steinsgatee.github.io/akuya-knowledge/?lang=en#BV1etMZzZEqG): start from state and effects, then jump to the matching code.
- [Antler week 1 · How to find teammates](https://steinsgatee.github.io/akuya-knowledge/?lang=en#BV1FiqXYSE8F): the first of nine weekly reviews from a startup programme.

The tree has six subjects and 25 questions. Six paths run from start to finish:

| Path | Notes |
| --- | ---: |
| [Build an agent that gets things done](https://steinsgatee.github.io/akuya-knowledge/?lang=en#paths/1) | 13 |
| [From empty project to live full-stack app](https://steinsgatee.github.io/akuya-knowledge/?lang=en#paths/2) | 10 |
| [Understand and choose language models](https://steinsgatee.github.io/akuya-knowledge/?lang=en#paths/3) | 8 |
| [Turn AI into a product people use](https://steinsgatee.github.io/akuya-knowledge/?lang=en#paths/4) | 10 |
| [Nine weeks of building at Antler](https://steinsgatee.github.io/akuya-knowledge/?lang=en#paths/5) | 9 |
| [From data science to a startup](https://steinsgatee.github.io/akuya-knowledge/?lang=en#paths/6) | 10 |

## Hands-on labs

Each of the 23 exercises sends you to a real tool first, then asks what you found. The first 13 follow the first path. The other 10 practise memory, teamwork and checking results.

- [Check a real transaction](https://steinsgatee.github.io/akuya-knowledge/?lang=en#agent-labs/BV1WoeozgEyn): 80,995 units were sold and reversed on the same day. Does that prove the refund arrived?
- [Combine two records that disagree](https://steinsgatee.github.io/akuya-knowledge/?lang=en#agent-labs/BV1M3ZnBUEMA): one role found 1,284 orders, the other 1,248. What do you keep so that somebody can check?
- [Work out the cost of a model switch](https://steinsgatee.github.io/akuya-knowledge/?lang=en#agent-labs/BV1Y52nzjEFr): compare four measured models, and tell a wrong tool call from rework by hand.

Akuya wrote the exercises, and they are not part of the original videos. The transactions come from [historical data cleaned for Shelf Pilot](https://github.com/SteinsGatee/shelf-pilot/blob/main/DATA.md), based on Chen, D. (2015). [Online Retail](https://doi.org/10.24432/C5BW33). UCI Machine Learning Repository. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The product figures in the exercises are filtered and summarised.

## Using the site

| To | Press |
| --- | --- |
| Search by tool name, chapter or BV number | `/`, `⌘ K` or `Ctrl K` |
| Read the previous or next note | `←` `→` |
| Go back to where you came from | `Esc` |

Every subject, note and search has its own address, so you can share it. Saved notes, reading progress and answers stay in your browser, and there is no login.

## About the content

On 29 December 2026 the author's page listed 100 single-part videos, 38 hours, 31 minutes and 46 seconds in all. The notes hold 351 key points, and 56 of them link to 774 chapters or moments in the videos.

These are unofficial study notes, based on the public descriptions, the chapters, and what is shown and said in parts of the videos. The grouping, reading order, examples and exercises are editorial. The English text is translated from the Chinese notes, and the videos are in Chinese only. For details, watch the original. The videos and the original work belong to their author. The drawings were generated for this project.

## Maintaining it

| File | What it holds |
| --- | --- |
| [notes.json](notes.json) | The notes. Never change an existing `bv` or `index`: other files and outside links depend on them |
| [en.json](en.json) | All of the English, under the same BV numbers. When the Chinese changes, change this too. The tests look for gaps |
| [topics.json](topics.json), [paths.json](paths.json) | The 25 questions of the tree and the six paths |
| [projects.json](projects.json), [quiz.json](quiz.json) | The exercises. Correct answers are kept only here |
| [words.mjs](words.mjs), [route.mjs](route.mjs) | Text in two languages and search. Addresses and the way back |

You need Node.js 22 or later.

```sh
npm ci
npm test
npm run build
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8000/>. GitHub Pages serves the root of the main branch, so commit the generated `site.js` together with the source. Third-party notices are in [NOTICE.txt](NOTICE.txt).
