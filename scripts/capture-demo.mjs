import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as pause } from 'node:timers/promises';

const output = resolve(process.argv[2] ?? '../fieldpack-demo-capture');
await mkdir(output, { recursive: true });
const work = await mkdtemp(join(tmpdir(), 'fieldpack-demo-'));
const downloads = join(work, 'downloads');
await mkdir(downloads);
const example = JSON.parse(await readFile(new URL('../site/mural.json', import.meta.url), 'utf8'));
const finalLesson = example.lessons.pop();
const starter = join(work, 'mural-starter.json');
await writeFile(starter, JSON.stringify(example));

const types = { html: 'text/html', css: 'text/css', mjs: 'text/javascript', svg: 'image/svg+xml', ttf: 'font/ttf' };
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const file = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (!/^[a-zA-Z]+\.(html|css|mjs|svg|ttf)$/.test(file)) return response.writeHead(404).end();
  try {
    const body = await readFile(new URL('../site/' + file, import.meta.url));
    response.writeHead(200, { 'Content-Type': types[file.split('.').at(-1)] + '; charset=utf-8' }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const origin = process.env.FIELDPACK_URL ?? 'http://127.0.0.1:' + server.address().port + '/studio.html';
const edge = process.env.FIELDPACK_BROWSER ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const profile = join(work, 'profile');
const browser = spawn(edge, ['--headless=new', '--disable-gpu', '--remote-debugging-port=0', '--no-first-run',
  '--no-proxy-server', '--user-data-dir=' + profile, origin], { windowsHide: true, stdio: 'ignore' });

async function until(get, label) {
  for (let i = 0; i < 120; i += 1) {
    const result = await get();
    if (result) return result;
    await pause(75);
  }
  throw new Error('Timed out waiting for ' + label);
}
const getFile = (file) => until(async () => {
  try { return await readFile(file); } catch { return null; }
}, file);

let socket;
try {
  const port = (await getFile(join(profile, 'DevToolsActivePort'))).toString().split('\n')[0].trim();
  const page = await until(async () => {
    const tabs = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    return tabs.find((tab) => tab.type === 'page' && tab.url === origin);
  }, 'studio tab');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ready, reject) => {
    socket.addEventListener('open', ready, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  const pending = new Map();
  const requests = [];
  let sequence = 0;
  socket.addEventListener('message', ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.method === 'Network.requestWillBeSent') requests.push(msg.params.request.url);
    if (!msg.id) return;
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message));
    else resolve(msg.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++sequence, { resolve, reject });
    socket.send(JSON.stringify({ id: sequence, method, params }));
  });
  const js = async (expression) => {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) throw Error(res.exceptionDetails.exception?.description ?? res.exceptionDetails.text);
    return res.result.value;
  };
  const literal = JSON.stringify;
  const query = (selector) => 'document.querySelector(' + literal(selector) + ')';
  const setInput = (selector, value) => js(query(selector) + '.value=' + literal(value));
  async function setFile(selector, filename) {
    const { root } = await send('DOM.getDocument');
    const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector });
    await send('DOM.setFileInputFiles', { nodeId, files: [filename] });
  }
  const manifest = {};
  let clip;
  let pointer = null;
  const idle = async (count = 2) => { for (let i = 0; i < count; i++) await frame(); };
  async function frame(pressed = false) {
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
    const name = clip + '-' + String(manifest[clip].length).padStart(3, '0') + '.jpg';
    await writeFile(join(output, name), Buffer.from(data, 'base64'));
    manifest[clip].push({ name, pointer, pressed });
  }
  const start = async (name) => { clip = name; manifest[name] = []; await frame(); };
  async function click(selector) {
    const [x,y] = await js('(()=>{const e=' + query(selector) + ';e.scrollIntoView({block:"nearest"});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()');
    const from = pointer ?? [Math.max(0,x-130), Math.max(0,y-70)];
    for (let i = 1; i <= 6; i += 1) {
      const t = 1 - (1 - i / 6) ** 2;
      pointer = [Math.round(from[0] + (x - from[0]) * t), Math.round(from[1] + (y - from[1]) * t)];
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pointer[0], y: pointer[1] });
      await frame();
    }
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await frame(true);
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await idle(3);
  }
  async function scroll(from, to) {
    pointer = null;
    for (let i = 0; i <= 12; i++) {
      await js('scrollTo(0,' + Math.round(from + (to - from) * (3 * (i / 12) ** 2 - 2 * (i / 12) ** 3)) + ')');
      await frame();
    }
  }
  const shot = async (name) => { await start(name); };
  await send('Network.enable');
  await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await until(() => js("document.querySelector('#summary')?.textContent.includes('priority points')"), 'packet builder');
  await send('Page.navigate',{url:new URL('index.html',origin).href});
  await until(() => js("document.querySelector('#hero-title')?.textContent.includes('whole lesson')"), 'homepage');
  await start('home');
  await scroll(0, 310);
  await send('Page.navigate',{url:new URL('library.html',origin).href});
  await until(() => js("document.querySelector('#library-count')?.textContent.includes('5 learning')"), 'curriculum library');
  await idle(3);
  await send('Page.navigate',{url:origin});
  await until(() => js("document.querySelector('#summary')?.textContent.includes('priority points')"), 'teacher studio');
  await idle(3);
  await start('open-editor');
  await click('#curriculum-nav');
  await setFile('#open-unit', starter);
  await until(() => js("document.querySelector('#editor-message').textContent.includes('Imported 2 lessons')"), 'starter import');
  await idle(4);
  await js("document.querySelector('#edit-lesson').value='';document.querySelector('#edit-lesson').dispatchEvent(new Event('change'))");
  await start('author');
  const content = { 'author-title': finalLesson.title, 'author-group': finalLesson.unit, 'author-concept': finalLesson.concept,
    'author-example': finalLesson.example, 'author-question': finalLesson.question, 'author-answer': finalLesson.answer };
  for (const [id, value] of Object.entries(content)) {
    await js(query('#' + id) + '.focus({preventScroll:true})');
    const fragments = value.match(/.{1,20}/gu) ?? [];
    for (const chunk of fragments) {
      await send('Input.insertText', { text: chunk });
      await frame();
    }
  }
  await js("document.querySelector('#author-check').click();document.querySelector('#priority').value=9");
  for (const [index, id] of ['choice-a','choice-b','choice-c'].entries()) await setInput('#'+id, finalLesson.quiz.choices[index]);
  await setInput('#correct','1');
  await js("document.querySelector('#edit-deps input[value=coverage]').checked=true;document.querySelector('#author-choices').scrollIntoView({block:'center'})");
  await start('choices');
  await click('#edit-form button[type=submit]');
  await until(() => js("document.querySelector('#editor-message').textContent.includes('Lesson saved')"), 'lesson save');
  await start('map');
  await click('#editor-close');
  const finalLessonId = await js("document.querySelector('#target').value");
  await click('.edge-link[data-lesson=coverage]');
  await click('.step[data-lesson=' + finalLessonId + ']');
  const byteLabel = await js("document.querySelector('#packet-bytes').textContent");
  const exact = Number(byteLabel.replace(/\D/g,''));
  assert.ok(exact > 6500);
  await click('#prepare-packet');
  await start('budget');
  await click('#cap');
  await js("document.querySelector('#cap').select()");
  await send('Input.insertText', { text: '6500' });
  await click('#studio-title');
  assert.equal(await js("document.querySelector('#download').disabled"), true);
  await shot('blocked');
  await start('fit');
  await click('#fit');
  assert.equal(await js("document.querySelector('#cap').valueAsNumber"), exact);
  await start('export');
  await click('#download');
  const filename = 'fieldpack-' + await js("document.querySelector('#curriculum').value") + '.html';
  const file = join(downloads, filename);
  assert.equal((await getFile(file)).length, exact);
  await idle(3);
  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  const firstOfflineRequest = requests.length;
  await send('Page.navigate',{url:pathToFileURL(file).href});
  await until(() => js("navigator.onLine===false&&document.querySelector('article')?.id==='area'"), 'local file opened offline');
  pointer = null;
  await start('offline-open');
  await click('nav summary');
  await click('nav a[href="#' + finalLessonId + '"]');
  await start('try-question');
  await click('#'+finalLessonId+' fieldset label:nth-of-type(1)');
  await click('#'+finalLessonId+' fieldset button');
  assert.match(await js(query('#'+finalLessonId+' output')+'.textContent'), /Try again/);
  await click('#'+finalLessonId+' fieldset label:nth-of-type(2)');
  await click('#'+finalLessonId+' fieldset button');
  assert.match(await js(query('#'+finalLessonId+' output')+'.textContent'), /Correct/);
  await shot('correct');
  await start('save-progress');
  await scroll(await js('scrollY'),0);
  await click('header summary');
  await click('#save');
  const progress = join(downloads,'fieldpack-progress.json');
  assert.deepEqual(JSON.parse(await getFile(progress)).done,[finalLessonId]);
  await start('restore-progress');
  await js(query('#'+finalLessonId+' [data-done]')+'.click()');
  await idle(3);
  await setFile('#load',progress);
  await until(() => js("document.querySelector('#notice').textContent==='Progress restored.'"), 'portable progress restoration');
  await idle(4);
  await shot('restored');
  assert.equal(requests.slice(firstOfflineRequest).some((url)=>url.startsWith('http')),false);
  await writeFile(join(output,'capture.json'),JSON.stringify({ exact, cap:6500, width:1440,height:900, manifest }));
  console.log('Captured '+Object.values(manifest).flat().length+' real browser frames. Exported and verified '+exact+' bytes with networking disabled during student workflow.');
} finally {
  socket?.close();
  server.close();
  browser.kill();
  await pause(500);
  await rm(work,{recursive:true,force:true,maxRetries:3}).catch(()=>{});
}
