/* The cards that open when you tap a kanji, a word or a radical. */
(function () {
"use strict";
const KR = window.KR, esc = KR.esc, D = KR.data, P = KR.P, ui = KR.ui;

/* ---------- shared small pieces ---------- */
ui.wordChip = w => `<button type="button" class="wchip${P.readable(w) ? "" : " lock"}" data-act="openW" data-w="${esc(w.w)}"><span class="jp wj"><ruby>${esc(w.w)}<rt>${esc(w.r)}</rt></ruby></span><span class="wm">${esc(w[KR.ml()])}</span></button>`;
ui.kchip = k => `<button type="button" class="kchip${P.isLearned(k) ? " done" : ""}" data-act="openK" data-k="${k}"><span class="kg">${k}</span><span class="km">${esc(KR.kshort(k))}</span></button>`;
ui.speakBtn = (t, label) => KR.canSpeak && KR.S.tts ? `<button type="button" class="ibtn sm" data-act="say" data-t="${esc(t)}" aria-label="${esc(label || KR.plain("listen"))}">🔊</button>` : "";
const pieceChip = p => {
  const pc = KR.piece(p); if (!pc) return `<span class="pchip"><span class="kg">${esc(p)}</span></span>`;
  const isK = pc.kanji && !pc.radical, act = isK ? `data-act="openK" data-k="${p}"` : D.pieces[p] ? `data-act="openR" data-r="${p}"` : "";
  const tag = pc.radical ? `<small class="tag">${KR.T("k.radical")}</small>` : "";
  const nm = esc(KR.shortMean(pc[KR.ml()]));
  return act ? `<button type="button" class="pchip${pc.radical ? " rad" : ""}" ${act}><span class="kg">${esc(p)}</span><span class="km">${nm}</span>${tag}</button>` : `<span class="pchip"><span class="kg">${esc(p)}</span><span class="km">${nm}</span></span>`;
};

/* the picture story of a kanji as HTML: written story, or one built from its pieces, or a "learn it whole" line */
ui.storyText = k => {
  const m = KR.mnemo(k); if (m) return esc(m);
  const parts = KR.partsOf(k);
  return parts.length ? KR.T("k.built", parts.map(p => `${p} ${KR.pname(p) || ""}`.trim()).join(" + "), KR.kshort(k)) : KR.T("k.whole");
};

/* ---------- kanji ---------- */
KR.sheets.kanji = k => {
  const o = KR.K[k]; if (!o) return "";
  const done = P.isLearned(k), parts = KR.partsOf(k), words = KR.sortWords(KR.KIDX[k] || []);
  const rd = (arr, lab) => arr.length ? `<div class="rd"><span class="lab">${lab}</span>${arr.map(r => `<button type="button" class="chip jp" data-act="say" data-t="${esc(r.replace(/[.\-]/g, ""))}">${esc(r)}</button>`).join("")}</div>` : "";
  const ser = KR.series(k), mates = ser ? ser.m.filter(x => x !== k) : [], looks = KR.looks(k);
  const pk = D.pieces[k] && D.pieces[k][0] === "r";
  return `
  <div class="khead">
    <div class="bigk" lang="ja">${k}</div>
    <div><h2>${esc(KR.kmean(k))}</h2><p class="muted small">${esc(KR.chLabel(o.ch))}${done ? " · " + KR.T("k.learned") : ""}</p></div>
  </div>
  ${rd(o.on, "音 on")}${rd(o.kun, "訓 kun")}
  ${parts.length ? `<h3>${KR.T("k.pieces")}</h3><div class="pieces">${parts.map(pieceChip).join('<span class="plus">+</span>')}</div>` : ""}
  <h3>${KR.T("k.story")}</h3><p class="story">${ui.storyText(k)}</p><p class="muted small aid">${KR.T("k.aid")}</p>
  ${pk ? `<p class="note"><button type="button" class="btn sm" data-act="openR" data-r="${k}">${KR.T("k.alsoRad")}</button></p>` : ""}
  ${ser ? `<h3>${KR.T("k.sound")}</h3><p class="small">${KR.T("k.soundText", ser.p, ser.s)}</p>${mates.length ? `<div class="kchips">${mates.map(ui.kchip).join("")}</div>` : ""}` : ""}
  ${looks.length ? `<h3>${KR.T("k.looks")}</h3><div class="kchips">${looks.map(ui.kchip).join("")}</div>` : ""}
  <h3>${KR.T("k.words")}</h3>
  <div class="wchips">${words.slice(0, 16).map(ui.wordChip).join("") || `<p class="muted small">${KR.T("k.noWords")}</p>`}</div>
  ${words.length > 16 ? `<p class="muted small">${KR.T("k.more", words.length - 16)}</p>` : ""}
  <div class="actions">${done
    ? `<span class="okmark">✓ ${KR.T("k.learned")}</span><button type="button" class="btn ghost" data-act="unlearnK" data-k="${k}">${KR.T("k.undo")}</button>`
    : `<button type="button" class="btn primary big" data-act="learnK" data-k="${k}">${KR.T("k.learn")}</button><p class="muted small">${KR.T("k.learnNote")}</p>`}</div>`;
};

/* ---------- word ---------- */
KR.sheets.word = key => {
  const w = KR.W[key]; if (!w) return "";
  const other = KR.ml() === "id" ? w.en : w.id, ok = P.readable(w), missing = w.ks.filter(k => !P.isLearned(k)), why = KR.why(w.w);
  return `
  <div class="whead">
    <div class="bigw jp" lang="ja"><ruby>${esc(w.w)}<rt>${esc(w.r)}</rt></ruby></div>
    ${ui.speakBtn(w.r)}
  </div>
  <h2>${esc(w[KR.ml()])}</h2>
  <p class="muted small" lang="${KR.ml()}">${esc(other)}</p>
  ${w.ks.length ? `<h3>${KR.T("w.kanji")}</h3><div class="kchips">${w.ks.map(ui.kchip).join("")}</div>` : ""}
  ${why ? `<h3>${KR.T("w.why")}</h3><p class="story">${esc(why)}</p>` : ""}
  <div class="actions">${ok
    ? `<span class="okmark">✓ ${KR.T("w.canRead")}</span><button type="button" class="btn${P.has("w:" + w.w) ? " ghost" : " primary"}" data-act="toggleReview" data-id="w:${esc(w.w)}">${P.has("w:" + w.w) ? KR.T("w.inRev") : KR.T("w.addRev")}</button>`
    : `<p class="note">${KR.T("w.needs", missing.length)}</p><div class="kchips">${missing.map(ui.kchip).join("")}</div>`}</div>`;
};

/* ---------- radical / piece ---------- */
KR.sheets.radical = r => {
  const p = KR.piece(r); if (!p) return "";
  const ks = KR.kanjiWith(r), done = P.isRadLearned(r), pic = KR.ml() === "id" ? p.picId : p.picEn;
  return `
  <div class="khead">
    <div class="bigk" lang="ja">${esc(r)}</div>
    <div><h2>${esc(p[KR.ml()])}</h2><p class="muted small">${p.radical ? KR.T("k.radical") : KR.T("r.piece")}${p.ja ? ` · <span class="jp">${esc(p.ja)}</span>` : ""}${done ? " · " + KR.T("k.learned") : ""}</p></div>
    ${p.ja ? ui.speakBtn(p.ja) : ""}
  </div>
  ${pic ? `<h3>${KR.T("r.pic")}</h3><p class="story">${esc(pic)}</p>` : ""}
  <h3>${KR.T("r.kanji")} <span class="muted">(${ks.length})</span></h3>
  <div class="kchips">${ks.slice(0, 48).map(ui.kchip).join("") || `<p class="muted small">${KR.T("r.none")}</p>`}</div>
  ${ks.length > 48 ? `<p class="muted small">${KR.T("k.more", ks.length - 48)}</p>` : ""}
  <div class="actions">
    ${p.radical ? `<button type="button" class="btn${done ? " ghost" : " primary"}" data-act="toggleRad" data-r="${esc(r)}">${done ? "✓ " + KR.T("r.learned") : KR.T("r.learn")}</button>` : ""}
    ${KR.K[r] ? `<button type="button" class="btn" data-act="openK" data-k="${r}">${KR.T("r.asKanji")}</button>` : ""}
  </div>`;
};
})();
