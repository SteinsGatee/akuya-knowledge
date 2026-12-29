import { monthlyCost } from './cost.mjs'
import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import {
  Search,
  Bookmark,
  Route,
  Boxes,
  Bot,
  BrainCircuit,
  CodeXml,
  Mic,
  Sprout,
  Leaf,
  LibraryBig,
  TreeDeciduous,
  ArrowUpRight,
  List,
  LayoutGrid,
  X,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Shuffle,
  CheckCircle2,
  Circle,
  TvMinimalPlay,
  NotebookPen,
  ArrowUp,
  ArrowDownUp,
  Link2,
  Play,
  ChevronRight
} from 'lucide-react'
import notes from './notes.json'
import taxonomy from './topics.json'
import paths from './paths.json'
import questions from './quiz.json'
import { ProjectPractice, projectByBV, projectItems, readPracticeHash } from './projects.jsx'

const git = 'https://github.com/SteinsGatee/akuya-knowledge'
const source = (n, t = 0) => 'https://www.bilibili.com/video/' + n.bv + '/' + (t ? '?t=' + t : '')
const groups = ['全部', 'Agent 工程', '大模型', '全栈开发', '产品实战', '创业与成长', '人物访谈']
const format = t =>
  [...(t >= 3600 ? [Math.floor(t / 3600)] : []), Math.floor(t / 60) % 60, t % 60]
    .map(x => String(x).padStart(2, '0'))
    .join(':')
const pointCount = notes.reduce((a, n) => a + n.points.length, 0)
const byBV = new Map(notes.map(n => [n.bv, n]))
const flat = s =>
  s
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[\s-]/g, '')
const terms = new Map(
  notes.map(n => [
    n.bv,
    flat(
      [
        n.author,
        n.title,
        n.bv,
        n.source,
        n.group,
        ...n.tags,
        ...n.links,
        n.lead,
        ...n.points.flat(),
        n.practice,
        projectByBV.get(n.bv)?.toolName || '',
        projectByBV.get(n.bv)?.question || '',
        ...n.chapters.flat()
      ].join(' ')
    )
  ])
)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const scrollTop = () => window.scrollTo({ top: 0, behavior: 'instant' })
function useLocal(key, initial) {
  const [value, set] = useState(
    () => JSON.parse(localStorage.getItem('akuya:' + key) ?? 'null') ?? initial
  )
  useEffect(() => localStorage.setItem('akuya:' + key, JSON.stringify(value)), [value])
  return [value, set]
}
function External({ href, children, ...props }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  )
}
function Github() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.11.79-.25.79-.56v-2.16c-3.23.7-3.91-1.36-3.91-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.06-.72.08-.71.08-.71 1.16.08 1.78 1.2 1.78 1.2 1.03 1.77 2.71 1.26 3.37.96.11-.75.41-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.46-2.31 1.2-3.12-.12-.3-.52-1.48.12-3.08 0 0 .98-.31 3.2 1.19a11.1 11.1 0 0 1 5.82 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.78.12 3.08.75.81 1.2 1.85 1.2 3.12 0 4.46-2.72 5.44-5.31 5.73.42.36.79 1.07.79 2.16v3.17c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .7Z" />
    </svg>
  )
}
function Header({ tab, go, saved, open }) {
  return (
    <header>
      <div className="shell head">
        <button className="wordmark" onClick={() => go(0)}>
          <img alt="" src="./mark.svg" />
          akuya
        </button>
        <nav aria-label="主导航">
          {[TreeDeciduous, Route, Bookmark].map((Icon, i) => (
            <button key={i} aria-current={tab === i ? 'page' : undefined} onClick={() => go(i)}>
              <Icon size={17} />
              {['知识树', '学习路线', '我的收藏'][i]}
              {i === 2 && saved > 0 && <small>{saved}</small>}
            </button>
          ))}
        </nav>
        <div className="links">
          <button
            className="random"
            onClick={e => open(e, notes[Math.floor(Math.random() * notes.length)])}
          >
            <Shuffle size={17} /> 随机读一篇
          </button>
          <b />
          <External aria-label="GitHub 仓库" href={git}>
            <Github />
          </External>
        </div>
      </div>
    </header>
  )
}
function SearchBar({ value, onChange, input }) {
  return (
    <div className="search">
      <Search size={21} />
      <input
        ref={input}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Escape') {
            onChange('')
            input.current.blur()
          }
        }}
        placeholder="搜索笔记、知识点或工具…"
        aria-label="搜索笔记、知识点或工具"
      />
      {value ? (
        <button
          aria-label="清空搜索"
          onClick={() => {
            onChange('')
            input.current.focus()
          }}
        >
          <X size={18} />
        </button>
      ) : (
        <kbd>{/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd>
      )}
    </div>
  )
}
const lab = 'https://github.com/SteinsGatee/akuya-code-lab'
const branches = [
  ['产品实战', Boxes, 31.9, 12.6, '#ff9858'],
  ['Agent 工程', Bot, 68.1, 12.6, '#c69be4'],
  ['大模型', BrainCircuit, 14.5, 33.3, '#87cea2'],
  ['全栈开发', CodeXml, 85.5, 33.3, '#82c9f0'],
  ['人物访谈', Mic, 17.3, 55.8, '#ffcd54'],
  ['创业与成长', Sprout, 82.7, 55.8, '#ff9a97']
]
function TreeHome({ choose, done, showCatalog }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!motion.matches)
      gsap.fromTo(
        ref.current.querySelectorAll('.bough-inner'),
        { y: 9, scale: 0.94 },
        { y: 0, scale: 1, stagger: 0.04, duration: 0.34, ease: 'back.out(1.9)' }
      )
  }, [])
  return (
    <section className="grove" ref={ref} aria-label="知识树">
      <div className="knowledge-tree">
        <img src="tree.webp" alt="一本打开的书上长出六枝彩色的知识树" fetchPriority="high" />
        {branches.map(([g, Icon, x, y, color]) => {
          const group = notes.filter(n => n.group === g),
            read = group.filter(n => done.includes(n.bv)).length
          return (
            <button
              key={g}
              className="bough"
              style={{ '--x': x + '%', '--y': y + '%', '--paint': color }}
              onClick={() => choose(g)}
            >
              <span className="bough-inner">
                <i>
                  <Icon size={21} />
                </i>
                <span>
                  <b>{g}</b>
                  <small>
                    {read ? read + ' / ' : ''}
                    {group.length} 篇{read ? '已学' : '笔记'}
                  </small>
                </span>
                <ChevronRight size={16} />
              </span>
            </button>
          )
        })}
      </div>
      <div className="grove-bottom">
        <span>
          <Sprout size={18} />
          已学 {done.length} / {notes.length} 篇
        </span>
        <a className="lab-shortcut" href="#agent-labs">
          <Bot size={18} />Agent 实操 <ArrowRight size={15} />
        </a>
        <button onClick={showCatalog}>
          <LibraryBig size={17} />
          全部笔记
          <ArrowRight size={15} />
        </button>
      </div>
    </section>
  )
}
function Branch({ name, back, open, done, saved, toggle }) {
  const [part, setPart] = useState(0)
  const [, Icon, , , paint] = branches.find(([group]) => group === name)
  const topics = taxonomy[name]
  const topic = topics[part]
  const list = topic.ids.map(id => notes.find(n => n.index === id))
  return (
    <section className="branch-view" style={{ '--paint': paint }}>
      <button className="tree-back" onClick={back}>
        <ArrowLeft size={16} />
        返回知识树
      </button>
      <div className="map-body">
        <div className="branch-chooser">
          <div className="branch-name">
            <i>
              <Icon size={27} />
            </i>
            <h2>{name}</h2>
          </div>
          <div className="twigs">
            {topics.map((t, j) => (
              <button key={t.title} className="twig" aria-pressed={j === part} onClick={() => setPart(j)}>
                <Leaf size={17} />
                {t.title}
                <small>{t.ids.length}</small>
              </button>
            ))}
          </div>
        </div>
        <div className="leaf-view" key={part}>
          <p className="prompt">{topic.question}</p>
          <div className="leaves">
            {list.map(n => (
              <div className="leaf-pair" key={n.bv}>
                <a href={'#' + n.bv} onClick={e => open(e, n)} className="note-leaf">
                  <Cover art={n.art} />
                  <span>
                    <b>{n.title}</b>
                    <small>
                      {n.tags.slice(0, 2).join(' · ')}　{format(n.duration)}
                    </small>
                  </span>
                  {done.includes(n.bv) && <CheckCircle2 size={17} className="green" />}
                </a>
                <Save n={n} saved={saved} toggle={toggle} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
function Intro({ showTree, ...props }) {
  return (
    <section className="tree-intro">
      <div>
        <h1>
          <strong>akuya</strong> 的
          <span>
            知识库
            <svg aria-hidden="true" viewBox="0 0 194 14" preserveAspectRatio="none">
              <path
                d="M4 11Q80 -1 190 7Q103 4 42 12"
                fill="none"
                stroke="#ff8128"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </h1>
        <div className="tree-caption">
          {showTree ? '点开树枝，探索 ' : ''}
          <b>{notes.length}</b> 篇笔记<span>·</span>
          <b>{pointCount}</b> 个知识点
        </div>
      </div>
      <SearchBar {...props} />
    </section>
  )
}
function Cover({ art }) {
  return (
    <div
      className="cover"
      aria-hidden="true"
      style={{ '--x': ((art % 4) * 100) / 3 + '%', '--y': (Math.floor(art / 4) * 100) / 3 + '%' }}
    />
  )
}
function Label({ n }) {
  return <span className={'label c' + groups.indexOf(n.group)}>{n.group}</span>
}
// React Bits ClickSpark, reduced to the radial strokes used by the bookmark.
function burst(button) {
  if (motion.matches) return
  const rect = button.getBoundingClientRect(),
    canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  Object.assign(canvas.style, {
    position: 'fixed',
    left: rect.x + rect.width / 2 - 32 + 'px',
    top: rect.y + rect.height / 2 - 32 + 'px',
    width: '64px',
    height: '64px',
    pointerEvents: 'none',
    zIndex: 10
  })
  document.body.append(canvas)
  const ctx = canvas.getContext('2d'),
    start = performance.now()
  ctx.strokeStyle = '#ff7817'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  function frame(now) {
    const t = Math.min(1, (now - start) / 360),
      f = 1 - Math.pow(1 - t, 3),
      r = 19 + 34 * f
    ctx.clearRect(0, 0, 128, 128)
    for (let i = 0; i < 8; i++) {
      const x = Math.cos((i * Math.PI) / 4),
        y = Math.sin((i * Math.PI) / 4)
      ctx.beginPath()
      ctx.moveTo(64 + x * r, 64 + y * r)
      ctx.lineTo(64 + x * (r + 13 * (1 - t)), 64 + y * (r + 13 * (1 - t)))
      ctx.globalAlpha = 1 - t
      ctx.stroke()
    }
    if (t < 1) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}
function Save({ n, saved, toggle, text = false }) {
  const yes = saved.includes(n.bv)
  return (
    <button
      className={'save' + (yes ? ' yes' : '') + (text ? ' text' : '')}
      aria-label={(yes ? '取消收藏' : '收藏') + n.title}
      aria-pressed={yes}
      title={yes ? '取消收藏' : '收藏笔记'}
      onClick={e => {
        if (!yes && !text) burst(e.currentTarget)
        toggle(n.bv)
      }}
    >
      <Bookmark size={18} fill={yes ? 'currentColor' : 'none'} />
      {text && (yes ? '已收藏' : '收藏')}
    </button>
  )
}
function Card({ n, open, done, ...s }) {
  return (
    <article className="card">
      <div className="poster">
        <Cover art={n.art} />
        <span className="time">{format(n.duration)}</span>
      </div>
      <div className="info">
        <div className="meta">
          <Label n={n} />
          <time>{n.day.replaceAll('-', '.')}</time>
          {done.includes(n.bv) && <CheckCircle2 aria-label="已学完" size={15} />}
        </div>
        <h3>
          <a href={'#' + n.bv} onClick={e => open(e, n)}>
            {n.title}
          </a>
        </h3>
        <p>{n.lead}</p>
      </div>
      <Save n={n} {...s} />
    </article>
  )
}
function Routes({ open, done, solved }) {
  return (
    <>
      <div className="pageTitle">
        <h1>学习路线</h1>
        <p>选一个目标，按顺序读笔记、做练习。每篇末尾都能标记进度。</p>
      </div>
      <a className="lab-invite" href="#agent-labs">
        <Bot size={26} />
        <div><strong>Agent 项目实操</strong><p>读完笔记，试一次真实工具。答对 {solved} / {projectItems.length} 题</p></div>
        <ArrowRight size={18} />
      </a>
      <div className="routes">
        {paths.map((path, i) => {
          const list = path.ids.map(id => notes.find(n => n.index === id)).filter(Boolean)
          const count = list.filter(n => done.includes(n.bv)).length
          return (
            <details key={path.name} open={i === 0}>
              <summary>
                <Cover art={path.art} />
                <div className="routeHead">
                  <h2>{path.name}</h2>
                  <p>{path.goal}</p>
                  <div className="progress">
                    <progress value={count} max={list.length} />
                    {count} / {list.length} 篇
                  </div>
                </div>
                <ChevronDown />
              </summary>
              <ol>
                {list.map((n, j) => (
                  <li key={n.bv}>
                    <a href={'#' + n.bv} onClick={e => open(e, n)}>
                      <span>{String(j + 1).padStart(2, '0')}</span>
                      {done.includes(n.bv) ? (
                        <CheckCircle2 className="green" size={17} />
                      ) : (
                        <Circle size={16} />
                      )}
                      {n.title}
                      <ChevronRight size={16} />
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          )
        })}
      </div>
    </>
  )
}
function Cost() {
  const [rate, set] = useState(12.5)
  const { next, savings: diff } = monthlyCost(rate)
  return (
    <section className="exercise">
      <h3>试算一下 · 每月一万单</h3>
      <p>原方案每单 0.5 美元，返工率 5%。换成每单 0.2 美元的模型，每次人工返工仍花 4 美元。</p>
      <label>
        新版返工率 <strong>{rate}%</strong>
        <input
          type="range"
          value={rate}
          min="0"
          max="25"
          step="0.5"
          onChange={e => set(+e.target.value)}
        />
      </label>
      <div aria-live="polite">
        新方案每月共 <b>{next}</b> 美元，
        {diff === 0 ? '与原方案打平。' : (diff > 0 ? '省下 ' : '多花 ') + Math.abs(diff) + ' 美元。'}
      </div>
    </section>
  )
}
function Quiz({ n }) {
  const [index, setIndex] = useState(0),
    [picked, setPicked] = useState(null)
  const q = questions[index]
  return (
    <section className="exercise">
      <h3>
        情景练习 · {index + 1} / {questions.length}
      </h3>
      <p>{q.question}</p>
      {q.options.map((s, i) => (
        <button
          key={i}
          className={
            'answer ' + (picked === null ? '' : i === q.answer ? 'right' : picked === i ? 'wrong' : '')
          }
          onClick={() => setPicked(i)}
          disabled={picked !== null}
        >
          {'ABC'[i]}　{s}
        </button>
      ))}
      {picked !== null && (
        <div className="feedback" role="status">
          <b>{q.answer === picked ? '答对了。' : '答案是 ' + 'ABC'[q.answer] + '。'}</b>
          {q.explanation}
          <div>
            <External href={source(n, q.at)}>
              <Play size={14} />
              {format(q.at)} 回看
            </External>
            <button
              onClick={() => {
                setPicked(null)
                setIndex((index + 1) % questions.length)
              }}
            >
              {index === questions.length - 1 ? '再练一轮' : '下一题'} <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
function Reader({ n, close, open, done, mark, ...s }) {
  const ref = useRef(null),
    [copied, setCopied] = useState(false)
  useEffect(() => {
    const d = ref.current
    const previousTitle = document.title
    d.showModal()
    document.body.style.overflow = 'hidden'
    document.title = n.title + ' · akuya 的知识库'
    if (!motion.matches) gsap.fromTo(d, { y: 12 }, { y: 0, duration: 0.23 })
    return () => {
      d.close()
      document.body.style.overflow = ''
      document.title = previousTitle
    }
  }, [n])
  const ready = done.includes(n.bv)
  const project = projectByBV.get(n.bv)
  const related = notes
    .filter(t => t.bv !== n.bv && t.group === n.group)
    .sort(
      (a, b) =>
        b.tags.filter(x => n.tags.includes(x)).length - a.tags.filter(x => n.tags.includes(x)).length ||
        Math.abs(a.index - n.index) - Math.abs(b.index - n.index)
    )
    .slice(0, 3)
  return (
    <dialog
      ref={ref}
      aria-labelledby="reader-title"
      onCancel={e => {
        e.preventDefault()
        close()
      }}
      onClick={e => {
        if (e.target === ref.current) close()
      }}
      data-lenis-prevent=""
    >
      <div className="reader">
        <div className="readerBar">
          <button onClick={close} aria-label="返回笔记列表">
            <ArrowLeft size={18} /> 返回
          </button>
          <div />
          <button
            onClick={async () => {
              await navigator.clipboard.writeText('https://steinsgatee.github.io/akuya-knowledge/#' + n.bv)
              setCopied(true)
              setTimeout(() => setCopied(false), 1700)
            }}
            aria-label="复制笔记链接"
          >
            <Link2 size={17} />
            {copied ? '已复制' : '复制链接'}
          </button>
          <Save n={n} text {...s} />
          <button className="close" aria-label="关闭" onClick={close}>
            <X size={20} />
          </button>
        </div>
        <div className="reading">
          <div className="meta">
            <Label n={n} />
            <time>{n.day}</time>
            <span>原片 {format(n.duration)}</span>
            {project && <a className="lab-note-jump" href={'#agent-labs/' + n.bv}>
              项目实操 <ArrowRight size={14} />
            </a>}
          </div>
          <h1 id="reader-title">{n.title}</h1>
          <p className="lead">{n.lead}</p>
          <div className="origin">
            <External href={source(n)}>
              <TvMinimalPlay size={19} />
              原视频 · {n.author} <ArrowUpRight size={15} />
            </External>
            <p>{n.source}</p>
          </div>
          {n.chapters.length > 0 && (
            <details className="toc">
              <summary>
                <List size={19} /> 原片章节 · {n.chapters.length}
                <ChevronDown size={18} />
              </summary>
              {n.chapters.map(([t, label]) => (
                <External key={t} href={source(n, t)}>
                  <time>{format(t)}</time>
                  {label}
                  <ArrowUpRight size={15} />
                </External>
              ))}
            </details>
          )}
          {n.points.map(([h, body], i) => (
            <section key={h}>
              <h2>
                <small>{String(i + 1).padStart(2, '0')}</small>
                {h}
              </h2>
              <p>{body}</p>
            </section>
          ))}
          {n.index === 0 && <Cost />}
          {n.index === 1 && <Quiz n={n} />}
          <section className="practice">
            <h3>
              <NotebookPen size={19} />
              动手练习
            </h3>
            <p>{n.practice}</p>
          </section>
          {project && (
            <a className="lab-invite" href={'#agent-labs/' + n.bv}>
              <Bot size={23} />
              <div><strong>Akuya 实操 · {project.toolName}</strong><p>{project.question}</p></div>
              <ArrowRight size={18} />
            </a>
          )}
          {n.links.length > 0 && (
            <div className="repos">
              <h3>akuya 的配套代码</h3>
              {n.links.map(href => (
                <External key={href} href={lab + '/tree/main/projects/' + href.split('/').at(-1)}>
                  <Github />
                  {href.split('/').at(-1)}
                  <ArrowUpRight size={15} />
                </External>
              ))}
            </div>
          )}
          <div className="tags">
            {n.tags.map(tag => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
          <button
            className={'readDone' + (ready ? ' complete' : '')}
            aria-pressed={ready}
            onClick={() => mark(n.bv)}
          >
            <CheckCircle2 size={18} />
            {ready ? '已学完 · 点击撤销' : '标记为已学完'}
          </button>
          <section className="related">
            <h3>接着读</h3>
            {related.map(t => (
              <a href={'#' + t.bv} key={t.bv} onClick={e => open(e, t, true)}>
                {t.title}
                <ChevronRight size={17} />
              </a>
            ))}
          </section>
        </div>
      </div>
    </dialog>
  )
}
function App() {
  const [catalog, setCatalog] = useState(false),
    [branch, setBranch] = useState('')
  const [tab, setTab] = useState(0),
    [group, choose] = useState('全部'),
    [query, search] = useState(''),
    [order, sort] = useState('最新发布'),
    [limit, more] = useState(12)
  const [view, changeView] = useLocal('view', 'grid'),
    [saved, save] = useLocal('saves', []),
    [done, setDone] = useLocal('done', []),
    [attempts, setAttempts] = useLocal('projectAnswers', {})
  const [practice, setPractice] = useState(readPracticeHash)
  const solved = projectItems.filter(q => attempts[q.bv] === q.answer).length
  const [reader, read] = useState(() => byBV.get(location.hash.slice(1))),
    [up, setUp] = useState(false)
  const input = useRef(null),
    lenis = useRef(null),
    prior = useRef(null)
  function go(i) {
    if (readPracticeHash()) history.replaceState(null, '', location.href.split('#')[0])
    setPractice(null)
    setBranch('')
    setCatalog(false)
    setTab(i)
    choose('全部')
    search('')
    more(12)
    lenis.current?.scrollTo(0, { immediate: true })
    scrollTop()
  }
  function open(e, n, replace = false) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (!replace) prior.current = e.currentTarget
    if (replace) history.replaceState(history.state, '', '#' + n.bv)
    else history.pushState({ note: true }, '', '#' + n.bv)
    read(n)
  }
  function close() {
    if (history.state?.note) history.back()
    else {
      history.replaceState(null, '', location.href.split('#')[0])
      read(null)
    }
  }
  useEffect(() => {
    const navigate = () => {
      const n = byBV.get(location.hash.slice(1))
      read(n)
      if (n) return
      const landing = readPracticeHash()
      setPractice(landing)
      if (landing) {
        prior.current = null
        lenis.current?.scrollTo(0, { immediate: true })
        scrollTop()
      }
    }
    const key = e => {
      if (
        !document.querySelector('dialog[open]') &&
        ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) ||
          (e.key === '/' && e.target.tagName !== 'INPUT'))
      ) {
        e.preventDefault()
        const focus = () => {
          lenis.current?.scrollTo(0, { immediate: true })
          scrollTop()
          input.current?.focus()
        }
        if (input.current) focus()
        else {
          go(0)
          requestAnimationFrame(focus)
        }
      }
    }
    const onScroll = () => setUp(window.scrollY > 650)
    const scrolling = () => {
      lenis.current?.destroy()
      lenis.current = motion.matches
        ? null
        : new Lenis({ autoRaf: true, lerp: 0.2, prevent: () => !!document.querySelector('dialog[open]') })
    }
    scrolling()
    motion.addEventListener('change', scrolling)
    window.addEventListener('popstate', navigate)
    window.addEventListener('hashchange', navigate)
    window.addEventListener('keydown', key)
    window.addEventListener('scroll', onScroll)
    return () => {
      lenis.current?.destroy()
      motion.removeEventListener('change', scrolling)
      window.removeEventListener('popstate', navigate)
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('keydown', key)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
  useEffect(() => {
    if (!reader && prior.current) {
      prior.current.focus({ preventScroll: true })
      prior.current = null
    }
  }, [reader])
  const words = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .map(flat)
  const list = notes.filter(
    n =>
      (tab !== 2 || saved.includes(n.bv)) &&
      (group === '全部' || group === n.group) &&
      words.every(t => terms.get(n.bv).includes(t))
  )
  if (order === '最早发布') list.reverse()
  if (order === '时长最短') list.sort((a, b) => a.duration - b.duration)
  if (order === '时长最长') list.sort((a, b) => b.duration - a.duration)
  const toggle = (setter, id) =>
    setter(prev => (prev.includes(id) ? prev.filter(i => i !== id) : [id, ...prev]))
  const props = { open, done, saved, toggle: id => toggle(save, id) }
  const treeMode = tab === 0 && !catalog && !query.trim()
  const bar = {
    input,
    value: query,
    onChange: v => {
      search(v)
      more(12)
    }
  }
  return (
    <>
      <Header open={open} tab={practice ? 1 : tab} go={go} saved={saved.length} />
      <main className="shell">
        {practice ? (
          <ProjectPractice
            start={practice}
            select={setPractice}
            answers={attempts}
            solved={solved}
            update={setAttempts}
            open={open}
            back={() => go(1)}
            Cover={Cover}
          />
        ) : tab === 1 ? (
          <Routes open={open} done={done} solved={solved} />
        ) : (
          <>
            {tab === 0 ? (
              <Intro showTree={treeMode && !branch} {...bar} />
            ) : (
              <div className="pageTitle">
                <h1>我的收藏</h1>
                <p>已收藏 {saved.length} 篇 · 收藏与学习进度保存在当前浏览器。</p>
                <SearchBar {...bar} />
              </div>
            )}
            {treeMode ? (
              branch ? (
                <Branch name={branch} back={() => setBranch('')} {...props} />
              ) : (
                <TreeHome choose={setBranch} done={done} showCatalog={() => setCatalog(true)} />
              )
            ) : (
              <>
                {tab === 0 && (
                  <button className="tree-back" onClick={() => go(0)}>
                    <TreeDeciduous size={17} />
                    返回知识树
                  </button>
                )}
                <div className="tools">
                  <div className="filters" aria-label="主题">
                    {groups.map(g => (
                      <button
                        aria-pressed={group === g}
                        key={g}
                        onClick={() => {
                          choose(g)
                          more(12)
                        }}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                  <div className="sorting">
                    <label>
                      <ArrowDownUp size={16} />
                      <select
                        aria-label="笔记排序"
                        value={order}
                        onChange={e => {
                          sort(e.target.value)
                          more(12)
                        }}
                      >
                        {['最新发布', '最早发布', '时长最短', '时长最长'].map(s => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} />
                    </label>
                    <span />
                    <div>
                      {['grid', 'list'].map((v, i) => {
                        const Icon = i ? List : LayoutGrid
                        return (
                          <button
                            key={v}
                            aria-label={i ? '列表视图' : '卡片视图'}
                            aria-pressed={view === v}
                            onClick={() => changeView(v)}
                          >
                            <Icon size={18} />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
                {(query || group !== '全部') && (
                  <div className="result" role="status">
                    找到 {list.length} 篇笔记{' '}
                    <button
                      onClick={() => {
                        choose('全部')
                        search('')
                        more(12)
                      }}
                    >
                      清除筛选 <X size={14} />
                    </button>
                  </div>
                )}
                <div className={'cards ' + view}>
                  {list.slice(0, limit).map(n => (
                    <Card key={n.bv} n={n} {...props} />
                  ))}
                </div>
                {!list.length && (
                  <div className="empty">
                    <Bookmark size={32} />
                    <h2>{tab === 2 && !saved.length ? '还没有收藏' : '没有匹配的笔记'}</h2>
                    <p>
                      {tab === 2 && !saved.length
                        ? '点击笔记右上角的书签，就能在这里找到它。'
                        : '换个关键词，或清除主题筛选再试。'}
                    </p>
                    <button onClick={() => go(0)}>
                      回到知识树 <ArrowRight size={16} />
                    </button>
                  </div>
                )}
                {list.length > limit && (
                  <div className="load">
                    <button onClick={() => more(limit + 12)}>
                      加载更多 <ChevronDown size={16} />
                    </button>
                    <small>
                      已显示 {limit} / {list.length} 篇
                    </small>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
      <footer className="shell">
        <div>
          akuya 的知识库 · 个人学习笔记 <span>更新于 2026.12.29</span>
        </div>
        <External href={lab}>
          配套代码库 <ArrowUpRight size={14} />
        </External>
      </footer>
      {reader && (
        <Reader key={reader.bv} n={reader} {...props} close={close} mark={id => toggle(setDone, id)} />
      )}
      {up && (
        <button
          className="up"
          aria-label="回到顶部"
          onClick={() => (lenis.current ? lenis.current.scrollTo(0) : scrollTop())}
        >
          <ArrowUp size={19} />
        </button>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
