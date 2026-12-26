import { test } from 'node:test'
import assert from 'node:assert/strict'
import { auditPrecache } from './index.js'

const app = {
  workerURL: 'https://example.org/hub/sw.js',
  manifestURL: 'meta/app.webmanifest',
  manifest: { start_url: '../#home', icons: [{ src: 'icon.svg' }, { src: './icon.svg#small' }] },
  files: ['./', 'meta/app.webmanifest', 'meta/icon.svg']
}

test('worker and manifest relative paths use different bases', () => {
  assert.deepEqual(auditPrecache(app), { missing: [], external: [] })
})
test('keeps query strings and reports duplicate assets once', () => {
  const result = auditPrecache({ ...app, files: ['./', 'meta/icon.svg?v=1'] })
  assert.deepEqual(result.missing, ['https://example.org/hub/meta/app.webmanifest', 'https://example.org/hub/meta/icon.svg'])
})
test('separates third-party assets', () => {
  const manifest = { start_url: '../', icons: [{ src: '//cdn.example.org/logo.png' }] }
  assert.deepEqual(auditPrecache({ ...app, manifest }), { missing: [], external: ['https://cdn.example.org/logo.png'] })
})
test('rejects absent explicit start URLs and malformed icon entries', () => {
  for (const manifest of [{}, { start_url: './', icons: [{}] }]) {
    assert.throws(() => auditPrecache({ ...app, manifest }), TypeError)
  }
})
