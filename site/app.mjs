import { curricula, scoreLesson } from './lessons.mjs';
import { bytes, escapeHTML, packetHTML } from './packet.mjs';
import { createSolver } from './solver.mjs';

const get = (id) => document.getElementById(id);
const curriculum = get('curriculum');
const goal = get('goal');
const target = get('target');
const cap = get('cap');
const range = get('budget');
const fit = get('fit');
const download = get('download');
const editor = get('editor');
const editLesson = get('edit-lesson');
const tabs = [get('path-tab'), get('preview-tab')];
const fmt = (value) => `${value.toLocaleString('en-US')} B`;
const savedPlans = new Map();
const storageKey = 'fieldpack-curriculum-v1';
let overrides;
try { overrides = JSON.parse(localStorage.getItem(storageKey)) ?? {}; }
catch { overrides = {}; }
let unit;
let solver;
let packet;
let minimum;
let html = '';
let currentLesson = '';
let view = 0;
let limit = 0;

function options(select, entries) {
  select.replaceChildren(...entries.map(([id, name]) => new Option(name, id)));
}

function instructorLessons() {
  const entries = overrides[curriculum.value] ?? {};
  return unit.lessons.map((lesson, at) => {
    const edit = entries[lesson.id];
    if (!edit) return lesson;
    const allowed = unit.lessons.slice(0, at).map(({ id }) => id);
    const validPriority = Number.isInteger(edit.value) && edit.value >= 1 && edit.value <= 99;
    const prerequisites = Array.isArray(edit.prerequisites)
      ? [...new Set(edit.prerequisites.filter((id) => allowed.includes(id)))] : lesson.prerequisites;
    return { ...lesson, prerequisites, value: validPriority ? edit.value : lesson.value };
  });
}

function loadUnit() {
  unit = curricula[curriculum.value];
  solver = createSolver(instructorLessons(), unit.title);
  const plan = savedPlans.get(curriculum.value);
  options(goal, Object.entries(unit.goals));
  options(target, [['', 'No required exercise'], ...solver.items.map(({ id, title }) => [id, title])]);
  goal.value = plan?.goal ?? unit.defaultGoal;
  target.value = plan?.target ?? unit.targets[goal.value] ?? '';
  limit = plan?.limit ?? solver.fullSize;
  if (!plan && target.value) limit = Math.min(solver.fullSize, Math.ceil((solver.minimumPacket(target.value, goal.value).size + 750) / 500) * 500);
  Object.assign(range, { min: 1, max: solver.fullSize, step: 1 });
  currentLesson = target.value;
  get('studio-title').textContent = unit.title;
  get('unit-count').textContent = `${unit.label} · ${solver.items.length} lessons`;
  render();
}

function pathButton(lesson) {
  return `<li><button class="step${lesson.id === target.value ? ' target' : ''}" type="button" data-lesson="${lesson.id}" aria-current="${lesson.id === currentLesson}">${escapeHTML(lesson.title)}${lesson.id === target.value ? ' <span class="sr-only">(required exercise)</span>' : ''}</button></li>`;
}

function edgeLink(lesson) {
  return `<button class="edge-link" type="button" data-lesson="${lesson.id}">${escapeHTML(lesson.title)}</button>`;
}

function selectLesson(id, focusDetail = false) {
  const lesson = solver.items.find((item) => item.id === id);
  if (!lesson) return;
  currentLesson = id;
  get('path-panel').querySelectorAll('.step').forEach((button) => {
    button.setAttribute('aria-current', String(button.dataset.lesson === id));
  });
  const predecessors = lesson.dependencies.map((at) => solver.items[at]);
  const next = solver.items.filter((item) => item.prerequisites.includes(id) && (packet?.selected ?? minimum?.selected ?? []).includes(item));
  get('lesson-detail').innerHTML = `<p class="eyebrow">${lesson.id === target.value ? 'Required exercise' : escapeHTML(lesson.unit)} · ${fmt(lesson.size)}</p>
    <h3 id="lesson-title" tabindex="-1">${escapeHTML(lesson.title)}</h3><p>${escapeHTML(lesson.concept)}</p>
    <dl><dt>Learn first</dt><dd>${predecessors.length ? predecessors.map(edgeLink).join('') : 'No earlier lesson needed'}</dd>
    ${next.length ? `<dt>Used by</dt><dd>${next.map(edgeLink).join('')}</dd>` : ''}</dl>
    <p><strong>Worked example</strong> ${escapeHTML(lesson.example)}</p>`;
  if (focusDetail) get('lesson-title').focus();
}

function renderPreview(reset = false) {
  const frame = get('preview');
  get('preview-note').textContent = packet ? `Same file as download · ${fmt(packet.size)}` : 'Raise the cap to preview this packet.';
  get('preview-reset').hidden = !packet;
  frame.hidden = !packet;
  if (reset || frame.srcdoc !== html) frame.srcdoc = html;
}

function renderComparison() {
  if (!get('compare').open) return;
  const output = get('comparison');
  if (!packet) {
    output.textContent = 'The required path is over budget for every method.';
    return;
  }
  const run = (method) => solver[method](limit, goal.value, target.value).score;
  output.innerHTML = [['Exact optimizer', packet.score], ['Multi-start greedy', run('multiStart')],
    ['One-pass greedy', run('greedy')], ['Syllabus order', run('syllabusOrder')]].map(([name, points]) =>
    `<div class="compare-row"><strong>${name}</strong><span>${points} points</span></div>`).join('');
}

function render() {
  cap.value = limit;
  range.value = Math.min(limit, solver.fullSize);
  range.setAttribute('aria-valuetext', fmt(Math.min(limit, solver.fullSize)));
  minimum = solver.minimumPacket(target.value, goal.value);
  packet = solver.optimize(limit, goal.value, target.value);
  html = packet?.selected.length ? packetHTML(packet.selected, unit.title) : '';
  const essential = target.value ? minimum.size : 0;
  const optional = packet ? packet.size - essential : 0;
  const percent = (value) => `${Math.min(100, value / limit * 100)}%`;
  get('packet-label').textContent = packet ? 'Packed file' : 'Minimum to fit';
  get('packet-bytes').textContent = fmt(packet?.size ?? minimum.size);
  get('fit-label').textContent = packet ? (html ? 'Within cap' : 'No lessons fit') : 'Over budget';
  get('fit-label').classList.toggle('blocked', !html);
  get('mobile-fit').textContent = packet
    ? `${fmt(packet.size)} packed · ${fmt(limit - packet.size)} free`
    : `${fmt(minimum.size)} needed · ${fmt(minimum.size - limit)} over cap`;
  get('essential-bar').style.width = percent(essential);
  get('extra-bar').style.width = percent(optional);
  get('summary').innerHTML = packet
    ? `${essential ? `<span><i></i>${fmt(essential)} required path</span>` : ''}${optional ? `<span><i class="optional-dot"></i>${fmt(optional)} ${essential ? 'extra lessons' : 'file including reader'}</span>` : ''}<span>${fmt(limit - packet.size)} free</span><span>${packet.selected.length} lessons · ${packet.score} priority points</span>`
    : `<span>Cap ${fmt(limit)} · short by ${fmt(minimum.size - limit)}</span>`;
  fit.hidden = !!packet;
  fit.textContent = `Use minimum · ${fmt(minimum.size)}`;
  download.disabled = !html;
  get('download-status').textContent = '';
  get('teacher').querySelector('span').textContent = Object.keys(overrides[curriculum.value] ?? {}).length ? 'Edited ↗' : '↗';

  const route = target.value ? minimum.selected : packet?.selected ?? [];
  const extra = target.value ? (packet?.selected ?? []).filter((lesson) => !route.includes(lesson)) : [];
  if (![...route, ...extra].some(({ id }) => id === currentLesson)) currentLesson = target.value || route[0]?.id || '';
  get('path-title').textContent = target.value ? 'Required route' : 'Packed lessons';
  get('steps').innerHTML = route.map(pathButton).join('');
  get('extras').hidden = !extra.length;
  get('extra-label').textContent = `${extra.length} extra ${extra.length === 1 ? 'lesson' : 'lessons'} in this packet`;
  get('optional').innerHTML = extra.map(pathButton).join('');
  if (currentLesson) selectLesson(currentLesson);
  else get('lesson-detail').innerHTML = '<h3 id="lesson-title">No lesson fits yet</h3><p>Raise the byte cap to add a lesson.</p>';
  if (view === 1) renderPreview();
  renderComparison();
  savedPlans.set(curriculum.value, { goal: goal.value, target: target.value, limit });
}

function showView(index, focus = false) {
  view = index;
  tabs.forEach((tab, at) => {
    tab.tabIndex = at === index ? 0 : -1;
    tab.setAttribute('aria-selected', String(at === index));
    get(tab.getAttribute('aria-controls')).hidden = at !== index;
  });
  if (index === 1) renderPreview();
  if (focus) tabs[index].focus();
}

function showEditorLesson(restore = false) {
  const at = solver.items.findIndex(({ id }) => id === editLesson.value);
  const lesson = restore ? unit.lessons[at] : solver.items[at];
  get('priority').value = lesson.value;
  get('edit-deps').innerHTML = solver.items.slice(0, at).map(({ id, title }) =>
    `<label><input type="checkbox" value="${id}"${lesson.prerequisites.includes(id) ? ' checked' : ''}> ${escapeHTML(title)}</label>`).join('') || '<p class="hint">This is the first lesson in the unit.</p>';
}

options(curriculum, Object.entries(curricula).map(([id, { title }]) => [id, title]));
curriculum.addEventListener('change', loadUnit);
goal.addEventListener('change', () => {
  target.value = unit.targets[goal.value] ?? '';
  currentLesson = target.value;
  render();
});
target.addEventListener('change', () => { currentLesson = target.value; render(); });
cap.addEventListener('change', () => {
  const entered = cap.valueAsNumber;
  if (Number.isFinite(entered)) limit = Math.max(1, Math.min(1000000, Math.round(entered)));
  render();
});
range.addEventListener('input', () => { limit = range.valueAsNumber; render(); });
fit.addEventListener('click', () => { limit = minimum.size; render(); cap.focus(); });
get('path-panel').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-lesson]');
  if (button) selectLesson(button.dataset.lesson, true);
});
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => showView(index));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    showView(event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index, true);
  });
});
get('preview-reset').addEventListener('click', () => renderPreview(true));
get('compare').addEventListener('toggle', renderComparison);
download.addEventListener('click', () => {
  if (!html) return;
  const file = new Blob([html], { type: 'text/html;charset=utf-8' });
  if (file.size !== packet.size || bytes(html) > limit) {
    get('download-status').textContent = 'The file could not be verified. Adjust the cap and try again.';
    return;
  }
  const link = document.createElement('a');
  const url = URL.createObjectURL(file);
  link.href = url;
  link.download = `fieldpack-${curriculum.value}.html`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  get('download-status').textContent = `Downloaded ${fmt(file.size)} · ${packet.selected.length} lessons.`;
});
get('teacher').addEventListener('click', () => {
  options(editLesson, solver.items.map(({ id, title }) => [id, title]));
  editLesson.value = currentLesson || solver.items[0].id;
  showEditorLesson();
  editor.showModal();
});
editLesson.addEventListener('change', () => showEditorLesson());
get('editor-close').addEventListener('click', () => editor.close());
get('editor-reset').addEventListener('click', () => showEditorLesson(true));
get('edit-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const id = editLesson.value;
  const value = get('priority').valueAsNumber;
  const prerequisites = [...get('edit-deps').querySelectorAll(':checked')].map((input) => input.value);
  const original = unit.lessons.find((lesson) => lesson.id === id);
  overrides[curriculum.value] ??= {};
  const entries = overrides[curriculum.value];
  if (value === original.value && prerequisites.length === original.prerequisites.length && prerequisites.every((need) => original.prerequisites.includes(need))) delete entries[id];
  else entries[id] = { value, prerequisites };
  let persisted = true;
  try { localStorage.setItem(storageKey, JSON.stringify(overrides)); }
  catch { persisted = false; }
  solver = createSolver(instructorLessons(), unit.title);
  editor.close();
  render();
  get('download-status').textContent = persisted ? 'Lesson settings saved.' : 'Lesson settings applied for this session.';
});

loadUnit();
