/* Progress: what you have learned, the spaced-review schedule, and what to learn next. */
(function () {
"use strict";
const KR = window.KR, st = KR.store;
const INT = [1, 2, 4, 8, 16, 32, 64];                      // days until the next review, by box 1..7
let learned = st.get("learned", {}), rlearned = st.get("rlearned", {}), srs = st.get("srs", {}), log = st.get("log", {}), read = st.get("read", {});
const save = () => { st.set("learned", learned); st.set("rlearned", rlearned); st.set("srs", srs); st.set("log", log); st.set("read", read); };

const P = KR.P = {
  isLearned: k => !!learned[k],
  isRadLearned: r => !!rlearned[r],
  learnedCount: () => Object.keys(learned).length,
  radLearnedCount: () => KR.radicals.filter(r => rlearned[r]).length,

  /* a word is readable when you have learned every kanji in it */
  readable: w => w.ks.every(k => learned[k]),
  readableCount: () => KR.WL.filter(P.readable).length,

  has: id => !!srs[id],
  box: id => srs[id] ? srs[id][0] : 0,
  enroll(id) { if (!srs[id]) srs[id] = [1, KR.today(), 0, 0]; },
  drop(id) { delete srs[id]; },

  learn(k) {
    learned[k] = KR.today(); P.enroll("k:" + k);
    /* bring in a few words that this kanji has just made readable */
    KR.sortWords(KR.KIDX[k] || []).filter(w => P.readable(w) && !P.has("w:" + w.w)).slice(0, 5).forEach(w => P.enroll("w:" + w.w));
    P.bump(); save();
  },
  unlearn(k) { delete learned[k]; delete srs["k:" + k]; save(); },
  toggleRad(r) { if (rlearned[r]) delete rlearned[r]; else { rlearned[r] = KR.today(); P.bump(); } save(); },

  due() { const t = KR.today(); return Object.keys(srs).filter(id => srs[id][1] <= t).sort((a, b) => srs[a][1] - srs[b][1]); },
  all: () => srs,
  dueDates: () => Object.values(srs).map(v => v[1]),
  total: () => Object.keys(srs).length,
  boxes() { const c = [0, 0, 0, 0, 0, 0, 0]; Object.values(srs).forEach(v => c[v[0] - 1]++); return c; },
  grade(id, ok) {
    const v = srs[id]; if (!v) return;
    if (ok) { v[0] = Math.min(v[0] + 1, 7); v[1] = KR.today() + INT[v[0] - 1]; v[2]++; }
    else { v[0] = 1; v[1] = KR.today(); v[3]++; }
    P.bump(); save();
  },
  /* a quiz answer: a miss sends the item back to box 1, a hit only counts when the item was actually due */
  gradeQuiz(id, ok) {
    const v = srs[id]; if (!v) return;
    if (!ok) P.grade(id, false);
    else if (v[1] <= KR.today()) P.grade(id, true);
    else P.bump();
  },
  weak: () => Object.keys(srs).filter(id => srs[id][3] > 0 && srs[id][0] <= 2),

  markRead(si) { read[si] = KR.today(); P.bump(); save(); },
  isRead: si => !!read[si],

  bump() { const t = KR.today(); log[t] = (log[t] || 0) + 1; },
  streak() {
    let d = KR.today(), n = 0;
    if (!log[d]) d--;
    while (log[d]) { n++; d--; }
    return n;
  },
  learnedToday() { const t = KR.today(); return Object.values(learned).filter(v => v === t).length; },

  /* what to learn next: stay near the current chapter, favour kanji that unlock the most words */
  recommend(n) {
    const left = KR.KL.filter(k => !learned[k]);
    if (!left.length) return [];
    const chs = KR.uniq(left.map(k => KR.K[k].ch)).sort((a, b) => a - b).slice(0, 2);
    const score = k => {
      let s = 0;
      (KR.KIDX[k] || []).forEach(w => {
        const un = w.ks.filter(x => !learned[x] && x !== k).length;
        s += un === 0 ? 1 : 0.15 / un;
      });
      KR.partsOf(k).forEach(p => { if (learned[p] || rlearned[p]) s += 0.3; });
      return s;
    };
    return left.filter(k => chs.includes(KR.K[k].ch)).sort((a, b) => score(b) - score(a) || KR.K[a].ch - KR.K[b].ch || KR.K[a].ord - KR.K[b].ord).slice(0, n);
  },

  export() { return { v: 1, S: KR.S, learned, rlearned, srs, log, read }; },
  import(o) {
    if (!o || o.v !== 1) throw new Error("bad file");
    learned = o.learned || {}; rlearned = o.rlearned || {}; srs = o.srs || {}; log = o.log || {}; read = o.read || {};
    if (o.S) Object.assign(KR.S, o.S);
    KR.saveS(); save();
  },
  reset() { learned = {}; rlearned = {}; srs = {}; log = {}; read = {}; save(); }
};
})();
