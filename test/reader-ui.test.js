// 介面卡 U1–U4。以 npm test 擋住已知退步，實際幾何與每 50ms 取樣見 ui/reader/dev/verify.cjs。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '../ui/reader', name), 'utf8');
const reader = read('reader.js'), css = read('reader.css'), cloud = read('cloud.css');

test('U1 圖說沿用同一段文字及控制關係，焦點給說明，不捲到清單中央', () => {
  const toggle = reader.slice(reader.indexOf('function toggle(control)'), reader.indexOf("root.addEventListener('click'"));
  assert.match(toggle, /figure\.after\(note\)/);
  assert.match(toggle, /entry\.after\(note\)/);
  assert.match(toggle, /note\.focus\(\{ preventScroll: true \}\)/);
  assert.match(toggle, /figure\.scrollIntoView\(\{ block: 'start', behavior: 'instant' \}\)/);
  assert.doesNotMatch(toggle, /entry\.scrollIntoView|block:\s*['"]center/);
  assert.match(reader, /note\.tabIndex = -1/);
  assert.match(reader, /setAttribute\('aria-controls', note\.id\)/);
  assert.match(toggle, /setAttribute\('aria-expanded', String\(open\)\)/);
  assert.match(toggle, /seen\.textContent = '已看'/);
});

test('U2 切景時先撤標籤，跨過兩種轉場的中點才淡入，900 ms 內全顯', () => {
  const paint = reader.slice(reader.indexOf('function paint('), reader.indexOf('function stop('));
  assert.match(paint, /contains\('jr-moving'\)[\s\S]*name\.textContent = ''[\s\S]*offsetWidth[\s\S]*name\.textContent = visual/);
  assert.match(cloud, /\.jr-moving \.jr-callout:empty\s*\{\s*opacity:\s*0/);
  assert.match(cloud, /\.jr-moving \.jr-pillar,.*transition:transform 880ms/);
  assert.match(cloud, /\.jr-moving \.jr-white-cloud.*transition:opacity 780ms/);
  const [,fade,delay] = cloud.match(/opacity (\d+)ms linear (\d+)ms/);
  assert.ok(+delay >= 440 && +fade + +delay <= 900);
  assert.match(cloud, /prefers-reduced-motion: reduce[\s\S]*transition-property: none/);
});

test('U4 民 20 圖框置中裁切，兩點相對中心的距離按原圖比例換算', () => {
  // WebP VP8 格式，和 reader-contract.test.js 的格式檢查一起守住尺寸。
  const image = readImage();
  assert.equal(image.toString('ascii', 12, 16), 'VP8 ');
  const w = image.readUInt16LE(26) & 0x3fff, h = image.readUInt16LE(28) & 0x3fff;
  assert.ok(reader.includes('max(1cqw, ' + w + 'cqh / ' + h + ')'));
  assert.match(css, /\.jr-figure:not\(\.jr-banner\) \{ container-type: size/);
  function readImage() {
    return fs.readFileSync(path.join(__dirname,'../img/reader/num20-rock.webp'));
  }
});

test('V1 共用一個可取消的分段計時器，先求助後內容，焦點留給先操作的玩家', () => {
  const mount = reader.slice(reader.indexOf('function mount(host'));
  assert.match(mount, /root\.append\(el\('div', 'help'[\s\S]*host\.replaceChildren\(root\);\s+schedule\(\)/);
  assert.equal([...mount.matchAll(/stage = setTimeout\(/g)].length, 1);
  assert.match(mount, /unmount\(\) \{[\s\S]*clearTimeout\(stage\)/);
  assert.match(mount, /document\.activeElement === document\.body[\s\S]*root\.focus/);
  assert.match(mount, /artFailed && \(part === figure \|\| part === list\)/);
  assert.match(mount, /if \(reason\) \{\s+artFailed = true/);
});

test('V2、V3 千分位與正式經文卡字型，不呼叫本機數字格式化', () => {
  assert.doesNotMatch(reader, /toLocaleString|Intl\.NumberFormat/);
  assert.match(css, /--jr-serif: 'Noto Serif TC', serif;/);
  assert.doesNotMatch(css, /Songti TC/);
});

test('V4 先套用百分比再換算裁切位置，U3 使用主編定稿', () => {
  assert.match(reader, /marker\.style\.left = x \+ '%';[^\n]*\n\s+if \(!diagram\) marker\.style\.left = `calc/);
  assert.match(reader, /swap\.textContent = still \? '一次看一張' : '三張圖都展開'/);
});

const vm = require('node:vm');
const { miniDom } = require('./helpers-mini-dom');
const { READER_SCENES } = require('../ui/reader/scenes');

function openReader(key, extra = {}, notes = false) {
  const { document, body } = miniDom();
  const window = {}, pending = new Map(), calls = [], created = [];
  const create = document.createElement;
  document.createElement = tag => {
    const node = create(tag);
    created.push(node);
    return node;
  };
  vm.runInNewContext(reader, {
    document, window, performance, AbortController,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    setTimeout(fn, delay) { pending.set(fn, delay); return fn; },
    clearTimeout(fn) { pending.delete(fn); },
  });
  const names = ['markRead', 'proceed', 'close', 'openFontSize', 'openFeedback', 'track', 'openBookIntro'];
  if (notes) names.push('openNotes');
  const actions = Object.fromEntries(names.map(name => [name, (...args) => calls.push([name, ...args])]));
  const ctx = { ...JSON.parse(read('dev/fixtures/' + key + '.json')), scene: READER_SCENES[key], ...extra };
  const page = window.JourneyReader.mount(body, ctx, actions);
  const root = body.firstElementChild;
  const find = name => root.querySelector('.jr-' + name);
  function step(limit = 32) {
    const job = [...pending].find(([, delay]) => delay <= limit);
    if (!job) return false;
    pending.delete(job[0]);
    job[0]();
    return true;
  }
  function flush() {
    for (let i = 0; step(); i++) assert.ok(i < 100);
  }
  return { page, root, find, calls, ctx, created, flush, step, pending };
}

test('C2a 新首頁不建立外框按鈕，分段掛載中及掛完都能原地改字、開心情', () => {
  const { page, root, find, created, flush, step, calls, pending } = openReader('NUM26', { shell: true, nextText: '下一站' }, true);
  assert.equal(created.find(n => n.dataset.act === 'proceed').textContent, '下一站');
  assert.ok(step());
  assert.equal(find('header').textContent, find('chapter').textContent);
  page.update({ nextText: '出發', xpReady: false });
  flush();
  assert.equal(created.some(n => ['close', 'font', 'feedback'].includes(n.dataset.act)), false);
  assert.equal(find('help'), null);
  const next = find('proceed'), mood = find('notes');
  assert.equal(next.textContent, '出發');
  assert.equal(mood.textContent, '今天的心情（選填）');
  assert.equal(mood.dataset.act, 'notes');
  assert.equal(next.parentNode, mood.parentNode);
  const focusCount = root.focused;
  page.update({ xpReady: true });
  assert.equal(next.textContent, '出發');
  page.update({ nextText: '繼續' });
  assert.equal(find('proceed'), next);
  assert.equal(next.textContent, '繼續');
  assert.equal(root.focused, focusCount);
  assert.equal(next.focused, undefined);
  mood.click();
  next.click();
  assert.deepEqual(calls.map(c => c[0]), ['openNotes', 'track', 'proceed']);
  page.unmount();
  mood.click();
  next.click();
  assert.equal(calls.length, 3);
  assert.equal(pending.size, 0);
});

test('C2a 舊畫面三鈕各一、預設下一步，沒有心情動作就不建立按鈕', () => {
  const { page, root, flush, calls, find } = openReader('NUM20', { scene: null });
  flush();
  for (const act of ['font', 'feedback', 'close']) {
    const buttons = root.querySelectorAll('[data-act="' + act + '"]');
    assert.equal(buttons.length, 1);
    buttons[0].click();
  }
  assert.deepEqual(calls.map(c => c[0]), ['openFontSize', 'openFeedback', 'track', 'close']);
  assert.equal(find('proceed').textContent, '往下：今日情境 ↓');
  assert.equal(root.querySelector('[data-act="notes"]'), null);
  assert.ok(find('link'));
  page.unmount();
});

for (const [key, route] of [['NUM9', 'link'], ['NUM20', 'already'], ['NUM26', 'initial']]) {
  test('C2a ' + key + ' 頁首、標題、已讀與重點外連 ' + route, () => {
    const { page, root, find, calls, flush, ctx } = openReader(key, {
      readDone: route === 'initial', isNight: true, late: key === 'NUM20', bibleLink: 'about:blank#chapter',
    });
    flush();
    const header = find('header'), link = find('link');
    assert.ok(header.contains(find('reading')) && find('reading').contains(link));
    assert.equal(link.tagName, 'A');
    assert.deepEqual([link.href, link.target, link.rel], [ctx.bibleLink, '_blank', 'noopener']);
    assert.equal(link.textContent, '到 Bible.com 讀整章（約 ' + ctx.readTime + ' 分鐘）');
    for (const [name, label] of [['verse', '今日金句'], ['intro', '導讀']]) {
      const part = find(name), siblings = part.parentNode.children;
      const heading = siblings[siblings.indexOf(part) - 1];
      assert.deepEqual([heading.tagName, heading.className, heading.textContent], ['H3', 'jr-heading', label]);
    }
    if (key === 'NUM9') {
      assert.equal(find('direct').textContent, '看金句');
      const heading = root.querySelectorAll('h3.jr-heading').find(n => n.textContent === '今日金句');
      let scroll;
      heading.scrollIntoView = options => { scroll = { ...options }; };
      find('direct').click();
      assert.deepEqual(scroll, { block: 'start', behavior: 'instant' });
      assert.equal(find('verse').focused, 1);
    }
    if (route !== 'initial') {
      assert.equal(find('encourage')?.textContent, ctx.late ? undefined : '建議先讀整章，再往下走。');
      assert.equal(find('already').textContent, '我已經讀過整章');
      const hint = find('hint');
      assert.equal(hint.textContent, '點連結或按「我已經讀過整章」，會記為已讀，加 15 XP。');
      page.update({ xpReady: false });
      assert.equal(find('hint'), hint);
      assert.equal(hint.textContent, '點連結或按「我已經讀過整章」，會記為已讀；這章不再加 XP。');
      assert.equal(find(route).click().defaultPrevented, false);
    }
    const status = find('status');
    assert.equal(status.textContent, '已讀 🏅');
    assert.ok(header.contains(status));
    page.update({ xpReady: true });
    for (let i = 0; i < 2; i++) {
      assert.equal(find('link'), link);
      assert.equal(link.click().defaultPrevented, false);
    }
    assert.equal(status.focused || 0, route === 'already' ? 1 : 0);
    assert.equal(find('status'), status);
    assert.equal(root.querySelectorAll('.jr-status').length, 1);
    assert.equal(root.querySelector('.jr-encourage,.jr-hint,.jr-already'), null);
    assert.doesNotMatch(root.textContent, /加 15 XP/);
    const first = route === 'initial' ? [] : [route === 'already' ? 'already' : 'bible_com'];
    assert.deepEqual(calls.filter(c => c[0] === 'markRead').map(c => c[1]), [...first, 'bible_com', 'bible_com']);
    page.unmount();
    link.click();
    assert.equal(calls.filter(c => c[0] === 'markRead').length, first.length + 2);
  });
}

test('C2a 排程中先讀不補回說明，圖逾時仍可繼續，提早卸載取消排程', () => {
  const { find, step, flush, page } = openReader('NUM26', { shell: true });
  while (!find('link')) assert.ok(step());
  assert.equal(find('hint'), null);
  find('link').click();
  flush();
  assert.equal(find('hint'), null);
  assert.ok(step(4000));
  assert.equal(find('figure'), null);
  assert.ok(find('proceed'));
  page.unmount();
  const early = openReader('NUM9', { shell: true });
  early.step();
  early.page.unmount();
  assert.equal(early.pending.size, 0);
});

for (const key of ['NUM20', 'NUM26']) {
  test('C2a ' + key + ' 展開狀態只跟著說明所在位置，已看只記一次', () => {
    const { find, calls, flush, page } = openReader(key);
    flush();
    find('art').listeners.find(l => l.type === 'load').fn();
    const marker = find('marker'), entry = find('entry'), note = find('observation');
    function check(image, list) {
      assert.equal(marker.getAttribute('aria-expanded'), String(image));
      assert.equal(entry.getAttribute('aria-expanded'), String(list));
      assert.equal(note.hidden, !image && !list);
      assert.equal(note.parentNode, image ? find('figure').parentNode : find('spots'));
    }
    check(false, false);
    marker.click();
    check(true, false);
    assert.equal(note.focused, 1);
    entry.click();
    check(false, true);
    entry.click();
    check(false, false);
    entry.click();
    marker.click();
    check(true, false);
    assert.equal(note.focused, 2);
    assert.equal(find('seen').textContent, '已看');
    assert.equal(calls.filter(c => c[1] === 'reader_spot').length, 1);
    page.unmount();
  });
}

test('C2a 難處展開隱藏預覽、雲彩第三景與讀整章點按尺寸', () => {
  assert.match(css, /\.jr-panel\[open\] \.jr-preview\s*\{\s*display: none/);
  assert.match(css, /\.jr-read-actions\s*\{[^}]*gap: 8px/);
  assert.match(css, /:where\(button,a,summary\)\s*\{[^}]*min-height: 44px;[^}]*min-width: 44px/);
  const view = cloud.split('\n').filter(line => line.includes('[data-view="2"]')).join('\n');
  assert.match(view, /\.jr-pillar .*translateY\(-22%\) scale\(\.72\)/);
  assert.match(view, /\.jr-callout .*calc\(-50% - 6cqw\)/);
  assert.match(view, /\.jr-callout::after .*width:23cqw/);
  assert.match(view, /\.jr-callout::before .*left:calc\(100% \+ 23cqw\)/);
});

test('C2a 民 26 十二支派掛完才加總計，圖片提早失敗不會在排程中掛回', () => {
  const { page, root, created, find, calls, step, flush } = openReader('NUM26', { shell: true });
  const art = created.find(n => n.classList.contains('jr-art'));
  art.listeners.find(l => l.type === 'error').fn();
  while (root.querySelectorAll('.jr-row').length < 12) {
    assert.equal(find('total'), null);
    assert.ok(step());
  }
  assert.equal(find('total'), null);
  assert.ok(step());
  assert.ok(find('total'));
  flush();
  assert.equal(find('figure'), null);
  assert.equal(find('spots'), null);
  assert.equal(find('body').firstElementChild, find('purpose'));
  assert.equal(find('roster').firstElementChild, find('bridge'));
  assert.equal(find('roster').lastElementChild, find('total'));
  assert.match(find('total').textContent, /601,730/);
  assert.equal(root.querySelectorAll('.jr-row').length, 12);
  assert.ok(find('proceed'));
  assert.equal(calls.filter(c => c[1] === 'reader_art_fail').length, 1);
  page.unmount();
});

test('C2a 看金句捲到今日金句標題時讓開舊畫面返回列', () => {
  const { find, flush, page } = openReader('NUM9');
  flush();
  const heading = find('body').firstElementChild;
  assert.deepEqual([heading.tagName, heading.className, heading.textContent], ['H3', 'jr-heading', '今日金句']);
  assert.match(css, /\.jr-root \.jr-body > h3\.jr-heading:first-child[^{]*\{[^}]*scroll-margin-top:\s*calc\(38px \+ 2 \* var\(--fs-body\)\)/);
  page.unmount();
});
