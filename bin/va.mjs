#!/usr/bin/env node
// va · the one entry point for Visualize Anything's scripts.
//   node bin/va.mjs doctor            what's here and what's missing, with the fix for each
//   node bin/va.mjs setup [--browser] make the workspace (kit, page styles, examples) and install browser control;
//                                     refuses a folder that already holds other files (--force to use it anyway);
//                                     --browser also downloads Chrome for Testing (about 150 MB) when no browser is found
//   node bin/va.mjs where             print the workspace folder
//   node bin/va.mjs new <id>          make pieces/<id>/ in the workspace for a new piece
//   node bin/va.mjs build <id>        build a piece into build/pieces/<id>/
//   node bin/va.mjs check <id>        the automatic checks
//   node bin/va.mjs sources <id>      check every quote in the piece's sources.json against the live page
//   node bin/va.mjs tour <id> [w h]   screenshots of every step, into build/tours/<id>-<w>
//   node bin/va.mjs open <id>         open the built page in the default browser
//   node bin/va.mjs routing [--json]  which model each helper runs on (planner, builder, reviewer, scout)
//   node bin/va.mjs config routing <owner|no-fable|session> [role=model …]   change it (role=default clears one)
// Any command takes --home <folder> to use another workspace (default ~/Visualize Anything; or set VA_HOME).
// Exit code 0 when everything needed is in place (doctor) or the step passed.
import { execFileSync, spawnSync } from 'child_process';
import { accessSync, constants, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, isAbsolute, join, resolve } from 'path';
import { homedir } from 'os';
import { fileURLToPath, pathToFileURL } from 'url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let argv = process.argv.slice(2);
const hi = argv.findIndex((a) => a === '--home' || a.startsWith('--home='));
if (hi >= 0) {
  const v = argv[hi].includes('=') ? argv[hi].split('=').slice(1).join('=') : argv[hi + 1];
  if (!v) { console.error('--home needs a folder'); process.exit(2); }
  process.env.VA_HOME = resolve(v.replace(/^~(?=$|[\\/])/, homedir()));
  argv.splice(hi, argv[hi].includes('=') ? 1 : 2);
}
const [cmd, ...args] = argv;
const env = await import(pathToFileURL(join(root, 'library/lib/env.mjs')).href);
const ws = env.workspace();
const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version || '0.0.0';
const run = (script, a) => spawnSync(process.execPath, [join(root, 'library', script), ...a], { stdio: 'inherit' }).status ?? 1;
const has = (bin) => { try { execFileSync(process.platform === 'win32' ? 'where' : 'which', [bin], { stdio: 'ignore' }); return true; } catch { return false; } };

async function doctor() {
  const rows = [];
  const ok = (name, detail) => rows.push(['ok', name, detail]);
  const bad = (name, fix) => rows.push(['missing', name, fix]);
  const opt = (name, detail) => rows.push(['optional', name, detail]);
  const major = +process.versions.node.split('.')[0];
  major >= 20 ? ok('Node.js', process.versions.node) : bad('Node.js 20 or newer', `you have ${process.versions.node}; install the current LTS from nodejs.org`);
  const cfg = env.wsConfig(ws);
  if (!existsSync(join(ws, 'kit')) || !existsSync(join(ws, 'shells'))) bad('Workspace', `${ws} isn't set up yet: run  va setup`);
  else if (!cfg.ownKit && cfg.version !== version) bad('Workspace', `${ws} has kit ${cfg.version || '(unknown)'}, this is ${version}: run  va setup  (your pieces are kept)`);
  else ok('Workspace', ws + (cfg.ownKit ? ' (own kit)' : ''));
  try { env.puppeteer(); ok('Browser control (puppeteer-core)', 'installed'); } catch { bad('Browser control (puppeteer-core)', 'run  va setup'); }
  try { ok('A Chrome-type browser', env.browserPath()); } catch (e) { bad('A Chrome-type browser', e.message); }
  // never create anything here: before setup, test the nearest folder that exists (setup refuses a folder that already has files)
  { const dir = join(ws, 'build'); let t = dir; while (!existsSync(t) && dirname(t) !== t) t = dirname(t);
    try { accessSync(t, constants.W_OK); ok('Somewhere to build', dir + (t === dir ? '' : ' (made by setup)')); } catch { bad('Somewhere to build', `make ${t} writable`); } }
  has('ffmpeg') ? opt('ffmpeg', 'found (only for video pieces and voice)') : opt('ffmpeg', 'not found; only needed for video pieces');
  has('cwebp') ? opt('cwebp', 'found (only for video pieces)') : opt('cwebp', 'not found; only needed for video pieces');
  { const { mode, roles } = resolveRouting(cfg); opt('Model routing', `${mode}: plans on ${roles.planner}, builds on ${roles.builder}, reviews on ${roles.reviewer}, looks up on ${roles.scout}`.replace(/inherit/g, 'the session model')); }
  process.env.FISH_AUDIO_API_KEY ? opt('Voice (Fish.audio key)', 'set') : opt('Voice (Fish.audio key)', 'not set; voiceover stays off unless you add FISH_AUDIO_API_KEY');
  const w = Math.max(...rows.map((r) => r[1].length));
  for (const [s, n, d] of rows) console.log(`${s === 'ok' ? '✓' : s === 'missing' ? '✗' : '·'} ${n.padEnd(w)}  ${d}`);
  const missing = rows.filter((r) => r[0] === 'missing').length;
  console.log(missing ? `\n${missing} thing(s) missing; fix them and run doctor again.` : '\nReady.');
  return missing ? 1 : 0;
}

async function setup() {
  const cfgFile = join(ws, '.va', 'config.json');
  const cfg = env.wsConfig(ws);
  // never adopt a folder that holds other things: a workspace is empty, or was made by setup
  // an empty build/ folder (older versions of doctor made one) does not count as files
  const others = existsSync(ws) ? readdirSync(ws).filter((f) => !f.startsWith('.') && !(f === 'build' && !readdirSync(join(ws, f)).length)) : [];
  if (others.length && !existsSync(cfgFile) && !args.includes('--force')) {
    console.error(`✗ ${ws} already has files in it and isn't a Visualize Anything workspace. Pick an empty or new folder with --home, or add --force to use it anyway.`); return 1;
  }
  for (const d of ['pieces', 'build', '.va']) mkdirSync(join(ws, d), { recursive: true });
  // the pieces are ES modules: say so, for Node versions that don't detect it (20.0-20.18, 22.0-22.6)
  if (!existsSync(join(ws, 'package.json'))) writeFileSync(join(ws, 'package.json'), JSON.stringify({ private: true, type: 'module' }, null, 1) + '\n');
  if (cfg.ownKit) console.log(`· ${ws} keeps its own kit and page styles; nothing copied.`);
  else {
    // kit/, shells/ and examples/ are managed copies: replaced on every setup (edit a copy of an example in pieces/ instead).
    // Your own pieces live in pieces/ and are never touched.
    for (const d of ['kit', 'shells', 'examples']) if (existsSync(join(root, 'library', d))) cpSync(join(root, 'library', d), join(ws, d), { recursive: true, force: true });
    writeFileSync(cfgFile, JSON.stringify({ ...cfg, version, from: root }, null, 1) + '\n');
    console.log(`✓ ${ws}: kit, page styles and examples ${cfg.version && cfg.version !== version ? `updated ${cfg.version} → ${version}` : `copied (${version})`}`);
  }
  try { env.puppeteer(); console.log('✓ browser control already installed'); } catch {
    const pkgFile = join(ws, '.va', 'package.json');
    const want = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).dependencies['puppeteer-core'];
    writeFileSync(pkgFile, JSON.stringify({ name: 'va-workspace-tools', private: true, dependencies: { 'puppeteer-core': want } }, null, 1) + '\n');
    console.log('… installing browser control (puppeteer-core) into ' + join(ws, '.va'));
    const r = spawnSync('npm', ['install', '--omit=dev', '--no-audit', '--no-fund'], { cwd: join(ws, '.va'), stdio: 'inherit', shell: process.platform === 'win32' });
    if (r.status !== 0) { console.error('✗ npm install failed; install Node.js 20+ (it includes npm) and run  va setup  again'); return 1; }
  }
  if (args.includes('--browser')) {
    let found = null; try { found = env.browserPath(); } catch { /* none */ }
    if (found) console.log('✓ a browser is already here: ' + found);
    else {
      console.log('… downloading Chrome for Testing (about 150 MB) into ' + join(ws, '.va', 'browsers'));
      // run inside .va/ with a relative path: no spaces reach the Windows shell
      const r = spawnSync('npx', ['-y', '@puppeteer/browsers', 'install', 'chrome@stable', '--path', 'browsers'], { cwd: join(ws, '.va'), encoding: 'utf8', shell: process.platform === 'win32' });
      const line = (r.stdout || '').trim().split('\n').pop() || '';
      let exe = line.slice(line.indexOf(' ') + 1).trim();
      if (exe && !isAbsolute(exe)) exe = join(ws, '.va', exe);
      if (r.status !== 0 || !existsSync(exe)) { console.error('✗ the download failed:\n' + (r.stderr || r.stdout)); return 1; }
      writeFileSync(cfgFile, JSON.stringify({ ...env.wsConfig(ws), browser: exe }, null, 1) + '\n');
      console.log('✓ browser: ' + exe);
    }
  }
  console.log('');
  return doctor();
}

function newPiece(id) {
  if (!id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) { console.error('usage: va new <id>   (a short name in lower case with dashes, e.g. water-cycle)'); return 2; }
  if (!existsSync(join(ws, 'kit'))) { console.error(`the workspace isn't set up: run  va setup  first (${ws})`); return 1; }
  const dir = join(ws, 'pieces', id);
  if (existsSync(dir)) { console.log(dir + '  (already there)'); return 0; }
  mkdirSync(dir, { recursive: true });
  console.log(dir);
  return 0;
}

// ---------- model routing ----------
// owner: the author's own setup (Fable plans and reviews, Sonnet builds, Haiku looks things up). no-fable: the same with
// Opus in place of Fable, for accounts where Fable is blocked or too costly. session: every helper runs on the session's model.
const ROLES = {
  planner: { owner: 'fable', 'no-fable': 'opus', what: 'plans each piece (the brief)' },
  builder: { owner: 'sonnet', 'no-fable': 'sonnet', what: 'builds the piece by the recipe' },
  reviewer: { owner: 'fable', 'no-fable': 'opus', what: 'reviews the built piece' },
  scout: { owner: 'haiku', 'no-fable': 'haiku', what: 'looks up sources and earlier looks' },
};
const MODES = ['owner', 'no-fable', 'session'];
const MODEL_OK = (m) => ['fable', 'opus', 'sonnet', 'haiku', 'inherit'].includes(m) || /^claude-[a-z0-9.-]+$/.test(m);
function resolveRouting(cfg = env.wsConfig(ws)) {
  const r = cfg.routing || {}, mode = MODES.includes(r.mode) ? r.mode : 'owner';
  return { mode, roles: Object.fromEntries(Object.entries(ROLES).map(([k, v]) => [k, r[k] || (mode === 'session' ? 'inherit' : v[mode])])) };
}
function routing() {
  const { mode, roles } = resolveRouting();
  if (args.includes('--json')) { console.log(JSON.stringify({ mode, roles })); return 0; }
  console.log(`routing: ${mode}${mode === 'owner' ? ' (the default)' : ''}`);
  for (const [k, m] of Object.entries(roles)) console.log(`  ${k.padEnd(9)} ${(m === 'inherit' ? 'the session\'s model' : m).padEnd(20)} ${ROLES[k].what}`);
  console.log('\nchange it: va config routing owner | no-fable | session   (and e.g. reviewer=opus, or reviewer=default)');
  return 0;
}
function config() {
  if (args[0] !== 'routing') { console.error('usage: va config routing <owner|no-fable|session> [role=model …]'); return 2; }
  if (!existsSync(join(ws, '.va'))) { console.error(`the workspace isn't set up: run  va setup  first (${ws})`); return 1; }
  const cfg = env.wsConfig(ws), r = { ...(cfg.routing || {}) };
  for (const a of args.slice(1)) {
    if (MODES.includes(a)) { r.mode = a; continue; }
    const [role, model] = a.split('=');
    if (!ROLES[role] || !model) { console.error(`not understood: ${a}  (modes: ${MODES.join(', ')}; roles: ${Object.keys(ROLES).join(', ')}; e.g. reviewer=opus)`); return 2; }
    if (model === 'default') { delete r[role]; continue; }
    if (!MODEL_OK(model)) { console.error(`not a model: ${model}  (fable, opus, sonnet, haiku, inherit, or a full claude-… id)`); return 2; }
    r[role] = model;
  }
  writeFileSync(join(ws, '.va', 'config.json'), JSON.stringify({ ...cfg, routing: r }, null, 1) + '\n');
  return routing();
}

const built = (id) => join(ws, 'build', 'pieces', id, 'index.html');
const code = await (async () => {
  switch (cmd) {
    case 'doctor': return doctor();
    case 'setup': return setup();
    case 'where': console.log(ws); return 0;
    case 'routing': return routing();
    case 'config': return config();
    case 'new': return newPiece(args[0]);
    case 'build': return run('build-piece.mjs', args);
    case 'check': return run('check-piece.mjs', args);
    case 'sources': return run('verify-sources.mjs', args);
    case 'tour': { const [id, w = '1440', h = '900'] = args; if (!existsSync(built(id))) { console.error(`not built yet: va build ${id}`); return 1; }
      return run('tour.mjs', [built(id), join(ws, 'build', 'tours', `${id}-${w}`), w, h]); }
    case 'open': { const f = built(args[0]); if (!existsSync(f)) { console.error(`not built yet: va build ${args[0]}`); return 1; }
      spawnSync(process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer' : 'xdg-open', [f], { stdio: 'inherit' }); return 0; }
    default: console.log('usage: va doctor | setup [--browser] | where | new <id> | build <id> | check <id> | sources <id> | tour <id> [w h] | open <id> | routing [--json] | config routing <mode> [role=model]   [--home <folder>]'); return cmd ? 1 : 0;
  }
})();
process.exit(code);
