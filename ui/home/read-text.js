(() => {
  'use strict';
  if (window.JourneyReadText) return;
  function mount(host, book, actions) {
    const root = document.createElement('article');
    root.className = 'jh-text';
    function add(tag, text, parent = root) {
      const el = document.createElement(tag);
      el.textContent = text;
      parent.append(el);
      return el;
    }
    const { content, bibleLink, readTime, key } = book;
    const guide = content.guide || {};
    add('h2', book.label);
    function mark(source) {
      if (!host) return;
      actions.markRead(source);
      if (host) update(actions.read(key));
    }
    const advice = add('p', '建議先讀整章，再往下走。');
    if (bibleLink) {
      const link = add('a', readTime ? '到 Bible.com 讀整章（約 ' + readTime + ' 分鐘）' : '到 Bible.com 讀整章');
      link.href = bibleLink;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.addEventListener('click', () => mark('bible_com'));
    }
    const read = add('button', '');
    read.addEventListener('click', () => { if (read.getAttribute('aria-disabled') !== 'true') mark('already'); });
    const note = add('p', '');
    if (bibleLink) add('p', '離開後頁面可能重新載入，還沒存下的默想會消失。').className = 'jh-warning';
    function section(label, text, parent = root) {
      if (!text) return;
      add('h3', label, parent);
      add('p', text, parent);
    }
    section('今日金句', content.verse);
    if (content.verse && book.verseRef) add('cite', book.verseRef);
    section('導讀', guide.intro);
    if (guide.focus) {
      const focus = add('section','');
      focus.className = 'jh-focus';
      section('今天看這裡', guide.focus, focus);
    }
    function fold(list, title) {
      if (!Array.isArray(list)) return;
      const rows = list.filter(x => x && String(x).trim());
      if (!rows.length) return;
      const box = add('details', '');
      add('summary', title(rows.length), box);
      for (const row of rows) add('p', typeof row === 'string' ? row : [row.nodes, row.text].filter(Boolean).join('　').replace(/\s*✦/,'（今天聚焦在這段）'), box);
    }
    fold(guide.outline, n => '段落大綱（共 ' + n + ' 段）');
    fold(guide.hard, n => '難處說明（共 ' + n + ' 條）');
    const next = add('button', '');
    next.className = 'jh-next';
    next.addEventListener('click', () => host && actions.nextStep());
    function update(b) {
      if (!host) return;
      read.setAttribute('aria-disabled',String(!!b.readDone));
      read.textContent = b.readDone ? '已讀 🏅' : '我已經讀過整章';
      advice.hidden = b.readDone || b.late;
      note.hidden = b.readDone;
      note.textContent = b.xpReady ? '點連結或按「我已經讀過整章」，會記為已讀，加 15 XP。' :
        '點連結或按「我已經讀過整章」，會記為已讀；這章不再加 XP。';
      next.textContent = b.nextText;
    }
    update(book);
    host.replaceChildren(root);
    return { update, unmount() { root.remove(); host = null; } };
  }
  window.JourneyReadText = Object.freeze({ version: '1', mount });
})();
