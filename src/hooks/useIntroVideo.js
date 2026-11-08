import { useEffect, useState } from 'react'

export const INTRO_VIDEO_URL = '/10月3日(8)-scrub-gop4.mp4'
const MOBILE_INTRO_VIDEO_URL = '/intro-mobile-scrub-540p.mp4'

// A complete local Blob avoids network seeks during wheel-driven playback.
// Keep one URL for returning home; the browser releases it when the page closes.
const cachedVideoUrls = new Map()

export default function useIntroVideo(videoRef, mobile = false) {
  const source = mobile ? MOBILE_INTRO_VIDEO_URL : INTRO_VIDEO_URL
  const [status, setStatus] = useState({ progress: 0, ready: false, failed: false })
  useEffect(() => {
    const video = videoRef.current
    const controller = new AbortController()
    let disposed = false
    let timeout
    let assignedUrl
    const pending = progress => {
      if (!disposed && !controller.signal.aborted) setStatus({ progress, ready: false, failed: false })
    }
    const fail = () => {
      if (disposed || controller.signal.aborted) return
      controller.abort()
      window.clearTimeout(timeout)
      if (assignedUrl && assignedUrl === cachedVideoUrls.get(source)) {
        URL.revokeObjectURL(cachedVideoUrl)
        cachedVideoUrls.delete(source)
      }
      setStatus({ progress: null, ready: false, failed: true })
    }
    // Only a stalled request times out: a slow but progressing download may finish.
    const armTimeout = () => {
      window.clearTimeout(timeout)
      timeout = window.setTimeout(fail, 30000)
    }
    const decoded = () => {
      if (disposed || controller.signal.aborted || !assignedUrl) return
      window.clearTimeout(timeout)
      setStatus({ progress: 100, ready: true, failed: false })
    }
    video.addEventListener('loadeddata', decoded)
    video.addEventListener('error', fail)
    pending(cachedVideoUrls.has(source) ? 99 : 0)
    armTimeout()

    async function load() {
      try {
        if (!cachedVideoUrls.has(source)) {
          const response = await fetch(source, { signal: controller.signal })
          if (!response.ok) throw new Error('Video download failed')
          const total = Number(response.headers.get('Content-Length'))
          pending(total > 0 ? 0 : null)
          const reader = response.body.getReader()
          const chunks = []
          let received = 0
          while (true) {
            const { done, value } = await reader.read()
            if (disposed || controller.signal.aborted) return
            if (done) break
            chunks.push(value)
            received += value.byteLength
            armTimeout()
            pending(total > 0 ? Math.min(99, Math.floor(received / total * 100)) : null)
          }
          if (!received || (total > 0 && received !== total)) throw new Error('Incomplete video')
          cachedVideoUrls.set(source, URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' })))
        }
        if (disposed || controller.signal.aborted) return
        assignedUrl = cachedVideoUrls.get(source)
        pending(99)
        video.preload = 'auto'
        video.src = assignedUrl
        armTimeout()
        video.load()
      } catch {
        fail()
      }
    }
    load()
    return () => {
      disposed = true
      controller.abort()
      window.clearTimeout(timeout)
      video.removeEventListener('loadeddata', decoded)
      video.removeEventListener('error', fail)
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [videoRef, source])
  return status
}
