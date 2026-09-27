import { useEffect, useRef } from 'react'

// 滚轮驱动背景视频逐帧 scrub。滚到结尾时调用一次 onEnd（用于切换到作品主界面），
// 之后不再拦截滚轮事件（放行给轮播的 scroll controller）。
// disabled：外部已离开 intro（如点击 WORK 直接进主界面）时，立即停止拦截滚轮。
export default function useVideoScroll(videoRef, { onEnd, sensitivity = 0.005, disabled = false } = {}, resetKey = 0) {
  const endedRef = useRef(false)
  const onEndRef = useRef(onEnd)
  onEndRef.current = onEnd

  useEffect(() => {
    const video = videoRef?.current
    if (!video) return

    endedRef.current = false // 回到开场时重置“已结束”标记，重新启用滚轮 scrub
    if (disabled) {
      endedRef.current = true // 已直接进入主界面，滚轮放行
      return
    }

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
      if (endedRef.current) return // 已进入主界面，放行给轮播

      e.preventDefault()

      targetTime = Math.max(0, Math.min(video.duration, targetTime + e.deltaY * sensitivity))

      if (targetTime >= video.duration - 0.01) {
        endedRef.current = true
        onEndRef.current?.()
        return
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
  }, [videoRef, sensitivity, resetKey, disabled])
}
