# Weightage and trend analysis

Every figure below is computed by `scripts/build-data.mjs` from `data/pyq.json`, and every row of that file
names the source file and page it was read from. Nothing here is estimated, remembered or rounded in from outside.

Papers inventoried: **0** · questions tagged: **0** · sessions with data: CS 0, DA 0.

## Status: no question papers available

The 27 question-paper PDFs are not present in the build workspace, so `data/papers.json` and `data/pyq.json`
are empty arrays rather than guessed rows. Consequently:

- No marks-per-topic, share, change or trend figure can be computed, and none is published.
- The dashboard renders its empty state, which is the honest output of the same components that will show the charts.
- Missing years cannot even be enumerated, because no year has been confirmed from a paper header yet.

The analysis below is therefore structural: it records what the two syllabi contain and how the two papers overlap,
which is derivable from the official syllabus alone.

## What the two syllabi contain

| Paper | Sections | Topics | Sessions expected | Sessions found |
| --- | --- | --- | --- | --- |
| CS | 10 | 61 | 2007–2026 | none yet |
| DA | 7 | 60 | 2024–2026 | none yet |

## CS and DA overlap

Topics whose official wording is identical in both syllabi: **3**.

| Official wording | CS page | DA page |
| --- | --- | --- |
| mean, median, mode and standard deviation | `#/topic/cs.s01.t10-mean-median-mode-and-standard-deviation` | `#/topic/da.s01.t06-mean-median-mode-and-standard-deviation` |
| ER-model | `#/topic/cs.s09.t01-er-model` | `#/topic/da.s05.t01-er-model` |
| relational model: relational algebra, tuple calculus, SQL | `#/topic/cs.s09.t02-relational-model-relational-algebra-tuple-calculus` | `#/topic/da.s05.t02-relational-model-relational-algebra-tuple-calculus` |

Structural differences worth knowing: CS examines programming in C and compiler construction, which DA does not;
DA examines probability and statistics, linear algebra, calculus and optimisation, and machine learning, which CS touches
only through its engineering-mathematics section. Both papers contain graph algorithms and databases.

