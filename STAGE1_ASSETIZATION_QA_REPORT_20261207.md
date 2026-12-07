# FRAME ATLAS 1단계 — 이미지 자산화 및 영구 보존 체계 QA 보고서

- **기준일**: 2026-12-07 (KST)
- **기반 기준본(A)**: `FRAME_ATLAS_B_v14.32_IMAGE_AUDIT_FIX_20261207` (무변경 보존)
- **별도 작업 복사본**: `FRAME_ATLAS_A_STAGE1_ASSETIZATION_20261207`
- **GitHub 게시·기준본 교체**: 미실시

## 1. 수정·신규 파일 및 해시
| 구분 | 파일명 | 수정 전 SHA-256 | 수정 후 SHA-256 |
| --- | --- | --- | --- |
| 수정 | `index.html` | `1b5bbbf57cb4cd06e3dc7df55ca83854d5ba759360b1693b4ba9cbf33f2da2ea` | `5e4da5c3856802a86f8e38fccf9f8ad8ca60d6215c45f81d7b24a2dc3ae825b8` |
| 수정 | `editorial-reference-gallery.html` | `70c94de9b7e0cc328282109fda18270edf15db025484719adcf4373f139c7bb3` | `9d04eaebb0e0f9df1b759dd8348c5dadceca2d5f95e8b87663656f620817d756` |
| 수정 | `sw.js` | `d171d5b9c8afd99fc9e42cc097cb912ab1415f2b408fa31e785c37b1b47d5b25` | `efc3c755c99a4b7fe07ef07b3b865665d609330eb53f6600f209229daa8bc3b6` |
| 신규 | `assets/image-asset-registry.json` | - | `06de0853c69cdb07ff3f1cd34f65004b2a65219830bbf0afad42f5634857ff63` |
| 신규 | `assets/image-asset-registry.js` | - | `0400d38c91443db3e7c9b467fd48ab9972cbe9dd31868a5f5230f44b38244c5b` |
| 신규 | `assets/image-asset-runtime-v15.js` | - | `0b2ab34bb62222888801e4b86905787f3cb8da499271a7fe88ad4868fe0d2c93` |
| 신규 | `scripts/build_image_asset_registry.js` | - | `dc873bcb4b3edb783dadbe73b8b54767c01b3b8e7a55c079a31d3735405566ca` |
| 신규 | `scripts/assetize_images.py` | - | `7bf3374a6e67956df7b0b320e406c8deddacef1e6a8e27a901f2b44809972537` |
| 신규 디렉터리 | `assets/images/{editorial,shoot-cases,places,fallback}/`, `backups/image-registry/` | - | - |

## 2. 보존된 데이터 ID 및 전수 조사 집계
- **장소 카탈로그**: **637곳** (대표 URL 누락 **0건**)
- **에디토리얼 활성 참조자료**: **354건** (전체 412건 중 비활성/제외 58건 구분, 활성 대표 URL 누락 **0건**)
- **실제 촬영사례**: **92건**
- **장소·촬영지 참고목록**: **179건**
- **관리대장 등록 자산 엔트리**: **2,006건** (고유 외부 URL **1,860개**, 중복 URL 그룹 **128개** — ID·출처 관계 삭제 없이 `urlGroupKey`로 식별)
- **권리 분류**: `PERMITTED_WITH_ATTRIBUTION` **2건** / `UNVERIFIED_EXTERNAL_ONLY·RESTRICTED` **2,004건**

## 3. 테스트 환경 및 검증 결과
- **Node.js 구문·런타임 단위 검증**: `image-asset-registry.js`, `image-asset-runtime-v15.js`, `sw.js` 로드 및 로컬 파일 우선 정렬(`getOrderedCandidates`), 실패 로그(`recordFailure`), 백업/복원(`createBackupSnapshot`/`restoreBackupSnapshot`), 무결성 검사(`runRegistryIntegrityCheck`) 통과.
- **Python 무결성·백업 도구 검증 (`scripts/assetize_images.py --verify`)**: 실행 전 `backups/image-registry/20261207_032921/` 자동 백업 생성 및 2,006건 대조(`verifiedLocal: 0, pendingOrMissing: 2006, corruptOrMismatch: 0`) 확인.

## 4. 미완료 항목 및 위험 요소
1. **실제 외부 이미지 파일 로컬 저장(1-2) 미완료**: 현재 실행 환경은 외부 인터넷 접속이 차단되어 있어 실제 이미지 파일을 내려받을 수 없으며, 2,004건은 권리 미확인 상태이므로 권리 제한을 우회하지 않고 `PENDING_RIGHTS_AND_LOCAL_SAVE`로 보류했습니다.
   - 사용자 PC에서 `python scripts/assetize_images.py --download-permitted` 실행 시 권리 허용 자산부터 `assets/images/...`에 실제 저장·매직바이트 검증·SHA-256 기록이 자동 수행됩니다.
2. **PC·iPhone 실기기 브라우저 검증 미실시**: 실제 Edge/Safari 실기기 검증은 아직 수행되지 않았습니다.

## 5. 다음 단계(2단계) 착수 가능 여부
- **조건부 보류**: 1단계의 **실제 이미지 파일 로컬 자산화(1-2)** 실행·파일 무결성 확인이 완료되기 전까지는 1단계 최종 완료로 간주하지 않으며, 해당 로컬 다운로드·검증 후 2단계(iPhone 최적화) 착수를 권장합니다.
