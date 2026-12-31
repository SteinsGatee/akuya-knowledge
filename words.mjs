// The notes and the two languages of the site.
// Chinese is the original text in notes.json and its neighbours. English lives in en.json under
// the same BV numbers and is fetched only when somebody reads in English.
import notes from './notes.json' with { type: 'json' }
import taxonomy from './topics.json' with { type: 'json' }
import routes from './paths.json' with { type: 'json' }
import quiz from './quiz.json' with { type: 'json' }
import practice from './projects.json' with { type: 'json' }

const { tools, questions } = practice

/**
 * key: the group name used in the JSON files. x, y: where its sign hangs on the tree, in percent.
 * short: an English name that fits the tree on a phone.
 */
export const groups = [
  { key: 'Agent 工程', slug: 'agents', en: 'Agents', x: 68.1, y: 12.6 },
  { key: '大模型', slug: 'models', en: 'Language models', short: 'Models', x: 14.5, y: 33.3 },
  { key: '全栈开发', slug: 'full-stack', en: 'Full-stack', x: 85.5, y: 33.3 },
  { key: '产品实战', slug: 'products', en: 'Products', x: 31.9, y: 12.6 },
  { key: '创业与成长', slug: 'startups', en: 'Startups & careers', short: 'Startups', x: 82.7, y: 55.8 },
  { key: '人物访谈', slug: 'interviews', en: 'Interviews', x: 17.3, y: 55.8 }
]
const groupByKey = new Map(groups.map(g => [g.key, g]))
export const groupOf = n => groupByKey.get(n.group)
export { notes }
export const byBV = new Map(notes.map(n => [n.bv, n]))
export const inGroup = g => notes.filter(n => n.group === g.key)
export const pointCount = notes.reduce((sum, n) => sum + n.points.length, 0)

export const topics = groups.flatMap(group =>
  taxonomy[group.key].map((t, part) => ({
    group,
    part,
    ids: t.ids,
    to: 'topics/' + group.slug + '/' + (part + 1),
    zh: t
  }))
)
export const topicsIn = g => topics.filter(t => t.group === g)
export const topicOf = new Map(topics.flatMap(t => t.ids.map(id => [id, t])))
export const paths = routes.map((p, i) => ({ ...p, i, to: 'paths/' + (i + 1) }))

export const labs = questions.map((q, i) => ({ ...q, i, note: byBV.get(q.bv) }))
export const labByBV = new Map(labs.map(q => [q.bv, q]))

/* ---- language ---- */
let lang = 'zh'
let english = null
export const L = (zh, en) => (lang === 'en' ? en : zh)
/** True when English was asked for but its text could not be fetched. */
export const missing = () => lang === 'en' && !english
/** The lang attribute for note text, which stays Chinese if the English file is missing. */
export const noteLang = () => (lang === 'en' && english ? 'en' : 'zh-CN')

export const memory = {
  get(key) {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value)
    } catch {}
  }
}
export function firstLanguage() {
  const asked = new URLSearchParams(location.search).get('lang') ?? memory.get('akuya-lang')
  return (asked ?? (navigator.language.startsWith('zh') ? 'zh' : 'en')) === 'en' ? 'en' : 'zh'
}
export async function speak(next) {
  if (next === 'en' && !english)
    try {
      const reply = await fetch('./en.json')
      if (reply.ok) english = await reply.json()
    } catch {}
  lang = next
  document.documentElement.lang = L('zh-CN', 'en')
}

const other = (list, zh) => (lang === 'en' && english ? { ...zh, ...list(english) } : zh)
export const read = n => other(e => e.notes[n.bv], n)
export const topicText = t => other(e => e.topics[t.group.key][t.part], t.zh)
export const pathText = p => other(e => e.paths[p.i], p)
export const labText = q => other(e => e.projects[q.bv], q)
export const quizText = i => other(e => e.quiz[i], quiz[i])
export const quizSize = quiz.length
export const tool = id => ({ href: tools[id].href, name: (lang === 'en' && english?.tools[id]) || tools[id].name })
export const groupName = g => L(g.key, g.en)

/* ---- numbers ---- */
export const clock = t =>
  [...(t >= 3600 ? [Math.floor(t / 3600)] : []), Math.floor(t / 60) % 60, t % 60]
    .map(x => String(x).padStart(2, '0'))
    .join(':')
export const day = n => n.day.replaceAll('-', '.')
export const two = i => String(i).padStart(2, '0')
/** Minutes to read a note: 400 Chinese characters or 220 English words a minute. */
export function minutes(t) {
  const text = [t.lead, ...t.points.flat(), t.practice].join(' ')
  return Math.max(1, Math.round(noteLang() === 'en' ? text.split(/\s+/).length / 220 : text.length / 400))
}

/* ---- search ---- */
/**
 * Matches a word whatever its case, with either apostrophe, and also when it is written with a
 * space or a hyphen inside: fullstack finds full-stack. That second form has to be whole words,
 * or rework would be found in "before work".
 */
export function loose(word) {
  const signs = [...word.normalize('NFKC')].map(c => (/['’]/.test(c) ? "['’]" : c.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')))
  const edge = side => (/[a-z0-9]/i.test(word.at(side)) ? '\\b' : '')
  return new RegExp(signs.join('') + '|' + edge(0) + signs.join('[\\s-]*') + edge(-1), 'i')
}
export const repoName = url => url.split('/').at(-1)
const layers = (n, t) => [
  [12, [t.title]],
  [6, [...t.tags, ...n.links.map(repoName)]],
  [4, [t.lead]],
  [2, [...t.points.flat(), t.practice]],
  [1, [...n.chapters.map(c => c[1]), n.source, n.author, n.bv, n.group, groupOf(n).en]]
]
/** Notes that contain every word of the query, best match first, each with the passage that matched. */
export function find(query) {
  const words = query.trim().split(/\s+/).filter(Boolean).map(loose)
  if (!words.length) return []
  return notes
    .map(n => {
      const seen = noteLang() === 'en' ? layers(n, read(n)).concat(layers(n, n)) : layers(n, n)
      let score = 0
      let passage = ''
      for (const word of words) {
        const hit = seen.find(([, texts]) => texts.some(s => word.test(s)))
        if (!hit) return null
        score += hit[0]
        if (!passage && hit[0] < 6) passage = hit[1].find(s => word.test(s))
      }
      return { n, score, passage: excerpt(passage || read(n).lead, words) }
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.n.index - b.n.index)
}
/** Cuts a passage around the first match and splits it into plain and marked parts. */
export function excerpt(text, words, around = 46) {
  const first = Math.min(...words.map(w => w.exec(text)?.index ?? Infinity))
  let from = Number.isFinite(first) && first > around ? first - around : 0
  // Start after a comma or a space rather than in the middle of a clause.
  if (from) from += text.slice(from, first).search(/[，。；、,.;\s]\S/) + 1
  let rest = text.slice(from, from + around * 5)
  const parts = [[(from ? '…' : ''), false]]
  while (rest) {
    const hits = words.map(w => w.exec(rest)).filter(m => m?.[0])
    if (!hits.length) break
    const m = hits.reduce((a, b) => (b.index < a.index ? b : a))
    parts.push([rest.slice(0, m.index), false], [m[0], true])
    rest = rest.slice(m.index + m[0].length)
  }
  parts.push([rest + (from + around * 5 < text.length ? '…' : ''), false])
  return parts.filter(p => p[0])
}
