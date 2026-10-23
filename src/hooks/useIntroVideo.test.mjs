import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
const source = readFileSync(new URL('./useIntroVideo.js', import.meta.url), 'utf8')
  .replace(/^import[^\n]*\n/, '').replace('export const', 'const').replace('export default function', 'function')
const flush = () => new Promise(resolve => setImmediate(resolve))
function setup({ total = '10', ok = true } = {}) {
  let cleanup, pendingRead, signal, fetches = 0
  const states = [], timers = new Map(), blobs = []
  class Video extends EventTarget {
    readyState = 0
    load() { this.loads = (this.loads || 0) + 1 }
    pause() { this.paused = true }
    removeAttribute(name) { delete this[name] }
  }
  const context = vm.createContext({
    useState: () => [{}, s => states.push(s)], useEffect: fn => { cleanup = fn() },
    window: { setTimeout: (fn, ms) => { timers.set(ms, fn); return ms }, clearTimeout: id => timers.delete(id) },
    AbortController, Blob,
    URL: { createObjectURL: blob => { blobs.push(blob); return `blob:video-${blobs.length}` }, revokeObjectURL() {} },
    fetch: async (_url, options) => {
      fetches++; signal = options.signal
      return { ok, headers: { get: () => total }, body: { getReader: () => ({ read: () => new Promise(resolve => { pendingRead = resolve }) }) } }
    },
  })
  vm.runInContext(source, context)
  const mount = () => { const video = new Video(); context.useIntroVideo({ current: video }); return video }
  const video = mount()
  return { video, states, timers, blobs, mount, get fetches() { return fetches }, get signal() { return signal }, cleanup: () => cleanup(),
    chunk: async bytes => { await flush(); pendingRead({ done: false, value: new Uint8Array(bytes) }); await flush() },
    finish: async () => { await flush(); pendingRead({ done: true }); await flush() },
  }
}
test('scroll readiness waits for complete download AND decoded first frame; progress follows bytes', async () => {
  const app = setup()
  app.video.dispatchEvent(new Event('loadeddata'))
  assert.notEqual(app.states.at(-1)?.ready, true, 'a first frame must not enable scrub before download completes')
  await app.chunk(4)
  assert.equal(app.states.at(-1).progress, 40)
  assert.equal(app.states.at(-1).ready, false)
  app.video.dispatchEvent(new Event('loadeddata'))
  assert.equal(app.states.at(-1).ready, false)
  assert.equal(app.video.src, undefined)
  await app.chunk(6)
  assert.equal(app.states.at(-1).progress, 99)
  await app.finish()
  assert.equal(app.blobs[0].size, 10)
  assert.match(app.video.src, /^blob:/)
  assert.equal(app.states.at(-1).ready, false)
  app.video.dispatchEvent(new Event('loadeddata'))
  assert.equal(app.states.at(-1).ready, true)
  assert.equal(app.states.at(-1).progress, 100)
  assert.equal(app.timers.size, 0)
  app.cleanup()
})
test('missing Content-Length stays indeterminate until full download and decoding', async () => {
  const app = setup({ total: null })
  await app.chunk(7)
  assert.equal(app.states.at(-1).progress, null)
  assert.equal(app.states.at(-1).ready, false)
  await app.finish()
  app.video.dispatchEvent(new Event('loadeddata'))
  assert.equal(app.states.at(-1).progress, 100)
  app.cleanup()
})
test('HTTP failure or stalled download offers fallback without enabling scrub', async () => {
  for (const ok of [false, true]) {
    const app = setup({ ok }); await flush()
    if (ok) [...app.timers.values()][0]()
    assert.equal(app.states.at(-1).failed, true)
    assert.equal(app.states.at(-1).ready, false)
    assert.equal(app.signal.aborted, true)
    app.cleanup()
  }
})
test('leaving during download aborts and ignores late chunks and media events', async () => {
  const app = setup(); await app.chunk(2); app.cleanup()
  const count = app.states.length
  await app.chunk(8)
  app.video.dispatchEvent(new Event('loadeddata'))
  assert.equal(app.signal.aborted, true)
  assert.equal(app.states.length, count)
  assert.equal(app.blobs.length, 0)
  assert.equal(app.video.src, undefined)
  assert.equal(app.video.paused, true)
  assert.equal(app.timers.size, 0)
})
test('returning home reuses full video but waits for the new video element to decode', async () => {
  const app = setup(); await app.chunk(10); await app.finish()
  app.video.dispatchEvent(new Event('loadeddata'))
  const url = app.video.src; app.cleanup()
  const returned = app.mount()
  assert.equal(returned.src, url)
  assert.equal(app.fetches, 1)
  assert.equal(app.states.at(-1).ready, false)
  returned.dispatchEvent(new Event('loadeddata'))
  assert.equal(app.states.at(-1).ready, true)
  app.cleanup()
})
