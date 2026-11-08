import { useEffect, useRef } from 'react'

// 滚轮驱动背景视频逐帧 scrub。滚到结尾时调用一次 onEnd（用于切换到作品主界面），
// 之后不再拦截滚轮事件（放行给轮播的 scroll controller）。
// disabled：外部已离开 intro（如点击 WORK 直接进主界面）时，立即停止拦截滚轮。
export default function useVideoScroll(videoRef, { onEnd, sensitivity = 0.005, disabled = false, mobile = false } = {}, resetKey = 0) {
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
    let desiredTime = 0 // 用户滚轮累计的目标位置；缓冲增长后再追上
    let animating = false
    let ready = false
    let disposed = false
    let frame = 0
    let touchY = null

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

    // 目标时间点之前、已缓冲到的最远位置；超出缓冲时停在这里，避免 seek 到未下载区域。
    const bufferedEndAt = (time) => {
      // Intro Blob is assigned only after the entire file has downloaded.
      // buffered can lag behind local decoding; it must not throttle local seeks.
      if (video.src.startsWith('blob:')) return time
      const ranges = video.buffered
      let end = 0
      for (let i = 0; i < ranges.length; i++) {
        if (ranges.start(i) <= time + 0.1) end = Math.max(end, Math.min(ranges.end(i), time))
      }
      return end
    }

    const onReady = () => {
      ready = true
      targetTime = desiredTime = video.currentTime
    }
    video.addEventListener('loadedmetadata', onReady)
    if (video.readyState >= 1) {
      ready = true
      targetTime = desiredTime = video.currentTime
    }

    const finish = () => {
      if (endedRef.current) return
      endedRef.current = true
      onEndRef.current?.()
    }

    const tick = () => {
      if (disposed) return
      if (!ready || !video.duration) {
        animating = false
        return
      }
      // 缓冲增长后自动把目标推进到已下载的位置
      targetTime = Math.min(desiredTime, bufferedEndAt(desiredTime))
      // On phones, finish decoding the current seek before requesting another.
      if (mobile && video.seeking) {
        animating = false
        return
      }
      if (desiredTime >= video.duration - 0.01 && video.currentTime >= video.duration - 0.05) {
        animating = false
        finish()
        return
      }
      const diff = targetTime - video.currentTime
      if (Math.abs(diff) < 0.0005) {
        animating = false // 等待缓冲；progress 事件会重新启动
        return
      }
      const step = mobile
        ? Math.sign(diff) * Math.min(Math.abs(diff), Math.max(1 / 30, Math.abs(diff) * 0.3))
        : diff * 0.12
      video.currentTime = clamp(video.currentTime + step, 0, video.duration)
      if (mobile && video.seeking) animating = false
      else frame = requestAnimationFrame(tick)
    }

    const pump = () => {
      if (animating) return
      animating = true
      frame = requestAnimationFrame(tick)
    }

    // 下载进度增加时继续追赶累计的目标位置
    const onProgress = () => {
      if (ready && desiredTime > video.currentTime + 0.001) pump()
    }
    video.addEventListener('progress', onProgress)
    if (mobile) video.addEventListener('seeked', pump)

    const onWheel = (e) => {
      if (!ready || !video.duration) return
      if (endedRef.current) return // 已进入主界面，放行给轮播

      e.preventDefault()

      // 限制单次滚轮增量：触控板一次快速滑动可能抛出很大的 deltaY，
      // 不限制会直接跨完整段视频，表现为“没有滚动播放、直接进入”。
      const step = clamp(e.deltaY, -140, 140) * sensitivity
      desiredTime = clamp(desiredTime + step, 0, video.duration)
      pump()
    }

    const onTouchStart = (e) => {
      const control = e.target?.closest?.('button, a, input, select, textarea, [role="button"]')
      touchY = e.touches.length === 1 && !control ? e.touches[0].clientY : null
    }
    const onTouchMove = (e) => {
      if (e.touches.length !== 1) { touchY = null; return }
      if (touchY === null || !ready || !video.duration || endedRef.current) return
      const y = e.touches[0].clientY
      e.preventDefault()
      desiredTime = clamp(desiredTime + clamp(touchY - y, -140, 140) * sensitivity * 2.5, 0, video.duration)
      touchY = y
      pump()
    }
    const onTouchEnd = () => { touchY = null }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd)
    window.addEventListener('touchcancel', onTouchEnd)

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      video.removeEventListener('loadedmetadata', onReady)
      video.removeEventListener('progress', onProgress)
      video.removeEventListener('seeked', pump)
    }
  }, [videoRef, sensitivity, resetKey, disabled, mobile])
}
