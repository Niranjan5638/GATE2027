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

Years in the corpus: 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026. Total syllabus marks analysed: 2007: 132.0, 2008: 123.0, 2009: 92.0, 2010: 69.0, 2011: 73.0, 2012: 85.0, 2013: 314.0, 2014: 246.0, 2015: 239.0, 2016: 85.0, 2017: 175.0, 2018: 85.0, 2019: 73.0, 2020: 79.0, 2021: 150.0, 2022: 85.0, 2023: 83.0, 2024: 170.0, 2025: 170.0, 2026: 170.0.

| # | Topic | Subject | Questions | Marks/yr | Share | Δ first→last | Variance | Mean band | Priority |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Computer Organization and Architecture | Computer Organization and Architecture | 211 | 17.9 | 13.4% | 0.1 | 0.0015 | 2.65 | 0.898 |
| 2 | Computer Networks | Computer Networks | 207 | 16.3 | 11.8% | 2.7 | 0.0015 | 2.27 | 0.807 |
| 3 | Programming and Data Structures | Programming and Data Structures | 197 | 15.4 | 11.8% | 2.2 | 0.0013 | 2.42 | 0.784 |
| 4 | Operating System | Operating System | 155 | 12.3 | 8.8% | -0.9 | 0.0003 | 2.55 | 0.674 |
| 5 | Theory of Computation | Theory of Computation | 155 | 12.6 | 10.1% | -4.1 | 0.0012 | 2.08 | 0.647 |
| 6 | Databases | Databases | 124 | 10.4 | 7.7% | -0.5 | 0.0003 | 2.57 | 0.600 |
| 7 | Digital Logic | Digital Logic | 142 | 10.9 | 7.7% | -5.5 | 0.0011 | 2.02 | 0.580 |
| 8 | Algorithms | Algorithms | 136 | 10.7 | 7.7% | 2.1 | 0.0008 | 2.13 | 0.578 |
| 9 | Discrete Mathematics | Engineering Mathematics | 129 | 10.2 | 7.6% | -3.5 | 0.0011 | 1.98 | 0.546 |
| 10 | Probability and Statistics | Engineering Mathematics | 78 | 6.0 | 4.5% | -1.0 | 0.0007 | 2.10 | 0.390 |
| 11 | Compiler Design | Compiler Design | 61 | 4.5 | 3.2% | 5.7 | 0.0003 | 2.00 | 0.324 |
| 12 | Linear Algebra | Engineering Mathematics | 51 | 3.9 | 3.1% | 0.5 | 0.0004 | 1.98 | 0.299 |
| 13 | Calculus | Engineering Mathematics | 59 | 4.0 | 2.5% | 2.2 | 0.0003 | 1.61 | 0.275 |

**Rising:** Compiler Design (5.7 points); Computer Networks (2.7 points); Calculus (2.2 points).

**Falling:** Digital Logic (-5.5 points); Theory of Computation (-4.1 points); Discrete Mathematics (-3.5 points).

**One-year spikes, not trends:** Computer Organization and Architecture (peak 2013), Computer Networks (peak 2015), Programming and Data Structures (peak 2015), Operating System (peak 2013), Theory of Computation (peak 2013), Databases (peak 2013), Digital Logic (peak 2014), Algorithms (peak 2013), Discrete Mathematics (peak 2013), Probability and Statistics (peak 2017), Compiler Design (peak 2013), Linear Algebra (peak 2015), Calculus (peak 2015).

## 4.2 DA — top topics by marks per year

Years in the corpus: 2024, 2025, 2026. Total syllabus marks analysed: 2024: 25.0, 2025: 85.0, 2026: 85.0.

| # | Topic | Subject | Questions | Marks/yr | Share | Δ first→last | Variance | Mean band | Priority |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Programming, Data Structures and Algorithms | Programming, Data Structures and Algorithms | 45 | 17.3 | 25.1% | 10.6 | 0.0019 | 2.02 | 0.852 |
| 2 | Probability and Statistics | Probability and Statistics | 33 | 13.3 | 20.4% | -1.2 | 0.0002 | 1.76 | 0.670 |
| 3 | Database Management and Warehousing | Database Management and Warehousing | 20 | 9.0 | 12.5% | 9.7 | 0.0016 | 2.40 | 0.543 |
| 4 | Linear Algebra | Linear Algebra | 19 | 8.3 | 12.6% | -3.8 | 0.0015 | 1.63 | 0.459 |
| 5 | Supervised Learning | Machine Learning | 18 | 7.0 | 11.1% | 0.9 | 0.0004 | 2.00 | 0.433 |
| 6 | AI | AI | 10 | 3.7 | 7.1% | -7.3 | 0.0012 | 1.40 | 0.253 |
| 7 | Calculus and Optimization | Calculus and Optimization | 13 | 3.7 | 6.2% | -6.8 | 0.0013 | 1.31 | 0.246 |
| 8 | Unsupervised Learning | Machine Learning | 7 | 2.7 | 5.0% | -2.1 | 0.0008 | 1.57 | 0.226 |

**Rising:** Programming, Data Structures and Algorithms (10.6 points); Database Management and Warehousing (9.7 points); Supervised Learning (0.9 points).

**Falling:** AI (-7.3 points); Calculus and Optimization (-6.8 points); Linear Algebra (-3.8 points).

**One-year spikes, not trends:** Database Management and Warehousing (peak 2026), Linear Algebra (peak 2025), Supervised Learning (peak 2026), Calculus and Optimization (peak 2025), Unsupervised Learning (peak 2026).

## 5. Difficulty distribution per topic

| Topic | Band 1 | Band 2 | Band 3 | Band 4 | Mean band |
|---|---|---|---|---|---|
| Computer Organization and Architecture (CS) | 23% | 19% | 28% | 29% | 2.65 |
| Computer Networks (CS) | 39% | 15% | 26% | 20% | 2.27 |
| Programming and Data Structures (CS) | 31% | 24% | 16% | 28% | 2.42 |
| Operating System (CS) | 30% | 16% | 25% | 30% | 2.55 |
| Theory of Computation (CS) | 39% | 23% | 29% | 9% | 2.08 |
| Databases (CS) | 25% | 19% | 29% | 27% | 2.57 |
| Digital Logic (CS) | 44% | 20% | 24% | 11% | 2.02 |
| Algorithms (CS) | 40% | 19% | 27% | 13% | 2.13 |
| Discrete Mathematics (CS) | 42% | 24% | 28% | 6% | 1.98 |
| Probability and Statistics (CS) | 45% | 14% | 27% | 14% | 2.10 |
| Compiler Design (CS) | 44% | 18% | 31% | 7% | 2.00 |
| Linear Algebra (CS) | 47% | 20% | 22% | 12% | 1.98 |
| Calculus (CS) | 59% | 27% | 7% | 7% | 1.61 |
| Programming, Data Structures and Algorithms (DA) | 44% | 22% | 20% | 13% | 2.02 |
| Probability and Statistics (DA) | 55% | 18% | 24% | 3% | 1.76 |
| Database Management and Warehousing (DA) | 30% | 20% | 30% | 20% | 2.40 |
| Linear Algebra (DA) | 58% | 21% | 21% | 0% | 1.63 |
| Supervised Learning (DA) | 44% | 22% | 22% | 11% | 2.00 |
| AI (DA) | 70% | 20% | 10% | 0% | 1.40 |
| Calculus and Optimization (DA) | 77% | 15% | 8% | 0% | 1.31 |
| Unsupervised Learning (DA) | 71% | 0% | 29% | 0% | 1.57 |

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
| 2014 | 187 | 157 | 30 | 68 | 89 | MCQ 97, NAT 60 | 62/23/46/26 |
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

**CS** — present in every year (8 of 20): Computer Organization and Architecture, Computer Networks, Programming and Data Structures, Operating System, Theory of Computation, Databases, Digital Logic, Compiler Design.

**CS** — appeared in only one year: none.

**DA** — present in every year (8 of 3): Programming, Data Structures and Algorithms, Probability and Statistics, Database Management and Warehousing, Linear Algebra, Supervised Learning, AI, Calculus and Optimization, Unsupervised Learning.

**DA** — appeared in only one year: none.

## 8. CS and DA overlap

Only the topics below carry the same name in both official syllabi. Everything else is unique to one paper, so CS notes cannot be reused for DA and the other way round.

| Topic | CS marks/yr | DA marks/yr | CS mean band | DA mean band |
|---|---|---|---|---|
| Probability and Statistics | 6.0 | 13.3 | 2.10 | 1.76 |
| Linear Algebra | 3.9 | 8.3 | 1.98 | 1.63 |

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
| 2014_CS | 3 | 195 | 187 | 157 | 1 |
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
