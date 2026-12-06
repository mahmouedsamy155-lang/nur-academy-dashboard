/* home-students-stack.js — بند ٤١: طلاب كارت «البيانات العامة» تحت بعض (واحد ورا التاني)
   بدل جدول عريض بيتقطع. بنقرا نفس خلايا الجدول ونعرضها كروت مرصوصة،
   والجدول الأصلي بيتخفي — مش بنعمل رندر لداتا جديدة. */
(function () {
  "use strict";
  if (window.__nurHomeStack) return;
  window.__nurHomeStack = true;

  var CSS = [
    ".nur-stack{display:flex!important;flex-direction:column!important;gap:8px!important;padding:8px 12px 12px!important}",
    ".nur-stack-row{border:1px solid var(--border);border-radius:12px;padding:10px 12px;background:#fff}",
    ".nur-stack-sec{font-size:12px;font-weight:700;color:#8a6d1f;padding:8px 2px 0;text-align:right}",
    ".nur-stack-row .n{font-weight:700;font-size:13.5px;color:var(--foreground);display:flex;align-items:center;gap:8px}",
    ".nur-stack-row .m{font-size:11.5px;color:var(--muted-foreground);margin-top:3px;display:flex;flex-wrap:wrap;gap:4px 12px}",
    ".nur-stack-row .m b{font-weight:600;color:#6b6252}",
    ".nur-stack-row .av{width:26px;height:26px;border-radius:9999px;background:rgba(201,162,39,.14);color:#8a6d1f;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:none}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-stack-css")) return;
    var s = document.createElement("style"); s.id = "nur-stack-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function txt(el) { return ((el && el.textContent) || "").trim(); }
  /* نص الخلية من غير دايرة الأفاتار (الحرف الأول) اللي جوه الخلية */
  function cellText(td) {
    if (!td) return "";
    var clone = td.cloneNode(true);
    var junk = clone.querySelectorAll("[data-slot=avatar],[class*=rounded-full],[class*=nur-av],[class*=avatar]");
    for (var i = 0; i < junk.length; i++) if (junk[i].parentNode) junk[i].parentNode.removeChild(junk[i]);
    var t = (clone.textContent || "").replace(/\s+/g, " ").trim();
    return t;
  }
  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function build(table) {
    var heads = [].map.call(table.querySelectorAll("thead th"), txt);
    if (!heads.length) return null;
    var rows = table.querySelectorAll("tbody tr");
    if (!rows.length) return null;
    var box = ce("div", "nur-stack");
    for (var i = 0; i < rows.length; i++) {
      var tds = rows[i].querySelectorAll("td");
      if (!tds.length) continue;
      /* صف عنوان مجموعة (colspan) — يبقى عنوان قسم مش كارت طالب */
      var colspanRow = tds.length === 1 || (tds[0].colSpan > 1 && !cellText(tds[1] || null));
      if (colspanRow) {
        box.appendChild(ce("div", "nur-stack-sec", cellText(tds[0])));
        continue;
      }
      var card = ce("div", "nur-stack-row");
      var name = cellText(tds[0]) || cellText(tds[1]) || "";
      var head = ce("div", "n");
      var initial = (name.replace(/^(الشيخ|الأستاذ|أستاذ|د\.)\s*/, "").trim().charAt(0)) || "؟";
      head.appendChild(ce("span", "av", initial));
      head.appendChild(ce("span", null, name));
      card.appendChild(head);
      var meta = ce("div", "m");
      for (var j = 1; j < tds.length && j < heads.length; j++) {
        var v = cellText(tds[j]);
        if (!v || v === "—" || v === "-") continue;
        if (/^(إجراءات|الإجراءات)$/.test(heads[j])) continue;
        var line = ce("span");
        line.appendChild(ce("b", null, heads[j] + ": "));
        line.appendChild(document.createTextNode(v));
        meta.appendChild(line);
      }
      card.appendChild(meta);
      box.appendChild(card);
    }
    return box;
  }

  function run() {
    var t = null, els = document.querySelectorAll(".home-page *");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.children.length === 0 && txt(e) === "البيانات العامة") { t = e; break; }
    }
    if (!t) return;
    var card = t.closest("div.rounded-xl");
    if (!card) return;
    var table = card.querySelector("table");
    if (!table) { var old = card.querySelector(".nur-stack"); if (old) old.parentNode.removeChild(old); return; }
    var sig = table.querySelectorAll("tbody tr").length + "|" + txt(table).slice(0, 200);
    var prev = card.querySelector(".nur-stack");
    if (prev && prev.getAttribute("data-sig") === sig) { table.style.display = "none"; return; }
    var box = build(table);
    if (!box) return;
    box.setAttribute("data-sig", sig);
    if (prev) prev.parentNode.removeChild(prev);
    table.parentNode.insertBefore(box, table);
    table.style.display = "none";
  }

  var p = null;
  function schedule() { if (p) return; p = setTimeout(function () { p = null; try { run(); } catch (e) { } }, 200); }

  function boot() {
    css(); run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
