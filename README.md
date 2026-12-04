# FRAME ATLAS 3.0 — GitHub Pages 교체 패키지

이 패키지는 사용자가 제공한 `APP_COMPLETENESS_DEV_20261201` 작업본에서 웹앱 게시에 필요한 파일만 추려 만든 단일 교체 후보입니다.

- 앱 빌드 표기: `v14.25-20261203-targeted-images-jeju-r01`
- 서비스워커 캐시: `fa3-v14-25-20261203-targeted-images-jeju-r01`
- 게시 대상: 기존 GitHub Pages 저장소의 웹 루트
- 서버 설치나 npm 패키지 설치는 필요하지 않은 정적 웹앱입니다.

## 교체 절차

1. 기존 GitHub 저장소를 별도 백업합니다.
2. ZIP의 최상위 파일과 `assets/`, `icons/` 폴더를 저장소 웹 루트에 반영합니다.
3. GitHub Pages가 저장소 루트(또는 기존 설정된 폴더)를 게시하도록 기존 설정을 유지합니다.
4. 게시 후 Edge에서 강력 새로고침하고 앱 빌드 표기와 주요 기능을 확인합니다.

이 ZIP은 게시 준비물입니다. GitHub 저장소에 업로드하거나 Pages를 실제 배포한 결과물은 아닙니다.


## 2026-12-03 targeted image/map repair

See `REPAIR_SCOPE_REPORT_20261203.md` for the exact scope, provenance notes, preservation checks, and verification limits. This package is prepared for manual review and has not been deployed to GitHub Pages.
