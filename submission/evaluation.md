# Fieldpack benchmark

## Method

The benchmark compares the same HTML serializer and scoring rules across two authored curriculum graphs. The original graph has 14 lessons and 102 legal subsets. The expanded graph has 19 lessons and 548 legal subsets, with additional branches for denominators, value tables, intercepts, systems verification and whole-number constraints. [OpenStax Elementary Algebra 2e](https://openstax.org/books/elementary-algebra-2e/pages/preface) informed the scope and sequencing. The lessons and dependency labels are authored for Fieldpack.

The sweep uses all 35 caps from 3,500 to 12,000 bytes in 250-byte increments. They span constrained and full-file regimes and are engineering test settings. We did not derive them from measured delivery conditions. Each curriculum runs seven cases per cap with the default weighting (four free-packing goal profiles and three required exercises) and four cases per cap with weighting removed (one free-packing profile and three required exercises). That yields 770 attempts. In each curriculum, 18 attempts per weighting are infeasible, leaving 698 aggregate feasible comparisons. The CSV includes the infeasible scenarios.

Every method uses the same cap, scoring function, prerequisite rules and required-exercise closure when selected.

- **Exact** enumerates the feasible combinations and chooses the highest priority score, with the smallest file as tie-breaker.
- **One-pass greedy** repeatedly adds the legal bundle with the highest marginal priority per added byte.
- **Multi-start greedy** runs one-pass greedy after seeding with each possible lesson and its prerequisite closure, and keeps the strongest feasible result. It also includes the unseeded result.
- **Syllabus order** adds sequential lessons until the next one would exceed the cap. If a goal exercise is required, its closure is included first.
- **Independent oracle** checks each subset's direct prerequisite edges and measures the full serialized HTML. It verifies the exact solver's score and minimum size, including immediately around the feasibility boundary.

## Results

Each cell shows exact wins / ties, followed by mean gain in percentage points of total available priority. There were zero exact score losses in every row.

| Curriculum and goal weighting | Feasible / attempted | One-pass greedy | Multi-start greedy | Syllabus order |
| --- | ---: | ---: | ---: | ---: |
| 14 lessons, 3× | 227 / 245 | 5 / 222 · 0.06 pp | 0 / 227 · 0.00 pp | 94 / 133 · 3.54 pp |
| 14 lessons, 1× | 122 / 140 | 3 / 119 · 0.09 pp | 0 / 122 · 0.00 pp | 56 / 66 · 1.72 pp |
| 19 lessons, 3× | 227 / 245 | 65 / 162 · 0.48 pp | 21 / 206 · 0.09 pp | 203 / 24 · 7.17 pp |
| 19 lessons, 1× | 122 / 140 | 44 / 78 · 0.50 pp | 17 / 105 · 0.17 pp | 105 / 17 · 2.90 pp |

The largest gain over multi-start was 1.35 pp, and no gain reached 5 pp. Against one-pass greedy, 4 of 227 feasible weighted scenarios on the expanded graph reached 5 pp. All other benchmark groups had zero such gains. The expanded graph exposed more search errors, but a good heuristic captured almost all of the measured value. Exact search gives a checkable optimum at this small scale. The practical accessibility demonstration is the required exercise and its prerequisite-complete file under a verified cap.

The scores reflect our authored content priorities. This benchmark measures neither learning gains nor screen-reader usability with participants, and tests no real distribution channel. Reproduce with `node scripts/evaluate.mjs --write`. [Full CSV](evaluation.csv)
