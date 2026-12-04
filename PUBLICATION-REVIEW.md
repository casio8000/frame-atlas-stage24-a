# FRAME ATLAS 공개 교체 패키지 검토 기록

작성일: 2026-12-03 (KST)

## 기준 파일과 구분

- 사용자가 지정한 기준 작업본: `APP_COMPLETENESS_DEV_20261201.zip`
- 원본 ZIP 크기: 10,010,839 bytes
- 원본 ZIP SHA-256: `600129632039CC49F8F35599C7D8EDC18BD4079DDE7228264036A01BA543A48F`
- 원본 ZIP 검사: CRC PASS, 221 ZIP 항목(파일 199개, 디렉터리 22개)
- 앱 빌드 표기: `v14.25-20261203-targeted-images-jeju-r01`

`APP_COMPLETENESS_DEV_20261201`은 작업 폴더명입니다. 내부 루트 `index.html`에는 2026-12-02의 `card-return-02` 빌드 표기가 들어 있습니다. 따라서 이 패키지는 폴더명을 근거로 순수 12월 1일 코드 스냅샷이라고 부르지 않습니다. 별도 보관된 `index-restore-20261201.html`은 2026-11-30 QA7 빌드 표기이며, 단독 HTML 파일이므로 연결된 나머지 앱 파일과 함께 완전한 12월 1일 릴리스라고 간주해 교체하지 않았습니다.

## 왜 기존 github-public-candidate 파생본을 기준으로 사용하지 않았는가

별도 `github-public-candidate.zip`은 이 작업본과 공통 경로 73개 중 7개 파일의 내용이 다르고, 작업본에 없는 `assets/photo-cover-repairs-stage24-20261202.js` 등을 추가한 별도 파생본입니다. 이번 결과는 그 파생본의 파일 바이트를 사용하지 않고 지정 작업본에서 다시 구성했습니다.

## 패키지 구성

- 앱 및 런타임 파일: 73개
- 추가 문서·빌드 식별·무결성 파일: 6개 (`README.md`, `PUBLICATION-REVIEW.md`, `DEPLOYMENT_BUILD.json`, `.gitignore`, `PUBLIC-MANIFEST.json`, `SHA256SUMS.txt`)
- 총 패키지 파일: 79개
- 제외: `edge-profile/`, `results/`, `results/checkpoints/`, 테스트 중간 산출물, `.pre-*` 복구 파일, 로컬 서버/런처, 전체 개발 인벤토리
- `allplaces.json` 및 개발용 스크립트는 현재 앱의 고정 실행 참조/서비스워커 셸 파일 목록에 포함되지 않아 배포본에서 제외했습니다.
- `local-migration/seed-backup.js`는 기존 코드에서 선택적 로컬 마이그레이션 리소스로 처리되며 이 패키지에도 포함하지 않습니다.
- `index.html`의 관리용 품질/근거 화면에는 과거 `reports/editorial/` 및 `reports/v13_08/` 파일 7개로 연결되는 링크가 있으나, 해당 파일 바이트는 제공된 작업 ZIP에서 발견되지 않았습니다. 앱 시작·서비스워커 precache 의존성은 아니지만 해당 관리 링크를 누르면 404가 날 수 있습니다. 링크는 임의로 삭제하거나 가짜 보고서로 대체하지 않았습니다.

## 공개 사본에서 처리한 개인정보

- 개인 휴대전화: 고유 18개 / 데이터 내 28회 비공개 처리
- 개인 제공자 이메일(Naver/Gmail/Hanmail): 고유 5개 / 총 6회 비공개 처리
- 전화번호 또는 개인 메일만 담은 연락처 필드는 빈 값으로 처리해 잘못된 전화 링크를 방지했습니다.
- 기관·기업 대표 문의 이메일 7개와 공개 대표 유선번호는 유지했습니다.
- URL에 포함된 숫자 경로/쿼리는 전화번호로 오인해 수정하지 않았습니다.
- 장소명·주소·좌표·Place ID·ShootCase ID·촬영사례·이미지 URL과 출처 데이터는 의도적으로 변경하지 않았습니다.
- PC/브라우저의 개인 프로젝트·메모·즐겨찾기·체크리스트·로컬 저장 데이터는 원본 ZIP에 포함되지 않았으며 이 패키지에도 포함하지 않았습니다.

## 패키지 정합성 조치

- 기존 앱 빌드 표기 `v14.25-20261203-targeted-images-jeju-r01`는 유지했습니다.
- `index.html`의 cache key 및 `sw.js`의 버전 키를 `fa3-v14-25-20261203-targeted-images-jeju-r01`로 함께 갱신했습니다. 원본 캐시 키는 2026-11-30 QA7 값으로 남아 있어, 기존 GitHub Pages의 캐시가 새 파일을 계속 제공하지 않는 상황을 막기 위한 패키지 수준 조치입니다.
- `DEPLOYMENT_BUILD.json`의 programBuildId/cacheKey/buildDate/status를 앱 빌드 표기와 맞췄습니다.
- Service Worker precache: `./` 항목을 포함한 65개 항목(명시적 파일 경로 64개), 실제 파일 누락 0개.
- 자동 회귀 테스트(원본 작업본에서 실행): 17/17 PASS.
- 개인 연락처 재검사: 비공개 대상 잔여 0건.

## 공개 전 남은 확인

- GitHub 저장소/브랜치/Pages 게시 폴더 설정은 이번 패키징에서 원격 조회하지 않았습니다. 실제 업로드·커밋·배포는 미실시입니다.
- GitHub Pages 게시 후 Edge에서 진입·검색·장소 상세·촬영사례 상세·복귀·지도 표시를 확인해야 합니다. 이번에 PC Edge 실화면 또는 iPhone 실기기를 시험하지 않았습니다.
- Kakao 지도 브라우저 키는 공개 브라우저용 키로 포함되어 있으며, 실제 GitHub Pages 도메인이 Kakao Developers 허용 도메인에 등록되어 있어야 합니다.
- 프로젝트 전체 라이선스는 확정되지 않았습니다. 일부 외부 이미지의 재사용 권리도 미확인입니다. 이미지 출처 URL 기록은 재사용 허가를 의미하지 않습니다.

## 최종 판정

**파일 구성·매니페스트·개인정보 정리·자동 회귀검사는 패키지 내부 기준 PASS. 실제 GitHub 업로드/Pages 배포와 Edge/iPhone 실화면 검증은 NOT RUN.**


## 2026-12-03 targeted image and nationwide-map repair

A limited repair was applied to five catalog representative-image rows, nine location-reference rows, the QA7 suppression rule affecting three reference rows, and nationwide map bounds. See `REPAIR_SCOPE_REPORT_20261203.md`. The app has not been run in Edge/iPhone and the package has not been deployed. Remote image HTTP responses and browser rendering remain unverified; no image reuse rights are inferred.


## 2026-12-04 integrated submission candidate

- Integrated build: `v14.25-20261204-submission-r01`; Service Worker cache `fa3-v14-25-20261204-submission-r01`.
- Added iPhone responsive CSS as the last stylesheet on the three primary content pages and to the Service Worker shell/cohort.
- Merged only selected R01C image-recovery fields into existing ShootCase IDs; no new ShootCase IDs were created.
- Split Yangyang Janggyori Beach and JAN Beach into different URLs, source pages and image asset IDs while retaining both reference IDs and their existing case relation.
- Static ID/inventory, syntax, Service Worker path, and data-byte preservation checks are recorded in `VALIDATION_REPORT_20261204.json`.
- Actual Windows Edge/iPhone Safari rendering, GitHub upload/Pages deployment, Cloudflare deployment, and remote-image app rendering remain NOT RUN. External image reuse rights remain unconfirmed.


## 2026-12-04 R02 follow-up — latest candidate

- Current integrated build: `v14.25-20261204-ram-photo-jeju-map-r02`; Service Worker cache: `fa3-v14-25-20261204-ram-photo-jeju-map-r02`. This supersedes the R01 candidate identifiers above; R01 history is retained as a record.
- RAM STUDIO (`fa3-new-269` / `R-PL-028`) now points to a YouTube Open Graph thumbnail from a place-promotional video whose title/description identify the Paju studio and street address. The asset is classified only as a place-reference thumbnail, **not** an actual MV still. The image endpoint response/app render and reuse rights are unverified.
- Nationwide initial bounds are the union of all valid national distribution catalog coordinates and currently visible pins (637 catalog records; 25 Jeju region records). Minimum zoom-out is 5.5; nationwide fit cap is 6.6; existing bottom-right +/- controls remain. Coordinate ledger and location IDs are unchanged.
- Static checks are recorded in `VALIDATION_REPORT_20261204_R02.json`. Edge/iPhone visual checks, GitHub Pages deployment and Cloudflare deployment remain NOT RUN.


## 2026-12-04 R03 — home location-reference count correction

- Current observed Stage24-A/R02 home shortcut displayed 92 actual cases and 0 location references.
- The archive page and the reference JSON/JS source contain 179 location-reference records.
- Root cause: the home page read a metadata global not loaded by `index.html`, even though the 179-row reference array was loaded.
- R03 reads the actual array length first and uses metadata only as a fallback.
- Candidate build: `v14.25-20261204-r03-home-reference-count-fix`; Service Worker cache: `fa3-v14-25-20261204-r03-home-reference-count-fix`.
- This is a local package correction only. Do not treat it as published or visually verified until a browser opens the R03 build.
- Next priority: run the functional completeness audit against the R03 candidate (home, catalog/search/filter, map, detail, favorites, projects, ShootCase archive, Editorial, Rental, More, and backup/restore). Then prioritize mobile UI improvements and PC/iPhone backup-restore validation. Keep v14.09 as the official baseline and preserve existing user data.
- Open issues: RAM STUDIO actual endpoint/rendering, Jeju real-browser first-frame verification, and the cross-device backup/restore test remain outstanding.
