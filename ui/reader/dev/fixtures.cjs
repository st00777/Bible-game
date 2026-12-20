// 在專案根目錄執行 node ui/reader/dev/fixtures.cjs
const fs = require('node:fs');
const path = require('node:path');
const { loadContent } = require('../../../scripts/validate-content');
const core = require('../../../core');
const { READER_SCENES } = require('../scenes');
const source = path.resolve(__dirname, '../verses.js');
const bundle = fs.existsSync(source) ? require(source) : null;
const save = (name, data) => fs.writeFileSync(path.join(__dirname, 'fixtures', name + '.json'), JSON.stringify(data, null, 2) + '\n');
const { BOOKS, CHAPTERS, SCHEDULE, BIBLE_LINKS, BOOK_INTRO } = loadContent(path.resolve(__dirname, '../../../content.js'));
Object.assign(globalThis, { BOOKS, CHAPTERS, SCHEDULE });

for (const key of Object.keys(READER_SCENES)) {
  const { verse, verseRef, guide, readTime } = core.getChapter(key);
  const siblings = core.getScheduleChapters(core.findScheduleDate(key)).filter(ch => ch !== key);
  const { relation } = READER_SCENES[key];
  const verses = {};
  if (relation) {
    for (const unit of [relation.lead, ...relation.rules]) {
      const ref = unit.ref.replace(/^民 /, '');
      const text = bundle?.verses[key]?.[ref];
      if (bundle && !text?.trim()) throw Error('經文小檔缺節 ' + ref);
      verses[ref] = text ?? '（經文待產生：' + ref + '）';
    }
  }
  save(key, {
    key, label: core.chapterLabel(key), full: core.chapterFull(key), bookKey: 'NUM', bookName: core.bookOfChapter(key).name,
    verse, verseRef, guide, readTime, bookIntro: BOOK_INTRO.NUM ? {} : null, bibleLink: BIBLE_LINKS[key],
    readDone: false, done: false, doneDate: null, merged: siblings.length ? { siblings } : null,
    scene: null, verses, fontSize: 'md', reducedMotion: false, isGuest: true, isNight: false,
  });
}
