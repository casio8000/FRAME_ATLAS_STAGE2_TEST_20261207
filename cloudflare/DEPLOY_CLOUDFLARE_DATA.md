# FRAME ATLAS — GitHub(프로그램) + Cloudflare(데이터) 분리 배포 가이드

## 구조 요약
- **GitHub Pages (프로그램)**: `index.html`, `sw.js`, CSS, 핵심 UI 로직만 배포합니다.
- **Cloudflare R2 + Worker (데이터)**: `DATA_MANIFEST.json`에 명시된 대용량 장소 카탈로그(637곳), 촬영 사례(92건), 에디토리얼 참고자료(412건), 이미지 라이브러리/폴백 이미지를 분리 호스팅합니다.
- **개인 데이터(메모/즐겨찾기/프로젝트)**: 기존과 동일하게 사용자 기기(`localStorage` / `IndexedDB`)에만 보관되며 Cloudflare로 전송되지 않습니다.

## 배포 순서
1. **Cloudflare R2 버킷 생성**
   ```powershell
   npx wrangler r2 bucket create frame-atlas-data
   ```
2. **분리 대상 데이터 업로드 (`DATA_MANIFEST.json` 기준)**
   ```powershell
   .\cloudflare\upload-data-to-r2.ps1 -DryRun
   .\cloudflare\upload-data-to-r2.ps1
   ```
3. **Cloudflare Data Worker 배포**
   ```powershell
   cd cloudflare
   npx wrangler deploy
   ```
   배포 후 출력되는 `https://frame-atlas-data-worker.<계정>.workers.dev` 주소를 복사합니다.
4. **앱에서 데이터 서버 연결 및 테스트**
   - 앱 실행 → `더보기` → 관리자 모드 켜기 → **Cloudflare 데이터 분리 설정** 카드
   - Worker 주소 입력 후 **데이터 서버 저장** → **연결·무결성 테스트** 실행
   - `637장소 / 92사례 / 412에디토리얼` 검증 통과 시 분리 모드 활성화 완료 (오프라인/장애 시 GitHub 로컬 데이터로 자동 폴백)
