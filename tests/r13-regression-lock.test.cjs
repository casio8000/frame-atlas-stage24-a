const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('R13 creator credit is force-visible and original intro action remains singular',()=>{
 const html=read('index.html');
 assert.match(html,/FRAME ATLAS 3\.0 · Co-created by 지혜의 쉼터 · © 2026/);
 assert.match(html,/#introScreen \.fa-r10-intro-footer\{display:flex!important;visibility:visible!important;opacity:1!important/);
 assert.match(html,/#introScreen \.fa-r10-intro-footer span\{display:block!important;visibility:visible!important;opacity:1!important/);
 assert.equal((html.match(/id="inStart" class="fa-r10-intro-start"/g)||[]).length,1);
 assert.match(html,/id="inStart" class="fa-r10-intro-start"[^>]*>장소 탐색 시작하기/);
});
test('R13 home first entry resets the cached hero and selects through random heroPlace',()=>{
 const html=read('index.html');
 assert.match(html,/let homeFirstEntryRandomized=false/);
 assert.match(html,/if\(!homeFirstEntryRandomized\)\{heroSelectionId='';try\{sessionStorage\.removeItem\('fa3_home_random_place_r09'\)/);
 assert.match(html,/function heroPlace\(totalRecords\)[\s\S]*Math\.random\(\)/);
});
test('R13 home retains four actions, restores two equal content panels and keeps metrics/explainer intact',()=>{
 const html=read('index.html');
 const start=html.indexOf('function renderHome('); const end=html.indexOf('function submitPlaceSearch',start);
 const home=html.slice(start,end);
 assert.equal((home.match(/class="fa-r12-action-card/g)||[]).length,4);
 assert.match(home,/class="fa-r13-home-content-pair"/);
 assert.match(home,/id="recentSectionHost"/);
 assert.match(home,/id="recentFavoritesSection"/);
 assert.match(home,/class="fa-r12-home-explainer"/);
 assert.equal((home.match(/class="fa-r12-metric"/g)||[]).length,4);
 assert.match(html,/\.fa-r13-home-content-pair[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});
test('R13 card detail and add/compare actions are horizontal and scoped to card action area',()=>{
 const html=read('index.html');
 assert.match(html,/class="card-open" data-open=/);
 assert.match(html,/class="card-compare-btn[^\"]*" data-compare=/);
 assert.match(html,/\.location-card \.card-open-side\{display:flex!important;flex-direction:row!important/);
 assert.match(html,/\.location-card \.card-open-side \.card-open,\.location-card \.card-open-side \.card-compare-btn/);
});
test('R13 cache/build markers agree across app pages, worker, manifest and report',()=>{
 const build='v14.30-20261206-r14-comprehensive-redesign'; const cache='fa3-v14-30-20261206-r14-comprehensive-redesign';
 for(const f of ['index.html','shoot-case-library.html','editorial-reference-gallery.html','sw.js']) assert.ok(read(f).includes(build)||read(f).includes(cache),f);
 assert.equal(JSON.parse(read('manifest.webmanifest')).version,'14.30');
 assert.equal(JSON.parse(read('DEPLOYMENT_BUILD.json')).build,build);
});
