/* ledger-migrate.js — ترحيل صفوف الدفعات القديمة لشكل الدفتر الواحد.
   المشكلة: البيانات الحقيقية اللي جاية من التطبيق القديم فيها صفوف
     {kind:"تحصيل" | "صرف", amount, date, party_id} من غير target/recordId.
   والكروت بقت بتقرا الدفتر → أرقامه القديمة كانت هتقل قدام عينه.
   الترحيل: target + recordId + ref + علامة __nurMigrated عشان مايترحّلش مرتين.
   ولا حاجة بتتمسح: نفس الصف بيتعدّل في مكانه. */
(function () {
  "use strict";
  if (window.__nurLedgerMigrate) return;
  window.__nurLedgerMigrate = true;

  function today() { return new Date().toISOString().slice(0, 10); }

  function run() {
    var r = window.__nurDashReq && window.__nurDashReq();
    if (!r) { setTimeout(run, 800); return; }
    r.onsuccess = function () {
      var db = r.result;
      var rows;
      try {
        var q = db.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () { rows = q.result || []; migrate(db, rows); };
      } catch (e) { }
    };
  }

  function migrate(db, rows) {
    var subs = {}, agree = {};
    rows.forEach(function (row) {
      var v = row.value || {};
      if (row.table === "subscriptions" && v.student_id) subs[v.student_id] = v;
      if (row.table === "agreements" && v.teacher_id) (agree[v.teacher_id] = agree[v.teacher_id] || []).push(v);
    });
    var todo = [];
    rows.forEach(function (row) {
      var v = row.value || {};
      if (row.table !== "payments" || v.target || v.__nurMigrated) return;
      var kind = String(v.kind || "");
      var copy = {};
      for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) copy[k] = v[k];
      if (kind.indexOf("صرف") === 0 || kind.indexOf("راتب") === 0) {
        copy.target = "salary";
        copy.ref = "راتب";
        copy.kind = "صرف راتب";
        var ags = agree[v.party_id] || [];
        ags.sort(function (a, b) { return String(b.from_date || "").localeCompare(String(a.from_date || "")); });
        copy.recordId = ags.length ? ags[0].id : null;
      } else {
        copy.target = "subscription";
        copy.ref = "اشتراك";
        copy.kind = "تحصيل اشتراك";
        var sub = subs[v.party_id];
        copy.recordId = sub ? sub.id : null;
      }
      if (!copy.date) copy.date = today();
      copy.__nurMigrated = 1;
      todo.push({ key: row.key, table: "payments", value: copy });
    });
    if (!todo.length) return;
    try {
      var tx = db.transaction("rows", "readwrite"), st = tx.objectStore("rows");
      todo.forEach(function (row) { st.put(row); });
      tx.oncomplete = function () {
        try { console.warn("[nur-ledger] رحّل " + todo.length + " صف دفع قديم لشكل الدفتر"); } catch (e) { }
      };
    } catch (e) { }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else setTimeout(run, 600);

  /* الترحيل لازم يشتغل لكل صف على حدة وقت الكتابة كمان، مش مرة واحدة عند الإقلاع:
     «استعادة نسخة» بترجّع صفوف قديمة بعد ما الترحيل يكون خلص، وكانت بتفضل بلا target
     فالكروت تقرا صفر. أي صف دفعات بيتكتب بلا target بيترحّل قبل ما يتخزّن. */
  function normTarget(v) {
    var kind = String((v && v.kind) || "");
    var isOut = /^صرف/.test(kind) || /^راتب/.test(kind) || /^سلفة/.test(kind);
    var copy = {};
    for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) copy[k] = v[k];
    copy.target = isOut ? "salary" : "subscription";
    copy.ref = isOut ? "راتب" : "اشتراك";
    if (!/اشتراك|راتب|تسوية/.test(String(copy.kind || ""))) copy.kind = isOut ? "صرف راتب" : "تحصيل اشتراك";
    if (!copy.date) copy.date = today();
    copy.__nurMigrated = 1;
    return copy;
  }
  var _put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (val) {
    try {
      if (this.name === "rows" && val && val.table === "payments" && val.value && !val.value.target) {
        val.value = normTarget(val.value);
      }
    } catch (e) { }
    return _put.apply(this, arguments);
  };

})();
