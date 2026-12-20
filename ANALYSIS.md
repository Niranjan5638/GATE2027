# ANALYSIS — what the 27 papers actually test

All figures below are computed by `scripts/build_data.py` and `scripts/analyze.py` from `data/pyq.json`, which in turn was extracted page by page from the 27 papers listed in DATA_SOURCES.md. Nothing in this file is estimated. General Aptitude is excluded from every figure here: it is common to all GATE papers and is not part of either the CS or the DA syllabus.

## 1. The weightage criterion (declared before it is applied)

A topic is ranked by **mean marks per year**, not by its raw total over the corpus, because a raw total rewards a topic merely for existing in more years.

```
W(t)  = ( sum of marks(q) for q in pyq where q.topic_id = t ) / |years(paper(t))|
S(t,y)= marks(t,y) / ( sum of marks(q,y) over syllabus questions in year y )
d(t)  = S(t, last year) - S(t, first year)          > +0.01 rising, < -0.01 falling, else flat
V(t)  = population variance of S(t,y) over all years
```
`marks(q)` is the `marks` field of the question row, which comes from the marks statement printed on the paper itself. `years(P)` is the set of distinct years present in the corpus for that paper.

## 2. The difficulty rubric (declared before it is applied)

Each question is scored one point for each of these properties, all of which are already fields of `data/pyq.json`:

| Point | Condition |
|---|---|
| +2 | `marks == 2` |
| +1 | `type` is `NAT` or `MSQ` |
| +1 | question text is 350 characters or longer |
| +1 | question text is 800 characters or longer |
| +1 | text contains a code fragment (`printf`, `#include`, `int main`, a `for(`/`while(` loop, `struct`) |
| +1 | text contains labelled sub-parts (`(I)`, `(II)`, `I.`, `II.`, `Statement`) |

| Score | Band | Reading |
|---|---|---|
| 0–1 | Band 1 · Recall | one-mark, short stem, no code, no sub-parts |
| 2 | Band 2 · Application | one-mark with a computation, or a short two-mark question |
| 3 | Band 3 · Multi-step | two-mark needing several steps, or a code trace |
| 4+ | Band 4 · Analytical | two-mark with long code, several sub-parts, or two concepts at once |

The evidence on the paper that justifies each criterion: two-mark questions in these papers are the ones the paper itself says need more work (its own marks statement), NAT/MSQ questions have no options to fall back on, and the sub-part and code flags pick out the questions whose stems run over half a page — all visible on the page cited in each row.

## 3. The priority formula (declared before it is applied)

```
P(t) = 0.7 * ( W(t) / max over topics of W ) + 0.3 * ( mean difficulty band of t / 4 )
```
Ties break on W(t), then on the topic title. The formula is applied unchanged to CS and to DA. The point of the second term is that a heavy but shallow topic and a heavy and deep topic should not be ranked the same.

## 4.1 CS — top topics by marks per year

Years in the corpus: 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026. Total syllabus marks analysed: 2007: 130.0, 2008: 112.0, 2009: 83.0, 2010: 69.0, 2011: 73.0, 2012: 80.0, 2013: 298.0, 2014: 220.0, 2015: 229.0, 2016: 83.0, 2017: 157.0, 2018: 83.0, 2019: 73.0, 2020: 78.0, 2021: 150.0, 2022: 84.0, 2023: 81.0, 2024: 169.0, 2025: 169.0, 2026: 170.0.

| # | Topic | Subject | Questions | Marks/yr | Share | Δ first→last | Variance | Mean band | Priority |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Computer Organization and Architecture | Computer Organization and Architecture | 220 | 18.7 | 14.1% | 0.4 | 0.0021 | 2.69 | 0.901 |
| 2 | Computer Networks | Computer Networks | 212 | 16.6 | 12.5% | 2.5 | 0.0019 | 2.25 | 0.790 |
| 3 | Programming and Data Structures | Programming and Data Structures | 205 | 16.1 | 12.6% | 0.4 | 0.0012 | 2.41 | 0.783 |
| 4 | Theory of Computation | Theory of Computation | 155 | 12.6 | 10.4% | -4.3 | 0.0011 | 2.10 | 0.627 |
| 5 | Operating System | Operating System | 137 | 10.8 | 8.4% | -1.0 | 0.0002 | 2.53 | 0.594 |
| 6 | Databases | Databases | 123 | 10.3 | 8.0% | -0.6 | 0.0004 | 2.58 | 0.581 |
| 7 | Digital Logic | Digital Logic | 119 | 9.3 | 6.9% | -4.3 | 0.0007 | 2.06 | 0.502 |
| 8 | Discrete Mathematics | Engineering Mathematics | 115 | 9.1 | 6.9% | -2.4 | 0.0010 | 2.03 | 0.493 |
| 9 | Algorithms | Algorithms | 108 | 8.6 | 6.7% | 0.2 | 0.0008 | 2.24 | 0.490 |
| 10 | Probability and Statistics | Engineering Mathematics | 74 | 5.6 | 4.5% | 0.4 | 0.0008 | 2.08 | 0.366 |
| 11 | Compiler Design | Compiler Design | 60 | 4.4 | 3.3% | 4.2 | 0.0003 | 1.98 | 0.314 |
| 12 | Linear Algebra | Engineering Mathematics | 51 | 3.9 | 3.3% | 0.4 | 0.0004 | 2.04 | 0.297 |
| 13 | Calculus | Engineering Mathematics | 54 | 3.6 | 2.4% | 3.9 | 0.0002 | 1.67 | 0.260 |

**Rising:** Compiler Design (4.2 points); Calculus (3.9 points); Computer Networks (2.5 points).

**Falling:** Theory of Computation (-4.3 points); Digital Logic (-4.3 points); Discrete Mathematics (-2.4 points).

**One-year spikes, not trends:** Computer Organization and Architecture (peak 2013), Computer Networks (peak 2015), Programming and Data Structures (peak 2015), Theory of Computation (peak 2013), Operating System (peak 2013), Databases (peak 2013), Digital Logic (peak 2014), Discrete Mathematics (peak 2014), Algorithms (peak 2013), Probability and Statistics (peak 2017), Compiler Design (peak 2013), Linear Algebra (peak 2022), Calculus (peak 2013).

## 4.2 DA — top topics by marks per year

Years in the corpus: 2024, 2025, 2026. Total syllabus marks analysed: 2024: 23.0, 2025: 78.0, 2026: 65.0.

| # | Topic | Subject | Questions | Marks/yr | Share | Δ first→last | Variance | Mean band | Priority |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Probability and Statistics | Probability and Statistics | 33 | 13.3 | 23.6% | 2.9 | 0.0002 | 1.76 | 0.832 |
| 2 | Programming, Data Structures and Algorithms | Programming, Data Structures and Algorithms | 34 | 12.3 | 22.3% | 2.9 | 0.0003 | 2.15 | 0.808 |
| 3 | Database Management and Warehousing | Database Management and Warehousing | 16 | 7.0 | 11.9% | 6.7 | 0.0007 | 2.44 | 0.550 |
| 4 | Linear Algebra | Linear Algebra | 17 | 7.7 | 12.5% | 2.1 | 0.0016 | 1.71 | 0.530 |
| 5 | Supervised Learning | Machine Learning | 16 | 6.3 | 11.9% | 0.8 | 0.0005 | 2.00 | 0.482 |
| 6 | AI | AI | 10 | 3.7 | 8.1% | -6.9 | 0.0012 | 1.40 | 0.297 |
| 7 | Calculus and Optimization | Calculus and Optimization | 9 | 3.3 | 6.3% | -8.7 | 0.0020 | 1.44 | 0.283 |
| 8 | Unsupervised Learning | Machine Learning | 5 | 1.7 | 3.4% | 0.3 | 0.0002 | 1.40 | 0.193 |

**Rising:** Database Management and Warehousing (6.7 points); Probability and Statistics (2.9 points); Programming, Data Structures and Algorithms (2.9 points).

**Falling:** Calculus and Optimization (-8.7 points); AI (-6.9 points); Unsupervised Learning (0.3 points).

**One-year spikes, not trends:** Linear Algebra (peak 2025), Unsupervised Learning (peak 2026).

## 5. Difficulty distribution per topic

| Topic | Band 1 | Band 2 | Band 3 | Band 4 | Mean band |
|---|---|---|---|---|---|
| Computer Organization and Architecture (CS) | 22% | 19% | 27% | 32% | 2.69 |
| Computer Networks (CS) | 40% | 14% | 26% | 20% | 2.25 |
| Programming and Data Structures (CS) | 30% | 26% | 17% | 27% | 2.41 |
| Theory of Computation (CS) | 38% | 23% | 30% | 9% | 2.10 |
| Operating System (CS) | 31% | 15% | 26% | 29% | 2.53 |
| Databases (CS) | 24% | 20% | 29% | 27% | 2.58 |
| Digital Logic (CS) | 43% | 20% | 25% | 12% | 2.06 |
| Discrete Mathematics (CS) | 40% | 23% | 32% | 5% | 2.03 |
| Algorithms (CS) | 38% | 17% | 29% | 17% | 2.24 |
| Probability and Statistics (CS) | 46% | 15% | 24% | 15% | 2.08 |
| Compiler Design (CS) | 45% | 18% | 30% | 7% | 1.98 |
| Linear Algebra (CS) | 45% | 20% | 22% | 14% | 2.04 |
| Calculus (CS) | 59% | 24% | 7% | 9% | 1.67 |
| Probability and Statistics (DA) | 55% | 18% | 24% | 3% | 1.76 |
| Programming, Data Structures and Algorithms (DA) | 41% | 21% | 21% | 18% | 2.15 |
| Database Management and Warehousing (DA) | 31% | 19% | 25% | 25% | 2.44 |
| Linear Algebra (DA) | 53% | 24% | 24% | 0% | 1.71 |
| Supervised Learning (DA) | 44% | 25% | 19% | 12% | 2.00 |
| AI (DA) | 70% | 20% | 10% | 0% | 1.40 |
| Calculus and Optimization (DA) | 67% | 22% | 11% | 0% | 1.44 |
| Unsupervised Learning (DA) | 80% | 0% | 20% | 0% | 1.40 |

## 6. Question-type and marks mix, year by year

### CS

| Year | Questions read | Syllabus | GA | 1-mark | 2-mark | Types | Bands 1/2/3/4 |
|---|---|---|---|---|---|---|---|
| 2007 | 76 | 76 | 0 | 20 | 56 | MCQ 73, NAT 3 | 20/28/17/11 |
| 2008 | 64 | 64 | 0 | 5 | 59 | MCQ 63, NAT 1 | 4/25/20/15 |
| 2009 | 56 | 56 | 0 | 20 | 36 | MCQ 55, NAT 1 | 19/14/13/10 |
| 2010 | 54 | 45 | 9 | 21 | 24 | MCQ 43, NAT 2 | 17/13/7/8 |
| 2011 | 57 | 48 | 9 | 23 | 25 | MCQ 43, NAT 5 | 20/11/6/11 |
| 2012 | 65 | 55 | 10 | 25 | 30 | MCQ 55 | 24/12/15/4 |
| 2013 | 247 | 207 | 40 | 100 | 107 | MCQ 203, NAT 4 | 88/55/37/27 |
| 2014 | 181 | 151 | 30 | 65 | 86 | MCQ 95, NAT 56 | 57/25/41/28 |
| 2015 | 183 | 155 | 28 | 71 | 84 | MCQ 101, NAT 54 | 61/23/37/34 |
| 2016 | 65 | 55 | 10 | 25 | 30 | MCQ 35, NAT 20 | 22/7/17/9 |
| 2017 | 127 | 107 | 20 | 39 | 68 | MCQ 69, NAT 38 | 29/25/28/25 |
| 2018 | 65 | 55 | 10 | 25 | 30 | MCQ 31, NAT 24 | 22/3/13/17 |
| 2019 | 54 | 44 | 10 | 15 | 29 | MCQ 20, NAT 24 | 26/15/3/0 |
| 2020 | 62 | 52 | 10 | 25 | 27 | MCQ 31, NAT 21 | 16/14/14/8 |
| 2021 | 130 | 90 | 40 | 30 | 60 | MCQ 53, NAT 37 | 22/13/30/25 |
| 2022 | 65 | 55 | 10 | 25 | 30 | MCQ 36, NAT 19 | 21/9/14/11 |
| 2023 | 64 | 54 | 10 | 25 | 29 | MCQ 36, NAT 18 | 21/5/17/11 |
| 2024 | 130 | 110 | 20 | 50 | 60 | MCQ 77, NAT 33 | 42/18/33/17 |
| 2025 | 130 | 110 | 20 | 50 | 60 | MCQ 73, NAT 37 | 40/14/31/25 |
| 2026 | 130 | 110 | 20 | 50 | 60 | MCQ 77, NAT 33 | 44/11/30/25 |

### DA

| Year | Questions read | Syllabus | GA | 1-mark | 2-mark | Types | Bands 1/2/3/4 |
|---|---|---|---|---|---|---|---|
| 2024 | 65 | 55 | 10 | 25 | 0 | MCQ 38, NAT 17 | 45/7/3/0 |
| 2025 | 65 | 55 | 10 | 25 | 30 | MCQ 43, NAT 12 | 20/14/18/3 |
| 2026 | 65 | 55 | 10 | 25 | 30 | MCQ 36, NAT 19 | 20/11/14/10 |

## 7. Concepts that repeat across years

**CS** — present in every year (8 of 20): Computer Organization and Architecture, Computer Networks, Programming and Data Structures, Theory of Computation, Operating System, Databases, Digital Logic, Compiler Design.

**CS** — appeared in only one year: none.

**DA** — present in every year (7 of 3): Probability and Statistics, Programming, Data Structures and Algorithms, Database Management and Warehousing, Linear Algebra, Supervised Learning, AI, Unsupervised Learning.

**DA** — appeared in only one year: none.

## 8. CS and DA overlap

Only the topics below carry the same name in both official syllabi. Everything else is unique to one paper, so CS notes cannot be reused for DA and the other way round.

| Topic | CS marks/yr | DA marks/yr | CS mean band | DA mean band |
|---|---|---|---|---|
| Probability and Statistics | 5.6 | 13.3 | 2.08 | 1.76 |
| Linear Algebra | 3.9 | 7.7 | 2.04 | 1.71 |

Beyond the shared names, the same *concept* turns up in both papers under different headings: sorting and searching (CS Algorithms, DA Programming/DS/Algorithms), relational algebra and SQL (CS Databases, DA Database Management and Warehousing), and probability (CS Probability and Statistics inside Engineering Mathematics, DA Probability and Statistics as its own section).

## 9. How much of each paper was read

| File | Sessions | Questions printed | Questions read | Syllabus questions | Text-uncertain |
|---|---|---|---|---|---|
| 2007_CS | 1 | 85 | 76 | 76 | 2 |
| 2008_CS | 1 | 85 | 64 | 64 | 1 |
| 2009_CS | 1 | 60 | 56 | 56 | 1 |
| 2010_CS | 1 | 65 | 54 | 45 | 0 |
| 2011_CS | 1 | 65 | 57 | 48 | 0 |
| 2012_CS | 1 | 65 | 65 | 55 | 0 |
| 2013_CS | 4 | 260 | 247 | 207 | 0 |
| 2014_CS | 3 | 195 | 181 | 151 | 8 |
| 2015_CS | 3 | 195 | 183 | 155 | 0 |
| 2016_CS | 1 | 65 | 65 | 55 | 0 |
| 2017_CS1 | 1 | 65 | 62 | 52 | 0 |
| 2017_CS2 | 1 | 65 | 65 | 55 | 0 |
| 2018_CS | 1 | 65 | 65 | 55 | 0 |
| 2019_CS | 1 | 65 | 54 | 44 | 1 |
| 2020_CS | 1 | 65 | 62 | 52 | 0 |
| 2021_CS | 2 | 130 | 130 | 90 | 0 |
| 2022_CS | 1 | 65 | 65 | 55 | 0 |
| 2023_CS | 1 | 65 | 64 | 54 | 0 |
| 2024_CS1 | 1 | 65 | 65 | 55 | 0 |
| 2024_CS2 | 1 | 65 | 65 | 55 | 0 |
| 2025_CS1 | 1 | 65 | 65 | 55 | 0 |
| 2025_CS2 | 1 | 65 | 65 | 55 | 0 |
| 2026_CS1 | 1 | 65 | 65 | 55 | 0 |
| 2026_CS2 | 1 | 65 | 65 | 55 | 0 |
| DA2024 | 1 | 65 | 65 | 55 | 0 |
| DA2025 | 1 | 65 | 65 | 55 | 0 |
| DA2026 | 1 | 65 | 65 | 55 | 0 |

Where the number read is below the number printed, the shortfall is a question whose number or stem the OCR could not recover cleanly. Those rows are not invented to fill the gap and are excluded from the quiz bank; the shortfall per file is stated here so the weightage figures can be read with it in view.
