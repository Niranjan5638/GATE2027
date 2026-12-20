import React from 'react'
import { META, SITE_STATS, PAPER_FILES, WEIGHT, BAND_RULE } from '../lib/data.js'

export default function About() {
  return (
    <>
      <h1>How this site was made</h1>
      <p className="lede">
        Every figure on this site recomputes from one file, <code>data/pyq.json</code>, and every row in
        that file points at a page of a named paper. Nothing is remembered, estimated or rounded in from
        outside the corpus.
      </p>

      <h2>1. The syllabus</h2>
      <p>
        Both syllabi were read from the official GATE 2027 portal, {META.portal}, on {META.retrieved}, from
        the PDFs the portal publishes for CS and DA. The wording of every section and topic title is quoted
        verbatim. A <em>topic</em> here is a named subheading printed in the syllabus; where a section
        prints no subheading, the section itself is the topic. That gives {SITE_STATS.topics} topics — 13
        for CS across 10 sections, and 8 for DA across 7 sections.
      </p>

      <h2>2. The corpus</h2>
      <p>
        {PAPER_FILES.length} question papers were read page by page. A page was treated as scanned when it
        yielded fewer than 50 characters of text, and those pages went through OCR before anything was
        read off them. Year, paper code and session come from each paper&rsquo;s own header, never from its
        filename.
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>File</th>
              <th>Year</th>
              <th>Paper</th>
              <th>Session</th>
              <th className="num">Pages</th>
              <th>Text</th>
            </tr>
          </thead>
          <tbody>
            {PAPER_FILES.map((p) => (
              <tr key={p.file}>
                <td className="mono small">{p.file}</td>
                <td>{p.year}</td>
                <td>{p.paper}</td>
                <td className="small">{p.session}</td>
                <td className="num">{p.pages}</td>
                <td className="small muted">{p.text_layer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>3. The weightage criterion</h2>
      <p>
        A topic is ranked by <strong>mean marks per year</strong>, not by its raw total across the corpus. A
        raw total rewards a topic simply for being in more years; a mean does not. Formally, for a paper{' '}
        <em>P</em> and topic <em>t</em>:
      </p>
      <div className="formula-card">
        <dt>Mean marks per year</dt>
        <dd>
          <span className="expr">W(t) = ( Σ marks(q) for q in pyq where q.topic_id = t ) / |years(P)|</span>
          <div className="small muted">
            marks(q) is the row&rsquo;s own marks field; years(P) is the set of distinct years in which that
            paper was held in the corpus.
          </div>
        </dd>
        <dt>Share of the paper in a year</dt>
        <dd>
          <span className="expr">S(t,y) = marks(t,y) / Σ marks(q, y) over all syllabus questions in year y</span>
        </dd>
        <dt>Change</dt>
        <dd>
          <span className="expr">Δ(t) = S(t, last year) − S(t, first year)</span>
          <div className="small muted">Δ above +0.01 reads as rising, below −0.01 as falling, otherwise flat.</div>
        </dd>
        <dt>Variance across years</dt>
        <dd>
          <span className="expr">V(t) = population variance of S(t,y) over all years</span>
          <div className="small muted">
            A high V with a large Δ usually means one spike, not a trend; the dashboard flags those.
          </div>
        </dd>
      </div>

      <h2>4. The difficulty rubric</h2>
      <p>
        Four bands, applied by a fixed rule over fields that are already in <code>data/pyq.json</code>, so
        that any reader can recompute the band of any question. A question scores one point for each of:
        two marks; being NAT or MSQ; text of 350 characters or more; text of 800 characters or more;
        containing a code fragment; containing labelled sub-parts such as (I)/(II) or &ldquo;Statement&rdquo;.
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Score</th>
              <th>Band</th>
              <th>What it means on the paper</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>0–1</td><td>Band 1 · Recall</td><td>{BAND_RULE[1]}</td></tr>
            <tr><td>2</td><td>Band 2 · Application</td><td>{BAND_RULE[2]}</td></tr>
            <tr><td>3</td><td>Band 3 · Multi-step</td><td>{BAND_RULE[3]}</td></tr>
            <tr><td>4+</td><td>Band 4 · Analytical</td><td>{BAND_RULE[4]}</td></tr>
          </tbody>
        </table>
      </div>

      <h2>5. The priority formula</h2>
      <p>
        Priority combines how much a topic is worth with how hard its questions are. Weight is normalised
        against the heaviest topic on the same paper so the two terms are on the same 0–1 scale.
      </p>
      <div className="formula-card">
        <dt>Priority</dt>
        <dd>
          <span className="expr">P(t) = 0.7 × ( W(t) / max W ) + 0.3 × ( mean band(t) / 4 )</span>
          <div className="small muted">
            Ties break on W(t), then on the topic title. The same formula, unchanged, is applied to CS and to
            DA.
          </div>
        </dd>
      </div>

      <h2>6. What was excluded</h2>
      <ul>
        <li>
          <strong>General Aptitude.</strong> All papers carry 15 GA marks, but GA is not in either syllabus
          file, so those questions are recorded for completeness with no topic id and are left out of every
          weightage, trend and priority figure.
        </li>
        <li>
          <strong>Questions that could not be read cleanly.</strong> A handful of rows carry a text-uncertain
          flag and are excluded from the quiz bank and from published counts.
        </li>
        <li>
          <strong>Missing years.</strong> Years with no paper in the uploads are reported as missing in
          DATA_SOURCES.md and are absent from the charts rather than estimated.
        </li>
      </ul>

      <h2>7. Skills and connectors used</h2>
      <ul>
        <li>Document AI (OCR with layout) for the scanned papers, and PyMuPDF for the digital ones.</li>
        <li>Web search to confirm the official GATE 2027 portal before trusting any syllabus text.</li>
        <li>GitHub connector to publish the repository and enable Pages.</li>
        <li>React with Vite for the build; no backend, no API keys, no analytics.</li>
      </ul>
    </>
  )
}
