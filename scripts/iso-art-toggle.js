// 隔離預覽專用：美術先行（docs/integration/legacy-art-first-card.md AF08、AF09）的「新／舊」切換鈕。
// 只有來源頁面的 <html> 帶著 af1 記號時才加；沒有記號（例如現在的 dev）就原樣回傳。
// 這顆鈕只存在於隔離產物，正式程式沒有執行期開關。它只增減 <html> 上的 af1，不寫任何儲存空間。
'use strict';

const BANNER_RE = /(<div class="iso-banner" role="status">[^<]*<\/div>)/;
const LABEL_ON = '目前：新版美術（點一下看原本畫面）';
const LABEL_OFF = '目前：原本畫面（點一下看新版美術）';
const BUTTON = '<div class="iso-art"><button type="button" class="iso-art-toggle" aria-pressed="true" onclick="'
  + "var on=document.documentElement.classList.toggle('af1');this.textContent=on?'" + LABEL_ON + "':'" + LABEL_OFF + "';this.setAttribute('aria-pressed',on);"
  + '">' + LABEL_ON + '</button></div>';
const STYLE = '.iso-art { background: #3D2B1F; text-align: center; padding: 0 12px 8px; }\n'
  + '.iso-art-toggle { background: #FFFDF8; color: #3D2B1F; border: 0; border-radius: 16px; padding: 8px 14px; min-height: 44px; font-family: inherit; font-size: calc(13px * var(--fs-k)); font-weight: 700; cursor: pointer; }\n';

// 只認 <html> 標籤上真正的 class 屬性，按空白分詞後有一個剛好是 af1（af1-old、data-class="af1" 都不算）
function hasArtFirst(html) {
  const m = html.match(/<html\b((?:[^>"']|"[^"]*"|'[^']*')*)>/i);
  if (!m) return false;
  // 逐個屬性讀（值可以用雙引號或單引號包），只看名字剛好是 class 的那一個；別的屬性值裡出現 class="af1" 不算
  const attr = /([^\s="'<>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let a;
  while ((a = attr.exec(m[1]))) {
    if (a[1].toLowerCase() === 'class') return (a[2] ?? a[3] ?? a[4] ?? '').split(/\s+/).includes('af1');
  }
  return false;
}

// html＝已經插好頂端橫幅的頁面。回傳加了切換鈕的頁面；沒有 af1 記號就原樣回傳。
function addArtToggle(html) {
  if (!hasArtFirst(html)) return html;
  if (!BANNER_RE.test(html)) throw new Error('找不到隔離預覽橫幅，切換鈕無處可放');
  if (html.split('</head>').length !== 2) throw new Error('頁面的 </head> 不是剛好一個，切換鈕樣式無處可放');
  return html.replace(BANNER_RE, '$1\n' + BUTTON).replace('</head>', '<style id="iso-art-style">\n' + STYLE + '</style>\n</head>');
}

module.exports = { hasArtFirst, addArtToggle, LABEL_ON, LABEL_OFF };
