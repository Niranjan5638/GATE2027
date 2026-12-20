import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { topics, content } from '../data/index.js'
import { Rich } from '../components/Math.jsx'

function buildBank(paper, sectionId) {
  const bank = []
  for (const t of topics) {
    if (paper !== 'ALL' && t.paperCode !== paper) continue
    if (sectionId !== 'ALL' && t.section !== sectionId) continue
    const doc = content[t.id]
    if (!doc?.quiz) continue
    doc.quiz.forEach((q, i) => bank.push({ ...q, topicId: t.id, topicTitle: t.display, key: `${t.id}-${i}` }))
  }
  return bank
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function QuizPage() {
  const [paper, setPaper] = useState('CS')
  const [sectionId, setSectionId] = useState('ALL')
  const [count, setCount] = useState(10)
  const [run, setRun] = useState(null)
  const [picked, setPicked] = useState({})
  const [revealed, setRevealed] = useState({})

  const sections = useMemo(() => {
    const set = new Map()
    topics.filter((t) => paper === 'ALL' || t.paperCode === paper).forEach((t) => set.set(t.section, t.sectionTitle))
    return [...set.entries()]
  }, [paper])

  const bankSize = useMemo(() => buildBank(paper, sectionId).length, [paper, sectionId])

  const start = () => {
    const bank = buildBank(paper, sectionId)
    setRun(shuffle(bank).slice(0, Math.min(count, bank.length)))
    setPicked({})
    setRevealed({})
  }

  const score = run ? run.reduce((a, q, i) => a + (picked[i] === q.answer ? 1 : 0), 0) : 0
  const answered = Object.keys(picked).length

  return (
    <div className="wrap-narrow" style={{ paddingTop: 'var(--s5)' }}>
      <h1>Quiz mode</h1>
      <p className="muted">
        Draws from the self-test bank on every topic page, so the questions you get here are the same ones the notes use — no
        separate pool to drift out of sync.
      </p>

      <div className="card">
        <div className="row">
          <label className="field">
            paper
            <select
              value={paper}
              onChange={(e) => {
                setPaper(e.target.value)
                setSectionId('ALL')
              }}
            >
              <option value="CS">CS</option>
              <option value="DA">DA</option>
              <option value="ALL">both</option>
            </select>
          </label>
          <label className="field">
            section
            <select value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
              <option value="ALL">all sections</option>
              {sections.map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            questions
            <select value={count} onChange={(e) => setCount(+e.target.value)}>
              {[5, 10, 20, 30].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <button type="button" className="btn primary" onClick={start} disabled={bankSize === 0} style={{ alignSelf: 'flex-end' }}>
            Start
          </button>
        </div>
        <p className="tiny muted" style={{ marginTop: 'var(--s3)', marginBottom: 0 }}>
          {bankSize} question{bankSize === 1 ? '' : 's'} available in this selection.
          {bankSize === 0 && ' Write topic pages first — the bank is built from them.'}
        </p>
      </div>

      {run && (
        <div style={{ marginTop: 'var(--s5)' }}>
          <div className="spread">
            <h2 style={{ marginBottom: 0 }}>
              Score {score}/{run.length}
            </h2>
            <button type="button" className="btn small" onClick={start}>
              New set
            </button>
          </div>
          <p className="small muted">{answered} of {run.length} answered.</p>

          {run.map((q, i) => {
            const choice = picked[i]
            const done = choice !== undefined
            return (
              <div className="quiz-q" key={q.key}>
                <p style={{ marginBottom: 'var(--s2)' }}>
                  <strong>Q{i + 1}.</strong> <Rich text={q.q} />
                </p>
                <p className="tiny muted" style={{ marginBottom: 'var(--s2)' }}>
                  from <Link to={`/topic/${q.topicId}`}>{q.topicTitle}</Link>
                </p>
                <ul className="opts">
                  {q.options.map((o, j) => (
                    <li key={j}>
                      <button
                        type="button"
                        className={!done ? '' : j === q.answer ? 'correct' : j === choice ? 'wrong' : ''}
                        onClick={() => setPicked((p) => ({ ...p, [i]: j }))}
                      >
                        {String.fromCharCode(65 + j)}. <Rich text={o} />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="row" style={{ marginTop: 'var(--s3)' }}>
                  <button type="button" className="btn small" onClick={() => setRevealed((r) => ({ ...r, [i]: !r[i] }))} aria-expanded={!!revealed[i]}>
                    {revealed[i] ? 'Hide solution' : 'Reveal solution'}
                  </button>
                  {done && <span className="tiny muted">{choice === q.answer ? 'Correct' : `Answer is ${String.fromCharCode(65 + q.answer)}`}</span>}
                </div>
                {revealed[i] && (
                  <div className="solution">
                    <Rich text={q.solution} />
                  </div>
                )}
              </div>
            )
          })}
          <p className="small">
            Final score: <strong>{score}/{run.length}</strong>. Wrong answers point at the traps section of the linked topic —
            that is where the distractor was designed.
          </p>
        </div>
      )}
    </div>
  )
}
