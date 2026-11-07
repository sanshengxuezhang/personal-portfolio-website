import { Localized } from '../../i18n/Language'
import TopBarControls from '../TopBarControls/TopBarControls'
import BackButton from '../BackButton/BackButton'
import NavMenu from '../NavMenu/NavMenu'
import CardSwap from '../CardSwap/CardSwap'
import styles from './ProjectShowcase.module.css'

export default function TextOverlay({ projects, activeIndex, onSelectProject, audioOn, onToggleAudio, onBack, onNavigate }) {
  const project = projects[activeIndex]

  return (
    <Localized>{(<div className={styles.overlay}>
      {/* 顶部栏 */}
      <BackButton className={styles.menu} onClick={onBack} />
      <TopBarControls
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        audioClassName={styles.audioToggle}
        emailClassName={styles.email}
      />

      {/* 左侧导航（返回键下方） */}
      <NavMenu className={styles.nav} onNavigate={onNavigate} />

      {/* 左上角卡片：滚轮驱动两卡（人物卡 + 竖排标题）3D 循环换位；悬浮切黄色、单击返回 hero */}
      <CardSwap
        className={styles.card}
        cards={['/卡片/卡片-新/卡片.674817649d.webp', '/卡片/卡片-新/卡片-1 (2).841ada46c6.webp']}
        hoverCards={['/卡片/卡片-新/卡片-人物-黄.5f5685e303.webp', '/卡片/卡片-新/卡片-文字-黄.01ed17e48a.webp']}
        onClick={onBack}
      />

      {/* 右上 Cases */}
      <h1 lang="en" className={styles.casesTitle}>Cases</h1>

      {/* 左侧日期行：Launch 标签（卡片左边缘）+ 日期（左边缘与菜单导航对齐） */}
      <span lang="en" className={styles.dateLaunch}>WORK</span>
      <span className={styles.date}>{project.date}</span>

      {/* 左下大序号 */}
      <span className={styles.index}>{String(activeIndex + 1).padStart(2, '0')}</span>

      {/* 右侧项目详情 */}
      <div className={styles.projectInfo}>
        <span className={styles.projectSubtitle}>{project.subtitle}</span>
        <h2 className={styles.projectTitle}>{project.title}</h2>
        <span className={styles.divider} aria-hidden="true" />
        <p className={styles.projectDescription}>{project.description}</p>
      </div>

      {/* 左下作品列表：Scroll 标签（卡片左边缘）+ 项目名称（左边缘与菜单导航对齐） */}
      <span lang="en" className={styles.scrollLabel}>Scroll</span>
      <ul className={styles.productList}>
        {projects.map((p, i) => (
          <li
            key={p.id}
            className={i === activeIndex ? styles.productActive : ''}
            onClick={() => onSelectProject?.(i)}
          >
            {p.name}
          </li>
        ))}
      </ul>
    </div>)}</Localized>
  )
}
