import { rateTable } from './lessons.mjs';

const encoder = new TextEncoder();
export const bytes = (value) => encoder.encode(value).length;
export const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export const packetStart = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Linear relationships · Fieldpack</title><style>
:root{color-scheme:light;font:17px/1.55 system-ui;color:#183730;background:#f6f3e9}body{max-width:43rem;margin:auto;padding:1.3rem}header{border-bottom:3px solid #245c49;margin-bottom:1.4rem}h1,h2{line-height:1.15}article{background:#fff;padding:1.1rem 1.3rem;margin:1rem 0;border:1px solid #9baea1;border-radius:.6rem}article:target{outline:2px solid #245c49}small{color:#426255}details{background:#edf3e9;padding:.7rem}summary{cursor:pointer;font-weight:650}a{color:#245c49}:focus-visible{outline:3px solid #245c49;outline-offset:4px}table{border-collapse:collapse;text-align:left;margin:1rem 0}caption{font-weight:700;text-align:left}th,td{padding:.3rem .6rem;border-bottom:1px solid #9baea1}@media print{article{break-inside:avoid}}
</style><header><p><strong>Fieldpack</strong> · Offline Algebra I</p><h1>Linear relationships</h1><p>Work from top to bottom. Read each example, try the question, then reveal the answer.</p></header><main>`;
export const packetEnd = '</main></html>';
export const overhead = bytes(packetStart + packetEnd);

export function lessonHTML(lesson) {
  const { unit, title, concept, example, question, answer } = Object.fromEntries(
    ['unit', 'title', 'concept', 'example', 'question', 'answer'].map((key) => [key, escapeHTML(lesson[key])]),
  );
  return `<article id="${lesson.id}"><small>${unit}</small><h2>${title}</h2><p>${concept}</p><p><strong>Worked example</strong> ${example}</p>${lesson.id === 'plans' ? tableHTML(rateTable) : ''}<p><strong>Try it</strong> ${question}</p><details><summary>Reveal answer</summary><p>${answer}</p></details></article>`;
}

export function tableHTML({ caption, headers, rows }) {
  return `<table><caption>${escapeHTML(caption)}</caption><thead><tr>${headers.map((header) => `<th scope="col">${escapeHTML(header)}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, ...values]) => `<tr><th scope="row">${escapeHTML(label)}</th>${values.map((value) => `<td>${escapeHTML(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

export const indexEntry = (lesson) => `<li><a href="#${lesson.id}">${escapeHTML(lesson.title)}</a></li>`;
const indexOpen = '<nav aria-label="Lessons"><details><summary>Jump to a lesson</summary><ol>';
const indexClose = '</ol></details></nav>';
export const indexOverhead = bytes(indexOpen + indexClose);
export const packetHTML = (selected) => packetStart + indexOpen + selected.map(indexEntry).join('') + indexClose + selected.map(lessonHTML).join('') + packetEnd;
