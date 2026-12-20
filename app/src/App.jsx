import React, { useEffect } from 'react'
import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import PaperPage from './pages/PaperPage.jsx'
import SubjectPage from './pages/SubjectPage.jsx'
import TopicPage from './pages/TopicPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import QuizPage from './pages/QuizPage.jsx'
import CoveragePage from './pages/CoveragePage.jsx'
import SourcesPage from './pages/SourcesPage.jsx'
import NotFound from './pages/NotFound.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

const NAV = [
  ['/', 'Home'],
  ['/cs', 'CS'],
  ['/da', 'DA'],
  ['/dashboard', 'Weightage'],
  ['/quiz', 'Quiz'],
  ['/coverage', 'Coverage'],
  ['/sources', 'Sources'],
]

export default function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <ScrollToTop />
      <header className="site">
        <div className="wrap bar">
          <Link className="brand" to="/">
            <span className="dot" aria-hidden="true" />
            GATE 2027 <span className="muted small">visual notes</span>
          </Link>
          <nav className="main" aria-label="Main">
            {NAV.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/:paper" element={<PaperPage />} />
          <Route path="/subject/:sid" element={<SubjectPage />} />
          <Route path="/topic/:id" element={<TopicPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/coverage" element={<CoveragePage />} />
          <Route path="/sources" element={<SourcesPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="site">
        <div className="wrap">
          <p className="small">
            Syllabus quoted from the official GATE 2027 portal,{' '}
            <a href="https://gate2027.iitm.ac.in/exam_papers_and_syllabus" target="_blank" rel="noreferrer">
              gate2027.iitm.ac.in
            </a>
            , organised by IIT Madras. Question papers are not redistributed here — use the official portal for originals.
          </p>
          <p className="small muted">
            Notes written for the GATE 2027 CS and DA syllabi. Every weightage figure traces to a named file and page in{' '}
            <code>data/pyq.json</code>.
          </p>
        </div>
      </footer>
    </>
  )
}
