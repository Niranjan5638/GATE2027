# DATA SOURCES

## Official syllabus

- Portal: https://gate2027.iitm.ac.in
- Syllabus index page: https://gate2027.iitm.ac.in/exam_papers_and_syllabus
- CS syllabus PDF: https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf
- DA syllabus PDF: https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/DA_GATE2027_Syllabus.pdf
- Retrieved: 2026-12-20. The portal is run by IIT Madras as the GATE 2027 organising institute, and it states that the syllabi have been revised for 2027.

Both syllabi are stored verbatim in `data/syllabus.json`. Topic titles and section titles are the official wording; nothing was merged, dropped or added.

## The 27 question papers

Year, paper code and session are read from each paper’s own header, never from the file name. Where a paper prints no year in its text layer, the year was read from the header graphic on page 1 (the GATE logo block), and that is noted in the evidence column.

| File | Year | Paper | Session | Pages | Text layer | Marks | Q printed | Header evidence |
|---|---|---|---|---|---|---|---|---|
| 2007_CS.pdf | 2007 | CS | Single (no session printed) | 21 | scanned | 150 | 85 | header p1: '2007 CS: Computer Science and Engineering ... Maximum Marks: 150 ... 85 objective type questions' |
| 2008_CS.pdf | 2008 | CS | Single (no session printed) | 18 | scanned | 150 | 85 | header p1: '2008 MAIN PAPER - CS ... Maximum Marks: 150' |
| 2009_CS.pdf | 2009 | CS | Single (no session printed) | 14 | scanned | 100 | 60 | header p1: '2009 CS ... Maximum Marks: 100' |
| 2010_CS.pdf | 2010 | CS | Single (no session printed) | 23 | scanned | 100 | 65 | header p1 graphic '2010' (OCR read it as '2014 (15)'); p1 text: 'There are a total of 65 questions carrying 100 marks' |
| 2011_CS.pdf | 2011 | CS | Single (booklet code A) | 17 | scanned | 100 | 65 | header p1: '2011 Question Booklet Code A ... Maximum Marks: 100' |
| 2012_CS.pdf | 2012 | CS | Single (booklet CS-A) | 19 | digital | 100 | 65 | header p1: '2012 Question Booklet Code CS-A ... Maximum Marks: 100' |
| 2013_CS.pdf | 2013 | CS | Sessions 1-4 in one file (booklets CS-A, CS-B, CS-C, CS-D) | 60 | digital (4 cover pages scanned) | 100 | 65 | session cover pages 'SESSION - 1..4'; booklet codes CS-A..CS-D; 'Maximum Marks: 100' |
| 2014_CS.pdf | 2014 | CS | SET-1, SET-2, SET-3 in one file | 67 | digital (3 cover pages scanned) | 100 | 65 | session covers 'SESSION - 1..3'; running headers 'GATE 2014 SET-1/2/3'; 'Maximum Marks: 100' |
| 2015_CS.pdf | 2015 | CS | 7th Feb Shift1; 7th Feb Shift2; 8th Feb Shift1 (three sessions in one file) | 79 | scanned (OCR) | 100 | 65 | 'Question Paper Name: CS: COMPUTER SCIENCE AND INFORMATION TECHNOLOGY 7th Feb Shift1/Shift2, 8th Feb Shift1'; 'Total Marks: 100.0'; year not printed in header - taken from PDF metadata (2015-02-20) |
| 2016_CS.pdf | 2016 | CS | Single paper, GA Set-5 and Set-6 both included | 45 | digital | 100 | 65 | header 'GATE 2016 General Aptitude - GA Set-5/Set-6'; 'CS(Set A)' |
| 2017_CS1.pdf | 2017 | CS | Session 1 (11 Feb 2017) | 27 | scanned (OCR) | 100 | 65 | header p1: 'Computer Science and Information Technology 11th Feb 2017 Session 1 ... Total Marks: 100' |
| 2017_CS2.pdf | 2017 | CS | Session 2 (11 Feb 2017) | 27 | scanned (OCR) | 100 | 65 | header p1: '... 11th Feb 2017 session 2 ... Total Marks: 100' |
| 2018_CS.pdf | 2018 | CS | Single paper (GA Set-3) | 26 | digital | 100 | 65 | header 'GATE 2018 General Aptitude (GA) Set-3'; 'GATE 2018 COMPUTER SCIENCE AND INFORMATION TECHNOLOGY' |
| 2019_CS.pdf | 2019 | CS | Single paper (GA Set-6) | 19 | scanned | 100 | 65 | header 'GATE 2019 General Aptitude (GA) Set-6' |
| 2020_CS.pdf | 2020 | CS | Single paper | 18 | scanned | 100 | 65 | header 'GATE 2020 Graduate Aptitude Test in Engineering 2020 IIT Delhi'; marks statements Q1-Q25 / Q26-Q55 |
| 2021_CS.pdf | 2021 | CS | Set-1 and Set-2 in one file | 91 | scanned | 100 | 65 | 'GATE 2021 ... IIT Bombay ... Computer Science and Information Technology (CS, Set-1/Set-2)' |
| 2022_CS.pdf | 2022 | CS | Single paper | 41 | digital | 100 | 65 | header 'GATE 2022 General Aptitude (GA)' |
| 2023_CS.pdf | 2023 | CS | Single paper | 69 | digital | 100 | 65 | header 'Computer Science and Information Technology (CS) ... Organizing Institute: IIT Kanpur'; year from running text (2023) and header watermark |
| 2024_CS1.pdf | 2024 | CS | Set 1 (CS1) | 36 | digital | 100 | 65 | header graphic 'GATE 2024 IISc Bengaluru'; 'Set 1 (CS1)' |
| 2024_CS2.pdf | 2024 | CS | Set 2 (CS2) | 40 | digital | 100 | 65 | header graphic 'GATE 2024 IISc Bengaluru'; 'Set 2 (CS2)' |
| 2025_CS1.pdf | 2025 | CS | Set 1 (CS1) | 64 | digital | 100 | 65 | header graphic 'GATE 2025 IIT Roorkee'; 'Computer Science and Information Technology (CS1)' |
| 2025_CS2.pdf | 2025 | CS | Set 2 (CS2) | 48 | digital | 100 | 65 | header graphic 'GATE 2025 IIT Roorkee'; '(CS2)' |
| 2026_CS1.pdf | 2026 | CS | Set 1 (CS1) | 46 | digital | 100 | 65 | header graphic 'GATE 2026 IIT Guwahati'; 'Computer Science & Information Technology (CS1)' |
| 2026_CS2.pdf | 2026 | CS | Set 2 (CS2) | 42 | digital | 100 | 65 | header graphic 'GATE 2026 IIT Guwahati'; '(CS2)' |
| DA2024.pdf | 2024 | DA | Single paper | 41 | digital | 100 | 65 | header graphic 'GATE 2024 IISc Bengaluru'; 'Data Science and Artificial Intelligence (DA)' |
| DA2025.pdf | 2025 | DA | Single paper | 34 | digital | 100 | 65 | header 'Data Science & Artificial Intelligence - DA'; year from running text (2025) |
| DA2026.pdf | 2026 | DA | Single paper | 39 | digital | 100 | 65 | header 'Data Science & Artificial Intelligence (DA)'; year from running text (2026) |

## Coverage against the ranges asked for

The brief asks for CS 2007–2026 and DA 2024–2026.

- CS years present: 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026.
- CS years missing from 2007–2026: none.
- DA years present: 2024, 2025, 2026.
- DA years missing from 2024–2026: none.

### Sessions found per year

| Paper | Year | Sessions in the corpus | Files |
|---|---|---|---|
| CS | 2007 | Single | 2007_CS.pdf |
| CS | 2008 | Single | 2008_CS.pdf |
| CS | 2009 | Single | 2009_CS.pdf |
| CS | 2010 | Single | 2010_CS.pdf |
| CS | 2011 | Single | 2011_CS.pdf |
| CS | 2012 | Single | 2012_CS.pdf |
| CS | 2013 | Session 1; Session 2; Session 3; Session 4 | 2013_CS.pdf |
| CS | 2014 | Session 1; Session 2; Session 3 | 2014_CS.pdf |
| CS | 2015 | Session 1; Session 2; Session 3 | 2015_CS.pdf |
| CS | 2016 | Single | 2016_CS.pdf |
| CS | 2017 | Single | 2017_CS1.pdf, 2017_CS2.pdf |
| CS | 2018 | Single | 2018_CS.pdf |
| CS | 2019 | Single | 2019_CS.pdf |
| CS | 2020 | Single | 2020_CS.pdf |
| CS | 2021 | Session 1; Session 2 | 2021_CS.pdf |
| CS | 2022 | Single | 2022_CS.pdf |
| CS | 2023 | Single | 2023_CS.pdf |
| CS | 2024 | Single | 2024_CS1.pdf, 2024_CS2.pdf |
| CS | 2025 | Single | 2025_CS1.pdf, 2025_CS2.pdf |
| CS | 2026 | Single | 2026_CS1.pdf, 2026_CS2.pdf |
| DA | 2024 | Single | DA2024.pdf |
| DA | 2025 | Single | DA2025.pdf |
| DA | 2026 | Single | DA2026.pdf |

Note on sessions: the 2013 file carries four sessions (booklets CS-A to CS-D), 2014 three (SET-1 to SET-3), 2015 three (7 Feb Shift 1, 7 Feb Shift 2, 8 Feb Shift 1), 2016 both GA sets, and 2021 two (Set-1, Set-2). Those are recorded as printed on the covers; nothing was merged.

## Questions whose marks are not printed on the paper

| File | Questions with no printed marks | Where |
|---|---|---|
| DA2024.pdf | 30 | Q36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47… |

These rows keep `marks: null`. The brief asks for exactly this rather than inferring a figure from a marking scheme, so no value was filled in. The largest gap is DA2024: that paper prints marks statements only for Q1-Q5, Q6-Q10 and Q11-Q35, so its 30 two-mark questions (Q36-Q65, 60 marks) carry no printed marks and DA 2024 is therefore understated in every weightage figure.

## Answer keys

Answers are published only where a source can be named. 437 of 2206 questions carry one.

| File | Answers | Source |
|---|---|---|
| 2015_CS.pdf | 130 | printed on the paper: answer key embedded beside the question, page 6 |
| 2017_CS2.pdf | 26 | printed on the paper: official answer-key table, page 26 |
| 2018_CS.pdf | 55 | official GATE 2018 answer key (IIT Guwahati), mirrored at gatenotes.in/GATE-Paper/GATE-Paper-2018/Answer-Key/CS_Key.pdf |
| 2019_CS.pdf | 54 | printed on the paper: official answer-key table, page 17 |
| 2020_CS.pdf | 42 | printed on the paper: official answer-key table, page 17 |
| 2021_CS.pdf | 130 | printed on the paper: official answer-key table, page 89 |

Two kinds of source appear above:

- **Printed on the paper.** Several of the uploaded papers carry their own answer key: 2015 prints the key beside each question, and 2017 (Set 2), 2019, 2020 and 2021 print an official answer-key table at the end. Those pages are part of the paper, so the answer is read straight off the page cited in each row.
- **Official key, external mirror.** GATE 2018’s key was read from a mirror of the official IIT Guwahati key at gatenotes.in, after checking that its MCQ/NAT pattern matches this paper question for question (55 of 55 agree). A key that failed that check would have been rejected rather than used.

Where no verified key was found, the answer field is left null and the site says so rather than guessing. That covers the remaining papers.

## How every question was tagged

No question is left untagged. Two declared rules are used, in order:

1. **Keyword rules** over the question text, with the rule table and weights published in `app/../scripts` history and in ANALYSIS.md. This covers the large majority.
2. **Nearest neighbour fallback** for questions whose text is too short or too formula-heavy for the keyword rules: the question is given the topic of the most similar already-tagged question in the same paper, by TF-IDF cosine similarity. The method and the similarity score are stored on every such row in `topic_method` and `topic_similarity`.

General Aptitude questions are recorded on a declared bucket, `ga-general-aptitude`, so that no question is dropped, but that bucket is outside both syllabi and is excluded from every weightage, trend and priority figure.

## Files that could not be read or identified

- Every one of the 27 files was identified from its header. No file was left unidentified, and no file was substituted from the web.
- 2015_CS.pdf prints no year anywhere in its text: its header reads "Question Paper Name: CS: COMPUTER SCIENCE AND INFORMATION TECHNOLOGY 7th Feb Shift1". The year 2015 was taken from the PDF metadata (creation date 2015-02-20) and is flagged in the table above.
- 2010_CS.pdf: the OCR of page 1 misreads the header year as "2014 (15)". The page image shows "2010" in the top-left corner, and the rest of the header (65 questions, 100 marks) matches the 2010 pattern; the year is recorded as 2010.
- Pages with fewer than 50 characters of extractable text were treated as scans and put through OCR before anything was read from them. Files that needed this: 2007, 2008, 2009, 2010, 2011, 2015, 2017 (both), 2019, 2020 and 2021 in full; 2013, 2014 and 2015 on their cover pages only.

### Questions that could not be read cleanly

| File | Printed | Read | Shortfall |
|---|---|---|---|
| 2007_CS | 85 | 76 | 9 |
| 2008_CS | 85 | 64 | 21 |
| 2009_CS | 60 | 56 | 4 |
| 2010_CS | 65 | 54 | 11 |
| 2011_CS | 65 | 57 | 8 |
| 2013_CS | 260 | 247 | 13 |
| 2014_CS | 195 | 187 | 8 |
| 2015_CS | 195 | 183 | 12 |
| 2017_CS1 | 65 | 62 | 3 |
| 2019_CS | 65 | 54 | 11 |
| 2020_CS | 65 | 62 | 3 |
| 2023_CS | 65 | 64 | 1 |

The shortfall is a question whose number or stem the OCR could not recover. Those questions are not invented, are not counted anywhere, and are listed here so the weightage figures can be read with the gap in view.
