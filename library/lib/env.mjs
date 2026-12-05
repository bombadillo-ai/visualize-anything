// env.mjs · where things are, on any machine.
//   import { puppeteer, browserPath, launch } from './lib/env.mjs';
// The browser-control package (puppeteer-core) is looked for, in order: VA_DATA (a folder with its own package.json),
// the workspace's .va/ folder (where `va setup` installs it), and this repository's own node_modules (`npm install` at the
// root). A Chrome-type browser is looked for: VA_BROWSER, the browser `va setup --browser` downloaded, then the usual places for Google
// Chrome, Chromium, Microsoft Edge and Brave on macOS, Windows and Linux. Nothing found: a plain message with the fix.
import { createRequire } from 'module';
import { existsSync, readFileSync } from 'fs';
import { homedir } from 'os';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
/** The folder that holds the scripts, kit/ and shells/ (this repository's library/, or the plugin's). */
export const pkg = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const readJson = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };

/** The workspace: where pieces/, examples/, kit/, shells/ and build/ live. VA_HOME (bin/va.mjs sets it from --home), else
 *  this folder when it is marked as its own workspace (.va/config.json with ownKit: the source repository's library/), else
 *  ~/Visualize Anything. */
export function workspace() {
  if (process.env.VA_HOME) return resolve(process.env.VA_HOME);
  if (readJson(join(pkg, '.va', 'config.json'))?.ownKit) return pkg;
  return join(homedir(), 'Visualize Anything');
}
export const wsConfig = (ws = workspace()) => readJson(join(ws, '.va', 'config.json')) || {};

/** A piece's folder: the workspace's pieces/<id>, else its examples/<id>; null when neither exists. */
export function pieceDir(id, ws = workspace()) {
  for (const d of ['pieces', 'examples']) { const f = join(ws, d, id); if (existsSync(join(f, 'piece.js')) || existsSync(join(f, 'document.md'))) return f; }
  return null;
}

function findPuppeteer() {
  const anchors = [
    process.env.VA_DATA && join(process.env.VA_DATA, 'package.json'),
    join(workspace(), '.va', 'package.json'),
    join(root, 'package.json'),
  ].filter(Boolean);
  for (const a of anchors) {
    try { return createRequire(a)('puppeteer-core'); } catch { /* try the next place */ }
  }
  throw new Error('The browser-control package (puppeteer-core) is not installed. Run `npm install` in ' + root + ' (or `va setup`).');
}

const CANDIDATES = {
  darwin: [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    join(homedir(), 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome'),
  ],
  win32: [
    join(process.env['PROGRAMFILES'] || 'C:\\Program Files', 'Google\\Chrome\\Application\\chrome.exe'),
    join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'Google\\Chrome\\Application\\chrome.exe'),
    join(process.env['LOCALAPPDATA'] || '', 'Google\\Chrome\\Application\\chrome.exe'),
    join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'Microsoft\\Edge\\Application\\msedge.exe'),
    join(process.env['PROGRAMFILES'] || 'C:\\Program Files', 'Microsoft\\Edge\\Application\\msedge.exe'),
    join(process.env['PROGRAMFILES'] || 'C:\\Program Files', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'),
    join(process.env['LOCALAPPDATA'] || '', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'),
  ],
  linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge', '/opt/pw-browsers/chromium', '/snap/bin/chromium', '/usr/bin/brave-browser', '/opt/brave.com/brave/brave'],
};

/** The path of a Chrome-type browser, or throws with the fix. */
export function browserPath() {
  const env = process.env.VA_BROWSER;
  if (env) { if (existsSync(env)) return env; throw new Error(`VA_BROWSER is set to ${env}, but there is no browser there.`); }
  const own = wsConfig().browser; if (own && existsSync(own)) return own;
  for (const p of CANDIDATES[process.platform] || CANDIDATES.linux) if (p && existsSync(p)) return p;
  throw new Error('No Chrome-type browser found (Google Chrome, Chromium, Edge or Brave). Install Google Chrome, or run `va setup --browser` (downloads Chrome for Testing, about 150 MB), or set VA_BROWSER to a browser\'s path.');
}

let _pp = null;
export function puppeteer() { return _pp || (_pp = findPuppeteer()); }

/** Launch the browser headless, as every script here does. */
export function launch(opts = {}) {
  return puppeteer().launch({ executablePath: browserPath(), headless: 'new', ...opts });
}
