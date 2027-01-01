(() => {
  'use strict';
  if (window.JourneyWear) return;
  const labels = { hat:'帽子', body:'衣服', hand:'手持', bg:'背景', title:'稱號' };
  const slots = Object.keys(labels);
  const value = i => i.slot === 'title' ? i.name : i.emoji;
  const same = o => o?.status === 'many' || o?.maybeFace;
  const worn = (o,i) => o && o.status !== 'empty' && o.value === value(i);
  const status = (o,i,trying,rest = '') => !worn(o,i) ? (trying ? '試穿中' : rest) : same(o) ? '相同外觀使用中' : '已穿上';

  function put(el, t) {
    if (el.textContent !== t) el.textContent = t;
  }
  function add(parent, tag, t, cls = '') {
    const el = document.createElement(tag);
    el.className = cls;
    if (t) el.textContent = t;
    parent.append(el);
    return el;
  }
  function mount(host, actions, { items = [], focus, onBack } = {}) {
    let live = true, timer, slot, pictureKey, detailKey, gridKey;
    const trial = {}, fresh = items.filter(i => i.owned !== false && labels[i.slot] && value(i));
    const root = add(host,'section','','jh-root jh-reading');
    function button(parent, t, fn, cls) {
      const b = add(parent,'button',t,cls);
      b.type = 'button';
      b.addEventListener('click', () => {
        if (live && b.getAttribute('aria-disabled') !== 'true') fn();
      });
      return b;
    }
    const bar = add(root,'header','','jh-reader-bar');
    button(bar,'返回',onBack);
    button(bar,'字級',actions.openFontSize);
    button(bar,'求助',actions.openFeedback);
    const paper = add(add(root,'div','','jh-pages'),'div','','jh-paper jh-flow');
    if (fresh.length) add(paper,'div','新裝備','jh-kicker');
    const title = add(paper,'h1','我的衣櫃');
    title.tabIndex = -1;
    const picture = add(paper,'div');
    const pending = add(paper,'div','','jh-status');
    const notice = add(paper,'div','','jh-status');
    notice.setAttribute('role','status');
    add(paper,'p','圖上是試穿的樣子，按「穿上」才會真的換。','jh-fine');
    const recent = add(paper,'div','','jh-new');
    const links = fresh.map(i => {
      const b = button(recent,'',() => select(i));
      add(b,'span',labels[i.slot] + '・' + i.name);
      return { i, b, note:add(b,'strong') };
    });
    const tabs = add(paper,'div','','jh-tabs');
    const parts = slots.map(k => {
      const b = button(tabs,'',() => { slot = k; update(); });
      add(b,'span',labels[k]);
      return { k, b, note:add(b,'small') };
    });
    const apply = button(paper,'',() => change(false),'jh-main');
    const details = add(paper,'div');
    const remove = button(paper,'',() => change(true));
    const grid = add(paper,'div','','jh-grid');
    let cards = [];
    if (onBack) button(paper,fresh.length ? '回到領獎' : '返回',onBack);

    function select(i) {
      slot = i.slot;
      trial[slot] = i.id;
      update();
    }
    function change(off) {
      const id = off ? null : trial[slot];
      if (id === undefined || !actions.wear(slot,id) || !live) return;
      delete trial[slot];
      const rest = update();
      if (!rest) return;
      clearTimeout(timer);
      put(notice,(off ? '已卸下' : '已穿上') + labels[slot] + (rest.length ? '，' + rest.join('、') + '仍在試穿' : ''));
      timer = setTimeout(() => { if (live) put(notice,''); },2600);
    }
    function update() {
      if (!live) return;
      const w = actions.worn(), list = actions.closet();
      const v = actions.view?.();
      if (!w || !list || (actions.view && !v)) return unmount();
      const cls = 'jh-paper jh-flow' + (v?.isNight ? ' jh-night' : '');
      if (paper.className !== cls) paper.className = cls;
      const all = list.filter(i => labels[i.slot] && value(i));
      const byId = new Map(all.map(i => [i.id,i]));
      if (!slot) {
        const first = byId.get(focus) || fresh.map(i => byId.get(i.id)).find(Boolean);
        slot = first?.slot || all[0]?.slot || 'hat';
        if (first) trial[slot] = first.id;
      }
      const outfit = { ...w.outfit }, rest = [];
      for (const { k,b,note } of parts) {
        const o = w.outfit[k], i = byId.get(trial[k]);
        const trying = i && !worn(o,i);
        if (trying) {
          rest.push(labels[k]);
          if (k !== 'title') {
            const sources = all.filter(x => x.slot === k && value(x) === value(i));
            outfit[k] = { status:sources.length > 1 ? 'many' : 'one', value:value(i), sources };
          }
        }
        b.setAttribute('aria-pressed',String(slot === k));
        put(note,trying ? '試穿中' : !o || o.status === 'empty' ? (k === 'body' || k === 'bg' ? '原本的' : '無') : same(o) ? '相同外觀' : '已穿上');
      }
      const key = JSON.stringify([w.gender,w.days,w.journey,...slots.slice(0,4).map(k => [outfit[k]?.value,outfit[k]?.status])]);
      if (pictureKey !== key) {
        picture.replaceChildren(window.JourneyArt.portrait(w,outfit));
        pictureKey = key;
      }
      put(pending,rest.length ? '試穿中・' + rest.join('、') : '目前穿搭');
      for (const { i,b,note } of links) {
        const selected = trial[slot] === undefined ? !same(w.outfit[slot]) && worn(w.outfit[slot],i) : trial[slot] === i.id;
        b.setAttribute('aria-pressed',String(slot === i.slot && !!selected));
        put(note,status(w.outfit[i.slot],i,trial[i.slot] === i.id,'點一下試穿'));
      }
      const o = w.outfit[slot], groups = new Map();
      for (const i of all) if (i.slot === slot) {
        if (!groups.has(value(i))) groups.set(value(i),[]);
        groups.get(value(i)).push(i);
      }
      const current = byId.get(trial[slot]) || groups.get(o?.value)?.[0];
      const group = current ? groups.get(value(current)) : [];
      const multi = group.length > 1, active = current && worn(o,current);
      apply.hidden = !current;
      apply.setAttribute('aria-disabled',String(!current || !!active));
      if (current) put(apply,active ? status(o,current) : '穿上' + labels[slot] + '・' + (multi ? '相同外觀' : current.name));
      remove.hidden = !o || o.status === 'empty';
      put(remove,'卸下目前的' + labels[slot]);
      const dk = JSON.stringify([slot,group,active && o.maybeFace,groups.size === 0]);
      if (dk !== detailKey) {
        detailKey = dk;
        details.replaceChildren();
        if (!groups.size) add(details,'p','這個部位還沒有收藏。');
        if (multi) add(details,'p','你有 ' + group.length + ' 件收藏都長成' + current.emoji + '，分不出穿的是哪一件。可能的來源都列在下面。');
        if (active && o.maybeFace) add(details,'p','這件裝備和角色原本的樣子用同一個圖示，看不出有沒有穿上。');
        for (const i of group) {
          add(details,'div',i.from,'jh-kicker');
          add(details,'h2',i.name);
          if (i.verse) add(details,'p',i.verse);
          if (i.source) add(details,'div',i.source.ref + (i.source.excerpt ? ' 節錄' : ''),'jh-fine');
        }
      }
      const gk = JSON.stringify([slot,...groups.values()]);
      if (gk !== gridKey) {
        gridKey = gk;
        grid.replaceChildren();
        cards = Array.from(groups.values(), g => {
          const i = g[0], b = button(grid,'',() => select(i));
          b.append(window.JourneyArt.jewel(i));
          add(b,'span',g.length > 1 ? '相同外觀' : i.name);
          add(b,'small',g.length > 1 ? g.length + ' 件裝備共用' : i.from);
          return { b, i, note:add(b,'small') };
        });
      }
      for (const { b,i,note } of cards) {
        b.setAttribute('aria-pressed',String(!!current && value(current) === value(i)));
        put(note,status(o,i,!!current && value(current) === value(i)));
      }
      return rest;
    }
    function unmount() {
      live = false;
      clearTimeout(timer);
      root.remove();
    }
    update();
    if (live) title.focus({ preventScroll:true });
    return Object.freeze({ update, unmount });
  }
  window.JourneyWear = Object.freeze({ version:'1', mount });
})();
