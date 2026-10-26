import test from 'node:test'
import assert from 'node:assert/strict'
import manageAnimatedImages from './animatedImages.js'

const flush = () => new Promise(resolve => setTimeout(resolve, 40))

test('animations wait for their download, prefetch ahead, keep playing while scrolling, and yield to overlays', async t => {
  const page = new EventTarget()
  const viewport = new EventTarget()
  page.hidden = false
  viewport.innerHeight = 900
  let observer
  let cleanup = () => {}
  let loads = 0
  class Observer {
    constructor(callback) { this.callback = callback; observer = this; this.observed = [] }
    observe(image) { this.observed.push(image) }
    disconnect() { this.disconnected = true }
    show(image, isIntersecting, ratio = 1) {
      this.callback([{ target: image, isIntersecting, intersectionRatio: isIntersecting ? ratio : 0 }])
    }
  }
  // 预取用的 <img>：设置 src 后立刻异步触发 onload。
  class FakeImage {
    set src(value) { this._src = value; loads += 1; setTimeout(() => this.onload?.(), 0) }
    get src() { return this._src }
    decode() { return Promise.resolve() }
  }
  const previous = Object.fromEntries(['document', 'window', 'IntersectionObserver', 'Image'].map(key => [key, globalThis[key]]))
  Object.assign(globalThis, { document: page, window: viewport, IntersectionObserver: Observer, Image: FakeImage })
  t.after(() => {
    cleanup()
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key]
      else globalThis[key] = value
    }
  })
  const image = (name, top) => {
    const attributes = new Map([['src', `${name}.webp`], ['sizes', '320px']])
    return {
      dataset: { animationSrc: `${name}.webp`, animationSrcset: `${name}.webp 720w`, poster: `${name}-poster.webp` },
      getAttribute: key => attributes.get(key),
      setAttribute: (key, value) => attributes.set(key, value),
      removeAttribute: key => attributes.delete(key),
      rect: { top, bottom: top + 200 },
      getBoundingClientRect() { return this.rect },
    }
  }
  const first = image('first', -1200)
  const second = image('second', 6000)
  const container = { querySelectorAll: () => [first, second] }
  const stop = cleanup = manageAnimatedImages(container)

  assert.equal(first.getAttribute('src'), 'first-poster.webp', 'offscreen animation must release its animated source')
  await flush()
  assert.equal(loads, 0, 'nothing far from the viewport is fetched')

  // 提前 300px 预取：只下载，不播放。
  second.rect = { top: 1000, bottom: 1200 }
  viewport.dispatchEvent(new Event('scroll'))
  await flush()
  assert.equal(loads, 1, 'images within 300px of the viewport are prefetched')
  assert.equal(second.getAttribute('src'), 'second-poster.webp', 'prefetch must not start playback')

  // 进入视口：先静帧，等预取完成后才切动画。
  observer.show(first, true)
  assert.equal(first.getAttribute('src'), 'first-poster.webp', 'poster stays until the animation is downloaded')
  await flush()
  assert.equal(first.getAttribute('src'), 'first.webp')
  assert.equal(first.getAttribute('srcset'), 'first.webp 720w')

  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(first.getAttribute('srcset'), 'first.webp 720w', 'unchanged playback must retain responsive sources')

  // 滚轮滑动不再打断播放。
  viewport.dispatchEvent(new Event('scroll'))
  assert.equal(first.getAttribute('src'), 'first.webp', 'scrolling must not stop a visible animation')

  // 已经预取好的图，滚到视口立刻播放，不再下载。
  observer.show(second, true, 0.8)
  assert.equal(second.getAttribute('src'), 'second.webp', 'prefetched animation plays immediately')
  assert.equal(loads, 2, 'no extra download for the prefetched image')

  // 同时可见的多张一起播放。
  observer.show(first, true, 0.6)
  assert.equal(first.getAttribute('src'), 'first.webp')
  assert.equal(second.getAttribute('src'), 'second.webp')

  // 离开视口 → 静帧；再回来 → 因为有缓存，立刻播放。
  observer.show(first, false)
  assert.equal(first.getAttribute('src'), 'first-poster.webp')
  observer.show(first, true)
  assert.equal(first.getAttribute('src'), 'first.webp', 'cached animation resumes without a reload')
  assert.equal(loads, 2)

  // 切到后台 / 打开原图弹窗 → 全部静帧。
  page.hidden = true
  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(first.getAttribute('src'), 'first-poster.webp')
  assert.equal(second.getAttribute('src'), 'second-poster.webp')
  page.hidden = false
  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(first.getAttribute('src'), 'first.webp')
  assert.equal(second.getAttribute('src'), 'second.webp')

  stop()
  await flush()
  assert.equal(observer.disconnected, true)
  assert.equal(first.getAttribute('src'), 'first-poster.webp', 'cleanup must not leave animations running')
  assert.equal(second.getAttribute('src'), 'second-poster.webp')

  const pause = manageAnimatedImages(container, true)
  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(first.getAttribute('src'), 'first-poster.webp')
  assert.equal(second.getAttribute('src'), 'second-poster.webp', 'an open lightbox keeps the wall static')
  pause()
})
