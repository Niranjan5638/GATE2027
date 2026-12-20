import React, { useMemo, useState } from 'react'
import { M } from '../Math.jsx'

/* ------------------------------------------------------- number systems -- */

export function NumRepLab() {
  const [dec, setDec] = useState(13)
  const [bits, setBits] = useState(8)
  const n = Math.max(-Math.pow(2, bits - 1), Math.min(Math.pow(2, bits - 1) - 1, dec))
  const twos = ((n % 2 ** bits) + 2 ** bits) % 2 ** bits
  const bin = twos.toString(2).padStart(bits, '0')
  const hex = twos.toString(16).toUpperCase().padStart(bits / 4, '0')
  const fval = 6.25
  const buf = new ArrayBuffer(8)
  new DataView(buf).setFloat64(0, fval)
  const dv = new DataView(buf)
  const hi = dv.getUint32(0)
  const lo = dv.getUint32(4)
  const fbits = (hi.toString(2).padStart(32, '0') + lo.toString(2).padStart(32, '0'))
  const sign = fbits[0]
  const exp = fbits.slice(1, 12)
  const frac = fbits.slice(12)

  return (
    <div>
      <div className="sim-controls">
        <label className="field">
          decimal
          <input type="number" value={dec} onChange={(e) => setDec(parseInt(e.target.value || '0', 10))} style={{ width: 110 }} />
        </label>
        <label className="field">
          width
          <select value={bits} onChange={(e) => setBits(+e.target.value)}>
            {[4, 8, 16, 32].map((b) => (
              <option key={b} value={b}>{b} bits</option>
            ))}
          </select>
        </label>
      </div>
      <table className="data" style={{ marginTop: 'var(--s3)' }}>
        <tbody>
          <tr>
            <th>two's complement ({bits}-bit)</th>
            <td style={{ fontFamily: 'var(--mono)' }}>{bin}</td>
          </tr>
          <tr>
            <th>hex</th>
            <td style={{ fontFamily: 'var(--mono)' }}>0x{hex}</td>
          </tr>
          <tr>
            <th>range check</th>
            <td>
              {dec !== n ? `clamped to ${n} (range ${-Math.pow(2, bits - 1)} … ${Math.pow(2, bits - 1) - 1})` : 'in range'}
            </td>
          </tr>
          <tr>
            <th>IEEE 754 double for 6.25</th>
            <td style={{ fontFamily: 'var(--mono)', fontSize: '.78rem', wordBreak: 'break-all' }}>
              {sign} | {exp} | {frac}
            </td>
          </tr>
        </tbody>
      </table>
      <p className="tiny muted">Sign {sign}, biased exponent {parseInt(exp, 2)} (unbiased {parseInt(exp, 2) - 1023}), so the value is 1.fraction × 2^(unbiased).</p>
    </div>
  )
}

/* ------------------------------------------------------------ subnetting -- */

export function SubnetLab() {
  const [ip, setIp] = useState('192.168.10.37')
  const [prefix, setPrefix] = useState(26)
  const parsed = ip.split('.').map((x) => parseInt(x, 10))
  const ok = parsed.length === 4 && parsed.every((x) => Number.isInteger(x) && x >= 0 && x <= 255)
  const ipNum = ok ? parsed.reduce((a, b) => a * 256 + b, 0) : 0
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
  const net = (ipNum & mask) >>> 0
  const bcast = (net | (~mask >>> 0)) >>> 0
  const fmt = (v) => [24, 16, 8, 0].map((s) => (v >>> s) & 255).join('.')
  const hosts = prefix >= 31 ? 0 : Math.pow(2, 32 - prefix) - 2

  return (
    <div>
      <div className="sim-controls">
        <label className="field">
          IPv4 address
          <input type="text" value={ip} onChange={(e) => setIp(e.target.value)} style={{ width: 150 }} />
        </label>
        <label className="field">
          prefix /{prefix}
          <input type="range" min="8" max="30" value={prefix} onChange={(e) => setPrefix(+e.target.value)} />
        </label>
      </div>
      {ok ? (
        <table className="data" style={{ marginTop: 'var(--s3)' }}>
          <tbody>
            <tr><th>mask</th><td style={{ fontFamily: 'var(--mono)' }}>{fmt(mask)}</td></tr>
            <tr><th>network</th><td style={{ fontFamily: 'var(--mono)' }}>{fmt(net)}/{prefix}</td></tr>
            <tr><th>broadcast</th><td style={{ fontFamily: 'var(--mono)' }}>{fmt(bcast)}</td></tr>
            <tr><th>usable hosts</th><td style={{ fontFamily: 'var(--mono)' }}>{hosts}</td></tr>
            <tr><th>address range</th><td style={{ fontFamily: 'var(--mono)' }}>{fmt(net + 1)} – {fmt(bcast - 1)}</td></tr>
          </tbody>
        </table>
      ) : (
        <p className="small" style={{ color: 'var(--bad)' }}>Enter four octets between 0 and 255.</p>
      )}
      <p className="tiny muted">Block size = 2^(32 − prefix) = {Math.pow(2, 32 - prefix)} addresses; usable = block − 2.</p>
    </div>
  )
}

/* -------------------------------------------------------------- big-O -- */

const FNS = {
  'log n': (n) => Math.log2(n),
  n: (n) => n,
  'n log n': (n) => n * Math.log2(n),
  'n²': (n) => n * n,
  'n³': (n) => n ** 3,
  '2ⁿ': (n) => Math.pow(2, n),
}

export function BigOLab() {
  const [pick, setPick] = useState(['n', 'n log n', 'n²'])
  const [maxN, setMaxN] = useState(32)
  const colours = ['var(--cs)', 'var(--accent)', 'var(--da)']
  const data = useMemo(() => {
    const ns = Array.from({ length: maxN }, (_, i) => i + 1)
    return pick.map((k) => ({ k, pts: ns.map((n) => ({ n, v: FNS[k](n) })) }))
  }, [pick, maxN])
  const vmax = Math.max(...data.flatMap((d) => d.pts.map((p) => p.v)))
  const X = (n) => 40 + ((n - 1) / (maxN - 1)) * 440
  const Y = (v) => 180 - (v / vmax) * 150

  return (
    <div>
      <div className="sim-controls">
        <label className="field">
          n up to {maxN}
          <input type="range" min="8" max="64" value={maxN} onChange={(e) => setMaxN(+e.target.value)} />
        </label>
        {Object.keys(FNS).map((k) => (
          <label key={k} className="tiny" style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <input
              type="checkbox"
              checked={pick.includes(k)}
              onChange={() => setPick((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k].slice(-3)))}
            />
            {k}
          </label>
        ))}
      </div>
      <svg viewBox="0 0 500 200" role="img" aria-label="Growth rates compared">
        <line x1="40" y1="180" x2="490" y2="180" stroke="var(--line)" />
        <line x1="40" y1="20" x2="40" y2="180" stroke="var(--line)" />
        {data.map((d, i) => (
          <polyline key={d.k} points={d.pts.map((p) => `${X(p.n)},${Y(p.v)}`).join(' ')} fill="none" stroke={colours[i % 3]} strokeWidth="2" />
        ))}
        {data.map((d, i) => (
          <text key={`t-${d.k}`} x={46} y={30 + i * 14} style={{ font: '11px var(--sans)', fill: colours[i % 3] }}>
            {d.k}
          </text>
        ))}
        <text x="470" y="196" style={{ font: '10px var(--sans)', fill: 'var(--ink-3)' }}>n</text>
      </svg>
      <table className="data">
        <thead>
          <tr><th>n</th>{data.map((d) => <th key={d.k}>{d.k}</th>)}</tr>
        </thead>
        <tbody>
          {[8, 16, 32].filter((n) => n <= maxN).map((n) => (
            <tr key={n}>
              <td>{n}</td>
              {data.map((d) => <td key={d.k} style={{ fontFamily: 'var(--mono)' }}>{Math.round(FNS[d.k](n)).toLocaleString('en-IN')}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* --------------------------------------------------------------- Bayes -- */

export function BayesLab() {
  const [prior, setPrior] = useState(0.01)
  const [sens, setSens] = useState(0.95)
  const [spec, setSpec] = useState(0.95)
  const post = (prior * sens) / (prior * sens + (1 - prior) * (1 - spec))
  const px = (v) => `${(100 * v).toFixed(2)}%`

  return (
    <div>
      <div className="sim-controls">
        <label className="field">prior P(D) = {px(prior)}
          <input type="range" min="0.001" max="0.5" step="0.001" value={prior} onChange={(e) => setPrior(+e.target.value)} />
        </label>
        <label className="field">sensitivity P(+|D) = {px(sens)}
          <input type="range" min="0.5" max="1" step="0.01" value={sens} onChange={(e) => setSens(+e.target.value)} />
        </label>
        <label className="field">specificity P(−|¬D) = {px(spec)}
          <input type="range" min="0.5" max="1" step="0.01" value={spec} onChange={(e) => setSpec(+e.target.value)} />
        </label>
      </div>
      <div className="formula-card" style={{ marginTop: 'var(--s3)' }}>
        <div className="fbody">
          <M tex={`P(D \\mid +) = \\frac{P(+ \\mid D)P(D)}{P(+ \\mid D)P(D) + P(+ \\mid \\neg D)P(\\neg D)} = \\frac{${(prior * sens).toFixed(5)}}{${(prior * sens).toFixed(5)} + ${((1 - prior) * (1 - spec)).toFixed(5)}} = ${post.toFixed(4)}`} display />
        </div>
      </div>
      <p className="small">
        With these settings a positive test means a <strong>{(100 * post).toFixed(1)}%</strong> chance of the condition. The
        false-positive mass {(100 * (1 - prior) * (1 - spec)).toFixed(4)} is what the exam hides when it prints only the accuracy.
      </p>
    </div>
  )
}

/* ---------------------------------------------------------- regression -- */

export function RegressionLab() {
  const [pts, setPts] = useState([[1, 2], [2, 3], [3, 5], [4, 4], [5, 6]])
  const [edit, setEdit] = useState(0)
  const { slope, intercept, r2 } = useMemo(() => {
    const n = pts.length
    const sx = pts.reduce((a, p) => a + p[0], 0)
    const sy = pts.reduce((a, p) => a + p[1], 0)
    const sxy = pts.reduce((a, p) => a + p[0] * p[1], 0)
    const sxx = pts.reduce((a, p) => a + p[0] * p[0], 0)
    const syy = pts.reduce((a, p) => a + p[1] * p[1], 0)
    const m = (n * sxy - sx * sy) / (n * sxx - sx * sx)
    const b = (sy - m * sx) / n
    const ssTot = syy - (sy * sy) / n
    const ssRes = pts.reduce((a, p) => a + (p[1] - (m * p[0] + b)) ** 2, 0)
    return { slope: m, intercept: b, r2: ssTot === 0 ? 1 : 1 - ssRes / ssTot }
  }, [pts])

  const X = (v) => 30 + (v / 8) * 420
  const Y = (v) => 180 - (v / 10) * 150

  return (
    <div>
      <svg viewBox="0 0 480 200" role="img" aria-label="Least squares line through points">
        <line x1="30" y1="180" x2="460" y2="180" stroke="var(--line)" />
        <line x1="30" y1="20" x2="30" y2="180" stroke="var(--line)" />
        <line x1={X(0)} y1={Y(intercept)} x2={X(8)} y2={Y(slope * 8 + intercept)} stroke="var(--accent)" strokeWidth="2" />
        {pts.map((p, i) => (
          <g key={i}>
            <line x1={X(p[0])} y1={Y(p[1])} x2={X(p[0])} y2={Y(slope * p[0] + intercept)} stroke="var(--bad)" strokeDasharray="3 3" strokeWidth="1" />
            <circle cx={X(p[0])} cy={Y(p[1])} r={i === edit ? 6 : 4} fill={i === edit ? 'var(--da)' : 'var(--cs)'} />
          </g>
        ))}
      </svg>
      <div className="sim-controls">
        <label className="field">
          point
          <select value={edit} onChange={(e) => setEdit(+e.target.value)}>
            {pts.map((p, i) => (
              <option key={i} value={i}>P{i + 1} ({p[0]}, {p[1]})</option>
            ))}
          </select>
        </label>
        <label className="field">
          y
          <input type="range" min="0" max="10" step="0.5" value={pts[edit][1]} onChange={(e) => setPts((ps) => ps.map((p, i) => (i === edit ? [p[0], +e.target.value] : p)))} />
        </label>
        <span className="sim-readout">ŷ = {slope.toFixed(3)}x + {intercept.toFixed(3)} · R² = {r2.toFixed(3)}</span>
      </div>
      <p className="tiny muted">Drag a point's y and watch the least-squares line chase it; the residuals are the dashed drops.</p>
    </div>
  )
}

/* -------------------------------------------------------------- k-means -- */

const KPTS = [[1, 1], [1.5, 2], [3, 3], [3.5, 4], [5, 5], [5.5, 6], [7, 7], [7.5, 6]]

export function KMeansLab() {
  const [k, setK] = useState(2)
  const [iter, setIter] = useState(0)
  const state = useMemo(() => {
    let centroids = KPTS.slice(0, k).map((p) => [...p])
    let assign = Array(KPTS.length).fill(0)
    const history = []
    for (let it = 0; it < 6; it++) {
      assign = KPTS.map((p) => {
        let best = 0
        let bd = Infinity
        centroids.forEach((c, ci) => {
          const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2
          if (d < bd) {
            bd = d
            best = ci
          }
        })
        return best
      })
      const next = centroids.map((c, ci) => {
        const members = KPTS.filter((_, i) => assign[i] === ci)
        if (!members.length) return c
        return [members.reduce((a, p) => a + p[0], 0) / members.length, members.reduce((a, p) => a + p[1], 0) / members.length]
      })
      history.push({ assign: [...assign], centroids: centroids.map((c) => [...c]), next: next.map((c) => [...c]) })
      centroids = next
    }
    return history
  }, [k])

  const cur = state[Math.min(iter, state.length - 1)]
  const cols = ['var(--cs)', 'var(--accent)', 'var(--da)', 'var(--bad)']
  const X = (v) => 30 + (v / 9) * 420
  const Y = (v) => 190 - (v / 9) * 160

  return (
    <div>
      <svg viewBox="0 0 480 210" role="img" aria-label="k-means iterations">
        <line x1="30" y1="190" x2="460" y2="190" stroke="var(--line)" />
        <line x1="30" y1="20" x2="30" y2="190" stroke="var(--line)" />
        {KPTS.map((p, i) => (
          <circle key={i} cx={X(p[0])} cy={Y(p[1])} r="4.5" fill={cols[cur.assign[i] % 4]} />
        ))}
        {cur.centroids.map((c, i) => (
          <g key={i}>
            <rect x={X(c[0]) - 6} y={Y(c[1]) - 6} width="12" height="12" fill="none" stroke={cols[i % 4]} strokeWidth="2.4" transform={`rotate(45 ${X(c[0])} ${Y(c[1])})`} />
          </g>
        ))}
      </svg>
      <div className="sim-controls">
        <button type="button" className="btn small" onClick={() => setIter((v) => Math.min(state.length - 1, v + 1))} disabled={iter >= state.length - 1}>
          Step ▶
        </button>
        <button type="button" className="btn small" onClick={() => setIter(0)}>Reset</button>
        <label className="field">
          k = {k}
          <input type="range" min="2" max="4" value={k} onChange={(e) => { setK(+e.target.value); setIter(0) }} />
        </label>
        <span className="sim-readout">iteration {iter + 1} of {state.length} · squares = current centroids</span>
      </div>
      <p className="tiny muted">Each step assigns every point to its nearest centroid (colour), then moves each centroid to the mean of its members.</p>
    </div>
  )
}

/* ---------------------------------------------------------------- matrix -- */

export function MatrixLab() {
  const [m, setM] = useState([[2, 1], [1, 3]])
  const det = m[0][0] * m[1][1] - m[0][1] * m[1][0]
  const tr = m[0][0] + m[1][1]
  const disc = tr * tr - 4 * det
  const eig = disc >= 0 ? [(tr + Math.sqrt(disc)) / 2, (tr - Math.sqrt(disc)) / 2] : null
  const rank = det !== 0 ? 2 : m.some((r) => r.some((v) => v !== 0)) ? 1 : 0

  const set = (i, j, v) => setM((old) => old.map((r, ri) => r.map((c, ci) => (ri === i && ci === j ? v : c))))

  return (
    <div>
      <div className="row">
        <table className="data" style={{ width: 'auto' }}>
          <tbody>
            {m.map((row, i) => (
              <tr key={i}>
                {row.map((v, j) => (
                  <td key={j}>
                    <input type="number" value={v} onChange={(e) => set(i, j, +e.target.value)} style={{ width: 70 }} aria-label={`a${i + 1}${j + 1}`} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="card" style={{ flex: 1, minWidth: 220 }}>
          <div className="small">det A = <strong>{det}</strong></div>
          <div className="small">trace = {tr}, rank = {rank}, nullity = {2 - rank}</div>
          <div className="small">
            eigenvalues: {eig ? `${eig[0].toFixed(3)}, ${eig[1].toFixed(3)}` : 'complex pair (λ = ' + (tr / 2).toFixed(2) + ' ± ' + (Math.sqrt(-disc) / 2).toFixed(2) + 'i)'}
          </div>
          <div className="small muted" style={{ marginTop: 6 }}>
            λ² − (trace)λ + (det) = 0
          </div>
        </div>
      </div>
      <p className="tiny muted">det = 0 means the columns are dependent: rank drops and the system Ax = b has either no solution or infinitely many.</p>
    </div>
  )
}

/* ---------------------------------------------------------------- normal -- */

export function NormalLab() {
  const [z, setZ] = useState(1)
  const erf = (x) => {
    const t = 1 / (1 + 0.3275911 * Math.abs(x))
    const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
    return x >= 0 ? y : -y
  }
  const phi = (x) => 0.5 * (1 + erf(x / Math.SQRT2))
  const dens = (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI)
  const X = (v) => 40 + ((v + 4) / 8) * 420
  const Y = (v) => 170 - v * 260

  return (
    <div>
      <svg viewBox="0 0 500 190" role="img" aria-label="Standard normal density with shaded left tail">
        <path
          d={Array.from({ length: 161 }, (_, i) => {
            const v = -4 + (i * 8) / 160
            return `${i === 0 ? 'M' : 'L'} ${X(v)} ${Y(dens(v))}`
          }).join(' ')}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
        />
        <path
          d={
            Array.from({ length: 161 }, (_, i) => {
              const v = -4 + (i * 8) / 160
              if (v > z) return ''
              return `${i === 0 ? 'M' : 'L'} ${X(v)} ${Y(dens(v))}`
            }).filter(Boolean).join(' ') + ` L ${X(z)} ${Y(0)} L ${X(-4)} ${Y(0)} Z`
          }
          fill="var(--cs-soft)"
          stroke="none"
        />
        <line x1="40" y1="170" x2="470" y2="170" stroke="var(--line)" />
        <line x1={X(z)} y1="20" x2={X(z)} y2="170" stroke="var(--cs)" strokeDasharray="4 3" />
        <text x={X(z) + 6} y="34" style={{ font: '11px var(--mono)', fill: 'var(--cs)' }}>z = {z.toFixed(2)}</text>
      </svg>
      <div className="sim-controls">
        <label className="field">
          z = {z.toFixed(2)}
          <input type="range" min="-4" max="4" step="0.01" value={z} onChange={(e) => setZ(+e.target.value)} />
        </label>
        <span className="sim-readout">Φ(z) = {phi(z).toFixed(4)} · P(Z &gt; z) = {(1 - phi(z)).toFixed(4)}</span>
      </div>
      <p className="tiny muted">Φ is the CDF; the shaded area is P(Z ≤ z). Φ(1.96) ≈ 0.975 is where the 95% interval comes from.</p>
    </div>
  )
}

/* ------------------------------------------------------------- scheduler -- */

export function SchedLab() {
  const [algo, setAlgo] = useState('fcfs')
  const [quantum, setQuantum] = useState(2)
  const procs = [
    { id: 'P1', arr: 0, burst: 5 },
    { id: 'P2', arr: 1, burst: 3 },
    { id: 'P3', arr: 2, burst: 1 },
    { id: 'P4', arr: 3, burst: 4 },
  ]
  const gantt = useMemo(() => {
    const ps = procs.map((p) => ({ ...p, rem: p.burst }))
    const out = []
    let t = 0
    let done = 0
    let guard = 0
    while (done < ps.length && guard++ < 200) {
      const ready = ps.filter((p) => p.arr <= t && p.rem > 0)
      if (!ready.length) {
        t++
        continue
      }
      let pick
      if (algo === 'fcfs') pick = ready.sort((a, b) => a.arr - b.arr)[0]
      else if (algo === 'sjf') pick = ready.sort((a, b) => a.rem - b.rem)[0]
      else pick = ready.sort((a, b) => a.arr - b.arr)[0]
      const slice = algo === 'rr' ? Math.min(quantum, pick.rem) : pick.rem
      out.push({ id: pick.id, start: t, end: t + slice })
      pick.rem -= slice
      t += slice
      if (pick.rem === 0) done++
    }
    return out
  }, [algo, quantum])

  const finish = {}
  gantt.forEach((g) => {
    finish[g.id] = g.end
  })
  const rows = procs.map((p) => {
    const ft = finish[p.id] ?? 0
    return { ...p, ft, tat: ft - p.arr, wait: ft - p.arr - p.burst }
  })
  const total = gantt.reduce((a, g) => a + (g.end - g.start), 0)
  const cols = { P1: 'var(--cs)', P2: 'var(--accent)', P3: 'var(--da)', P4: 'var(--bad)' }

  return (
    <div>
      <svg viewBox="0 0 500 70" role="img" aria-label="Gantt chart">
        {gantt.map((g, i) => (
          <g key={i}>
            <rect x={20 + (g.start / total) * 450} y={14} width={((g.end - g.start) / total) * 450} height={28} fill={cols[g.id]} opacity="0.85" stroke="var(--card)" />
            <text x={20 + ((g.start + g.end) / 2 / total) * 450} y={33} textAnchor="middle" style={{ font: '600 11px var(--sans)', fill: '#fff' }}>{g.id}</text>
            <text x={20 + (g.start / total) * 450} y={56} textAnchor="middle" style={{ font: '9px var(--mono)', fill: 'var(--ink-3)' }}>{g.start}</text>
          </g>
        ))}
        <text x={20 + 450} y={56} textAnchor="middle" style={{ font: '9px var(--mono)', fill: 'var(--ink-3)' }}>{total}</text>
      </svg>
      <div className="sim-controls">
        <label className="field">
          algorithm
          <select value={algo} onChange={(e) => setAlgo(e.target.value)}>
            <option value="fcfs">FCFS</option>
            <option value="sjf">SJF (non-preemptive)</option>
            <option value="rr">Round robin</option>
          </select>
        </label>
        {algo === 'rr' && (
          <label className="field">
            quantum = {quantum}
            <input type="range" min="1" max="5" value={quantum} onChange={(e) => setQuantum(+e.target.value)} />
          </label>
        )}
      </div>
      <table className="data">
        <thead>
          <tr><th>process</th><th>arrival</th><th>burst</th><th>finish</th><th>turnaround</th><th>waiting</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.id}</td><td>{r.arr}</td><td>{r.burst}</td><td>{r.ft}</td><td>{r.tat}</td><td>{r.wait}</td>
            </tr>
          ))}
          <tr>
            <td colSpan="5"><strong>average waiting time</strong></td>
            <td><strong>{(rows.reduce((a, r) => a + r.wait, 0) / rows.length).toFixed(2)}</strong></td>
          </tr>
        </tbody>
      </table>
      <p className="tiny muted">Turnaround = finish − arrival; waiting = turnaround − burst. Round robin here assumes a single ready queue with arrival order.</p>
    </div>
  )
}

/** Registry: a topic's diagram names one of these. */
export const LABS = {
  numrep: NumRepLab,
  subnet: SubnetLab,
  bigo: BigOLab,
  bayes: BayesLab,
  regression: RegressionLab,
  kmeans: KMeansLab,
  matrix: MatrixLab,
  normal: NormalLab,
  sched: SchedLab,
}
