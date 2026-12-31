import React, { useRef, useState } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, RotateCcw } from 'lucide-react'
import { L, labByBV, labText, labs, noteLang, paths, read, tool, two } from './words.mjs'
import { go } from './route.mjs'
import { Bar, Clauses, Cover, Go, Out } from './parts.jsx'

const onRoute = paths[0].ids.length

/** Exercises that send the reader to one of Akuya's tools and then check what was found there. */
export function Labs({ start, answers, update }) {
  const open = q => answers[q.bv] == null
  const again = q => !open(q) && answers[q.bv] !== q.answer
  const [first] = useState(() => labs.find(open) ?? labs.find(again) ?? labs[0])
  const q = labByBV.get(start) ?? first
  const t = labText(q)
  const box = useRef(null)
  const choice = answers[q.bv]
  const graded = !open(q)
  const solved = labs.filter(o => answers[o.bv] === o.answer).length
  const missed = labs.filter(again)
  const ordered = [...labs.slice(q.i + 1), ...labs.slice(0, q.i)]
  const fresh = ordered.find(open)
  const next = fresh ?? ordered.find(again)
  function retry() {
    update(prev => {
      const { [q.bv]: _, ...rest } = prev
      return rest
    })
    requestAnimationFrame(() => box.current.querySelector('button').focus())
  }
  const numbers = (title, list) => (
    <section>
      <h3>{title}</h3>
      <ol>
        {list.map(o => {
          const state = open(o) ? 'open' : again(o) ? 'missed' : 'right'
          const says = { open: L('未答', 'not answered'), missed: L('待复习', 'to review'), right: L('答对', 'correct') }
          return (
            <li key={o.bv}>
              <Go
                to={'agent-labs/' + o.bv}
                replace
                className={state}
                title={read(o.note).title}
                aria-current={o === q ? 'step' : undefined}
                aria-label={L('第 ' + (o.i + 1) + ' 题', 'Exercise ' + (o.i + 1)) + L('，', ', ') + says[state]}
              >
                {two(o.i + 1)}
              </Go>
            </li>
          )
        })}
      </ol>
    </section>
  )
  return (
    <div className="labs">
      <article>
        <div className="lab-head">
          <div>
            <p className="meta">
              <span className="label">{L('第 ' + (q.i + 1) + ' 题，共 ' + labs.length + ' 题', 'Exercise ' + (q.i + 1) + ' of ' + labs.length)}</span>
              <span>{tool(q.tool).name}</span>
            </p>
            <h1 tabIndex={-1} lang={noteLang()}><Clauses text={t.question} /></h1>
          </div>
          <Cover art={q.note.art} />
        </div>
        <section className="task" lang={noteLang()}>
          <h2>{L('先去试一次', 'Try it first')}</h2>
          <p>{t.task}</p>
          <div>
            <Out href={tool(q.tool).href} className="button main">{tool(q.tool).name}</Out>
            {q.also && <Out href={tool(q.also).href} className="button">{tool(q.also).name}</Out>}
          </div>
        </section>
        <h2>{L('再回来选', 'Then pick an answer')}</h2>
        <div className="options" ref={box} role="group" aria-label={t.question} lang={noteLang()}>
          {t.options.map((s, i) => (
            <button
              key={q.bv + i}
              aria-pressed={choice === i}
              disabled={graded}
              className={graded && i === q.answer ? 'yes' : choice === i ? 'no' : ''}
              onClick={() => update(prev => ({ ...prev, [q.bv]: i }))}
            >
              <span>{'ABC'[i]}</span>
              {s}
              {graded && i === q.answer && <CheckCircle2 size={18} aria-label={L('正确答案', 'Correct answer')} />}
            </button>
          ))}
        </div>
        <div role="status">
          {graded && (
            <div className="answer" lang={noteLang()}>
              <strong>{choice === q.answer ? L('答对了', 'Correct') : L('答案是 ', 'The answer is ') + 'ABC'[q.answer]}</strong>
              <p>{t.reason}</p>
              {q.record && (
                <p>
                  <Out href={q.record.href}>{t.record.label ?? t.record}</Out>
                </p>
              )}
              {solved === labs.length && <p>{L('全部 ' + solved + ' 题都答对了。', 'All ' + solved + ' answered correctly.')}</p>}
            </div>
          )}
        </div>
        <div className="acts">
          {next && (
            <Go to={'agent-labs/' + next.bv} replace className="button main">
              {fresh ? (graded ? L('下一题', 'Next exercise') : L('先跳过', 'Skip for now')) : L('复习错题', 'Review a missed one')}
              <ArrowRight size={17} />
            </Go>
          )}
          {graded && (
            <button onClick={retry}>
              <RotateCcw size={16} /> {L('重做这题', 'Try again')}
            </button>
          )}
          <Go to={q.bv} state={{ from: 'agent-labs/' + q.bv }} className="button">
            <BookOpen size={17} /> {L('读这篇笔记', 'Read the note')}
          </Go>
        </div>
      </article>
      <aside>
        <div className="title">
          <h2>{L('动手实操', 'Hands-on labs')}</h2>
          <strong>{solved} / {labs.length}</strong>
        </div>
        <Bar value={solved} max={labs.length} label={L('答对的题数', 'Correct answers')} />
        <p>
          {L(
            '每题先去真实的工具里试一次，再回来核对。题目是 Akuya 补充的，和原视频无关。',
            'Each exercise starts in a real tool and ends here. Akuya wrote them, and they are not part of the original videos.'
          )}
        </p>
        {numbers(L('跟着第一条路线', 'Along the first path'), labs.slice(0, onRoute))}
        {numbers(L('延伸练习', 'Further practice'), labs.slice(onRoute))}
        {missed.length > 0 && (
          <button onClick={() => go('agent-labs/' + missed[0].bv, null, { replace: true })}>
            {L('复习 ' + missed.length + ' 道错题', 'Review ' + missed.length + ' missed')}
          </button>
        )}
      </aside>
    </div>
  )
}
