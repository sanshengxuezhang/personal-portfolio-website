// Inventory assets reachable from the app entry. Only --prune touches dist;
// public/source files are never removed. Unknown dynamic paths fail closed.
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PROJECTS } from '../src/data/projects.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const publicRoot = path.resolve(root, 'public')
const distRoot = path.resolve(root, 'dist')
const prune = process.argv.includes('--prune')
const publicFiles = []
async function walk(directory, files) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name)
    if (entry.isSymbolicLink()) throw new Error(`Symlink requires manual review: ${entry.name}`)
    if (entry.isDirectory()) await walk(full, files)
    else files.push(full)
  }
}
await walk(publicRoot, publicFiles)
const available = new Map(await Promise.all(publicFiles.map(async file => [
  '/' + path.relative(publicRoot, file).split(path.sep).join('/'), (await fs.stat(file)).size,
])))
const keep = new Set()
const visited = new Set()
const texts = []
async function addAsset(value) {
  if (value.includes('${')) {
    if (value.startsWith('/icon/')) {
      for (const url of available.keys()) if (url.startsWith('/icon/') && url.endsWith('.webp')) keep.add(url)
      return
    }
    throw new Error(`Unresolved dynamic public path: ${value}`)
  }
  for (const candidate of value.split(/,\s+(?=\/)/)) {
    const rawUrl = candidate.replace(/\s+\d+(?:w|x)$/, '').split(/[?#]/)[0]
    // JSX delimiters can look like quoted paths; only decode asset candidates.
    if (!/\.(webp|png|jpe?g|gif|svg|mp4|mp3|glb|gltf|woff2?|wasm|splinecode|css)$/i.test(rawUrl)) continue
    const url = decodeURI(rawUrl)
    if (!/\.(webp|png|jpe?g|gif|svg|mp4|mp3|glb|gltf|woff2?|wasm|splinecode|css)$/i.test(url)) continue
    if (!available.has(url)) throw new Error(`Referenced public asset missing: ${url}`)
    if (keep.has(url)) continue
    keep.add(url)
    if (/\.(css|svg)$/i.test(url)) await collectText(await fs.readFile(path.join(publicRoot, url), 'utf8'))
  }
}
async function collectText(text) {
  texts.push(text)
  for (const match of text.matchAll(/(["'`])(\/[^"'`\r\n]+)\1/g)) await addAsset(match[2])
  for (const match of text.matchAll(/url\(\s*["']?(\/[^"')]+)["']?\s*\)/g)) await addAsset(match[1])
}
async function visit(file) {
  const filename = path.resolve(file)
  if (visited.has(filename)) return
  visited.add(filename)
  const text = await fs.readFile(filename, 'utf8')
  await collectText(text)
  const imports = [
    ...text.matchAll(/(?:import|export)\s+[^;\n]*?\sfrom\s*["'](\.[^"']+)["']/g),
    ...text.matchAll(/import\s*["'](\.[^"']+)["']/g),
    ...text.matchAll(/import\(\s*["'](\.[^"']+)["']\s*\)/g),
  ]
  for (const match of imports) {
    const base = path.resolve(path.dirname(filename), match[1])
    let resolved
    for (const suffix of ['', '.js', '.jsx', '.json', '.css', '.mjs']) {
      const candidate = base + suffix
      if (await fs.stat(candidate).then(stat => stat.isFile(), () => false)) { resolved = candidate; break }
    }
    if (!resolved) throw new Error(`Unresolved local import: ${match[1]}`)
    await visit(resolved)
  }
}
await collectText(await fs.readFile(path.join(root, 'index.html'), 'utf8'))
await visit(path.join(root, 'src/main.jsx'))
// Independent interactive App demonstration is a second production entry.
await collectText(await fs.readFile(path.join(root, 'app-demo.html'), 'utf8'))
await visit(path.join(root, 'src/app-demo/main.jsx'))
// Explicit derived paths and binary-scene resources that text scanning cannot infer.
for (const project of PROJECTS) for (const image of project.detailImages || []) await addAsset(image.replace(/\.webp$/, '.thumb.webp'))
for (const url of available.keys()) if (url.startsWith('/robot/')) keep.add(url)
// Self-hosted Spline runtime wasm files: resolved at runtime from the wasmPath prop,
// so no literal URL appears in source for the text scanner to find.
for (const url of available.keys()) if (url.startsWith('/spline-runtime/')) keep.add(url)
// 开屏水彩用的 p5 / p5.brush：通过 <script src> 运行时注入，扫描器只认资源类扩展名，这里显式保留。
for (const url of available.keys()) if (url.startsWith('/paint/')) keep.add(url)
for (const url of ['/fonts/README.md', '/fonts/MiSans-license.md', '/fonts/IBM-Plex-OFL.txt']) {
  if (!available.has(url)) throw new Error(`Font attribution missing: ${url}`)
  keep.add(url)
}
// Guard against a future public URL assembled differently without a matching rule.
if (texts.some(text => /["'`]\/(?:[^"'`]*\$\{)/.test(text) && !text.includes('/icon/${'))) {
  throw new Error('Review new dynamic asset paths before pruning')
}
const included = [], excluded = []
for (const [url, bytes] of available) (keep.has(url) ? included : excluded).push({ url, bytes })
included.sort((a, b) => a.url.localeCompare(b.url, 'en'))
excluded.sort((a, b) => b.bytes - a.bytes)
const sum = files => files.reduce((value, file) => value + file.bytes, 0)
const report = {
  publicFiles: available.size, includedFiles: included.length, excludedFiles: excluded.length,
  publicMiB: +(sum(included.concat(excluded)) / 1048576).toFixed(2),
  includedMiB: +(sum(included) / 1048576).toFixed(2), excludedMiB: +(sum(excluded) / 1048576).toFixed(2),
  over25MiB: included.filter(file => file.bytes > 25 * 1048576), included, excluded,
}
if (prune) {
  if (distRoot === publicRoot || !distRoot.startsWith(path.resolve(root) + path.sep)) throw new Error('Unsafe output directory')
  const realRoot = await fs.realpath(root)
  if ((await fs.realpath(distRoot)).toLowerCase() !== path.join(realRoot, 'dist').toLowerCase()) throw new Error('Output must not redirect through a symlink')
  await fs.access(path.join(distRoot, 'index.html'))
  const distFiles = []
  await walk(distRoot, distFiles)
  for (const { url, bytes } of included) {
    const target = path.resolve(distRoot, '.' + url)
    if (!target.startsWith(distRoot + path.sep) || (await fs.stat(target)).size !== bytes) throw new Error(`Build asset mismatch: ${url}`)
  }
  // Validate every target before deleting any file. No recursive deletes.
  const removals = excluded.map(({ url }) => path.resolve(distRoot, '.' + url))
  if (removals.some(file => !file.startsWith(distRoot + path.sep))) throw new Error('Unsafe prune target')
  for (let i = 0; i < removals.length; i++) {
    const stat = await fs.stat(removals[i]).catch(error => { if (error.code !== 'ENOENT') throw error })
    if (stat && stat.size !== excluded[i].bytes) throw new Error(`Output collision: ${excluded[i].url}`)
  }
  for (const file of removals) await fs.unlink(file).catch(error => { if (error.code !== 'ENOENT') throw error })
  await fs.writeFile(path.join(distRoot, 'runtime-assets.json'), JSON.stringify({ included }, null, 2))
}
// Replace atomically so a failed write cannot leave a partial release report.
const reportPath = path.join(root, 'docs/runtime-assets-report.json')
await fs.writeFile(reportPath + '.tmp', JSON.stringify(report, null, 2) + '\n')
await fs.rename(reportPath + '.tmp', reportPath)
console.log(JSON.stringify({ ...report, included: undefined, excluded: undefined, mode: prune ? 'dist-pruned' : 'report-only' }, null, 2))
