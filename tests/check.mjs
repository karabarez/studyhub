import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1]
assert.ok(script, 'Missing inline application')
new Script(script, { filename: 'index.html' }) // Compile without running browser code.

function data(name) {
  const match = script.match(new RegExp('const\\s+' + name + '\\s*=\\s*([\\s\\S]*?)\\s*;\\s*(?:\\n|$)'))
  assert.ok(match, 'Missing JSON declaration for ' + name)
  return JSON.parse(match[1])
}

const chapters = data('chapters')
const coverage = data('syllabusCoverage')
const topics = Array.from({ length: 11 }, (_, i) => i + 1)
for (const list of [chapters, coverage]) {
  assert.deepEqual(list.map(item => item.n), topics, 'Expected topics 1 through 11 in order')
}
const seen = new Set()
for (const chapter of chapters) {
  assert.ok(chapter.title.trim() && chapter.quiz.q.trim() && chapter.quiz.a.trim(), 'Incomplete chapter ' + chapter.n)
  const { outcomes } = coverage[chapter.n - 1]
  assert.ok(outcomes.length, 'Missing outcomes in chapter ' + chapter.n)
  for (const [id, description] of outcomes) {
    assert.ok(id.startsWith(chapter.n + '.'), 'Misplaced outcome ' + id)
    assert.ok(description.trim(), 'Empty outcome ' + id)
    assert.ok(!seen.has(id), 'Duplicate outcome ' + id)
    seen.add(id)
  }
}
const papers = data('paperNames')
assert.equal(new Set(papers).size, papers.length, 'Duplicate paper storage key')
console.log('Checked', chapters.length, 'chapters,', seen.size, 'outcomes and', papers.length, 'papers')
