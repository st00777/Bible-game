(() => {
  'use strict';
  if (window.JourneyArt) return;
  const scenes = {
    GEN37: ['pit','坑邊的商隊','石頭圍起的坑，坑邊放著一件彩色衣服，遠處有駱駝商隊','從坑邊望向遠處的商隊。'],
    NUM26: ['census','名字與土地','記錄名冊的人和遠方的土地','念過一長串名字之後，看看這張名冊還要用在哪裡。'],
    LEV19: ['field','留下田角','收割的人身旁，還有一角直立的麥穗','田角留著一排麥子沒有割。這一章說，要留給誰？'],
    ROM12: ['letter','同一張桌子','燈下，幾個人圍坐桌邊，聽一個人讀信（想像畫面）','展開這封信。這一章用「所以」開頭（12:1），接的是前面哪一段？'],
    EXO14: ['sea','海中有路','海水分向兩旁，人群沿海中乾地前行','前面是海，身後是追兵。百姓害怕的時候，摩西對他們說了什麼？'],
    NUM9: ['cloud','雲彩停住的地方','營地與帳幕上的雲彩','帳棚已經搭好了。下一次出發，誰知道還要等多久？'],
    NUM20: ['rock','水還流著','山間的磐石與水，旁邊有牲畜和人群','磐石出了水，會眾和牲畜都喝了。先聽水聲，再聽接下來的話。'],
    NUM21: ['bronze','路上的仰望','山坡的杆子上掛著一條銅蛇，幾個人抬頭望著它','沿路有抱怨、有傷口。被咬的人，往哪裡看？'],
    NUM22: ['march','路上的停步','隊伍舉著旗，走在荒野的長路上','讀巴蘭的故事時，留意在同一條路上，誰先看見了使者。'],
    NUM23: ['hero','從山上望去','從高處望見暮色中的營地，帳幕上方有雲柱升起','從高處望向營地。巴勒想聽的話，和巴蘭說出口的話一樣嗎？'],
    NUM24: ['cloud','帳棚與園子','暮色裡，平原上排開一座座帳棚','留意巴蘭望見一座座帳棚時，用了哪些圖像來形容它們。'],
    NUM25: ['camp','什亭的營地','夜裡的營地，帳幕透出燈光','這章有暴力與死亡的記載。讀到沉重的地方，隨時可以停下來，今天不讀完也可以。'],
    NUM27: ['march','有人帶領','隊伍舉著旗，走在荒野的長路上','留意誰為家族的產業發聲，也看看摩西為這群百姓掛念什麼。'],
    NUM5: ['camp','營裡的人','夜裡的營地，帳幕透出燈光，近處石上有一盞燈','這章有一段談到猜疑和指控。讀來難受的話，可以先停在這裡，今天不讀完也可以。'],
    NUM6: ['blessing','祭司的祝福','祭司向聚集的人舉起雙手','拿細耳人的願是向誰許的？末段的祝福，又是誰要對誰說的？'],
    NUM10: ['march','起行的日子','隊伍舉著旗，走在荒野的長路上','從號聲讀到起行，留意隊伍出發的先後。'],
    NUM13: ['valley','谷中的果子','兩個人用槓抬著一大串葡萄','同一片土地和同一批果子，為何帶回不同的看法？'],
    NUM18: ['offer','各人所得的分','帳幕前有人遞交盛放物品的籃子','留意祭司和利未人各領受什麼，再看利未人要從所得的分中獻上什麼。'],
    NUM19: ['water','水與等候','月光照在盛水的陶器上，遠處是營帳','這章談到有人過世之後的事。讀來太近的話，可以先停在這幅畫前，今天不讀完也可以。'],
    ROM11: ['tree','誰托住枝子','地上盤根的橄欖樹，右側枝條有嫁接示意','一根後來才接上的樹枝，能從哪裡得到養分？'],
    COL3: ['home-2','回家那一刻',['早晨，背著包的人在門口回頭，桌邊有人跟她說話','辦公室裡，她低頭看手機，身後兩位同事在談話','夜裡，她站在家門口，屋裡有人獨自坐在桌邊'],'從出門、上班到回家，這一章的哪一句話，放得進其中一幕？'],
    NUM33: ['march','一站一站走過來','隊伍舉著旗，走在荒野的長路上','摩西把走過的路一站一站記下來。哪幾站，多寫了一句話？'],
    DEU2: ['march','轉身往北','隊伍舉著旗，走在荒野的長路上','繞行的日子夠了，隊伍轉向北去。後半章有滅城的記載，連女人和孩子也在內，讀到沉重的地方，隨時可以停下來。'],
    NUM31: ['water','營外的七日','月光照在盛水的陶器上，遠處是營帳','這章有戰爭、殺戮和擄掠的記載。讀到沉重的地方，隨時可以停下來，今天不讀完也可以。'],
    NUM28: ['altar','早晨與黃昏','清晨的帳幕院子，祭司在銅祭壇邊添柴，旁邊站著一隻羊羔','這一章的獻祭，從每天排到每年。先看看，一天裡的兩次是什麼時候。'],
    NUM29: ['altar','七月的節期','清晨的帳幕院子，祭司在銅祭壇邊添柴，旁邊站著一隻羊羔','七月的節期一個接一個。讀的時候，留意哪些句子一再出現。'],
    NUM30: ['moses','口中說出的話','摩西拄著杖站在高處說話，首領和會眾圍著聽','摩西對各支派的首領說話。先聽第一條，講的是什麼事。'],
    DEU1: ['moses','約旦河東的話','摩西拄著杖站在高處說話，首領和會眾圍著聽','摩西在約旦河東開口，從何烈山說起。他先回頭講了哪些事？'],
    DEU7: ['moses','摩西接著叮囑','摩西拄著杖站在高處說話，首領和會眾圍著聽','這章有滅絕七國的吩咐，讀起來很重。後面摩西也說到，神為什麼揀選以色列人。'],
    NUM32: ['jordan','河這邊的草場','約旦河東的草坡，牛羊低頭吃草，兩個牧人望向河對岸','兩支派看中河東的草場。聽聽摩西開口的第一句，問的是什麼。'],
    NUM34: ['jordan','對岸的地界','約旦河東的草坡，牛羊低頭吃草，兩個牧人望向河對岸','以色列人還在河東，地界已經先說了。找找看，四面各到哪裡。'],
    NUM36: ['jordan','河的這一邊','約旦河東的草坡，牛羊低頭吃草，兩個牧人望向河對岸','民數記停在約旦河邊。最後這一章，又提到了哪一家的女兒？'],
    DEU3: ['jordan','河東的地','約旦河東的草坡，牛羊低頭吃草，兩個牧人望向河對岸','這章有滅城的記載，連女人和孩子也在內，讀起來很重。讀得下去的話，再看河東的地分給了哪些人。'],
    NUM35: ['refuge','通往逃城的路','傍晚，一個人快步走向敞開的城門，門口有兩位長者等著','有人正往逃城趕去。這一章說，誤殺人的進了城，要住到什麼時候？'],
    DEU19: ['refuge','先把路預備好','傍晚，一個人快步走向敞開的城門，門口有兩位長者等著','這一章再提逃城，還說要預備道路。是為了讓誰能逃去？'],
    DEU4: ['horeb','站在山下的那日','山頂火焰沖天、密雲昏黑，百姓站在山下仰望，一個人獨自站在前面的空地','火焰沖天，百姓站在山下。摩西說，那日他們聽見了什麼，又沒有看見什麼？'],
    DEU5: ['horeb','火中的聲音','山頂火焰沖天、密雲昏黑，百姓站在山下仰望，一個人獨自站在前面的空地','百姓懼怕那火，沒有上山。他們對摩西說了什麼？'],
    DEU9: ['horeb','回想何烈山那時','山頂火焰沖天、密雲昏黑，百姓站在山下仰望，一個人獨自站在前面的空地','這章提到神發怒、說要滅絕百姓，讀起來很重。最後幾節，聽聽摩西怎麼替他們求。'],
    DEU18: ['horeb','百姓在何烈山所求的','山頂火焰沖天、密雲昏黑，百姓站在山下仰望，一個人獨自站在前面的空地','這章提到使兒女經火等可憎的事，讀起來很重。後面摩西說起何烈山：百姓那時求的是什麼？'],
    DEU6: ['family','孩子問起的時候','夜裡的石屋，一家人圍著油燈，蓆上擺著餅和橄欖，兩個孩子抬頭望著大人','摩西吩咐的話，坐在家裡、行在路上、躺下、起來，都要談論。日後兒子問起，父母怎麼回答？'],
    DEU12: ['family','在自己的城裡','夜裡的石屋，一家人圍著油燈，蓆上擺著餅和橄欖，兩個孩子抬頭望著大人','燈下這一餐，是在自己家裡。哪些可以在城裡吃，哪些要帶到神選擇的地方？章末提到焚燒兒女，讀到沉重的地方，可以停下來。'],
    DEU17: ['scribe','為自己抄一本','油燈下，頭戴細金環的王照著一卷皮卷抄寫，一位祭司坐在旁邊','這章有處死人的條例，讀起來很重。章末說到王：他要為自己抄錄什麼，又為了什麼？'],
    PHM1: ['letter','一封代求的信','燈下，幾個人圍坐桌邊，聽一個人讀信（想像畫面）','先看看寫信的人如何開口，又願意替誰承擔。']
  };
  const poses = {
    tree: ['stand',20,94,49,22,'sun','path'],
    rock: ['sit',20,84,39,9,'dusk','ledge'],
    bronze: ['stand',18,94,66,6,'sun','slope'],
    cloud: ['sit',28,87,40,37,'dusk','ledge'],
    census: ['stand',14,99,60,8,'sun','path'],
    hero: ['sit',78,83,43,70,'dusk','ledge'],
    water: ['sit',18,86,39,6,'moon','ledge'],
    blessing: ['stand',80,97,55,69,'sun','path'],
    offer: ['stand',13,99,57,5,'sun','path'],
    valley: ['stand',14,91,51,7,'sun','path'],
    camp: ['stand',23,94,50,15,'moon','path'],
    march: ['stand',24,89,46,22,'sun','path'],
    pit: ['stand',20,90,51,14,'dusk','path'],
    field: ['stand',19,97,54,12,'sun','path'],
    letter: ['sit',14,96,45,7,'ember','ledge'],
    altar: ['stand',19,97,46,32,'sun','path'],
    moses: ['stand',16,97,54,26,'sun','path'],
    jordan: ['stand',19,95,46,24,'dusk','path'],
    refuge: ['stand',19,97,52,30,'dusk','path'],
    horeb: ['stand',19,97,50,26,'ember','path'],
    family: ['stand',15,97,60,36,'ember','path'],
    scribe: ['stand',11,99,76,30,'ember','path'],
    sea: ['stand',27,96,58,23,'moon','path']
  };
  const gear = {'hat|🪞':'mirror','hat|🪖':'turban','body|👔':'white','hand|🏮':'lamp','hat|👑':'crown','hat|👒':'straw','hat|🧓':'turban','hat|💭':'olive','hat|📇':'turban','hat|🕊️':'olive','hat|🔄':'olive','hat|🌿':'olive','body|🌿':'linen','body|👘':'plum','body|🧥':'pine','body|🗒️':'blue','body|🫀':'gold','body|🎨':'gold','body|👕':'blue','hand|⚖️':'balance','hand|🌻':'sunflower','hand|🕯️':'lamp','hand|📜':'scroll','hand|✉️':'scroll','hand|🌾':'barley','hand|🪵':'staff','hand|⚔️':'sword','hand|🪨':'tablets','bg|🌫️':'cloud','bg|⛅':'blessing','bg|🌳':'tree','bg|🌬️':'sea','bg|⛺':'camp','bg|🌊':'sea','bg|🏞️':'valley','bg|🌌':'camp'};
  function forChapter(key, { label, verseRef }) {
    const scene = Object.hasOwn(scenes, key) && scenes[key];
    const [plate, title, alt, look] = scene || ['hero', label, '旅途通用插畫，不是這一章的場景', verseRef];
    return { plate, title, alt: Array.isArray(alt) ? alt.slice() : alt, look, generic: !scene };
  }
  function part(cls, tag = 'div') {
    const el = document.createElement(tag);
    el.className = cls;
    return el;
  }
  function image(id, cls, alt = '') {
    const el = part(cls, 'img');
    el.alt = alt;
    el.draggable = false;
    el.onerror = () => { el.hidden = true; };
    const svg = /^(seal-|mirror|crown|sunflower|balance|staff|sword|tablets)/.test(id);
    el.src = id === 'column' ? 'img/reader/num9-cloud-pillar.webp' :
      'img/home/leaf/' + (id === 'tree' ? 'olive-tree' : id) + (svg ? '.svg' : '.webp');
    return el;
  }
  function badge(key, index) {
    if (/^NUM(5|6|9|10|13|18|19|20|21|26)$/.test(key)) return 'pin' + key.slice(3);
    const seals = { EXO14:'rod', LEV19:'branch', ROM11:'branch', ROM12:'heart', COL3:'loom', PHM1:'book' };
    return 'seal-' + (seals[key] || ['star','tent','flame','bowl','hills','tool'][index % 6]);
  }
  function paint(art, { gender, outfit = {}, journey = [], days } = {}) {
    const { plate, alt } = art;
    if (plate === 'home-2') {
      const comic = part('jh-comic');
      alt.forEach((text, i) => comic.append(image('home-' + i, 'panel', text)));
      return comic;
    }
    const [pose,x,y,h,focus,light,edge] = poses[plate];
    const box = part('jh-paint');
    box.dataset.scene = plate;
    for (const [k,v] of Object.entries({ x,y,h,pos:focus })) box.style.setProperty('--jh-' + k, v + '%');
    const layer = part('artLayer'), base = image(plate, 'panorama', alt);
    box.append(layer);
    layer.append(base);
    if (plate === 'cloud' && art.title === scenes.NUM9[1]) {
      const cloud = image('column', 'column');
      cloud.onerror = () => { cloud.hidden = true; base.alt = '曠野中的營地，中間是帳幕'; };
      layer.append(cloud);
    }
    const place = part('placeFigure ' + light);
    layer.append(place);
    function look(slot, fallback) {
      const item = outfit[slot];
      if (item && item.status !== 'empty') return gear[slot + '|' + item.value] || fallback;
    }
    const id = pose + (gender === 'm' ? 1 : 0), cloth = look('body','linen') || 'plain';
    const actor = part('actor ' + id + ' ' + cloth + (x < 50 ? ' reverse' : ''));
    const names = Object.values(outfit).filter(o => o.status === 'one').map(o => o.sources[0].name);
    actor.setAttribute('role', 'img');
    actor.setAttribute('aria-label', '旅人，' + (names.join('、') || '輕裝'));
    const figure = image(id,'figure');
    figure.onerror = () => { place.hidden = true; };
    actor.append(part('floorShadow'), figure);
    if (cloth !== 'linen') actor.append(image(id,'garment'));
    for (const [slot, cls] of [['hat','ornament'],['hand','prop']]) {
      const style = look(slot,'token');
      if (style === 'token') {
        const token = part(cls + ' tokenGear');
        token.textContent = outfit[slot].value;
        actor.append(token);
      } else if (style) actor.append(image(style, cls + ' ' + style));
    }
    if (journey.length) {
      const pack = part('packTrail'), last = journey.length - 1;
      for (const [n,cls] of [[30,'cord'],[100,'patch'],[300,'tassel']]) if (days >= n) pack.append(part(cls,'i'));
      if (days >= 7) pack.append(image(badge(journey[0],0),'firstPin'));
      pack.append(image(badge(journey[last],last),'lastPin'));
      actor.append(pack);
    }
    place.append(actor, image(plate,'occlusion ' + edge));
    const bg = look('bg','march');
    if (bg) {   // 背景徽章放最上層、人物的另一邊，才不會被人物或前景蓋住
      const ring = part('surround' + (x < 50 ? '' : ' left'));
      ring.append(image(bg, ''), part('', 'i'));
      layer.append(ring);
    }
    return box;
  }
  function stamp(key, index) {
    return image(badge(key, Math.max(0, index)), 'jh-stamp');
  }

  function jewel({ slot, emoji, tone }) {
    const ring = part('jh-jewel', 'span');
    ring.setAttribute('aria-hidden', 'true');
    ring.style.setProperty('--jh-ring', ['#bd7137','#32817a','#916289','#426f9b','#977126','#985946','#738445'][tone] || '#bd7137');
    const key = slot + '|' + emoji;
    const style = gear[key];   // 沒有專屬圖就顯示自己的圖示：背景、衣服若都退回同一張圖，收藏與衣櫃裡會分不出是哪一件
    const tile = ({ 'hat|🕊️':6, 'body|🫀':3, 'body|🗒️':2 })[key] ??
      ({ plum:0, pine:1, scroll:2, linen:4, lamp:5, straw:7, turban:8 })[style];
    const icon = part('', 'span');
    icon.textContent = emoji;
    ring.append(icon);
    if (style && slot !== 'title') {
      const id = tile != null ? 'tile-' + tile : slot === 'body' ? 'stand1' : style;
      const pic = part(tile != null ? 'jh-tile' : 'jh-' + slot + ' ' + style, 'img');
      pic.alt = '';
      pic.loading = 'lazy';
      pic.onload = () => { icon.hidden = true; };
      pic.onerror = () => { pic.hidden = true; icon.hidden = false; };
      const svg = /^(mirror|crown|sunflower|balance|staff|sword|tablets)$/.test(id);
      pic.src = 'img/home/leaf/' + (id === 'tree' ? 'olive-tree' : id) + (svg ? '.svg' : '.webp');
      ring.append(pic);
    }
    return ring;
  }

  function portrait({ gender, journey = [], days }, outfit) {
    const look = (slot, fallback) => {
      const item = outfit[slot];
      return item && item.status !== 'empty' && (gear[slot + '|' + item.value] || fallback);
    };
    const bg = look('bg','march') || 'march';
    const box = part('jh-paint jh-portrait'), layer = part('artLayer');
    const place = part('placeFigure ' + poses[bg][5]);
    const id = gender === 'm' ? 'stand1' : 'stand0', cloth = look('body','linen') || 'plain';
    const actor = part('actor ' + id + ' ' + cloth);
    actor.append(part('floorShadow'), image(id,'figure'));
    if (cloth !== 'linen') actor.append(image(id,'garment'));
    for (const [slot, cls] of [['hat','ornament'],['hand','prop']]) {
      const style = look(slot,'token');
      if (style === 'token') {
        const token = part(cls + ' tokenGear');
        token.textContent = outfit[slot].value;
        actor.append(token);
      } else if (style) actor.append(image(style, cls + ' ' + style));
    }
    if (journey.length) {
      const pack = part('packTrail'), last = journey.length - 1;
      for (const [n,cls] of [[30,'cord'],[100,'patch'],[300,'tassel']]) if (days >= n) pack.append(part(cls,'i'));
      if (days >= 7) pack.append(image(badge(journey[0],0),'firstPin'));
      pack.append(image(badge(journey[last],last),'lastPin'));
      actor.append(pack);
    }
    place.append(actor);
    const scene = image(bg,'panorama');
    scene.onerror = () => { box.hidden = true; };
    layer.append(scene);
    // 民 9「雲彩停住的地方」才有雲柱；同圖示的別件背景（雲霧、雲中的宣告）不加
    if (bg === 'cloud' && outfit.bg.status === 'one' && outfit.bg.sources[0].name === scenes.NUM9[1]) layer.append(image('column','column'));
    layer.append(place);
    box.append(layer);
    return box;
  }
  window.JourneyArt = Object.freeze({ version: '1', forChapter, paint, portrait, jewel, stamp });
})();
