/* Read: short stories. Words made only of kanji you have learned read normally; new ones are underlined. Tap any word for its card. */
(function () {
"use strict";
const KR = window.KR, P = KR.P, esc = KR.esc;
let open = -1;

/* how much of a story you can already read */
KR.storyStats = si => {
  const st = KR.stories[si], seen = new Set();
  st.s.forEach(x => KR.parseSent(x.jp).forEach(p => { if (p.e && p.e.ks.length) seen.add(p.e.w); }));
  const ws = [...seen].map(w => KR.W[w]), ok = ws.filter(P.readable).length;
  return { i: si, total: ws.length, ok, ratio: ws.length ? ok / ws.length : 1 };
};
const title = st => KR.S.lang === "ja" ? KR.rb(st.tj) : esc(KR.S.lang === "id" ? st.ti : st.t);

function sentence(x) {
  const parts = KR.parseSent(x.jp);
  const html = parts.map(p => {
    if (p.t != null) return esc(p.t);
    if (!p.e) return esc(p.surface);
    const known = P.readable(p.e), cls = "w" + (known || !p.e.ks.length ? "" : " new"), r = p.reading || p.e.r;
    const inner = p.e.ks.length ? `<ruby>${esc(p.surface)}<rt>${esc(r)}</rt></ruby>` : esc(p.surface);
    return `<span class="${cls}" role="button" tabindex="0" data-act="openW" data-w="${esc(p.e.w)}">${inner}</span>`;
  }).join("");
  const plain = parts.map(p => p.t != null ? p.t : p.surface).join("");
  return `<li class="sent"><div class="sj jp" lang="ja">${html}</div>${KR.S.tr ? `<div class="st muted" lang="${KR.ml()}">${esc(x[KR.ml()])}</div>` : ""}${KR.ui.speakBtn(plain)}</li>`;
}

KR.views.read = { render(el) {
  if (open >= 0) {
    const st = KR.stories[open], s = KR.storyStats(open);
    el.innerHTML = `
    <section class="pagehead"><div><button class="btn ghost sm" data-act="storyList">‹ ${KR.T("back")}</button><h1>${title(st)}</h1>
      <p class="muted small">${KR.T("read.stat", s.ok, s.total)}</p></div>
      <div class="seg" role="group"><button type="button" data-act="flag" data-key="furi" aria-pressed="${String(KR.S.furi)}">${KR.T("read.furi")}</button><button type="button" data-act="flag" data-key="tr" aria-pressed="${String(KR.S.tr)}">${KR.T("read.tr")}</button></div>
    </section>
    <p class="note">${KR.T("read.hint")}</p>
    <ol class="story-list">${st.s.map(sentence).join("")}</ol>
    <div class="actions">${P.isRead(open) ? `<span class="okmark">✓ ${KR.T("read.done")}</span>` : `<button class="btn primary" data-act="markRead" data-i="${open}">${KR.T("read.mark")}</button>`}
      <button class="btn" data-act="startQuiz" data-mode="sentences">${KR.T("read.quiz")}</button></div>`;
    return;
  }
  el.innerHTML = `
  <section class="pagehead"><div><h1>${KR.T("read.h")}</h1><p class="muted">${KR.T("read.p")}</p></div></section>
  <div class="cards">${KR.stories.map(st => {
    const s = KR.storyStats(st.i), pct = Math.round(100 * s.ratio);
    return `<button type="button" class="card story-card" data-act="openStory" data-i="${st.i}">
      <span class="sc-t">${title(st)}</span>
      <span class="sc-j jp" lang="ja">${esc(KR.parseSent(st.s[0].jp).map(p => p.t != null ? p.t : p.surface).join(""))}</span>
      <div class="bar"><b style="width:${pct}%"></b></div>
      <span class="muted small">${KR.T("read.stat", s.ok, s.total)}${P.isRead(st.i) ? " · ✓" : ""}</span></button>`;
  }).join("")}</div>`;
} };

KR.acts.openStory = d => { open = +d.i; if (location.hash !== "#/read") location.hash = "#/read"; else KR.ui.refresh(); window.scrollTo(0, 0); };
KR.acts.storyList = () => { open = -1; KR.ui.refresh(); window.scrollTo(0, 0); };
KR.acts.markRead = d => { P.markRead(+d.i); KR.toast(KR.plain("read.doneToast")); KR.ui.refresh(); };
})();
