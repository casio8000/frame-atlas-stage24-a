const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
function makeContext() {
  const window = {};
  return { window, globalThis: window, URL, Date, JSON, String, Object, Array, Number, Math, Set, Map, console, module: { exports: {} } };
}
function load(p, context) { vm.runInNewContext(read(p), context, { filename: p, timeout: 10000 }); }
function loadR12Ledgers(context) {
  for (const p of [
    'assets/actual-shoot-cases.js',
    'assets/shoot-location-references.js',
    'places-200.js',
    'places-additions.js',
    'assets/image-library.js',
    'assets/place-image-repairs-r09-14-10.js',
    'assets/place-image-workflow-repair-r10.js'
  ]) load(p, context);
}
const urlOf = x => String(x && (x.imageUrl || x.url || x.src) || '');

test('R12 intro has one primary CTA, original symbol and visible creator credit on mobile', () => {
  const html = read('index.html');
  const start = html.indexOf('function intro(){');
  const end = html.indexOf('function updateIntro', start);
  const intro = html.slice(start, end > start ? end : start + 12000);
  assert.match(intro, /src="icons\/icon-192\.png"/);
  assert.match(intro, /id="inStart"[^>]*>장소 탐색 시작하기/);
  assert.match(intro, /FRAME ATLAS 3\.0 · Co-created by 지혜의 쉼터 · © 2026/);
  assert.doesNotMatch(intro, /제작: 지혜의 쉼터|FA3|in-cap|hero-location-caption/);
  assert.equal((intro.match(/<button\b/g) || []).length, 1);
  assert.match(html, /#introScreen \.fa-r10-intro-footer span:first-child\{display:block!important;\}/);
  const creditOverride = html.slice(html.indexOf('/* R12.1: keep the requested creator credit'), html.indexOf('</style>', html.indexOf('/* R12.1: keep the requested creator credit')));
  assert.match(creditOverride, /@media\(max-width:640px\)/);
  assert.match(creditOverride, /span:first-child\{display:block!important;\}/);
});

test('R12 home presents four equally sized primary actions in one row, then one explainer and four equal metrics', () => {
  const html = read('index.html');
  const renderStart = html.indexOf('function renderHome(');
  const renderEnd = html.indexOf('function ', renderStart + 20);
  const home = html.slice(renderStart, renderEnd > renderStart ? renderEnd : renderStart + 50000);
  assert.equal((home.match(/class="fa-r12-action-card/g) || []).length, 4);
  for (const label of ['시작하기 · 촬영 장소 탐색', '촬영 프로젝트', '에디토리얼 참고화보', '촬영 사례 · 장소 참고']) assert.ok(home.includes(label), label);
  assert.match(home, /class="fa-r12-home-explainer"/);
  assert.equal((home.match(/class="fa-r12-metric"/g) || []).length, 4);
  for (const label of ['카탈로그 장소', '대표사진 URL 연결', '사진 후보 검토', '내 저장 장소']) assert.ok(home.includes(label), label);
  assert.match(html, /<h2>새로 추가한 장소<\/h2>/);
  assert.doesNotMatch(html, /최근 추가·유입 장소 미리보기/);
  assert.match(html, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(html, /function heroPlace\(totalRecords\)[\s\S]*Math\.random\(\)/);
  assert.match(html, /fa3_home_random_place_r09/);
});

test('R12 changes only the explicitly reported Place IDs and uses non-VisitKorea sources for Common Ground', () => {
  const context = makeContext(); loadR12Ledgers(context);
  const w = context.window;
  const before = new Map(w.FRAME_ATLAS_DATA.places.concat(w.FRAME_ATLAS_ADDITIONS).map(p => [p.id, JSON.stringify(p)]));
  const casesBefore = new Map(w.FRAME_ATLAS_ACTUAL_SHOOT_CASES.map(c => [c.id, JSON.stringify(c.actualShootImageAssets || [])]));
  load('assets/place-image-stability-r12.js', context);
  const expected = {
    'fa3-new-269':'https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp',
    'fa3-v1314-in-001':'https://www.kintex.com/upload/banner/20220811/20220811104111187002.jpg',
    'fa3-v1317-in-001':'https://plusjun1.cafe24.com/%EC%A0%80%EC%9A%A9%EB%9F%89/11/1005_A1.jpeg',
    'fa3-new-088':'https://www.ygtour.kr/upload/cont/2020/1117/202011171605600358770039.jpg',
    'fa3-new-044':'https://english.visitseoul.net/comm/getImage?srvcId=MEDIA&parentSn=22436&fileTy=MEDIA&fileNo=1&thumbTy=L',
    'fa3-059':'https://fountain.saha.go.kr/tour/images/sub/img_01_05.jpg',
    'fa3-new-202':'https://www.incheon.go.kr/data/editor/20230601/202306011514494751.jpg',
    'fa3-new-287':'https://studiogodam.com/wp-content/uploads/2024/07/A스튜디오-720x720.jpg',
    'fa3-v1385-011':'https://www.icheon.go.kr/common/file/img/view.do?atchFileId=15ED02EFE8762DA1ED3099A282B30B3DDD973CF86BF0475893B7A3055CED946C&fileSn=125EB0AE64ED2AE7001CFD6CFA9E31E8&width=1200&height=',
    'fa3-new-189':'https://www.busan.go.kr/comm/getImage?srvcId=BBSTY3&upperNo=1648816&fileTy=ATTACH&fileNo=2',
    'fa3-v1373-in-001':'https://ggc.ggcf.kr/uploadimg/resize/c709e42d1515768181782.jpeg',
    'fa3-033':'https://kikai.kr/assets/studio-13-qfjSbL40.jpg',
    'fa3-new-138':'https://www.plusjun.com/images/studios/layer26/26_a_01.jpg',
    'fa3-new-136':'https://www.plusjun.com/images/studios/layer41/layer41_a_01.jpg',
    'fa3-v1386-001':'https://www.plusjun.com/images/studios/hongdae/hd_A_detail_05.jpg'
  };
  for (const [id, url] of Object.entries(expected)) assert.equal(w.FRAME_ATLAS_PHOTO_COVER_OVERRIDES[id].selectedCoverImage, url, id);
  const changed = new Set(Object.keys(expected));
  for (const p of w.FRAME_ATLAS_DATA.places.concat(w.FRAME_ATLAS_ADDITIONS)) {
    if (!changed.has(p.id)) assert.equal(JSON.stringify(p), before.get(p.id), `unrequested place remains identical: ${p.id}`);
  }
  for (const c of w.FRAME_ATLAS_ACTUAL_SHOOT_CASES) assert.equal(JSON.stringify(c.actualShootImageAssets || []), casesBefore.get(c.id), `actual shoot images preserved: ${c.id}`);
  assert.equal(w.FRAME_ATLAS_DATA.places.length + w.FRAME_ATLAS_ADDITIONS.length, 637);
  assert.equal(new Set(w.FRAME_ATLAS_DATA.places.concat(w.FRAME_ATLAS_ADDITIONS).map(p => p.id)).size, 637);
  assert.equal(w.FRAME_ATLAS_ACTUAL_SHOOT_CASES.length, 92);
  assert.equal(w.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES.length, 179);
});

test('R12 rejects VisitKorea for Common Ground and preserves unrelated venue images', () => {
  const context = makeContext(); loadR12Ledgers(context); load('assets/place-image-stability-r12.js', context);
  const w = context.window;
  const oldKto = 'https://cdn.visitkorea.or.kr/img/call?cmd=VIEW&id=8b13ec19-2edc-4a5e-a7f7-80db1980b9e0';
  const ov = w.FRAME_ATLAS_PHOTO_COVER_OVERRIDES['fa3-new-044'];
  assert.ok(ov.imageCandidates.some(x => urlOf(x) === oldKto && x.status === 'rejected'));
  assert.ok(!(w.FRAME_ATLAS_IMAGE_LIBRARY['fa3-new-044'].candidates || []).some(x => /visitkorea\.or\.kr/i.test(urlOf(x)) && x.status !== 'rejected'));
  assert.equal(w.FRAME_ATLAS_R12_IMAGE_FIX_STATUS.commonGroundVisitKoreaRemoved, true);
  const rolling = w.FRAME_ATLAS_ACTUAL_SHOOT_CASES.find(x => x.id === 'r03-kto-11');
  assert.ok(rolling.placeImageAssets.every(x => !/visitkorea\.or\.kr/i.test(urlOf(x))));
  assert.ok(rolling.placeImageAssets.some(x => urlOf(x) === 'https://www.motorcycle-story.com/uploads/editor/2023/08/0ac2465ef31f069e3c18ec20446bbbd8.jpg'));
  const nctRoad = w.FRAME_ATLAS_ACTUAL_SHOOT_CASES.find(x => x.id === 'chrome-r01-kto-jayu-ro-nct127-regular');
  assert.ok((nctRoad.placeImageAssets || []).every(x => !/visitkorea\.or\.kr/i.test(urlOf(x))));
});

test('R12 reference cards and cases separate place images from actual shoot photos and video previews', () => {
  const context = makeContext(); loadR12Ledgers(context); load('assets/place-image-stability-r12.js', context);
  const w = context.window;
  const ram = w.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES.find(x => x.refId === 'R-PL-028');
  assert.equal(ram.referenceImageUrl, 'https://hk-ai.kr/_astro/studio-wide.DmrdmPim_Zux2Ya.webp');
  assert.equal(ram.videoThumbnailUrl, 'https://i.ytimg.com/vi/Kb4isTXzm1M/hqdefault.jpg');
  assert.ok(!ram.referenceImageAssets.some(x => /i\.ytimg\.com/.test(urlOf(x))));
  const layerRefs = ['R03-V05-LAYER26','R03-V05-LAYER41','R-PL-049'];
  for (const id of layerRefs) {
    const ref = w.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES.find(x => x.refId === id);
    assert.ok(ref && ref.referenceImageUrl, id);
    assert.match(ref.name, /LAYER STUDIOS/);
  }
  for (const id of ['W2-SC-20261104-PLUSJUN-001','W2-SC-20261104-PLUSJUN-002','W2-SC-20261104-PLUSJUN-004']) {
    const c = w.FRAME_ATLAS_ACTUAL_SHOOT_CASES.find(x => x.id === id);
    assert.ok(c.placeImageAssets.some(x => x.imageType === 'PLACE_REFERENCE_IMAGE' && /실제 촬영컷 아님/.test(x.displayImageLabel)));
  }
  const nct = w.FRAME_ATLAS_ACTUAL_SHOOT_CASES.find(x => x.id === 'r03-kto-06');
  assert.ok(nct.videoThumbnailAssets.some(x => x.imageType === 'VIDEO_THUMBNAIL' && /실제 촬영 사진 아님/.test(x.displayImageLabel)));
  assert.ok((nct.actualShootImageAssets || []).every(x => x.imageType === 'ACTUAL_SHOOT_IMAGE'));
});

test('R12 prioritizes exactly the slow image targets and updates both case/reference renderers', () => {
  const context = makeContext(); loadR12Ledgers(context); load('assets/place-image-stability-r12.js', context);
  const p = context.window.FRAME_ATLAS_PRIORITY_IMAGE_IDS;
  for (const id of ['fa3-new-189','fa3-v1373-in-001','fa3-033','fa3-v1314-in-001']) assert.ok(p.includes(id), id);
  for (const id of ['R-PL-028','R03-V05-LAYER26','R03-V05-LAYER41','R-PL-049']) assert.ok(context.window.FRAME_ATLAS_PRIORITY_REFERENCE_IDS.includes(id));
  const caseRenderer = read('assets/shoot-case-library.js');
  const refRenderer = read('assets/shoot-location-reference-library.js');
  assert.match(caseRenderer, /const visibleMedia=items\.length\?/);
  assert.match(caseRenderer, /placeImgs\.slice\(0,1\)/);
  assert.match(caseRenderer, /FRAME_ATLAS_PRIORITY_CASE_IDS/);
  assert.match(refRenderer, /FRAME_ATLAS_PRIORITY_REFERENCE_IDS/);
  assert.match(refRenderer, /loading="\$\{priorityRef\?'eager':'lazy'\}"/);
  const index = read('index.html');
  assert.match(index, /FRAME_ATLAS_PRIORITY_IMAGE_IDS/);
  assert.match(index, /loading="eager"/);
  assert.match(index, /fetchpriority="high"/);
});



test('R12 full image-ledger sequence keeps representative-image URL coverage at 637/637 with zero unassigned', () => {
  const context = makeContext();
  for (const file of [
    'assets/actual-shoot-cases.js','assets/shoot-location-references.js','places-200.js','places-additions.js',
    'assets/image-library.js','assets/place-image-repairs-r09-14-7.js','assets/photo-external-fallbacks-r09-14-5.js',
    'assets/photo-cover-overrides-stage21.js','assets/photo-cover-overrides-stage22-r08.js',
    'assets/photo-cover-overrides-stage23-r09-5-verified-additions.js','assets/photo-cover-overrides-stage23-r09-6-review-hold.js',
    'assets/photo-cover-address-assignment-stage23-r09-7.js','assets/place-image-selection-r09-14-6.js',
    'assets/place-image-repairs-r09-14-10.js','assets/place-image-workflow-repair-r10.js','assets/place-image-stability-r12.js'
  ]) load(file, context);
  const w = context.window;
  const places = w.FRAME_ATLAS_DATA.places.concat(w.FRAME_ATLAS_ADDITIONS);
  const library = w.FRAME_ATLAS_IMAGE_LIBRARY || {};
  const overrides = w.FRAME_ATLAS_PHOTO_COVER_OVERRIDES || {};
  let assigned = 0;
  for (const p of places) {
    const merged = Object.assign({}, p, overrides[p.id] || {});
    const entry = library[p.id] || {};
    const selected = merged.userSelectedCover || merged.selectedCoverImage || entry.cover?.src || entry.cover?.imageUrl || merged.coverImage || merged.localCoverImage || '';
    if (selected && (!merged.photoHold || merged.userSelectedCover)) assigned++;
  }
  assert.equal(places.length, 637);
  assert.equal(assigned, 637);
  assert.equal(places.length - assigned, 0);
});

test('R12 saved-state migration fixes only exact broken image URLs and permanently rejects the banned Common Ground source', () => {
  const context = makeContext(); loadR12Ledgers(context); load('assets/place-image-stability-r12.js', context);
  const state = { edits: {
    'fa3-new-088': { coverImage:'https://www.ygtour.kr/upload/cont/2020/1117/202011171605600479315042.jpg', memo:'keep punchbowl memo' },
    'fa3-new-044': { imageCandidates:[
      {src:'https://cdn.visitkorea.or.kr/img/call?cmd=VIEW&id=8b13ec19-2edc-4a5e-a7f7-80db1980b9e0',status:'candidate'},
      {src:'https://example.com/user-photo.jpg',status:'candidate',role:'user_candidate'}
    ], memo:'keep common-ground memo' },
    'unrelated-place': { coverImage:'https://example.com/working.jpg', memo:'untouched' }
  }, notes:{global:'preserve'} };
  const result = context.window.FRAME_ATLAS_R12_MIGRATE_PERSONAL_STATE(state);
  assert.equal(result.changed, true);
  assert.equal(state.edits['fa3-new-088'].coverImage, 'https://www.ygtour.kr/upload/cont/2020/1117/202011171605600358770039.jpg');
  assert.equal(state.edits['fa3-new-088'].memo, 'keep punchbowl memo');
  assert.equal(state.edits['fa3-new-044'].imageCandidates[0].status, 'rejected');
  assert.equal(state.edits['fa3-new-044'].imageCandidates[0].role, 'archived-bad-source');
  assert.equal(state.edits['fa3-new-044'].imageCandidates[1].src, 'https://example.com/user-photo.jpg');
  assert.equal(state.edits['fa3-new-044'].memo, 'keep common-ground memo');
  assert.equal(state.edits['unrelated-place'].coverImage, 'https://example.com/working.jpg');
  assert.equal(state.notes.global, 'preserve');
});

test('R12 cache/build identity is consistent and new overlay is included in PWA shell and cache cohort', () => {
  const build = 'v14.30-20261206-r14-comprehensive-redesign';
  const cache = 'fa3-v14-30-20261206-r14-comprehensive-redesign';
  const index = read('index.html'); const sw = read('sw.js');
  assert.ok(index.includes(build)); assert.ok(index.includes(cache)); assert.ok(sw.includes(cache));
  assert.ok(index.includes('assets/place-image-stability-r12.js'));
  assert.ok(sw.includes('"assets/place-image-stability-r12.js"'));
  assert.ok(sw.includes('const COHORT=new Set'));
  assert.equal(JSON.parse(read('manifest.webmanifest')).version, '14.30');
  const report = JSON.parse(read('DEPLOYMENT_BUILD.json'));
  assert.equal(report.build, build); assert.equal(report.status, 'REVIEW_CANDIDATE_NOT_PUBLISHED');
});
