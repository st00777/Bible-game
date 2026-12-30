// 給玩家下載的 app.web.js：和 app.js 同一支程式，只拿掉註解（首次下載少約三分之一的程式量）。
// 正本永遠是 app.js；app.web.js 由 npm／build-content.js --write-whole 產生，請勿手改。
// 換行全部留著，所以錯誤訊息的行號和 app.js 一樣。test/web-app.test.js 用正式的語法分析器核對兩邊逐個符號相同。
'use strict';
const vm = require('node:vm');
const HEAD = '// 自動產生，請改 app.js';

function stripComments(src) {
  let out = '', i = 0;
  const templates = [];   // 每一層 `${` 裡面還沒關的大括號數
  const take = () => { if (i >= src.length) throw Error('掃描到檔尾還沒收尾，不產生 app.web.js'); out += src[i++]; };
  const until = end => { while (i < src.length && !end(src[i])) { if (src[i] === '\\') take(); take(); } take(); };
  const template = () => {   // 停在 ` 或 ${ 之後
    while (i < src.length) {
      if (src[i] === '\\') { take(); take(); }
      else if (src[i] === '`') { take(); return; }
      else if (src[i] === '$' && src[i + 1] === '{') { out += '${'; i += 2; templates.push(0); return; }
      else take();
    }
    take();   // 沒收尾：停
  };
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') {
      while (i < src.length && !/[\n\r\u2028\u2029]/.test(src[i])) i++;
      let end = out.length;
      while (out[end - 1] === ' ' || out[end - 1] === '\t') end--;
      out = out.slice(0, end);
    } else if (c === '/' && d === '*') {
      const end = src.indexOf('*/', i + 2) + 2;
      if (end < 2) throw Error('註解沒有收尾');
      out += src.slice(i, end).replace(/[^\n]+/g, '') || ' ';
      i = end;
    } else if (c === "'" || c === '"') { take(); until(x => x === c); }
    else if (c === '`') { out += src[i++]; template(); }
    else if (c === '/' && /(?:^|[(,=:[!&|?{};+\-*%~^<>]|(?<![.\w$])(?:return|typeof|case|in|of|delete|void|throw|new|else|do|await))$/.test(out.slice(-400).trimEnd())) {
      out += src[i++];   // 正規式：[] 裡的 / 不算結尾
      for (let set = false; i < src.length && (set || src[i] !== '/');) {
        if (src[i] === '\\') { take(); take(); continue; }
        if (src[i] === '[') set = true; else if (src[i] === ']') set = false;
        take();
      }
      take();
    } else {
      if (templates.length && c === '{') templates[templates.length - 1]++;
      if (templates.length && c === '}' && templates[templates.length - 1]-- === 0) { templates.pop(); out += src[i++]; template(); continue; }
      out += src[i++];
    }
  }
  return out;
}

function webApp(src) {
  const body = stripComments(src);
  const out = body[0] === '\n' ? HEAD + body : HEAD + '\n' + body;   // app.js 第一行是註解，換成這一行，行號不變
  new vm.Script(out);   // 語法不通就停，不寫檔
  return out;
}
module.exports = { webApp, stripComments };
