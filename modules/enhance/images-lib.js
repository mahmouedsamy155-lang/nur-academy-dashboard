/* ============================================================
   images-lib.js — مكتبة الصور في تبويب «الصور» (نور الدين)
   تبويب الصور في التطبيق كان بيعرض شاشة أسعار الحصص بالغلط.
   الموديول ده بيستبدل محتواه بمكتبة صور حقيقية:
   أقسام (الطلاب، المعلمون، الأكاديميات، الشهادات، الإعلانات، أخرى) + قسم جديد،
   إضافة صورة من الجهاز (تتحفظ في IndexedDB على الجهاز نفسه)، عرض وحذف ومشاركة.
   مفيش أي بيانات بتطلع من الجهاز.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurImagesLib) return;
  window.__nurImagesLib = true;

  var BASE = [
    { v: "students", l: "الطلاب" },
    { v: "teachers", l: "المعلمون" },
    { v: "academies", l: "الأكاديميات" },
    { v: "certificates", l: "الشهادات" },
    { v: "ads", l: "الإعلانات" },
    { v: "other", l: "أخرى" }
  ];

  var S = { section: "all", items: [], custom: [], newSec: false, busy: false };
  var root = null, hidden = [], writing = false, inputEl = null;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function uid(p) { return p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function num(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }

  function db() {
    return new Promise(function (res, rej) {
      var r = window.__nurDashReq();
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function allRows() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readonly");
        var q = tx.objectStore("rows").getAll();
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
  function delRow(key) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").delete(key);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function sections() { return BASE.concat(S.custom); }
  function labelOf(v) {
    var f = sections().filter(function (s) { return s.v === v; })[0];
    return f ? f.l : "أخرى";
  }
  function countIn(v) {
    return S.items.filter(function (i) { return v === "all" ? true : i.section === v; }).length;
  }

  function load() {
    return allRows().then(function (rs) {
      S.items = rs.filter(function (r) { return r.table === "images"; }).map(function (r) { return r.value; });
      S.custom = rs.filter(function (r) { return r.table === "image_sections"; }).map(function (r) {
        var v = r.value || {};
        return { v: v.v || ("c:" + v.id), l: v.l || v.name || "قسم", id: v.id };
      });
      S.items.sort(function (a, b) {
        var ao = (typeof a.order === "number") ? a.order : 1e9;
        var bo = (typeof b.order === "number") ? b.order : 1e9;
        if (ao !== bo) return ao - bo;
        return String(b.created_at || "").localeCompare(String(a.created_at || ""));
      });
      S.custom.sort(function (a, b) { return String(a.created_at || "").localeCompare(String(b.created_at || "")); });
    });
  }

  var CSS = [
    "#nur-img-lib{display:block;font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419}",
    "#nur-img-lib .nil-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between;margin:0 0 10px}",
    "#nur-img-lib .nil-title{font-family:Amiri,serif;font-size:20px;font-weight:700;margin:0}",
    "#nur-img-lib .nil-sub{font-size:12px;color:#7a7059;margin:2px 0 0}",
    "#nur-img-lib .nil-acts{display:flex;flex-wrap:wrap;gap:6px}",
    "#nur-img-lib .nil-btn{display:inline-flex;align-items:center;gap:6px;border-radius:10px;border:1px solid #e2d7bd;background:#fff;color:#2b2419;font-family:inherit;font-size:13px;padding:9px 14px;cursor:pointer;min-height:40px}",
    "#nur-img-lib .nil-btn.pri{background:#c9a227;border-color:#c9a227;color:#fff}",
    "#nur-img-lib .nil-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}",
    "#nur-img-lib .nil-chip{border-radius:999px;border:1px solid #e2d7bd;background:#fff;color:#5c5340;font-family:inherit;font-size:12.5px;padding:7px 12px;cursor:pointer;min-height:36px}",
    "#nur-img-lib .nil-chip.on{background:#f7f1e3;border-color:#c9a227;color:#7a5c14;font-weight:600}",
    "#nur-img-lib .nil-grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}",
    "#nur-img-lib .nil-card{border:1px solid #e6dcc4;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 6px 18px -14px rgba(0,0,0,.35)}",
    "#nur-img-lib .nil-thumb{display:block;width:100%;aspect-ratio:1/1;object-fit:cover;background:#f4efe2;cursor:zoom-in}",
    "#nur-img-lib .nil-meta{padding:7px 9px 9px}",
    "#nur-img-lib .nil-name{font-size:12.5px;font-weight:600;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    "#nur-img-lib .nil-tag{display:inline-block;margin-top:4px;font-size:11px;color:#7a5c14;background:#f7f1e3;border-radius:999px;padding:2px 8px}",
    "#nur-img-lib .nil-row{display:flex;align-items:center;gap:6px;margin-top:7px;flex-wrap:wrap}",
    "#nur-img-lib .nil-mini{flex:1 1 auto;min-width:0;border:1px solid #e2d7bd;background:#fff;border-radius:8px;font-family:inherit;font-size:11.5px;padding:6px 4px;cursor:pointer;color:#5c5340;min-height:34px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#nur-img-lib .nil-mini.share{flex:1 1 100%}",
    "#nur-img-lib .nil-mini.del{color:#a33a2b;border-color:#edcdc6}",
    "#nur-img-lib .nil-empty{border:1px dashed #e0d5bb;border-radius:14px;background:#fdfbf5;padding:26px 14px;text-align:center}",
    "#nur-img-lib .nil-empty p{margin:0 0 10px;font-size:13px;color:#7a7059}",
    "#nur-img-lib .nil-new{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 12px;border:1px solid #e6dcc4;background:#fdfbf5;border-radius:12px;padding:8px}",
    "#nur-img-lib .nil-new input{flex:1;min-width:150px;border:1px solid #e2d7bd;border-radius:9px;padding:9px 11px;font-family:inherit;font-size:13px;min-height:40px}",
    "#nur-img-lib .nil-light{position:fixed;inset:0;z-index:120;background:rgba(20,26,21,.82);display:flex;align-items:center;justify-content:center;padding:16px}",
    "#nur-img-lib .nil-light img{max-width:100%;max-height:82vh;border-radius:12px;background:#fff}",
    "#nur-img-lib .nil-light .nil-btn{margin-top:10px}",
    "#nur-img-lib .nil-lbox{display:flex;flex-direction:column;align-items:center;gap:6px}",
    "#nur-img-lib .nil-mini.sq{flex:0 0 auto;width:34px;padding:6px 0;font-size:14px;line-height:1}",
    ".nil-add{position:fixed;inset:0;z-index:140;background:rgba(35,28,14,.45);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:Cairo,system-ui,sans-serif}",
    ".nil-add-box{background:#fff;border:1px solid #e6dcc4;border-radius:16px;width:420px;max-width:100%;max-height:88vh;overflow:auto;padding:16px;box-shadow:0 24px 60px -24px rgba(0,0,0,.45)}",
    ".nil-add-h{margin:0 0 12px;font-family:Amiri,serif;font-size:18px;color:#2f2718}",
    ".nil-add-f{display:flex;flex-direction:column;gap:5px;margin:0 0 10px;font-size:12.5px;color:#6b6255}",
    ".nil-add-in{font-family:inherit;font-size:13.5px;color:#2f2718;border:1px solid #e2d7bd;border-radius:10px;padding:10px 12px;background:#fffdf8}",
    ".nil-add-in:focus{outline:none;border-color:#c9a227;box-shadow:0 0 0 2px #f6ecc9}",
    ".nil-add-pick{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".nil-add-nm{font-size:12px;color:#7a7059;overflow:hidden;text-overflow:ellipsis;max-width:190px;white-space:nowrap}",
    ".nil-add-prev{display:block;margin-top:8px;max-width:100%;max-height:180px;border-radius:10px;border:1px solid #eee3ca}",
    ".nil-add-err{min-height:16px;margin:2px 0 8px;font-size:12px;color:#b4453b}",
    ".nil-add-foot{display:flex;gap:8px;justify-content:flex-start}",
    ".nil-add .nil-btn{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;padding:9px 16px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;min-height:40px}",
    ".nil-add .nil-btn.pri{background:#c9a227;border-color:#c9a227;color:#fff}",
    ".nil-add .nil-btn[disabled]{opacity:.5;cursor:not-allowed}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-img-lib-css")) return;
    var st = ce("style"); st.id = "nur-img-lib-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function toast(msg) {
    var t = ce("div", "nil-toast", msg);
    t.style.cssText = "position:fixed;bottom:96px;left:50%;transform:translateX(-50%);z-index:130;background:#c9a227;color:#fff;font-family:Cairo,system-ui,sans-serif;font-size:13px;padding:10px 16px;border-radius:999px;box-shadow:0 12px 30px -12px rgba(0,0,0,.6)";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }

  /* توست فيه زرار «تراجع» ٥ ثواني — للحذف بدل ديالوج تأكيد كل مرة */
  function toastUndo(msg, undo) {
    var w = ce("div", "nil-toast undo");
    w.style.cssText = "position:fixed;bottom:96px;left:50%;transform:translateX(-50%);z-index:130;background:#2f2718;color:#fff;" +
      "font-family:Cairo,system-ui,sans-serif;font-size:13px;padding:9px 10px 9px 14px;border-radius:999px;display:flex;align-items:center;gap:10px;" +
      "box-shadow:0 12px 30px -12px rgba(0,0,0,.6)";
    w.appendChild(ce("span", null, msg));
    var b = ce("button", null, "تراجع");
    b.type = "button";
    b.style.cssText = "border:0;background:#c9a227;color:#2a2415;font-family:inherit;font-weight:800;font-size:12.5px;padding:6px 12px;border-radius:999px;cursor:pointer";
    var done = false;
    b.onclick = function () {
      if (done) return; done = true;
      clearTimeout(tm);
      try { undo(); } catch (e) { }
      w.remove();
      toast("تم رجوع الصورة");
    };
    w.appendChild(b);
    document.body.appendChild(w);
    var tm = setTimeout(function () { if (!done) { done = true; w.remove(); } }, 5000);
  }

  /* ديالوج «إضافة صورة»: عنوان · قسم (افتراضي «أخرى») · الصورة · حفظ/إلغاء */
  function addDialog(defSection) {
    var chosen = null;
    var secVal = defSection || "other";
    var ov = ce("div", "nil-add");
    ov.setAttribute("role", "alertdialog");
    ov.setAttribute("aria-modal", "true");
    var box = ce("div", "nil-add-box");
    box.appendChild(ce("h3", "nil-add-h", "إضافة صورة"));

    var fTitle = ce("label", "nil-add-f");
    fTitle.appendChild(ce("span", null, "العنوان"));
    var inTitle = ce("input", "nil-add-in"); inTitle.type = "text"; inTitle.placeholder = "عنوان الصورة";
    fTitle.appendChild(inTitle);
    box.appendChild(fTitle);

    var fSec = ce("label", "nil-add-f");
    fSec.appendChild(ce("span", null, "القسم"));
    var sel = ce("select", "nil-add-in");
    sections().forEach(function (sc) {
      var o = ce("option", null, sc.l); o.value = sc.v;
      if (sc.v === secVal) o.selected = true;
      sel.appendChild(o);
    });
    var oNew = ce("option", null, "قسم جديد…"); oNew.value = "__new";
    sel.appendChild(oNew);
    fSec.appendChild(sel);
    var inNewSec = ce("input", "nil-add-in"); inNewSec.type = "text";
    inNewSec.placeholder = "اسم القسم الجديد"; inNewSec.style.display = "none";
    fSec.appendChild(inNewSec);
    sel.onchange = function () {
      inNewSec.style.display = sel.value === "__new" ? "" : "none";
      if (sel.value === "__new") { secVal = "__new"; inNewSec.focus(); } else { secVal = sel.value; }
    };
    box.appendChild(fSec);

    var fImg = ce("label", "nil-add-f");
    fImg.appendChild(ce("span", null, "الصورة"));
    var pickBtn = ce("button", "nil-btn", "اختيار صورة");
    pickBtn.type = "button";
    var prev = ce("img", "nil-add-prev"); prev.style.display = "none";
    var pickName = ce("span", "nil-add-nm", "مفيش صورة مختارة");
    pickBtn.onclick = function () {
      pickFile(function (f) {
        chosen = f;
        pickName.textContent = f.name || "صورة";
        err.textContent = "";
        if (!isImageFile(f)) {
          /* مش صورة: مفيش معاينة ولا أيقونة مكسورة — الرسالة بس */
          prev.style.display = "none";
          prev.removeAttribute("src");
          err.textContent = "الملف مش صورة — المسموح PNG أو JPG أو WebP";
          return;
        }
        if (f.size > MAX_BYTES) {
          prev.style.display = "none";
          prev.removeAttribute("src");
          err.textContent = "الصورة أكبر من ٢٥ ميجا — اختار صورة أصغر";
          return;
        }
        var r = new FileReader();
        r.onload = function () { prev.src = r.result; prev.style.display = "block"; };
        r.readAsDataURL(f);
      });
    };
    var pickRow = ce("div", "nil-add-pick");
    pickRow.appendChild(pickBtn); pickRow.appendChild(pickName);
    fImg.appendChild(pickRow);
    fImg.appendChild(prev);
    box.appendChild(fImg);

    var err = ce("p", "nil-add-err", "");
    box.appendChild(err);

    var foot = ce("div", "nil-add-foot");
    var ok = ce("button", "nil-btn pri", "حفظ");
    var cancel = ce("button", "nil-btn", "إلغاء");
    foot.appendChild(ok); foot.appendChild(cancel);
    box.appendChild(foot);
    ov.appendChild(box);
    document.body.appendChild(ov);

    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    cancel.onclick = close;
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(); });
    var onKey = function (e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    };
    document.addEventListener("keydown", onKey, true);
    var oldClose = close;
    close = function () { document.removeEventListener("keydown", onKey, true); oldClose(); };

    ok.onclick = function () {
      if (!chosen) { err.textContent = "اختار صورة الأول"; return; }
      if (!isImageFile(chosen)) { err.textContent = "الملف مش صورة — المسموح PNG أو JPG أو WebP"; return; }
      if (chosen.size > MAX_BYTES) { err.textContent = "الصورة أكبر من ٢٥ ميجا — اختار صورة أصغر"; return; }
      var sec = sel.value;
      var after = Promise.resolve();
      if (sec === "__new") {
        var nm = (inNewSec.value || "").trim();
        if (!nm) { err.textContent = "اكتب اسم القسم الجديد"; return; }
        var dup = sections().filter(function (x) { return String(x.l || "").trim() === nm; })[0];
        if (dup) { sec = dup.v; }
        else {
          var id = uid("sec");
          sec = "c:" + id;
          after = putRow({ table: "image_sections", key: "image_sections:" + id, value: { id: id, l: nm, v: sec, created_at: new Date().toISOString() } });
        }
      }
      ok.disabled = true;
      after
        .then(function () { return saveImage(chosen, sec, inTitle.value); })
        .then(function () { close(); return load(); })
        .then(render)
        .then(function () { toast("تم حفظ الصورة"); })
        .catch(function (e) {
          ok.disabled = false;
          err.textContent = (e && e.message) ? e.message : "تعذر حفظ الصورة";
        });
    };
    setTimeout(function () { try { inTitle.focus(); } catch (e) { } }, 30);
  }

  /* منتقي ملف واحد بترجيع الملف للمتصل (بدل الحفظ المباشر) */
  function pickFile(cb) {
    if (!inputEl) {
      inputEl = ce("input");
      inputEl.type = "file";
      inputEl.accept = "image/*";
      inputEl.multiple = true;
      /* علامة عشان مستورد النسخ الاحتياطية ما يخطفش الملف ويفحصه كـJSON */
      inputEl.setAttribute("data-nur-img", "1");
      inputEl.style.display = "none";
      document.body.appendChild(inputEl);
    }
    inputEl.value = "";
    inputEl.onchange = function () {
      var files = Array.prototype.slice.call(inputEl.files || []);
      if (!files.length) return;
      if (typeof cb === "function") { cb(files[0]); return; }
      S.busy = true;
      var chain = Promise.resolve();
      files.forEach(function (f) {
        chain = chain.then(function () { return saveImage(f, section); });
      });
      chain.then(function () {
        S.busy = false;
        return load();
      }).then(render).then(function () { toast(files.length > 1 ? "تمت إضافة " + num(files.length) + " صور" : "تمت إضافة الصورة"); })
        .catch(function () { S.busy = false; toast("تعذر حفظ الصورة"); });
    };
    inputEl.click();
  }

  var MAX_BYTES = 25 * 1024 * 1024;
  function isImageFile(f) {
    var t = String(f.type || "");
    if (t.indexOf("image/") === 0) return true;
    return /\.(png|jpe?g|webp|gif|bmp|heic|heif|avif)$/i.test(String(f.name || ""));
  }
  function nextOrder() {
    var m = -1;
    S.items.forEach(function (i) { if (typeof i.order === "number" && i.order > m) m = i.order; });
    return m + 1;
  }

  function saveImage(file, section, title) {
    return new Promise(function (res, rej) {
      if (!file) return rej(new Error("مفيش صورة"));
      if (!isImageFile(file)) return rej(new Error("الملف مش صورة — المسموح PNG أو JPG أو WebP"));
      if (file.size > MAX_BYTES) return rej(new Error("الصورة أكبر من ٢٥ ميجا — اختار صورة أصغر"));
      var fr = new FileReader();
      fr.onerror = function () { rej(new Error("تعذر قراءة الملف")); };
      fr.onload = function () {
        var img = new Image();
        img.onerror = function () { rej(new Error("الملف مش صورة سليمة")); };
        img.onload = function () {
          var max = 1200, w = img.width, h = img.height;
          var mt = String(file.type || "").toLowerCase();
          /* GIF (متحركة) والأصول الصغيرة بتتخزن زي ما هي — من غير أي إعادة ترميز */
          var keepRaw = /gif/i.test(mt) || (w <= max && h <= max);
          if (keepRaw) {
            var idR = uid("img");
            var nmR = String(title || file.name || "صورة").replace(/\.[a-z0-9]+$/i, "").trim() || "صورة";
            putRow({ table: "images", key: "images:" + idR, value: { id: idR, name: nmR, section: section || "other", data: fr.result, order: nextOrder(), created_at: new Date().toISOString() } })
              .then(res, rej);
            return;
          }
          if (w > max || h > max) {
            var k = Math.min(max / w, max / h);
            w = Math.round(w * k); h = Math.round(h * k);
          }
          var cv = ce("canvas");
          cv.width = w; cv.height = h;
          var cx = cv.getContext("2d");
          cx.drawImage(img, 0, 0, w, h);
          /* نفس نوع الصورة: PNG يفضل PNG (والشفافية تتحفظ)، WebP يفضل WebP */
          var outType = /png/i.test(mt) ? "image/png" : (/webp/i.test(mt) ? "image/webp" : "image/jpeg");
          var data;
          try { data = cv.toDataURL(outType, outType === "image/png" ? undefined : 0.9); } catch (e) { data = fr.result; }
          var id = uid("img");
          var name = String(title || file.name || "صورة").replace(/\.[a-z0-9]+$/i, "").trim() || "صورة";
          putRow({ table: "images", key: "images:" + id, value: { id: id, name: name, section: section || "other", data: data, order: nextOrder(), created_at: new Date().toISOString() } })
            .then(res, rej);
        };
        img.onerror = rej;
        img.src = fr.result;
      };
      fr.onerror = rej;
      fr.readAsDataURL(file);
    });
  }

  function lightbox(item) {
    var wrap = ce("div", "nil-light");
    var box = ce("div", "nil-lbox");
    var im = ce("img"); im.src = item.data; im.alt = item.name || "";
    var close = ce("button", "nil-btn", "إغلاق");
    close.onclick = function () { wrap.remove(); };
    var dl = ce("button", "nil-btn pri", "تنزيل الصورة");
    dl.onclick = function () {
      var a = ce("a"); a.href = item.data; a.download = (item.name || "صورة") + ".jpg";
      document.body.appendChild(a); a.click(); a.remove();
    };
    box.appendChild(im); box.appendChild(dl); box.appendChild(close);
    wrap.appendChild(box);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) wrap.remove(); });
    document.body.appendChild(wrap);
  }

  function cssSearch() {
    if (document.getElementById("nil-search-css")) return;
    var st = document.createElement("style"); st.id = "nil-search-css";
    st.textContent = ".nil-search{margin:10px 0 6px}.nil-search input{width:100%;height:38px;border:1px solid #e6dcc4;border-radius:10px;background:#fff;font-family:inherit;font-size:13px;padding:0 12px;box-sizing:border-box}";
    document.head.appendChild(st);
  }

  /* ترتيب محفوظ: بنبدّل مكان الصورة مع اللي جنبها، وبعدين نعيد ترقيم order للكل ونحفظ */
  function moveItem(it, dir) {
    var list = S.items.slice();
    var i = -1;
    for (var k = 0; k < list.length; k++) if (list[k].id === it.id) { i = k; break; }
    var j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    var chain = Promise.resolve();
    list.forEach(function (x, idx) {
      if (x.order !== idx) {
        x.order = idx;
        chain = chain.then(function () { return putRow({ table: "images", key: "images:" + x.id, value: x }); });
      }
    });
    return chain.then(load).then(render);
  }

  function render() {
    cssSearch();
    if (!root) return;
    writing = true;
    root.innerHTML = "";
    var head = ce("div", "nil-head");
    var ttl = ce("div");
    ttl.appendChild(ce("h2", "nil-title", "مكتبة الصور"));
    ttl.appendChild(ce("p", "nil-sub", "صور الطلاب والمعلمين والأكاديميات والشهادات والإعلانات، محفوظة على جهازك."));
    head.appendChild(ttl);
    var acts = ce("div", "nil-acts");
    var addBtn = ce("button", "nil-btn pri", "إضافة صورة");
    addBtn.onclick = function () { addDialog(S.section === "all" ? "other" : S.section); };
    var secBtn = ce("button", "nil-btn", "قسم جديد");
    secBtn.onclick = function () { S.newSec = !S.newSec; render(); };
    acts.appendChild(addBtn); acts.appendChild(secBtn);
    head.appendChild(acts);
    root.appendChild(head);

    if (S.newSec) {
      var f = ce("div", "nil-new");
      var inp = ce("input"); inp.placeholder = "اسم القسم الجديد"; inp.id = "nil-new-name";
      var ok = ce("button", "nil-btn pri", "حفظ القسم");
      ok.onclick = function () {
        var v = (inp.value || "").trim();
        if (!v) { toast("اكتب اسم القسم"); return; }
        var id = uid("sec");
        putRow({ table: "image_sections", key: "image_sections:" + id, value: { id: id, l: v, v: "c:" + id, created_at: new Date().toISOString() } })
          .then(load).then(function () { S.newSec = false; render(); toast("تمت إضافة القسم"); });
      };
      var cancel = ce("button", "nil-btn", "إلغاء");
      cancel.onclick = function () { S.newSec = false; render(); };
      f.appendChild(inp); f.appendChild(ok); f.appendChild(cancel);
      root.appendChild(f);
    }

    /* بحث بالعنوان زي القديم */
    var srow = ce("div", "nil-search");
    var sinp = ce("input");
    sinp.type = "search";
    sinp.placeholder = "بحث بالعنوان...";
    sinp.value = S.q || "";
    sinp.oninput = function () { S.q = sinp.value; render(); setTimeout(function () { var el = document.getElementById("nil-search-inp"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 0); };
    sinp.id = "nil-search-inp";
    srow.appendChild(sinp);
    root.appendChild(srow);

    var chips = ce("div", "nil-chips");
    var allChip = ce("button", "nil-chip" + (S.section === "all" ? " on" : ""), "كل الأقسام");
    allChip.onclick = function () { S.section = "all"; render(); };
    chips.appendChild(allChip);
    sections().forEach(function (s) {
      var c = ce("button", "nil-chip" + (S.section === s.v ? " on" : ""), s.l);
      c.onclick = function () { S.section = s.v; render(); };
      chips.appendChild(c);
    });
    root.appendChild(chips);

    var q = (S.q || "").trim();
    var items = S.items.filter(function (i) {
      if (S.section !== "all" && i.section !== S.section) return false;
      if (q && (i.name || "").indexOf(q) === -1) return false;
      return true;
    });
    if (!items.length) {
      var em = ce("div", "nil-empty");
      em.appendChild(ce("p", null, "لا توجد صور في هذا القسم."));
      var eb = ce("button", "nil-btn pri", "إضافة صورة");
      eb.onclick = function () { addDialog(S.section === "all" ? "other" : S.section); };
      em.appendChild(eb);
      root.appendChild(em);
    } else {
      var grid = ce("div", "nil-grid");
      items.forEach(function (it) {
        var card = ce("div", "nil-card");
        var im = ce("img", "nil-thumb"); im.src = it.data; im.alt = it.name || ""; im.loading = "lazy";
        im.onclick = function () { lightbox(it); };
        card.appendChild(im);
        var meta = ce("div", "nil-meta");
        meta.appendChild(ce("p", "nil-name", it.name || "صورة"));
        meta.appendChild(ce("span", "nil-tag", labelOf(it.section)));
        var row = ce("div", "nil-row");
        var openB = ce("button", "nil-mini", "فتح");
        openB.onclick = function () { lightbox(it); };
        var up = ce("button", "nil-mini sq", "↑"); up.title = "لأعلى"; up.setAttribute("aria-label", "تحريك لأعلى");
        up.onclick = function () { moveItem(it, -1); };
        var dn = ce("button", "nil-mini sq", "↓"); dn.title = "لأسفل"; dn.setAttribute("aria-label", "تحريك لأسفل");
        dn.onclick = function () { moveItem(it, 1); };
        row.appendChild(openB); row.appendChild(up); row.appendChild(dn);
        var share = ce("button", "nil-mini share", "مشاركة");
        share.onclick = function () {
          if (navigator.canShare && it.data) {
            fetch(it.data).then(function (r) { return r.blob(); }).then(function (blob) {
              var file = new File([blob], (it.name || "صورة") + ".jpg", { type: "image/jpeg" });
              if (navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: it.name || "صورة" });
              throw new Error("no share");
            }).catch(function () { toast("المشاركة غير متاحة على هذا الجهاز"); });
          } else { toast("المشاركة غير متاحة على هذا الجهاز"); }
        };
        var del = ce("button", "nil-mini del", "حذف");
        del.onclick = function () {
          var backup = it;
          delRow("images:" + it.id).then(load).then(render).then(function () {
            toastUndo("تم حذف الصورة", function () {
              return putRow({ table: "images", key: "images:" + backup.id, value: backup }).then(load).then(render);
            });
          });
        };
        row.appendChild(share); row.appendChild(del);
        meta.appendChild(row);
        card.appendChild(meta);
        grid.appendChild(card);
      });
      root.appendChild(grid);
    }
    writing = false;
  }

  function activeTab() {
    var b = document.querySelector('button[aria-selected="true"]');
    return b ? (b.textContent || "").trim() : "";
  }


  /* بنخفي محتوى الشاشة ونسيب شريط التابات ظاهر: لو التاب ليست جوّه الكارت،
     بنخفي إخواتها جوّه الكارت مش الكارت كله (وإلا المحتوى الأصلي بيفضل ظاهر تحت بتاعنا). */
  function hideContent(pn, hidden) {
    var tl = pn.querySelector('[role="tablist"]');
    var keep = tl ? (tl.closest(".mb-3") || tl.parentElement) : null;
    var targets = [];
    Array.prototype.slice.call(pn.children).forEach(function (ch) {
      if (keep && (ch === keep || ch.contains(keep))) {
        Array.prototype.slice.call(ch.children).forEach(function (sib) {
          if (sib === keep || sib.contains(keep)) return;
          if (getComputedStyle(sib).display === "none") return;
          targets.push(sib);
        });
      } else {
        if (getComputedStyle(ch).display === "none") return;
        targets.push(ch);
      }
    });
    targets.forEach(function (t) { hidden.push({ el: t, disp: t.style.display }); t.style.display = "none"; });
  }

  function restore() {
    hidden.forEach(function (h) {
      if (h.el && h.el.style) h.el.style.display = h.disp;
    });
    hidden = [];
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }

  function sync() {
    if (writing) return;
    var on = activeTab() === "الصور";
    var pn = document.querySelector(".route-content");
    if (!on || !pn) { if (root || hidden.length) restore(); return; }
    if (root && root.parentNode === pn) return;
    restore();
    injectCSS();
    hideContent(pn, hidden);
    root = ce("div"); root.id = "nur-img-lib";
    pn.appendChild(root);
    writing = true;
    root.innerHTML = "";
    writing = false;
    load().then(render).catch(function () { toast("تعذر قراءة الصور"); });
  }

  function start() {
    var t = null;
    var obs = new MutationObserver(function () {
      if (writing) return;
      clearTimeout(t);
      t = setTimeout(sync, 180);
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "class"] });
    setTimeout(sync, 600);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
