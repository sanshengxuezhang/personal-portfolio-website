// 生成 dist/ 的发布清单：路径、字节数、SHA-256。
// 用途：上传 OSS 后逐文件核对，确认 CDN 源站与本地构建完全一致。
//
// 用法：
//   node deploy/oss-cdn/make-manifest.mjs [dist目录] [输出文件]
//   默认：dist → .git/oss-release/manifest.json
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'

const root = process.cwd()
const distDir = path.resolve(root, process.argv[2] || 'dist')
const outFile = path.resolve(root, process.argv[3] || '.git/oss-release/manifest.json')

if (!fs.existsSync(distDir)) {
  console.error(`dist 不存在：${distDir}\n请先运行 npm run build`)
  process.exit(1)
}

function walk(dir, base = '') {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.posix.join(base, entry.name)
    const abs = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(abs, rel))
    else out.push({ rel, abs })
  }
  return out
}

const files = walk(distDir).sort((a, b) => a.rel.localeCompare(b.rel))
const manifest = { generatedFrom: 'dist', count: files.length, totalBytes: 0, files: [] }

for (const { rel, abs } of files) {
  const bytes = fs.readFileSync(abs)
  manifest.totalBytes += bytes.length
  manifest.files.push({
    path: '/' + rel,
    bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  })
}

fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, JSON.stringify(manifest, null, 2) + '\n')
console.log(`清单已写入 ${path.relative(root, outFile)}`)
console.log(`文件数 ${manifest.count}，合计 ${(manifest.totalBytes / 1048576).toFixed(2)} MiB`)
const byExt = {}
for (const f of manifest.files) {
  const ext = path.extname(f.path).toLowerCase() || '(none)'
  byExt[ext] = (byExt[ext] || 0) + 1
}
console.log('扩展名分布:', Object.entries(byExt).sort((a, b) => b[1] - a[1]).map(([e, n]) => `${e}:${n}`).join(' '))
