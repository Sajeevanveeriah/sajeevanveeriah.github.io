// Checks the static export before any deployment.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'
import { sitemapRoutes } from './routes.mjs'

const root = resolve('out')
const routes = sitemapRoutes(root)
const mediaSrc = readFileSync('src/content/media.ts', 'utf8')
const referencedAssets = [...mediaSrc.matchAll(/asset\(\s*'([^']+)'/g)].flatMap(([, stem]) => [
  `assets/media/${stem}.avif`,
  `assets/media/${stem}.webp`,
  `assets/media/${stem}.jpg`,
])
const referencedVideos = [...mediaSrc.matchAll(/\/assets\/video\/([^']+)/g)].map(([, file]) => `assets/video/${file}`)
const mediaFiles = readdirSync('public/assets/media').map((name) => `assets/media/${name}`)
const videoFiles = readdirSync('public/assets/video').map((name) => `assets/video/${name}`)
const required = [
  '404.html', '.nojekyll', '_headers', 'BingSiteAuth.xml', 'googlebcce96f6b520ab1f.html',
  'robots.txt', 'sitemap.xml', 'blog/feed.xml', 'favicon.png',
  'assets/Resume_Sajeevan_Veeriah.pdf', 'assets/20260903-Robotics-Learning-Roadmap-Rev00.docx',
  'assets/image/20261017-Voltwyn-Monogram-Rev00.webp',
  ...new Set([...referencedAssets, ...referencedVideos, ...mediaFiles, ...videoFiles]),
  ...routes.map((route) => join(route, 'index.html').replace(/^\//, '')),
]
for (const file of required) assert.ok(statSync(join(root, file), { throwIfNoEntry: false })?.size > 0 || file === '.nojekyll' && existsSync(join(root, file)), `missing or empty out/${file}`)
assert.ok(!existsSync(join(root, 'assets/Resume_Sajeevan_Veeriah.docx')), 'the DOCX resume must not be published')
assert.deepEqual(readFileSync(join(root, 'assets/Resume_Sajeevan_Veeriah.pdf')), readFileSync('public/assets/Resume_Sajeevan_Veeriah.pdf'))
const roadmap = join(root, 'assets/20260903-Robotics-Learning-Roadmap-Rev00.docx')
if (process.platform === 'win32') {
  execFileSync('python', ['-c', `
import sys
from zipfile import ZipFile
with ZipFile(sys.argv[1]) as document:
    if document.testzip() is not None or not document.read('word/document.xml'):
        sys.exit('Invalid roadmap document')
`, roadmap])
} else {
  execFileSync('unzip', ['-tq', roadmap])
}
const home = readFileSync(join(root, 'index.html'), 'utf8')
for (const text of ['Robotics, Mechatronics, AI/ML &amp; End-To-End Automation Engineer', 'One system, six layers', 'Resume_Sajeevan_Veeriah.pdf', 'Complete project index']) {
  assert.ok(home.includes(text), `home page is missing "${text}"`)
}
const feed = readFileSync(join(root, 'blog/feed.xml'), 'utf8')
for (const route of routes) {
  const html = readFileSync(join(root, route, 'index.html'), 'utf8')
  for (const [, imageURL] of html.matchAll(/<meta property="og:image" content="([^"]+)"/g)) {
    const imagePath = new URL(imageURL).pathname
    assert.ok(statSync(join(root, imagePath), { throwIfNoEntry: false })?.size > 0, `missing social image: ${route} -> ${imagePath}`)
  }
}
assert.equal((feed.match(/<item>/g) ?? []).length, routes.filter((r) => /^\/blog\/.+\//.test(r)).length, 'RSS items must match published posts')
console.log(`Export verified: ${routes.length} sitemap routes, ${required.length} required files`)
