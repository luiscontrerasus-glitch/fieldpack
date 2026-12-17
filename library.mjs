import { readCurriculum } from './curriculum.mjs';
import { curricula } from './lessons.mjs?v=20261216e';

const featured = document.getElementById('featured-curricula');
const descriptions = {
  algebra: 'Move from signed numbers and equations to graphing and comparing two plans.',
  proportion: 'Practice equivalent fractions, unit prices, discounts, and better buys.',
  geometry: 'Measure boundaries and areas, then read a scale drawing.',
  data: 'Read frequencies, find the center, and compare how data spreads.',
  chance: 'List outcomes, reason about probability, and make predictions.',
};
const artwork = {
  algebra: '<path d="M11 67V11M11 67h91" stroke="#93a995" stroke-width="2"/><path d="M14 51 97 22" stroke="#315c42" stroke-width="3"/><path d="M14 62 97 16" stroke="#9b718b" stroke-width="3"/><circle cx="62" cy="34" r="4" fill="#fffefa" stroke="#315c42" stroke-width="2"/>',
  proportion: '<rect x="9" y="13" width="26" height="23" rx="4" fill="#c7dfc0" stroke="#749578"/><rect x="39" y="13" width="26" height="23" rx="4" fill="#c7dfc0" stroke="#749578"/><rect x="69" y="13" width="26" height="23" rx="4" fill="#fffefa" stroke="#749578"/><path d="M9 52h86M9 62h86" stroke="#8b82a5" stroke-width="2"/>',
  geometry: '<rect x="18" y="15" width="76" height="52" rx="3" fill="#fffefa" stroke="#557665" stroke-width="2"/><path d="M18 41h76M56 15v52" stroke="#91b494" stroke-width="1.5"/><path d="M18 72h76" stroke="#557665" stroke-width="2"/><text x="52" y="12" fill="#315c42" font-size="11">area</text>',
  data: '<path d="M12 67h91" stroke="#65806d" stroke-width="2"/><rect x="23" y="38" width="16" height="29" rx="2" fill="#a6c9ac"/><rect x="48" y="19" width="16" height="48" rx="2" fill="#729b80"/><rect x="73" y="29" width="16" height="38" rx="2" fill="#315c42"/>',
  chance: '<circle cx="56" cy="40" r="29" fill="#fffefa" stroke="#8a87a6" stroke-width="2"/><path d="M56 11v58M27 40h58" stroke="#8a87a6" stroke-width="2"/><path d="M56 40V11a29 29 0 0 1 29 29z" fill="#a9d1b0"/><circle cx="56" cy="40" r="4" fill="#315c42"/>',
};
for (const [id, course] of Object.entries(curricula)) {
  const row = document.createElement('article');
  row.className = 'library-row';
  const art = document.createElement('div');
  art.className = `library-art ${id}`;
  art.setAttribute('aria-hidden', 'true');
  art.innerHTML = `<svg viewBox="0 0 112 80" fill="none">${artwork[id]}</svg>`;
  const body = document.createElement('div');
  const meta = document.createElement('small');
  meta.textContent = `${course.label} · ${course.lessons.length} lessons`;
  const title = document.createElement('h3');
  title.textContent = course.title;
  const description = document.createElement('p');
  description.textContent = descriptions[id];
  const topics = document.createElement('div');
  topics.className = 'library-topics';
  topics.textContent = [...new Set(course.lessons.map((lesson) => lesson.unit))].join(' → ');
  body.append(meta, title, description, topics);
  const actions = document.createElement('div');
  actions.className = 'library-actions';
  for (const [text, page, kind] of [['Start learning', 'learn', 'button-primary'], ['Adapt lessons', 'studio', 'button-quiet']]) {
    const link = document.createElement('a');
    link.className = `button ${kind}`;
    link.href = `./${page}.html?curriculum=${id}`;
    link.textContent = text;
    actions.append(link);
  }
  row.append(art, body, actions);
  featured.append(row);
}
document.getElementById('library-count').textContent = `${Object.keys(curricula).length} learning paths`;

const host = document.getElementById('custom-curricula');
let library = {};
try { library = JSON.parse(localStorage.getItem('fieldpack-teacher-library-v1')) ?? {}; }
catch { library = {}; }
const entries = [];
for (const [id, document] of Object.entries(library)) {
  if (!/^teacher-[a-f0-9-]+$/.test(id)) continue;
  try {
    const unit = readCurriculum(document);
    if (unit.lessons.length) entries.push([id, unit]);
  } catch { /* Ignore damaged local documents. */ }
}
if (entries.length) {
  host.replaceChildren();
  for (const [id, unit] of entries) {
    const row = document.createElement('article');
    row.className = 'library-row';
    const art = document.createElement('div');
    art.className = 'library-art';
    art.setAttribute('aria-hidden', 'true');
    art.textContent = '✎';
    art.style.fontSize = '2.4rem';
    art.style.color = '#315c42';
    const body = document.createElement('div');
    const meta = document.createElement('small');
    meta.textContent = `Your curriculum · ${unit.lessons.length} ${unit.lessons.length === 1 ? 'lesson' : 'lessons'}`;
    const title = document.createElement('h3');
    title.textContent = unit.title;
    const description = document.createElement('p');
    description.textContent = `${unit.lessons[0].title} → ${unit.lessons.at(-1).title}`;
    body.append(meta, title, description);
    const actions = document.createElement('div');
    actions.className = 'library-actions';
    for (const [label, page, kind] of [['Start learning', 'learn', 'button-primary'], ['Edit lessons', 'studio', 'button-quiet']]) {
      const link = document.createElement('a');
      link.className = `button ${kind}`;
      link.textContent = label;
      link.href = `./${page}.html?curriculum=${encodeURIComponent(id)}`;
      actions.append(link);
    }
    row.append(art, body, actions);
    host.append(row);
  }
}
