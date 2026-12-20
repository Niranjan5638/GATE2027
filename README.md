# GATE 2027 CS & DA — visual notes and PYQ weightage

A static site of complete, visual, interactive notes for **both** GATE 2027 syllabi — Computer Science and
Information Technology (CS) and Data Science and Artificial Intelligence (DA) — plus a previous-year-question
weightage analysis for both papers.

**Live site:** https://niranjan5638.github.io/GATE2027/

The reader this is built for starts from zero and learns from pictures. Every topic page carries the same nine
blocks in the same order, so the reader always knows where they are:

1. What the topic is, in plain language
2. One everyday analogy
3. A diagram — SVG or an interactive component, never an image file
4. Formal definition and formula cards
5. A worked example with real numbers, every step shown
6. A step-by-step procedure for the standard exam question
7. The traps, and how each wrong answer is engineered
8. Three to five self-test questions with revealable worked solutions
9. Links to the actual PYQs on that topic, with the topic's weightage chart

## Where the data comes from

| Dataset | What it holds | Built by |
| --- | --- | --- |
| `data/syllabus.json` | Both syllabi, split into sections and topics, titles quoted verbatim from the official PDFs | `scripts/build_syllabus.py` |
| `data/papers.json` | One row per uploaded question paper: year, paper, session and page count read from the paper's own header | hand-verified from the PDFs |
| `data/pyq.json` | One row per question: file, page, year, paper, question number, type, marks, topic id | extracted from the PDFs |
| `data/topics/<id>.json` | One notes page per syllabus topic | written per `docs/CONTENT_SPEC.md` |

The official source is **https://gate2027.iitm.ac.in** (IIT Madras, Organizing Institute). The GATE 2027
syllabi were revised, so every title here is quoted from the 2027 PDFs, not from earlier years. See
[DATA_SOURCES.md](DATA_SOURCES.md) for the file-by-file provenance and [ANALYSIS.md](ANALYSIS.md) for the
weightage findings.

Nothing on this site is estimated. A figure that cannot be computed from `data/pyq.json` is not shown; the
component renders its empty state instead. Questions whose marks are not printed are recorded with `null` and
counted in question totals but never in marks totals. A year that is missing from the uploads is reported as
missing in `DATA_SOURCES.md` and left out of the charts.

## Design system

Declared here because there is no house style to match. Everything lives in `app/src/styles.css` as custom
properties; no component hard-codes a colour.

**Colour.** Ink `#0d1420` on paper `#fbfbf8`, cards `#ffffff` with a 1px `#dfe3ea` rule. One accent — indigo
`#4338ca` — for navigation, links and interactive affordances. Two paper colours used only as identity: teal
`#0f766e` for CS, amber `#b45309` for DA. Status colours: green `#15803d` complete, amber `#b45309`
incomplete, red `#b91c1c` not written. A dark scheme is provided through `prefers-color-scheme`.

**Type.** System sans for UI and headings, system serif for quoted syllabus text, system mono for figures,
probe sequences and code. Base 17px, prose measure capped at 68 characters. Headings use tight tracking and a
clamp-based scale so 200% zoom does not break the rhythm.

**Space and shape.** A 4px scale (`--s1`…`--s8`), radii 6/10/16px, one soft shadow used only on cards.
Blocks are separated by 48px so the nine-block structure is visible while scrolling.

**Interaction.** Every simulation has play, pause, step-forward, step-back, reset and at least one parameter
control. Nothing animates without a click, and `prefers-reduced-motion` disables transitions. Every control is
a real button or input, so the site is keyboard navigable; a skip link precedes the header.

## Build

```bash
cd app
npm install
npm run build          # writes index.html + assets/ to the repository root
```

Node is a build tool only. The published output is plain static files served from the `main` branch root by
GitHub Pages — no server, no database, no runtime API calls, no analytics. All exam data is compiled into the
bundle at build time by `scripts/build-data.mjs`.

Routing uses `HashRouter`, so every route lives after the `#` and a deep link survives a hard refresh on Pages
without any server-side rewrite.

### Regenerating everything

```bash
python3 scripts/build_syllabus.py     # syllabus.json from the official PDFs
node    scripts/build-data.mjs        # compiles data + content into the app bundle
node    scripts/make_docs.mjs         # COVERAGE.md and ANALYSIS.md
cd app && npm run build               # static site
```

### Checks

```bash
node scripts/validate.mjs   # 7 data checks: papers, pyq rows, page count, word bands, dashboard recomputation
node scripts/crawl.mjs      # crawls every route in a real browser, follows every internal link
```

`validate.mjs` prints the actual numbers behind each verdict and exits non-zero if a check fails.

## Repository layout

```
index.html, assets/     built site (committed; served by GitHub Pages from main)
app/                    React + Vite source
data/syllabus.json      both syllabi, verbatim
data/papers.json        one row per uploaded paper
data/pyq.json           one row per question
data/topics/            one JSON page per syllabus topic
docs/CONTENT_SPEC.md    the authoring contract for a topic page
scripts/                build, data, validation and crawl scripts
COVERAGE.md             every topic: page, word count, quiz count, PYQ count, status
DATA_SOURCES.md         official URLs, the 27-file table, missing sessions
ANALYSIS.md             weightage and trend findings
```

Question-paper PDFs are **not** in this repository. Only the extracted data is published; readers who want an
original paper are pointed at the official portal.

## Interactive components

- Clickable syllabus tree, one per paper, with a coverage dot per topic
- Weightage dashboard: marks per section per year as stacked bars, a per-topic trend line, and a CS-versus-DA view
- One mind map per subject, laid out from the syllabus data
- Simulations: sorting, graph traversal, page replacement, cache mapping, LL parsing, TCP congestion window,
  Banker's algorithm, open-addressing hashing, a DFA run, gradient descent
- Labs: number representation, subnetting, growth-rate comparison, Bayes updating, least squares, k-means,
  matrix rank/eigenvalues, normal CDF, CPU scheduling
- Quiz mode drawing from the same question bank the topic pages use, with scoring and revealed solutions
