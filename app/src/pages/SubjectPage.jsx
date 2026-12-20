import React from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { topics, paperByCode, STATUS_LABEL, statusChipClass } from '../data/index.js'
import MindMap from '../components/MindMap.jsx'
import NotFound from './NotFound.jsx'

export default function SubjectPage() {
  const { sid } = useParams()
  const navigate = useNavigate()
  let section = null
  let paper = null
  for (const p of Object.values(paperByCode)) {
    const s = p.sections.find((x) => x.id === sid)
    if (s) {
      section = s
      paper = p
      break
    }
  }
  if (!section) return <NotFound />

  const rows = topics.filter((t) => t.section === sid)

  return (
    <div className="wrap" style={{ paddingTop: 'var(--s5)' }}>
      <p className="crumb">
        <Link to="/">Home</Link> / <Link to={`/${paper.code.toLowerCase()}`}>{paper.code}</Link> / {section.title}
      </p>
      <h1>{section.title}</h1>
      <p className="muted">
        Section {section.id.split('.s')[1]} of the {paper.code} syllabus · {section.topics.length} topics ·{' '}
        {rows.filter((r) => r.status === 'complete').length} pages complete
      </p>

      <div className="grid two" style={{ alignItems: 'start' }}>
        <div className="card">
          <MindMap section={section} onPick={(id) => navigate(`/topic/${id}`)} />
        </div>
        <div className="card">
          <h2>Topics in this section</h2>
          <div className="scroll-x">
            <table className="data">
              <thead>
                <tr>
                  <th>Topic (official wording)</th>
                  <th>Words</th>
                  <th>Quiz</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <Link to={`/topic/${t.id}`}>{t.display}</Link>
                    </td>
                    <td>{t.words || '—'}</td>
                    <td>{t.quizCount || 0}</td>
                    <td>
                      <span className={`chip ${statusChipClass(t.status)}`}>{STATUS_LABEL[t.status]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <section className="card" style={{ marginTop: 'var(--s5)' }}>
        <h2>Official section text</h2>
        <p className="small muted">
          Quoted verbatim from the GATE 2027 {paper.code} syllabus. Every topic title above is a substring of this text.
        </p>
        <p style={{ fontFamily: 'var(--serif)' }}>{section.official_text}</p>
      </section>
    </div>
  )
}
