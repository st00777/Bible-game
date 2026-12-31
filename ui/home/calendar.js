(() => {
  'use strict';
  if (window.JourneyCalendar) return;
  const week = '日一二三四五六';
  const status = { none:'沒有讀經進度', soon:'準備中', open:'可閱讀', part:'部分完成', done:'已完成' };
  const labels = {
    past:'補讀', today:'今日讀經・開始靈修',
    future:'提前靈修', done:'已完成・重新閱讀'
  };
  function describe(m, d) {
    const cs = d.chapters, s = status[d.state];
    let body = s;
    if (cs.length === 1) body = cs[0].full + '，' + s;
    if (cs.length > 1) body = '合併日，' + (d.total > 1
      ? cs.map(c => c.full).join('、') + '，完成 ' + d.done + ' 章，共 ' + d.total + ' 章'
      : d.total ? cs.find(c => c.ready).full + '，' + s + '，另一章準備中' : s);
    return m + '月' + d.day + '日，星期' + week[d.week] + '，' + body + (d.when === 'today' ? '，今天' : '');
  }
  function add(p, tag, text, cls = '') {
    const n = document.createElement(tag);
    n.className = cls;
    if (text) n.textContent = text;
    p.append(n);
    return n;
  }
  function button(p, text, fn, label) {
    const b = add(p,'button',text);
    b.type = 'button';
    b.addEventListener('click',fn);
    if (label) b.setAttribute('aria-label',label);
    return b;
  }
  function mount(host, actions, opts = {}) {
    let live = true, month, selected, fixed = false, pending;
    const root = add(host,'div','','jh-calendar');
    const head = add(root,'div','','jh-cal-head');
    const title = add(head,'h1','月曆與補讀');
    title.tabIndex = -1;
    title.jhId = 'heading';
    button(head,'回今天',() => choose());
    const columns = add(root,'div','','jh-cal-columns');
    const left = add(columns,'div'), nav = add(left,'div','','jh-month');
    const prev = button(nav,'←',() => shift(-1),'上個月');
    const list = add(nav,'select');
    list.setAttribute('aria-label','選擇年月');
    list.addEventListener('change',() => choose(list.value));
    const next = button(nav,'→',() => shift(1),'下個月');
    const grid = add(left,'div','','jh-dates'), cells = new Map();
    for (const w of week) add(grid,'span',w);
    const legend = add(left,'div','','jh-legend');
    for (const [kind,text] of [['done','已完成'],['part','部分完成'],['today','今天'],['soon','準備中'],['none','淡字：沒有進度']]) {
      const tag = add(legend,'span');
      marker(tag,kind);
      add(tag,'span',text);
    }
    const right = add(columns,'div','','jh-date');
    const heading = add(right,'h2'), intro = add(right,'p'), rows = add(right,'div'), note = add(right,'p','','jh-fine');
    button(right,'回首頁',opts.home || actions.home);
    function marker(p, kind) {
      const sign = {done:'✓',part:'◐',today:'○',soon:'🔜'}[kind];
      if (sign) add(p,'span',sign,'jh-mark jh-mark-' + kind);
    }
    function cancel() {
      if (pending) { pending = null; actions.cancelRead(); }
      opts.cancel?.();
    }
    function choose(m, date) {
      if (!live) return;
      cancel();
      month = m;
      selected = date;
      fixed = !!m;
      update();
    }
    function shift(n) {
      const m = actions.calendar(month);
      if (m) choose(m.months[m.months.indexOf(month) + n]);
    }
    function start(key) {
      if (!live) return;
      fixed = true;
      if (opts.read) return opts.read(key);
      cancel();
      const request = pending = {};
      const done = () => { if (pending === request) pending = null; };
      const result = actions.read(key);
      if (result?.then) result.then(done,done);
      else done();
    }
    function makeRow(key, ready) {
      const el = ready ? button(rows,'',() => start(key)) : add(rows,'div');
      el.className = 'jh-route jh-book';
      if (ready) el.jhId = 'read:' + key;
      const copy = add(el,'span');
      add(copy,'span');
      add(copy,'small');
      return el;
    }
    function dayCell(date) {
      const b = button(grid,'',() => choose(date.slice(0,7),date));
      cells.set(date,b);
      return b;
    }
    function update() {
      if (!live) return;
      const m = actions.calendar(fixed ? month : undefined);
      if (!m) return;
      month = m.month;
      const d = (fixed && m.days.find(x => x.date === selected)) || m.days.find(x => x.date === m.today) || m.days[0];
      selected = d.date;
      prev.disabled = month === m.months[0];
      next.disabled = month === m.months[m.months.length - 1];
      if (list.children.length !== m.months.length || m.months.some((v,i) => list.children[i].value !== v)) {
        list.replaceChildren();
        for (const v of m.months) add(list,'option',v.slice(0,4) + ' 年 ' + Number(v.slice(5)) + ' 月').value = v;
      }
      list.value = month;
      const dates = new Set(m.days.map(x => x.date));
      for (const [date,b] of cells) if (!dates.has(date)) { b.remove(); cells.delete(date); }
      for (const x of m.days) {
        const b = cells.get(x.date) || dayCell(x.date);
        b.style.gridColumnStart = x.day === 1 ? String(m.offset + 1) : '';
        b.className = 'jh-day jh-' + x.state + (x.when === 'today' ? ' jh-today' : '');
        b.setAttribute('aria-pressed',String(x.date === selected));
        b.setAttribute('aria-label',describe(m.monthNumber,x));
        b.replaceChildren();
        add(b,'span',String(x.day),'jh-number');
        add(b,'span',x.state === 'soon' ? '🔜' : x.chapters.length > 1 ? '合併日' : x.chapters[0]?.label,'jh-short');
        if (x.total > 1 && x.done < x.total) add(b,'span',x.done + '/' + x.total,'jh-ratio');
        if (x.state === 'done' || x.state === 'part') marker(b,x.state);
      }
      const today = d.when === 'today';
      heading.textContent = (today ? '今天・' : '') + m.monthNumber + '月' + d.day + '日（' + week[d.week] + '）' +
        (d.total > 1 ? '・合併日 ' + d.done + '/' + d.total : '');
      intro.textContent = !d.chapters.length ? (today ? '今天沒有排定的章節，可以選其他日期。' : '這天沒有讀經進度。')
        : d.total === 2 ? '這天有兩章，從哪一章開始都可以。' : '';
      d.chapters.forEach((c,i) => {
        let row = rows.children[i];
        const id = c.key + '/' + c.ready;
        if (row?.jhRow !== id) {
          if (row) row.remove();
          const before = rows.children[i];
          row = makeRow(c.key,c.ready);
          row.jhRow = id;
          if (before) rows.insertBefore(row,before);
        }
        const [name,sub] = row.children[0].children;
        name.textContent = c.full;
        sub.textContent = c.ready ? labels[c.done ? 'done' : d.when] : '這一章的內容還在準備中。';
      });
      while (rows.children.length > d.chapters.length) rows.children[d.chapters.length].remove();
      const [,mm,dd] = m.today.split('-');
      note.textContent = !today && d.total > d.done ? '完成會記在今天（' + +mm + '/' + +dd + '），不是選的這天。' : '';
    }
    function unmount() { live = false; cancel(); root.remove(); }
    return Object.freeze({ update, unmount });
  }
  window.JourneyCalendar = Object.freeze({ version:'1', mount });
})();
