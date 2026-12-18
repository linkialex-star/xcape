import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const desktop = read('desktop.html');
const landing = read('index.html');
const worker = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));

test('desktop HTML contains one parseable application script', () => {
  const scripts = [...desktop.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length >= 1, 'inline application script missing');
  for (const match of scripts) new vm.Script(match[1]);
});

test('service worker JavaScript parses', () => {
  new vm.Script(worker);
});

test('PWA manifest has a valid standalone launch target', () => {
  assert.equal(manifest.name, 'Sinth WebOS');
  assert.equal(manifest.lang, 'pt-BR');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './desktop.html');
  assert.equal(manifest.scope, './');
});

test('all precached shell assets exist', () => {
  const match = worker.match(/const SHELL=\[([\s\S]*?)\];/);
  assert.ok(match, 'precache list missing');
  const paths = [...match[1].matchAll(/'([^']+)'/g)].map(x => x[1]);
  for (const path of paths) {
    if (path === './') continue;
    assert.ok(existsSync(new URL(path.replace(/^\.\//, ''), root)), `missing offline asset: ${path}`);
  }
});

test('diagnostics app is registered and reachable from Start', () => {
  assert.match(desktop, /health:\{title:'Integridade do sistema'/);
  assert.match(desktop, /data-launch="health"/);
  assert.match(desktop, /data-run-diagnostics/);
  assert.match(desktop, /function runDiagnostics\(/);
});

test('window controls expose all three actions', () => {
  assert.match(desktop, /data-min title="Minimizar"/);
  assert.match(desktop, /data-max title="Maximizar"/);
  assert.match(desktop, /data-close title="Fechar"/);
});

test('product copy does not claim a native Linux kernel or Firefox engine', () => {
  assert.match(landing, /não inclui kernel Linux/i);
  assert.match(landing, /não substitui.*Firefox/i);
});

test('Writer sanitizes persisted rich text and constrains links', () => {
  assert.match(desktop, /const sanitizeWriterHtml=html=>/);
  assert.match(desktop, /const safeWriterUrl=/);
  assert.match(desktop, /sanitizeWriterHtml\(stored/);
  assert.match(desktop, /sanitizeWriterHtml\(p\.innerHTML\)/);
  assert.match(desktop, /http:','https:','mailto:','tel:/);
  assert.match(desktop, /writer-status/);
});

test('application labels do not imply bundled third-party suites', () => {
  assert.match(desktop, />Sinth Writer<\/button>/);
  assert.match(desktop, />Sinth Calc<\/button>/);
  assert.match(desktop, />Sinth Sheets<\/button>/);
  assert.doesNotMatch(desktop, /title:'LibreOffice Calc'/);
});

test('landing source link targets the maintained main branch', () => {
  assert.match(landing, /tree\/main\/sinth-webos/);
  assert.doesNotMatch(landing, /tree\/sinth-webos-v0\.9/);
});

test('0.10 workspace modules and apps are present', () => {
  const storage = read('sinth-storage.js');
  assert.match(desktop, /SinthStorage/);
  assert.match(desktop, /title:'Sinth Studio · IDE'/);
  assert.match(desktop, /title:'Backup e restauração'/);
  assert.match(desktop, /sandbox="allow-scripts"/);
  assert.match(desktop, /data-file-open/);
  assert.match(storage, /indexedDB\.open\(DB,1\)/);
  assert.match(storage, /sinth-workspace/);
  assert.match(worker, /sinth-storage\.js/);
  assert.match(worker, /shell-beta-1\.0/);
});


test('Beta 1.0 desktop apps are registered and exposed from Start', () => {
  assert.match(desktop, /title:'Terminal Sinth'/);
  assert.match(desktop, /title:'Gerenciador de Tarefas'/);
  assert.match(desktop, /title:'Calendário e agenda'/);
  assert.match(desktop, /title:'Informações do sistema'/);
  for (const id of ['terminal','taskmgr','calendar','system']) assert.match(desktop, new RegExp('data-launch=\\"'+id+'\\"'));
  assert.match(desktop, /Sinth Shell 1\.0 Beta/);
  assert.match(desktop, /sinth-calendar/);
  assert.match(desktop, /data-task-kill/);
});

test('Beta version is recorded', () => {
  assert.equal(read('VERSION').trim(), '1.0.0-beta.1');
  assert.match(read('CHANGELOG.md'), /1\.0\.0-beta\.1/);
});
