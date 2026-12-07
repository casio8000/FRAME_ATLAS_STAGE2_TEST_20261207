# R08 patch record — fail-closed backup/restore entry points

- Parent: `v14.25-20261204-r07-admin-links-safeguard`
- Build: `v14.25-20261205-r08-image-asset-trust-complete`
- Cache key: `fa3-v14-25-20261205-r08-image-asset-trust-complete`

## Code changes

1. The main backup button calls only `window.exportBackup`; if the integrity-checked handler is unavailable, it aborts with a warning.
2. The More-menu backup button no longer falls back to the legacy `exportBackup()` function; it uses the same fail-closed behavior.
3. The photo-save recovery backup button checks for the safe export handler and aborts with a warning when it is unavailable. Its status text reports a download request, not a completed save.
4. The restore file input calls only `window.handleRestore`; if unavailable, it clears the selection and aborts without invoking the legacy restore.
5. The pre-update snapshot notice describes a download request and asks the user to verify it in the browser download list.

## Regression checks

`tests/r08-fail-closed-backup-handlers.test.cjs`: 6/6 PASS.

The full candidate validator also re-ran the R06 recovery/restore tests (14/14), R07 report-link tests (2/2), shipped data integrity, cross-page build/cache identity, JavaScript/CSS syntax, and Service Worker path checks.

## Boundaries

- The legacy function definitions remain in source for history but are no longer invoked by the reviewed UI entry points.
- No personal browser storage, user backup file, Place/Case/Reference ID, map coordinate, or image dataset was modified.
- Windows Edge, physical iPhone Safari, live deployment, actual personal-data restore and remote image rendering remain untested.

## R08 image-trust follow-up completion

- Build and cache identity: `v14.25-20261205-r08-image-asset-trust-complete` / `fa3-v14-25-20261205-r08-image-asset-trust-complete`.
- Source-page URLs are sanitized, saved, restored in drafts, and retained in history. Asset and linked IDs are read-only and persisted from the image manifest.
- Backup status uses explicit choices. Image bytes remain outside app storage and JSON backups; metadata or a user-managed external file cannot imply app-level archival.
- SHA-256 calculation clears prior hashes, caps input at 25 MiB, and reports unavailable or failed hashing separately from metadata extraction.


## R12 patch record · 2026-12-06

**Build:** `v14.28-20261206-r12-home-image-stability`

**Changed files:** `index.html`, `shoot-case-library.html`, `editorial-reference-gallery.html`, `sw.js`, `manifest.webmanifest`, `DEPLOYMENT_BUILD.json`, image repair ledger `assets/place-image-stability-r12.js`, the case/reference rendering modules, and the R12 regression test.

**UI:** preserve the creator credit in the intro (including mobile), keep one start CTA, select a random home hero on first entry, rename the recent section to “새로 추가한 장소”, and place four equal action cards above the explanation panel and four equal metrics.

**Images:** targeted corrections only for the reported Place IDs; preserve unrelated covers and case assets. Common Ground’s VisitKorea URL is rejected, and its Seoul City Tourism source is used. Janglim Port uses Saha District’s official image. LAYER family labels are canonicalized while legacy names remain searchable. Case venue references and actual-shoot photos/video previews remain separate.

**Personal-state safety:** only exact stale URLs in named records are migrated. Other images, notes, IDs, favorites and project data are not rewritten.

**Verification:** 58/58 automated tests; 637 places, 92 shoot cases and 179 location references; 637/637 designated photo URLs with 0 unassigned at source level; six protected core files byte-identical to the uploaded R08 archive. External image rendering and PC/iPhone browser behavior remain unverified; not published.
