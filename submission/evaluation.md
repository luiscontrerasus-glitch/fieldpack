# Fieldpack optimization benchmark

## What we compared

Each solver receives the same exact serialized HTML costs, author-assigned priority scores, prerequisite graph, and required exercise when applicable. The original 14-lesson graph is a subset of the current 19-lesson Algebra I unit. A separate 10-lesson ratios and percents unit adds shared arithmetic foundations and a project that combines unit pricing with discounts. [OpenStax Elementary Algebra 2e](https://openstax.org/books/elementary-algebra-2e/pages/preface) informed the general sequence. The graph, weights, and content are authored for Fieldpack.

The 35 fixed caps range from 3,500 to 12,000 bytes in 250-byte increments. Each unit is tested in seven weighted scenarios per cap (four objective profiles and three required-exercise cases) and four unweighted scenarios per cap (whole unit and the three required exercises). There are 1,155 attempts and 971 feasible scenarios. The fixed caps are test settings, and the full 19-lesson unit is larger than the upper cap.

- **Exact** uses a dynamic program that groups partial solutions by which dependencies remain relevant. It retains the smallest file for each equal-priority result.
- **One-pass greedy** repeatedly adds the feasible prerequisite bundle with the highest marginal priority per byte.
- **Multi-start greedy** tries the unseeded greedy solution and reruns it from every feasible lesson closure, keeping the best. It uses the same mandatory closure as exact.
- **Syllabus order** adds sequential lessons until the next one exceeds the cap, starting with the required exercise closure when applicable.
- **Independent oracle** walks every subset for each single-unit graph and verifies the score, exact HTML bytes, and minimum size. It also checks both sides of each exact feasibility boundary.

## Results

Each method cell reports exact wins / ties and the mean gain in percentage points of total available priority. Every group had zero exact losses.

| Curriculum and weighting | Feasible / attempted | One-pass greedy | Multi-start greedy | Syllabus order |
| --- | ---: | ---: | ---: | ---: |
| 14 lessons, 3× | 217 / 245 | 22 / 195 · 0.27 pp | 1 / 216 · 0.01 pp | 113 / 104 · 4.44 pp |
| 14 lessons, 1× | 112 / 140 | 15 / 97 · 0.40 pp | 3 / 109 · 0.09 pp | 62 / 50 · 2.25 pp |
| 19 lessons, 3× | 217 / 245 | 55 / 162 · 0.54 pp | 14 / 203 · 0.06 pp | 204 / 13 · 7.96 pp |
| 19 lessons, 1× | 112 / 140 | 34 / 78 · 0.43 pp | 9 / 103 · 0.10 pp | 101 / 11 · 3.54 pp |
| 10 lessons, 3× | 209 / 245 | 13 / 196 · 0.17 pp | 0 / 209 · 0.00 pp | 95 / 114 · 5.05 pp |
| 10 lessons, 1× | 104 / 140 | 7 / 97 · 0.25 pp | 0 / 104 · 0.00 pp | 43 / 61 · 2.19 pp |

Multi-start greedy tied in 944 of 971 feasible scenarios. The largest individual advantage over it was 3.23 pp. Exact search provides a verifiable optimum, with small observed coverage gains against a strong heuristic. Coverage scores are proxies. The project has yet to measure classroom adoption, learner outcomes, or usability with assistive-technology participants. [Complete sweep](evaluation.csv)

## Scaling fixture

The two shipped units were combined into a 29-lesson fixture with independent components. For each of three profiles, we checked 23 caps from 3,000 to 25,000 bytes in 1,000-byte increments. An independent reference enumerated the Cartesian product of each unit's legal subsets and serialized each eligible combination. Exact score and smallest size agreed at all 69 caps.

| Profile | Legal full combinations | DP transitions | Peak retained states after a step |
| --- | ---: | ---: | ---: |
| Balanced | 24,660 | 5,857 | 653 |
| Compare plans required | 5,400 | 1,709 | 219 |
| Compare sale prices required | 2,192 | 2,209 | 192 |

Transition counts and full-packet counts are different work measures. The table supports fewer retained partial packets on this graph. It gives no wall-clock speed-up estimate or general scaling guarantee. Highly connected prerequisite graphs can still be expensive. Reproduce both fixtures with `node scripts/evaluate.mjs --write`. [Scaling data](scaling.csv)
