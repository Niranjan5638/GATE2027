import React, { useState } from 'react'
import { Rich } from './Math.jsx'

export default function TopicQuiz({ quiz, topicTitle }) {
  const [picked, setPicked] = useState({})
  const [revealed, setRevealed] = useState({})

  if (!quiz.length) return <p className="small muted">No self-test questions on this page yet.</p>

  const score = quiz.reduce((acc, q, i) => acc + (picked[i] === q.answer ? 1 : 0), 0)
  const attempted = Object.keys(picked).length

  return (
    <div>
      <p className="small muted">
        {quiz.length} questions on {topicTitle}. Pick an answer, then reveal the worked solution. Score updates as you go.
      </p>
      {quiz.map((q, i) => {
        const choice = picked[i]
        const done = choice !== undefined
        return (
          <div className="quiz-q" key={i}>
            <p style={{ marginBottom: 0 }}>
              <strong>Q{i + 1}.</strong> <Rich text={q.q} />
            </p>
            <ul className="opts">
              {q.options.map((o, j) => {
                const cls = !done ? '' : j === q.answer ? 'correct' : j === choice ? 'wrong' : ''
                return (
                  <li key={j}>
                    <button
                      type="button"
                      className={cls}
                      onClick={() => setPicked((p) => ({ ...p, [i]: j }))}
                      aria-pressed={choice === j}
                    >
                      {String.fromCharCode(65 + j)}. <Rich text={o} />
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="row" style={{ marginTop: 'var(--s3)' }}>
              <button
                type="button"
                className="btn small"
                onClick={() => setRevealed((r) => ({ ...r, [i]: !r[i] }))}
                aria-expanded={!!revealed[i]}
              >
                {revealed[i] ? 'Hide solution' : 'Reveal solution'}
              </button>
              {done && <span className="tiny muted">{choice === q.answer ? 'Correct' : `Not quite — the answer is ${String.fromCharCode(65 + q.answer)}`}</span>}
            </div>
            {revealed[i] && (
              <div className="solution">
                <Rich text={q.solution} />
              </div>
            )}
          </div>
        )
      })}
      <p className="small">
        <strong>
          Score: {score}/{quiz.length}
        </strong>{' '}
        {attempted < quiz.length ? `(${quiz.length - attempted} unattempted)` : ''}
      </p>
    </div>
  )
}
