import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
const source = readFileSync(new URL('./useIntroVideo.js', import.meta.url), 'utf8')
  .replace(/^import[^\n]*\n/, '').replace('export const', 'const').replace('export default function', 'function')
function setup() {
  let cleanup
  const states = [], timers = new Map()
  class Video extends EventTarget {
    readyState = 0
    load() { this.loads = (this.loads || 0) + 1 }
    pause() { this.paused = true }
    removeAttribute(name) { delete this[name] }
  }
  const video = new Video()
  const context = vm.createContext({
    useState: () => [{}, s => states.push(s)], useEffect: fn => { cleanup = fn() },
    window: { setTimeout: (fn, ms) => { timers.set(ms, fn); return ms }, clearTimeout: id => timers.delete(id) },
  })
  vm.runInContext(source, context); context.useIntroVideo({ current: video })
  return { video, states, timers, cleanup: () => cleanup() }
}
test('first decoded frame unlocks intro without downloading a complete Blob', () => {
  const app = setup()
  assert.match(app.video.src, /scrub-gop4\.mp4$/)
  assert.equal(app.states.length, 0)
  app.video.dispatchEvent(new Event('loadeddata'))
  assert.equal(app.states.at(-1).ready, true)
  assert.equal(app.states.at(-1).failed, false)
  assert.equal(app.timers.size, 0)
  app.cleanup()
})
test('media errors and initial timeout expose the entry fallback', () => {
  for (const error of [false, true]) {
    const app = setup()
    if (error) app.video.dispatchEvent(new Event('error'))
    else app.timers.get(15000)()
    assert.equal(app.states.at(-1).failed, true)
    app.cleanup()
  }
})
test('leaving intro stops download and ignores later media events', () => {
  const app = setup(); app.cleanup()
  app.video.dispatchEvent(new Event('loadeddata'))
  assert.equal(app.states.length, 0)
  assert.equal(app.video.src, undefined)
  assert.equal(app.video.paused, true)
  assert.equal(app.timers.size, 0)
})
