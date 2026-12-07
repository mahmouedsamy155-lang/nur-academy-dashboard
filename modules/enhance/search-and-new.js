/* search-and-new.js — «بحث...» و«طالب جديد»/«أكاديمية جديدة» زي القديم
   (القديم عنده بحث في: #/noor الطلاب والاشتراكات، #/academies الأكاديميات والطلاب، #/home بيانات الطلاب). */
(function () {
  "use strict";
  if (window.__nurSearchNew) return;
  window.__nurSearchNew = true;

  function shown(e) { if (!e || !e.getBoundingClientRect) return false; var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }
  function activeTab() {
    var ts = document.querySelectorAll("[role=tab]");
    for (var i = 0; i < ts.length; i++) {
      if (ts[i].getAttribute("aria-selected") === "true" && shown(ts[i])) return (ts[i].textContent || "").trim();
    }
    return "";
  }
  function textHint() {
    var rc = document.querySelector(".route-content");
    if (!rc) return "";
    return (rc.innerText || "").slice(0, 260);
  }

  function screen() {
    var h = location.hash || "";
    var tab = activeTab();
    if (!tab) {
      var tx = textHint();
      if (tx.indexOf("إدارة الأكاديميات") > -1) tab = "الأكاديميات";
      else if (tx.indexOf("طلاب الأكاديميات") > -1) tab = "الطلاب";
      else if (tx.indexOf("إدارة الطلاب") > -1) tab = "الطلاب";
      else if (tx.indexOf("الاشتراكات") > -1) tab = "الاشتراكات";
    }
    if (h.indexOf("#/noor") === 0) {
      if (tab === "الطلاب") return { key: "noor-students", add: "طالب جديد" };
      if (tab === "المعلمون") return { key: "noor-teachers", add: "" };
      return null;
    }
    if (h.indexOf("#/academies") === 0) {
      if (tab === "الأكاديميات") return { key: "acad", add: "" };
      if (tab === "الطلاب") return { key: "acad-students", add: "طالب جديد" };
      return null;
    }
    return null;
  }

  function filterRows(q) {
    var tables = document.querySelectorAll(".route-content table");
    for (var i = 0; i < tables.length; i++) {
      var rows = tables[i].querySelectorAll("tbody tr");
      for (var j = 0; j < rows.length; j++) {
        var t = (rows[j].textContent || "").trim();
        if (!q || t.indexOf(q) > -1) rows[j].style.removeProperty("display");
        else rows[j].style.setProperty("display", "none", "important");
      }
    }
  }

  function makeInput(prev, own) {
    var w = document.createElement("div");
    w.className = "nur-search-wrap";
    w.style.cssText = own ? "flex:1 1 auto;min-width:0;display:flex;align-items:center" : "display:inline-flex;align-items:center;gap:6px;margin-inline-start:8px";
    var i = document.createElement("input");
    i.type = "search";
    i.className = "nur-search";
    i.placeholder = "بحث...";
    i.style.cssText = "height:38px;width:100%;border:1px solid #e6dcc4;border-radius:10px;background:#fff;font-family:inherit;font-size:12.5px;padding:0 10px;color:#3d3527";
    i.addEventListener("input", function () { filterRows((i.value || "").trim()); });
    w.appendChild(i);
    if (own) return w;
    if (prev && prev.parentNode) prev.parentNode.insertBefore(w, prev);
    else {
      var rc = document.querySelector(".route-content");
      if (rc) rc.appendChild(w);
    }
    return w;
  }

  function makeBtn(text) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "nur-new-btn";
    b.setAttribute("data-label", text);
    b.textContent = text;
    b.style.cssText = "height:38px;white-space:nowrap;padding:0 14px;border-radius:10px;border:1px solid #c9a227;background:#c9a227;color:#fff;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;margin-inline-start:8px";
    b.onclick = function () {
      var rc = document.querySelector(".route-content");
      if (!rc) return;
      var cands = rc.querySelectorAll("button");
      for (var i = 0; i < cands.length; i++) {
        var t = (cands[i].textContent || "").trim();
        if (t === text && cands[i] !== b && shown(cands[i])) { cands[i].click(); return; }
      }
      /* مفيش زرار أصلي — نفتح نفس مسار الإضافة من الروت */
      location.hash = text === "أكاديمية جديدة" ? "#/academies" : "#/noor";
    };
    return b;
  }

  var lastKey = "";
  function run() {
    var s = screen();
    var old = document.querySelectorAll(".nur-search-wrap,.nur-new-btn");
    for (var i = 0; i < old.length; i++) if (old[i].parentNode) old[i].parentNode.removeChild(old[i]);
    if (!s) { lastKey = ""; return; }
    if (!document.querySelector(".route-content")) return;
    var anchor = null;
    var btns = document.querySelectorAll(".route-content button");
    for (var k = 0; k < btns.length; k++) {
      var t = (btns[k].textContent || "").trim();
      if (shown(btns[k]) && (t === "لقطة شاشة" || t === "مشاركة اللقطة" || t === "فلتر")) { anchor = btns[k]; break; }
    }
    if (anchor) {
      /* سطرنا لوحده فوق صف أدوات التطبيق: البحث ياخد العرض والأزرار جنبه */
      var host = anchor.parentNode;
      while (host && host !== document.querySelector(".route-content")) {
        var pv = host.parentNode;
        if (!pv || pv === document.querySelector(".route-content")) break;
        var cs = getComputedStyle(pv);
        if (cs.display.indexOf("flex") === -1 || cs.flexDirection.indexOf("row") === -1) break;
        host = pv;
      }
      var row = document.createElement("div");
      row.className = "nur-search-row";
      row.style.cssText = "display:flex;align-items:center;gap:8px;margin:8px 0;width:100%";
      row.appendChild(makeInput(null, true));
      if (s.add) {
        /* لو التطبيق عنده زرار الإضافة بنفسه، مانكررش زرار تاني */
        var own = false, ab = document.querySelectorAll(".route-content button");
        for (var z2 = 0; z2 < ab.length; z2++) {
          var t2 = (ab[z2].textContent || "").trim();
          if (shown(ab[z2]) && t2 && t2.indexOf(s.add) > -1) { own = true; break; }
        }
        if (!own) row.appendChild(makeBtn(s.add));
      }
      if (host && host.parentNode) host.parentNode.insertBefore(row, host);
    } else {
      var tbl = document.querySelector(".route-content table");
      var box = document.createElement("div");
      box.className = "nur-search-row";
      box.style.cssText = "display:flex;align-items:center;gap:8px;margin:8px 0";
      if (s.add) box.appendChild(makeBtn(s.add));
      box.appendChild(makeInput(null));
      if (tbl && tbl.parentNode) tbl.parentNode.insertBefore(box, tbl);
      else return;
    }
    /* بعض الموديولات بتفضّي نص الأزرار — بنرجّعه */
    var nb = document.querySelectorAll(".nur-new-btn");
    for (var z = 0; z < nb.length; z++) {
      var lab = nb[z].getAttribute("data-label");
      if (lab && !(nb[z].textContent || "").trim()) nb[z].textContent = lab;
    }
    lastKey = s.key;
  }

  setInterval(function () {
    if (!(location.hash || "").match(/^#\/(noor|academies|home|$)/)) return;
    run();
  }, 1200);
  window.addEventListener("hashchange", function () { setTimeout(run, 500); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
