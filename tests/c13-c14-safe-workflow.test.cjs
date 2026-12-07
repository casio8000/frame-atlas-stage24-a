const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../assets/c13-c14-safe-workflow-v1.js'), 'utf8');
function createApi(){
  const context={
    window:{
      FRAME_ATLAS_DATA:{places:[{id:'P-1',name:'장소1',region:'서울'}]},
      FRAME_ATLAS_ADDITIONS:[{id:'P-2',name:'장소2'}],
      FRAME_ATLAS_ACTUAL_SHOOT_CASES:[{id:'SC-1',title:'촬영 사례1'}],
      FRAME_ATLAS_SHOOT_LOCATION_REFERENCES:[{refId:'R-1',name:'참고 장소1'}],
      __FRAME_ATLAS_BUILD__:'test-build'
    },
    URL, Date, JSON, String, Object, Array, Number, Math, Set, Map, console,
    module:{exports:{}}
  };
  context.globalThis=context.window;
  vm.runInNewContext(source,context,{filename:'c13-c14-safe-workflow-v1.js'});
  return context.module.exports;
}
test('C-13 validates stable ID, allowlisted field, evidence URL and reason',()=>{
 const api=createApi();
 const good=api.validateC13({entityType:'place',entityId:'P-1',field:'name',proposedValue:'변경명',sourceUrl:'https://example.com/evidence',reason:'공식 출처 확인'});
 assert.equal(good.valid,true);assert.equal(good.record.beforeValue,'장소1');
 assert.equal(api.validateC13({entityType:'place',entityId:'P-unknown',field:'name',proposedValue:'x',sourceUrl:'https://example.com',reason:'근거'}).valid,false);
 assert.equal(api.validateC13({entityType:'place',entityId:'P-1',field:'id',proposedValue:'P-9',sourceUrl:'https://example.com',reason:'근거'}).valid,false);
});
test('C-14 allows Place candidate only for A and preserves B-E as disconnected states',()=>{
 const api=createApi();
 assert.equal(api.validateC14({caseId:'SC-1',classification:'A',placeId:'P-2',evidenceUrl:'https://example.com/proof',reason:'공식 위치 증거'}).valid,true);
 assert.equal(api.validateC14({caseId:'SC-1',classification:'A',placeId:'P-2',evidenceUrl:'',reason:'위치 증거'}).valid,false);
 assert.equal(api.validateC14({caseId:'SC-1',classification:'B',placeId:'P-2',reason:'비공개 촬영지'}).valid,false);
 assert.equal(api.validateC14({caseId:'SC-1',classification:'C',reason:'실제 촬영이나 장소 미상'}).valid,true);
});
test('C-13/C-14 export is proposal-only and does not change source records',()=>{
 const api=createApi();
 const r=api.validateC13({entityType:'place',entityId:'P-1',field:'region',proposedValue:'부산',sourceUrl:'https://example.com',reason:'공식 근거'});
 const s=api.getSnapshot();
 assert.equal(s.proposalOnly,true);assert.equal(s.applicationPolicy.includes('No automatic application'),true);
 assert.equal(r.target.region,'서울');assert.equal(s.counts.c13,0);
});
