import { useEffect, useState } from 'react'

const VIDEO_URL = '/10月3日(8)-scrub-gop4.mp4'

// Keep the downloaded asset for returning home; no second download or loading screen.
let cachedVideoUrl

export default function useIntroVideo(videoRef) {
  const [status, setStatus] = useState({ progress: cachedVideoUrl ? 100 : 0, ready: Boolean(cachedVideoUrl), failed: false })

  useEffect(() => {
    const video = videoRef.current
    const controller = new AbortController()
    let disposed = false
    let finishTimer
    const timeout = window.setTimeout(() => {
      fail()
      controller.abort()
    }, 30000)

    function fail() {
      if (disposed) return
      window.clearTimeout(timeout)
      window.clearTimeout(finishTimer)
      setStatus({ progress: 0, ready: true, failed: true })
    }

    const decoded = () => {
      window.clearTimeout(timeout)
      if (cachedAtStart) {
        setStatus({ progress: 100, ready: true, failed: false })
        return
      }
      setStatus({ progress: 100, ready: false, failed: false })
      finishTimer = window.setTimeout(() => {
        setStatus({ progress: 100, ready: true, failed: false })
      }, 350)
    }
    const cachedAtStart = Boolean(cachedVideoUrl)
    video.addEventListener('loadeddata', decoded, { once: true })
    video.addEventListener('error', fail)

    async function load() {
      try {
        if (!cachedVideoUrl) {
          const response = await fetch(VIDEO_URL, { signal: controller.signal })
          if (!response.ok) throw new Error('Video download failed')
          const total = Number(response.headers.get('Content-Length'))
          if (!disposed && !(total > 0)) {
            setStatus({ progress: null, ready: false, failed: false })
          }
          const reader = response.body.getReader()
          const chunks = []
          let received = 0
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            chunks.push(value)
            received += value.byteLength
            if (!disposed && total > 0) {
              setStatus({ progress: Math.min(99, Math.floor(received / total * 100)), ready: false, failed: false })
            }
          }
          if (disposed || controller.signal.aborted) return
          cachedVideoUrl = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }))
        }
        if (disposed || controller.signal.aborted) return
        video.src = cachedVideoUrl
        video.load()
      } catch {
        if (!controller.signal.aborted) fail()
      }
    }
    load()

    return () => {
      disposed = true
      controller.abort()
      window.clearTimeout(timeout)
      window.clearTimeout(finishTimer)
      video.removeEventListener('loadeddata', decoded)
      video.removeEventListener('error', fail)
    }
  }, [videoRef])

  return status
}
