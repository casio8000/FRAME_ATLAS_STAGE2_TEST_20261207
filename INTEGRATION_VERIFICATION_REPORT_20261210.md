# FRAME ATLAS v15.25 관리자 모드 및 데이터 품질관리 통합 검증 보고서

- 기준 빌드: `v15.25-adaptive-20261210-integrated` (`builtAt: 2026-12-10T16:15:00+09:00`)
- 기준 소스: `FRAME_ATLAS_v15.25_INTEGRATED_FINAL_20261210_CONSISTENCY_FIXED.zip`
- 게시·배포 상태: **로컬 통합 패키지 생성 완료 (GitHub 커밋·공개 사이트 게시·배포 미수행)**

## 1. 수정 파일 및 핵심 변경 사항
1. `index.html`
   - **P0 백업 게이트 연동 (`showBackupGate`)**: `window.exportBackup(onDone)` 비동기 콜백 완료(`ok === true`) 시에만 `fa3AdminLastBackupAt_v1` 기록 및 관리자 모드 입장 허용, 처리 중 중복 실행 방지, 취소·실패 시 차단 및 안내.
   - **P0 Fail-Closed 관리자 가드 통합**: `savePlaceForm`, `deletePlace`, `patchSaved`, `hideImage`, `dedupe`, `autoLink`, `#clGo`, `#clAuto`, `#clPhotoGo` 등 전체 관리자 쓰기 경로를 `!window.__faAdminGuard || typeof window.__faAdminGuard.requireUnlocked !== 'function' || !window.__faAdminGuard.requireUnlocked(...)`로 통일 (일반 사용자 `saveState()` 경로는 분리 보존).
   - **P0 `faAuditWorkbench` 쓰기 보호 및 순수 함수 분리**: `buildCatalogPatch()`를 상태를 변경하지 않는 `computeCatalogPatch()`로 분리하고 `window.__faFieldAudit.buildCatalogPatch` 전역 노출 제거. `#faAuditForm` 제출, `#faAuditClear`, `undoCatalogPatch`, `applyBatchReview`, `applyCatalogBatch` 초입 및 저장 직전 세션 재확인 적용. 대량 반영 시 `await protectBeforeMutation()` 완료 대기 후 세션 재검증.
   - **P0 감사 로그 신뢰성 개선 (`admin-mode.js`)**: `log()`가 `writeJSON()`의 boolean 결과를 반환하고, `requireUnlocked()` 거부 시 `권한 거부` 기록, `성공`·`실패`·`권한 거부`·`사용자 취소` 4종 구분, 데이터 저장 성공과 감사 로그 저장 실패를 분리 안내.
   - **P1 검증 기록 삭제·복원 보호 (`#faAuditClear`, `undoCatalogPatch`)**: `catalogApplied`/`catalogPatch` 및 `state.edits[id]` 변경분이 남아 있으면 삭제 차단 후 `undoCatalogPatch()` 유도, `valuesEqual()` 안전 검사 유지.
   - **P1 품질진단 개선**: `v14.09`·`v14.20` 잔여 문자열 및 내보내기 파일명을 `APP_BUILD_VERSION`으로 통일, `assets/map-coordinates-637-final.js` 연동 및 정확도 등급 분리(`630`/`4`/`2`/`1`, `national-distribution-v1.js`와 분리), 사진 이용권리 검토 항목 통합(`buildImageAuditInventory`, `buildUnifiedQualitySnapshot`), 이미지 런타임 검사 완료 시 통합 스냅샷 화면 최신화(이력 자동 저장 금지).
   - **P2 운영 편의성**: 주소 검증 상태 8종 안내 및 카탈로그 전용 CSV/JSON 내보내기 추가, 저장소·캐시 진단 역할 분리 명시, Cloudflare 설정/연결 상태 문구 명확화, `DUP`/`AUD`/`PAIRS` 참조 보존.
2. `assets/data-source-config-v15.js`
   - Cloudflare 6단계 상태(`url-unset`, `url-saved-untested`, `test-failed`, `response-ok`, `split-verified`) 구분 및 `fa3CloudflareLastTest_v15` 기반 상태 추적 추가.
3. `assets/editorial-reference-library.js`, `assets/editorial-reference-master.json`, `assets/editorial-reference-runtime-v14.20-r01.json`
   - 에디토리얼 활성 354건의 구조 오류 22건(`frame-atlas-v1330-r-ed-*` 18건, `wkorea-*` 2건 주 세부분류 + 잘못된 `colorTagIds` 2건) 정비 완료 (잔여 오류 `0건`).
4. `editorial-reference-gallery.html`
   - 정적 카드에서 빠져 있던 `frame-atlas-v1330-r-ed-001`, `002` 정적 카드 반영 (`352` → `354`건, `ACTIVE_IDS` 354건과 일치).
5. `DATA_MANIFEST.json`, `DEPLOYMENT_BUILD.json`
   - 32개 데이터 파일 바이트·`SHA-256` 재계산 및 배포 상태 메타데이터 갱신 (`liveSitePublished: false`, `deviceValidationStatus: PENDING`).

## 2. 통합 검증 결과

| 구분 | 검증 항목 | 검증 방식 | 결과 |
| :--- | :--- | :--- | :--- |
| **구문·정적** | `index.html` 인라인 스크립트 24개 및 수정 JS 파일 구문 검사 | Node.js `vm.Script` | **PASS** |
| **구문·정적** | Fail-Closed 가드, `computeCatalogPatch` 분리, 전역 노출 제거, `APP_BUILD_VERSION` 파일명 통일 | 정적 코드 검사 | **PASS** |
| **자동화 시뮬레이션** | `requireUnlocked()` 거부 시 `권한 거부` 감사 로그 기록 | Node.js VM 시뮬레이션 | **PASS** |
| **자동화 시뮬레이션** | `log()`/`__faAdminAuditWrite()` 저장 성공(`true`) 및 재읽기 불일치(`false`) 반환 | Node.js VM 시뮬레이션 | **PASS** |
| **자동화 시뮬레이션** | `data-source-config-v15.js` `url-unset` → `url-saved-untested` 상태 전이 | Node.js VM 시뮬레이션 | **PASS** |
| **데이터 보존** | 637 장소(`places-200.js`, `places-additions.js`), 92 촬영사례, 사진·좌표 원장 바이트 일치 | SHA-256 대조 | **PASS** |
| **데이터 정합성** | 에디토리얼 354건 구조 오류 `0건` 및 정적 갤러리 카드 `354건` 일치 | Python 정합성 검사 | **PASS** |
| **데이터 정합성** | `DATA_MANIFEST.json` 32/32 파일 바이트 및 `SHA-256` 일치 (`23,959,144` bytes) | SHA-256 대조 | **PASS** |
| **실기기 검증** | PC Edge 실제 브라우저 동작 (백업 게이트, 15분 세션 만료, CSV 반영, 품질진단) | 실제 브라우저 테스트 | **NOT TESTED** |
| **실기기 검증** | iPhone Safari 실제 기기 동작 (Web Share API 백업, 모바일 UI, 오프라인/SW) | 실제 기기 테스트 | **NOT TESTED** |

## 3. QA 잔여 결함(P0) 후속 수정 및 회귀 검증 (r2 · 2026-12-10)
- **수정 대상**: `index.html` 내 `tools.js` `draw()` — `#cleanPanel` 휴지통 복원 버튼(`[data-rs]`) 처리 경로(`restoreDeletedPlace(targetId)`)
- **구현 내용**:
  1. 함수 초입 및 `saveState()` 직전 `window.__faAdminGuard.requireUnlocked('휴지통 장소 복원')` Fail-Closed 이중 검사 적용(`__faAdminGuard` 미탑재, 관리자 모드 비활성, 15분 세션 만료, 버튼 직접 `onclick` 호출 모두 차단).
  2. `confirm()` 취소 시 `state.deletedIds`/`localStorage` 무변경 및 `사용자 취소` 감사 로그 기록.
  3. `saveState()` 호출 후 `localStorage` 재읽기(`STORE_KEY`, `parsed.deletedIds.indexOf(id) < 0`) 검증; 실패 시 `state = previous` 롤백 및 `실패` 로그 기록(`성공` 기록 금지).
  4. 4종 감사 로그(`성공`, `실패`, `권한 거부`, `사용자 취소`) 기록 및 데이터 저장 성공 후 감사 로그 저장 실패 시 복원 데이터 유지 + 분리 안내(`"데이터 저장 완료 / 관리자 변경 이력 저장 실패"`).
- **검증 결과**:
  - `restoreDeletedPlace` 10개 필수 시나리오(모듈 미탑재, 비활성, 세션 만료/재확인 만료, 정상 복원, `saveState` 실패 롤백, 재읽기 불일치/손상 JSON 롤백, 감사 로그 저장 실패 분리 안내, 직접 DOM `[data-rs].onclick` 차단, 재읽기 일치, 사용자 취소 및 `tools.js` 전체 쓰기 핸들러 27개 `__faAdminGuard` 검사): **10/10 PASS** (Node.js VM 시뮬레이션 + 정적 검사)
  - 회귀 검증: `index.html` 인라인 스크립트 24개 구문 **PASS**, `DATA_MANIFEST.json` 32/32 SHA-256 **PASS**, 기준 패키지 대비 변경 파일 `index.html`·`DEPLOYMENT_BUILD.json`·`INTEGRATION_VERIFICATION_REPORT_20261210.md` 외 데이터/에디토리얼/촬영사례/좌표/기존 PASS 모듈 100% 무변경 **PASS**
  - 실기기 검증(PC Edge, iPhone Safari): **NOT TESTED**
