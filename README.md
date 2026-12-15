# Fieldpack

Fieldpack turns an Algebra I unit into a tiny, shareable HTML file. Choose a learning goal and a file-size limit. The builder finds the highest-priority combination of lessons that fits and includes every prerequisite for every selected lesson. Open the downloaded packet in any modern browser to study with worked examples and self-checks, including offline.

Built from scratch for Ryze Hacks 2026, Accessible Education.

## Run it

- [Hosted builder](https://luiscontrerasus-glitch.github.io/fieldpack/)
- [Standalone builder](submission/fieldpack-app.html). Save the raw file and open it locally.
- [Sample offline lesson packet](submission/sample-offline-packet.html). Download and open to skip the builder.
- To serve the source locally, run `python -m http.server 8000 --directory site` and open `http://localhost:8000`.

## How it works

The curriculum is a directed acyclic graph in syllabus order. The serializer gives each lesson an exact UTF-8 cost. The fixed HTML shell is charged once. A legal selection contains the prerequisites of every included lesson. For example, the break-even lesson needs substitution and rate interpretation, which in turn need earlier equation and graph skills.

The solver computes prerequisite closures as bit masks. It enumerates legal subsets, sorts them by exact packet size, and caches the Pareto frontier for each learning goal. It maximizes author-assigned lesson points, tripling points for the chosen unit. It breaks score ties by choosing the smaller file. The browser checks the final Blob size before downloading. With 14 lessons there are 102 legal subsets. Enumeration is exponential in the worst case, so this design targets small, curated units.

## Measured results

Run `node scripts/evaluate.mjs --write` with Node 24. It verifies payload size, prerequisite closure, monotonicity and optimality against an independently implemented exhaustive oracle. It also evaluates 4 learning goals × 18 selectable budgets against syllabus-order packing and a greedy baseline that adds prerequisite bundles by marginal points per byte.

| Comparison across 72 cases | Exact wins | Ties | Losses |
| --- | ---: | ---: | ---: |
| Syllabus order | 55 | 17 | 0 |
| Greedy prerequisite bundles | 1 | 71 | 0 |

At 3,000 bytes for Read graphs, exact packing earns 32 of 100 modeled priority points, versus 30 for greedy and 18 for syllabus order. The full 14-lesson file is 7,232 bytes. [Raw evaluation data](submission/evaluation.csv)

This evaluates exact byte usage and author-assigned priority coverage for a single unit. Learner outcomes and screen-reader usability with real users have yet to be measured.

## Browser verification

Run `node scripts/portable.mjs` and `node scripts/browser-check.mjs` with Node 24 and Microsoft Edge. Set `FIELDPACK_BROWSER` to a Chromium browser executable if needed. The browser check exercises keyboard controls, accessibility-tree names, the download, desktop and mobile widths, and a keyboard self-check in the exported file under offline emulation. It refreshes the screenshots and sample packet in `submission/`.

## Hackathon materials

[Devpost draft and judging audit](submission/devpost.md) · [Demo MP4](submission/fieldpack-demo.mp4) · [Captions](submission/captions.srt) · [Research and concept scoring](submission/competition.md)

## Credits and privacy

OpenAI Codex assisted with competition research, concept development, code, original lesson copy, evaluation, testing, visual design and submission materials. The app uses HTML, CSS, JavaScript and standard browser APIs. It has zero third-party runtime packages, API calls, analytics, or externally hosted assets. No prior hackathon project code or assets were used. Local media preparation uses Microsoft Windows speech synthesis, Pillow and FFmpeg. Windows Edge and Node were used for browser verification.
