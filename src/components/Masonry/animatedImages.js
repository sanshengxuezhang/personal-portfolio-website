// Animated <img> elements have no pause API: use a poster while scrolling or out of view.
export default function manageAnimatedImages(container, paused = false) {
  const images = [...container.querySelectorAll('img[data-animation-src]')]
  if (!images.length) return () => {}
  const visible = new Set()
  let scrolling = false
  let timer
  const updateImage = image => {
    const playing = visible.has(image) && !scrolling && !document.hidden && !paused
    const src = playing ? image.dataset.animationSrc : image.dataset.poster
    const srcSet = playing ? image.dataset.animationSrcset : ''
    if (srcSet) {
      if (image.getAttribute('srcset') !== srcSet) image.setAttribute('srcset', srcSet)
    } else image.removeAttribute('srcset')
    if (image.getAttribute('src') !== src) image.setAttribute('src', src)
  }
  const update = () => images.forEach(updateImage)
  update()
  if (paused) return () => {}

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target)
      else visible.delete(entry.target)
      updateImage(entry.target)
    }
  })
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
    visible.clear()
    update()
  }
}
