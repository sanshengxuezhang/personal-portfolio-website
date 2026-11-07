import { Localized } from '../../i18n/Language'
import { useEffect, useRef, useState } from 'react'
import items from '../PlaygroundPage/aiVideos.json'
import styles from './AiVideoGallery.module.css'

export default function AiVideoGallery({ active, audioOn, onSetAudio }) {
  const [selected, setSelected] = useState(0)
  const videoRef = useRef(null)
  const pausedMusic = useRef(false)
  const audioState = useRef(audioOn)
  const setAudio = useRef(onSetAudio)
  audioState.current = audioOn
  setAudio.current = onSetAudio
  const restoreMusic = () => {
    if (pausedMusic.current) { pausedMusic.current = false; setAudio.current?.(true) }
  }
  useEffect(() => () => {
    if (pausedMusic.current) { pausedMusic.current = false; setAudio.current?.(true) }
  }, [])
  useEffect(() => {
    if (!active) { videoRef.current?.pause(); restoreMusic() }
  }, [active])
  const item = items[selected] || items[0]
  const select = index => {
    if (index === selected) return
    videoRef.current?.pause()
    restoreMusic()
    setSelected(index)
  }
  return <Localized>{(<main className={styles.layout} aria-label="AI视频作品">
    <div className={styles.frame}>
    <div className={`${styles.stage} ${item.width > item.height ? styles.wide : ''}`}
      style={{ '--video-ratio': `${item.width} / ${item.height}` }}>
      <video key={item.id} ref={videoRef} src={item.video} poster={item.poster}
        controls playsInline preload="none" aria-label={item.title}
        onPlay={() => {
          if (audioState.current && !pausedMusic.current) { pausedMusic.current = true; setAudio.current?.(false) }
        }} onPause={restoreMusic} onEnded={restoreMusic} />
    </div>
    </div>
    <aside className={styles.rail} aria-label="AI视频列表">
      <div className={styles.list}>
        {items.map((entry, index) => <button key={entry.id} type="button"
          className={styles.thumbnail} aria-label={'选择视频：' + entry.title}
          aria-pressed={item.id === entry.id} title={entry.title} onClick={() => select(index)}>
          <img src={entry.thumbnail} alt={entry.title} loading="lazy" decoding="async" />
          <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
        </button>)}
      </div>
    </aside>
  </main>)}</Localized>
}
