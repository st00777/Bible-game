(() => {
  'use strict';
  if (window.JourneyResume) return;
  function check(raw, context) {
    try {
      const { owner, now, completed, isReady } = context;
      if (typeof raw !== 'string' || typeof owner !== 'string' || !owner || !Number.isFinite(now)) return null;
      const record = JSON.parse(raw);
      const { key, readerOpen, scrollY, at } = record;
      if (record.owner !== owner || typeof key !== 'string' || !key.trim() ||
          typeof readerOpen !== 'boolean' || !Number.isFinite(scrollY) || scrollY < 0 ||
          !Number.isFinite(at) || now - at > 3600000 || at - now >= 60000 ||
          completed[key] || !isReady(key)) return null;
      return Object.freeze({ key, readerOpen, scrollY });
    } catch { return null; }
  }
  window.JourneyResume = Object.freeze({ version: '1', check });
})();
