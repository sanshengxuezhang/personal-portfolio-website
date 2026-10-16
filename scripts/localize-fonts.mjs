// Localize unchanged upstream font shards, selecting ranges used in src.
// Run: node scripts/localize-fonts.mjs; offline validation: add --check.
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(root, 'public/fonts')
const sources = path.join(root, 'scripts/font-sources')
const check = process.argv.includes('--check')
const version = '4.3.1'
const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
let text = ''
async function scan(directory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name)
    if (entry.isDirectory()) await scan(filename)
    else if (/\.(jsx?|css|json)$/.test(entry.name)) text += await fs.readFile(filename, 'utf8')
  }
}
await scan(path.join(root, 'src'))
const points = [...new Set([...text].map(char => char.codePointAt(0)))]
const matchesText = face => {
  const ranges = face.match(/unicode-range:\s*([^;]+)/)?.[1]
  return !ranges || ranges.split(',').some(range => {
    const [first, last] = range.trim().replace(/^U\+/i, '').split('-').map(value => parseInt(value, 16))
    return points.some(point => point >= first && point <= (last ?? first))
  })
}
async function fetchBytes(url) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': userAgent }, signal: AbortSignal.timeout(30000) })
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`)
      return Buffer.from(await response.arrayBuffer())
    } catch (error) { if (attempt === 2) throw error }
  }
}
async function source(name, url) {
  const file = path.join(sources, name)
  try { return await fs.readFile(file, 'utf8') } catch (error) {
    if (check || error.code !== 'ENOENT') throw error
    const bytes = await fetchBytes(url)
    await fs.mkdir(sources, { recursive: true })
    await fs.writeFile(file, bytes)
    return bytes.toString('utf8')
  }
}
const jobs = []
const css = ['/* Self-hosted font shards. Sources and licenses: /fonts/README.md */']
for (const weight of ['light', 'regular', 'medium', 'bold']) {
  const base = `https://cdn.jsdelivr.net/npm/misans-webfont@${version}/misans/misans-${weight}/`
  const upstream = await source(`misans-${version}-${weight}.css`, base + 'result.css')
  const faces = (upstream.match(/@font-face\s*\{[^}]+\}/g) || []).filter(matchesText)
  for (const face of faces) {
    const original = face.match(/url\(["']?([^"')]+)["']?\)/)[1]
    const local = `/fonts/misans-${version}/${weight}/${path.basename(original)}`
    jobs.push({ url: new URL(original, base).href, local })
    // Keep original family names, weights and unicode ranges; omit OS-local versions.
    css.push(face.replace(/local\([^)]*\),?/g, '').replace(original, local))
  }
  console.log(`MiSans ${weight}: ${faces.length} unchanged shards`)
}
const plex = await source('ibm-plex-mono-v20.css', 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&display=swap')
for (const match of plex.matchAll(/\/\* latin \*\/\s*(@font-face\s*\{[^}]+\})/g)) {
  const face = match[1]
  const url = face.match(/url\(([^)]+)\)/)[1]
  const weight = face.match(/font-weight:\s*(\d+)/)[1]
  const local = `/fonts/ibm-plex-mono-v20/latin-${weight}.woff2`
  jobs.push({ url, local })
  css.push(face.replace(url, local))
}
if (jobs.filter(job => job.local.includes('ibm-plex')).length !== 2) throw new Error('Expected two WOFF2 Latin IBM Plex Mono faces')

let total = 0
for (let start = 0; start < jobs.length; start += 6) {
  await Promise.all(jobs.slice(start, start + 6).map(async ({ url, local }) => {
    const filename = path.join(root, 'public', local)
    let bytes
    try { bytes = await fs.readFile(filename) } catch (error) {
      if (check || error.code !== 'ENOENT') throw error
      bytes = await fetchBytes(url)
      await fs.mkdir(path.dirname(filename), { recursive: true })
      await fs.writeFile(filename, bytes)
    }
    if (bytes.toString('ascii', 0, 4) !== 'wOF2') throw new Error(`Invalid WOFF2: ${local}`)
    total += bytes.length
  }))
}
const stylesheet = css.join('\n') + '\n'
if (check) {
  if (await fs.readFile(path.join(output, 'fonts.css'), 'utf8') !== stylesheet) {
    throw new Error('Source characters changed: regenerate local fonts with node scripts/localize-fonts.mjs')
  }
} else {
  await fs.writeFile(path.join(output, 'fonts.css'), stylesheet)
  const miLicense = await source('MiSans-upstream-README.md', `https://cdn.jsdelivr.net/npm/misans-webfont@${version}/README.md`)
  const ibmLicense = await source('IBM-Plex-OFL.txt', 'https://raw.githubusercontent.com/IBM/plex/master/LICENSE.txt')
  await fs.writeFile(path.join(output, 'MiSans-license.md'), miLicense)
  await fs.writeFile(path.join(output, 'IBM-Plex-OFL.txt'), ibmLicense)
}
console.log(JSON.stringify({ mode: check ? 'validated' : 'localized', fontFiles: jobs.length, bytes: total, MiB: +(total / 1048576).toFixed(2), stylesheetBytes: Buffer.byteLength(stylesheet) }))
