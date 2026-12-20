import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { topics, coverage, STATUS_LABEL, statusChipClass } from '../data/index.js'

export default function CoveragePage() {
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')

  const rows = useMemo(
    () =>
      topics.filter((t) => {
        if (filter !== 'all' && t.status !== filter) return false
        if (q && !(`${t.display} ${t.sectionTitle} ${t.paperCode}`.toLowerCase().includes(q.toLowerCase()))) return false
        return true
      }),
    [filter, q],
  )

  return (
    <div className="wrap" style={{ paddingTop: 'var(--s5)' }}>
      <h1>Coverage report</h1>
      <p className="muted">
        One row per syllabus topic. A page is <strong>complete</strong> only when all nine required blocks are present and the
        prose length sits in the 1,500–2,500 word band; anything else is marked incomplete and excluded from published claims.
      </p>

      <div className="grid three" style={{ marginBottom: 'var(--s5)' }}>
        <div className="card">
          <div className="stat">
            <span className="n">{coverage.total}</span>
            <span className="l">topics in the two syllabi</span>
          </div>
        </div>
        <div className="card">
          <div className="stat">
            <span className="n" style={{ color: 'var(--ok)' }}>{coverage.complete}</span>
            <span className="l">pages complete</span>
          </div>
        </div>
        <div className="card">
          <div className="stat">
            <span className="n" style={{ color: 'var(--warn)' }}>{coverage.incomplete}</span>
            <span className="l">pages incomplete</span>
          </div>
        </div>
        <div className="card">
          <div className="stat">
            <span className="n" style={{ color: 'var(--bad)' }}>{coverage.missing}</span>
            <span className="l">no page written</span>
          </div>
        </div>
      </div>

      <div className="row" style={{ marginBottom: 'var(--s4)' }}>
        <label className="field">
          filter
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">all statuses</option>
            <option value="complete">complete</option>
            <option value="incomplete">incomplete</option>
            <option value="missing">not written</option>
          </select>
        </label>
        <label className="field">
          search
          <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="topic, section or paper" />
        </label>
      </div>

      <div className="scroll-x card" style={{ padding: 0 }}>
        <table className="data">
          <thead>
            <tr>
              <th>paper</th>
              <th>subject</th>
              <th>topic</th>
              <th>page</th>
              <th>words</th>
              <th>quiz</th>
              <th>PYQs</th>
              <th>status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id}>
                <td><span className={`chip ${t.paperCode.toLowerCase()}`}>{t.paperCode}</span></td>
                <td className="tiny muted">{t.sectionTitle}</td>
                <td>{t.display}</td>
                <td className="tiny">
                  <Link to={`/topic/${t.id}`}>open</Link>
                </td>
                <td>{t.words || '—'}</td>
                <td>{t.quizCount || 0}</td>
                <td>{t.pyqCount || 0}</td>
                <td><span className={`chip ${statusChipClass(t.status)}`}>{STATUS_LABEL[t.status]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="tiny muted" style={{ marginTop: 'var(--s3)' }}>
        Showing {rows.length} of {topics.length} rows.
      </p>
    </div>
  )
}
