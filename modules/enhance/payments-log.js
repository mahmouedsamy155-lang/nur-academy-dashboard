/* ============================================================
   payments-log.js — «سجل الدفعات»: فلتر بنوع العملية.
   القديم بيسجّل كل حركة مالية في سجل واحد بأنواع (تحصيل اشتراك / صرف راتب / تسوية…)،
   فالفلتر بيعرض نفس الأنواع اللي في السجل نفسه — مفيش نوع مخترع من عندنا.
   مفيش أي كتابة في البيانات: الفلتر بيخفي صفوف بس.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurPaymentsLog) return;
  window.__nurPaymentsLog = true;

  function logDialog() {
    var dlgs = document.querySelectorAll('[role="dialog"]');
    for (var i = 0; i < dlgs.length; i++) {
      var t = (dlgs[i].querySelector("h2,[role=heading]") || {}).textContent || "";
      if (/سجل الدفعات/.test(t)) return dlgs[i];
    }
    return null;
  }
  function rows(tbl) {
    return [].slice.call(tbl.querySelectorAll("tbody tr")).filter(function (tr) {
      return !tr.classList.contains("nur-pay-subrow");
    });
  }
  /* سطر التفاصيل بيتحرك مع صفه */
  function syncSub(tr, ok) {
    var nx = tr.nextElementSibling;
    while (nx && !nx.classList.contains("nur-pay-subrow")) nx = nx.nextElementSibling;
    if (nx) {
      if (ok) nx.style.removeProperty("display");
      else nx.style.setProperty("display", "none", "important");
    }
  }
  function kindOf(tr) {
    var c = tr.cells && tr.cells[0];
    return c ? (c.textContent || "").trim() : "";
  }

  var activeKind = "";

  function build(dlg) {
    var tbl = dlg.querySelector("table");
    if (!tbl) return;
    if (dlg.querySelector(".nur-pay-filter")) { reapply(dlg, tbl); return; }
    var kinds = [];
    rows(tbl).forEach(function (tr) {
      var k = kindOf(tr);
      if (k && kinds.indexOf(k) < 0) kinds.push(k);
    });
    /* نوع واحد = فلتر بلا معنى، بس الضغط (الأعمدة + سطر التفاصيل) لازم يتطبّق دايماً */

    /* الجدول لازم يفضل جوّه الشاشة على ٣٦٠: السكرول جوه الحاوية مش برّه الشاشة */
    var host = tbl.parentElement;
    if (host) {
      host.style.overflowX = "auto";
      host.style.maxWidth = "100%";
      host.style.webkitOverflowScrolling = "touch";
      /* تدرّج على الحرف الشمال يقول «فيه أعمدة كمان» بدل ما يبان مقطوع */
      host.style.position = host.style.position || "relative";
      if (!host.parentElement.querySelector(".nur-pay-fade")) {
        var fw = document.createElement("div");
        fw.className = "nur-pay-fade";
        fw.style.cssText = "position:absolute;top:0;bottom:0;left:0;width:26px;pointer-events:none;border-radius:8px;" +
          "background:linear-gradient(to left,rgba(255,255,255,0),rgba(250,246,236,.95));z-index:2";
        host.parentElement.appendChild(fw);
        var upd = function () {
          var more = host.scrollWidth - host.clientWidth - Math.abs(host.scrollLeft) > 4;
          fw.style.display = more ? "block" : "none";
        };
        host.addEventListener("scroll", upd);
        setTimeout(upd, 120);
      }
    }
    /* الجدول لازم يتّسع في ٣٦٠: أعمدة مضغوطة ومحتوى بيلف بدل ما يخرج برّه الشاشة */
    dlg.classList.add("nur-pay-log");
    tbl.classList.add("nur-pay-tbl");
    tbl.style.minWidth = "0";
    tbl.style.width = "100%";
    if (!document.getElementById("nur-pay-css")) {
      var st = document.createElement("style");
      st.id = "nur-pay-css";
      st.textContent = '[role="dialog"].nur-pay-log table{min-width:0!important}' +
        '[role="dialog"].nur-pay-log.nur-pay-narrow table{width:100%!important;table-layout:fixed!important;font-size:10.5px!important}' +
        '[role="dialog"].nur-pay-log.nur-pay-narrow table th,[role="dialog"].nur-pay-log.nur-pay-narrow table td{padding:4px 1px!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-word!important;font-size:10.5px!important;line-height:1.35}' +
        '[role="dialog"].nur-pay-log.nur-pay-narrow table th:nth-child(1){width:40%!important}' +
        '[role="dialog"].nur-pay-log.nur-pay-narrow table th:nth-child(3){width:32%!important}' +
        '[role="dialog"].nur-pay-log.nur-pay-narrow table th:nth-child(4),[role="dialog"].nur-pay-log.nur-pay-narrow table td:nth-child(4),' +
        '[role="dialog"].nur-pay-log.nur-pay-narrow table th:nth-child(5),[role="dialog"].nur-pay-log.nur-pay-narrow table td:nth-child(5),' +
        '[role="dialog"].nur-pay-log.nur-pay-narrow table th:nth-child(6),[role="dialog"].nur-pay-log.nur-pay-narrow table td:nth-child(6),' +
        '[role="dialog"].nur-pay-log.nur-pay-narrow table th:nth-child(7),[role="dialog"].nur-pay-log.nur-pay-narrow table td:nth-child(7){display:none!important}' +
        '.nur-pay-sub{display:block;margin-top:2px;font-size:10px;color:#8a7b55;white-space:normal}';
      document.head.appendChild(st);
    }
    if (dlg.firstElementChild) dlg.firstElementChild.style.maxWidth = "100%";

    var narrow = host ? host.clientWidth < 430 : window.innerWidth < 430;
    if (narrow) dlg.classList.add("nur-pay-narrow");

    var wrap = document.createElement("div");
    wrap.className = "nur-pay-filter";
    wrap.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 10px";

    var lab = document.createElement("span");
    lab.textContent = "نوع العملية:";
    lab.style.cssText = "font-size:12px;font-weight:700;color:#6b5a24";
    wrap.appendChild(lab);

    function chip(txt, val) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      b.setAttribute("data-val", val);
      b.style.cssText = "height:30px;padding:0 10px;border-radius:9px;border:1px solid #e2d7bd;background:#fff;color:#3d3527;font-family:inherit;font-size:12px;font-weight:700;cursor:pointer";
      b.onclick = function () { apply(val); };
      return b;
    }
    wrap.appendChild(chip("الكل", ""));
    kinds.forEach(function (k) { wrap.appendChild(chip(k, k)); });
    if (kinds.length < 2) wrap.style.display = "none";   /* نوع واحد: الفلتر يتخفي، الجدول يتضغط */

    function apply(val) {
      activeKind = val;
      [].slice.call(wrap.querySelectorAll("button")).forEach(function (b) {
        var on = b.getAttribute("data-val") === val;
        b.style.background = on ? "#c9a227" : "#fff";
        b.style.color = on ? "#fff" : "#3d3527";
        b.style.borderColor = on ? "#c9a227" : "#e2d7bd";
      });
      var shown = 0;
      rows(tbl).forEach(function (tr) {
        var ok = !val || kindOf(tr) === val;
        if (ok) tr.style.removeProperty("display");
        else tr.style.setProperty("display", "none", "important");
        syncSub(tr, ok);
        if (ok) shown++;
      });
      var empty = dlg.querySelector(".nur-pay-empty");
      if (!shown) {
        if (!empty) {
          empty = document.createElement("div");
          empty.className = "nur-pay-empty";
          empty.textContent = "مفيش حركات من النوع ده";
          empty.style.cssText = "padding:10px;font-size:12px;color:#8a7b55";
          tbl.parentElement.insertBefore(empty, tbl.nextSibling);
        }
      } else if (empty) { empty.remove(); }
      wrap.setAttribute("data-active", val);
    }

    if (narrow) {
      [].slice.call(dlg.querySelectorAll("table")).forEach(function (tb) {
        rows(tb).forEach(function (tr) {
          if (!tr.cells || tr.cells.length < 7) return;
          var nx = tr.nextElementSibling;
          if (nx && nx.classList.contains("nur-pay-subrow")) return;
          var actor = (tr.cells[5].textContent || "").trim();
          var notes = (tr.cells[6].textContent || "").trim();
          var method = (tr.cells[3].textContent || "").trim();
          var party = (tr.cells[4].textContent || "").trim();
          var bits = [];
          if (party && party !== "—") bits.push(party);
          if (method && method !== "—") bits.push(method);
          if (actor && actor !== "—") bits.push("سجّلها: " + actor);
          if (notes && notes !== "—") bits.push("ملاحظات: " + notes);
          if (!bits.length) return;
          var sub = document.createElement("tr");
          sub.className = "nur-pay-subrow";
          var td = document.createElement("td");
          td.colSpan = 3;
          td.textContent = bits.join(" · ");
          td.style.cssText = "padding:0 1px 6px;font-size:10px;color:#8a7b55;border:0;white-space:normal;text-align:start";
          sub.appendChild(td);
          tr.parentNode.insertBefore(sub, tr.nextSibling);
        });
      });
    }

    tbl.parentElement.insertBefore(wrap, tbl);
    var tbody = tbl.querySelector("tbody");
    if (tbody) new MutationObserver(function () { reapply(dlg, tbl); }).observe(tbody, { childList: true, subtree: true });
    apply("");
    wrap.setAttribute("data-kinds", String(kinds.length));
  }

  /* إعادة الرسم بتعيد بناء الصفوف، فالفلتر لازم يترجع يتطبّق بعد كل تغيير */
  function reapply(dlg, tbl) {
    if (!activeKind) return;
    var shown = 0;
    rows(tbl).forEach(function (tr) {
      var ok = kindOf(tr) === activeKind;
      if (ok) tr.style.removeProperty("display");
      else tr.style.setProperty("display", "none", "important");
      syncSub(tr, ok);
      if (ok) shown++;
    });
    var empty = dlg.querySelector(".nur-pay-empty");
    if (!shown && !empty) {
      empty = document.createElement("div");
      empty.className = "nur-pay-empty";
      empty.textContent = "مفيش حركات من النوع ده";
      empty.style.cssText = "padding:10px;font-size:12px;color:#8a7b55";
      if (tbl.parentElement) tbl.parentElement.insertBefore(empty, tbl.nextSibling);
    } else if (shown && empty) { empty.remove(); }
  }

  function run() {
    var dlg = logDialog();
    if (dlg) build(dlg);
  }
  new MutationObserver(function () { setTimeout(run, 60); })
    .observe(document.body, { childList: true, subtree: true });
  setTimeout(run, 800);
})();
