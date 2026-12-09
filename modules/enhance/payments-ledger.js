/* ============================================================
   payments-ledger.js — دفتر واحد للفلوس (مطابق للقديم: FinanceWorkspace)
   القديم عنده كاتب واحد:
     X=(target, recordId, amount)=> Me({id, target, recordId, amount, date, method, notes, actor, createdAt})
   و«تسجيل دفعة» على اشتراك → X("subscription") و«تسجيل صرف» على مستحق معلم → X("salary")
   وكارت «المحصّل من الطلاب» = مجموع مبالغ payments اللي target="subscription".
   عندنا بقى: دفعة الاشتراك بتكتب subscriptions.paid بس، وصرف الراتب بيكتب agreements.paid بس،
   والسجل مستقل → رقمين اسمهم «المحصّل» بمعنيين مختلفين.
   الموديول ده بيوصل الاتجاهات التلاتة، وكل حركة بتتكتب في **نفس المعاملة**:
     1) تغيير paid في اشتراك  → صف في payments (target=subscription) + تحديث الاشتراك
     2) تغيير paid في اتفاق   → صف في payments (target=salary) + تحديث الاتفاق
     3) صف تحصيل يدوي لطالب   → يزوّد paid في اشتراكه الحالي (target/recordId يتكتبوا في الصف)
     4) صف صرف يدوي لمعلم     → يزوّد paid في اتفاقه (target/recordId يتكتبوا في الصف)
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurPayLedger) return;
  window.__nurPayLedger = true;

  var PAID = {};          /* key → paid */
  var SUBS = {};          /* student_id → {key, value} */
  var AGREE = {};         /* teacher_id → [{key, value}] */
  var ready = false;

  function today() { return new Date().toISOString().slice(0, 10); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function dialogOpen() { return !!document.querySelector('[role="dialog"]'); }
  function uid() { return "pay-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7); }

  function loadCache() {
    var r = window.__nurDashReq && window.__nurDashReq();
    if (!r) return;
    r.onsuccess = function () {
      try {
        var q = r.result.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          (q.result || []).forEach(function (row) {
            var v = row.value || {};
            if (row.table === "subscriptions") {
              PAID[row.key] = num(v.paid);
              if (v.student_id) SUBS[v.student_id] = { key: row.key, value: v };
            } else if (row.table === "agreements") {
              PAID[row.key] = num(v.paid);
              if (v.teacher_id) (AGREE[v.teacher_id] = AGREE[v.teacher_id] || []).push({ key: row.key, value: v });
            } else if (row.table === "payments") {
              PAID[row.key] = 1;
            }
          });
          ready = true;
        };
      } catch (e) { }
    };
  }

  function payRow(o) {
    return {
      id: uid(), target: o.target, recordId: o.recordId, cycleId: o.recordId,
      amount: o.amount, date: o.date || today(), method: o.method || "كاش",
      notes: o.notes || "", actor: "مستخدم", createdAt: new Date().toISOString(),
      kind: o.kind, party_id: o.party_id || null, ref: o.ref || null
    };
  }

  var origPut = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (val, key) {
    try {
      if (this.name === "rows" && val && val.table && val.value && !val.__nurLedger) {
        var t = val.table, v = val.value;

        /* (1) اشتراك: تغيّر المدفوع → صف في السجل */
        if (t === "subscriptions" && dialogOpen()) {
          var oldS = PAID[val.key];
          var newS = num(v.paid);
          if (oldS !== undefined && newS !== oldS) {
            var dS = newS - oldS;
            var rowS = payRow({
              target: "subscription", recordId: v.id, amount: dS, method: v.pay_method,
              kind: dS > 0 ? "تحصيل اشتراك" : "تسوية اشتراك", party_id: v.student_id,
              ref: "اشتراك", notes: dS > 0 ? "" : "إلغاء تسجيل الدفع"
            });
            rowS.__nurLedger = true;
            try { origPut.call(this, { key: "payments:" + rowS.id, table: "payments", value: rowS }); } catch (e) { }
          }
          PAID[val.key] = newS;
          if (v.student_id) SUBS[v.student_id] = { key: val.key, value: v };
        }

        /* (2) اتفاق أجر: تغيّر المدفوع → صف صرف في السجل */
        if (t === "agreements" && dialogOpen()) {
          var oldA = PAID[val.key];
          var newA = num(v.paid);
          if (oldA !== undefined && newA !== oldA) {
            var dA = newA - oldA;
            var rowA = payRow({
              target: "salary", recordId: v.id, amount: dA, method: v.pay_method,
              kind: dA > 0 ? "صرف راتب" : "تسوية راتب", party_id: v.teacher_id,
              ref: "راتب", notes: dA > 0 ? "" : "إلغاء تسجيل الدفع"
            });
            rowA.__nurLedger = true;
            try { origPut.call(this, { key: "payments:" + rowA.id, table: "payments", value: rowA }); } catch (e) { }
          }
          PAID[val.key] = newA;
          if (v.teacher_id) {
            var list = AGREE[v.teacher_id] = AGREE[v.teacher_id] || [];
            var hit = null;
            for (var i = 0; i < list.length; i++) if (list[i].key === val.key) hit = list[i];
            if (hit) hit.value = v; else list.push({ key: val.key, value: v });
          }
        }

        /* (3) تحصيل يدوي من طالب → يزوّد paid في اشتراكه الحالي */
        if (t === "payments" && !val.__nurLedger && dialogOpen()) {
          /* القديم: X(...) بيكتب date: today() دايماً — الصف من غير تاريخ مايبقاش يتيم */
          if (!v.date) v.date = today();
          var amt = num(v.amount);
          var kind = String(v.kind || "");
          if (amt && kind.indexOf("تحصيل") === 0 && v.party_id && SUBS[v.party_id]) {
            var sub = SUBS[v.party_id];
            var nv = Object.assign({}, sub.value, { paid: num(sub.value.paid) + amt, paid_at: today() });
            v.target = "subscription"; v.recordId = nv.id; v.ref = "اشتراك";
            v.kind = "تحصيل اشتراك";
            sub.value = nv; PAID[sub.key] = num(nv.paid);
            var copy = { key: sub.key, table: "subscriptions", value: nv };
            copy.__nurLedger = true;
            try { origPut.call(this, copy); } catch (e) { }
          }
          if (amt && kind.indexOf("صرف") === 0) {
            /* كل صف صرف لازم يتكتب بالشكل الجديد حتى لو مفيش اتفاق أجر:
               target دايماً، و recordId مفتوح (null) لو مفيش اتفاق — عشان السجل مايفضلش صف يتيم */
            v.target = "salary"; v.ref = "راتب"; v.kind = "صرف راتب";
            v.__nurLedger = true;
            if (v.party_id && AGREE[v.party_id] && AGREE[v.party_id].length) {
              var ags = AGREE[v.party_id].slice().sort(function (a, b) {
                return String(b.value.from_date || "").localeCompare(String(a.value.from_date || ""));
              })[0];
              var av = Object.assign({}, ags.value, { paid: num(ags.value.paid) + amt });
              v.recordId = av.id; v.cycleId = av.id;
              ags.value = av; PAID[ags.key] = num(av.paid);
              var copy2 = { key: ags.key, table: "agreements", value: av };
              copy2.__nurLedger = true;
              try { origPut.call(this, copy2); } catch (e) { }
            } else {
              v.recordId = v.recordId || null;
            }
          }
        }
      }
    } catch (e) { }
    return origPut.apply(this, arguments);
  };

  function boot() { try { loadCache(); } catch (e) { } }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.__nurLedgerState = function () { return { ready: ready, paid: PAID, subs: Object.keys(SUBS).length, agree: Object.keys(AGREE).length }; };
})();
