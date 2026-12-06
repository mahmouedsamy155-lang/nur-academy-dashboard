/* ============================================================
   subscriptions-table.js — جدول الاشتراكات (نور الدين)
   القديم: الطالب · المبلغ · الحالة · تاريخ الدفع · وسيلة الدفع · الإجراءات.
   الموديول بيقرأ جدول payments من IndexedDB (اللي بيتسجل من «تحصيل دفعة»)
   ويعرضه بشكل الجدول القديم، مع إجمالي وزر تحصيل دفعة.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurSubsTable) return;
  window.__nurSubsTable = true;

  var S = { rows: [], students: [], teachers: [], academies: [], acadMode: false };
  var root = null, hidden = [], writing = false, origBtn = null;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function num(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[Number(d)]; }); }
  function money(v) { return num(Math.round(Number(v) || 0)) + " ج.م"; }
  function db() { return new Promise(function (res, rej) { var r = indexedDB.open("nur-dash"); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function allRows() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () { res(q.result || []); };
        q.onerror = function () { rej(q.error); };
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

  function fmtDate(d) {
    if (!d) return "—";
    var p = String(d).slice(0, 10).split("-");
    if (p.length < 3) return String(d);
    var months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    return num(Number(p[2])) + " " + months[Number(p[1]) - 1] + " " + num(p[0]);
  }
  function methodLabel(m) {
    return { cash: "نقدي", wallet: "محفظة إلكترونية", bank: "تحويل بنكي", card: "بطاقة", instapay: "إنستاباي" }[m] || (m ? String(m) : "—");
  }
  function nameOf(id) {
    var s = S.students.filter(function (x) { return x.id === id; })[0];
    if (s) return s.name;
    var t = S.teachers.filter(function (x) { return x.id === id; })[0];
    if (t) return t.name;
    var a = S.academies.filter(function (x) { return x.id === id; })[0];
    return a ? a.name : "—";
  }
  function isStudentPay(p) { return S.students.some(function (s) { return s.id === p.party_id; }); }

  function load() {
    return allRows().then(function (rs) {
      S.students = rs.filter(function (r) { return r.table === "students"; }).map(function (r) { return r.value; });
      S.teachers = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
      S.academies = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
      S.rows = rs.filter(function (r) { return r.table === "payments"; }).map(function (r) { return r.value; })
        .filter(function (p) { return !p.party_id || isStudentPay(p); })
        .sort(function (a, b) { return String(b.date || b.created_at || "").localeCompare(String(a.date || a.created_at || "")); });
    });
  }

  var CSS = [
    "#nur-subs{font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419}",
    "#nur-subs .sb-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;margin:0 0 10px}",
    "#nur-subs .sb-total{font-size:12.5px;color:#7a7059}",
    "#nur-subs .sb-total b{color:#7a5c14;font-size:15px}",
    "#nur-subs .sb-btn{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;font-family:inherit;font-size:12.5px;padding:9px 12px;min-height:40px;cursor:pointer}",
    "#nur-subs .sb-btn.pri{background:#ac822a;border-color:#ac822a;color:#fff}",
    "#nur-subs .sb-card{border:1px solid #e6dcc4;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 6px 18px -16px rgba(0,0,0,.4)}",
    "#nur-subs .sb-scroll{overflow-x:auto;scrollbar-width:thin;scrollbar-color:#c9b48a #f4efe2}","#nur-subs .sb-scroll::-webkit-scrollbar{height:8px}","#nur-subs .sb-scroll::-webkit-scrollbar-thumb{background:#c9b48a;border-radius:999px}","#nur-subs .sb-scroll::-webkit-scrollbar-track{background:#f4efe2}",
    "#nur-subs table{width:100%;border-collapse:collapse;font-size:12px;min-width:560px}",
    "#nur-subs th{background:#fdfbf5;color:#7a7059;font-weight:600;text-align:right;padding:9px 8px;white-space:nowrap;border-bottom:1px solid #eee3ca}",
    "#nur-subs td{padding:9px 8px;border-bottom:1px solid #f1e9d8;white-space:nowrap}",
    "#nur-subs tr:last-child td{border-bottom:0}",
    "#nur-subs .sb-badge{display:inline-block;border-radius:999px;padding:2px 9px;font-size:11px;background:#eaf5ec;color:#1f6b3a}",
    "#nur-subs .sb-empty{padding:26px 14px;text-align:center;color:#7a7059;font-size:13px}",
    "#nur-subs .sb-hint{margin:6px 0 0;font-size:11.5px;color:#7a7059}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-subs-css")) return;
    var st = ce("style"); st.id = "nur-subs-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function toast(msg) {
    var t = ce("div", null, msg);
    t.style.cssText = "position:fixed;bottom:96px;left:50%;transform:translateX(-50%);z-index:130;background:#2a221a;color:#fff;font-family:Cairo,system-ui,sans-serif;font-size:13px;padding:10px 16px;border-radius:999px";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2000);
  }

  function render() {
    if (!root) return;
    writing = true;
    root.innerHTML = "";
    var total = S.rows.reduce(function (a, p) { return a + (Number(p.amount) || 0); }, 0);

    var bar = ce("div", "sb-bar");
    var tot = ce("div", "sb-total");
    tot.innerHTML = "إجمالي الاشتراكات: <b>" + money(total) + "</b> · " + num(S.rows.length) + " سجل";
    bar.appendChild(tot);
    var add = ce("button", "sb-btn pri", "تحصيل دفعة");
    add.onclick = function () {
      if (origBtn && origBtn.isConnected && window.__nurOrigClick) window.__nurOrigClick(origBtn);
      else if (origBtn && origBtn.isConnected) origBtn.click();
      else toast("افتح «تحصيل دفعة» من تبويب الرواتب");
    };
    bar.appendChild(add);
    root.appendChild(bar);

    var card = ce("div", "sb-card");
    if (!S.rows.length) {
      card.appendChild(ce("div", "sb-empty", "لا توجد اشتراكات مسجلة بعد. سجّل أول دفعة من زر «تحصيل دفعة»."));
    } else {
      var sc = ce("div", "sb-scroll");
      var tb = ce("table");
      var thead = ce("thead"), tr = ce("tr");
      var heads = ["الطالب"];
      if (S.acadMode) heads.push("الأكاديمية");
      heads = heads.concat(["المبلغ", "الحالة", "تاريخ الدفع", "وسيلة الدفع", "الإجراءات"]);
      heads.forEach(function (h) { tr.appendChild(ce("th", null, h)); });
      thead.appendChild(tr); tb.appendChild(thead);
      var tbody = ce("tbody");
      S.rows.forEach(function (p) {
        var r = ce("tr");
        r.appendChild(ce("td", null, nameOf(p.party_id)));
        if (S.acadMode) {
          var st = S.students.filter(function (x) { return x.id === p.party_id; })[0];
          var ac = st ? S.academies.filter(function (x) { return x.id === st.academy_id; })[0] : null;
          r.appendChild(ce("td", null, ac ? ac.name : "—"));
        }
        r.appendChild(ce("td", null, money(p.amount)));
        var tdS = ce("td"); tdS.appendChild(ce("span", "sb-badge", "مدفوع")); r.appendChild(tdS);
        r.appendChild(ce("td", null, fmtDate(p.date)));
        r.appendChild(ce("td", null, methodLabel(p.method)));
        var tdA = ce("td");
        var del = ce("button", "sb-btn", "حذف");
        del.style.minHeight = "32px"; del.style.padding = "4px 10px"; del.style.fontSize = "11.5px";
        del.onclick = function () {
          delRow("payments:" + p.id).then(load).then(render).then(function () { toast("تم حذف السجل"); });
        };
        tdA.appendChild(del); r.appendChild(tdA);
        tbody.appendChild(r);
      });
      tb.appendChild(tbody);
      sc.appendChild(tb);
      card.appendChild(sc);
    }
    root.appendChild(card);
    root.appendChild(ce("p", "sb-hint", "كل دفعة تُسجَّل بتاريخها ووسيلة دفعها، والحذف يزيل السجل فقط."));
    writing = false;
  }

  function activeTab() {
    var b = document.querySelector('button[aria-selected="true"]');
    return b ? (b.textContent || "").trim() : "";
  }
  function restore() {
    hidden.forEach(function (h) { if (h.el && h.el.style) h.el.style.display = h.disp; });
    hidden = [];
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }
  function sync() {
    if (writing) return;
    var h = location.hash || "";
    var on = activeTab() === "الاشتراكات" && (h.indexOf("#/noor") === 0 || h.indexOf("#/academies") === 0);
    S.acadMode = h.indexOf("#/academies") === 0;
    var pn = document.querySelector(".route-content");
    if (!on || !pn) { if (root || hidden.length) restore(); return; }
    if (root && root.parentNode === pn) return;
    restore();
    if (!origBtn) {
      var c = Array.prototype.slice.call(document.querySelectorAll("button")).filter(function (b) { return /تحصيل دفعة/.test(b.textContent) && !b.closest('[id^="nur-"]'); })[0];
      if (c) origBtn = c;
    }
    injectCSS();
    Array.prototype.slice.call(pn.children).forEach(function (ch) {
      hidden.push({ el: ch, disp: ch.style.display });
      ch.style.display = "none";
    });
    root = ce("div"); root.id = "nur-subs";
    pn.appendChild(root);
    writing = true; root.innerHTML = ""; writing = false;
    load().then(render).catch(function () {});
  }
  function start() {
    var t = null;
    new MutationObserver(function () {
      if (writing) return;
      clearTimeout(t); t = setTimeout(sync, 180);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "class"] });
    setTimeout(sync, 900);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
