import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = fileURLToPath(new URL('../', import.meta.url))
const check = process.argv.includes('--check')
const manifest = path.join(root, 'src/components/AboutPage/iconPreviews.json')
const previous = check ? JSON.parse(await fs.readFile(manifest, 'utf8')) : {}
const originals = [
  ...Array.from({ length: 13 }, (_, i) => `/icon/${i + 1}.webp`),
  ...['drawing-tablet', 'bicycle', 'laptop', 'camera', 'brush'].map(name => `/hobby-icons/${name}.webp`),
  '/爱好插图/猫.webp',
]
const result = {}
let before = 0, after = 0, sourcePixels = 0, displayPixels = 0
for (const original of originals) {
  const source = await fs.readFile(path.join(root, 'public', original))
  const meta = await sharp(source).metadata()
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 12)
  const name = original.split('/').slice(-2).join('-').replace(/\.webp$/, '')
  const size = original.startsWith('/icon/') ? 128 : 192
  const url = `/about/previews/${name}.${hash}-${size}.webp`
  const target = path.join(root, 'public', url)
  if (!check) {
    await fs.mkdir(path.dirname(target), { recursive: true })
    await sharp(source, { animated: true }).resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true })
      .webp({ lossless: true, quality: 100, alphaQuality: 100 }).toFile(target)
  }
  const output = await sharp(target, { animated: true }).metadata()
  if (output.width > size || output.height > size || (meta.hasAlpha && !output.hasAlpha) || (meta.pages || 1) !== (output.pages || 1)) {
    throw new Error(`Invalid icon preview: ${url}`)
  }
  if (check && previous[original] !== url) throw new Error(`Stale icon preview: ${original}`)
  before += source.length
  after += (await fs.stat(target)).size
  sourcePixels += meta.width * meta.height
  displayPixels += output.width * output.height
  result[original] = url
}
if (!check) await fs.writeFile(manifest, JSON.stringify(result, null, 2) + '\n')
console.log(JSON.stringify({ mode: check ? 'validated' : 'generated', icons: originals.length, before, after,
  beforeKiB: +(before / 1024).toFixed(2), afterKiB: +(after / 1024).toFixed(2), sourcePixels, displayPixels }))
