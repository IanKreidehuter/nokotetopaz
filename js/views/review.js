/* Review: spaced repetition. Items you forget come back tomorrow; items you remember come back later and later. */
(function () {
"use strict";
const KR = window.KR, P = KR.P, esc = KR.esc, SIZE = 20;
let S = null;                                           // the running session, or null

const resolve = id => id.startsWith("k:") ? (KR.K[id.slice(2)] ? { t: "k", k: id.slice(2) } : null) : (KR.W[id.slice(2)] ? { t: "w", w: KR.W[id.slice(2)] } : null);
const nextDue = () => { const ds = P.dueDates(); return ds.length ? Math.max(0, Math.min(...ds) - KR.today()) : null; };

function start(ahead) {
  let ids = P.due();
  if (ahead || !ids.length) ids = KR.shuffle(Object.keys(P.all())).slice(0, 10);
  ids = ids.filter(id => resolve(id)).slice(0, SIZE);
  if (!ids.length) return;
  S = { q: ids, i: 0, shown: false, retry: new Set(), right: 0, wrong: 0, miss: [], firstPass: ids.length };
  KR.ui.refresh();
}
const hist = () => { const b = P.boxes(), m = Math.max(1, ...b); return `<div class="hist" aria-hidden="true">${b.map((n, i) => `<div><i style="height:${Math.round(100 * n / m)}%"></i><span>${i + 1}</span></div>`).join("")}</div>`; };

function menu(el) {
  const due = P.due().length, tot = P.total(), nd = nextDue();
  el.innerHTML = `
  <section class="pagehead"><div><h1>${KR.T("rev.h")}</h1><p class="muted">${KR.T("rev.p")}</p></div></section>
  <div class="card center">
    ${tot === 0 ? `<p class="state">${KR.T("rev.empty")}</p><button class="btn primary" data-act="go" data-to="kanji">${KR.T("rev.toKanji")}</button>`
      : due ? `<p><b class="big-n">${due}</b> ${KR.T("home.dueWord")}</p><button class="btn primary big" data-act="revStart">${KR.T("rev.start")}</button>`
      : `<p class="state">${KR.T("rev.done")}</p><p class="muted small">${nd === 1 ? KR.T("rev.tomorrow") : KR.T("rev.inDays", nd)}</p><button class="btn" data-act="revAhead">${KR.T("rev.ahead")}</button>`}
  </div>
  ${tot ? `<div class="card"><h2>${KR.T("rev.boxes")}</h2><p class="muted small">${KR.T("rev.boxesNote")}</p>${hist()}<p class="muted small">${KR.T("rev.total", tot)}</p></div>` : ""}`;
}

function card(el) {
  const id = S.q[S.i], it = resolve(id), isRetry = S.retry.has(id) && S.i >= S.firstPass;
  const front = it.t === "k"
    ? `<div class="bigk" lang="ja">${it.k}</div><p class="muted">${KR.T("rev.askK")}</p>`
    : `<div class="bigw jp" lang="ja">${esc(it.w.w)}</div><p class="muted">${KR.T("rev.askW")}</p>`;
  let back = "";
  if (it.t === "k") {
    const o = KR.K[it.k], ws = KR.sortWords(KR.KIDX[it.k] || []).slice(0, 3);
    back = `<h2>${esc(KR.kmean(it.k))}</h2>
      <p class="jp">${o.on.length ? "音 " + esc(o.on.join("・")) : ""}${o.on.length && o.kun.length ? " &nbsp; " : ""}${o.kun.length ? "訓 " + esc(o.kun.join("・")) : ""}</p>
      <p class="story">${KR.ui.storyText(it.k)}</p>
      <div class="wchips">${ws.map(KR.ui.wordChip).join("")}</div>`;
  } else {
    const w = it.w;
    back = `<div class="bigw jp" lang="ja"><ruby>${esc(w.w)}<rt>${esc(w.r)}</rt></ruby></div><h2>${esc(w[KR.ml()])}</h2>
      ${KR.why(w.w) ? `<p class="story">${esc(KR.why(w.w))}</p>` : ""}${KR.ui.speakBtn(w.r)}`;
  }
  el.innerHTML = `
  <section class="pagehead"><div><h1>${KR.T("rev.h")}</h1></div><button class="btn ghost sm" data-act="revQuit">${KR.T("rev.quit")}</button></section>
  <div class="prog"><div class="bar"><b style="width:${Math.round(100 * S.i / S.q.length)}%"></b></div><span class="small muted">${S.i + 1} / ${S.q.length}</span></div>
  <div class="card flash">
    ${S.shown ? back : front}
    ${S.shown
      ? `<div class="grade"><button class="btn bad" data-act="revGrade" data-ok="0">✗ ${KR.T("rev.again")} <kbd>1</kbd></button><button class="btn good" data-act="revGrade" data-ok="1">✓ ${KR.T("rev.good")} <kbd>2</kbd></button></div>`
      : `<button class="btn primary big" data-act="revShow">${KR.T("rev.show")} <kbd>␣</kbd></button>`}
  </div>
  ${isRetry ? `<p class="muted small center">${KR.T("rev.retryNote")}</p>` : ""}`;
}

function end(el) {
  el.innerHTML = `
  <section class="pagehead"><div><h1>${KR.T("rev.h")}</h1></div></section>
  <div class="card center"><p class="state">${KR.T("rev.sessionDone")}</p>
    <p><b class="big-n good">${S.right}</b> ✓ &nbsp; <b class="big-n bad">${S.wrong}</b> ✗</p>
    ${S.miss.length ? `<p class="muted small">${KR.T("rev.missed")}</p><div class="kchips">${S.miss.map(id => { const it = resolve(id); return it.t === "k" ? KR.ui.kchip(it.k) : KR.ui.wordChip(it.w); }).join("")}</div>` : ""}
    <div class="actions"><button class="btn primary" data-act="revQuit">${KR.T("rev.finish")}</button></div></div>`;
}

KR.views.review = { render(el) { if (!S) return menu(el); if (S.i >= S.q.length) return end(el); card(el); } };

const A = KR.acts;
A.revStart = () => start(false);
A.revAhead = () => start(true);
A.revQuit = () => { S = null; KR.ui.refresh(); };
A.revShow = () => { if (S) { S.shown = true; KR.ui.refresh(); } };
A.revGrade = d => {
  if (!S) return;
  const id = S.q[S.i], ok = d.ok === "1", retry = S.retry.has(id) && S.i >= S.firstPass;
  if (!retry) {
    P.grade(id, ok);
    if (ok) S.right++; else { S.wrong++; S.miss.push(id); S.retry.add(id); S.q.push(id); }
  }
  S.i++; S.shown = false; KR.ui.refresh();
};
/* keyboard: space shows, 1 and 2 grade */
document.addEventListener("keydown", e => {
  if (!S || location.hash !== "#/review" || document.querySelector("dialog[open]") || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || S.i >= S.q.length) return;
  if (!S.shown && (e.key === " " || e.key === "Enter")) { e.preventDefault(); A.revShow(); }
  else if (S.shown && (e.key === "1" || e.key === "2")) A.revGrade({ ok: e.key === "2" ? "1" : "0" });
});
})();
