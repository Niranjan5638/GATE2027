import React from 'react'
import { useNavigate } from 'react-router-dom'
import { PAPERS, TOPICS, fmt } from '../lib/data.js'

const PALETTE = ['#24408e', '#0f6b5c', '#b4530a', '#9f1239', '#6d28d9', '#0e7490', '#a16207', '#4d7c0f', '#be123c', '#1d4ed8', '#047857']

/* One mind map per subject, computed from data/syllabus.json and data/weightage.json at build time.
   The subject sits at the centre; its topics fan out on the right, sized by mean marks a year. */
function SubjectMap({ subject, topics, colour }) {
  const nav = useNavigate()
  const W = 560, H = 300, cx = 150, cy = 150, R = 108
  const n = topics.length
  const angles = n === 1 ? [0] : n === 2 ? [-0.55, 0.55] : n === 3 ? [-0.8, 0, 0.8] : [-0.95, -0.33, 0.33, 0.95]
  const maxW = Math.max(...topics.map((t) => t.weight?.mean_marks_per_year || 1), 0.001)
  return (
    <figure className="card" style={{ margin: 0 }}>
      <div className="mindmap small" style={{ border: 'none', background: 'none' }}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Mind map of ${subject.title}`}>
          <title>{`${subject.title}: ${topics.map((t) => t.title).join(', ')}`}</title>
          <circle cx={cx} cy={cy} r="46" fill={colour} />
          <text x={cx} y={cy - 2} textAnchor="middle" fontSize="12" fill="#fff" fontWeight="600">
            Section {subject.number}
          </text>
          <text x={cx} y={cy + 15} textAnchor="middle" fontSize="11" fill="#fff" opacity="0.85">
            {topics.length} topic{topics.length === 1 ? '' : 's'}
          </text>
          {topics.map((t, i) => {
            const a = angles[i] ?? 0
            const x = cx + R * Math.cos(a)
            const y = cy + R * Math.sin(a)
            const marks = t.weight?.mean_marks_per_year || 0
            const rad = 9 + (marks / maxW) * 13
            const lx = x + rad + 10
            return (
              <g
                key={t.id}
                className="node"
                tabIndex={0}
                role="link"
                aria-label={`${t.title}, rank ${t.weight?.rank}, ${fmt(marks)} marks a year`}
                onClick={() => nav(`/topic/${t.id}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    nav(`/topic/${t.id}`)
                  }
                }}
              >
                <line x1={cx + 46 * Math.cos(a)} y1={cy + 46 * Math.sin(a)} x2={x} y2={y} stroke={colour} strokeOpacity="0.45" strokeWidth="2" />
                <circle cx={x} cy={y} r={rad} fill={colour} fillOpacity={t.note ? 1 : 0.25} stroke={colour} strokeWidth="2" />
                <text x={lx} y={y + 1} fontSize="13" fill="var(--ink)" fontWeight="600">
                  {t.title.length > 24 ? t.title.slice(0, 23) + '…' : t.title}
                </text>
                <text x={lx} y={y + 16} fontSize="11" fill="var(--ink-3)">
                  #{t.weight?.rank ?? '—'} · {fmt(marks)} marks/yr
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <figcaption className="small muted" style={{ marginTop: 'var(--sp-2)' }}>
        {subject.title}
      </figcaption>
    </figure>
  )
}

export default function MindMaps() {
  const [code, setCode] = React.useState('CS')
  const paper = PAPERS.find((p) => p.code === code)
  return (
    <>
      <h1>Mind maps</h1>
      <p className="lede">
        One map per subject, generated from <code>data/syllabus.json</code> and{' '}
        <code>data/weightage.json</code> at build time — nothing here is hand-drawn. A node&rsquo;s size is
        its mean marks a year, the caption under each name is its priority rank on the paper, and every
        node opens the topic page.
      </p>
      <div className="tabs" role="tablist" aria-label="Paper">
        {['CS', 'DA'].map((k) => (
          <button key={k} role="tab" aria-selected={code === k} onClick={() => setCode(k)}>
            {k}
          </button>
        ))}
      </div>
      <div className="mapgrid">
        {paper.subjects.map((s, i) => (
          <SubjectMap
            key={s.id}
            subject={s}
            colour={PALETTE[i % PALETTE.length]}
            topics={TOPICS.filter((t) => t.subject_id === s.id)}
          />
        ))}
      </div>
    </>
  )
}
