import React from 'react'
import { BooleanLab, NumberLab, SubnetLab, ScheduleLab, JoinLab, GrowthLab, RegressionLab, KMeansLab, BayesLab, MatrixLab } from '../components/labs.jsx'

const LABS = [
  ['Boolean', BooleanLab],
  ['Numbers', NumberLab],
  ['Subnets', SubnetLab],
  ['Scheduling', ScheduleLab],
  ['Joins', JoinLab],
  ['Complexity', GrowthLab],
  ['Regression', RegressionLab],
  ['k-means', KMeansLab],
  ['Bayes', BayesLab],
  ['Matrices', MatrixLab],
]

export default function Labs() {
  const [sel, setSel] = React.useState(0)
  const Comp = LABS[sel][1]
  return (
    <>
      <h1>Interactive labs</h1>
      <p className="lede">
        Ten sandboxes, one per computational idea. Change an input and the result recomputes immediately —
        the fastest way to build intuition for a formula is to break it.
      </p>
      <div className="tabs" role="tablist" aria-label="Lab">
        {LABS.map(([n], i) => (
          <button key={n} role="tab" aria-selected={sel === i} onClick={() => setSel(i)}>
            {n}
          </button>
        ))}
      </div>
      <Comp />
      <p className="small muted">
        Every lab runs entirely in your browser. Nothing is sent anywhere, and there is no server behind
        this site.
      </p>
    </>
  )
}
