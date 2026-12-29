/*! network-devices-card 1.0.1 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i7 = decorators.length - 1, decorator; i7 >= 0; i7--)
    if (decorator = decorators[i7])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t5, e6, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t5, this.t = e6;
  }
  get styleSheet() {
    let t5 = this.o;
    const s4 = this.t;
    if (e && void 0 === t5) {
      const e6 = void 0 !== s4 && 1 === s4.length;
      e6 && (t5 = o.get(s4)), void 0 === t5 && ((this.o = t5 = new CSSStyleSheet()).replaceSync(this.cssText), e6 && o.set(s4, t5));
    }
    return t5;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t5) => new n("string" == typeof t5 ? t5 : t5 + "", void 0, s);
var i = (t5, ...e6) => {
  const o6 = 1 === t5.length ? t5[0] : e6.reduce((e7, s4, o7) => e7 + ((t6) => {
    if (true === t6._$cssResult$) return t6.cssText;
    if ("number" == typeof t6) return t6;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t6 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t5[o7 + 1], t5[0]);
  return new n(o6, t5, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t5) => t5 instanceof CSSStyleSheet ? t5 : t5.styleSheet);
  else for (const e6 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e6.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t5) => t5 : (t5) => t5 instanceof CSSStyleSheet ? ((t6) => {
  let e6 = "";
  for (const s4 of t6.cssRules) e6 += s4.cssText;
  return r(e6);
})(t5) : t5;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t5, s4) => t5;
var u = { toAttribute(t5, s4) {
  switch (s4) {
    case Boolean:
      t5 = t5 ? l : null;
      break;
    case Object:
    case Array:
      t5 = null == t5 ? t5 : JSON.stringify(t5);
  }
  return t5;
}, fromAttribute(t5, s4) {
  let i7 = t5;
  switch (s4) {
    case Boolean:
      i7 = null !== t5;
      break;
    case Number:
      i7 = null === t5 ? null : Number(t5);
      break;
    case Object:
    case Array:
      try {
        i7 = JSON.parse(t5);
      } catch (t6) {
        i7 = null;
      }
  }
  return i7;
} };
var f = (t5, s4) => !i2(t5, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t5) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t5);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t5, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t5) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t5, s4), !s4.noAccessor) {
      const i7 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t5, i7, s4);
      void 0 !== h3 && e2(this.prototype, t5, h3);
    }
  }
  static getPropertyDescriptor(t5, s4, i7) {
    const { get: e6, set: r6 } = h(this.prototype, t5) ?? { get() {
      return this[s4];
    }, set(t6) {
      this[s4] = t6;
    } };
    return { get: e6, set(s5) {
      const h3 = e6?.call(this);
      r6?.call(this, s5), this.requestUpdate(t5, h3, i7);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t5) {
    return this.elementProperties.get(t5) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t5 = n2(this);
    t5.finalize(), void 0 !== t5.l && (this.l = [...t5.l]), this.elementProperties = new Map(t5.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t6 = this.properties, s4 = [...r2(t6), ...o2(t6)];
      for (const i7 of s4) this.createProperty(i7, t6[i7]);
    }
    const t5 = this[Symbol.metadata];
    if (null !== t5) {
      const s4 = litPropertyMetadata.get(t5);
      if (void 0 !== s4) for (const [t6, i7] of s4) this.elementProperties.set(t6, i7);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t6, s4] of this.elementProperties) {
      const i7 = this._$Eu(t6, s4);
      void 0 !== i7 && this._$Eh.set(i7, t6);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i7 = [];
    if (Array.isArray(s4)) {
      const e6 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e6) i7.unshift(c(s5));
    } else void 0 !== s4 && i7.push(c(s4));
    return i7;
  }
  static _$Eu(t5, s4) {
    const i7 = s4.attribute;
    return false === i7 ? void 0 : "string" == typeof i7 ? i7 : "string" == typeof t5 ? t5.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t5) => this.enableUpdating = t5), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t5) => t5(this));
  }
  addController(t5) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t5), void 0 !== this.renderRoot && this.isConnected && t5.hostConnected?.();
  }
  removeController(t5) {
    this._$EO?.delete(t5);
  }
  _$E_() {
    const t5 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i7 of s4.keys()) this.hasOwnProperty(i7) && (t5.set(i7, this[i7]), delete this[i7]);
    t5.size > 0 && (this._$Ep = t5);
  }
  createRenderRoot() {
    const t5 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t5, this.constructor.elementStyles), t5;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t5) => t5.hostConnected?.());
  }
  enableUpdating(t5) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t5) => t5.hostDisconnected?.());
  }
  attributeChangedCallback(t5, s4, i7) {
    this._$AK(t5, i7);
  }
  _$ET(t5, s4) {
    const i7 = this.constructor.elementProperties.get(t5), e6 = this.constructor._$Eu(t5, i7);
    if (void 0 !== e6 && true === i7.reflect) {
      const h3 = (void 0 !== i7.converter?.toAttribute ? i7.converter : u).toAttribute(s4, i7.type);
      this._$Em = t5, null == h3 ? this.removeAttribute(e6) : this.setAttribute(e6, h3), this._$Em = null;
    }
  }
  _$AK(t5, s4) {
    const i7 = this.constructor, e6 = i7._$Eh.get(t5);
    if (void 0 !== e6 && this._$Em !== e6) {
      const t6 = i7.getPropertyOptions(e6), h3 = "function" == typeof t6.converter ? { fromAttribute: t6.converter } : void 0 !== t6.converter?.fromAttribute ? t6.converter : u;
      this._$Em = e6;
      const r6 = h3.fromAttribute(s4, t6.type);
      this[e6] = r6 ?? this._$Ej?.get(e6) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t5, s4, i7, e6 = false, h3) {
    if (void 0 !== t5) {
      const r6 = this.constructor;
      if (false === e6 && (h3 = this[t5]), i7 ?? (i7 = r6.getPropertyOptions(t5)), !((i7.hasChanged ?? f)(h3, s4) || i7.useDefault && i7.reflect && h3 === this._$Ej?.get(t5) && !this.hasAttribute(r6._$Eu(t5, i7)))) return;
      this.C(t5, s4, i7);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t5, s4, { useDefault: i7, reflect: e6, wrapped: h3 }, r6) {
    i7 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t5) && (this._$Ej.set(t5, r6 ?? s4 ?? this[t5]), true !== h3 || void 0 !== r6) || (this._$AL.has(t5) || (this.hasUpdated || i7 || (s4 = void 0), this._$AL.set(t5, s4)), true === e6 && this._$Em !== t5 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t5));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t6) {
      Promise.reject(t6);
    }
    const t5 = this.scheduleUpdate();
    return null != t5 && await t5, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t7, s5] of this._$Ep) this[t7] = s5;
        this._$Ep = void 0;
      }
      const t6 = this.constructor.elementProperties;
      if (t6.size > 0) for (const [s5, i7] of t6) {
        const { wrapped: t7 } = i7, e6 = this[s5];
        true !== t7 || this._$AL.has(s5) || void 0 === e6 || this.C(s5, void 0, i7, e6);
      }
    }
    let t5 = false;
    const s4 = this._$AL;
    try {
      t5 = this.shouldUpdate(s4), t5 ? (this.willUpdate(s4), this._$EO?.forEach((t6) => t6.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t5 = false, this._$EM(), s5;
    }
    t5 && this._$AE(s4);
  }
  willUpdate(t5) {
  }
  _$AE(t5) {
    this._$EO?.forEach((t6) => t6.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t5)), this.updated(t5);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t5) {
    return true;
  }
  update(t5) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t6) => this._$ET(t6, this[t6]))), this._$EM();
  }
  updated(t5) {
  }
  firstUpdated(t5) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t5) => t5;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t5) => t5 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t5) => null === t5 || "object" != typeof t5 && "function" != typeof t5;
var u2 = Array.isArray;
var d2 = (t5) => u2(t5) || "function" == typeof t5?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t5) => (i7, ...s4) => ({ _$litType$: t5, strings: i7, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t5, i7) {
  if (!u2(t5) || !t5.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i7) : i7;
}
var N = (t5, i7) => {
  const s4 = t5.length - 1, e6 = [];
  let n5, l3 = 2 === i7 ? "<svg>" : 3 === i7 ? "<math>" : "", c4 = v;
  for (let i8 = 0; i8 < s4; i8++) {
    const s5 = t5[i8];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t5[i8 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e6.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i8 : x2);
  }
  return [V(t5, l3 + (t5[s4] || "<?>") + (2 === i7 ? "</svg>" : 3 === i7 ? "</math>" : "")), e6];
};
var S2 = class _S {
  constructor({ strings: t5, _$litType$: i7 }, e6) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t5.length - 1, d3 = this.parts, [f3, v2] = N(t5, i7);
    if (this.el = _S.createElement(f3, e6), P.currentNode = this.el.content, 2 === i7 || 3 === i7) {
      const t6 = this.el.content.firstChild;
      t6.replaceWith(...t6.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t6 of r6.getAttributeNames()) if (t6.endsWith(h2)) {
          const i8 = v2[a3++], s4 = r6.getAttribute(t6).split(o3), e7 = /([.?@])?(.*)/.exec(i8);
          d3.push({ type: 1, index: l3, name: e7[2], strings: s4, ctor: "." === e7[1] ? I : "?" === e7[1] ? L : "@" === e7[1] ? z : H }), r6.removeAttribute(t6);
        } else t6.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t6));
        if (y2.test(r6.tagName)) {
          const t6 = r6.textContent.split(o3), i8 = t6.length - 1;
          if (i8 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i8; s4++) r6.append(t6[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t6[i8], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t6 = -1;
        for (; -1 !== (t6 = r6.data.indexOf(o3, t6 + 1)); ) d3.push({ type: 7, index: l3 }), t6 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t5, i7) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t5, s4;
  }
};
function M(t5, i7, s4 = t5, e6) {
  if (i7 === E) return i7;
  let h3 = void 0 !== e6 ? s4._$Co?.[e6] : s4._$Cl;
  const o6 = a2(i7) ? void 0 : i7._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t5), h3._$AT(t5, s4, e6)), void 0 !== e6 ? (s4._$Co ?? (s4._$Co = []))[e6] = h3 : s4._$Cl = h3), void 0 !== h3 && (i7 = M(t5, h3._$AS(t5, i7.values), h3, e6)), i7;
}
var R = class {
  constructor(t5, i7) {
    this._$AV = [], this._$AN = void 0, this._$AD = t5, this._$AM = i7;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t5) {
    const { el: { content: i7 }, parts: s4 } = this._$AD, e6 = (t5?.creationScope ?? l2).importNode(i7, true);
    P.currentNode = e6;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i8;
        2 === r6.type ? i8 = new k(h3, h3.nextSibling, this, t5) : 1 === r6.type ? i8 = new r6.ctor(h3, r6.name, r6.strings, this, t5) : 6 === r6.type && (i8 = new Z(h3, this, t5)), this._$AV.push(i8), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e6;
  }
  p(t5) {
    let i7 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t5, s4, i7), i7 += s4.strings.length - 2) : s4._$AI(t5[i7])), i7++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t5, i7, s4, e6) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t5, this._$AB = i7, this._$AM = s4, this.options = e6, this._$Cv = e6?.isConnected ?? true;
  }
  get parentNode() {
    let t5 = this._$AA.parentNode;
    const i7 = this._$AM;
    return void 0 !== i7 && 11 === t5?.nodeType && (t5 = i7.parentNode), t5;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t5, i7 = this) {
    t5 = M(this, t5, i7), a2(t5) ? t5 === A || null == t5 || "" === t5 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t5 !== this._$AH && t5 !== E && this._(t5) : void 0 !== t5._$litType$ ? this.$(t5) : void 0 !== t5.nodeType ? this.T(t5) : d2(t5) ? this.k(t5) : this._(t5);
  }
  O(t5) {
    return this._$AA.parentNode.insertBefore(t5, this._$AB);
  }
  T(t5) {
    this._$AH !== t5 && (this._$AR(), this._$AH = this.O(t5));
  }
  _(t5) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t5 : this.T(l2.createTextNode(t5)), this._$AH = t5;
  }
  $(t5) {
    const { values: i7, _$litType$: s4 } = t5, e6 = "number" == typeof s4 ? this._$AC(t5) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e6) this._$AH.p(i7);
    else {
      const t6 = new R(e6, this), s5 = t6.u(this.options);
      t6.p(i7), this.T(s5), this._$AH = t6;
    }
  }
  _$AC(t5) {
    let i7 = C.get(t5.strings);
    return void 0 === i7 && C.set(t5.strings, i7 = new S2(t5)), i7;
  }
  k(t5) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i7 = this._$AH;
    let s4, e6 = 0;
    for (const h3 of t5) e6 === i7.length ? i7.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i7[e6], s4._$AI(h3), e6++;
    e6 < i7.length && (this._$AR(s4 && s4._$AB.nextSibling, e6), i7.length = e6);
  }
  _$AR(t5 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t5 !== this._$AB; ) {
      const s5 = i3(t5).nextSibling;
      i3(t5).remove(), t5 = s5;
    }
  }
  setConnected(t5) {
    void 0 === this._$AM && (this._$Cv = t5, this._$AP?.(t5));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t5, i7, s4, e6, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t5, this.name = i7, this._$AM = e6, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t5, i7 = this, s4, e6) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t5 = M(this, t5, i7, 0), o6 = !a2(t5) || t5 !== this._$AH && t5 !== E, o6 && (this._$AH = t5);
    else {
      const e7 = t5;
      let n5, r6;
      for (t5 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e7[s4 + n5], i7, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t5 = A : t5 !== A && (t5 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e6 && this.j(t5);
  }
  j(t5) {
    t5 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t5 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t5) {
    this.element[this.name] = t5 === A ? void 0 : t5;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t5) {
    this.element.toggleAttribute(this.name, !!t5 && t5 !== A);
  }
};
var z = class extends H {
  constructor(t5, i7, s4, e6, h3) {
    super(t5, i7, s4, e6, h3), this.type = 5;
  }
  _$AI(t5, i7 = this) {
    if ((t5 = M(this, t5, i7, 0) ?? A) === E) return;
    const s4 = this._$AH, e6 = t5 === A && s4 !== A || t5.capture !== s4.capture || t5.once !== s4.once || t5.passive !== s4.passive, h3 = t5 !== A && (s4 === A || e6);
    e6 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t5), this._$AH = t5;
  }
  handleEvent(t5) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t5) : this._$AH.handleEvent(t5);
  }
};
var Z = class {
  constructor(t5, i7, s4) {
    this.element = t5, this.type = 6, this._$AN = void 0, this._$AM = i7, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t5) {
    M(this, t5);
  }
};
var j = { M: h2, P: o3, A: n3, C: 1, L: N, R, D: d2, V: M, I: k, H, N: L, U: z, B: I, F: Z };
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t5, i7, s4) => {
  const e6 = s4?.renderBefore ?? i7;
  let h3 = e6._$litPart$;
  if (void 0 === h3) {
    const t6 = s4?.renderBefore ?? null;
    e6._$litPart$ = h3 = new k(i7.insertBefore(c3(), t6), t6, void 0, s4 ?? {});
  }
  return h3._$AI(t5), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t5 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t5.firstChild), t5;
  }
  update(t5) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t5), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t5) => (e6, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t5, e6);
  }) : customElements.define(t5, e6);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t5 = o5, e6, r6) => {
  const { kind: n5, metadata: i7 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i7);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i7, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t5 = Object.create(t5)).wrapped = true), s4.set(r6.name, t5), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e6.get.call(this);
      e6.set.call(this, r7), this.requestUpdate(o6, n6, t5, true, r7);
    }, init(e7) {
      return void 0 !== e7 && this.C(o6, void 0, t5, e7), e7;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e6.call(this, r7), this.requestUpdate(o6, n6, t5, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t5) {
  return (e6, o6) => "object" == typeof o6 ? r4(t5, e6, o6) : ((t6, e7, o7) => {
    const r6 = e7.hasOwnProperty(o7);
    return e7.constructor.createProperty(o7, t6), r6 ? Object.getOwnPropertyDescriptor(e7, o7) : void 0;
  })(t5, e6, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// node_modules/lit-html/directive.js
var e5 = (t5) => (...e6) => ({ _$litDirective$: t5, values: e6 });
var i5 = class {
  constructor(t5) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t5, e6, i7) {
    this._$Ct = t5, this._$AM = e6, this._$Ci = i7;
  }
  _$AS(t5, e6) {
    return this.update(t5, e6);
  }
  update(t5, e6) {
    return this.render(...e6);
  }
};

// node_modules/lit-html/directive-helpers.js
var { I: t4 } = j;
var m2 = {};
var p3 = (o6, t5 = m2) => o6._$AH = t5;

// node_modules/lit-html/directives/keyed.js
var i6 = e5(class extends i5 {
  constructor() {
    super(...arguments), this.key = A;
  }
  render(r6, t5) {
    return this.key = r6, t5;
  }
  update(r6, [t5, e6]) {
    return t5 !== this.key && (p3(r6), this.key = t5), e6;
  }
});

// src/const.ts
var CARD_VERSION = "1.0.1";

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        color: var(--primary-color);
        border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
        --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Network devices card",
    description: "Which devices of your network answer, in groups, behind gateways and wifi meshes",
    title: "Network",
    no_devices: "Add the devices in the card's settings",
    missing_one: "Entity not found",
    missing_other: "{count} entities not found",
    invalid_configuration: "Invalid configuration",
    duplicate_gateway: "Two gateways have the id {id}",
    unknown_via: "No gateway has the id {via} that a via names",
    via_loop: "The gateway {id} ends up behind itself",
    removed_options: "These options are no longer in use, {options}. Remove them.",
    invalid_layout: "Invalid layout. It must be full or line.",
    invalid_icon_mode: "Invalid icon_mode. It must be auto or custom.",
    invalid_rows: "Invalid rows. It must be a whole number of at least {min}.",
    invalid_height: "Invalid height. It must be a number of pixels, at least {min}."
  },
  card: {
    connections: "Connections",
    summary_up_one: "Reachable",
    summary_up_other: "All {count} reachable",
    summary_unknown: "{unknown}/{count} unknown",
    all_answer_one: "The device answers",
    all_answer_other: "All {count} devices answer",
    cut_off: "No connection to {names}",
    line_down_device: "{name} not answering",
    line_down_one: "{count} device not answering",
    line_down_other: "{count} devices not answering",
    up: "answers",
    down: "not answering",
    down_for: "not answering for {time}",
    state_unknown: "state unknown",
    unknown_one: "The state of {count} device is unknown",
    unknown_other: "The state of {count} devices is unknown",
    group_down_one: "{count} not answering",
    group_down_other: "{count} not answering",
    popup_up: "Answers",
    popup_down: "Not answering",
    popup_down_for: "Not answering for {time}",
    popup_unknown: "State unknown",
    gateway: "Gateway: {name}",
    show_details: "Show details",
    close: "Close",
    minutes: "{minutes} min",
    hours: "{hours} h {minutes} min",
    days: "{days} d {hours} h"
  },
  editor: {
    title: "Title",
    title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden. In place of a hidden title, the status of the devices is shown.",
    icon_mode: "Icon",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    card_icon: "Custom icon",
    card_icon_helper: "Left empty, no icon is shown",
    icon_color: "Colour the icon by state",
    gateways: "Gateways",
    gateways_none: "No gateways",
    gateway_add: "Add a gateway",
    gateway_new: "New gateway",
    groups: "Groups",
    groups_none: "No groups yet",
    group_add: "Add a group",
    group_unnamed: "Group {number}",
    move_up: "Move up",
    move_down: "Move down",
    remove: "Remove",
    mesh: "mesh of {count}",
    behind: "behind the gateway {name}",
    devices_one: "{count} device",
    devices_other: "{count} devices",
    id: "Id",
    id_helper: "What the via of the devices behind it names",
    name: "Name",
    name_helper: "Shown on the card when the gateway doesn't answer",
    via: "Behind",
    via_helper: "The gateway in front of this one",
    entity: "Entity",
    entity_helper: "The gateway's device. Several make it a mesh, added as nodes.",
    icon: "Icon",
    label: "Label",
    label_helper: "A text beside the icon, which widens the tile",
    nodes: "Mesh nodes",
    nodes_helper: "The gateway answers while any of them does",
    group_name: "Name",
    group_via: "Behind",
    group_via_helper: "The gateway in front of the group's devices, unless a device names another",
    devices: "Devices",
    device_name: "Name",
    device_name_helper: "Shown when the tile is tapped, instead of the entity's",
    device_via: "Behind",
    device_via_helper: "Instead of the group's gateway",
    devices_none: "No devices yet",
    device_add: "Add a device",
    device_new: "New device",
    device_group: "Group",
    move_to_group: "Move to the chosen group",
    layout: "Layout",
    layout_helper: "Full shows every device. Line is a single row that says whether they answer.",
    layout_full: "Full",
    layout_line: "Line"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Verkkolaitekortti",
    description: "Mitk\xE4 verkon laitteet vastaavat, ryhmiss\xE4, yhdysk\xE4yt\xE4vien ja wifi-meshien takana",
    title: "Verkko",
    no_devices: "Lis\xE4\xE4 laitteet kortin asetuksista",
    missing_one: "Entiteetti\xE4 ei l\xF6ydy",
    missing_other: "{count} entiteetti\xE4 ei l\xF6ydy",
    invalid_configuration: "Virheelliset asetukset",
    duplicate_gateway: "Kahdella yhdysk\xE4yt\xE4v\xE4ll\xE4 on tunnus {id}",
    unknown_via: "Mill\xE4\xE4n yhdysk\xE4yt\xE4v\xE4ll\xE4 ei ole tunnusta {via}, joka on annettu via-kohdassa",
    via_loop: "Yhdysk\xE4yt\xE4v\xE4 {id} p\xE4\xE4tyy itsens\xE4 taakse",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne.",
    invalid_layout: "Virheellinen layout. Sen on oltava full tai line.",
    invalid_icon_mode: "Virheellinen icon_mode. Sen on oltava auto tai custom.",
    invalid_rows: "Virheellinen rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n {min}.",
    invalid_height: "Virheellinen height. Sen on oltava luku pikselein\xE4, v\xE4hint\xE4\xE4n {min}."
  },
  card: {
    connections: "Yhteydet",
    summary_up_one: "Tavoitettavissa",
    summary_up_other: "Kaikki {count} tavoitettavissa",
    summary_unknown: "{unknown}/{count} tila ei tiedossa",
    all_answer_one: "Laite vastaa",
    all_answer_other: "Kaikki {count} laitetta vastaavat",
    cut_off: "{names} ei yhteytt\xE4",
    line_down_device: "{name} ei vastaa",
    line_down_one: "{count} laite ei vastaa",
    line_down_other: "{count} laitetta ei vastaa",
    up: "vastaa",
    down: "ei vastaa",
    down_for: "ei vastaa {time}",
    state_unknown: "tila ei tiedossa",
    unknown_one: "{count} laitteen tila ei tiedossa",
    unknown_other: "{count} laitteen tila ei tiedossa",
    group_down_one: "{count} ei vastaa",
    group_down_other: "{count} ei vastaa",
    popup_up: "Vastaa",
    popup_down: "Ei vastaa",
    popup_down_for: "Ei vastaa {time}",
    popup_unknown: "Tila ei tiedossa",
    gateway: "Yhdysk\xE4yt\xE4v\xE4: {name}",
    show_details: "N\xE4yt\xE4 tiedot",
    close: "Sulje",
    minutes: "{minutes} min",
    hours: "{hours} t {minutes} min",
    days: "{days} pv {hours} t"
  },
  editor: {
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Piilotetun otsikon paikalla n\xE4ytet\xE4\xE4n laitteiden tilanne.",
    icon_mode: "Kuvake",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    card_icon: "Oma kuvake",
    card_icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    gateways: "Yhdysk\xE4yt\xE4v\xE4t",
    gateways_none: "Ei yhdysk\xE4yt\xE4vi\xE4",
    gateway_add: "Lis\xE4\xE4 yhdysk\xE4yt\xE4v\xE4",
    gateway_new: "Uusi yhdysk\xE4yt\xE4v\xE4",
    groups: "Ryhm\xE4t",
    groups_none: "Ei viel\xE4 ryhmi\xE4",
    group_add: "Lis\xE4\xE4 ryhm\xE4",
    group_unnamed: "Ryhm\xE4 {number}",
    move_up: "Siirr\xE4 yl\xF6s",
    move_down: "Siirr\xE4 alas",
    remove: "Poista",
    mesh: "{count} solmun mesh",
    behind: "yhdysk\xE4yt\xE4v\xE4n {name} takana",
    devices_one: "{count} laite",
    devices_other: "{count} laitetta",
    id: "Tunnus",
    id_helper: "Sen takana olevat laitteet viittaavat t\xE4h\xE4n via-kohdassa",
    name: "Nimi",
    name_helper: "N\xE4kyy kortilla, kun yhdysk\xE4yt\xE4v\xE4 ei vastaa",
    via: "Takana",
    via_helper: "Yhdysk\xE4yt\xE4v\xE4, jonka takana t\xE4m\xE4 on",
    entity: "Entiteetti",
    entity_helper: "Yhdysk\xE4yt\xE4v\xE4n laite. Useampi tekee siit\xE4 meshin, ja ne lis\xE4t\xE4\xE4n solmuiksi.",
    icon: "Kuvake",
    label: "Teksti",
    label_helper: "Teksti kuvakkeen vieress\xE4, joka levent\xE4\xE4 laattaa",
    nodes: "Meshin solmut",
    nodes_helper: "Yhdysk\xE4yt\xE4v\xE4 vastaa, kun yksikin niist\xE4 vastaa",
    group_name: "Nimi",
    group_via: "Takana",
    group_via_helper: "Yhdysk\xE4yt\xE4v\xE4, jonka takana ryhm\xE4n laitteet ovat, ellei laitteelle ole annettu omaa",
    devices: "Laitteet",
    device_name: "Nimi",
    device_name_helper: "N\xE4kyy laattaa napautettaessa entiteetin nimen sijaan",
    device_via: "Takana",
    device_via_helper: "Ryhm\xE4n yhdysk\xE4yt\xE4v\xE4n sijaan",
    devices_none: "Ei viel\xE4 laitteita",
    device_add: "Lis\xE4\xE4 laite",
    device_new: "Uusi laite",
    device_group: "Ryhm\xE4",
    move_to_group: "Siirr\xE4 valittuun ryhm\xE4\xE4n",
    layout: "Asettelu",
    layout_helper: "T\xE4ysi n\xE4ytt\xE4\xE4 kaikki laitteet. Rivi on yksi ainoa rivi, joka kertoo, vastaavatko ne.",
    layout_full: "T\xE4ysi",
    layout_line: "Rivi"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/network.ts
var DEFAULT_ICON = "mdi:lan";
function nodesOf(gateway) {
  const own = gateway.entity ? [{ entity: gateway.entity, icon: gateway.icon, label: gateway.label }] : [];
  return [...own, ...(gateway.nodes ?? []).filter((node) => node.entity)];
}
function faultOf(config) {
  const gateways = config.gateways ?? [];
  const ids = /* @__PURE__ */ new Set();
  for (const gateway of gateways) {
    if (ids.has(gateway.id)) return { key: "common.duplicate_gateway", values: { id: gateway.id } };
    ids.add(gateway.id);
  }
  const vias = [
    ...gateways.map((gateway) => gateway.via),
    ...(config.groups ?? []).flatMap((group) => [group.via, ...(group.devices ?? []).map((device) => device.via)])
  ];
  const unknown = vias.find((via) => via !== void 0 && !ids.has(via));
  if (unknown !== void 0) return { key: "common.unknown_via", values: { via: unknown } };
  const byId = new Map(gateways.map((gateway) => [gateway.id, gateway]));
  for (const gateway of gateways) {
    const seen = /* @__PURE__ */ new Set();
    for (let at = gateway; at?.via !== void 0; at = byId.get(at.via)) {
      if (seen.has(at.id)) return { key: "common.via_loop", values: { id: gateway.id } };
      seen.add(at.id);
    }
  }
  return void 0;
}
function ownStatus(entityId, state) {
  if (state.state === "unavailable") return "down";
  if (state.state === "unknown") return "unknown";
  const domain = entityId.split(".")[0];
  if (domain === "binary_sensor" && state.state === "off") return "down";
  if (domain === "device_tracker" && state.state === "not_home") return "down";
  return "up";
}
function entityName(hass, entityId) {
  const state = hass.states[entityId];
  const name = state && (hass.formatEntityName?.(state, [{ type: "device" }]) || hass.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }])) || state?.attributes.friendly_name;
  return typeof name === "string" && name ? name : entityId.slice(entityId.indexOf(".") + 1).replaceAll("_", " ");
}
function networkOf(hass, config) {
  const gateways = config.gateways ?? [];
  const byId = new Map(gateways.map((gateway) => [gateway.id, gateway]));
  const missing = new Set(watchedOf(config).filter((entity) => entity && !hass.states[entity]));
  const there = (gateway) => nodesOf(gateway).filter((node) => !missing.has(node.entity));
  const answering = /* @__PURE__ */ new Map();
  const answers = (gateway) => {
    if (!answering.has(gateway.id)) {
      const nodes = there(gateway);
      answering.set(gateway.id, !nodes.length || nodes.some((node) => ownStatus(node.entity, hass.states[node.entity]) !== "down"));
    }
    return answering.get(gateway.id);
  };
  const open = (id) => {
    const gateway = id === void 0 ? void 0 : byId.get(id);
    return !gateway || answers(gateway) && open(gateway.via);
  };
  const name = (gateway) => {
    const nodes = nodesOf(gateway);
    return gateway.name || (nodes.length === 1 && (nodes[0].name || !missing.has(nodes[0].entity)) ? nodes[0].name || entityName(hass, nodes[0].entity) : gateway.id);
  };
  const device = (key, config2, via) => {
    const state = hass.states[config2.entity];
    const since = Date.parse(state.last_changed);
    const icon = config2.icon || (typeof state.attributes.icon === "string" ? state.attributes.icon : DEFAULT_ICON);
    const gateway = via === void 0 ? void 0 : byId.get(via);
    return {
      key,
      entity: config2.entity,
      icon,
      ...config2.label ? { label: config2.label } : {},
      name: config2.name || entityName(hass, config2.entity),
      status: open(via) ? ownStatus(config2.entity, state) : "unknown",
      ...Number.isFinite(since) ? { since } : {},
      ...gateway ? { behind: name(gateway) } : {}
    };
  };
  const gatewayViews = gateways.map((gateway, index) => {
    const nodes = nodesOf(gateway);
    return {
      id: gateway.id,
      name: name(gateway),
      nodes: nodes.flatMap((node, n5) => missing.has(node.entity) ? [] : [device(`g${index}.${n5}`, node, gateway.via)]),
      mesh: nodes.length > 1,
      chained: gateway.via !== void 0 && gateway.via === gateways.slice(0, index).reverse().find((before) => there(before).length)?.id
    };
  });
  const groups = (config.groups ?? []).map((group, index) => ({
    ...group.name ? { name: group.name } : {},
    // A device whose entity isn't there, or isn't picked yet, as the editor adds one, isn't drawn. The others' keys stay.
    devices: (group.devices ?? []).map(
      (entry, n5) => entry.entity && !missing.has(entry.entity) ? device(`d${index}.${n5}`, entry, entry.via ?? group.via) : void 0
    ).filter((view) => view !== void 0)
  }));
  return {
    gateways: gatewayViews,
    groups,
    devices: [...gatewayViews.flatMap((gateway) => gateway.nodes), ...groups.flatMap((group) => group.devices)],
    cutOff: gatewayViews.filter((_2, index) => open(gateways[index].via) && !answers(gateways[index])),
    missing: [...missing]
  };
}
function watchedOf(config) {
  return [
    ...(config.gateways ?? []).flatMap((gateway) => nodesOf(gateway).map((node) => node.entity)),
    ...(config.groups ?? []).flatMap((group) => (group.devices ?? []).map((device) => device.entity))
  ];
}

// src/types.ts
var LAYOUTS = ["full", "line"];
var ICON_MODES = ["auto", "custom"];
function iconModeOf(config) {
  return config.icon_mode ?? (config.icon ? "custom" : "auto");
}
var TEXTS = ["title", "id", "name", "label", "via"];
function given(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) return item;
  const kept = Object.entries(item).filter(([, value]) => value !== null);
  return Object.fromEntries(
    kept.map(([key, value]) => [key, TEXTS.includes(key) && typeof value === "number" ? String(value) : value])
  );
}
function asMeant(config) {
  const each = (items, read2) => Array.isArray(items) ? items.map(read2) : items;
  const gateway = (item) => {
    const read2 = given(item);
    return read2?.nodes ? { ...read2, nodes: each(read2.nodes, given) } : read2;
  };
  const group = (item) => {
    const read2 = given(item);
    return read2?.devices ? { ...read2, devices: each(read2.devices, given) } : read2;
  };
  const top = given(config);
  if (!top) return top;
  return {
    ...top,
    ...top.gateways ? { gateways: each(top.gateways, gateway) } : {},
    ...top.groups ? { groups: each(top.groups, group) } : {}
  };
}

// src/editor.ts
function viaSelector(gateways, except) {
  const ids = gateways.map((gateway) => gateway.id).filter((id) => id && id !== except);
  return { select: { mode: "dropdown", options: [{ value: "", label: "\u2013" }, ...ids.map((id) => ({ value: id, label: id }))] } };
}
function nodeFields(text) {
  return {
    entity: { label: text("editor.entity"), required: true, selector: { entity: {} } },
    icon: { label: text("editor.icon"), selector: { icon: {} } },
    label: { label: text("editor.label"), description: text("editor.label_helper"), selector: { text: {} } },
    name: { label: text("editor.device_name"), description: text("editor.device_name_helper"), selector: { text: {} } }
  };
}
function deviceSchema(gateways) {
  return [
    { name: "entity", required: true, selector: { entity: {} } },
    { name: "icon", selector: { icon: {} } },
    { name: "label", selector: { text: {} } },
    { name: "name", selector: { text: {} } },
    { name: "via", selector: viaSelector(gateways) }
  ];
}
var TOP_TEXTS = { icon: "card_icon" };
var DEVICE_TEXTS = { name: "device_name", via: "device_via" };
function gatewaySchema(gateways, index, text) {
  return [
    { name: "id", required: true, selector: { text: {} } },
    { name: "name", selector: { text: {} } },
    { name: "via", selector: viaSelector(gateways, gateways[index]?.id) },
    { name: "entity", selector: { entity: {} } },
    { name: "icon", selector: { icon: {} } },
    { name: "label", selector: { text: {} } },
    { name: "nodes", selector: { object: { multiple: true, label_field: "entity", fields: nodeFields(text) } } }
  ];
}
function groupSchema(gateways) {
  return [
    { name: "group_name", selector: { text: {} } },
    { name: "group_via", selector: viaSelector(gateways) }
  ];
}
function topSchema(config, text) {
  const custom = iconModeOf(config) === "custom";
  return [
    layoutField(LAYOUTS, text),
    ...config.layout === "line" ? [] : [{ name: "title", selector: { text: {} } }],
    dropdown("icon_mode", ICON_MODES, text),
    ...custom ? [{ name: "icon", selector: { icon: {} } }] : [],
    ...custom && !config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }]
  ];
}
var empty = (value) => value === void 0 || value === null || String(value).trim() === "" || Array.isArray(value) && value.length === 0;
function tidy(value) {
  return Object.fromEntries(Object.entries(value).filter(([, field]) => !empty(field)));
}
function tidyGateway(gateway) {
  const { id, nodes, ...rest } = tidy(gateway);
  const kept = (nodes ?? []).map(tidy).filter((node) => Object.keys(node).length > 0);
  return { id: id ?? "", ...rest, ...kept.length ? { nodes: kept } : {} };
}
function tidyGroup(group) {
  const { devices, ...rest } = tidy(group);
  const kept = (devices ?? []).map(tidy).filter((device) => Object.keys(device).length > 0);
  return { ...rest, ...kept.length ? { devices: kept } : {} };
}
function idTaken(gateways, index, id) {
  return gateways.some((gateway, i7) => i7 !== index && gateway.id === id);
}
function renameGateway(config, index, from, to) {
  const gateways = config.gateways ?? [];
  if (!from || !to || from === to || idTaken(gateways, index, from) || idTaken(gateways, index, to)) return config;
  const follow = (item) => item.via === from ? { ...item, via: to } : item;
  return {
    ...config,
    gateways: gateways.map(follow),
    ...config.groups ? {
      groups: config.groups.map((group) => ({
        ...follow(group),
        ...group.devices ? { devices: group.devices.map(follow) } : {}
      }))
    } : {}
  };
}
function dropVia(config, id) {
  const drop = (item) => {
    if (item.via !== id) return item;
    const rest = { ...item };
    delete rest.via;
    return rest;
  };
  return {
    ...config,
    ...config.gateways ? { gateways: config.gateways.map(drop) } : {},
    ...config.groups ? { groups: config.groups.map((group) => ({ ...drop(group), ...group.devices ? { devices: group.devices.map(drop) } : {} })) } : {}
  };
}
function moveDevice(config, from, index, to) {
  const groups = config.groups ?? [];
  const device = groups[from]?.devices?.[index];
  if (!device || from === to || !groups[to]) return config;
  return {
    ...config,
    groups: groups.map((group, i7) => {
      if (i7 === from) {
        const devices = (group.devices ?? []).filter((_2, d3) => d3 !== index);
        const rest = { ...group };
        delete rest.devices;
        return devices.length ? { ...rest, devices } : rest;
      }
      return i7 === to ? { ...group, devices: [...group.devices ?? [], device] } : group;
    })
  };
}
function tidyTop(value) {
  const config = { ...value };
  if (config.layout === LAYOUTS[0]) delete config.layout;
  if (config.icon_mode === ICON_MODES[0]) {
    delete config.icon_mode;
    delete config.icon;
  }
  if (!config.icon) delete config.icon;
  if (config.icon_color !== false) delete config.icon_color;
  return config;
}
function freeId(gateways, base) {
  const taken = new Set(gateways.map((gateway) => gateway.id));
  let number = gateways.length + 1;
  while (taken.has(`${base}${number}`)) number += 1;
  return `${base}${number}`;
}
var NetworkDevicesCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:network-devices-card" };
    this.targets = {};
    /**
     * Each gateway's last id that wasn't empty or another gateway's, so what is behind it follows it through an id typed
     * over from scratch, and through another's id on the way to a longer one.
     */
    this.gatewayIds = /* @__PURE__ */ new Map();
    this.typing = new Typing(this, () => this.send());
  }
  setConfig(config) {
    this.config = asMeant(config);
  }
  render() {
    if (!this.hass) return A;
    const form = (schema2) => b2`<ha-form
                .hass=${this.hass}
                .data=${{
      ...this.config,
      layout: this.config.layout ?? LAYOUTS[0],
      icon_mode: iconModeOf(this.config),
      icon_color: this.config.icon_color ?? true
    }}
                .schema=${schema2}
                .computeLabel=${(entry) => this.text(`editor.${TOP_TEXTS[entry.name] ?? entry.name}`)}
                .computeHelper=${(entry) => this.helper(TOP_TEXTS[entry.name] ?? entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
    const schema = topSchema(this.config, (key) => this.text(key));
    return b2`${form(schema)} ${this.list("gateway")} ${this.list("group")}`;
  }
  items(kind) {
    return (kind === "gateway" ? this.config.gateways : this.config.groups) ?? [];
  }
  /** The gateways or the groups, each a row that opens its settings under it. */
  list(kind) {
    const items = this.items(kind);
    const row = (item, index) => {
      const open = this.open?.kind === kind && this.open.index === index;
      const [icon, title, sub] = kind === "gateway" ? this.gatewayRow(item) : this.groupRow(item, index);
      return {
        icon,
        title,
        sub,
        open,
        toggle: () => this.openItem(open ? void 0 : { kind, index }),
        tools: editorTools(
          index,
          items.length,
          this.toolTexts(),
          (by) => this.moveItem(kind, index, by),
          () => this.removeItem(kind, index)
        ),
        form: () => this.itemForm(kind, index)
      };
    };
    return editorList(
      items.map(row),
      { heading: this.text(`editor.${kind}s`), none: this.text(`editor.${kind}s_none`), add: this.text(`editor.${kind}_add`) },
      () => this.addItem(kind)
    );
  }
  toolTexts() {
    return { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") };
  }
  gatewayRow(gateway) {
    const nodes = nodesOf(gateway).length;
    const parts = [
      nodes > 1 ? this.text("editor.mesh").replace("{count}", String(nodes)) : "",
      gateway.via ? this.text("editor.behind").replace("{name}", gateway.via) : ""
    ];
    return [
      nodes > 1 ? "mdi:access-point-network" : gateway.icon || "mdi:router-network",
      gateway.name || gateway.id || this.text("editor.gateway_new"),
      parts.filter(Boolean).join(" \xB7 ")
    ];
  }
  groupRow(group, index) {
    const count = (group.devices ?? []).length;
    const parts = [
      this.text(count === 1 ? "editor.devices_one" : "editor.devices_other").replace("{count}", String(count)),
      group.via ? this.text("editor.behind").replace("{name}", group.via) : ""
    ];
    return ["mdi:folder-network-outline", this.groupName(group, index), parts.filter(Boolean).join(" \xB7 ")];
  }
  groupName(group, index) {
    return group.name || this.text("editor.group_unnamed").replace("{number}", String(index + 1));
  }
  /** A group's devices, each a row that opens its settings under it and ends in a choice of group to move it to. */
  deviceList(group) {
    const groups = this.config.groups ?? [];
    const devices = groups[group]?.devices ?? [];
    const row = (device, index) => {
      const open = this.openDevice === index;
      const target = this.targets[index] ?? group;
      const state = device.entity ? this.hass?.states[device.entity] : void 0;
      const title = device.name || device.label || (device.entity && this.hass ? entityName(this.hass, device.entity) : "");
      return {
        icon: device.icon || state?.attributes.icon || "mdi:lan",
        title: title || this.text("editor.device_new"),
        sub: device.entity,
        open,
        toggle: () => this.openDevice = open ? void 0 : index,
        tools: b2`<select
                        class="move-to"
                        aria-label=${this.text("editor.device_group")}
                        title=${this.text("editor.device_group")}
                        @change=${(event) => this.targets = { ...this.targets, [index]: Number(event.target.value) }}
                    >
                        ${groups.map((item, i7) => b2`<option value=${i7} .selected=${i7 === target}>${this.groupName(item, i7)}</option>`)}
                    </select>
                    <button
                        class="editor-act"
                        title=${this.text("editor.move_to_group")}
                        ?disabled=${target === group}
                        @click=${() => this.moveDeviceTo(group, index, target)}
                    >
                        <ha-icon icon="mdi:folder-move-outline"></ha-icon>
                    </button>`,
        form: () => this.deviceForm(group, index, devices.length)
      };
    };
    return editorList(
      devices.map(row),
      { heading: this.text("editor.devices"), none: this.text("editor.devices_none"), add: this.text("editor.device_add") },
      () => this.addDevice(group),
      { nested: true }
    );
  }
  deviceForm(group, index, count) {
    const device = this.config.groups?.[group]?.devices?.[index];
    return b2`<ha-form
                .hass=${this.hass}
                .data=${{ via: "", ...device }}
                .schema=${deviceSchema(this.config.gateways ?? [])}
                .computeLabel=${(entry) => this.text(`editor.${DEVICE_TEXTS[entry.name] ?? entry.name}`)}
                .computeHelper=${(entry) => entry.name === "entity" ? void 0 : this.helper(DEVICE_TEXTS[entry.name] ?? entry.name)}
                @value-changed=${(event) => this.setDevice(group, index, event.detail.value)}
            ></ha-form>
            <div class="tools">
                ${editorTools(
      index,
      count,
      this.toolTexts(),
      (by) => this.moveDeviceBy(group, index, by),
      () => this.removeDevice(group, index)
    )}
            </div>`;
  }
  /** Opens a gateway or a group, or closes the one open, with none of a group's devices open or picked to move. */
  openItem(open) {
    this.open = open;
    this.resetDevices();
  }
  resetDevices() {
    this.openDevice = void 0;
    this.targets = {};
  }
  withDevices(group, devices) {
    const groups = [...this.config.groups ?? []];
    const rest = { ...groups[group] };
    delete rest.devices;
    groups[group] = devices.length ? { ...rest, devices } : rest;
    return { ...this.config, groups };
  }
  setDevice(group, index, value) {
    const devices = [...this.config.groups?.[group]?.devices ?? []];
    const before = devices[index];
    const { entity, ...rest } = value;
    devices[index] = { entity: entity ?? "", ...tidy(rest) };
    this.commit(this.withDevices(group, devices), typedOnly(devices[index], before, ["label", "name"]));
  }
  moveDeviceTo(group, index, target) {
    this.resetDevices();
    this.commit(moveDevice(this.config, group, index, target));
  }
  moveDeviceBy(group, index, by) {
    const devices = [...this.config.groups?.[group]?.devices ?? []];
    const target = index + by;
    if (target < 0 || target >= devices.length) return;
    [devices[index], devices[target]] = [devices[target], devices[index]];
    this.targets = {};
    this.openDevice = target;
    this.commit(this.withDevices(group, devices));
  }
  removeDevice(group, index) {
    this.resetDevices();
    this.commit(
      this.withDevices(
        group,
        (this.config.groups?.[group]?.devices ?? []).filter((_2, i7) => i7 !== index)
      )
    );
  }
  addDevice(group) {
    const devices = [...this.config.groups?.[group]?.devices ?? [], { entity: "" }];
    this.targets = {};
    this.openDevice = devices.length - 1;
    this.commit(this.withDevices(group, devices));
  }
  itemForm(kind, index) {
    const gateways = this.config.gateways ?? [];
    const text = (key) => this.text(key);
    const data = kind === "gateway" ? { via: "", ...gateways[index] } : (({ name, via }) => ({ group_via: via ?? "", group_name: name }))(this.config.groups[index]);
    return b2`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${kind === "gateway" ? gatewaySchema(gateways, index, text) : groupSchema(gateways)}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name)}
                @value-changed=${(event) => kind === "gateway" ? this.setGateway(index, event.detail.value) : this.setGroup(index, event.detail.value)}
            ></ha-form>
            ${kind === "group" ? this.deviceList(index) : A}`;
  }
  /** Writes a gateway's settings. One whose id changes takes everything behind it along, as they name it. */
  setGateway(index, value) {
    const gateways = [...this.config.gateways ?? []];
    const before = gateways[index]?.id;
    if (before && !idTaken(gateways, index, before)) this.gatewayIds.set(index, before);
    const after = tidyGateway(value);
    gateways[index] = after;
    this.commit(
      renameGateway({ ...this.config, gateways }, index, this.gatewayIds.get(index), after.id),
      typedOnly(gateways[index], this.config.gateways?.[index], ["id", "name", "label"])
    );
  }
  setGroup(index, value) {
    const { group_name: name, group_via: via } = value;
    const groups = [...this.config.groups ?? []];
    groups[index] = tidyGroup({ name, via, devices: groups[index]?.devices });
    this.commit({ ...this.config, groups }, typedOnly(groups[index], this.config.groups?.[index], ["name"]));
  }
  moveItem(kind, index, by) {
    const items = [...this.items(kind)];
    const target = index + by;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    this.gatewayIds.clear();
    this.resetDevices();
    if (this.open?.kind === kind && this.open.index === index) this.open = { kind, index: target };
    else if (this.open?.kind === kind && this.open.index === target) this.open = { kind, index };
    this.commit({ ...this.config, [`${kind}s`]: items });
  }
  removeItem(kind, index) {
    const items = this.items(kind).filter((_2, i7) => i7 !== index);
    this.gatewayIds.clear();
    this.resetDevices();
    if (this.open?.kind === kind) {
      if (this.open.index === index) this.open = void 0;
      else if (this.open.index > index) this.open = { kind, index: this.open.index - 1 };
    }
    const config = { ...this.config, [`${kind}s`]: items };
    const id = kind === "gateway" ? this.items(kind)[index].id : void 0;
    this.commit(id !== void 0 && !items.some((item) => item.id === id) ? dropVia(config, id) : config);
  }
  addItem(kind) {
    const items = [...this.items(kind), kind === "gateway" ? { id: freeId(this.config.gateways ?? [], "gateway") } : {}];
    this.openItem({ kind, index: items.length - 1 });
    this.commit({ ...this.config, [`${kind}s`]: items });
  }
  valueChanged(event) {
    const value = { ...event.detail.value, gateways: this.config.gateways, groups: this.config.groups };
    this.commit(value, typedOnly(tidyTop(value), this.config, ["title"]));
  }
  /** Tidies a configuration and hands it to Home Assistant. */
  commit(value, typed = false) {
    const config = tidyTop(value);
    if (config.title == null) delete config.title;
    if (!config.gateways?.length) delete config.gateways;
    if (!config.groups?.length) delete config.groups;
    this.config = config;
    this.typing.changed(typed);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    return helperOf((key) => this.text(key), name, this.text("common.title"));
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
NetworkDevicesCardEditor.styles = [
  editorListStyle,
  i`
            .move-to {
                flex: 0 1 auto;
                min-width: 0;
                max-width: 40%;
                font: inherit;
                font-size: 13px;
                color: var(--primary-text-color);
                background: var(--card-background-color);
                border: 1px solid var(--divider-color);
                border-radius: 6px;
                padding: 4px 6px;
            }
            .tools {
                display: flex;
                justify-content: flex-end;
            }
            @media (hover: hover) {
                .move-to:hover {
                    border-color: var(--secondary-text-color);
                }
            }
        `
];
__decorateClass([
  n4({ attribute: false })
], NetworkDevicesCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], NetworkDevicesCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], NetworkDevicesCardEditor.prototype, "open", 2);
__decorateClass([
  r5()
], NetworkDevicesCardEditor.prototype, "openDevice", 2);
__decorateClass([
  r5()
], NetworkDevicesCardEditor.prototype, "targets", 2);
NetworkDevicesCardEditor = __decorateClass([
  t3("network-devices-card-editor")
], NetworkDevicesCardEditor);

// src/fade.ts
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
            ),
            linear-gradient(#000, #000);
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px)), linear-gradient(#000, #000);
    }

    .fade-top.fade-bottom {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
                #000 calc(100% - var(--fade-length, 24px)),
                transparent
            ),
            linear-gradient(#000, #000);
    }

    /*
     * The fade stops short of the part's own scrollbar, which a second layer keeps whole. --look-bar is what the bar
     * takes, from look.ts, and nothing in a card without it.
     */
    .fade-top,
    .fade-bottom {
        mask-size:
            calc(100% - var(--look-bar, 0px)) 100%,
            var(--look-bar, 0px) 100%;
        mask-position:
            0 0,
            100% 0;
        mask-repeat: no-repeat;
    }

    /* Over the card's own scrollbar style, whatever its selector. */
    .scroll-hidden {
        scrollbar-width: none !important;
    }

    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
`;
function markFade(part) {
  const hidden = part.scrollHeight - part.clientHeight;
  part.classList.toggle("fade-top", hidden > 1 && part.scrollTop > 1);
  part.classList.toggle("fade-bottom", hidden > 1 && hidden - part.scrollTop > 1);
}
var onScroll = (event) => markFade(event.currentTarget);
var ScrollFade = class {
  constructor(host, parts, hidesBar = () => false) {
    this.host = host;
    this.parts = parts;
    this.hidesBar = hidesBar;
    /** Each followed part with the children whose size it watches. */
    this.followed = /* @__PURE__ */ new Map();
    this.resized = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const part = this.followed.has(target) ? target : target.parentElement;
        if (part && this.followed.has(part)) {
          markFade(part);
        }
      }
    });
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated) {
      this.follow();
    }
  }
  hostUpdated() {
    if (this.host.isConnected) {
      this.follow();
    }
  }
  hostDisconnected() {
    for (const part of [...this.followed.keys()]) {
      this.forget(part);
    }
  }
  follow() {
    const hidesBar = this.hidesBar();
    const now = new Set(this.parts());
    for (const part of [...this.followed.keys()]) {
      if (!now.has(part)) {
        this.forget(part);
      }
    }
    for (const part of now) {
      if (!this.followed.has(part)) {
        part.addEventListener("scroll", onScroll, { passive: true });
        this.resized?.observe(part);
      }
      part.classList.add("fades");
      part.classList.toggle("scroll-hidden", hidesBar);
      const before = this.followed.get(part) ?? [];
      const children = [...part.children];
      before.filter((child) => !children.includes(child)).forEach((child) => this.resized?.unobserve(child));
      children.filter((child) => !before.includes(child)).forEach((child) => this.resized?.observe(child));
      this.followed.set(part, children);
      markFade(part);
    }
  }
  forget(part) {
    this.followed.get(part)?.forEach((child) => this.resized?.unobserve(child));
    this.followed.delete(part);
    part.removeEventListener("scroll", onScroll);
    this.resized?.unobserve(part);
    part.classList.remove("fades", "fade-top", "fade-bottom", "scroll-hidden");
  }
};

// src/glyph.ts
function glyphOffset(glyph, viewBox) {
  return {
    x: (viewBox.x + viewBox.width / 2 - glyph.x - glyph.width / 2) / viewBox.width * 100,
    y: (viewBox.y + viewBox.height / 2 - glyph.y - glyph.height / 2) / viewBox.height * 100
  };
}
function centreIcon(icon) {
  const svg = icon.shadowRoot?.querySelector("ha-svg-icon")?.shadowRoot?.querySelector("svg");
  const glyph = svg?.querySelector("g")?.getBBox?.();
  const viewBox = svg?.viewBox?.baseVal;
  if (!glyph?.width || !viewBox?.width) return false;
  const { x: x2, y: y3 } = glyphOffset(glyph, viewBox);
  icon.style.translate = `${x2}% ${y3}%`;
  return true;
}

// src/list-size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var DEFAULT_LIST_ROWS = 4;
var REMOVED_OPTIONS = ["height_mode", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}
function rowsHeight(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function rowsOf(height) {
  return Math.max(1, Math.ceil((height + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}
function validRows(config, minRows) {
  const rows = config.rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= minRows;
}
function validHeight(config, minRows) {
  const height = config.height;
  return height === void 0 || height === null || typeof height === "number" && height >= rowsHeight(minRows);
}
function layoutRows(config) {
  return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
}
function wholeRows(height) {
  return rowsHeight(rowsOf(height));
}
function listHeight(config) {
  return (config.list_rows ?? DEFAULT_LIST_ROWS) * (ROW_PX + ROW_GAP_PX);
}
function ownHeight(config) {
  if (typeof config.rows === "number") {
    return rowsHeight(config.rows);
  }
  return typeof config.height === "number" ? config.height : void 0;
}
function gridRows(config) {
  const height = ownHeight(config);
  return height === void 0 ? void 0 : rowsOf(height);
}
function heightStyle(config, layout) {
  if (layout === "grid" && typeof layoutRows(config) === "number") {
    return "height: 100%";
  }
  const height = ownHeight(config);
  return height === void 0 ? "" : `height: ${height}px`;
}
function cardSize(config, rest = 2) {
  const set = layoutRows(config);
  const held = typeof set === "number" ? rowsHeight(set) : ownHeight(config);
  return Math.ceil((held ?? wholeRows(listHeight(config) + rest * (ROW_PX + ROW_GAP_PX))) / 50);
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
  const empty2 = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text = root.querySelector(".look-line-label");
  let label = true;
  if (text && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty2(long) || !cut(long) ? "words" : !empty2(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}

// src/summary.ts
function summaryOf(network) {
  const { devices, cutOff } = network;
  const unknown = devices.filter((device) => device.status === "unknown").length;
  if (cutOff.length) {
    const times = cutOff.flatMap((gateway) => gateway.nodes).map((node) => node.since).filter((since) => since !== void 0);
    return { kind: "cut", gateways: cutOff, ...times.length ? { since: Math.max(...times) } : {}, unknown };
  }
  const down = devices.filter((device) => device.status === "down");
  if (down.length) return { kind: "down", devices: down };
  if (unknown) return { kind: "unknown", unknown, count: devices.length };
  return { kind: "up", count: devices.length };
}
function levelOf(summary) {
  return summary.kind === "cut" || summary.kind === "down" ? "down" : summary.kind;
}
function shortName(device) {
  return device.label || device.name;
}

// src/network-devices-card.ts
console.info(
  `%c  NETWORK-DEVICES-CARD 
%c  ${CARD_VERSION}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "network-devices-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/network-devices-card",
  preview: true
});
var STATE_ICONS = {
  up: "mdi:check-network-outline",
  down: "mdi:lan-disconnect",
  unknown: "mdi:help-network-outline"
};
var STATELESS_ICON = "mdi:lan";
var MISSING_ICON = "mdi:help-circle-outline";
var MIN_ROWS = 3;
var NARROW_PX = 400;
var ROW_WITH_GAP_PX = 64;
var SLACK_PX2 = 0.01;
var DRAWN_PX = 1 / 8;
var SQUEEZE_PX = 1.5;
var px = (value) => parseFloat(value) || 0;
function hasPopovers() {
  return "showPopover" in HTMLElement.prototype;
}
function lineShare(spare, lines) {
  if (!lines || Math.abs(spare) <= SLACK_PX2) return 0;
  if (spare > 0) return Math.floor(spare / lines * 32) / 32;
  const share = Math.ceil(-spare / lines * 32) / 32;
  return share <= 2 * SQUEEZE_PX ? -share : 0;
}
function steadyHeight(content, last, lines) {
  return content < last && last - content <= lines * DRAWN_PX ? last : content;
}
function drawnScale(element) {
  const layout = parseFloat(getComputedStyle(element).width) || element.offsetWidth;
  return layout ? element.getBoundingClientRect().width / layout || 1 : 1;
}
function wrappedLines(boxes) {
  let lines = 0;
  let bottom = -Infinity;
  for (const { top, height } of boxes) {
    if (top >= bottom) lines++;
    bottom = top >= bottom ? top + height : Math.max(bottom, top + height);
  }
  return lines;
}
function wellFormed(config) {
  const text = (value) => value === void 0 || typeof value === "string";
  const device = (value, via) => {
    const entry = value;
    return Boolean(entry) && typeof entry === "object" && typeof entry.entity === "string" && text(entry.icon) && text(entry.label) && text(entry.name) && (via ? text(entry.via) : entry.via === void 0);
  };
  const list = (value, each) => value === void 0 || Array.isArray(value) && value.every(each);
  return Boolean(config) && text(config.title) && text(config.icon) && (config.icon_color == null || typeof config.icon_color === "boolean") && (config.hide_scrollbar == null || typeof config.hide_scrollbar === "boolean") && list(
    config.gateways,
    (gateway) => Boolean(gateway) && typeof gateway === "object" && typeof gateway.id === "string" && ["name", "entity", "icon", "label", "via"].every((key) => text(gateway[key])) && list(gateway.nodes, (node) => device(node, false))
  ) && list(
    config.groups,
    (group) => Boolean(group) && typeof group === "object" && text(group.name) && text(group.via) && list(group.devices, (entry) => device(entry, true))
  );
}
var NetworkDevicesCard = class extends i4 {
  constructor() {
    super();
    this.narrow = false;
    this.filled = 0;
    this.share = 0;
    this.lineFit = { rest: "words", label: true };
    this.tileLines = 0;
    /** The content's height the rows were last filled by. */
    this.content = 0;
    this.network = { gateways: [], groups: [], devices: [], cutOff: [], missing: [] };
    this.watched = [];
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    this.hidePopup = () => this.renderRoot.querySelector(".popup")?.hidePopover();
    /**
     * A click outside closes the popup before the click itself arrives. One on the popup's own tile would open it again,
     * so that tile is remembered until the click is over.
     */
    this.popupToggled = (event) => {
      if (event.newState !== "closed") return;
      window.removeEventListener("scroll", this.hidePopup, true);
      this.dismissed = this.open;
      this.open = void 0;
      setTimeout(() => this.dismissed = void 0);
    };
    new ScrollFade(
      this,
      () => this.held() ? this.renderRoot.querySelectorAll(".list") : [],
      () => this.config?.hide_scrollbar === true
    );
  }
  static getConfigElement() {
    return document.createElement("network-devices-card-editor");
  }
  /** A group of the first few connectivity sensors, so the card shows something from the card picker. */
  static getStubConfig(hass) {
    const entities = Object.values(hass?.states ?? {}).filter((state) => state?.entity_id.startsWith("binary_sensor.") && state.attributes.device_class === "connectivity").slice(0, 6).map((state) => ({ entity: state.entity_id }));
    return entities.length ? { groups: [{ devices: entities }] } : {};
  }
  setConfig(config) {
    const language = browserLanguage();
    const removed = config ? removedOptions(config) : [];
    config = asMeant(config);
    if (!wellFormed(config)) throw new Error(translate(language, "common.invalid_configuration"));
    if (removed.length) throw new Error(this.format(translate(language, "common.removed_options"), { options: removed.join(", ") }));
    if (config.layout != null && !LAYOUTS.includes(config.layout)) throw new Error(translate(language, "common.invalid_layout"));
    if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
      throw new Error(translate(language, "common.invalid_icon_mode"));
    }
    if (!validRows(config, MIN_ROWS)) throw new Error(this.format(translate(language, "common.invalid_rows"), { min: MIN_ROWS }));
    if (!validHeight(config, MIN_ROWS)) {
      throw new Error(this.format(translate(language, "common.invalid_height"), { min: rowsHeight(MIN_ROWS) }));
    }
    const fault = faultOf(config);
    if (fault) throw new Error(this.format(translate(language, fault.key), fault.values ?? {}));
    this.config = { ...config };
    this.watched = watchedOf(this.config);
  }
  getCardSize() {
    return this.isLine() ? 2 : cardSize(this.config ?? {});
  }
  /** With no rows or height of its own the card follows its content, which the layout tab calls automatic. */
  getGridOptions() {
    if (this.isLine()) return { columns: 12, min_columns: 6, rows: 1, min_rows: 1, max_rows: 1 };
    const rows = gridRows(this.config ?? {});
    return { columns: 12, min_columns: 6, min_rows: MIN_ROWS, ...rows === void 0 ? {} : { rows } };
  }
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => this.requestUpdate(), 6e4);
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    window.clearTimeout(this.iconTimer);
    this.resizes?.disconnect();
    cancelAnimationFrame(this.frame ?? 0);
    window.removeEventListener("scroll", this.hidePopup, true);
    this.open = void 0;
    this.dismissed = void 0;
  }
  shouldUpdate(changed) {
    if (changed.size > 1 || !changed.has("hass")) return true;
    const old = changed.get("hass");
    if (!old || !this.hass || old.locale !== this.hass.locale) return true;
    return this.watched.some((entity) => old.states[entity] !== this.hass.states[entity]);
  }
  willUpdate() {
    if (this.hass && this.config) this.network = networkOf(this.hass, this.config);
  }
  updated() {
    if (!this.isConnected) return;
    const card = this.renderRoot.querySelector("ha-card");
    if (card) this.resizes?.observe(card);
    this.measureSoon();
  }
  isLine() {
    return this.config?.layout === "line";
  }
  held() {
    return !this.isLine() && heightStyle(this.config ?? {}, this.layout) !== "";
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => {
      const card = this.renderRoot.querySelector("ha-card");
      const width = card?.offsetWidth ?? 0;
      if (width > 0 && width < NARROW_PX !== this.narrow) {
        this.narrow = !this.narrow;
        return;
      }
      this.centreIcons();
      if (this.isLine()) {
        this.fitLine();
        return;
      }
      markBar(this, this.renderRoot.querySelector(".look-scroll"));
      this.fitMeshes();
      this.countLines();
      this.fillRows();
    });
  }
  /** Measures the line, as `measureLine()` says. */
  fitLine() {
    const fit = measureLine(this.renderRoot, this.lineFit);
    if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) this.lineFit = fit;
  }
  /** Home Assistant loads icons on its own time, so those not there yet are tried again for a few seconds. */
  centreIcons(tries = 25) {
    window.clearTimeout(this.iconTimer);
    let missing = false;
    for (const icon of this.renderRoot.querySelectorAll("ha-icon.centred")) {
      if (!icon.style.translate && !centreIcon(icon)) missing = true;
    }
    if (missing && tries) this.iconTimer = window.setTimeout(() => this.centreIcons(tries - 1), 200);
  }
  /** Ends a mesh's frame at its widest line of tiles, as a box whose content wraps otherwise takes all the width it could. */
  fitMeshes() {
    const meshes = [...this.renderRoot.querySelectorAll(".mesh")];
    for (const mesh of meshes) mesh.style.maxWidth = "";
    const widths = meshes.map((mesh) => {
      if (!mesh.offsetWidth) return 0;
      const scale = drawnScale(mesh);
      const style = getComputedStyle(mesh);
      const parts = [...mesh.querySelectorAll(".mesh-name, .tile")].map((part) => part.getBoundingClientRect().right);
      const content = (Math.max(...parts) - mesh.getBoundingClientRect().left) / scale;
      return Math.ceil(content + px(style.paddingRight) + px(style.borderRightWidth));
    });
    meshes.forEach((mesh, index) => {
      if (widths[index]) mesh.style.maxWidth = `${widths[index]}px`;
    });
  }
  /** The lines the tiles wrap to, every group's together. */
  countLines() {
    this.tileLines = [...this.renderRoot.querySelectorAll(".tiles")].reduce(
      (sum, tiles) => sum + wrappedLines(
        [...tiles.children].map((tile) => ({
          top: tile.offsetTop,
          height: tile.offsetHeight
        }))
      ),
      0
    );
  }
  /**
   * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. Held
   * to rows or a height, it is that tall and its groups scroll. Either way the room left over, less than a row, is shared
   * between the lines of tiles, so it never gathers into one gap. A held card with a row or more to spare leaves it under
   * its groups. One a few pixels short takes them from the lines, and scrolls only when they can't give enough.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    const list = card?.querySelector(":scope > .list");
    if (!card || !card.offsetWidth) return;
    const held = this.held();
    if (!held && this.layout !== "grid") {
      if (this.filled) this.filled = 0;
      if (this.share) this.share = 0;
      return;
    }
    const scale = drawnScale(card);
    const style = getComputedStyle(card);
    const top = card.getBoundingClientRect().top;
    const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
    const lines = this.tileLines;
    const above = list ? list.getBoundingClientRect().top - top : 0;
    const measured = list ? (above + list.firstElementChild.getBoundingClientRect().height) / scale + foot - this.share * lines : this.bareHeight(card) / scale;
    const content = steadyHeight(measured, this.content, lines);
    this.content = content;
    let filled = held ? 0 : Math.max(wholeRows(content - SLACK_PX2), list ? 0 : rowsHeight(MIN_ROWS));
    const fewer = filled - ROW_WITH_GAP_PX;
    if (fewer >= MIN_ROWS * ROW_WITH_GAP_PX - 8 && lineShare(fewer - content, lines) < 0) filled = fewer;
    let spare = held ? card.offsetHeight - content : filled - content;
    if (held && spare >= ROW_WITH_GAP_PX) spare = 0;
    if (filled !== this.filled) this.filled = filled;
    const share = lineShare(spare, lines);
    if (Math.abs(share - this.share) > SLACK_PX2) this.share = share;
  }
  /** The card's height without the rows it fills, as a problem's text takes all of those. */
  bareHeight(card) {
    const filled = card.style.minHeight;
    card.style.minHeight = "";
    const height = card.getBoundingClientRect().height;
    card.style.minHeight = filled;
    return height;
  }
  render() {
    if (!this.config || !this.hass) return A;
    const trouble = this.wholeTrouble();
    if (trouble && this.isLine()) return b2`<ha-card class="look-line">${trouble}</ha-card>`;
    const summary = summaryOf(this.network);
    if (this.isLine()) return this.renderLine(summary);
    const { gateways, groups } = this.network;
    const classes = [this.held() ? "held" : "follows", this.narrow ? "narrow" : ""].filter(Boolean).join(" ");
    const share = this.share ? `--ndc-line-share: ${this.share}px` : "";
    const filled = this.filled && !this.held() ? `min-height: ${this.filled}px` : "";
    const style = [heightStyle(this.config, this.layout), filled, share].filter(Boolean).join("; ");
    return b2`<ha-card class=${classes} style=${style}>
            ${trouble ? b2`${this.troubleHeader()} ${trouble}` : b2`${this.header(summary)} ${this.missingLine()}
                          <div class="list look-scroll">
                              <div class="groups">
                                  ${this.gatewayPanel(gateways.filter((gateway) => gateway.nodes.length))}
                                  ${groups.map((group, index) => this.groupPanel(group, index))}
                              </div>
                          </div>`}
            ${this.popup()}
        </ha-card>`;
  }
  /** Why the card has nothing at all to show, or nothing when at least one of its devices is there. */
  wholeTrouble() {
    const { devices, missing } = this.network;
    if (devices.length) return void 0;
    const beside = this.isLine();
    return missing.length ? problem("missing", this.count("common.missing", missing.length), { ids: missing, beside }) : problem("setup", this.text("common.no_devices"), { beside });
  }
  /** The entities that aren't there, on a line over the devices that are. */
  missingLine() {
    const { missing } = this.network;
    if (!missing.length) return A;
    return b2`<div class="look-message">
            <ha-icon icon=${MISSING_ICON}></ha-icon>
            <div class="look-message-text">
                <span class="look-message-words">${this.count("common.missing", missing.length)}</span> ${idsInfo(missing)}
            </div>
        </div>`;
  }
  /** With a problem the header is the icon and the title alone, or left out when the card has neither. */
  troubleHeader() {
    const title = this.cardTitle();
    const disc = this.disc();
    if (!title && disc === A) return A;
    return b2`<div class="look-header">
            ${disc}
            <div class="look-title" title=${title || A}>${title}</div>
        </div>`;
  }
  /** The title or none, a space being none in the editor. */
  cardTitle() {
    const title = this.config.title ?? this.text("common.title");
    return title.trim();
  }
  /** The header row, with the state's disc, the title and the pill, and under it the line that says it in words. */
  header(summary) {
    const level = levelOf(summary);
    const title = this.cardTitle();
    const words = this.words(summary);
    const plain = this.wordsText(summary);
    return b2`<div class="look-header">
                ${this.disc(level)}
                ${title ? b2`<div class="look-title" title=${title}>${title}</div>` : b2`<div class="look-title untitled" title=${plain}>${words}</div>`}
                ${this.pill(summary)}
            </div>
            ${title ? b2`<div class="look-sub" title=${plain}>${words}</div>` : A}`;
  }
  /** The icon of the network's state, or the user's own, in the state's colour unless the user has turned it off. */
  disc(level) {
    const { icon, icon_color: color } = this.config;
    const custom = iconModeOf(this.config) === "custom";
    if (custom && !icon) return A;
    const picture = custom ? icon : level ? STATE_ICONS[level] : STATELESS_ICON;
    return b2`<span class="look-disc ${color === false ? "" : level ?? ""}">${this.icon(picture)}</span>`;
  }
  /** The count at the header's right: all of them, the ones that don't answer, or the gateway cut off. */
  pill(summary) {
    const [text, tone] = summary.kind === "cut" ? [this.format(this.text("card.cut_off"), { names: summary.gateways.map((gateway) => gateway.name).join(", ") }), "down"] : summary.kind === "down" ? [this.count("card.group_down", summary.devices.length), "down"] : summary.kind === "unknown" ? [this.format(this.text("card.summary_unknown"), { unknown: summary.unknown, count: summary.count }), ""] : [`${summary.count}/${summary.count}`, ""];
    return b2`<span class="pill ${tone}" title=${text}>${text}</span>`;
  }
  /** What the header says in words, the names of what doesn't answer in the error colour. */
  words(summary) {
    switch (summary.kind) {
      case "cut": {
        const gateway = summary.gateways.map((item) => item.name).join(", ");
        return b2`<span class="down">${gateway}</span> ${this.downFor(summary.since)}${this.unknownAfter(summary.unknown)}`;
      }
      case "down":
        if (summary.devices.length === 1) {
          const device = summary.devices[0];
          return b2`<span class="down">${device.name}</span> ${this.downFor(device.since)}`;
        }
        return b2`${summary.devices.map(
          (device, index) => b2`${index ? ", " : ""}<span class="down">${shortName(device)}</span>${this.since(device.since, " ")}`
        )}`;
      case "unknown":
        return b2`${this.count("card.unknown", summary.unknown)}`;
      default:
        return b2`${this.count("card.all_answer", summary.count)}`;
    }
  }
  /** The same words as plain text, for the tooltip. */
  wordsText(summary) {
    switch (summary.kind) {
      case "cut":
        return `${summary.gateways.map((item) => item.name).join(", ")} ${this.downFor(summary.since)}${this.unknownAfter(summary.unknown)}`;
      case "down":
        return summary.devices.length === 1 ? `${summary.devices[0].name} ${this.downFor(summary.devices[0].since)}` : summary.devices.map((device) => `${shortName(device)}${this.since(device.since, " ")}`).join(", ");
      case "unknown":
        return this.count("card.unknown", summary.unknown);
      default:
        return this.count("card.all_answer", summary.count);
    }
  }
  /** How many devices can't be known, after the gateway cut off, or nothing when nothing is behind it. */
  unknownAfter(unknown) {
    return unknown ? ` \xB7 ${this.count("card.unknown", unknown)}` : "";
  }
  /** "not answering for 26 min", or without a time "not answering". */
  downFor(since) {
    return since === void 0 ? this.text("card.down") : this.format(this.text("card.down_for"), { time: this.duration(Date.now() - since) });
  }
  /** How long since, after `before`, or nothing without a time. */
  since(since, before = "") {
    return since === void 0 ? "" : `${before}${this.duration(Date.now() - since)}`;
  }
  /** The line layout: the state's disc, the most pressing thing in words, and the rest after it. */
  renderLine(summary) {
    const level = levelOf(summary);
    let main;
    let parts = [];
    switch (summary.kind) {
      case "cut": {
        main = this.format(this.text("card.cut_off"), { names: summary.gateways.map((gateway) => gateway.name).join(", ") });
        parts = [
          ...summary.unknown ? [{ long: this.count("card.unknown", summary.unknown), short: summary.unknown, icon: "mdi:help-network-outline" }] : [],
          ...summary.since === void 0 ? [] : [{ long: this.since(summary.since), short: this.since(summary.since), icon: "mdi:clock-outline", minor: true }]
        ];
        break;
      }
      case "down":
        if (summary.devices.length === 1) {
          const device = summary.devices[0];
          main = this.format(this.text("card.line_down_device"), { name: shortName(device) });
          if (device.since !== void 0) {
            parts = [{ long: this.since(device.since), short: this.since(device.since), icon: "mdi:clock-outline" }];
          }
        } else {
          main = this.count("card.line_down", summary.devices.length);
          parts = [{ long: summary.devices.map(shortName).join(", ") }];
        }
        break;
      case "unknown":
        main = this.format(this.text("card.summary_unknown"), { unknown: summary.unknown, count: summary.count });
        break;
      default:
        main = this.count("card.summary_up", summary.count);
    }
    const { missing } = this.network;
    if (missing.length) {
      parts.push({ icon: MISSING_ICON, title: `${this.count("common.missing", missing.length)}
${missing.join(", ")}` });
    }
    const classes = ["look-line", `look-fit-${this.lineFit.rest}`];
    return b2`<ha-card class=${classes.join(" ")}>
            ${this.disc(level)}
            <span class="look-line-main ${level}" title=${main}>${main}</span>
            ${lineRest(parts, this.lineFit)}
        </ha-card>`;
  }
  /** The gateways in their order, a mesh framed with its name, and an arrow where one sits behind the one before it. */
  gatewayPanel(gateways) {
    if (!gateways.length) return A;
    const cutOff = new Set(this.network.cutOff);
    return b2`<section class="panel">
            <div class="panel-head"><span class="panel-name">${this.text("card.connections")}</span></div>
            <div class="tiles">
                ${gateways.map((gateway) => {
      const own = gateway.mesh ? b2`<span class="mesh ${cutOff.has(gateway) ? "down" : ""}">
                              <span class="mesh-name">${gateway.name}</span>
                              <span class="mesh-nodes">${gateway.nodes.map((node) => this.tile(node))}</span>
                          </span>` : gateway.nodes.map((node) => this.tile(node));
      return gateway.chained ? b2`<span class="hop"><ha-icon class="arrow" icon="mdi:chevron-right"></ha-icon>${own}</span>` : own;
    })}
            </div>
        </section>`;
  }
  /** A named group is a panel with its name and how many of its devices don't answer. One without a name is its tiles. */
  groupPanel(group, index) {
    if (!group.devices.length) return A;
    const tiles = b2`<div class="tiles">${group.devices.map((device) => this.tile(device))}</div>`;
    if (!group.name) return b2`<div class="bare" data-group=${index}>${tiles}</div>`;
    const down = group.devices.filter((device) => device.status === "down").length;
    return b2`<section class="panel" data-group=${index}>
            <div class="panel-head">
                <span class="panel-name" title=${group.name}>${group.name}</span>
                ${down ? b2`<span class="pill down">${this.count("card.group_down", down)}</span>` : A}
            </div>
            ${tiles}
        </section>`;
  }
  tile(device) {
    const open = device.key === this.open;
    return b2`<button
            class="tile ${device.status} ${device.label ? "" : "bare-icon"}"
            title=${device.name}
            aria-label=${`${device.name}, ${this.statusText(device)}`}
            aria-haspopup=${hasPopovers() ? "dialog" : A}
            aria-expanded=${hasPopovers() ? open ? "true" : "false" : A}
            @click=${(event) => this.tapped(device, event.currentTarget)}
        >
            ${this.icon(device.icon)}${device.label ? b2`<span class="label">${device.label}</span>` : A}
        </button>`;
  }
  /** A tile opens its device's popup, or without the Popover API its more-info. */
  tapped(device, tile) {
    if (!hasPopovers()) {
      this.moreInfo(device.entity);
      return;
    }
    void this.showPopup(device.key, tile);
  }
  statusText(device) {
    if (device.status === "up") return this.text("card.up");
    if (device.status === "unknown") return this.text("card.state_unknown");
    return this.downFor(device.since);
  }
  /** The open device's popup: its name, its status and for how long, its gateway, and a button to its more-info. */
  popup() {
    if (!hasPopovers()) return A;
    const device = this.open ? this.network.devices.find((item) => item.key === this.open) : void 0;
    const close = this.text("card.close");
    const status = device ? device.status === "up" ? this.text("card.popup_up") : device.status === "unknown" ? this.text("card.popup_unknown") : device.since === void 0 ? this.text("card.popup_down") : this.format(this.text("card.popup_down_for"), { time: this.duration(Date.now() - device.since) }) : "";
    return b2`<div
            class="popup"
            popover="auto"
            role="dialog"
            aria-label=${device?.name ?? A}
            @beforetoggle=${this.popupToggled}
        >
            ${device ? b2`<div class="popup-title">
                              <span class="look-disc ${device.status}">${this.icon(device.icon)}</span>
                              <span class="popup-name">${device.name}</span>
                              <button class="close" title=${close} aria-label=${close} @click=${this.hidePopup}>
                                  <ha-icon icon="mdi:close"></ha-icon>
                              </button>
                          </div>
                          <div class="popup-status ${device.status}">${status}</div>
                          ${device.behind ? b2`<div class="popup-gateway">
                                        ${this.format(this.text("card.gateway"), { name: device.behind })}
                                    </div>` : A}
                          <button class="more" @click=${() => this.moreInfoFromPopup(device.entity)}>
                              ${this.text("card.show_details")}
                          </button>` : A}
        </div>`;
  }
  /**
   * Opens a device's popup under its tile, or over it when there is no room under, centred on the tile and kept on the
   * card. It is in the top layer, so a held card doesn't clip it and nothing in the card moves.
   */
  async showPopup(key, tile) {
    if (this.dismissed === key) return;
    if (this.open === key) {
      this.hidePopup();
      return;
    }
    const showing = this.open !== void 0;
    this.open = key;
    await this.updateComplete;
    const popup = this.renderRoot.querySelector(".popup");
    const card = this.renderRoot.querySelector("ha-card");
    if (!popup || !card) return;
    if (!showing) popup.showPopover();
    const margin = 8;
    const at = tile.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    const width = Math.min(box.width - 24, 300);
    popup.style.width = `${width}px`;
    const centred = at.left + at.width / 2 - width / 2;
    const left = Math.max(box.left + 12, Math.min(centred, box.right - 12 - width));
    popup.style.left = `${Math.max(margin, Math.min(left, window.innerWidth - width - margin))}px`;
    const height = popup.offsetHeight;
    const under = at.bottom + 6;
    popup.style.top = `${under + height > window.innerHeight - margin ? Math.max(margin, at.top - height - 6) : under}px`;
    window.addEventListener("scroll", this.hidePopup, { capture: true, passive: true });
  }
  moreInfoFromPopup(entityId) {
    this.hidePopup();
    this.moreInfo(entityId);
  }
  /** An icon centred by its glyph. A changed icon is a new element, so a glyph is never measured from the icon before it. */
  icon(icon, classes = "") {
    return i6(icon, b2`<ha-icon class="centred ${classes}" icon=${icon}></ha-icon>`);
  }
  duration(ms) {
    const minutes = Math.max(0, Math.floor(ms / 6e4));
    if (minutes < 60) return this.format(this.text("card.minutes"), { minutes });
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return this.format(this.text("card.hours"), { hours, minutes: minutes % 60 });
    return this.format(this.text("card.days"), { days: Math.floor(hours / 24), hours: hours % 24 });
  }
  moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  text(key) {
    return translate(this.language(), key);
  }
  /** A text with a count, from its `_one` form for one and its `_other` form for any other number. */
  count(key, count) {
    return this.format(this.text(`${key}_${count === 1 ? "one" : "other"}`), { count });
  }
  format(text, values) {
    return Object.entries(values).reduce((result, [name, value]) => result.replaceAll(`{${name}}`, String(value)), text);
  }
  static get styles() {
    return [
      lookHeader,
      lookScroll,
      lookLine,
      lookMessage,
      fadeStyles,
      i`
                :host {
                    --ndc-up: var(--success-color, #43a047);
                    --ndc-down: var(--error-color, #db4437);
                    --ndc-unknown: var(--secondary-text-color);
                    /* What each line of tiles grows or shrinks by to fill the card's rows, above and below it. */
                    --ndc-line-share: 0px;
                }

                ha-card {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    padding: 16px;
                    box-sizing: border-box;
                    transition: none;
                }

                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                }

                /* The header row and the line under it are one part, so the line sits 2 px under the title. */
                .look-header + .look-sub {
                    margin-top: -14px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                ha-card.held .list {
                    flex: 1 1 0;
                    min-height: 0;
                }

                ha-card.follows .list {
                    overflow: visible;
                }

                .groups {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }

                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    cursor: pointer;
                    text-align: inherit;
                }

                .look-disc.up {
                    --look-state: var(--ndc-up);
                }

                .look-disc.down {
                    --look-state: var(--ndc-down);
                }

                .look-disc.unknown {
                    --look-state: var(--ndc-unknown);
                }

                .look-title.untitled {
                    font-size: 16px;
                }

                .down {
                    color: var(--ndc-down);
                }

                .pill {
                    flex: none;
                    max-width: 60%;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-size: 12px;
                    line-height: 18px;
                    padding: 0 8px;
                    border-radius: 999px;
                    color: var(--secondary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .pill.down {
                    color: var(--ndc-down);
                    background: color-mix(in srgb, var(--ndc-down) 15%, transparent);
                }

                /* The card's own gap is over it, also after a header without a line under it. */
                .look-header + .look-message:not(.look-middle) {
                    margin-top: 0;
                }

                .panel {
                    padding: 8px 10px 10px;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .panel-head {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                    margin-bottom: 8px;
                }

                .panel-name {
                    flex: 1 1 auto;
                    min-width: 0;
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 600;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .tiles {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 6px;
                }

                .tiles > * {
                    margin-block: calc(var(--ndc-line-share) / 2);
                }

                .tile {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    box-sizing: border-box;
                    height: 30px;
                    min-width: 30px;
                    max-width: 100%;
                    padding: 0 6px;
                    border-radius: 9px;
                    font-size: 13px;
                    color: var(--ndc-up);
                    background: color-mix(in srgb, var(--ndc-up) 12%, transparent);
                    --mdc-icon-size: 17px;
                }

                .tile ha-icon {
                    flex: none;
                    line-height: 0;
                }

                /* An icon's glyph leaves 2 of its 24 units empty at its edge, so the text's side gets as much more to look even. */
                .tile:has(.label) {
                    padding-right: calc(6px + var(--mdc-icon-size) / 12);
                }

                .tile .label {
                    color: var(--primary-text-color);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .tile.down {
                    color: var(--ndc-down);
                    background: color-mix(in srgb, var(--ndc-down) 18%, transparent);
                }

                .tile.down .label {
                    color: var(--ndc-down);
                }

                .tile.unknown {
                    color: var(--ndc-unknown);
                    background: color-mix(in srgb, var(--ndc-unknown) 12%, transparent);
                }

                .tile.unknown .label {
                    color: var(--ndc-unknown);
                }

                /* An area that takes a click gets a 12 % tint more behind it. */
                @media (hover: hover) {
                    .tile:hover {
                        background: color-mix(in srgb, var(--ndc-up) 24%, transparent);
                    }

                    .tile.down:hover {
                        background: color-mix(in srgb, var(--ndc-down) 30%, transparent);
                    }

                    .tile.unknown:hover {
                        background: color-mix(in srgb, var(--ndc-unknown) 24%, transparent);
                    }
                }

                .mesh {
                    display: inline-flex;
                    flex-wrap: wrap;
                    align-items: flex-start;
                    gap: 0 6px;
                    max-width: 100%;
                    box-sizing: border-box;
                    padding: 3px;
                    border-radius: 12px;
                    border: 1px dashed color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
                }

                .hop > .mesh {
                    flex: 0 1 auto;
                    min-width: 0;
                }

                /* Beside the name while its widest tile fits there, otherwise under it. */
                .mesh-nodes {
                    flex: 1 1 min-content;
                    min-width: 0;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                }

                /* As tall as a tile, so it is level with the first line of them. */
                .mesh-name {
                    padding-left: 6px;
                    font-size: 11px;
                    line-height: 30px;
                    color: var(--secondary-text-color);
                }

                .mesh.down {
                    border-color: var(--ndc-down);
                }

                .mesh.down .mesh-name {
                    color: var(--ndc-down);
                }

                .hop {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                    max-width: 100%;
                }

                /* A mesh wraps its nodes in the room beside the gateway before it, and goes under it only when its widest tile doesn't fit. */
                .tiles > .hop,
                .tiles > .mesh {
                    flex: 1 1 min-content;
                    max-width: max-content;
                    min-width: 0;
                }

                .arrow {
                    flex: none;
                    color: var(--secondary-text-color);
                    --mdc-icon-size: 16px;
                    line-height: 0;
                }

                button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                /* The line layout. */
                .look-line-main.down {
                    color: var(--ndc-down);
                }

                .look-line .look-disc {
                    flex: none;
                }

                /* The popup, in the top layer. */
                .popup {
                    box-sizing: border-box;
                    inset: auto;
                    margin: 0;
                    padding: 12px 14px 14px;
                    border: 1px solid var(--divider-color);
                    border-radius: 12px;
                    /* The card's colour over the page's, as a theme's card may be see-through and the popup lies over tiles. */
                    background:
                        linear-gradient(var(--ha-card-background, var(--card-background-color, #fff)) 0 0),
                        var(--primary-background-color, #fff);
                    color: var(--primary-text-color);
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
                    font-size: 13px;
                    line-height: 20px;
                }

                .popup-title {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 8px;
                }

                .popup-name {
                    flex: 1 1 auto;
                    min-width: 0;
                    font-size: 14px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    overflow-wrap: break-word;
                }

                .popup-status.up {
                    color: var(--ndc-up);
                }

                .popup-status.down {
                    color: var(--ndc-down);
                }

                .popup-status.unknown,
                .popup-gateway {
                    color: var(--secondary-text-color);
                }

                /* A round icon button, standing out of the popup's padding by as much as its disc is larger than its icon. */
                .close {
                    --mdc-icon-size: 20px;
                    flex: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 32px;
                    height: 32px;
                    margin: -6px -6px -6px 0;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                }

                .close ha-icon {
                    display: flex;
                }

                /* The popup's one call to action, a filled pill in the primary colour. */
                .more {
                    margin-top: 12px;
                    padding: 6px 14px;
                    border-radius: 999px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                }

                @media (hover: hover) {
                    .close:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                        color: var(--primary-text-color);
                    }

                    .more:hover {
                        filter: brightness(1.1);
                    }
                }
            `
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], NetworkDevicesCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], NetworkDevicesCard.prototype, "layout", 2);
__decorateClass([
  r5()
], NetworkDevicesCard.prototype, "config", 2);
__decorateClass([
  r5()
], NetworkDevicesCard.prototype, "open", 2);
__decorateClass([
  r5()
], NetworkDevicesCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], NetworkDevicesCard.prototype, "filled", 2);
__decorateClass([
  r5()
], NetworkDevicesCard.prototype, "share", 2);
__decorateClass([
  r5()
], NetworkDevicesCard.prototype, "lineFit", 2);
NetworkDevicesCard = __decorateClass([
  t3("network-devices-card")
], NetworkDevicesCard);
export {
  NetworkDevicesCard,
  drawnScale,
  lineShare,
  steadyHeight,
  wrappedLines
};
