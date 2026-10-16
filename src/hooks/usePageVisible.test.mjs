import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

test('visibility state follows the document and cleans up its listener', () => {
  const source = fs.readFileSync(new URL('./usePageVisible.js', import.meta.url), 'utf8')
    .replace(/^import .*\n/, '').replace('export default function', 'function')
  const document = new EventTarget()
  document.hidden = true
  const values = []
  let cleanup
  const context = vm.createContext({ document,
    useState: initial => [initial(), value => values.push(value)],
    useEffect: fn => { cleanup = fn() },
  })
  vm.runInContext(source, context)
  assert.equal(context.usePageVisible(), false)
  document.hidden = false
  document.dispatchEvent(new Event('visibilitychange'))
  assert.deepEqual(values, [true])
  document.hidden = true
  document.dispatchEvent(new Event('visibilitychange'))
  assert.deepEqual(values, [true, false])
  cleanup()
  document.hidden = false
  document.dispatchEvent(new Event('visibilitychange'))
  assert.deepEqual(values, [true, false])
})
