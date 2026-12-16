import { goals, rateTable, scoreLesson, targets } from './lessons.mjs';
import { escapeHTML, packetHTML, tableHTML } from './packet.mjs';
import { fullSize, greedy, items, minimumPacket, multiStart, optimize, syllabusOrder } from './solver.mjs';

const get = (id) => document.getElementById(id);
const goal = get('goal');
const budget = get('budget');
const pin = get('pin');
const fit = get('fit-goal');
const download = get('download');
const min = 3500;
const step = 50;
const max = Math.ceil(fullSize / step) * step;
const format = (size) => `${size.toLocaleString('en-US')} B`;
const short = (size) => `${(size / 1000).toFixed(2)} kB`;

for (const [value, title] of Object.entries(goals)) goal.add(new Option(title, value));
goal.value = 'systems';
Object.assign(budget, { min, max, step, value: 8500 });
get('lesson-count').textContent = `${items.length} lessons · Algebra I`;
get('min').textContent = short(min);
get('max').textContent = short(max);

let packet;

function render() {
  const limit = budget.valueAsNumber;
  const focus = goal.value;
  pin.disabled = !targets[focus];
  const targetId = pin.checked ? targets[focus] : '';
  const target = items.find(({ id }) => id === targetId);
  const minimum = target ? minimumPacket(targetId, focus) : null;
  packet = optimize(limit, focus, targetId);
  const { selected, score, size } = packet ?? { selected: [], score: 0, size: 0 };
  const selectedIds = new Set(selected.map(({ id }) => id));
  const possible = items.reduce((sum, item) => sum + scoreLesson(item, focus), 0);
  const excluded = items.filter(({ id }) => !selectedIds.has(id));

  budget.setAttribute('aria-valuetext', `${limit} bytes`);
  get('budget-display').textContent = short(limit);
  get('size-badge').textContent = packet ? format(size) : 'Over budget';
  get('summary').textContent = packet
    ? `${selected.length} of ${items.length} lessons · ${score} of ${possible} priority points · ${format(limit - size)} free`
    : `${target.title} and its prerequisites need ${format(minimum.size)}. The current budget is ${format(limit)}.`;
  get('budget-fill').style.width = `${size / limit * 100}%`;
  get('goal-route').hidden = !target;
  if (target) {
    const required = minimum.selected.filter(({ id }) => id !== targetId);
    get('goal-route').innerHTML = `<div class="route-title"><span>Required exercise</span><strong>${escapeHTML(target.title)}</strong></div><details><summary>${required.length} earlier lessons · ${format(minimum.size)} minimum</summary><ol>${required.map(({ title }) => `<li>${escapeHTML(title)}</li>`).join('')}</ol></details>`;
  }
  fit.hidden = !!packet;
  if (!packet) fit.textContent = `Raise limit to ${format(Math.ceil(minimum.size / step) * step)}`;
  get('download-status').textContent = '';
  download.disabled = selected.length === 0;

  const grouped = new Map();
  for (const lesson of selected) {
    if (!grouped.has(lesson.unit)) grouped.set(lesson.unit, []);
    grouped.get(lesson.unit).push(lesson);
  }
  const previous = new Set([...get('lessons').querySelectorAll('details[open][id]')].map(({ id }) => id));
  get('lessons').innerHTML = [...grouped].map(([unit, lessons]) => `
    <section aria-label="${unit}"><h4 class="group-title">${unit}</h4>
      ${lessons.map((lesson) => {
        const requires = lesson.dependencies.map((index) => items[index].title).join(', ');
        const preview = `preview-${lesson.id}`;
        const answer = `answer-${lesson.id}`;
        return `<details class="lesson" id="${preview}"${previous.has(preview) ? ' open' : ''}>
          <summary>${escapeHTML(lesson.title)}${lesson.id === targetId ? ' <span class="required-label">Required</span>' : ''}</summary><div class="lesson-body">
          ${requires ? `<p class="hint">Uses ${escapeHTML(requires)}</p>` : ''}
          <p>${escapeHTML(lesson.concept)}</p><p><strong>Worked example</strong> ${escapeHTML(lesson.example)}</p>
          ${lesson.id === 'plans' ? tableHTML(rateTable) : ''}<p><strong>Try it</strong> ${escapeHTML(lesson.question)}</p>
          <details class="answer" id="${answer}"${previous.has(answer) ? ' open' : ''}><summary>Reveal answer</summary><p>${escapeHTML(lesson.answer)}</p></details></div></details>`;
      }).join('')}
    </section>`).join('');
  get('omitted-title').parentElement.hidden = !packet;
  get('omitted-title').textContent = `Lessons left out (${excluded.length})`;
  get('omitted-list').innerHTML = excluded.length ? excluded.map(({ id, title }) => {
    const item = items.find((candidate) => candidate.id === id);
    const missing = item.dependencies.filter((index) => !selectedIds.has(items[index].id));
    const note = missing.length ? ` · needs ${missing.map((index) => items[index].title).join(', ')}` : '';
    return `<li>${escapeHTML(title + note)}</li>`;
  }).join('') : '<li>All lessons fit at this budget.</li>';

  const comparison = packet ? [['Exact optimizer', packet], ['Multi-start greedy', multiStart(limit, focus, targetId)], ['Greedy points per byte', greedy(limit, focus, targetId)], ['Syllabus order', syllabusOrder(limit, focus, targetId)]] : [];
  get('comparison').innerHTML = comparison.map(([name, result]) => `<div class="compare-row">
    <div class="compare-label"><strong>${name}</strong><span>${result.score} / ${possible} points</span></div>
    <span class="compare-track" aria-hidden="true"><span style="width:${result.score / possible * 100}%"></span></span></div>`).join('') || '<p>No method can fit the required exercise at this budget.</p>';
}

goal.addEventListener('change', render);
pin.addEventListener('change', render);
budget.addEventListener('input', render);
fit.addEventListener('click', () => {
  budget.value = Math.ceil(minimumPacket(targets[goal.value], goal.value).size / step) * step;
  budget.focus();
  render();
});
download.addEventListener('click', () => {
  if (!packet) return;
  const file = new Blob([packetHTML(packet.selected)], { type: 'text/html;charset=utf-8' });
  if (file.size !== packet.size || file.size > budget.valueAsNumber) {
    get('download-status').textContent = 'The file size changed. Adjust the budget and try again.';
    return;
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'fieldpack-linear-relationships.html';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  get('download-status').textContent = `Downloaded ${format(file.size)} · ${packet.selected.length} lessons.`;
});

render();
