const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
function load(p, context) { vm.runInNewContext(read(p), context, { filename: p, timeout: 10000 }); }
function makeContext() {
  const window = {};
  return { window, globalThis: window, URL, Date, JSON, String, Object, Array, Number, Math, Set, Map, console, module: { exports: {} } };
}
function loadLedgers(context) {
  for (const p of [
    'places-200.js', 'places-additions.js', 'assets/actual-shoot-cases.js',
    'assets/shoot-location-references.js', 'assets/image-library.js',
    'assets/place-image-repairs-r09-14-10.js', 'assets/place-image-workflow-repair-r10.js'
  ]) load(p, context);
}

test('R10 intro uses the existing app symbol, one start button and creator footer only', () => {
  const html = read('index.html');
  const intro = html.slice(html.indexOf('function intro(){'), html.indexOf('function intro(){') + 8000);
  assert.match(intro, /src="icons\/icon-192\.png"/);
  assert.match(intro, /id="inStart"[^>]*>장소 탐색 시작하기/);
  assert.match(intro, /Co-created by 지혜의 쉼터/);
  assert.doesNotMatch(intro, /fa19-intro-case-cta|FA3|오늘의 촬영 장소 후보|hero-location-caption/);
  assert.equal((intro.match(/<button\b/g) || []).length, 1);
  assert.doesNotMatch(intro, /fa-r10-intro-photo[^>]*>[^<]+</);
});

test('R12 home primary area shows four destinations with the user-requested labels', () => {
  const html = read('index.html');
  const start = html.indexOf('<section class="fa-r12-home-actions"');
  const end = html.indexOf('</section>', start);
  const area = html.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.equal((area.match(/class="fa-r12-action-card/g) || []).length, 4);
  for (const label of ['시작하기 · 촬영 장소 탐색', '촬영 프로젝트', '에디토리얼 참고화보', '촬영 사례 · 장소 참고']) assert.ok(area.includes(label), label);
  assert.match(html, /class="fa-r12-home-explainer"/);
  assert.equal((html.match(/class="fa-r12-metric"/g) || []).length, 4);
  assert.match(html, /새로 추가한 장소/);
  assert.match(html, /fa3_home_random_place_r09/);
});

test('R10 introduces a new coherent build/cache marker and retains backup compatibility', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  const build = 'v14.30-20261206-r14-comprehensive-redesign';
  const cache = 'fa3-v14-30-20261206-r14-comprehensive-redesign';
  assert.match(html, new RegExp(build));
  assert.match(html, new RegExp(cache));
  assert.match(sw, new RegExp(cache));
  assert.match(sw, /assets\/place-image-workflow-repair-r10\.js/);
  const line = html.split('\n').find(x => x.includes('function compatibleBackupBuild(build)'));
  const stop = line.indexOf('function validateBackup');
  const fnContext = { BUILD: build, Set, Number, String };
  vm.runInNewContext((stop >= 0 ? line.slice(0, stop) : line) + ';this.check=compatibleBackupBuild;', fnContext);
  assert.equal(fnContext.check(build), true);
  assert.equal(fnContext.check('v14.26-20261206-r09-ux-image-workflow-candidate'), true);
  assert.equal(fnContext.check('v14.25-20261205-r08-image-asset-trust-complete'), true);
  assert.equal(fnContext.check(build), true);
  assert.equal(fnContext.check('v14.30-future-unknown'), false);
});

test('R10 leaves all original catalogue and case inventories and IDs unchanged', () => {
  const c = makeContext(); loadLedgers(c);
  const w = c.window;
  const places = w.FRAME_ATLAS_DATA.places.concat(w.FRAME_ATLAS_ADDITIONS);
  assert.equal(places.length, 637);
  assert.equal(new Set(places.map(p => p.id)).size, 637);
  assert.equal(w.FRAME_ATLAS_ACTUAL_SHOOT_CASES.length, 92);
  assert.equal(new Set(w.FRAME_ATLAS_ACTUAL_SHOOT_CASES.map(x => x.id)).size, 92);
  assert.equal(w.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES.length, 179);
  assert.equal(new Set(w.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES.map(x => x.refId)).size, 179);
});

test('R10 corrects RAM Place and separate location-reference cover, archiving rather than displaying its video thumbnail', () => {
  const c = makeContext(); loadLedgers(c); const w = c.window;
  const expected = 'https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp';
  const video = 'https://i.ytimg.com/vi/Kb4isTXzm1M/maxresdefault.jpg';
  assert.equal(w.FRAME_ATLAS_PHOTO_COVER_OVERRIDES['fa3-new-269'].selectedCoverImage, expected);
  assert.equal(w.FRAME_ATLAS_IMAGE_LIBRARY['fa3-new-269'].cover.src, expected);
  const ref = w.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES.find(x => x.refId === 'R-PL-028');
  assert.equal(ref.referenceImageUrl, expected);
  assert.equal(ref.videoThumbnailUrl, video);
  assert.equal(ref.referenceImageType, 'PLACE_REFERENCE_IMAGE');
  assert.ok(!ref.referenceImageAssets.some(x => x.url === video));
});

test('R10 unifies LAYER place names and aliases while keeping their stable IDs', () => {
  const c = makeContext(); loadLedgers(c); const places = c.window.FRAME_ATLAS_ADDITIONS;
  const defs = [
    ['fa3-new-138', 'LAYER STUDIOS Layer 26', 'https://www.plusjun.com/images/studios/layer26/26_a_01.jpg', '서울레이어26'],
    ['fa3-new-136', 'LAYER STUDIOS Layer 41', 'https://www.plusjun.com/images/studios/layer41/layer41_a_01.jpg', '서울레이어41'],
    ['fa3-v1386-001', 'LAYER STUDIOS Hongdae', 'https://www.plusjun.com/images/studios/hongdae/hd_A_detail_05.jpg', '레이어 홍대']
  ];
  for (const [id, name, url, alias] of defs) {
    const p = places.find(x => x.id === id);
    assert.ok(p, id); assert.equal(p.name, name); assert.equal(p.selectedCoverImage, url);
    assert.ok(p.aliases.includes(alias), id + ' alias');
  }
});

test('R10 uses the official Jeonbuk T1 arena source and eager-loads priority venue images', () => {
  const c = makeContext(); loadLedgers(c); const w = c.window;
  const p = w.FRAME_ATLAS_ADDITIONS.find(x => x.id === 'fa3-v1369-in-003');
  assert.equal(p.selectedCoverImage, 'https://tour.jb.go.kr/attachfiles/ctnt/20240115/20240115174820083.jpg');
  const html = read('index.html');
  assert.match(html, /fa3-v1369-in-003/);
  assert.match(html, /loading="eager"/);
  assert.match(html, /fetchpriority="high"/);
});

test('R10 restores Rolling Tribe venue reference and NCT Regular official video preview as distinct media classes', () => {
  const c = makeContext(); loadLedgers(c); const w = c.window;
  const rolling = w.FRAME_ATLAS_ACTUAL_SHOOT_CASES.find(x => x.id === 'r03-kto-11');
  assert.equal(rolling.placeImageUrl, 'https://tong.visitkorea.or.kr/cms/resource/64/2755164_image2_1.jpg');
  assert.ok(rolling.placeImageAssets.every(x => x.imageType === 'PLACE_REFERENCE_IMAGE'));
  const nct = w.FRAME_ATLAS_ACTUAL_SHOOT_CASES.find(x => x.id === 'r03-kto-06');
  assert.ok(nct.videoThumbnailAssets.some(x => x.imageType === 'VIDEO_THUMBNAIL'));
  assert.ok(nct.placeImageAssets[0].imageUrl.startsWith('https://db.muse.cat/api/files/'));
  const ui = read('assets/shoot-case-library.js');
  assert.match(ui, /실제 촬영 사진 미확보 · 아래는 공식 촬영 비하인드 영상의 미리보기입니다/);
  assert.match(ui, /data-fa-image-purpose="\$\{purpose\}"/);
  assert.match(ui, /isVideoThumbnail\?'promo'/);
});

test('R10 personal-state migration replaces only the exact stale RAM thumbnail and leaves unrelated records intact', () => {
  const c = makeContext(); loadLedgers(c);
  const state = { edits: { 'fa3-new-269': { coverImage:'https://i.ytimg.com/vi/Kb4isTXzm1M/maxresdefault.jpg', selectedCoverSourceUrl:'https://www.youtube.com/watch?v=Kb4isTXzm1M', memo:'keep' }, 'other-id':{coverImage:'https://example.com/a.jpg'} }, notes:{ 'x':'keep me' } };
  const result = c.window.FRAME_ATLAS_R10_MIGRATE_PERSONAL_STATE(state);
  assert.equal(result.changed, true);
  assert.equal(state.edits['fa3-new-269'].coverImage, 'https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp');
  assert.equal(state.edits['fa3-new-269'].memo, 'keep');
  assert.equal(state.edits['other-id'].coverImage, 'https://example.com/a.jpg');
  assert.equal(state.notes.x, 'keep me');
  const layerState = { edits: {
    'fa3-new-138': { name:'서울레이어26', selectedCoverImage:'https://www.plusjun.com/images/studios/layer26/26_b_02.jpg', memo:'layer memo' },
    'fa3-new-136': { name:'레이어41', coverImage:'https://plusjun.com/images/studios/layer41/layer41_3f_02.jpg' }
  } };
  const layerResult = c.window.FRAME_ATLAS_R10_MIGRATE_PERSONAL_STATE(layerState);
  assert.equal(layerResult.changed, true);
  assert.equal(layerState.edits['fa3-new-138'].name, 'LAYER STUDIOS Layer 26');
  assert.equal(layerState.edits['fa3-new-138'].selectedCoverImage, 'https://www.plusjun.com/images/studios/layer26/26_a_01.jpg');
  assert.equal(layerState.edits['fa3-new-138'].memo, 'layer memo');
  assert.equal(layerState.edits['fa3-new-136'].name, 'LAYER STUDIOS Layer 41');
});

test('R10 build identity is consistent across the main, case and editorial pages and PWA manifest', () => {
  const build = 'v14.30-20261206-r14-comprehensive-redesign';
  const cache = 'fa3-v14-30-20261206-r14-comprehensive-redesign';
  for (const file of ['index.html', 'shoot-case-library.html', 'editorial-reference-gallery.html']) {
    const html = read(file);
    assert.ok(html.includes(build), file + ' build');
    assert.ok(html.includes(cache), file + ' cache');
  }
  assert.equal(JSON.parse(read('manifest.webmanifest')).version, '14.30');
  assert.equal(JSON.parse(read('DEPLOYMENT_BUILD.json')).build, build);
});
