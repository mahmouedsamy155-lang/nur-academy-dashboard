/* academies-crud.js — إضافة/تعديل/حذف أكاديمية من شاشة «أكاديميات».
   بيحفظ في نفس مخزن التطبيق (nur-dash / rows / table=academies) عشان يروح مع النسخة الاحتياطية. */
(function () {
  "use strict";
  if (window.__nurAcadCrud) return;
  window.__nurAcadCrud = true;

  var DB = "nur-dash";
  var CSS = [
    ".nur-acad-bar{display:flex;gap:8px;margin:10px 0 4px;flex-wrap:wrap}",
    ".nur-acad-btn{border:1px solid #c9a227;background:#c9a227;color:#fff;border-radius:12px;padding:10px 14px;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer}",
    ".nur-acad-btn.ghost{background:#fff;color:#96762F}",
    ".nur-acad-list{background:#fffdf7;border:1px solid #e6dcc4;border-radius:14px;padding:8px 10px;margin:8px 0}",
    ".nur-acad-row{display:flex;align-items:center;gap:8px;padding:8px 2px;border-bottom:1px solid #f0e8d6}",
    ".nur-acad-row:last-child{border-bottom:0}",
    ".nur-acad-row .nm{flex:1;font-size:13px;font-weight:700;color:#2b2419;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".nur-acad-row .st{font-size:11px;padding:2px 8px;border-radius:999px;background:#eef7ee;color:#2f7d32}",
    ".nur-acad-row .st.off{background:#fdeeee;color:#a33}",
    ".nur-acad-row .lg{width:26px;height:26px;border-radius:8px;object-fit:cover;border:1px solid #e6dcc4}",
    ".nur-acad-row button{border:1px solid #e2d7bd;background:#fff;color:#5b5344;border-radius:10px;padding:6px 10px;font-family:inherit;font-size:12px;cursor:pointer}",
    ".nur-acad-row button.del{color:#a33;border-color:#f0d6d6}",
    ".nur-acad-ov{position:fixed;inset:0;background:rgba(30,24,12,.45);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}",
    ".nur-acad-mo{background:#fffdf7;border-radius:18px;width:100%;max-width:420px;max-height:88vh;overflow:auto;padding:16px}",
    ".nur-acad-mo h3{margin:0 0 12px;font-family:Amiri,serif;font-size:20px;color:#3b2e12}",
    ".nur-acad-mo label{display:block;font-size:12px;color:#8a7550;margin:10px 0 4px}",
    ".nur-acad-mo input[type=text],.nur-acad-mo select{width:100%;border:1px solid #e2d7bd;border-radius:12px;padding:11px;font-family:inherit;font-size:14px;background:#fff}",
    ".nur-acad-mo .foot{display:flex;gap:8px;margin-top:14px}",
    ".nur-acad-mo .foot button{flex:1;border-radius:12px;padding:11px;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer;border:1px solid #c9a227}",
    ".nur-acad-mo .foot .save{background:#c9a227;color:#fff}",
    ".nur-acad-mo .foot .cancel{background:#fff;color:#96762F}"
  ].join("\n");
  function css() {
    if (document.getElementById("nur-acad-css")) return;
    var s = document.createElement("style"); s.id = "nur-acad-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function db() {
    return new Promise(function (res, rej) {
      var q = indexedDB.open(DB, 2);
      q.onupgradeneeded = function () {
        var d = q.result;
        if (!d.objectStoreNames.contains("rows")) {
          var st = d.createObjectStore("rows", { keyPath: "key" });
          st.createIndex("table", "table", { unique: false });
        }
        if (!d.objectStoreNames.contains("meta")) d.createObjectStore("meta", { keyPath: "key" });
      };
      q.onsuccess = function () { res(q.result); };
      q.onerror = function () { rej(q.error); };
    });
  }
  function all() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readonly"), st = tx.objectStore("rows");
        var r = st.getAll();
        r.onsuccess = function () {
          res((r.result || []).filter(function (x) { return x && x.table === "academies" && x.value; }).map(function (x) { return x.value; }));
        };
        r.onerror = function () { rej(r.error); };
      });
    });
  }
  function put(v) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite"), st = tx.objectStore("rows");
        st.put({ key: "academies:" + v.id, table: "academies", value: v });
        tx.oncomplete = function () { res(v); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }
  function del(id) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite"), st = tx.objectStore("rows");
        st.delete("academies:" + id);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function modal(rec, onDone) {
    var ov = document.createElement("div");
    ov.className = "nur-acad-ov";
    var mo = document.createElement("div");
    mo.className = "nur-acad-mo";
    mo.innerHTML = "<h3>" + (rec ? "تعديل أكاديمية" : "أكاديمية جديدة") + "</h3>" +
      '<label>اسم الأكاديمية</label><input type="text" id="nur-acad-name" />' +
      '<label>الحالة</label><select id="nur-acad-status"><option value="active">نشطة</option><option value="stopped">متوقفة</option></select>' +
      '<label>الشعار (اختياري)</label><input type="file" id="nur-acad-logo" accept="image/*" />' +
      '<div class="foot"><button class="save" id="nur-acad-save">حفظ</button><button class="cancel" id="nur-acad-cancel">إلغاء</button></div>';
    ov.appendChild(mo);
    document.body.appendChild(ov);
    var name = mo.querySelector("#nur-acad-name");
    var status = mo.querySelector("#nur-acad-status");
    var logo = mo.querySelector("#nur-acad-logo");
    var logoData = rec && rec.logo_url ? rec.logo_url : null;
    if (rec) { name.value = rec.name || ""; status.value = rec.status === "stopped" ? "stopped" : "active"; }
    logo.onchange = function () {
      var f = logo.files && logo.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () { logoData = String(fr.result); };
      fr.readAsDataURL(f);
    };
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    mo.querySelector("#nur-acad-cancel").onclick = close;
    ov.onclick = function (e) { if (e.target === ov) close(); };
    mo.querySelector("#nur-acad-save").onclick = function () {
      var nm = (name.value || "").trim();
      if (!nm) { name.style.borderColor = "#c0392b"; name.focus(); return; }
      var now = new Date().toISOString();
      var v = {
        id: rec ? rec.id : (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
        name: nm,
        status: status.value,
        logo_url: logoData,
        created_at: rec && rec.created_at ? rec.created_at : now,
        updated_at: now
      };
      put(v).then(function () { close(); onDone(); }).catch(function () { close(); onDone(); });
    };
  }

  function render(list) {
    var root = document.querySelector(".route-content");
    if (!root) return;
    var bar = root.querySelector("[data-nur-acad-bar]");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "nur-acad-bar";
      bar.setAttribute("data-nur-acad-bar", "1");
      var b = document.createElement("button");
      b.type = "button"; b.className = "nur-acad-btn"; b.textContent = "أكاديمية جديدة";
      b.onclick = function () { modal(null, function () { location.reload(); }); };
      bar.appendChild(b);
      root.insertBefore(bar, root.firstChild ? root.firstChild.nextSibling : null);
    }
    var box = root.querySelector("[data-nur-acad-list]");
    if (!list.length) { if (box) box.parentNode.removeChild(box); return; }
    if (!box) {
      box = document.createElement("div");
      box.className = "nur-acad-list";
      box.setAttribute("data-nur-acad-list", "1");
      bar.parentNode.insertBefore(box, bar.nextSibling);
    }
    box.innerHTML = "";
    list.forEach(function (a) {
      var row = document.createElement("div");
      row.className = "nur-acad-row";
      if (a.logo_url) {
        var img = document.createElement("img"); img.className = "lg"; img.src = a.logo_url; img.alt = "";
        row.appendChild(img);
      }
      var nm = document.createElement("div"); nm.className = "nm"; nm.textContent = a.name || "أكاديمية";
      var st = document.createElement("span"); st.className = "st" + (a.status === "stopped" ? " off" : ""); st.textContent = a.status === "stopped" ? "متوقفة" : "نشطة";
      var ed = document.createElement("button"); ed.type = "button"; ed.textContent = "تعديل";
      ed.onclick = function () { modal(a, function () { location.reload(); }); };
      var dl = document.createElement("button"); dl.type = "button"; dl.className = "del"; dl.textContent = "حذف";
      dl.onclick = function () {
        if (!window.confirm("تحذف «" + (a.name || "أكاديمية") + "»؟")) return;
        del(a.id).then(function () { location.reload(); });
      };
      row.appendChild(nm); row.appendChild(st); row.appendChild(ed); row.appendChild(dl);
      box.appendChild(row);
    });
  }

  var busy = false;
  function run() {
    if (!/^#\/academies/.test(location.hash || "")) return;
    if (busy) return;
    busy = true;
    all().then(function (l) { render(l); }).catch(function () { }).then(function () { busy = false; });
  }

  function boot() {
    css();
    run();
    setInterval(run, 1500);
    window.addEventListener("hashchange", function () { setTimeout(run, 300); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
