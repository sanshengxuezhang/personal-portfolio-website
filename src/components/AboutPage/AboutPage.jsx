import SectionTopBar from '../SectionTopBar/SectionTopBar'
import NavMenu from '../NavMenu/NavMenu'
import OrbitImages from '../OrbitImages/OrbitImages'
import TiltCard from '../TiltCard/TiltCard'
import styles from './AboutPage.module.css'

// ABOUT 页面内容：按 Figma 设计稿（node 685:86）落地，所有文字均为真实 DOM 文本，可选中复制。

// 技能图标（旋转轨道用）：13 个图标，椭圆轨道循环旋转
const ORBIT_ICONS = Array.from({ length: 13 }, (_, i) => `/icon/${i + 1}.png`)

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

const CONTACTS = [
  { icon: 'email', text: '1041228722sc@gmail.com' },
  { icon: 'phone', text: '17688563091' },
  { icon: 'map', text: '湖南省长沙市' },
]

function ContactIcon({ type }) {
  if (type === 'email') {
    return (
      <svg viewBox="0 0 18.6781 18.6781" fill="none" aria-hidden="true">
        <path d="M16.7739 3.11313C16.7031 3.10585 16.6319 3.10585 16.5611 3.11313H2.03372C1.94061 3.11457 1.84812 3.12853 1.75874 3.15464L9.25592 10.6207L16.7739 3.11313Z" fill="white" />
        <path d="M17.5408 3.83397L9.9865 11.3571C9.79208 11.5504 9.52908 11.6588 9.25494 11.6588C8.98081 11.6588 8.7178 11.5504 8.52338 11.3571L1.03657 3.89104C1.01356 3.97563 1.00135 4.0628 1.00025 4.15046V14.5272C1.00025 14.8024 1.10958 15.0663 1.30418 15.2609C1.49878 15.4555 1.76272 15.5649 2.03793 15.5649H16.5654C16.8406 15.5649 17.1045 15.4555 17.2991 15.2609C17.4937 15.0663 17.603 14.8024 17.603 14.5272V4.15046C17.5989 4.04236 17.5779 3.93558 17.5408 3.83397ZM2.74873 14.5272H2.02755V13.7853L5.79949 10.0444L6.53105 10.776L2.74873 14.5272ZM16.555 14.5272H15.8286L12.0463 10.776L12.7778 10.0444L16.5498 13.7853L16.555 14.5272Z" fill="white" />
      </svg>
    )
  }
  if (type === 'phone') {
    return (
      <svg viewBox="0 0 24.9042 24.9042" fill="none" aria-hidden="true">
        <path d="M5.18874 10.2318C7.18126 14.5699 10.721 18.0082 15.1151 19.8739L15.8207 20.1883C16.6021 20.5362 17.4813 20.5972 18.3032 20.3605C19.1252 20.1238 19.8372 19.6045 20.3139 18.8943L21.2364 17.5204C21.3807 17.3049 21.4392 17.0432 21.4002 16.7868C21.3612 16.5304 21.2276 16.2979 21.0257 16.1351L17.9002 13.6136C17.7914 13.5258 17.6659 13.461 17.5314 13.4229C17.3969 13.3848 17.256 13.3744 17.1173 13.3921C16.9786 13.4098 16.845 13.4554 16.7243 13.5261C16.6037 13.5968 16.4986 13.6911 16.4153 13.8035L15.4482 15.1078C12.9657 13.8817 10.9563 11.8719 9.73064 9.3892L11.034 8.42209C11.1463 8.33883 11.2406 8.23373 11.3113 8.11309C11.382 7.99246 11.4276 7.85879 11.4453 7.7201C11.463 7.58141 11.4526 7.44057 11.4145 7.30603C11.3765 7.17149 11.3116 7.04603 11.2239 6.93718L8.7023 3.81171C8.53949 3.60983 8.30698 3.47624 8.05058 3.43725C7.79418 3.39826 7.53247 3.4567 7.31701 3.60106L5.93379 4.52874C5.21925 5.00791 4.69802 5.72519 4.46294 6.55279C4.22787 7.38039 4.29423 8.26456 4.65019 9.04781L5.18874 10.2318Z" fill="white" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 22.8288 22.8288" fill="none" aria-hidden="true">
      <path d="M11.4153 10.9368C10.7846 10.9368 10.1797 10.6862 9.73376 10.2403C9.2878 9.79431 9.03726 9.18945 9.03726 8.55877C9.03726 7.92808 9.2878 7.32323 9.73376 6.87727C10.1797 6.43131 10.7846 6.18077 11.4153 6.18077C12.0459 6.18077 12.6508 6.43131 13.0968 6.87727C13.5427 7.32323 13.7933 7.92808 13.7933 8.55877C13.7933 8.87105 13.7318 9.18028 13.6122 9.46879C13.4927 9.7573 13.3176 10.0195 13.0968 10.2403C12.8759 10.4611 12.6138 10.6363 12.3253 10.7558C12.0368 10.8753 11.7275 10.9368 11.4153 10.9368ZM11.4153 1.90037C9.64934 1.90037 7.95575 2.60188 6.70706 3.85057C5.45836 5.09926 4.75686 6.79285 4.75686 8.55877C4.75686 13.5526 11.4153 20.9244 11.4153 20.9244C11.4153 20.9244 18.0737 13.5526 18.0737 8.55877C18.0737 6.79285 17.3722 5.09926 16.1235 3.85057C14.8748 2.60188 13.1812 1.90037 11.4153 1.90037Z" fill="white" />
    </svg>
  )
}

export default function AboutPage({ onBack, onHome, onNavigate, audioOn, onToggleAudio }) {
  return (
    <section className={styles.page}>
      {/* 背景人物图：全屏铺满（不受内容 max-width 限制），置于文字下层，不拦截鼠标 */}
      <img className={styles.bg} src="/about-背景图.webp" alt="" aria-hidden="true" draggable={false} />

      <SectionTopBar
        onBack={onBack}
        onHome={onHome}
        audioOn={audioOn}
        onToggleAudio={onToggleAudio}
        leftLabel="Information"
      />
      <NavMenu className={styles.nav} onNavigate={onNavigate} onWork={onBack} />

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
            radiusX={520} radiusY={80} baseWidth={1280}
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

      {/* 联系方式 */}
      <div className={styles.contact}>
        {CONTACTS.map((c) => (
          <div key={c.text} className={styles.contactRow}>
            <span className={styles.contactIcon}><ContactIcon type={c.icon} /></span>
            <span className={styles.contactText}>{c.text}</span>
          </div>
        ))}
        </div>
      </div>
    </section>
  )
}
