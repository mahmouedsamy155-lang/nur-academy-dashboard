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
    { k: "color", l: "لون الأكاديمية", t: "swatch" },
    { k: "hourly_price", l: "سعر الساعة", t: "number" },
    { k: "package_price", l: "سعر الباقة", t: "number" },
    { k: "package_lessons", l: "عدد الحصص في الباقة", t: "number" },
    { k: "joined_at", l: "تاريخ الانضمام", t: "date" },
    { k: "contact_program", l: "برنامج التواصل", t: "textarea" },
    { k: "halaqa_system", l: "نظام الحلقة", t: "textarea" },
    { k: "academy_terms", l: "شروط الأكاديمية", t: "textarea" }
  ];
  /* ثماني درجات من نفس العائلة اللونية (ذهبي نور الدين) بدل بلوكات مسطّحة */
  var TONES = ["#f6efd8","#efe0bb","#e3c158","#d4b04a","#c9a227","#a9831f","#8a6d1f","#5f4a13"];
  var PALETTE = ["#0f766e","#15803d","#166534","#16a34a","#22c55e","#4ade80","#84cc16","#65a30d","#a3e635","#bef264",
    "#0e7490","#06b6d4","#22d3ee","#2dd4bf","#14b8a6","#0ea5e9","#3b82f6","#2563eb","#1d4ed8","#1e40af",
    "#312e81","#4c1d95","#6d28d9","#7c3aed","#8b5cf6","#a78bfa","#c084fc","#be185d","#9d174d","#db2777",
    "#ec4899","#f472b6","#f9a8d4","#dc2626","#b91c1c","#991b1b","#ef4444","#f87171","#fca5a5","#c2410c",
    "#ea580c","#f97316","#fb923c","#fdba74","#a16207","#ca8a04","#eab308","#facc15","#e2b714","#f0c419",
    "#8b5e00","#a67c00","#b8860b","#c9a227","#c9a227","#e3c158","#c2a878","#d9c7a3","#efe0bb","#7f6a3c",
    "#6b4f1d","#78350f","#92400e","#9a3412","#111827","#1f2937","#334155","#475569","#64748b","#94a3b8"];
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
    ".nur-af .full{grid-column:1/-1}",
    ".nur-af-swatches{display:flex;flex-wrap:wrap;gap:6px;align-items:center}",
    ".nur-af-sw{width:24px;height:24px;border-radius:50%;border:1px solid rgba(0,0,0,.14);cursor:pointer;padding:0;min-height:0;flex:none}",
    ".nur-af-sw.on{outline:2px solid #c9a227;outline-offset:2px}",
    ".nur-af-more{border:1px solid #e2d7bd;background:#fff;color:#7a7059;border-radius:999px;font-family:inherit;font-size:11px;padding:5px 10px;min-height:26px;cursor:pointer}",
    ".nur-af-palette{display:none;grid-template-columns:repeat(10,1fr);gap:4px;width:100%;margin-top:6px}",
    ".nur-af-palette.on{display:grid}",
    ".nur-af-palette .nur-af-sw{width:100%;height:20px;border-radius:6px}"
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
      var wrap = ce("div", /textarea|swatch/.test(f.t) ? "full" : "");
      wrap.appendChild(ce("label", null, f.l));
      if (f.t === "swatch") {
        var grid = ce("div", "nur-af-swatches");
        var palette = ce("div", "nur-af-palette");
        var mark = function (b) {
          Array.prototype.slice.call(box.querySelectorAll(".nur-af-sw")).forEach(function (x) { x.classList.remove("on"); });
          b.classList.add("on");
        };
        /* درجات متتابعة بدل بلوكات مسطّحة: من الفاتح للغامق */
        TONES.forEach(function (c) {
          var b = ce("button", "nur-af-sw");
          b.type = "button"; b.style.background = c; b.title = c;
          b.onclick = function () { vals.color = c; mark(b); };
          grid.appendChild(b);
        });
        var more = ce("button", "nur-af-more", "ألوان أخرى");
        more.type = "button";
        more.onclick = function () {
          var on = palette.classList.toggle("on");
          more.textContent = on ? "أقل" : "ألوان أخرى";
        };
        grid.appendChild(more);
        PALETTE.forEach(function (c) {
          var b = ce("button", "nur-af-sw");
          b.type = "button";
          b.style.background = c;
          b.title = c;
          b.onclick = function () { vals.color = c; mark(b); };
          palette.appendChild(b);
        });
        wrap.appendChild(grid);
        wrap.appendChild(palette);
      } else {
        var inp = ce(f.t === "textarea" ? "textarea" : "input");
        if (f.t !== "textarea") inp.type = f.t;
        if (f.t === "number") { inp.min = "0"; inp.step = "1"; }
        inp.oninput = function () { vals[f.k] = inp.value; };
        inp.onchange = function () { vals[f.k] = inp.value; };
        wrap.appendChild(inp);
      }
      box.appendChild(wrap);
    });
    var saveBtn = Array.prototype.slice.call(d.querySelectorAll("button")).filter(function (b) { return /^حفظ$|^إضافة$|^إنشاء$/.test((b.textContent || "").trim()); })[0];
    var footer = saveBtn ? (saveBtn.closest("div.flex") || saveBtn.parentElement) : null;
    if (footer && footer.parentElement) footer.parentElement.insertBefore(box, footer);
    else (d.querySelector("div.space-y-3") || d).appendChild(box);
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
