import { test } from 'node:test'
import assert from 'node:assert'
import { PROJECTS } from './projects.js'

test('PROJECTS has 7 entries with required fields', () => {
  assert.strictEqual(PROJECTS.length, 7)
  const names = new Set()
  for (const p of PROJECTS) {
    assert.ok(p.name, 'missing name')
    assert.ok(p.title, 'missing title')
    assert.ok(p.subtitle, 'missing subtitle')
    assert.match(p.date, /^\d{4}(?:-\d{2}-\d{2})?$/, `${p.name} 的日期必须是 YYYY 或 YYYY-MM-DD`)
    assert.ok(p.description, 'missing description')
    assert.ok(p.image, 'missing image')
    names.add(p.name)
  }
  assert.strictEqual(names.size, 7, 'project names must be unique')
})
