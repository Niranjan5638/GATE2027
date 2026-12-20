import React, { useEffect, useMemo, useRef, useState } from 'react'

/** Shared playback shell: play, pause, step, reset, speed. */
export function usePlayer(total, speed = 650) {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const max = Math.max(1, total)
  useEffect(() => {
    if (!playing) return undefined
    const t = setInterval(() => {
      setI((v) => {
        if (v >= max - 1) {
          setPlaying(false)
          return v
        }
        return v + 1
      })
    }, speed)
    return () => clearInterval(t)
  }, [playing, max, speed])
  return {
    i,
    setI,
    playing,
    play: () => setPlaying(true),
    pause: () => setPlaying(false),
    next: () => setI((v) => Math.min(max - 1, v + 1)),
    prev: () => setI((v) => Math.max(0, v - 1)),
    reset: () => {
      setPlaying(false)
      setI(0)
    },
    max,
  }
}

export function Controls({ p, children, readout }) {
  return (
    <div className="sim-controls">
      <button type="button" className="btn small primary" onClick={p.playing ? p.pause : p.play} aria-label={p.playing ? 'Pause' : 'Play'}>
        {p.playing ? 'Pause' : 'Play'}
      </button>
      <button type="button" className="btn small" onClick={p.prev} disabled={p.i === 0} aria-label="Step back">
        ◀ Step
      </button>
      <button type="button" className="btn small" onClick={p.next} disabled={p.i >= p.max - 1} aria-label="Step forward">
        Step ▶
      </button>
      <button type="button" className="btn small" onClick={p.reset} aria-label="Reset">
        Reset
      </button>
      {children}
      {readout && <span className="sim-readout">{readout}</span>}
      <span className="tiny muted">
        {p.i + 1}/{p.max}
      </span>
    </div>
  )
}

/* -------------------------------------------------------------- sorting -- */

const SORTS = {
  bubble: (a) => {
    const f = [{ a: [...a], hi: [], note: 'start' }]
    const x = [...a]
    for (let i = 0; i < x.length - 1; i++)
      for (let j = 0; j < x.length - 1 - i; j++) {
        f.push({ a: [...x], hi: [j, j + 1], note: `compare ${x[j]} and ${x[j + 1]}` })
        if (x[j] > x[j + 1]) {
          ;[x[j], x[j + 1]] = [x[j + 1], x[j]]
          f.push({ a: [...x], hi: [j, j + 1], note: 'swap' })
        }
      }
    f.push({ a: [...x], hi: [], note: 'sorted' })
    return f
  },
  selection: (a) => {
    const f = [{ a: [...a], hi: [], note: 'start' }]
    const x = [...a]
    for (let i = 0; i < x.length; i++) {
      let m = i
      for (let j = i + 1; j < x.length; j++) {
        f.push({ a: [...x], hi: [m, j], note: `min so far ${x[m]}, looking at ${x[j]}` })
        if (x[j] < x[m]) m = j
      }
      if (m !== i) {
        ;[x[i], x[m]] = [x[m], x[i]]
        f.push({ a: [...x], hi: [i, m], note: `place ${x[i]} at position ${i}` })
      }
    }
    f.push({ a: [...x], hi: [], note: 'sorted' })
    return f
  },
  insertion: (a) => {
    const f = [{ a: [...a], hi: [], note: 'start' }]
    const x = [...a]
    for (let i = 1; i < x.length; i++) {
      const key = x[i]
      let j = i - 1
      while (j >= 0 && x[j] > key) {
        x[j + 1] = x[j]
        f.push({ a: [...x], hi: [j, j + 1], note: `shift ${x[j]} right` })
        j--
      }
      x[j + 1] = key
      f.push({ a: [...x], hi: [j + 1], note: `insert ${key}` })
    }
    f.push({ a: [...x], hi: [], note: 'sorted' })
    return f
  },
  quick: (a) => {
    const f = [{ a: [...a], hi: [], note: 'start' }]
    const x = [...a]
    const go = (lo, hi) => {
      if (lo >= hi) return
      const pivot = x[hi]
      let i = lo
      for (let j = lo; j < hi; j++) {
        f.push({ a: [...x], hi: [j, hi], note: `pivot ${pivot}, compare ${x[j]}` })
        if (x[j] < pivot) {
          ;[x[i], x[j]] = [x[j], x[i]]
          f.push({ a: [...x], hi: [i, j], note: 'swap into left part' })
          i++
        }
      }
      ;[x[i], x[hi]] = [x[hi], x[i]]
      f.push({ a: [...x], hi: [i], note: `pivot lands at ${i}` })
      go(lo, i - 1)
      go(i + 1, hi)
    }
    go(0, x.length - 1)
    f.push({ a: [...x], hi: [], note: 'sorted' })
    return f
  },
}

export function SortingSim({ params }) {
  const [algo, setAlgo] = useState(params.algo || 'bubble')
  const [n, setN] = useState(params.n || 7)
  const [seed, setSeed] = useState(1)
  const base = useMemo(() => {
    const a = Array.from({ length: n }, (_, i) => i + 1)
    let s = seed * 9301 + 49297
    for (let i = a.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280
      const j = Math.floor((s / 233280) * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }, [n, seed])
  const frames = useMemo(() => SORTS[algo](base), [algo, base])
  const p = usePlayer(frames.length)
  const fr = frames[Math.min(p.i, frames.length - 1)]
  const maxV = Math.max(...fr.a)

  return (
    <div>
      <svg viewBox="0 0 480 220" role="img" aria-label="Sorting animation">
        {fr.a.map((v, i) => (
          <g key={i}>
            <rect
              x={20 + i * (440 / fr.a.length)}
              y={200 - (v / maxV) * 170}
              width={440 / fr.a.length - 8}
              height={(v / maxV) * 170}
              rx={3}
              fill={fr.hi.includes(i) ? 'var(--accent)' : 'var(--cs)'}
              opacity={fr.hi.includes(i) ? 1 : 0.75}
            />
            <text x={20 + i * (440 / fr.a.length) + (440 / fr.a.length - 8) / 2} y={214} textAnchor="middle" style={{ font: '11px var(--mono)', fill: 'var(--ink-3)' }}>
              {v}
            </text>
          </g>
        ))}
      </svg>
      <Controls p={p} readout={fr.note}>
        <label className="field">
          algorithm
          <select value={algo} onChange={(e) => { setAlgo(e.target.value); p.reset() }}>
            <option value="bubble">bubble</option>
            <option value="selection">selection</option>
            <option value="insertion">insertion</option>
            <option value="quick">quicksort</option>
          </select>
        </label>
        <label className="field">
          n = {n}
          <input type="range" min="4" max="10" value={n} onChange={(e) => { setN(+e.target.value); p.reset() }} />
        </label>
        <button type="button" className="btn small" onClick={() => { setSeed((s) => s + 1); p.reset() }}>
          Shuffle
        </button>
      </Controls>
    </div>
  )
}

/* ------------------------------------------------------------ traversal -- */

const GRAPH = {
  A: ['B', 'C'],
  B: ['D', 'E'],
  C: ['F'],
  D: [],
  E: ['F'],
  F: [],
}
const POS = { A: [240, 40], B: [120, 110], C: [360, 110], D: [60, 185], E: [180, 185], F: [300, 185] }

function bfsFrames(start) {
  const f = [{ visited: [], frontier: [start], order: [], note: `push ${start}` }]
  const visited = new Set()
  const q = [start]
  while (q.length) {
    const u = q.shift()
    if (visited.has(u)) continue
    visited.add(u)
    f.push({ visited: [...visited], frontier: [...q], order: [...visited], note: `visit ${u}` })
    for (const v of GRAPH[u]) if (!visited.has(v)) {
      q.push(v)
      f.push({ visited: [...visited], frontier: [...q], order: [...visited], note: `enqueue ${v}` })
    }
  }
  return f
}

function dfsFrames(start) {
  const f = [{ visited: [], frontier: [start], order: [], note: `push ${start}` }]
  const visited = new Set()
  const stack = [start]
  while (stack.length) {
    const u = stack.pop()
    if (visited.has(u)) continue
    visited.add(u)
    f.push({ visited: [...visited], frontier: [...stack], order: [...visited], note: `visit ${u}` })
    for (const v of [...GRAPH[u]].reverse()) if (!visited.has(v)) {
      stack.push(v)
      f.push({ visited: [...visited], frontier: [...stack], order: [...visited], note: `push ${v}` })
    }
  }
  return f
}

export function TraversalSim({ params }) {
  const [mode, setMode] = useState(params.mode || 'bfs')
  const [start, setStart] = useState('A')
  const frames = useMemo(() => (mode === 'bfs' ? bfsFrames(start) : dfsFrames(start)), [mode, start])
  const p = usePlayer(frames.length, 700)
  const fr = frames[Math.min(p.i, frames.length - 1)]

  return (
    <div>
      <svg viewBox="0 0 480 230" role="img" aria-label="Graph traversal animation">
        {Object.entries(GRAPH).flatMap(([u, vs]) =>
          vs.map((v) => (
            <line key={`${u}-${v}`} x1={POS[u][0]} y1={POS[u][1]} x2={POS[v][0]} y2={POS[v][1]} stroke="var(--line)" strokeWidth="1.6" />
          )),
        )}
        {Object.entries(POS).map(([k, [x, y]]) => {
          const visited = fr.visited.includes(k)
          const frontier = fr.frontier.includes(k)
          return (
            <g key={k}>
              <circle cx={x} cy={y} r={20} fill={visited ? 'var(--cs)' : frontier ? 'var(--accent-soft)' : 'var(--card)'} stroke={visited ? 'var(--cs)' : frontier ? 'var(--accent)' : 'var(--line)'} strokeWidth="1.8" />
              <text x={x} y={y + 4} textAnchor="middle" style={{ font: '600 12px var(--sans)', fill: visited ? '#fff' : 'var(--ink)' }}>
                {k}
              </text>
            </g>
          )
        })}
      </svg>
      <Controls p={p} readout={`${fr.note} · order: ${fr.order.join(' ')}`}>
        <label className="field">
          strategy
          <select value={mode} onChange={(e) => { setMode(e.target.value); p.reset() }}>
            <option value="bfs">BFS (queue)</option>
            <option value="dfs">DFS (stack)</option>
          </select>
        </label>
        <label className="field">
          start
          <select value={start} onChange={(e) => { setStart(e.target.value); p.reset() }}>
            {Object.keys(GRAPH).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
      </Controls>
    </div>
  )
}

/* --------------------------------------------------------------- paging -- */

function pagingFrames(refs, frames, algo) {
  const mem = []
  const out = []
  const lastUse = new Map()
  let faults = 0
  refs.forEach((page, t) => {
    let hit = mem.includes(page)
    let evicted = null
    if (!hit) {
      faults++
      if (mem.length < frames) mem.push(page)
      else {
        if (algo === 'fifo') evicted = mem.shift()
        else if (algo === 'lru') {
          let lru = mem[0]
          for (const m of mem) if ((lastUse.get(m) ?? -1) < (lastUse.get(lru) ?? -1)) lru = m
          evicted = lru
          mem.splice(mem.indexOf(lru), 1)
        } else {
          // optimal: furthest next use
          let best = mem[0]
          let bestIdx = -1
          for (const m of mem) {
            const idx = refs.indexOf(m, t + 1)
            const d = idx === -1 ? Infinity : idx
            if (d > bestIdx) {
              bestIdx = d
              best = m
            }
          }
          evicted = best
          mem.splice(mem.indexOf(best), 1)
        }
        mem.push(page)
      }
    }
    lastUse.set(page, t)
    out.push({ page, hit, mem: [...mem], evicted, faults, t })
  })
  return out
}

export function PagingSim({ params }) {
  const [algo, setAlgo] = useState(params.algo || 'fifo')
  const [nFrames, setNFrames] = useState(params.frames || 3)
  const refs = params.refs || [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2]
  const frames = useMemo(() => pagingFrames(refs, nFrames, algo), [refs, nFrames, algo])
  const p = usePlayer(frames.length, 700)
  const fr = frames[Math.min(p.i, frames.length - 1)]

  return (
    <div>
      <div className="scroll-x">
        <table className="data">
          <thead>
            <tr>
              <th>ref</th>
              {frames.map((f, i) => (
                <th key={i} style={{ background: i === p.i ? 'var(--accent-soft)' : undefined }}>
                  {f.page}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: nFrames }).map((_, r) => (
              <tr key={r}>
                <td className="tiny muted">frame {r}</td>
                {frames.map((f, i) => (
                  <td key={i} style={{ fontFamily: 'var(--mono)', background: i === p.i ? 'var(--accent-soft)' : undefined }}>
                    {f.mem[r] ?? '–'}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="tiny muted">fault</td>
              {frames.map((f, i) => (
                <td key={i} style={{ color: f.hit ? 'var(--ok)' : 'var(--bad)', fontWeight: 700, background: i === p.i ? 'var(--accent-soft)' : undefined }}>
                  {f.hit ? '' : 'F'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <Controls p={p} readout={`page ${fr.page}: ${fr.hit ? 'hit' : `fault${fr.evicted !== null ? `, evict ${fr.evicted}` : ''}`} · faults so far ${fr.faults}/${fr.t + 1}`}>
        <label className="field">
          algorithm
          <select value={algo} onChange={(e) => { setAlgo(e.target.value); p.reset() }}>
            <option value="fifo">FIFO</option>
            <option value="lru">LRU</option>
            <option value="optimal">Optimal (Belady)</option>
          </select>
        </label>
        <label className="field">
          frames = {nFrames}
          <input type="range" min="1" max="4" value={nFrames} onChange={(e) => { setNFrames(+e.target.value); p.reset() }} />
        </label>
      </Controls>
      <p className="tiny muted">
        Reference string: {refs.join(', ')}. Faults with this setting: {frames.filter((f) => !f.hit).length} of {frames.length}.
      </p>
    </div>
  )
}
