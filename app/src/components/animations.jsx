import React from 'react'

/* ---------------------------------------------------------------- player */
export function usePlayer(n, interval = 600) {
  const [i, setI] = React.useState(0)
  const [playing, setPlaying] = React.useState(false)
  React.useEffect(() => {
    if (!playing) return
    if (i >= n - 1) {
      setPlaying(false)
      return
    }
    const t = setTimeout(() => setI((v) => Math.min(v + 1, n - 1)), interval)
    return () => clearTimeout(t)
  }, [playing, i, n, interval])
  return {
    i,
    setI,
    playing,
    play: () => {
      if (i >= n - 1) setI(0)
      setPlaying(true)
    },
    pause: () => setPlaying(false),
    step: () => {
      setPlaying(false)
      setI((v) => Math.min(v + 1, n - 1))
    },
    reset: () => {
      setPlaying(false)
      setI(0)
    },
  }
}

export function Controls({ p, n, extra }) {
  return (
    <div className="controls">
      <button className="btn" onClick={p.playing ? p.pause : p.play} aria-label={p.playing ? 'Pause' : 'Play'}>
        {p.playing ? '❚❚ Pause' : '▶ Play'}
      </button>
      <button className="btn" onClick={p.step} disabled={p.i >= n - 1}>
        Step ▸
      </button>
      <button className="btn" onClick={p.reset}>
        Reset
      </button>
      <span className="small muted">
        frame {p.i + 1} / {n}
      </span>
      {extra}
    </div>
  )
}

/* --------------------------------------------------------------- sorting */
function bubbleFrames(a) {
  const f = [{ arr: [...a], i: -1, j: -1, note: 'start' }]
  const x = [...a]
  for (let i = 0; i < x.length - 1; i++) {
    for (let j = 0; j < x.length - 1 - i; j++) {
      f.push({ arr: [...x], i, j, note: `compare ${x[j]} and ${x[j + 1]}` })
      if (x[j] > x[j + 1]) {
        ;[x[j], x[j + 1]] = [x[j + 1], x[j]]
        f.push({ arr: [...x], i, j, note: `swap → ${x[j]} before ${x[j + 1]}` })
      }
    }
  }
  f.push({ arr: [...x], i: -1, j: -1, note: 'sorted' })
  return f
}

export function SortingViz() {
  const [n, setN] = React.useState(8)
  const [seed, setSeed] = React.useState(3)
  const arr = React.useMemo(() => {
    let s = seed * 9301 + 49297
    const out = []
    for (let k = 0; k < n; k++) {
      s = (s * 9301 + 49297) % 233280
      out.push(5 + Math.floor((s / 233280) * 95))
    }
    return out
  }, [n, seed])
  const frames = React.useMemo(() => bubbleFrames(arr), [arr])
  const p = usePlayer(frames.length, 420)
  const f = frames[Math.min(p.i, frames.length - 1)]
  const W = 900, H = 300, bw = (W - 80) / f.arr.length
  return (
    <div className="stage">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Bubble sort animation">
        <title>Bubble sort, step by step</title>
        {f.arr.map((v, k) => {
          const h = (v / 100) * (H - 70)
          const active = k === f.j || k === f.j + 1
          return (
            <g key={k}>
              <rect
                x={40 + k * bw + 4}
                y={H - 40 - h}
                width={bw - 8}
                height={h}
                rx="4"
                fill={active ? 'var(--accent)' : k > f.arr.length - 1 - (f.i + 1) && f.i >= 0 ? 'var(--ok)' : 'var(--cs)'}
                opacity={active ? 1 : 0.75}
              />
              <text x={40 + k * bw + bw / 2} y={H - 22} textAnchor="middle" fontSize="13">
                {v}
              </text>
            </g>
          )
        })}
      </svg>
      <Controls
        p={p}
        n={frames.length}
        extra={
          <>
            <label>
              size{' '}
              <input type="range" min="4" max="14" value={n} onChange={(e) => { setN(+e.target.value); p.reset() }} />
            </label>
            <button className="btn" onClick={() => { setSeed((s) => s + 1); p.reset() }}>
              New data
            </button>
          </>
        }
      />
      <p className="readout">{f.note}</p>
    </div>
  )
}

/* ------------------------------------------------------- graph traversal */
const GRAPH = {
  nodes: ['A', 'B', 'C', 'D', 'E', 'F'],
  edges: [
    ['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'F'],
  ],
  pos: { A: [120, 150], B: [330, 70], C: [330, 230], D: [540, 70], E: [540, 230], F: [740, 150] },
}
function traversalFrames(mode) {
  const adj = {}
  GRAPH.nodes.forEach((n) => (adj[n] = []))
  GRAPH.edges.forEach(([a, b]) => {
    adj[a].push(b)
    adj[b].push(a)
  })
  Object.values(adj).forEach((v) => v.sort())
  const seen = new Set()
  const order = []
  const frames = []
  const start = 'A'
  if (mode === 'bfs') {
    const q = [start]
    seen.add(start)
    while (q.length) {
      const cur = q.shift()
      order.push(cur)
      frames.push({ order: [...order], frontier: [...q], cur, note: `dequeue ${cur}` })
      for (const nb of adj[cur]) {
        if (!seen.has(nb)) {
          seen.add(nb)
          q.push(nb)
          frames.push({ order: [...order], frontier: [...q], cur, note: `enqueue ${nb} (neighbour of ${cur})` })
        }
      }
    }
  } else {
    const stack = [start]
    while (stack.length) {
      const cur = stack.pop()
      if (seen.has(cur)) continue
      seen.add(cur)
      order.push(cur)
      frames.push({ order: [...order], frontier: [...stack], cur, note: `visit ${cur}` })
      const nbs = adj[cur].filter((n) => !seen.has(n)).reverse()
      for (const nb of nbs) {
        stack.push(nb)
        frames.push({ order: [...order], frontier: [...stack], cur, note: `push ${nb} (neighbour of ${cur})` })
      }
    }
  }
  return frames
}

export function GraphViz() {
  const [mode, setMode] = React.useState('bfs')
  const frames = React.useMemo(() => traversalFrames(mode), [mode])
  const p = usePlayer(frames.length, 700)
  const f = frames[Math.min(p.i, frames.length - 1)]
  return (
    <div className="stage">
      <svg viewBox="0 0 900 300" role="img" aria-label={`${mode.toUpperCase()} graph traversal`}>
        <title>{mode.toUpperCase()} traversal of a small graph</title>
        {GRAPH.edges.map(([a, b], i) => {
          const [x1, y1] = GRAPH.pos[a]
          const [x2, y2] = GRAPH.pos[b]
          const both = f.order.includes(a) && f.order.includes(b)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={both ? 'var(--ok)' : 'var(--line)'} strokeWidth={both ? 3 : 2} />
        })}
        {GRAPH.nodes.map((n) => {
          const [x, y] = GRAPH.pos[n]
          const visited = f.order.includes(n)
          const isCur = n === f.cur
          const inFrontier = f.frontier.includes(n)
          return (
            <g key={n}>
              <circle
                cx={x}
                cy={y}
                r="26"
                fill={isCur ? 'var(--accent)' : visited ? 'var(--ok)' : inFrontier ? 'var(--accent-soft)' : 'var(--panel)'}
                stroke={visited ? 'var(--ok)' : 'var(--ink-3)'}
                strokeWidth="2"
              />
              <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fill={isCur || visited ? '#fff' : 'var(--ink)'}>
                {n}
              </text>
            </g>
          )
        })}
      </svg>
      <Controls
        p={p}
        n={frames.length}
        extra={
          <label>
            algorithm{' '}
            <select value={mode} onChange={(e) => { setMode(e.target.value); p.reset() }}>
              <option value="bfs">BFS (queue)</option>
              <option value="dfs">DFS (stack)</option>
            </select>
          </label>
        }
      />
      <p className="readout">
        {f.note} · visited: {f.order.join(' → ') || '—'} · frontier: {f.frontier.join(', ') || 'empty'}
      </p>
    </div>
  )
}

/* ------------------------------------------------------ page replacement */
function pageFrames(refs, cap, policy) {
  const frames = []
  const mem = []
  let faults = 0
  const lastUse = {}
  refs.forEach((r, step) => {
    lastUse[r] = step
    let evicted = null
    if (!mem.includes(r)) {
      faults++
      if (mem.length < cap) mem.push(r)
      else {
        let victim
        if (policy === 'fifo') victim = 0
        else if (policy === 'lru') victim = mem.reduce((best, p, idx) => ((lastUse[p] ?? -1) < (lastUse[mem[best]] ?? -1) ? idx : best), 0)
        else {
          // optimal: evict the page whose next use is furthest away
          const next = (p) => {
            for (let k = step + 1; k < refs.length; k++) if (refs[k] === p) return k
            return Infinity
          }
          victim = mem.reduce((best, p, idx) => (next(p) > next(mem[best]) ? idx : best), 0)
        }
        evicted = mem[victim]
        mem[victim] = r
      }
      frames.push({ mem: [...mem], r, fault: true, evicted, faults, step })
    } else {
      frames.push({ mem: [...mem], r, fault: false, evicted: null, faults, step })
    }
  })
  return frames
}

export function PageReplacementViz() {
  const [cap, setCap] = React.useState(3)
  const [policy, setPolicy] = React.useState('lru')
  const refs = React.useMemo(() => [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1], [])
  const frames = React.useMemo(() => pageFrames(refs, cap, policy), [refs, cap, policy])
  const p = usePlayer(frames.length, 550)
  const f = frames[Math.min(p.i, frames.length - 1)]
  return (
    <div className="stage">
      <svg viewBox="0 0 900 260" role="img" aria-label="Page replacement simulation">
        <title>Page replacement: reference string, frames, faults</title>
        {refs.map((r, i) => (
          <text key={i} x={40 + i * 42} y={30} textAnchor="middle" fontSize="13" fill={i === f.step ? 'var(--accent)' : 'var(--ink-2)'} fontWeight={i === f.step ? '700' : '400'}>
            {r}
          </text>
        ))}
        <text x={20} y={30} fontSize="11" fill="var(--ink-3)">ref</text>
        {Array.from({ length: cap }, (_, k) => (
          <g key={k}>
            <rect x={40} y={60 + k * 44} width={780} height={36} rx="6" fill="var(--panel)" stroke="var(--line)" />
            <text x={52} y={84 + k * 44} fontSize="12" fill="var(--ink-3)">frame {k + 1}</text>
            {f.mem[k] !== undefined && (
              <text x={300} y={84 + k * 44} fontSize="17" fill="var(--ink)" fontWeight="600">
                page {f.mem[k]}
              </text>
            )}
          </g>
        ))}
        <text x={40} y={60 + cap * 44 + 24} fontSize="13" fill="var(--ink-2)">
          step {f.step + 1}: reference {f.r} → {f.fault ? `FAULT${f.evicted !== null ? `, evict page ${f.evicted}` : ''}` : 'hit'} · faults so far {f.faults}
        </text>
      </svg>
      <Controls
        p={p}
        n={frames.length}
        extra={
          <>
            <label>
              frames{' '}
              <select value={cap} onChange={(e) => { setCap(+e.target.value); p.reset() }}>
                {[2, 3, 4].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              policy{' '}
              <select value={policy} onChange={(e) => { setPolicy(e.target.value); p.reset() }}>
                <option value="fifo">FIFO</option>
                <option value="lru">LRU</option>
                <option value="opt">Optimal</option>
              </select>
            </label>
          </>
        }
      />
      <p className="readout">
        {policy.toUpperCase()} with {cap} frames: {frames[frames.length - 1].faults} page faults over {refs.length} references.
      </p>
    </div>
  )
}

/* --------------------------------------------------------- cache mapping */
export function CacheViz() {
  const [lines, setLines] = React.useState(4)
  const [blockBits, setBlockBits] = React.useState(2)
  const refs = React.useMemo(() => [0, 1, 4, 5, 8, 0, 1, 12, 4, 5, 16, 0], [])
  const frames = React.useMemo(() => {
    const cache = Array.from({ length: lines }, () => ({ tag: null, valid: false }))
    const out = []
    refs.forEach((addr) => {
      const index = addr % lines
      const tag = Math.floor(addr / lines)
      const hit = cache[index].valid && cache[index].tag === tag
      if (!hit) cache[index] = { tag, valid: true }
      out.push({ addr, index, tag, hit, snapshot: cache.map((c) => ({ ...c })) })
    })
    return out
  }, [lines, refs])
  const p = usePlayer(frames.length, 650)
  const f = frames[Math.min(p.i, frames.length - 1)]
  return (
    <div className="stage">
      <svg viewBox="0 0 900 300" role="img" aria-label="Direct mapped cache behaviour">
        <title>Direct-mapped cache: address, index, tag, hit or miss</title>
        <text x={20} y={30} fontSize="13" fill="var(--ink-2)">
          address {f.addr} → index = {f.addr} mod {lines} = {f.index} · tag = {f.tag} ·{' '}
          <tspan fill={f.hit ? 'var(--ok)' : 'var(--warn)'} fontWeight="700">{f.hit ? 'HIT' : 'MISS'}</tspan>
        </text>
        {f.snapshot.map((c, i) => (
          <g key={i}>
            <rect x={60} y={60 + i * 54} width={720} height={44} rx="6" fill={i === f.index ? 'var(--accent-soft)' : 'var(--panel)'} stroke={i === f.index ? 'var(--accent)' : 'var(--line)'} strokeWidth={i === f.index ? 2 : 1} />
            <text x={76} y={88 + i * 54} fontSize="13" fill="var(--ink-3)">line {i}</text>
            <text x={200} y={88 + i * 54} fontSize="15" fill="var(--ink)" fontFamily="ui-monospace, monospace">
              {c.valid ? `tag ${c.tag}` : 'empty'}
            </text>
            <text x={420} y={88 + i * 54} fontSize="12" fill="var(--ink-3)">
              {c.valid ? `holds block ${c.tag * lines + i}` : '—'}
            </text>
          </g>
        ))}
      </svg>
      <Controls
        p={p}
        n={frames.length}
        extra={
          <label>
            cache lines{' '}
            <select value={lines} onChange={(e) => { setLines(+e.target.value); p.reset() }}>
              {[2, 4, 8].map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </label>
        }
      />
      <p className="readout">
        {frames.filter((x) => x.hit).length} hits, {frames.filter((x) => !x.hit).length} misses over {frames.length} references.
      </p>
    </div>
  )
}

/* ------------------------------------------------------------- parsing */
const PARSE = [
  { stack: ['E'], input: 'id + id $', action: 'E → T E′' },
  { stack: ['E′', 'T'], input: 'id + id $', action: 'T → F T′' },
  { stack: ['E′', 'T′', 'F'], input: 'id + id $', action: 'F → id' },
  { stack: ['E′', 'T′', 'id'], input: 'id + id $', action: 'match id' },
  { stack: ['E′', 'T′'], input: '+ id $', action: 'T′ → ε  (follow = +)' },
  { stack: ['E′'], input: '+ id $', action: 'E′ → + T E′' },
  { stack: ['E′', 'T', '+'], input: '+ id $', action: 'match +' },
  { stack: ['E′', 'T'], input: 'id $', action: 'T → F T′' },
  { stack: ['E′', 'T′', 'F'], input: 'id $', action: 'F → id' },
  { stack: ['E′', 'T′', 'id'], input: 'id $', action: 'match id' },
  { stack: ['E′', 'T′'], input: '$', action: 'T′ → ε  (follow = $)' },
  { stack: ['E′'], input: '$', action: 'E′ → ε' },
  { stack: [], input: '$', action: 'accept' },
]
export function ParsingViz() {
  const p = usePlayer(PARSE.length, 800)
  const f = PARSE[Math.min(p.i, PARSE.length - 1)]
  return (
    <div className="stage">
      <svg viewBox="0 0 900 300" role="img" aria-label="LL(1) parsing trace">
        <title>LL(1) table-driven parse of id + id</title>
        <text x={20} y={26} fontSize="13" fill="var(--ink-3)">stack (top on the left)</text>
        <g>
          {f.stack.length === 0 ? (
            <text x={20} y={56} fontSize="15" fill="var(--ok)">empty</text>
          ) : (
            f.stack.map((s, i) => (
              <g key={i}>
                <rect x={20 + i * 78} y={36} width={70} height={32} rx="6" fill={i === 0 ? 'var(--accent)' : 'var(--panel)'} stroke="var(--line)" />
                <text x={55 + i * 78} y={57} textAnchor="middle" fontSize="14" fill={i === 0 ? '#fff' : 'var(--ink)'}>{s}</text>
              </g>
            ))
          )}
        </g>
        <text x={20} y={130} fontSize="13" fill="var(--ink-3)">remaining input</text>
        <text x={20} y={162} fontSize="18" fontFamily="ui-monospace, monospace" fill="var(--ink)">{f.input}</text>
        <text x={20} y={220} fontSize="13" fill="var(--ink-3)">action</text>
        <text x={20} y={248} fontSize="16" fill="var(--accent)" fontWeight="600">{f.action}</text>
      </svg>
      <Controls p={p} n={PARSE.length} />
      <p className="readout">Grammar: E → T E′ | T′ → * F T′ | ε | F → ( E ) | id</p>
    </div>
  )
}

/* ------------------------------------------------------ gradient descent */
function gdFrames(lr, start = -4.2, iters = 40) {
  const f = []
  let x = start
  for (let k = 0; k < iters; k++) {
    const y = x * x
    f.push({ x, y, k, grad: 2 * x })
    x = x - lr * 2 * x
  }
  f.push({ x, y: x * x, k: iters, grad: 2 * x })
  return f
}
export function GradientViz() {
  const [lr, setLr] = React.useState(0.1)
  const frames = React.useMemo(() => gdFrames(lr), [lr])
  const p = usePlayer(frames.length, 220)
  const f = frames[Math.min(p.i, frames.length - 1)]
  const W = 900, H = 320, xmin = -5, xmax = 5, ymax = 25
  const sx = (x) => 40 + ((x - xmin) / (xmax - xmin)) * (W - 80)
  const sy = (y) => H - 40 - (y / ymax) * (H - 80)
  const path = []
  for (let k = 0; k <= 100; k++) {
    const x = xmin + ((xmax - xmin) * k) / 100
    path.push(`${k ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(x * x).toFixed(1)}`)
  }
  return (
    <div className="stage">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gradient descent on a quadratic">
        <title>Gradient descent on f(x) = x squared</title>
        <line className="axis" x1={40} y1={sy(0)} x2={W - 40} y2={sy(0)} />
        <line className="axis" x1={sx(0)} y1={20} x2={sx(0)} y2={H - 40} />
        <path d={path.join(' ')} fill="none" stroke="var(--cs)" strokeWidth="2.5" />
        {frames.slice(0, p.i + 1).map((s, i) => (
          <circle key={i} cx={sx(s.x)} cy={sy(s.y)} r={i === p.i ? 7 : 3} fill={i === p.i ? 'var(--accent)' : 'var(--cs)'} opacity={i === p.i ? 1 : 0.5} />
        ))}
        <text x={sx(f.x) + 10} y={sy(f.y) - 10} fontSize="13" fill="var(--accent)" fontWeight="600">
          x = {f.x.toFixed(3)}, f(x) = {f.y.toFixed(3)}
        </text>
      </svg>
      <Controls
        p={p}
        n={frames.length}
        extra={
          <label>
            learning rate {lr.toFixed(2)}{' '}
            <input type="range" min="0.02" max="0.95" step="0.01" value={lr} onChange={(e) => { setLr(+e.target.value); p.reset() }} style={{ width: '160px' }} />
          </label>
        }
      />
      <p className="readout">
        f(x) = x², gradient = 2x, update x ← x − η·2x. With η = {lr.toFixed(2)}, the iterate{' '}
        {Math.abs(1 - 2 * lr) < 1 ? 'converges to 0' : 'diverges'} (|1 − 2η| = {Math.abs(1 - 2 * lr).toFixed(2)}).
      </p>
    </div>
  )
}
