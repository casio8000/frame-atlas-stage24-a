const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const DEV_DIR = path.resolve(__dirname, '..');
const ORIG_DIR = path.resolve(DEV_DIR, '..', 'orig');

function read(rel) {
  return fs.readFileSync(path.join(DEV_DIR, rel), 'utf8');
}

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

const asyncTests = [];
function runTest(name, fn) {
  asyncTests.push((async () => {
    try {
      await fn();
      console.log('PASS:', name);
    } catch (err) {
      console.error('FAIL:', name, '-', err.message);
      process.exitCode = 1;
    }
  })());
}

runTest('1. 6 protected core files are byte-identical to orig/', () => {
  const coreFiles = [
    'places-200.js',
    'places-additions.js',
    'assets/map-coordinates-637-final.js',
    'assets/actual-shoot-cases.js',
    'assets/shoot-location-references.js',
    'assets/image-library.js'
  ];
  for (const rel of coreFiles) {
    assert.strictEqual(sha256(path.join(DEV_DIR, rel)), sha256(path.join(ORIG_DIR, rel)), `${rel} was modified!`);
  }
});

runTest('2. Full 637-place image audit after R14 fixes: 0 missing, 0 VisitKorea covers, 0 held', () => {
  const ctx = { window: {}, globalThis: {} };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  const scripts = [
    'assets/actual-shoot-cases.js',
    'assets/shoot-location-references.js',
    'places-200.js',
    'places-additions.js',
    'assets/image-library.js',
    'assets/place-image-repairs-r09-14-7.js',
    'assets/photo-external-fallbacks-r09-14-5.js',
    'assets/photo-cover-overrides-stage21.js',
    'assets/photo-cover-overrides-stage22-r08.js',
    'assets/photo-cover-overrides-stage23-r09-5-verified-additions.js',
    'assets/photo-cover-overrides-stage23-r09-6-review-hold.js',
    'assets/photo-cover-address-assignment-stage23-r09-7.js',
    'assets/place-image-selection-r09-14-6.js',
    'assets/place-image-repairs-r09-14-10.js',
    'assets/place-image-workflow-repair-r10.js',
    'assets/place-image-stability-r12.js',
    'assets/place-image-r14-fixes.js'
  ];
  for (const s of scripts) vm.runInNewContext(read(s), ctx);

  const places = [].concat(ctx.FRAME_ATLAS_DATA.places, ctx.FRAME_ATLAS_ADDITIONS);
  assert.strictEqual(places.length, 637, 'Expected 637 places');
  const overrides = ctx.FRAME_ATLAS_PHOTO_COVER_OVERRIDES || {};
  const library = ctx.FRAME_ATLAS_IMAGE_LIBRARY || {};

  let vkCovers = 0, missing = 0, held = 0;
  for (const p of places) {
    const ov = overrides[p.id] || {};
    const lib = library[p.id] || {};
    const m = Object.assign({}, p, ov);
    const cover = String(m.selectedCoverImage || m.coverImage || (lib.cover && (lib.cover.src || lib.cover.imageUrl)) || '').trim();
    if (!cover) missing++;
    if (/visitkorea\.or\.kr/i.test(cover)) vkCovers++;
    if (m.photoHold) held++;
  }
  assert.strictEqual(missing, 0, `Missing covers: ${missing}`);
  assert.strictEqual(vkCovers, 0, `VisitKorea covers remaining: ${vkCovers}`);
  assert.strictEqual(held, 0, `Held places remaining: ${held}`);
});

runTest('3. Shoot case & reference images: RAM STUDIO, Color pool Museum, Unplugged Hongdae, Mangwon Hangang Park + Parasite/Myeongryang', () => {
  const scHtml = read('shoot-case-library.html');
  const idxStability = scHtml.indexOf('assets/place-image-stability-r12.js');
  const idxR14 = scHtml.indexOf('assets/place-image-r14-fixes.js');
  assert.ok(idxStability !== -1 && idxR14 > idxStability, 'place-image-r14-fixes.js must load AFTER place-image-stability-r12.js in shoot-case-library.html');

  const ctx = { window: {}, globalThis: {} };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(read('assets/actual-shoot-cases.js'), ctx);
  vm.runInNewContext(read('assets/shoot-location-references.js'), ctx);
  vm.runInNewContext(read('assets/place-image-workflow-repair-r10.js'), ctx);
  vm.runInNewContext(read('assets/place-image-stability-r12.js'), ctx);
  vm.runInNewContext(read('assets/place-image-r14-fixes.js'), ctx);

  const ramRef = (ctx.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES || []).find(r => r && r.refId === 'R-PL-028');
  assert.ok(ramRef && /imweb\.me/.test(ramRef.referenceImageUrl), 'R-PL-028 RAM STUDIO must have official imweb.me URL after full script sequence');

  const scJs = read('assets/shoot-case-library.js');
  assert.ok(scJs.includes("'HOLD-B02-COLOR-POOL-MUSEUM'") && scJs.includes('tripcdn.com'), 'Color pool Museum visual present');
  assert.ok(scJs.includes("'HOLD-B02-UNPLUGGED-HONGDAE'") && scJs.includes('street-h.com'), 'Unplugged Hongdae visual present');
  assert.ok(scJs.includes("'HOLD-B02-MANGWON-HANGANG-PARK'") && scJs.includes('hangang.seoul.go.kr'), 'Mangwon Hangang Park visual present');
  assert.ok(!/HOLD-B02-(COLOR-POOL-MUSEUM|UNPLUGGED-HONGDAE|MANGWON-HANGANG-PARK)[^\n]*visitkorea\.or\.kr/.test(scJs), 'No VisitKorea URLs in 3 hold leads');

  const cases = ctx.FRAME_ATLAS_ACTUAL_SHOOT_CASES || [];
  const parasite = cases.find(c => c.id === 'SC-LINK-CAND-LEGACY-001');
  const myeong = cases.find(c => c.id === 'SC-LINK-CAND-LEGACY-002');
  assert.strictEqual(parasite.actualShootImageAssets[0].displayImageType, 'OFFICIAL_POSTER');
  assert.strictEqual(myeong.actualShootImageAssets[0].displayImageType, 'OFFICIAL_POSTER');
  assert.notStrictEqual(parasite.actualShootImageAssets[0].imageUrl, myeong.actualShootImageAssets[0].imageUrl);
});

runTest('4. Editorial 412 loader succeeds under file:// when fetch & caches fail', async () => {
  const edHtml = read('editorial-reference-gallery.html');
  assert.ok(edHtml.includes('<script src="assets/editorial-reference-meta.js"></script><script src="assets/editorial-reference-library.js"></script><script src="assets/editorial-gallery-data-loader-v14.20.js"></script>'), 'Meta & library preloaded before data loader');

  const statusEl = { textContent: '', hidden: false, classList: { toggle() {}, add() {}, remove() {} } };
  const docEl = { classList: { add() {}, remove() {} } };
  const ctx = {
    window: null,
    document: {
      getElementById: id => (id === 'galleryDataStatus' ? statusEl : null),
      documentElement: docEl,
      head: { appendChild() {} },
      createElement: () => ({})
    },
    location: { protocol: 'file:', href: 'file:///D:/test/editorial-reference-gallery.html', origin: 'null' },
    fetch: async () => { throw new TypeError('Failed to fetch'); },
    URL,
    Request: function (u) { this.url = u; },
    AbortController: function () { this.abort = () => {}; },
    setTimeout,
    clearTimeout
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(read('assets/editorial-reference-meta.js'), ctx);
  vm.runInNewContext(read('assets/editorial-reference-library.js'), ctx);
  vm.runInNewContext(read('assets/editorial-gallery-data-loader-v14.20.js'), ctx);

  const data = await ctx.FRAME_ATLAS_EDITORIAL_DATA_READY;
  assert.strictEqual(data.references.length, 412, 'Must resolve all 412 editorial references');
  assert.strictEqual(data.majorCategories.length, 12, 'Must resolve 12 major categories');
  assert.strictEqual(statusEl.hidden, true, 'Status banner must be hidden on success');
});

runTest('5. Home first-entry random start picks across places and stays stable within session', () => {
  const idx = read('index.html');
  assert.ok(idx.includes('let homeFirstEntryRandomized=false;'), 'homeFirstEntryRandomized flag present');
  assert.ok(idx.includes('id="heroShuffleBtn"'), 'heroShuffleBtn present');
  assert.ok(idx.includes("version:'v14.30'"), 'Catalog diagnostic updated to v14.30');

  const m = idx.match(/function heroPlace\(totalRecords\)\{[\s\S]*?\n\}/);
  assert.ok(m, 'heroPlace function found');
  const picks = new Set();
  for (let i = 0; i < 15; i++) {
    const store = {};
    const simCtx = {
      heroSelectionId: '',
      sessionStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } },
      hasDesignatedCover: p => !!p.coverImage,
      coverFor: p => p.coverImage,
      allPlaces: () => []
    };
    vm.runInNewContext(m[0], simCtx);
    const samplePlaces = Array.from({ length: 20 }, (_, idx) => ({ id: 'p-' + idx, coverImage: 'https://ex.com/' + idx + '.jpg', photoHold: idx === 0 }));
    const first = simCtx.heroPlace(samplePlaces);
    assert.notStrictEqual(first.id, 'p-0', 'Must exclude photoHold place');
    const second = simCtx.heroPlace(samplePlaces);
    assert.strictEqual(first.id, second.id, 'Same session re-render must preserve heroSelectionId');
    picks.add(first.id);
  }
  assert.ok(picks.size >= 3, `Expected random distribution across sessions, got ${picks.size} unique`);
});

runTest('6. Studio Graphite & Coral-Amber design system, archive random start & card action bar', () => {
  const idxHtml = read('index.html');
  assert.ok(!idxHtml.includes('archiveRandomStartCard'), 'ARCHIVE RANDOM START banner removed');
  assert.ok(idxHtml.includes("let sortMode='random';"), 'Archive default sortMode is random');
  assert.ok(idxHtml.includes('ensureSessionRandomRanks'), 'Session-stable random sort present');
  assert.ok(!read('assets/r14-smart-features.js').includes('faR14QuickBar'), 'Quick bar removed');
  assert.ok(idxHtml.includes('fa-r14-card-action-bar'), 'Horizontal card action bar present');
  for (const page of ['index.html', 'editorial-reference-gallery.html', 'shoot-case-library.html']) {
    const html = read(page);
    assert.ok(html.includes('assets/r14-design-system.css'), `${page} loads r14-design-system.css`);
    assert.ok(html.includes('frameAtlas3Reference_v5'), `${page} checks frameAtlas3Reference_v5 theme`);
  }
  const css = read('assets/r14-design-system.css');
  assert.ok(css.includes('#0b0e14') && css.includes('#ff7a45') && css.includes('#2dd4bf'), 'Studio Graphite / Coral-Amber / Electric Teal palette applied');
});

runTest('R14 final layout overhaul: 3-line hero, unified stats+explainer panel, visible search prompt, subpage header & 3-col 16:10 card parity', () => {
  const indexHtml = read('index.html');
  assert.ok(indexHtml.includes('<span class="hero-line">좋은 장면은</span><span class="hero-line hero-line-accent">좋은 장소에서</span><span class="hero-line">시작됩니다</span>'), '3-line hero headline present');
  assert.ok(indexHtml.includes('class="fa-r14-stats-panel"'), 'unified stats+explainer panel present');
  assert.ok(indexHtml.includes('<span>대표사진 URL 연결</span>'), 'metric #2 label updated');
  assert.ok(indexHtml.includes('<span class="search-prompt">추가 이미지를 보려면 로고를 클릭하세요</span>'), 'card search prompt text updated');

  const edHtml = read('editorial-reference-gallery.html');
  const scHtml = read('shoot-case-library.html');
  assert.ok(edHtml.includes('class="hero fa-subpage-hero"'), 'editorial uses unified subpage hero');
  assert.ok(scHtml.includes('class="hero fa-subpage-hero"'), 'shoot-case uses unified subpage hero');
  assert.ok(!scHtml.includes('id="fa-r14-shootcase-layout-fix"'), 'conflicting shoot-case inline layout fix removed');

  const scJs = read('assets/shoot-case-library.js');
  assert.ok(scJs.includes('const summaryMedia=inlineMedia.slice(0,1);'), 'shoot-case summary cards show 1 lead photo for card parity');

  const css = read('assets/r14-design-system.css');
  assert.ok(css.includes('.hero-line-accent') && css.includes('#5ec7d3'), '3-line hero accent #5ec7d3 styled');
  assert.ok(css.includes('.fa-r14-stats-panel'), 'stats panel styled');
  assert.ok(!/\.fa-r14-card-action-bar\s+\.search-prompt\s*\{\s*display:\s*none/i.test(css), 'search prompt is visible');
  assert.ok(css.includes('#archiveSection .location-grid') && css.includes('#caseResults .case-summary .media-wrap'), 'unified 3-col 16:10 grid parity rules present');
});

Promise.all(asyncTests);
