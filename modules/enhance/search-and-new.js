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
      if (tab === "الاشتراكات") return { key: "noor-subs", add: "", bar: true };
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
    w.style.cssText = own ? "flex:1 1 110px;min-width:0;display:flex;align-items:center" : "display:inline-flex;align-items:center;gap:6px;margin-inline-start:8px";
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


  /* لقطة للجدول الظاهر كصورة PNG + مشاركتها */
  function tableCanvas(tbl) {
    var rows = [].slice.call(tbl.querySelectorAll("tr"));
    if (!rows.length) return null;
    var grid = rows.map(function (tr) {
      return [].slice.call(tr.children).map(function (c) {
        var sel = c.querySelector("select");
        return (sel ? sel.options[sel.selectedIndex].text : (c.innerText || "")).trim().replace(/\s+/g, " ");
      });
    });
    var cols = Math.max.apply(null, grid.map(function (r) { return r.length; }));
    var dpr = 2, pad = 20, W = Math.max(700, cols * 128 + pad * 2), rowH = 38;
    var H = pad + 46 + grid.length * rowH + pad;
    var cv = document.createElement("canvas");
    cv.width = W * dpr; cv.height = H * dpr;
    var x = cv.getContext("2d");
    x.scale(dpr, dpr);
    x.fillStyle = "#fdfbf5"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#c9a227"; x.fillRect(0, 0, W, 6);
    x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "middle";
    var step = (W - pad * 2) / cols;
    grid.forEach(function (row, ri) {
      var y = pad + 46 + ri * rowH;
      if (ri === 0) { x.fillStyle = "#f4ecd8"; x.fillRect(0, pad + 20, W, rowH); }
      x.fillStyle = ri === 0 ? "#6b6152" : "#3d3527";
      x.font = (ri === 0 ? "700 " : "") + "14px Cairo, system-ui, sans-serif";
      row.forEach(function (cell, ci) {
        var tx = cell || "";
        if (tx.length > 18) tx = tx.slice(0, 18) + "…";
        x.fillText(tx, W - pad - ci * step, y);
      });
      x.strokeStyle = "#f0e8d4"; x.beginPath(); x.moveTo(0, y + rowH / 2); x.lineTo(W, y + rowH / 2); x.stroke();
    });
    return cv;
  }
  function toast(msg) {
    var t = document.createElement("div");
    t.textContent = msg;
    t.style.cssText = "position:fixed;bottom:90px;right:50%;transform:translateX(50%);background:#2b2419;color:#fff;font-size:12.5px;padding:9px 16px;border-radius:10px;z-index:9999;font-family:inherit";
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2200);
  }
  function doShot(share) {
    var tbl = document.querySelector(".route-content table");
    var cv = tbl ? tableCanvas(tbl) : null;
    if (!cv) { toast("لا يوجد ما يُحفظ"); return; }
    cv.toBlob(function (blob) {
      if (!blob) { toast("تعذّر إنشاء الصورة"); return; }
      var file = new File([blob], "nur-table.png", { type: "image/png" });
      if (share && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: "جدول" }).catch(function () { });
        return;
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = "nur-table.png"; a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toast(share ? "الصورة اتحفظت" : "الصورة اتحفظت");
    });
  }

  function ce2(t) { return document.createElement(t); }
  function css() {
    if (document.getElementById("nur-sn-css")) return;
    var st = document.createElement("style");
    st.id = "nur-sn-css";
    st.textContent = ".nur-bar-btn{height:38px;white-space:nowrap;border-radius:10px;border:1px solid #e2d7bd;background:#fff;color:#7a5c14;font-family:inherit;font-size:12.5px;font-weight:600;padding:0 12px;cursor:pointer}";
    document.head.appendChild(st);
  }

  var lastKey = "";
  function run() {
    css();
    var s = screen();
    var old = document.querySelectorAll(".nur-search-wrap,.nur-new-btn,.nur-search-row,.nur-bar-btn");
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
      if (s.bar) {
        var bs1 = document.createElement("button");
        bs1.type = "button"; bs1.className = "nur-bar-btn"; bs1.textContent = "لقطة شاشة";
        bs1.onclick = function () { doShot(false); };
        row.appendChild(bs1);
        var bs2 = document.createElement("button");
        bs2.type = "button"; bs2.className = "nur-bar-btn"; bs2.textContent = "مشاركة اللقطة";
        bs2.onclick = function () { doShot(true); };
        row.appendChild(bs2);
      }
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
      if (!tbl || !tbl.parentNode) return;
      var box = document.createElement("div");
      box.className = "nur-search-row";
      box.style.cssText = "display:flex;align-items:center;gap:8px;margin:6px 0 2px;flex-wrap:nowrap;width:100%";
      box.appendChild(makeInput(null, true));
      if (s.add) box.appendChild(makeBtn(s.add));
      if (s.bar) {
        var q1 = document.createElement("button");
        q1.type = "button"; q1.className = "nur-bar-btn"; q1.textContent = "لقطة شاشة";
        q1.onclick = function () { doShot(false); };
        box.appendChild(q1);
        var q2 = document.createElement("button");
        q2.type = "button"; q2.className = "nur-bar-btn"; q2.textContent = "مشاركة اللقطة";
        q2.onclick = function () { doShot(true); };
        box.appendChild(q2);
      }
      /* السطر جوه الكارت في سطر العنوان زي القديم */
      var hd = [].slice.call(document.querySelectorAll(".route-content h1,.route-content h2,.route-content h3,.route-content h4")).filter(function (h) { return h.offsetParent && /الاشتراكات/.test(h.textContent || ""); })[0];
      if (hd && hd.parentNode) hd.parentNode.insertBefore(box, hd.nextSibling);
      else {
        var rc2 = document.querySelector(".route-content");
        if (rc2) rc2.insertBefore(box, rc2.firstChild);
      }
    }
    /* بعض الموديولات بتفضّي نص الأزرار — بنرجّعه */
    var nb = document.querySelectorAll(".nur-new-btn");
    for (var z = 0; z < nb.length; z++) {
      var lab = nb[z].getAttribute("data-label");
      if (lab && !(nb[z].textContent || "").trim()) nb[z].textContent = lab;
    }
    /* لو موديول تاني رسم جدول مكرر على نفس الصفحة، نخلي جدول التطبيق هو الظاهر */
    var nat = [].slice.call(document.querySelectorAll(".route-content table:not(#nur-acad-tbl)")).filter(function (t) { return t.querySelectorAll("thead th").length === 6 && t.offsetParent; });
    if (nat.length) {
      var dup = document.getElementById("nur-acad-tbl");
      if (dup) { var dw = dup.closest("#nur-acad-wrap") || dup; dw.style.setProperty("display", "none", "important"); }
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
