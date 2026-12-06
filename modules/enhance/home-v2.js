/* home-v2.js — ملاحظات فيديو الرئيسية:
   ١) «أرباح الشهر» مش واخد سطر لوحده، بيرجع جوه الشبكة ٣×٣
   ٢) شيل زر «التقويم» من كارت جدول اليوم
   ٣) العنوان «البيانات العامة» بدل «البيانات العامة للطلاب»
   ٤) صف الأزرار العلوي: لقطة شاشة ومشاركة أيقونات مضغوطة + زر الإضافة حسب التاب
   ٥) السجل الزمني: آخر ٥ عمليات بس */
(function () {
  "use strict";
  if (window.__nurHomeV2) return;
  window.__nurHomeV2 = true;

  var CSS = [
    ".home-stats>:last-child{grid-column:auto!important;min-height:0!important}",
    ".nur-ic{font-size:0!important;gap:0!important;padding:0!important;min-width:34px!important;width:34px!important;height:34px!important;line-height:0!important}",
    ".nur-ic svg{width:17px!important;height:17px!important;margin:0!important}",
    ".nur-actions{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:6px!important}",
    ".nur-actions .nur-add{font-size:11.5px!important;padding:7px 9px!important;min-height:34px!important;white-space:nowrap!important}",
    ".nur-hide{display:none!important}",
    ".nur-tl>*:nth-child(n+6){display:none!important}",
    ".nur-gcard table th:first-child,.nur-gcard table td:first-child{position:sticky;right:0;z-index:2;background:var(--card);min-width:150px;padding-inline-end:12px;box-shadow:-8px 0 12px -10px rgba(0,0,0,.45)}",
    ".nur-gcard table th:first-child{background:#fdfbf5;z-index:3}",
    ".nur-av{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:999px;border:1px solid #e3c158;background:#f7f0d6;color:#8a6a1c;font-size:12px;font-weight:700;flex:none;overflow:hidden}",
    ".nur-av img{width:100%;height:100%;object-fit:cover}",
    ".nur-name{color:#a8842a;font-weight:600}",
    /* حالات الحضور الأربعة زي التطبيق القديم: حاضر / غائب / غياب باجر / انتظار */
    ".nur-at{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:700;border:1px solid transparent;white-space:nowrap}",
    ".nur-at-p{background:#e8f5ee;color:#1f6b45;border-color:#b9dfc9}",
    ".nur-at-a{background:#fdecea;color:#a3352b;border-color:#f3c6c0}",
    ".nur-at-e{background:#fbf1d8;color:#8a6a1c;border-color:#e9d6a3}",
    ".nur-at-w{background:#fdf0e3;color:#a45a15;border-color:#f0d3b4}",
    ".home-stats .stat-hint{direction:rtl!important;unicode-bidi:isolate!important;text-align:center!important}",
    ".home-stats .stat-number{direction:rtl!important;unicode-bidi:isolate!important}",
    /* صفوف جدول اليوم: النص بيلف بدل ما يتقطع */
    ".nur-today .truncate,.nur-today [class*=truncate]{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;-webkit-line-clamp:unset!important;max-width:none!important}",
    ".nur-today .truncate *,.nur-today [class*=truncate] *{white-space:normal!important;text-overflow:clip!important;overflow:visible!important}",
    ".nur-today .flex-wrap{gap:6px!important}",
    "@media (max-width:639px){",
    ".nur-gcard table.nur-scards{border-collapse:collapse!important;border-spacing:0!important;min-width:1120px}",
    ".nur-gcard table.nur-scards thead{display:table-header-group!important}",
    ".nur-gcard table.nur-scards tbody{display:table-row-group!important;flex-direction:row!important;overflow:visible!important;gap:0!important;padding:0!important}",
    ".nur-gcard table.nur-scards tr{display:table-row!important;border:0!important;padding:0!important;background:transparent!important;box-shadow:none!important;flex:none!important}",
    ".nur-gcard table.nur-scards td,.nur-gcard table.nur-scards th{display:table-cell!important;white-space:nowrap!important;width:auto!important;font-size:12px!important;padding:.55rem .6rem!important;border-bottom:1px solid #f1e9d8!important}",
    ".nur-gcard table.nur-scards td::before{content:none!important}",
    ".nur-gcard table.nur-scards td.nur-empty{display:table-cell!important}",
    ".nur-gcard .overflow-x-auto{overflow-x:auto!important;-webkit-overflow-scrolling:touch}",
    "}"
  ].join("\n");

  function injectCss() {
    if (document.getElementById("nur-home-v2-css")) return;
    var s = document.createElement("style");
    s.id = "nur-home-v2-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function txt(el) { return ((el && el.textContent) || "").trim(); }
  function mark(el, label) {
    if (!el) return;
    if (label) { el.setAttribute("title", label); el.setAttribute("aria-label", label); }
    el.classList.add("nur-ic");
  }
  function findCardByTitle(page, needle) {
    var hs = page.querySelectorAll("h1,h2,h3,h4");
    for (var i = 0; i < hs.length; i++) {
      if (txt(hs[i]).indexOf(needle) === 0) {
        var c = hs[i].closest(".rounded-xl") || hs[i].closest("[class*=card]");
        if (c) return { card: c, title: hs[i] };
      }
    }
    return null;
  }

  function dropCalendar() {
    var page = document.querySelector(".home-page");
    if (!page) return;
    var bs = page.querySelectorAll("button,a");
    for (var i = bs.length - 1; i >= 0; i--) {
      if (txt(bs[i]) === "التقويم" && bs[i].parentNode) bs[i].parentNode.removeChild(bs[i]);
    }
  }

  function fixGeneralTitle() {
    var page = document.querySelector(".home-page");
    if (!page) return;
    var all = page.querySelectorAll("h1,h2,h3,h4,div,p,span");
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.childNodes.length !== 1) continue;
      var n = e.firstChild;
      if (n && n.nodeType === 3 && (n.nodeValue || "").trim() === "البيانات العامة للطلاب") {
        n.nodeValue = "البيانات العامة للطلاب";
      }
    }
  }

  function activeTab(card) {
    var t = card.querySelector('[role=tab][aria-selected=true],[role=tab][data-state=active]');
    return t ? txt(t) : "";
  }

  function fixActions() {
    var page = document.querySelector(".home-page");
    if (!page) return;
    var found = findCardByTitle(page, "البيانات العامة");
    if (!found) return;
    var card = found.card;
    var btns = [].slice.call(card.querySelectorAll("button"));
    var shot = null, share = null, adds = [];
    btns.forEach(function (b) {
      var t = txt(b);
      if (t === "لقطة شاشة") { if (!shot) shot = b; }
      else if (t.indexOf("مشاركة اللقطة") === 0) { if (!share) share = b; }
      else if (/^(طالب|معلم|أكاديمية) جديد$/.test(t) && !b.closest("table")) adds.push(b);
    });
    mark(shot, "لقطة شاشة");
    mark(share, "مشاركة اللقطة");

    var add = adds[0] || null;
    for (var i = 1; i < adds.length; i++) adds[i].classList.add("nur-hide");

    var host = (shot || share || add) && (shot || share || add).parentNode;
    if (!host) return;
    host.classList.add("nur-actions");
    if (add) {
      add.classList.add("nur-add");
      if (add.parentNode !== host) host.appendChild(add);
      var tab = activeTab(card);
      var want = tab === "المعلمون" ? "معلم جديد" : tab === "الأكاديميات" ? "أكاديمية جديدة" : "طالب جديد";
      if (txt(add) !== want) {
        for (var k = 0; k < add.childNodes.length; k++) {
          var n = add.childNodes[k];
          if (n.nodeType === 3 && (n.nodeValue || "").trim()) { n.nodeValue = want; break; }
        }
      }
      add.setAttribute("title", want);
      /* الزر بيفتح نفس الصفحة القديمة، فلما التاب معلمين/أكاديميات بنوديه على التاب الصح */
      if (!add.__nurAddWired) {
        add.__nurAddWired = true;
        add.addEventListener("click", function (ev) {
          var card2 = findCardByTitle(document.querySelector(".home-page"), "البيانات العامة");
          var tab2 = card2 ? activeTab(card2.card) : "";
          if (tab2 === "المعلمون" || tab2 === "الأكاديميات") {
            try { sessionStorage.setItem("nur-add-tab", tab2); } catch (e) {}
            ev.preventDefault();
            ev.stopPropagation();
            window.location.hash = "#/academy";
          }
        }, true);
      }
    }
  }

  /* على صفحة نور الدين: لو جاي من زر الإضافة، بنفتح التاب المطلوب */
  function openWantedTab() {
    var want = "";
    try { want = sessionStorage.getItem("nur-add-tab") || ""; } catch (e) { return; }
    if (!want) return;
    var tabs = document.querySelectorAll("[role=tab]");
    for (var i = 0; i < tabs.length; i++) {
      if (txt(tabs[i]) === want) {
        try { sessionStorage.removeItem("nur-add-tab"); } catch (e) {}
        if (tabs[i].getAttribute("aria-selected") !== "true") tabs[i].click();
        return;
      }
    }
  }

  /* حالات الحضور في «جدول اليوم بالكامل»: أربع حالات بدل تمت/ملغاة/قادمة */
  var ATT = {
    "تمت": { cls: "nur-at-p", label: "حاضر" },
    "قادمة": { cls: "nur-at-w", label: "انتظار" },
    "ملغاة": { cls: "nur-at-a", label: "غائب" },
    "غائب": { cls: "nur-at-a", label: "غائب" },
    "غياب باجر": { cls: "nur-at-e", label: "غياب باجر" },
    "انتظار": { cls: "nur-at-w", label: "انتظار" },
    "حاضر": { cls: "nur-at-p", label: "حاضر" }
  };
  function fixAttendance() {
    var page = document.querySelector(".home-page");
    if (!page) return;
    var found = findCardByTitle(page, "جدول اليوم بالكامل");
    if (!found) return;
    found.card.classList.add("nur-today");
    if (!found.card.hasAttribute("data-keep-latin")) found.card.setAttribute("data-keep-latin", "");
    latinize(found.card);
    var spans = found.card.querySelectorAll("span");
    for (var i = 0; i < spans.length; i++) {
      var el2 = spans[i];
      if (el2.children.length) continue;
      var t = (el2.textContent || "").trim();
      var map = ATT[t];
      if (!map) continue;
      if (el2.classList.contains("nur-at")) continue;
      el2.textContent = map.label;
      el2.classList.add("nur-at", map.cls);
    }
  }

  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  function latinize(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      var t = n.nodeValue, out = "", changed = false;
      for (var i = 0; i < t.length; i++) {
        var k = AR_DIGITS.indexOf(t.charAt(i));
        if (k > -1) { out += String(k); changed = true; } else out += t.charAt(i);
      }
      if (changed) n.nodeValue = out;
    }
  }

  function fixTimeline() {
    var page = document.querySelector(".home-page");
    if (!page) return;
    var found = findCardByTitle(page, "السجل الزمني");
    if (!found) return;
    var list = found.card.querySelector(".space-y-2");
    if (list) list.classList.add("nur-tl");
  }

  function fixTables() {
    var page = document.querySelector(".home-page");
    if (!page) return;
    var found = findCardByTitle(page, "البيانات العامة");
    if (!found) return;
    found.card.classList.add("nur-gcard");
    var tables = found.card.querySelectorAll("table");
    for (var t = 0; t < tables.length; t++) {
      var rows = tables[t].querySelectorAll("tbody tr");
      for (var r = 0; r < rows.length; r++) {
        var td = rows[r].firstElementChild;
        if (!td || td.colSpan > 1) continue;
        if (td.querySelector(".nur-av") || td.querySelector("img")) continue;
        var name = (td.textContent || "").trim();
        if (!name || name === "—") continue;
        var av = document.createElement("span");
        av.className = "nur-av";
        av.textContent = name.slice(0, 1);
        var wrap = document.createElement("span");
        wrap.style.cssText = "display:inline-flex;align-items:center;gap:6px";
        var nm = document.createElement("span");
        nm.className = "nur-name";
        nm.textContent = name;
        wrap.appendChild(av); wrap.appendChild(nm);
        td.textContent = "";
        td.appendChild(wrap);
      }
    }
  }

  function run() {
    injectCss();
    fixTables();
    dropCalendar();
    fixGeneralTitle();
    fixActions();
    fixAttendance();
    fixTimeline();
    openWantedTab();
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(run, 70); }

  function start() {
    run();
    setTimeout(run, 600);
    setTimeout(run, 1600);
    var root = document.getElementById("root");
    if (root) new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
