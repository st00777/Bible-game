// 給閱讀模組用的最小假頁面：只做得到「掛上去之後，誰在誰前面」。版面、樣式、焦點順序要用真瀏覽器驗。
'use strict';
const VOID = () => {};
const classesOf = n => String(n.className || '').split(/\s+/).filter(Boolean);

function matches(node, selector) {
  return selector.split(',').some(one => {
    const parts = one.trim().match(/^([a-z0-9]*)((?:\.[\w-]+)*)((?:\[[\w-]+(?:="[^"]*")?\])*)$/i);
    if (!parts) throw new Error('假頁面不認得的選擇器：' + one);
    if (parts[1] && node.tagName.toLowerCase() !== parts[1].toLowerCase()) return false;
    if (!(parts[2].match(/[\w-]+/g) || []).every(c => classesOf(node).includes(c))) return false;
    return (parts[3].match(/\[[^\]]+\]/g) || []).every(a => {
      const [, name, value] = a.match(/^\[([\w-]+)(?:="([^"]*)")?\]$/);
      const got = name.startsWith('data-') ? node.dataset[name.slice(5)] : node.getAttribute(name);
      return got != null && (value === undefined || String(got) === value);
    });
  });
}

class Node {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase(); this.className = ''; this.kids = []; this.parentNode = null;
    this.dataset = {}; this.attrs = {}; this.style = {}; this.hidden = false; this.listeners = [];
    const self = this;
    this.classList = {
      contains: c => classesOf(self).includes(c),
      add: (...c) => { self.className = [...new Set([...classesOf(self), ...c])].join(' '); },
      remove: (...c) => { self.className = classesOf(self).filter(x => !c.includes(x)).join(' '); },
      toggle: (c, on = !classesOf(self).includes(c)) => { self.classList[on ? 'add' : 'remove'](c); return on; },
    };
  }
  get childNodes() { return this.kids; }
  get children() { return this.kids.filter(k => k instanceof Node); }
  get childElementCount() { return this.children.length; }
  get lastElementChild() { return this.children.at(-1) || null; }
  get firstElementChild() { return this.children[0] || null; }
  get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return !!n.isRoot; }
  get offsetHeight() { return 0; }
  get offsetWidth() { return 0; }
  get textContent() { return this.kids.map(k => k instanceof Node ? k.textContent : k).join(''); }
  set textContent(t) { this.replaceChildren(...(String(t) ? [String(t)] : [])); }
  _take(items) {
    return items.map(x => { if (x instanceof Node) { x.remove(); return x; } return String(x); });
  }
  _own(items) { for (const x of items) if (x instanceof Node) x.parentNode = this; return items; }
  append(...items) { for (const x of items) this.kids.push(...this._own(this._take([x]))); }
  prepend(...items) { const t = this._own(this._take(items)); this.kids.unshift(...t); }
  insertBefore(node, ref) {
    node.remove(); const i = this.kids.indexOf(ref); if (i < 0) throw new Error('insertBefore 找不到參照節點');
    this.kids.splice(i, 0, node); node.parentNode = this;
  }
  _beside(items, step) {
    const p = this.parentNode; if (!p) return;
    const t = this._take(items); p.kids.splice(p.kids.indexOf(this) + step, 0, ...p._own(t));
  }
  after(...items) { this._beside(items, 1); }
  before(...items) { this._beside(items, 0); }
  replaceWith(...items) { this._beside(items, 1); this.remove(); }
  replaceChildren(...items) { for (const k of this.children) k.parentNode = null; this.kids = []; this.append(...items); }
  remove() { const p = this.parentNode; if (p) { p.kids.splice(p.kids.indexOf(this), 1); this.parentNode = null; } }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  removeAttribute(k) { delete this.attrs[k]; delete this[k]; }
  *walk() { for (const k of this.children) { yield k; yield* k.walk(); } }
  querySelectorAll(s) { return [...this.walk()].filter(n => matches(n, s)); }
  querySelector(s) { for (const n of this.walk()) if (matches(n, s)) return n; return null; }
  closest(s) { let n = this; while (n instanceof Node) { if (matches(n, s)) return n; n = n.parentNode; } return null; }
  contains(o) { return o === this || [...this.walk()].includes(o); }
  addEventListener(type, fn, options) { this.listeners.push({ type, fn, options }); }
  focus() { this.focused = (this.focused || 0) + 1; }
  scrollIntoView() {}
  getBoundingClientRect() { return { top: 0, left: 0, width: 0, height: 0, bottom: 0, right: 0 }; }
  // 冒泡到根；已經 abort 的監聽不叫
  click(detail = 1) {
    const event = { type: 'click', target: this, detail, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopPropagation: VOID };
    for (let n = this; n; n = n.parentNode) for (const l of n.listeners) if (l.type === 'click' && !l.options?.signal?.aborted) l.fn(event);
    return event;
  }
}

function miniDom() {
  const body = new Node('body'); body.isRoot = true;
  const document = {
    body, activeElement: body, hidden: false, createElement: t => new Node(t), createElementNS: (_, t) => new Node(t),
    addEventListener: VOID, querySelector: s => body.querySelector(s), getElementById: id => [...body.walk()].find(n => n.id === id) || null,
  };
  return { document, body, Node };
}
module.exports = { miniDom };
