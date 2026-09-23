import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import styles from './TagButton.module.css'

/**
 * Navigation tag button — black capsule with white text.
 * GSAP-powered hover for smooth transitions.
 *
 * @param {string} label - Display text
 * @param {string} href - Link target
 * @param {boolean} accent - Orange text variant for "联系我"
 * @param {'150' | '120'} width - Tag width variant matching Figma
 * @param {function} onClick - Optional click handler
 */
export default function TagButton({ label, href = '#', accent = false, width = '150', onClick }) {
  const ref = useRef(null)
  const widthClass = width === '120' ? styles.w120 : styles.w150

  useGSAP(() => {
    const el = ref.current
    if (!el) return

    const onEnter = () => gsap.to(el, {
      backgroundColor: '#ffffff',
      color: '#000000',
      duration: 0.3,
      ease: 'power2.out',
    })
    const onLeave = () => gsap.to(el, {
      backgroundColor: '#000000',
      color: accent ? 'rgb(255, 119, 0)' : '#ffffff',
      duration: 0.3,
      ease: 'power2.out',
    })

    el.addEventListener('mouseenter', onEnter)
    el.addEventListener('mouseleave', onLeave)

    return () => {
      el.removeEventListener('mouseenter', onEnter)
      el.removeEventListener('mouseleave', onLeave)
    }
  }, { scope: ref, dependencies: [accent] })

  const handleClick = (e) => {
    if (onClick) {
      e.preventDefault()
      onClick(e)
    }
  }

  return (
    <a
      ref={ref}
      href={href}
      className={`${styles.tag} ${widthClass} ${accent ? styles.accent : ''}`.trim()}
      onClick={handleClick}
    >
      {label}
    </a>
  )
}