/* Kanji: every kanji in the list, grouped by chapter, with search. */
(function () {
"use strict";
const KR = window.KR, P = KR.P, esc = KR.esc;
const st = { q: "", f: "all", ch: "all" };
const kata = s => String(s).replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).toLowerCase();
const hay = {};
const hayOf = k => hay[k] || (hay[k] = kata([k, KR.K[k].id, KR.K[k].en, ...KR.K[k].on, ...KR.K[k].kun, ...(KR.KIDX[k] || []).flatMap(w => [w.w, w.r, w.id, w.en])].join(" ")));

function list() {
  const q = kata(st.q.trim()), out = [];
  KR.CHAPTERS.forEach(c => {
    if (st.ch !== "all" && +st.ch !== c) return;
    const ks = KR.KL.filter(k => KR.K[k].ch === c && (st.f === "all" || (st.f === "learned") === P.isLearned(k)) && (!q || hayOf(k).includes(q)));
    if (!ks.length) return;
    out.push(`<section><h2 class="grp">${esc(KR.chLabel(c))} <span class="muted">${ks.length}</span></h2><div class="kgrid">${ks.map(k => `<button type="button" class="ktile${P.isLearned(k) ? " done" : ""}" data-act="openK" data-k="${k}"><span class="kg" lang="ja">${k}</span><span class="km">${esc(KR.kshort(k))}</span></button>`).join("")}</div></section>`);
  });
  return out.join("") || `<p class="state">${KR.T("kan.none")}</p>`;
}

KR.views.kanji = { render(el) {
  const n = P.learnedCount();
  el.innerHTML = `
  <section class="pagehead"><div><h1>${KR.T("kan.h")}</h1><p class="muted">${KR.T("kan.p", n, KR.KL.length)}</p></div></section>
  <div class="toolbar">
    <input id="q" type="search" value="${esc(st.q)}" placeholder="${esc(KR.plain("kan.search"))}" aria-label="${esc(KR.plain("kan.search"))}" autocomplete="off">
    <div class="seg" role="group">${[["all", "kan.fAll"], ["new", "kan.fNew"], ["learned", "kan.fDone"]].map(([v, l]) => `<button type="button" data-act="kFilter" data-v="${v}" aria-pressed="${String(st.f === v)}">${KR.T(l)}</button>`).join("")}</div>
    <select id="chsel" aria-label="${esc(KR.plain("kan.chapter"))}"><option value="all">${KR.T("kan.allCh")}</option>${KR.CHAPTERS.map(c => `<option value="${c}"${String(st.ch) === String(c) ? " selected" : ""}>${esc(KR.chLabel(c))}</option>`).join("")}</select>
  </div>
  <div id="klist">${list()}</div>`;
  el.querySelector("#q").addEventListener("input", e => { st.q = e.target.value; el.querySelector("#klist").innerHTML = list(); });
  el.querySelector("#chsel").addEventListener("change", e => { st.ch = e.target.value; el.querySelector("#klist").innerHTML = list(); });
} };
KR.acts.kFilter = d => { st.f = d.v; KR.ui.refresh(); };
})();
