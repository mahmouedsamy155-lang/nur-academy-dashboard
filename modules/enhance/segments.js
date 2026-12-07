/* segments.js — جداول سيجمينت الرئيسية (الطلاب · المعلمون · الأكاديميات) بأعمدة القديم بالحرف.
   الطلاب ١٣ عمود (مطابق أصلاً). المعلمون ٧: الاسم · الهاتف · الأكاديمية · خصم الأكاديمية · الانضمام · تواصل · الإجراءات
   الأكاديميات ٧: اللوجو · الاسم · الهاتف · سعر الساعة · التواصل · تواصل · الإجراءات
   الجداول دي React بيرسمها، فبنظبّط الرؤوس ونضيف الخلايا الناقصة (مرة واحدة لكل صف). */
(function () {
  "use strict";
  if (window.__nurSegments) return;
  window.__nurSegments = true;

  var CSS = [
    ".nur-seg-contact{border:1px solid #e6dcc4;background:#fff;color:#7a5c14;border-radius:999px;padding:4px 10px;font-family:inherit;font-size:11.5px;font-weight:600;cursor:pointer;white-space:nowrap}",
    ".nur-seg-contact:hover{background:#fdf7e6}"
  ].join("\n");
  function css() { if (document.getElementById("nur-seg-css")) return; var s = document.createElement("style"); s.id = "nur-seg-css"; s.textContent = CSS; document.head.appendChild(s); }

  var phones = {};   /* name -> phone */
  function loadPhones() {
    return new Promise(function (res) {
      var db = null;
      try { db = window.__nurDB && window.__nurDB(); } catch (e) { }
      if (!db || !db.then) return res();
      db.then(function (d) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          (q.result || []).forEach(function (r) {
            var v = r.value || {};
            if ((r.table === "academies" || r.table === "teachers") && v.name && v.phone) phones[String(v.name).trim()] = String(v.phone);
          });
          res();
        };
        q.onerror = function () { res(); };
      }).catch(function () { res(); });
    });
  }

  function wa(phone) {
    var d = String(phone || "").replace(/[^\d+]/g, "").replace(/^\+/, "");
    if (!d) return "";
    if (d.charAt(0) === "0") d = "20" + d.slice(1);
    return "https://wa.me/" + d;
  }

  function contactCell(phone) {
    var td = document.createElement("td");
    var href = wa(phone);
    if (!href) { td.textContent = "—"; return td; }
    var b = document.createElement("button");
    b.type = "button";
    b.className = "nur-seg-contact";
    b.textContent = "تواصل";
    b.setAttribute("aria-label", "تواصل واتساب");
    b.onclick = function (e) { e.stopPropagation(); window.open(href, "_blank", "noopener"); };
    td.appendChild(b);
    return td;
  }

  function phoneCell(phone) {
    var td = document.createElement("td");
    td.dir = "ltr";
    td.textContent = phone ? (window.__nurAr ? window.__nurAr(phone) : phone) : "—";
    return td;
  }

  function setTh(th, txt) { if (th && (th.textContent || "").trim() !== txt) th.textContent = txt; }
  function newTh(txt) { var th = document.createElement("th"); th.textContent = txt; return th; }

  function fixTeachers(t) {
    var head = t.querySelector("thead tr");
    var ths = head ? head.children : [];
    if (!ths.length) return;
    if (t.getAttribute("data-nur-seg") === "teachers") return;
    setTh(ths[0], "الاسم");
    setTh(ths[1], "الهاتف");
    if (ths.length >= 5) setTh(ths[4], "الانضمام");
    if (ths.length === 6) head.insertBefore(newTh("تواصل"), ths[5]);
    var rows = t.querySelectorAll("tbody tr");
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r.getAttribute("data-nur-seg") === "1") continue;
      if (r.children.length < 2) continue;
      var phone = (r.children[1].textContent || "").trim();
      r.insertBefore(contactCell(phone), r.children[r.children.length - 1]);
      r.setAttribute("data-nur-seg", "1");
    }
    t.setAttribute("data-nur-seg", "teachers");
  }

  function fixAcademies(t) {
    var head = t.querySelector("thead tr");
    var ths = head ? head.children : [];
    if (!ths.length) return;
    if (t.getAttribute("data-nur-seg") === "acads") return;
    setTh(ths[0], "اللوجو");
    setTh(ths[1], "الاسم");
    if (ths.length >= 4) setTh(ths[3], "التواصل");
    if (ths.length === 5) {
      head.insertBefore(newTh("الهاتف"), ths[2]);
      head.insertBefore(newTh("تواصل"), head.children[head.children.length - 1]);
    }
    var rows = t.querySelectorAll("tbody tr");
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r.getAttribute("data-nur-seg") === "1") continue;
      if (r.children.length < 2) continue;
      var name = (r.children[1].textContent || "").trim();
      var phone = phones[name] || "";
      r.insertBefore(phoneCell(phone), r.children[2]);
      r.insertBefore(contactCell(phone), r.children[r.children.length - 1]);
      r.setAttribute("data-nur-seg", "1");
    }
    t.setAttribute("data-nur-seg", "acads");
  }

  function run() {
    var h = location.hash || "";
    if (!(h === "" || h === "#/" || h.indexOf("#/home") === 0 || h.indexOf("#/noor") === 0)) return;
    var tables = document.querySelectorAll(".route-content table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t.offsetParent === null) continue;
      var first = t.querySelector("thead th");
      if (!first) continue;
      var f = (first.textContent || "").trim();
      if (f === "اسم المعلم" || f === "الاسم") {
        if (t.querySelectorAll("thead th").length === 6) fixTeachers(t);
      } else if (f === "شعار الأكاديمية" || f === "اللوجو") {
        if (t.querySelectorAll("thead th").length === 5) fixAcademies(t);
      }
    }
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 250); }
  function boot() {
    css();
    loadPhones().then(function () { run(); });
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", function () { setTimeout(schedule, 400); });
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
