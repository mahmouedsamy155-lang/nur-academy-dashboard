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
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { rej(rq.error); };
      rq.onblocked = function () { rej(new Error("db blocked")); };
    });
  }

  function open() {
    return openVer(VER).then(function (d) {
      var ok = d.objectStoreNames.contains("rows") && d.objectStoreNames.contains("meta");
      if (ok) return d;
      var next = (d.version || VER) + 1;
      try { d.close(); } catch (e) { }
      return openVer(next).then(function (d2) {
        return (d2.objectStoreNames.contains("rows") && d2.objectStoreNames.contains("meta")) ? d2 : d2;
      });
    });
  }

  window.__nurDB = open;
  window.__nurDBNames = { db: NAME, stores: ["rows", "meta"], version: VER };
})();
