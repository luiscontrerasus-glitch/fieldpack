import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as pause } from 'node:timers/promises';
import { minimumPacket } from '../site/solver.mjs';

const edge = process.env.FIELDPACK_BROWSER ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const temporary = await mkdtemp(join(tmpdir(), 'fieldpack-test-'));
const downloadDir = join(temporary, 'downloads');
await mkdir(downloadDir);
const type = { html: 'text/html', mjs: 'text/javascript', css: 'text/css' };
const server = createServer(async (request, response) => {
  const filename = request.url === '/' ? 'index.html' : request.url.slice(1);
  if (!/^[a-z]+\.(?:html|mjs|css)$/.test(filename)) return response.writeHead(404).end();
  try {
    const source = await readFile(new URL(`../site/${filename}`, import.meta.url));
    response.writeHead(200, { 'Content-Type': `${type[filename.split('.').at(-1)]}; charset=utf-8` }).end(source);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = process.env.FIELDPACK_URL ?? (process.argv.includes('--local-file')
  ? new URL('../submission/fieldpack-app.html', import.meta.url).href
  : `http://127.0.0.1:${server.address().port}/`);
const verifyOnly = process.argv.includes('--verify-only');
const browser = spawn(edge, ['--headless=new', '--disable-gpu', '--remote-debugging-port=0', '--no-first-run', '--no-proxy-server', `--user-data-dir=${join(temporary, 'profile')}`, origin], { windowsHide: true, stdio: 'ignore' });

async function until(check) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const result = await check();
    if (result) return result;
    await pause(75);
  }
  throw new Error('Browser did not reach the expected state.');
}

let socket;
try {
  const port = await until(async () => {
    try { return (await readFile(join(temporary, 'profile', 'DevToolsActivePort'), 'utf8')).split('\n')[0].trim(); }
    catch { return null; }
  });
  const page = await until(async () => {
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    return targets.find(({ type, url }) => type === 'page' && url === origin);
  });
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  const pending = new Map();
  const errors = [];
  const requests = [];
  let sequence = 0;
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
    if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
    if (!message.id) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++sequence, { resolve, reject });
    socket.send(JSON.stringify({ id: sequence, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  const viewport = (width, height, mobile = false) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  const navigate = (url) => send('Page.navigate', { url });
  const screenshot = async (filename) => {
    if (verifyOnly) return;
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(new URL(`../submission/${filename}.png`, import.meta.url), Buffer.from(data, 'base64'));
  };
  const key = async (key, code, windowsVirtualKeyCode) => {
    const event = { key, code, windowsVirtualKeyCode };
    await send('Input.dispatchKeyEvent', { ...event, type: 'keyDown' });
    await send('Input.dispatchKeyEvent', { ...event, type: 'keyUp' });
  };
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
  await viewport(1280, 720);
  try {
    await until(() => evaluate("document.querySelector('#summary')?.textContent.includes('priority points')"));
  } catch (error) {
    console.error({ requests, errors, page: await evaluate('document.title') });
    throw error;
  }
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
  await screenshot('01-builder');
  await key('Tab', 'Tab', 9);
  assert.equal(await evaluate('document.activeElement.className'), 'skip');
  await key('Enter', 'Enter', 13);
  assert.equal(await evaluate('location.hash'), '#builder');
  await screenshot('07-settings-before');

  await evaluate("document.querySelector('#budget').focus()");
  await key('Home', 'Home', 36);
  assert.equal(await evaluate("document.querySelector('#budget').getAttribute('aria-valuetext')"), '3500 bytes');
  assert.match(await evaluate("document.querySelector('#summary').textContent"), /7,262 B/);
  assert.equal(await evaluate("document.querySelector('#download').disabled"), true);
  await evaluate("document.querySelector('#builder').scrollIntoView()");
  await screenshot('02-tight-budget');
  await evaluate("document.querySelector('#fit-goal').focus()");
  await key(' ', 'Space', 32);
  assert.equal(await evaluate("document.querySelector('#budget').value"), '7300');
  assert.equal(await evaluate("document.querySelector('#download').disabled"), false);
  await evaluate("document.querySelector('#goal-route details').open = true; document.querySelector('#builder').scrollIntoView()");
  await screenshot('08-settings-new-goal');
  await evaluate("document.querySelector('#method').scrollIntoView()");
  await screenshot('03-baselines');
  await evaluate("document.querySelector('#preview-plans').open = true");
  await evaluate("document.querySelector('#preview-plans').scrollIntoView({ block: 'center' })");
  await screenshot('04-compare-plans');
  await evaluate("document.querySelector('#download').focus()");
  assert.equal(await evaluate('document.activeElement.id'), 'download');
  await key(' ', 'Space', 32);
  assert.match(await evaluate("document.querySelector('#download-status').textContent"), /7,262 B/);
  const downloaded = join(downloadDir, 'fieldpack-linear-relationships.html');
  const file = await until(async () => {
    try { return await readFile(downloaded); } catch { return null; }
  }).catch(async (error) => {
    console.error({ downloadStatus: await evaluate("document.querySelector('#download-status').textContent"), requests, errors });
    throw error;
  });
  assert.equal(file.length, 7262);
  const requiredIds = minimumPacket('plans', 'systems').selected.map(({ id }) => id);
  assert.deepEqual([...file.toString().matchAll(/<article id="([^"]+)"/g)].map((match) => match[1]), requiredIds);
  if (!verifyOnly) await writeFile(new URL('../submission/sample-offline-packet.html', import.meta.url), file);

  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  const before = requests.length;
  await navigate(pathToFileURL(downloaded).href);
  await until(() => evaluate("document.querySelector('article h2')?.textContent === 'Signed numbers'"));
  assert.equal(await evaluate('navigator.onLine'), false);
  await evaluate("document.querySelector('nav details').open = true; document.querySelector('a[href=\"#plans\"]').focus()");
  await screenshot('10-offline-index');
  await key('Enter', 'Enter', 13);
  assert.equal(await evaluate('location.hash'), '#plans');
  assert.equal(await evaluate("document.querySelector('#plans caption').textContent"), 'Cost of each plan in dollars');
  await evaluate("document.querySelector('#plans').scrollIntoView({ block: 'start' }); document.querySelector('#plans summary').focus({ preventScroll: true })");
  await screenshot('09-offline-question');
  await key(' ', 'Space', 32);
  assert.equal(await evaluate("document.querySelector('#plans details').open"), true);
  assert.match(await evaluate("document.querySelector('#plans details p').textContent"), /both cost \$20/);
  assert.equal(requests.slice(before).some((url) => url.startsWith('http')), false);
  await screenshot('05-working-offline');

  await viewport(390, 844, true);
  await navigate(pathToFileURL(fileURLToPath(new URL('../submission/fieldpack-app.html', import.meta.url))).href);
  await until(() => evaluate("document.querySelector('#summary')?.textContent.includes('priority points')"));
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
  const { nodes } = await send('Accessibility.getFullAXTree');
  for (const [role, name] of [['combobox', 'Learning goal'], ['slider', 'File-size budget'], ['button', 'Download HTML']]) {
    assert.ok(nodes.some((node) => !node.ignored && node.role?.value === role && node.name?.value === name), `Missing ${role} ${name}`);
  }
  await screenshot('06-mobile');
  await viewport(320, 720, true);
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
  assert.deepEqual(errors, []);
  console.log('Edge passed: desktop and mobile, keyboard path, accessibility names, exact download bytes, offline file and keyboard self-check, portable builder.');
} finally {
  socket?.close();
  server.close();
  browser.kill();
  await pause(450);
  await rm(temporary, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});
}
