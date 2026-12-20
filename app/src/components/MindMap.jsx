import React, { useMemo, useState } from 'react'

/**
 * Radial mind map generated from data: centre is the section, one spoke per
 * topic, colour is coverage status. Clicking a spoke opens the topic page.
 */
export default function MindMap({ section, width = 720, height = 520, onPick }) {
  const [hover, setHover] = useState(null)
  const cx = width / 2
  const cy = height / 2
  const R = Math.min(width, height) / 2 - 110

  const nodes = useMemo(() => {
    const n = section.topics.length
    return section.topics.map((t, i) => {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2
      return {
        ...t,
        angle,
        x: cx + R * Math.cos(angle),
        y: cy + R * Math.sin(angle),
        anchor: Math.cos(angle) >= 0 ? 'start' : 'end',
      }
    })
  }, [section, cx, cy, R])

  const colour = (s) => (s === 'complete' ? 'var(--ok)' : s === 'incomplete' ? 'var(--warn)' : 'var(--bad)')

  return (
    <figure className="diagram" style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Mind map of ${section.title}`}>
        <g>
          {nodes.map((n) => (
            <line key={`l-${n.id}`} x1={cx} y1={cy} x2={n.x} y2={n.y} stroke="var(--line)" strokeWidth={hover === n.id ? 2.5 : 1.2} />
          ))}
          <circle cx={cx} cy={cy} r={62} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
          <foreignObject x={cx - 58} y={cy - 40} width={116} height={80}>
            <div style={{ font: '600 12px/1.25 var(--sans)', color: 'var(--accent)', textAlign: 'center', paddingTop: 14 }}>
              {section.title}
            </div>
          </foreignObject>
          {nodes.map((n) => (
            <g
              key={n.id}
              tabIndex={0}
              role="link"
              aria-label={n.display}
              onClick={() => onPick && onPick(n.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onPick && onPick(n.id)
                }
              }}
              onMouseEnter={() => setHover(n.id)}
              onMouseLeave={() => setHover(null)}
              style={{ cursor: 'pointer' }}
            >
              <circle cx={n.x} cy={n.y} r={hover === n.id ? 7 : 5} fill={colour(n.status)} />
              <text
                x={n.x + (n.anchor === 'start' ? 10 : -10)}
                y={n.y + 4}
                textAnchor={n.anchor}
                style={{
                  font: `${hover === n.id ? '600 ' : ''}11px var(--sans)`,
                  fill: hover === n.id ? 'var(--ink)' : 'var(--ink-2)',
                }}
              >
                {n.display.length > 34 ? n.display.slice(0, 32) + '…' : n.display}
              </text>
            </g>
          ))}
        </g>
      </svg>
      <figcaption>
        {section.title}: {section.topics.length} topics. Green = page complete, amber = incomplete, red = not written.
      </figcaption>
    </figure>
  )
}
