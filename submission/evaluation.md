# Fieldpack optimization benchmark

Each solver uses the same exact UTF-8 packet costs, author-assigned priorities, prerequisite graph, and required exercise where applicable. The original 14-lesson graph is a subset of the shipped 19-lesson Algebra I unit. A separate 10-lesson ratios and percents graph adds rate and discount branches. The audit uses the reader with offline feedback and progress, so its sizes differ from earlier builds.

The CSV files report the original reader's byte costs. The redesign changes the fixed HTML shell only. To reproduce the published conditions, the evaluator shifts each cap by the shell byte difference, validates the actual serialized bytes, and writes the original benchmark coordinates. The graph, scoring, and lesson markup are unchanged.

The 31 fixed caps range from 4,000 to 19,000 bytes in 500-byte increments. Each graph runs four free-packing and three required-exercise cases with triple goal weighting. Removing goal weighting gives one free-packing and three required-exercise cases. There are 1,023 attempts and 834 feasible outcomes. Infeasible cases remain in the CSV.

- **Exact** groups partial packets by future-relevant prerequisites and keeps only non-dominated byte and priority combinations. It maximizes priority and minimizes size on ties.
- **One-pass greedy** repeatedly inserts the feasible bundle with the highest marginal priority per byte.
- **Multi-start greedy** retains the best of the unseeded greedy run and the runs seeded by every feasible individual lesson closure.
- **Syllabus order** starts from the required closure where applicable and adds sequential lessons until the next one exceeds the cap.
- **Independent oracle** checks prerequisites for every subset, serializes the complete file, and verifies optimal scores and minimum sizes. Each required path is checked immediately below and at its exact minimum.

| Graph and weighting | Feasible / attempted | Syllabus wins / ties · mean | One-pass wins / ties · mean | Multi-start wins / ties · mean |
| --- | ---: | ---: | ---: | ---: |
| 14 lessons, 3× | 185 / 217 | 67 / 118 · 3.11 pp | 14 / 171 · 0.14 pp | 0 / 185 · 0.00 pp |
| 14 lessons, 1× | 95 / 124 | 37 / 58 · 1.53 pp | 12 / 83 · 0.25 pp | 0 / 95 · 0.00 pp |
| 19 lessons, 3× | 185 / 217 | 129 / 56 · 5.46 pp | 39 / 146 · 0.43 pp | 7 / 178 · 0.03 pp |
| 19 lessons, 1× | 95 / 124 | 64 / 31 · 2.32 pp | 27 / 68 · 0.55 pp | 3 / 92 · 0.04 pp |
| 10 lessons, 3× | 182 / 217 | 53 / 129 · 3.13 pp | 6 / 176 · 0.07 pp | 0 / 182 · 0.00 pp |
| 10 lessons, 1× | 92 / 124 | 26 / 66 · 1.39 pp | 4 / 88 · 0.13 pp | 0 / 92 · 0.00 pp |

Cells count **exact** wins and ties against the given baseline. Mean differences are percentage points of all available priority. There were zero exact losses. The largest single gain over multi-start was 1.19 pp. Benchmarks cover two authored units and one subset. They do not measure learning gains, field connectivity or assistive-technology use.

## Scaling

For a 29-lesson fixture combining the two units, independent Cartesian enumeration checked all eligible complete subsets. Across three profiles and 27 fixed caps from 4,000 through 30,000 bytes, exact matched optimal score and smallest file on all 81 checks.

| Profile | Legal complete packets | DP transitions | Peak partial states retained after a lesson |
| --- | ---: | ---: | ---: |
| Balanced | 24,660 | 6,008 | 681 |
| Break-even required | 5,400 | 1,768 | 229 |
| Sale price comparison required | 2,192 | 2,221 | 184 |

Transitions, retained states, and enumerated complete packets are different quantities. No speed-up factor is claimed. The studio stops at 140,000 transitions for a requested search if a dense custom graph gets too expensive. It reports the limit to the teacher and withholds the optimizer's result. Run `node scripts/evaluate.mjs --write`. [Budget sweep](evaluation.csv) · [Scaling CSV](scaling.csv)
