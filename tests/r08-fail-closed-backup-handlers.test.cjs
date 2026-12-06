const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('backup button never falls back to legacy exportBackup', () => {
  assert.ok(html.includes("document.getElementById('backupBtn')?.addEventListener('click',()=>{if(typeof window.exportBackup==='function'){window.exportBackup();return;}"));
  assert.ok(!html.includes("document.getElementById('backupBtn')?.addEventListener('click',()=>{(window.exportBackup||exportBackup)();});"));
  assert.match(html, /백업 안전 모듈을 사용할 수 없어 백업을 중단했습니다/);
});

test('More-menu backup also fails closed and never falls back to the legacy function', () => {
  assert.ok(html.includes("document.getElementById('moreBackup')?.addEventListener('click',()=>{if(typeof window.exportBackup==='function'){window.exportBackup();return;}"));
  assert.ok(!html.includes("document.getElementById('moreBackup')?.addEventListener('click',()=>{const f=window.exportBackup||exportBackup;f();});"));
  assert.match(html, /백업 안전 모듈을 사용할 수 없어 백업을 중단했습니다/);
});

test('photo-upload recovery backup warns and stops when the safety module is unavailable', () => {
  assert.match(html, /backup\.onclick=function\(\)\{if\(typeof window\.exportBackup!=='function'\)\{setPhotoActionStatus\('백업 안전 모듈을 사용할 수 없어 백업을 중단했습니다/);
  assert.match(html, /개인 기록 JSON 백업 다운로드를 요청했습니다\. 브라우저 다운로드 목록에서 파일 저장을 확인한 뒤/);
  assert.doesNotMatch(html, /개인 기록 JSON 백업 다운로드를 시작했습니다\. 다운로드를 확인한 뒤/);
});

test('restore file input never falls back to legacy handleRestore', () => {
  assert.ok(html.includes("document.getElementById('restoreFile')?.addEventListener('change',e=>{if(typeof window.handleRestore!=='function')"));
  assert.ok(!html.includes("document.getElementById('restoreFile')?.addEventListener('change',e=>{const fn=window.handleRestore||handleRestore;fn(e);});"));
  assert.match(html, /복원 안전 모듈을 사용할 수 없어 복원을 중단했습니다/);
});

test('integrity-checked window export and restore handlers remain present', () => {
  assert.match(html, /window\.exportBackup=function\(\)\{if\(window\.__FRAME_ATLAS_STORAGE_FALLBACK__\)/);
  assert.match(html, /window\.handleRestore=function\(e\)/);
  assert.match(html, /verifyBackupDigest\(o\)\.then\(function\(\)\{modal\(/);
});

test('snapshot download copy does not claim a completed save from anchor click alone', () => {
  assert.match(html, /보호본 다운로드를 요청했습니다\. 브라우저 다운로드 목록에서 파일 저장을 확인한 뒤/);
  assert.doesNotMatch(html, /보호본을 저장했습니다\. 백업·복구에서 병합 미리보기를 열 수 있습니다/);
});
