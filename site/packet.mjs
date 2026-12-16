import { rateTable } from './lessons.mjs';

const encoder = new TextEncoder();
export const bytes = (value) => encoder.encode(value).length;
export const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export const packetStart = (title) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline'"><title>${escapeHTML(title)} · Fieldpack</title><style>
:root{color-scheme:light;font:16px/1.58 system-ui;color:#192f27;background:#f7f4e9}body{max-width:39rem;margin:auto;padding:1.35rem}header{border-bottom:2px solid #284e3d;margin-bottom:1.4rem}h1,h2{font-family:Georgia,serif;line-height:1.13}h1{font-size:2.35rem;margin:.35em 0}h2{margin:.25em 0 .55em}article{padding:1rem 0;margin:1rem 0;border-top:1px solid #9baea1}article:target{border-top:3px solid #245c49}small{color:#426255}details,fieldset{background:#edf3e9;padding:.75rem;border:0;margin:.6rem 0}summary{cursor:pointer;font-weight:650}a{color:#245c49}:focus-visible{outline:3px solid #245c49;outline-offset:3px}table{border-collapse:collapse;text-align:left;margin:1rem 0}caption{font-weight:700;text-align:left}th,td{padding:.3rem .55rem;border-bottom:1px solid #9baea1}fieldset label{display:block;padding:.25rem}button{font:inherit;color:white;background:#284e3d;border:0;padding:.3rem .65rem;cursor:pointer}output{display:block;font-weight:650}output:empty{display:none}@media print{article{break-inside:avoid}}
</style><header><p><strong>Fieldpack</strong> · Offline study packet</p><h1>${escapeHTML(title)}</h1><p>Read the worked examples and try the exercises. Answer checks work offline.</p></header><main>`;
const packetEnd = `</main><script>document.querySelectorAll('[data-quiz]').forEach(q=>{q.querySelector('button').onclick=()=>{const c=q.querySelector('input:checked'),o=q.querySelector('output');o.textContent=!c?'Choose an answer first.':c.hasAttribute('data-correct')?'Correct. Open the explanation to check your reasoning.':'Try again, or open the explanation for a worked answer.'}})</script></html>`;

export function lessonHTML(lesson) {
  const { unit, title, concept, example, question, answer } = Object.fromEntries(
    ['unit', 'title', 'concept', 'example', 'question', 'answer'].map((key) => [key, escapeHTML(lesson[key])]),
  );
  const quiz = lesson.quiz && `<fieldset data-quiz><legend>${question}</legend>${lesson.quiz.choices.map((choice, index) => `<label><input type="radio" name="${lesson.id}"${index === lesson.quiz.correct ? ' data-correct' : ''}> ${escapeHTML(choice)}</label>`).join('')}<button type="button">Check answer</button><output aria-live="polite"></output></fieldset>`;
  return `<article id="${lesson.id}"><small>${unit}</small><h2>${title}</h2><p>${concept}</p><p><strong>Worked example</strong> ${example}</p>${lesson.id === 'plans' ? tableHTML(rateTable) : ''}${quiz || `<p><strong>Try it</strong> ${question}</p>`}<details><summary>${quiz ? 'Show explanation' : 'Reveal answer'}</summary><p>${answer}</p></details></article>`;
}

export function tableHTML({ caption, headers, rows }) {
  return `<table><caption>${escapeHTML(caption)}</caption><thead><tr>${headers.map((header) => `<th scope="col">${escapeHTML(header)}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, ...values]) => `<tr><th scope="row">${escapeHTML(label)}</th>${values.map((value) => `<td>${escapeHTML(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

export const indexEntry = (lesson) => `<li><a href="#${lesson.id}">${escapeHTML(lesson.title)}</a></li>`;
const indexOpen = '<nav aria-label="Lessons"><details><summary>Jump to a lesson</summary><ol>';
const indexClose = '</ol></details></nav>';
export const packetHTML = (selected, title = 'Linear relationships') => packetStart(title) + indexOpen + selected.map(indexEntry).join('') + indexClose + selected.map(lessonHTML).join('') + packetEnd;
