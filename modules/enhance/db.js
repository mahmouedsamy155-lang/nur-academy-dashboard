/* db.js — سكيما «nur-dash» المشتركة.
   التطبيق (app-cert.js) كان بيفتح النسخة ١ ثابتة، فالـupgrade عمره ما بيشتغل
   لو الداتابيز موجودة بشكل تاني → NotFoundError وكل حاجة بتموت.
   هنا: النسخة ٢ + إنشاء rows/meta + ترحيل أي store قديم لـrows. */
(function () {
  "use strict";
  if (window.__nurDB) return;

  var NAME = "nur-dash", VER = 2;

  function upgrade(d, tx) {
    if (!d.objectStoreNames.contains("rows")) {
      var s = d.createObjectStore("rows", { keyPath: "key" });
      try { s.createIndex("table", "table", { unique: false }); } catch (e) { }
    }
    if (!d.objectStoreNames.contains("meta")) d.createObjectStore("meta", { keyPath: "key" });

    /* ترحيل: أي store قديم غير rows/meta ننقل محتواه لـrows بدل ما يتوه */
    try {
      var names = Array.prototype.slice.call(d.objectStoreNames);
      names.forEach(function (nm) {
        if (nm === "rows" || nm === "meta") return;
        var src = tx.objectStore(nm);
        var dst = tx.objectStore("rows");
        var q = src.openCursor();
        q.onsuccess = function () {
          var c = q.result;
          if (!c) return;
          var v = c.value;
          var id = (v && (v.id || v.key)) || c.key;
          try {
            dst.put({ key: nm + ":" + id, table: nm, value: v });
          } catch (e) { }
          c.continue();
        };
      });
    } catch (e) { }
  }

  function openVer(ver) {
    return new Promise(function (res, rej) {
      var rq = indexedDB.open(NAME, ver);
      rq.onupgradeneeded = function () { upgrade(rq.result, rq.transaction); };
      rq.onsuccess = function () {
        try { rq.result.onversionchange = function () { try { rq.result.close(); } catch (e) { } }; } catch (e) { }
        res(rq.result);
      };
      rq.onerror = function () { rej(rq.error); };
      rq.onblocked = function () { rej(new Error("db blocked")); };
    });
  }

  /* ترحيل بعد الفتح: أي store قديم غير rows/meta ننقل ريكورداته لـrows
     بنفس الشكل، وبعد النجاح نفضّيه. بيمشي على كل فتح (idempotent). */
  function migrate(d) {
    return new Promise(function (res) {
      var names;
      try { names = Array.prototype.slice.call(d.objectStoreNames); } catch (e) { return res(0); }
      var legacy = names.filter(function (n) { return n !== "rows" && n !== "meta"; });
      if (!legacy.length) return res(0);
      var moved = 0;
      var idx = 0;
      function next() {
        if (idx >= legacy.length) { window.__nurMigrated = (window.__nurMigrated || 0) + moved; return res(moved); }
        var nm = legacy[idx++];
        var recs = [];
        var txr;
        try { txr = d.transaction(nm, "readonly"); } catch (e) { return next(); }
        var q = txr.objectStore(nm).getAll();
        q.onsuccess = function () {
          recs = q.result || [];
          if (!recs.length) return next();
          var txw;
          try { txw = d.transaction(["rows", nm], "readwrite"); } catch (e) { return next(); }
          var dst = txw.objectStore("rows");
          recs.forEach(function (r) {
            var id = (r && (r.id || r.key)) || ("rec" + Math.random().toString(36).slice(2));
            var rec = (r && r.key && r.table) ? r : { key: nm + ":" + id, table: (r && r.table) || nm, value: (r && r.value) || r };
            try { dst.put(rec); moved++; } catch (e) { }
          });
          txw.oncomplete = function () {
            /* نفضّي الستور القديم بعد نجاح النقل */
            try {
              var txc = d.transaction(nm, "readwrite");
              txc.objectStore(nm).clear();
            } catch (e) { }
            next();
          };
          txw.onerror = function () { next(); };
        };
        q.onerror = function () { next(); };
      }
      next();
    });
  }

  /* تنظيف التكرار: نفس (table + id) بمفاتيح مختلفة → نسيب المفتاح القانوني table:id */
  function dedupe(d) {
    return new Promise(function (res) {
      var tx;
      try { tx = d.transaction("rows", "readwrite"); } catch (e) { return res(0); }
      var st = tx.objectStore("rows");
      var q = st.getAll();
      var removed = 0;
      q.onsuccess = function () {
        var all = q.result || [];
        var seen = {};
        all.forEach(function (r) {
          var v = r.value || {};
          var id = v.id || r.key;
          var sig = (r.table || "") + "|" + id;
          var canon = (r.table || "") + ":" + id;
          if (!seen[sig]) { seen[sig] = r.key; return; }
          if (r.key === canon) { seen[sig] = canon; return; }
          try { st.delete(r.key); removed++; } catch (e) { }
        });
        tx.oncomplete = function () { res(removed); };
        tx.onerror = function () { res(removed); };
      };
      q.onerror = function () { res(0); };
    });
  }

  function open() {
    return openVer(VER).then(function (d) {
      return migrate(d).then(function () { return dedupe(d); }).then(function () { return d; });
      var ok = d.objectStoreNames.contains("rows") && d.objectStoreNames.contains("meta");
      if (ok) return d;
      var next = (d.version || VER) + 1;
      try { d.close(); } catch (e) { }
      return openVer(next).then(function (d2) {
        return migrate(d2).then(function () { return dedupe(d2); }).then(function () { return d2; });
      });
    });
  }

  /* شكل شبيه بـIDBOpenDBRequest للموديولات القديمة اللي بتستخدم r.onsuccess */
  window.__nurDashReq = function () {
    var o = { onsuccess: null, onerror: null, result: null, error: null };
    open().then(function (dd) { o.result = dd; if (o.onsuccess) o.onsuccess(); }, function (e) { o.error = e; if (o.onerror) o.onerror(); });
    return o;
  };

  window.__nurDB = open;
  window.__nurDBNames = { db: NAME, stores: ["rows", "meta"], version: VER };
})();
