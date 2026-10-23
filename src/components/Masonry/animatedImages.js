// Animated <img> elements have no pause API: use a poster while scrolling or out of view.
// 同一时间只播放一张动态图（选视口中占比最大的那张），避免多张 5–15MB 动画同时下载。
export default function manageAnimatedImages(container, paused = false) {
  const images = [...container.querySelectorAll('img[data-animation-src]')]
  if (!images.length) return () => {}
  const ratios = new Map()
  let scrolling = false
  let timer
  const pickActive = () => {
    let best = null
    let bestRatio = 0
    for (const [image, ratio] of ratios) {
      if (ratio > bestRatio) { best = image; bestRatio = ratio }
    }
    return best
  }
  const updateImage = (image, active) => {
    const playing = image === active && !scrolling && !document.hidden && !paused
    const src = playing ? image.dataset.animationSrc : image.dataset.poster
    const srcSet = playing ? image.dataset.animationSrcset : ''
    if (srcSet) {
      if (image.getAttribute('srcset') !== srcSet) image.setAttribute('srcset', srcSet)
    } else image.removeAttribute('srcset')
    if (image.getAttribute('src') !== src) image.setAttribute('src', src)
  }
  const update = () => {
    const active = pickActive()
    images.forEach(image => updateImage(image, active))
  }
  update()
  if (paused) return () => {}

  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio > 0) ratios.set(entry.target, entry.intersectionRatio)
        else ratios.delete(entry.target)
      }
      update()
    },
    { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
  )
  images.forEach(image => observer.observe(image))

  const onScroll = event => {
    // Capture both the desktop scroll wrapper and the mobile page scroll root.
    if (event.target !== document && event.target !== window && !event.target.contains?.(container)) return
    if (!scrolling) {
      scrolling = true
      update()
    }
    clearTimeout(timer)
    timer = setTimeout(() => { scrolling = false; update() }, 160)
  }
  window.addEventListener('scroll', onScroll, { capture: true, passive: true })
  document.addEventListener('visibilitychange', update)
  return () => {
    clearTimeout(timer)
    observer.disconnect()
    window.removeEventListener('scroll', onScroll, true)
    document.removeEventListener('visibilitychange', update)
    ratios.clear()
    update()
  }
}
