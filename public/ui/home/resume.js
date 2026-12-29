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
  function restore(host, y, reading, done) {
    const end = Date.now() + 4000;
    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    let timer, readyAt, attempted = false;
    function stop() {
      clearTimeout(timer);
      for (const type of inputs) window.removeEventListener(type, stop, true);
    }
    function check() {
      const now = Date.now();
      if (now >= end) return stop();
      if (document.readyState === 'complete') readyAt ??= now + 100;
      if (now >= readyAt) {
        const el = reading ? host.querySelector('.jr-proceed, .jh-text') : document.getElementById('scenario-lbl');
        if (el?.getClientRects().length && document.documentElement.scrollHeight >= window.innerHeight + y) {
          if (attempted && Math.abs(window.scrollY - y) <= 2) {
            stop();
            return done();
          }
          window.scrollTo({ top: y, behavior: 'instant' });
          attempted = true;
        }
      }
      timer = setTimeout(check, Math.min(50, end - now));
    }
    for (const type of inputs) window.addEventListener(type, stop, true);
    check();
    return stop;
  }
  window.JourneyResume = Object.freeze({ version: '1', check, restore });
})();
