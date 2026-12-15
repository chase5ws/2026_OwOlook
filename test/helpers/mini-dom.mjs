const VOID = new Set(["img", "br", "hr", "input", "meta", "link"]);

class Node_ {
  constructor(type) {
    this.nodeType = type;
    this.parentElement = null;
  }
}

class Text extends Node_ {
  constructor(text) {
    super(3);
    this.textContent = text;
    this.childNodes = [];
  }
}

class Elem extends Node_ {
  constructor(name, attrs) {
    super(1);
    this.localName = name;
    this.tagName = name.toUpperCase();
    this.attrs = attrs;
    this.childNodes = [];
  }
  get children() {
    return this.childNodes.filter((n) => n.nodeType === 1);
  }
  get textContent() {
    return this.childNodes.map((n) => n.textContent).join("");
  }
  getAttribute(k) {
    return k in this.attrs ? this.attrs[k] : null;
  }
  hasAttribute(k) {
    return k in this.attrs;
  }
  get classList() {
    const set = new Set((this.attrs.class || "").split(/\s+/).filter(Boolean));
    return { contains: (c) => set.has(c) };
  }
  contains(o) {
    for (let n = o; n; n = n.parentElement) if (n === this) return true;
    return false;
  }
  matches(sel) {
    return sel.split(",").some((s) => matchCompound(this, parseCompound(s.trim())));
  }
  closest(sel) {
    for (let n = this; n && n.nodeType === 1; n = n.parentElement) if (n.matches(sel)) return n;
    return null;
  }
  querySelectorAll(sel) {
    const chains = sel.split(",").map((s) => s.trim().split(/\s+/).map(parseCompound));
    const out = [];
    const walk = (n) => {
      for (const c of n.childNodes) {
        if (c.nodeType !== 1) continue;
        if (chains.some((ch) => matchChain(c, ch, this))) out.push(c);
        walk(c);
      }
    };
    walk(this);
    return out;
  }
  querySelector(sel) {
    return this.querySelectorAll(sel)[0] || null;
  }
}

function parseCompound(s) {
  const c = { tag: null, id: null, classes: [], attrs: [] };
  const re = /^([\w-]+)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:([\^*$]?=)"?([^\]"]*)"?)?\]/;
  let rest = s;
  while (rest) {
    const m = re.exec(rest);
    if (!m) throw new Error("unsupported selector: " + s);
    if (m[1]) c.tag = m[1].toLowerCase();
    else if (m[2]) c.id = m[2];
    else if (m[3]) c.classes.push(m[3]);
    else c.attrs.push({ name: m[4], op: m[5], val: m[6] });
    rest = rest.slice(m[0].length);
  }
  return c;
}

function matchCompound(e, c) {
  if (c.tag && e.localName !== c.tag) return false;
  if (c.id && e.attrs.id !== c.id) return false;
  for (const k of c.classes) if (!e.classList.contains(k)) return false;
  for (const { name, op, val } of c.attrs) {
    const v = e.getAttribute(name);
    if (v === null) return false;
    if (op === "=" && v !== val) return false;
    if (op === "^=" && !v.startsWith(val)) return false;
    if (op === "*=" && !v.includes(val)) return false;
    if (op === "$=" && !v.endsWith(val)) return false;
  }
  return true;
}

function matchChain(e, chain, scope) {
  if (!matchCompound(e, chain[chain.length - 1])) return false;
  let i = chain.length - 2;
  for (let n = e.parentElement; i >= 0 && n && n !== scope.parentElement; n = n.parentElement) {
    if (matchCompound(n, chain[i])) i--;
  }
  return i < 0;
}

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export function parseHTML(html) {
  const root = new Elem("html", {});
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[1]) {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].localName === m[1].toLowerCase()) {
          stack.length = i;
          break;
        }
      }
    } else if (m[2]) {
      const attrs = {};
      for (const a of m[3].matchAll(/([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
        attrs[a[1]] = decode(a[2] ?? a[3] ?? a[4] ?? "");
      }
      const e = new Elem(m[2].toLowerCase(), attrs);
      e.parentElement = top;
      top.childNodes.push(e);
      if (!VOID.has(e.localName) && !m[4]) stack.push(e);
    } else if (m[5]) {
      const t = new Text(decode(m[5]));
      t.parentElement = top;
      top.childNodes.push(t);
    }
  }
  return root;
}
