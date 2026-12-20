// 在專案根目錄執行 CUNP1_CACHE=… node ui/reader/dev/fixtures.cjs
const fs = require('node:fs');
const path = require('node:path');
const { loadContent } = require('../../../scripts/validate-content');
const { parseChapter } = require('../../../scripts/scripture-strict');
const core = require('../../../core');
const { READER_SCENES } = require('../scenes');
const cache = process.env.CUNP1_CACHE || '.cache/cunp1-html';
const save = (name, data) => fs.writeFileSync(path.join(__dirname, 'fixtures', name + '.json'), JSON.stringify(data, null, 2) + '\n');
const { BOOKS, CHAPTERS, SCHEDULE, BIBLE_LINKS, BOOK_INTRO } = loadContent(path.resolve(__dirname, '../../../content.js'));
Object.assign(globalThis, { BOOKS, CHAPTERS, SCHEDULE });

const page = parseChapter(fs.readFileSync(path.join(cache, 'NUM/26.html'), 'utf8'));
if (!page.idOk) throw Error('NUM26 未通過 CUNP1 版本識別');
const { lead, rules } = READER_SCENES.NUM26.relation;
save('verses', Object.fromEntries([lead, ...rules].map(({ ref }) => {
  const n = Number(ref.split(':')[1]);
  const unit = page.units.find(u => u.nums.length === 1 && u.nums[0] === n);
  if (!unit?.text) throw Error(ref);
  return [ref, unit.text];
})));

for (const key of Object.keys(READER_SCENES)) {
  const { verse, verseRef, guide, readTime } = core.getChapter(key);
  const siblings = core.getScheduleChapters(core.findScheduleDate(key)).filter(ch => ch !== key);
  save(key, {
    key, label: core.chapterLabel(key), full: core.chapterFull(key), bookKey: 'NUM', bookName: core.bookOfChapter(key).name,
    verse, verseRef, guide, readTime, bookIntro: BOOK_INTRO.NUM ? {} : null, bibleLink: BIBLE_LINKS[key],
    readDone: false, done: false, doneDate: null, merged: siblings.length ? { siblings } : null,
    scene: null, fontSize: 'md', reducedMotion: false, isGuest: true, isNight: false,
  });
}
