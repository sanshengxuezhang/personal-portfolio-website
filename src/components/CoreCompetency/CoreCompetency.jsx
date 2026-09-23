import { useRef, useState } from 'react'
import styles from './CoreCompetency.module.css'

const CARDS = [
  {
    id: 0,
    title: '10年精进深耕',
    font: 'sans',
    short: '10年精进深耕',
    details: ['设计领域持续深耕', '审美的持续积累', '4年团队管理经验'],
  },
  {
    id: 1,
    title: '完整项目主导能力',
    font: 'arial',
    short: '完整项目主导能力',
    details: ['需求拆解与项目节奏规划', '跨项目推进视觉落地', '把控质量、效率与交付结果'],
  },
  {
    id: 2,
    title: '品牌视觉体系搭建',
    font: 'arial',
    short: '品牌视觉体系搭建',
    details: ['品牌识别系统梳理', '视觉规范与延展模板', '统一多渠道传播质感'],
  },
  {
    id: 3,
    title: '设计管理统筹',
    font: 'sans',
    short: '设计管理统筹',
    details: ['多项目并行排期', '设计标准与复盘沉淀', '稳定交付与风险预判'],
  },
  {
    id: 4,
    title: '跨部门协同',
    font: 'arial',
    short: '跨部门协同',
    details: ['连接产品、运营与研发', '将设计语言转化成执行方案', '推动创意进入真实场景'],
  },
  {
    id: 5,
    title: 'AI设计提效',
    font: 'arial',
    short: 'AI设计提效',
    details: ['AIGC创意探索与应用', '风格推演与方案筛选', '建立可复用工作流'],
  },
]

function CoreCompetency() {
  const [expanded, setExpanded] = useState(null)
  const cardRefs = useRef([])

  const leftCards = CARDS.slice(0, 3)
  const rightCards = CARDS.slice(3, 6)

  return (
    <div className={styles.wrapper}>
      <h2 className={styles.title}>CORE<br/>COMPETENCY</h2>
      <div className={styles.columns}>
        {/* Left column */}
        <div className={styles.col}>
          {leftCards.map((card) => (
            <button
              key={card.id}
              ref={(el) => (cardRefs.current[card.id] = el)}
              className={`${styles.card} ${card.font === 'sans' ? styles.cardSans : styles.cardArial}`}
              style={{ height: expanded === card.id ? '150px' : '60px' }}
              data-expanded={expanded === card.id ? '1' : '0'}
              onMouseEnter={() => setExpanded(card.id)}
              onMouseLeave={() => setExpanded(null)}
            >
              <span className={styles.cardTitle}>{card.short}</span>
              <div data-details className={styles.cardDetails}>
                {card.details.map((d, i) => (
                  <p key={i} className={styles.detailLine}>{d}</p>
                ))}
              </div>
            </button>
          ))}
        </div>

        {/* Right column */}
        <div className={styles.col}>
          {rightCards.map((card) => (
            <button
              key={card.id}
              ref={(el) => (cardRefs.current[card.id] = el)}
              className={`${styles.card} ${card.font === 'sans' ? styles.cardSans : styles.cardArial}`}
              style={{ height: expanded === card.id ? '150px' : '60px' }}
              data-expanded={expanded === card.id ? '1' : '0'}
              onMouseEnter={() => setExpanded(card.id)}
              onMouseLeave={() => setExpanded(null)}
            >
              <span className={styles.cardTitle}>{card.short}</span>
              <div data-details className={styles.cardDetails}>
                {card.details.map((d, i) => (
                  <p key={i} className={styles.detailLine}>{d}</p>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default CoreCompetency
