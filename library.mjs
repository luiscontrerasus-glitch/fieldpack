import { readCurriculum } from './curriculum.mjs';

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
