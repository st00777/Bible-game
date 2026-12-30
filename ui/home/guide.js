// 改版教學與遊戲說明（介面卡 C4）：draw 畫改版卡與說明頁，tour 在封面上帶路。空殼，由 C4 施工填入。
(() => {
  'use strict';
  if (window.JourneyGuide) return;
  window.JourneyGuide = Object.freeze({ version: '1', draw() {}, tour(host, { end }) { end(); return Object.freeze({ update() {}, pause() {}, close() {} }); } });
})();
