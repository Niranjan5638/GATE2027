import { Link } from 'react-router-dom'
import React from 'react'
import { coverage, builtAt, fmtDate } from '../data/index.js'

export default function NotFound() {
  return (
    <div className="wrap-narrow" style={{ paddingTop: 'var(--s7)' }}>
      <h1>Page not found</h1>
      <p>
        This route does not exist. The syllabus tree is the safest way back: <Link to="/">open the home page</Link>.
      </p>
      <p className="small muted">
        Coverage {coverage.complete}/{coverage.total} topic pages complete · data compiled {fmtDate(builtAt)}.
      </p>
    </div>
  )
}
