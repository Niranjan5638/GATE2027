#!/usr/bin/env python3
"""Build data/syllabus.json from the official GATE 2027 syllabus PDFs.

Every topic title is a verbatim substring of the official syllabus text
(quoted from the PDF at gate2027.iitm.ac.in). Section text is reproduced
in full so any title can be checked against its source.
"""
import json, os, re, sys

OUT = os.path.join(os.path.dirname(__file__), "..", "data", "syllabus.json")

META = {
    "exam": "GATE 2027",
    "organising_institute": "Indian Institute of Technology Madras",
    "source_portal": "https://gate2027.iitm.ac.in",
    "source_index_page": "https://gate2027.iitm.ac.in/exam_papers_and_syllabus",
    "source_documents": {
        "CS": "https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf",
        "DA": "https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/DA_GATE2027_Syllabus.pdf",
    },
    "retrieved": "2026-12-20",
    "verbatim_warning": (
        "The GATE 2027 portal states: 'The syllabi for the GATE 2027 test papers have "
        "been revised. Candidates are advised to check the updated syllabi.' The titles "
        "below are quoted from the revised GATE 2027 syllabus PDFs, not from earlier years."
    ),
    "hyphen_note": (
        "Where the official PDF uses a Unicode hyphen (U+2010/U+2011), this dataset "
        "uses ASCII hyphen-minus. No other character is altered; wording and "
        "punctuation are otherwise verbatim."
    ),
    "granularity_rule": (
        "A topic is one named concept group as it appears in the official text, delimited by "
        "the official punctuation. Where a single official sentence enumerates distinct "
        "examinable techniques (e.g. 'greedy, dynamic programming and divide-and-conquer') "
        "each named technique is its own topic. Titles are verbatim; nothing is merged, "
        "dropped or added."
    ),
}

# (section title, full verbatim section text, [(topic title verbatim, one-line gloss)])
CS = [
    ("Engineering Mathematics",
     "Discrete Mathematics: Propositional and first order logic. Sets, relations, functions, partial orders and lattices. Monoids, Groups. Graphs: connectivity, matching, colouring. Combinatorics: counting, recurrence relations, generating functions. Linear Algebra: Matrices, determinants, system of linear equations, eigenvalues and eigenvectors, LU decomposition. Calculus: Limits, continuity and differentiability, Maxima and minima, Mean value theorem, Integration. Probability and Statistics: Random variables, Uniform, normal, exponential, Poisson and binomial distributions. Mean, median, mode and standard deviation. Conditional probability and Bayes theorem.",
     [("Propositional and first order logic", "Statements, connectives, quantifiers, validity and proof"),
      ("Sets, relations, functions, partial orders and lattices", "Set algebra, relation properties, orderings, lattice laws"),
      ("Monoids, Groups", "Algebraic structures, closure, identity, inverses, subgroups"),
      ("Graphs: connectivity, matching, colouring", "Paths, components, matchings, chromatic number"),
      ("Combinatorics: counting, recurrence relations, generating functions", "Counting rules, recurrences, generating-function tricks"),
      ("Linear Algebra: Matrices, determinants, system of linear equations, eigenvalues and eigenvectors, LU decomposition", "Rank, solvability, determinants, eigenpairs, LU factorisation"),
      ("Calculus: Limits, continuity and differentiability", "Limits, continuity tests, derivatives"),
      ("Maxima and minima, Mean value theorem, Integration", "Extrema, MVT consequences, definite integrals"),
      ("Random variables, Uniform, normal, exponential, Poisson and binomial distributions", "Discrete and continuous distributions and their moments"),
      ("Mean, median, mode and standard deviation", "Descriptive statistics and spread"),
      ("Conditional probability and Bayes theorem", "Conditioning, independence, posterior updating")]),
    ("Digital Logic",
     "Boolean algebra and minimization – algebraic technique, Karnaugh map, tabular method. Design of combinational and sequential circuits. Number representation and arithmetic (fixed and floating point).",
     [("Boolean algebra and minimization – algebraic technique, Karnaugh map, tabular method", "Boolean laws, K-map grouping, Quine-McCluskey minimisation"),
      ("Design of combinational and sequential circuits", "Adders, multiplexers, flip-flops, counters, state machines"),
      ("Number representation and arithmetic (fixed and floating point)", "Two's complement, IEEE 754, overflow and rounding")]),
    ("Computer Organization and Architecture",
     "Instruction set and addressing modes. Design of arithmetic and logic unit (ALU). Design of control unit – hardwired and microprogrammed. Memory interfacing and hierarchy: performance, cache memory mapping. I/O interface (interrupt and DMA). Instruction pipelining, pipeline hazards.",
     [("Instruction set and addressing modes", "Instruction formats, effective address computation"),
      ("Design of arithmetic and logic unit (ALU)", "Adders, carry lookahead, ALU control lines"),
      ("Design of control unit – hardwired and microprogrammed", "Control signal generation, micro-instruction sequencing"),
      ("Memory interfacing and hierarchy: performance, cache memory mapping", "AMAT, direct/associative/set-associative mapping, replacement"),
      ("I/O interface (interrupt and DMA)", "Polling vs interrupt, DMA transfer accounting"),
      ("Instruction pipelining, pipeline hazards", "Speedup, structural/data/control hazards, stalls, forwarding")]),
    ("Programming and Data Structures",
     "Programming in C. Recursion. Arrays, stacks, queues, linked lists, trees, binary search trees, binary heaps, graphs.",
     [("Programming in C", "Pointers, arrays, strings, storage classes, parameter passing"),
      ("Recursion", "Recursion trees, recurrence from code, stack depth"),
      ("Arrays, stacks, queues, linked lists", "Array addressing, LIFO/FIFO, list pointer surgery"),
      ("Trees, binary search trees, binary heaps", "Traversals, BST operations, heap order and build-heap cost"),
      ("Graphs", "Adjacency matrix vs list, degrees, storage cost")]),
    ("Algorithms",
     "Searching, sorting, hashing. Asymptotic worst case time and space complexity. Algorithm design techniques: greedy, dynamic programming and divide‐and‐conquer. Graph traversals, minimum spanning trees, shortest paths.",
     [("Searching, sorting, hashing", "Binary search, comparison sorting bounds, hash collisions"),
      ("Asymptotic worst case time and space complexity", "Big-O/Theta/Omega, recurrences, master theorem"),
      ("Greedy", "Exchange argument, activity selection, fractional knapsack"),
      ("Dynamic programming", "Optimal substructure, overlapping subproblems, memo tables"),
      ("Divide-and-conquer", "Split-solve-combine, recurrence solving"),
      ("Graph traversals", "BFS/DFS order, timings, applications"),
      ("Minimum spanning trees", "Cut property, Prim and Kruskal"),
      ("Shortest paths", "Dijkstra, Bellman-Ford, Floyd-Warshall")]),
    ("Theory of Computation",
     "Regular expressions and finite automata. Context-free grammars and push-down automata. Regular and context-free languages, pumping lemma. Turing machines and undecidability.",
     [("Regular expressions and finite automata", "RE to NFA to DFA, minimisation, closure properties"),
      ("Context-free grammars and push-down automata", "Derivations, ambiguity, CFG-PDA equivalence"),
      ("Regular and context-free languages, pumping lemma", "Non-regularity and non-context-freeness proofs"),
      ("Turing machines and undecidability", "TM variants, decidability, reductions, halting problem")]),
    ("Compiler Design",
     "Lexical analysis, parsing, syntax-directed translation. Runtime environments. Intermediate code generation. Local optimisation, Data flow analyses: constant propagation, liveness analysis, common sub expression elimination.",
     [("Lexical analysis", "Tokens, regex to DFA scanners, longest match"),
      ("Parsing, syntax-directed translation", "LL(1), LR(0)/SLR/CLR/LALR, conflicts, attribute evaluation"),
      ("Runtime environments", "Activation records, calling sequences, parameter passing, scoping"),
      ("Intermediate code generation", "Three-address code, quadruples, control-flow translation"),
      ("Local optimisation", "Basic blocks, DAGs, peephole, strength reduction"),
      ("Data flow analyses: constant propagation, liveness analysis, common sub expression elimination", "Data-flow equations, lattice, fixed point, available expressions")]),
    ("Operating System",
     "System calls, processes, threads, inter‐process communication, concurrency and synchronization. Deadlock. CPU and I/O scheduling. Memory management and virtual memory. File systems.",
     [("System calls, processes, threads", "Process states, PCB, context switch, thread models"),
      ("Inter-process communication, concurrency and synchronization", "Semaphores, mutexes, monitors, classic problems"),
      ("Deadlock", "Four conditions, RAG, Banker's algorithm"),
      ("CPU and I/O scheduling", "FCFS, SJF, SRTF, RR, priority; waiting and turnaround times"),
      ("Memory management and virtual memory", "Paging, segmentation, page replacement, EMAT, thrashing"),
      ("File systems", "Inodes, allocation methods, directory structures, disk scheduling")]),
    ("Databases",
     "ER‐model. Relational model: relational algebra, tuple calculus, SQL. Integrity constraints, normal forms. File organization, indexing (e.g., B and B+ trees). Transactions and concurrency control.",
     [("ER-model", "Entities, relationships, cardinality, weak entities, ER to tables"),
      ("Relational model: relational algebra, tuple calculus, SQL", "Operators, queries, nested SQL, aggregation"),
      ("Integrity constraints, normal forms", "FDs, closure, 2NF/3NF/BCNF decomposition"),
      ("File organization, indexing (e.g., B and B+ trees)", "Heap/sequential/hash files, B+ tree order and height"),
      ("Transactions and concurrency control", "ACID, serialisability, 2PL, timestamp ordering, recovery")]),
    ("Computer Networks",
     "Principles of Layering; Basics of switching (circuit, packet and virtual circuit) and performance metrics; Data link layer: error detection, Medium Access Control, Ethernet; Distance vector and link state routing; IPv4 - Fragmentation, CIDR Notation, Network Address Translation; TCP- flow control and congestion control, socket API; DNS and HTTP.",
     [("Principles of Layering", "OSI and TCP/IP layers, encapsulation, service models"),
      ("Basics of switching (circuit, packet and virtual circuit) and performance metrics", "Delay, throughput, bandwidth-delay product"),
      ("Data link layer: error detection, Medium Access Control, Ethernet", "CRC, parity, CSMA/CD, framing"),
      ("Distance vector and link state routing", "Bellman-Ford updates, Dijkstra, count-to-infinity"),
      ("IPv4 - Fragmentation, CIDR Notation, Network Address Translation", "Subnetting, longest prefix match, NAT tables"),
      ("TCP- flow control and congestion control, socket API", "Sliding window, slow start, AIMD, socket calls"),
      ("DNS and HTTP", "Resolution steps, caching, request/response, persistent connections")]),
]

DA = [
    ("Probability and Statistics",
     "Counting (permutation and combinations), probability axioms, Sample space, events, independent events, mutually exclusive events, marginal, conditional and joint probability, Bayes Theorem, conditional expectation and variance, mean, median, mode and standard deviation, correlation, and covariance, random variables, discrete random variables and probability mass functions, uniform, Bernoulli, binomial distribution, Continuous random variables and probability distribution function, uniform, exponential, Poisson, normal, standard normal, t-distribution, chi-squared distributions, cumulative distribution function, Conditional PDF, Central limit theorem, confidence interval, z-test, t-test, chi-squared test.",
     [("Counting (permutation and combinations)", "Permutations, combinations, arrangements with repetition"),
      ("probability axioms, Sample space, events, independent events, mutually exclusive events", "Kolmogorov axioms, set events, independence"),
      ("marginal, conditional and joint probability", "Joint tables, marginals, conditioning"),
      ("Bayes Theorem", "Prior, likelihood, posterior, base-rate traps"),
      ("conditional expectation and variance", "E[X|Y], law of total expectation and variance"),
      ("mean, median, mode and standard deviation", "Centre and spread, effect of transformations"),
      ("correlation, and covariance", "Covariance algebra, correlation coefficient bounds"),
      ("random variables, discrete random variables and probability mass functions", "PMF, support, expectation of a discrete RV"),
      ("uniform, Bernoulli, binomial distribution", "Discrete families and their moments"),
      ("Continuous random variables and probability distribution function, uniform, exponential, Poisson, normal, standard normal, t-distribution, chi-squared distributions", "Continuous families, densities, standardisation"),
      ("cumulative distribution function, Conditional PDF", "CDF properties, density from CDF, conditional density"),
      ("Central limit theorem", "Sample-mean convergence, standard error"),
      ("confidence interval", "Interval construction, margin of error, interpretation"),
      ("z-test, t-test, chi-squared test", "Hypothesis testing machinery and test selection")]),
    ("Linear Algebra",
     "Vector space, subspaces, linear dependence and independence of vectors, matrices, projection matrix, orthogonal matrix, idempotent matrix, partition matrix and their properties, quadratic forms, systems of linear equations and solutions; Gaussian elimination, eigenvalues and eigenvectors, determinant, rank, nullity, projections, LU decomposition, singular value decomposition.",
     [("Vector space, subspaces, linear dependence and independence of vectors", "Axioms, span, basis, dimension"),
      ("matrices, projection matrix, orthogonal matrix, idempotent matrix, partition matrix and their properties", "Special matrix families and their identities"),
      ("quadratic forms", "Definiteness, symmetric matrices, completing the square"),
      ("systems of linear equations and solutions; Gaussian elimination", "Consistency, pivots, free variables"),
      ("eigenvalues and eigenvectors, determinant, rank, nullity", "Characteristic polynomial, rank-nullity, traces"),
      ("projections, LU decomposition", "Projection onto subspaces, factorisation cost"),
      ("singular value decomposition", "Singular values, low-rank approximation")]),
    ("Calculus and Optimization",
     "Functions of a single variable, limit, continuity and differentiability, Taylor series, maxima and minima, optimization involving a single variable.",
     [("Functions of a single variable, limit, continuity and differentiability", "Limits, continuity, derivative rules"),
      ("Taylor series", "Expansions, remainder, linearisation"),
      ("maxima and minima, optimization involving a single variable", "First and second derivative tests, convexity")]),
    ("Programming, Data Structures and Algorithms",
     "Programming in Python, basic data structures: stacks, queues, linked lists, trees, hash tables; Search algorithms: linear search and binary search, basic sorting algorithms: selection sort, bubble sort and insertion sort; divide and conquer: mergesort, quicksort; introduction to graph theory; basic graph algorithms: traversals and shortest path.",
     [("Programming in Python", "Types, mutability, slicing, comprehensions, complexity of operations"),
      ("basic data structures: stacks, queues, linked lists, trees, hash tables", "Operations and costs per structure"),
      ("Search algorithms: linear search and binary search", "Sorted-array search, halving argument"),
      ("basic sorting algorithms: selection sort, bubble sort and insertion sort", "Quadratic sorts, stability, adaptive behaviour"),
      ("divide and conquer: mergesort, quicksort", "Split, merge, partition, worst-case pivots"),
      ("introduction to graph theory", "Degrees, paths, connectivity, trees, bipartite graphs"),
      ("basic graph algorithms: traversals and shortest path", "BFS/DFS, unweighted and weighted shortest paths")]),
    ("Database Management and Warehousing",
     "ER-model, relational model: relational algebra, tuple calculus, SQL, integrity constraints, normal form, file organization, indexing, data types, data transformation such as normalization, discretization, sampling, compression; data warehouse modelling: schema for multidimensional data models, concept hierarchies, measures: categorization and computations.",
     [("ER-model", "Entities, relationships, cardinality, conversion to tables"),
      ("relational model: relational algebra, tuple calculus, SQL", "Operators, queries, aggregation, joins"),
      ("integrity constraints, normal form", "Keys, FDs, 3NF and BCNF"),
      ("file organization, indexing", "B+ trees, hashing, clustering"),
      ("data types, data transformation such as normalization, discretization, sampling, compression", "Preprocessing for analytics: min-max, z-score, bins, sampling"),
      ("data warehouse modelling: schema for multidimensional data models, concept hierarchies", "Star and snowflake schemas, OLAP cubes, roll-up"),
      ("measures: categorization and computations", "Additive, semi-additive, derived measures, aggregation")]),
    ("Machine Learning",
     "Supervised Learning: regression and classification problems, simple linear regression, multiple linear regression, ridge regression, logistic regression, k-nearest neighbour, naive Bayes classifier, linear discriminant analysis, support vector machine, decision trees, bias-variance trade-off, cross-validation methods such as leave-one-out (LOO) cross-validation, k-folds cross-validation, multi-layer perceptron, feed-forward neural network; Unsupervised Learning: clustering algorithms, k-means/k-medoid, hierarchical clustering, top-down, bottom-up: single-linkage, multiple-linkage, dimensionality reduction, principal component analysis.",
     [("regression and classification problems, simple linear regression, multiple linear regression", "Least squares, normal equations, R-squared"),
      ("ridge regression", "L2 penalty, shrinkage, closed form"),
      ("logistic regression", "Log-odds, sigmoid, decision boundary, cross-entropy"),
      ("k-nearest neighbour", "Distance metrics, k sensitivity, curse of dimensionality"),
      ("naive Bayes classifier", "Conditional independence assumption, smoothing"),
      ("linear discriminant analysis", "Class means, pooled covariance, Fisher direction"),
      ("support vector machine", "Margin, support vectors, soft margin, kernels"),
      ("decision trees", "Splits, entropy and Gini, overfitting, pruning"),
      ("bias-variance trade-off", "Decomposition, underfit vs overfit"),
      ("cross-validation methods such as leave-one-out (LOO) cross-validation, k-folds cross-validation", "Folds, leakage, variance of estimates"),
      ("multi-layer perceptron, feed-forward neural network", "Layers, activations, backpropagation"),
      ("clustering algorithms, k-means/k-medoid", "Objective, Lloyd's algorithm, medoid update"),
      ("hierarchical clustering, top-down, bottom-up: single-linkage, multiple-linkage", "Dendrograms, linkage rules, distances"),
      ("dimensionality reduction, principal component analysis", "Variance maximisation, eigen-decomposition of covariance")]),
    ("AI",
     "Search: informed, uninformed, adversarial; logic, propositional, predicate; reasoning under uncertainty topics — conditional independence representation, exact inference through variable elimination, and approximate inference through sampling.",
     [("informed", "Heuristics, A*, admissibility, consistency", "Search"),
      ("uninformed", "BFS, DFS, uniform cost, iterative deepening", "Search"),
      ("adversarial", "Minimax, alpha-beta pruning, evaluation functions", "Search"),
      ("propositional", "Models, entailment, resolution, CNF", "logic"),
      ("predicate", "Quantifiers, unification, forward and backward chaining", "logic"),
      ("conditional independence representation", "Bayesian networks, d-separation"),
      ("exact inference through variable elimination", "Factors, elimination order, complexity"),
      ("approximate inference through sampling", "Likelihood weighting, rejection, Gibbs sampling")]),
]

PAPER_NAMES = {
    "CS": "Computer Science and Information Technology",
    "DA": "Data Science and Artificial Intelligence",
}


def slug(t):
    t = t.lower()
    t = re.sub(r"\([^)]*\)", "", t)
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    words = [w for w in t.split("-") if w]
    return "-".join(words[:6])


def build(code, sections):
    out_sections = []
    used = set()
    for si, (stitle, stext, topics) in enumerate(sections, start=1):
        # the PDF uses U+2010/U+2011 hyphens in places; normalise to ASCII for
        # stable ids and searchable text (recorded in meta.hyphen_note)
        stext = stext.replace("\u2010", "-").replace("\u2011", "-")
        sid = f"{code.lower()}.s{si:02d}"
        tlist = []
        for ti, row in enumerate(topics, start=1):
            ttitle, gloss = row[0], row[1]
            ctx = row[2] if len(row) > 2 else None
            # recover the exact official casing from the source sentence
            low = stext.lower()
            k = low.find(ttitle.lower())
            assert k >= 0, (ttitle, stext[:80])
            ttitle = stext[k:k + len(ttitle)]
            tid = f"{sid}.t{ti:02d}-{slug(ttitle)}"
            assert tid not in used, tid
            used.add(tid)
            entry = {"id": tid, "title": ttitle, "gloss": gloss,
                     "paper": code, "section": sid}
            disp = ttitle[0].upper() + ttitle[1:]
            if ctx:
                entry["context"] = ctx
                entry["display"] = f"{ctx}: {ttitle}"
            else:
                entry["display"] = disp
            tlist.append(entry)
        out_sections.append({"id": sid, "title": stitle, "official_text": stext,
                             "topics": tlist})
    return {"code": code, "name": PAPER_NAMES[code], "sections": out_sections}


def main():
    doc = {"meta": META,
           "papers": [build("CS", CS), build("DA", DA)]}
    for p in doc["papers"]:
        p["section_count"] = len(p["sections"])
        p["topic_count"] = sum(len(s["topics"]) for s in p["sections"])
    doc["topic_total"] = sum(p["topic_count"] for p in doc["papers"])
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(doc, f, indent=2, ensure_ascii=False)
    print("CS topics:", doc["papers"][0]["topic_count"])
    print("DA topics:", doc["papers"][1]["topic_count"])
    print("total:", doc["topic_total"])


if __name__ == "__main__":
    main()
