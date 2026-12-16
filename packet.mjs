const encoder = new TextEncoder();
export const bytes = (value) => encoder.encode(value).length;
export const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export const packetStart = (title) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline'"><title>${escapeHTML(title)} · Fieldpack</title><style>
*{box-sizing:border-box}html{background:#f8f9f5;color:#1e2922}body{margin:0 auto;max-width:58rem;padding:clamp(1rem,4vw,2.4rem);font:16px/1.55 Arial,Helvetica,sans-serif;overflow-wrap:anywhere}header{border-top:3px solid #285b3f;border-bottom:1px solid #adbaac;padding:.65rem 0 .8rem;margin-bottom:1.25rem}header>p:first-child{display:flex;align-items:center;gap:.45rem}header>p:first-child svg{width:24px;height:24px;color:#285b3f}header>p:first-child,small{color:#285b3f;font:600 .78rem/1.4 Arial,Helvetica,sans-serif;text-transform:uppercase;letter-spacing:.055em}header>p{margin:.5rem 0;color:#59655d}h1,h2{font:600 clamp(1.7rem,4vw,2.5rem)/1.16 Arial,Helvetica,sans-serif;letter-spacing:-.035em;margin:.35rem 0 .7rem}h2{font-size:1.45rem}main{display:flow-root}article{border-bottom:1px solid #dce3db;padding:0 0 .9rem;margin:0 0 1.4rem;scroll-margin-top:1rem}article:target{border-left:2px solid #285b3f;padding-left:.7rem}details,fieldset{background:#f3eff9;padding:.55rem .75rem;border:0;margin:.7rem 0}header details,nav details{border:1px solid #dce3db;background:transparent}nav details{margin-top:0}summary{cursor:pointer;font-weight:680;color:#285b3f}a{color:#285b3f;text-underline-offset:.2em}:focus-visible{outline:2px solid #285b3f;outline-offset:3px}nav ol{padding-left:1.2rem}nav li{margin:.45rem 0}fieldset{min-width:0;border-top:1px solid #adbaac}legend{font-weight:650}fieldset label{display:flex;align-items:baseline;gap:.4rem;min-height:40px;padding:.33rem .2rem}fieldset label:has(:checked){background:#e5ddf4}input{accent-color:#285b3f;max-width:100%}button{font:inherit;font-weight:650;color:#fff;background:#285b3f;border:0;padding:.42rem .65rem;cursor:pointer}output{display:block;font-weight:650}output:empty{display:none}table{border-collapse:collapse;text-align:left;margin:1rem 0}caption{font-weight:700;text-align:left}th,td{padding:.24rem .45rem;border-bottom:1px solid #dce3db}@media(min-width:650px){nav{float:left;position:sticky;top:1rem;width:12rem;font-size:.86rem}article{margin-left:14rem}}@media print{html{background:white}article{break-inside:avoid}}
</style><header><p><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M4 8c5-1 9 0 14 3 5-3 9-4 14-3v20c-5-1-9 0-14 3-5-3-9-4-14-3zM18 11v20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg><strong>Fieldpack</strong> · Offline study packet</p><h1>${escapeHTML(title)}</h1><details><summary>Study progress · <span id="count"></span></summary><p>Save a progress file to resume in another browser or on another device.</p><button id="save" type="button">Save progress file</button><p><label>Load progress file <input id="load" type="file" accept=".json,application/json"></label></p><output id="notice" aria-live="polite"></output></details></header><main>`;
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
