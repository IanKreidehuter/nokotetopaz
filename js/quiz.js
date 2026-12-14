/* Quiz engine: builds multiple-choice questions from the data. No DOM in here, so it can be tested on its own.
   A question = { type, id (review id or ""), prompt:{...}, options:[{v, key}], answer:index, explain:{...} } */
(function () {
"use strict";
const KR = window.KR, D = KR.data;
const Q = KR.Q = {};

const pickN = (arr, n) => KR.shuffle(arr).slice(0, n);
const mixed = (answer, options) => {                       // put the answer in a random slot
  const all = KR.shuffle(options.filter(o => o.key !== answer.key));
  const opts = all.slice(0, 3); opts.push(answer);
  const o = KR.shuffle(opts); return { options: o, answer: o.findIndex(x => x.key === answer.key) };
};
const fin = (q, answer, pool) => Object.assign(q, mixed(answer, pool));

/* ---- pools: what you are allowed to be asked about ---- */
Q.pools = () => {
  let ks = KR.KL.filter(KR.P.isLearned);
  let ws = KR.WL.filter(KR.P.readable);
  const small = ks.length < 4;
  if (small) { ks = KR.KL.filter(k => KR.K[k].ch <= 2); ws = KR.WL.filter(w => w.ks.every(k => KR.K[k].ch <= 2)); }
  return { ks, ws, rs: KR.radicals.filter(r => KR.P.isRadLearned(r)).length >= 4 ? KR.radicals.filter(r => KR.P.isRadLearned(r)) : KR.radicals.slice(), preview: small };
};

/* ---- one builder per question type ---- */
const B = {};
/* kanji -> meaning */
B.kmean = (P) => {
  const k = KR.shuffle(P.ks)[0], seen = new Set([KR.kshort(k)]);
  const others = KR.shuffle(KR.KL).filter(x => { const m = KR.kshort(x); if (x === k || seen.has(m)) return false; seen.add(m); return true; });
  const near = KR.looks(k).concat(others);
  return fin({ type: "kmean", id: "k:" + k, prompt: { k }, explain: { k } }, { v: KR.kshort(k), key: k }, near.map(x => ({ v: KR.kshort(x), key: x })));
};
/* meaning -> kanji */
B.mkanji = (P) => {
  const k = KR.shuffle(P.ks)[0];
  const near = KR.looks(k).concat(KR.shuffle(KR.KL.filter(x => x !== k)));
  const dedupe = [...new Set(near)].filter(x => x !== k);
  return fin({ type: "mkanji", id: "k:" + k, prompt: { m: KR.kshort(k) }, explain: { k } }, { v: k, key: k }, dedupe.map(x => ({ v: x, key: x, big: 1 })));
};
/* word (kanji) -> reading */
const readOpts = w => {
  const same = KR.WL.filter(x => x.w !== w.w && x.r !== w.r && Math.abs(x.r.length - w.r.length) <= 1);
  const seen = new Set([w.r]); const out = [];
  KR.shuffle(same).forEach(x => { if (!seen.has(x.r)) { seen.add(x.r); out.push({ v: x.r, key: x.r }); } });
  return out;
};
B.wread = (P) => {
  const w = KR.shuffle(P.ws)[0];
  return fin({ type: "wread", id: "w:" + w.w, prompt: { w: w.w }, explain: { w: w.w } }, { v: w.r, key: w.r }, readOpts(w));
};
/* reading -> word */
const kanjiOpts = w => {
  const out = []; const seen = new Set([w.w]);
  const swap = [...w.w].map(c => c);
  /* look-alike traps: swap one kanji for a look-alike */
  [...w.w].forEach((c, i) => KR.looks(c).forEach(l => { const s = swap.slice(); s[i] = l; const t = s.join(""); if (!seen.has(t)) { seen.add(t); out.push({ v: t, key: t, big: 1 }); } }));
  KR.shuffle(KR.WL.filter(x => x.w !== w.w && x.w.length === w.w.length && x.ks.length && x.r !== w.r)).forEach(x => { if (!seen.has(x.w)) { seen.add(x.w); out.push({ v: x.w, key: x.w, big: 1 }); } });
  return out;
};
B.rword = (P) => {
  const cand = P.ws.filter(w => w.ks.length && w.w.length >= 2);
  const w = KR.shuffle(cand.length ? cand : P.ws)[0];
  return fin({ type: "rword", id: "w:" + w.w, prompt: { r: w.r, m: w[KR.ml()] }, explain: { w: w.w } }, { v: w.w, key: w.w, big: 1 }, kanjiOpts(w));
};
/* word -> meaning */
B.wmean = (P) => {
  const w = KR.shuffle(P.ws)[0], seen = new Set([w[KR.ml()]]);
  const others = KR.shuffle(KR.WL).filter(x => { const m = x[KR.ml()]; if (x === w || seen.has(m)) return false; seen.add(m); return true; });
  return fin({ type: "wmean", id: "w:" + w.w, prompt: { w: w.w, r: w.r }, explain: { w: w.w } }, { v: w[KR.ml()], key: w.w }, others.map(x => ({ v: x[KR.ml()], key: x.w })));
};
/* radical -> meaning, meaning -> radical */
B.rad = (P) => {
  const r = KR.shuffle(P.rs)[0], name = KR.pname(r), seen = new Set([name]);
  const rest = KR.shuffle(KR.radicals).filter(x => { const n = KR.pname(x); if (x === r || seen.has(n)) return false; seen.add(n); return true; });
  if (Math.random() < .5) return fin({ type: "rad", id: "", prompt: { r }, explain: { r } }, { v: name, key: r }, rest.map(x => ({ v: KR.pname(x), key: x })));
  return fin({ type: "radm", id: "", prompt: { m: name }, explain: { r } }, { v: r, key: r, big: 1 }, rest.map(x => ({ v: x, key: x, big: 1 })));
};
/* sentence with a blank */
B.blank = (P) => {
  const okW = new Set(P.ws.map(w => w.w));
  let pool = KR.blanks.filter(b => okW.has(b.e.w) && b.e.ks.length);
  const sentences = a => new Set(a.map(b => b.si + "|" + b.ji)).size;      // one question per sentence, so count sentences
  if (sentences(pool) < 10) pool = pool.concat(KR.blanks.filter(b => b.e.ks.length && !okW.has(b.e.w)));
  const b = KR.shuffle(pool)[0], w = b.e;
  const others = KR.shuffle(KR.WL.filter(x => x.w !== w.w && x.ks.length)).map(x => ({ v: x.w, key: x.w, big: 1 }));
  const near = kanjiOpts(w);
  return fin({ type: "blank", sig: "blank|" + b.si + "|" + b.ji, id: "w:" + w.w, prompt: { parts: b.parts, pi: b.pi, tr: b.tr }, explain: { w: w.w } }, { v: w.w, key: w.w, big: 1 }, near.slice(0, 1).concat(others));
};

Q.modes = {
  words: ["wread", "rword", "wmean"],
  kanji: ["kmean", "mkanji"],
  radicals: ["rad"],
  sentences: ["blank"],
  mixed: ["wread", "kmean", "rword", "wmean", "rad", "blank", "mkanji"]
};

Q.build = (mode, n) => {
  const P = Q.pools(), kinds = Q.modes[mode] || Q.modes.mixed, out = [], seen = new Set();
  let guard = 0;
  while (out.length < n && guard++ < n * 12) {
    let kind = kinds[out.length % kinds.length];
    if (mode === "mixed") kind = kinds[Math.floor(Math.random() * kinds.length)];
    let q;
    try { q = B[kind](P); } catch (e) { continue; }
    if (!q || q.options.length < 2 || q.answer < 0) continue;
    const sig = q.sig || (q.type + "|" + JSON.stringify(q.prompt).slice(0, 80));
    if (seen.has(sig)) continue; seen.add(sig); out.push(q);
  }
  return { qs: out, preview: P.preview };
};
})();
