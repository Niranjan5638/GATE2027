import React from 'react'

export function QuizItem({ q, i, onScore }) {
  const [open, setOpen] = React.useState(false)
  const [self, setSelf] = React.useState(null)
  const decide = (ok) => {
    setSelf(ok)
    onScore && onScore(i, ok)
  }
  return (
    <div className="quiz-item">
      <h3>
        <span className="block-num">Q{i + 1}</span>
        {q.q}
      </h3>
      <div className="row">
        <span className={`pill b${q.band || 2}`}>Band {q.band || 2}</span>
      </div>
      {!open ? (
        <button className="btn" style={{ marginTop: 'var(--sp-3)' }} onClick={() => setOpen(true)}>
          Reveal answer and working
        </button>
      ) : (
        <div className="reveal">
          <p>
            <strong>Answer:</strong> {q.answer}
          </p>
          <p style={{ whiteSpace: 'pre-wrap' }}>{q.solution}</p>
          <div className="row">
            <span className="small muted">Did you get it?</span>
            <button className="btn" aria-pressed={self === true} onClick={() => decide(true)}>
              Yes
            </button>
            <button className="btn" aria-pressed={self === false} onClick={() => decide(false)}>
              No
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Quiz({ items, onScore }) {
  return (
    <div>
      {items.map((q, i) => (
        <QuizItem key={i} q={q} i={i} onScore={onScore} />
      ))}
    </div>
  )
}
