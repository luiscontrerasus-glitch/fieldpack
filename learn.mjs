import { curricula } from './lessons.mjs';
import { readCurriculum } from './curriculum.mjs';
import { escapeHTML, tableHTML } from './packet.mjs';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const requested = params.get('curriculum') ?? 'algebra';
let courseId = requested;
let course = curricula[courseId];
if (!course && /^teacher-[a-f0-9-]+$/.test(courseId)) {
  try {
    const library = JSON.parse(localStorage.getItem('fieldpack-teacher-library-v1')) ?? {};
    course = readCurriculum(library[courseId]);
  } catch { /* Fall back to a public curriculum if local storage is unavailable. */ }
}
if (!course) { courseId = 'algebra'; course = curricula.algebra; }
const lessons = course.lessons;
const ids = new Set(lessons.map(({ id }) => id));
const progressKey = `fieldpack-learning-v1-${courseId}`;
let done = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(progressKey));
  if (Array.isArray(saved)) done = new Set(saved.filter((id) => ids.has(id)));
} catch { /* Progress can still be carried by file. */ }
const attempts = new Map();
const visual = { plan: 6, steps: 0, fraction: false };
let index = Math.max(0, lessons.findIndex(({ id }) => id === params.get('lesson')));

function stateFor(id) {
  if (!attempts.has(id)) attempts.set(id, { choice: -1, typed: '', status: '', revealed: false });
  return attempts.get(id);
}
function persist() {
  try { localStorage.setItem(progressKey, JSON.stringify([...done])); } catch { /* File export remains available. */ }
}
function updateProgress() {
  const count = done.size;
  $('progress-label').textContent = `${count} of ${lessons.length} lessons complete`;
  const percent = Math.round(count / lessons.length * 100);
  $('progress-percent').textContent = `${percent}% complete`;
  $('progress-fill').style.width = `${percent}%`;
}
function renderList() {
  $('learn-list').innerHTML = lessons.map((lesson, at) => `<li><button type="button" data-at="${at}" aria-current="${at === index}" class="${done.has(lesson.id) ? 'done' : ''}" aria-label="Lesson ${at + 1}: ${escapeHTML(lesson.title)}${done.has(lesson.id) ? ', complete' : ''}">${escapeHTML(lesson.title)}</button></li>`).join('');
}
function visualFor(lesson) {
  if (courseId === 'algebra' && lesson.id === 'plans') return `<div class="learn-visual" data-visual="plans"><svg viewBox="0 0 340 155" role="img" aria-label="Plan A and Plan B cost lines"><path d="M42 20V132H310" fill="none" stroke="#9cb19d" stroke-width="1.5"/><path d="M42 97L306 41" fill="none" stroke="#315c42" stroke-width="3"/><path d="M42 118L306 34" fill="none" stroke="#9b718b" stroke-width="3"/><path data-guide d="M240 55V132" stroke="#9cb19d" stroke-dasharray="3 4"/><circle data-dot-a cx="240" cy="55" r="5" fill="#fffefa" stroke="#315c42" stroke-width="3"/><circle data-dot-b cx="240" cy="55" r="3" fill="#9b718b"/><text x="51" y="89">A</text><text x="51" y="114">B</text><text x="20" y="146">0</text><text x="285" y="146">8 lessons</text></svg><label for="plan-range">Move through the lessons</label><input id="plan-range" type="range" min="0" max="8" value="${visual.plan}"><output id="visual-output" aria-live="polite"></output></div>`;
  if (courseId === 'algebra' && lesson.id === 'integers') return `<div class="learn-visual" data-visual="integers"><svg viewBox="0 0 340 105" role="img" aria-label="Number line from negative four to positive three"><path d="M25 56H315" stroke="#9cb19d" stroke-width="2"/>${Array.from({ length: 8 }, (_, n) => `<path d="M${37 + n * 38} 50v12" stroke="#9cb19d"/><text x="${32 + n * 38}" y="83">${n - 4}</text>`).join('')}<path d="M75 44Q170 -10 265 44" fill="none" stroke="#315c42" stroke-width="3"/><path d="M258 36l7 8-11 4" fill="none" stroke="#315c42" stroke-width="3"/><circle cx="75" cy="56" r="5" fill="#9b718b"/><circle data-marker cx="75" cy="56" r="6" fill="#fffefa" stroke="#315c42" stroke-width="3"/><text x="145" y="20">+5 steps</text></svg><button type="button" data-action="step">Move one step right</button><output id="visual-output" aria-live="polite"></output></div>`;
  if (courseId === 'proportion' && lesson.id === 'fractions') return `<div class="learn-visual" data-visual="fractions"><svg viewBox="0 0 340 112" role="img" aria-label="Equivalent fractions shown with equal-area tiles"><text x="10" y="36">2/3</text>${Array.from({ length: 3 }, (_, n) => `<rect x="${60 + n * 86}" y="12" width="80" height="34" rx="5" fill="${n < 2 ? '#cce4bc' : '#fffefa'}" stroke="#83a28a"/>`).join('')}<g data-twelfths><text x="10" y="87">8/12</text>${Array.from({ length: 12 }, (_, n) => `<rect x="${60 + n * 21.5}" y="63" width="18.5" height="34" rx="3" fill="${n < 8 ? '#cce4bc' : '#fffefa'}" stroke="#83a28a"/>`).join('')}</g></svg><button type="button" data-action="fraction"></button><output id="visual-output" aria-live="polite"></output></div>`;
  return '';
}
function updateVisual() {
  const box = document.querySelector('.learn-visual');
  if (!box) return;
  const type = box.dataset.visual;
  const output = $('visual-output');
  if (type === 'plans') {
    const n = visual.plan;
    const a = 10 + 2 * n;
    const b = 4 + 3 * n;
    const x = 42 + 33 * n;
    const ay = 132 - 3.5 * a;
    const by = 132 - 3.5 * b;
    $('plan-range').value = n;
    box.querySelector('[data-guide]').setAttribute('d', `M${x} ${Math.min(ay, by)}V132`);
    for (const [name, y] of [['a', ay], ['b', by]]) {
      box.querySelector(`[data-dot-${name}]`).setAttribute('cx', x);
      box.querySelector(`[data-dot-${name}]`).setAttribute('cy', y);
    }
    output.textContent = `${n} ${n === 1 ? 'lesson' : 'lessons'}: A $${a}, B $${b}. ${a === b ? 'Same cost.' : a < b ? 'A costs less.' : 'B costs less.'}`;
  } else if (type === 'integers') {
    box.querySelector('[data-marker]').setAttribute('cx', 75 + 38 * visual.steps);
    box.querySelector('[data-action=step]').textContent = visual.steps === 5 ? 'Start again' : 'Move one step right';
    output.textContent = visual.steps ? `−3 + ${visual.steps} = ${visual.steps - 3}` : 'Start at −3.';
  } else {
    box.querySelector('svg').setAttribute('viewBox', visual.fraction ? '0 0 340 112' : '0 0 340 55');
    box.querySelector('[data-twelfths]').style.display = visual.fraction ? '' : 'none';
    box.querySelector('[data-action=fraction]').textContent = visual.fraction ? 'Show thirds only' : 'Split into twelfths';
    output.textContent = visual.fraction ? '2/3 = 8/12. Each third becomes four smaller pieces.' : 'Two of three equal parts are shaded.';
  }
}
function hintFor(lesson, choice) {
  if (courseId === 'algebra' && lesson.id === 'plans') {
    const n = Number.parseInt(lesson.quiz.choices[choice], 10);
    if (Number.isFinite(n)) return `At ${n} lessons, A costs $${12 + 2 * n} and B costs $${4 + 4 * n}. Look for equal costs.`;
  }
  return `Try this idea: ${lesson.concept}`;
}
function practiceFor(lesson) {
  const state = stateFor(lesson.id);
  if (lesson.quiz) return `<h3>Try it yourself</h3><p class="question">${escapeHTML(lesson.question)}</p><fieldset><legend class="sr-only">Choose an answer</legend>${lesson.quiz.choices.map((choice, at) => `<label class="choice${state.choice === at ? ' selected' : ''}"><input type="radio" name="answer" value="${at}"${state.choice === at ? ' checked' : ''}>${escapeHTML(choice)}</label>`).join('')}</fieldset><button type="button" data-action="check">Check answer</button>${state.status === 'retry' ? '<button type="button" data-action="reveal" class="quiet-action">Show explanation</button>' : ''}<output id="answer-feedback" class="${state.status}" tabindex="-1" aria-live="polite">${state.status === 'correct' ? `Correct! ${escapeHTML(lesson.answer)}` : state.status === 'retry' ? `Not quite. ${escapeHTML(hintFor(lesson, state.choice))}` : state.status === 'empty' ? 'Choose an answer first.' : ''}</output>${state.revealed && state.status !== 'correct' ? `<div class="worked-answer"><strong>Explanation</strong><p>${escapeHTML(lesson.answer)}</p></div>` : ''}`;
  return `<h3>Try it yourself</h3><p class="question">${escapeHTML(lesson.question)}</p><label class="sr-only" for="written">Your answer</label><input id="written" type="text" autocomplete="off" value="${escapeHTML(state.typed)}" placeholder="Write your answer"><button type="button" data-action="compare">Compare answer</button>${state.revealed ? `<div class="worked-answer"><strong>Worked answer</strong><p>${escapeHTML(lesson.answer)}</p><button type="button" data-action="got">I got it</button><button type="button" data-action="retry" class="quiet-action">Try again</button></div>` : ''}<output id="answer-feedback" class="${done.has(lesson.id) ? 'correct' : ''}" tabindex="-1" aria-live="polite">${done.has(lesson.id) ? 'Lesson complete.' : state.revealed ? 'Compare your work with the answer above.' : ''}</output>`;
}
function render() {
  const lesson = lessons[index];
  $('course-label').textContent = `${course.label} · ${lessons.length} lessons`;
  $('course-title').textContent = course.title;
  document.title = `${lesson.title} · Fieldpack`;
  $('lesson-total').textContent = `· ${lessons.length} lessons`;
  $('lesson-content').innerHTML = `<p class="learn-meta">${escapeHTML(lesson.unit)} · Lesson ${index + 1} of ${lessons.length}</p><h2 id="lesson-title" tabindex="-1">${escapeHTML(lesson.title)}</h2><p class="concept">${escapeHTML(lesson.concept)}</p><section class="learn-example" aria-labelledby="example-title"><h3 id="example-title">See it worked out</h3><p>${escapeHTML(lesson.example)}</p>${lesson.table ? tableHTML(lesson.table) : ''}${visualFor(lesson)}</section><section class="learn-practice" aria-label="Practice question">${practiceFor(lesson)}</section>`;
  $('learn-prev').disabled = index === 0;
  $('learn-next').disabled = index === lessons.length - 1;
  renderList();
  updateVisual();
  updateProgress();
  history.replaceState(null, '', `?curriculum=${encodeURIComponent(courseId)}&lesson=${encodeURIComponent(lesson.id)}`);
}
function select(at) {
  if (at < 0 || at >= lessons.length) return;
  index = at;
  render();
  if (matchMedia('(max-width:700px)').matches) $('learn-menu').open = false;
  $('lesson-title').scrollIntoView({ block: 'start' });
  $('lesson-title').focus({ preventScroll: true });
}
function answerAction(action) {
  const lesson = lessons[index];
  const state = stateFor(lesson.id);
  if (action === 'check') {
    state.choice = Number(document.querySelector('input[name=answer]:checked')?.value ?? -1);
    state.status = state.choice < 0 ? 'empty' : state.choice === lesson.quiz.correct ? 'correct' : 'retry';
    if (state.status === 'correct') done.add(lesson.id);
  } else if (action === 'compare') {
    state.typed = $('written').value;
    if (!state.typed.trim()) { $('written').focus(); return; }
    state.revealed = true;
  } else if (action === 'reveal') state.revealed = true;
  else if (action === 'got') done.add(lesson.id);
  else if (action === 'retry') { done.delete(lesson.id); state.typed = ''; state.revealed = false; }
  persist();
  render();
  $('answer-feedback')?.focus({ preventScroll: true });
}

$('learn-list').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-at]');
  if (button) select(Number(button.dataset.at));
});
$('learn-prev').addEventListener('click', () => select(index - 1));
$('learn-next').addEventListener('click', () => select(index + 1));
$('lesson-content').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  if (button.dataset.action === 'step') { visual.steps = visual.steps === 5 ? 0 : visual.steps + 1; updateVisual(); return; }
  if (button.dataset.action === 'fraction') { visual.fraction = !visual.fraction; updateVisual(); return; }
  answerAction(button.dataset.action);
});
$('lesson-content').addEventListener('input', (event) => {
  if (event.target.id === 'plan-range') { visual.plan = event.target.valueAsNumber; updateVisual(); }
  if (event.target.id === 'written') stateFor(lessons[index].id).typed = event.target.value;
});
$('lesson-content').addEventListener('change', (event) => {
  if (event.target.name !== 'answer') return;
  const state = stateFor(lessons[index].id);
  state.choice = Number(event.target.value);
  state.status = '';
  state.revealed = false;
  document.querySelectorAll('.choice').forEach((choice) => choice.classList.toggle('selected', choice.contains(event.target)));
  $('answer-feedback').textContent = '';
  document.querySelector('[data-action=reveal]')?.remove();
  document.querySelector('.worked-answer')?.remove();
});
$('save-progress').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ version: 1, curriculum: courseId, done: [...done] })], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'fieldpack-learning-progress.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $('progress-notice').textContent = 'Progress file saved.';
});
$('load-progress').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 32768) throw Error();
    const data = JSON.parse(await file.text());
    if (data.version !== 1 || data.curriculum !== courseId || !Array.isArray(data.done) || data.done.some((id) => !ids.has(id))) throw Error();
    done = new Set(data.done);
    persist();
    render();
    $('progress-notice').textContent = 'Progress restored.';
  } catch { $('progress-notice').textContent = 'Choose a progress file from this curriculum.'; }
  event.target.value = '';
});
if (matchMedia('(max-width:700px)').matches) $('learn-menu').open = false;
render();
