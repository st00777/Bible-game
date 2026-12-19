// 模擬器測試副本專用：黃條、錯誤回報、測試帳號登入。只在 build-emu.sh 的輸出裡。
(function () {
  window.__emuErrors = [];
  window.addEventListener('error', e => window.__emuErrors.push('error: ' + e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  window.addEventListener('unhandledrejection', e => window.__emuErrors.push('promise: ' + ((e.reason && (e.reason.code || e.reason.message)) || String(e.reason))));
  const _warn = console.warn.bind(console);
  window.__emuWarnings = [];
  console.warn = function () { try { window.__emuWarnings.push([...arguments].map(x => x && x.code ? x.code + ':' + x.message : String(x)).join(' ').slice(0, 200)); } catch (e) {} return _warn.apply(null, arguments); };
  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div');
    bar.textContent = '🧪 模擬器測試・demo-reltest・不連正式資料';
    bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99998;background:#80deea;color:#333;font:12px sans-serif;text-align:center;padding:2px;pointer-events:none';
    document.body.appendChild(bar);
  });
  // 對外的雲端函式（AI 回應、LINE 登入）一律攔下回假資料：測試文字不送到正式服務
  const _fetch = window.fetch.bind(window);
  window.fetch = function (url, opts) {
    const u = String(url && url.url || url);
    if (/cloudfunctions\.net|\.run\.app|aiReflection|lineLogin/.test(u)) {
      return Promise.resolve(new Response(JSON.stringify({ aiResponse: '（模擬器測試的假 AI 回應）', isFallback: false }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }
    if (!/^(\/|https?:\/\/(127\.0\.0\.1|localhost)|[^:]+$)/.test(u)) window.__emuErrors.push('blocked-external-fetch: ' + u.slice(0, 80));
    return _fetch(url, opts);
  };
  const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
  window.__emu = {
    // 測試帳號 test-A／test-B…：沒有就在 Auth 模擬器建立，再登入（走 app 自己的 onAuthStateChanged）
    async login(k) {
      const email = `test-${k.toLowerCase()}@example.test`, password = 'reltest-only';
      await fetch(`${AUTH}/accounts:signUp?key=demo-key`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, displayName: '測試' + k, returnSecureToken: true }) }).catch(() => {});
      const r = await firebase.auth().signInWithEmailAndPassword(email, password);
      return r.user.uid;
    },
    logout() { return firebase.auth().signOut(); },
    // 完成一章（同 harness）：有默想走送出→AI→領取綠鈕；沒有就直接 finalizeCompletion。回傳領獎畫面出現的毫秒數或失敗原因
    async complete(ch, refl) {
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      const waitFor = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (fn()) return true; } catch (e) {} await sleep(100); } return false; };
      document.querySelectorAll('.overlay.show').forEach(o => o.classList.remove('show'));
      selectChapter(ch); sessionChoice = 'A'; choiceConfirmed = true;
      document.getElementById('refl-text').value = refl || '';
      const t0 = Date.now();
      if (refl) {
        completeDevotional();
        if (!await waitFor(() => [...document.querySelectorAll('#ai-resp .green-btn')].some(b => b.textContent.includes('完成靈修')), 25000)) return 'no-claim-button';
        [...document.querySelectorAll('#ai-resp .green-btn')].find(b => b.textContent.includes('完成靈修')).click();
      } else finalizeCompletion();
      const ok = await waitFor(() => document.getElementById('reward-overlay').classList.contains('show'), 20000);
      return ok ? 'reward-in-' + (Date.now() - t0) + 'ms' : 'reward-not-shown';
    },
    setup(name) { document.getElementById('setup-name').value = name; finishSetup(); document.querySelectorAll('.overlay.show').forEach(o => o.classList.remove('show')); },
    pend() { const u = currentUser && currentUser.uid; if (!u) return null; const n = k => { try { return JSON.parse(localStorage.getItem(k) || '[]').length; } catch (e) { return '?'; } }; return { ch: n('chapter_pending_v1:' + u), refl: n('refl_pending_v1:' + u), chHasText: (localStorage.getItem('chapter_pending_v1:' + u) || '').includes('默想') }; },
    local() { return { owner: localStorage.getItem('bible_state_owner'), name: state.name, completed: Object.keys(state.completed || {}).sort() }; },
    // 斷網請停掉 netproxy.py（disableNetwork 擋不到交易，不能拿來模擬斷網）；恢復後呼叫 online() 模擬瀏覽器的 online 事件
    online() { window.dispatchEvent(new Event('online')); },
  };
})();
