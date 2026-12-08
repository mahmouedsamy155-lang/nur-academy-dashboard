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
      S.custom = rs.filter(function (r) { return r.table === "image_sections"; }).map(function (r) { return r.value; });
      S.items.sort(function (a, b) { return String(b.created_at || "").localeCompare(String(a.created_at || "")); });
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
    "#nur-img-lib .nil-grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}",
    "#nur-img-lib .nil-card{border:1px solid #e6dcc4;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 6px 18px -14px rgba(0,0,0,.35)}",
    "#nur-img-lib .nil-thumb{display:block;width:100%;aspect-ratio:1/1;object-fit:cover;background:#f4efe2;cursor:zoom-in}",
    "#nur-img-lib .nil-meta{padding:7px 9px 9px}",
    "#nur-img-lib .nil-name{font-size:12.5px;font-weight:600;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    "#nur-img-lib .nil-tag{display:inline-block;margin-top:4px;font-size:11px;color:#7a5c14;background:#f7f1e3;border-radius:999px;padding:2px 8px}",
    "#nur-img-lib .nil-row{display:flex;align-items:center;gap:6px;margin-top:7px}",
    "#nur-img-lib .nil-mini{flex:1;border:1px solid #e2d7bd;background:#fff;border-radius:8px;font-family:inherit;font-size:11.5px;padding:6px 4px;cursor:pointer;color:#5c5340;min-height:34px}",
    "#nur-img-lib .nil-mini.del{color:#a33a2b;border-color:#edcdc6}",
    "#nur-img-lib .nil-empty{border:1px dashed #e0d5bb;border-radius:14px;background:#fdfbf5;padding:26px 14px;text-align:center}",
    "#nur-img-lib .nil-empty p{margin:0 0 10px;font-size:13px;color:#7a7059}",
    "#nur-img-lib .nil-new{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 12px;border:1px solid #e6dcc4;background:#fdfbf5;border-radius:12px;padding:8px}",
    "#nur-img-lib .nil-new input{flex:1;min-width:150px;border:1px solid #e2d7bd;border-radius:9px;padding:9px 11px;font-family:inherit;font-size:13px;min-height:40px}",
    "#nur-img-lib .nil-light{position:fixed;inset:0;z-index:120;background:rgba(20,26,21,.82);display:flex;align-items:center;justify-content:center;padding:16px}",
    "#nur-img-lib .nil-light img{max-width:100%;max-height:82vh;border-radius:12px;background:#fff}",
    "#nur-img-lib .nil-light .nil-btn{margin-top:10px}",
    "#nur-img-lib .nil-lbox{display:flex;flex-direction:column;align-items:center;gap:6px}"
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

  function pickFile(section) {
    if (!inputEl) {
      inputEl = ce("input");
      inputEl.type = "file";
      inputEl.accept = "image/*";
      inputEl.multiple = true;
      inputEl.style.display = "none";
      document.body.appendChild(inputEl);
    }
    inputEl.value = "";
    inputEl.onchange = function () {
      var files = Array.prototype.slice.call(inputEl.files || []);
      if (!files.length) return;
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

  function saveImage(file, section) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var max = 1000, w = img.width, h = img.height;
          if (w > max || h > max) {
            var k = Math.min(max / w, max / h);
            w = Math.round(w * k); h = Math.round(h * k);
          }
          var cv = ce("canvas");
          cv.width = w; cv.height = h;
          cv.getContext("2d").drawImage(img, 0, 0, w, h);
          var data;
          try { data = cv.toDataURL("image/jpeg", 0.82); } catch (e) { data = fr.result; }
          var id = uid("img");
          var name = String(file.name || "صورة").replace(/\.[a-z0-9]+$/i, "");
          putRow({ table: "images", key: "images:" + id, value: { id: id, name: name, section: section || "other", data: data, created_at: new Date().toISOString() } })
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
    addBtn.onclick = function () { pickFile(S.section === "all" ? "other" : S.section); };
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
        putRow({ table: "image_sections", key: "image_sections:" + id, value: { id: id, l: v, created_at: new Date().toISOString() } })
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
      eb.onclick = function () { pickFile(S.section === "all" ? "other" : S.section); };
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
        var share = ce("button", "nil-mini", "مشاركة");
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
          delRow("images:" + it.id).then(load).then(render).then(function () { toast("تم حذف الصورة"); });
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
