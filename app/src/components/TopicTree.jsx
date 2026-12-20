import React from 'react'
import { Link } from 'react-router-dom'
import { PAPERS, TOPICS, fmt, trendArrow } from '../lib/data.js'

function TopicRow({ t }) {
  const w = t.weight
  const complete = !!t.note
  return (
    <div className="topic">
      <div>
        <Link to={`/topic/${t.id}`}>{t.title}</Link>{' '}
        {!complete && <span className="pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>incomplete</span>}
      </div>
      <div className="meta">
        {w ? (
          <>
            <span className="pill" title="Priority rank on this paper, from the declared formula">
              rank {w.rank}
            </span>
            <span className="pill" title="Mean marks per year on this topic">
              {fmt(w.mean_marks_per_year)} marks/yr
            </span>
            <span className="pill" title="Change in share of the paper, earliest year to latest">
              {trendArrow(w.share_change_first_to_last)}
            </span>
          </>
        ) : (
          <span className="pill">no questions tagged</span>
        )}
      </div>
    </div>
  )
}

export default function TopicTree({ code, openAll = false }) {
  const paper = PAPERS.find((p) => p.code === code)
  const topics = TOPICS.filter((t) => t.paper === code)
  const done = topics.filter((t) => t.note).length
  return (
    <section aria-labelledby={`tree-${code}`}>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 'var(--sp-3)' }}>
        <h2 id={`tree-${code}`} style={{ margin: 0 }}>
          <span className={`pill ${code.toLowerCase()}`}>{code}</span> {paper.title}
        </h2>
        <span className="small muted">
          {done}/{topics.length} topic pages complete
        </span>
      </div>
      <ul className="tree">
        {paper.subjects.map((s) => {
          const st = topics.filter((t) => t.subject_id === s.id)
          return (
            <li key={s.id}>
              <details className="subject" open={openAll}>
                <summary>
                  Section {s.number}: {s.title}
                  <span className="pill" style={{ marginLeft: 'auto' }}>
                    {st.length} {st.length === 1 ? 'topic' : 'topics'}
                  </span>
                </summary>
                <div className="topics">
                  {st.map((t) => (
                    <TopicRow key={t.id} t={t} />
                  ))}
                </div>
              </details>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
