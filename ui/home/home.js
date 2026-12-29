// 封面只收唯讀資料。合併日沿用正式選章順序，另一章直接可進。
(() => {
  'use strict';
  const features = {
    NUM9: ['雲彩停住的地方', '等待和出發，都從抬頭開始。'],
    NUM20: ['水還流著', '在兩次告別之間，會眾和牲畜都喝了水。'],
    NUM26: ['名字與土地', '讀到一長串人名，先把手指留在第 53 節。'],
  };
  const stations = [
    ['calendar', '月曆補讀', 'icon-cloud', ''],
    ['history', '旅程回顧', 'icon-census', '書卷與日記'],
    ['traveler', '我的旅人', 'avatar', '查看穿搭'],
  ];

  function node(tag, kind, text) {
    const el = document.createElement(tag);
    if (kind) el.className = 'jh-' + kind;
    if (text) el.textContent = text;
    return el;
  }
  function button(act, text, kind) {
    const el = node('button', kind, text);
    el.type = 'button';
    el.dataset.act = act;
    return el;
  }
  function picture(file, kind) {
    const img = node('img', kind);
    img.alt = '';
    img.decoding = 'async';
    img.fetchPriority = 'low';
    img.dataset.file = file;
    img.hidden = true;
    return img;
  }
  function reveal(event) {
    const el = event.target;
    if (el.dataset.file) el.hidden = false;
  }
  function oilLamp() {
    const svg = tag => document.createElementNS('http://www.w3.org/2000/svg', tag);
    function path(d, fill) {
      const part = svg('path');
      part.setAttribute('d', d);
      part.setAttribute('fill', fill);
      return part;
    }
    const lamp = svg('svg');
    lamp.setAttribute('class', 'jh-lamp');
    lamp.setAttribute('viewBox', '0 0 24 24');
    lamp.setAttribute('aria-hidden', 'true');
    lamp.setAttribute('focusable', 'false');
    const bowl = path('M1.5 14.5Q12 16.5 22.5 14.5C21 19 17 21 12 21S3 19 1.5 14.5Z M8.5 23H15.5 M12 15V13', '#101f2b');
    bowl.setAttribute('stroke', 'currentColor');
    bowl.setAttribute('stroke-width', '1.6');
    bowl.setAttribute('stroke-linejoin', 'round');
    bowl.setAttribute('stroke-linecap', 'round');
    const flame = svg('g');
    flame.setAttribute('class', 'jh-flame');
    flame.append(
      path('M12 14C6 14 4.5 8 9 4C9 5.6 9.6 6.5 10.4 7C10.3 4.5 13 3 12 .3C19 4 20 14 12 14Z', '#ffb43f'),
      path('M12 14C9 14 9 11 12.6 7.5C12.4 10 14.8 10.7 14 12.7Q13.5 14 12 14Z', '#fff6bd')
    );
    lamp.append(bowl, flame);
    return lamp;
  }

  function chapterButton(ch, primary, today, merged) {
    const verb = ch.done ? '回顧這一章' : today ? '開始今日靈修' : '開始靈修';
    const el = button('start', '', primary ? 'start' : 'other');
    if (primary && merged) {
      const copy = node('span', 'chapter-action');
      copy.append(node('span', '', ch.label), node('span', 'separator', ' · '), node('span', '', verb));
      el.append(copy);
    } else {
      el.append(node('span', '', primary ? verb : ch.label + ' · ' + verb));
    }
    el.dataset.key = ch.key;
    el.setAttribute('aria-label', verb + '，' + ch.label);
    return el;
  }

  class Cover {
    constructor(host, view, actions) {
      this.actions = actions;
      const root = this.root = node('section', 'root');
      root.setAttribute('aria-label', '曠野行記首頁');
      const art = node('div', 'art');
      art.append(picture('dawn', 'dawn'));

      const bar = node('header', 'bar');
      this.brand = button('days', '', 'brand');
      this.brand.setAttribute('aria-expanded', 'false');
      this.person = node('span', 'person');
      this.days = node('span', 'days');
      this.total = node('span');
      this.days.append(oilLamp(), this.total);
      const summary = node('span', 'summary');
      summary.append(this.person, this.days);
      this.brand.append(node('strong', '', '靈修冒險'), summary);
      this.count = node('p', 'count');
      this.count.hidden = true;
      this.count.setAttribute('role', 'status');
      this.book = button('book', '書卷介紹', 'book');
      bar.append(this.brand, this.count, this.book, button('help', '求助'), button('size', '字級'));

      const center = node('div', 'center');
      const title = node('h1', 'title');
      title.setAttribute('aria-label', '曠野行記');
      title.append(picture('wordmark', 'mark'), node('span', '', '曠野行記'));
      this.invite = node('div', 'invite');
      this.invite.setAttribute('aria-live', 'polite');
      center.append(title, this.invite);

      const nav = node('nav', 'trail');
      nav.setAttribute('aria-label', '營地');
      for (const [name, label, file, caption] of stations) {
        const entry = button(name, '', 'entry');
        const icon = node('span', 'icon');
        icon.setAttribute('aria-hidden', 'true');
        icon.append(picture(file), node('span', '', label.slice(-2)));
        const sub = node('small', '', caption);
        if (name === 'calendar') this.date = sub;
        entry.append(icon, sub, node('strong', '', label));
        nav.append(entry);
      }
      root.append(art, bar, center, nav);
      this.update(view);
      root.addEventListener('click', this);
      root.addEventListener('keydown', this);
      root.addEventListener('load', reveal, true);
      host.replaceChildren(root);
      for (const img of root.querySelectorAll('img')) img.src = 'img/home/' + img.dataset.file + '.webp';
    }

    update(view, reason) {
      if (!this.root) return;
      const { days, lit, chaptersDone, isToday } = view;
      const name = view.isGuest ? '訪客' : view.name;
      this.person.textContent = name;
      this.total.textContent = '累積 ' + days + ' 天';
      this.days.classList.toggle('jh-lit', lit);
      this.brand.setAttribute('aria-label', name + '，' + this.days.textContent + (lit ? '，今天完成靈修了' : ''));
      this.count.textContent = '累積靈修 ' + days + ' 天 · 完成 ' + chaptersDone + ' 章';
      if (lit) this.count.append(node('span', 'lit-note', '今天的燈已亮'));
      const date = Number(view.today.slice(5, 7)) + '月' + Number(view.today.slice(8)) + '日';
      this.date.textContent = date;
      const chapters = isToday ? view.todayChapters : [view.fallbackChapter].filter(Boolean);
      const main = chapters.find(ch => ch.key === view.chapter);
      this.book.hidden = !main?.bookKey;
      this.book.dataset.key = main?.bookKey || '';
      // 同步通知很頻繁，章節沒變就保留按鈕與鍵盤焦點。
      const signature = JSON.stringify([date, isToday, view.chapter, chapters]);
      if (this.signature !== signature) {
        this.signature = signature;
        const invite = this.invite;
        const focused = invite.contains(document.activeElement) && document.activeElement.dataset.key;
        this.restoreButton();
        invite.replaceChildren();
        if (main) {
          const feature = features[main.key];
          if (feature) invite.append(node('p', 'subtitle', '水與曠野'));
          const stamp = main.done ? '已完成' : isToday ? date : '';
          const line = node('p', 'line', [stamp, feature && main.label].filter(Boolean).join('　'));
          if (line.textContent) invite.append(line);
          invite.append(node('h2', '', feature ? feature[0] : main.label));
          if (feature && !main.done) invite.append(node('p', 'intro', feature[1]));
          const merged = chapters.length > 1;
          invite.classList.toggle('jh-merged', merged);
          invite.append(chapterButton(main, true, isToday, merged));
          for (const ch of chapters) {
            if (ch !== main) invite.append(chapterButton(ch, false, isToday, merged));
          }
          for (const btn of invite.querySelectorAll('button')) {
            if (btn.dataset.key === this.pending?.key) this.markButton(btn);
            if (btn.dataset.key === focused) btn.focus();
          }
        }
      }
      if (reason === 'refresh') {
        this.back();
        this.invite.querySelector('button')?.focus({ preventScroll: true });
      }
    }

    markButton(btn) {
      this.busy = { btn, copy: btn.children[0], label: btn.getAttribute('aria-label') };
      btn.setAttribute('aria-busy', 'true');
      btn.replaceChildren(node('span', '', '正在翻開…'));
      btn.setAttribute('aria-label', btn.textContent);
    }

    restoreButton() {
      if (!this.busy) return;
      const { btn, copy, label } = this.busy;
      btn.replaceChildren(copy);
      btn.setAttribute('aria-label', label);
      btn.removeAttribute('aria-busy');
      this.busy = null;
    }

    async start(btn, key) {
      this.restoreButton();
      const request = this.pending = { key };
      try {
        const opening = this.actions.startChapter(key);
        if (opening) {
          this.markButton(btn);
          await opening;
        }
      } finally {
        // 同一顆按鈕也可能連點，晚到的結果不能清掉下一次的提示。
        if (this.pending === request) {
          this.restoreButton();
          this.pending = null;
        }
      }
    }

    handleEvent(event) {
      if (event.type === 'keydown') {
        if (event.key === 'Escape' && this.back()) this.brand.focus();
        return;
      }
      const btn = event.target.closest('button');
      if (!btn || !this.root.contains(btn)) return;
      const { act, key } = btn.dataset;
      if (act === 'days') {
        if (!this.back()) {
          this.count.hidden = false;
          this.brand.setAttribute('aria-expanded', 'true');
        }
        return;
      }
      this.back();
      if (act === 'start') this.start(btn, key);
      else if (act === 'book') this.actions.openBookIntro(key);
      else if (act === 'help') this.actions.openFeedback();
      else if (act === 'size') this.actions.openFontSize();
      else if (stations.some(([name]) => name === act)) this.actions.openPage(act);
    }

    back() {
      if (!this.count || this.count.hidden) return false;
      this.count.hidden = true;
      this.brand.setAttribute('aria-expanded', 'false');
      return true;
    }

    unmount() {
      if (!this.root) return;
      this.restoreButton();
      this.root.removeEventListener('load', reveal, true);
      this.root.removeEventListener('click', this);
      this.root.removeEventListener('keydown', this);
      this.root.replaceChildren();
      this.root.remove();
      for (const key of Object.keys(this)) this[key] = null;
    }
  }

  window.JourneyHome = Object.freeze({
    version: '1',
    mount(host, view, actions) {
      const cover = new Cover(host, view, actions);
      return Object.freeze({
        cover(hidden, key) {
          cover.root.hidden = hidden;
          if (!key) return;
          const buttons = [...cover.invite.querySelectorAll('button')];
          (buttons.find(b => b.dataset.key === key) || buttons[0])?.focus({ preventScroll: true });
        },
        listen(events) {
          events.push([document, 'keydown', e => {
            if (e.key === 'Escape' && !e.defaultPrevented && document.body.classList.contains('home-reading') &&
                !host.inert && !document.querySelector('.container').inert) actions.leaveReading();
          }]);
          for (const [el, type, fn] of events) el.addEventListener(type, fn);
          return () => events.forEach(([el, type, fn]) => el.removeEventListener(type, fn));
        },
        restore(y, reading, done) {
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
        },
        update: cover.update.bind(cover), back: cover.back.bind(cover), unmount: cover.unmount.bind(cover),
      });
    },
  });
})();
