# FRAME ATLAS v14.25 — 제출용 통합 수정 보고서

- 작성일: 2026-12-04 (KST)
- 통합 빌드: `v14.25-20261204-ram-photo-jeju-map-r02`
- Service Worker cache: `fa3-v14-25-20261204-ram-photo-jeju-map-r02`
- 상태: **제출용 파일 생성 완료 · GitHub 게시/배포 미실시**
- 기반 후보: `v14.25-20261203-targeted-images-jeju-r01`

## 1. 통합 범위 (R01 기반)

1. **장소 사진·전국 지도**: 2026-12-03 타깃 이미지 및 제주 지도 수정 후보를 기반으로 유지했습니다. 장소 대표사진 5곳, 참고목록 보완, 전국 지도 표시 범위 조정 내용을 그대로 보존했습니다.
2. **실제촬영사례 이미지 후보 보완**: 별도 CODEX R01C 패치에서 다음 기존 사례 ID의 이미지 관련 필드만 선택 반영했습니다.
   - `b02-twice-like-ooh-ahh-yongma-land`: NOL 출처의 MV 이미지 후보
   - `W2-SC-20261104-AESPA-DIRTY-WORK-MV-009`: 현대제철 공식 미디어룸의 MV 장면 후보 4건 및 별도 장소 참고사진
   - `chrome-r01-kto-armageddon-jeongcheon-underpass`: Harian Disway의 Armageddon MV 이미지 후보. 개별 프레임과 정천 지하보도 내 세부 지점 연결은 미확정
   - `r03-kto-06`: NCT 127 Regular 관련 짱오락실 현재 장소 참고사진. **뮤직비디오 실제 촬영컷으로 표시하지 않음**
   - `W2-SC-20261104-PLUSJUN-002`: Vogue Korea 편집화보 이미지 후보
   - `r03-kto-12`: 인천아시아드주경기장 장소 참고사진 자산 갱신
3. **양양 두 이미지 분리**:
   - 잔교리해변 Reference ID `R03-KTO-4445-07f0e1` → 독립 이미지 자산 `ASSET-R03-KTO-4445-JANGGYORI-01`
   - JAN Beach Reference ID `R03-KTO-4445-ab15c1` → 독립 이미지 자산 `ASSET-R03-KTO-4445-JANBEACH-01`
   - 두 행의 이름·Reference ID·기존 사례 연결(`r03-kto-22`)은 각각 보존했고 URL·출처 페이지·자산 ID를 분리했습니다. `ASSET-r03-kto-22` 공용 ID는 두 행에서 제거했습니다.
4. **iPhone 모바일 레이아웃**: 모바일 최적화 R01 스타일시트를 마지막 CSS로 홈, 실제 촬영사례 아카이브, 에디토리얼 갤러리 페이지에 연결했습니다. Service Worker SHELL/COHORT에도 CSS를 포함하고 cache key를 새 버전으로 변경했습니다.

## 2. 양양 이미지 확인 내용

- 잔교리해변 사진: 이미지 엔드포인트 응답과 743×418 크기를 확인했습니다. 원문: https://triple.guide/attractions/ae8bbe36-01c6-48f2-997a-afbe39348f77
- JAN Beach 사진: 잔비치 방문 원문에서 해당 좌석 사진 전후 설명이 JAN Beach 현장 공간 및 인접 서프스타를 가리키는 것을 확인했고, 이미지 엔드포인트 응답과 3024×4032 크기를 확인했습니다. 원문: https://jeemoone.tistory.com/entry/잔비치-강원도-양양-여행-잔교리-해변-숨은-수제버거-대맛집
- JAN Beach URL은 서명형 CDN 주소이며 현재 주소의 만료값은 **2026-12-31**입니다. GitHub 게시 후 이 날짜 전후로 이미지가 실제 보이는지 재확인하고, 만료되면 원문에서 새 주소를 갱신해야 합니다.
- 두 사진은 모두 장소 참고자료이며 실제 뮤직비디오 촬영컷이나 정확한 촬영 포인트를 증명하지 않습니다.

## 3. 데이터 보존 및 정합성

- 장소 카탈로그: **637개** (169 + 468 파일 분할 유지)
- 장소 참고목록: **179개**, 고유 Reference ID 179개 유지
- 실제촬영사례: **92건**, 고유 ShootCase ID 92개 유지
- 양양 참고목록: 기존 두 Reference ID와 연결된 기존 ShootCase ID 유지, 행 병합·ID 재발급 없음
- 기존 장소 ID와 지도 좌표 파일 `assets/map-coordinates-637-final.js`는 보존했습니다. R02에서 `places-additions.js`의 람스튜디오(`fa3-new-269`) 사진 관련 필드만 갱신했으며, 장소 행 추가·삭제나 Place ID 변경은 없습니다.
- 사용자 개인 프로젝트·메모·즐겨찾기 등 로컬 저장 데이터는 이 웹 게시 패키지의 대상이 아니며, PC/iPhone 간 백업·복원이나 데이터 이관을 시험하지 않았습니다.

## 4. 수행한 정적 검사

- 637 장소, 179 참고목록, 92 촬영사례 및 고유 ID 수 검사
- `shoot-location-references.json`과 JS 런타임 참조목록 간 179개 Reference ID/순서 일치 검사
- 두 양양 사진 URL·source URL·asset ID가 각각 다르고 중복 공용 자산 ID가 남지 않았는지 검사
- 모바일 CSS 파일 존재 및 세 페이지의 마지막 CSS 링크 연결 검사
- Service Worker SHELL 및 COHORT에 모바일 CSS가 포함되는지 검사
- 변경된 JavaScript 데이터 파일의 구문 검사, JSON 파싱 검사, CSS 구문 검사
- Service Worker precache 파일 경로의 존재 검사

세부 결과는 `VALIDATION_REPORT_20261204.json` 및 `SHA256SUMS.txt`에 기록했습니다.

## 5. 미실시 및 게시 전 주의사항

- Windows Edge 실제 앱 시각 검증: **미실시**
- 실제 iPhone Safari 기기 검증: **미실시**
- GitHub 업로드·커밋·Pages 배포: **미실시**
- Cloudflare Workers 배포: **미실시**
- 앱 화면에서 원격 이미지가 모두 정상 렌더링되는지: **미검증**
- 신규·외부 이미지의 복제·재배포·상업적 이용 권리: **미확인**
- 모바일 CSS는 정적 소스/연결 검사는 했지만 실제 화면 크기별 시각 품질은 기기 QA가 필요합니다.

**결론:** 이 파일은 기준본·운영 배포를 덮어쓰지 않는 별도 제출 후보입니다. 파일·ID·정적 무결성 검사는 수행했으나, 실제 Edge/iPhone 렌더링과 GitHub 운영 게시가 완료된 것으로 간주하지 않습니다.


## R02 targeted follow-up — 2026-12-04

### 1. RAM STUDIO representative image
- Place ID `fa3-new-269` and reference ID `R-PL-028` are preserved.
- Replaced the stale `hk-ai.kr/_astro/studio-wide...webp` candidate with the 1280×720 YouTube page thumbnail `https://i.ytimg.com/vi/Kb4isTXzm1M/maxresdefault.jpg`. The source video title and description identify Paju RAM STUDIO and the matching address; the description states that RAM STUDIO supported the music-video production.
- Classified the asset as a **place-reference thumbnail**, explicitly **not** an actual music-video shoot still. Source and image reuse rights are not confirmed. The direct thumbnail endpoint fetch attempt returned no image body (`empty_content`), so endpoint response and display in the app/Edge/iPhone remain unverified.
- Updated the place record, image library, reference list JS/JSON mirror, and RAM-specific fallback source/headline.

### 2. Nationwide map initial viewport / Jeju
- The prior nationwide `fitBounds` used currently visible pins whenever more than one existed. That could exclude Jeju from the initial map extent when the visible exact-address pins did not reach the island, even though Jeju reference coordinates exist in the national distribution data.
- Nationwide framing now unions all valid national catalog coordinates with the currently visible pins, so the Jeju regional reference coordinates are included in the initial extent.
- The map minimum zoom-out was changed from 6.2 to 5.5; the nationwide fit cap is 6.6. The +/- zoom controls remain enabled.
- Place data, coordinate ledger, and region counts are not modified.

### R02 verification boundaries
- Source/schema, record counts, JavaScript syntax, and static map-bound composition are checked in `VALIDATION_REPORT_20261204_R02.json`.
- No live Edge/Kakao visual verification or physical iPhone Safari verification was performed. The change is prepared for review and is not published to GitHub Pages or Cloudflare.


## R03 targeted correction — home reference count (2026-12-04)

### Confirmed live discrepancy
- The open Stage24-A deployment reported build `v14.25-20261204-ram-photo-jeju-map-r02` and cache `fa3-v14-25-20261204-ram-photo-jeju-map-r02`.
- Its home link displayed `촬영 사례 92건 · 장소 참고 0건`.
- The separate archive page states that the location-reference list contains 179 records. The R02 JSON metadata also says `totalRecords: 179`, and the loaded `FRAME_ATLAS_SHOOT_LOCATION_REFERENCES` array contains 179 rows.

### Root cause and correction
- `index.html` attempted to read `window.FRAME_ATLAS_SHOOT_LOCATION_REFERENCE_META.totalRecords`, but the main page does not load or define that metadata object. It does load `assets/shoot-location-references.js`, which defines the 179-row array.
- R03 adds `homeShootLocationReferenceCount()`: it uses the loaded reference-array length as the source of truth and only falls back to metadata if the array is unavailable.
- The home link now derives the location-reference count from that helper. No reference rows or IDs were changed.

### Scope and status
- This is a one-defect display correction only. Place data, reference data, ShootCase data, map coordinates, personal-data storage, and all image assets are unchanged from R02.
- Build: `v14.25-20261204-r03-home-reference-count-fix`; Service Worker cache: `fa3-v14-25-20261204-r03-home-reference-count-fix`.
- Static verification is recorded in `VALIDATION_REPORT_20261204_R03.json`.
- The R03 package is a separate review candidate. No GitHub push, Pages deployment, Cloudflare deployment, live Edge retest, or physical iPhone Safari test was performed.
- Open items remain: RAM STUDIO thumbnail endpoint/app rendering is unverified; Jeju first-frame visual display is not yet confirmed in a real browser; full functional completeness and PC/iPhone personal-data backup/restore audit remain pending.
