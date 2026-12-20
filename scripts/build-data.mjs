#!/usr/bin/env node
/**
 * Compiles the three source datasets plus the per-topic content files into one
 * bundle the React app imports. Every derived number (weightage, shares,
 * trends, overlap) is computed here, at build time, from data/pyq.json.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(here, '..')
const DATA = path.join(ROOT, 'data')
const OUT = path.join(ROOT, 'app', 'src', 'data', 'bundle.json')

const readJSON = (p, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'))
  } catch {
    return fallback
  }
}

const syllabus = readJSON(path.join(DATA, 'syllabus.json'), null)
const papers = readJSON(path.join(DATA, 'papers.json'), [])
const pyq = readJSON(path.join(DATA, 'pyq.json'), [])

if (!syllabus) {
  console.error('FATAL: data/syllabus.json missing. Run scripts/build_syllabus.py first.')
  process.exit(1)
}

/* ---------------------------------------------------------------- topics -- */

const topicsDir = path.join(DATA, 'topics')
const content = {}
if (fs.existsSync(topicsDir)) {
  for (const f of fs.readdirSync(topicsDir)) {
    if (!f.endsWith('.json')) continue
    const doc = readJSON(path.join(topicsDir, f), null)
    if (!doc || !doc.id) {
      console.warn(`  ! ${f} has no id, skipped`)
      continue
    }
    content[doc.id] = doc
  }
}

// prose word count: everything a reader reads as explanation, excluding quiz
// text, code listings, diagram captions and the title.
export function proseWordCount(t) {
  if (!t) return 0
  const chunks = []
  const push = (s) => typeof s === 'string' && chunks.push(s)
  ;(t.whatItIs || []).forEach(push)
  push(t.analogy?.title)
  push(t.analogy?.text)
  push(t.formal?.definition)
  ;(t.formal?.formulas || []).forEach((f) => {
    push(f.name)
    push(f.note)
  })
  push(t.worked?.prompt)
  ;(t.worked?.steps || []).forEach((s) => push(s.text))
  push(t.worked?.answer)
  push(t.procedure?.title)
  ;(t.procedure?.steps || []).forEach(push)
  ;(t.traps || []).forEach((x) => {
    push(x.trap)
    push(x.engineered)
    push(x.fix)
  })
  return chunks.join(' ').trim().split(/\s+/).filter(Boolean).length
}

const BLOCKS = [
  ['whatItIs', (t) => Array.isArray(t.whatItIs) && t.whatItIs.length >= 1],
  ['analogy', (t) => !!t.analogy?.text],
  ['diagram', (t) => !!t.diagram?.component],
  ['formal', (t) => !!t.formal?.definition && Array.isArray(t.formal?.formulas)],
  ['worked', (t) => (t.worked?.steps || []).length >= 2 && !!t.worked?.answer],
  ['procedure', (t) => (t.procedure?.steps || []).length >= 2],
  ['traps', (t) => (t.traps || []).length >= 2],
  ['quiz', (t) => (t.quiz || []).length >= 3 && t.quiz.every((q) => q.options?.length >= 2 && typeof q.answer === 'number' && q.solution)],
]

const topicRows = []
for (const paper of syllabus.papers) {
  for (const section of paper.sections) {
    for (const t of section.topics) {
      const c = content[t.id]
      const words = proseWordCount(c)
      const missing = BLOCKS.filter(([, test]) => !c || !test(c)).map(([n]) => n)
      const quizCount = c?.quiz?.length || 0
      const pyqCount = 0 // filled below from pyq.json
      const status = !c ? 'missing' : missing.length === 0 && words >= 1500 && words <= 2500 ? 'complete' : 'incomplete'
      // mirror the derived fields onto the syllabus object so the tree and
      // mind map can read coverage straight off it
      t.status = status
      t.words = words
      t.quizCount = quizCount
      topicRows.push({
        ...t,
        sectionTitle: section.title,
        paperCode: paper.code,
        paperName: paper.name,
        path: `#/topic/${t.id}`,
        words,
        quizCount,
        missingBlocks: missing,
        status,
        pyqCount,
      })
    }
  }
}
const rowById = Object.fromEntries(topicRows.map((r) => [r.id, r]))

/* ------------------------------------------------------------------ pyq -- */

const validPyq = pyq.filter((q) => q && q.topicId && rowById[q.topicId])
for (const q of validPyq) rowById[q.topicId].pyqCount += 1

const papersByCode = {}
for (const p of papers) {
  ;(papersByCode[p.paper] ||= []).push(p)
}
for (const k of Object.keys(papersByCode)) {
  papersByCode[k].sort((a, b) => (a.year - b.year) || String(a.session).localeCompare(String(b.session)))
}

const yearsOf = (code) => [...new Set((papersByCode[code] || []).map((p) => p.year))].sort()

function analyticsFor(code) {
  const years = yearsOf(code)
  const rows = validPyq.filter((q) => q.paper === code)
  const marked = rows.filter((q) => typeof q.marks === 'number' && q.marks !== null)
  const marksByYear = {}
  for (const y of years) marksByYear[y] = 0
  for (const q of marked) marksByYear[q.year] = (marksByYear[q.year] || 0) + q.marks
  const topicMarks = {}
  for (const q of marked) {
    const m = (topicMarks[q.topicId] ||= {})
    m[q.year] = (m[q.year] || 0) + q.marks
  }
  const topicSeries = topicRows
    .filter((t) => t.paperCode === code)
    .map((t) => {
      const series = years.map((y) => ({ year: y, marks: topicMarks[t.id]?.[y] || 0 }))
      const withMarks = series.filter((s) => s.marks > 0)
      const earliest = withMarks[0] || null
      const latest = withMarks[withMarks.length - 1] || null
      const total = series.reduce((a, s) => a + s.marks, 0)
      const shareOf = (s) => (s && marksByYear[s.year] ? (100 * s.marks) / marksByYear[s.year] : 0)
      const change = earliest && latest ? +(shareOf(latest) - shareOf(earliest)).toFixed(2) : null
      let trend = 'no marks recorded in the uploads'
      if (total > 0) {
        if (change === null) trend = 'appears in a single session only'
        else if (change > 0.5) trend = `rising: ${shareOf(earliest).toFixed(1)}% → ${shareOf(latest).toFixed(1)}% of paper marks`
        else if (change < -0.5) trend = `falling: ${shareOf(earliest).toFixed(1)}% → ${shareOf(latest).toFixed(1)}% of paper marks`
        else trend = `steady: ${shareOf(earliest).toFixed(1)}% → ${shareOf(latest).toFixed(1)}% of paper marks`
      }
      return {
        id: t.id,
        display: t.display,
        sectionTitle: t.sectionTitle,
        total,
        series,
        earliest: earliest ? { year: earliest.year, share: +shareOf(earliest).toFixed(2) } : null,
        latest: latest ? { year: latest.year, share: +shareOf(latest).toFixed(2) } : null,
        change,
        trend,
      }
    })
  return {
    code,
    years,
    marksByYear,
    totalMarks: Object.values(marksByYear).reduce((a, b) => a + b, 0),
    questionCount: rows.length,
    topicSeries,
  }
}

const analytics = { CS: analyticsFor('CS'), DA: analyticsFor('DA') }

/* syllabus-level overlap: identical official wording in both papers */
const csTitles = new Map(topicRows.filter((t) => t.paperCode === 'CS').map((t) => [t.title.toLowerCase(), t]))
const overlap = []
for (const t of topicRows.filter((t) => t.paperCode === 'DA')) {
  const hit = csTitles.get(t.title.toLowerCase())
  if (hit) overlap.push({ title: t.title, cs: hit.id, da: t.id, csDisplay: hit.display, daDisplay: t.display })
}

const coverage = {
  total: topicRows.length,
  complete: topicRows.filter((t) => t.status === 'complete').length,
  incomplete: topicRows.filter((t) => t.status === 'incomplete').length,
  missing: topicRows.filter((t) => t.status === 'missing').length,
  byPaper: {
    CS: topicRows.filter((t) => t.paperCode === 'CS').reduce((a, t) => ((a[t.status] = (a[t.status] || 0) + 1), a), {}),
    DA: topicRows.filter((t) => t.paperCode === 'DA').reduce((a, t) => ((a[t.status] = (a[t.status] || 0) + 1), a), {}),
  },
}

const bundle = {
  builtAt: new Date().toISOString(),
  syllabus,
  topics: topicRows,
  content,
  papers,
  papersByCode,
  pyq: validPyq,
  pyqRawCount: pyq.length,
  analytics,
  overlap,
  coverage,
}

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify(bundle))

console.log(
  `bundle: ${topicRows.length} topics (${coverage.complete} complete, ${coverage.incomplete} incomplete, ${coverage.missing} missing), ` +
    `${papers.length} papers, ${validPyq.length} PYQ rows, ${overlap.length} cross-paper overlaps`,
)
