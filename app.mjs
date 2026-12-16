import { curricula, scoreLesson } from './lessons.mjs';
import { curriculumDocument, maxLessons, readCurriculum } from './curriculum.mjs';
import { bytes, escapeHTML, packetHTML } from './packet.mjs';
import { createSolver, SearchLimitError } from './solver.mjs';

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
const lessonCount = (count) => `${count} ${count === 1 ? 'lesson' : 'lessons'}`;
const savedPlans = new Map();
const storageKey = 'fieldpack-curriculum-v1';
const libraryKey = 'fieldpack-teacher-library-v1';
const catalog = { ...curricula };
const authorFields = ['title', 'group', 'concept', 'example', 'question', 'answer'];
const choiceFields = ['choice-a', 'choice-b', 'choice-c'];
const isCustom = () => !Object.hasOwn(curricula, curriculum.value);
let overrides;
try { overrides = JSON.parse(localStorage.getItem(storageKey)) ?? {}; }
catch { overrides = {}; }
try {
  const stored = JSON.parse(localStorage.getItem(libraryKey)) ?? {};
  for (const [id, data] of Object.entries(stored)) {
    if (!/^teacher-[a-f0-9-]+$/.test(id)) continue;
    try { catalog[id] = readCurriculum(data); } catch { /* Ignore a damaged saved curriculum. */ }
  }
} catch { /* Browser storage is optional. */ }
let unit;
let solver;
let packet;
let minimum;
let html = '';
let currentLesson = '';
let view = 0;
let limit = 0;
let searchLimited = false;
let graphView = false;
let graphRoute = [];
let canvasRequest;

function drawConnections() {
  const graph = get('route-map');
  const canvas = get('connections');
  const width = graph.clientWidth;
  const height = graph.clientHeight;
  if (!width || !height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const context = canvas.getContext('2d');
  context.scale(ratio, ratio);
  const bounds = graph.getBoundingClientRect();
  const nodes = get('map-nodes');
  const horizontal = getComputedStyle(nodes).gridAutoFlow === 'column';
  const crossSize = horizontal ? height : width;
  const point = (cross, forward) => horizontal ? [forward, cross] : [cross, forward];
  const move = (cross, forward) => context.moveTo(...point(cross, forward));
  const line = (cross, forward) => context.lineTo(...point(cross, forward));
  const positions = new Map([...nodes.children].flatMap((row, level) =>
    [...row.querySelectorAll('button[data-lesson]')].map((button) => {
      const node = button.getBoundingClientRect();
      const left = horizontal ? node.top - bounds.top : node.left - bounds.left;
      const right = horizontal ? node.bottom - bounds.top : node.right - bounds.left;
      const top = horizontal ? node.left - bounds.left : node.top - bounds.top;
      const bottom = horizontal ? node.right - bounds.left : node.bottom - bounds.top;
      return [button.dataset.lesson, { x: (left + right) / 2, left, right, top, bottom, level }];
    })));
  const selectedRoute = currentLesson ? new Set(solver.minimumPacket(currentLesson, goal.value).selected.map(({ id }) => id)) : new Set();
  const edges = graphRoute.flatMap((lesson) => lesson.prerequisites.map((id) => ({
    from: positions.get(id), to: positions.get(lesson.id), active: lesson.id === currentLesson || id === currentLesson,
    upstream: selectedRoute.has(id) && selectedRoute.has(lesson.id),
  }))).filter(({ from, to }) => from && to).sort((a, b) =>
    (Number(a.active) * 2 + Number(a.upstream)) - (Number(b.active) * 2 + Number(b.upstream)));
  const laneUse = [0, 0];
  for (const { from, to, active, upstream } of edges) {
    const mid = from.bottom + (to.top - from.bottom) / 2;
    const skipsRow = to.level - from.level > 1;
    context.strokeStyle = active ? '#285b3f' : upstream ? '#72977a' : '#b8c7ba';
    context.lineWidth = active ? 2 : 1.25;
    context.lineJoin = 'round';
    context.setLineDash(skipsRow && !active ? [2, 3] : []);
    context.beginPath();
    move(from.x, from.bottom);
    if (skipsRow) {
      const side = from.x + to.x < crossSize ? 0 : 1;
      const inset = 6 + (laneUse[side]++ % 3) * 5;
      const between = [...positions.values()].filter(({ level }) => level > from.level && level < to.level);
      const lane = side ? Math.min(crossSize - 4, Math.max(...between.map(({ right }) => right)) + inset)
        : Math.max(4, Math.min(...between.map(({ left }) => left)) - inset);
      line(from.x, from.bottom + 8);
      line(lane, from.bottom + 8);
      line(lane, to.top - 10);
      line(to.x, to.top - 10);
    } else {
      context.bezierCurveTo(...point(from.x, mid), ...point(to.x, mid), ...point(to.x, to.top - 7));
    }
    line(to.x, to.top - 4);
    move(to.x - 3.7, to.top - 8.5);
    line(to.x, to.top - 4);
    line(to.x + 3.7, to.top - 8.5);
    context.stroke();
  }
}

function scheduleConnections() {
  cancelAnimationFrame(canvasRequest);
  canvasRequest = requestAnimationFrame(drawConnections);
}

function renderGraph(route) {
  graphRoute = route;
  const rows = [];
  const depth = new Map();
  for (const lesson of route) {
    const earlier = lesson.prerequisites.map((id) => depth.get(id) ?? -1);
    const level = Math.max(-1, ...earlier) + 1;
    depth.set(lesson.id, level);
    (rows[level] ??= []).push(lesson);
  }
  get('map-nodes').classList.toggle('across', rows.length > 1 && rows.length <= 6);
  get('map-nodes').innerHTML = rows.map((row) => `<div class="map-row">${row.map((lesson) =>
    `<button class="map-node${lesson.id === target.value ? ' target' : ''}" type="button" data-lesson="${lesson.id}" aria-controls="lesson-detail" aria-current="${lesson.id === currentLesson}"><span>${escapeHTML(lesson.title)}</span>${lesson.id === target.value ? '<small>Required exercise</small>' : ''}</button>`).join('')}</div>`).join('');
  get('route-map').hidden = !route.length || !graphView;
  get('steps').hidden = !route.length || graphView;
  get('map-mode').setAttribute('aria-pressed', String(graphView));
  get('list-mode').setAttribute('aria-pressed', String(!graphView));
  scheduleConnections();
}

function saveLibrary() {
  const documents = Object.entries(catalog).filter(([id, item]) => !Object.hasOwn(curricula, id) && item.lessons.length)
    .map(([id, item]) => [id, curriculumDocument(item.title, item.lessons)]);
  try { localStorage.setItem(libraryKey, JSON.stringify(Object.fromEntries(documents))); return true; }
  catch { return false; }
}

function putCurriculum(item, id = `teacher-${crypto.randomUUID()}`) {
  catalog[id] = item;
  refreshCurricula(id);
  loadUnit();
  return saveLibrary();
}

function refreshCurricula(id) {
  options(curriculum, Object.entries(catalog).map(([key, { title }]) => [key, title]));
  if (id) curriculum.value = id;
}

function downloadBlob(file, filename) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(file);
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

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
  unit = catalog[curriculum.value];
  solver = createSolver(instructorLessons(), unit.title);
  const plan = savedPlans.get(curriculum.value);
  options(goal, Object.entries(unit.goals));
  options(target, [['', 'No required exercise'], ...solver.items.map(({ id, title }) => [id, title])]);
  goal.value = plan?.goal ?? unit.defaultGoal;
  target.value = plan?.target ?? unit.targets[goal.value] ?? (isCustom() ? unit.lessons.at(-1)?.id ?? '' : '');
  limit = plan?.limit ?? solver.fullSize;
  if (!plan && target.value) limit = Math.min(solver.fullSize, Math.ceil((solver.minimumPacket(target.value, goal.value).size + 750) / 500) * 500);
  Object.assign(range, { min: 1, max: solver.fullSize, step: 1 });
  currentLesson = target.value;
  get('studio-title').textContent = unit.title;
  get('unit-count').textContent = `${unit.label} · ${lessonCount(solver.items.length)}`;
  render();
}

function pathButton(lesson) {
  return `<li><button class="step${lesson.id === target.value ? ' target' : ''}" type="button" data-lesson="${lesson.id}" aria-current="${lesson.id === currentLesson}">${escapeHTML(lesson.title)}${lesson.id === target.value ? ' <span class="sr-only">(required exercise)</span>' : ''}</button></li>`;
}

function edgeLink(lesson) {
  return `<button class="edge-link" type="button" data-lesson="${lesson.id}">${escapeHTML(lesson.title)}</button>`;
}

function lessonIllustration(id) {
  if (id === 'plans') return `<svg class="lesson-illustration" viewBox="0 0 340 155" role="img" aria-label="Plan A and Plan B both cost 22 dollars after six lessons">
    <path d="M42 20V132H310" fill="none" stroke="#98aa9a" stroke-width="1.5"/><path d="M42 97L306 41" fill="none" stroke="#315c42" stroke-width="3" stroke-linecap="round"/><path d="M42 118L306 34" fill="none" stroke="#9b718b" stroke-width="3" stroke-linecap="round"/>
    <path d="M240 55V132" stroke="#9aab9b" stroke-dasharray="3 4"/><circle cx="240" cy="55" r="5" fill="#fdfcf8" stroke="#315c42" stroke-width="3"/>
    <text x="51" y="89">A</text><text x="51" y="114">B</text><text x="231" y="148">6 lessons</text><text x="249" y="50">$22</text><text x="20" y="136">0</text></svg>`;
  if (id === 'integers') return `<svg class="lesson-illustration" viewBox="0 0 340 105" role="img" aria-label="Number line showing five steps right from negative three to positive two">
    <path d="M25 56H315" stroke="#98aa9a" stroke-width="2"/>${Array.from({ length: 8 }, (_, n) => `<path d="M${37 + n * 38} 50v12" stroke="#98aa9a"/><text x="${32 + n * 38}" y="83">${n - 4}</text>`).join('')}
    <path d="M75 44Q170 -10 265 44" fill="none" stroke="#315c42" stroke-width="3" stroke-linecap="round"/><path d="M258 36l7 8-11 4" fill="none" stroke="#315c42" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="75" cy="56" r="5" fill="#9b718b"/><circle cx="265" cy="56" r="5" fill="#315c42"/><text x="148" y="21">+5 steps</text></svg>`;
  if (id === 'fractions') return `<svg class="lesson-illustration fraction-illustration" viewBox="0 0 340 112" role="img" aria-label="Two thirds and eight twelfths cover the same portion">
    <text x="10" y="36">2/3</text><text x="10" y="87">8/12</text>${Array.from({ length: 3 }, (_, n) => `<rect x="${60 + n * 86}" y="12" width="80" height="34" rx="5" fill="${n < 2 ? '#cce4bc' : '#fffefa'}" stroke="#83a28a"/>`).join('')}${Array.from({ length: 12 }, (_, n) => `<rect x="${60 + n * 21.5}" y="63" width="18.5" height="34" rx="3" fill="${n < 8 ? '#cce4bc' : '#fffefa'}" stroke="#83a28a"/>`).join('')}</svg>`;
  return '';
}

function selectLesson(id, focusDetail = false) {
  const lesson = solver.items.find((item) => item.id === id);
  if (!lesson) return;
  currentLesson = id;
  get('path-panel').querySelectorAll('.step,.map-node').forEach((button) => {
    button.setAttribute('aria-current', String(button.dataset.lesson === id));
  });
  const predecessors = lesson.dependencies.map((at) => solver.items[at]);
  const next = solver.items.filter((item) => item.prerequisites.includes(id));
  const packed = packet?.selected.includes(lesson);
  get('lesson-detail').innerHTML = `<button id="back-to-route" class="back-to-route" type="button">↑ Back to route</button><div class="inspector-meta"><span>${lesson.id === target.value ? 'Required exercise' : escapeHTML(lesson.unit)}${packet && !packed ? ' · outside packet' : ''}</span><span>${fmt(lesson.size)}</span></div>
    <h2 id="lesson-title" tabindex="-1">${escapeHTML(lesson.title)}</h2><div class="lesson-sheet"><div><p>${escapeHTML(lesson.concept)}</p>
    <div class="worked-example"><h3>See it worked out</h3><p>${escapeHTML(lesson.example)}</p>${lessonIllustration(lesson.id)}</div></div>
    <div class="lesson-context"><div class="practice-prompt"><h3>Try one yourself</h3><p>${escapeHTML(lesson.question)}</p><span class="practice-note">${packed ? 'Open Preview for the answer and feedback.' : 'Add this lesson to the packet to try it.'}</span></div>
    <dl class="dependency-map"><div><dt>Requires</dt><dd>${predecessors.length ? predecessors.map(edgeLink).join('') : 'No prerequisites'}</dd></div>
    <div><dt>Used by</dt><dd>${next.length ? next.map(edgeLink).join('') : 'No direct dependents'}</dd></div></dl></div></div>`;
  if (focusDetail) {
    if (matchMedia('(max-width: 760px)').matches) get('lesson-detail').scrollIntoView({ block: 'start' });
    get('lesson-title').focus({ preventScroll: matchMedia('(max-width: 760px)').matches });
  }
  scheduleConnections();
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
    output.textContent = searchLimited ? 'Comparison unavailable for this curriculum graph.' : 'The required path is over budget for every method.';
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
  searchLimited = false;
  try { packet = minimum.size <= limit ? solver.optimize(limit, goal.value, target.value) : null; }
  catch (error) {
    if (!(error instanceof SearchLimitError)) throw error;
    searchLimited = true;
    packet = null;
  }
  html = packet?.selected.length ? packetHTML(packet.selected, unit.title) : '';
  const essential = target.value ? minimum.size : 0;
  const optional = packet ? packet.size - essential : 0;
  const percent = (value) => `${Math.min(100, value / limit * 100)}%`;
  get('packet-label').textContent = packet ? 'Packed file' : 'Minimum to fit';
  get('packet-bytes').textContent = fmt(packet?.size ?? minimum.size);
  get('fit-label').textContent = searchLimited ? 'Search limit' : packet ? (html ? 'Within cap' : 'No lessons fit') : 'Over budget';
  get('fit-label').classList.toggle('blocked', !html);
  get('essential-bar').style.width = percent(essential);
  get('extra-bar').style.width = percent(optional);
  get('summary').innerHTML = searchLimited ? 'This graph exceeds the studio’s search limit. Split it into smaller curricula.' : packet
    ? `${essential ? `<span><i></i>${fmt(essential)} required path</span>` : ''}${optional ? `<span><i class="optional-dot"></i>${fmt(optional)} ${essential ? 'extra lessons' : 'file including reader'}</span>` : ''}<span>${fmt(limit - packet.size)} free</span><span>${lessonCount(packet.selected.length)} · ${packet.score} priority points</span>`
    : `<span>Cap ${fmt(limit)} · short by ${fmt(minimum.size - limit)}</span>`;
  fit.hidden = !!packet || searchLimited;
  fit.textContent = `Use minimum · ${fmt(minimum.size)}`;
  download.disabled = !html;
  get('download-status').textContent = '';
  get('teacher').querySelector('span').textContent = Object.keys(overrides[curriculum.value] ?? {}).length ? 'Edited ↗' : '↗';

  const route = target.value ? minimum.selected : packet?.selected ?? [];
  const extra = target.value ? (packet?.selected ?? []).filter((lesson) => !route.includes(lesson)) : [];
  if (![...route, ...extra].some(({ id }) => id === currentLesson)) currentLesson = target.value || route[0]?.id || '';
  get('path-title').textContent = 'Lessons';
  get('route-count').textContent = route.length ? `${lessonCount(route.length)} in this learning path` : '';
  get('steps').innerHTML = route.map(pathButton).join('');
  renderGraph(route);
  get('extras').hidden = !extra.length;
  get('extra-label').textContent = `${extra.length} extra ${extra.length === 1 ? 'lesson' : 'lessons'} in this packet`;
  get('optional').innerHTML = extra.map(pathButton).join('');
  if (currentLesson) selectLesson(currentLesson);
  else get('lesson-detail').innerHTML = unit.lessons.length
    ? '<h2 id="lesson-title">No lesson fits yet</h2><p>Raise the byte cap to add a lesson.</p>'
    : '<h2 id="lesson-title">Add your first lesson</h2><p>Open the curriculum editor to write an explanation, worked example and practice exercise.</p>';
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
  else scheduleConnections();
  if (focus) tabs[index].focus();
}

function showEditorLesson(restore = false) {
  const at = solver.items.findIndex(({ id }) => id === editLesson.value);
  const lesson = (restore ? unit.lessons[at] : solver.items[at]) ?? { value: 5, prerequisites: [] };
  get('priority').value = lesson.value;
  get('author').hidden = !isCustom();
  const context = get('preset-context');
  context.hidden = isCustom();
  if (!isCustom()) context.innerHTML = `<span class="eyebrow">Starter lesson</span><h3>${escapeHTML(lesson.title)}</h3><p>${escapeHTML(lesson.concept)}</p><h4>Worked example</h4><p>${escapeHTML(lesson.example)}</p>`;
  get('author-unit').value = unit.title;
  for (const key of authorFields) {
    const field = get(`author-${key}`);
    field.value = lesson[key === 'group' ? 'unit' : key] ?? (key === 'group' ? 'Lesson' : '');
    field.required = isCustom();
  }
  get('author-unit').required = isCustom();
  get('author-check').checked = !!lesson.quiz;
  choiceFields.forEach((id, index) => { get(id).value = lesson.quiz?.choices[index] ?? ''; });
  get('correct').value = lesson.quiz?.correct ?? 0;
  toggleChoices();
  get('edit-deps').innerHTML = solver.items.slice(0, at < 0 ? solver.items.length : at).map(({ id, title }) =>
    `<label><input type="checkbox" value="${id}"${lesson.prerequisites.includes(id) ? ' checked' : ''}> ${escapeHTML(title)}</label>`).join('') || '<p class="hint">This is the first lesson in the unit.</p>';
  get('editor-reset').hidden = isCustom();
}

function editOptions(selected = currentLesson || solver.items[0]?.id) {
  const entries = solver.items.map(({ id, title }) => [id, title]);
  if (isCustom() && entries.length < maxLessons) entries.push(['', '+ Add lesson']);
  options(editLesson, entries);
  editLesson.value = selected ?? '';
  showEditorLesson();
  get('save-unit').disabled = !entries.length || !solver.items.length;
}

function toggleChoices() {
  const show = isCustom() && get('author-check').checked;
  get('author-choices').hidden = !show;
  for (const id of choiceFields) get(id).required = show;
}

refreshCurricula();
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
  if (event.target.id === 'back-to-route') {
    get('path-title').scrollIntoView({ block: 'start' });
    const container = get(graphView ? 'map-nodes' : 'steps');
    (container.querySelector('[aria-current=true]') || get(graphView ? 'map-mode' : 'list-mode')).focus({ preventScroll: true });
    return;
  }
  const button = event.target.closest('button[data-lesson]');
  if (button) selectLesson(button.dataset.lesson, button.classList.contains('edge-link') || matchMedia('(max-width: 760px)').matches);
});
for (const mode of ['map-mode', 'list-mode']) get(mode).addEventListener('click', () => {
  graphView = mode === 'map-mode';
  renderGraph(graphRoute);
});
new ResizeObserver(scheduleConnections).observe(get('route-map'));
const compact = matchMedia('(max-width: 760px)');
function settingsLayout() { get('settings').open = false; }
compact.addEventListener('change', settingsLayout);
settingsLayout();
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
  downloadBlob(file, `fieldpack-${curriculum.value}.html`);
  get('download-status').textContent = `Downloaded ${fmt(file.size)} · ${lessonCount(packet.selected.length)}.`;
});
get('curriculum-nav').addEventListener('click', () => get('teacher').click());
get('teacher').addEventListener('click', () => {
  get('editor-message').textContent = '';
  editOptions();
  editor.showModal();
});
editLesson.addEventListener('change', () => showEditorLesson());
get('editor-close').addEventListener('click', () => editor.close());
get('editor-reset').addEventListener('click', () => showEditorLesson(true));
get('author-check').addEventListener('change', toggleChoices);
get('new-unit').addEventListener('click', () => {
  putCurriculum(readCurriculum(curriculumDocument('Untitled curriculum', []), true));
  editOptions('');
  get('editor-message').textContent = 'Name your curriculum and add its first lesson.';
  get('author-unit').focus();
});
get('copy-unit').addEventListener('click', () => {
  const copy = curriculumDocument(`${unit.title.slice(0, 84)} copy`, instructorLessons());
  if (!copy.lessons.length) return;
  putCurriculum(readCurriculum(copy));
  editOptions();
  get('editor-message').textContent = 'Editable copy created. You can add lessons or change the content.';
});
get('save-unit').addEventListener('click', () => {
  const document = curriculumDocument(unit.title, instructorLessons());
  downloadBlob(new Blob([JSON.stringify(document, null, 2)], { type: 'application/json' }), 'fieldpack-curriculum.json');
  get('editor-message').textContent = 'Curriculum downloaded. Share this JSON with teachers and the HTML packet with students.';
});
get('open-unit').addEventListener('change', async ({ target: input }) => {
  const file = input.files[0];
  if (!file) return;
  try {
    if (file.size > 300000) throw new Error('Choose a Fieldpack JSON file smaller than 300 kB.');
    const item = readCurriculum(JSON.parse(await file.text()));
    const saved = putCurriculum(item);
    editOptions();
    get('editor-message').textContent = saved ? `Imported ${lessonCount(item.lessons.length)}.` : 'Imported for this session. Export JSON to keep a copy.';
  } catch (error) {
    get('editor-message').textContent = error instanceof SyntaxError ? 'This file is not valid JSON.' : error.message;
  } finally { input.value = ''; }
});
get('edit-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const id = editLesson.value;
  const value = get('priority').valueAsNumber;
  const prerequisites = [...get('edit-deps').querySelectorAll(':checked')].map((input) => input.value);
  const original = unit.lessons.find((lesson) => lesson.id === id);
  if (isCustom()) {
    const content = Object.fromEntries(authorFields.map((key) => [key === 'group' ? 'unit' : key, get(`author-${key}`).value]));
    const quiz = get('author-check').checked ? { choices: choiceFields.map((key) => get(key).value), correct: Number(get('correct').value) } : undefined;
    const lesson = { id: id || `lesson-${crypto.randomUUID()}`, prerequisites, value, ...content, quiz,
      table: original?.example === content.example ? original?.table : undefined };
    const edited = original ? unit.lessons.map((item) => item.id === id ? lesson : item) : [...unit.lessons, lesson];
    try {
      const updated = readCurriculum(curriculumDocument(get('author-unit').value, edited));
      if (!id) savedPlans.set(curriculum.value, { goal: 'balanced', target: lesson.id, limit: solver.fullSize });
      const saved = putCurriculum(updated, curriculum.value);
      if (!id) {
        limit = solver.minimumPacket(lesson.id, 'balanced').size;
        render();
      }
      editOptions(lesson.id);
      get('editor-message').textContent = saved ? 'Lesson saved. Preview or export the packet when ready.' : 'Lesson applied for this session. Export JSON to keep a copy.';
    } catch (error) { get('editor-message').textContent = error.message; }
    return;
  }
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
