# Fieldpack

Fieldpack creates a prerequisite-complete study packet under an exact file-size cap. Teachers can author their own materials, share editable curricula, and distribute an interactive HTML file to students. The studio previews the exact file it downloads.

[Open the studio](https://luiscontrerasus-glitch.github.io/fieldpack/) · [Educator guide and methodology](https://luiscontrerasus-glitch.github.io/fieldpack/method.html) · [Devpost copy](submission/devpost.md) · [Current screenshots](redesign)

[Previous demo picture cut](submission/fieldpack-demo.mp4) · [Narration with time cues](submission/narration.md) · [Demo thumbnail](submission/demo-thumbnail.png). These presentation assets show the pre-redesign release.

## Educator workflow

1. Open **Edit curriculum**. Start a new curriculum, make an editable copy of a starter unit, or import the [classroom mural example](site/mural.json).
2. Write the explanation, worked example, practice question, and answer explanation. Add three choices for immediate feedback. Set priorities and link earlier lessons as prerequisites.
3. Require a lesson and enter the cap. Select a lesson in the numbered route to see its worked example, practice question, prerequisites, and dependents. On phones, use the lesson selector and previous/next controls. Open **Full map** when you want to inspect the complete dependency graph. If the required path does not fit, apply its exact minimum.
4. Try the packet in **Preview**, then download the HTML for students. Share **Export JSON** with teachers who need the editable source. A curriculum import validates lesson IDs, answer choices, and prerequisite order before opening it.

The mural example and **Compare plans** both show the exact minimum file size for the current reader. The two built-in units contain 29 lessons between them. [Sample offline packet](redesign/sample-offline-packet.html) · [Standalone workspace](redesign/fieldpack-app.html) · [Redesign screenshots](redesign)

The studio now lets learners practice without leaving the lesson. A visible **Practice this lesson** action jumps to the question. Multiple-choice questions give immediate feedback and a relevant hint after a wrong answer; written answers can be compared with a worked answer and self-assessed. Completion marks last for the current studio session. The plan-cost graph, signed-number line, and fraction model respond to learner input. Mobile lessons have a compact selector and navigation at the end of each lesson. The downloaded packet retains its own offline practice and portable progress workflow.

## Student progress

The exported file runs without connectivity or an account. Each lesson can be marked complete. Correct interactive answers also mark their lesson complete. The browser attempts to remember progress from the same packet. Local HTML storage support varies, so **Save progress file** and **Load progress file** let students carry completion to another browser or device using the same packet. These files contain only completion IDs and a packet match key.

## Technical results

The solver builds an exact size-and-priority frontier, grouping partial packets by the prerequisite choices that are still relevant. It uses the real UTF-8 byte cost of the reader, lesson, and index markup. A dense graph can still exhaust the bounded search. Fieldpack stops and explains that condition rather than exporting an unverified result.

An independent oracle checked 1,023 fixed-budget scenarios across three graphs. Multi-start greedy tied exact in 824 of the 834 feasible cases. Exact additionally matched an independent reference on all 81 checks of a 29-lesson scaling fixture. In its balanced profile the search retained at most 681 partial states after a step. The result measures authored priority coverage, and learner outcomes remain untested. [Full results](submission/evaluation.md) · [Math audit](submission/math-audit.md)

## Reproducibility

Run `python -m http.server 8000 --directory site` for the studio. Node 24 runs `node scripts/evaluate.mjs --write` for the benchmark. Run `node scripts/portable.mjs` and `node scripts/browser-check.mjs` for the browser verification and product captures. Set `FIELDPACK_BROWSER` to use another Chromium executable.

## Credits

OpenAI Codex assisted with research, concept and interface design, lesson writing, implementation, evaluation, testing, and submission materials. Fieldpack uses HTML, CSS, JavaScript, and browser APIs without a runtime model, external packages, API calls, or telemetry. The connected studio bundles Plus Jakarta Sans under the [SIL Open Font License](site/PlusJakartaSans-OFL.txt); offline student packets use system fonts to keep their exact file-size budget small. OpenStax informed the curriculum sequence. The exercises and Fieldpack artwork are original. GitHub Pages hosts the builder.
