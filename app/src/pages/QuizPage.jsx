import React from 'react'
import { Link } from 'react-router-dom'
import { NOTES, TOPICS, byId, QUIZ_BANK, BAND_NAMES } from '../lib/data.js'
import { QuizItem } from '../components/Quiz.jsx'

function buildBank() {
  const items = []
  for (const [id, n] of Object.entries(NOTES)) {
    if (!n || !Array.isArray(n.quiz)) continue
    n.quiz.forEach((q, i) => {
      items.push({ ...q, topic_id: id, topic: n.title, key: `${id}-${i}` })
    })
  }
  return items
}

export default function QuizPage() {
  const bank = React.useMemo(buildBank, [])
  const [topic, setTopic] = React.useState('all')
  const [band, setBand] = React.useState('all')
  const [mode, setMode] = React.useState('notes')
  const [seed, setSeed] = React.useState(0)
  const [score, setScore] = React.useState({ yes: 0, no: 0 })

  const filtered = React.useMemo(() => {
    let list = bank
    if (topic !== 'all') list = list.filter((q) => q.topic_id === topic)
    if (band !== 'all') list = list.filter((q) => String(q.band) === band)
    // deterministic shuffle so a re-render does not reshuffle under the reader
    const arr = [...list]
    let s = seed + 7
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280
      const j = Math.floor((s / 233280) * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }, [bank, topic, band, seed])

  const pyqList = React.useMemo(() => {
    let list = QUIZ_BANK
    if (topic !== 'all') list = list.filter((q) => q.topic_id === topic)
    if (band !== 'all') list = list.filter((q) => String(q.difficulty) === band)
    return list.slice(0, 12)
  }, [topic, band])

  const topics = TOPICS.filter((t) => t.note)
  return (
    <>
      <h1>Quiz mode</h1>
      <p className="lede">
        {bank.length} self-test questions written for these notes, plus a drill mode that pulls real past
        questions straight from <code>data/pyq.json</code>. Filter by topic and difficulty band; the score
        adds up as you go.
      </p>

      <div className="tabs" role="tablist" aria-label="Quiz mode">
        <button role="tab" aria-selected={mode === 'notes'} onClick={() => setMode('notes')}>
          Topic bank ({bank.length})
        </button>
        <button role="tab" aria-selected={mode === 'pyq'} onClick={() => setMode('pyq')}>
          Past-question drill ({QUIZ_BANK.length})
        </button>
      </div>

      <div className="card" style={{ marginBottom: 'var(--sp-5)' }}>
        <div className="row">
          <label htmlFor="qt">Topic</label>
          <select id="qt" value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="all">All topics</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.paper} · {t.title}
              </option>
            ))}
          </select>
          <label htmlFor="qb">Band</label>
          <select id="qb" value={band} onChange={(e) => setBand(e.target.value)}>
            <option value="all">All bands</option>
            {[1, 2, 3, 4].map((b) => (
              <option key={b} value={String(b)}>
                {BAND_NAMES[b]}
              </option>
            ))}
          </select>
          <button className="btn" onClick={() => { setSeed((s) => s + 1); setScore({ yes: 0, no: 0 }) }}>
            Reshuffle
          </button>
          <span className="small muted">{filtered.length} questions match</span>
        </div>
      </div>

      {mode === 'notes' ? (
        filtered.length === 0 ? (
          <p className="callout">No self-test questions match that filter yet.</p>
        ) : (
          filtered.map((q, i) => (
            <div key={q.key}>
              <p className="small muted" style={{ marginBottom: 4 }}>
                <Link to={`/topic/${q.topic_id}`}>{q.topic}</Link>
              </p>
              <QuizItem q={q} i={i} onScore={(_, ok) => setScore((s) => ({ ...s, [ok ? 'yes' : 'no']: s[ok ? 'yes' : 'no'] + 1 }))} />
            </div>
          ))
        )
      ) : (
        <>
          <p className="small muted">
            These are real questions from the corpus, reproduced from the page named under each one. The
            corpus does not carry answer keys, so mark yourself honestly.
          </p>
          {pyqList.map((q) => (
            <PyqDrill key={q.id} q={q} />
          ))}
        </>
      )}

      <div className="scorebar" role="status" aria-live="polite">
        Score: <strong>{score.yes}</strong> correct, <strong>{score.no}</strong> not yet ·{' '}
        {score.yes + score.no === 0
          ? 'nothing attempted'
          : `${Math.round((score.yes / (score.yes + score.no)) * 100)}% of attempted`}
      </div>
    </>
  )
}

function PyqDrill({ q }) {
  const [open, setOpen] = React.useState(false)
  const t = byId(q.topic_id)
  return (
    <div className="quiz-item">
      <p className="small muted" style={{ marginTop: 0 }}>
        {q.year} · {q.session} · Q{q.qno} · {q.marks} mark{q.marks === 1 ? '' : 's'} ·{' '}
        <span className={`pill b${q.difficulty}`}>{BAND_NAMES[q.difficulty]}</span>{' '}
        {t && <Link to={`/topic/${t.id}`}>{t.title}</Link>}
      </p>
      <p style={{ whiteSpace: 'pre-wrap' }}>{q.text}</p>
      <div className="row">
        <button className="btn" onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide answer and source' : 'Show answer and source'}
        </button>
        {q.answer && <span className="pill b1">answer available</span>}
      </div>
      {open && (
        <div className="reveal">
          {q.answer ? (
            <>
              <p>
                <strong>Answer:</strong> <span className="mono">{q.answer}</span>
              </p>
              <p className="small muted">Source: {q.answer_source}.</p>
            </>
          ) : (
            <p className="small muted">
              No verified key was found for this question, so no answer is shown rather than a guess.
            </p>
          )}
          <p className="small muted">
            Question source: {q.file}, page {q.page}. The original paper is published by the organising
            institute; see the official portal linked in the footer.
          </p>
        </div>
      )}
    </div>
  )
}
