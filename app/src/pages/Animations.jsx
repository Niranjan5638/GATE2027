import React from 'react'
import { SortingViz, GraphViz, PageReplacementViz, CacheViz, ParsingViz, GradientViz } from '../components/animations.jsx'

const ITEMS = [
  ['Sorting', 'cs-algorithms', SortingViz, 'Bubble sort on a small array: compare, swap, repeat. Watch which pair is being compared and which end of the array is already settled.'],
  ['Graph traversal', 'cs-algorithms', GraphViz, 'BFS uses a queue, DFS uses a stack. Same graph, different order of discovery — switch between them and watch the frontier.'],
  ['Page replacement', 'cs-operating-system', PageReplacementViz, 'FIFO, LRU and Optimal on the same reference string. Change the number of frames and the fault count changes with it.'],
  ['Cache behaviour', 'cs-computer-organization', CacheViz, 'Direct-mapped cache: the address picks the line, the tag decides the hit. Two addresses that map to the same line will keep evicting each other.'],
  ['LL(1) parsing', 'cs-compiler-design', ParsingViz, 'A table-driven parse of id + id: stack on the left, input on the right, one production per step.'],
  ['Gradient descent', 'da-calculus-optimization', GradientViz, 'f(x) = x² with a learning rate you control. Above η = 1 the iterates diverge; the readout tells you which side of the boundary you are on.'],
]

export default function Animations() {
  const [sel, setSel] = React.useState(0)
  const [name, topic, Comp, blurb] = ITEMS[sel]
  return (
    <>
      <h1>Animations and simulations</h1>
      <p className="lede">
        Six processes that only make sense when you watch them run. Each has play, pause, step and a
        parameter you can change. Everything is computed in the browser from the same data the notes use.
      </p>
      <div className="tabs" role="tablist" aria-label="Simulation">
        {ITEMS.map(([n], i) => (
          <button key={n} role="tab" aria-selected={sel === i} onClick={() => setSel(i)}>
            {n}
          </button>
        ))}
      </div>
      <h2 style={{ marginTop: 0 }}>{name}</h2>
      <p className="small muted">{blurb}</p>
      <Comp />
    </>
  )
}
