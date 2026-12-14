/* Quiz: ten questions per round. Answers feed the review schedule. */
(function () {
"use strict";
const KR = window.KR, P = KR.P, esc = KR.esc, LEN = 10;
let R = null;                                           // the running round
const MODES = [["words", "字"], ["kanji", "漢"], ["radicals", "部"], ["sentences", "文"], ["mixed", "混"]];

function prompt(q) {
  const p = q.prompt, ask = KR.T("q." + q.type, p.m || "", p.r || "");
  switch (q.type) {
    case "kmean": return `<p class="ask">${ask}</p><div class="bigk" lang="ja">${p.k}</div>`;
    case "mkanji": return `<p class="ask">${ask}</p>`;
    case "wread": return `<p class="ask">${ask}</p><div class="bigw jp" lang="ja">${esc(p.w)}</div>`;
    case "wmean": return `<p class="ask">${ask}</p><div class="bigw jp" lang="ja"><ruby>${esc(p.w)}<rt>${esc(p.r)}</rt></ruby></div>`;
    case "rword": return `<p class="ask">${ask}</p>`;
    case "rad": return `<p class="ask">${ask}</p><div class="bigk" lang="ja">${esc(p.r)}</div>`;
    case "radm": return `<p class="ask">${ask}</p>`;
    case "blank": {
      const s = p.parts.map((x, i) => x.t != null ? esc(x.t) : i === p.pi ? '<span class="gap">＿＿</span>' : esc(x.surface)).join("");
      return `<p class="ask">${ask}</p><div class="sj jp" lang="ja">${s}</div>${KR.S.tr ? `<p class="muted" lang="${KR.ml()}">${esc(p.tr[KR.ml()])}</p>` : ""}`;
    }
  }
  return "";
}
function explain(q) {
  const e = q.explain;
  if (e.k) return `<div class="exp"><span class="bigk sm" lang="ja">${e.k}</span><div><b>${esc(KR.kmean(e.k))}</b><p class="small jp">${esc(KR.K[e.k].on.join("・"))} ${esc(KR.K[e.k].kun.join("・"))}</p><p class="small">${esc(KR.mnemo(e.k))}</p></div></div>`;
  if (e.w) { const w = KR.W[e.w]; return `<div class="exp"><span class="bigw sm jp" lang="ja"><ruby>${esc(w.w)}<rt>${esc(w.r)}</rt></ruby></span><div><b>${esc(w[KR.ml()])}</b><p class="small">${esc(KR.why(w.w))}</p></div></div>`; }
  if (e.r) { const p = KR.piece(e.r); return `<div class="exp"><span class="bigk sm" lang="ja">${esc(e.r)}</span><div><b>${esc(p[KR.ml()])}</b><p class="small">${esc(KR.ml() === "id" ? p.picId : p.picEn)}</p></div></div>`; }
  return "";
}

function menu(el) {
  const P0 = KR.Q.pools();
  el.innerHTML = `
  <section class="pagehead"><div><h1>${KR.T("quiz.h")}</h1><p class="muted">${KR.T("quiz.p")}</p></div></section>
  ${P0.preview ? `<p class="note">${KR.T("quiz.preview")}</p>` : ""}
  <div class="cards">${MODES.map(([m, g]) => `<button type="button" class="card modecard" data-act="startQuiz" data-mode="${m}"><span class="mg" aria-hidden="true">${g}</span><b>${KR.T("quiz.m." + m)}</b><span class="muted small">${KR.T("quiz.m." + m + ".d")}</span></button>`).join("")}</div>`;
}
function run(el) {
  const q = R.qs[R.i];
  el.innerHTML = `
  <section class="pagehead"><div><h1>${KR.T("quiz.h")}</h1></div><button class="btn ghost sm" data-act="quizQuit">${KR.T("rev.quit")}</button></section>
  <div class="prog"><div class="bar"><b style="width:${Math.round(100 * R.i / R.qs.length)}%"></b></div><span class="small muted">${R.i + 1} / ${R.qs.length}</span></div>
  <div class="card qcard">
    ${prompt(q)}
    <div class="opts">${q.options.map((o, i) => {
      const cls = R.picked == null ? "" : i === q.answer ? " good" : i === R.picked ? " bad" : "";
      return `<button type="button" class="opt${o.big ? " jp bigopt" : ""}${cls}" data-act="quizPick" data-i="${i}"${R.picked != null ? " disabled" : ""}><kbd>${i + 1}</kbd><span>${esc(o.v)}</span></button>`;
    }).join("")}</div>
    ${R.picked != null ? `<div class="fb ${R.picked === q.answer ? "good" : "bad"}" role="status"><b>${R.picked === q.answer ? "✓ " + KR.T("quiz.yes") : "✗ " + KR.T("quiz.no")}</b>${explain(q)}</div>
      <button class="btn primary" data-act="quizNext">${R.i === R.qs.length - 1 ? KR.T("quiz.finish") : KR.T("quiz.next")} <kbd>↵</kbd></button>` : ""}
  </div>`;
}
function end(el) {
  const n = R.qs.length, p = R.score / n, msg = p >= .9 ? "quiz.s1" : p >= .6 ? "quiz.s2" : "quiz.s3";
  el.innerHTML = `
  <section class="pagehead"><div><h1>${KR.T("quiz.h")}</h1></div></section>
  <div class="card center"><p class="state">${KR.T(msg)}</p><p><b class="big-n">${R.score}</b><span class="muted"> / ${n}</span></p>
    ${R.miss.length ? `<p class="muted small">${KR.T("quiz.practise")}</p><div class="kchips">${R.miss.map(q => q.explain.k ? KR.ui.kchip(q.explain.k) : q.explain.w ? KR.ui.wordChip(KR.W[q.explain.w]) : q.explain.r ? `<button type="button" class="kchip" data-act="openR" data-r="${esc(q.explain.r)}"><span class="kg">${esc(q.explain.r)}</span><span class="km">${esc(KR.pname(q.explain.r))}</span></button>` : "").join("")}</div>` : `<p class="muted">${KR.T("quiz.perfect")}</p>`}
    <div class="actions"><button class="btn primary" data-act="startQuiz" data-mode="${R.mode}">${KR.T("quiz.again")}</button><button class="btn" data-act="quizQuit">${KR.T("quiz.menu")}</button></div></div>`;
}

KR.views.quiz = { render(el) { if (!R) return menu(el); if (R.i >= R.qs.length) return end(el); run(el); } };

const A = KR.acts;
A.startQuiz = d => {
  const b = KR.Q.build(d.mode, LEN);
  if (b.qs.length < 3) { KR.toast(KR.plain("quiz.few")); return; }
  R = { mode: d.mode, qs: b.qs, i: 0, score: 0, miss: [], picked: null };
  if (location.hash !== "#/quiz") location.hash = "#/quiz"; else KR.ui.refresh();
  window.scrollTo(0, 0);
};
A.quizPick = d => {
  if (!R || R.picked != null) return;
  const q = R.qs[R.i]; R.picked = +d.i;
  const ok = R.picked === q.answer; if (ok) R.score++; else R.miss.push(q);
  if (q.id) P.gradeQuiz(q.id, ok); else P.bump();
  KR.ui.refresh();
};
A.quizNext = () => { if (!R || R.picked == null) return; R.i++; R.picked = null; KR.ui.refresh(); window.scrollTo(0, 0); };
A.quizQuit = () => { R = null; KR.ui.refresh(); };
document.addEventListener("keydown", e => {
  if (!R || location.hash !== "#/quiz" || document.querySelector("dialog[open]") || R.i >= R.qs.length) return;
  if (R.picked == null && /^[1-4]$/.test(e.key)) { const q = R.qs[R.i]; if (+e.key <= q.options.length) A.quizPick({ i: String(+e.key - 1) }); }
  else if (R.picked != null && e.key === "Enter") { e.preventDefault(); A.quizNext(); }
});
})();
