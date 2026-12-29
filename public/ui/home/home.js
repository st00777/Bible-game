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
  function chapterButton(ch, primary, today, merged) {
    const verb = ch.done ? '回顧這一章' : today ? '開始今日靈修' : '開始靈修';
    const el = button('start', merged ? ch.label + ' · ' + verb : verb, primary ? 'start' : 'other');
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
      const lamp = node('span', 'lamp');
      lamp.setAttribute('aria-hidden', 'true');
      this.total = node('span');
      this.days.append(lamp, this.total);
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
      this.busy = { btn, text: btn.textContent, label: btn.getAttribute('aria-label') };
      btn.setAttribute('aria-busy', 'true');
      btn.textContent = '正在翻開…';
      btn.setAttribute('aria-label', btn.textContent);
    }

    restoreButton() {
      if (!this.busy) return;
      const { btn, text, label } = this.busy;
      btn.textContent = text;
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
        update: cover.update.bind(cover), back: cover.back.bind(cover), unmount: cover.unmount.bind(cover),
      });
    },
  });
})();
