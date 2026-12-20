#!/usr/bin/env node
/**
 * Pre-commit checks. Prints PASS/FAIL with the actual numbers, exits non-zero
 * if any check fails.
 *
 *   node scripts/validate.mjs
 *
 * Checks 1, 2, 4, 6 and 7 of the brief. Check 3 (production build) is the
 * `npm run build` that precedes it in the release sequence; check 5 (crawl) is
 * scripts/crawl.mjs, which needs the built site.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(here, '..')
const DATA = path.join(ROOT, 'data')
const UPLOADS = process.env.UPLOADS_DIR || '/scratch/input'

const read = (p, f) => {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'))
  } catch {
    return f
  }
}

const syllabus = read(path.join(DATA, 'syllabus.json'), null)
const papers = read(path.join(DATA, 'papers.json'), [])
const pyq = read(path.join(DATA, 'pyq.json'), [])
const bundle = read(path.join(ROOT, 'app', 'src', 'data', 'bundle.json'), null)

const results = []
const check = (name, ok, detail) => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}\n      ${detail}`)
}

/* 1. every uploaded file is inventoried, and the row count is 27 ---------- */

const uploads = fs.existsSync(UPLOADS) ? fs.readdirSync(UPLOADS).filter((f) => f.toLowerCase().endsWith('.pdf')) : []
const inventoredFiles = new Set(papers.map((p) => p.file))
const missingFromPapers = uploads.filter((f) => !inventoredFiles.has(f))
const rowsWithoutFile = papers.filter((p) => !uploads.includes(p.file))

check(
  '1. papers.json has one row per uploaded PDF (expected 27)',
  papers.length === 27 && uploads.length === 27 && missingFromPapers.length === 0 && rowsWithoutFile.length === 0,
  uploads.length === 0
    ? `papers.json rows = ${papers.length}; uploaded PDFs found in ${UPLOADS} = 0. No uploads are present in this workspace, so this check cannot pass yet — it is reported, not waived.`
    : `papers.json rows = ${papers.length}; uploaded PDFs = ${uploads.length}; not inventoried = ${missingFromPapers.length}; rows naming a file that does not exist = ${rowsWithoutFile.length}`,
)

/* 2. every pyq row names a real file and a page inside it ----------------- */

const paperByFile = Object.fromEntries(papers.map((p) => [p.file, p]))
const badPyq = pyq.filter((q) => {
  const p = paperByFile[q.file]
  if (!p) return true
  if (!Number.isInteger(q.page) || q.page < 1) return true
  return q.page > p.pages
})
check(
  '2. every pyq.json row names an inventoried file and a page within its page count',
  badPyq.length === 0,
  `pyq rows = ${pyq.length}; rows failing the file/page test = ${badPyq.length}`,
)

/* 4. one page per syllabus topic ------------------------------------------ */

const topicCount = syllabus.papers.reduce((a, p) => a + p.sections.reduce((b, s) => b + s.topics.length, 0), 0)
const contentFiles = fs.existsSync(path.join(DATA, 'topics'))
  ? fs.readdirSync(path.join(DATA, 'topics')).filter((f) => f.endsWith('.json'))
  : []
const ids = new Set(syllabus.papers.flatMap((p) => p.sections.flatMap((s) => s.topics.map((t) => t.id))))
const orphanFiles = contentFiles.filter((f) => !ids.has(f.replace(/\.json$/, '')))
check(
  '4. topic page count equals topic count in the syllabus',
  contentFiles.length - orphanFiles.length === topicCount && orphanFiles.length === 0,
  `syllabus topics = ${topicCount}; content files = ${contentFiles.length}; files with no matching topic id = ${orphanFiles.length}`,
)

/* 6. word band + required blocks ------------------------------------------ */

const rows = bundle?.topics || []
const complete = rows.filter((t) => t.status === 'complete')
const incomplete = rows.filter((t) => t.status === 'incomplete')
const missing = rows.filter((t) => t.status === 'missing')
const outOfBand = rows.filter((t) => t.status !== 'missing' && (t.words < 1500 || t.words > 2500))
const blockFails = rows.filter((t) => t.status !== 'missing' && t.missingBlocks.length > 0)
check(
  '6. every written topic page is in the 1,500-2,500 word band and carries all blocks',
  outOfBand.length === 0 && blockFails.length === 0,
  `written = ${complete.length + incomplete.length}; complete = ${complete.length}; out of word band = ${outOfBand.length}; missing a required block = ${blockFails.length}; not written = ${missing.length}`,
)

/* 7. dashboard totals recompute from pyq.json ----------------------------- */

const recompute = (code) => {
  const rowsFor = pyq.filter((q) => q.paper === code && typeof q.marks === 'number' && q.marks !== null)
  const byYear = {}
  for (const q of rowsFor) byYear[q.year] = (byYear[q.year] || 0) + q.marks
  return { total: Object.values(byYear).reduce((a, b) => a + b, 0), byYear, count: pyq.filter((q) => q.paper === code).length }
}
let totalsOk = true
const detail = []
for (const code of ['CS', 'DA']) {
  const r = recompute(code)
  const a = bundle?.analytics?.[code]
  const same = a && a.totalMarks === r.total && a.questionCount === r.count
  if (!same) totalsOk = false
  detail.push(`${code}: pyq.json gives ${r.count} questions / ${r.total} marks; bundle gives ${a?.questionCount} / ${a?.totalMarks}`)
}
check('7. every dashboard total recomputes from data/pyq.json', totalsOk, detail.join(' | '))

/* summary ----------------------------------------------------------------- */

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
if (failed.length) {
  console.log('FAILED: ' + failed.map((f) => f.name).join('; '))
  process.exit(1)
}
