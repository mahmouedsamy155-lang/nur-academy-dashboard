/* ============================================================
   entity-avatars.js — الافاترات والألوان في نماذج المعلم/الطالب/الأكاديمية
   القديم: بانل افاترات بعائلات (أولاد/بنات/شباب/شابات/رجال/نساء/معلمون/أكاديميات)
   + شبكة ألوان كبيرة. الصور من أصول التطبيق القديم نفسه (assets/avatars).
   الموديول بيضيف البانل والشبكة جوه النافذة، وبيحفظ الصورة واللون في السجل
   بعد الحفظ (نفس الاسم أو سجل اتضاف في آخر دقيقتين).
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurEntityAvatars) return;
  window.__nurEntityAvatars = true;

  var FAMILIES = [
    { id: "kids-b", l: "أولاد ٥–١٠", n: 5 },
    { id: "kids-g", l: "بنات ٥–١٠", n: 5 },
    { id: "teen-b", l: "أولاد ١٠–١٥", n: 5 },
    { id: "teen-g", l: "بنات ١٠–١٥", n: 5 },
    { id: "youth-b", l: "شباب ١٥–٢٥", n: 5 },
    { id: "youth-w", l: "شابات ١٥–٢٥", n: 5 },
    { id: "men", l: "رجال ٢٥–٥٠", n: 5 },
    { id: "women", l: "نساء ٢٥–٥٠", n: 5 },
    { id: "teachers", l: "معلمون", n: 10 },
    { id: "academies", l: "أكاديميات", n: 6 }
  ];
  var FILES = window.__NUR_AVATARS || {};
  var PALETTE = ["#0f766e","#15803d","#166534","#16a34a","#22c55e","#4ade80","#84cc16","#65a30d","#a3e635","#bef264",
    "#0e7490","#06b6d4","#22d3ee","#2dd4bf","#14b8a6","#0ea5e9","#3b82f6","#2563eb","#1d4ed8","#1e40af",
    "#312e81","#4c1d95","#6d28d9","#7c3aed","#8b5cf6","#a78bfa","#c084fc","#be185d","#9d174d","#db2777",
    "#ec4899","#f472b6","#f9a8d4","#dc2626","#b91c1c","#991b1b","#ef4444","#f87171","#fca5a5","#c2410c",
    "#ea580c","#f97316","#fb923c","#fdba74","#a16207","#ca8a04","#eab308","#facc15","#e2b714","#f0c419",
    "#8b5e00","#a67c00","#b8860b","#c9a227","#ac822a","#d4af37","#c2a878","#d9c7a3","#efe0bb","#7f6a3c",
    "#6b4f1d","#78350f","#92400e","#9a3412","#111827","#1f2937","#334155","#475569","#64748b","#94a3b8"];

  var S = { family: "teachers", avatar: "", color: "", pending: null, kind: null };
  var box = null;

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
    ".nur-av{margin:10px 0 0;min-width:0;max-width:100%;width:100%;box-sizing:border-box;overflow:hidden;border-top:1px dashed #e6dcc4;padding-top:10px;font-family:Cairo,system-ui,sans-serif;direction:rtl}",
    ".nur-av h4{margin:0 0 6px;font-size:12.5px;color:#7a5c14;font-weight:700}",
    ".nur-av-fam{display:flex;min-width:0;max-width:100%;gap:5px;overflow-x:auto;padding-bottom:6px;scrollbar-width:thin}",
    ".nur-av-fam button{flex:0 0 auto;border:1px solid #e2d7bd;background:#fff;border-radius:999px;font-family:inherit;font-size:11px;padding:6px 10px;min-height:32px;cursor:pointer;color:#5c5340;white-space:nowrap}",
    ".nur-av-fam button.on{background:#f7f1e3;border-color:#ac822a;color:#7a5c14;font-weight:700}",
    ".nur-av-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:8px 0 0}",
    ".nur-av-grid img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:10px;cursor:pointer;border:2px solid transparent;background:#f4efe2}",
    ".nur-av-grid img.on{border-color:#ac822a;box-shadow:0 0 0 2px #f7f1e3}",
    ".nur-av-sw{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:5px;margin:6px 0 0}",
    ".nur-av-sw button{width:100%;min-width:0;aspect-ratio:1/1;border-radius:50%;border:1px solid rgba(0,0,0,.12);cursor:pointer;padding:0}",
    ".nur-av-sw button.on{outline:2px solid #ac822a;outline-offset:2px;box-shadow:0 0 0 2px #fff inset}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-av-css")) return;
    var st = ce("style"); st.id = "nur-av-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function detect(d) {
    var labs = Array.prototype.slice.call(d.querySelectorAll("label")).map(function (l) { return (l.textContent || "").trim(); });
    if (labs.some(function (t) { return /اسم الطالب/.test(t); })) return { kind: "students", field: "photo_url", name: "اسم الطالب" };
    if (labs.some(function (t) { return /اسم المعلم/.test(t); })) return { kind: "teachers", field: "photo_url", name: "اسم المعلم" };
    if (labs.some(function (t) { return /اسم الأكاديمية/.test(t); })) return { kind: "academies", field: "logo_url", name: "اسم الأكاديمية" };
    return null;
  }

  function build(d, info) {
    if (d.querySelector(".nur-av")) return;
    injectCSS();
    box = ce("div", "nur-av");
    box.appendChild(ce("h4", null, info.kind === "academies" ? "شعار الأكاديمية أو الافاتار" : "الصورة واللون"));
    var fam = ce("div", "nur-av-fam");
    FAMILIES.forEach(function (f) {
      var b = ce("button", null, f.l);
      b.type = "button"; b.dataset.fam = f.id;
      b.onclick = function () { S.family = b.dataset.fam; sync(); };
      fam.appendChild(b);
    });
    box.appendChild(fam);
    var grid = ce("div", "nur-av-grid");
    box.appendChild(grid);
    box.appendChild(ce("h4", null, "اللون"));
    var sw = ce("div", "nur-av-sw");
    PALETTE.forEach(function (c) {
      var b = ce("button");
      b.type = "button"; b.style.background = c; b.title = c;
      b.onclick = function () { S.color = c; Array.prototype.slice.call(sw.children).forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); };
      sw.appendChild(b);
    });
    box.appendChild(sw);

    function sync() {
      Array.prototype.slice.call(fam.children).forEach(function (x) { x.classList.toggle("on", x.dataset.fam === S.family); });
      var on = fam.querySelector("button.on");
      if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) { } }
      renderGrid();
    }
    function renderGrid() {
      grid.innerHTML = "";
      var fam2 = FAMILIES.filter(function (f) { return f.id === S.family; })[0] || FAMILIES[0];
      for (var i = 1; i <= fam2.n; i++) {
        var path = "assets/avatars/av-" + fam2.id + "-" + i + ".jpg";
        var im = ce("img");
        im.src = path; im.alt = fam2.l; im.loading = "eager";
        im.onclick = function (src) {
          return function () {
            S.avatar = src;
            Array.prototype.slice.call(grid.children).forEach(function (x) { x.classList.remove("on"); });
            this.classList.add("on");
          };
        }(path);
        grid.appendChild(im);
      }
    }
    sync();

    var saveBtn = Array.prototype.slice.call(d.querySelectorAll("button")).filter(function (b) { return /^حفظ$|^إضافة$|^إنشاء$/.test((b.textContent || "").trim()); })[0];
    var footer = saveBtn ? (saveBtn.closest("div.flex") || saveBtn.parentElement) : null;
    if (footer && footer.parentElement) footer.parentElement.insertBefore(box, footer);
    else (d.querySelector("div.space-y-3") || d).appendChild(box);

    d.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null;
      if (!b) return;
      if (/حفظ|إضافة|إنشاء/.test(b.textContent || "")) {
        var l = Array.prototype.slice.call(d.querySelectorAll("label")).filter(function (x) { return x.textContent.trim() === info.name; })[0];
        var inp = l && l.parentElement ? l.parentElement.querySelector("input") : null;
        S.pending = { kind: info.kind, field: info.field, name: inp ? inp.value.trim() : "", avatar: S.avatar, color: S.color };
        setTimeout(save, 900);
      }
    }, true);
  }

  function save() {
    var p = S.pending;
    if (!p || (!p.avatar && !p.color)) return;
    allRows().then(function (rs) {
      var rows = rs.filter(function (r) { return r.table === p.kind; });
      var target = p.name ? rows.filter(function (r) { return (r.value.name || "").trim() === p.name; })[0] : null;
      if (!target) {
        var now = Date.now();
        target = rows.filter(function (r) { var t = Date.parse(r.value.created_at || ""); return !isNaN(t) && now - t < 120000; })[0];
      }
      if (!target) return;
      var merged = Object.assign({}, target.value);
      if (p.avatar) merged[p.field] = p.avatar;
      if (p.color) merged.color = p.color;
      return putRow({ table: p.kind, key: target.key, value: merged });
    });
  }

  function scan() {
    var d = document.querySelector('[role="dialog"]');
    if (!d) return;
    var info = detect(d);
    if (info) build(d, info);
  }
  function start() {
    var t = null;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(scan, 150);
    }).observe(document.body, { childList: true, subtree: true });
    scan();
    setInterval(scan, 800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
