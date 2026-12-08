# FRAME ATLAS stage24-a 대관료 갱신 패치 적용 보고서

1. **사용한 기준본**: Google Drive `GitHub 게시/httpscasio8000.github.ioframe-atlas-stage24-a/FRAME_ATLAS_v15.25_FINAL_INTEGRATED_20261208-A.zip` (샌드박스 외부 인터넷 차단으로 GitHub `main` 최신 커밋 SHA 직접 조회 불가하여 사용자 승인 하에 적용)
2. **패치 무결성 검증**: `assets/rental-personal-refresh-v1.js` SHA-256 = `30d61a3c03a9fa24fbc24d473c69fe5bebe5f19e66238a637b8382b01df0d768` (`SHA256SUMS.txt` 일치)
3. **수정 및 추가 파일**:
   - `assets/rental-personal-refresh-v1.js` (신규 추가, `10292` B)
   - `index.html` (`</body>` 직전 패치 스크립트 1회 연결, `window.__FRAME_ATLAS_CACHE_KEY__` 및 `<meta name="fa-cache-key">`를 `fa3-v15-25-adaptive-address-20261208-rental-r01`로 통일)
   - `sw.js` (`V`를 `fa3-v15-25-adaptive-address-20261208-rental-r01`로 통일, `SHELL` 및 `COHORT`에 `assets/rental-personal-refresh-v1.js` 추가)
   - `DEPLOYMENT_BUILD.json` (`cacheKey`, `serviceWorkerCacheKey` 동기화)
   - `MANIFEST_SHA256.json` (총 `113`개 파일 기준 재생성)
4. **검증 요약**:
   - 통과: `node --check` 구문 검사(`sw.js`, `assets/rental-personal-refresh-v1.js`, `index.html` 인라인 스크립트 22개), `sw.js` `SHELL` 94개 리소스 실존 확인, 캐시 키 3곳 일치 확인, Node.js 기반 대관료 10개 시나리오 시뮬레이션(빈 금액 차단, 문의 견적 저장, HTTP/HTTPS URL 검증, 이력 10건 초과 누적, 중복 이력 방지, 저장/초기화 실패 복원, 재로드 복원)
   - 미실시: 실제 Chromium/Edge/iPhone 브라우저 렌더링, Service Worker 런타임 설치·오프라인 캐시 테스트 (샌드박스 네트워크/브라우저 제한)
