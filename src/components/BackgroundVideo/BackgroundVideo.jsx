import styles from './BackgroundVideo.module.css'

/**
 * Full-viewport background video — scroll-driven frame scrub.
 *
 * Figma spec (node 61:1635):
 *   - Image fill, scaleMode=FILL, preserveRatio=true
 *   - 1920×1080 covering the entire frame
 *
 * Video playback is controlled externally via scroll position
 * (see useVideoScroll hook).
 *
 * @param {React.RefObject} videoRef - ref to attach to <video>
 */
export default function BackgroundVideo({ videoRef }) {
  return (
    <div className={styles.container}>
      <video
        ref={videoRef}
        className={styles.video}
        muted
        loop
        playsInline
        preload="auto"
        poster="/hero-first-frame.webp"
      />
    </div>
  )
}
