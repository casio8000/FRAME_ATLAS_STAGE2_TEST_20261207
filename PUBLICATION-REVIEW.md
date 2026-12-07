# FRAME ATLAS v14.27 R10 공개 전 검토 기록

## 최신 후보 상태 (2026-12-06)

- 현재 후보: `v14.27-20261206-r10-intro-home-image-repair`
- 입력: `FRAME_ATLAS_R08_IMAGE_TRUST_WORK_COMPLETE_20261205(2).zip`
- 입력 SHA-256: `0fc73cb2bade962100edb5ef844b0e449fc13c38ed64cbf1392216e205a6a34b`
- 자동 회귀 테스트: 48/48 통과
- 데이터: 장소 637 / 촬영 사례 92 / 장소 참고 179, ID 수량 보존
- 보호 핵심 데이터 6개 파일: 업로드 원본과 바이트 동일
- 브라우저 표시·외부 사진 URL·G6 IndexedDB·Edge/iPhone 시각 검증: 미확인
- GitHub/Cloudflare 게시: 미실시. 이 패키지는 공개 승인본이 아님.

아래의 기존 검토 내용은 이전 작업본과 이전 후보에 대한 이력이며, 이번 R10 입력본을 설명하는 내용이 아니다.

---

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
- At package creation, R03 was a local candidate. Subsequently the user reported re-publishing it to Stage24-A; the Pages response metadata was independently checked and returned the R03 build and cache identifiers. The connected Edge tab content still showed the older R02 label at the time of inspection, so the visible Edge screen itself was not considered verified.
- Next priority: run the functional completeness audit against the R03 candidate (home, catalog/search/filter, map, detail, favorites, projects, ShootCase archive, Editorial, Rental, More, and backup/restore). Then prioritize mobile UI improvements and PC/iPhone backup-restore validation. Keep v14.09 as the official baseline and preserve existing user data.
- Open issues: RAM STUDIO actual endpoint/rendering, Jeju real-browser first-frame verification, and the cross-device backup/restore test remain outstanding.


## 2026-12-04 — static functional-completeness audit (R03 source)

### Source-presence check — PASS, interaction check still pending
- Present in source: home, catalog/search, region/space/mood/image filters, detail/back navigation, map, Leaflet fallback, Kakao adapter, favorites, compare, shooting projects, actual ShootCase archive, location-reference library, editorial gallery, rental/production-spec filters, More, quality audit, personal JSON export/import, SHA-256 restore validation/preview, and local safety-guard/IndexedDB mirror.
- The exact local search map for `물의 정원` normalizes to `물의정원` and routes to Place ID `fa3-new-223`. This confirms a targeted exact-match path in source, not a live input interaction.
- National distribution data contains 637 valid coordinate rows, including 25 valid Jeju rows. The national map source includes all normalized catalog coordinates in the nationwide bounds calculation. Actual map rendering/Jeju first viewport remains unverified.

### Personal data and backup findings
- The program has local JSON export/import, SHA-256 verification, restore preview, merge/replace safeguards, pre-mutation local protection, an IndexedDB mirror, and automatic snapshot logic.
- PC/iPhone data is **not automatically synchronized**. The restore screen explicitly explains that future changes remain separate on each device; transfer is a manual backup/restore operation.
- The visible R02/R03 app build marker is newer than the internal backup/pre-update snapshot build string, which remains `v14.25-r09.14.9-requested-completion-2026-11-30-image-qa7`. Do not change this casually: existing backups and pre-update snapshots may depend on that value. Add backward-compatibility handling and test a complete round trip before changing it.

### Execution limits and next order
- This audit establishes source presence only. Dynamic interactions, Windows Edge rendering, real Jeju map visibility, the RAM STUDIO image endpoint, physical iPhone Safari, and PC/iPhone restore round trips have not been verified.
- The external browser automation run could not start because its available balance was `-0.02 USD`; the connected Edge tab was readable but not controllable in this session.
- Next: (1) open R03 in Edge and confirm the 92/179 label, (2) non-destructive Edge smoke tests, (3) backup build compatibility and restore round-trip tests on separate test profiles, (4) RAM STUDIO and Jeju visual verification, (5) iPhone QA, then (6) mobile layout / More-menu improvements.


## 2026-12-04 R04 — backup build identity and compatibility alignment

- R03 source audit found stale QA7 build labels in the automatic pre-update snapshot identity, backup/safety module build, and inline runtime diagnostics. The external `runtime-audit.js` copy also carried a stale diagnostic build label.
- R04 aligns those labels and the Service Worker cache key to `v14.25-20261204-r04-backup-build-alignment` / `fa3-v14-25-20261204-r04-backup-build-alignment`.
- Backward compatibility retains R03, R02, integrated R01, legacy QA7 exports/snapshots, known v14.20 backup IDs, and tagged 3.0-v14.09–v14.25 backup builds. Old QA7 pre-update snapshots are not deleted and remain eligible for the download helper.
- The restore validator guidance now states v14.09–v14.25 rather than v14.09–v14.22. Legacy partial backups retain merge-only safeguards.
- Validation uses synthetic in-memory user records only; no browser localStorage, personal backup, or restore operation was accessed. R04 remains a separate candidate and has not been deployed.


## 2026-12-04 R05 — archive-page identity and automatic snapshot fallback

R05 follows R04 after a second review identified three validation gaps: the ShootCase archive still carried an active R03 review marker, the Editorial gallery had no matching build metadata, and the automatic snapshot download helper did not search all compatible legacy snapshot keys. R05 fixes all three. Its validator also recalculates source data counts from the shipped JavaScript data rather than copying fixed values into the report.

### Verified in source / isolated test runtime

- All three shipped pages (`index.html`, `shoot-case-library.html`, `editorial-reference-gallery.html`) carry R05 build/cache/review metadata.
- The app build marker, personal backup module, pre-update snapshot key, safety module, inline diagnostics, external diagnostics and Service Worker cache key agree on R05.
- Snapshot discovery scans the established snapshot prefix, validates candidate wrappers and restore-converted payloads, prioritizes the current build, then selects the newest valid compatible prior snapshot. A synthetic storage test confirms it makes no storage writes or removals.
- Dynamic data execution yields 637 unique Places, 92 unique ShootCases, 179 unique location references, 637 coordinate rows, 25 Jeju places and 33 reference-to-case links with no unresolved case/place relations.
- Six protected catalog/map/ShootCase/reference/image-library data files are byte-identical to the R03 parent.
- 24 executable inline JavaScript blocks, 46 external JavaScript files, 7 CSS files, 66 Service Worker shell entries and 20 cohort entries pass their corresponding static checks.
- Synthetic backup tests cover 15 build-compatibility cases and 15 personal-data fields; digest tampering is rejected and legacy v2 imports remain merge-only.

### Warning: seven missing admin/report targets

The literal-link scan found seven admin/quality-screen document targets that are not present in this package and are 404 on the current GitHub `main`:

- `reports/editorial/FRAME_ATLAS_v12.93_LOW_COVERAGE_VISUAL_MATCH_CANDIDATES.csv`
- `reports/editorial/FRAME_ATLAS_v12.93_EDITORIAL_VISUAL_MATCH_REPORT.md`
- `reports/v13_08/FRAME_ATLAS_v13.08_EVIDENCE_AUDIT.md`
- `reports/v13_08/FRAME_ATLAS_v13.08_EVIDENCE_AUDIT_SUMMARY.json`
- `reports/v13_08/FRAME_ATLAS_v13.08_EVIDENCE_REVIEW_328.csv`
- `reports/v13_08/FRAME_ATLAS_v13.08_MAP_QUERY_REPAIR.csv`
- `reports/v13_08/FRAME_ATLAS_v13.08_SOURCE_CHANGELOG.csv`

The original file bytes were not available in the source package, local working container, or the current GitHub `main`. R05 keeps the original links and does not invent substitute report contents. This remains a known issue in the admin/quality screen; it does not appear in the mandatory Service Worker shell and does not block initial app startup.

### Still not run

- Windows Edge visual/interaction test, physical iPhone Safari viewport/touch test.
- Live Kakao map first-frame check (including Jeju pins).
- Live remote image endpoint and in-app rendering (including RAM STUDIO).
- Actual user-data backup/restore on PC or iPhone.
- GitHub Pages or Cloudflare deployment.
- External image reproduction/commercial-rights review.

RAM STUDIO remains linked to the inherited YouTube promotional thumbnail classified as place-reference only, not an actual music-video still. No replacement was made because a trustworthy exact venue photograph and its direct asset URL could not be verified. The signed JAN Beach CDN image has a reported expiry of 2026-12-31 and should be checked after that date.

**R05 status: review candidate only. Static and synthetic checks are recorded; live UI, device, remote-image and deployment approval gates remain open.**


## R06 review status — 2026-12-04

R06 is derived directly from the R05 candidate. It adds integrity-bound backup provenance, device-local notes/photo policy, primary-save/mirror gating, async recovery race protection, persistent deletion tombstones, pre-delete protection, and reserved custom Place ID rejection. Build/cache identity is aligned across all three served pages and the Service Worker.

Source/synthetic checks: 637/637 Place IDs, 92/92 ShootCase IDs, 179/179 reference IDs, 33/33 linked references resolved, 637 coordinate rows, 25 Jeju Place rows; 14/14 dedicated R06 regression probes PASS; 16 backup compatibility cases; 15 personal-data fields round-trip; backup/device-context tampering rejected; 24 inline JavaScript blocks and 46 external JavaScript files pass syntax; 7 CSS files parse; 66 Service Worker shell paths exist. Six protected core files remain byte-identical to direct parent R05 and R03.

**Not release-cleared:** seven legacy admin/quality report links still point to missing source files; RAM STUDIO actual image rendering and Jeju first-viewport visibility remain unverified; JAN Beach CDN URL has a reported 2026-12-31 expiry; physical Edge/iPhone, live backup/restore, remote image and live deployment checks were not performed. The storage-context token is not hardware authentication. Keep `REVIEW_CANDIDATE_NOT_PUBLISHED`; do not state production readiness.


## R07 review status — 2026-12-04

R07 is derived directly from R06. The seven unavailable historical admin/quality reports are not fabricated or silently removed. Their app controls now display disabled “원문 미확보” notices, and `SOURCE_REPORT_RECOVERY_REGISTER_20261204.md` preserves original relative paths and historical manifest SHA-256 values. The active UI no longer exposes these seven as dead download/navigation links.

This closes the broken-link interaction only. The original report contents remain unavailable, so admin/quality historical evidence completeness remains `HOLD` until exact original bytes are recovered and their hashes verified. No user data, Place IDs, images, map coordinates, or v14.09 baseline files were changed.

R07 remains `REVIEW_CANDIDATE_NOT_PUBLISHED`; no GitHub Pages/Cloudflare deployment, Edge interaction, iPhone Safari, remote image load, or real personal-data restore test was performed.


## R08 review status — 2026-12-04

R08 is derived directly from R07. It removes the runtime fallback from every reviewed backup and restore UI entry point to older functions that do not enforce the current integrity envelope and device-local restore policy. The main backup button, More-menu backup and photo-save recovery backup now stop if the safe export handler is unavailable; the restore file input stops if the safe restore handler is unavailable. The pre-update snapshot and photo-save recovery messages no longer claim a file is saved merely because a download link was clicked. Six dedicated regression tests cover the main backup button, More-menu backup, photo-save recovery backup, restore input, integrity-checked handler presence and download/save wording.

R07's disabled historical report notices and the exact-source recovery register are preserved. The seven source reports remain unavailable, so historical admin/quality content recovery remains `HOLD`. R08 is a review candidate only; no Edge/iPhone/remote image/live deployment test was performed.


## R12 publication review · 2026-12-06

**Decision: HOLD / REVIEW CANDIDATE ONLY.**

The requested intro creator credit, four-card home layout, random first home feature, recent section label and aligned image-status metrics are present in the source. The R12 image repair layer is scoped to the reported venue records, marks rejected URLs explicitly, and avoids VisitKorea sources for Common Ground. Six protected data files match the uploaded R08 source byte-for-byte; inventories remain 637/92/179. Automated regression tests pass 58/58.

**Not release-cleared:** external image URLs have not been tested for successful loading in the target Edge/iPhone browsers; no live screenshot/visual confirmation has been performed; G6 IndexedDB behavior has not been validated in the user's browser; no GitHub/Cloudflare publication has been made.
