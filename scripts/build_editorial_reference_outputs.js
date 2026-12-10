#!/usr/bin/env node
'use strict';
/*
 * FRAME ATLAS 3.0 — generate app-facing and gallery-facing editorial metadata/library
 * from assets/editorial-reference-master.json and assets/place-content-relations.js.
 * Do not hand-edit generated assets/editorial-reference-meta.js or assets/editorial-reference-library.js.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const masterPath = path.join(root, 'assets', 'editorial-reference-master.json');
const relationsPath = path.join(root, 'assets', 'place-content-relations.js');
const metaPath = path.join(root, 'assets', 'editorial-reference-meta.js');
const libraryPath = path.join(root, 'assets', 'editorial-reference-library.js');
const galleryPath = path.join(root, 'editorial-reference-gallery.html');
const runtimePath = path.join(root, 'assets', 'editorial-reference-runtime-v14.20-r01.json');
const mode = process.argv.includes('--check') ? 'check' : 'write';

const master = JSON.parse(fs.readFileSync(masterPath, 'utf8'));
const appCategories = master.appCategories || [];
const gallery = master.galleryData || {};
const references = gallery.references || [];
const appCategoryMap = new Map(appCategories.map(c => [c.id, c]));
const subcategoryMap = new Map((gallery.subcategories || []).map(c => [c.id, c]));

let relationEditorial = null;
if (fs.existsSync(relationsPath)) {
  const relCtx = { window: {} };
  vm.runInNewContext(fs.readFileSync(relationsPath, 'utf8'), relCtx);
  relationEditorial = relCtx.window.FRAME_ATLAS_RELATIONS || null;
}

function hasConfirmedPlaceRelation(r) {
  if (!r || !r.id) return false;
  if (relationEditorial && typeof relationEditorial.forSubject === 'function') {
    const rels = relationEditorial.forSubject('editorial', r.id) || [];
    if (rels.some(rel => rel && rel.role !== 'VISUAL_REFERENCE' && rel.reviewStatus === '확인 완료')) return true;
  }
  return Array.isArray(r.confirmedPlaceIds) && r.confirmedPlaceIds.length > 0;
}

function isEditorialEligible(r) {
  const kind = new Set(Array.isArray(r.referenceKindTagIds) ? r.referenceKindTagIds : []);
  const allowed = kind.has('tax-kind-fashion-editorial') || kind.has('tax-kind-brand-campaign') || kind.has('tax-kind-photographer-portfolio');
  const body = [r.title, r.credit, r.study, r.technique, r.visualDescription, r.classificationEvidence, r.sourceAuditNotes, r.kind]
    .filter(Boolean).join(' ');
  const styleEvidence = /(model|모델|인물|착장|의상|스타일링|포즈|dress|coat|garment|outfit|wearing|look|실루엣|fashion|campaign|editorial|lookbook|패션 화보|드레스|수트)/i.test(body)
    || r.editorialEvidenceStatus === 'verified-by-source-kind';
  return r.recordStatus === 'active'
    && allowed
    && styleEvidence
    && r.placeHeroImageEligible !== true
    && (r.autoAssignToPlaces !== true || hasConfirmedPlaceRelation(r));
}

function toAppReference(r) {
  const appIds = Array.isArray(r.frameAtlasCategoryIds) ? r.frameAtlasCategoryIds : [];
  const appLabels = appIds.map(id => appCategoryMap.get(id)?.label || id);
  const subIds = [...new Set([r.primarySubcategoryId, ...(Array.isArray(r.secondarySubcategoryIds) ? r.secondarySubcategoryIds : [])].filter(id => id && subcategoryMap.has(id)))];
  const subLabels = subIds.map(id => subcategoryMap.get(id).label);
  return {
    ...r,
    legacyCategoryIds: Array.isArray(r.legacyCategoryIds) ? r.legacyCategoryIds : [],
    editorialSubcategoryIds: subIds,
    editorialSubcategoryLabels: subLabels,
    categoryIds: appIds,
    categoryLabels: appLabels
  };
}

function buildOutputs() {
  const appRefs = references.map(toAppReference);
  const refsObject = Object.fromEntries(appRefs.map(r => [r.id, r]));
  const generatedCategories = appCategories.map(c => {
    const ids = appRefs.filter(r => Array.isArray(r.categoryIds) && r.categoryIds.includes(c.id)).map(r => r.id);
    const titles = ids.map(id => refsObject[id]?.title || id);
    return {
      ...c,
      refIds: ids,
      referenceIds: ids,
      representativeReferenceIds: ids,
      referenceTitles: titles
    };
  });
  const activeIds = appRefs.filter(isEditorialEligible).map(r => r.id).sort();
  const recordStatusActiveCount = references.filter(r => r && r.recordStatus === 'active').length;
  const isActiveCardTrueCount = references.filter(r => r && r.isActiveCard === true).length;
  const archivedOrExcludedCount = references.length - activeIds.length;

  const masterMeta = {
    schemaVersion: master.schemaVersion,
    release: master.release,
    galleryReferences: references.length,
    activeReferences: activeIds.length,
    activeRecordStatusCount: recordStatusActiveCount,
    isActiveCardTrueCount: isActiveCardTrueCount,
    archivedOrExcludedReferences: archivedOrExcludedCount,
    appCategories: appCategories.length
  };
  const taxonomyObj = {
    majorCategories: gallery.majorCategories || [],
    subcategories: gallery.subcategories || [],
    facets: gallery.facets || {},
    schemaVersion: gallery.schemaVersion || '',
    taxonomySchemaVersion: gallery.schemaVersion || ''
  };

  const libraryContent = [
    '/* AUTO-GENERATED by scripts/build_editorial_reference_outputs.js from assets/editorial-reference-master.json. Do not edit manually. */',
    `window.FRAME_ATLAS_EDITORIAL_MASTER_META = ${JSON.stringify(masterMeta)};`,
    `window.FRAME_ATLAS_EDITORIAL_CATEGORIES = ${JSON.stringify(generatedCategories)};`,
    `window.FRAME_ATLAS_EDITORIAL_REFERENCES = ${JSON.stringify(refsObject)};`,
    `window.FRAME_ATLAS_EDITORIAL_ACTIVE_IDS = ${JSON.stringify(activeIds)};`,
    `window.FRAME_ATLAS_EDITORIAL_TAXONOMY = ${JSON.stringify(taxonomyObj)};`,
    ''
  ].join('\n');

  const metaContent = [
    '/* AUTO-GENERATED by scripts/build_editorial_reference_outputs.js from assets/editorial-reference-master.json (lightweight metadata). Do not edit manually. */',
    `window.FRAME_ATLAS_EDITORIAL_MASTER_META = ${JSON.stringify(masterMeta)};`,
    `window.FRAME_ATLAS_EDITORIAL_CATEGORIES = ${JSON.stringify(generatedCategories)};`,
    `window.FRAME_ATLAS_EDITORIAL_ACTIVE_IDS = ${JSON.stringify(activeIds)};`,
    `window.FRAME_ATLAS_EDITORIAL_TAXONOMY = ${JSON.stringify(taxonomyObj)};`,
    'window.FRAME_ATLAS_EDITORIAL_REFERENCES = window.FRAME_ATLAS_EDITORIAL_REFERENCES || {};',
    ''
  ].join('\n');

  return { libraryContent, metaContent, activeIds, recordStatusActiveCount, isActiveCardTrueCount, archivedOrExcludedCount };
}

const out = buildOutputs();
const expected = new Map([
  [libraryPath, out.libraryContent],
  [metaPath, out.metaContent]
]);

const diffs = [];
for (const [filePath, content] of expected.entries()) {
  const exists = fs.existsSync(filePath);
  const same = exists && fs.readFileSync(filePath, 'utf8') === content;
  if (!same) diffs.push(path.relative(root, filePath));
  if (mode === 'write' && !same) fs.writeFileSync(filePath, content, 'utf8');
}

const staticHtml = fs.existsSync(galleryPath) ? fs.readFileSync(galleryPath, 'utf8') : '';
const staticCardCount = (staticHtml.match(/class="[^"]*static-card[^"]*"/g) || []).length;
const runtimeRefs = fs.existsSync(runtimePath) ? (JSON.parse(fs.readFileSync(runtimePath, 'utf8')).references || []) : [];
const runtimeEligibleCount = runtimeRefs.filter(isEditorialEligible).length;

if (mode === 'check' && diffs.length) {
  console.error('Generated editorial outputs are out of sync:', diffs.join(', '));
  process.exitCode = 1;
} else {
  process.stdout.write(JSON.stringify({
    status: (mode === 'check' && diffs.length) ? 'FAIL' : 'PASS',
    mode,
    changedFiles: mode === 'write' ? diffs : [],
    differences: mode === 'check' ? diffs : [],
    totalReferences: references.length,
    uniqueReferenceIds: new Set(references.map(r => r.id)).size,
    recordStatusActive: out.recordStatusActiveCount,
    isActiveCardTrue: out.isActiveCardTrueCount,
    editorialActiveEligible: out.activeIds.length,
    archivedOrExcluded: out.archivedOrExcludedCount,
    staticPreviewCards: staticCardCount,
    runtimeJsonReferences: runtimeRefs.length,
    runtimeJsonEligible: runtimeEligibleCount
  }, null, 2) + '\n');
}
