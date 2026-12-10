# FRAME ATLAS 대관료 갱신 패치 및 통합본 반영 보고서

1. **현재 통합 패키지**: `FRAME_ATLAS_v15.25_INTEGRATED_FINAL_20261210.zip` (`v15.25-adaptive-20261210-integrated` / 캐시 키 `fa3-v15-25-adaptive-address-20261210-integrated`)
2. **Stage24-A 원형 기준 보존**: `assets/rental-personal-refresh-v1.js`의 개인 대관료 갱신·이력 누적·요약 복사·JSON 백업 연동 기능은 Stage24-A 패치 이후 변경 없이 통합본에 그대로 보존되어 있습니다.
   - 참고(Stage24-A 최초 적용 당시 기록): 기준본 `FRAME_ATLAS_v15.25_FINAL_INTEGRATED_20261208-A.zip`, `assets/rental-personal-refresh-v1.js` (`10,292` B, SHA-256 `30d61a3c03a9fa24fbc24d473c69fe5bebe5f19e66238a637b8382b01df0d768`)
3. **최신 통합본(`v15.25-adaptive-20261210-integrated`) 반영 사항**:
   - `index.html`, `sw.js`, `DEPLOYMENT_BUILD.json`, `DATA_MANIFEST.json`, `shoot-case-library.html`, `editorial-reference-gallery.html`의 빌드/캐시 키를 `fa3-v15-25-adaptive-address-20261210-integrated`로 통일
   - `INSTALL_AND_VERIFY.ps1`이 `MANIFEST_SHA256.json` 기준으로 전체 파일을 사전 검증·백업·복사·재검증하도록 개편
4. **검증 요약**:
   - **완료(정적/자동 검증)**: JS 구문, 인라인 스크립트, HTML 태그 균형, `sw.js` SHELL(94개)/COHORT(44개) 리소스 실존, `DATA_MANIFEST.json`(32개) 및 `MANIFEST_SHA256.json`(123개) 해시 100% 일치
   - **미검증(실기기)**: PC Microsoft Edge 및 iPhone Safari 실제 브라우저 렌더링·Service Worker 오프라인 전환은 `DEVICE_TEST_GUIDE.txt` 절차에 따른 실기기 확인 대기 중
