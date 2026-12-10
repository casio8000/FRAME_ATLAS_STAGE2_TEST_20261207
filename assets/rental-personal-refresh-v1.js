/* FRAME ATLAS stage24-a | Personal rental refresh patch
 * Designed to load after the existing application scripts.
 * Does not replace catalog rentalInfo; it only improves state.rentalUpdates.
 */
(function () {
  'use strict';
  if (window.__faRentalPersonalRefreshV1) return;
  window.__faRentalPersonalRefreshV1 = true;

  function nextHistoryWarnedThreshold(historyLen, prevWarnedCount) {
    var threshold = Math.floor((Number(historyLen) || 0) / 50) * 50;
    var prev = Number(prevWarnedCount) || 0;
    return threshold >= 50 && threshold > prev ? threshold : 0;
  }
  var TRACKED_FIELDS = [
    'offerName', 'importance', 'statusLabel', 'unit', 'amount', 'vatLabel',
    'minHours', 'deposit', 'permissionNote', 'checkedAt', 'extraConditions',
    'sourceNote', 'sourceUrl'
  ];

  function localDateISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function safeHttpUrl(value) {
    var raw = String(value || '').trim();
    if (!raw) return '';
    try {
      var url = new URL(raw, location.href);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
    } catch (_) {
      return '';
    }
  }

  function showMessage(message) {
    if (typeof toast === 'function') toast(message);
    else window.alert(message);
  }

  function field(form, key) {
    return form.querySelector('[data-rf="' + key + '"]');
  }

  function value(form, key) {
    var node = field(form, key);
    return String(node && node.value || '').trim();
  }

  function historySnapshot(record) {
    var item = {};
    TRACKED_FIELDS.forEach(function (key) { item[key] = record && record[key] != null ? record[key] : ''; });
    return item;
  }

  function changed(previous, next) {
    return TRACKED_FIELDS.some(function (key) {
      return String(previous && previous[key] != null ? previous[key] : '') !== String(next[key] != null ? next[key] : '');
    });
  }

  function ensureRentalState() {
    if (!state.rentalUpdates || typeof state.rentalUpdates !== 'object' || Array.isArray(state.rentalUpdates)) {
      state.rentalUpdates = {};
    }
  }

  function saveRentalRecord(placeId, form) {
    ensureRentalState();
    var status = value(form, 'status') || '문의 견적';
    var amount = value(form, 'amount');
    if ((status === '공개 가격' || status === '업체 확인 가격') && (!amount || amount === '문의')) {
      showMessage('확정 금액이 없습니다. 금액을 입력하거나 가격 상태를 ‘문의 견적’으로 바꿔 주세요.');
      var amountField = field(form, 'amount');
      if (amountField) amountField.focus();
      return;
    }

    var sourceUrlRaw = value(form, 'sourceUrl');
    var sourceUrl = safeHttpUrl(sourceUrlRaw);
    if (sourceUrlRaw && !sourceUrl) {
      showMessage('출처 URL은 http:// 또는 https:// 주소만 저장할 수 있습니다.');
      var sourceField = field(form, 'sourceUrl');
      if (sourceField) sourceField.focus();
      return;
    }

    var checkedAt = value(form, 'checkedAt') || localDateISO();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(checkedAt) || Number.isNaN(Date.parse(checkedAt + 'T00:00:00'))) {
      showMessage('확인일을 올바른 날짜로 입력해 주세요.');
      var dateField = field(form, 'checkedAt');
      if (dateField) dateField.focus();
      return;
    }

    var next = {
      offerName: value(form, 'offerName') || '스튜디오 전체 대관',
      importance: value(form, 'importance') || 'normal',
      statusLabel: status,
      unit: value(form, 'unit') || 'hour',
      amount: amount || '문의',
      vatLabel: value(form, 'vatLabel') || 'VAT 확인',
      minHours: value(form, 'minHours'),
      deposit: value(form, 'deposit'),
      permissionNote: value(form, 'permissionNote') || '확인 필요',
      checkedAt: checkedAt,
      extraConditions: value(form, 'extraConditions'),
      sourceNote: value(form, 'sourceNote'),
      sourceUrl: sourceUrl,
      history: []
    };

    var previousMap = state.rentalUpdates;
    var previous = previousMap[placeId] || null;
    var history = previous && Array.isArray(previous.history) ? previous.history.slice() : [];
    if (previous && changed(previous, next)) history.push(historySnapshot(previous));
    next.history = history;
    var prevWarned = previous && Number(previous.historyWarnedCount) ? Number(previous.historyWarnedCount) : 0;
    var crossedSaveThreshold = nextHistoryWarnedThreshold(next.history.length, prevWarned);
    if (crossedSaveThreshold) next.historyWarnedCount = crossedSaveThreshold;
    else if (prevWarned > 0) next.historyWarnedCount = prevWarned;

    state.rentalUpdates = Object.assign({}, previousMap, (function () {
      var item = {}; item[placeId] = next; return item;
    })());

    if (typeof saveState !== 'function' || saveState() !== true) {
      state.rentalUpdates = previousMap;
      return;
    }

    if (crossedSaveThreshold) { showMessage('대관료 확인 기록을 저장했습니다. (이력 ' + next.history.length + '건 누적 · ' + crossedSaveThreshold + '건 도달 — 더보기 > JSON 백업을 권장합니다)'); }
    else showMessage('이 기기에 최신 대관료 확인 기록을 저장했습니다.');
    var place = typeof placeById === 'function' ? placeById(placeId) : null;
    if (place && typeof view !== 'undefined' && view === 'detail' && typeof renderDetail === 'function') renderDetail(place);
  }

  function resetRentalRecord(placeId) {
    ensureRentalState();
    var previousMap = state.rentalUpdates;
    if (!Object.prototype.hasOwnProperty.call(previousMap, placeId)) return;
    var nextMap = Object.assign({}, previousMap);
    delete nextMap[placeId];
    state.rentalUpdates = nextMap;
    if (typeof saveState !== 'function' || saveState() !== true) {
      state.rentalUpdates = previousMap;
      return;
    }
    showMessage('개인 대관료 확인 기록을 초기화했습니다.');
    var place = typeof placeById === 'function' ? placeById(placeId) : null;
    if (place && typeof view !== 'undefined' && view === 'detail' && typeof renderDetail === 'function') renderDetail(place);
  }

  function makeSourceLink(url, label) {
    var href = safeHttpUrl(url);
    if (!href) return null;
    var link = document.createElement('a');
    link.className = 'fa-rental-source-link';
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = label;
    return link;
  }

  function decorateRentalPanel(panel) {
    var form = panel.querySelector('.rental-update-form');
    if (!form) return;
    var placeId = String(form.getAttribute('data-rental-form') || '');
    if (!placeId) return;
    var record = state && state.rentalUpdates && state.rentalUpdates[placeId] || null;

    var status = field(form, 'status');
    if (!record && status && status.value === '공개 가격') status.value = '문의 견적';
    var dateField = field(form, 'checkedAt');
    if (dateField && !dateField.value) dateField.value = localDateISO();

    var noteField = field(form, 'sourceNote');
    if (noteField) {
      var noteLabel = noteField.closest('label');
      if (noteLabel) {
        Array.prototype.forEach.call(noteLabel.childNodes, function (node) {
          if (node.nodeType === 3 && /확인 출처 메모/.test(node.nodeValue || '')) node.nodeValue = '확인 메모';
        });
        if (!field(form, 'sourceUrl')) {
          var urlLabel = document.createElement('label');
          urlLabel.className = 'is-full';
          urlLabel.appendChild(document.createTextNode('확인 출처 URL'));
          var urlInput = document.createElement('input');
          urlInput.type = 'url';
          urlInput.setAttribute('data-rf', 'sourceUrl');
          urlInput.placeholder = 'https://…';
          urlInput.autocomplete = 'url';
          urlInput.value = record && record.sourceUrl || '';
          urlLabel.appendChild(urlInput);
          var actionRow = form.querySelector('button[data-rental-save]');
          var actionLabel = actionRow && actionRow.closest('div.is-full');
          form.insertBefore(urlLabel, actionLabel || null);
        }
      }
    }

    var diffBox = panel.querySelector('.rental-diff-box');
    if (!diffBox || !record) return;
    if (record.sourceUrl && !diffBox.querySelector('.fa-rental-current-source')) {
      var currentLink = makeSourceLink(record.sourceUrl, '확인 원문 링크 ↗');
      if (currentLink) {
        currentLink.classList.add('fa-rental-current-source');
        var currentWrap = document.createElement('div');
        currentWrap.appendChild(currentLink);
        diffBox.appendChild(currentWrap);
      }
    }
    if (!diffBox.querySelector('.fa-rental-quick-actions')) {
      var quickRow = document.createElement('div');
      quickRow.className = 'fa-rental-quick-actions';
      var reconfirmBtn = document.createElement('button');
      reconfirmBtn.type = 'button';
      reconfirmBtn.className = 'btn btn-outline btn-sm';
      reconfirmBtn.setAttribute('data-rental-reconfirm', placeId);
      reconfirmBtn.textContent = record.checkedAt === localDateISO() ? '오늘 확인 완료됨' : '오늘 날짜로 재확인 완료';
      if (record.checkedAt === localDateISO()) reconfirmBtn.disabled = true;
      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-outline btn-sm';
      copyBtn.setAttribute('data-rental-copy', placeId);
      copyBtn.textContent = '대관료 요약 복사';
      quickRow.appendChild(reconfirmBtn);
      quickRow.appendChild(copyBtn);
      diffBox.appendChild(quickRow);
    }
    var historyList = diffBox.querySelector('ul');
    var history = Array.isArray(record.history) ? record.history.slice().reverse() : [];
    if (historyList) {
      Array.prototype.forEach.call(historyList.children, function (li, index) {
        var entry = history[index];
        if (!entry || !entry.sourceUrl || li.querySelector('.fa-rental-history-source')) return;
        var link = makeSourceLink(entry.sourceUrl, '원문 ↗');
        if (link) { link.classList.add('fa-rental-history-source'); li.appendChild(document.createTextNode(' · ')); li.appendChild(link); }
      });
    }
  }

  function decorateAll() {
    if (!document || !document.querySelectorAll) return;
    document.querySelectorAll('.rental-info-panel').forEach(decorateRentalPanel);
  }

  function reconfirmRentalToday(placeId) {
    ensureRentalState();
    var previousMap = state.rentalUpdates;
    var previous = previousMap[placeId];
    if (!previous) return;
    var today = localDateISO();
    if (previous.checkedAt === today) {
      showMessage('이미 오늘(' + today + ') 날짜로 확인되어 있습니다.');
      return;
    }
    var history = Array.isArray(previous.history) ? previous.history.slice() : [];
    history.push(historySnapshot(previous));
    var prevWarnedReconfirm = previous && Number(previous.historyWarnedCount) ? Number(previous.historyWarnedCount) : 0;
    var crossedReconfirmThreshold = nextHistoryWarnedThreshold(history.length, prevWarnedReconfirm);
    var next = Object.assign({}, previous, { checkedAt: today, history: history });
    if (crossedReconfirmThreshold) next.historyWarnedCount = crossedReconfirmThreshold;
    else if (prevWarnedReconfirm > 0) next.historyWarnedCount = prevWarnedReconfirm;
    state.rentalUpdates = Object.assign({}, previousMap, (function () { var o = {}; o[placeId] = next; return o; })());
    if (typeof saveState !== 'function' || saveState() !== true) {
      state.rentalUpdates = previousMap;
      return;
    }
    if (crossedReconfirmThreshold) { showMessage('확인일을 오늘(' + today + ')로 갱신했습니다. (이력 ' + next.history.length + '건 누적 · ' + crossedReconfirmThreshold + '건 도달 — JSON 백업을 권장합니다)'); }
    else showMessage('확인일을 오늘(' + today + ')로 갱신했습니다.');
    var place = typeof placeById === 'function' ? placeById(placeId) : null;
    if (place && typeof view !== 'undefined' && view === 'detail' && typeof renderDetail === 'function') renderDetail(place);
  }

  function copyRentalSummary(placeId) {
    var record = state && state.rentalUpdates && state.rentalUpdates[placeId];
    if (!record) return;
    var place = typeof placeById === 'function' ? placeById(placeId) : null;
    var unitMap = { hour: '/시간', booking: '/회', day: '/일', half_day: '/반일', full_day: '/종일' };
    var parts = [
      '[' + (place && place.name ? place.name : placeId) + ']',
      (record.offerName || '기본 대관 상품') + ': ' + (record.amount || '문의') + (unitMap[record.unit] || ''),
      record.statusLabel || '',
      record.vatLabel || '',
      record.minHours ? '최소 ' + record.minHours + '시간' : '',
      record.deposit ? '보증금 ' + record.deposit : '',
      record.permissionNote ? '허가: ' + record.permissionNote : '',
      record.extraConditions || '',
      '확인일 ' + (record.checkedAt || localDateISO()),
      record.sourceUrl || record.sourceNote || ''
    ].filter(Boolean);
    var text = parts.join(' · ');
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        showMessage('대관료 요약을 클립보드에 복사했습니다.');
      }).catch(function () {
        showMessage('클립보드 복사에 실패했습니다.');
      });
      return;
    }
    showMessage('대관료 요약: ' + text);
  }

  document.addEventListener('click', function (event) {
    var target = event.target && event.target.closest ? event.target.closest('[data-rental-save],[data-rental-reset],[data-rental-reconfirm],[data-rental-copy]') : null;
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
    var saveId = target.getAttribute('data-rental-save');
    var resetId = target.getAttribute('data-rental-reset');
    var reconfirmId = target.getAttribute('data-rental-reconfirm');
    var copyId = target.getAttribute('data-rental-copy');
    if (saveId) {
      var form = Array.prototype.find.call(document.querySelectorAll('[data-rental-form]'), function (node) { return node.getAttribute('data-rental-form') === saveId; });
      if (!form) { showMessage('대관료 입력 영역을 찾지 못했습니다. 화면을 다시 연 뒤 시도해 주세요.'); return; }
      saveRentalRecord(saveId, form);
    } else if (resetId) resetRentalRecord(resetId);
    else if (reconfirmId) reconfirmRentalToday(reconfirmId);
    else if (copyId) copyRentalSummary(copyId);
  }, true);

  var appRoot = document.getElementById('appContent');
  if (appRoot && typeof MutationObserver === 'function') {
    var observer = new MutationObserver(function () { decorateAll(); });
    observer.observe(appRoot, { childList: true, subtree: true });
  }
  decorateAll();

  var style = document.createElement('style');
  style.textContent = '.fa-rental-quick-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.fa-rental-source-link{display:inline-flex;align-items:center;gap:4px;margin:3px 6px 3px 0;color:var(--accent,#3f66e8);font-size:11px;font-weight:800;text-decoration:underline;text-underline-offset:2px}.rental-update-form [data-rf="sourceUrl"]{width:100%;min-width:0}';
  document.head.appendChild(style);
})();
