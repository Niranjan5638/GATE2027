import React from 'react'
import { Link } from 'react-router-dom'
import { coverage, papers, pyq, syllabus, builtAt, fmtDate } from '../data/index.js'
import SyllabusTree from '../components/SyllabusTree.jsx'

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>Every topic on the GATE 2027 CS and DA syllabi, drawn out and made playable.</h1>
          <p className="lede">
            Notes built for someone starting from zero: a plain-language explanation, an everyday analogy, a diagram you can
            poke at, a worked example with real numbers, the exam traps, and a self-test — one page per official syllabus topic.
            Weightage comes from the uploaded question papers, not from memory.
          </p>
          <div className="grid three" style={{ marginTop: 'var(--s5)' }}>
            <div className="stat">
              <span className="n">{syllabus.topic_total}</span>
              <span className="l">syllabus topics</span>
            </div>
            <div className="stat">
              <span className="n">
                {coverage.complete}/{coverage.total}
              </span>
              <span className="l">topic pages complete</span>
            </div>
            <div className="stat">
              <span className="n">{papers.length}</span>
              <span className="l">question papers inventoried</span>
            </div>
            <div className="stat">
              <span className="n">{pyq.length}</span>
              <span className="l">questions tagged to topics</span>
            </div>
          </div>
          <p className="small muted" style={{ marginTop: 'var(--s4)' }}>
            Data compiled {fmtDate(builtAt)}. Papers inventoried: {papers.length} of 27 uploaded files.
          </p>
        </div>
      </section>

      <div className="wrap" style={{ paddingTop: 'var(--s6)' }}>
        {papers.length === 0 && (
          <div className="notice" style={{ marginBottom: 'var(--s6)' }}>
            <strong>Weightage is not published yet.</strong> The 27 question-paper PDFs are not in the workspace, so{' '}
            <code>data/papers.json</code> and <code>data/pyq.json</code> are empty. Every dashboard below shows its empty
            state rather than an estimate. The topic pages, syllabus tree, diagrams, labs and quizzes are complete and usable
            now; the PYQ layer switches on as soon as the papers are added and the data is rebuilt.
          </div>
        )}

        <div className="grid two">
          {syllabus.papers.map((p) => {
            const c = coverage.byPaper[p.code] || {}
            return (
              <section key={p.code} className="card" aria-labelledby={`h-${p.code}`}>
                <div className="spread">
                  <h2 id={`h-${p.code}`} style={{ marginBottom: 0 }}>
                    <span className={`chip ${p.code.toLowerCase()}`}>{p.code}</span> {p.name}
                  </h2>
                  <Link className="small" to={`/${p.code.toLowerCase()}`}>
                    Open paper →
                  </Link>
                </div>
                <p className="small muted">
                  {p.section_count} sections · {p.topic_count} topics · {c.complete || 0} pages complete
                </p>
                <SyllabusTree paper={{ ...p, sections: p.sections.map((s) => ({ ...s, topics: s.topics.map((t) => ({ ...t, status: t.status })) })) }} defaultOpen={false} />
              </section>
            )
          })}
        </div>

        <section className="card" style={{ marginTop: 'var(--s6)' }}>
          <h2>How to use this site</h2>
          <ol className="steps">
            <li>
              <strong>Start at the tree.</strong> Pick your paper above; each section opens to its official topics with a
              coverage dot. A green dot means the page has every required block and sits in the 1,500–2,500 word band.
            </li>
            <li>
              <strong>Read a topic page top to bottom.</strong> The blocks always come in the same order, so block 3 is always
              the diagram and block 7 is always the traps.
            </li>
            <li>
              <strong>Play with the diagram.</strong> Simulations and labs have play, pause, step and at least one parameter
              you can change. Change it, predict, then press play.
            </li>
            <li>
              <strong>Check yourself.</strong> Each page ends with a reveal-your-answer quiz and links to the actual PYQs on
              that topic. The <Link to="/quiz">quiz mode</Link> draws from the whole bank and scores you.
            </li>
            <li>
              <strong>Then look at weightage.</strong> The <Link to="/dashboard">weightage dashboard</Link> shows marks per
              topic per year, once the papers are loaded.
            </li>
          </ol>
        </section>
      </div>
    </>
  )
}
