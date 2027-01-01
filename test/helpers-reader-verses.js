// 新閱讀頁的經文小檔（ui/reader/verses.js）授權確認前不進公開版本庫（James 2026-12-27）。
// 本機有產生就用真的；沒有就依 scenes.js 的節號排出「結構相同、文字是佔位」的一份，讓轉接器與隔離建置的測試照跑。
// 逐字核對經文的測試只認真的檔，沒有就略過。
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { READER_SCENES } = require('../ui/reader/scenes');
const FILE = path.resolve(__dirname, '../ui/reader/verses.js');

function placeholder() {
  const refs = [], verses = {};
  JSON.stringify(READER_SCENES, (name, value) => { if (name === 'ref') refs.push(value); return value; });
  for (const [key, scene] of Object.entries(READER_SCENES)) {
    const cites = [...(scene.relation ? [scene.relation.lead, ...scene.relation.rules] : []), ...scene.spots.flatMap(s => s.cite || [])];
    for (const { ref } of cites) (verses[key] = verses[key] || {})[ref.replace(/^\S+ /, '')] = '（經文待產生：' + ref + '）';
  }
  const src = createHash('sha256').update(refs.sort().join('')).digest('hex').slice(0, 8);
  return `globalThis.READER_VERSES = Object.freeze(${JSON.stringify({ v: 1, src, verses })});\nif (typeof module !== 'undefined') module.exports = globalThis.READER_VERSES;\n`;
}
const versesSource = () => fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : placeholder();
module.exports = { versesSource, placeholder };
