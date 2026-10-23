// 浏览器端验收：渲染后的 DOM、交互、控制台错误、资源失败。
//
// 用法：
//   node deploy/oss-cdn/verify-browser.mjs https://test.sansheng.art
//   node deploy/oss-cdn/verify-browser.mjs http://localhost:5173
//
// 需要本机安装 Google Chrome（Playwright 项目依赖已包含）。
import { chromium } from 'playwright'

const base = (process.argv[2] || 'http://localhost:5173').replace(/\/$/, '')
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const results = []
const record = (name, ok, detail = '') => {
  results.push({ name, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`)
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true })
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
const consoleErrors = []
const failedRequests = []
page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()) })
page.on('pageerror', (err) => consoleErrors.push(String(err)))
page.on('response', (res) => { if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`) })

try {
  const t0 = Date.now()
  await page.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 60000 })
  record('页面打开', true, `${Date.now() - t0}ms`)

  // 开场视频首帧
  await page.waitForFunction(() => {
    const v = document.querySelector('video')
    return v && v.readyState >= 2 && v.duration > 0
  }, { timeout: 60000 })
  const firstFrameMs = Date.now() - t0
  const dur = await page.evaluate(() => document.querySelector('video').duration)
  record('开场视频首帧', true, `${firstFrameMs}ms, duration=${dur.toFixed(2)}s`)

  // 备案号（渲染后 DOM）
  const footerText = await page.evaluate(() => document.body.innerText)
  record('ICP 备案号渲染', /湘ICP备2026048639号-1|beian\.miit\.gov\.cn/.test(footerText))

  // 滚动进入作品页
  await page.mouse.move(800, 450)
  for (let i = 0; i < 45; i++) { await page.mouse.wheel(0, 600); await page.waitForTimeout(60) }
  await page.waitForTimeout(2500)
  const entered = await page.evaluate(() => document.body.innerText.includes('PLAYGROUND'))
  record('滚动进入作品页', entered)

  if (!entered) throw new Error('未能进入作品页，后续交互跳过')

  // Playground 入口
  await page.getByText('PLAYGROUND', { exact: true }).click()
  await page.waitForTimeout(2500)
  const covers = await page.evaluate(() => [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth > 0).length)
  record('Playground 入口封面', covers > 0, `${covers} 张已加载`)

  // 工作图片墙
  await page.getByText('工作图片', { exact: true }).click()
  await page.waitForTimeout(4000)
  const wall = await page.evaluate(() => ({
    imgs: document.querySelectorAll('img').length,
    broken: [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth === 0).length,
  }))
  record('工作图片墙', wall.broken === 0 && wall.imgs > 0, `${wall.imgs} 张, 损坏 ${wall.broken}`)

  // About
  await page.getByText('ABOUT', { exact: true }).click()
  await page.waitForTimeout(3000)
  const about = await page.evaluate(() => ({
    hasName: document.body.innerText.includes('石驰'),
    broken: [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth === 0).length,
  }))
  record('About 页面', about.hasName && about.broken === 0, `姓名=${about.hasName}, 损坏图片=${about.broken}`)

  // 3D 工牌
  await page.getByText('CONTACT', { exact: true }).first().click()
  await page.waitForTimeout(6000)
  const badge = await page.evaluate(() => !!document.querySelector('[data-badge] canvas'))
  record('3D 工牌画布', badge)
} catch (e) {
  record('执行中断', false, e.message)
}

record('无控制台错误', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '))
record('无 4xx/5xx 请求', failedRequests.length === 0, failedRequests.slice(0, 5).join(' | '))

await browser.close()

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} 项通过`)
if (failed.length) process.exit(1)
