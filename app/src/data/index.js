import bundle from './bundle.json'

export const {
  syllabus,
  topics,
  content,
  papers,
  pyq,
  pyqRawCount,
  analytics,
  overlap,
  coverage,
  builtAt,
} = bundle

export const topicById = new Map(topics.map((t) => [t.id, t]))
export const paperByCode = Object.fromEntries(syllabus.papers.map((p) => [p.code, p]))

export const sectionsOf = (code) => paperByCode[code]?.sections ?? []
export const topicsOfSection = (sid) => topics.filter((t) => t.section === sid)

export const STATUS_LABEL = {
  complete: 'Complete',
  incomplete: 'Incomplete',
  missing: 'Not written',
}

export const statusChipClass = (s) => (s === 'complete' ? 'ok' : s === 'incomplete' ? 'warn' : 'bad')

export const pyqForTopic = (id) => pyq.filter((q) => q.topicId === id)

export const fmtDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch {
    return iso
  }
}

/** marks per year for one topic, from the compiled analytics */
export function topicSeries(code, id) {
  return analytics[code]?.topicSeries.find((t) => t.id === id) ?? null
}

/** share of a paper's marks held by each section, per year */
export function sectionShares(code) {
  const a = analytics[code]
  if (!a) return []
  return sectionsOf(code).map((s) => {
    const ids = new Set(s.topics.map((t) => t.id))
    const series = a.years.map((y) => ({
      year: y,
      marks: a.topicSeries.filter((t) => ids.has(t.id)).reduce((acc, t) => acc + (t.series.find((x) => x.year === y)?.marks || 0), 0),
    }))
    const total = series.reduce((acc, x) => acc + x.marks, 0)
    return { id: s.id, title: s.title, series, total }
  })
}
