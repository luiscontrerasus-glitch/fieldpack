# Fieldpack

**Tagline:** Build a complete study packet that fits your byte cap and works offline.

**Category:** Accessible Education.

## Inspiration

An assignment can reach a student while its explanations and answer checks remain behind links. Fieldpack lets an educator prepare one small file with the worked examples, practice and prerequisites a student will need after the connection drops.

## What it does

Build a packet from 29 lessons across Linear relationships and Ratios and percents. Select an objective, require any exercise, and enter an exact file-size cap. Fieldpack shows how many bytes the required route takes, how many are used for extra lessons, and how much room is left. If the cap is too low, it gives you the exact minimum.

Follow the prerequisite links to explore why earlier lessons are included. Teachers can edit lesson priorities and direct prerequisites. The live preview runs the same self-contained HTML file that you download. Students can use the lesson index, review worked examples, check answers with immediate feedback in 11 lessons, and open the explanations offline. Teacher edits stay in the current browser.

Try Compare plans with a 3,500-byte cap. The studio reports an 8,324-byte minimum for the break-even exercise and its prerequisite route. Use the minimum, download, and open the packet offline. At four lessons, both sample plans cost twenty dollars.

## How we built it

A dynamic program packs a prerequisite graph. It charges the shared HTML shell once, measures each lesson and index entry in UTF-8, and keeps the best size and score combinations among partial packets that have the same future prerequisite options. The export verifies the final byte count again.

## What we measured

We ran 1,155 fixed-budget scenarios across three curriculum graphs, with weighted and unweighted goals and optional required exercises. Among 217 feasible goal-weighted cases on the 19-lesson graph, exact won 204 times against syllabus order, 55 against one-pass greedy, and 14 against multi-start greedy. The other cases tied. Across all 971 feasible scenarios, multi-start greedy tied exact 944 times. These are author-assigned curriculum priorities. Learning gains remain unmeasured.

In a 29-lesson scaling fixture, an independent oracle agreed with exact on coverage and smallest file size at all 69 budget-and-goal settings. For the balanced profile it found 24,660 legal complete combinations, while our search kept at most 653 partial states after any step. These figures describe search size, and we did not measure a speed-up. See the [full benchmark and limitations](https://github.com/luiscontrerasus-glitch/fieldpack/blob/main/submission/evaluation.md).

## Built with and AI disclosure

HTML, CSS, JavaScript, standard browser APIs, and GitHub Pages. Node and Microsoft Edge supported evaluation and testing. OpenAI Codex assisted with research, design, implementation, lesson writing, experiments, testing and submission materials. The builder and exported packets use no AI model at runtime, external runtime libraries, API calls, or telemetry. OpenStax Elementary Algebra 2e informed the curriculum sequence. Fieldpack's lessons and exercises are original.

## Try it

- Live studio: https://luiscontrerasus-glitch.github.io/fieldpack/
- Source and tests: https://github.com/luiscontrerasus-glitch/fieldpack

## Draft status

Product screenshots reflect the current release. The voiceover and video are paused while the team reviews the studio.
