/* Home: what to do today, and how far you have come. */
(function () {
"use strict";
const KR = window.KR, P = KR.P, esc = KR.esc;

const bar = (n, t) => `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${n}"><b style="width:${t ? Math.round(100 * n / t) : 0}%"></b></div>`;
const stat = (label, n, t) => `<div class="stat card"><span class="eyebrow">${KR.T(label)}</span><b class="num">${n}<small> / ${t}</small></b>${bar(n, t)}</div>`;

KR.views.home = { render(el) {
  const due = P.due().length, goal = KR.S.goal, today = P.learnedToday(), ln = P.learnedCount(), streak = P.streak();
  const rec = P.recommend(5), fresh = ln === 0 && P.radLearnedCount() === 0;
  const next = KR.storyStats ? KR.stories.map(s => KR.storyStats(s.i)).filter(s => !P.isRead(s.i)).sort((a, b) => b.ratio - a.ratio)[0] : null;

  el.innerHTML = `
  <section class="hero">
    <div>
      <p class="eyebrow">${KR.T("home.eyebrow")}</p>
      <h1>${KR.T(fresh ? "home.hFresh" : "home.h")}</h1>
      <p class="muted">${KR.T(fresh ? "home.pFresh" : "home.p")}</p>
    </div>
    <div class="streak card" title="${esc(KR.plain("home.streak"))}"><b class="num">${streak}</b><span class="small">${KR.T("home.streak")}</span></div>
  </section>

  <section class="grid2">
    <div class="card today">
      <h2>${KR.T("home.review")}</h2>
      ${due ? `<p><b class="big-n">${due}</b> ${KR.T("home.dueWord")}</p><button class="btn primary" data-act="go" data-to="review">${KR.T("home.startReview")}</button>`
            : `<p class="muted">${KR.T(P.total() ? "home.caughtUp" : "home.noDeck")}</p>`}
    </div>
    <div class="card today">
      <h2>${KR.T("home.newToday")}</h2>
      <p><b class="big-n">${today}</b> <span class="muted">/ ${goal}</span></p>
      ${bar(Math.min(today, goal), goal)}
      <p class="muted small">${KR.T(today >= goal ? "home.goalMet" : "home.goalMore")}</p>
    </div>
  </section>

  <section class="stats">
    ${stat("home.sKanji", ln, KR.KL.length)}
    ${stat("home.sWords", P.readableCount(), KR.WL.length)}
    ${stat("home.sRad", P.radLearnedCount(), KR.radicals.length)}
  </section>

  <section>
    <div class="sec-h"><h2>${KR.T("home.next")}</h2><a class="link" href="#/kanji">${KR.T("home.allKanji")}</a></div>
    ${fresh ? `<p class="note">${KR.T("home.startHint")} <button class="btn sm" data-act="go" data-to="radicals">${KR.T("home.toRad")}</button></p>` : ""}
    <div class="kchips big">${rec.map(KR.ui.kchip).join("") || `<p class="muted">${KR.T("home.allDone")}</p>`}</div>
  </section>

  ${next ? `<section class="card readnext"><div><h2>${KR.T("home.read")}</h2><p class="muted small">${KR.T("home.readStat", next.ok, next.total)}</p></div><button class="btn" data-act="openStory" data-i="${next.i}">${KR.T("home.readGo")}</button></section>` : ""}

  <section class="card">
    <h2>${KR.T("method.h")}</h2>
    <ol class="steps">
      <li><b>${KR.T("method.1h")}</b><span>${KR.T("method.1p")}</span><button class="btn sm" data-act="go" data-to="radicals">${KR.T("tab.radicals")}</button></li>
      <li><b>${KR.T("method.2h")}</b><span>${KR.T("method.2p")}</span><button class="btn sm" data-act="go" data-to="kanji">${KR.T("tab.kanji")}</button></li>
      <li><b>${KR.T("method.3h")}</b><span>${KR.T("method.3p")}</span><button class="btn sm" data-act="go" data-to="read">${KR.T("tab.read")}</button></li>
      <li><b>${KR.T("method.4h")}</b><span>${KR.T("method.4p")}</span><button class="btn sm" data-act="go" data-to="review">${KR.T("tab.review")}</button></li>
    </ol>
  </section>`;
} };
})();
