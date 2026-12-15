# Fieldpack

**Tagline** · Pack an algebra lesson into one tiny file that works offline.

**Category** · Accessible Education. Opt into Best Accessible Education, and Best Design if the form allows it. High School is determined automatically from the team’s eligibility.

## Inspiration

A student can receive a file before leaving school and still lose access to the online lesson, example, or answer it links to. Fieldpack makes that handoff dependable. It gives the student one file they can open and work through wherever they are.

## What it does

Pick a goal like Read graphs or Compare plans and set a maximum file size. Fieldpack assembles a sequence of Algebra I lessons with explanations, worked examples and answers that stay hidden until you reveal them. It includes the earlier lessons each topic depends on. Download the result, switch off your connection, and open the file directly in your browser.

## How we built it

We modeled 14 lessons and their prerequisites as a directed acyclic graph. Each lesson has a byte cost taken from its serialized HTML and an author-assigned priority score. The optimizer enumerates feasible subsets and builds a Pareto frontier for each goal. It picks the highest-scoring dependency-complete combination within the byte limit. If two combinations score equally, it picks the smaller file. The export is plain HTML with inline styles and native disclosure controls.

## Results

An independent brute-force oracle verified 25,308 goal-and-budget results. At a strict 3,000-byte budget for Read graphs, the exported packet uses 2,997 bytes and earns 32 priority points. Greedy prerequisite-bundle packing earns 30 and packing in syllabus order earns 18. Across 72 preset scenarios, the exact method beats syllabus order 55 times and ties it 17 times. It beats greedy once and ties it 71 times. Those points describe curriculum coverage. We have not measured learning gains.

We verified exact download bytes, keyboard controls and a self-check opened directly with the browser offline. The full unit is 7,232 bytes.

## What’s next

Fieldpack currently ships with one curated Algebra I unit. We want students and teachers to try it in real low-connectivity workflows and help us improve lesson priorities, file delivery and accessibility.

## Built with and AI disclosure

HTML, CSS, JavaScript, standard browser APIs, GitHub Pages, Node.js and Microsoft Edge. OpenAI Codex assisted with research, project design, implementation, lesson text, testing and submission materials. The project uses no AI model at runtime and has no third-party JavaScript packages or API services. Demo media uses Windows speech synthesis, Pillow and FFmpeg. All project code and original learning content were created during Ryze Hacks 2026.

## Links

- Live app · https://luiscontrerasus-glitch.github.io/fieldpack/
- Code and evaluation · https://github.com/luiscontrerasus-glitch/fieldpack

## Team leader submission checks

- Upload the demo MP4 to YouTube or Vimeo and use a judge-accessible link. Add captions with the supplied SRT.
- Add the prepared thumbnail and app screenshots. The budget, method and offline self-check screenshots tell the strongest story.
- List every teammate, confirm the age division, and enter the private Ryze Submission ID only in its designated Devpost field.
- Be able to explain the prerequisite closure, file-byte accounting, point weights and evaluation limitations. Review the application and disclosure before submitting.
- Submit by Dec 17 at 11:45 p.m. PST, or Dec 18 at 2:45 a.m. EST.

## Judging audit

| Criterion | Evidence and limitations |
| --- | --- |
| Innovation and Creativity, 20 | A prerequisite-aware compiler turns a strict size cap into a complete sequence of lessons. Offline education and exact subset algorithms have precedents. The combination is the project’s contribution. |
| Impact and Relevance, 25 | The packet lets a student with intermittent internet complete a learning activity from a single file. This is demonstrated technically on one unit. Student testing is still needed. |
| Technical Execution, 25 | Actual byte counts, an independent oracle, fair heuristics, and a tested offline export give judges several checks they can repeat. The solver targets small curated units. |
| Design and User Experience, 15 | Two builder inputs, immediate feedback, worked examples, and a clear offline export. Narrow-screen layout, keyboard paths and accessibility names were checked in Edge. An assistive-technology user study remains open. |
| Presentation and Demo, 15 | Lead with the learning barrier, operate the app, compare methods, open the download offline and reveal an answer. Narration and captions describe the same evidence. |
