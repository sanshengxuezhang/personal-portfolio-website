import { useEffect, useRef } from 'react'
import { PROJECTS } from '../../data/projects'
import styles from './MobileProjects.module.css'

export default function MobileProjects({ initialIndex, onOpenProject }) {
  const list = useRef(null)
  useEffect(() => {
    if (initialIndex != null && initialIndex > 0) list.current?.children[initialIndex]?.scrollIntoView({ block: 'start' })
  }, [initialIndex])
  return (
    <section className={styles.page} data-page="showcase" data-mobile-work="">
      <div className={styles.heading}><span>SELECTED WORK / 2015–2026</span><h1>Cases<span>06</span></h1><p>用视觉呈现产品，让设计连接品牌与用户。</p></div>
      <main ref={list} className={styles.list}>
        {PROJECTS.map((project, index) => (
          <article key={project.id} className={styles.card}>
            <button className={styles.open} onClick={() => onOpenProject(project.id, index)} aria-label={`查看${project.name}`}>
              <div className={styles.cover}><img src={project.image} alt={project.name} width="1600" height="800" loading={index ? 'lazy' : 'eager'} decoding="async" /><span>查看项目 ↗</span></div>
              <div className={styles.meta}><span>{String(index + 1).padStart(2, '0')} / {project.subtitle}</span><time>{project.date}</time></div>
              <h2>{project.name}</h2><p>{project.description}</p>
            </button>
          </article>
        ))}
      </main>
      <footer className={styles.footer}>SANSHENG © 2015–2026</footer>
    </section>
  )
}
