const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const recovery = fs.readFileSync(path.join(root, 'SOURCE_REPORT_RECOVERY_REGISTER_20261204.md'), 'utf8');
const expected = [
  ['reports/editorial/FRAME_ATLAS_v12.93_EDITORIAL_VISUAL_MATCH_REPORT.md','d9cb4aa4357c4b7c8e87fd427b8d303881c5c0e399e23193349b744ab4bc3bea'],
  ['reports/editorial/FRAME_ATLAS_v12.93_LOW_COVERAGE_VISUAL_MATCH_CANDIDATES.csv','9cfdc3f64645a900bd8aeb814d1590aa0dba91d12fdd09941dccca91df7197cc'],
  ['reports/v13_08/FRAME_ATLAS_v13.08_EVIDENCE_AUDIT.md','97315ea54c1fb849ac783cae75d5484fd8eea25c48d1d59a951fe789923d7476'],
  ['reports/v13_08/FRAME_ATLAS_v13.08_EVIDENCE_AUDIT_SUMMARY.json','3da81e4155ff8c2c4cf7239d4a9428d2440b99bbf8c46ca13d331a9710b1d18e'],
  ['reports/v13_08/FRAME_ATLAS_v13.08_EVIDENCE_REVIEW_328.csv','a73954c0d4f43bd4931e7430ac8fc4284c2b79c80d7fe77141d1d0b5cc43ee50'],
  ['reports/v13_08/FRAME_ATLAS_v13.08_MAP_QUERY_REPAIR.csv','38464da3ed7f0df8cf0dd12ec2336835f36c432024fa9f55450f1de0cf5cfcad'],
  ['reports/v13_08/FRAME_ATLAS_v13.08_SOURCE_CHANGELOG.csv','d934c4603c8569b3cb2c2261500dfa3454439fe83e7e05821e23fbe4812be12e']
];
test('all seven unavailable historical reports are retained as disabled notices, not active dead links', () => {
  for (const [file,sha] of expected) {
    assert.ok(html.includes(`data-source-report-path=\"${file}\"`), `missing disabled marker for ${file}`);
    assert.ok(html.includes(`data-source-report-sha256=\"${sha}\"`), `missing sha for ${file}`);
    assert.ok(!html.includes(`href=\"${file}\"`), `dead href remains active for ${file}`);
    assert.ok(recovery.includes(`\`${file}\``), `recovery register omits ${file}`);
    assert.ok(recovery.includes(`\`${sha}\``), `recovery register omits checksum for ${file}`);
  }
});
test('historical report content is not fabricated', () => {
  assert.match(recovery, /actual contents have not been reconstructed/i);
  assert.match(recovery, /Do not\*\* fill these paths with generated summaries/i);
});
