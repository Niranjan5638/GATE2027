import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { analytics, coverage, papers, overlap, topics, sectionShares, syllabus } from '../data/index.js'

function StackedBars({ code }) {
  const a = analytics[code]
  const shares = sectionShares(code)
  const max = Math.max(1, ...a.years.map((y) => a.marksByYear[y] || 0))
  const palette = ['var(--accent)', 'var(--cs)', 'var(--da)', 'var(--bad)', '#6d28d9', '#0891b2', '#ca8a04', '#be185d', '#15803d', '#475569']

  if (!a.years.length) return <p className="small muted">No sessions inventoried for {code} yet.</p>

  return (
    <div>
      <div className="row" style={{ alignItems: 'flex-end', gap: 'var(--s2)', height: 220 }}>
        {a.years.map((y) => {
          const total = a.marksByYear[y] || 0
          return (
            <div key={y} style={{ flex: 1, minWidth: 26, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }} title={`${y}: ${total} marks`}>
              <div style={{ height: `${(total / max) * 190}px`, display: 'flex', flexDirection: 'column-reverse', borderRadius: '4px 4px 0 0', overflow: 'hidden' }}>
                {shares.map((s, si) => {
                  const v = s.series.find((x) => x.year === y)?.marks || 0
                  if (!v) return null
                  return <div key={s.id} style={{ height: `${(v / total) * 100}%`, background: palette[si % palette.length] }} title={`${s.title}: ${v}`} />
                })}
              </div>
              <div className="tiny muted" style={{ textAlign: 'center', marginTop: 4 }}>
                {String(y).slice(2)}
              </div>
            </div>
          )
        })}
      </div>
      <ul className="small" style={{ listStyle: 'none', padding: 0, marginTop: 'var(--s4)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 'var(--s2)' }}>
        {shares.map((s, i) => (
          <li key={s.id} style={{ display: 'flex', gap: 'var(--s2)', alignItems: 'center' }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: palette[i % palette.length], flex: 'none' }} />
            <span>{s.title}</span>
            <span className="tiny muted" style={{ marginLeft: 'auto' }}>{s.total}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function TrendLine({ code }) {
  const a = analytics[code]
  const [id, setId] = useState(a.topicSeries.find((t) => t.total > 0)?.id || a.topicSeries[0]?.id)
  const series = a.topicSeries.find((t) => t.id === id)
  if (!series) return <p className="small muted">No topics to plot.</p>
  if (!series.total) {
    return (
      <p className="small muted">
        <strong>{series.display}</strong> has no marks recorded in any session in the uploads, so there is no line to draw.
      </p>
    )
  }
  const max = Math.max(1, ...series.series.map((s) => s.marks))
  const X = (i) => 40 + (i / Math.max(1, series.series.length - 1)) * 420
  const Y = (v) => 150 - (v / max) * 120

  return (
    <div>
      <label className="field" style={{ maxWidth: 420 }}>
        topic
        <select value={id} onChange={(e) => setId(e.target.value)}>
          {a.topicSeries.map((t) => (
            <option key={t.id} value={t.id}>
              {t.display} ({t.total} marks)
            </option>
          ))}
        </select>
      </label>
      <svg viewBox="0 0 480 180" role="img" aria-label={`Marks per year for ${series.display}`} style={{ marginTop: 'var(--s3)' }}>
        <line x1="40" y1="150" x2="470" y2="150" stroke="var(--line)" />
        <line x1="40" y1="20" x2="40" y2="150" stroke="var(--line)" />
        <polyline points={series.series.map((s, i) => `${X(i)},${Y(s.marks)}`).join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2" />
        {series.series.map((s, i) => (
          <g key={s.year}>
            <circle cx={X(i)} cy={Y(s.marks)} r="4" fill="var(--accent)" />
            <text x={X(i)} y={166} textAnchor="middle" style={{ font: '9px var(--mono)', fill: 'var(--ink-3)' }}>{String(s.year).slice(2)}</text>
            <text x={X(i)} y={Y(s.marks) - 8} textAnchor="middle" style={{ font: '9px var(--mono)', fill: 'var(--ink-2)' }}>{s.marks || ''}</text>
          </g>
        ))}
      </svg>
      <p className="small">
        <strong>{series.display}</strong>: {series.total} marks in the uploads. {series.trend}.
      </p>
    </div>
  )
}

export default function Dashboard() {
  const [tab, setTab] = useState('CS')
  const hasData = papers.length > 0 && analytics.CS.questionCount + analytics.DA.questionCount > 0
  const top = useMemo(() => {
    const pick = (code) =>
      [...analytics[code].topicSeries]
        .filter((t) => t.total > 0)
        .sort((a, b) => b.total - a.total)
        .slice(0, 10)
    return { CS: pick('CS'), DA: pick('DA') }
  }, [])

  return (
    <div className="wrap" style={{ paddingTop: 'var(--s5)' }}>
      <h1>Weightage and trend</h1>
      <p className="muted">
        Every figure on this page is computed at build time from <code>data/pyq.json</code>, whose rows each name a source file
        and page. {papers.length} papers inventoried, {analytics.CS.questionCount + analytics.DA.questionCount} questions tagged.
      </p>

      {!hasData && (
        <div className="notice" style={{ marginBottom: 'var(--s5)' }}>
          <strong>Empty state — no question papers have been read yet.</strong> The 27 uploaded PDFs are not in the workspace, so
          there are no rows to sum. Rather than publish an estimated chart, the dashboard shows nothing until{' '}
          <code>data/papers.json</code> and <code>data/pyq.json</code> are populated and the site is rebuilt. The charts below
          are the real components, driven by the real dataset — they will fill in on the next build.
        </div>
      )}

      <div className="row" style={{ marginBottom: 'var(--s4)' }}>
        {['CS', 'DA', 'Compare'].map((t) => (
          <button key={t} type="button" className={`btn small ${tab === t ? 'primary' : ''}`} onClick={() => setTab(t)} aria-pressed={tab === t}>
            {t}
          </button>
        ))}
      </div>

      {tab !== 'Compare' && (
        <div className="grid two" style={{ alignItems: 'start' }}>
          <section className="card">
            <h2>{tab}: marks per section per year</h2>
            <p className="small muted">Stacked bars; each segment is one syllabus section, heights are marks recorded in that session.</p>
            <StackedBars code={tab} />
          </section>
          <section className="card">
            <h2>{tab}: per-topic trend</h2>
            <TrendLine code={tab} />
          </section>
          <section className="card" style={{ gridColumn: '1 / -1' }}>
            <h2>{tab}: top topics by total marks</h2>
            {top[tab].length ? (
              <div className="scroll-x">
                <table className="data">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>topic</th>
                      <th>section</th>
                      <th>marks</th>
                      <th>share change</th>
                      <th>trend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {top[tab].map((t, i) => (
                      <tr key={t.id}>
                        <td>{i + 1}</td>
                        <td><Link to={`/topic/${t.id}`}>{t.display}</Link></td>
                        <td className="tiny muted">{t.sectionTitle}</td>
                        <td>{t.total}</td>
                        <td>{t.change === null ? '—' : `${t.change > 0 ? '+' : ''}${t.change} pp`}</td>
                        <td className="tiny">{t.trend}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="small muted">No marks recorded for {tab} yet.</p>
            )}
          </section>
        </div>
      )}

      {tab === 'Compare' && (
        <div className="grid two" style={{ alignItems: 'start' }}>
          <section className="card">
            <h2>Topics with identical official wording in both papers</h2>
            <p className="small muted">
              Matched on the verbatim syllabus string, not on a similarity guess. {overlap.length} topic(s) overlap.
            </p>
            {overlap.length ? (
              <table className="data">
                <thead>
                  <tr><th>official wording</th><th>CS page</th><th>DA page</th></tr>
                </thead>
                <tbody>
                  {overlap.map((o) => (
                    <tr key={o.title}>
                      <td>{o.title}</td>
                      <td><Link to={`/topic/${o.cs}`}>CS</Link></td>
                      <td><Link to={`/topic/${o.da}`}>DA</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="small">No exact-title overlap between the two revised syllabi.</p>
            )}
          </section>
          <section className="card">
            <h2>Section share, CS vs DA</h2>
            <table className="data">
              <thead>
                <tr><th>paper</th><th>sections</th><th>topics</th><th>pages complete</th></tr>
              </thead>
              <tbody>
                {syllabus.papers.map((p) => (
                  <tr key={p.code}>
                    <td><span className={`chip ${p.code.toLowerCase()}`}>{p.code}</span></td>
                    <td>{p.section_count}</td>
                    <td>{p.topic_count}</td>
                    <td>{coverage.byPaper[p.code]?.complete || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="small muted" style={{ marginTop: 'var(--s3)' }}>
              Marks-level comparison appears once both papers have tagged questions. The two papers share{' '}
              {overlap.length} verbatim topic title(s) and differ in programming language (C vs Python) and in the weight given
              to probability, linear algebra and machine learning.
            </p>
          </section>
          <section className="card" style={{ gridColumn: '1 / -1' }}>
            <h2>Totals, and how they were checked</h2>
            <table className="data">
              <thead>
                <tr><th>paper</th><th>sessions</th><th>questions</th><th>marks recorded</th><th>per-year totals</th></tr>
              </thead>
              <tbody>
                {['CS', 'DA'].map((c) => (
                  <tr key={c}>
                    <td>{c}</td>
                    <td>{analytics[c].years.length}</td>
                    <td>{analytics[c].questionCount}</td>
                    <td>{analytics[c].totalMarks}</td>
                    <td className="tiny">
                      {Object.entries(analytics[c].marksByYear).map(([y, m]) => `${y}:${m}`).join(' · ') || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="tiny muted" style={{ marginTop: 'var(--s3)' }}>
              The build refuses to display a share whose denominator is zero; questions with no printed marks are counted in
              “questions” but never in “marks”.
            </p>
          </section>
        </div>
      )}

      <section className="card" style={{ marginTop: 'var(--s5)' }}>
        <h2>Which topics are covered by notes</h2>
        <p className="small">
          {coverage.complete} of {coverage.total} topic pages are complete; {coverage.incomplete} are incomplete and{' '}
          {coverage.missing} have no page. See the <Link to="/coverage">coverage report</Link> for the row-by-row view.
        </p>
      </section>
    </div>
  )
}
