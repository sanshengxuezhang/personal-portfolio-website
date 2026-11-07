import { Localized } from '../../i18n/Language'
import { useState } from 'react'
import SectionTopBar from '../SectionTopBar/SectionTopBar'
import NavMenu from '../NavMenu/NavMenu'
import OrbitImages from '../OrbitImages/OrbitImages'
import TiltCard from '../TiltCard/TiltCard'
import PocketFloat from '../PocketFloat/PocketFloat'
import SlideUpCard from '../SlideUpCard/SlideUpCard'
import styles from './AboutPage.module.css'
import iconPreviews from './iconPreviews.json'

const displayIcon = src => iconPreviews[src] || src

// ABOUT 页面内容：按 Figma 设计稿（node 685:86）落地，所有文字均为真实 DOM 文本，可选中复制。

// 技能图标（旋转轨道用）：13 个图标，椭圆轨道循环旋转
const ORBIT_ICONS = Array.from({ length: 13 }, (_, i) => displayIcon(`/icon/${i + 1}.webp`))

// 爱好图标（文件夹弹出用）：6 个，webp 格式；card 为点击后弹出的卡片大图
const HOBBY_ICONS = [
  { src: '/hobby-icons/drawing-tablet.webp', alt: '数位板', dy: 40, x: -20, card: '/爱好插图/卡片/数位板-1.webp' },
  { src: '/hobby-icons/bicycle.webp', alt: '自行车', dy: 20, x: -20, scale: 1.15, card: '/爱好插图/卡片/自行车-1.webp' },
  { src: '/爱好插图/猫.webp', alt: '猫', card: '/爱好插图/卡片/猫-1.webp' },
  { src: '/hobby-icons/laptop.webp', alt: '笔记本电脑', card: '/爱好插图/卡片/笔记本电脑-1.webp' },
  { src: '/hobby-icons/camera.webp', alt: '相机', card: '/爱好插图/卡片/相机-1.webp' },
  { src: '/hobby-icons/brush.webp', alt: '毛笔', rotate: 180, card: '/爱好插图/卡片/毛笔-1.webp' },
].map(item => ({ ...item, src: displayIcon(item.src) }))

const PERSONAL_INFO = [
  '姓名：石驰',
  '籍贯：湖南长沙',
  '生日：1991年1月22日',
  '学历：本科',
  '学校：太原科技大学',
]

const SKILLS = [
  '艺术指导',
  '团队管理',
  '全栈式设计',
  '三维渲染',
  '品牌策划·设计',
  'UI设计',
  '摄影·修图',
  '视频拍摄·后期',
  '短视频编导',
  '文案策划',
  'AIGC',
  'vibecoding',
]

const ABOUT_PARAGRAPHS = [
  '10年设计经验，具备品牌全案与3C电商视觉管理经验，兼具营销思维、创意能力与团队管理能力。擅长平面设计、三维设计、AIGC、Vibe Coding、摄影摄像、短视频全流程及C4D建模渲染，并能结合 Agent 思维优化设计流程与团队效率。',
  '负责品牌视觉体系搭建与设计团队管理，统筹 VI、官网、App、社交媒体、包装、门店及展会等全渠道视觉输出；为新品发布、营销 Campaign 提供创意方向并把控整体视觉品质。',
  '拥有跨部门协作与团队管理经验，熟悉设计 SOP、人员培养及项目推进，并能结合点击率、转化率等业务数据优化视觉方案。',
  '持续关注设计和商业领域前沿方向。尤其是AI、三维动态及新型设计工具，以提升设计质量、效率与商业转化。',
]

const EXPERIENCES = [
  {
    company: '深圳美华智慧科技有限公司',
    period: '2019-2026',
    role: '视觉设计总监',
    desc: [
      '负责公司视觉内容制作，线下各种物料制作，线上视觉内容制作。',
      '负责品牌设计、运营设计、三维建模渲染、短视频编导等工作内容。',
      '负责管理公司15人的视觉团队，包括平面团队、三维团队、短视频团队、摄影团队。制定优化工作流程，把控视觉审美和标准，从视觉的角度提升产品销售业绩。负责团队绩效考核，成员招聘，带领团队提升能力。',
    ],
  },
  {
    company: '深圳尚族精锐科技有限公司',
    period: '2017-2019',
    role: '电商设计师',
    desc: [
      '负责公司品牌logo/VI设计、海报、画册、包装物料、展会等物料设计。负责公司宣传视频、产品视频制作，包括前期拍摄，后期制作所有流程。配合产品、运营完成线上banner、网页设计、产品详情、活动宣传等。',
      '负责公司摄影摄像，产品摄影及精修，外景拍摄、人物模特拍摄及精修。',
    ],
  },
  {
    company: '深圳亚际传播有限公司',
    period: '2015-2017',
    role: '平面设计师',
    desc: [
      '负责公司各类乙方业务，包括logo/VI设计、海报、画册、PPT等设计。配合公司策划完成承接活动的一系列设计，包括微信H5设计、主视觉设计、活动各类物料设计。配合3D设计师完成活动会场效果图。',
    ],
  },
]

export default function AboutPage({ onBack, onHome, onNavigate, audioOn, onToggleAudio }) {
  const [activeCard, setActiveCard] = useState(null) // 当前弹出的爱好卡片（{ image, alt }）

  return (
    <Localized>{(<section className={styles.page} data-page="about">
      {/* 背景人物图：全屏铺满（不受内容 max-width 限制），置于文字下层，不拦截鼠标 */}
      <img className={styles.bg} src="/about-背景图.webp" alt="" aria-hidden="true" draggable={false} />

      <SectionTopBar
        onBack={onBack}
        onHome={onHome}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        leftLabel="ABOUT"
      />
      <NavMenu className={styles.nav} activeItem="ABOUT" onNavigate={onNavigate} onWork={onBack} />

      <div className={styles.container}>
        {/* 姓名 + 职位 */}
        <div className={styles.nameBlock}>
          <p className={styles.name}>石驰</p>
          <p className={styles.role}>视觉设计总监</p>
        </div>

      {/* 左侧列：个人信息（在菜单导航与核心能力之间垂直居中）+ 核心能力（底部） */}
      <div className={styles.leftColumn}>
        {/* 个人信息 */}
        <TiltCard className={`${styles.card} ${styles.cardPersonal}`}>
          <h2 className={styles.cardTitle}>个人信息</h2>
          <div className={styles.personalInfo}>
            {PERSONAL_INFO.map((line) => (
              <p key={line} className={styles.personalLine}>{line}</p>
            ))}
          </div>
        </TiltCard>

        {/* 核心能力 */}
        <TiltCard className={`${styles.card} ${styles.cardSkills}`}>
          <h2 className={styles.cardTitle}>核心能力</h2>
          <div className={styles.skills}>
            {SKILLS.map((s) => (
              <p key={s} className={styles.skillItem}>{s}</p>
            ))}
          </div>
        </TiltCard>
      </div>

      {/* 能力与定位 + 上方技能图标旋转轨道（组合：轨道用 bottom 相对卡片定位，始终在卡片上方 50px，不会重叠） */}
      <div className={styles.cardAboutGroup}>
        <div className={styles.orbit}>
          <OrbitImages
            images={ORBIT_ICONS}
            shape="ellipse"
            radiusX={520} radiusY={80} baseWidth={1120}
            duration={22} itemSize={80}
            responsive={true} width="100%" height="auto"
            rotation={-10}
            showPath={true} pathColor="rgba(150,150,150,0.4)" pathWidth={1}
          />
        </div>

        <TiltCard className={`${styles.card} ${styles.cardAbout}`}>
        <h2 className={styles.cardTitle}>能力与定位</h2>
        <div className={styles.aboutParagraphs}>
          {ABOUT_PARAGRAPHS.map((p) => (
            <p key={p} className={styles.aboutParagraph}>{p}</p>
          ))}
        </div>
      </TiltCard>

      {/* 口袋：位于「能力与定位」与「工作经历」之间，与「能力与定位」卡片垂直居中 */}
      <div className={styles.pocketSlot}>
        <PocketFloat
          keepOpen={!!activeCard}
          closedSrc="/爱好插图/口袋-1.webp"
          openSrc="/爱好插图/口袋-2.webp"
          items={HOBBY_ICONS}
          width={97}
          openHeight={133}
          closedHeight={109}
          spread={200}
          lift={70}
          itemSize={68}
          stagger={45}
          bounce={0.3}
          drift={0.5}
          onSelect={(value, i) => {
            const item = HOBBY_ICONS[i]
            if (item?.card) setActiveCard({ image: item.card, alt: item.alt })
          }}
        />
      </div>
      {/* 手机端直接显示可点击的兴趣入口，避免口袋扇形图标超出窄屏。 */}
      <section className={styles.mobileHobbies} aria-label="兴趣爱好">
        <h2 className={styles.cardTitle}>兴趣爱好</h2>
        <div className={styles.hobbyGrid}>
          {HOBBY_ICONS.map((item) => (
            <button
              key={item.alt}
              type="button"
              className={styles.hobbyButton}
              onClick={() => setActiveCard({ image: item.card, alt: item.alt })}
              aria-label={`查看${item.alt}兴趣卡片`}
            >
              <img src={item.src} alt="" loading="lazy" draggable={false} />
              <span>{item.alt}</span>
            </button>
          ))}
        </div>
      </section>
      </div>

      {/* 工作经历 */}
      <TiltCard className={`${styles.card} ${styles.cardExp}`}>
        <h2 className={styles.cardTitle}>工作经历</h2>
        <div className={styles.expList}>
          {EXPERIENCES.map((e) => (
            <div key={e.company} className={styles.expItem}>
              <span className={styles.expDot} aria-hidden="true" />
              <div className={styles.expBody}>
                <div className={styles.expHeader}>
                  <span className={styles.expCompany}>{e.company}</span>
                  <span className={styles.expPeriod}>{e.period}</span>
                </div>
                <p className={styles.expRole}>{e.role}</p>
                <p className={styles.expDesc}>{e.desc.join('\n')}</p>
              </div>
            </div>
          ))}
        </div>
      </TiltCard>
      </div>

      {/* 爱好卡片弹窗：点击任一爱好图标后从屏幕底部缓慢弹出对应大图，点击 × 收回 */}
      <SlideUpCard
        open={!!activeCard}
        onClose={() => setActiveCard(null)}
        image={activeCard?.image}
        alt={activeCard?.alt || ''}
        closeLabel="Close"
        centerX="max(calc(32.6% - 116px), calc(13.7% - 40px + min(11.6cqw, 297px) + 150px))"
      />
    </section>)}</Localized>
  )
}
