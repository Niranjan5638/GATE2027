import React, { useMemo, useState } from 'react'
import { Controls, usePlayer } from './core.jsx'

/* ----------------------------------------------------------------- cache -- */

export function CacheSim({ params }) {
  const [blockSize, setBlockSize] = useState(params.blockSize || 4)
  const [lines, setLines] = useState(params.lines || 4)
  const [assoc, setAssoc] = useState(params.assoc || 1)
  const addrs = params.addrs || [0, 4, 8, 12, 4, 16, 20, 4, 24, 8]

  const sets = Math.max(1, Math.floor(lines / assoc))
  const model = useMemo(() => {
    const cache = Array.from({ length: sets }, () => [])
    return addrs.map((a) => {
      const block = Math.floor(a / blockSize)
      const set = block % sets
      const tag = Math.floor(block / sets)
      const line = cache[set]
      const hit = line.includes(tag)
      let evicted = null
      if (!hit) {
        if (line.length < assoc) line.push(tag)
        else {
          evicted = line.shift()
          line.push(tag)
        }
      }
      return { a, block, set, tag, hit, evicted, snapshot: cache.map((s) => [...s]) }
    })
  }, [addrs, blockSize, sets, assoc])

  const p = usePlayer(model.length, 800)
  const cur = model[Math.min(p.i, model.length - 1)]
  const hits = model.slice(0, p.i + 1).filter((m) => m.hit).length

  return (
    <div>
      <div className="scroll-x">
        <table className="data">
          <thead>
            <tr>
              <th>address</th>
              <th>block</th>
              <th>set</th>
              <th>tag</th>
              <th>result</th>
            </tr>
          </thead>
          <tbody>
            {model.map((m, i) => (
              <tr key={i} style={{ background: i === p.i ? 'var(--accent-soft)' : undefined }}>
                <td>{m.a}</td>
                <td>{m.block}</td>
                <td>{m.set}</td>
                <td>{m.tag}</td>
                <td style={{ color: m.hit ? 'var(--ok)' : 'var(--bad)', fontWeight: 600 }}>{m.hit ? 'hit' : `miss${m.evicted !== null ? ` (evict tag ${m.evicted})` : ''}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row" style={{ marginTop: 'var(--s3)', gap: 'var(--s2)' }}>
        {cur.snapshot.map((set, si) => (
          <div key={si} className="card" style={{ padding: 'var(--s2) var(--s3)', minWidth: 80 }}>
            <div className="tiny muted">set {si}</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '.85rem' }}>{set.length ? set.map((t) => `T${t}`).join(' ') : '—'}</div>
          </div>
        ))}
      </div>
      <Controls p={p} readout={`hit rate so far ${((100 * hits) / (p.i + 1)).toFixed(0)}%`}>
        <label className="field">
          block size
          <select value={blockSize} onChange={(e) => { setBlockSize(+e.target.value); p.reset() }}>
            {[1, 2, 4, 8].map((b) => (
              <option key={b} value={b}>{b} B</option>
            ))}
          </select>
        </label>
        <label className="field">
          lines = {lines}
          <input type="range" min="2" max="8" step="2" value={lines} onChange={(e) => { setLines(+e.target.value); p.reset() }} />
        </label>
        <label className="field">
          associativity
          <select value={assoc} onChange={(e) => { setAssoc(+e.target.value); p.reset() }}>
            {[1, 2, 4].map((a) => (
              <option key={a} value={a}>{a === 1 ? 'direct mapped' : `${a}-way`}</option>
            ))}
          </select>
        </label>
      </Controls>
      <p className="tiny muted">
        {sets} set{sets > 1 ? 's' : ''}, {assoc} line{assoc > 1 ? 's' : ''} per set. Block = ⌊address / block size⌋; set = block mod {sets}; tag = ⌊block / {sets}⌋.
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------- TCP -- */

export function TcpSim({ params }) {
  const [lossEvery, setLossEvery] = useState(params.lossEvery || 8)
  const [ssthresh, setSsthresh] = useState(params.ssthresh || 8)
  const rounds = 20

  const series = useMemo(() => {
    let cwnd = 1
    let thresh = ssthresh
    const out = []
    for (let r = 1; r <= rounds; r++) {
      out.push({ r, cwnd })
      if (r % lossEvery === 0) {
        thresh = Math.max(2, Math.floor(cwnd / 2))
        cwnd = 1
      } else if (cwnd < thresh) cwnd *= 2
      else cwnd += 1
    }
    return out
  }, [lossEvery, ssthresh])

  const p = usePlayer(series.length, 450)
  const cur = series[Math.min(p.i, series.length - 1)]
  const max = Math.max(...series.map((s) => s.cwnd))

  return (
    <div>
      <svg viewBox="0 0 520 200" role="img" aria-label="TCP congestion window over rounds">
        <line x1="40" y1="175" x2="505" y2="175" stroke="var(--line)" />
        <line x1="40" y1="15" x2="40" y2="175" stroke="var(--line)" />
        <polyline
          points={series.map((s, i) => `${40 + (i * 460) / (series.length - 1)},${175 - (s.cwnd / max) * 150}`).join(' ')}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
        />
        {series.map((s, i) => (
          <circle key={i} cx={40 + (i * 460) / (series.length - 1)} cy={175 - (s.cwnd / max) * 150} r={i === p.i ? 5 : 2.6} fill={i === p.i ? 'var(--accent)' : 'var(--cs)'} />
        ))}
        <text x="46" y="14" style={{ font: '10px var(--sans)', fill: 'var(--ink-3)' }}>cwnd (max {max})</text>
        <text x="470" y="192" style={{ font: '10px var(--sans)', fill: 'var(--ink-3)' }}>rounds</text>
      </svg>
      <Controls p={p} readout={`round ${cur.r}: cwnd = ${cur.cwnd} MSS`}>
        <label className="field">
          loss every {lossEvery} rounds
          <input type="range" min="3" max="16" value={lossEvery} onChange={(e) => { setLossEvery(+e.target.value); p.reset() }} />
        </label>
        <label className="field">
          ssthresh = {ssthresh}
          <input type="range" min="2" max="16" value={ssthresh} onChange={(e) => { setSsthresh(+e.target.value); p.reset() }} />
        </label>
      </Controls>
      <p className="tiny muted">Slow start doubles cwnd below ssthresh; above it, congestion avoidance adds 1 MSS per round; a loss halves ssthresh and restarts at 1.</p>
    </div>
  )
}

/* -------------------------------------------------------------- deadlock -- */

const ALLOC = [
  [0, 1, 0],
  [2, 0, 0],
  [3, 0, 2],
]
const MAXM = [
  [7, 5, 3],
  [3, 2, 2],
  [9, 0, 2],
]
const AVAIL = [3, 3, 2]

function bankers(alloc, maxm, avail) {
  const n = alloc.length
  const need = alloc.map((r, i) => r.map((v, j) => maxm[i][j] - v))
  let work = [...avail]
  const finish = Array(n).fill(false)
  const seq = []
  const steps = [{ work: [...work], finish: [...finish], note: 'initial available = ' + work.join(',') }]
  let progress = true
  while (progress) {
    progress = false
    for (let i = 0; i < n; i++) {
      if (finish[i]) continue
      if (need[i].every((v, j) => v <= work[j])) {
        finish[i] = true
        work = work.map((v, j) => v + alloc[i][j])
        seq.push(i)
        steps.push({ work: [...work], finish: [...finish], note: `P${i} can finish (need ${need[i].join(',')}) → available ${work.join(',')}` })
        progress = true
      }
    }
  }
  return { steps, safe: finish.every(Boolean), seq, need }
}

export function DeadlockSim({ params }) {
  const { steps, safe, seq, need } = useMemo(() => bankers(ALLOC, MAXM, AVAIL), [])
  const p = usePlayer(steps.length, 900)
  const cur = steps[Math.min(p.i, steps.length - 1)]

  return (
    <div>
      <div className="scroll-x">
        <table className="data">
          <thead>
            <tr>
              <th>process</th>
              <th>allocation</th>
              <th>max</th>
              <th>need</th>
              <th>finish</th>
            </tr>
          </thead>
          <tbody>
            {ALLOC.map((a, i) => (
              <tr key={i}>
                <td>P{i}</td>
                <td style={{ fontFamily: 'var(--mono)' }}>{a.join(',')}</td>
                <td style={{ fontFamily: 'var(--mono)' }}>{MAXM[i].join(',')}</td>
                <td style={{ fontFamily: 'var(--mono)' }}>{need[i].join(',')}</td>
                <td style={{ color: cur.finish[i] ? 'var(--ok)' : 'var(--ink-3)', fontWeight: 600 }}>{cur.finish[i] ? 'yes' : 'no'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Controls p={p} readout={`work = ${cur.work.join(',')} · ${cur.note}`} />
      <p className="tiny muted">
        {safe ? `Safe: sequence ${seq.map((i) => `P${i}`).join(' → ')}` : 'Unsafe: no process can complete with the current available vector.'} (Resource types A, B, C.)
      </p>
    </div>
  )
}

/* --------------------------------------------------------------- hashing -- */

export function HashingSim({ params }) {
  const [size, setSize] = useState(params.size || 7)
  const [keys, setKeys] = useState(params.keys || [22, 12, 15, 8, 29, 36])
  const [step, setStep] = useState(keys.length)

  const table = useMemo(() => {
    const t = Array(size).fill(null)
    const probes = []
    for (const k of keys.slice(0, step)) {
      let h = k % size
      let count = 0
      while (t[h] !== null && t[h] !== k) {
        h = (h + 1) % size
        count++
        if (count > size) break
      }
      if (t[h] === null) t[h] = k
      probes.push({ k, probes: count + 1, slot: h })
    }
    return { t, probes }
  }, [size, keys, step])

  return (
    <div>
      <svg viewBox="0 0 520 110" role="img" aria-label="Hash table with linear probing">
        {table.t.map((v, i) => (
          <g key={i}>
            <rect x={10 + i * (500 / size)} y={20} width={500 / size - 6} height={48} rx={6} fill={v === null ? 'var(--card)' : 'var(--cs-soft)'} stroke={v === null ? 'var(--line)' : 'var(--cs)'} strokeWidth="1.4" />
            <text x={10 + i * (500 / size) + (500 / size - 6) / 2} y={50} textAnchor="middle" style={{ font: '600 12px var(--mono)', fill: 'var(--ink)' }}>
              {v === null ? '·' : v}
            </text>
            <text x={10 + i * (500 / size) + (500 / size - 6) / 2} y={86} textAnchor="middle" style={{ font: '10px var(--mono)', fill: 'var(--ink-3)' }}>
              {i}
            </text>
          </g>
        ))}
      </svg>
      <div className="sim-controls">
        <label className="field">
          table size = {size}
          <input type="range" min="5" max="13" value={size} onChange={(e) => setSize(+e.target.value)} />
        </label>
        <label className="field">
          keys inserted = {step}
          <input type="range" min="1" max={keys.length} value={step} onChange={(e) => setStep(+e.target.value)} />
        </label>
        <button type="button" className="btn small" onClick={() => setStep((s) => Math.min(keys.length, s + 1))}>
          Insert next
        </button>
      </div>
      <p className="tiny muted">
        h(k) = k mod {size}. Keys: {keys.slice(0, step).join(', ')}.{' '}
        {table.probes.length > 0 && `Average probes = ${(table.probes.reduce((a, b) => a + b.probes, 0) / table.probes.length).toFixed(2)}.`}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------- automaton -- */

const DFA = {
  states: ['q0', 'q1', 'q2'],
  start: 'q0',
  accept: ['q2'],
  delta: { q0: { a: 'q1', b: 'q0' }, q1: { a: 'q1', b: 'q2' }, q2: { a: 'q1', b: 'q0' } },
}

export function AutomatonSim({ params }) {
  const [input, setInput] = useState(params.input || 'aab')
  const trace = useMemo(() => {
    const out = [{ state: DFA.start, at: -1, note: `start in ${DFA.start}` }]
    let s = DFA.start
    for (let i = 0; i < input.length; i++) {
      const ch = input[i]
      s = DFA.delta[s][ch] || s
      out.push({ state: s, at: i, note: `read '${ch}' → ${s}` })
    }
    return out
  }, [input])
  const p = usePlayer(trace.length, 700)
  const cur = trace[Math.min(p.i, trace.length - 1)]
  const accepted = cur.at === input.length - 1 && DFA.accept.includes(cur.state)
  const pos = { q0: [80, 100], q1: [250, 100], q2: [420, 100] }

  return (
    <div>
      <svg viewBox="0 0 500 170" role="img" aria-label="DFA run on the input string">
        <defs>
          <marker id="dfa-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ink-3)" />
          </marker>
        </defs>
        {[
          ['q0', 'q1', 'a'],
          ['q1', 'q2', 'b'],
          ['q0', 'q0', 'b'],
          ['q1', 'q1', 'a'],
          ['q2', 'q1', 'a'],
          ['q2', 'q0', 'b'],
        ].map(([u, v, ch], i) => {
          const [x1, y1] = pos[u]
          const [x2, y2] = pos[v]
          const self = u === v
          return (
            <g key={i}>
              <path
                d={
                  self
                    ? `M ${x1 - 10} ${y1 - 26} C ${x1 - 45} ${y1 - 70}, ${x1 + 45} ${y1 - 70}, ${x1 + 10} ${y1 - 26}`
                    : `M ${x1 + 26} ${y1} L ${x2 - 26} ${y2}`
                }
                fill="none"
                stroke="var(--line)"
                strokeWidth="1.5"
                markerEnd="url(#dfa-arrow)"
              />
              <text x={(x1 + x2) / 2 + (self ? 0 : 0)} y={self ? y1 - 62 : y1 - 8} textAnchor="middle" style={{ font: '11px var(--mono)', fill: 'var(--ink-3)' }}>
                {ch}
              </text>
            </g>
          )
        })}
        {Object.entries(pos).map(([s, [x, y]]) => (
          <g key={s}>
            <circle cx={x} cy={y} r={26} fill={cur.state === s ? 'var(--accent-soft)' : 'var(--card)'} stroke={DFA.accept.includes(s) ? 'var(--cs)' : 'var(--line)'} strokeWidth={DFA.accept.includes(s) ? 3 : 1.5} />
            <text x={x} y={y + 4} textAnchor="middle" style={{ font: '600 12px var(--sans)', fill: 'var(--ink)' }}>{s}</text>
          </g>
        ))}
      </svg>
      <Controls p={p} readout={`${cur.note}${cur.at === input.length - 1 ? (accepted ? ' · accepted' : ' · rejected') : ''}`}>
        <label className="field">
          input string
          <input type="text" value={input} onChange={(e) => { setInput(e.target.value.replace(/[^ab]/g, '')); p.reset() }} style={{ width: 120 }} />
        </label>
      </Controls>
      <p className="tiny muted">Language: strings over {`{a,b}`} ending in “ab”. Double circle = accepting state.</p>
    </div>
  )
}

/* --------------------------------------------------------------- parsing -- */

const RULES = {
  S: [['a', 'S', 'b'], []],
}

function llSteps(n) {
  // grammar S -> a S b | ε, input a^n b^n
  const input = 'a'.repeat(n) + 'b'.repeat(n)
  const stack = ['S']
  const steps = [{ stack: [...stack], input, action: 'start: stack holds S' }]
  let i = 0
  let guard = 0
  while (stack.length && guard++ < 200) {
    const top = stack[stack.length - 1]
    if (top === 'S') {
      if (i < input.length && input[i] === 'a' && input.slice(i).includes('b')) {
        stack.pop()
        stack.push('b', 'S', 'a')
        steps.push({ stack: [...stack], input, action: 'S → a S b (predict)' })
      } else {
        stack.pop()
        steps.push({ stack: [...stack], input, action: 'S → ε (predict empty)' })
      }
    } else if (top === input[i]) {
      stack.pop()
      steps.push({ stack: [...stack], input, action: `match '${top}'` })
      i++
    } else {
      steps.push({ stack: [...stack], input, action: `error: expected '${top}', found '${input[i] ?? 'end'}'` })
      break
    }
  }
  steps.push({ stack: [], input, action: i === input.length ? 'accept: input consumed' : 'reject' })
  return { steps, input, i }
}

export function ParsingSim({ params }) {
  const [n, setN] = useState(params.n || 2)
  const { steps, input } = useMemo(() => llSteps(n), [n])
  const p = usePlayer(steps.length, 800)
  const cur = steps[Math.min(p.i, steps.length - 1)]

  return (
    <div>
      <div className="scroll-x">
        <table className="data">
          <thead>
            <tr>
              <th>step</th>
              <th>stack (top at right)</th>
              <th>remaining input</th>
              <th>action</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((s, i) => (
              <tr key={i} style={{ background: i === p.i ? 'var(--accent-soft)' : undefined }}>
                <td>{i}</td>
                <td style={{ fontFamily: 'var(--mono)' }}>{s.stack.join(' ') || '∅'}</td>
                <td style={{ fontFamily: 'var(--mono)' }}>{s.input.slice(Math.min(i, s.input.length)) || '∅'}</td>
                <td>{s.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Controls p={p} readout={cur.action}>
        <label className="field">
          n = {n} (input aⁿbⁿ)
          <input type="range" min="1" max="4" value={n} onChange={(e) => { setN(+e.target.value); p.reset() }} />
        </label>
      </Controls>
      <p className="tiny muted">
        Grammar: S → a S b | ε, the textbook LL(1) example. The parser keeps a stack of expected symbols and never backtracks.
      </p>
    </div>
  )
}

/* -------------------------------------------------------------- gradient -- */

export function GradientSim({ params }) {
  const [lr, setLr] = useState(params.lr || 0.15)
  const [start, setStart] = useState(params.start ?? -2)
  const f = (x) => (x - 3) * (x - 3) + 1

  const path = useMemo(() => {
    const pts = [start]
    let x = start
    for (let k = 0; k < 20; k++) {
      x = x - lr * 2 * (x - 3)
      if (!Number.isFinite(x) || Math.abs(x) > 1e3) break
      pts.push(x)
    }
    return pts
  }, [lr, start])

  const p = usePlayer(path.length, 500)
  const x = path[Math.min(p.i, path.length - 1)]
  const sx = (v) => 40 + ((v + 4) / 14) * 460
  const sy = (v) => 170 - (v / 40) * 150

  return (
    <div>
      <svg viewBox="0 0 520 200" role="img" aria-label="Gradient descent on a convex function">
        <path
          d={Array.from({ length: 121 }, (_, i) => {
            const v = -4 + (i * 14) / 120
            return `${i === 0 ? 'M' : 'L'} ${sx(v)} ${sy(f(v))}`
          }).join(' ')}
          fill="none"
          stroke="var(--line)"
          strokeWidth="2"
        />
        {path.map((v, i) => (
          <circle key={i} cx={sx(v)} cy={sy(f(v))} r={i === p.i ? 5 : 3} fill={i === p.i ? 'var(--accent)' : 'var(--cs)'} opacity={i === p.i ? 1 : 0.6} />
        ))}
        <text x={sx(3)} y={sy(f(3)) + 22} textAnchor="middle" style={{ font: '10px var(--sans)', fill: 'var(--ink-3)' }}>minimum x=3</text>
      </svg>
      <Controls p={p} readout={`step ${p.i}: x = ${x.toFixed(3)}, f(x) = ${f(x).toFixed(3)}`}>
        <label className="field">
          learning rate = {lr.toFixed(2)}
          <input type="range" min="0.01" max="0.95" step="0.01" value={lr} onChange={(e) => { setLr(+e.target.value); p.reset() }} />
        </label>
        <label className="field">
          start x = {start.toFixed(1)}
          <input type="range" min="-4" max="9" step="0.5" value={start} onChange={(e) => { setStart(+e.target.value); p.reset() }} />
        </label>
      </Controls>
      <p className="tiny muted">
        Update rule x ← x − η·f′(x) with f(x) = (x−3)² + 1, so f′(x) = 2(x−3). Push η above 1 and the steps diverge — that is
        the exam's favourite setting.
      </p>
    </div>
  )
}
