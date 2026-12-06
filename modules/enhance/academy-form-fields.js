/* ============================================================
   academy-form-fields.js — إكمال حقول «أكاديمية جديدة»
   النموذج الحالي فيه ٦ حقول (الشعار، الاسم، الهاتف، العنوان، الحالة، ملاحظات).
   القديم فيه كمان: لون الأكاديمية، سعر الساعة، سعر الباقة، عدد الحصص في الباقة،
   تاريخ الانضمام، برنامج التواصل، نظام الحلقة، شروط الأكاديمية.
   الموديول بيضيف الحقول الناقصة جوه النافذة، وبيحفظ قيمها في سجل الأكاديمية
   بعد الحفظ (بيربط بالسجل بنفس الاسم أو بأحدث سجل).
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurAcademyFormFields) return;
  window.__nurAcademyFormFields = true;

  var FIELDS = [
    { k: "color", l: "لون الأكاديمية", t: "color" },
    { k: "hourly_price", l: "سعر الساعة", t: "number" },
    { k: "package_price", l: "سعر الباقة", t: "number" },
    { k: "package_lessons", l: "عدد الحصص في الباقة", t: "number" },
    { k: "joined_at", l: "تاريخ الانضمام", t: "date" },
    { k: "contact_program", l: "برنامج التواصل", t: "textarea" },
    { k: "halaqa_system", l: "نظام الحلقة", t: "textarea" },
    { k: "academy_terms", l: "شروط الأكاديمية", t: "textarea" }
  ];
  var vals = {}, pendingName = null, writing = false, box = null;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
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
  function putRow(row) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").put(row);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  var CSS = [
    ".nur-af{margin:10px 0 0;border-top:1px dashed #e6dcc4;padding-top:10px;display:grid;gap:8px;grid-template-columns:1fr;font-family:Cairo,system-ui,sans-serif;direction:rtl}",
    "@media(min-width:520px){.nur-af{grid-template-columns:1fr 1fr}}",
    ".nur-af label{display:block;font-size:11.5px;color:#7a7059;margin:0 0 4px}",
    ".nur-af input,.nur-af textarea{width:100%;border:1px solid #e2d7bd;border-radius:9px;padding:8px 10px;font-family:inherit;font-size:12.5px;background:#fff;min-height:38px}",
    ".nur-af textarea{min-height:64px;resize:vertical}",
    ".nur-af .full{grid-column:1/-1}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-af-css")) return;
    var st = ce("style"); st.id = "nur-af-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function dialog() {
    var d = document.querySelector('[role="dialog"]');
    if (!d) return null;
    var has = Array.prototype.slice.call(d.querySelectorAll("label")).some(function (l) { return /اسم الأكاديمية/.test(l.textContent || ""); });
    return has ? d : null;
  }

  function build(d) {
    if (d.querySelector(".nur-af")) return;
    injectCSS();
    box = ce("div", "nur-af");
    FIELDS.forEach(function (f) {
      var wrap = ce("div", /textarea/.test(f.t) ? "full" : "");
      wrap.appendChild(ce("label", null, f.l));
      var inp = ce(f.t === "textarea" ? "textarea" : "input");
      if (f.t !== "textarea") inp.type = f.t;
      if (f.t === "number") { inp.min = "0"; inp.step = "1"; }
      inp.oninput = function () { vals[f.k] = inp.value; };
      inp.onchange = function () { vals[f.k] = inp.value; };
      wrap.appendChild(inp);
      box.appendChild(wrap);
    });
    var footer = d.querySelector("button") ? d.lastElementChild : null;
    d.appendChild(box);
  }

  function readName(d) {
    var labs = Array.prototype.slice.call(d.querySelectorAll("label"));
    var l = labs.filter(function (x) { return /اسم الأكاديمية/.test(x.textContent || ""); })[0];
    if (!l) return null;
    var holder = l.parentElement;
    var inp = holder ? holder.querySelector("input") : null;
    return inp ? inp.value.trim() : null;
  }

  function save() {
    var name = pendingName;
    var data = {};
    FIELDS.forEach(function (f) { if (vals[f.k] != null && vals[f.k] !== "") data[f.k] = vals[f.k]; });
    if (!Object.keys(data).length) return;
    allRows().then(function (rs) {
      var acads = rs.filter(function (r) { return r.table === "academies"; });
      var target = name ? acads.filter(function (r) { return (r.value.name || "").trim() === name; })[0] : null;
      if (!target) {
        var now = Date.now();
        target = acads.filter(function (r) {
          var t = Date.parse(r.value.created_at || "");
          return !isNaN(t) && now - t < 120000;
        })[0];
      }
      if (!target) return;
      var merged = Object.assign({}, target.value, data);
      if (data.hourly_price) merged.hourly_price = Number(data.hourly_price);
      if (data.package_price) merged.package_price = Number(data.package_price);
      if (data.package_lessons) merged.package_lessons = Number(data.package_lessons);
      return putRow({ table: "academies", key: target.key, value: merged });
    });
  }

  function start() {
    var t = null;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var d = dialog();
        if (d) {
          build(d);
          if (!d.__nurHooked) {
            d.__nurHooked = true;
            d.addEventListener("click", function (e) {
              var b = e.target.closest ? e.target.closest("button") : null;
              if (!b) return;
              if (/حفظ|إضافة|إنشاء/.test(b.textContent || "")) {
                pendingName = readName(d);
                setTimeout(save, 900);
              }
            }, true);
          }
        }
      }, 150);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
