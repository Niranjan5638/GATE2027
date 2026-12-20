# Data sources

## Official syllabus

| Item | Value |
| --- | --- |
| Portal | https://gate2027.iitm.ac.in |
| Organizing Institute | Indian Institute of Technology Madras |
| Syllabus index | https://gate2027.iitm.ac.in/exam_papers_and_syllabus |
| CS syllabus PDF | https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf |
| DA syllabus PDF | https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/DA_GATE2027_Syllabus.pdf |
| Retrieved | 20 December 2026 |
| Status | Confirmed official: the portal identifies IIT Madras as Organizing Institute, and the GATE offices of the other IITs point to it as the GATE 2027 site. It publishes both the CS and DA syllabi. |

The portal carries its own warning: *"The syllabi for the GATE 2027 test papers have been revised. Candidates
are advised to check the updated syllabi."* Every section title and topic title in `data/syllabus.json` is
quoted from these revised 2027 PDFs. Where the PDF uses a Unicode hyphen (U+2010/U+2011), the dataset uses
ASCII hyphen-minus; no other character is altered.

Split: **CS 10 sections / 61 topics**, **DA 7 sections / 60 topics**, 121 topics in total. A topic is one named
concept group as it appears in the official text, delimited by the official punctuation; where a single official
sentence enumerates distinct examinable techniques (for example "greedy, dynamic programming and
divide-and-conquer") each named technique is its own topic. Nothing is merged, dropped or added.

## Uploaded question papers

**Status: none of the 27 files is present in the build workspace.** The upload directory was empty at build
time, so no paper header could be read, and `data/papers.json` is an empty array rather than a set of guessed
rows. This section is the table that will be filled from the paper headers; it is not filled from memory, and
no year, session or page count below is inferred.

| # | File | Year | Paper | Session | Pages | Text layer | Total marks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| — | *(no uploads present)* | — | — | — | — | — | — |

Rules this table follows when the files are added:

1. Year, paper code (CS or DA), session/shift and page count are read from the **paper's own header**, never
   from the filename.
2. A page yielding fewer than 50 characters of extracted text is treated as scanned and OCR'd before it is read.
3. A file whose header cannot be read is marked **unidentified** and listed below rather than guessed at.
4. Marks are recorded only where they are printed on the paper; otherwise `null`.

## Missing years and sessions

Expected coverage: **CS 2007–2026**, **DA 2024–2026** (the paper's first three years).

Because no paper has been read yet, every expected session is currently missing. This list is generated from
`data/papers.json` on each build, so it shortens as papers are added:

- CS: 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023,
  2024, 2025, 2026 — all missing
- DA: 2024, 2025, 2026 — all missing

Missing sessions are left out of every chart rather than estimated. No paper found on the web is substituted
for a missing upload.

## Files that could not be read or identified

None recorded: no file was available to attempt. Any file that fails header extraction or OCR will be listed
here with the reason, and its questions will be excluded from every published count.

## Provenance chain

```
PDF (upload)  →  data/papers.json (one row per file: header-read year/paper/session/pages)
              →  data/pyq.json    (one row per question: file, page, qno, type, marks, topic id)
              →  scripts/build-data.mjs (marks per topic per year, shares, change, trend)
              →  dashboard, topic page block 9, ANALYSIS.md
```

Every marks figure, count and trend claim on the site resolves to rows in `data/pyq.json`, and every one of
those rows names a file and a page. `scripts/validate.mjs` re-derives the totals from the rows and fails the
build if the dashboard disagrees with them.
