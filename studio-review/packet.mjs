const encoder = new TextEncoder();
export const bytes = (value) => encoder.encode(value).length;
export const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export const packetStart = (title) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline'"><title>${escapeHTML(title)} · Fieldpack</title><style>
*{box-sizing:border-box}body{margin:0 auto;max-width:57rem;padding:1.25rem;color:#212440;background:#fff;font:16px/1.55 system-ui;overflow-wrap:anywhere}header{border-top:4px solid #3d43a4;border-bottom:1px solid #dfe1ec;padding:.55rem 0 1rem;margin-bottom:1rem}header>p:first-child,small{color:#535975;font-size:.8rem;font-weight:650}h1,h2{line-height:1.18;letter-spacing:-.03em}h1{font-size:clamp(1.6rem,5vw,2.3rem);margin:.55rem 0}h2{margin:.25rem 0 .55rem;font-size:1.38rem}main{display:flow-root}nav details{margin-top:0}article{border-bottom:1px solid #dfe1ec;padding:0 0 1rem;margin:0 0 1.1rem;scroll-margin-top:.8rem}article:target{border-left:2px solid #3d43a4;padding-left:.7rem}details,fieldset{background:#f4f5fa;padding:.65rem .75rem;border:0;margin:.65rem 0}summary{cursor:pointer;font-weight:680;color:#3d43a4}a{color:#3d43a4;text-underline-offset:.15em}:focus-visible{outline:3px solid #565bd1;outline-offset:3px}nav ol{padding-left:1.35rem}nav li{margin:.4rem 0}fieldset{min-width:0}fieldset label{display:flex;align-items:baseline;gap:.35rem;min-height:36px;padding:.28rem .2rem}fieldset label:has(:checked){background:#e8eafd}input{accent-color:#3d43a4;max-width:100%}button{font:inherit;font-weight:650;color:#fff;background:#3d43a4;border:0;padding:.4rem .6rem;cursor:pointer}output{display:block;font-weight:650}output:empty{display:none}table{border-collapse:collapse;text-align:left;margin:1rem 0}caption{font-weight:700;text-align:left}th,td{padding:.3rem .55rem;border-bottom:1px solid #dfe1ec}@media(min-width:650px){nav{float:left;position:sticky;top:1rem;width:12rem;font-size:.86rem}article{margin-left:13rem}}@media print{article{break-inside:avoid}}
</style><header><p><strong>Fieldpack</strong> · Offline study packet</p><h1>${escapeHTML(title)}</h1><p>Read each example, try the exercise, and check your answer.</p><details><summary>Study progress · <span id="count"></span></summary><p>Save a progress file to resume in another browser or on another device.</p><button id="save" type="button">Save progress file</button><p><label>Load progress file <input id="load" type="file" accept=".json,application/json"></label></p><output id="notice" aria-live="polite"></output></details></header><main>`;
const packetEnd = `</main><script>
const main=document.querySelector('main'), marks=[...main.querySelectorAll('[data-done]')], count=document.querySelector('#count'), notice=document.querySelector('#notice');
let hash=2166136261;for(const c of document.title+main.innerHTML)hash=Math.imul(hash^c.codePointAt(0),16777619);
const key='fieldpack-progress-'+(hash>>>0).toString(16);
const snapshot=()=>({version:1,packet:key,done:marks.filter(x=>x.checked).map(x=>x.closest('article').id)});
function refresh(){const state=snapshot();count.textContent=state.done.length+' / '+marks.length+' complete';try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function restore(state){if(state?.version!==1||state.packet!==key||!Array.isArray(state.done)||state.done.some(id=>!marks.some(x=>x.closest('article').id===id)))throw Error();for(const x of marks)x.checked=state.done.includes(x.closest('article').id);refresh()}
try{const state=localStorage.getItem(key);if(state)restore(JSON.parse(state))}catch{}refresh();
for(const x of marks)x.addEventListener('change',refresh);
document.querySelector('#save').onclick=()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));a.href=url;a.download='fieldpack-progress.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};
document.querySelector('#load').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>32768)throw Error();restore(JSON.parse(await file.text()));notice.textContent='Progress restored.'}catch{notice.textContent='Choose a progress file saved from this exact packet.'}e.target.value=''};
for(const q of main.querySelectorAll('[data-quiz]'))q.querySelector('button').onclick=()=>{const c=q.querySelector('input:checked'),o=q.querySelector('output');if(!c){o.textContent='Choose an answer first.';return}const correct=c.hasAttribute('data-correct');o.textContent=correct?'Correct. Open the explanation to check your reasoning.':'Try again, or open the explanation for a worked answer.';if(correct){q.closest('article').querySelector('[data-done]').checked=true;refresh()}};
</script></html>`;

export function lessonHTML(lesson) {
  const { unit, title, concept, example, question, answer } = Object.fromEntries(
    ['unit', 'title', 'concept', 'example', 'question', 'answer'].map((key) => [key, escapeHTML(lesson[key])]),
  );
  const quiz = lesson.quiz && `<fieldset data-quiz><legend>${question}</legend>${lesson.quiz.choices.map((choice, index) => `<label><input type="radio" name="${lesson.id}"${index === lesson.quiz.correct ? ' data-correct' : ''}> ${escapeHTML(choice)}</label>`).join('')}<button type="button">Check answer</button><output aria-live="polite"></output></fieldset>`;
  return `<article id="${lesson.id}"><small>${unit}</small><h2>${title}</h2><p>${concept}</p><p><strong>Worked example</strong> ${example}</p>${lesson.table ? tableHTML(lesson.table) : ''}${quiz || `<p><strong>Try it</strong> ${question}</p>`}<details><summary>${quiz ? 'Show explanation' : 'Reveal answer'}</summary><p>${answer}</p></details><p><label><input type="checkbox" data-done> Mark lesson complete</label></p></article>`;
}

export function tableHTML({ caption, headers, rows }) {
  return `<table><caption>${escapeHTML(caption)}</caption><thead><tr>${headers.map((header) => `<th scope="col">${escapeHTML(header)}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, ...values]) => `<tr><th scope="row">${escapeHTML(label)}</th>${values.map((value) => `<td>${escapeHTML(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

export const indexEntry = (lesson) => `<li><a href="#${lesson.id}">${escapeHTML(lesson.title)}</a></li>`;
const indexOpen = '<nav aria-label="Lessons"><details><summary>Jump to a lesson</summary><ol>';
const indexClose = '</ol></details></nav>';
export const packetHTML = (selected, title = 'Linear relationships') => packetStart(title) + indexOpen + selected.map(indexEntry).join('') + indexClose + selected.map(lessonHTML).join('') + packetEnd;
