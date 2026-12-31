import React, { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Bot, CheckCircle2, Link2, List, NotebookPen, Play } from 'lucide-react'
import {
  L,
  clock,
  day,
  groupName,
  groupOf,
  labByBV,
  labText,
  minutes,
  noteLang,
  notes,
  pathText,
  paths,
  quizSize,
  quizText,
  read,
  repoName,
  tool,
  topicOf,
  topicText,
  topics,
  two
} from './words.mjs'
import { go, search } from './route.mjs'
import { monthlyCost } from './cost.mjs'
import { Cover, Go, Out, Save } from './parts.jsx'

const site = 'https://steinsgatee.github.io/akuya-knowledge/'
const lab = 'https://github.com/SteinsGatee/akuya-code-lab/tree/main/projects/'
const video = (n, t = 0) => 'https://www.bilibili.com/video/' + n.bv + '/' + (t ? '?t=' + t : '')

function Cost() {
  const [rate, setRate] = useState(12.5)
  const { next, savings } = monthlyCost(rate)
  const money = '$' + Math.abs(savings).toLocaleString('en-US')
  return (
    <section className="exercise">
      <h2>{L('试算：每月一万单', 'Try it: ten thousand orders a month')}</h2>
      <p>
        {L(
          '原方案每单 0.5 美元，返工率 5%，每月 $7,000。换成每单 0.2 美元的模型，每次人工返工仍花 4 美元。',
          'The current model costs $0.50 an order and 5% of orders need rework, $7,000 a month. The new one costs $0.20 an order. Each rework by hand still costs $4.'
        )}
      </p>
      <label htmlFor="rework">
        {L('新模型的返工率', 'Rework rate with the new model')} <strong>{rate}%</strong>
      </label>
      <input
        id="rework"
        type="range"
        value={rate}
        min="0"
        max="25"
        step="0.5"
        style={{ '--fill': rate * 4 + '%' }}
        onChange={e => setRate(+e.target.value)}
      />
      <p role="status">
        {L('新模型每月 ', 'The new model costs ')}
        <b>${next.toLocaleString('en-US')}</b>
        {L('，', ' a month, ')}
        {savings === 0
          ? L('和原方案打平。', 'the same as now.')
          : savings > 0
            ? L('省 ' + money + '。', money + ' less than now.')
            : L('多花 ' + money + '。', money + ' more than now.')}
      </p>
    </section>
  )
}
function Quiz({ n }) {
  const [i, setI] = useState(0)
  const [picked, pick] = useState(null)
  const q = quizText(i)
  return (
    <section className="exercise">
      <h2>
        {L('情景练习', 'What would you do?')} <small>{i + 1} / {quizSize}</small>
      </h2>
      <p>{q.question}</p>
      <div className="options" role="group" aria-label={q.question}>
        {q.options.map((s, j) => (
          <button
            key={i + '-' + j}
            className={picked === null ? '' : j === q.answer ? 'yes' : picked === j ? 'no' : ''}
            onClick={() => pick(j)}
            disabled={picked !== null}
          >
            <span>{'ABC'[j]}</span>
            {s}
          </button>
        ))}
      </div>
      <div role="status">
        {picked !== null && (
          <div className="answer">
            <strong>
              {picked === q.answer ? L('答对了', 'Correct') : L('答案是 ', 'The answer is ') + 'ABC'[q.answer]}
            </strong>
            <p>{q.explanation}</p>
          </div>
        )}
      </div>
      {picked !== null && (
        <div className="after">
          <Out href={video(n, q.at)}>
            <Play size={15} /> {L('回看原片 ', 'Watch from ') + clock(q.at)}
          </Out>
          <button
            onClick={() => {
              pick(null)
              setI((i + 1) % quizSize)
            }}
          >
            {i === quizSize - 1 ? L('再练一轮', 'Start again') : L('下一题', 'Next')} <ArrowRight size={16} />
          </button>
        </div>
      )}
    </section>
  )
}
/** The note as a page of its own: its neighbours on the left, the note, and the video on the right. */
export function Reader({ n, done, mark, ...save }) {
  const [copied, setCopied] = useState(false)
  const t = read(n)
  const from = history.state?.from ?? ''
  const topic = topicOf.get(n.index)
  const path = paths.find(p => p.to === from && p.ids.includes(n.index))
  const list = (path ?? topic).ids.map(id => notes[id])
  const at = list.indexOf(n)
  const state = from ? { from } : null
  const back = path
    ? { to: path.to, name: pathText(path).name }
    : from.startsWith('agent-labs')
      ? { to: from, name: L('回到实操题', 'Back to the exercise') }
      : from.startsWith('notes')
        ? { to: from, name: from === 'notes' ? L('回到全部笔记', 'Back to all notes') : L('回到搜索结果', 'Back to the search') }
        : from === 'saved'
          ? { to: from, name: L('回到我的收藏', 'Back to saved notes') }
          : { to: topic.to, name: groupName(topic.group) + L('：', ': ') + topicText(topic).title }
  const leave = () => (from ? history.back() : go(back.to))
  const practice = labByBV.get(n.bv)
  const ready = done.includes(n.bv)
  const later = topics[(topics.indexOf(topic) + 1) % topics.length]
  const related = notes
    .filter(o => !list.includes(o) && o.group === n.group)
    .map(o => [o, o.tags.filter(x => n.tags.includes(x)).length])
    .filter(([, same]) => same)
    .sort((a, b) => b[1] - a[1] || Math.abs(a[0].index - n.index) - Math.abs(b[0].index - n.index))
    .slice(0, 3)
  useEffect(() => {
    setCopied(false)
    const key = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return
      if (e.key === 'Escape') leave()
      const near = e.key === 'ArrowLeft' ? list[at - 1] : e.key === 'ArrowRight' ? list[at + 1] : null
      if (near) go(near.bv, state, { replace: true })
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [n])
  async function copy() {
    const url = site + L('', '?lang=en') + '#' + n.bv
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      prompt(L('复制这个链接', 'Copy this link'), url)
    }
  }
  return (
    <div className={'reader ' + groupOf(n).slug}>
      <a
        className="back"
        href={'#' + back.to}
        onClick={e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return
          e.preventDefault()
          leave()
        }}
      >
        <ArrowLeft size={17} /> {back.name}
      </a>
      <nav className="rail" aria-label={L('同组笔记', 'Notes in this set')}>
        <h2>{path ? pathText(path).name : topicText(topic).title}</h2>
        <ol>
          {list.map((o, i) => (
            <li key={o.bv}>
              <Go to={o.bv} state={state} replace aria-current={o === n ? 'page' : undefined}>
                <i>{done.includes(o.bv) ? <CheckCircle2 size={16} aria-label={L('已读', 'Read')} /> : i + 1}</i>
                {read(o).title}
              </Go>
            </li>
          ))}
        </ol>
      </nav>
      <article>
        <p className="meta">
          <Go to={'topics/' + groupOf(n).slug} className={'label ' + groupOf(n).slug}>
            {groupName(groupOf(n))}
          </Go>
          <span>{L(minutes(t) + ' 分钟读完', minutes(t) + ' min read')}</span>
          <time dateTime={n.day}>{day(n)}</time>
        </p>
        <h1 tabIndex={-1} lang={noteLang()}>
          {t.title}
        </h1>
        <p className="lead" lang={noteLang()}>
          {t.lead}
        </p>
        <div className="body" lang={noteLang()}>
          {t.points.map(([head, body], i) => (
            <section key={i}>
              <h2>
                <i>{i + 1}</i>
                {head}
              </h2>
              <p>{body}</p>
            </section>
          ))}
        </div>
        {n.index === 0 && <Cost />}
        {n.index === 1 && <Quiz n={n} />}
        <section className="practice">
          <h2>
            <NotebookPen size={20} />
            {L('动手练习', 'Try it yourself')}
          </h2>
          <p lang={noteLang()}>{t.practice}</p>
          {practice && (
            <Go to={'agent-labs/' + n.bv} className="to-lab">
              <Bot size={24} />
              <span>
                <b>{L('在 ', 'Exercise in ') + tool(practice.tool).name + L(' 里试一次', '')}</b>
                {labText(practice).question}
              </span>
              <ArrowRight size={18} />
            </Go>
          )}
        </section>
        <div className="acts">
          <button className={ready ? 'ready' : 'main'} aria-pressed={ready} onClick={() => mark(n.bv)}>
            <CheckCircle2 size={18} />
            {ready ? L('已读，点击撤销', 'Read. Click to undo') : L('标记为已读', 'Mark as read')}
          </button>
          <Save n={n} words {...save} />
          <button onClick={copy}>
            <Link2 size={18} />
            <span role="status">{copied ? L('已复制', 'Copied') : L('复制链接', 'Copy link')}</span>
          </button>
        </div>
        <nav className="turn" aria-label={L('上一篇和下一篇', 'Previous and next')}>
          {at > 0 && (
            <Go to={list[at - 1].bv} state={state} replace className="previous">
              <small>{L('上一篇', 'Previous')}</small>
              {read(list[at - 1]).title}
            </Go>
          )}
          {at < list.length - 1 ? (
            <Go to={list[at + 1].bv} state={state} replace className="next">
              <small>{L('下一篇', 'Next')}</small>
              {read(list[at + 1]).title}
            </Go>
          ) : (
            <Go to={path ? path.to : later.to} className="next">
              <small>{path ? L('这条路线读完了', 'End of the path') : L('下一个问题', 'Next question')}</small>
              {path ? L('回到路线', 'Back to the path') : topicText(later).question}
            </Go>
          )}
        </nav>
      </article>
      <aside>
        <Cover art={n.art} />
        <section>
          <h2>{L('原视频', 'Original video')}</h2>
          <p className="source">
            <Out href={video(n)} lang="zh-CN">
              {n.source}
            </Out>
          </p>
          <p>
            {L(n.author + '，' + clock(n.duration), 'By ' + n.author + ', ' + clock(n.duration) + ', in Chinese')}
          </p>
        </section>
        {n.chapters.length > 0 && (
          <details open={n.chapters.length <= 12}>
            <summary>
              <List size={17} /> {L('原片章节', 'Chapters')} <small>{n.chapters.length}</small>
            </summary>
            <ol className="chapters" lang="zh-CN">
              {n.chapters.map(([s, label]) => (
                <li key={s}>
                  <a href={video(n, s)} target="_blank" rel="noopener noreferrer">
                    <time>{clock(s)}</time>
                    {label}
                  </a>
                </li>
              ))}
            </ol>
          </details>
        )}
        {n.links.length > 0 && (
          <section>
            <h2>{L('配套代码', 'Matching code')}</h2>
            {n.links.map(href => (
              <p key={href}>
                <Out href={lab + repoName(href)}>{repoName(href)}</Out>
              </p>
            ))}
          </section>
        )}
        <section>
          <h2>{L('标签', 'Tags')}</h2>
          <p className="tags">
            {t.tags.map(tag => (
              <Go key={tag} to={search(tag)}>
                {tag}
              </Go>
            ))}
          </p>
        </section>
        {related.length > 0 && (
          <section>
            <h2>{L('相关笔记', 'Related notes')}</h2>
            {related.map(([o]) => (
              <p key={o.bv}>
                <Go to={o.bv}>{read(o).title}</Go>
              </p>
            ))}
          </section>
        )}
      </aside>
    </div>
  )
}
