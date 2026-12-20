#!/usr/bin/env python3
"""Word count + block check for a topic content file. Same rule the build uses.

Usage: python3 scripts/count_topic.py data/topics/<id>.json
"""
import json, sys

BLOCKS = [
    ("whatItIs", lambda t: isinstance(t.get("whatItIs"), list) and len(t["whatItIs"]) >= 1),
    ("analogy", lambda t: bool(t.get("analogy", {}).get("text"))),
    ("diagram", lambda t: bool(t.get("diagram", {}).get("component"))),
    ("formal", lambda t: bool(t.get("formal", {}).get("definition")) and isinstance(t.get("formal", {}).get("formulas"), list)),
    ("worked", lambda t: len(t.get("worked", {}).get("steps", [])) >= 2 and bool(t.get("worked", {}).get("answer"))),
    ("procedure", lambda t: len(t.get("procedure", {}).get("steps", [])) >= 2),
    ("traps", lambda t: len(t.get("traps", [])) >= 2),
    ("quiz", lambda t: len(t.get("quiz", [])) >= 3 and all(
        len(q.get("options", [])) >= 2 and isinstance(q.get("answer"), int) and q.get("solution") for q in t["quiz"])),
]


def words(t):
    chunks = []

    def push(s):
        if isinstance(s, str):
            chunks.append(s)

    for p in t.get("whatItIs", []):
        push(p)
    push(t.get("analogy", {}).get("title"))
    push(t.get("analogy", {}).get("text"))
    push(t.get("formal", {}).get("definition"))
    for f in t.get("formal", {}).get("formulas", []):
        push(f.get("name"))
        push(f.get("note"))
    push(t.get("worked", {}).get("prompt"))
    for s in t.get("worked", {}).get("steps", []):
        push(s.get("text"))
    push(t.get("worked", {}).get("answer"))
    push(t.get("procedure", {}).get("title"))
    for s in t.get("procedure", {}).get("steps", []):
        push(s)
    for x in t.get("traps", []):
        push(x.get("trap"))
        push(x.get("engineered"))
        push(x.get("fix"))
    return len(" ".join(chunks).split())


def main():
    path = sys.argv[1]
    t = json.load(open(path))
    w = words(t)
    missing = [n for n, test in BLOCKS if not test(t)]
    ok = 1500 <= w <= 2500 and not missing
    print(f"{path}")
    print(f"  words: {w}   band: 1500-2500   {'OK' if 1500 <= w <= 2500 else 'OUT OF BAND'}")
    print(f"  blocks present: {[n for n, _ in BLOCKS if n not in missing]}")
    print(f"  blocks missing: {missing if missing else 'none'}")
    print(f"  quiz items: {len(t.get('quiz', []))}")
    print(f"  STATUS: {'complete' if ok else 'INCOMPLETE'}")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
