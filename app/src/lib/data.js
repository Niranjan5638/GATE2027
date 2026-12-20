import syllabus from '../data/syllabus.json'
import papers from '../data/papers.json'
import pyq from '../data/pyq.json'
import weightage from '../data/weightage.json'
import trends from '../data/trends.json'
import concepts from '../data/concepts.json'
import notes from '../data/notes.json'
import expanded from '../data/expanded.json'

export const PAPERS = syllabus.papers
export const META = { retrieved: syllabus.retrieved, portal: syllabus.portal, index: syllabus.syllabus_index }
export const PAPER_FILES = papers.papers
export const QUESTIONS = pyq.questions
export const WEIGHT = weightage.papers
export const TRENDS = trends.papers
export const CONCEPTS = concepts
export const NOTES = notes.notes || {}
export const EXPANDED = expanded.topics || {}

// flat topic index
export const TOPICS = []
for (const p of PAPERS) {
  for (const s of p.subjects) {
    for (const t of s.topics) {
      const w = (WEIGHT[p.code].topics || []).find((x) => x.id === t.id)
      TOPICS.push({
        ...t,
        paper: p.code,
        subjectTitle: s.title,
        subjectNo: s.number,
        weight: w,
        note: NOTES[t.id] || null,
      })
    }
  }
}

export const byId = (id) => TOPICS.find((t) => t.id === id)

export const topicQuestions = (id) =>
  QUESTIONS.filter((q) => q.topic_id === id && q.in_syllabus).sort(
    (a, b) => a.year - b.year || a.qno - b.qno
  )

export const sessionLabel = (q) => (q.session && q.session !== 'Single' ? q.session : 'single session')

export const BAND_NAMES = {
  1: 'Band 1 · Recall',
  2: 'Band 2 · Application',
  3: 'Band 3 · Multi-step',
  4: 'Band 4 · Analytical',
}

export const BAND_RULE = {
  1: 'One-mark question, short stem, no code, no multi-part structure.',
  2: 'One-mark with a computation, or a short two-mark question.',
  3: 'Two-mark question that needs several steps, or a code trace.',
  4: 'Two-mark question with long code, several sub-parts, or two concepts combined.',
}

export const DIFF_COLOUR = { 1: 'var(--b1)', 2: 'var(--b2)', 3: 'var(--b3)', 4: 'var(--b4)' }

export const fmt = (n, d = 1) => (n === null || n === undefined ? '—' : Number(n).toFixed(d))

export const trendArrow = (change) => (change > 0.01 ? '↑ rising' : change < -0.01 ? '↓ falling' : '→ flat')

export const topicUrl = (id) => `/topic/${id}`

// questions grouped for the quiz bank (syllabus questions only, text must be readable)
export const QUIZ_BANK = QUESTIONS.filter(
  (q) => q.in_syllabus && q.topic_id && !q.text_uncertain && q.text.length > 60
)

export const SITE_STATS = {
  papers: PAPER_FILES.length,
  questions: QUESTIONS.length,
  syllabusQuestions: QUESTIONS.filter((q) => q.in_syllabus).length,
  topics: TOPICS.length,
  complete: TOPICS.filter((t) => t.note && t.note.word_count >= 1500 && t.note.word_count <= 2500).length,
}
