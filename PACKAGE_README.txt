FRAME ATLAS v15.25 — INTEGRATED BUILD
생성일: 2026-12-10
배포 패키지: FRAME_ATLAS_v15.25_INTEGRATED_FINAL_20261210.zip
기준본: FRAME_ATLAS_v15.25_STAGE24B_VERIFIED_20261210.zip (및 v14.09 공식 데이터 보존)
빌드 ID: v15.25-adaptive-20261210-integrated
서비스 워커 캐시 키: fa3-v15-25-adaptive-address-20261210-integrated
패키지 성격: 로컬 통합 안정화 작업본 (GitHub 및 Cloudflare 미배포)

반영 사항 (v15.25 통합본)
1. Stage24-B 촬영 프로젝트 기능 보존
- 프로젝트별 자동 임시저장(IndexedDB + localStorage 폴백), 초안 복구/폐기, 모바일 빠른 진입, 637개 장소 검색, 맞춤 템플릿 백업/복원을 그대로 유지합니다.

2. Stage24-A 더보기 메뉴 7+6 재구성 및 전체 앱 통합 안정화
- 더보기 메뉴 일반 7개·관리자 6개 구조 및 대관료 재확인 배지·저장 공간 안내를 유지합니다.
- index.html 내 구버전 #personalDataPanel 링크를 #safetyPanel로 수정하고, 홈 현황 스트립 다크모드/모바일 대응 및 내 저장 목록 실시간 검색 필터(#savedFilterInput)를 추가했습니다.
- index.html, shoot-case-library.html, editorial-reference-gallery.html, sw.js, DEPLOYMENT_BUILD.json, DATA_MANIFEST.json의 빌드 ID 및 캐시 키를 일치시켰습니다.

3. 설치 스크립트(INSTALL_AND_VERIFY.ps1) 동적 무결성 검증 전환
- 구버전 하드코딩 해시를 제거하고 MANIFEST_SHA256.json 기준으로 전체 123개 대상 파일을 설치 전 사전 검증·백업·복사 후 재검증하도록 개편했습니다.

보존 및 검증 현황
- 장소 637곳(기존 ID 유지), 촬영 사례 92건, 에디토리얼 412건(활성 352건), 개인 저장 데이터 구조(STORE_KEY, IndexedDB)는 변경하지 않았습니다.
- 정적 검증(JS 구문, 인라인 스크립트, HTML 태그 균형, SW 리소스 존재, MANIFEST_SHA256.json 100% 해시 일치)을 통과했습니다.
- 실제 PC Microsoft Edge 및 iPhone Safari 브라우저 동작·오프라인 전환 검증은 미검증 상태이며, DEVICE_TEST_GUIDE.txt 절차에 따라 실기기 확인이 필요합니다.
