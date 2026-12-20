import { SortingSim, TraversalSim, PagingSim } from './core.jsx'
import { CacheSim, TcpSim, DeadlockSim, HashingSim, AutomatonSim, ParsingSim, GradientSim } from './systems.jsx'

/** Registry: a topic's diagram names one of these. */
export const SIMS = {
  sorting: SortingSim,
  traversal: TraversalSim,
  paging: PagingSim,
  cache: CacheSim,
  tcp: TcpSim,
  deadlock: DeadlockSim,
  hashing: HashingSim,
  automaton: AutomatonSim,
  parsing: ParsingSim,
  gradient: GradientSim,
}
