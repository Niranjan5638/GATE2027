# Topic page content specification

You are writing one JSON file per syllabus topic for a static study site. The file is
rendered by a React component that prints nine blocks in a fixed order. The JSON you
write *is* the page.

## File rules

- One file per topic: `data/topics/<topic-id>.json`, named exactly the id you are given.
- UTF-8, valid JSON, no comments, no trailing commas. `python3 -c "import json;json.load(open(f))"` must pass.
- `id` must equal the id you were given, character for character.
- `title` must equal the official syllabus wording you were given, character for character.

## Required shape

```json
{
  "id": "cs.s05.t03-greedy",
  "title": "Greedy",
  "whatItIs": ["paragraph 1", "paragraph 2", "..."],
  "analogy": { "title": "short label", "text": "one paragraph" },
  "diagram": { "kind": "concept-map", "component": "concept-map",
               "caption": "what the reader is looking at",
               "nodes": [{ "id": "a", "label": "label", "note": "optional", "group": "key" }],
               "edges": [{ "from": "a", "to": "b", "label": "optional" }] },
  "formal": {
    "definition": "precise definition, one paragraph",
    "formulas": [{ "name": "what it is", "latex": "T(n)=2T(n/2)+n", "note": "when it applies" }]
  },
  "worked": {
    "prompt": "the question, with real numbers",
    "steps": [{ "text": "step 1", "math": "optional latex" }],
    "answer": "the final answer, stated plainly"
  },
  "procedure": { "title": "How to answer the standard exam question", "steps": ["...", "..."] },
  "traps": [{ "trap": "the mistake", "engineered": "how the wrong option is built", "fix": "what to do" }],
  "quiz": [{ "q": "question", "options": ["A", "B", "C", "D"], "answer": 1, "solution": "worked reasoning" }]
}
```

## Content rules

1. **Blocks.** `whatItIs` 4–6 paragraphs; the first two sentences must contain no jargon.
   `analogy` one concrete everyday scene, specific to the concept (not "think of it like a
   library" for every topic). `formal` definition plus 2–4 formula cards — if the topic
   genuinely has no formula, give one identity or complexity statement rather than
   inventing notation. `worked` at least 4 numbered steps with real numbers, every
   arithmetic step shown. `procedure` 5–8 steps for the standard exam question type.
   `traps` 3–5 items, each naming the mistake, the distractor it produces, and the fix.
   `quiz` 3–5 items, each with 4 options, a 0-based `answer` index, and a solution that
   shows the reasoning.
2. **Length.** Prose must land between **1,500 and 2,500 words** by the site's own counter
   (quiz text and code are excluded). Run the checker and iterate until it passes:
   `python3 scripts/count_topic.py data/topics/<id>.json`
3. **Maths.** Inline maths inside prose uses `$...$`. Display maths lives in a `latex`
   field as raw LaTeX with no `$` delimiters. Use KaTeX-safe LaTeX.
4. **No PYQ claims.** Do not name a year, session, question number, marks or "frequently
   asked in 2019" anywhere. Question-paper data is compiled separately from the actual
   PDFs; any year or mark you write would be fabricated. Block 9 of the page (PYQ links
   and weightage) is generated from that data and is not part of your JSON.
5. **No invented citations, books, page numbers, statistics or "research shows"**.
   Do not link out. Do not mention this spec, the site build, or your own process.
6. **Accuracy over decoration.** Every formula must be correct and every worked example
   must be arithmetically checkable. If a claim is contested or approximate, say so.
7. **Reader.** Someone starting from zero who learns from pictures. Define each symbol the
   first time it appears. Short sentences. No filler openers ("In today's world…").

## Diagram rules

- Default `kind: "concept-map"` with `component: "concept-map"`: you supply 5–9 nodes and
  the edges between them, with short labels. Nodes without coordinates are laid out in
  layers automatically, so describe the concept's structure, not a picture.
- Some topics are told which interactive component to use instead (`kind: "sim"` or
  `"lab"`, with the `component` name given to you). For those, still write a `caption`
  that tells the reader what to do with the control, and put any parameters the component
  needs in `"params"`.

## Before you finish

For every file you write, run:

```
python3 scripts/count_topic.py data/topics/<id>.json
```

It must print `STATUS: complete`. Fix the file and re-run until it does. Report in your
final summary: each topic id, its word count, and its status.
