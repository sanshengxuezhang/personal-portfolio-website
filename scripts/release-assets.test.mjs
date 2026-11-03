import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { PROJECTS } from '../src/data/projects.js'

execFileSync(process.execPath, ['scripts/prepare-release-assets.mjs'], { stdio: 'pipe' })
const report = JSON.parse(fs.readFileSync('docs/runtime-assets-report.json', 'utf8'))
const included = new Set(report.included.map(item => item.url))
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'))

test('all project details, derived thumbnails and active videos are publishable', () => {
  for (const project of PROJECTS) {
    for (const url of [project.image, project.video, project.videoCover, ...(project.detailImages || [])].filter(Boolean)) {
      assert.ok(included.has(decodeURI(url)), url)
    }
    for (const url of project.detailImages || []) assert.ok(included.has(url.replace(/\.webp$/, '.thumb.webp')), url)
  }
})

test('every photo original, responsive preview and gallery cover is retained', () => {
  const photos = [
    ...read('src/components/PhotoWall/images.json'),
    ...Object.values(read('src/components/PhotoWall/categoryImages.json')).flat(),
    ...read('src/components/PlaygroundPage/covers.json'),
  ]
  for (const item of photos) {
    const urls = [item.img, item.full, item.thumbnail, item.animationPoster,
      ...(item.srcSet || '').split(', ').filter(Boolean).map(value => value.replace(/ \d+w$/, ''))].filter(Boolean)
    for (const url of urls) assert.ok(included.has(decodeURI(url)), url)
  }
})

test('3D scenes, textures, shader masks, About icons and font licenses remain', () => {
  const urls = ['/card.glb', '/lanyard-1.webp', '/card-base-dark-4.webp', '/工牌/工牌-1.c308beb4f83f.webp',
    '/profile-card-logo-pattern.svg', '/profile-card-grain.webp', '/robot/scene.splinecode', '/robot/sansheng-logo.webp',
    '/hero-first-frame.webp', '/10月3日(8)-scrub-gop4.mp4', '/about-背景图.webp', '/bgm-hq-f482aab3a43e.mp3',
    '/fonts/fonts.css', '/fonts/README.md', '/fonts/MiSans-license.md', '/fonts/IBM-Plex-OFL.txt',
    ...Object.values(read('src/components/AboutPage/iconPreviews.json'))]
  for (const url of urls) assert.ok(included.has(url), url)
})

test('excluded originals stay local; approved video works may exceed the former Pages budget', () => {
  for (const url of ['/10月3日(8)-smooth.mp4', '/projects/k1/video/K1-7.12(2).mp4', '/projects/v3/viede/V3 video_x264.mp4']) {
    assert.ok(!included.has(url), url)
    assert.ok(fs.existsSync('public' + url), 'Original must stay: ' + url)
  }
  assert.ok(!included.has('/bgm.mp3'), 'Original music stays local, outside the release')
  assert.ok(fs.existsSync('public/bgm.mp3'), 'Original music must stay')
  // ECS deployment accepts the original F1 video; do not recompress it just for the former Pages limit.
  assert.ok(included.has('/Playground/TVC短视频/F1耳机-poster.webp'))
  // 原片按用户要求保画质接入；25 MiB为历史Pages限制，不是当前OSS限制。
  const aiLarge = read('src/components/PlaygroundPage/aiVideos.json').map(item => item.video)
    .filter(url => fs.statSync('public' + url).size > 25 * 1024 * 1024)
  assert.deepEqual(
    report.over25MiB.map(item => item.url).sort(),
    ['/Playground/TVC短视频/F1耳机.mp4', '/视频/web/H32-1.mp4', ...aiLarge].sort(),
  )
})


test('other project covers and complete details are publishable', () => {
  const projects = read('src/components/PlaygroundPage/otherProjects.json')
  for (const project of projects) {
    assert.ok(included.has(project.image), project.title + ' cover')
    assert.ok(project.detailImages.length > 0, project.title + ' has no details')
    for (const image of project.detailImages) {
      assert.ok(included.has(image.src), image.src)
      assert.ok(included.has(image.thumbnail), image.thumbnail)
      assert.ok(image.width > 0 && image.height > 0, image.src + ' missing dimensions')
    }
  }
})

test('AI video works retain their video, full poster and lightweight thumbnail', () => {
  for (const item of read('src/components/PlaygroundPage/aiVideos.json')) {
    for (const url of [item.video, item.poster, item.thumbnail]) assert.ok(included.has(url), url)
  }
})
