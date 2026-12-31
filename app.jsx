import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, Bot, CheckCircle2, LayoutGrid, List, Route, Search, Shuffle, X } from 'lucide-react'
import {
  L,
  find,
  firstLanguage,
  groupName,
  groups,
  inGroup,
  labs,
  memory,
  missing,
  noteLang,
  notes,
  pathText,
  paths,
  pointCount,
  read,
  speak,
  topicText,
  topics,
  topicsIn
} from './words.mjs'
import { go, locate, onVisit, rename, search, speaking } from './route.mjs'
import { Bar, Card, Clauses, Cover, Github, Go, Out, Row, Twig } from './parts.jsx'
import { Reader } from './reader.jsx'
import { Labs } from './projects.jsx'

const source = 'https://github.com/SteinsGatee/akuya-knowledge'
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many)
const countNotes = n => L(n + ' 篇笔记', plural(n, 'note', 'notes'))

function useKept(key, initial) {
  const [value, set] = useState(() => {
    try {
      return JSON.parse(memory.get('akuya:' + key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => memory.set('akuya:' + key, JSON.stringify(value)), [value])
  return [value, set]
}

function Header({ page, saved, query, type, box, flip, busy }) {
  const tabs = [
    ['', L('知识树', 'Tree'), ['home', 'topic']],
    ['notes', L('全部笔记', 'All notes'), ['notes']],
    ['paths', L('学习路线', 'Paths'), ['paths']],
    ['agent-labs', L('动手实操', 'Labs'), ['labs']],
    ['saved', L('我的收藏', 'Saved'), ['saved']]
  ]
  return (
    <header>
      <Go to="" className="name">
        <img src="./mark.svg" alt="" width="38" height="38" />
        <span>{L('akuya 的知识库', <>Akuya’s <b>knowledge base</b></>)}</span>
      </Go>
      <nav aria-label={L('主导航', 'Main')}>
        {tabs.map(([to, name, pages]) => (
          <Go key={to} to={to} aria-current={pages.includes(page) ? 'page' : undefined}>
            {name}
            {to === 'saved' && saved > 0 && <small>{saved}</small>}
          </Go>
        ))}
      </nav>
      <form role="search" className={'search' + (query ? ' on' : '')} onSubmit={e => e.preventDefault()}>
        <Search size={18} />
        <input
          ref={box}
          value={query}
          onChange={e => type(e.target.value)}
          onKeyDown={e => {
            if (e.key !== 'Escape') return
            e.stopPropagation()
            type('')
            box.current.blur()
          }}
          placeholder={L('搜索笔记', 'Search the notes')}
          aria-label={L('搜索笔记、知识点或工具', 'Search notes, topics and tools')}
          enterKeyHint="search"
        />
        {query ? (
          <button
            type="button"
            aria-label={L('清空搜索', 'Clear the search')}
            onClick={() => {
              type('')
              box.current.focus()
            }}
          >
            <X size={17} />
          </button>
        ) : (
          <kbd>/</kbd>
        )}
      </form>
      <button className="lang" lang={L('en', 'zh-CN')} onClick={flip} disabled={busy}>
        {L('English', '中文')}
      </button>
      <a className="code" href={source} aria-label={L('GitHub 仓库', 'GitHub repository')}>
        <Github />
      </a>
    </header>
  )
}

function Home({ done, solved, lost, props }) {
  const anywhere = () => go(notes[Math.floor(Math.random() * notes.length)].bv)
  return (
    <>
      <div className="lead">
        <div>
          <h1 tabIndex={-1}>
            <Clauses
              text={L(notes.length + ' 篇笔记，长成一棵树', notes.length + ' notes, grown into one tree')}
            />
          </h1>
          <p>
            {L(
              '每篇讲清一个问题，配一道练习和原片入口。整理自肖恩君 Sean 的 ' + notes.length + ' 期公开视频，关于 AI、开发、产品和创业。',
              'Each note answers one question and ends with something to try. They are study notes on ' +
                notes.length +
                ' public videos by Sean (肖恩君) about AI, software, products and startups.'
            )}
          </p>
        </div>
        <div className="acts">
          <Go to="paths/1" className="button main">
            <Route size={18} /> {L('跟着路线学', 'Follow a path')}
          </Go>
          <button onClick={anywhere}>
            <Shuffle size={17} /> {L('随机读一篇', 'Surprise me')}
          </button>
        </div>
      </div>
      {lost && (
        <p className="notice" role="status">
          {L('没有找到这个地址，先从这棵树看起。', 'Nothing lives at that address. Start with the tree instead.')}
        </p>
      )}
      <nav className="tree" aria-label={L('六个主题', 'Six subjects')}>
        <img
          src="./tree-960.webp"
          srcSet="./tree-960.webp 960w, ./tree.webp 1706w"
          sizes="(max-width: 1180px) 100vw, 1140px"
          width="1706"
          height="922"
          alt={L('一本打开的书上长出一棵树，六枝树冠六种颜色', 'A tree growing from an open book, with six crowns in six colours')}
          fetchPriority="high"
        />
        {groups.map(g => {
          const all = inGroup(g)
          const finished = all.filter(n => done.includes(n.bv)).length
          return (
            <Go key={g.slug} to={'topics/' + g.slug} className={'sign ' + g.slug} style={{ '--x': g.x + '%', '--y': g.y + '%' }}>
              <b className={L('', g.short && 'long')}>{groupName(g)}</b>
              {L('', g.short && <b className="short">{g.short}</b>)}
              <small>{finished ? L('已读 ', 'Read ') + finished + ' / ' + all.length : countNotes(all.length)}</small>
            </Go>
          )
        })}
      </nav>
      <section className="contents">
        <div className="title">
          <h2>{L('从一个问题开始', 'Start with a question')}</h2>
          <p>
            {L(
              topics.length + ' 个问题，' + pointCount + ' 个要点' + (done.length ? '，已读 ' + done.length + ' 篇' : ''),
              topics.length + ' questions, ' + pointCount + ' key points' + (done.length ? ', ' + plural(done.length, 'note', 'notes') + ' read' : '')
            )}
          </p>
        </div>
        {groups.map(g => (
          <div key={g.slug} className={'branch ' + g.slug}>
            <Go to={'topics/' + g.slug}>
              <Twig leaves={topicsIn(g).length} />
              <b>{groupName(g)}</b>
              <small>{countNotes(inGroup(g).length)}</small>
            </Go>
            <ul>
              {topicsIn(g).map(t => (
                <li key={t.to}>
                  <Go to={t.to}>
                    <b>
                      {topicText(t).title} <small>{t.ids.length}</small>
                    </b>
                    <span>{topicText(t).question}</span>
                  </Go>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <section>
        <div className="title">
          <h2>{L('跟着一条路线学', 'Follow a path')}</h2>
          <Go to="agent-labs">
            <Bot size={18} />
            {L('做 ' + labs.length + ' 道 Agent 实操题', 'Try ' + labs.length + ' hands-on agent labs')}
            {solved > 0 && L('（答对 ' + solved + '）', ' (' + solved + ' correct)')}
            <ArrowRight size={16} />
          </Go>
        </div>
        <ul className="routes">
          {paths.map(p => (
            <PathLink key={p.i} p={p} done={done} />
          ))}
        </ul>
      </section>
      <section>
        <div className="title">
          <h2>{L('最近的笔记', 'Latest notes')}</h2>
          <Go to="notes">
            {L('看全部 ' + notes.length + ' 篇', 'See all ' + notes.length)} <ArrowRight size={16} />
          </Go>
        </div>
        <ul className="cards">
          {notes.slice(0, 4).map(n => (
            <Card key={n.bv} n={n} done={done} {...props} />
          ))}
        </ul>
      </section>
    </>
  )
}
const count = (p, done) => p.ids.filter(id => done.includes(notes[id].bv)).length
function PathLink({ p, done, current }) {
  const t = pathText(p)
  const finished = count(p, done)
  return (
    <li>
      <Cover art={p.art} />
      <div>
        <h3 lang={noteLang()}>
          <Go to={p.to} aria-current={current ? 'true' : undefined}>
            {t.name}
          </Go>
        </h3>
        <p lang={noteLang()}>{t.goal}</p>
        <small>
          {finished ? L('已读 ', 'Read ') + finished + ' / ' + p.ids.length : countNotes(p.ids.length)}
          {finished > 0 && <Bar value={finished} max={p.ids.length} />}
        </small>
      </div>
    </li>
  )
}

function Topic({ group, part, done, props }) {
  const list = topicsIn(group)
  const [near, setNear] = useState(part ?? 0)
  useEffect(() => {
    const follow = () => {
      const tops = list.map((_, i) => document.getElementById('part-' + (i + 1)).getBoundingClientRect().top)
      setNear(Math.max(0, tops.filter(y => y < innerHeight * 0.4).length - 1))
    }
    follow()
    addEventListener('scroll', follow, { passive: true })
    return () => removeEventListener('scroll', follow)
  }, [group])
  const all = inGroup(group)
  const finished = all.filter(n => done.includes(n.bv)).length
  return (
    <div className={'topic ' + group.slug}>
      <div className="rail">
        <Twig leaves={list.length} />
        <h1 tabIndex={-1}>{groupName(group)}</h1>
        <p>
          {countNotes(all.length)}
          {finished > 0 && L('，已读 ', ', ') + finished + L('', ' read')}
        </p>
        <nav aria-label={L('这个主题的问题', 'Questions in this subject')}>
          {list.map((t, i) => (
            <Go key={t.to} to={t.to} replace aria-current={near === i ? 'true' : undefined}>
              {topicText(t).title} <small>{t.ids.length}</small>
            </Go>
          ))}
        </nav>
        <nav className="others" aria-label={L('其他主题', 'Other subjects')}>
          {groups.filter(g => g !== group).map(g => (
            <Go key={g.slug} to={'topics/' + g.slug} className={'label ' + g.slug}>
              {groupName(g)}
            </Go>
          ))}
        </nav>
      </div>
      <div className="parts">
        {list.map((t, i) => (
          <section key={t.to} id={'part-' + (i + 1)}>
            <p className="label">{topicText(t).title}</p>
            <h2 lang={noteLang()}>{topicText(t).question}</h2>
            <ol className="notes">
              {t.ids.map(id => (
                <Row key={id} n={notes[id]} from={t.to} done={done} {...props} />
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  )
}

const orders = {
  newest: [(a, b) => a.index - b.index, () => L('最新发布', 'Newest first')],
  oldest: [(a, b) => b.index - a.index, () => L('最早发布', 'Oldest first')],
  shortest: [(a, b) => a.duration - b.duration, () => L('视频最短', 'Shortest video')],
  longest: [(a, b) => b.duration - a.duration, () => L('视频最长', 'Longest video')]
}
function Catalog({ query, clear, group, choose, order, sort, view, change, done, props }) {
  const typed = query.trim()
  const hits = typed ? find(typed) : [...notes].sort(orders[order][0]).map(n => ({ n }))
  const shown = hits.filter(h => !group || h.n.group === group.key)
  const from = search(typed)
  const rows = typed || view === 'list'
  const dated = !typed && (order === 'newest' || order === 'oldest')
  const years = dated ? [...new Set(shown.map(h => h.n.day.slice(0, 4)))] : ['']
  return (
    <>
      <div className="lead">
        <div>
          <h1 tabIndex={-1} role={typed ? 'status' : undefined}>
            {!typed
              ? L('全部笔记', 'All notes')
              : hits.length
                ? L('找到 ' + shown.length + ' 篇提到「' + typed + '」的笔记', plural(shown.length, 'note mentions', 'notes mention') + ' “' + typed + '”')
                : L('没有笔记提到「' + typed + '」', 'No note mentions “' + typed + '”')}
          </h1>
          {!hits.length && <p>{L('换个词试试，工具名和英文缩写都能搜。', 'Try another word. Tool names and abbreviations work too.')}</p>}
        </div>
      </div>
      <div className="tools">
        <div className="chips" role="group" aria-label={L('按主题筛选', 'Filter by subject')}>
          <button aria-pressed={!group} onClick={() => choose(null)}>
            {L('全部', 'All')} <small>{hits.length}</small>
          </button>
          {groups.map(g => {
            const size = hits.filter(h => h.n.group === g.key).length
            return (
              <button key={g.slug} className={g.slug} aria-pressed={group === g} disabled={!size && group !== g} onClick={() => choose(g)}>
                {groupName(g)} <small>{size}</small>
              </button>
            )
          })}
        </div>
        {typed ? (
          <button className="clear" onClick={clear}>
            {L('清除搜索', 'Clear the search')} <X size={16} />
          </button>
        ) : (
          <div className="sorting">
            <select aria-label={L('排序', 'Sort by')} value={order} onChange={e => sort(e.target.value)}>
              {Object.entries(orders).map(([key, [, name]]) => (
                <option key={key} value={key}>
                  {name()}
                </option>
              ))}
            </select>
            <div className="seg" role="group" aria-label={L('显示方式', 'Layout')}>
              <button aria-pressed={view !== 'list'} aria-label={L('卡片', 'Cards')} onClick={() => change('grid')}>
                <LayoutGrid size={18} />
              </button>
              <button aria-pressed={view === 'list'} aria-label={L('列表', 'List')} onClick={() => change('list')}>
                <List size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
      {shown.length > 0 && years.map(year => {
        const list = year ? shown.filter(h => h.n.day.startsWith(year)) : shown
        return (
          <section key={year} className="year">
            {year && (
              <h2>
                {year} <small>{countNotes(list.length)}</small>
              </h2>
            )}
            {rows ? (
              <ul className="notes">
                {list.map(({ n, passage }) => (
                  <Row key={n.bv} n={n} from={from} parts={passage} done={done} {...props} />
                ))}
              </ul>
            ) : (
              <ul className="cards">
                {list.map(({ n }) => (
                  <Card key={n.bv} n={n} from={from} done={done} {...props} />
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </>
  )
}

function Paths({ i, done, solved }) {
  const p = paths[i ?? 0]
  const t = pathText(p)
  const list = p.ids.map(id => notes[id])
  const finished = count(p, done)
  const next = list.find(n => !done.includes(n.bv))
  return (
    <div className={'paths' + (i === null ? ' none' : '')}>
      <aside>
        <h2>{L('六条学习路线', 'Six paths')}</h2>
        <ul className="routes">
          {paths.map(o => (
            <PathLink key={o.i} p={o} done={done} current={o === p} />
          ))}
        </ul>
      </aside>
      <article>
        <Go to="paths" className="back">
          {L('全部路线', 'All paths')}
        </Go>
        <h1 tabIndex={-1} lang={noteLang()}>
          {t.name}
        </h1>
        <p className="lead" lang={noteLang()}>
          {t.goal}
        </p>
        <div className="acts">
          {next ? (
            <Go to={next.bv} state={{ from: p.to }} className="button main">
              {finished ? L('接着读第 ' + (list.indexOf(next) + 1) + ' 篇', 'Continue with note ' + (list.indexOf(next) + 1)) : L('从第一篇开始', 'Start with the first note')}
              <ArrowRight size={17} />
            </Go>
          ) : (
            <span className="finished">
              <CheckCircle2 size={18} /> {L('整条路线都读完了', 'You have read the whole path')}
            </span>
          )}
          {p.i === 0 && (
            <Go to="agent-labs" className="button">
              <Bot size={18} /> {L('配套实操，答对 ', 'Labs, ') + solved + ' / ' + labs.length + L('', ' correct')}
            </Go>
          )}
          <span className="count">
            {L('已读 ', 'Read ') + finished + ' / ' + list.length} <Bar value={finished} max={list.length} />
          </span>
        </div>
        <ol className="stops">
          {list.map((n, j) => (
            <li key={n.bv} className={done.includes(n.bv) ? 'done' : ''}>
              <i>{done.includes(n.bv) ? <CheckCircle2 size={18} aria-label={L('已读', 'Read')} /> : j + 1}</i>
              <h2 lang={noteLang()}>
                <Go to={n.bv} state={{ from: p.to }}>
                  {read(n).title}
                </Go>
              </h2>
              <p lang={noteLang()}>{read(n).lead}</p>
            </li>
          ))}
        </ol>
      </article>
    </div>
  )
}

function Saved({ saved, done, props }) {
  const list = saved.map(bv => notes.find(n => n.bv === bv)).filter(Boolean)
  return (
    <>
      <div className="lead">
        <div>
          <h1 tabIndex={-1}>{list.length ? L('收藏了 ' + list.length + ' 篇', plural(list.length, 'saved note', 'saved notes')) : L('还没有收藏', 'Nothing saved yet')}</h1>
          <p>
            {list.length
              ? L('收藏和阅读进度只保存在这个浏览器里。', 'Saved notes and reading progress stay in this browser.')
              : L('点笔记旁边的书签，就能在这里找到它。收藏只保存在这个浏览器里。', 'Use the bookmark next to a note to find it here again. It stays in this browser.')}
          </p>
        </div>
        {!list.length && <img src="./hero.webp" alt="" width="1100" height="524" />}
      </div>
      <ul className="notes">
        {list.map(n => (
          <Row key={n.bv} n={n} from="saved" level={2} done={done} {...props} />
        ))}
      </ul>
    </>
  )
}

function App() {
  const [visit, setVisit] = useState(() => ({ place: locate(), y: history.state?.y ?? null, first: true }))
  const { place } = visit
  const [, redraw] = useState(0)
  const [busy, wait] = useState(false)
  const [query, setQuery] = useState(place.query ?? '')
  const [group, choose] = useState(null)
  const [order, sort] = useState('newest')
  const [view, change] = useKept('view', 'grid')
  const [saved, save] = useKept('saves', [])
  const [done, setDone] = useKept('done', [])
  const [answers, setAnswers] = useKept('projectAnswers', {})
  const box = useRef(null)
  const typing = useRef(0)
  const solved = labs.filter(q => answers[q.bv] === q.answer).length

  useEffect(() => {
    onVisit(v => {
      clearTimeout(typing.current)
      setVisit(v)
      if (!v.quiet) setQuery(v.place.query ?? '')
    })
    const key = e => {
      const slash = e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
      if (!slash && !(e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) return
      e.preventDefault()
      box.current.focus()
      box.current.select()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  // Every new page starts at the top with its headline focused. Going back returns to the old spot.
  useLayoutEffect(() => {
    if (visit.quiet) return
    const part = visit.y === null && place.page === 'topic' && place.part !== null && document.getElementById('part-' + (place.part + 1))
    if (part) part.scrollIntoView()
    else window.scrollTo(0, visit.y ?? 0)
    if (visit.first) return
    const link = visit.y !== null && visit.left && [...document.querySelectorAll('main a')].find(a => a.hash === visit.left)
    ;(link || document.querySelector('main h1'))?.focus({ preventScroll: true })
  }, [visit])
  useEffect(() => {
    const site = L('akuya 的知识库', 'Akuya’s knowledge base')
    const page = {
      note: () => read(place.n).title,
      topic: () => groupName(place.group),
      notes: () => L('全部笔记', 'All notes'),
      paths: () => (place.i === null ? L('学习路线', 'Paths') : pathText(paths[place.i]).name),
      labs: () => L('动手实操', 'Hands-on labs'),
      saved: () => L('我的收藏', 'Saved notes')
    }[place.page]
    document.title = page ? page() + ' · ' + site : site
  })

  function type(text) {
    setQuery(text)
    clearTimeout(typing.current)
    if (place.page === 'notes') typing.current = setTimeout(() => rename(search(text)), 300)
    else if (text.trim()) {
      go(search(text), null, { quiet: true })
      window.scrollTo(0, 0)
    }
  }
  async function flip() {
    const next = L('en', 'zh')
    wait(true)
    await speak(next)
    memory.set('akuya-lang', next)
    speaking(next)
    wait(false)
    redraw(x => x + 1)
  }
  const toggle = set => bv => set(now => (now.includes(bv) ? now.filter(x => x !== bv) : [bv, ...now]))
  const props = { saved, toggle: toggle(save) }
  const page = {
    home: () => <Home done={done} solved={solved} lost={place.lost} props={props} />,
    topic: () => <Topic key={place.group.slug} group={place.group} part={place.part} done={done} props={props} />,
    notes: () => <Catalog {...{ query, group, choose, order, sort, view, change, done, props }} clear={() => type('')} />,
    paths: () => <Paths i={place.i} done={done} solved={solved} />,
    labs: () => <Labs start={place.bv} answers={answers} update={setAnswers} />,
    saved: () => <Saved saved={saved} done={done} props={props} />,
    note: () => <Reader key={place.n.bv} n={place.n} done={done} mark={toggle(setDone)} {...props} />
  }[place.page]
  return (
    <>
      <a className="skip" href="#main" onClick={e => (e.preventDefault(), document.querySelector('main h1')?.focus())}>
        {L('跳到正文', 'Skip to the text')}
      </a>
      <Header page={place.page} saved={saved.length} {...{ query, type, box, flip, busy }} />
      <main id="main" className={'page-' + place.page}>
        {missing() && (
          <p className="notice" role="status">
            The English text did not load, so the notes are shown in Chinese.{' '}
            <button onClick={() => speak('en').then(() => redraw(x => x + 1))}>Try again</button>
          </p>
        )}
        {page()}
      </main>
      <footer>
        <p>
          {L(
            '非官方学习笔记，视频和原作的权利归原作者所有。',
            'Unofficial study notes. The videos belong to their author.'
          )}
        </p>
        <Out href="https://github.com/SteinsGatee/akuya-code-lab">{L('配套代码库', 'Matching code')}</Out>
        <Out href={source}>{L('源代码', 'Source code')}</Out>
        <Out href="https://github.com/SteinsGatee">{L('Akuya 的更多工具', 'More tools by Akuya')}</Out>
      </footer>
    </>
  )
}
speak(firstLanguage()).then(() => createRoot(document.getElementById('root')).render(<App />))
