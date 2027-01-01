(() => {
  'use strict';
  if (window.JourneySettings) return;

  function draw(page,ui) {
    const { actions,heading,paper,button,from } = ui;
    const s = actions.settings();
    if (!s) return;
    const version = '目前版本 ' + s.version;
    if (page === 'changelog') {
      const entries = actions.changelog();
      if (!entries) return;
      heading(paper,'更新公告',version);
      news(entries,ui);
    } else {
      heading(paper,'設定');
      settings(s,version,ui);
    }
    button(paper,from === 'settings' ? '回設定' : from ? '回到旅人' : '回首頁',from ? 'back' : 'home',null,'jh-footer');
    if (page === 'settings') ui.fine(paper,'經文取自《新標點和合本》（神版），版權由香港聖經公會代理。');
    if (page === 'settings') ui.fine(paper,'本遊戲美術採用 AI 生成及程式繪製，部分插畫為經文情境的視覺詮釋。歌羅西書第 3 章現代情境插畫中的遠景建築為台北 101。');
  }

  function settings(s,version,{ paper,put,block,button,row,fine,login }) {
    function group(parent,cls,id,label) {
      const g = block(parent,cls,id);
      g.setAttribute('role','group');
      g.setAttribute('aria-label',label);
      return g;
    }
    function option(p,text,cmd,key,on,fixed = false) {
      const b = button(p,text,cmd,key);
      b.setAttribute('aria-pressed',String(fixed || on));
      b.setAttribute('aria-disabled',String(fixed));
    }
    const fonts = block(paper,'jh-fonts','fonts');
    put(fonts,'h2','字體大小');
    const sizes = group(fonts,'jh-sizes','sizes','字體大小');
    for (const [i,k] of ['sm','md','lg'].entries()) option(sizes,['小','中','大'][i],'setFont',k,s.font === k);

    const account = block(paper,'jh-account','account');
    const user = block(account,'jh-user','user');
    const img = put(user,'img',null,'','avatar');
    if (!img.src) {
      img.alt = '';
      img.onerror = () => { img.hidden = true; };
      img.src = 'img/home/avatar.webp';
    }
    const info = block(user,'','info');
    put(info,'strong',s.name);
    const guest = s.isGuest;
    put(info,'small',(guest ? '訪客' : '已用 ' + s.account + ' 登入') + '・累積 ' + s.days + ' 天' +
      (!guest && s.group ? '・' + s.group : ''));
    if (guest) {
      fine(account,'進度只存在現在用的瀏覽器裡。清掉瀏覽器資料、換瀏覽器或換手機，就會不見。','local');
      fine(account,'登入後，進度會存到雲端。如果那個帳號已經有進度，會打開原本那一份，不會合併。','cloud');
      login(account);
    } else button(user,'登出','logout');

    row(paper,'個人資料',guest ? '登入後可以填' : '年齡層、教會、小組等，都可以留白','openProfile',null,'pen');
    if (!guest) {
      const messages = row(paper,'我的留言',s.unread ? '有新回覆' : '看團隊的回覆','openMessages',null,'eye');
      if (s.unread) messages.className += ' jh-reply';
    }
    row(paper,'遊戲說明','怎麼玩、東西在哪裡','openGuide');
    row(paper,'更新公告',version,'changelog');

    put(paper,'h2','明天約定','','ask');
    fine(paper,'完成靈修後，問你明天想在什麼時候再來。不會發通知。','when');
    const pair = group(paper,'jh-pair jh-ask','commit','明天約定');
    option(pair,'問我','setCommit',true,s.commit);
    option(pair,'不問','setCommit',false,!s.commit);

    put(paper,'h2','閱讀顯示','','display');
    const show = group(paper,'jh-switches','show','閱讀顯示');
    for (const [k,text] of [['night','夜間紙色'],['calm','減少動態'],['plain','不放插圖']])
      option(show,text,'setShow',k,s.show[k],s.fixed[k]);
    const notes = block(paper,'','notes');
    if (s.fixed.night) fine(notes,'現在是深夜，已經是夜間紙色。','night');
    if (s.fixed.calm) fine(notes,'手機設定已經減少動態，這裡會跟著套用。','calm');
    fine(notes,'只在這次有效，重新打開遊戲就恢復原樣。','session');
    if (s.homeSwitch) {
      put(notes,'h2','首頁樣式','','style');
      fine(notes,'進度不會變。之後可以從原本首頁的「⋯」選單換回來。','choice');
      button(notes,'換回原本的首頁','oldHome');
    }
    const reset = block(paper,'jh-reset','reset');
    row(reset,'重置進度',guest ? '選好範圍就會清掉，救不回來' : '只清這支手機，雲端的進度會留著','openReset',null,'map');
  }

  function news(entries,{ paper,put,block,fine,button }) {
    const list = block(paper,'','releases');
    if (!entries.length) {
      fine(list,'公告暫時讀不到，請再試一次。','failure');
      button(list,'再試一次','retryNews');
    }
    entries.forEach(({ title,date,items },i) => {
      const entry = put(list,i ? 'details' : 'section',null,'jh-release','release:'+i);
      const head = i ? put(entry,'summary',null,'','summary:'+i) : entry;
      put(head,i ? 'strong' : 'h2',title);
      if (date) put(head,'small',date);
      items.forEach(({ tag,text },j) => {
        const line = block(entry,'jh-change','item:'+i+':'+j);
        put(line,'span',tag);
        put(line,'span',text);
      });
    });
  }

  window.JourneySettings = Object.freeze({ version:'1',draw });
})();
