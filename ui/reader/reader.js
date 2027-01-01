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
    const number = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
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

  // 民 9 雲彩對照（叩叩 2026-12-20-num9-cloud，M5 動態）：只佔原插畫的位置，圖層切換與動畫都留在這次 mount。
  // 回傳 cleanup，由 unmount 直接呼叫（停動畫、清逾時計時器、卸圖）。
  function mountCloud(figure, ctx, actions, signal) {
    const options = { signal };
    const { spots, art, alt } = ctx.scene;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const visual = [
      ['雲柱', '住營不起行', '雲彩停在帳幕上，營裡的帳棚留在原處。'],
      ['火柱', '照樣住營', '夜色裡，同一片雲形狀如火，仍停在帳幕上。'],
      ['雲彩收上去', '收營起行', '雲彩和帳幕之間出現空隙，一行人開始動身。'],
    ];
    const paths = [
      'M2 16a5 5 0 0 1 4-5 6 6 0 0 1 12 0 4 4 0 0 1 0 8H6a4 4 0 0 1-4-3Z',
      'M20 15a9 9 0 1 1-11-12 9 9 0 0 0 11 12Z M17 3v6m-3-3h6',
      'M3 19a4 4 0 0 1 3-7 6 6 0 0 1 2-4 M16 8a6 6 0 0 1 2 4 4 4 0 0 1 3 7 M12 17V3 M7 8l5-5 5 5',
    ];
    const SVG = 'http://www.w3.org/2000/svg';   // SVG 命名空間字串，不是網路位址
    function icon(i) {
      const svg = document.createElementNS(SVG, 'svg');
      const path = document.createElementNS(SVG, 'path');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      path.setAttribute('d', paths[i]);
      svg.append(path);
      return svg;
    }
    let current = 0, still = ctx.reducedMotion || media.matches, ready = false, failed = false;
    let motions = [];
    const seen = new Set([0]);   // 預設景不算；玩家第一次切到某景才記 reader_spot（沿用第一輪「看了第幾個觀察點」口徑）
    const swap = button('still', 'swap');
    // 按下的陰影照常顯示，放開時直接復原，避免共用的 .01ms 轉場殘留。
    swap.style.transitionProperty = 'none';
    const intro = el('div', 'question',
      el('div', 'label', el('h3', 'ask', '什麼時候該出發？'), swap),
      el('p', 'key', '圖中有圍幕圍起來的那一座是帳幕，上方是遮蓋帳幕的雲彩，夜間形狀如火。百姓照耶和華的吩咐，看雲彩安營、起行。出埃及記稱它日間雲柱、夜間火柱。'));
    const rail = el('div', 'choices');
    rail.setAttribute('role', 'group');
    rail.setAttribute('aria-label', '切換同一座營地的景象');
    const words = el('div', 'explain');
    words.setAttribute('role', 'status');
    words.setAttribute('aria-atomic', 'true');
    const images = new Set();
    function image(layer, name) {
      const img = el('img', name);
      img.alt = '';
      img.decoding = 'async';
      img.dataset.file = 'img/reader/' + art + '-' + layer + '.webp';
      images.add(img);
      return img;
    }
    function tableau() {
      const sky = el('div', 'sky', image('camp', 'land'), el('div', 'twilight'), el('div', 'stars'), el('div', 'hearth'));
      const pillar = el('div', 'pillar', image('pillar', 'white-cloud'), image('pillar', 'bright-cloud'), el('div', 'flame'));
      const group = el('div', 'travellers');
      for (const kind of [2, 1, 0]) {
        const walker = el('div', 'person', el('div', 'cel', image('journey', 'cycle')));
        walker.dataset.kind = kind;
        group.append(walker);
      }
      const name = el('span', 'callout');
      const tent = el('span', 'tent', '帳幕');
      const frame = el('div', 'illustration', sky, pillar, group, name, tent);
      frame.setAttribute('role', 'img');
      return { frame, name, group };
    }
    const view = tableau();
    function paint(target, i) {
      // 每次切景都先撤下舊標籤。即使連點，也從不可見重新等這一景過半。
      if (target.frame.classList.contains('jr-moving')) {
        target.name.textContent = '';
        void target.name.offsetWidth; // 先套用 :empty，再讓同一影格的新文字淡入
      }
      target.frame.dataset.view = i;
      target.frame.setAttribute('aria-label', alt + visual[i][2]);
      target.name.textContent = visual[i][0];
    }
    function stop() {
      for (const item of motions) item.cancel();
      motions = [];
    }
    // 每一圈 12 幀，腳掌每圈前進 54/104 個人物框寬。先有雲底的間隙，才出現腳步。
    function walk() {
      for (const person of view.group.children) {
        const index = Number(person.dataset.kind);
        const timing = { duration: 880 + index * 30, iterations: 2, delay: 540 + index * 60 };
        const gait = person.querySelector('img').animate(
          [{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }],
          { ...timing, easing: 'steps(12, end)' });
        const stride = person.animate([
          { transform: 'translate(-103.85%, 15.15%)', opacity: 0 },
          { opacity: 1, offset: .17 },
          { transform: 'translate(0, 0)', opacity: 1 },
        ], { duration: timing.duration * 2, delay: timing.delay, fill: 'backwards', easing: 'linear' });
        motions.push(gait, stride);
      }
    }
    // 「讀這一節」：spots[i].cite 的單節原文由轉接器從 verses.js 給（ctx.verses），模組不存經文
    function source(i) {
      const ref = spots[i].cite.ref;
      const text = ctx.verses[ref.replace(/^民 /, '')];
      const note = el('details', 'passage', el('summary', 'summary', '讀這一節 · ' + ref));
      if (typeof text === 'string' && text.trim()) note.append(el('blockquote', 'passage-text', text));
      return note;
    }
    function describe(i) {
      const point = spots[i];
      return [el('div', 'label', el('strong', 'result', visual[i][1]), el('span', 'ref', point.ref)),
        el('p', 'explanation', point.text), source(i)];
    }
    const controls = spots.map((point, i) => {
      const btn = button('view', 'choice', icon(i), el('span', 'condition', point.title));
      btn.dataset.view = i;
      rail.append(btn);
      return btn;
    });
    function select(i, motion) {
      stop();
      current = i;
      const animate = motion && ready && !still && !ctx.reducedMotion && !media.matches && !document.hidden;
      view.frame.classList.toggle('jr-moving', animate);
      paint(view, i);
      controls.forEach((btn, j) => btn.setAttribute('aria-pressed', String(i === j)));
      words.replaceChildren(...describe(i));
      if (animate && i === 2 && typeof view.group.animate === 'function') walk();
    }
    figure.className = 'jr-cloud';
    const stage = el('div', 'stage', view.frame, rail, words);
    const plates = el('div', 'plates');

    function mode() {
      stop();
      figure.classList.toggle('jr-static', still);
      stage.hidden = still;
      plates.hidden = !still;
      if (still && !plates.childElementCount) {
        for (const [i, point] of spots.entries()) {
          const stillView = tableau();
          paint(stillView, i);
          const heading = el('h4', 'still-title', icon(i), point.title, ' · ', visual[i][1]);
          const detail = el('div', 'still-detail', heading, el('p', 'explanation', point.text), source(i));
          plates.append(el('div', 'plate', stillView.frame, detail));
          for (const img of stillView.frame.querySelectorAll('img')) {
            img.addEventListener('error', () => fallback('load'), options);
            img.src = img.dataset.file;
          }
        }
      }
      swap.textContent = still ? '一次看一張' : '三張圖都展開';
      select(current, false);
    }
    function reduceChanged() {
      if (failed) return;
      if (media.matches) still = true;
      mode();
    }
    let deadline;
    function cleanup() {
      stop();
      clearTimeout(deadline);
      for (const img of images) img.removeAttribute('src');
    }
    function fallback(reason) {
      if (failed || signal.aborted) return;
      failed = true;
      cleanup();
      swap.remove();
      figure.replaceChildren(intro, ...spots.map((spot, i) =>
        el('div', 'plain', el('strong', 'result', spot.title + ' · ' + visual[i][1]),
          el('p', 'explanation', spot.text), el('span', 'ref', spot.ref))));
      actions.track('reader_art_fail', { chapter: ctx.key, reason });
    }
    figure.append(intro, stage, plates);
    const limit = performance.now() + 4000;
    deadline = setTimeout(() => fallback('timeout'), 4000);
    const initial = [...images];
    let pending = initial.length;
    for (const img of initial) {
      img.addEventListener('error', () => fallback('load'), options);
      img.addEventListener('load', () => {
        if (failed || --pending) return;
        if (performance.now() >= limit) return fallback('timeout');
        clearTimeout(deadline);
        ready = true;
        figure.classList.add('jr-ready');
      }, options);
      img.src = img.dataset.file;
    }
    mode();
    figure.addEventListener('click', event => {
      if (failed) return;
      const target = event.target.closest('button');
      if (target === swap) {
        still = !still;
        mode();
        const top = figure.getBoundingClientRect().top;
        if (top < -32) figure.scrollIntoView({ block: 'start', behavior: 'instant' });
      } else if (target?.dataset.act === 'view') {
        const next = Number(target.dataset.view);
        if (next !== current) select(next, event.detail > 0);
        if (!seen.has(next)) { seen.add(next); actions.track('reader_spot', { chapter: ctx.key, idx: next }); }
      }
    }, options);
    media.addEventListener('change', reduceChanged, options);
    // 切到背景就停（帶 signal，unmount 時一併移除）
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { stop(); view.frame.classList.remove('jr-moving'); }
    }, options);
    return cleanup;
  }

  function guidePanels({ outline, hard }) {
    const panels = el('div', 'panels');
    if (outline?.length) {
      panels.append(el('details', 'panel',
        el('summary', 'summary', '段落大綱（共 ' + outline.length + ' 段）'),
        ...outline.map(({ nodes, text }) => el('p', 'detail', el('strong', 'ref', nodes), String(text).replace(/\s*✦/, '（今天聚焦在這段）')))));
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
    const link = el('a', 'link', '到 Bible.com 讀整章', el('span', 'duration', '（約 ' + ctx.readTime + ' 分鐘）'));
    link.href = ctx.bibleLink;
    link.target = '_blank';
    link.rel = 'noopener';
    link.dataset.act = 'bible_com';
    const already = button('already', 'already', '我已經讀過整章');
    const row = el('div', 'read-actions', link, already);
    const suggestion = el('p', 'encourage', '建議先讀整章，再往下走。');
    const hint = el('small', 'hint');
    let readDone = false;
    function gain(on) {
      if (readDone) return;
      hint.textContent = '點連結或按「我已經讀過整章」，會記為已讀' + (on
        ? '，加 15 XP。' : '；這章不再加 XP。');
    }
    function complete(focus) {
      if (readDone) return;
      readDone = true;
      suggestion.remove();
      hint.remove();
      const message = status('已讀 🏅');
      message.tabIndex = -1;
      already.replaceWith(message);
      if (focus) message.focus({ preventScroll: true });
    }
    if (!ctx.late) box.append(suggestion);
    if (ctx.readDone) complete(false);
    else gain(ctx.xpReady !== false);
    return { box, row, gain, complete, showHint() { if (!readDone) box.append(hint); } };
  }

  function mount(host, ctx, actions) {
    const { key, guide = {}, scene } = ctx;
    const start = performance.now();
    const events = new AbortController();
    const options = { signal: events.signal };
    const root = el('div', 'root');
    root.tabIndex = -1;
    if (ctx.isNight) root.classList.add('jr-night');
    const shell = ctx.shell === true;
    const header = el('header', 'header',
      el('div', 'title', el('h2', 'chapter', ctx.full), el('span', 'time', '約 ' + ctx.readTime + ' 分鐘')));
    const tools = shell ? null : el('div', 'tools', button('close', 'tool', '收起'), button('font', 'tool', 'Aa 字級'));
    const read = reading(ctx);
    const body = el('div', 'body');
    const verse = el('blockquote', 'verse', el('p', 'quote', ctx.verse), el('cite', 'ref', ctx.verseRef));
    const figure = el('figure', 'figure');
    const diagram = key === 'NUM26' && scene?.relation && relation(scene.relation, ctx.verses);
    // 民 9：雲彩對照取代單張插畫＋數字觀察點（James 12/20 第二輪試讀選新版）
    const study = key === 'NUM9' && !!scene?.layers;
    if (diagram) {
      // §6.5：先讓人看見分地用途，圖與導言都不能擠走第一屏。
      figure.classList.add('jr-banner');
      body.append(diagram.purpose, diagram.roster, verse, figure);
    } else {
      body.append(verse);
    }
    const verseHeading = el('h3', 'heading', '今日金句');
    verse.before(verseHeading);
    if (guide.intro) body.append(el('h3', 'heading', '導讀'), el('p', 'intro', guide.intro));
    if (diagram) body.append(diagram.rules, diagram.after);
    if (guide.focus) body.append(el('section', 'focus', el('h3', 'heading', '今天看這裡'), el('p', 'text', guide.focus)));

    const list = el('section', 'spots', el('h3', 'heading', ctx.late ? '觀察點' : '畫裡的觀察點'),
      el('span', 'optional', '可自由選讀'));
    const points = [];
    let timer, image, cloudCleanup;
    if (study) {
      // 自由略過：頁首「看金句」跳過整個圖區
      const direct = button('direct', 'direct', '看金句');
      header.querySelector('.jr-title').append(direct);
      verse.tabIndex = -1;
      direct.addEventListener('click', () => {
        verse.focus({ preventScroll: true });
        verseHeading.scrollIntoView({ block: 'start', behavior: 'instant' });
      }, options);
      cloudCleanup = mountCloud(figure, ctx, actions, events.signal);
    } else if (scene) {
      image = el('img', 'art');
      image.alt = scene.alt;
      image.style.visibility = 'hidden';
      image.decoding = 'async';
      figure.append(image);
      scene.spots.forEach(({ x, y, title, ref, text }, idx) => {
        const no = String(idx + 1);
        const marker = button('spot', 'marker', el('span', 'disc', no));
        // 民 20 使用 cover 置中裁切。以放大後的原圖寬度換算距離中心的偏移。
        marker.style.left = x + '%'; // 舊 WebView 會忽略不認得的容器單位
        if (!diagram) marker.style.left = `calc(50% + ${x - 50} * max(1cqw, 1280cqh / 854))`;
        marker.style.top = y + '%';
        marker.setAttribute('aria-label', no + ' ' + title);
        const seen = el('span', 'seen');
        const entry = button('spot', 'entry', el('span', 'disc', no), title, seen, el('span', 'ref', ref));
        const note = el('p', 'observation', text);
        note.id = 'jr-' + key + '-spot-' + no;
        note.tabIndex = -1;
        note.prepend(el('strong', 'heading', no + ' ' + title + '　'), el('span', 'ref', ref + '　'));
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
    if (ctx.merged) {
      const siblings = ctx.merged.siblings.map(k => ctx.bookName + ' ' + k.slice(ctx.bookKey.length) + ' 章');
      body.append(el('p', 'notice', '今天另有' + siblings.join('、') + '，回到首頁就看得到。'));
    }
    const doneLine = el('p', 'notice');
    function finished({ done, doneDate }) {
      const date = doneDate?.split('-').map(Number).join('/');
      doneLine.hidden = !done;
      doneLine.textContent = done ? '這章已' + (date ? '於 ' + date + ' ' : '') + '完成，這次讀不會重複計分。' : '';
    }
    finished(ctx);
    body.append(doneLine);
    const proceed = button('proceed', 'proceed', ctx.nextText ?? '往下：今日情境 ↓');
    body.append(proceed);
    if (actions.openNotes) body.append(button('notes', 'notes', '今天的心情（選填）'));
    if (ctx.bookIntro) body.append(button('book', 'book', '書卷介紹'));
    // 先確定閱讀順序。保留原節點，讓 update 在排程途中也能改到即將顯示的兩行字。
    root.append(header);
    if (scene && !diagram) root.append(figure);
    root.append(body);
    // 求助：貼在畫面底部，讀到哪裡都看得到、點一下就開（契約 6.3、K26）
    const blocks = [...root.children];
    root.replaceChildren();
    if (!shell) root.append(el('div', 'help', button('feedback', 'ask-help', '求助')));
    const help = root.lastElementChild;
    const jobs = [];
    let stage, artFailed = false;
    const direct = header.querySelector('.jr-direct');
    if (direct) direct.disabled = true;
    // 分開第一次使用的字型與長段文字，保留子節點身分及原本順序。
    function appendLater(parent, child) {
      child.remove();
      jobs.push(() => parent.append(child));
    }
    for (const block of blocks) {
      jobs.push(() => {
        if (block === figure && artFailed) return;
        if (help) root.insertBefore(block, help);
        else root.append(block);
        if (block === header) void header.offsetHeight;
      });
      if (block === header) {
        // 章名、時間與直讀鈕用的字型不同。先單獨排好章名，再掛其他控制項。
        const title = header.querySelector('.jr-title');
        appendLater(title, title.querySelector('.jr-time'));
        if (direct) appendLater(title, direct);
        if (tools) appendLater(header, tools);
        appendLater(header, read.box);
        appendLater(read.box, read.row);
        jobs.push(read.showHint);
      }
      if (block === figure && study) {
        // 首段只顯示問題。圖說、圖層、選景列、解說與並讀區各自讓出主執行緒。
        const question = figure.querySelector('.jr-question');
        const keyText = question.querySelector('.jr-key');
        const panel = figure.querySelector('.jr-stage');
        const plates = figure.querySelector('.jr-plates');
        appendLater(question, keyText);
        plates.remove();
        for (const part of [...panel.children]) {
          part.remove();
          jobs.push(() => { if (panel.parentNode === figure) panel.append(part); });
        }
        // fallback 會把 panel 換成純文字，此後不能再把並讀圖掛回去。
        jobs.push(() => { if (panel.parentNode === figure) figure.append(plates); });
      }
    }
    for (const part of [...body.children]) {
      jobs.push(() => {
        if (artFailed && (part === figure || part === list)) return;
        body.append(part);
        // 先排好這一段，避免下一幀一次排版金句、導言及民 26 的多段引文。
        if (part === verse || part === diagram?.purpose || part === diagram?.rules) void part.offsetHeight;
        if (part === verse && direct) direct.disabled = false;
      });
      if (part === verse) appendLater(verse, verse.lastElementChild);
      if (part === diagram?.roster) {
        // 先顯示分地規則，再插入十二支派的數據列，最後才加總計。
        const chart = part.querySelector('.jr-chart');
        const rows = [...chart.children];
        chart.replaceChildren();
        for (let i = 0; i < rows.length; i += 4) {
          jobs.push(() => chart.append(...rows.slice(i, i + 4)));
        }
        appendLater(part, part.querySelector('.jr-total'));
      }
      if (part === diagram?.rules) {
        for (const citation of [...part.children].slice(1)) appendLater(part, citation);
      }
    }
    body.replaceChildren();
    jobs.push(() => {
      // 入口已被轉接器收起。若玩家先用了其他控制項或開了求助，不移動焦點。
      if (document.activeElement === document.body && !document.querySelector('.overlay.show')) {
        root.focus({ preventScroll: true });
      }
    });
    // 首段多留一個畫格，讓轉接器先收起入口、定位外框。後續仍一次掛一段。
    function schedule(delay = 32) {
      if (!jobs.length || events.signal.aborted) return;
      stage = setTimeout(() => {
        if (events.signal.aborted) return;
        jobs.shift()();
        schedule(8);
      }, delay);
    }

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
      // 圖和清單共用一份說明及同一個 aria-controls 目標。
      const fromImage = control === marker;
      const open = fromImage || note.hidden || note.parentNode !== list;
      const previousTop = entry.getBoundingClientRect().top;
      if (fromImage) {
        for (const other of points) {
          if (other.note === note || other.note.parentNode === list) continue;
          other.note.hidden = true;
          other.entry.after(other.note);
          other.marker.setAttribute('aria-expanded', 'false');
          other.entry.setAttribute('aria-expanded', 'false');
        }
        figure.after(note);
      } else if (note.parentNode !== list) {
        entry.after(note);
      }
      note.hidden = !open;
      control.setAttribute('aria-expanded', String(open));
      (fromImage ? entry : marker).setAttribute('aria-expanded', 'false');
      if (!seen.textContent) {
        seen.textContent = '已看';
        marker.setAttribute('aria-label', marker.getAttribute('aria-label') + '，已看');
        marker.classList.add('jr-seen-marker');
        actions.track('reader_spot', { chapter: key, idx });
      }
      if (fromImage) {
        note.focus({ preventScroll: true });
        figure.scrollIntoView({ block: 'start', behavior: 'instant' });
      } else {
        // 收起上方圖說也保留玩家剛點的列，含沒有 scroll anchoring 的瀏覽器。
        const delta = entry.getBoundingClientRect().top - previousTop;
        if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' });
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
        case 'notes': return actions.openNotes();
        case 'already':
        case 'bible_com':
          read.complete(control.dataset.act === 'already');
          actions.markRead(control.dataset.act);
          break;
      }
    }, options);
    root.addEventListener('keydown', event => {
      // 上面還有視窗（例如求助表單）時，Esc 不收底下的閱讀頁
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('.overlay.show')) {
        event.stopPropagation();
        finish(false);
      }
    }, options);

    host.replaceChildren(root);
    schedule();
    if (image) {
      const deadline = start + 4000;
      let settled = false;
      function settle(reason) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (reason) {
          artFailed = true;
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
      timer = setTimeout(() => settle('timeout'), Math.max(0, deadline - performance.now()));
      image.src = 'img/reader/' + scene.art + '.webp';
    }
    return {
      // 原地換字，保留焦點與展開的說明。
      update(next) {
        if (next.nextText !== undefined) proceed.textContent = next.nextText;
        if (next.xpReady !== undefined) read.gain(next.xpReady);
        if (next.done !== undefined) finished(next);
      },
      unmount() {
        if (events.signal.aborted) return;
        events.abort();
        clearTimeout(stage);
        clearTimeout(timer);
        cloudCleanup?.();
        image?.removeAttribute('src');
        root.remove();
      },
    };
  }

  window.JourneyReader = { version: '1', mount };
})();
