import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'

const source = readFileSync(new URL('./useIntroVideo.js', import.meta.url), 'utf8')
  .replace(/^import .*\n/, '')
  .replace('export default function', 'function')

function setup(fetchImpl) {
  let cleanup
  const states = []
  const timers = new Map()
  class Video extends EventTarget {
    load() { this.loads = (this.loads || 0) + 1 }
  }
  const video = new Video()
  const context = vm.createContext({
    useState: () => [{}, (state) => states.push(state)],
    useEffect: (fn) => { cleanup = fn() },
    fetch: fetchImpl, AbortController, Blob,
    URL: { createObjectURL: () => 'blob:test-video' },
    window: {
      setTimeout: (fn, ms) => { const id = Symbol(); timers.set(id, { fn, ms }); return id },
      clearTimeout: (id) => timers.delete(id),
    },
  })
  vm.runInContext(source, context)
  context.useIntroVideo({ current: video })
  return { video, states, timers, cleanup: () => cleanup(), runTimer: (ms) => {
    const entry = [...timers].find(([, t]) => t.ms === ms)
    assert.ok(entry, `Missing timer ${ms}`)
    timers.delete(entry[0])
    entry[1].fn()
  } }
}

const flush = () => new Promise((resolve) => setImmediate(resolve))

test('download progress waits for all bytes and decoded first frame before 100%', async () => {
  let stream
  const app = setup(async () => new Response(new ReadableStream({ start(c) { stream = c } }), {
    headers: { 'Content-Length': '10' },
  }))
  await flush()
  stream.enqueue(new Uint8Array(5))
  await flush()
  assert.equal(app.states.at(-1).progress, 50)
  assert.equal(app.video.src, undefined)
  stream.enqueue(new Uint8Array(5))
  stream.close()
  await flush()
  assert.equal(app.states.at(-1).progress, 99)
  assert.equal(app.states.at(-1).ready, false)
  assert.equal(app.video.src, 'blob:test-video')
  app.video.dispatchEvent(new Event('loadeddata'))
  assert.equal(app.states.at(-1).progress, 100)
  assert.equal(app.states.at(-1).ready, false)
  app.runTimer(350)
  assert.equal(app.states.at(-1).ready, true)
  assert.equal(app.states.at(-1).failed, false)
  app.cleanup()
  assert.equal(app.timers.size, 0)
})

test('HTTP failure releases loading screen without reporting false 100%', async () => {
  const app = setup(async () => new Response(null, { status: 404 }))
  await flush()
  assert.equal(app.states.at(-1).failed, true)
  assert.equal(app.states.at(-1).ready, true)
  assert.equal(app.states.at(-1).progress, 0)
  app.cleanup()
})

test('timeout aborts pending request and releases loading screen', () => {
  let signal
  const app = setup((_, options) => { signal = options.signal; return new Promise(() => {}) })
  app.runTimer(30000)
  assert.equal(signal.aborted, true)
  assert.equal(app.states.at(-1).failed, true)
  app.cleanup()
})

test('unmount aborts downloading and ignores late completion', async () => {
  let stream
  const app = setup(async () => new Response(new ReadableStream({ start(c) { stream = c } })))
  await flush()
  app.cleanup()
  stream.enqueue(new Uint8Array(5))
  stream.close()
  await flush()
  assert.equal(app.video.src, undefined)
  assert.equal(app.states.length, 1) // Content-Length absent: indeterminate, never false progress.
  assert.equal(app.states[0].progress, null)
  assert.equal(app.timers.size, 0)
})
