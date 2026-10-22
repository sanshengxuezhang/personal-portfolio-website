import test from 'node:test'
import assert from 'node:assert/strict'
import manageAnimatedImages from './animatedImages.js'

test('only visible animations play, yield to scrolling and overlays, and release listeners', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const page = new EventTarget()
  const viewport = new EventTarget()
  page.hidden = false
  let observer
  let cleanup = () => {}
  class Observer {
    constructor(callback) { this.callback = callback; observer = this; this.observed = [] }
    observe(image) { this.observed.push(image) }
    disconnect() { this.disconnected = true }
    show(image, isIntersecting) { this.callback([{ target: image, isIntersecting }]) }
  }
  const previous = Object.fromEntries(['document', 'window', 'IntersectionObserver'].map(key => [key, globalThis[key]]))
  Object.assign(globalThis, { document: page, window: viewport, IntersectionObserver: Observer })
  t.after(() => {
    cleanup()
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key]
      else globalThis[key] = value
    }
  })
  const image = name => {
    const attributes = new Map([['src', `${name}.webp`], ['srcset', `${name}.webp 720w`]])
    return {
      dataset: { animationSrc: `${name}.webp`, animationSrcset: `${name}.webp 720w`, poster: `${name}-poster.webp` },
      getAttribute: key => attributes.get(key),
      setAttribute: (key, value) => attributes.set(key, value),
      removeAttribute: key => attributes.delete(key),
    }
  }
  const first = image('first')
  const second = image('second')
  const container = { querySelectorAll: () => [first, second] }
  const stop = cleanup = manageAnimatedImages(container)
  assert.equal(first.getAttribute('src'), 'first-poster.webp', 'offscreen animation must release its animated source')
  assert.equal(first.getAttribute('srcset'), undefined)
  observer.show(first, true)
  assert.equal(first.getAttribute('src'), 'first.webp')
  assert.equal(first.getAttribute('srcset'), 'first.webp 720w')
  assert.equal(second.getAttribute('src'), 'second-poster.webp')
  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(first.getAttribute('srcset'), 'first.webp 720w', 'unchanged playback must retain responsive sources')

  // Captured scroll events can come from either desktop or mobile scroll roots.
  const scroll = new Event('scroll')
  Object.defineProperty(scroll, 'target', { value: page })
  viewport.dispatchEvent(scroll)
  assert.equal(first.getAttribute('src'), 'first-poster.webp')
  t.mock.timers.tick(100)
  viewport.dispatchEvent(scroll)
  t.mock.timers.tick(159)
  assert.equal(first.getAttribute('src'), 'first-poster.webp', 'continuous scrolling must not restart decoding')
  t.mock.timers.tick(1)
  assert.equal(first.getAttribute('src'), 'first.webp')

  observer.show(first, false)
  observer.show(second, true)
  assert.equal(first.getAttribute('src'), 'first-poster.webp')
  assert.equal(second.getAttribute('src'), 'second.webp')
  page.hidden = true
  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(second.getAttribute('src'), 'second-poster.webp')
  page.hidden = false
  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(second.getAttribute('src'), 'second.webp')

  viewport.dispatchEvent(scroll)
  stop()
  assert.equal(observer.disconnected, true)
  t.mock.timers.tick(500)
  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(second.getAttribute('src'), 'second-poster.webp', 'cleanup must prevent delayed restart')

  const pause = manageAnimatedImages(container, true)
  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(first.getAttribute('src'), 'first-poster.webp')
  assert.equal(second.getAttribute('src'), 'second-poster.webp', 'an open lightbox keeps the wall static')
  pause()
})
