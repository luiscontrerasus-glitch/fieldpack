import { goals, scoreLesson } from './lessons.mjs';
import { escapeHTML, packetHTML } from './packet.mjs';
import { fullSize, greedy, items, optimize, syllabusOrder } from './solver.mjs';

const get = (id) => document.getElementById(id);
const goal = get('goal');
const budget = get('budget');
const download = get('download');
const min = 3000;
const max = Math.ceil(fullSize / 250) * 250;
const format = (size) => `${size.toLocaleString('en-US')} B`;
const short = (size) => `${(size / 1000).toFixed(2)} kB`;

for (const [value, title] of Object.entries(goals)) goal.add(new Option(title, value));
goal.value = 'graphs';
Object.assign(budget, { min, max, step: 250, value: 5000 });
get('min').textContent = short(min);
get('max').textContent = short(max);

let packet;

function render() {
  const limit = budget.valueAsNumber;
  const focus = goal.value;
  packet = optimize(limit, focus);
  const { selected, score, size } = packet;
  const selectedIds = new Set(selected.map(({ id }) => id));
  const possible = items.reduce((sum, item) => sum + scoreLesson(item, focus), 0);
  const excluded = items.filter(({ id }) => !selectedIds.has(id));

  budget.setAttribute('aria-valuetext', `${limit} bytes`);
  get('budget-display').textContent = short(limit);
  get('size-badge').textContent = short(size);
  get('summary').textContent = `${selected.length} of ${items.length} lessons · ${score} of ${possible} priority points · ${format(limit - size)} free`;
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
          <summary>${escapeHTML(lesson.title)}</summary><div class="lesson-body">
          ${requires ? `<p class="hint">Uses ${escapeHTML(requires)}</p>` : ''}
          <p>${escapeHTML(lesson.concept)}</p><p><strong>Worked example</strong> ${escapeHTML(lesson.example)}</p>
          <p><strong>Try it</strong> ${escapeHTML(lesson.question)}</p>
          <details class="answer" id="${answer}"${previous.has(answer) ? ' open' : ''}><summary>Reveal answer</summary><p>${escapeHTML(lesson.answer)}</p></details></div></details>`;
      }).join('')}
    </section>`).join('') || '<p>Raise the budget to fit a lesson.</p>';
  get('omitted-title').textContent = `Lessons left out (${excluded.length})`;
  get('omitted-list').innerHTML = excluded.length ? excluded.map(({ id, title }) => {
    const item = items.find((candidate) => candidate.id === id);
    const missing = item.dependencies.filter((index) => !selectedIds.has(items[index].id));
    const note = missing.length ? ` · needs ${missing.map((index) => items[index].title).join(', ')}` : '';
    return `<li>${escapeHTML(title + note)}</li>`;
  }).join('') : '<li>All lessons fit at this budget.</li>';

  const comparison = [['Exact optimizer', packet], ['Greedy points per byte', greedy(limit, focus)], ['Syllabus order', syllabusOrder(limit, focus)]];
  get('comparison').innerHTML = comparison.map(([name, result]) => `<div class="compare-row">
    <div class="compare-label"><strong>${name}</strong><span>${result.score} / ${possible} points</span></div>
    <span class="compare-track" aria-hidden="true"><span style="width:${result.score / possible * 100}%"></span></span></div>`).join('');
}

goal.addEventListener('change', render);
budget.addEventListener('input', render);
download.addEventListener('click', () => {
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
