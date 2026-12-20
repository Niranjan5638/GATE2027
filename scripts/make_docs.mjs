#!/usr/bin/env node
/**
 * Generates COVERAGE.md and ANALYSIS.md from the compiled bundle, so the
 * documents and the site can never disagree.
 *
 *   node scripts/make_docs.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(here, '..')
const bundle = JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'src', 'data', 'bundle.json'), 'utf8'))
const { topics, coverage, analytics, papers, pyq, overlap } = bundle

/* ------------------------------------------------------------ COVERAGE.md -- */

const lines = []
lines.push('# Coverage report')
lines.push('')
lines.push('Generated from the syllabus and the content files by `scripts/make_docs.mjs`. One row per syllabus topic.')
lines.push('')
lines.push(
  `**${coverage.total} topics · ${coverage.complete} complete · ${coverage.incomplete} incomplete · ${coverage.missing} not written.**`,
)
lines.push('')
lines.push('A page counts as complete only when all nine required blocks are present and the prose length, measured by the')
lines.push("site's own counter (quiz text and code excluded), falls between 1,500 and 2,500 words.")
lines.push('')
lines.push('| Paper | Subject | Topic (official wording) | Page | Words | Quiz | PYQs | Status |')
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |')
for (const t of topics) {
  lines.push(
    `| ${t.paperCode} | ${t.sectionTitle} | ${t.display.replace(/\|/g, '\\|')} | \`#/topic/${t.id}\` | ${t.words || '—'} | ${t.quizCount || 0} | ${t.pyqCount || 0} | ${t.status} |`,
  )
}
lines.push('')
lines.push('## Incomplete pages and what is missing')
lines.push('')
const bad = topics.filter((t) => t.status !== 'complete')
if (!bad.length) lines.push('None.')
else {
  lines.push('| Topic | Status | Words | Missing blocks |')
  lines.push('| --- | --- | --- | --- |')
  for (const t of bad) {
    lines.push(`| ${t.display.replace(/\|/g, '\\|')} | ${t.status} | ${t.words || 0} | ${t.missingBlocks.join(', ') || '—'} |`)
  }
}
fs.writeFileSync(path.join(ROOT, 'COVERAGE.md'), lines.join('\n') + '\n')

/* ------------------------------------------------------------ ANALYSIS.md -- */

const a = []
a.push('# Weightage and trend analysis')
a.push('')
a.push('Every figure below is computed by `scripts/build-data.mjs` from `data/pyq.json`, and every row of that file')
a.push('names the source file and page it was read from. Nothing here is estimated, remembered or rounded in from outside.')
a.push('')
a.push(`Papers inventoried: **${papers.length}** · questions tagged: **${pyq.length}** · sessions with data: CS ${analytics.CS.years.length}, DA ${analytics.DA.years.length}.`)
a.push('')

if (!papers.length) {
  a.push('## Status: no question papers available')
  a.push('')
  a.push('The 27 question-paper PDFs are not present in the build workspace, so `data/papers.json` and `data/pyq.json`')
  a.push('are empty arrays rather than guessed rows. Consequently:')
  a.push('')
  a.push('- No marks-per-topic, share, change or trend figure can be computed, and none is published.')
  a.push('- The dashboard renders its empty state, which is the honest output of the same components that will show the charts.')
  a.push('- Missing years cannot even be enumerated, because no year has been confirmed from a paper header yet.')
  a.push('')
  a.push('The analysis below is therefore structural: it records what the two syllabi contain and how the two papers overlap,')
  a.push('which is derivable from the official syllabus alone.')
  a.push('')
}

a.push('## What the two syllabi contain')
a.push('')
a.push('| Paper | Sections | Topics | Sessions expected | Sessions found |')
a.push('| --- | --- | --- | --- | --- |')
for (const p of bundle.syllabus.papers) {
  const expected = p.code === 'CS' ? '2007–2026' : '2024–2026'
  const found = analytics[p.code].years.length ? analytics[p.code].years.join(', ') : 'none yet'
  a.push(`| ${p.code} | ${p.section_count} | ${p.topic_count} | ${expected} | ${found} |`)
}
a.push('')

if (papers.length) {
  for (const code of ['CS', 'DA']) {
    const an = analytics[code]
    a.push(`## ${code}: top topics by total marks`)
    a.push('')
    a.push('| # | Topic | Section | Marks | Share change (first → last session) | Trend |')
    a.push('| --- | --- | --- | --- | --- | --- |')
    ;[...an.topicSeries]
      .filter((t) => t.total > 0)
      .sort((x, y) => y.total - x.total)
      .slice(0, 10)
      .forEach((t, i) => {
        a.push(`| ${i + 1} | ${t.display.replace(/\|/g, '\\|')} | ${t.sectionTitle} | ${t.total} | ${t.change === null ? '—' : t.change + ' pp'} | ${t.trend} |`)
      })
    a.push('')
    const rising = an.topicSeries.filter((t) => t.change !== null && t.change > 0.5).sort((x, y) => y.change - x.change).slice(0, 5)
    const falling = an.topicSeries.filter((t) => t.change !== null && t.change < -0.5).sort((x, y) => x.change - y.change).slice(0, 5)
    a.push(`**Rising:** ${rising.length ? rising.map((t) => `${t.display} (${t.change > 0 ? '+' : ''}${t.change} pp)`).join('; ') : 'none detected'}`)
    a.push('')
    a.push(`**Falling:** ${falling.length ? falling.map((t) => `${t.display} (${t.change} pp)`).join('; ') : 'none detected'}`)
    a.push('')
    a.push('**Marks per session:** ' + (Object.entries(an.marksByYear).map(([y, m]) => `${y}: ${m}`).join(' · ') || '—'))
    a.push('')
  }
}

a.push('## CS and DA overlap')
a.push('')
a.push(`Topics whose official wording is identical in both syllabi: **${overlap.length}**.`)
a.push('')
if (overlap.length) {
  a.push('| Official wording | CS page | DA page |')
  a.push('| --- | --- | --- |')
  for (const o of overlap) a.push(`| ${o.title.replace(/\|/g, '\\|')} | \`#/topic/${o.cs}\` | \`#/topic/${o.da}\` |`)
} else {
  a.push('No topic title appears verbatim in both revised syllabi.')
}
a.push('')
a.push('Structural differences worth knowing: CS examines programming in C and compiler construction, which DA does not;')
a.push('DA examines probability and statistics, linear algebra, calculus and optimisation, and machine learning, which CS touches')
a.push('only through its engineering-mathematics section. Both papers contain graph algorithms and databases.')
a.push('')

fs.writeFileSync(path.join(ROOT, 'ANALYSIS.md'), a.join('\n') + '\n')
console.log(`wrote COVERAGE.md (${topics.length} rows) and ANALYSIS.md`)
