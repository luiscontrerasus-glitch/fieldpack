# Fieldpack

Fieldpack turns a curriculum into one small HTML file. Choose an objective, require an exercise, and enter an exact byte cap. The builder shows the complete prerequisite route, the smallest file that can hold it, and how much room is left. The live preview uses the exact HTML the download button writes.

[Open the studio](https://luiscontrerasus-glitch.github.io/fieldpack/) · [Sample offline packet](submission/sample-offline-packet.html) · [Standalone studio](submission/fieldpack-app.html) · [Benchmark](submission/evaluation.md)

[Current product screenshots](submission/product) · [Product review](submission/product-review.md). The existing demo cut shows the previous build and is paused pending a new recording.

## Build and use a packet

- Choose **Linear relationships** for 19 Algebra I lessons or **Ratios and percents** for 10 pre-algebra lessons.
- Explore a learning objective or select any lesson as the required exercise. Follow the prerequisite links to see what each lesson needs and what it supports.
- Set the file-size cap in bytes. The builder shows the bytes allocated to the required path and additional lessons. **Use minimum** sets the exact feasible cap if the prerequisite path is too large.
- An educator can adjust a lesson's priority and direct prerequisites. Edits are stored in the current browser. Selecting only earlier prerequisites keeps the graph acyclic.
- Preview the actual file, download it, and open it with the connection off. Use the lesson index, worked examples and answer explanations. Eleven lessons include offline multiple-choice feedback. The learner's answers stay in the open document.

For a quick walkthrough, select **Compare plans** in Linear relationships and set the cap to **3,500 bytes**. Fieldpack shows an **8,324-byte** minimum. Use that exact cap and download. In the offline file, jump to **Find the break-even point**, answer **4 lessons**, and check the explanation.

## Exact optimization

Each candidate has an exact UTF-8 cost derived from its serialized lesson and index entry. The export pays the shared reader shell once. Fieldpack visits lessons in prerequisite order and retains Pareto-efficient partial packets within each set of earlier lessons that later lessons can still reference. Two partial packets with the same set have the same future choices. The solver can safely discard one with no more priority and no fewer bytes. The final frontier favors higher priority and then fewer bytes. Required exercises seed the full prerequisite closure. The builder verifies the final Blob against the computed size and cap.

On the 29-lesson two-unit fixture, the balanced pass produced 5,857 transitions and kept at most 653 states after any lesson. Independent enumeration found 24,660 legal packets and agreed with the solver wherever checked. The approach benefits from narrow prerequisite graphs. Its worst-case state count can still grow exponentially.

Across 1,155 comparisons, exact packing gave only marginal priority gains over the stronger multi-start greedy heuristic. In the 217 feasible goal-weighted scenarios on the 19-lesson graph, exact won 14 and tied 203 against it, with a mean advantage of 0.06 percentage points of total available priority. The benchmark evaluates authored priority and exact bytes. Real distribution conditions and learner outcomes remain untested. [Full methodology and results](submission/evaluation.md)

## Verify locally

Run `python -m http.server 8000 --directory site` to serve the app. Node 24 runs `node scripts/evaluate.mjs --write` to reproduce the comparisons and scaling checks. Run `node scripts/portable.mjs` and `node scripts/browser-check.mjs` for Edge checks and product screenshots. Set `FIELDPACK_BROWSER` to use a different Chromium executable.

## Credits

OpenAI Codex assisted with research, concept and interface design, lesson writing, implementation, benchmarking, testing, and submission materials. The app uses HTML, CSS, JavaScript, and browser APIs without a runtime model, external packages, API services, or telemetry. OpenStax informed the curriculum sequence. Fieldpack's exercises are original. GitHub Pages hosts the builder.
