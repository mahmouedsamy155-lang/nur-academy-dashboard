/* academy-current.js — كارت «الأكاديمية الحالية» فوق شريط تابات #/academies،
   ظاهر ومشترك في كل التابات (مش جوه تاب الحصص بس)، والاختيار محفوظ في localStorage.
   الكارت بيتحط قبل .route-content جوه .app-main — مش جوه route-content نفسه،
   عشان React بيعيد ترتيب أبناء route-content وبيزحزح أي عنصر غريب جواه.
   الاختيار بيتبعت لشاشة الحصص عبر window.__nurSetAcademy. */
(function () {
  "use strict";
  if (window.__nurAcademyCurrent) return;
  window.__nurAcademyCurrent = true;

  var KEY = "nur.currentAcademy";

  var CSS = [
    ".nur-acbar{display:flex;flex-direction:column;align-items:stretch;gap:6px;border:1px solid #e6dcc4;background:#fffdf8;border-radius:12px;padding:8px 10px;margin-bottom:8px;min-width:0;max-width:100%}",
    ".nur-acbar .nur-aclrow{display:flex;align-items:center;gap:6px}",
    ".nur-acbar .nur-acico{width:14px;height:14px;flex:0 0 auto;color:#a8891f}",
    ".nur-acbar .nur-aclbl{font-size:11.5px;color:#7a7059;white-space:nowrap;flex:0 0 auto}",
    ".nur-acbar select.nur-acsel{width:100%;flex:0 0 auto;min-width:0;height:36px;border:1px solid #e6dcc4;background:#fff;color:#5c5341;border-radius:999px;padding:0 14px 0 30px;font-size:12.5px;font-family:inherit;cursor:pointer;appearance:none;-webkit-appearance:none;background-image:linear-gradient(45deg,transparent 50%,#a89a7c 50%),linear-gradient(135deg,#a89a7c 50%,transparent 50%);background-position:calc(0% + 12px) 16px,calc(0% + 17px) 16px;background-size:5px 5px,5px 5px;background-repeat:no-repeat;text-overflow:ellipsis}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-acbar-css")) return;
    var s = document.createElement("style");
    s.id = "nur-acbar-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function get() {
    try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; }
  }
  function set(id) {
    try { localStorage.setItem(KEY, id || ""); } catch (e) { }
    if (typeof window.__nurSetAcademy === "function") { try { window.__nurSetAcademy(id || ""); } catch (e) { } }
    try { window.dispatchEvent(new CustomEvent("nur:academy", { detail: { id: id || "" } })); } catch (e) { }
  }

  function names() {
    return new Promise(function (res) {
      var db = null;
      try { db = window.__nurDB && window.__nurDB(); } catch (e) { }
      if (!db || !db.then) return res([]);
      db.then(function (d) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          var rs = q.result || [];
          res(rs.filter(function (r) { return r.table === "academies"; })
            .map(function (r) { return r.value || {}; })
            .filter(function (a) { return a && (a.name || "").trim(); }));
        };
        q.onerror = function () { res([]); };
      }).catch(function () { res([]); });
    });
  }

  var ICO = '<svg class="nur-acico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>';

  function build() {
    var wrap = ce("div", "nur-acbar");
    wrap.setAttribute("data-nur-acbar", "1");
    /* زي القديم: أيقونة صغيرة + الليبل فوق، والـdropdown بعرض الكارت كله تحته */
    var row = ce("div", "nur-aclrow");
    row.innerHTML = ICO;
    row.appendChild(ce("span", "nur-aclbl", "الأكاديمية الحالية"));
    wrap.appendChild(row);
    var sel = ce("select", "nur-acsel");
    sel.setAttribute("aria-label", "الأكاديمية الحالية");
    wrap.appendChild(sel);
    return wrap;
  }

  function fill(sel, list) {
    var cur = get();
    var sig = "|" + cur + "#" + list.map(function (a) { return a.id; }).join(",");
    if (sel.getAttribute("data-sig") === sig) return;
    sel.innerHTML = "";
    var all = ce("option", null, "كل الأكاديميات");
    all.value = "";
    sel.appendChild(all);
    list.forEach(function (a) {
      var o = ce("option", null, String(a.name || "بدون اسم"));
      o.value = String(a.id || "");
      sel.appendChild(o);
    });
    sel.value = cur;
    if (sel.value !== cur) sel.value = "";
    sel.setAttribute("data-sig", sig);
    sel.onchange = function () { set(sel.value); };
  }

  function run() {
    var h = location.hash || "";
    var onAcad = h.indexOf("#/academies") === 0;
    var card = document.querySelector(".nur-acbar");
    if (!onAcad) { if (card && card.parentNode) card.parentNode.removeChild(card); return; }
    var rc = document.querySelector(".route-content");
    if (!rc || !rc.parentNode) return;
    if (!card) card = build();
    /* فوق الشريط = قبل .route-content جوه .app-main */
    if (card.parentNode !== rc.parentNode || card.nextElementSibling !== rc) rc.parentNode.insertBefore(card, rc);
    var sel = card.querySelector("select");
    if (!sel) return;
    names().then(function (list) { try { fill(sel, list); } catch (e) { } });
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 250); }
  function boot() {
    css(); run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
