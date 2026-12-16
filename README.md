# Fieldpack

Fieldpack turns 19 Algebra I lessons into a small, shareable HTML packet. Choose a learning goal, require its exercise, and set a file-size limit. Fieldpack includes the entire prerequisite path and tells you the minimum feasible budget. Open the export in a browser to navigate lessons, read worked examples, and reveal answers offline.

Built during Ryze Hacks 2026 for Accessible Education.

## Try it

- [Live builder](https://luiscontrerasus-glitch.github.io/fieldpack/)
- [Sample 7,262-byte break-even packet](submission/sample-offline-packet.html). Save the raw HTML and open it in a browser.
- [Standalone builder](submission/fieldpack-app.html). Save the raw HTML to run the builder locally.
- For development, run `python -m http.server 8000 --directory site` and open http://localhost:8000.

Choose **Compare plans**, keep **Require the goal exercise** checked, and set the limit to 3,500 bytes. Fieldpack shows a 7,262-byte minimum. Select **Raise limit to 7,300 B**, download, disconnect, and open the file. Use **Jump to a lesson** to reach the break-even exercise.

## Implementation

The curriculum is a directed acyclic graph in prerequisite order. The serializer charges the HTML shell once and measures each lesson and index entry in UTF-8. The exact solver enumerates prerequisite-complete subsets, computes a Pareto frontier, and uses it to maximize author-assigned priority at the chosen budget. Goal lessons get triple their default weight. Ties favor smaller files. A required exercise is enforced as a hard constraint and seeds every method in the comparison. The browser rechecks the final Blob size before exporting.

The full packet is 11,569 bytes. It needs no external assets or JavaScript. The builder uses a browser-native UI and a bounded search for small curricula.

## Evaluation

The fixed benchmark contains 770 combinations of budget, curriculum, goal, priority weighting and required-exercise setting. Across the 227 feasible goal-weighted scenarios on the 19-lesson unit, exact beat syllabus order in 203, one-pass greedy in 65, and multi-start greedy in 21. Its mean advantage over multi-start greedy was 0.09 percentage points of total available priority coverage. All other comparisons in that group were ties.

The independent subset oracle agreed with exact on score and minimum size across the complete sweep. These are curriculum proxy measurements on two authored graphs. Learner outcomes, field connectivity and real assistive-technology use remain untested. [Benchmark methodology and all results](submission/evaluation.md) · [Raw data](submission/evaluation.csv)

## Reproduce and verify

- Use Node 24. Run `node scripts/evaluate.mjs --write` to regenerate the benchmark CSV.
- Run `node scripts/portable.mjs` then `node scripts/browser-check.mjs` to refresh the browser captures and exercise the byte limit, required path, download and offline keyboard flow in Edge.
- [Devpost copy and checklist](submission/devpost.md) · [Narration and shot list](submission/narration.md) · [2:40 picture cut for narration](submission/fieldpack-demo.mp4)

## Credits and privacy

OpenAI Codex assisted with research, concept selection, design, original lesson text, coding, evaluation, testing and submission materials. The app uses HTML, CSS, JavaScript and browser APIs, with no runtime model, third-party runtime package, external API or analytics. GitHub Pages hosts the builder. Node and Edge support local verification. Pillow and FFmpeg prepare demo media. OpenStax informed the curriculum structure. Fieldpack's lesson text and exercises are original.
