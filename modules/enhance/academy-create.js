/* academy-create.js — مدخل «أكاديمية جديدة» على #/academies بيشتغل حتى لو البروفايل فاضي.
   القديم (routes bundle): addLabel «أكاديمية جديدة» → onAdd: ينشئ سجل فاضي ويفتح شيت «بيانات الأكاديمية».
   هنا: بنعمل سجل فاضي في rows (نفس سكيما التطبيق key/table/value)، وبعد الريلود بنفتح شيت التطبيق
   على السجل الجديد من زرار القلم في صفه — نفس مسار التعديل اللي التطبيق بيعرفه. */
(function () {
  "use strict";
  if (window.__nurAcadCreate) return;
  window.__nurAcadCreate = true;

  var FLAG = "nur-new-academy";
  var CSS = [
    "#nur-acnew-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px;direction:rtl}",
    "#nur-acnew-bar button{border:1px solid #c9a227;background:#c9a227;color:#fff;border-radius:10px;",
    "font-family:Cairo,system-ui,sans-serif;font-size:13px;padding:10px 14px;min-height:44px;cursor:pointer}",
    "#nur-acnew-bar button.ghost{background:#fff;color:#2b2419;border-color:#e2d7bd}"
  ].join("");

  function inject() {
    if (document.getElementById("nur-acnew-css")) return;
    var st = document.createElement("style");
    st.id = "nur-acnew-css";
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function openDb() {
    return new Promise(function (res, rej) {
      var rq = indexedDB.open("nur-dash", 2);
      rq.onupgradeneeded = function () {
        var d = rq.result;
        if (!d.objectStoreNames.contains("rows")) d.createObjectStore("rows", { keyPath: "key" });
        if (!d.objectStoreNames.contains("meta")) d.createObjectStore("meta", { keyPath: "key" });
      };
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { rej(rq.error); };
    });
  }

  function createBlank() {
    var id = "ac" + Date.now().toString(36);
    return openDb().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").put({
          key: "academies:" + id,
          table: "academies",
          value: { id: id, name: "", created_at: new Date().toISOString() }
        });
        tx.oncomplete = function () { res(id); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  /* بعد الريلود: افتح شيت التطبيق على السجل الجديد */
  function openNew() {
    var id = null;
    try { id = sessionStorage.getItem(FLAG); } catch (e) { }
    if (!id) return;
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      var pencil = null;
      var rows = [].slice.call(document.querySelectorAll("#nur-acads tbody tr, #root table tbody tr"));
      for (var i = 0; i < rows.length; i++) {
        var bs = [].slice.call(rows[i].querySelectorAll("button"));
        var p = bs.filter(function (b) { return b.querySelector("svg") && !(b.textContent || "").trim(); })[0];
        if (p && !/del/.test(p.className)) { pencil = p; break; }
      }
      if (pencil) {
        try { sessionStorage.removeItem(FLAG); } catch (e) { }
        clearInterval(iv);
        pencil.click();
        return;
      }
      if (tries > 40) { clearInterval(iv); try { sessionStorage.removeItem(FLAG); } catch (e) { } }
    }, 250);
  }

  function bar() {
    if (!/^#\/academies/.test(location.hash || "")) return;
    var main = document.querySelector(".route-content") || document.querySelector("main");
    if (!main) return;
    var existing = document.getElementById("nur-acnew-bar");
    /* مفيش زرار بنفس الاسم ظاهر على الشاشة؟ سيب الموجود */
    var dup = [].slice.call(document.querySelectorAll("button")).filter(function (b) {
      return b.offsetParent && /^(أكاديمية جديدة|إضافة أكاديمية)$/.test((b.textContent || "").trim()) && !b.closest("#nur-acnew-bar");
    })[0];
    if (dup) { if (existing) existing.remove(); return; }
    if (existing) return;
    var el = document.createElement("div");
    el.id = "nur-acnew-bar";
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = "أكاديمية جديدة";
    b.onclick = function () {
      b.disabled = true;
      b.textContent = "جاري الإنشاء…";
      createBlank().then(function (id) {
        try { sessionStorage.setItem(FLAG, id); } catch (e) { }
        location.reload();
      }).catch(function () {
        b.disabled = false;
        b.textContent = "أكاديمية جديدة";
      });
    };
    el.appendChild(b);
    main.insertBefore(el, main.firstChild);
  }

  function start() {
    inject();
    openNew();
    var t = null;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(bar, 150); })
      .observe(document.body, { childList: true, subtree: true });
    [800, 1800, 3200].forEach(function (d) { setTimeout(bar, d); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
