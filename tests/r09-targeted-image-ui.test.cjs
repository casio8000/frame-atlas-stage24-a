const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
function runBrowserFile(p, context) {
  vm.runInNewContext(read(p), context, { filename: p, timeout: 10000 });
  return context.window;
}
function contextWithWindow() {
  const window = {};
  const context = { window, globalThis: window, URL, Date, JSON, String, Object, Array, Number, Math, Set, Map, console, module: { exports: {} } };
  return context;
}

test('R09.14.10 assigns RAM STUDIO its official facility cover and keeps the old thumbnail separately', () => {
  const context = contextWithWindow();
  const w = runBrowserFile('assets/place-image-repairs-r09-14-10.js', context);
  const id = 'fa3-new-269';
  assert.equal(w.FRAME_ATLAS_PHOTO_COVER_OVERRIDES[id].selectedCoverImage, 'https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp');
  assert.equal(w.FRAME_ATLAS_PHOTO_COVER_OVERRIDES[id].photoHold, false);
  const assets = w.FRAME_ATLAS_IMAGE_LIBRARY[id].candidates;
  assert.ok(assets.some(x => x.src === 'https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp' && x.role === 'place-cover' && x.status === 'selected'));
  assert.ok(assets.some(x => x.src === 'https://i.ytimg.com/vi/Kb4isTXzm1M/maxresdefault.jpg' && x.role === 'video-thumbnail'));
});

test('R09.14.10 adds official place-photo candidates without auto-selecting unreviewed candidates', () => {
  const context = contextWithWindow();
  const w = runBrowserFile('assets/place-image-repairs-r09-14-10.js', context);
  const lib = w.FRAME_ATLAS_IMAGE_LIBRARY;
  for (const [id, count] of [['fa3-new-138', 1], ['fa3-new-136', 1], ['fa3-v1386-001', 1], ['fa3-new-223', 2], ['fa3-v1369-in-003', 2], ['fa3-183', 4], ['fa3-078', 3]]) {
    assert.equal(lib[id].candidates.length, count, id);
    assert.ok(lib[id].candidates.every(x => x.status === 'candidate'), id);
  }
  assert.equal(w.FRAME_ATLAS_IMAGE_REPAIR_R09_14_10.layerOfficialCandidates, 3);
});

test('R08 catalog, shoot case and reference inventories remain complete', () => {
  const context = contextWithWindow();
  runBrowserFile('places-200.js', context);
  runBrowserFile('places-additions.js', context);
  runBrowserFile('assets/actual-shoot-cases.js', context);
  runBrowserFile('assets/shoot-location-references.js', context);
  assert.equal(context.window.FRAME_ATLAS_DATA.places.length, 169);
  assert.equal(context.window.FRAME_ATLAS_ADDITIONS.length, 468);
  assert.equal(context.window.FRAME_ATLAS_DATA.places.length + context.window.FRAME_ATLAS_ADDITIONS.length, 637);
  assert.equal(new Set(context.window.FRAME_ATLAS_DATA.places.concat(context.window.FRAME_ATLAS_ADDITIONS).map(x => x.id)).size, 637);
  assert.equal(context.window.FRAME_ATLAS_ACTUAL_SHOOT_CASES.length, 92);
  assert.equal(context.window.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES.length, 179);
});

test('R12 home page places four equal entry cards above one explainer and four aligned metrics', () => {
  const html = read('index.html');
  const start = html.indexOf('<section class="fa-r12-home-actions"');
  const end = html.indexOf('</section>', start);
  const area = html.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.equal((area.match(/class="fa-r12-action-card/g) || []).length, 4);
  for (const label of ['시작하기 · 촬영 장소 탐색', '촬영 프로젝트', '에디토리얼 참고화보', '촬영 사례 · 장소 참고']) assert.ok(area.includes(label), label);
  assert.match(html, /class="fa-r12-home-explainer"/);
  assert.equal((html.match(/class="fa-r12-metric"/g) || []).length, 4);
  assert.match(html, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(html, /새로 추가한 장소/);
});

test('intro exit is one-shot and has both transition-end and timeout fallback', () => {
  const html = read('index.html');
  const start = html.indexOf('function intro(){');
  const end = html.indexOf('function updateIntro', start);
  const intro = html.slice(start, end > start ? end : start + 12000);
  assert.match(intro, /var introLeaving=false/);
  assert.match(intro, /introLeaving=true/);
  assert.match(intro, /addEventListener\('transitionend'/);
  assert.match(intro, /setTimeout\(removeIntro,700\)/);
});

test('image retry limits are bounded to 18 seconds, 3 seconds per attempt and 12 URLs', () => {
  const html = read('index.html');
  assert.match(html, /IMAGE_RETRY_TOTAL_MS=18000/);
  assert.match(html, /IMAGE_RETRY_ATTEMPT_MS=3000/);
  assert.match(html, /IMAGE_RETRY_MAX_URLS=12/);
});

test('C-11 G6 IndexedDB archive supports binary versioning, hash verification and separate export/restore', () => {
  const js = read('assets/image-original-archive-g6-r01.js');
  assert.match(js, /frameAtlasImageOriginals/);
  assert.match(js, /createObjectStore\(STORE,\{keyPath:'id',autoIncrement:true\}\)/);
  assert.match(js, /putVersion/);
  assert.match(js, /SHA-256 재조회 검증/);
  assert.match(js, /FRAME_ATLAS_IMAGE_ORIGINAL_ARCHIVE_V1/);
  assert.match(js, /async function exportSelected/);
  assert.match(js, /async function importSelected/);
  assert.match(js, /MAX_FILE=25\*1024\*1024/);
  assert.match(read('index.html'), /assets\/image-original-archive-g6-r01\.js/);
  assert.match(read('sw.js'), /assets\/image-original-archive-g6-r01\.js/);
});

test('backup compatibility accepts v14.28 while keeping older supported builds', () => {
  const html = read('index.html');
  const line = html.split('\n').find(x => x.includes('function compatibleBackupBuild(build)'));
  assert.ok(line, 'compatibleBackupBuild found');
  const stop = line.indexOf('function validateBackup');
  const functionSource = stop >= 0 ? line.slice(0, stop) : line;
  const fnContext = { BUILD: 'v14.28-20261206-r12-home-image-stability', Set, Number, String };
  vm.runInNewContext(functionSource + ';this.check=compatibleBackupBuild;', fnContext);
  assert.equal(fnContext.check('v14.28-20261206-r12-home-image-stability'), true);
  assert.equal(fnContext.check('v14.27-20261206-r10-intro-home-image-repair'), true);
  assert.equal(fnContext.check('v14.26-20261206-r09-ux-image-workflow-candidate'), true);
  assert.equal(fnContext.check('v14.25-20261205-r08-image-asset-trust-complete'), true);
  assert.equal(fnContext.check('3.0-v14.09-legacy'), true);
  assert.equal(fnContext.check('v14.29-future-unknown'), false);
});

test('C-13 and C-14 remain proposal-only with no automatic source writes', () => {
  const js = read('assets/c13-c14-safe-workflow-v1.js');
  assert.match(js, /proposalOnly:true/);
  assert.match(js, /No automatic application/);
  assert.match(js, /B~E 분류는 공개 Place ID를 연결하지 않고/);
  assert.match(js, /실제 적용은 변경 전후 비교·백업·사용자 승인/);
  assert.doesNotMatch(js, /indexedDB\.open|localStorage\.setItem|saveImageAssetReview\(/);
});


test('G6 import validates every version before a single atomic IndexedDB append', () => {
  const g6 = read('assets/image-original-archive-g6-r01.js');
  assert.match(g6, /putVersionsAtomically/);
  assert.match(g6, /var total=0,prepared=\[\]/);
  assert.match(g6, /var saved=await putVersionsAtomically\(asset,prepared\)/);
  assert.match(g6, /rm\.put\(prior\);else rm\.delete\(key\)/);
});

test('G6 detects metadata-only copies where local original bytes are absent', () => {
  const g6 = read('assets/image-original-archive-g6-r01.js');
  assert.match(g6, /이 기기에는 이미지 바이트가 없습니다/);
  assert.match(g6, /최신 원본 SHA-256 검증이 일치합니다/);
  assert.match(g6, /version:'G6-R02'/);
});
