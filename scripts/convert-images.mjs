// 图片转 WebP 脚本（可单次运行，也可 --watch 监听自动转换）。
//
// 用法：
//   node scripts/convert-images.mjs [源目录] [目标目录] [--watch]
//   默认：源 = source-images，目标 = public/泛歌精选图片
//
// 说明：
//   - 把源目录里的 png / jpg / jpeg 转成 webp（无损 lossless，100% 质量）。
//   - 文件名会去掉浏览器下载去重的 " 1"/" 2" 后缀、空格转连字符，避免 URL 里出现空格。
//   - 源目录的原始图片不删除、不提交（source-images/ 已 gitignore）。
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const WATCH = process.argv.includes('--watch')
const SOURCE = process.argv[2] || 'source-images'
const TARGET = process.argv[3] || 'public/泛歌精选图片'

const EXT_RE = /\.(png|jpe?g)$/i

// "TG01-1 1.png" -> "TG01-1.webp"；"photo name.png" -> "photo-name.webp"
function toWebpName(file) {
  const ext = path.extname(file)
  const base = path.basename(file, ext)
  return base.replace(/\s+\d+$/, '').replace(/\s+/g, '-') + '.webp'
}

async function convert(file) {
  const out = path.join(TARGET, toWebpName(file))
  try {
    // 无损转换（lossless），不做有损压缩，保证 100% 画质
    await sharp(file).webp({ lossless: true }).toFile(out)
    console.log(`✔ ${path.basename(file)} → ${path.basename(out)}`)
  } catch (err) {
    console.error(`✘ ${path.basename(file)}: ${err.message}`)
  }
}

async function convertAll() {
  if (!fs.existsSync(SOURCE)) {
    console.error(`源目录不存在：${SOURCE}`)
    return
  }
  fs.mkdirSync(TARGET, { recursive: true })
  const files = fs.readdirSync(SOURCE).filter((f) => EXT_RE.test(f))
  for (const f of files) await convert(path.join(SOURCE, f))
  console.log(`完成：${files.length} 张图片 → ${TARGET}`)
}

if (WATCH) {
  fs.mkdirSync(SOURCE, { recursive: true })
  fs.mkdirSync(TARGET, { recursive: true })
  console.log(`监听 ${SOURCE} → ${TARGET}（png/jpg 自动转 webp，lossless 无损）`)
  let timer = null
  fs.watch(SOURCE, { persistent: true }, () => {
    clearTimeout(timer)
    timer = setTimeout(convertAll, 300)
  })
} else {
  convertAll()
}
