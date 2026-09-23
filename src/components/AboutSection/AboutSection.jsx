import { forwardRef, useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import styles from './AboutSection.module.css'

/**
 * About section — pixel-perfect Figma node 239:10.
 * Contains: ABOUT ME, KEY COMPETENCIES, WORK EXPERIENCE.
 * @param {boolean} visible — triggers entrance animation when true.
 */
const AboutSection = forwardRef(function AboutSection({ visible = false, scrollOffset = 0 }, ref) {
  const innerRef = useRef(null)
  const startedRef = useRef(false)
  const preHiddenRef = useRef(false)
  const rafRef = useRef(null)

  // Pre-hide all animated elements BEFORE browser paints (useLayoutEffect runs sync after DOM, before paint)
  useLayoutEffect(() => {
    if (!visible || !innerRef.current || preHiddenRef.current) return
    preHiddenRef.current = true

    const aboutEl = innerRef.current.querySelector('[data-section="about"]')
    if (aboutEl) {
      gsap.set(aboutEl.querySelector('.sec-avatar'), { scale: 0.85, opacity: 0 })
      gsap.set([
        aboutEl.querySelector('.sec-name'),
        aboutEl.querySelector('.sec-title-job'),
        aboutEl.querySelector('.sec-bio'),
      ], { clipPath: 'inset(0 100% 0 0)' })
    }

    const handwritingImg = innerRef.current.querySelector('[data-section="skills"] img')
    if (handwritingImg) {
      gsap.set(handwritingImg, { opacity: 0 })
    }

    const expContentCols = innerRef.current.querySelectorAll('.sec-exp-timeline, .sec-exp-content')
    if (expContentCols.length) {
      gsap.set(expContentCols, { x: -50, opacity: 0 })
    }

    // Pre-hide section titles for scale-in animation
    const secTitles = innerRef.current.querySelectorAll('.sec-title')
    if (secTitles.length) {
      gsap.set(secTitles, { opacity: 0 })
    }
  }, [visible])

  // rAF polling: animate each section when it scrolls into view
  // Only depends on `visible` — once started, runs until all sections animated
  useEffect(() => {
    if (!visible || !innerRef.current) return

    const canvasH = innerRef.current.closest('[class*="canvas"]')?.getBoundingClientRect().height || 1080
    let active = true

    const ctx = gsap.context(() => {
      const tick = () => {
        if (!active) return

        // About Me
        const aboutEl = innerRef.current.querySelector('[data-section="about"]')
        if (aboutEl && aboutEl.getBoundingClientRect().top < canvasH * 0.8) {
          if (!aboutEl.dataset.animated) {
            aboutEl.dataset.animated = '1'
            startedRef.current = true

            const tl = gsap.timeline()
            tl.to(aboutEl.querySelector('.sec-title'), {
              opacity: 1, duration: 0.6, ease: 'power2.out',
            })
            tl.to(aboutEl.querySelector('.sec-avatar'), { scale: 1, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0.2)
            tl.to([
              aboutEl.querySelector('.sec-name'),
              aboutEl.querySelector('.sec-title-job'),
              aboutEl.querySelector('.sec-bio'),
            ], { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power3.inOut' }, 0.1)
          }
        }

        // Handwriting image
        const skillsEl = innerRef.current.querySelector('[data-section="skills"]')
        if (skillsEl && skillsEl.getBoundingClientRect().top < canvasH * 0.8) {
          if (!skillsEl.dataset.animated) {
            skillsEl.dataset.animated = '1'
            startedRef.current = true
            const img = skillsEl.querySelector('img')
            if (img) {
              gsap.to(img, { opacity: 1, duration: 0.8, ease: 'power2.out' })
            }
          }
        }

        // Work Experience
        const expEl = innerRef.current.querySelector('[data-section="exp"]')
        if (expEl && expEl.getBoundingClientRect().top < canvasH * 0.8) {
          if (!expEl.dataset.animated) {
            expEl.dataset.animated = '1'
            startedRef.current = true
            const etl = gsap.timeline()
            etl.to(expEl.querySelector('.sec-title'), {
              opacity: 1, duration: 0.6, ease: 'power2.out',
            })
            etl.to(expEl.querySelectorAll('.sec-exp-timeline, .sec-exp-content'), {
              x: 0, opacity: 1, duration: 0.9, stagger: 0.35, ease: 'power3.out',
            }, 0.1)
          }
        }

        const allDone = ['about', 'skills', 'exp'].every(
          s => innerRef.current.querySelector(`[data-section="${s}"]`)?.dataset.animated
        )
        if (!allDone) {
          rafRef.current = requestAnimationFrame(tick)
        }
      }
      rafRef.current = requestAnimationFrame(tick)
    }, innerRef.current)

    return () => {
      active = false
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (!startedRef.current) ctx.revert()
    }
  }, [visible])

  return (
    <div ref={ref} className={styles.container}>
      <div ref={innerRef} className={styles.inner}>

        {/* ===== ABOUT ME ===== */}
        <div data-section="about" className={styles.aboutBlock}>
          <h2 className={`sec-title ${styles.sectionTitle}`} style={{ fontSize: '54px' }}>ABOUT ME</h2>
          <img className={styles.logo} src="/三生logo-1.png" alt="Logo" />
          <div className={styles.profileRow}>
            <img className={`sec-avatar ${styles.avatar}`} src="/about-avatar.png" alt="三生" />
            <div className={styles.aboutRight}>
              <div className={`sec-name-row ${styles.nameRow}`}>
                <span className={`sec-name ${styles.nameText}`}>三生</span>
                <span className={`sec-title-job ${styles.titleText}`}>视觉设计总监</span>
              </div>
              <p className={`sec-bio ${styles.bioText}`}>
                10年设计经验，具备全案设计能力，多年甲方3C设计管理经验，擅长营销思维，<br/>
                能把控不同设计风格与流程。擅长平面设计、三维设计、AIGC、VibeCoding、<br/>
                摄影摄像、短视频（编导、拍摄、后期）、C4D建模渲染、Figma、会Agent<br/>
                思维将设计流程做得更高效。
              </p>
            </div>
          </div>
        </div>

        {/* ===== HANDWRITING IMAGE ===== */}
        <div data-section="skills" className={styles.skillsBlock}>
          <img src="/英文手写-1.png" alt="" className={styles.handwritingImg} />
        </div>

        {/* ===== WORK EXPERIENCE ===== */}
        <div data-section="exp" className={styles.experienceBlock}>
          <h2 className={`sec-title ${styles.sectionTitle}`} style={{ fontSize: '54px' }}>WORK EXPERIENCE</h2>
          <div className={styles.expContainer}>

            {/* Single vertical line */}
            <div className={styles.timelineBar} />

            {/* Rows */}
            <div className={styles.expRows}>

              {/* Row 1 — Figma 295-44 Frame 43 */}
              <div className={`sec-exp-item ${styles.expRow}`}>
                <span className={styles.timelineDot} />
                <div className={`sec-exp-timeline ${styles.expRowTimeline}`}>
                  <span className={styles.timelineYear}>2015-2017</span>
                  <span className={styles.timelineJob}>平面设计师</span>
                </div>
                <div className={`sec-exp-content ${styles.expRowContent}`}>
                  <span className={styles.companyName}>深圳亚际传播有限公司</span>
                  <p className={styles.expDetail}>
                    负责公司各类乙方业务，包括logo/VI设计、海报、画册、PPT等设计。<br/>
                    配合公司策划完成承接活动的一系列设计，包括微信H5设计、主视觉<br/>设计、活动各类物料设计。配合3D设计师完成活动会场效果图。
                  </p>
                </div>
              </div>

              {/* Row 2 — Figma 295-44 Frame 42 */}
              <div className={`sec-exp-item ${styles.expRow}`}>
                <span className={styles.timelineDot} />
                <div className={`sec-exp-timeline ${styles.expRowTimeline}`}>
                  <span className={styles.timelineYear}>2017-2019</span>
                  <span className={styles.timelineJob}>电商设计师</span>
                </div>
                <div className={`sec-exp-content ${styles.expRowContent}`}>
                  <span className={styles.companyName}>深圳尚族精锐科技有限公司</span>
                  <p className={styles.expDetail}>
                    负责公司品牌logo/VI设计、海报、画册、包装物料等物料设计。<br/>
                    负责公司宣传视频、产品视频制作，包括前期拍摄，后期制作所有流程。<br/>
                    配合产品、运营完成线上banner、网页设计、产品详情、活动宣传等。<br/>
                    负责公司摄影摄像，产品摄影及精修，外景拍摄、人物模特拍摄及精修。
                  </p>
                </div>
              </div>

              {/* Row 3 — Figma 295-44 Frame 41 */}
              <div className={`sec-exp-item ${styles.expRow}`}>
                <span className={styles.timelineDot} />
                <div className={`sec-exp-timeline ${styles.expRowTimeline}`}>
                  <span className={styles.timelineYear}>2019-2026</span>
                  <span className={styles.timelineJob}>视觉设计总监</span>
                </div>
                <div className={`sec-exp-content ${styles.expRowContent}`}>
                  <span className={styles.companyName}>深圳美华智慧科技有限公司</span>
                  <p className={styles.expDetail}>
                    负责公司视觉内容制作，线下各种物料制作，线上视觉内容制作。<br/>
                    负责品牌设计、运营设计、三维建模渲染、短视频编导等工作内容。<br/>
                    负责管理公司15人的视觉团队，包括平面团队、三维团队、短视频团队、<br/>摄影团队。制定优化工作流程，把控视觉审美和标准，从视觉角度提升<br/>产品销售业绩。负责团队绩效考核，成员招聘，带领团队提升能力。
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  )
})

export default AboutSection
