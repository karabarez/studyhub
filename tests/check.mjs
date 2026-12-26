import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { auditPrecache } from '../tools/precache-audit/index.js'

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

const worker = readFileSync(new URL('../sw.js', import.meta.url), 'utf8')
new Script(worker, { filename: 'sw.js' })
const list = worker.match(/const FILES\s*=\s*\[([^\]]+)\]/)?.[1]
assert.ok(list, 'Expected a literal precache list in sw.js')
const files = [...list.matchAll(/['"]([^'"]+)['"]/g)].map(match => match[1])
const manifestURL = html.match(/rel="manifest" href="([^"]+)"/)?.[1]
assert.equal(manifestURL, 'manifest.webmanifest')
const manifest = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'))
assert.deepEqual(auditPrecache({
  workerURL: 'https://example.org/studyhub/sw.js', manifestURL, manifest, files
}), { missing: [], external: [] })
console.log('Checked manifest and offline asset list')
