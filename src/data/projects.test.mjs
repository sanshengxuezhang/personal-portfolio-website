import { test } from 'node:test'
import assert from 'node:assert'
import { PROJECTS } from './projects.js'

test('PROJECTS has 6 entries with required fields', () => {
  assert.strictEqual(PROJECTS.length, 6)
  const names = new Set()
  for (const p of PROJECTS) {
    assert.ok(p.name, 'missing name')
    assert.ok(p.title, 'missing title')
    assert.ok(p.subtitle, 'missing subtitle')
    assert.ok(p.description, 'missing description')
    assert.ok(p.image, 'missing image')
    names.add(p.name)
  }
  assert.strictEqual(names.size, 6, 'project names must be unique')
})
