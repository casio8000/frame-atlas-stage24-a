FRAME ATLAS v15.25 — ADAPTIVE SEARCH & INTEGRATED BUILD
생성일: 2026-12-08
기준본: FRAME ATLAS v15.24 FINAL
빌드 ID: v15.25-adaptive-20261208 (UI: v15.25-adaptive-20261208-ui4)
서비스 워커 캐시 키: fa3-v15-25-adaptive-20261208-sw2
패키지 성격: 로컬 통합 개선 작업본 (GitHub 미배포)

반영 사항 (v15.25)
1. 이미지 기반 6축 적응형 검색 및 결과 헤더 개선 (ui4)
- 전체 637곳 카탈로그와 이미지 분석 참고 후보(228곳)를 구분해 결과 헤더에 표시합니다.
- 6개 적응형 분류 축(구도·원근, 빛·그림자, 색감·분위기, 장소 유형·공간 구조, 건축 재료·표면 질감, 촬영 목적 및 환경)에서 필수·핵심·보조·제외 필터 및 조건 완화 제안을 제공합니다.
- 검색 결과 전용 더 보기(12 → 24 → 36 → 48 → 56) 및 필터 초기화 시 참고 후보 복원을 지원합니다.

2. 1차 통합 개선 (서비스 워커 및 버전 표기 정리)
- sw.js SHELL 프리캐시 목록에 누락되어 있던 3개 리소스(assets/app-shell.css, assets/address-coordinate-overrides-stage23-r09-5.js, assets/address-coordinate-queue-stage23-r09-6.js)를 추가하고 캐시 버전을 fa3-v15-25-adaptive-20261208-sw2로 갱신했습니다.
- 기존 skipWaiting(), clients.claim(), COHORT network-first 및 오프라인 폴백 구조를 유지합니다.
- shoot-case-library.html, editorial-reference-gallery.html, PACKAGE_README.txt의 사용자 노출 빌드/버전 표기를 v15.25 기준으로 정리했습니다.

보존 및 검증
- 공식 v15.24 FINAL 기준본, 637개 장소 데이터, 고유 ID, 이미지 자산/URL, 지도 좌표, 개인 저장 데이터 구조는 변경하지 않았습니다.
- 정적 검증(Node.js 구문 검사, SHELL/COHORT 실파일 대조, 참조 경로 검사, SHA-256 무결성 검사)을 통과했습니다.
- 실제 PC Edge 및 iPhone Safari 브라우저 동작·오프라인 전환 검증은 별도 실기기 확인이 필요합니다.

[이전 누적 이력 참고 (v15.12 ~ v15.15 R09~R12)]
- v15.12 R09: 인트로 세션 키 분리, 최근 추가/저장 장소 6개 단위 가로형 카드, 에디토리얼/촬영사례 레이아웃 정리.
- v15.13~R12: 지도 0.25 레벨 연속 확대, 카드 우측 상단 저장 하트, 우측 하단 맨 위로(↑)/이전 화면(←) 세로 스택 통일.
