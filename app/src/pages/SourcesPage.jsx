import React from 'react'
import { papers, pyq, syllabus } from '../data/index.js'

export default function SourcesPage() {
  const meta = syllabus.meta
  const missing = []
  const have = new Set(papers.map((p) => `${p.paper}-${p.year}`))
  for (let y = 2007; y <= 2026; y++) if (!have.has(`CS-${y}`)) missing.push(`CS ${y}`)
  for (let y = 2024; y <= 2026; y++) if (!have.has(`DA-${y}`)) missing.push(`DA ${y}`)

  return (
    <div className="wrap-narrow" style={{ paddingTop: 'var(--s5)' }}>
      <h1>Sources and data provenance</h1>

      <section className="card">
        <h2>Official syllabus</h2>
        <p className="small">
          Portal: <a href={meta.source_portal} target="_blank" rel="noreferrer">{meta.source_portal}</a> — the official GATE 2027
          site, organised by {meta.organising_institute}. Syllabus index:{' '}
          <a href={meta.source_index_page} target="_blank" rel="noreferrer">{meta.source_index_page}</a>.
        </p>
        <ul className="small">
          <li>
            CS: <a href={meta.source_documents.CS} target="_blank" rel="noreferrer">CS_GATE2027_Syllabus.pdf</a>
          </li>
          <li>
            DA: <a href={meta.source_documents.DA} target="_blank" rel="noreferrer">DA_GATE2027_Syllabus.pdf</a>
          </li>
        </ul>
        <p className="small muted">{meta.verbatim_warning}</p>
        <p className="small muted">{meta.granularity_rule}</p>
        <p className="small muted">{meta.hyphen_note}</p>
      </section>

      <section className="card" style={{ marginTop: 'var(--s5)' }}>
        <h2>Question papers</h2>
        <p className="small">
          {papers.length} of the 27 uploaded files are inventoried; {pyq.length} questions are tagged. Papers are not
          redistributed here — use the official portal for the originals.
        </p>
        {papers.length ? (
          <div className="scroll-x">
            <table className="data">
              <thead>
                <tr>
                  <th>file</th>
                  <th>year</th>
                  <th>paper</th>
                  <th>session</th>
                  <th>pages</th>
                  <th>text</th>
                  <th>marks</th>
                </tr>
              </thead>
              <tbody>
                {papers.map((p) => (
                  <tr key={p.file}>
                    <td className="tiny">{p.file}</td>
                    <td>{p.year}</td>
                    <td>{p.paper}</td>
                    <td>{p.session}</td>
                    <td>{p.pages}</td>
                    <td className="tiny">{p.textLayer}</td>
                    <td>{p.totalMarks ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="small muted">
            No paper rows yet. <code>data/papers.json</code> is empty because the uploads are not in the workspace; the file
            exists with an empty array rather than guessed rows.
          </p>
        )}
      </section>

      <section className="card" style={{ marginTop: 'var(--s5)' }}>
        <h2>Missing years and sessions</h2>
        <p className="small">
          Expected range: CS 2007–2026, DA 2024–2026. Missing from the uploads:{' '}
          {missing.length ? <strong>{missing.join(', ')}</strong> : <strong>none</strong>}. Missing years are left out of the
          charts rather than estimated.
        </p>
      </section>

      <section className="card" style={{ marginTop: 'var(--s5)' }}>
        <h2>Repository documents</h2>
        <ul className="small">
          <li>
            <code>DATA_SOURCES.md</code> — the 27-file table with year, paper, session and pages read from each header.
          </li>
          <li>
            <code>ANALYSIS.md</code> — weightage findings, top topics, rising and falling topics, CS/DA overlap.
          </li>
          <li>
            <code>COVERAGE.md</code> — one row per topic with page path, word count, quiz count and status.
          </li>
          <li>
            <code>data/syllabus.json</code>, <code>data/papers.json</code>, <code>data/pyq.json</code> — the three datasets.
          </li>
        </ul>
      </section>
    </div>
  )
}
