/* db.js — فتح «nur-dash» بنفس السكيما اللي التطبيق متوقعها.
   لو الداتابيز اتعملت فاضية (open بدون upgrade) الـstores مش بتكون موجودة،
   وكل حاجة بعدها ترمي NotFoundError — بنصلحها هنا مرة واحدة. */
(function () {
  "use strict";
  if (window.__nurDB) return;

  var NAME = "nur-dash", VER = 1;

  function open() {
    return new Promise(function (res, rej) {
      var rq = indexedDB.open(NAME, VER);
      rq.onupgradeneeded = function () {
        var d = rq.result;
        if (!d.objectStoreNames.contains("rows")) {
          var s = d.createObjectStore("rows", { keyPath: "key" });
          try { s.createIndex("table", "table", { unique: false }); } catch (e) { }
        }
        if (!d.objectStoreNames.contains("meta")) d.createObjectStore("meta", { keyPath: "key" });
      };
      rq.onsuccess = function () {
        var d = rq.result;
        var ok = d.objectStoreNames.contains("rows") && d.objectStoreNames.contains("meta");
        if (ok) { res(d); return; }
        /* داتابيز مكسورة: نقفلها ونمسحها ونعيد إنشاءها بالسكيما الصح */
        try { d.close(); } catch (e) { }
        var del = indexedDB.deleteDatabase(NAME);
        del.onsuccess = function () { open().then(res, rej); };
        del.onerror = function () { rej(del.error); };
        del.onblocked = function () { rej(new Error("db blocked")); };
      };
      rq.onerror = function () { rej(rq.error); };
    });
  }

  window.__nurDB = open;
  window.__nurDBNames = { db: NAME, stores: ["rows", "meta"], version: VER };
})();
