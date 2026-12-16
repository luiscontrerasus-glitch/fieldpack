# Fieldpack

**Tagline:** Pack the algebra exercise you need into one tiny file that works offline.

**Category:** Accessible Education. Opt into Best Accessible Education and Best Design where available.

## Inspiration

A student can leave school with a worksheet and still lose access to the examples and answer checks it links to. Fieldpack puts the practice, the worked example, and the earlier lessons it depends on into one file the student can open later.

## What it does

Choose a learning goal, require its exercise, and give Fieldpack a file-size limit. If the complete prerequisite path cannot fit, Fieldpack shows the exact minimum and offers the nearest supported cap. The export includes a lesson index, worked examples, practice questions, and keyboard-operated answer controls. Open it directly in a browser with the connection off.

The Compare plans exercise and its prerequisites take 7,262 bytes. It fits a 7,300-byte cap, and the full 19-lesson unit takes 11,569 bytes.

## How we built it

We modeled lessons as a prerequisite graph and measured the actual UTF-8 bytes of the HTML shell, lesson cards and index entries. The solver enumerates prerequisite-complete sets, builds a Pareto frontier and chooses the highest-priority set within the cap. Equal scores favor smaller files. Requiring an exercise enforces that exercise and all earlier dependencies.

## Results

An independent subset oracle checked 770 budget and curriculum scenarios, including infeasible ones, across the original 14-lesson graph and the expanded 19-lesson graph. We used a fixed 3,500–12,000-byte sweep and ran both goal-weighted and unweighted settings. Within the 227 feasible goal-weighted scenarios on the expanded graph, exact beat syllabus order 203 times, one-pass greedy 65 times, and multi-start greedy 21 times. It tied in the other comparisons. Over multi-start greedy, its mean gain was 0.09 percentage points of available priority coverage. The unweighted expanded run had 17 wins and 105 ties against multi-start, with a mean gain of 0.17 percentage points.

Fieldpack's advantage is a checkable guarantee. The benchmark measures author-assigned coverage on two curriculum graphs. Learner outcomes remain untested.

## Built with and AI disclosure

HTML, CSS, JavaScript and browser APIs. GitHub Pages hosts the app. We used Node and Microsoft Edge for evaluation and verification, and Pillow and FFmpeg to prepare the demo. OpenAI Codex assisted with research, concept and visual design, implementation, lesson writing, evaluation, testing and submission materials. The application has no AI model at runtime, third-party runtime packages, analytics or API services. All Fieldpack code and original lesson content were created during Ryze Hacks 2026. OpenStax Elementary Algebra 2e informed the curriculum structure.

## Try it

- Live app: https://luiscontrerasus-glitch.github.io/fieldpack/
- Source: https://github.com/luiscontrerasus-glitch/fieldpack
- Method and full results: https://github.com/luiscontrerasus-glitch/fieldpack/blob/main/submission/evaluation.md

## Final entry checklist

Add the narrated YouTube or Vimeo link, private Ryze Submission ID, and any required participant acknowledgments. Confirm team membership and age division. Submit only after the team leader approves. The deadline is Dec 17 at 11:45 p.m. PST, or Dec 18 at 2:45 a.m. EST.
