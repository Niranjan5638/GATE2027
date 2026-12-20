import React from 'react'
import { Link } from 'react-router-dom'
import { WEIGHT, TRENDS, CONCEPTS, fmt, trendArrow } from '../lib/data.js'
import { StackedBars, TrendLine, DifficultyBars, CompareView } from '../components/Charts.jsx'

function PaperPanel({ code }) {
  const W = WEIGHT[code]
  const [sel, setSel] = React.useState(W.topics[0]?.id)
  const topic = W.topics.find((t) => t.id === sel) || W.topics[0]
  const rising = [...W.topics].sort((a, b) => b.share_change_first_to_last - a.share_change_first_to_last)
  const falling = [...W.topics].sort((a, b) => a.share_change_first_to_last - b.share_change_first_to_last)
  const years = W.years
  return (
    <>
      <section>
        <h2>
          <span className={`pill ${code.toLowerCase()}`}>{code}</span> Marks per topic per year
        </h2>
        <p className="small muted">
          Each bar is one year ({years[0]}–{years[years.length - 1]}); each slice is a topic, in the order
          of the table below. Hover a slice for the exact figure.
        </p>
        <StackedBars topics={W.topics} years={years} />
        <div className="legend" style={{ marginTop: 'var(--sp-2)' }}>
          {W.topics.map((t, i) => (
            <span key={t.id}>
              <i style={{ background: ['#24408e', '#0f6b5c', '#b4530a', '#9f1239', '#6d28d9', '#0e7490', '#a16207', '#4d7c0f', '#be123c', '#1d4ed8', '#047857', '#7c2d12', '#7e22ce'][i % 13] }} />
              {t.title}
            </span>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 'var(--sp-7)' }}>
        <h2>One topic&rsquo;s trend line</h2>
        <div className="row" style={{ marginBottom: 'var(--sp-3)' }}>
          <label htmlFor={`sel-${code}`} className="small">
            Topic
          </label>
          <select id={`sel-${code}`} value={sel} onChange={(e) => setSel(e.target.value)}>
            {W.topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
          <span className="small muted">
            mean {fmt(topic.mean_marks_per_year)} marks/yr · {fmt(topic.mean_share * 100)}% of the paper ·{' '}
            {trendArrow(topic.share_change_first_to_last)} · variance across years {fmt(topic.share_variance, 5)}
            {topic.single_spike ? ' · one-year spike, not a trend' : ' · consistent across years'}
          </span>
        </div>
        <TrendLine topic={topic} years={years} />
      </section>

      <section style={{ marginTop: 'var(--sp-7)' }}>
        <h2>Difficulty distribution per topic</h2>
        <p className="small muted">
          Share of each topic&rsquo;s questions in each declared band. A topic that is heavy <em>and</em> deep
          is worth more preparation than a heavy, shallow one.
        </p>
        <DifficultyBars topics={W.topics} />
      </section>

      <section style={{ marginTop: 'var(--sp-7)' }}>
        <h2>Full ranking</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Topic</th>
                <th className="num">Questions</th>
                <th className="num">Marks/yr</th>
                <th className="num">Share</th>
                <th className="num">Δ first→last</th>
                <th className="num">Variance</th>
                <th className="num">Mean band</th>
                <th className="num">Priority</th>
              </tr>
            </thead>
            <tbody>
              {W.topics.map((t) => (
                <tr key={t.id}>
                  <td>{t.rank}</td>
                  <td>
                    <Link to={`/topic/${t.id}`}>{t.title}</Link>
                  </td>
                  <td className="num">{t.questions}</td>
                  <td className="num">{fmt(t.mean_marks_per_year)}</td>
                  <td className="num">{fmt(t.mean_share * 100)}%</td>
                  <td className="num">{fmt(t.share_change_first_to_last * 100, 1)}</td>
                  <td className="num">{fmt(t.share_variance, 4)}</td>
                  <td className="num">{fmt(t.mean_difficulty, 2)}</td>
                  <td className="num">{fmt(t.priority, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid two" style={{ marginTop: 'var(--sp-4)' }}>
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Rising</h3>
            <ol className="small">
              {rising.slice(0, 3).map((t) => (
                <li key={t.id}>
                  {t.title} — share moved {fmt(t.share_change_first_to_last * 100, 1)} points
                </li>
              ))}
            </ol>
          </div>
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Falling</h3>
            <ol className="small">
              {falling.slice(0, 3).map((t) => (
                <li key={t.id}>
                  {t.title} — share moved {fmt(t.share_change_first_to_last * 100, 1)} points
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  )
}

export default function Dashboard() {
  const [tab, setTab] = React.useState('CS')
  const T = TRENDS
  return (
    <>
      <h1>Weightage and trend dashboard</h1>
      <p className="lede">
        Every figure here recomputes from <code>data/pyq.json</code>. General Aptitude is excluded
        throughout, because it belongs to neither syllabus.
      </p>
      <div className="tabs" role="tablist" aria-label="Paper">
        {['CS', 'DA', 'Compare'].map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            {k === 'Compare' ? 'CS vs DA' : k}
          </button>
        ))}
      </div>

      {tab === 'Compare' ? (
        <>
          <h2>Where the two papers share a subject</h2>
          <p className="small muted">
            Only two topic names appear in both syllabi. Everything else is unique to one paper, so a CS
            topic cannot be revised from DA material or the other way round.
          </p>
          <CompareView rows={CONCEPTS.overlap} />
          <h2 style={{ marginTop: 'var(--sp-7)' }}>Repeated across years</h2>
          <p className="small muted">
            A topic is &ldquo;repeated&rdquo; when it carried marks in every year of the corpus. Those are the
            ones you cannot skip; a topic that appears once is a spike.
          </p>
          <div className="grid two">
            {['CS', 'DA'].map((c) => (
              <div className="card" key={c}>
                <h3 style={{ marginTop: 0 }}>
                  {c} — present in all {CONCEPTS.repeated[c][0]?.of_years} years
                </h3>
                <ul className="small">
                  {CONCEPTS.repeated[c]
                    .filter((r) => r.years_present === r.of_years)
                    .map((r) => (
                      <li key={r.id}>{r.title}</li>
                    ))}
                </ul>
                <h3>Appeared in only one year</h3>
                <ul className="small">
                  {CONCEPTS.repeated[c]
                    .filter((r) => r.years_present === 1)
                    .map((r) => (
                      <li key={r.id}>{r.title}</li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <h2>Question mix, year by year</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Year</th>
                  <th className="num">Questions read</th>
                  <th className="num">Syllabus</th>
                  <th className="num">GA</th>
                  <th className="num">1-mark</th>
                  <th className="num">2-mark</th>
                  <th>Types</th>
                  <th>Bands 1/2/3/4</th>
                </tr>
              </thead>
              <tbody>
                {T[tab].years.map((y) => {
                  const m = T[tab].mix[String(y)]
                  return (
                    <tr key={y}>
                      <td>{y}</td>
                      <td className="num">{m.questions}</td>
                      <td className="num">{m.syllabus_questions}</td>
                      <td className="num">{m.ga_questions}</td>
                      <td className="num">{m.by_marks['1'] || 0}</td>
                      <td className="num">{m.by_marks['2'] || 0}</td>
                      <td className="small">
                        {Object.entries(m.by_type)
                          .map(([k, v]) => `${k} ${v}`)
                          .join(' · ')}
                      </td>
                      <td className="small">
                        {[1, 2, 3, 4].map((b) => m.by_difficulty[String(b)] || 0).join(' / ')}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <PaperPanel code={tab} />
        </>
      )}
    </>
  )
}
