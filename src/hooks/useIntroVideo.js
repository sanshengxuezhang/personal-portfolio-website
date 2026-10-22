import { useEffect, useState } from 'react'

export const INTRO_VIDEO_URL = '/10月3日(8)-scrub-gop4.mp4'

// Native media loading can display the first frame and seek with HTTP Range;
// it does not need to buffer the entire movie into a Blob before showing it.
export default function useIntroVideo(videoRef) {
  const [status, setStatus] = useState({ progress: null, ready: false, failed: false })
  useEffect(() => {
    const video = videoRef.current
    let disposed = false
    const fail = () => {
      if (!disposed) setStatus({ progress: null, ready: true, failed: true })
      window.clearTimeout(timeout)
    }
    const decoded = () => {
      window.clearTimeout(timeout)
      if (!disposed) setStatus({ progress: 100, ready: true, failed: false })
    }
    const timeout = window.setTimeout(fail, 15000)
    video.addEventListener('loadeddata', decoded)
    video.addEventListener('error', fail)
    video.preload = 'auto'
    video.src = INTRO_VIDEO_URL
    video.load()
    if (video.readyState >= 2) decoded()
    return () => {
      disposed = true
      window.clearTimeout(timeout)
      video.removeEventListener('loadeddata', decoded)
      video.removeEventListener('error', fail)
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [videoRef])
  return status
}
