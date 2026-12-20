import React from 'react'
import { DIFF_COLOUR, fmt } from '../lib/data.js'

const PALETTE = [
  '#24408e', '#0f6b5c', '#b4530a', '#9f1239', '#6d28d9', '#0e7490', '#a16207',
  '#4d7c0f', '#be123c', '#1d4ed8', '#047857', '#7c2d12', '#7e22ce',
]

export const colourFor = (i) => PALETTE[i % PALETTE.length]

/* Stacked bars: marks per topic per year ------------------------------- */
export function StackedBars({ topics, years, height = 320 }) {
  const W = 900, H = height, pad = { l: 44, r: 12, t: 12, b: 34 }
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b
  const totals = years.map((y) => topics.reduce((s, t) => s + (t.marks_by_year[y] || 0), 0))
  const max = Math.max(1, ...totals)
  const bw = iw / years.length
  const yTicks = 4
  return (
    <div className="chart-wrap">
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Marks per topic per year, stacked">
        <title>Marks per topic per year</title>
        {Array.from({ length: yTicks + 1 }, (_, i) => {
          const v = (max / yTicks) * i
          const y = pad.t + ih - (ih * v) / max
          return (
            <g key={i}>
              <line className="grid-line" x1={pad.l} x2={W - pad.r} y1={y} y2={y} />
              <text x={pad.l - 6} y={y + 4} textAnchor="end" fontSize="11">
                {Math.round(v)}
              </text>
            </g>
          )
        })}
        {years.map((y, xi) => {
          let acc = 0
          const x = pad.l + xi * bw + bw * 0.12
          const w = bw * 0.76
          return (
            <g key={y}>
              {topics.map((t, ti) => {
                const v = t.marks_by_year[y] || 0
                if (!v) return null
                const h = (ih * v) / max
                const yy = pad.t + ih - acc - h
                acc += h
                return (
                  <rect key={t.id} x={x} y={yy} width={w} height={h} fill={colourFor(ti)}>
                    <title>{`${t.title} · ${y} · ${fmt(v, 0)} marks`}</title>
                  </rect>
                )
              })}
              <text x={x + w / 2} y={H - 12} textAnchor="middle" fontSize="11">
                {String(y).slice(2)}
              </text>
            </g>
          )
        })}
        <line className="axis" x1={pad.l} x2={W - pad.r} y1={pad.t + ih} y2={pad.t + ih} />
        <text x={pad.l} y={H - 1} fontSize="10">year (20xx) →</text>
        <text x={pad.l - 34} y={pad.t + 10} fontSize="10">marks</text>
      </svg>
    </div>
  )
}

/* Trend line: one topic's share of the paper, year by year ------------- */
export function TrendLine({ topic, years, height = 240 }) {
  const W = 900, H = height, pad = { l: 44, r: 16, t: 16, b: 30 }
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b
  const vals = years.map((y) => (topic.share_by_year[y] || 0) * 100)
  const max = Math.max(2, ...vals) * 1.1
  const x = (i) => pad.l + (iw * i) / Math.max(1, years.length - 1)
  const y = (v) => pad.t + ih - (ih * v) / max
  const d = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  return (
    <div className="chart-wrap">
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Share of the paper held by ${topic.title}, year by year`}>
        <title>{`${topic.title}: share of paper (%)`}</title>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line className="grid-line" x1={pad.l} x2={W - pad.r} y1={y(max * f)} y2={y(max * f)} />
            <text x={pad.l - 6} y={y(max * f) + 4} textAnchor="end" fontSize="11">
              {fmt(max * f, 0)}%
            </text>
          </g>
        ))}
        <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
        {vals.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r="4" fill="var(--accent)">
              <title>{`${years[i]}: ${fmt(v)}%`}</title>
            </circle>
            <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="10">
              {String(years[i]).slice(2)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

/* Difficulty distribution per topic (100% stacked bars) ---------------- */
export function DifficultyBars({ topics }) {
  const W = 900, rowH = 26, pad = { l: 210, r: 60, t: 8, b: 26 }
  const H = pad.t + pad.b + topics.length * rowH
  const iw = W - pad.l - pad.r
  return (
    <div className="chart-wrap">
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Difficulty band distribution per topic">
        <title>Difficulty distribution per topic</title>
        {topics.map((t, i) => {
          const y = pad.t + i * rowH
          let acc = 0
          return (
            <g key={t.id}>
              <text x={pad.l - 8} y={y + 16} textAnchor="end" fontSize="11">
                {t.title.length > 30 ? t.title.slice(0, 29) + '…' : t.title}
              </text>
              {[1, 2, 3, 4].map((b) => {
                const v = t.difficulty_dist[String(b)] || 0
                if (!v) return null
                const w = iw * v
                const xx = pad.l + acc
                acc += w
                return (
                  <rect key={b} x={xx} y={y + 4} width={w} height={16} fill={DIFF_COLOUR[b]}>
                    <title>{`${t.title} · ${b === 1 ? 'Recall' : b === 2 ? 'Application' : b === 3 ? 'Multi-step' : 'Analytical'} · ${Math.round(v * 100)}%`}</title>
                  </rect>
                )
              })}
              <text x={W - pad.r + 6} y={y + 16} fontSize="11">
                {t.questions}q
              </text>
            </g>
          )
        })}
      </svg>
      <div className="legend" style={{ marginTop: 'var(--sp-2)' }}>
        {[1, 2, 3, 4].map((b) => (
          <span key={b}>
            <i style={{ background: DIFF_COLOUR[b] }} />
            Band {b}
          </span>
        ))}
      </div>
    </div>
  )
}

/* CS vs DA comparison for a shared subject name ------------------------ */
export function CompareView({ rows }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Topic (same name in both syllabi)</th>
            <th className="num">CS marks/yr</th>
            <th className="num">DA marks/yr</th>
            <th className="num">CS share</th>
            <th className="num">DA share</th>
            <th className="num">CS band</th>
            <th className="num">DA band</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.title}>
              <td>{r.title}</td>
              <td className="num">{fmt(r.cs_mean_marks_per_year)}</td>
              <td className="num">{fmt(r.da_mean_marks_per_year)}</td>
              <td className="num">{fmt((r.cs_mean_marks_per_year / 85) * 100)}%</td>
              <td className="num">{fmt((r.da_mean_marks_per_year / 85) * 100)}%</td>
              <td className="num">{fmt(r.cs_mean_difficulty, 2)}</td>
              <td className="num">{fmt(r.da_mean_difficulty, 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small muted">
        Shares are marks per year divided by the 85 marks each paper devotes to its own syllabus (100 total
        minus 15 for General Aptitude). Band is the mean difficulty band of that topic&rsquo;s questions.
      </p>
    </div>
  )
}
