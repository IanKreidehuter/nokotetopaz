/* Radicals: the building blocks. Learn these first and every new kanji becomes a short story. */
(function () {
"use strict";
const KR = window.KR, D = KR.data, P = KR.P, esc = KR.esc;

KR.views.radicals = { render(el) {
  const n = P.radLearnedCount(), t = KR.radicals.length;
  el.innerHTML = `
  <section class="pagehead">
    <div><h1>${KR.T("rad.h")}</h1><p class="muted">${KR.T("rad.p")}</p></div>
    <div class="card mini"><b class="num">${n}<small> / ${t}</small></b><div class="bar"><b style="width:${Math.round(100 * n / t)}%"></b></div></div>
  </section>
  <p class="note">${KR.T("rad.tip")}</p>
  <div class="actions left"><button class="btn" data-act="startQuiz" data-mode="radicals">${KR.T("rad.quiz")}</button></div>
  ${D.radicalGroups.map(g => `
    <section>
      <h2 class="grp">${esc(D.groupNames[g.id][KR.S.lang])}</h2>
      <div class="rgrid">${g.items.map(r => {
        const done = P.isRadLearned(r), ct = KR.kanjiWith(r).length;
        return `<button type="button" class="rtile${done ? " done" : ""}" data-act="openR" data-r="${esc(r)}">
          <span class="rg" lang="ja">${esc(r)}</span><span class="rn">${esc(KR.pname(r))}</span>${ct ? `<span class="rc">${ct}</span>` : ""}${done ? '<i class="tick" aria-hidden="true">✓</i>' : ""}</button>`;
      }).join("")}</div>
    </section>`).join("")}`;
} };
})();
