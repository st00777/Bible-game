// 前一個 defer script 提供整包或目錄。整包模式與回退後都只讀整包。
globalThis.ContentStore = (() => {
  'use strict';
  const pending = new Map();
  const success = { ok: true };
  const failure = { ok: false, reason: 'network' };
  const wholeReady = () => typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS) && CHAPTERS.length > 0;

  function validIndex() {
    if (!Array.isArray(globalThis.CHAPTER_INDEX) || !CHAPTER_INDEX.length ||
        !globalThis.CONTENT_VOLUMES || !Array.isArray(globalThis.BOOKS) ||
        !['GAME_VERSION', 'SUPPRESS_VERSION_POPUP', 'AI_FALLBACK_TEXT', 'VERSION_NOTES',
          'BIBLE_LINKS'].every(k => globalThis[k] != null)) return false;
    const ids = new Set();
    for (const row of CHAPTER_INDEX) {
      if (!row || row.chapter == null || ids.has(row.chapter) ||
          !['sceneEmoji', 'reflectionTitle', 'baseItem', 'bonusItem'].every(k => Object.prototype.hasOwnProperty.call(row, k))) return false;
      const meta = CONTENT_VOLUMES[row.vol];
      if (!meta || !/^[A-Z0-9_]+(?:-\d+)?$/.test(row.vol) ||
          meta.file !== 'vol/' + row.vol + '.json' || !/^[a-f0-9]{64}$/.test(meta.sha256) ||
          !Array.isArray(meta.chapters) || !meta.chapters.includes(row.chapter)) return false;
      ids.add(row.chapter);
    }
    // 雙向核對。缺一列的目錄不能把有內容的日期誤判為尚未供應。
    const expected = new Set();
    for (const meta of Object.values(CONTENT_VOLUMES)) {
      if (!Array.isArray(meta?.chapters) || !meta.chapters.length) return false;
      for (const id of meta.chapters) {
        if (expected.has(id) || !ids.has(id)) return false;
        expected.add(id);
      }
    }
    return expected.size === ids.size;
  }

  const assets = document.currentScript?.dataset || {};
  const wholeMode = assets.mode === 'whole';
  // 整包與附表可能比頁面新。即使舊頁面帶有舊指紋，也由各自的結構檢查判斷。
  function inject(url, timeout, check) {
    return new Promise(resolve => {
      const script = document.createElement('script');
      const timer = setTimeout(() => { script.remove(); resolve(failure); }, timeout);
      script.onload = () => { clearTimeout(timer); resolve(check() ? success : failure); };
      script.onerror = () => { clearTimeout(timer); resolve(failure); };
      script.src = url;
      document.head.appendChild(script);
    }).catch(() => failure);
  }

  let wholeRequest;
  function loadWhole() {
    if (wholeReady()) return Promise.resolve(success);
    if (!wholeRequest) {
      wholeRequest = inject(assets.whole || 'content.js', 20000, () => {
        if (!wholeReady()) return false;
        resetChapterIndex();
        return true;
      });
    }
    return wholeRequest;
  }

  const extraReady = () => typeof BOOK_INTRO !== 'undefined' && typeof CHARACTERS !== 'undefined';
  let extraRequest, idleScheduled = false;
  function loadExtra() {
    if (extraReady()) return Promise.resolve(success);
    if (wholeMode) return Promise.resolve(failure);
    if (!extraRequest) {
      extraRequest = inject(assets.extra || 'content/extra.js', 8000, extraReady)
        .finally(() => { extraRequest = null; });
    }
    return extraRequest;
  }

  function deferExtra() {
    if (wholeMode || idleScheduled || extraReady()) return;
    idleScheduled = true;
    const start = () => { if (!extraReady() && !extraRequest) loadExtra(); };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(start);
    else setTimeout(start, 1000);
  }

  // 舊 app 在 DOMContentLoaded 同步取整包。只攔下混版的那一次，資料到齊才交給舊開機流程。
  document.addEventListener?.('DOMContentLoaded', event => {
    if (globalThis.SPLIT_APP || wholeReady() || typeof initApp !== 'function') return;
    event.stopImmediatePropagation();
    loadWhole().then(result => {
      if (result.ok) document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
      else {
        const retry = document.createElement('button');
        retry.textContent = '這章還沒載入，請再試一次';
        retry.onclick = () => location.reload();
        document.body.prepend(retry);
      }
    });
  }, { capture: true, once: true });

  const indexed = !wholeMode && validIndex();
  if (!indexed && !wholeReady()) {
    // 目錄缺失時，既有開機公告佇列不能取用不存在的版號。整包的 const 會接手。
    globalThis.GAME_VERSION = '';
    globalThis.SUPPRESS_VERSION_POPUP = true;
  }
  const available = () => indexed || wholeReady();
  const ready = available() ? Promise.resolve(success) : loadWhole();

  function status(ch) {
    if (getChapter(ch)) return 'ready';
    return available() && getChapterInfo(ch) ? 'listed' : 'none';
  }

  async function readVolume(vol, retry) {
    const meta = CONTENT_VOLUMES[vol];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('content/' + meta.file + '?v=' + meta.sha256.slice(0, 10), {
        signal: controller.signal, cache: retry ? 'reload' : 'default'
      });
      if (!response.ok) return false;
      const bytes = await response.arrayBuffer();
      const hash = await crypto.subtle.digest('SHA-256', bytes);
      const digest = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, '0')).join('');
      if (digest !== meta.sha256) return false;
      const data = JSON.parse(new TextDecoder().decode(bytes));
      if (data.vol !== vol || !Array.isArray(data.chapters) ||
          data.chapters.length !== meta.chapters.length ||
          !data.chapters.every((c, i) => c.chapter === meta.chapters[i] && getChapterInfo(c.chapter)?.vol === vol)) return false;
      if (!wholeReady()) registerChapters(data.chapters);
      return true;
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchVolume(vol) {
    for (const retry of [false, true]) {
      if (wholeReady()) return;
      try { if (await readVolume(vol, retry)) return; }
      catch { /* 逾時、非 JSON、指紋不可用：依同一順序重試與回退 */ }
    }
    await loadWhole();
  }

  async function load(ch) {
    if (!available() && !(await ready).ok) return failure;
    if (getChapter(ch)) return success;
    const info = getChapterInfo(ch);
    if (wholeMode || !info) return { ok: false, reason: 'none' };
    const vol = info.vol;
    if (!pending.has(vol)) {
      pending.set(vol, fetchVolume(vol).finally(() => pending.delete(vol)));
    }
    await pending.get(vol);
    return getChapter(ch) ? success : failure;
  }

  return { status, load, loadWhole, ready, available, extraReady, loadExtra, deferExtra };
})();
