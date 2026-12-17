import { mkdir, readFile, writeFile } from 'node:fs/promises';

const readSite = (name) => readFile(new URL(`../site/${name}`, import.meta.url), 'utf8');
const [html, css, platform, studioCSS, ...modules] = await Promise.all([
  'studio.html', 'style.css', 'platform.css', 'studio.css', 'lessons.mjs', 'curriculum.mjs', 'packet.mjs', 'solver.mjs', 'app.mjs',
].map(readSite));
const font = await readFile(new URL('../site/PlusJakartaSans.ttf', import.meta.url));
const inlineCSS = css.replace('url("./PlusJakartaSans.ttf")', `url("data:font/ttf;base64,${font.toString('base64')}")`);
const inlinePlatform = platform.replace("url('./PlusJakartaSans.ttf')", `url('data:font/ttf;base64,${font.toString('base64')}')`);
const javascript = modules.map((source) => source.replace(/^import .*;\r?\n/gm, '').replace(/^export /gm, '')).join('\n');
// The packet generator needs literal HTML. Keep script end tags escaped in the host HTML parser.
const portable = html
  .replace(/<link rel="stylesheet" href="\.\/style\.css(?:\?[^\"]*)?">/, () => `<style>${inlineCSS}</style>`)
  .replace(/<link rel="stylesheet" href="\.\/platform\.css(?:\?[^\"]*)?">/, () => `<style>${inlinePlatform}</style>`)
  .replace(/<link rel="stylesheet" href="\.\/studio\.css(?:\?[^\"]*)?">/, () => `<style>${studioCSS}</style>`)
  .replace(/<script type="module" src="\.\/app\.mjs(?:\?[^\"]*)?"><\/script>/, () => `<script type="module">${javascript.replace(/<\/script/gi, '<\\/script')}</script>`)
  .replaceAll('href="./method.html"', 'href="https://luiscontrerasus-glitch.github.io/fieldpack/method.html"')
  .replace('class="brand" href="./"', 'class="brand" href="#"');
const release = new URL('../redesign/', import.meta.url);
await mkdir(release, { recursive: true });
await writeFile(new URL('fieldpack-app.html', release), portable);
