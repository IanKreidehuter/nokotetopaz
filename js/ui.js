/* UI shell: routing, tabs, the sheet (modal card) stack, settings and the click handler every view uses. */
(function () {
"use strict";
const KR = window.KR, $ = KR.$, $$ = KR.$$, ui = KR.ui;
KR.acts = {}; KR.sheets = {};
const TABS = [["home", "今"], ["radicals", "部"], ["kanji", "字"], ["review", "復"], ["read", "読"], ["quiz", "試"]];
const stack = [];
let current = "home";

const parse = () => { const m = (location.hash || "").match(/^#\/(\w+)/); return m && KR.views[m[1]] ? m[1] : "home"; };

/* ---------- sheet ---------- */
const dlg = () => $("#sheet");
function paintSheet(keepScroll) {
  const top = stack[stack.length - 1]; if (!top) return;
  const f = KR.sheets[top.type]; if (!f) return;
  const d = dlg(), prev = keepScroll ? $(".sheet-body", d) : null, y = prev ? prev.scrollTop : 0;
  d.innerHTML = `<div class="sheet-bar">${stack.length > 1 ? `<button class="ibtn" data-act="back" aria-label="${KR.esc(KR.plain("back"))}">‹</button>` : "<span></span>"}<button class="ibtn" data-act="closeSheet" aria-label="${KR.esc(KR.plain("close"))}">✕</button></div><div class="sheet-body">${f(top.id)}</div>`;
  if (!d.open) d.showModal();
  const b = $(".sheet-body", d); if (b) b.scrollTop = y;
}
ui.open = (type, id) => { stack.push({ type, id }); paintSheet(false); };
ui.back = () => { stack.pop(); stack.length ? paintSheet(false) : ui.close(); };
ui.close = () => { stack.length = 0; const d = dlg(); if (d && d.open) d.close(); };
ui.refresh = () => { const y = window.scrollY; ui.render(); window.scrollTo(0, y); };

/* ---------- shell ---------- */
ui.render = () => {
  document.documentElement.lang = KR.S.lang;
  document.body.classList.toggle("nofuri", !KR.S.furi);
  document.title = KR.plain("appTitle");
  $("#brandT").innerHTML = KR.T("appName");
  $$("#langSeg button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === KR.S.lang)));
  $("#gear").setAttribute("aria-label", KR.plain("settings"));
  const due = KR.P.due().length;
  $("#tabs").innerHTML = TABS.map(([n, g]) => `<a href="#/${n}" class="tab"${n === current ? ' aria-current="page"' : ""}><span class="tab-g" aria-hidden="true">${g}</span><span class="tab-l">${KR.T("tab." + n)}</span>${n === "review" && due ? `<span class="badge" aria-label="${due}">${due > 99 ? "99+" : due}</span>` : ""}</a>`).join("");
  KR.views[current].render($("#main"));
  if (stack.length) paintSheet(true);
};
window.addEventListener("hashchange", () => { current = parse(); ui.close(); ui.render(); window.scrollTo(0, 0); });
ui.start = () => {
  const d = dlg();
  d.addEventListener("click", e => { if (e.target === d) ui.close(); });     // a tap on the dim area closes the card
  d.addEventListener("close", () => { stack.length = 0; });                  // Esc also lands here
  current = parse(); ui.render();
};

/* ---------- one click handler for everything ---------- */
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]"); if (!el) return;
  const f = KR.acts[el.dataset.act]; if (f) { if (el.tagName === "A") e.preventDefault(); f(el.dataset, el, e); }
});
document.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[role=button][data-act]")) { e.preventDefault(); e.target.click(); }
});

/* ---------- actions ---------- */
const A = KR.acts;
A.openK = d => ui.open("kanji", d.k);
A.openW = d => ui.open("word", d.w);
A.openR = d => ui.open("radical", d.r);
A.back = () => ui.back();
A.closeSheet = () => ui.close();
A.settings = () => ui.open("settings", "");
A.say = d => KR.speak(d.t);
A.go = d => { ui.close(); if (location.hash === "#/" + d.to) ui.render(); else location.hash = "#/" + d.to; };
A.lang = d => { KR.S.lang = d.v; KR.saveS(); ui.refresh(); };
A.mlang = d => { KR.S.mlang = d.v; KR.saveS(); ui.refresh(); };
A.flag = d => { KR.S[d.key] = !KR.S[d.key]; KR.saveS(); ui.refresh(); };
A.goal = d => { KR.S.goal = +d.v; KR.saveS(); ui.refresh(); };
A.export = () => {
  const blob = new Blob([JSON.stringify(KR.P.export(), null, 1)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "kanji-reader-progress.json";
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
A.reset = () => { if (confirm(KR.plain("resetAsk"))) { KR.P.reset(); KR.toast(KR.plain("resetDone")); ui.refresh(); } };
document.addEventListener("change", e => {
  if (e.target.id !== "importFile" || !e.target.files[0]) return;
  const r = new FileReader();
  r.onload = () => { try { KR.P.import(JSON.parse(r.result)); KR.toast(KR.plain("importOk")); ui.refresh(); } catch (x) { KR.toast(KR.plain("importBad")); } };
  r.readAsText(e.target.files[0]); e.target.value = "";
});

/* learn / unlearn a kanji from its card */
A.learnK = d => { KR.P.learn(d.k); const n = KR.WL.filter(w => (KR.KIDX[d.k] || []).includes(w) && KR.P.readable(w)).length; KR.toast(KR.plain("learnedToast", n)); ui.refresh(); };
A.unlearnK = d => { KR.P.unlearn(d.k); ui.refresh(); };
A.toggleRad = d => { KR.P.toggleRad(d.r); ui.refresh(); };
A.toggleReview = d => { KR.P.has(d.id) ? KR.P.drop(d.id) : KR.P.enroll(d.id); ui.refresh(); };

/* ---------- settings sheet ---------- */
const seg = (act, key, cur, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button type="button" data-act="${act}" data-v="${v}"${key ? ` data-key="${key}"` : ""} aria-pressed="${String(cur === v)}">${l}</button>`).join("")}</div>`;
const sw = (key, label, note) => `<label class="sw"><span><b>${KR.T(label)}</b>${note ? `<small>${KR.T(note)}</small>` : ""}</span><button type="button" role="switch" data-act="flag" data-key="${key}" aria-checked="${String(!!KR.S[key])}" aria-label="${KR.esc(KR.plain(label))}"><i></i></button></label>`;
KR.sheets.settings = () => `
  <h2>${KR.T("settings")}</h2>
  <div class="row"><b>${KR.T("set.lang")}</b>${seg("lang", "", KR.S.lang, [["id", "Indonesia"], ["en", "English"], ["ja", "日本語"]])}</div>
  ${KR.S.lang === "ja" ? `<div class="row"><b>${KR.T("set.mlang")}</b><small>${KR.T("set.mlangNote")}</small>${seg("mlang", "", KR.S.mlang, [["id", "Indonesia"], ["en", "English"]])}</div>` : ""}
  ${sw("furi", "set.furi", "set.furiNote")}
  ${sw("tr", "set.tr", "set.trNote")}
  ${KR.canSpeak ? sw("tts", "set.tts", "set.ttsNote") : ""}
  <div class="row"><b>${KR.T("set.goal")}</b><small>${KR.T("set.goalNote")}</small>${seg("goal", "", String(KR.S.goal), [["3", "3"], ["5", "5"], ["10", "10"]])}</div>
  <div class="row"><b>${KR.T("set.data")}</b><small>${KR.T("set.dataNote")}</small>
    <div class="btns"><button class="btn" data-act="export">${KR.T("set.export")}</button><label class="btn">${KR.T("set.import")}<input type="file" id="importFile" accept="application/json,.json" hidden></label><button class="btn warn" data-act="reset">${KR.T("set.reset")}</button></div></div>`;
})();
