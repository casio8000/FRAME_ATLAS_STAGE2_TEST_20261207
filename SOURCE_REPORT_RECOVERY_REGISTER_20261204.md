# FRAME ATLAS — Historical Admin/Quality Report Recovery Register

- Candidate: `v14.25-20261204-r07-admin-links-safeguard`
- Parent: `v14.25-20261204-r06-device-safe-restore-and-recovery`
- Status: `SOURCE_CONTENT_NOT_AVAILABLE / RECOVERY_REQUIRED`
- Purpose: preserve exact historical targets while preventing the app from presenting broken 404 links as working controls.

The seven original report files referenced by the administrative and quality screens are not present in the accessible source package or the current Stage24-A `main` branch. Their actual contents have not been reconstructed. The UI now renders each one as a disabled “원문 미확보” item. Existing target paths are retained in `data-source-report-path`; the historical SHA-256 values below are provenance checks from the earlier `CANDIDATE_SOURCE_FINAL_SHA256SUMS_2026-11-10.txt` manifest. They are not substitutes for the original files.

| Original target path | Historical SHA-256 | R07 handling |
|---|---|---|
| `reports/editorial/FRAME_ATLAS_v12.93_EDITORIAL_VISUAL_MATCH_REPORT.md` | `d9cb4aa4357c4b7c8e87fd427b8d303881c5c0e399e23193349b744ab4bc3bea` | Disabled; restore exact source bytes before re-enabling |
| `reports/editorial/FRAME_ATLAS_v12.93_LOW_COVERAGE_VISUAL_MATCH_CANDIDATES.csv` | `9cfdc3f64645a900bd8aeb814d1590aa0dba91d12fdd09941dccca91df7197cc` | Disabled; restore exact source bytes before re-enabling |
| `reports/v13_08/FRAME_ATLAS_v13.08_EVIDENCE_AUDIT.md` | `97315ea54c1fb849ac783cae75d5484fd8eea25c48d1d59a951fe789923d7476` | Disabled; restore exact source bytes before re-enabling |
| `reports/v13_08/FRAME_ATLAS_v13.08_EVIDENCE_AUDIT_SUMMARY.json` | `3da81e4155ff8c2c4cf7239d4a9428d2440b99bbf8c46ca13d331a9710b1d18e` | Disabled; restore exact source bytes before re-enabling |
| `reports/v13_08/FRAME_ATLAS_v13.08_EVIDENCE_REVIEW_328.csv` | `a73954c0d4f43bd4931e7430ac8fc4284c2b79c80d7fe77141d1d0b5cc43ee50` | Disabled; restore exact source bytes before re-enabling |
| `reports/v13_08/FRAME_ATLAS_v13.08_MAP_QUERY_REPAIR.csv` | `38464da3ed7f0df8cf0dd12ec2336835f36c432024fa9f55450f1de0cf5cfcad` | Disabled; restore exact source bytes before re-enabling |
| `reports/v13_08/FRAME_ATLAS_v13.08_SOURCE_CHANGELOG.csv` | `d934c4603c8569b3cb2c2261500dfa3454439fe83e7e05821e23fbe4812be12e` | Disabled; restore exact source bytes before re-enabling |

## Recovery rule

1. Recover each original file from the preserved v14.09 source/archive or an independently verified backup.
2. Confirm the recovered file SHA-256 equals the historical manifest value above.
3. Restore the exact file to the original relative path and regenerate the package manifest/checksum list.
4. Only then change the corresponding disabled notice back to an active link and run the complete local-link audit.

**Do not** fill these paths with generated summaries, guessed content, empty placeholder reports, or re-created reports represented as originals.

This register does not change Place IDs, personal records, map coordinates, image references, or the official v14.09 baseline.
