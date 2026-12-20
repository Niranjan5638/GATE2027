import React, { useMemo, useState } from 'react'

/**
 * Data-driven concept diagram. Nodes may carry x/y (percent of the canvas);
 * anything without coordinates is laid out in layers by longest-path depth,
 * so the same component draws a different, topic-specific picture for every
 * page without a hand-drawn asset.
 */
export default function ConceptMap({ spec }) {
  const [active, setActive] = useState(null)
  const nodes = spec.nodes || []
  const edges = spec.edges || []

  const laid = useMemo(() => {
    const byId = new Map(nodes.map((n) => [n.id, { ...n }]))
    if (nodes.every((n) => typeof n.x === 'number')) return [...byId.values()]

    // depth = longest path from a source
    const incoming = new Map(nodes.map((n) => [n.id, []]))
    for (const e of edges) incoming.get(e.to)?.push(e.from)
    const depth = new Map()
    const visit = (id, seen = new Set()) => {
      if (depth.has(id)) return depth.get(id)
      if (seen.has(id)) return 0
      seen.add(id)
      const parents = incoming.get(id) || []
      const d = parents.length ? 1 + Math.max(...parents.map((p) => visit(p, seen))) : 0
      depth.set(id, d)
      return d
    }
    nodes.forEach((n) => visit(n.id))

    const layers = new Map()
    for (const n of nodes) {
      const d = depth.get(n.id) || 0
      if (!layers.has(d)) layers.set(d, [])
      layers.get(d).push(n.id)
    }
    const maxDepth = Math.max(...[...layers.keys()], 1)
    const out = []
    for (const [d, ids] of [...layers.entries()].sort((a, b) => a[0] - b[0])) {
      ids.forEach((id, i) => {
        const n = byId.get(id)
        n.x = 50 + (ids.length === 1 ? 0 : (i - (ids.length - 1) / 2) * (60 / Math.max(ids.length - 1, 1)))
        n.y = 8 + (d / maxDepth) * 78
        out.push(n)
      })
    }
    return out
  }, [nodes, edges])

  const W = 720
  const H = 380
  const px = (x) => (x / 100) * W
  const py = (y) => (y / 100) * H
  const byId = new Map(laid.map((n) => [n.id, n]))

  const width = (label) => Math.max(70, Math.min(190, String(label).length * 7.2 + 20))

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.caption || 'Concept diagram'}>
      <defs>
        <marker id="cm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ink-3)" />
        </marker>
      </defs>
      {edges.map((e, i) => {
        const a = byId.get(e.from)
        const b = byId.get(e.to)
        if (!a || !b) return null
        const x1 = px(a.x)
        const y1 = py(a.y)
        const x2 = px(b.x)
        const y2 = py(b.y)
        const mx = (x1 + x2) / 2
        const my = (y1 + y2) / 2
        const on = active && (active === e.from || active === e.to)
        return (
          <g key={i}>
            <path
              d={`M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`}
              fill="none"
              stroke={on ? 'var(--accent)' : 'var(--line)'}
              strokeWidth={on ? 2.2 : 1.4}
              strokeDasharray={e.dashed ? '5 4' : undefined}
              markerEnd="url(#cm-arrow)"
            />
            {e.label && (
              <text x={mx} y={my - 4} textAnchor="middle" style={{ font: '10px var(--sans)', fill: 'var(--ink-3)' }}>
                {e.label}
              </text>
            )}
          </g>
        )
      })}
      {laid.map((n) => {
        const w = width(n.label)
        const x = px(n.x) - w / 2
        const y = py(n.y) - 15
        const hot = active === n.id
        return (
          <g key={n.id} onMouseEnter={() => setActive(n.id)} onMouseLeave={() => setActive(null)} tabIndex={0} onFocus={() => setActive(n.id)} onBlur={() => setActive(null)}>
            <rect
              x={x}
              y={y}
              width={w}
              height={30}
              rx={8}
              fill={hot ? 'var(--accent-soft)' : n.group === 'key' ? 'var(--accent-soft)' : 'var(--card)'}
              stroke={hot ? 'var(--accent)' : n.group === 'key' ? 'var(--accent)' : 'var(--line)'}
              strokeWidth={hot ? 2 : 1.2}
            />
            <text x={px(n.x)} y={py(n.y) + 4} textAnchor="middle" style={{ font: '600 11px var(--sans)', fill: 'var(--ink)' }}>
              {String(n.label).length > 26 ? String(n.label).slice(0, 24) + '…' : n.label}
            </text>
            {n.note && (
              <text x={px(n.x)} y={py(n.y) + 24} textAnchor="middle" style={{ font: '9.5px var(--sans)', fill: 'var(--ink-3)' }}>
                {String(n.note).length > 34 ? String(n.note).slice(0, 32) + '…' : n.note}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
