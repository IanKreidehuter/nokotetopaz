/* Core: helpers, saved settings, language, and the indexes built from the data files. */
(function () {
"use strict";
const KR = window.KR, D = KR.data;

/* ---------- small helpers ---------- */
KR.$ = (s, r = document) => r.querySelector(s);
KR.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
KR.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
KR.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
KR.isK = c => /[一-鿿]/.test(c);
KR.uniq = a => [...new Set(a)];
KR.today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

/* ---------- saved data (this browser only) ---------- */
KR.store = {
  get(k, d) { try { const v = localStorage.getItem("kr:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("kr:" + k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- language ---------- */
const guess = () => { const n = (navigator.language || "en").toLowerCase(); return n.startsWith("id") ? "id" : n.startsWith("ja") ? "ja" : "en"; };
KR.S = Object.assign({ lang: guess(), mlang: "id", furi: true, tr: true, tts: true, goal: 5 }, KR.store.get("s", {}));
if (!["id", "en", "ja"].includes(KR.S.lang)) KR.S.lang = "en";
if (!["id", "en"].includes(KR.S.mlang)) KR.S.mlang = "id";
KR.saveS = () => KR.store.set("s", KR.S);
KR.ml = () => KR.S.lang === "ja" ? KR.S.mlang : KR.S.lang;           // language used for meanings
const RB = /\{([^|{}]+)\|([^{}]+)\}/g;                              // {漢字|かんじ} writes furigana in Japanese UI text
KR.rb = s => KR.esc(s).replace(RB, '<ruby class="uf">$1<rt>$2</rt></ruby>');
KR.t = (k, ...a) => {
  const v = (KR.i18n[KR.S.lang] && KR.i18n[KR.S.lang][k] !== undefined) ? KR.i18n[KR.S.lang][k] : KR.i18n.en[k];
  const r = typeof v === "function" ? v(...a) : v;
  return r === undefined ? k : String(r);
};
KR.plain = (k, ...a) => KR.t(k, ...a).replace(RB, "$1");           // text for attributes and toasts
KR.T = (k, ...a) => KR.rb(KR.t(k, ...a));                           // text for HTML
KR.pick = o => o == null ? "" : (o[KR.ml()] != null ? o[KR.ml()] : o.en);

/* ---------- build indexes ---------- */
Object.assign(D.kanjiBase, D.extraKanji);
Object.assign(D.en, D.extraEn);
D.why = { id: Object.assign({}, D.why.id, D.extraWhy.id), en: Object.assign({}, D.why.en, D.extraWhy.en) };

const split = s => (!s || s === "—") ? [] : s.split("、");
KR.K = {};
Object.entries(D.kanjiBase).forEach(([k, r]) => { KR.K[k] = { k, on: split(r[0]), kun: split(r[1]), id: r[2], en: r[3], ch: 99, ord: 0 }; });

KR.WL = []; KR.W = {};
D.vocab.concat(D.extraVocab).forEach(r => {
  const w = { i: KR.WL.length, w: r[0], r: r[1], id: r[2], en: D.en[r[0]] || r[2], chs: r[3], heads: r[4] };
  w.ks = KR.uniq([...w.w].filter(c => KR.K[c]));
  KR.WL.push(w); KR.W[w.w] = w;
});
KR.KIDX = {};
KR.WL.forEach(w => w.ks.forEach(k => (KR.KIDX[k] = KR.KIDX[k] || []).push(w)));

/* which chapter each kanji belongs to, and the order inside it */
(function () {
  let n = 0; const seen = {};
  KR.WL.forEach(w => w.heads.forEach(h => { if (KR.K[h] && !seen[h]) { seen[h] = 1; KR.K[h].ch = w.chs[0]; KR.K[h].ord = ++n; } }));
  Object.values(KR.K).forEach(o => {
    if (o.ch !== 99) return;
    const ws = KR.KIDX[o.k] || [];
    o.ch = ws.length ? Math.min(...ws.map(w => w.chs[0])) : 21;
    o.ord = 1000 + (++n);
  });
  KR.KL = Object.keys(KR.K).sort((a, b) => KR.K[a].ch - KR.K[b].ch || KR.K[a].ord - KR.K[b].ord);
})();
KR.CHAPTERS = KR.uniq(KR.KL.map(k => KR.K[k].ch)).sort((a, b) => a - b);
KR.chLabel = c => c === 21 ? KR.plain("chExtra") : KR.plain("chap", c);

/* ---------- pieces (radicals and components) ---------- */
KR.piece = c => {
  const p = D.pieces[c];
  if (p) return { c, type: p[0], en: p[1], id: p[2], ja: p[3], picEn: p[4] || "", picId: p[5] || "", radical: p[0] === "r", kanji: !!KR.K[c] };
  if (KR.K[c]) return { c, type: "k", en: KR.K[c].en, id: KR.K[c].id, ja: "", picEn: "", picId: "", radical: false, kanji: true };
  return null;
};
KR.pname = c => { const p = KR.piece(c); return p ? KR.shortMean(p[KR.ml()]) : ""; };
KR.partsOf = k => (D.parts[k] || "").split(" ").filter(Boolean);
KR.hasRadical = (k, r) => KR.partsOf(k).includes(r);
KR.radicals = [];                                                    // every radical in teaching order
D.radicalGroups.forEach(g => g.items.forEach(r => KR.radicals.push(r)));
KR.kanjiWith = r => KR.KL.filter(k => KR.hasRadical(k, r));

/* ---------- words for display ---------- */
KR.shortMean = s => String(s || "").split(/[,;(]/)[0].trim();
KR.kmean = k => KR.K[k] ? KR.K[k][KR.ml()] : "";
KR.kshort = k => KR.shortMean(KR.kmean(k));
KR.wmean = e => e[KR.ml()];
KR.why = w => D.why[KR.ml()][w] || "";
KR.mnemo = k => {
  const m = D.mnemonics[k]; if (m) return m[KR.ml() === "id" ? 1 : 0];
  const r = D.pieces[k];                                              // a radical that is also a kanji: use its picture
  return r && r[0] === "r" ? r[KR.ml() === "id" ? 5 : 4] : "";
};
KR.series = k => D.series.find(s => s.m.includes(k)) || null;
KR.looks = k => { const g = D.lookalikes.find(g => g.includes(k)); return g ? g.filter(x => x !== k && KR.K[x]) : []; };
KR.sortWords = ws => ws.slice().sort((a, b) => (a.ks.length - b.ks.length) || (a.w.length - b.w.length) || (a.chs[0] - b.chs[0]));

/* ---------- stories (sentences get their Indonesian and English text together) ---------- */
KR.stories = D.stories.map((st, si) => ({
  t: st.t, ti: st.ti, tj: (D.storyJa || [])[si] || st.t, i: si,
  s: st.s.map((x, ji) => ({ jp: x[0], id: x[1], en: x[2] || (D.storiesEn[si] && D.storiesEn[si][ji]) || x[1] }))
}));
const MK = /\[([^\]|]+)(?:\|([^\]|]*))?(?:\|([^\]]*))?\]/g;
KR.parseSent = jp => {
  const parts = []; let last = 0, m; MK.lastIndex = 0;
  while ((m = MK.exec(jp))) {
    if (m.index > last) parts.push({ t: jp.slice(last, m.index) });
    const surface = m[1], key = m[3] || surface, e = KR.W[key] || null;
    parts.push({ surface, key, e, infl: key !== surface, reading: m[2] || (e && key === surface ? e.r : "") });
    last = m.index + m[0].length;
  }
  if (last < jp.length) parts.push({ t: jp.slice(last) });
  return parts;
};
KR.blanks = [];
KR.stories.forEach(st => st.s.forEach((x, ji) => {
  const parts = KR.parseSent(x.jp);
  parts.forEach((p, pi) => { if (p.e && !p.infl) KR.blanks.push({ si: st.i, ji, pi, parts, tr: x, e: p.e }); });
}));

/* ---------- speech and toast ---------- */
KR.canSpeak = "speechSynthesis" in window;
KR.speak = text => {
  if (!KR.canSpeak || !KR.S.tts) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "ja-JP"; u.rate = .8; speechSynthesis.speak(u); } catch (e) {}
};
KR.toast = msg => {
  const t = KR.$("#toast"); if (!t) return;
  t.textContent = msg; t.hidden = false; clearTimeout(KR.toast.h);
  KR.toast.h = setTimeout(() => { t.hidden = true; }, 2600);
};

/* tappable kanji: every kanji we have data for opens its card */
KR.kj = s => [...String(s)].map(c => KR.K[c] ? `<span class="kj" role="button" tabindex="0" data-act="openK" data-k="${c}">${c}</span>` : KR.esc(c)).join("");
})();
