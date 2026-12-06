/* ============================================================
   academies-table.js — جدول الأكاديميات بشكل التطبيق القديم
   القديم: إدارة الأكاديميات + أكاديمية جديدة + جدول:
   اللوجو · الاسم · الهاتف · سعر الساعة · الباقة · الانضمام · التواصل ·
   الحالة · الراتب المستحق · الإجراءات.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurAcademiesTable) return;
  window.__nurAcademiesTable = true;

  var S = { acads: [], teachers: [], lessons: [] };
  var root = null, hidden = [], writing = false, origAdd = null;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[Number(d)]; }); }
  function money(v) { return num(Math.round(Number(v) || 0)) + " ج.م"; }
  function db() { return new Promise(function (res, rej) { var r = indexedDB.open("nur-dash"); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function allRows() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () { res(q.result || []); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function load() {
    return allRows().then(function (rs) {
      S.acads = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
      S.teachers = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
      S.lessons = rs.filter(function (r) { return r.table === "lessons"; }).map(function (r) { return r.value; });
    });
  }
  function fmtDate(d) {
    if (!d) return "—";
    var p = String(d).slice(0, 10).split("-");
    if (p.length < 3) return String(d);
    var months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    return num(Number(p[2])) + " " + months[Number(p[1]) - 1] + " " + num(p[0]);
  }
  function salaryDue(academyId) {
    var tmap = {};
    S.teachers.forEach(function (t) { tmap[t.id] = Number(t.rate_per_lesson) || 0; });
    return S.lessons.filter(function (l) {
      return l.academy_id === academyId && (l.status === "done" || l.status === "completed");
    }).reduce(function (a, l) { return a + (tmap[l.teacher_id] || 0); }, 0);
  }

  var CSS = [
    "#nur-acads{font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419}",
    "#nur-acads .ac-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;margin:0 0 10px}",
    "#nur-acads .ac-btn{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;font-family:inherit;font-size:12.5px;padding:9px 12px;min-height:40px;cursor:pointer}",
    "#nur-acads .ac-btn.pri{background:#ac822a;border-color:#ac822a;color:#fff}",
    "#nur-acads .ac-card{border:1px solid #e6dcc4;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 6px 18px -16px rgba(0,0,0,.4)}",
    "#nur-acads .ac-scroll{overflow-x:auto;scrollbar-width:thin;scrollbar-color:#c9b48a #f4efe2}","#nur-acads .ac-scroll::-webkit-scrollbar{height:8px}","#nur-acads .ac-scroll::-webkit-scrollbar-thumb{background:#c9b48a;border-radius:999px}","#nur-acads .ac-scroll::-webkit-scrollbar-track{background:#f4efe2}",
    "#nur-acads table{width:100%;border-collapse:collapse;font-size:12px;min-width:820px}",
    "#nur-acads th{background:#fdfbf5;color:#7a7059;font-weight:600;text-align:right;padding:9px 8px;white-space:nowrap;border-bottom:1px solid #eee3ca}",
    "#nur-acads td{padding:9px 8px;border-bottom:1px solid #f1e9d8;white-space:nowrap;vertical-align:middle}",
    "#nur-acads tr:last-child td{border-bottom:0}",
    "#nur-acads .ac-logo{width:34px;height:34px;border-radius:9px;object-fit:cover;background:#f4efe2;display:inline-flex;align-items:center;justify-content:center;font-size:13px;color:#7a5c14;font-weight:700;overflow:hidden}",
    "#nur-acads .ac-badge{display:inline-block;border-radius:999px;padding:2px 9px;font-size:11px;background:#eaf5ec;color:#1f6b3a}",
    "#nur-acads .ac-badge.off{background:#f4f1ea;color:#7a7059}",
    "#nur-acads .ac-empty{padding:26px 14px;text-align:center;color:#7a7059;font-size:13px}",
    "#nur-acads .ac-hint{margin:6px 0 0;font-size:11.5px;color:#7a7059}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-acads-css")) return;
    var st = ce("style"); st.id = "nur-acads-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function render() {
    if (!root) return;
    writing = true;
    root.innerHTML = "";
    var bar = ce("div", "ac-bar");
    var ttl = ce("div");
    ttl.style.cssText = "font-size:13.5px;font-weight:700";
    ttl.textContent = "إدارة الأكاديميات (" + num(S.acads.length) + ")";
    bar.appendChild(ttl);
    var add = ce("button", "ac-btn pri", "أكاديمية جديدة");
    add.onclick = function () {
      if (origAdd && origAdd.isConnected && window.__nurOrigClick) window.__nurOrigClick(origAdd);
      else if (origAdd && origAdd.isConnected) origAdd.click();
      else location.hash = "#/academies";
    };
    bar.appendChild(add);
    root.appendChild(bar);

    var card = ce("div", "ac-card");
    if (!S.acads.length) {
      card.appendChild(ce("div", "ac-empty", "لا توجد أكاديميات بعد. ابدأ بـ «أكاديمية جديدة»."));
    } else {
      var sc = ce("div", "ac-scroll");
      var tb = ce("table");
      var thead = ce("thead"), tr = ce("tr");
      ["اللوجو", "الاسم", "الهاتف", "سعر الساعة", "الباقة", "الانضمام", "التواصل", "الحالة", "الراتب المستحق", "الإجراءات"].forEach(function (h) { tr.appendChild(ce("th", null, h)); });
      thead.appendChild(tr); tb.appendChild(thead);
      var tbody = ce("tbody");
      S.acads.forEach(function (a) {
        var r = ce("tr");
        var tdL = ce("td");
        var logo = ce("span", "ac-logo");
        if (a.logo_url) { var im = ce("img"); im.src = a.logo_url; im.alt = ""; im.style.cssText = "width:100%;height:100%;object-fit:cover"; logo.appendChild(im); }
        else logo.textContent = String(a.name || "؟").trim().charAt(0);
        tdL.appendChild(logo); r.appendChild(tdL);
        r.appendChild(ce("td", null, a.name || "—"));
        var tdP = ce("td"); tdP.dir = "ltr"; tdP.textContent = a.phone ? num(a.phone) : "—"; r.appendChild(tdP);
        r.appendChild(ce("td", null, a.hourly_price ? money(a.hourly_price) : "—"));
        r.appendChild(ce("td", null, a.package_price ? money(a.package_price) + (a.package_lessons ? " / " + num(a.package_lessons) + " حصة" : "") : "—"));
        r.appendChild(ce("td", null, fmtDate(a.joined_at || a.created_at)));
        var tdC = ce("td");
        if (a.whatsapp_group || a.contact) {
          var lnk = ce("a", null, "واتساب");
          lnk.href = a.whatsapp_group || ("https://wa.me/" + String(a.contact || "").replace(/[^0-9]/g, ""));
          lnk.target = "_blank"; lnk.rel = "noopener";
          lnk.style.cssText = "color:#0f7b3f;text-decoration:none;font-size:11.5px";
          tdC.appendChild(lnk);
        } else tdC.textContent = "—";
        r.appendChild(tdC);
        var tdS = ce("td");
        var on = a.active !== false && a.status !== "متوقف";
        tdS.appendChild(ce("span", "ac-badge" + (on ? "" : " off"), on ? "نشط" : "متوقف"));
        r.appendChild(tdS);
        r.appendChild(ce("td", null, money(salaryDue(a.id))));
        var tdA = ce("td");
        var ed = ce("button", "ac-btn", "تعديل");
        ed.style.minHeight = "32px"; ed.style.padding = "4px 10px"; ed.style.fontSize = "11.5px";
        ed.onclick = function () {
          var found = null;
          document.querySelectorAll(".route-content button").forEach(function (b) {
            if (b === ed) return;
            if (/تعديل/.test(b.textContent) && b.offsetParent !== null && !found) found = b;
          });
          if (found) found.click(); else location.hash = "#/academies";
        };
        tdA.appendChild(ed); r.appendChild(tdA);
        tbody.appendChild(r);
      });
      tb.appendChild(tbody);
      sc.appendChild(tb);
      card.appendChild(sc);
    }
    root.appendChild(card);
    root.appendChild(ce("p", "ac-hint", "الراتب المستحق = مجموع أجر الحصص المنفذة لمعلمي الأكاديمية هذا الشهر."));
    writing = false;
  }

  function activeTab() {
    var b = document.querySelector('button[aria-selected="true"]');
    return b ? (b.textContent || "").trim() : "";
  }
  function restore() {
    hidden.forEach(function (h) { if (h.el && h.el.style) h.el.style.display = h.disp; });
    hidden = [];
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }
  function sync() {
    if (writing) return;
    var on = activeTab() === "الأكاديميات" && (location.hash || "").indexOf("#/academies") === 0;
    var pn = document.querySelector(".route-content");
    if (!on || !pn) { if (root || hidden.length) restore(); return; }
    if (root && root.parentNode === pn) return;
    restore();
    if (!origAdd) {
      var c = Array.prototype.slice.call(document.querySelectorAll("button")).filter(function (b) { return /^(أكاديمية جديدة|إضافة أكاديمية|أكاديمية)$/.test(b.textContent.trim()) && !b.closest('[id^="nur-"]'); })[0];
      if (c) origAdd = c;
    }
    injectCSS();
    Array.prototype.slice.call(pn.children).forEach(function (ch) {
      hidden.push({ el: ch, disp: ch.style.display });
      ch.style.display = "none";
    });
    root = ce("div"); root.id = "nur-acads";
    pn.appendChild(root);
    writing = true; root.innerHTML = ""; writing = false;
    load().then(render).catch(function () {});
  }
  function start() {
    var t = null;
    new MutationObserver(function () {
      if (writing) return;
      clearTimeout(t); t = setTimeout(sync, 180);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "class"] });
    setTimeout(sync, 900);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
