// Animated <img> elements have no pause API: use a poster out of view, or while hidden.
// 视口内的动态图先在后台把动画源完整下载并解码，就绪后才切换播放；
// 下载期间保持静帧。离视口还有 300px 时就开始预取，滚到时通常已经就绪。
// 滚轮滑动不打断已开始的播放。

const PRELOAD_MARGIN = 300

const nextFrame = callback =>
  typeof requestAnimationFrame === 'function' ? requestAnimationFrame(callback) : setTimeout(callback, 16)

export default function manageAnimatedImages(container, paused = false) {
  const images = [...container.querySelectorAll('img[data-animation-src]')]
  if (!images.length) return () => {}
  const visible = new Set()
  const loaded = new Set() // 已经下载+解码完成的动画源
  const pending = new Map() // src -> Promise，避免同一个源重复下载
  let queued = false
  let disposed = false

  const canPlay = image => visible.has(image) && !document.hidden && !paused

  const showPoster = image => {
    const poster = image.dataset.poster
    if (image.getAttribute('srcset')) image.removeAttribute('srcset')
    if (image.getAttribute('src') !== poster) image.setAttribute('src', poster)
  }

  const showAnimation = image => {
    const src = image.dataset.animationSrc
    const srcSet = image.dataset.animationSrcset
    if (srcSet) {
      if (image.getAttribute('srcset') !== srcSet) image.setAttribute('srcset', srcSet)
    } else image.removeAttribute('srcset')
    if (image.getAttribute('src') !== src) image.setAttribute('src', src)
  }

  // 后台预取：用和真实 <img> 相同的 srcset/sizes，命中同一份缓存。
  const preload = image => {
    const src = image.dataset.animationSrc
    if (!src || loaded.has(src) || pending.has(src)) return
    const task = new Promise(resolve => {
      const probe = new Image()
      const srcSet = image.dataset.animationSrcset
      const sizes = image.getAttribute('sizes')
      probe.onload = () => {
        if (typeof probe.decode !== 'function') return resolve(true)
        probe.decode().then(() => resolve(true)).catch(() => resolve(true))
      }
      probe.onerror = () => resolve(false)
      if (sizes) probe.sizes = sizes
      if (srcSet) probe.srcset = srcSet
      probe.src = src
    })
    pending.set(src, task)
    task.then(ok => {
      pending.delete(src)
      if (!ok) return
      loaded.add(src)
      if (!disposed) update()
    })
  }

  // 用几何位置判断预取，而不是 IntersectionObserver：
  // 照片墙本身在滚动容器里，外层容器会把没滚到的部分裁掉，rootMargin 扩不出去。
  const prefetchNearby = () => {
    const limit = (typeof window !== 'undefined' && window.innerHeight ? window.innerHeight : 0) + PRELOAD_MARGIN
    for (const image of images) {
      if (loaded.has(image.dataset.animationSrc)) continue
      if (typeof image.getBoundingClientRect !== 'function') continue
      const rect = image.getBoundingClientRect()
      if (rect.top < limit && rect.bottom > -PRELOAD_MARGIN) preload(image)
    }
  }
  const schedulePrefetch = () => {
    if (queued) return
    queued = true
    nextFrame(() => {
      queued = false
      if (!disposed) prefetchNearby()
    })
  }

  const updateImage = image => {
    if (!canPlay(image)) {
      showPoster(image)
      return
    }
    if (loaded.has(image.dataset.animationSrc)) {
      showAnimation(image)
      return
    }
    // 已经进视口但还没就绪：保持静帧，并兜底触发一次下载。
    showPoster(image)
    preload(image)
  }
  const update = () => images.forEach(updateImage)

  update()
  if (paused) return () => {}

  // 播放判定：严格按是否真的在视口内。
  const playback = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio > 0) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      update()
      schedulePrefetch()
    },
    { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
  )
  images.forEach(image => playback.observe(image))

  window.addEventListener('scroll', schedulePrefetch, { capture: true, passive: true })
  window.addEventListener('resize', schedulePrefetch)
  document.addEventListener('visibilitychange', update)
  schedulePrefetch()

  return () => {
    disposed = true
    playback.disconnect()
    window.removeEventListener('scroll', schedulePrefetch, true)
    window.removeEventListener('resize', schedulePrefetch)
    document.removeEventListener('visibilitychange', update)
    visible.clear()
    images.forEach(showPoster)
  }
}
