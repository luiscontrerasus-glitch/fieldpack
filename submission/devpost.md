# Fieldpack

**Tagline:** Interactive lessons students can take home in one offline file.

**Category:** Accessible Education.

## Inspiration

An assignment can reach a student while its explanations and answer checks remain behind links. Fieldpack lets a teacher build one portable file with practice, feedback and the earlier lessons a student will need after the connection drops.

## What it does

Fieldpack has a five-unit, 44-lesson curriculum library and a dedicated learning environment where students can explore lessons, try interactive math examples, get immediate answer feedback, and track progress. The units cover algebra, ratios, geometry, statistics, and probability. Teachers work separately in a studio: start a new curriculum, make an editable copy, or import a shared Fieldpack JSON file. Write explanations, worked examples, practice questions, and answer explanations; add optional three-choice exercises and connect earlier lessons as prerequisites. Teachers share the editable source as JSON and give students one HTML file.

When ready to distribute a packet, require any exercise and set an exact byte limit. A clickable dependency map shows its direct prerequisites and dependents. The studio shows the smallest complete path and uses spare bytes for extra practice. The live preview runs the actual export. In the downloaded file, students can check answers, mark lessons complete, and save a separate progress file to resume with the same packet on another device.

Try the classroom mural example in the educator guide. The three-lesson path teaches area, paint coverage, and rounding up to whole cans. Importing the complete shared JSON and exporting all three lessons produces an 8,280-byte packet with the current reader. The recorded demo authors the third lesson from a two-lesson starter; that packet is 8,461 bytes. Both figures are measured from the generated HTML.

## How we built it

The dynamic program groups partial packets by future prerequisite options and prunes combinations that use more bytes for equal or lower priority. It charges the actual UTF-8 bytes of the shared reader, lesson cards, and index. The download checks the Blob against the predicted size and cap.

## Results

An independent oracle checked 1,023 fixed-budget scenarios across three graphs built from the original algebra and ratio units. In 185 feasible goal-weighted cases for the 19-lesson Algebra I graph, exact won 129 times against syllabus order, 39 against one-pass greedy, and 7 against multi-start greedy. The rest tied. Across all 834 feasible comparisons, multi-start tied exact 824 times. The three newer units are available in the product but were not added to this benchmark. These are author-assigned coverage scores. Learner outcomes have not been measured.

The exact solver also matched the independent reference at all 81 goal-and-cap checks in a 29-lesson fixture. The balanced run had 24,660 legal complete packets and retained at most 681 partial states after a lesson. These counts describe search size. They do not establish a speed-up. Browser testing verified teacher authoring, JSON re-import, identical preview and download, and progress restoration with the browser offline.

## Built with and AI disclosure

HTML, CSS, JavaScript, browser APIs, and GitHub Pages. Node and Microsoft Edge supported evaluation. OpenAI Codex assisted with research, design, implementation, lesson writing, experiments, testing, and submission materials. The builder and packet use no AI model at runtime, external runtime packages, API calls, or telemetry. OpenStax Elementary Algebra 2e informed the curriculum sequence. Fieldpack’s lessons and exercises are original.

## Try it

- Homepage: https://luiscontrerasus-glitch.github.io/fieldpack/
- Student learning: https://luiscontrerasus-glitch.github.io/fieldpack/learn.html
- Teacher studio: https://luiscontrerasus-glitch.github.io/fieldpack/studio.html
- Educator guide and results: https://luiscontrerasus-glitch.github.io/fieldpack/method.html
- Source: https://github.com/luiscontrerasus-glitch/fieldpack

## Submission media

- Final screenshots: `submission/final-screenshots/` in the repository
- Demo thumbnail: `submission/demo-thumbnail.png`
- Silent 2:48 demo picture cut: `submission/fieldpack-demo.mp4` (add the creator's voice recording before final submission)
