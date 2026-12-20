import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { STATUS_LABEL, statusChipClass } from '../data/index.js'

export default function SyllabusTree({ paper, defaultOpen = true }) {
  const [open, setOpen] = useState(() => (defaultOpen ? new Set(paper.sections.map((s) => s.id)) : new Set()))

  const toggle = (sid) =>
    setOpen((prev) => {
      const next = new Set(prev)
      next.has(sid) ? next.delete(sid) : next.add(sid)
      return next
    })

  return (
    <ul className="tree">
      {paper.sections.map((section) => {
        const done = section.topics.filter((t) => t.status === 'complete').length
        const isOpen = open.has(section.id)
        return (
          <li key={section.id}>
            <button
              type="button"
              className="sec"
              aria-expanded={isOpen}
              aria-controls={`${section.id}-topics`}
              onClick={() => toggle(section.id)}
            >
              <span className="caret" aria-hidden="true">
                ▸
              </span>
              <span>
                <strong>{section.title}</strong>
                <span className="tiny muted" style={{ display: 'block' }}>
                  Section {section.id.split('.s')[1]} · {section.topics.length} topics
                </span>
              </span>
              <span className="count">
                {done}/{section.topics.length} complete
              </span>
            </button>
            <ul className="topics" id={`${section.id}-topics`} hidden={!isOpen}>
              {section.topics.map((t) => (
                <li key={t.id}>
                  <Link to={`/topic/${t.id}`}>
                    <span className={`status-dot ${t.status}`} aria-hidden="true" />
                    <span>{t.display}</span>
                    <span className={`chip ${statusChipClass(t.status)} status`}>{STATUS_LABEL[t.status]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}
