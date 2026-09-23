import { useEffect } from 'react'

export default function useVideoScroll(videoRef, sensitivity = 0.005) {
  useEffect(() => {
    const video = videoRef?.current
    if (!video) return

    let targetTime = 0
    let animating = false
    let ready = false

    const onReady = () => {
      ready = true
      targetTime = video.currentTime
    }
    video.addEventListener('loadedmetadata', onReady)
    if (video.readyState >= 1) {
      ready = true
      targetTime = video.currentTime
    }

    const tick = () => {
      if (!ready || !video.duration) {
        animating = false
        return
      }
      const diff = targetTime - video.currentTime
      if (Math.abs(diff) < 0.0005) {
        animating = false
        return
      }
      video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + diff * 0.12))
      requestAnimationFrame(tick)
    }

    const onWheel = (e) => {
      if (!ready || !video.duration) return

      const atEnd = targetTime >= video.duration - 0.01
      const bodyScrolled = window.scrollY > 1

      if (e.deltaY > 0 && atEnd) {
        document.body.classList.add('scrollable')
        return
      }

      if (e.deltaY < 0 && bodyScrolled) {
        return
      }

      e.preventDefault()

      targetTime = Math.max(0, Math.min(video.duration, targetTime + e.deltaY * sensitivity))

      if (targetTime >= video.duration - 0.01) {
        document.body.classList.add('scrollable')
      } else {
        document.body.classList.remove('scrollable')
      }

      if (!animating) {
        animating = true
        requestAnimationFrame(tick)
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      window.removeEventListener('wheel', onWheel)
      video.removeEventListener('loadedmetadata', onReady)
    }
  }, [videoRef, sensitivity])
}
