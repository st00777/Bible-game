(() => {
  'use strict';
  if (window.JourneyFlow) return;
  const labels = { hat:'帽子', body:'衣服', hand:'手持', bg:'背景', title:'稱號' };
  const failed = '默想沒存成功，字還在。請再按一次。';
  const finishText = '完成靈修，領取裝備';
  function add(parent, tag, text, cls = '') {
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }
  function put(el, t) {
    if (el.textContent !== t) el.textContent = t;
  }
  function status(parent) {
    const el = add(parent,'div','','jh-fine');
    el.setAttribute('role','status');
    return el;
  }
  function meter(parent, n, total) {
    const line = add(parent,'div','','jh-meter');
    add(line,'div').style.width = (100 * n / total) + '%';
  }
  function mount(box, a) {
    let askRun = 0, alive = true, shown = false, page, epoch = 0, busy = false, waiting = false;
    let selected, root, paper, heading, save, error, completeButton, input, wear, copyRun = 0;
    let refresh = () => {};
    const valid = id => alive && epoch === id;
    function read() {
      if (!alive) return;
      const v = a.view();
      if (!v) unmount();
      return v;
    }
    function button(parent, text, fn, cls) {
      const id = epoch, b = add(parent,'button',text,cls);
      b.type = 'button';
      b.addEventListener('click', () => {
        if (valid(id) && !busy && !b.disabled && b.getAttribute('aria-disabled') !== 'true' && !wear && read()) fn();
      });
      return b;
    }
    const main = (text,fn) => button(paper,text,fn,'jh-main');
    const review = () => button(paper,'回看金句與導讀',a.back);
    const fine = text => add(paper,'p',text,'jh-fine');
    const para = text => add(paper,'p',text);
    const first = v => v.done ? 'done' : !v.session.confirmed ? 'question' :
      v.session.draft || v.session.companion.text || v.session.companion.waiting ? 'reflect' : 'response';
    function back() {
      if (page === 'reward' || page === 'done') return a.finish();
      if (page === 'question') return a.back();
      if (page === 'ai' && waiting) {
        waiting = false;
        a.stopAsk();
      }
      go(page === 'response' ? 'question' : page === 'reflect' ? 'response' : 'reflect');
    }
    function focus() {
      window.scrollTo({ top:0 });
      heading.focus({ preventScroll:true });
    }
    function go(next, prize, message) {
      const v = read();
      if (!v) return;
      epoch++;
      busy = false;
      input = completeButton = null;
      refresh = () => {};
      page = next;
      box.replaceChildren();
      root = add(box,'section','','jh-root jh-reading');
      const bar = add(root,'header','','jh-reader-bar');
      button(bar,'返回',back);
      button(bar,'字級',a.openFontSize);
      button(bar,'求助',a.openFeedback);
      paper = add(add(root,'div','','jh-pages'),'article','','jh-paper jh-flow' + (v.isNight ? ' jh-night' : ''));
      const n = page === 'reward' || page === 'done' ? 4 : page === 'question' || page === 'response' ? 2 : 3;
      const progress = add(paper,'div','','jh-steps');
      progress.setAttribute('role','img');
      progress.setAttribute('aria-label','靈修進度，第 ' + n + ' 步，共 4 步');
      add(progress,'span','靈修進度　' + n + ' / 4');
      add(progress,'strong',['','','回應','默想','裝備'][n]);
      meter(progress,n,4);
      add(paper,'div',prize?.label || v.label,'jh-kicker');
      const it = v.interact;
      const names = {
        question:it ? it.kind === 'order' ? '經文的先後' : '配對線索' : v.type === 'review' ? '本週回顧' : '今日情境',
        response:it ? '經文對照' : '給你的回應', reflect:v.reflectionTitle, empty:'不寫默想，也可以完成',
        ai:'AI 陪伴', reward:'裝備已領取', done:'這一章已經完成。'
      };
      heading = add(paper,'h1',names[page],page === 'ai' ? 'jh-kicker' : '');
      heading.tabIndex = -1;
      if (page === 'question') question(v);
      if (page === 'response') response(v);
      if (page === 'reflect') reflect(v);
      if (page === 'empty') {
        para('直接完成，會收到這一章的基本裝備；有寫默想，會多一件默想裝備。');
        controls('直接完成，領取裝備');
        button(paper,'回去寫默想',back);
      }
      if (page === 'ai') companion(v);
      if (page === 'done') done(v);
      if (page === 'reward') rewards(prize);
      else {
        save = status(paper);
        if (page !== 'done' && page !== 'response') review();
      }
      save.className += ' jh-save';
      put(save,v.save.text);
      refresh(v);
      if (message) put(error,message);
      if (shown && !box.hidden) focus();
    }
    function scenario(v, readonly, parent = paper) {
      if (v.scene) add(parent,'p',v.scene);
      for (const row of v.review || []) add(parent,'p',(row.done ? '✓ ' : '· ') + row.label,'jh-fine');
      if (v.question) add(parent,'h2',v.question);
      const cards = add(parent,'div','','jh-options');
      const buttons = v.choices.map(c => {
        const b = readonly ? add(cards,'div','','jh-choice') : button(cards,'',() => {
          selected = c.k;
          update();
        },'jh-choice');
        if (readonly) {
          b.setAttribute('role','button');
          b.setAttribute('aria-disabled','true');
        }
        add(b,'b',c.k);
        add(b,'span',(c.emoji ? c.emoji + ' ' : '') + c.text);
        return { b, k:c.k };
      });
      return (s,choices) => {
        for (const { b,k } of buttons) {
          if (choices) b.hidden = !choices.some(c => c.k === k);
          b.setAttribute('aria-pressed',String(k === (s.confirmed || readonly ? s.choice : selected)));
          if (!readonly) b.disabled = s.confirmed;
        }
      };
    }
    function question(v) {
      if (v.interact) return interactive(v.interact);
      const mark = scenario(v,false), note = fine('');
      const confirm = button(add(paper,'div','','jh-confirm'),'',() => {
        if (!read().session.confirmed && !a.confirm(selected)) {
          selected = undefined;
          return update();
        }
        go('response');
      },'jh-main');
      refresh = ({ session:s,choices }) => {
        mark(s,choices);
        put(note,s.confirmed ? '已經確認，這次不能改選。' : '沒有標準答案，確認前可以改選。');
        put(confirm,s.confirmed ? '回到我的回應' : '確認選擇');
        confirm.disabled = !s.confirmed && selected == null;
      };
    }
    function interactive(it) {
      const order = it.kind === 'order';
      para(it.prompt);
      fine(order ? '依序輕點，再點一次可以取消。不計分，也可以跳過。' : '先點左邊，再點右邊。不計分，也可以跳過。');
      const skip = button(paper,'先跳過',() => submit(a.interactSkip));
      const grid = add(paper,'div','',order ? 'jh-options' : 'jh-pairs');
      const cards = [];
      function card(item,side) {
        const id = item.id;
        const b = button(grid,'',() => {
          const now = read().interact;
          if (order) (now.picked.includes(id) ? a.unpick : a.pick)(id);
          else a.match(side,id);
          update();
        },'jh-choice');
        const num = add(b,'b');
        add(b,'span',item.text);
        cards.push({ b,num,id,side });
      }
      if (order) it.items.forEach(i => card(i));
      else it.left.forEach((i,n) => { card(i,'L'); card(it.right[n],'R'); });
      const hint = button(paper,'看提示',() => { a.hint(); update(); });
      const clue = status(paper);
      clue.className += ' jh-clue';
      function submit(fn) {
        fn();
        if (read()?.session.confirmed) go('response');
        else update();
      }
      const check = main('對照經文',() => read().session.confirmed ? go('response') : submit(a.interactDone));
      const reset = button(paper,order ? '重新排列' : '重新配對',() => { a.clear(); update(); });
      refresh = ({ interact:x, session }) => {
        const locked = x.locked || session.confirmed;
        for (const { b,num,id,side } of cards) {
          const pos = order ? x.picked.indexOf(id) : x.pairs.findIndex(p => (side === 'L' ? p.l : p.r) === id);
          put(num,pos < 0 ? (order ? '·' : '') : String(pos + 1));
          num.hidden = !order && pos < 0;
          b.disabled = locked;
          b.setAttribute('aria-pressed',String(pos >= 0 || (side === 'L' && x.pendingLeft === id)));
        }
        put(clue,x.hint || '');
        reset.hidden = skip.hidden = locked;
        hint.hidden = locked || !x.hasHint;
        hint.setAttribute('aria-disabled',String(!!x.hint));
        check.disabled = !locked && !x.ready;
        put(check,locked ? '回到我的回應' : '對照經文');
      };
    }
    function lines(parent,it) {
      const sequence = add(parent,'div','','jh-sequence');
      for (const line of it.lines) {
        const p = add(sequence,'p');
        add(p,'strong',line.ref);
        add(p,'span',line.text);
      }
      if (it.feedback) add(parent,'p',it.feedback);
    }
    function response(v) {
      fine('這裡的建議只是參考，不影響完成靈修。');
      const it = v.interact;
      if (it) {
        if (it.result === 'done') {
          const order = it.kind === 'order', details = add(paper,'details');
          add(details,'summary',order ? '我剛才的排列' : '我剛才的配對');
          const list = add(details,'ol'), find = (xs,id) => xs.find(i => i.id === id).text;
          const mine = order ? it.picked.map(id => find(it.items,id)) :
            it.pairs.map(p => find(it.left,p.l) + ' — ' + find(it.right,p.r));
          mine.forEach(t => add(list,'li',t));
        }
        lines(paper,it);
      } else {
        add(paper,'blockquote',v.choices.find(c => c.k === v.session.choice)?.text);
        para(v.reply);
      }
      review();
      main('下一步：默想',() => go('reflect'));
    }
    function controls(t,fn = complete) {
      error = status(paper);
      completeButton = main(t,fn);
    }
    function reflect(v) {
      para(v.reflection);
      const label = add(paper,'label','我的默想（選填）');
      input = add(label,'textarea');
      input.rows = 5;
      input.value = v.session.draft;
      const id = epoch;
      let composing = false;
      input.addEventListener('compositionstart',() => { composing = true; });
      input.addEventListener('compositionend',() => { composing = false; });
      input.addEventListener('input',() => {
        if (busy || !valid(id) || input.readOnly) return;
        a.draft(input.value);
        put(error,'');
        update();
      });
      fine(v.isGuest ? '登入後寫的默想會留在日記。現在是訪客，寫的不會保存，一樣會收到默想裝備。' : '按「完成」或「看 AI 陪伴」，默想會存進你的帳號；完成後可在日記讀到。');
      fine('不看 AI 也能完成。');
      fine(v.isGuest ? '按「看 AI 陪伴」，才會把這段默想、章名、默想題目、選了的心情和身上裝備的經文送到 AI 服務。' :
        '按「看 AI 陪伴」，才會把這段默想、章名、默想題目、選了的心情、身上裝備的經文，和帳號代碼（只用來對應請求）送到 AI 服務。');
      fine('離開後頁面可能重新載入，還沒存下的默想會消失。');
      const old = add(paper,'section','','jh-answer');
      const tag = add(old,'strong'), text = add(old,'p'), note = status(old);
      controls('',() => input.value.trim() || read().wrote ? complete() : go('empty'));
      const ai = button(paper,'看 AI 陪伴',ask);
      button(paper,'回看剛才的回應',back);
      refresh = ({ session:s,isGuest }) => {
        if (!composing && input.value !== s.draft) input.value = s.draft;
        input.readOnly = busy || s.locked;
        ai.hidden = !s.draft.trim();
        ai.disabled = busy || s.locked;
        put(completeButton,ai.hidden ? '這次先不寫，下一步' : finishText);
        const c = s.companion;
        old.hidden = !c.text;
        put(tag,c.fallback ? '給你的一段話' : 'AI 陪伴');
        put(text,c.text || '');
        put(note,!c.edited ? '' : (c.fallback ? '' : '這段回應是照你改字前寫的。') +
          (isGuest ? '' : '完成會存現在這一版，先前那一版也會留著。'));
      };
    }
    function companion(v) {
      const verse = add(paper,'blockquote');
      add(verse,'div',v.verse,'jh-verse');
      add(verse,'div',v.verseRef,'jh-kicker jh-ref');
      const frame = add(paper,'section','','jh-answer');
      frame.setAttribute('role','status');
      controls(finishText);
      button(paper,'回到默想',back);
      refresh = ({ session:{ companion:c } }) => {
        put(heading,!waiting && c.fallback ? '給你的一段話' : 'AI 陪伴');
        frame.hidden = !waiting && !c.text;
        put(frame,waiting ? '正在等回應…不想等也可以直接完成。' : c.text || '');
      };
    }
    async function ask() {
      waiting = true;
      go('ai');
      const id = epoch, run = ++askRun;
      const result = await a.ask();
      if (!valid(id) || run !== askRun || busy) return;
      const v = read();
      if (!v || v.session.companion.waiting) return;
      waiting = false;
      if (!result || result.status === 'stale') return go('reflect');
      if (result.status === 'save-failed') go('reflect',null,failed);
      else update();
    }
    async function complete() {
      if (busy) return;
      const id = epoch;
      busy = completeButton.disabled = true;
      if (input) input.readOnly = true;
      put(error,'');
      if (waiting) { askRun++; waiting = false; a.stopAsk(); }
      const result = await a.complete();
      if (!valid(id)) return;
      const v = read();
      if (!v || result?.ok) return;
      busy = completeButton.disabled = false;
      if (result?.reason === 'done') return go(first(v));
      if (result?.reason === 'save-failed') put(error,failed);
      update();
    }
    function done(v) {
      if (v.scene) para(v.scene);
      const question = add(paper,'section');
      const mark = scenario({ ...v,scene:'' },true,question);
      const reply = add(question,'p');
      const summary = add(paper,'section');
      add(paper,'h2',v.reflectionTitle);
      para(v.reflection);
      const late = add(paper,'section');
      add(late,'h2','你剛才寫的默想');
      const text = add(late,'p','','jh-select');
      const warning = add(late,'p','默想沒存成功，字還在。');
      const retry = button(late,'再存一次',a.retryLate);
      const replay = main('領取裝備',a.replay);
      button(paper,'回首頁',() => a.finish());
      let key;
      refresh = x => {
        question.hidden = !!x.interact;
        mark(x.session);
        put(reply,x.session.choice ? x.reply : '');
        const it = x.interact, next = JSON.stringify(it);
        if (next !== key) {
          key = next;
          summary.replaceChildren();
          if (it?.lines.length) {
            add(summary,'h2','經文對照');
            lines(summary,it);
          }
        }
        late.hidden = !x.late;
        put(text,x.late?.text || '');
        retry.hidden = warning.hidden = !x.late?.bad;
        replay.hidden = !x.claimable;
      };
    }
    function commitment() {
      const c = a.commitView();
      if (!c.on) return;
      const section = add(paper,'section','','jh-commit');
      function choose(k,mode) {
        a.commit(k,mode);
        const item = c.slots.find(s => s.k === k);
        put(section,mode === 'off' ? '好，不再問了。' :
          k === 'none' ? '好，明天見' : '好，明天「' + item.label + '」見');
      }
      function options() {
        section.replaceChildren();
        add(section,'h2','明天大概什麼時候？');
        add(section,'p','只是跟自己約一下，不會提醒你。','jh-fine');
        const row = add(section,'div');
        for (const s of c.slots) button(row,s.label,() => choose(s.k,'pick'));
        button(section,'以後不用問我',() => choose('off','off'),'jh-link');
      }
      const prev = c.slots.find(s => s.k === c.slot && s.k !== 'none');
      if (!prev) return options();
      add(section,'h2','明天還是「' + prev.label + '」嗎？');
      button(section,'是',() => choose(prev.k,'confirm'));
      button(section,'換一個',options);
    }
    function rewards(r) {
      const w = a.worn(), row = add(paper,'div','','jh-award');
      row.append(window.JourneyArt.stamp(r.key,w.journey.indexOf(r.key)));
      const totals = add(row,'strong');
      add(totals,'div','已完成靈修');
      add(totals,'div',r.xp ? '累積 ' + r.days + ' 天・+' + r.xp + ' XP' : '補看這一章的裝備');
      if (r.book && r.book.done === r.book.total) add(paper,'h2','走完了' + r.book.name);
      if (r.node) { add(paper,'h2',r.node.title); para(r.node.text); }
      const rows = [];
      function gear(i,title) {
        const line = add(paper,'div','','jh-award');
        line.append(window.JourneyArt.jewel(i));
        const body = add(line,'div');
        const note = add(body,'div',title ? '新稱號・已掛在名字旁' : labels[i.slot],'jh-kicker');
        add(body,'h3',i.name);
        if (i.verse) add(body,'p',i.verse,'jh-fine');
        const src = i.source;
        add(body,'div',src ? src.ref + (src.excerpt ? ' 節錄' : '') : i.from,'jh-fine');
        if (i.owned && !title) {
          const b = button(body,'',() => openWear(r.items,i.id,b),'jh-main');
          put(note,labels[i.slot] + '・已入袋・');
          rows.push({ b,i,note:add(note,'span','','jh-word') });
        }
      }
      r.items.forEach(i => gear(i,false));
      r.titles.forEach(i => gear(i,true));
      if (r.book) {
        const { name,done,total } = r.book;
        fine(name + '已完成 ' + done + ' / ' + total + ' 章');
        meter(paper,done,total);
      }
      save = status(paper);
      commitment();
      if (r.other) button(paper,'同日另一章・' + r.other.label,() => a.finish(r.other.key));
      const copied = status(paper);
      const manual = add(paper,'p','','jh-select');
      button(paper,'複製分享給小組',async () => {
        const id = epoch, run = ++copyRun;
        let ok;
        try { ok = await a.copy(r.shareText); } catch { ok = false; }
        if (!valid(id) || run !== copyRun || !read() || ok === undefined) return;
        put(copied,ok ? '已複製，可以貼到群組了' : '沒有複製成功，請長按下面的文字複製。');
        put(manual,ok ? '' : r.shareText);
      });
      main('回首頁',() => a.finish());
      refresh = () => {
        const { outfit } = a.worn();
        for (const { b,i,note } of rows) {
          const o = outfit[i.slot], on = o && o.status !== 'empty' && o.value === i.emoji;
          const ambiguous = on && (o.status === 'many' || o.maybeFace);
          put(note,!on ? '未穿上' : ambiguous ? '相同外觀使用中' : '已穿上');
          put(b,!on ? '試穿' + labels[i.slot] : ambiguous ? '查看穿搭' : '已穿上・查看');
        }
      };
    }
    function openWear(items,focusId,trigger) {
      const top = window.scrollY;
      copyRun++;
      root.hidden = true;
      const host = add(box,'div');
      window.scrollTo({ top:0 });
      wear = window.JourneyWear.mount(host,a,{ items,focus:focusId,onBack() {
        if (!alive || !wear) return;
        wear.unmount();
        wear = null;
        host.remove();
        root.hidden = false;
        update();
        if (!alive) return;
        window.scrollTo({ top });
        const target = root.contains(trigger) && !trigger.hidden ? trigger : heading;
        target.focus({ preventScroll:true });
      } });
    }
    function update() {
      const v = read();
      if (!v || busy || !page) return;
      if (page !== 'reward') {
        const cls = 'jh-paper jh-flow' + (v.isNight ? ' jh-night' : '');
        if (paper.className !== cls) paper.className = cls;
      }
      if (page !== 'reward' && page !== 'done' && v.done) return go('done');
      put(save,v.save.text);
      refresh(v);
      wear?.update();
    }
    function show() {
      const v = read();
      if (!v) return;
      if (shown) return update();
      go(first(v));
      shown = true;
      heading.focus({ preventScroll:true });
    }
    function reward(r) {
      if (!read()) throw new Error('gone');
      wear?.unmount();
      wear = null;
      go('reward',r);
    }
    function unmount() {
      if (!alive) return;
      alive = false;
      wear?.unmount();
      box.replaceChildren();
    }
    return Object.freeze({ show, update, reward, unmount });
  }
  window.JourneyFlow = Object.freeze({ version:'1', mount });
})();
