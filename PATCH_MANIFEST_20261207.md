# FRAME ATLAS Stage 1 권리 분류 정정 패치 안내 (2026-12-07)

- **적용 대상 폴더**: `D:\Liberal\Downloads\어사이드 프로젝트\FRAME_ATLAS_STAGE1_ASSETIZATION_20261207\FRAME_ATLAS_STAGE1_ASSETIZATION_WORK_20261207`
- **보존 원칙**: A 기준본, B 보존본, v14.09 공식 원본 및 `FRAME_ATLAS_A_STAGE1_ASSETIZATION_20261207.zip`에는 적용하지 마십시오.

## 1. 포함 파일 및 SHA-256
| 파일명 | 크기(bytes) | SHA-256 |
| --- | ---: | --- |
| `scripts/build_image_asset_registry.js` | 18,169 | `2ac587c9d5d41216f7ccc335f455e3fa5570c55d541ed59673b606759d22f201` |
| `assets/image-asset-registry.json` | 2,323,925 | `32229344d074ffa4e81c26caa89307baa11345899a8be3d9a7737a347867eec2` |
| `assets/image-asset-registry.js` | 2,010,771 | `5b883a286acaefface4309af1ec8c986c3e54efbfb05c4587f2913f33d886112` |

## 2. 적용 순서
1. 위 3개 파일을 대상 작업 폴더의 동일 경로(`scripts/`, `assets/`)에 덮어씁니다.
2. 아래 명령으로 권리가 원격 확인된 **3건**만 다운로드하고 무결성을 검사합니다(`--include-unverified` 사용 금지).
   ```powershell
   python scripts/assetize_images.py --download-permitted
   python scripts/assetize_images.py --verify
   ```
