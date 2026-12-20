import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { paperByCode, coverage, analytics } from '../data/index.js'
import SyllabusTree from '../components/SyllabusTree.jsx'
import NotFound from './NotFound.jsx'

export default function PaperPage() {
  const { paper } = useParams()
  const code = String(paper || '').toUpperCase()
  const p = paperByCode[code]
  if (!p) return <NotFound />
  const c = coverage.byPaper[code] || {}
  const a = analytics[code]
  const pct = Math.round((100 * (c.complete || 0)) / p.topic_count)

  return (
    <div className="wrap" style={{ paddingTop: 'var(--s5)' }}>
      <p className="crumb">
        <Link to="/">Home</Link> / {code}
      </p>
      <div className="spread">
        <h1>
          <span className={`chip ${code.toLowerCase()}`}>{code}</span> {p.name}
        </h1>
        <span className="chip accent">{p.topic_count} topics</span>
      </div>
      <p className="muted">
        Section titles and topic wording are quoted from the official GATE 2027 {code} syllabus PDF. Coverage: {c.complete || 0}{' '}
        of {p.topic_count} topic pages complete ({pct}%).
      </p>

      <div className="grid two" style={{ alignItems: 'start' }}>
        <section className="card">
          <h2>Syllabus tree</h2>
          <SyllabusTree paper={p} />
        </section>

        <div className="grid">
          <section className="card">
            <h2>Subject mind maps</h2>
            <p className="small muted">One map per section, generated from the syllabus data — not hand-drawn.</p>
            <ul className="tree">
              {p.sections.map((s) => (
                <li key={s.id}>
                  <Link
                    to={`/subject/${s.id}`}
                    style={{ display: 'flex', padding: 'var(--s3) var(--s4)', gap: 'var(--s3)', textDecoration: 'none', color: 'var(--ink-2)' }}
                  >
                    <span>{s.title}</span>
                    <span className="tiny muted" style={{ marginLeft: 'auto' }}>
                      {s.topics.length} topics →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <h2>Weightage for this paper</h2>
            {a && a.questionCount > 0 ? (
              <ul className="steps">
                <li>
                  {a.questionCount} tagged questions across {a.years.length} sessions.
                </li>
                <li>Total marks recorded: {a.totalMarks}.</li>
                <li>
                  <Link to="/dashboard">Open the dashboard →</Link>
                </li>
              </ul>
            ) : (
              <p className="small muted">
                No tagged questions yet — <code>data/pyq.json</code> is empty until the question papers are added. Nothing is
                estimated in the meantime.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
