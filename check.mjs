import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const load = name => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url), 'utf8'))
const notes = load('notes'),
  paths = load('paths'),
  quiz = load('quiz')
test('100 条投稿，BV 与笔记一一对应', () => {
  assert.equal(notes.length, 100)
  assert.equal(new Set(notes.map(n => n.bv)).size, notes.length)
  assert.deepEqual(
    notes.map(n => n.index),
    Array.from(notes.keys())
  )
  assert.equal(
    notes.reduce((sum, n) => sum + n.duration, 0),
    138706
  )
  for (const [i, n] of notes.entries()) {
    assert.match(n.bv, /^BV1[0-9A-Za-z]{9}$/)
    assert.ok(n.lead && n.title && n.source && n.practice && n.day)
    assert.equal(n.tags.length, 3)
    assert.ok(n.points.length >= 2 && n.points.every(([h, p]) => h && p))
    assert.ok(n.art >= 0 && n.art < 16)
    if (i) assert.ok(notes[i - 1].day >= n.day)
    for (const url of n.links) assert.equal(new URL(url).hostname, 'github.com')
  }
})
test('时间定位严格递增且不超过原片时长', () => {
  for (const n of notes) {
    let last = -1
    for (const [t, label] of n.chapters) {
      assert.ok(Number.isInteger(t) && t > last && t < n.duration && label, n.bv + ' ' + label)
      last = t
    }
  }
})
test('六个主题和六条路线，路线没有重复或缺失条目', () => {
  assert.equal(new Set(notes.map(n => n.group)).size, 6)
  assert.equal(paths.length, 6)
  for (const p of paths) {
    assert.equal(new Set(p.ids).size, p.ids.length)
    assert.ok(p.ids.every(id => notes[id]))
  }
})
test('每道练习都能回到自我进化课程的对应章节', () => {
  assert.equal(notes[1].bv, 'BV1TSmDzZEBT')
  assert.equal(quiz.length, 8)
  for (const q of quiz) {
    assert.ok(q.options[q.answer] && q.explanation)
    assert.ok(notes[1].chapters.some(([t]) => t === q.at))
  }
})
import { monthlyCost } from './cost.mjs'
test('返工率 12.5% 时打平，13% 时每月多花 200 美元', () => {
  assert.deepEqual(monthlyCost(5), { next: 4000, savings: 3000 })
  assert.deepEqual(monthlyCost(12.5), { next: 7000, savings: 0 })
  assert.deepEqual(monthlyCost(13), { next: 7200, savings: -200 })
})
test('知识树的 25 个分支正好覆盖 100 篇笔记', () => {
  const all = Object.entries(load('topics')).flatMap(([group, topics]) =>
    topics.map(t => {
      assert.ok(t.ids.length && t.ids.every(id => notes[id]?.group === group))
      return t.ids
    })
  )
  assert.equal(all.length, 25)
  assert.deepEqual(
    all.flat().sort((a, b) => a - b),
    notes.map(n => n.index)
  )
  assert.equal(new Set(notes.flatMap(n => n.links.map(l => l.split('/').at(-1)))).size, 23)
})
