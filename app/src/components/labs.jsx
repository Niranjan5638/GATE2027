import React from 'react'

/* A lab is a small sandbox: the reader changes inputs and the result updates.
   Each lab is deterministic and computed in the browser — no network calls. */

function LabShell({ title, topic, children, note }) {
  return (
    <section className="card" style={{ marginBottom: 'var(--sp-5)' }}>
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      <p className="small muted" style={{ marginTop: 0 }}>{topic}</p>
      {children}
      {note && <p className="readout" style={{ marginTop: 'var(--sp-3)' }}>{note}</p>}
    </section>
  )
}

/* 1. Boolean truth table ------------------------------------------------ */
export function BooleanLab() {
  const [expr, setExpr] = React.useState('(A & B) | (!A & C)')
  const vars = ['A', 'B', 'C']
  const evalExpr = (e, env) => {
    let s = e.replace(/&/g, '&&').replace(/\|/g, '||').replace(/!/g, '!').replace(/\^/g, '!==')
    vars.forEach((v) => {
      s = s.replace(new RegExp(`\\b${v}\\b`, 'g'), env[v] ? 'true' : 'false')
    })
    if (/[^truefals()!&| ]/.test(s)) return null
    try {
      // eslint-disable-next-line no-new-func
      return !!Function(`"use strict";return (${s})`)()
    } catch {
      return null
    }
  }
  const rows = []
  for (let i = 0; i < 8; i++) {
    const env = { A: !!(i & 4), B: !!(i & 2), C: !!(i & 1) }
    rows.push({ env, out: evalExpr(expr, env) })
  }
  const bad = rows.some((r) => r.out === null)
  return (
    <LabShell
      title="Boolean expression sandbox"
      topic="Digital Logic — build an expression, read its truth table and its minterms"
      note={
        bad
          ? 'That expression did not parse. Use A, B, C with & (and), | (or), ! (not), ^ (xor) and brackets.'
          : `Minterms where the output is 1: ${rows.map((r, i) => (r.out ? i : null)).filter((x) => x !== null).join(', ') || 'none'} (Σ notation, A is the most significant bit).`
      }
    >
      <label htmlFor="expr">Expression</label>
      <input id="expr" type="text" value={expr} onChange={(e) => setExpr(e.target.value)} style={{ width: '100%', marginTop: 4 }} />
      <div className="table-wrap" style={{ marginTop: 'var(--sp-3)' }}>
        <table className="table">
          <thead>
            <tr>
              {vars.map((v) => (
                <th key={v} className="num">{v}</th>
              ))}
              <th className="num">f</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {vars.map((v) => (
                  <td key={v} className="num">{r.env[v] ? 1 : 0}</td>
                ))}
                <td className="num">{r.out === null ? '—' : r.out ? 1 : 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </LabShell>
  )
}

/* 2. Number representation --------------------------------------------- */
export function NumberLab() {
  const [v, setV] = React.useState(45)
  const n = Math.max(-32768, Math.min(65535, v | 0))
  const u16 = (n + 65536) % 65536
  const bin = u16.toString(2).padStart(16, '0')
  const sign = bin[0] === '1' ? -1 : 1
  const exp = parseInt(bin.slice(1, 6), 2) - 15
  const mant = bin.slice(6)
  const half = sign * (1 + parseInt(mant, 2) / 1024) * Math.pow(2, exp)
  return (
    <LabShell
      title="Fixed and floating point"
      topic="Digital Logic — number representation and arithmetic"
      note={`Two's complement of ${n} in 16 bits: ${bin} · hexadecimal 0x${u16.toString(16).toUpperCase().padStart(4, '0')} · as IEEE-754 half precision the same bit pattern reads ${half.toPrecision(6)}.`}
    >
      <label htmlFor="num">Integer (16-bit range)</label>
      <input id="num" type="number" value={v} onChange={(e) => setV(+e.target.value)} style={{ width: '120px', marginLeft: 8 }} />
      <input type="range" min="-32768" max="65535" value={v} onChange={(e) => setV(+e.target.value)} style={{ marginTop: 8 }} />
      <div className="row" style={{ marginTop: 'var(--sp-3)', fontFamily: 'var(--mono)' }}>
        {bin.split('').map((b, i) => (
          <span key={i} className="pill" style={{ background: i === 0 ? 'var(--accent-soft)' : 'var(--line-2)' }}>{b}</span>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: 8 }}>
        sign {sign === -1 ? '1 (−)' : '0 (+)'} · exponent bits {bin.slice(1, 6)} → {exp} · mantissa {mant}
      </p>
    </LabShell>
  )
}

/* 3. Subnetting --------------------------------------------------------- */
export function SubnetLab() {
  const [ip, setIp] = React.useState('192.168.10.37')
  const [prefix, setPrefix] = React.useState(26)
  const parse = (s) => s.split('.').map((x) => parseInt(x, 10))
  const parts = parse(ip)
  const ok = parts.length === 4 && parts.every((p) => p >= 0 && p <= 255)
  let out = null
  if (ok) {
    const ipInt = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
    const net = (ipInt & mask) >>> 0
    const bcast = (net | (~mask >>> 0)) >>> 0
    const toStr = (x) => [x >>> 24, (x >>> 16) & 255, (x >>> 8) & 255, x & 255].join('.')
    const hosts = prefix >= 31 ? 0 : Math.pow(2, 32 - prefix) - 2
    out = { net: toStr(net), bcast: toStr(bcast), mask: toStr(mask), hosts }
  }
  return (
    <LabShell
      title="CIDR subnetting sandbox"
      topic="Computer Networks — IPv4, CIDR notation, address arithmetic"
      note={out ? `Network ${out.net}/${prefix} · mask ${out.mask} · broadcast ${out.bcast} · usable hosts ${out.hosts}` : 'Enter a valid IPv4 address.'}
    >
      <div className="row">
        <label htmlFor="ip">Address</label>
        <input id="ip" type="text" value={ip} onChange={(e) => setIp(e.target.value)} style={{ width: '160px' }} />
        <label htmlFor="pfx">Prefix /{prefix}</label>
        <input id="pfx" type="range" min="8" max="30" value={prefix} onChange={(e) => setPrefix(+e.target.value)} style={{ width: '200px' }} />
      </div>
    </LabShell>
  )
}

/* 4. CPU scheduling ----------------------------------------------------- */
export function ScheduleLab() {
  const [bursts, setBursts] = React.useState('6,8,7,3')
  const [quantum, setQuantum] = React.useState(4)
  const [policy, setPolicy] = React.useState('fcfs')
  const jobs = bursts
    .split(',')
    .map((x) => parseInt(x.trim(), 10))
    .filter((x) => !isNaN(x) && x > 0)
  let timeline = []
  if (jobs.length) {
    if (policy === 'fcfs' || policy === 'sjf') {
      const order = jobs.map((b, i) => ({ b, i })).sort((a, b) => (policy === 'sjf' ? a.b - b.b : a.i - b.i))
      let t = 0
      order.forEach((j) => {
        timeline.push({ job: j.i + 1, start: t, end: t + j.b })
        t += j.b
      })
    } else {
      const rem = jobs.map((b, i) => ({ b, i }))
      let t = 0
      let guard = 0
      while (rem.some((r) => r.b > 0) && guard++ < 200) {
        for (const r of rem) {
          if (r.b <= 0) continue
          const run = Math.min(quantum, r.b)
          timeline.push({ job: r.i + 1, start: t, end: t + run })
          t += run
          r.b -= run
        }
      }
    }
  }
  const end = timeline.length ? timeline[timeline.length - 1].end : 0
  const avgWait =
    timeline.length === 0
      ? 0
      : jobs.reduce((s, _, i) => {
          const last = [...timeline].reverse().find((x) => x.job === i + 1)
          const first = timeline.find((x) => x.job === i + 1)
          return s + (last.end - first.start - jobs[i])
        }, 0) / jobs.length
  return (
    <LabShell
      title="CPU scheduling sandbox"
      topic="Operating System — CPU scheduling, waiting time, Gantt charts"
      note={`Makespan ${end} · average waiting time ${avgWait.toFixed(2)} · utilisation ${end ? '100%' : '—'} (no idle time because all jobs arrive together)`}
    >
      <div className="row">
        <label htmlFor="b">Burst times</label>
        <input id="b" type="text" value={bursts} onChange={(e) => setBursts(e.target.value)} style={{ width: '160px' }} />
        <label htmlFor="pol">Policy</label>
        <select id="pol" value={policy} onChange={(e) => setPolicy(e.target.value)}>
          <option value="fcfs">FCFS</option>
          <option value="sjf">SJF (non-preemptive)</option>
          <option value="rr">Round robin</option>
        </select>
        {policy === 'rr' && (
          <>
            <label htmlFor="q">Quantum {quantum}</label>
            <input id="q" type="range" min="1" max="8" value={quantum} onChange={(e) => setQuantum(+e.target.value)} style={{ width: '120px' }} />
          </>
        )}
      </div>
      <div className="row" style={{ marginTop: 'var(--sp-3)', alignItems: 'stretch' }}>
        {timeline.map((s, i) => (
          <div key={i} className="pill" style={{ background: `hsl(${(s.job * 57) % 360} 60% 88%)`, color: '#111', padding: '0.4em 0.7em' }}>
            P{s.job} · {s.start}–{s.end}
          </div>
        ))}
      </div>
    </LabShell>
  )
}

/* 5. Relational algebra join ------------------------------------------- */
export function JoinLab() {
  const [cond, setCond] = React.useState('S.dept = D.dname')
  const S = [
    { id: 1, name: 'Asha', dept: 'CSE' },
    { id: 2, name: 'Bilal', dept: 'ECE' },
    { id: 3, name: 'Chitra', dept: 'CSE' },
  ]
  const D = [
    { dname: 'CSE', hod: 'Rao' },
    { dname: 'MECH', hod: 'Iyer' },
    { dname: 'ECE', hod: 'Khan' },
  ]
  const m = cond.match(/\s*([SD])\.(\w+)\s*=\s*([SD])\.(\w+)\s*/)
  let rows = []
  let error = null
  if (!m) error = 'Use a condition of the form S.attr = D.attr, for example S.dept = D.dname'
  else {
    const [, t1, a1, t2, a2] = m
    const L = t1 === 'S' ? S : D
    const R = t2 === 'S' ? S : D
    L.forEach((l) =>
      R.forEach((r) => {
        if (String(l[a1]) === String(r[a2])) rows.push({ l, r, t1, t2 })
      })
    )
  }
  return (
    <LabShell
      title="Relational join sandbox"
      topic="Databases — relational algebra, equi-join, condition evaluation"
      note={error || `θ-join on ${cond} produces ${rows.length} tuples from ${S.length} × ${D.length} = ${S.length * D.length} candidate pairs.`}
    >
      <label htmlFor="cond">Join condition</label>
      <input id="cond" type="text" value={cond} onChange={(e) => setCond(e.target.value)} style={{ width: '260px', marginLeft: 8 }} />
      <div className="grid two" style={{ marginTop: 'var(--sp-3)' }}>
        <div>
          <h4 style={{ fontFamily: 'var(--sans)', fontSize: '0.85rem' }}>S (student)</h4>
          <table className="table">
            <thead><tr><th>id</th><th>name</th><th>dept</th></tr></thead>
            <tbody>{S.map((r) => <tr key={r.id}><td>{r.id}</td><td>{r.name}</td><td>{r.dept}</td></tr>)}</tbody>
          </table>
        </div>
        <div>
          <h4 style={{ fontFamily: 'var(--sans)', fontSize: '0.85rem' }}>D (department)</h4>
          <table className="table">
            <thead><tr><th>dname</th><th>hod</th></tr></thead>
            <tbody>{D.map((r) => <tr key={r.dname}><td>{r.dname}</td><td>{r.hod}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
      {!error && (
        <div className="table-wrap" style={{ marginTop: 'var(--sp-3)' }}>
          <table className="table">
            <thead><tr><th>S.id</th><th>S.name</th><th>S.dept</th><th>D.dname</th><th>D.hod</th></tr></thead>
            <tbody>
              {rows.map((x, i) => (
                <tr key={i}><td>{x.l.id}</td><td>{x.l.name}</td><td>{x.l.dept}</td><td>{x.r.dname}</td><td>{x.r.hod}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </LabShell>
  )
}

/* 6. Growth of running time ------------------------------------------- */
export function GrowthLab() {
  const [n, setN] = React.useState(32)
  const fns = [
    ['log₂ n', Math.log2(n)],
    ['n', n],
    ['n log₂ n', n * Math.log2(n)],
    ['n²', n * n],
    ['n³', n ** 3],
    ['2ⁿ', Math.pow(2, n)],
  ]
  const max = Math.max(...fns.map((f) => f[1]))
  return (
    <LabShell
      title="Complexity growth sandbox"
      topic="Algorithms — asymptotic growth, why n = 32 already separates the classes"
      note={`At n = ${n}: ${fns.map(([k, v]) => `${k} = ${v > 1e6 ? v.toExponential(2) : Math.round(v).toLocaleString('en-IN')}`).join(' · ')}`}
    >
      <label htmlFor="n">n = {n}</label>
      <input id="n" type="range" min="1" max="64" value={n} onChange={(e) => setN(+e.target.value)} />
      <div style={{ marginTop: 'var(--sp-3)' }}>
        {fns.map(([k, v]) => (
          <div key={k} className="row" style={{ marginBottom: 4 }}>
            <span style={{ width: '90px', fontFamily: 'var(--mono)', fontSize: '0.85rem' }}>{k}</span>
            <span style={{ flex: 1, background: 'var(--line-2)', borderRadius: 4, height: 14 }}>
              <span style={{ display: 'block', width: `${Math.max(2, (v / max) * 100)}%`, background: 'var(--cs)', height: 14, borderRadius: 4 }} />
            </span>
            <span className="small muted" style={{ width: '110px', textAlign: 'right' }}>
              {v > 1e6 ? v.toExponential(2) : Math.round(v).toLocaleString('en-IN')}
            </span>
          </div>
        ))}
      </div>
    </LabShell>
  )
}

/* 7. Linear regression ------------------------------------------------- */
export function RegressionLab() {
  const [pts, setPts] = React.useState([[1, 2], [2, 3], [3, 5], [4, 4], [5, 6]])
  const n = pts.length
  const mx = pts.reduce((s, p) => s + p[0], 0) / n
  const my = pts.reduce((s, p) => s + p[1], 0) / n
  const sxy = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0)
  const sxx = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0)
  const slope = sxx ? sxy / sxx : 0
  const intercept = my - slope * mx
  const ssTot = pts.reduce((s, p) => s + (p[1] - my) ** 2, 0)
  const ssRes = pts.reduce((s, p) => s + (p[1] - (intercept + slope * p[0])) ** 2, 0)
  const r2 = ssTot ? 1 - ssRes / ssTot : 1
  const bump = (i, dy) => setPts((old) => old.map((p, k) => (k === i ? [p[0], Math.max(0, p[1] + dy)] : p)))
  const W = 560, H = 300, sc = 40
  return (
    <LabShell
      title="Least squares regression sandbox"
      topic="Supervised Learning — simple linear regression, residuals, R²"
      note={`ŷ = ${intercept.toFixed(3)} + ${slope.toFixed(3)}·x · R² = ${r2.toFixed(4)} · mean of x = ${mx.toFixed(2)}, mean of y = ${my.toFixed(2)}`}
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Scatter plot with fitted line" style={{ background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 8 }}>
        <title>Points and least squares fit</title>
        <line className="axis" x1={sc} y1={H - sc} x2={W - sc} y2={H - sc} />
        <line className="axis" x1={sc} y1={sc} x2={sc} y2={H - sc} />
        {pts.map((p, i) => (
          <circle key={i} cx={sc + p[0] * 60} cy={H - sc - p[1] * 25} r="6" fill="var(--cs)" />
        ))}
        <line
          x1={sc + Math.min(...pts.map((p) => p[0])) * 60}
          y1={H - sc - (intercept + slope * Math.min(...pts.map((p) => p[0]))) * 25}
          x2={sc + Math.max(...pts.map((p) => p[0])) * 60}
          y2={H - sc - (intercept + slope * Math.max(...pts.map((p) => p[0]))) * 25}
          stroke="var(--accent)"
          strokeWidth="2.5"
        />
      </svg>
      <div className="row" style={{ marginTop: 'var(--sp-2)' }}>
        {pts.map((p, i) => (
          <span key={i} className="pill">
            ({p[0]}, {p[1]})
            <button className="btn" style={{ padding: '0 6px', marginLeft: 4 }} onClick={() => bump(i, 1)} aria-label={`raise point ${i + 1}`}>+</button>
            <button className="btn" style={{ padding: '0 6px' }} onClick={() => bump(i, -1)} aria-label={`lower point ${i + 1}`}>−</button>
          </span>
        ))}
      </div>
    </LabShell>
  )
}

/* 8. k-means ----------------------------------------------------------- */
export function KMeansLab() {
  const base = [[1, 1], [1.5, 2], [3, 3], [5, 5], [3.5, 4.5], [6, 6.5], [2, 1.5], [5.5, 4.5]]
  const [k, setK] = React.useState(2)
  const [iter, setIter] = React.useState(0)
  const pts = base
  const res = React.useMemo(() => {
    let cents = pts.slice(0, k).map((p) => [...p])
    let assign = pts.map(() => 0)
    for (let it = 0; it < iter; it++) {
      assign = pts.map((p) => {
        let best = 0
        let bd = Infinity
        cents.forEach((c, ci) => {
          const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2
          if (d < bd) {
            bd = d
            best = ci
          }
        })
        return best
      })
      cents = cents.map((c, ci) => {
        const own = pts.filter((_, i) => assign[i] === ci)
        if (!own.length) return c
        return [own.reduce((s, p) => s + p[0], 0) / own.length, own.reduce((s, p) => s + p[1], 0) / own.length]
      })
    }
    return { cents, assign }
  }, [k, iter, pts])
  const W = 420, H = 320
  const sx = (x) => 30 + x * 55
  const sy = (y) => H - 30 - y * 38
  return (
    <LabShell
      title="k-means sandbox"
      topic="Unsupervised Learning — clustering, centroids, iterations"
      note={`k = ${k}, ${iter} update${iter === 1 ? '' : 's'} · centroids: ${res.cents.map((c) => `(${c[0].toFixed(2)}, ${c[1].toFixed(2)})`).join(' ')}`}
    >
      <div className="row">
        <label htmlFor="k">clusters k = {k}</label>
        <input id="k" type="range" min="2" max="4" value={k} onChange={(e) => { setK(+e.target.value); setIter(0) }} style={{ width: '140px' }} />
        <button className="btn" onClick={() => setIter((i) => i + 1)}>Run one update</button>
        <button className="btn" onClick={() => setIter(0)}>Reset</button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="k-means clustering" style={{ background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 8, marginTop: 'var(--sp-2)' }}>
        <title>Points coloured by cluster with centroids</title>
        <line className="axis" x1={20} y1={H - 20} x2={W - 20} y2={H - 20} />
        <line className="axis" x1={20} y1={20} x2={20} y2={H - 20} />
        {pts.map((p, i) => (
          <circle key={i} cx={sx(p[0])} cy={sy(p[1])} r="7" fill={`hsl(${res.assign[i] * 90 + 210} 65% 55%)`} />
        ))}
        {res.cents.map((c, i) => (
          <g key={i}>
            <rect x={sx(c[0]) - 8} y={sy(c[1]) - 8} width="16" height="16" fill={`hsl(${i * 90 + 210} 65% 35%)`} stroke="#fff" strokeWidth="2" />
          </g>
        ))}
      </svg>
    </LabShell>
  )
}

/* 9. Bayes ------------------------------------------------------------- */
export function BayesLab() {
  const [prev, setPrev] = React.useState(1)
  const [sens, setSens] = React.useState(99)
  const [spec, setSpec] = React.useState(95)
  const p = prev / 100, s = sens / 100, c = spec / 100
  const num = s * p
  const post = num / (num + (1 - c) * (1 - p))
  return (
    <LabShell
      title="Bayes sandbox"
      topic="Probability and Statistics — prior, likelihood, posterior"
      note={`P(disease | positive) = (${s} × ${p}) / (${s} × ${p} + ${(1 - c).toFixed(2)} × ${(1 - p).toFixed(2)}) = ${(post * 100).toFixed(2)}% — note how a low prevalence keeps the posterior low even with a very sensitive test.`}
    >
      <div className="grid three">
        <label>
          Prevalence {prev}%
          <input type="range" min="1" max="50" value={prev} onChange={(e) => setPrev(+e.target.value)} />
        </label>
        <label>
          Sensitivity {sens}%
          <input type="range" min="50" max="100" value={sens} onChange={(e) => setSens(+e.target.value)} />
        </label>
        <label>
          Specificity {spec}%
          <input type="range" min="50" max="100" value={spec} onChange={(e) => setSpec(+e.target.value)} />
        </label>
      </div>
    </LabShell>
  )
}

/* 10. Matrix ----------------------------------------------------------- */
export function MatrixLab() {
  const [m, setM] = React.useState([[2, 1], [1, 3]])
  const [[a, b], [c, d]] = m
  const det = a * d - b * c
  const tr = a + d
  const disc = tr * tr - 4 * det
  const l1 = (tr + Math.sqrt(Math.max(0, disc))) / 2
  const l2 = (tr - Math.sqrt(Math.max(0, disc))) / 2
  const set = (i, j, v) => setM((old) => old.map((r, ri) => r.map((x, ci) => (ri === i && ci === j ? v : x))))
  return (
    <LabShell
      title="2×2 matrix sandbox"
      topic="Linear Algebra — determinant, trace, eigenvalues"
      note={`det = ${det} · trace = ${tr} · eigenvalues ${disc >= 0 ? `${l1.toFixed(3)} and ${l2.toFixed(3)}` : `complex, real part ${(tr / 2).toFixed(3)}`} · ${det === 0 ? 'singular: no inverse' : `inverse exists, det ≠ 0`}`}
    >
      <div className="row">
        {[0, 1].map((i) =>
          [0, 1].map((j) => (
            <input
              key={`${i}${j}`}
              type="number"
              value={m[i][j]}
              onChange={(e) => set(i, j, +e.target.value)}
              style={{ width: '72px' }}
              aria-label={`row ${i + 1} column ${j + 1}`}
            />
          ))
        )}
      </div>
    </LabShell>
  )
}
