'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets', 'image-asset-trust-v14.25.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
function loadApi() {
  const window = {};
  vm.runInNewContext(source, { window, URL, Date, Number, String, Math, Object, Array, Set, Promise, console });
  return window.__faImageAssetTrust;
}

test('image asset key is deterministic for a scope and image URL', () => {
  const api = loadApi();
  const a = api.assetKey('fa3-001', 'https://example.com/a.jpg');
  assert.equal(a, api.assetKey('fa3-001', 'https://example.com/a.jpg'));
  assert.match(a, /^faia-[a-f0-9]{8}-[a-f0-9]{8}$/);
});

test('stable source asset ID keeps its identity if the source URL is refreshed', () => {
  const api = loadApi();
  assert.equal(api.assetKey('fa3-001', 'https://old.example/a.jpg', 'ASSET-001'), api.assetKey('fa3-001', 'https://new.example/a.jpg', 'ASSET-001'));
  assert.notEqual(api.assetKey('fa3-001', 'https://new.example/a.jpg', 'ASSET-001'), api.assetKey('fa3-001', 'https://new.example/a.jpg', 'ASSET-002'));
});

test('image asset key separates different places and URLs without stable IDs', () => {
  const api = loadApi();
  const a = api.assetKey('fa3-001', 'https://example.com/a.jpg');
  assert.notEqual(a, api.assetKey('fa3-002', 'https://example.com/a.jpg'));
  assert.notEqual(a, api.assetKey('fa3-001', 'https://example.com/b.jpg'));
});

test('review normalization uses conservative unknown defaults', () => {
  const api = loadApi();
  const value = api.normalizeReview({});
  assert.equal(value.matchStatus, 'unverified');
  assert.equal(value.rightsStatus, 'unknown');
  assert.equal(value.appDisplayStatus, 'not-checked');
  assert.equal(value.preservationStatus, 'unknown');
  assert.equal(value.g1.status, 'not-tested');
});

test('review normalization rejects unsupported status values without upgrading them', () => {
  const api = loadApi();
  const value = api.normalizeReview({
    matchStatus: 'PASS', imageRole: 'made-up', rightsStatus: 'approved-by-url',
    appDisplayStatus: 'loaded', preservationStatus: 'forever', g1: { status: 'http-200' },
    history: [{ updatedAt: 'today', rightsStatus: 'licensed', g1: { status: 'http-200' } }]
  });
  assert.equal(value.matchStatus, 'unverified');
  assert.equal(value.imageRole, 'unclassified');
  assert.equal(value.rightsStatus, 'unknown');
  assert.equal(value.appDisplayStatus, 'not-checked');
  assert.equal(value.preservationStatus, 'unknown');
  assert.equal(value.g1.status, 'not-tested');
  assert.equal(value.history[0].rightsStatus, 'unknown');
  assert.equal(value.history[0].g1.status, 'not-tested');
});

test('review history retains the previous URL without treating it as the current asset', () => {
  const api = loadApi();
  const history = api.cleanHistory([{updatedAt:'2026-12-04T01:00:00.000Z',url:'https://old.example/photo.jpg',matchStatus:'confirmed'}]);
  assert.equal(history[0].url, 'https://old.example/photo.jpg');
  assert.equal(history[0].matchStatus, 'confirmed');
});

test('a review is counted only after an update timestamp exists', () => {
  const api = loadApi();
  assert.equal(api.hasReview({ matchStatus: 'confirmed' }), false);
  assert.equal(api.hasReview({ updatedAt: '2026-12-04T00:00:00.000Z' }), true);
});

test('image trust review is connected to existing imageReviews personal backup state', () => {
  assert.match(html, /getImageAssetReviews:function\(\)\{try\{return cloneSafe\(state\.imageReviews\|\|\{\}\)/);
  assert.match(html, /saveImageAssetReview:function\(scopeId,assetKeyValue,record\)/);
  assert.match(html, /'imageReviews'/);
  assert.match(html, /\['checklists','shootPlans','edits','imageReviews','fieldChecks','photoUploads'\]/);
});

test('image trust module is loaded and included in the Service Worker release cohort', () => {
  assert.match(html, /<script defer src="assets\/image-asset-trust-v14\.25\.js"><\/script>/);
  assert.ok(sw.includes('"assets/image-asset-trust-v14.25.js"'));
  assert.match(sw, /COHORT=new Set\([^;]*assets\/image-asset-trust-v14\.25\.js/s);
});

test('source bridge includes ShootCase image manifests and on-demand Editorial records', () => {
  assert.ok(html.includes('actualShootImageAssets'));
  assert.ok(html.includes('placeImageAssets'));
  assert.ok(html.includes('FRAME_ATLAS_EDITORIAL_REFERENCES'));
  assert.ok(html.includes('FRAME_ATLAS_SHOOT_LOCATION_REFERENCES'));
  assert.ok(html.includes("scopeId='editorial:'"));
  assert.ok(html.includes("scopeId='locationref:'"));
  assert.ok(html.includes("moods.forEach(function(a,i){addCaseAsset(a,'unclassified'"));
  assert.ok(html.includes("safeHttp(linked.imageUrl||linked.url)===primaryUrl"));
  assert.ok(source.includes('faIatLoadEditorial'));
  assert.match(source, /if\(draft&&draft\.url===asset\.url\)/);
  assert.match(source, /var key=assetKey\(asset\.scopeId,asset\.url,asset\.assetId\),d=\{url:asset\.url\}/);
  assert.match(source, /drafts\[key\]=d/);
  assert.match(source, /원본 URL 변경으로 재검수 필요/);
});

test('review metadata normalizes and retains rights, app, preservation and file evidence', () => {
  const api = loadApi();
  const value = api.normalizeReview({ publisher:'Publisher', acquiredAt:'2026-12-05', rightsHolder:'Owner', rightsScope:'App display', rightsUse:{app:'allowed',commercial:'unknown'}, appEnvironment:'mobile', fileName:'source.jpg', fileFormat:'image/jpeg', fileSize:1234, sha256:'a'.repeat(64), backupStatus:'metadata-only' });
  assert.equal(value.publisher, 'Publisher');
  assert.equal(value.rightsUse.app, 'allowed');
  assert.equal(value.rightsUse.commercial, 'unknown');
  assert.equal(value.appEnvironment, 'mobile');
  assert.equal(value.fileName, 'source.jpg');
  assert.equal(value.sha256, 'a'.repeat(64));
  assert.equal(value.backupStatus, 'metadata-only');
});

test('source-page URL survives normalization and review history with HTTP safety', () => {
  const api = loadApi();
  const pageUrl = 'https://publisher.example/article/42';
  assert.equal(api.normalizeReview({sourcePageUrl:pageUrl}).sourcePageUrl, pageUrl);
  assert.equal(api.normalizeReview({sourcePageUrl:'javascript:alert(1)'}).sourcePageUrl, '');
  assert.equal(api.cleanHistory([{updatedAt:'2026-12-05',sourcePageUrl:pageUrl}])[0].sourcePageUrl, pageUrl);
  assert.match(source, /key:'sourcePageUrl',id:'faIatSourcePage'/);
  assert.match(html, /sourcePageUrl:safeReviewUrl\(record\.sourcePageUrl\|\|''\)/);
  assert.match(html, /sourcePageUrl:safeReviewUrl\(x\.sourcePageUrl\|\|''\)/);
});

test('manifest asset and linked IDs are read-only and source values supply identity on save', () => {
  assert.match(source, /inp\('assetId','faIatAssetId',a\.assetId\|\|r\.assetId,'text',true\)/);
  assert.match(source, /faIatLinkedId',[^;]+,'text',true\)/);
  assert.match(source, /assetId:asset\.assetId\|\|''/);
  assert.match(source, /caseId:asset\.caseId\|\|''/);
});

test('backup status is an explicit Korean choice and preservation labels distinguish metadata from image bytes', () => {
  assert.match(source, /metadata-only','메타데이터만 기록/);
  assert.match(source, /not-backed-up','외부 원본 파일 백업 안 됨/);
  assert.match(source, /confirmed','외부 원본 파일 별도 백업 확인/);
  assert.match(source, /'external-file':'외부 파일 별도 보관 · 앱 복원 미확인/);
  assert.match(source, /원본 바이트는 아래 G6 버튼을 눌렀을 때 IndexedDB에 보관되며/);
});

test('SHA-256 handler clears old hashes, fails closed without Web Crypto and enforces 25 MiB', () => {
  assert.match(source, /set\('faIatSha256',''\)/);
  assert.match(source, /f\.size>25\*1024\*1024/);
  assert.match(source, /!root\.crypto\|\|!root\.crypto\.subtle/);
  assert.match(source, /SHA-256 계산에 실패했습니다/);
});

test('image review save whitelist includes the expanded metadata and G1 error fields', () => {
  for (const field of ['publisher','acquiredAt','rightsHolder','rightsScope','rightsConditions','rightsUse','appEnvironment','appCheckedAt','fileName','filePath','fileFormat','fileSize','sha256','backupStatus','backupCheckedAt','matchEvidence']) assert.ok(html.includes(field), field);
  assert.match(html, /error:String\(g1\.error\|\|''\)/);
});


test('existing image source manifests contain the case and location-reference assets in the expected scope', () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets', 'actual-shoot-cases.js'), 'utf8'), context);
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets', 'shoot-location-references.js'), 'utf8'), context);
  const cases = context.window.FRAME_ATLAS_ACTUAL_SHOOT_CASES;
  const refs = context.window.FRAME_ATLAS_SHOOT_LOCATION_REFERENCES;
  assert.equal(cases.length, 92);
  assert.equal(cases.reduce((n, x) => n + (x.actualShootImageAssets || []).length, 0), 96);
  assert.equal(cases.reduce((n, x) => n + (x.placeImageAssets || []).length, 0), 59);
  assert.equal(refs.length, 179);
  assert.equal(refs.filter(x => !!x.referenceImageUrl).length, 169);
});
