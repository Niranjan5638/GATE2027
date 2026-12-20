import React from 'react'
import { Link } from 'react-router-dom'
import TopicTree from '../components/TopicTree.jsx'
import { SITE_STATS, WEIGHT, PAPER_FILES, fmt, META } from '../lib/data.js'

const years = (code) => {
  const y = WEIGHT[code].years
  return `${y[0]}–${y[y.length - 1]}`
}

export default function Home() {
  const top = (code) => WEIGHT[code].topics.slice(0, 5)
  return (
    <>
      <section style={{ marginBottom: 'var(--sp-7)' }}>
        <p className="pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
          GATE 2027 · revised syllabus · {META.retrieved}
        </p>
        <h1>
          Every topic on the CS and DA syllabus, drawn, animated and explained from zero.
        </h1>
        <p className="lede">
          {SITE_STATS.topics} topic pages built from {SITE_STATS.papers} question papers —{' '}
          {SITE_STATS.questions.toLocaleString('en-IN')} questions read page by page. Each page carries
          its own marks share, priority rank, diagram, worked example and self-test. Nothing here is
          estimated: every number traces to a question, a page and a file.
        </p>
        <div className="row">
          <Link className="btn primary" to="/dashboard">
            Open the weightage dashboard
          </Link>
          <Link className="btn" to="/quiz">
            Start a quiz
          </Link>
          <Link className="btn" to="/about">
            How the numbers were made
          </Link>
        </div>
      </section>

      <section className="grid three" style={{ marginBottom: 'var(--sp-7)' }}>
        <div className="card kpi">
          <span className="v">{SITE_STATS.topics}</span>
          <span className="k">syllabus topics</span>
          <span className="small muted">
            CS: 10 sections, {WEIGHT.CS.topics.length} topics · DA: 7 sections, {WEIGHT.DA.topics.length} topics
          </span>
        </div>
        <div className="card kpi">
          <span className="v">{SITE_STATS.syllabusQuestions.toLocaleString('en-IN')}</span>
          <span className="k">syllabus questions tagged</span>
          <span className="small muted">
            of {SITE_STATS.questions.toLocaleString('en-IN')} read; the rest are General Aptitude, which sits outside
            both syllabi
          </span>
        </div>
        <div className="card kpi">
          <span className="v">{PAPER_FILES.length}</span>
          <span className="k">papers in the corpus</span>
          <span className="small muted">
            CS {years('CS')} · DA {years('DA')}
          </span>
        </div>
      </section>

      <div className="grid two" style={{ alignItems: 'start', marginBottom: 'var(--sp-7)' }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Start here: the five heaviest CS topics</h3>
          <p className="small muted">
            Ranked by the declared priority formula over {years('CS')}. Marks are the mean per year.
          </p>
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Topic</th>
                <th className="num">Marks/yr</th>
                <th className="num">Share</th>
              </tr>
            </thead>
            <tbody>
              {top('CS').map((t) => (
                <tr key={t.id}>
                  <td>{t.rank}</td>
                  <td>
                    <Link to={`/topic/${t.id}`}>{t.title}</Link>
                  </td>
                  <td className="num">{fmt(t.mean_marks_per_year)}</td>
                  <td className="num">{fmt(t.mean_share * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>The five heaviest DA topics</h3>
          <p className="small muted">
            Ranked the same way over {years('DA')} — the paper&rsquo;s first three years, so treat the
            trend arrow as provisional.
          </p>
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Topic</th>
                <th className="num">Marks/yr</th>
                <th className="num">Share</th>
              </tr>
            </thead>
            <tbody>
              {top('DA').map((t) => (
                <tr key={t.id}>
                  <td>{t.rank}</td>
                  <td>
                    <Link to={`/topic/${t.id}`}>{t.title}</Link>
                  </td>
                  <td className="num">{fmt(t.mean_marks_per_year)}</td>
                  <td className="num">{fmt(t.mean_share * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid two" style={{ alignItems: 'start' }}>
        <TopicTree code="CS" />
        <TopicTree code="DA" />
      </div>
    </>
  )
}
