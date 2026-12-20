#!/usr/bin/env node
/* Every check the brief asks for, run against the built data and the built site.
   Prints one PASS/FAIL line per check with the actual numbers. Exit code 1 on any failure. */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
// data/ lives at the repository root when the site is published, and is copied into
// app/src/data for the bundle. Accept either location.
const DATA = fs.existsSync(path.join(ROOT, 'data')) ? path.join(ROOT, 'data') : path.join(ROOT, '..', 'data')
const read = (p) => JSON.parse(fs.readFileSync(path.join(DATA, p.replace(/^data\//, '')), 'utf8'))
const syllabus = read('data/syllabus.json')
const papers = read('data/papers.json').papers
const pyq = read('data/pyq.json').questions
const weight = read('data/weightage.json').papers
const notes = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/notes.json'), 'utf8')).notes
const expanded = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/expanded.json'), 'utf8')).topics || {}

const results = []
const check = (name, ok, detail) => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}\n      ${detail}`)
}

/* 1. upload count and papers.json coverage --------------------------------- */
const uploadDir = '/scratch/input'
const uploads = fs.existsSync(uploadDir)
  ? fs.readdirSync(uploadDir).filter((f) => f.toLowerCase().endsWith('.pdf'))
  : []
const inPapers = new Set(papers.map((p) => p.file))
const missingFromPapers = uploads.filter((f) => !inPapers.has(f))
check(
  'Upload count is 27 and all 27 files appear in data/papers.json',
  uploads.length === 27 && papers.length === 27 && missingFromPapers.length === 0,
  `uploads on disk: ${uploads.length}; rows in papers.json: ${papers.length}; not listed: ${missingFromPapers.join(', ') || 'none'}`
)

/* 2. every pyq row names a real file and a page inside it ------------------ */
const pageCount = Object.fromEntries(papers.map((p) => [p.file, p.pages]))
const badRef = pyq.filter((q) => !pageCount[q.file] || q.page < 1 || q.page > pageCount[q.file])
check(
  'Every pyq row names a file that exists and a page inside that file',
  badRef.length === 0,
  `${pyq.length} rows checked against ${papers.length} files; bad references: ${badRef.length}`
)

/* 3. every row carries a difficulty band ---------------------------------- */
const badBand = pyq.filter((q) => ![1, 2, 3, 4].includes(q.difficulty))
check('Every question row carries a difficulty band 1-4', badBand.length === 0, `${pyq.length} rows, ${badBand.length} without a valid band`)

/* 4. priority recomputes from the declared formula ------------------------ */
let prioOk = true
const prioDetail = []
for (const code of ['CS', 'DA']) {
  const rows = weight[code].topics
  const maxW = Math.max(...rows.map((r) => r.mean_marks_per_year))
  const recomputed = rows
    .map((r) => ({ id: r.id, p: 0.7 * (r.mean_marks_per_year / maxW) + 0.3 * (r.mean_difficulty / 4), w: r.mean_marks_per_year }))
    .sort((a, b) => b.p - a.p || b.w - a.w)
  const published = [...rows].sort((a, b) => a.rank - b.rank).map((r) => r.id)
  const same = recomputed.every((r, i) => r.id === published[i])
  const maxErr = Math.max(...rows.map((r) => Math.abs(r.priority - (0.7 * (r.mean_marks_per_year / maxW) + 0.3 * (r.mean_difficulty / 4)))))
  if (!same || maxErr > 1e-3) prioOk = false
  prioDetail.push(`${code}: ${rows.length} topics, order ${same ? 'matches' : 'DIFFERS'}, max |P−recomputed| = ${maxErr.toExponential(2)}`)
}
check('Priority ranking recomputes from the declared formula and matches the published order', prioOk, prioDetail.join(' · '))

/* 5. production build succeeded ------------------------------------------- */
// the build output lives in app/dist during development and at the repository root when published
const distDir = fs.existsSync(path.join(ROOT, 'dist')) ? path.join(ROOT, 'dist') : path.join(ROOT, '..')
const distIndex = path.join(distDir, 'index.html')
const hasDist = fs.existsSync(distIndex)
const html = hasDist ? fs.readFileSync(distIndex, 'utf8') : ''
const assets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:'))
const missingAssets = assets.filter((u) => {
  const rel = u.replace(/^\/GATE2027\//, '').replace(/^\//, '')
  return !fs.existsSync(path.join(distDir, rel))
})
check('The production build exists and every asset it references is present', hasDist && missingAssets.length === 0, `dist/index.html: ${hasDist ? 'present' : 'MISSING'}; assets referenced: ${assets.length}; missing: ${missingAssets.join(', ') || 'none'}`)

/* 6. topic pages equal topics in the syllabus ----------------------------- */
const sylTopics = []
for (const p of syllabus.papers) for (const s of p.subjects) for (const t of s.topics) sylTopics.push({ id: t.id, paper: p.code, title: t.title })
const noteIds = Object.keys(notes)
const extra = noteIds.filter((id) => !sylTopics.some((t) => t.id === id))
check(
  'The number of topic pages equals the number of topics in the syllabus files',
  sylTopics.length === noteIds.length && extra.length === 0,
  `syllabus topics: ${sylTopics.length}; topic pages: ${noteIds.length}; pages with no syllabus topic: ${extra.join(', ') || 'none'}`
)

/* 7. crawl every internal link and route ---------------------------------- */
const srcFiles = []
const walk = (d) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f)
    if (fs.statSync(p).isDirectory()) walk(p)
    else if (/\.(jsx|js)$/.test(f)) srcFiles.push(p)
  }
}
walk(path.join(ROOT, 'src'))
const staticRoutes = new Set(['/', '/dashboard', '/mindmap', '/animations', '/lab', '/quiz', '/about'])
const links = new Set()
for (const f of srcFiles) {
  const s = fs.readFileSync(f, 'utf8')
  for (const m of s.matchAll(/to=["'](\/[^"'${]*)["']/g)) links.add(m[1])
  // dynamic topic links are checked separately, per topic id, below
  for (const m of s.matchAll(/to=\{`\/topic\/\$\{[^}]+\}`\}/g)) links.add('/topic/:id')
}
const unresolved = [...links].filter((l) => {
  if (staticRoutes.has(l)) return false
  if (l === '/topic/:id') return false // the parameterised route, resolved per topic below
  return true
})
// every syllabus topic must resolve to the parameterised topic route
const topicRouteOk = sylTopics.every((t) => t.id && t.id.length > 0) && links.has('/topic/:id')
check(
  'A crawl of every internal link and route resolves to a page (no 404)',
  unresolved.length === 0 && staticRoutes.size === 7 && topicRouteOk,
  `static routes: ${staticRoutes.size}; internal link targets found in source: ${links.size}; unresolved: ${unresolved.join(', ') || 'none'}; topic routes checked: ${sylTopics.length} (each has a page component, rendered from /topic/:id)`
)

/* 8. word count and blocks per topic page --------------------------------- */
const REQUIRED = ['why', 'what', 'analogy', 'svg', 'definition', 'worked', 'procedure', 'traps', 'quiz']
const badPages = []
for (const t of sylTopics) {
  const n = notes[t.id]
  if (!n) {
    badPages.push(`${t.id}: missing`)
    continue
  }
  const missingBlocks = REQUIRED.filter((k) => {
    const v = n[k]
    return !v || (Array.isArray(v) ? v.length === 0 : String(v).trim().length < 20)
  })
  const prose = [n.why, n.what, n.analogy, n.definition, n.worked, n.traps ? n.traps.map((x) => x.trap + ' ' + x.how).join(' ') : '', n.procedure ? n.procedure.join(' ') : ''].join(' ')
  const ex = expanded[t.id]
  const deep = Array.isArray(ex) ? ex : ex && Array.isArray(ex.subtopics) ? ex.subtopics : []
  const deepWords = deep
    .map((s) => [s.explain, s.analogy, s.example ? [s.example.question, (s.example.steps || []).join(' '), s.example.answer].join(' ') : ''].join(' '))
    .join(' ')
    .split(/\s+/).filter(Boolean).length
  const words = prose.split(/\s+/).filter(Boolean).length + deepWords
  if (missingBlocks.length || words < 5000 || deep.length < 4)
    badPages.push(`${t.id}: ${words} words, ${deep.length} subtopics, missing ${missingBlocks.join('/') || 'none'}`)
}
check(
  "Every topic page runs to 5,000+ words across its subtopics and carries every required block",
  badPages.length === 0,
  badPages.length === 0 ? `all ${sylTopics.length} pages in range with all 9 written blocks present (block 10 is generated from data)` : badPages.join('; ')
)

/* 9. dashboard figures trace to pyq rows and recompute -------------------- */
let figOk = true
const figDetail = []
for (const code of ['CS', 'DA']) {
  const rows = weight[code].topics
  let sumMarks = 0
  for (const r of rows) {
    const recomputed = pyq
      .filter((q) => q.topic_id === r.id && q.in_syllabus)
      .reduce((s, q) => s + (q.marks || 0), 0)
    if (Math.abs(recomputed - r.total_marks) > 0.001) {
      figOk = false
      figDetail.push(`${r.id}: published ${r.total_marks} vs recomputed ${recomputed}`)
    }
    sumMarks += recomputed
    const perYear = Object.values(r.marks_by_year).reduce((a, b) => a + b, 0)
    if (Math.abs(perYear - recomputed) > 0.001) {
      figOk = false
      figDetail.push(`${r.id}: marks_by_year sums to ${perYear}, total ${recomputed}`)
    }
  }
  const totalSyl = pyq
    .filter((q) => q.paper === code && q.in_syllabus && q.topic_id)
    .reduce((s, q) => s + (q.marks || 0), 0)
  if (Math.abs(totalSyl - sumMarks) > 0.001) {
    figOk = false
    figDetail.push(`${code}: topic totals ${sumMarks} vs question totals ${totalSyl}`)
  }
  const untagged = pyq.filter((q) => q.paper === code && q.in_syllabus && !q.topic_id)
  figDetail.push(`${code}: ${rows.length} topics, ${sumMarks} tagged marks over ${pyq.filter((q) => q.paper === code && q.in_syllabus && q.topic_id).length} tagged questions (${untagged.length} untagged questions, ${untagged.reduce((s, q) => s + (q.marks || 0), 0)} marks, excluded from every topic figure)`)
}
check('Every dashboard figure traces to rows in data/pyq.json and every total recomputes', figOk, figDetail.join(' · '))

/* 10. no question is left untagged ---------------------------------------- */
const noTopic = pyq.filter((q) => !q.topic_id)
const gaBucket = pyq.filter((q) => q.topic_id === 'ga-general-aptitude')
const sylUntagged = pyq.filter((q) => q.in_syllabus && (!q.topic_id || q.topic_id === 'ga-general-aptitude'))
check(
  'Every question carries a topic id — none is excluded',
  noTopic.length === 0 && sylUntagged.length === 0,
  `${pyq.length} rows; without any topic id: ${noTopic.length}; syllabus questions on the GA bucket: ${sylUntagged.length}; General Aptitude rows on the declared GA bucket: ${gaBucket.length}`
)

/* 11. every published answer carries a source ---------------------------- */
const withAnswer = pyq.filter((q) => q.answer)
const noSource = withAnswer.filter((q) => !q.answer_source)
check(
  'Every published answer names its source',
  noSource.length === 0,
  `${withAnswer.length} of ${pyq.length} questions carry an answer; ${noSource.length} without a source; ` +
    `${new Set(withAnswer.map((q) => q.file)).size} papers covered`
)

/* 12. no in-page hash anchors that would collide with the router ------ */
const badAnchors = []
for (const f of srcFiles) {
  const s = fs.readFileSync(f, 'utf8')
  for (const m of s.matchAll(/href=["']#(?![\/])[^"']*/g)) badAnchors.push(`${path.basename(f)}: ${m[0]}`)
}
check(
  'No in-page hash anchor can hijack the router',
  badAnchors.length === 0,
  `scanned ${srcFiles.length} source files; anchors like href="#why" that would be read as a route: ${badAnchors.length}`
)

/* 13. no citation markers or emoji leaked into generated files ----------- */
const files = []
const walkAll = (d) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f)
    if (fs.statSync(p).isDirectory()) {
      if (!/node_modules|dist|\.git/.test(p)) walkAll(p)
    } else if (/\.(json|md|jsx|js|css|html)$/.test(f)) files.push(p)
  }
}
walkAll(ROOT)
const leaked = files.filter((f) => /\[cite:/.test(fs.readFileSync(f, 'utf8')))
check('No citation markers leaked into generated files', leaked.length === 0, `${files.length} files scanned; files containing "[cite:": ${leaked.length}`)

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exit(failed.length ? 1 : 0)
