import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
const source = readFileSync(new URL('./useVideoScroll.js', import.meta.url), 'utf8')
  .replace(/^import[^\n]*\n/, '').replace('export default function', 'function')
function setup({ disabled = false, local = true } = {}) {
  const window = new EventTarget(), frames = []
  const video = new EventTarget()
  Object.assign(video, { src: local ? 'blob:complete-video' : '/streaming.mp4', readyState: 2, duration: 10, currentTime: 0, buffered: { length: 0 } })
  let cleanup
  const context = vm.createContext({ useRef: current => ({ current }), useEffect: fn => { cleanup = fn() }, window, requestAnimationFrame: fn => frames.push(fn) })
  vm.runInContext(source, context)
  context.useVideoScroll({ current: video }, { disabled })
  const wheel = new Event('wheel', { cancelable: true })
  wheel.deltaY = 140
  window.dispatchEvent(wheel)
  if (frames.length) frames.shift()()
  return { video, wheel, cleanup: () => cleanup?.() }
}
test('loading gate prevents wheel input from seeking or queuing playback', () => {
  const app = setup({ disabled: true })
  assert.equal(app.video.currentTime, 0)
  assert.equal(app.wheel.defaultPrevented, false)
  app.cleanup()
})
test('complete Blob can scrub even when decoder buffered ranges are still empty', () => {
  const app = setup()
  assert.ok(app.video.currentTime > 0)
  assert.equal(app.wheel.defaultPrevented, true)
  app.cleanup()
})
test('streaming sources retain their buffer boundary', () => {
  const app = setup({ local: false })
  assert.equal(app.video.currentTime, 0)
  app.cleanup()
})
