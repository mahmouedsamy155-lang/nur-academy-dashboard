/* finance-cards-ledger.js — كروت الفلوس في #/finance تقرا من الدفتر الواحد.
   القياس اللي دفعه: اتفاق أجر ٣٠٠ + صرف ١٥٠ في السجل، والكروت بتقول
   «إجمالي مستحقات المعلمين ٠ · الرواتب المسددة ٠ · المتبقي للمعلمين ٠»،
   لأن التطبيق بيحسبها من جدول `salaries` الفاضي. القديم بيحسبها من:
     مستحق = مجموع rate في agreements   ·   مسدد = مجموع payments (target="salary")
   ودي نفس حسبة القديم: X(target,recordId,amount) في دفتر واحد.
   الكارت في الواجهة: <div><div class="text-xs…">العنوان</div><div class="… font-bold">القيمة</div></div>
   بنكتب القيمة بس، وبنعيد الحساب لما أي حاجة تتغير، ومفيش كتابة لو الرقم مطابق (مفيش حلقة). */
(function () {
  "use strict";
  if (window.__nurFinCards) return;
  window.__nurFinCards = true;

  var AR = "٠١٢٣٤٥٦٧٨٩";
  function money(n) {
    var v = Math.round(Number(n) || 0);
    var neg = v < 0; v = Math.abs(v);
    var s = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
    s = s.replace(/\d/g, function (d) { return AR[+d]; });
    return (neg ? "-" : "") + s + " $";
  }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  function rows() {
    return new Promise(function (res) {
      var r = window.__nurDashReq && window.__nurDashReq();
      if (!r) return res([]);
      r.onsuccess = function () {
        try {
          var q = r.result.transaction("rows", "readonly").objectStore("rows").getAll();
          q.onsuccess = function () { res(q.result || []); };
          q.onerror = function () { res([]); };
        } catch (e) { res([]); }
      };
      r.onerror = function () { res([]); };
    });
  }

  function setCard(label, text) {
    var nodes = [].slice.call(document.querySelectorAll("div,span,p"));
    for (var i = 0; i < nodes.length; i++) {
      var e = nodes[i];
      if (e.children.length) continue;
      if ((e.textContent || "").trim() !== label) continue;
      var val = e.nextElementSibling;
      if (!val) continue;
      if ((val.textContent || "").trim() === text) return false;
      val.textContent = text;
      return true;
    }
    return false;
  }

  var busy = false, lastSig = "";
  function run() {
    if (busy) return;
    if (!/^#\/finance/.test(location.hash || "")) return;
    busy = true;
    rows().then(function (all) {
      var due = 0, paidSal = 0, collected = 0, subsTotal = 0, paidSubs = 0, paidAgree = 0;
      all.forEach(function (row) {
        var v = row.value || {};
        if (row.table === "agreements") {
          if (v.status && v.status !== "active") return;
          due += num(v.rate);
          paidAgree += num(v.paid);
        } else if (row.table === "payments") {
          if (v.target === "salary") paidSal += num(v.amount);
          else if (v.target === "subscription") collected += num(v.amount);
        } else if (row.table === "subscriptions") {
          subsTotal += num(v.amount);
          paidSubs += num(v.paid);
        }
      });
      /* شبكة أمان: الرقم ما ينقصش أبدًا عن المسجَّل في السجلات نفسها،
         حتى لو صفوف الدفتر القديمة لسه ما اترحّلتش */
      paidSal = Math.max(paidSal, paidAgree);
      collected = Math.max(collected, paidSubs);
      var sig = [due, paidSal, collected, subsTotal].join("|");
      if (sig === lastSig) { busy = false; return; }
      lastSig = sig;
      setCard("إجمالي مستحقات المعلمين", money(due));
      setCard("الرواتب المسددة", money(paidSal));
      setCard("المتبقي للمعلمين", money(Math.max(0, due - paidSal)));
      setCard("المحصّل من الطلاب", money(collected));
      setCard("المتبقي على الطلاب", money(Math.max(0, subsTotal - collected)));
      busy = false;
    }).catch(function () { busy = false; });
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; run(); }, 350); }
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("hashchange", schedule);
  setInterval(schedule, 1500);
  schedule();
})();
