import React, { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { content, topicById, STATUS_LABEL, statusChipClass, pyqForTopic, topicSeries, analytics, papers } from '../data/index.js'
import { Rich, M } from '../components/Math.jsx'
import Diagram from '../components/diagrams/Diagram.jsx'
import TopicQuiz from '../components/TopicQuiz.jsx'

function Block({ n, title, id, children }) {
  return (
    <section className="block" id={id} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>
        <span className="num" aria-hidden="true">
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}

function WeightageBars({ series, code }) {
  if (!series || !series.series?.length) return null
  const max = Math.max(1, ...series.series.map((s) => s.marks))
  return (
    <div>
      <div className="row" style={{ alignItems: 'flex-end', gap: 'var(--s2)', height: 120, marginBottom: 'var(--s2)' }}>
        {series.series.map((s) => (
          <div key={s.year} style={{ flex: 1, textAlign: 'center' }} title={`${s.year}: ${s.marks} marks`}>
            <div
              style={{
                height: `${(s.marks / max) * 90}px`,
                minHeight: s.marks ? 4 : 1,
                background: s.marks ? `var(--${code.toLowerCase()})` : 'var(--line)',
                borderRadius: '4px 4px 0 0',
              }}
            />
            <div className="tiny muted" style={{ marginTop: 4 }}>
              {String(s.year).slice(2)}
            </div>
          </div>
        ))}
      </div>
      <p className="small muted">
        Marks from this topic in each session present in the uploads. Total: {series.total} marks. Trend: {series.trend}.
      </p>
    </div>
  )
}

export default function TopicPage() {
  const { id } = useParams()
  const topic = topicById.get(id)
  const doc = content[id]
  if (!topic) return <NotFoundTopic />

  const pyqs = pyqForTopic(id)
  const series = topicSeries(topic.paperCode, id)
  const paper = papers.find((p) => p.paper === topic.paperCode)

  return (
    <div className="wrap-narrow" style={{ paddingTop: 'var(--s4)' }}>
      <div className="topic-head">
        <p className="crumb">
          <Link to="/">Home</Link> / <Link to={`/${topic.paperCode.toLowerCase()}`}>{topic.paperCode}</Link> /{' '}
          <Link to={`/subject/${topic.section}`}>{topic.sectionTitle}</Link>
        </p>
        <div className="row" style={{ marginBottom: 'var(--s2)' }}>
          <span className={`chip ${topic.paperCode.toLowerCase()}`}>{topic.paperCode}</span>
          <span className="chip">{topic.sectionTitle}</span>
          <span className={`chip ${statusChipClass(topic.status)}`}>{STATUS_LABEL[topic.status]}</span>
          <span className="chip">{topic.words || 0} words</span>
        </div>
        <h1 style={{ marginBottom: 'var(--s2)' }}>{topic.display}</h1>
        <p className="small muted" style={{ marginBottom: 0 }}>
          Official syllabus wording: <em>“{topic.title}”</em>
        </p>
      </div>

      {topic.status !== 'complete' && (
        <div className="notice" style={{ marginBottom: 'var(--s5)' }}>
          <strong>This page is marked {STATUS_LABEL[topic.status].toLowerCase()}.</strong>{' '}
          {topic.missingBlocks?.length > 0 && <>Missing blocks: {topic.missingBlocks.join(', ')}. </>}
          {topic.words > 0 && <>Prose length is {topic.words} words; the required band is 1,500–2,500. </>}
          It is listed in the <Link to="/coverage">coverage report</Link> and is excluded from published weightage claims.
        </div>
      )}

      {!doc ? (
        <div className="card">
          <h2>Notes not written yet</h2>
          <p>
            The syllabus names this topic, so it has a stable id and a place in the tree. The notes page has not been written,
            so nothing is published here rather than a placeholder that pretends to be content.
          </p>
          <p className="small muted">
            See <Link to="/coverage">coverage</Link> for the status of every topic.
          </p>
        </div>
      ) : (
        <>
          <Block n="1" title="What this topic is" id="b1">
            {(doc.whatItIs || []).map((p, i) => (
              <p key={i}>
                <Rich text={p} />
              </p>
            ))}
          </Block>

          <Block n="2" title="An everyday analogy" id="b2">
            <div className="analogy">
              <h3>{doc.analogy?.title}</h3>
              <p style={{ marginBottom: 0 }}>
                <Rich text={doc.analogy?.text} />
              </p>
            </div>
          </Block>

          <Block n="3" title="Diagram" id="b3">
            <Diagram spec={doc.diagram} />
          </Block>

          <Block n="4" title="Formal definition and formulas" id="b4">
            <p>
              <Rich text={doc.formal?.definition} />
            </p>
            {(doc.formal?.formulas || []).map((f, i) => (
              <div className="formula-card" key={i}>
                <div className="fname">{f.name}</div>
                <div className="fbody">
                  <M tex={f.latex} display />
                </div>
                {f.note && (
                  <div className="fnote">
                    <Rich text={f.note} />
                  </div>
                )}
              </div>
            ))}
          </Block>

          <Block n="5" title="Worked example" id="b5">
            <div className="card">
              <p>
                <strong>Question.</strong> <Rich text={doc.worked?.prompt} />
              </p>
              <ol className="steps">
                {(doc.worked?.steps || []).map((s, i) => (
                  <li key={i}>
                    <Rich text={s.text} />
                    {s.math && (
                      <div style={{ marginTop: 'var(--s2)' }}>
                        <M tex={s.math} display />
                      </div>
                    )}
                  </li>
                ))}
              </ol>
              <p style={{ marginBottom: 0 }}>
                <strong>Answer.</strong> <Rich text={doc.worked?.answer} />
              </p>
            </div>
          </Block>

          <Block n="6" title={doc.procedure?.title || 'Step-by-step procedure'} id="b6">
            <ol className="steps">
              {(doc.procedure?.steps || []).map((s, i) => (
                <li key={i}>
                  <Rich text={s} />
                </li>
              ))}
            </ol>
          </Block>

          <Block n="7" title="The traps" id="b7">
            {(doc.traps || []).map((t, i) => (
              <div className="trap" key={i}>
                <p style={{ marginBottom: 'var(--s2)' }}>
                  <strong>{t.trap}</strong>
                </p>
                <p className="small" style={{ marginBottom: 'var(--s2)' }}>
                  <span className="bad-line">How the wrong answer is engineered: </span>
                  <Rich text={t.engineered} />
                </p>
                <p className="small" style={{ marginBottom: 0 }}>
                  <span className="fix-line">Do this instead: </span>
                  <Rich text={t.fix} />
                </p>
              </div>
            ))}
          </Block>

          <Block n="8" title="Self-test" id="b8">
            <TopicQuiz quiz={doc.quiz || []} topicTitle={topic.display} />
          </Block>

          <Block n="9" title="PYQs on this topic and its weightage" id="b9">
            {pyqs.length === 0 ? (
              <div className="notice">
                <p style={{ marginBottom: 'var(--s2)' }}>
                  <strong>No questions from this topic are recorded in the uploads yet.</strong>
                </p>
                <p className="small muted" style={{ marginBottom: 0 }}>
                  {papers.length === 0
                    ? 'No question papers have been inventoried, so no PYQ can be linked. Nothing is guessed: the list stays empty until a paper is read and a question on this topic is found.'
                    : 'The papers inventoried so far contain no question tagged to this topic.'}
                </p>
              </div>
            ) : (
              <div className="scroll-x card" style={{ padding: 0 }}>
                <table className="data">
                  <thead>
                    <tr>
                      <th>Year</th>
                      <th>Session</th>
                      <th>Q. no.</th>
                      <th>Type</th>
                      <th>Marks</th>
                      <th>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pyqs.map((q, i) => (
                      <tr key={i}>
                        <td>{q.year}</td>
                        <td>{q.session}</td>
                        <td>{q.qno}</td>
                        <td>{q.qtype}</td>
                        <td>{q.marks ?? 'not printed'}</td>
                        <td className="tiny">
                          {q.file}, p.{q.page}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <h3 style={{ marginTop: 'var(--s5)' }}>Weightage for this topic</h3>
            {series && series.total > 0 ? (
              <WeightageBars series={series} code={topic.paperCode} />
            ) : (
              <p className="small muted">
                The weightage chart appears once questions on this topic are tagged in <code>data/pyq.json</code>. It is
                computed from those rows only — never from an estimate.
              </p>
            )}
          </Block>

          <p className="small muted" style={{ marginTop: 'var(--s6)' }}>
            Paper context: {paper ? `${paper.paper} ${paper.year} ${paper.session}, ${paper.pages} pages` : 'no paper row for this year yet'}.
            Original papers are at the{' '}
            <a href="https://gate2027.iitm.ac.in/exam_papers_and_syllabus" target="_blank" rel="noreferrer">
              official GATE portal
            </a>
            .
          </p>
        </>
      )}
    </div>
  )
}

function NotFoundTopic() {
  return (
    <div className="wrap-narrow" style={{ paddingTop: 'var(--s6)' }}>
      <h1>No such topic</h1>
      <p>
        That topic id is not in <code>data/syllabus.json</code>. <Link to="/">Back to the syllabus tree</Link>.
      </p>
    </div>
  )
}
