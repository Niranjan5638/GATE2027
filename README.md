# GATE 2027 CS & DA — visual notes built from 27 question papers

A static site of visual, interactive notes for **both** GATE 2027 syllabi — Computer Science and
Information Technology (CS) and Data Science and Artificial Intelligence (DA) — plus a weightage,
difficulty and priority analysis of 27 past question papers.

**Live site:** https://niranjan5638.github.io/GATE2027/

The reader this is built for starts from zero and learns from pictures, motion and interaction. Every topic
page carries the same ten blocks in the same order, plus a full subtopic-by-subtopic walkthrough, so the
reader always knows where they are:

1. Why this topic matters — marks share, priority rank, trend arrow, difficulty profile, year range
2. What the topic is, in plain language
3. One everyday analogy
4. The concept, drawn — inline SVG, generated from the topic, never an image file
5. Formal definition and formula cards
6. A worked example with real numbers, every step shown
7. The standard exam question, step by step
8. The traps, and how each wrong answer is engineered
9. Three to five self-test questions with revealable worked solutions
10. Every past question on the topic, by year, session and question number, with the topic's weightage chart

Between blocks 6 and 7 sits the part that carries the depth: **Every subtopic, explained**. Each topic page
lists every idea the syllabus names under it — 183 subtopics across the two papers — and gives each one its
own explanation of 550–1,200 words, its own everyday analogy, its own worked example with real arithmetic,
and its own formula card. That is roughly 140,000 words of teaching across the 21 pages, against the 2,000
words a page carried before.

## What is in the repository

| Path | What it holds |
| --- | --- |
| `index.html`, `assets/` | The production build, served from the repository root by GitHub Pages |
| `data/syllabus.json` | Both syllabi, split into sections and topics, titles quoted verbatim from the official PDFs |
| `data/papers.json` | One row per paper: year, paper, session, pages, text layer and marks, all read from the paper's own header |
| `data/pyq.json` | One row per question: file, page, year, paper, session, question number, type, marks, topic id, difficulty band and text |
| `data/weightage.json` | Marks per topic per year, share of the paper, change, variance, difficulty distribution and priority |
| `data/trends.json` | Question-type mix, one-mark versus two-mark mix and questions per topic per year |
| `data/concepts.json` | Concepts repeated across years, and the CS-versus-DA overlap |
| `data/expanded.json` | The subtopic walkthroughs: 183 subtopics, each with explanation, analogy, worked example and formulas |
| `app/` | The React source, the data build scripts and the checks |
| `ANALYSIS.md` | The declared weightage criterion, difficulty rubric and priority formula, with the findings |
| `DATA_SOURCES.md` | The official syllabus URL, all 27 files as read from their headers, missing years, unreadable files |
| `COVERAGE.md` | One row per syllabus topic: page, word count, quiz count, PYQ count, status |

The uploaded PDFs are **not** in this repository. Only the extracted data ships, and every row points at
the file name and page it came from. A reader who wants an original paper is pointed at the official
portal.

## The design system

The site is called **Slate & Signal**. It is declared here because there was no house style to match.

- **Type.** A serif for headings and long prose (`Iowan Old Style`, falling back to Palatino and Georgia)
  against a system sans for interface text. No webfonts are loaded, so the site works offline and nothing
  blocks the first paint. One monospace stack for formulas, code and figures.
- **Colour.** Warm off-white paper (`#fbfaf6`) with ink (`#14171f`), a deep blue for CS and a deep teal
  for DA. Four band colours — teal, blue, amber and rose — are used for difficulty bands 1 to 4 and for
  nothing else, so a colour always means one thing. Dark mode follows `prefers-color-scheme`.
- **Layout.** A single 1180px column for indexes and dashboards, a 68-character measure for prose.
  Everything is set in `rem`, so the site stays readable at 200% zoom, and the layout is a single column
  below 640px.
- **Motion.** Every animation has play, pause, step and a parameter control, and all motion is disabled
  under `prefers-reduced-motion`.
- **Accessibility.** A skip link, visible focus rings, real headings, `aria-current` on navigation,
  keyboard-operable mind-map nodes, and colour never carrying meaning on its own.

## How the site is built

```bash
cd app
npm install
npm run build      # writes dist/
npm run check      # runs every check listed below against the built data
```

The build output is copied to the repository root (`index.html`, `assets/`) because GitHub Pages serves
this repository from the root of `main`. Routing uses `HashRouter`, so a deep link such as
`#/topic/cs-algorithms` works on Pages without any server rewrite rule. `base` is set to `/GATE2027/` so
asset URLs resolve under the project path.

There is no backend, no database, no server-side rendering, no runtime API call, no API key and no
analytics. All exam data is compiled into the bundle at build time.

## Answers

Every question row carries an `answer` field, filled only where a source can be named:

- **printed on the paper** — 2015 prints the key beside each question; 2017 (Set 2), 2019, 2020 and 2021
  print an official answer-key table at the end of the paper;
- **official key, external mirror** — GATE 2018's key, accepted only after its MCQ/NAT pattern was checked
  against this paper question for question (55 of 55 agree).

437 of 2,206 questions carry an answer today. The rest show "no verified key found" rather than a guess,
and `data/pyq.json` records `answer_source` on every row that has one.

## How every question was tagged

No question is dropped. The declared keyword rules tag most of them; anything too short or too formula
heavy for the rules is given the topic of the most similar already-tagged question in the same paper
(TF-IDF cosine nearest neighbour), and `topic_method` and `topic_similarity` are stored on those rows.
General Aptitude is recorded on a declared `ga-general-aptitude` bucket — nothing is thrown away, but that
bucket sits outside both syllabi and is excluded from every weightage, trend and priority figure.

## How the numbers were made

1. The two syllabi were read from the official GATE 2027 portal and stored verbatim.
2. Each of the 27 papers was opened; pages with fewer than 50 characters of text were treated as scans and
   OCR'd before anything was read from them.
3. Year, paper and session were taken from each paper's own header, never from the file name.
4. Every question was extracted with its page number, marks and type; marks that the paper does not print
   are stored as `null` rather than inferred.
5. Every question was tagged to exactly one dominant syllabus topic by the declared keyword rules, and
   scored into a difficulty band by the declared rubric.
6. Weightage, trend and priority figures were computed from those rows and nothing else.

The declared criteria, the findings and the shortfalls are in `ANALYSIS.md` and `DATA_SOURCES.md`.

## Checks

`npm run check` runs, and prints the actual numbers for:

- the upload count is 27 and all 27 appear in `data/papers.json`
- every row in `data/pyq.json` names a file that exists and a page inside that file
- every question row carries a difficulty band from the declared rubric
- every question carries a topic id, with nothing excluded
- every published answer names its source
- the priority ranking recomputes from the declared formula and matches the published order
- the production build exists and every asset it references is present
- the number of topic pages equals the number of topics in the syllabus
- every internal link and route in the source resolves to a page
- every topic page runs to at least 5,000 words across its subtopics and carries every required block
- every dashboard figure traces to rows in `data/pyq.json` and every total recomputes
- no citation markers leaked into any generated file

## Skills and connectors actually used

- **Sarvam Document AI** (via the document-intelligence skill) for OCR with layout on the scanned papers —
  about 290 pages across 2007–2011, 2015, 2017, 2019, 2020 and 2021.
- **PyMuPDF** for text extraction and page classification on the digital papers, and for rendering header
  pages when a year was printed only in a logo.
- **Web search** to confirm that `gate2027.iitm.ac.in` is the official portal before trusting any syllabus
  wording, and to fetch the two official syllabus PDFs.
- **GitHub connector** (`git` and `gh` acting as the repository owner) to commit, push and enable Pages.
- **React 18 + Vite 5** for the build. No chart library: the charts, the mind map, the animations and the
  labs are hand-written SVG so that nothing ships that the data cannot justify.

No capability used in this build is claimed that was not available. The one thing the corpus could not
provide is an answer key for the papers, so the past-question drill asks the reader to mark themselves
instead of inventing answers.
