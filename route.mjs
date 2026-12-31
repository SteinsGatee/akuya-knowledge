// Every page has its own address after the #, so links, bookmarks and the back button all work.
import { byBV, groups, labByBV, paths, topicsIn } from './words.mjs'

export function locate(hash = location.hash) {
  let text = hash.slice(1)
  try {
    text = decodeURIComponent(text)
  } catch {}
  const [page, a, b] = text.split('/')
  if (byBV.has(page)) return { page: 'note', n: byBV.get(page) }
  if (page === 'agent-labs') return { page: 'labs', bv: labByBV.has(a) ? a : null }
  if (page === 'paths') return { page, i: paths[a - 1] ? a - 1 : null }
  if (page === 'notes') return { page, query: text.slice(6) }
  if (page === 'saved') return { page }
  const group = page === 'topics' && groups.find(g => g.slug === a)
  if (group) return { page: 'topic', group, part: topicsIn(group)[b - 1] ? b - 1 : null }
  return { page: 'home', lost: !!text }
}

let tell = () => {}
let here = location.hash
/** fn gets { place, y, left, quiet }. y is where the page was when the reader left it, or null. */
export const onVisit = fn => (tell = fn)
function arrive(y, quiet = false) {
  const left = here
  here = location.hash
  tell({ place: locate(), y, left, quiet })
}
/** Browsers refuse too many address changes in a row. The page works without them. */
function address(how, state, url) {
  try {
    history[how](state, '', url)
  } catch {}
}
export const hold = () => address('replaceState', { ...history.state, y: Math.round(scrollY) })
export const search = query => 'notes' + (query.trim() ? '/' + encodeURIComponent(query) : '')
/** state.from remembers which list a note was opened from. quiet keeps focus and scroll alone. */
export function go(to, state = null, { replace = false, quiet = false } = {}) {
  hold()
  address(replace ? 'replaceState' : 'pushState', state, to ? '#' + to : location.pathname + location.search)
  arrive(null, quiet)
}
/** Follows the search box without counting as a new page. */
export function rename(to) {
  address('replaceState', history.state, '#' + to)
  here = location.hash
}
/** If the address asks for a language, a reload should bring back the one last chosen. */
export function speaking(lang) {
  const url = new URL(location)
  if (!url.searchParams.has('lang')) return
  url.searchParams.set('lang', lang)
  address('replaceState', history.state, url)
}
history.scrollRestoration = 'manual'
addEventListener('popstate', e => arrive(e.state?.y ?? null))
let timer = 0
addEventListener(
  'scroll',
  () => {
    clearTimeout(timer)
    timer = setTimeout(hold, 160)
  },
  { passive: true }
)
