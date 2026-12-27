// 分卷只提供內容。目錄由前一個 defer script 提供，整包回退後一律讀整包。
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
          'BIBLE_LINKS', 'BOOK_INTRO', 'CHARACTERS'].every(k => globalThis[k] != null)) return false;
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

  let wholeRequest;
  function loadWhole() {
    if (wholeReady()) return Promise.resolve(success);
    if (!wholeRequest) {
      wholeRequest = new Promise(resolve => {
        const script = document.createElement('script');
        const timer = setTimeout(() => resolve(failure), 20000);
        script.onload = () => {
          clearTimeout(timer);
          if (wholeReady()) resetChapterIndex();
          resolve(wholeReady() ? success : failure);
        };
        script.onerror = () => { clearTimeout(timer); resolve(failure); };
        script.src = 'content.js';
        document.head.appendChild(script);
      }).catch(() => failure);
    }
    return wholeRequest;
  }

  const indexed = validIndex();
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
      const response = await fetch('content/' + meta.file, {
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
    if (!info) return { ok: false, reason: 'none' };
    const vol = info.vol;
    if (!pending.has(vol)) {
      pending.set(vol, fetchVolume(vol).finally(() => pending.delete(vol)));
    }
    await pending.get(vol);
    return getChapter(ch) ? success : failure;
  }

  return { status, load, loadWhole, ready, available };
})();
