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

const project = load('projects')
test('项目实操覆盖 Agent 工程和第一条学习路线，顺序与原片一一对应', () => {
  const actual = project.questions.map(q => q.bv)
  const main = paths[0].ids.map(index => notes[index].bv)
  const expected = new Set([...main,...notes.filter(n=>n.group==='Agent 工程').map(n=>n.bv)])
  assert.equal(actual.length,23)
  assert.deepEqual(actual.slice(0, main.length), main)
  assert.equal(actual.length, expected.size)
  assert.deepEqual(new Set(actual),expected)
})

test('每题可定位到具体工具，选项互异且有唯一答案和解释', () => {
  const used = new Set()
  for (const q of project.questions) {
    assert.ok(q.task && q.question && q.reason,q.bv)
    assert.equal(q.options.length, 3)
    assert.ok(q.options.every(s => s.trim()))
    assert.equal(new Set(q.options).size,3)
    assert.ok(Number.isInteger(q.answer) && q.options[q.answer])
    for(const id of [q.tool, q.also].filter(Boolean)){
      assert.ok(project.tools[id]?.name,q.bv)
      const u = new URL(project.tools[id].href)
      assert.equal(u.protocol,'https:')
      assert.ok(u.hostname==='steinsgatee.github.io' || (u.hostname==='github.com' && u.pathname.startsWith('/SteinsGatee/')))
      used.add(id)
    }
  }
  assert.deepEqual(used,new Set(Object.keys(project.tools)))
})

test('三类训练实测都从相关问题的解析直达演示', () => {
  const replay = project.questions.filter(q => q.record)
  assert.equal(replay.length, 3)
  const anchors = replay.map(q => {
    const u = new URL(q.record.href)
    assert.equal(u.origin + u.pathname, 'https://steinsgatee.github.io/agent-learning/agent-atelier/')
    assert.ok(q.record.label)
    return u.hash
  })
  assert.deepEqual(anchors.sort(), ['#evolve/6', '#multi/5', '#personal/8'])
})
