// 验收 OSS/CDN 站点：状态码、MIME、Range、备案号、缺失资源 404。
//
// 用法：
//   node deploy/oss-cdn/verify-site.mjs https://test.sansheng.art [清单路径]
//   清单默认 .git/oss-release/manifest.json（由 make-manifest.mjs 生成）
import fs from 'node:fs'
import path from 'node:path'

const base = (process.argv[2] || '').replace(/\/$/, '')
if (!base) {
  console.error('用法: node deploy/oss-cdn/verify-site.mjs https://test.sansheng.art')
  process.exit(1)
}
const manifestPath = path.resolve(process.cwd(), process.argv[3] || '.git/oss-release/manifest.json')
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : null
if (!manifest) console.warn(`警告：未找到清单 ${manifestPath}，将使用默认抽样路径\n`)

const find = (re) => manifest?.files.find((f) => re.test(f.path))?.path
const samples = {
  wasm: find(/\.wasm$/i) || '/assets/physics.wasm',
  webp: find(/about-.*\.webp$/i) || '/about-背景图.webp',
  appIcon: '/app-demo/icons-back.svg',
  appStatus: '/app-demo/38-1350-imgRightSide.svg',
  woff2: find(/\.woff2$/i) || '/fonts/ibm-plex-mono-v20/latin-500.woff2',
  glb: find(/\.glb$/i) || '/card.glb',
  video: find(/scrub-gop4\.mp4$/i) || '/10月3日(8)-scrub-gop4.mp4',
  js: find(/^\/assets\/(?:index|main)-.*\.js$/i) || '/assets/index.js',
  spline: find(/\.splinecode$/i) || '/robot/scene.splinecode',
  missing: '/__oss-verify-missing__.' + Date.now() + '.webp',
}

const results = []
function record(name, ok, detail) {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`)
}

async function req(url, init = {}) {
  const started = Date.now()
  const res = await fetch(url, { redirect: 'follow', ...init })
  const ms = Date.now() - started
  const buf = init.method === 'HEAD' ? null : Buffer.from(await res.arrayBuffer())
  return { res, ms, buf }
}

async function checkType(name, urlPath, expected, method = 'GET') {
  const accepted = Array.isArray(expected) ? expected : [expected]
  const url = base + encodeURI(urlPath)
  try {
    const { res, ms } = await req(url, { method })
    const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    record(name, res.ok && accepted.includes(type), `status=${res.status} type=${type || '(none)'} ${ms}ms ${urlPath}`)
  } catch (e) {
    record(name, false, `${e.message} ${urlPath}`)
  }
}

// 1. 首页与备案号
let liveJs = null
try {
  const { res, ms, buf } = await req(base + '/')
  const html = buf.toString('utf8')
  const scriptMatch = html.match(/src="([^"]*\/assets\/(?:index|main)-[^"]+\.js)"/)
  liveJs = scriptMatch ? scriptMatch[1] : null
  let hasIcp = html.includes('湘ICP备2026048639号-1') || html.includes('beian.miit.gov.cn')
  let icpSource = hasIcp ? '静态 HTML' : ''
  // 页脚由 React 渲染：HTML 中找不到时，从首页实际引用的 JS 包里确认文案存在。
  if (!hasIcp && liveJs) {
    const jsRes = await fetch(base + liveJs)
    if (jsRes.ok) {
      const jsText = await jsRes.text()
      hasIcp = jsText.includes('湘ICP备') || jsText.includes('beian.miit.gov.cn')
      icpSource = hasIcp ? '客户端 JS（页脚渲染）' : ''
    }
  }
  record('首页 200', res.ok, `status=${res.status} ${ms}ms`)
  record('备案号存在', hasIcp, hasIcp ? `已找到（${icpSource}）` : 'HTML 与 JS 中均未找到备案号')
  const cache = res.headers.get('cache-control') || '(none)'
  record('首页不缓存', /no-cache|no-store|max-age=0/i.test(cache), `cache-control=${cache}`)
} catch (e) {
  record('首页 200', false, e.message)
}
if (liveJs) samples.js = liveJs

// 2. MIME
await checkType('WASM 类型', samples.wasm, 'application/wasm')
await checkType('WebP 类型', samples.webp, 'image/webp')
await checkType('App SVG 图标类型', samples.appIcon, 'image/svg+xml')
await checkType('App 状态栏 SVG 类型', samples.appStatus, 'image/svg+xml')
await checkType('WOFF2 类型', samples.woff2, 'font/woff2')
await checkType('GLB 类型', samples.glb, ['model/gltf-binary', 'application/octet-stream'])
await checkType('JS 类型', samples.js, ['text/javascript', 'application/javascript'])

// 3. 视频 Range
try {
  const url = base + encodeURI(samples.video)
  const started = Date.now()
  const res = await fetch(url, { headers: { Range: 'bytes=0-1048575' } })
  const buf = Buffer.from(await res.arrayBuffer())
  const ms = Date.now() - started
  const cr = res.headers.get('content-range') || ''
  const speed = ms > 0 ? ((buf.length / 1048576) / (ms / 1000)).toFixed(2) : 'n/a'
  record('视频 Range 206', res.status === 206 && /^bytes 0-/.test(cr), `status=${res.status} ${buf.length}B ${ms}ms ${speed}MB/s ${cr}`)
} catch (e) {
  record('视频 Range 206', false, e.message)
}

// 4. 缺失资源 404
try {
  const res = await fetch(base + encodeURI(samples.missing))
  record('缺失资源 404', res.status === 404, `status=${res.status}`)
} catch (e) {
  record('缺失资源 404', false, e.message)
}

// 5. 机器人场景
await checkType('Spline 场景', samples.spline, ['application/octet-stream', 'binary/octet-stream'])

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} 项通过`)
if (failed.length) {
  console.log('失败项：')
  for (const f of failed) console.log(` - ${f.name}: ${f.detail}`)
  process.exit(1)
}
