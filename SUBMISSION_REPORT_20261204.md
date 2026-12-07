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


## Static functional completeness check

Source presence was confirmed for home/catalog/search/filter, detail/back, map + Leaflet/Kakao adapters, favorites/compare, projects, ShootCase and location-reference archives, editorial gallery, rental and production-spec filters, More and quality audit, and the JSON backup/restore safety flows. This is not proof that every interaction works in a browser.

The existing backup system uses manual per-device JSON transfer; PC/iPhone changes do not auto-sync. Its internal backup/pre-update build markers still use the prior QA7 identifier even though the visible app build is R02/R03. Preserve that legacy compatibility until backup and restore round-trip tests prove a safe migration.

The map data has 637 valid national coordinates, including 25 Jeju rows, and source code fits the initial nationwide bounds to all normalized catalog coordinates. Real Edge map rendering and Jeju visibility remain unverified. RAM STUDIO image loading also remains unverified.


## R04 follow-up — personal-data backup build alignment

The user-published Stage24-A R03 build was independently identified from GitHub Pages metadata. A read-only source audit then found that the app build marker and personal backup / pre-update snapshot / runtime diagnostics identities were not aligned. R04 is a separate candidate that corrects those labels and preserves old backup compatibility.

- Unified app marker, pre-update snapshot identifier, JSON backup payload build, inline diagnostics, external `runtime-audit.js`, and Service Worker cache key to `v14.25-20261204-r04-backup-build-alignment`.
- Preserved R03, R02, R01, QA7-era backups, known v14.20 backup formats, and tagged 3.0-v14.09–v14.25 backup compatibility.
- Existing QA7 pre-update snapshots remain readable through the legacy download route; they are not removed. Legacy v2 partial backups remain merge-only.
- Synthetic test verified 15 personal-data fields through JSON encode/decode and SHA-256 validation; tampered content was rejected. Fourteen backup build acceptance/rejection cases were checked.
- 20 inline JavaScript blocks, 46 external JavaScript files, 7 CSS files, and all 66 service-worker shell paths passed static checks.
- Core catalog, map coordinate, ShootCase, reference-list, and image-library files are byte-identical to the R03 parent. Inventory remains 637 places, 92 cases, 179 references.

R04 has not been published. No personal browser storage, localStorage, IndexedDB, or user backup file was accessed. Windows Edge interaction, physical iPhone Safari, and personal-data restore testing remain NOT RUN.


## R05 integrated pre-submission correction — 2026-12-04

R05 was created after a broader review of the R04 candidate exposed additional omissions that had not been covered by its earlier, narrower validation:

1. The main app build was R04 while the ShootCase archive's active review marker still read R03; the Editorial gallery had no matching build/cache metadata. All three served pages now declare the same R05 build, cache and review marker.
2. R04's auto-snapshot download route checked only the current R04 and the QA7-era key. Although the restore converter accepted several legacy build versions, the download route could not discover all of those backups. R05 now scans all keys using the existing pre-update snapshot prefix, validates each wrapper and converted payload with the real restore converter, prefers R05, and otherwise selects the newest valid compatible snapshot. This discovery is read-only; existing snapshot entries are not overwritten or deleted.
3. The R04 validator hardcoded catalog/case counts in its report and checked only the main HTML build marker. R05 dynamically executes the shipped source data to derive IDs, counts, coordinate validity and relation integrity, and checks build/cache metadata on all three served pages.

### R05 source validation results

- Place catalog 637/637 unique; ShootCase 92/92 unique; location references 179/179 unique.
- 637 coordinate rows, 0 invalid/foreign coordinate rows; 25 Jeju catalog places.
- 33 linked case relations, 0 unresolved case IDs; 0 ShootCase rows reference an unknown Place ID.
- 24 inline JavaScript blocks, 46 external JavaScript files and 7 CSS files pass syntax/parse checks.
- 66 Service Worker shell entries exist; all 20 cohort entries are in the shell.
- Backup compatibility tests: 15 build cases; 15 synthetic personal-data fields round-trip; SHA-256 tampering rejected; legacy v2 backup remains merge-only.
- Snapshot tests confirm current-build preference, newest-compatible fallback, corrupt/future/invalid entries skipped, and no storage mutation.
- Six protected data files (catalog base/additions, map coordinates, actual ShootCases, location references and image library) are byte-identical to R03.

### Outstanding warning and release boundary

The broader link scan found seven literal report links in the admin/quality screen whose target files are absent from the supplied source package and return 404 on the current GitHub `main`. These are two Editorial visual-match documents and five v13.08 audit/review/repair documents. The paths are listed in the R05 validation JSON. Their original bytes were not available in the working container or current GitHub repository, so replacement content was not fabricated and the links were not silently removed. This is a known admin/quality-screen defect remaining open.

RAM STUDIO's current thumbnail remains a place-promotional YouTube thumbnail, not an actual MV still; its endpoint and app rendering are unverified. R05 does not substitute an image from a different Paju cyclorama studio. Actual Edge, iPhone Safari, live Kakao map, live remote-image, live backup/restore, and GitHub Pages deployment checks were not performed.

**R05 is a statically validated review candidate, not a release-cleared production package.** Do not treat the PASS results as proof of real browser/device operation or publish it as fully approved while the seven missing report links and the runtime/device checks remain unresolved.


## R06 integrated recovery-safety correction — 2026-12-04

R06 is based on the direct R05 parent. Additional source review found restore/snapshot protection gaps, so the following were fixed in the isolated candidate:

- SHA-256 integrity now covers build and source context plus the personal-data payload; unsupported/absent hashes and incompatible build IDs fail closed.
- Device type and same-origin storage context are evaluated before restore. Known cross-device-class imports are blocked; memo and direct-upload photos remain on the destination device when storage context is different or unknown.
- Failed/volatile primary saves do not schedule IndexedDB mirrors or automatic snapshots. Mirror writes are sourced only from a verified primary store and are read back before reporting success.
- Async IndexedDB recovery rechecks local primary state before applying a copy, avoiding overwriting a newer save.
- Place deletion tombstones survive reload and older-backup merges; delete first requires a protection record. Custom Place IDs colliding with base/retired IDs are rejected.

The R06 regression harness passed 14/14 synthetic cases. The full validator dynamically re-executed shipped data and confirms 637 places, 92 ShootCases, 179 location references, 33 resolved case links, 637 coordinate rows and 25 Jeju places. Six critical data files are byte-identical to both R03 and direct parent R05.

**Remaining release blockers:** seven admin/quality links still target missing original reports; RAM STUDIO image rendering and Jeju live map viewport are unverified; JAN Beach has a reported signed-URL expiry of 2026-12-31; physical Windows Edge/iPhone Safari, real personal-data backup/restore, remote image checks and live deployment were not performed. Device context is not cryptographic hardware identity. R06 remains a review candidate and must not be described as published or fully accepted.


## R07 — admin/quality report-link safeguard

A further broad audit found seven historical admin/quality report targets absent from both the current package and the current Stage24-A `main` source. R07 changes those seven UI items from active anchors to disabled “원문 미확보” notices. Each notice retains the exact original relative path and its recorded historical SHA-256. `SOURCE_REPORT_RECOVERY_REGISTER_20261204.md` lists all seven and the exact restoration procedure.

No original report content was fabricated, summarized in place of the original, or deleted from an available source archive. The historical report content gate remains open until the exact source files are recovered and SHA-verified. R07 adds two dedicated regression tests for the seven links and their recovery register.

The previous R06 14/14 device-safe backup/restore synthetic regression tests and comprehensive data-integrity results are retained unchanged. The new R07 build/cache identity is `v14.25-20261204-r07-admin-links-safeguard` / `fa3-v14-25-20261204-r07-admin-links-safeguard`. Six protected catalog/map/case/reference/image files remain byte-identical to R05, R03 and prior candidate lineage.

**R07 status:** static/source and synthetic checks only; review candidate, not release-cleared. RAM STUDIO actual image display, first-frame Jeju map visibility, JAN Beach expiring signed URL, external photo rights, live Edge/iPhone behavior, real personal-data backup/restore and live deployment are still not verified.


## R08 — fail-closed backup/restore handler entry points

A further failure-path audit found that the visible backup and restore event handlers used legacy fallback functions when the integrity-checked safety handlers were unavailable. The legacy versions did not enforce the current SHA-256 envelope, build provenance or device-local field policy. R08 removes these fallback calls from the main backup button, More-menu backup, photo-save recovery backup, and restore file input: if `window.exportBackup` or `window.handleRestore` is not initialized, the action stops and no older implementation is invoked. The existing verified handlers remain the only UI path.

The automatic pre-update snapshot and photo-save recovery messages were corrected to say that a download was requested and must be checked in the browser download list, rather than asserting that the file had been saved. Six R08-specific regression tests pass. They cover the main backup button, More-menu backup, photo-save recovery backup, restore input, presence of the integrity-checked handlers, and the distinction between requesting a download and confirming that a file was saved. R07's seven disabled original-report links, their original paths and historical checksums remain intact.

**R08 status:** source/synthetic verification only, not release-cleared. User records, Place IDs, maps and image datasets were not changed by the R08 handler patch.


---

## 2026-12-07 이미지 표시 정상화 QA 결과 (`v14.32` B 감사·ETRO 복구)

- **기록 일시**: 2026-12-07 (KST)
- **확인 경로**: `D:\Liberal\Downloads\어사이드 프로젝트\FRAME_ATLAS_B_v14.32_IMAGE_AUDIT_FIX_20261207` (압축 해제 작업본)
- **처리 상태**: **정상 해결**
- **검증 방식**: **사용자 로컬 작업본에서 이미지 표시 확인** (이전에 발생하던 이미지 미표시 문제 해결 및 현재 이미지 모두 정상 표시 사용자 육안 확인 완료)

### 해결 내역
1. **이미지 미표시 오류 복구**: `editorial-reference-gallery.html`의 `verifyAllImages()`(`imageUrlLiveResults is not defined`) 오류 수정, 후보 전체 실패 에디토리얼 12건 복구(`assets/r15-image-recovery.js`), 촬영사례·장소 참고 이미지 보완 및 `sw.js` 캐시 정합성 반영.
2. **ETRO(`frame-atlas-v1330-r-ed-008`) 이미지 소스·렌더링 순서 수정**:
   - `editorial-reference-gallery.html`에서 `assets/r15-image-recovery.js` 로드 시점을 인라인 갤러리 스크립트 앞으로 이동하여 `FRAME_ATLAS_EDITORIAL_DATA_READY` 패치가 `render()`보다 먼저 적용되도록 수정.
   - 대표 이미지(The Impression)·1차 대체 이미지(Schön! Magazine) 연결, 해당 레코드 랜덤 회전 제외, 정적 폴백 카드 `src` 교체 및 `syncEtroCardDom()` 방어 동기화 적용.

### 검증 범위 및 보존 원칙
- **검증 범위 제한**: 위 결과는 **사용자 로컬 작업본에서 이미지 표시 확인**에 한정되며, 서버 배포나 다른 PC·모바일 환경까지 검증 완료된 것으로 확대 기록하지 않습니다.
- **보존 원칙**: 기존 B 원본 ZIP(`v14.32_R15_P1_EDGE_QA_B.zip`), 개인 데이터, 기존 이미지 자산, ID 및 프로젝트 자료는 그대로 보존했으며, 정상 표시가 확인된 작업 파일은 재수정·재압축·교체하지 않았습니다.


### 게시 사이트(`https://casio8000.github.io/frame-atlas-stage24-a/`) 부분 확인 기록 (2026-12-07 12:10 KST)
- **메인 페이지**: 상단·히어로 및 `001`~`012` 카드 정상 표시(`637 카탈로그 장소 / 637 대표사진 URL 연결 / 0 사진 후보 검토`).
- **에디토리얼 갤러리**: 상단 12개 카드 및 `ETRO Flux SS26 Campaign feature` 카드 `이미지 로드됨` 확인. 내장 **이미지 검사**는 `124/1,295` 진행 시점(`성공 118 · 실패 0 · 시간초과 6`)까지 확인됨.
- **미확인 범위**: `1,295`건 완주 집계 및 다른 PC·모바일 환경은 미확인(브라우저 자동화 정책 제한으로 완주 재실행 불가).
