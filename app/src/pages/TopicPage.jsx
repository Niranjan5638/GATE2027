import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { byId, topicQuestions, WEIGHT, fmt, trendArrow, BAND_NAMES, BAND_RULE, DIFF_COLOUR, EXPANDED } from '../lib/data.js'
import { TrendLine } from '../components/Charts.jsx'
import Quiz from '../components/Quiz.jsx'

/* The site routes on the URL hash, so an in-page anchor that points at a bare fragment id would
   be read as a route and land on "page not found". Every jump scrolls and moves focus instead. */
function jump(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

function Block({ n, title, children, id }) {
  return (
    <section id={id || undefined}>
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
  const deep = EXPANDED[t.id] || null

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

      <nav className="toc" aria-label="On this page">
        <span className="small muted">On this page:</span>
        {[
          ['#why', '1 Why it matters'],
          ['#what', '2 What it is'],
          ['#analogy', '3 Analogy'],
          ['#diagram', '4 Diagram'],
          ['#definition', '5 Definition and formulas'],
          ['#worked', '6 Worked example'],
          deep ? ['#depth', `7 All ${deep.length} subtopics explained`] : null,
          ['#procedure', 'Standard procedure'],
          ['#traps', 'Traps'],
          ['#quiz', 'Self-test'],
          ['#pyq', 'Past questions'],
        ].filter(Boolean).map(([target, label]) => (
          <button key={target} type="button" className="toc-link" onClick={() => jump(target.slice(1))}>
            {label}
          </button>
        ))}
      </nav>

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

          <Block n="2" title="What this topic is" id="what">
            <p style={{ whiteSpace: 'pre-wrap' }}>{n.what}</p>
          </Block>

          <Block n="3" title="An everyday analogy" id="analogy">
            <p style={{ whiteSpace: 'pre-wrap' }}>{n.analogy}</p>
          </Block>

          <Block n="4" title="The concept, drawn" id="diagram">
            <div className="diagram" dangerouslySetInnerHTML={{ __html: n.svg }} />
          </Block>

          <Block n="5" title="Formal definition and formulas" id="definition">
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

          <Block n="6" title="A worked example" id="worked">
            <div style={{ whiteSpace: 'pre-wrap' }}>{n.worked}</div>
          </Block>

          {deep && (
            <section id="depth">
              <h2>
                <span className="block-num">★</span>
                Every subtopic, explained
              </h2>
              <p className="small muted">
                The syllabus lists {deep.length} ideas under this topic. Each one below gets its own
                explanation, its own analogy and its own worked example — this is the part to read slowly.
              </p>
              {deep.map((s, i) => (
                <article key={i} className="subtopic" id={`sub-${i}`}>
                  <h3>
                    <span className="sub-num">{i + 1}</span>
                    {s.title}
                  </h3>
                  {String(s.explain || '').split(/\n\n+/).map((para, k) => (
                    <p key={k}>{para}</p>
                  ))}
                  {s.analogy && (
                    <div className="callout analogy">
                      <strong>Think of it this way.</strong> {s.analogy}
                    </div>
                  )}
                  {s.example && (
                    <div className="example-card">
                      <h4>Worked example</h4>
                      <p>{s.example.question}</p>
                      <ol className="steps">
                        {(s.example.steps || []).map((st, k) => (
                          <li key={k}>{st}</li>
                        ))}
                      </ol>
                      {s.example.answer && (
                        <p className="answer">
                          <strong>Answer:</strong> {s.example.answer}
                        </p>
                      )}
                    </div>
                  )}
                  {Array.isArray(s.formulas) && s.formulas.length > 0 && (
                    <dl className="formula-card">
                      {s.formulas.map((f, k) => (
                        <React.Fragment key={k}>
                          <dt>{f.name}</dt>
                          <dd>
                            <span className="expr">{f.expr}</span>
                            {f.note ? <div className="small muted">{f.note}</div> : null}
                          </dd>
                        </React.Fragment>
                      ))}
                    </dl>
                  )}
                </article>
              ))}
            </section>
          )}

          <Block n="7" title="The standard exam question, step by step" id="procedure">
            <ol className="steps">
              {(n.procedure || []).map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </Block>

          <Block n="8" title="The traps examiners set" id="traps">
            {(n.traps || []).map((tr, i) => (
              <div className="callout trap" key={i}>
                <strong>{tr.trap}</strong>
                <p style={{ margin: 'var(--sp-2) 0 0' }}>{tr.how}</p>
              </div>
            ))}
          </Block>

          <Block n="9" title="Test yourself" id="quiz">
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

      <Block n="10" title="Past questions and weightage" id="pyq">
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
