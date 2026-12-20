import React from 'react'
import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import TopicPage from './pages/TopicPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import MindMaps from './pages/MindMaps.jsx'
import Animations from './pages/Animations.jsx'
import Labs from './pages/Labs.jsx'
import QuizPage from './pages/QuizPage.jsx'
import About from './pages/About.jsx'
import NotFound from './pages/NotFound.jsx'
import { SITE_STATS, META } from './lib/data.js'

const NAV = [
  ['/', 'Home'],
  ['/dashboard', 'Dashboard'],
  ['/mindmap', 'Mind maps'],
  ['/animations', 'Animations'],
  ['/lab', 'Labs'],
  ['/quiz', 'Quiz'],
  ['/about', 'Method'],
]

function ScrollTop() {
  const { pathname } = useLocation()
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <button
        className="skip"
        type="button"
        onClick={() => {
          const m = document.getElementById('main')
          if (m) {
            m.setAttribute('tabindex', '-1')
            m.focus()
            m.scrollIntoView({ block: 'start' })
          }
        }}
      >
        Skip to content
      </button>
      <header className="site-header">
        <div className="bar">
          <Link className="brand" to="/">
            GATE 2027 <span>Notes</span>
          </Link>
          <nav className="nav" aria-label="Main">
            {NAV.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <ScrollTop />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/topic/:id" element={<TopicPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/mindmap" element={<MindMaps />} />
          <Route path="/animations" element={<Animations />} />
          <Route path="/lab" element={<Labs />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="inner">
          <span>
            {SITE_STATS.topics} syllabus topics · {SITE_STATS.papers} question papers ·{' '}
            {SITE_STATS.questions.toLocaleString('en-IN')} questions read from the papers
          </span>
          <span>
            Syllabus: <a href={META.index}>official GATE 2027 portal</a> · retrieved {META.retrieved}
          </span>
          <span>Built by Sarvam AI. No trackers, no cookies, no server.</span>
        </div>
      </footer>
    </>
  )
}
