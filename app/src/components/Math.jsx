import React, { useMemo } from 'react'
import katex from 'katex'

export function M({ tex, display = false }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: false })
    } catch {
      return tex
    }
  }, [tex, display])
  return <span dangerouslySetInnerHTML={{ __html: html }} />
}

/** Renders a string that may contain inline $...$ math. */
export function Rich({ text }) {
  if (!text) return null
  const parts = String(text).split(/(\$[^$]+\$)/g)
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('$') && p.endsWith('$') && p.length > 2 ? (
          <M key={i} tex={p.slice(1, -1)} />
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  )
}
