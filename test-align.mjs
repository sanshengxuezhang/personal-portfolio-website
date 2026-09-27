// 手动调试脚本：测量详情页 Viauco K1 与 2024-2026 的实际渲染位置（需 dev server + Playwright）
import { chromium } from 'playwright'

const snap = async (page, tag) => {
  const t = await page.evaluate(() => document.body.innerText.slice(0, 120).replace(/\n+/g, ' | '))
  console.log(`[${tag}] ${t}`)
}

;(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' })
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 200))
  })
  // 注意：5173 是旧草稿目录的 dev server；ACTIVE 仓库跑在 5174
  await page.goto('http://localhost:5174', { waitUntil: 'domcontentloaded', timeout: 15000 })
  // 等待视频元数据就绪（headless 里大视频加载慢）
  for (let i = 0; i < 60; i++) {
    const st = await page.evaluate(() => {
      const v = document.querySelector('video')
      return v ? { ready: v.readyState, dur: v.duration } : null
    })
    if (st && st.ready >= 1 && st.dur > 0) {
      console.log(`video ready, duration=${st.dur}s`)
      break
    }
    await page.waitForTimeout(500)
  }
  await snap(page, 'intro')

  // 滚轮进入 showcase。逐轮派发（间隔 100ms）比一次性同步 200 次更可靠：
  // 一次性同步派发时 React 批处理与 hero 淡出时序不稳（见 diag-phase.mjs 验证）。
  for (let i = 0; i < 20; i++) {
    await page.evaluate(() => {
      window.dispatchEvent(new WheelEvent('wheel', { deltaY: 150, bubbles: true, cancelable: true }))
    })
    await page.waitForTimeout(100)
  }
  await page.waitForTimeout(3000)
  await snap(page, 'after-wheel')

  // 点击 canvas 中央卡片进入 detail。
  // 注意：不能用 mouse.click()——down/up 间隔太短，hover 拾取（每帧 GPU pick）
  // 来不及在 up 前设置 hovered，点击会被忽略。必须 down 后等待几帧再 up。
  await page.mouse.move(960, 540)
  await page.waitForTimeout(150)
  await page.mouse.down()
  await page.waitForTimeout(60)
  await page.mouse.up()
  await page.waitForTimeout(2000)
  await snap(page, 'after-click')

  const m = await page.evaluate(() => {
    // CSS Modules 类名带 hash，用属性子串匹配；textContent 里 span 之间无空格（"ViaucoK1"）
    const label = document.querySelector('p[class*="sideLabel"]')
    const year = document.querySelector('span[class*="sideLabelYear"]')
    const disc = document.querySelector('p[class*="disclaimer"]')
    const dr = disc ? disc.getBoundingClientRect() : null
    if (!label || !year) {
      return { found: false }
    }
    const lr = label.getBoundingClientRect()
    const yr = year.getBoundingClientRect()
    return {
      found: true,
      label: { left: +lr.left.toFixed(1), right: +lr.right.toFixed(1), width: +lr.width.toFixed(1), top: +lr.top.toFixed(1), bottom: +lr.bottom.toFixed(1) },
      year: { left: +yr.left.toFixed(1), right: +yr.right.toFixed(1), width: +yr.width.toFixed(1), top: +yr.top.toFixed(1), bottom: +yr.bottom.toFixed(1) },
      disclaimer: dr ? { top: +dr.top.toFixed(1), bottom: +dr.bottom.toFixed(1), fontSize: getComputedStyle(disc).fontSize } : null,
      // 中线对比：年份中线 vs 声明中线（应相等）
      midlines: dr ? { year: +((yr.top + yr.bottom) / 2).toFixed(1), disclaimer: +((dr.top + dr.bottom) / 2).toFixed(1) } : null,
      yearLetterSpacing: getComputedStyle(year).letterSpacing,
      yearInlineStyle: year.style.letterSpacing,
    }
  })
  console.log('---MEASURE---')
  console.log(JSON.stringify(m, null, 2))
  console.log('---console errors---')
  console.log(errors.slice(0, 6).join('\n') || '(none)')
  await browser.close()
})()
