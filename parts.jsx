import React from 'react'
import { ArrowUpRight, Bookmark, Check } from 'lucide-react'
import { L, clock, day, groupName, groupOf, noteLang, read } from './words.mjs'
import { go } from './route.mjs'

/** A link inside the site. Clicks with a modifier key still open a new tab. */
export function Go({ to, state, replace, onClick, children, ...rest }) {
  return (
    <a
      href={'#' + to}
      {...rest}
      onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        onClick?.(e)
        go(to, state, { replace })
      }}
    >
      {children}
    </a>
  )
}
export function Out({ href, children, ...rest }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
      <ArrowUpRight size={15} className="out" />
    </a>
  )
}
/** One of the sixteen drawings in covers.webp. */
export function Cover({ art }) {
  return (
    <span
      className="cover"
      aria-hidden="true"
      style={{ '--x': ((art % 4) * 100) / 3 + '%', '--y': (Math.floor(art / 4) * 100) / 3 + '%' }}
    >
      <i />
    </span>
  )
}
export function Save({ n, saved, toggle, words = false }) {
  const yes = saved.includes(n.bv)
  const label = yes ? L('取消收藏', 'Remove from saved') : L('收藏', 'Save')
  return (
    <button
      className={'save' + (yes ? ' yes' : '')}
      aria-pressed={yes}
      aria-label={words ? undefined : L(label + '《' + read(n).title + '》', label + ': ' + read(n).title)}
      title={words ? undefined : label}
      onClick={() => toggle(n.bv)}
    >
      <Bookmark size={18} fill={yes ? 'currentColor' : 'none'} />
      {words && (yes ? L('已收藏', 'Saved') : L('收藏', 'Save'))}
    </button>
  )
}
export function Label({ n }) {
  const g = groupOf(n)
  return <span className={'label ' + g.slug}>{groupName(g)}</span>
}
export const Finished = () => (
  <span className="finished">
    <Check size={14} />
    {L('已读', 'Read')}
  </span>
)
/** A note as a line in a list. With parts, the lead is replaced by the passage a search found. */
export function Row({ n, from, done, parts, level = 3, ...save }) {
  const t = read(n)
  const Title = 'h' + level
  return (
    <li className="note">
      <Cover art={n.art} />
      <div>
        <Title lang={noteLang()}>
          <Go to={n.bv} state={{ from }}>
            {t.title}
          </Go>
        </Title>
        <p>{parts ? parts.map(([s, hit], i) => (hit ? <mark key={i}>{s}</mark> : s)) : t.lead}</p>
        <small>
          {parts && <Label n={n} />}
          <span>{L('原片 ', 'Video ') + clock(n.duration)}</span>
          <span>{day(n)}</span>
          {done.includes(n.bv) && <Finished />}
        </small>
      </div>
      <Save n={n} {...save} />
    </li>
  )
}
export function Card({ n, from, done, ...save }) {
  const t = read(n)
  return (
    <li className="card">
      <Cover art={n.art} />
      <small>
        <Label n={n} />
        {done.includes(n.bv) ? <Finished /> : <span>{clock(n.duration)}</span>}
      </small>
      <h3 lang={noteLang()}>
        <Go to={n.bv} state={{ from }}>
          {t.title}
        </Go>
      </h3>
      <p>{t.lead}</p>
      <Save n={n} {...save} />
    </li>
  )
}
/** A twig with one leaf for each subtopic, in the colour of its branch on the tree. */
export function Twig({ leaves }) {
  const step = 25
  const width = 26 + leaves * step
  const stem = i => [14 + i * step, 39 - i * 2.6 - (i % 2) * 1.5]
  return (
    <svg className="twig" viewBox={`0 0 ${width} 62`} width={width} height="62" aria-hidden="true">
      <path
        className="stem"
        d={`M3 43Q${width * 0.4} 40 ${stem(leaves - 1)[0] + 4} ${stem(leaves - 1)[1] - 1}`}
      />
      {Array.from({ length: leaves }, (_, i) => {
        const [x, y] = stem(i)
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i === leaves - 1 ? -14 : i % 2 ? 46 : -62})`}>
            <path className="leaf" d="M0 0C5-10 19-11 28 0C19 9 5 9 0 0z" />
            <path className="vein" d="M1 0H20M8 0l5-4M8 0l5 3.6M14 0l4-3.2M14 0l4 3" />
          </g>
        )
      })}
    </svg>
  )
}
export const Bar = ({ value, max, label }) => (
  <progress value={value} max={max} aria-label={label ?? L('进度', 'Progress')} />
)
export function Github() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.11.79-.25.79-.56v-2.16c-3.23.7-3.91-1.36-3.91-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.06-.72.08-.71.08-.71 1.16.08 1.78 1.2 1.78 1.2 1.03 1.77 2.71 1.26 3.37.96.11-.75.41-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.46-2.31 1.2-3.12-.12-.3-.52-1.48.12-3.08 0 0 .98-.31 3.2 1.19a11.1 11.1 0 0 1 5.82 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.78.12 3.08.75.81 1.2 1.85 1.2 3.12 0 4.46-2.72 5.44-5.31 5.73.42.36.79 1.07.79 2.16v3.17c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .7Z" />
    </svg>
  )
}
/** The headline breaks between its clauses, never inside one. */
export const Clauses = ({ text }) =>
  text
    .replace(/([，：。？]|[,:.?](?= ))\s*/g, '$&\n')
    .split('\n')
    .map((part, i) => part && <span key={i}>{part}</span>)
