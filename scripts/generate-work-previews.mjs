// Generate separate previews; never overwrite the original work images.
// Run after updating work images: node scripts/generate-work-previews.mjs
// Validate existing previews without writing: add --check.
// Other collections: --categories (illustration/photography), --covers (gallery entry).
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import sharp from 'sharp'

const root = fileURLToPath(new URL('../', import.meta.url))
const covers = process.argv.includes('--covers')
const categories = process.argv.includes('--categories')
const manifest = path.join(root, covers ? 'src/components/PlaygroundPage/covers.json' : categories
  ? 'src/components/PhotoWall/categoryImages.json' : 'src/components/PhotoWall/images.json')
const data = JSON.parse(await fs.readFile(manifest, 'utf8'))
const groups = categories ? data : { [covers ? '入口封面' : '工作图片']: data }
const check = process.argv.includes('--check')
const sizes = covers ? [640, 1280, 1920] : [640, 1280]
sharp.cache({ memory: 64 })

function assertAnimationSize(metadata, byteLength, label) {
  if ((metadata.pages || 1) < 2) return
  const durationMs = (metadata.delay || []).reduce((total, delay) => total + delay, 0)
  const limitMiB = durationMs > 10000 ? 15 : 6
  if (byteLength > limitMiB * 1024 * 1024) {
    throw new Error(`Animation exceeds ${limitMiB} MiB (${durationMs} ms): ${label}`)
  }
}

async function processImage(item, index, outputUrl, totals) {
  const output = path.join(root, 'public', outputUrl)
  const source = path.join(root, 'public', item.img)
  const bytes = await fs.readFile(source)
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12)
  const metadata = await sharp(bytes).metadata()
  assertAnimationSize(metadata, bytes.length, item.id)
  if ((metadata.pages || 1) > 1) {
    // A full-resolution, lossless first frame lets scrolling avoid animation decoding.
    const name = `${path.parse(item.img).name}.${hash}-poster.webp`
    const target = path.join(output, name)
    if (!check && !await fs.access(target).then(() => true, () => false)) {
      await sharp(bytes, { page: 0, pages: 1 })
        .webp({ lossless: true, quality: 100, alphaQuality: 100, effort: 5 })
        .toFile(target)
    }
    const poster = await sharp(target).metadata()
    if (poster.width !== metadata.width || poster.height !== metadata.height || (poster.pages || 1) !== 1) {
      throw new Error(`Animation poster mismatch: ${name}`)
    }
    const url = `${outputUrl}/${name}`
    if (check && item.animationPoster !== url) throw new Error(`Stale animation poster: ${item.id}; regenerate previews`)
    item.animationPoster = url
    totals.posters += (await fs.stat(target)).size
  } else if (item.animationPoster) {
    if (check) throw new Error(`Stale animation poster on static image: ${item.id}`)
    delete item.animationPoster
  }
  const variants = []
  // Explicitly approved compact animations can reuse the original as their preview.
  for (const size of item.useOriginalPreview ? [metadata.width] : sizes) {
    const width = Math.min(size, metadata.width)
    if (variants.some((variant) => variant.width === width)) continue
    // Keep existing WebP when a collection image already fits the target width.
    if ((covers || categories || item.useOriginalPreview) && width === metadata.width) {
      variants.push({ width, url: item.img, bytes: bytes.length })
      continue
    }
    const name = `${path.parse(item.img).name}.${hash}-${width}.webp`
    const target = path.join(output, name)
    const exists = await fs.access(target).then(() => true, () => false)
    if (!check && !exists) {
      await sharp(bytes, { animated: true })
        .resize({ width, withoutEnlargement: true, kernel: sharp.kernel.lanczos3 })
        .webp({ lossless: true, quality: 100, alphaQuality: 100, effort: 5 })
        .toFile(target)
    }
    const result = await sharp(target).metadata()
    // Subpixel transparency can round to fully opaque when downsampling;
    // WebP then omits the redundant alpha channel. Check the resized pixels.
    let alphaMatches = result.hasAlpha === metadata.hasAlpha
    if (!alphaMatches && metadata.hasAlpha && !result.hasAlpha) {
      const resized = await sharp(bytes, { animated: true }).resize({ width, withoutEnlargement: true }).raw().toBuffer({ resolveWithObject: true })
      alphaMatches = (await sharp(resized.data, { raw: resized.info }).stats()).isOpaque
    }
    if (result.width !== width || !alphaMatches || (result.pages || 1) !== (metadata.pages || 1)) {
      throw new Error(`Preview dimensions/transparency/animation mismatch: ${name}`)
    }
    const previewBytes = (await fs.stat(target)).size
    assertAnimationSize(metadata, previewBytes, name)
    variants.push({ width, url: `${outputUrl}/${name}`, bytes: previewBytes })
  }
  const thumbnail = variants[0].url
  const srcSet = variants.map(({ url, width }) => `${encodeURI(url)} ${width}w`).join(', ')
  if (check && (item.thumbnail !== thumbnail || item.srcSet !== srcSet)) {
    throw new Error(`Stale preview manifest: ${item.id}; regenerate previews`)
  }
  item.thumbnail = thumbnail
  item.srcSet = srcSet
  if (covers) item.ratio = metadata.height / metadata.width
  totals.originals += bytes.length
  totals.small += variants[0].bytes
  totals.large += variants.at(-1).bytes
  if (index < 5) {
    totals.firstFiveOriginals += bytes.length
    totals.firstFiveSmall += variants[0].bytes
    totals.firstFiveLarge += variants.at(-1).bytes
  }
}

// Two workers keep peak memory bounded while processing the full collection.
const reports = []
for (const [group, items] of Object.entries(groups)) {
  const directory = covers ? 'covers' : group === '工作图片' ? '渲染拍摄' : group
  const outputUrl = `/Playground/${directory}/previews`
  if (!check) await fs.mkdir(path.join(root, 'public', outputUrl), { recursive: true })
  const totals = { originals: 0, small: 0, large: 0, firstFiveOriginals: 0, firstFiveSmall: 0, firstFiveLarge: 0, posters: 0 }
  for (let start = 0; start < items.length; start += 2) {
    await Promise.all(items.slice(start, start + 2).map((item, index) => processImage(item, start + index, outputUrl, totals)))
    if (!check) console.log(`${group}: ${Math.min(start + 2, items.length)}/${items.length}`)
  }
  reports.push({ group, images: items.length, bytes: totals,
    MiB: Object.fromEntries(Object.entries(totals).map(([key, value]) => [key, +(value / 1048576).toFixed(2)])) })
}
if (!check) {
  await fs.writeFile(`${manifest}.tmp`, JSON.stringify(data, null, 2) + '\n')
  await fs.rename(`${manifest}.tmp`, manifest)
}
console.log(JSON.stringify({ mode: check ? 'validated' : 'generated', reports }, null, 2))
