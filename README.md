# FRAME ATLAS 3.0 — R10 review candidate

- Current candidate: `v14.27-20261206-r10-intro-home-image-repair`
- Status: `REVIEW_CANDIDATE_NOT_PUBLISHED`
- Input archive: `FRAME_ATLAS_R08_IMAGE_TRUST_WORK_COMPLETE_20261205(2).zip`
- Input SHA-256: `0fc73cb2bade962100edb5ef844b0e449fc13c38ed64cbf1392216e205a6a34b`
- Validation: 48/48 automated tests; 637 Places / 92 ShootCases / 179 location references; six protected source files byte-identical
- This candidate corrects the intro, home primary cards, RAM STUDIO cover/reference image, LAYER names, Taekwondowon image priority and selected shoot-case media display.
- External image display, G6 browser IndexedDB behavior, Edge/iPhone visual checks and publication are not verified/performed.

---

# FRAME ATLAS 3.0 — R08 fail-closed backup and restore handlers

- Candidate build: `v14.25-20261205-r08-image-asset-trust-complete`
- Service Worker cache: `fa3-v14-25-20261205-r08-image-asset-trust-complete`
- Direct parent: R07 `v14.25-20261204-r07-admin-links-safeguard`
- Official preserved baseline: FRAME ATLAS 3.0 v14.09
- Status: **isolated review candidate — not published, not production-approved**

## R06 corrections

1. **Backup integrity and provenance:** the new integrity envelope includes app/schema/format/build/export time/device context/counts and all personal-data fields in the SHA-256 projection. Missing/invalid SHA values and unknown or unsupported backup builds fail closed. Older supported backup formats remain merge-only where their payload is partial.
2. **Device-local records:** known cross-device-class restores (for example Windows PC ↔ iPhone/iPad) are blocked. Memo (`notes`) and direct-upload photos (`photoUploads`) are preserved from the current device unless source and destination report the same origin storage-context token. Missing or mismatched tokens do not import those fields.
3. **Primary-store safety:** a failed or volatile primary localStorage write no longer schedules an IndexedDB mirror or automatic snapshot. The mirror reads back the persisted primary data, compares it with the live app state, and verifies IndexedDB readback before marking success.
4. **Recovery race protection:** asynchronous IndexedDB recovery rechecks the primary store and app state immediately before applying a fallback copy; a newer valid primary is not overwritten.
5. **Deletion history:** base and custom Place deletion tombstones are retained across startup and merges. Place deletion requires a pre-mutation protection record. Older backups cannot silently clear current deletion tombstones.
6. **ID namespace:** custom Place IDs colliding with bundled base IDs or retired catalog IDs are rejected during backup validation and again before apply.
7. **All-page identity:** the home, ShootCase archive and Editorial gallery pages declare the same candidate build/cache/review identity. The current and newest compatible pre-update snapshot discovery from R05 is preserved.

## Verified source/data inventory

- Place catalog: **637 unique IDs** (169 base + 468 additions)
- Actual ShootCase archive: **92 unique IDs**
- Location-reference archive: **179 unique IDs**
- Reference-to-case relations: 33, with 0 unresolved case IDs
- Map coordinate rows: 637, with 0 invalid/foreign rows
- Jeju catalog rows: 25
- Six protected core files (base/addition catalog, map coordinates, ShootCase archive, location references and image library) are byte-identical to both R03 and direct parent R05.

## Verification completed in this candidate

- 16 backup build compatibility acceptance/rejection cases.
- Synthetic backup round-trip over 15 personal-data fields; tampered payload and tampered device-provenance values rejected.
- Legacy v2 backup and converted pre-update snapshots remain merge-only.
- Snapshot lookup prefers the current R06 snapshot and otherwise chooses the newest valid compatible prior snapshot; corrupt/future/mismatched-key candidates are skipped without changing storage.
- **14/14 R06 synthetic regression probes PASS:** device-class blocks, storage-context field policy, tombstone persistence/merge behavior, custom Place ID collision detection, primary save readback, failed-write mirror suppression and recovery race recheck.
- 24 executable inline JavaScript blocks, 46 external JavaScript files and 7 CSS files pass syntax/parse checks.
- Service Worker: 66 shell entries, 20 cohort entries; no missing local shell paths.

## R06 findings and later corrections

1. At R06, seven admin/quality-screen links still targeted report files absent from this source package and GitHub `main`. R07 changed these links to disabled “원문 미확보” notices and preserved exact paths/checksums. The seven original report files remain unrecovered.
2. RAM STUDIO (`fa3-new-269`) still displays a place-promotional YouTube thumbnail, not an actual MV shoot still. Direct image endpoint response and in-app image rendering are unverified. It was not replaced with an unrelated studio photo.
3. Jeju has 25 catalog rows and is included in nationwide source bounds, but first-viewport visibility is not visually verified in a real Kakao map.
4. The JAN Beach signed CDN reference URL has a reported expiry of 2026-12-31; it needs a verified replacement/refresh before that date.
5. The storage-context token is a browser storage-context signal, not cryptographic hardware identity. Cloned profiles on the same device class are not proven to be the same physical device.
6. Real Windows Edge interaction, physical iPhone Safari, live remote-image loading, actual user-data restore, and deployment remain untested.

**R06 was not release-cleared.** Do not interpret its source/synthetic PASS results as a completed Edge/iPhone or live deployment test. R07 and R08 record later corrections and the remaining release blockers.

No official v14.09 source, R03/R05 parent, live GitHub repository, browser storage, personal backup, user notes, projects, favorites or uploaded photos were modified by this package build.


## R07 admin/quality report-link safeguard

- Seven historical report links whose original source files are absent are now non-clickable “원문 미확보” notices. They no longer send users to missing targets.
- `SOURCE_REPORT_RECOVERY_REGISTER_20261204.md` preserves all seven source paths and historical checksums. The actual source content has not been recreated.
- Dedicated R07 regression tests verify each disabled target, checksum, and absence of active dead hrefs.
- This improves link behavior but does not close the content-recovery gate for the admin/quality screen.


## R08 fail-closed handler correction

- The legacy `exportBackup()` / `handleRestore()` implementations remain in the source for history, but no UI entry point falls back to them if the integrity-checked `window.exportBackup` / `window.handleRestore` handlers are unavailable. The main backup button, More-menu backup and photo-save recovery backup all stop with an explicit warning; restore stops and clears the selected file input.
- The pre-update snapshot and photo-save recovery messages describe a download request, not an already completed save. The user is instructed to verify the file in the browser download list.
- Six R08-specific regression tests cover the main backup button, More-menu backup, photo-save recovery backup, restore input, integrity-checked handler presence and non-premature download/save wording.
- R07 historical admin-report notices and their SHA-256 recovery register remain unchanged.


## R12 update · 2026-12-06

- Intro creator credit remains visible on desktop and mobile; one “장소 탐색 시작하기” action and original app icon are retained.
- Home starts with a randomized designated-cover location, labels the recent section “새로 추가한 장소”, and uses four equal navigation cards, one full-width explanation row, and four equal metric cards.
- The R12 image layer is scoped to the 15 reported Place IDs. Existing unrelated catalog images and the six protected data files are preserved. Common Ground uses the Seoul City tourism source, not VisitKorea.
- Janglim Port uses the Saha District official tourism image, with the Busan Tourism archive image as a fallback. Venue-only images, actual-shoot photos, and video thumbnails remain distinct media types.
- Build: `v14.28-20261206-r12-home-image-stability`. This is a review candidate, not a published build.
