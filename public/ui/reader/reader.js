(() => {
  'use strict';

  function el(tag, name, ...children) {
    const node = document.createElement(tag);
    if (name) node.className = 'jr-' + name;
    node.append(...children);
    return node;
  }

  function button(act, name, ...children) {
    const node = el('button', name, ...children);
    node.type = 'button';
    node.dataset.act = act;
    return node;
  }

  function status(text = '') {
    const node = el('p', 'status', text);
    node.setAttribute('role', 'status');
    return node;
  }

  function relation(data, verses) {
    const { lead, rules, roster, total, after } = data;
    function citation({ ref, note }) {
      const text = verses?.[ref.replace(/^民 /, '')];
      const group = el('div', 'citation', el('strong', 'ref', ref));
      if (typeof text === 'string' && text.trim()) group.append(el('blockquote', 'source', text));
      else group.classList.add('jr-missing');
      group.append(el('p', 'note', note));
      return group;
    }
    const number = n => n.toLocaleString('en-US');
    const max = Math.max(...roster.map(row => row[1]));
    const chart = el('ol', 'chart');
    chart.setAttribute('aria-label', '十二支派人數，按經文順序');
    const bridge = el('h4', 'bridge', '依第 54 節：', el('span', 'rule', '人多的多分、人少的少分'));
    bridge.id = 'jr-roster-rule';
    for (const [name, n, verse] of roster) {
      const bar = el('span', 'bar');
      bar.style.width = (100 * n / max) + '%';
      const row = el('li', 'row', el('span', 'tribe', name),
        el('span', 'track', bar), el('b', 'count', number(n)), el('span', 'ref', '第 ' + verse + ' 節'));
      row.setAttribute('aria-describedby', bridge.id);
      chart.append(row);
    }
    return {
      purpose: el('section', 'purpose', el('h3', 'heading', lead.title), citation(lead)),
      roster: el('section', 'roster', bridge, el('p', 'legend', '長條表示各支派被數的人數'), chart,
        el('p', 'total', '共 ' + number(total.n) + ' 人', el('span', 'ref', total.ref))),
      rules: el('section', 'rules', ...rules.map(citation)),
      after: el('section', 'after',
        ...after.map(({ ref, note }) => el('p', 'aside', el('strong', 'ref', ref), note))),
    };
  }

  function guidePanels({ outline, hard }) {
    const panels = el('div', 'panels');
    if (outline?.length) {
      panels.append(el('details', 'panel',
        el('summary', 'summary', '段落大綱（共 ' + outline.length + ' 段）'),
        ...outline.map(({ nodes, text }) => el('p', 'detail', el('strong', 'ref', nodes), text))));
    }
    if (hard?.length) {
      const preview = Array.from(hard[0]).slice(0, 20).join('');
      panels.append(el('details', 'panel',
        el('summary', 'summary', '難處說明（共 ' + hard.length + ' 條）',
          el('span', 'preview', preview + (preview === hard[0] ? '' : '…'))),
        ...hard.map(text => el('p', 'detail', text))));
    }
    return panels;
  }

  function reading(ctx) {
    const box = el('section', 'reading');
    if (ctx.readDone) {
      box.append(status('已讀 🏅'));
      return box;
    }
    const link = el('a', 'link', '前往閱讀完整章節', el('span', 'duration', '約' + ctx.readTime + '分鐘 →'));
    link.href = ctx.bibleLink;
    link.target = '_blank';
    link.rel = 'noopener';
    link.dataset.act = 'bible_com';
    if (!ctx.isNight) box.append(el('p', 'encourage', '📖 建議先讀完整章節再開始遊戲，能讓今日靈修更有深度。'));
    box.append(el('strong', 'reward', '讀完回來可獲得閱讀勳章 +15 XP！'),
      el('p', 'optional', ctx.isNight ? '也可以直接繼續。' : '當然，你也可以直接繼續進行遊戲。'), link,
      button('already', 'already', '✅ 我已經讀過這章了',
        el('small', 'hint', '若已透過其他方式讀完這章，可點此領取獎勵（+15 XP）')));
    return box;
  }

  function mount(host, ctx, actions) {
    const { key, guide = {}, scene } = ctx;
    const start = performance.now();
    const events = new AbortController();
    const options = { signal: events.signal };
    const root = el('div', 'root');
    root.tabIndex = -1;
    if (ctx.isNight) root.classList.add('jr-night');
    const header = el('header', 'header',
      el('div', 'title', el('h2', 'chapter', ctx.full), el('span', 'time', '約 ' + ctx.readTime + ' 分鐘')),
      el('div', 'tools', button('close', 'tool', '收起'), button('font', 'tool', 'Aa 字級'),
        button('feedback', 'tool', '💬 曠野呼聲')));
    const body = el('div', 'body');
    const verse = el('blockquote', 'verse', el('p', 'quote', ctx.verse), el('cite', 'ref', ctx.verseRef));
    const figure = el('figure', 'figure');
    const diagram = key === 'NUM26' && scene?.relation && relation(scene.relation, ctx.verses);
    if (diagram) {
      // §6.5：先讓人看見分地用途，圖與導言都不能擠走第一屏。
      figure.classList.add('jr-banner');
      body.append(diagram.purpose, diagram.roster, verse, figure);
    } else {
      body.append(verse);
    }
    if (guide.intro) body.append(el('p', 'intro', guide.intro));
    if (diagram) body.append(diagram.rules, diagram.after);
    if (guide.focus) body.append(el('section', 'focus', el('h3', 'heading', '今天看這裡'), el('p', 'text', guide.focus)));

    const list = el('section', 'spots', el('h3', 'heading', ctx.isNight ? '觀察點' : '畫裡的觀察點'),
      el('span', 'optional', '可自由選讀'));
    const points = [];
    let timer, image;
    if (scene) {
      image = el('img', 'art');
      image.alt = scene.alt;
      image.style.visibility = 'hidden';
      image.decoding = 'async';
      figure.append(image);
      scene.spots.forEach(({ x, y, title, ref, text }, idx) => {
        const no = String(idx + 1);
        const marker = button('spot', 'marker', el('span', 'disc', no));
        marker.style.left = x + '%';
        marker.style.top = y + '%';
        marker.setAttribute('aria-label', no + ' ' + title);
        const seen = el('span', 'seen');
        const entry = button('spot', 'entry', el('span', 'disc', no), title, seen, el('span', 'ref', ref));
        const note = el('p', 'observation', text);
        note.id = 'jr-' + key + '-spot-' + no;
        note.hidden = true;
        for (const control of [marker, entry]) {
          control.dataset.idx = idx;
          control.setAttribute('aria-expanded', 'false');
          control.setAttribute('aria-controls', note.id);
        }
        marker.hidden = true;
        figure.append(marker);
        list.append(entry, note);
        points.push({ marker, entry, seen, note });
      });
      list.style.visibility = 'hidden';
      body.append(list);
    }
    body.append(guidePanels(guide));
    const read = reading(ctx);
    body.append(read);
    if (ctx.merged) {
      const siblings = ctx.merged.siblings.map(k => ctx.bookName + ' ' + k.slice(ctx.bookKey.length) + ' 章');
      body.append(el('p', 'notice', '今天另有' + siblings.join('、') + '，回到首頁就看得到。'));
    }
    if (ctx.done) {
      const date = ctx.doneDate?.split('-').map(Number).join('/');
      body.append(el('p', 'notice', '這章已' + (date ? '於 ' + date + ' ' : '') + '完成，這次讀不會重複計分。'));
    }
    body.append(button('proceed', 'proceed', '往下：今日情境 ↓'));
    if (ctx.bookIntro) body.append(button('book', 'book', '書卷介紹'));
    root.append(header);
    if (scene && !diagram) root.append(figure);
    root.append(body);

    function finish(next) {
      if (next) {
        actions.track('reader_proceed', { chapter: key });
        actions.proceed();
      } else {
        actions.track('reader_close', { chapter: key, dwellSec: Math.floor((performance.now() - start) / 1000) });
        actions.close();
      }
    }

    function toggle(control) {
      const idx = Number(control.dataset.idx);
      const { marker, entry, seen, note } = points[idx];
      const open = control === marker || note.hidden;
      note.hidden = !open;
      for (const item of [marker, entry]) item.setAttribute('aria-expanded', String(open));
      if (!seen.textContent) {
        seen.textContent = '已看';
        marker.setAttribute('aria-label', marker.getAttribute('aria-label') + '，已看');
        marker.classList.add('jr-seen-marker');
        actions.track('reader_spot', { chapter: key, idx });
      }
      if (control === marker) {
        entry.focus({ preventScroll: true });
        entry.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    }

    root.addEventListener('click', event => {
      const control = event.target.closest('[data-act]');
      if (!control) return;
      switch (control.dataset.act) {
        case 'close': return finish(false);
        case 'proceed': return finish(true);
        case 'font': return actions.openFontSize();
        case 'feedback': return actions.openFeedback();
        case 'book': return actions.openBookIntro();
        case 'spot': return toggle(control);
        case 'already':
        case 'bible_com': {
          actions.markRead(control.dataset.act);
          const message = status('已讀 🏅');
          message.tabIndex = -1;
          read.replaceChildren(message);
          message.focus({ preventScroll: true });
          break;
        }
      }
    }, options);
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.stopPropagation();
        finish(false);
      }
    }, options);

    host.replaceChildren(root);
    root.focus({ preventScroll: true });
    if (image) {
      const deadline = performance.now() + 4000;
      let settled = false;
      function settle(reason) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (reason) {
          image.removeAttribute('src');
          figure.remove();
          list.remove();
          actions.track('reader_art_fail', { chapter: key, reason });
        } else {
          image.style.visibility = '';
          for (const { marker } of points) marker.hidden = false;
          list.style.visibility = '';
        }
      }
      image.addEventListener('load', () => settle(performance.now() >= deadline ? 'timeout' : null), options);
      image.addEventListener('error', () => settle('load'), options);
      timer = setTimeout(() => settle('timeout'), 4000);
      image.src = 'img/reader/' + scene.art + '.webp';
    }
    return {
      unmount() {
        if (events.signal.aborted) return;
        events.abort();
        clearTimeout(timer);
        image?.removeAttribute('src');
        root.remove();
      },
    };
  }

  window.JourneyReader = { version: '1', mount };
})();
