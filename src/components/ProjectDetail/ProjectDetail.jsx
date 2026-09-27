import { useCallback, useEffect, useRef } from 'react'
import BackButton from '../BackButton/BackButton'
import TopBarControls from '../TopBarControls/TopBarControls'
import NavMenu from '../NavMenu/NavMenu'
import styles from './ProjectDetail.module.css'

// 左侧项目分工信息（角色 + 人员）
const CREDITS = [
  ['项目监制:', '三生'],
  ['前期策划:', '三生'],
  ['后期执行:', '三生'],
  ['项目渲染:', '三生'],
  ['摄影师:', '星星   三生'],
]

export default function ProjectDetail({ project, onBack, audioOn, onToggleAudio, onNavigate }) {
  const scrollRef = useRef(null)
  const railRef = useRef(null) // 缩略图轨道
  const stripRef = useRef(null) // 缩略图列
  const indicatorRef = useRef(null) // 当前可视区域指示框
  const draggingRef = useRef(false)
  const labelRef = useRef(null) // Viauco K1 板块（宽度基准）
  const yearRef = useRef(null) // 2024-2026

  // 2024-2026 无空格无法文本对齐，用 letter-spacing 精确拉伸到与 Viauco K1 等宽，
  // 使两者左右边缘都对齐。
  useEffect(() => {
    const label = labelRef.current
    const year = yearRef.current
    if (!label || !year) return
    const adjust = () => {
      // getBoundingClientRect 提供亚像素宽度；offsetWidth 取整会让
      // 88.3 vs 87.8 都读成 88，差永远为 0，拉伸停不下来。
      const target = label.getBoundingClientRect().width
      // letter-spacing 作用于每个字符之后（含末字符），9 个字符共有 9 个间隙
      // 迭代消除取整误差
      let ls = parseFloat(year.style.letterSpacing) || 0
      for (let i = 0; i < 6; i++) {
        year.style.letterSpacing = `${ls}px`
        const diff = target - year.getBoundingClientRect().width
        if (Math.abs(diff) < 0.1) break
        ls = Math.max(0, ls + diff / 9)
      }
    }
    adjust()
    const ro = new ResizeObserver(adjust)
    ro.observe(label)
    return () => ro.disconnect()
  }, [])

  // 进入详情时回到顶部
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
  }, [project?.id])

  // Esc 返回
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onBack?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onBack])

  // 同步缩略图导航：指示器位置/高度 + 缩略图平移，随滚动与内容尺寸变化更新
  const updateThumb = useCallback(() => {
    const scroller = scrollRef.current
    const rail = railRef.current
    const strip = stripRef.current
    const ind = indicatorRef.current
    if (!scroller || !rail || !strip || !ind) return
    const max = scroller.scrollHeight - scroller.clientHeight
    const r = max > 0 ? scroller.scrollTop / max : 0
    const railH = rail.clientHeight
    const stripH = strip.scrollHeight
    ind.style.height = `${ind.clientWidth}px` // 正方形：高度与宽度（缩略图宽）一致
    const indH = ind.clientHeight
    ind.style.top = `${r * (railH - indH)}px`
    strip.style.transform = `translateY(${-r * Math.max(0, stripH - railH)}px)`
  }, [])

  // 根据鼠标 Y 位置计算滚动位置（点击与拖动共用）
  const seekByClientY = useCallback((clientY) => {
    const scroller = scrollRef.current
    const rail = railRef.current
    const ind = indicatorRef.current
    if (!scroller || !rail || !ind) return
    const rect = rail.getBoundingClientRect()
    const railH = rect.height
    const indH = ind.clientHeight
    const usable = railH - indH
    let y = clientY - rect.top - indH / 2
    y = Math.max(0, Math.min(usable, y))
    const r = usable > 0 ? y / usable : 0
    scroller.scrollTop = r * (scroller.scrollHeight - scroller.clientHeight)
  }, [])

  // 滚动同步指示器
  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    scroller.addEventListener('scroll', updateThumb, { passive: true })
    return () => scroller.removeEventListener('scroll', updateThumb)
  }, [updateThumb])

  // 缩略图内容尺寸变化（图片加载完成）时重新同步
  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    const ro = new ResizeObserver(updateThumb)
    ro.observe(strip)
    return () => ro.disconnect()
  }, [updateThumb])

  // 缩略图轨道：按下即跳转到该位置并开始拖动
  const onRailPointerDown = (e) => {
    e.preventDefault()
    draggingRef.current = true
    railRef.current?.setPointerCapture?.(e.pointerId)
    seekByClientY(e.clientY)
  }

  const onRailPointerMove = (e) => {
    if (!draggingRef.current) return
    seekByClientY(e.clientY)
  }

  const onRailPointerUp = (e) => {
    draggingRef.current = false
    try {
      railRef.current?.releasePointerCapture?.(e.pointerId)
    } catch {
      /* 指针可能已释放 */
    }
  }

  if (!project) return null

  const images = project.detailImages?.length
    ? project.detailImages
    : [project.image]

  return (
    <section className={styles.container} ref={scrollRef}>
      {/* 顶部栏：与主页面一致（返回键 + 音乐开关 + 邮箱）+ 左侧菜单 */}
      <header className={styles.header}>
        <BackButton className={styles.back} onClick={onBack} />
        <NavMenu className={styles.nav} onNavigate={onNavigate} />
        <TopBarControls
          audioOn={audioOn}
          onToggleAudio={onToggleAudio}
          audioClassName={styles.audio}
          emailClassName={styles.email}
        />
        {/* 右侧整体缩略图：鼠标按下/上下拖动控制滚动进度 */}
        <aside
          className={styles.thumbRail}
          ref={railRef}
          onPointerDown={onRailPointerDown}
          onPointerMove={onRailPointerMove}
          onPointerUp={onRailPointerUp}
          aria-label="详情页缩略图导航"
        >
          <div className={styles.thumbStrip} ref={stripRef}>
            {images.map((src, i) => (
              <img
                key={`${src}-${i}`}
                src={src}
                alt=""
                className={styles.thumbImg}
                draggable={false}
                loading="lazy"
              />
            ))}
          </div>
          <div className={styles.thumbIndicator} ref={indicatorRef} />
        </aside>
        {/* 右侧项目标签：Viauco K1，垂直居中 */}
        <p ref={labelRef} className={styles.sideLabel}>
          <span className={styles.sideLabelRow}>
            <span>Viauco</span>
            <span>K1</span>
          </span>
        </p>
        {/* 年份：右侧底部，与左下声明板块同一水平线，宽度与 Viauco K1 对齐 */}
        <span ref={yearRef} className={styles.sideLabelYear}>
          2024-2026
        </span>
        {/* 左侧项目分工（菜单栏下方） */}
        <div className={styles.credits}>
          {CREDITS.map(([role, name]) => (
            <p key={role} className={styles.creditsRow}>
              <span className={styles.creditsRole}>{role}</span>
              <span className={styles.creditsName}>{name}</span>
            </p>
          ))}
        </div>
        {/* 左侧底部声明 */}
        <p className={styles.disclaimer}>
          此处作品仅用展示交流分享，
          <br />
          所有视觉呈现以线上版本为准！
        </p>
      </header>

      <main className={styles.body}>
        {images.map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt={`${project.name} 详情 ${i + 1}`}
            className={styles.image}
            loading="lazy"
            draggable={false}
          />
        ))}
        {!project.detailImages?.length && (
          <p className={styles.placeholder}>
            详情长图待接入（当前为封面占位）。请把长图放入 public/projects/
            并在项目数据 detailImages 中填路径。
          </p>
        )}
      </main>
    </section>
  )
}
