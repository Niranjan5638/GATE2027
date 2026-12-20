import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { byId, topicQuestions, WEIGHT, fmt, trendArrow, BAND_NAMES, BAND_RULE, DIFF_COLOUR } from '../lib/data.js'
import { TrendLine } from '../components/Charts.jsx'
import Quiz from '../components/Quiz.jsx'

function Block({ n, title, children }) {
  return (
    <section>
      <h2>
        <span className="block-num">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function TopicPage() {
  const { id } = useParams()
  const t = byId(id)
  const [score, setScore] = React.useState({ yes: 0, no: 0 })
  if (!t) {
    return (
      <div className="card">
        <h1>No such topic</h1>
        <p>
          <Link to="/">Back to the syllabus</Link>
        </p>
      </div>
    )
  }
  const w = t.weight
  const qs = topicQuestions(t.id)
  const years = WEIGHT[t.paper].years
  const n = t.note

  const onScore = (i, ok) => setScore((s) => ({ ...s, [ok ? 'yes' : 'no']: s[ok ? 'yes' : 'no'] + 1 }))

  return (
    <article>
      <header className="notes-head">
        <p className="row" style={{ marginBottom: 'var(--sp-2)' }}>
          <span className={`pill ${t.paper.toLowerCase()}`}>{t.paper}</span>
          <span className="pill">Section {t.subjectNo}</span>
          <span className="pill">{t.subjectTitle}</span>
          {w && <span className="pill">priority rank {w.rank}</span>}
        </p>
        <h1 style={{ marginBottom: 'var(--sp-2)' }}>{t.title}</h1>
        <p className="lede" style={{ margin: 0 }}>
          Official syllabus wording: <em>{t.text}</em>
        </p>
      </header>

      {!n && (
        <div className="callout trap">
          <strong>This topic page is incomplete.</strong> The data analysis for it is finished and shown
          below, but the written notes for this topic did not meet the 1,500–2,500 word requirement, so the
          page is marked incomplete in COVERAGE.md rather than published half-written. The past questions,
          weightage chart and priority rank below are complete and correct.
        </div>
      )}

      {n && (
        <div className="notes-body">
          <Block n="1" title="Why this topic matters">
            <p>{n.why}</p>
            <div className="grid three" style={{ margin: 'var(--sp-4) 0' }}>
              <div className="card kpi">
                <span className="v">{fmt(w.mean_marks_per_year)}</span>
                <span className="k">marks a year</span>
              </div>
              <div className="card kpi">
                <span className="v">{fmt(w.mean_share * 100)}%</span>
                <span className="k">of the paper</span>
              </div>
              <div className="card kpi">
                <span className="v">#{w.rank}</span>
                <span className="k">priority on {t.paper}</span>
              </div>
            </div>
          </Block>

          <Block n="2" title="What this topic is">
            <p style={{ whiteSpace: 'pre-wrap' }}>{n.what}</p>
          </Block>

          <Block n="3" title="An everyday analogy">
            <p style={{ whiteSpace: 'pre-wrap' }}>{n.analogy}</p>
          </Block>

          <Block n="4" title="The concept, drawn">
            <div className="diagram" dangerouslySetInnerHTML={{ __html: n.svg }} />
          </Block>

          <Block n="5" title="Formal definition and formulas">
            <p style={{ whiteSpace: 'pre-wrap' }}>{n.definition}</p>
            {Array.isArray(n.formulas) && n.formulas.length > 0 && (
              <dl className="formula-card">
                {n.formulas.map((f, i) => (
                  <React.Fragment key={i}>
                    <dt>{f.name}</dt>
                    <dd>
                      <span className="expr">{f.expr}</span>
                      {f.note ? <div className="small muted">{f.note}</div> : null}
                    </dd>
                  </React.Fragment>
                ))}
              </dl>
            )}
          </Block>

          <Block n="6" title="A worked example">
            <div style={{ whiteSpace: 'pre-wrap' }}>{n.worked}</div>
          </Block>

          <Block n="7" title="The standard exam question, step by step">
            <ol className="steps">
              {(n.procedure || []).map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </Block>

          <Block n="8" title="The traps examiners set">
            {(n.traps || []).map((tr, i) => (
              <div className="callout trap" key={i}>
                <strong>{tr.trap}</strong>
                <p style={{ margin: 'var(--sp-2) 0 0' }}>{tr.how}</p>
              </div>
            ))}
          </Block>

          <Block n="9" title="Test yourself">
            <p className="small muted">
              Pitched at the bands this topic actually carries:{' '}
              {[1, 2, 3, 4]
                .filter((b) => (w.difficulty_dist[String(b)] || 0) > 0)
                .map((b) => `Band ${b} ${Math.round((w.difficulty_dist[String(b)] || 0) * 100)}%`)
                .join(' · ')}
            </p>
            <Quiz items={n.quiz || []} onScore={onScore} />
            {score.yes + score.no > 0 && (
              <p className="small">
                You scored {score.yes} of {score.yes + score.no} on this page&rsquo;s self-test.
              </p>
            )}
          </Block>
        </div>
      )}

      <Block n="10" title="Past questions and weightage">
        <p>
          {qs.length} questions in the corpus are tagged to this topic, {years[0]}–{years[years.length - 1]}.
          Share of the paper is {fmt(w.mean_share * 100)}% on average, and the trend from {years[0]} to{' '}
          {years[years.length - 1]} is {trendArrow(w.share_change_first_to_last)}.
        </p>
        <h3>Share of the paper, year by year</h3>
        <TrendLine topic={w} years={years} />

        <h3>Every past question on this topic</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Session</th>
                <th>Q</th>
                <th>Marks</th>
                <th>Band</th>
                <th>Answer</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {qs.map((q) => (
                <tr key={q.id}>
                  <td>{q.year}</td>
                  <td>{q.session}</td>
                  <td>{q.qno}</td>
                  <td>{q.marks ?? '—'}</td>
                  <td>
                    <span className={`pill b${q.difficulty}`}>{BAND_NAMES[q.difficulty]}</span>
                  </td>
                  <td className="mono small">
                    {q.answer ? q.answer : <span className="muted">—</span>}
                    {q.answer && (
                      <span className="tiny muted" title={q.answer_source}>
                        {q.answer_basis === 'printed on the paper' ? ' · paper' : ' · key'}
                      </span>
                    )}
                  </td>
                  <td className="small muted">
                    {q.file}, page {q.page}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted">
          Difficulty bands: {[1, 2, 3, 4].map((b) => `${b} = ${BAND_RULE[b]}`).join(' ')}
        </p>
      </Block>
    </article>
  )
}
