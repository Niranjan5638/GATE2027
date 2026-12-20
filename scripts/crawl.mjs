#!/usr/bin/env node
/**
 * Crawls the built site in a real browser and asserts that every route renders
 * a page (no 404, no empty root) and that every internal link resolves.
 *
 *   node scripts/crawl.mjs
 *
 * Serves the repository root under /GATE2027/ because that is the GitHub Pages
 * project path, so the crawl exercises the same base path the live site uses.
 */
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'

const here = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(here, '..')
const PORT = 8099

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.map': 'application/json',
}

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0])
  if (!url.startsWith('/GATE2027/')) {
    res.writeHead(404).end('outside base')
    return
  }
  let rel = url.slice('/GATE2027/'.length)
  if (rel === '' || rel.endsWith('/')) rel += 'index.html'
  const file = path.join(ROOT, rel)
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end('not found')
    return
  }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})

const bundle = JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'src', 'data', 'bundle.json'), 'utf8'))
const routes = [
  '/',
  '/cs',
  '/da',
  '/dashboard',
  '/quiz',
  '/coverage',
  '/sources',
  ...bundle.syllabus.papers.flatMap((p) => p.sections.map((s) => `/subject/${s.id}`)),
  ...bundle.topics.map((t) => `/topic/${t.id}`),
]

const chrome = ['/usr/local/bin/chromium', '/usr/bin/chromium', '/usr/local/bin/google-chrome', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p))

await new Promise((r) => server.listen(PORT, r))
const browser = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 900 })

const failures = []
const internalLinks = new Set()

let n = 0
for (const route of routes) {
  // a unique query string forces a real document load per route, so the crawl
  // exercises a cold entry into every deep link (what a shared URL does)
  const url = `http://127.0.0.1:${PORT}/GATE2027/?crawl=${n++}#${route}`
  const resp = await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 })
  if (!resp || resp.status() !== 200) failures.push(`${route} -> HTTP ${resp ? resp.status() : 'no response'}`)
  const info = await page.evaluate(() => {
    const root = document.getElementById('root')
    const text = document.body.innerText || ''
    const links = [...document.querySelectorAll('a[href^="#/"]')].map((a) => a.getAttribute('href'))
    return { len: root ? root.innerText.trim().length : 0, text, links }
  })
  if (info.len < 40) failures.push(`${route} -> root rendered ${info.len} characters`)
  if (/Page not found/.test(info.text)) failures.push(`${route} -> rendered the not-found page`)
  info.links.forEach((h) => internalLinks.add(h.replace(/^#/, '')))
}

const routeSet = new Set(routes)
const dangling = [...internalLinks].filter((l) => !routeSet.has(l.split('?')[0]))
if (dangling.length) failures.push(`internal links with no route: ${dangling.slice(0, 10).join(', ')}`)

await browser.close()
server.close()

console.log(`crawled ${routes.length} routes, found ${internalLinks.size} distinct internal links`)
if (failures.length) {
  console.log(`FAIL (${failures.length}):`)
  failures.slice(0, 30).forEach((f) => console.log('  ' + f))
  process.exit(1)
}
console.log('PASS: every route rendered and every internal link resolves')
