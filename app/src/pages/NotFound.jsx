import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="card">
      <h1>Page not found</h1>
      <p>That route does not exist on this site. The syllabus tree on the home page lists every topic.</p>
      <p>
        <Link className="btn" to="/">Back to the syllabus</Link>
      </p>
    </div>
  )
}
