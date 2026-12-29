import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  RotateCcw
} from 'lucide-react'
import notes from './notes.json'
import paths from './paths.json'
import { tools, questions } from './projects.json'

const routeSize = paths[0].ids.length
const label = i => String(i + 1).padStart(2, '0')

export const projectItems = questions.map(q => ({
  ...q,
  note: notes.find(n => n.bv === q.bv),
  toolName: tools[q.tool].name
}))
export const projectByBV = new Map(projectItems.map(q => [q.bv, q]))
export function readPracticeHash() {
  const [page, bv] = location.hash.split('/')
  if (page !== '#agent-labs') return null
  return projectByBV.has(bv) ? bv : 'resume'
}

function ProjectLink({ id }) {
  const { name, href } = tools[id]
  return (
    <a className="lab-launch" href={href} target="_blank" rel="noopener noreferrer">
      {name} <ArrowUpRight size={16} />
    </a>
  )
}

export function ProjectPractice({ start, select, answers, solved, update, open, back, Cover }) {
  const onlyUnseen = item => answers[item.bv] == null
  const again = item => answers[item.bv] != null && answers[item.bv] !== item.answer
  const [resume] = useState(
    () => projectItems.find(onlyUnseen) || projectItems.find(again) || projectItems[0]
  )
  const item = projectByBV.get(start) || resume
  const { note, bv, tool, options, answer, question, task, reason } = item
  const pos = projectItems.indexOf(item)
  const selection = answers[bv]
  const graded = selection != null
  const passed = selection === answer
  const heading = useRef(null)
  const optionsBox = useRef(null)
  const ordered = [...projectItems.slice(pos + 1), ...projectItems.slice(0, pos)]
  const unseen = ordered.find(onlyUnseen)
  const next = unseen || ordered.find(again)
  const mistakes = projectItems.filter(again).length
  useEffect(() => {
    document.title = 'Agent 项目实操 · akuya 的知识库'
    heading.current.focus({ preventScroll: true })
    return () => {
      document.title = 'akuya 的知识库'
    }
  }, [bv])
  function goto(q) {
    history.replaceState(null, '', '#agent-labs/' + q.bv)
    select(q.bv)
    heading.current.scrollIntoView({ block: 'start' })
  }
  function retry() {
    update(prev => {
      const copy = { ...prev }
      delete copy[bv]
      return copy
    })
    requestAnimationFrame(() => optionsBox.current.querySelector('button')?.focus())
  }
  function numbers(labelText, group, offset) {
    return (
      <div className="lab-set">
        <h3>{labelText}</h3>
        <div>
          {group.map((q, i) => {
            const state = onlyUnseen(q) ? '未答' : again(q) ? '待复习' : '已答对'
            return (
              <button
                key={q.bv}
                title={q.note.title}
                data-state={state}
                aria-label={'第 ' + (offset + i + 1) + ' 题，' + q.note.title + '，' + state}
                aria-current={q === item ? 'step' : undefined}
                onClick={() => goto(q)}
              >
                {label(offset + i)}
              </button>
            )
          })}
        </div>
      </div>
    )
  }
  return (
    <div className="lab-page">
      <button className="lab-back" onClick={back}>
        <ArrowLeft size={16} /> 学习路线
      </button>
      <div className="lab-heading">
        <h1>Agent 项目实操</h1>
        <p>在项目里试一次，再回来核对结果。题目由 Akuya 补充，配套笔记保留原片入口。</p>
      </div>
      <div className="lab-layout">
        <article className="lab-sheet" aria-labelledby="lab-title">
          <div
            className="lab-top"
            tabIndex={-1}
            ref={heading}
            role="group"
            aria-labelledby="lab-title"
          >
            <div>
              <span className="lab-eyebrow">
                第 {label(pos)} 题　/　{item.toolName}
              </span>
              <h2 id="lab-title">{note.title}</h2>
              <a href={'#' + bv} onClick={e => open(e, note)}>
                <BookOpen size={16} /> 阅读笔记
              </a>
            </div>
            <Cover art={note.art} />
          </div>
          <div className="lab-task">
            <p>{task}</p>
            <div>
              {item.also && <ProjectLink id={item.also} />}
              <ProjectLink id={tool} />
            </div>
          </div>
          <div className="lab-options" ref={optionsBox} role="group" aria-labelledby="lab-prompt">
            <h3 id="lab-prompt">{question}</h3>
            {options.map((option, i) => (
              <button
                key={bv + i}
                aria-pressed={selection === i}
                disabled={graded}
                className={graded && i === answer ? 'yes' : selection === i ? 'no' : ''}
                onClick={() => update(prev => ({ ...prev, [bv]: i }))}
              >
                <span>{'ABC'[i]}</span>
                {option}
                {graded && i === answer && <CheckCircle2 size={18} aria-label="正确选项" />}
              </button>
            ))}
          </div>
          <div role="status">
            {graded && (
              <div className="lab-explain">
                <strong>{passed ? '答对了' : '答案是 ' + 'ABC'[answer]}</strong>
                <p>{reason}</p>
                {item.record && (
                  <a className="lab-note-jump" href={item.record.href} target="_blank" rel="noopener noreferrer">
                    {item.record.label} <ArrowUpRight size={15} />
                  </a>
                )}
                {solved === projectItems.length && (
                  <p>全部 {solved} 题已通过。可以从题号回看任意一次实验。</p>
                )}
              </div>
            )}
          </div>
          <div className="lab-step">
            {graded && (
              <button onClick={retry}>
                <RotateCcw size={15} /> 重做本题
              </button>
            )}
            {next && (
              <button className="lab-next" onClick={() => goto(next)}>
                {unseen ? (graded ? '下一题' : '跳过本题') : '复习错题'}
                <ArrowRight size={16} />
              </button>
            )}
            {!next && passed && (
              <button className="lab-next" onClick={back}>
                回到学习路线 <ArrowRight size={16} />
              </button>
            )}
          </div>
        </article>
        <aside className="lab-map" aria-label="实操进度">
          <div className="lab-tally">
            <h2>答题进度</h2>
            <strong>
              {solved} / {projectItems.length}
            </strong>
          </div>
          <progress aria-label="答对题数" value={solved} max={projectItems.length} />
          {numbers('跟着路线练', projectItems.slice(0, routeSize), 0)}
          {numbers('延伸练习', projectItems.slice(routeSize), routeSize)}
          <div className="lab-key">
            <span>已答对 {solved}</span>
            <span>待复习 {mistakes}</span>
          </div>
          <p>答案只保存在这个浏览器里，阅读进度单独计算。</p>
          {mistakes > 0 && (
            <button onClick={() => goto(projectItems.find(again))}>
              查看错题 <ArrowRight size={15} />
            </button>
          )}
        </aside>
      </div>
    </div>
  )
}
