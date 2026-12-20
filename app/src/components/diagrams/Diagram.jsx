import React from 'react'
import ConceptMap from './ConceptMap.jsx'
import { SIMS } from '../sims/index.jsx'
import { LABS } from '../labs/index.jsx'

/**
 * Every diagram on the site is drawn in the browser — SVG or an interactive
 * component. No raster images are shipped.
 *
 * spec.kind:
 *   concept-map (default) — nodes/edges from the topic data, laid out in layers
 *   sim                   — a named simulation from SIMS, with play/pause/step
 *   lab                   — a named sandbox from LABS
 */
export default function Diagram({ spec }) {
  if (!spec) return null
  const kind = spec.kind || (spec.component && SIMS[spec.component] ? 'sim' : spec.component && LABS[spec.component] ? 'lab' : 'concept-map')

  if (kind === 'sim') {
    const Sim = SIMS[spec.component]
    if (!Sim) return <Fallback spec={spec} why={`unknown simulation "${spec.component}"`} />
    return (
      <figure className="diagram">
        <Sim params={spec.params || {}} />
        <figcaption>{spec.caption}</figcaption>
      </figure>
    )
  }

  if (kind === 'lab') {
    const Lab = LABS[spec.component]
    if (!Lab) return <Fallback spec={spec} why={`unknown lab "${spec.component}"`} />
    return (
      <figure className="diagram">
        <Lab params={spec.params || {}} />
        <figcaption>{spec.caption}</figcaption>
      </figure>
    )
  }

  return (
    <figure className="diagram">
      <ConceptMap spec={spec} />
      <figcaption>{spec.caption}</figcaption>
    </figure>
  )
}

function Fallback({ spec, why }) {
  return (
    <figure className="diagram">
      <p className="small muted">
        Diagram unavailable ({why}). {spec.caption}
      </p>
    </figure>
  )
}
