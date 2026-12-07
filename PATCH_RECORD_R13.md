# FRAME ATLAS R13 patch record

Build: `v14.29-20261206-r13-regression-locked-ui`
Parent: `v14.28-20261206-r12-home-image-stability`
Status: review candidate; not published.

## Changes
- Force the existing intro creator credit visible at desktop and mobile widths.
- Keep four home navigation cards in one desktop row; use two columns on compact screens.
- Restore two equal-width home content panels: “새로 추가한 장소” and “최근 저장한 장소”.
- Reset the cached home hero selection once on first home entry so `heroPlace()` performs a fresh random selection.
- Align card “상세보기” and “비교에 담기” actions horizontally in the card action area, following the published Stage24-A card action layout.
- Keep the R12 image overlays, original image archive, C-13/C-14 workflows, catalog data, shoot cases, reference records, and personal data schema unchanged.

## Validation
- 63/63 automated regression tests passed.
- 61 standalone JS/CJS files and 19 inline scripts passed syntax checks.
- Six protected core data files are byte-identical to the uploaded R08 source.
- Edge/iPhone rendering, external image loading, and deployment were not verified.
