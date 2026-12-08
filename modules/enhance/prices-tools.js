/* prices-tools.js — «لقطة شاشة» و«مشاركة اللقطة» في شاشة أسعار الحصص، زي الطلاب والمدرسين
   في التطبيق القديم. بيتعرف على جدول الأسعار من رؤوسه (الدولة + باقات) مش من الكلاس،
   لأن كلاس nur-price-tbl مستخدم كمان على جدول الطلاب. */
(function () {
  "use strict";
  if (window.__nurPricesTools) return;
  window.__nurPricesTools = true;

  var NS = "http://www.w3.org/2000/svg";

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function ico(kind) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    var paths = {
      camera: ["M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z", "M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"],
      share: ["M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7", "M16 6l-4-4-4 4", "M12 2v13"]
    }[kind] || [];
    paths.forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); });
    return s;
  }

  function isPrices(tb) {
    var ths = tb.querySelectorAll("thead th");
    if (ths.length !== 6) return false;
    if ((ths[0].textContent || "").trim() !== "الدولة") return false;
    for (var i = 1; i < ths.length - 1; i++) {
      if (!/^باقة/.test((ths[i].textContent || "").trim())) return false;
    }
    return true;
  }

  function pricesTable() {
    var ts = document.querySelectorAll(".route-content table");
    for (var i = 0; i < ts.length; i++) if (isPrices(ts[i])) return ts[i];
    return null;
  }

  var CSS = [
    "#nur-prices-tools{display:flex;gap:6px;align-items:center}",
    "#nur-prices-tools .np-btn{width:40px;height:40px;min-width:40px;border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}",
    "#nur-prices-tools .np-btn:active{background:#faf6ec}",
    "#nur-prices-tools .np-btn svg{width:18px;height:18px}",
    "#nur-prices-toast{position:fixed;right:50%;transform:translateX(50%) translateY(20px);bottom:96px;background:#2b2419;color:#fff;font-family:Cairo,system-ui,sans-serif;font-size:13px;padding:9px 16px;border-radius:10px;opacity:0;pointer-events:none;transition:opacity 160ms,transform 160ms;z-index:2147482000}",
    "#nur-prices-toast.on{opacity:1;transform:translateX(50%) translateY(0)}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-prices-tools-css")) return;
    var s = document.createElement("style"); s.id = "nur-prices-tools-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function toast(msg) {
    var t = document.getElementById("nur-prices-toast");
    if (!t) { t = ce("div"); t.id = "nur-prices-toast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = "on";
    clearTimeout(t.__tm);
    t.__tm = setTimeout(function () { t.className = ""; }, 2200);
  }

  /* شبكة البيانات من الجدول نفسه (من غير عمود الإجراءات) */
  function grid() {
    var tb = pricesTable();
    if (!tb) return [];
    var out = [];
    var head = [];
    var ths = tb.querySelectorAll("thead th");
    for (var i = 0; i < ths.length; i++) head.push((ths[i].textContent || "").trim());
    out.push(head);
    var trs = tb.querySelectorAll("tbody tr");
    for (var r = 0; r < trs.length; r++) {
      var tds = trs[r].querySelectorAll("td");
      if (!tds.length) continue;
      if (tds.length === 1 && tds[0].hasAttribute("colspan")) continue; /* صف «لا توجد بيانات بعد» */
      var row = [];
      for (var c = 0; c < tds.length; c++) row.push((tds[c].innerText || "").trim().replace(/\s+/g, " "));
      out.push(row);
    }
    var actionCol = head.length - 1;
    if (/^إجراءات$/.test(head[actionCol] || "")) {
      return out.map(function (row) { return row.filter(function (_, i) { return i !== actionCol; }); });
    }
    return out;
  }

  function draw() {
    var g = grid();
    if (g.length < 2) return Promise.resolve(null);
    var cols = g[0].length, dpr = 2, pad = 24, rowH = 44;
    var W = Math.max(720, cols * 140 + pad * 2);
    var H = pad + 64 + g.length * rowH + pad;
    var cv = document.createElement("canvas");
    cv.width = W * dpr; cv.height = H * dpr;
    var x = cv.getContext("2d");
    x.scale(dpr, dpr);
    x.fillStyle = "#fdfbf5"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#c9a227"; x.fillRect(0, 0, W, 6);
    x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "middle";
    x.fillStyle = "#2b2419"; x.font = "700 20px Cairo, system-ui, sans-serif";
    x.fillText("أسعار الحصص حسب الدولة", W - pad, pad + 18);
    var colW = (W - pad * 2) / cols;
    g.forEach(function (row, ri) {
      var y = pad + 64 + ri * rowH + rowH / 2;
      if (ri === 0) { x.fillStyle = "#f7f1e3"; x.fillRect(pad, y - rowH / 2, W - pad * 2, rowH); }
      row.forEach(function (cell, ci) {
        var cx = W - pad - ci * colW;
        x.fillStyle = ri === 0 ? "#7a5c14" : "#2b2419";
        x.font = (ri === 0 ? "700 " : "400 ") + "13px Cairo, system-ui, sans-serif";
        var txt = String(cell == null ? "" : cell);
        if (x.measureText(txt).width > colW - 12) {
          while (txt.length > 1 && x.measureText(txt + "…").width > colW - 12) txt = txt.slice(0, -1);
          txt = txt + "…";
        }
        x.fillText(txt, cx - 6, y);
      });
      x.strokeStyle = "#f1e9d8"; x.lineWidth = 1;
      x.beginPath(); x.moveTo(pad, y + rowH / 2); x.lineTo(W - pad, y + rowH / 2); x.stroke();
    });
    return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, "image/png"); });
  }
  window.__nurPricesShot = draw;

  var FILE = "أسعار-الحصص.png";

  function save() {
    draw().then(function (b) {
      if (!b) { toast("لا يوجد ما يُحفظ"); return; }
      var u = URL.createObjectURL(b), a = document.createElement("a");
      a.href = u; a.download = FILE;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
      toast("تم حفظ الصورة");
    }).catch(function () { toast("تعذّر حفظ الصورة"); });
  }

  function share() {
    draw().then(function (b) {
      if (!b) { toast("لا يوجد ما يُشارك"); return; }
      var f = new File([b], FILE, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        return navigator.share({ files: [f], title: "أسعار الحصص حسب الدولة" });
      }
      save();
      return null;
    }).catch(function () { toast("تعذّرت المشاركة"); });
  }

  function inject() {
    var tb = pricesTable();
    if (!tb) return;
    if (document.getElementById("nur-prices-tools")) return;
    /* بنحط الزرارين في نفس سطر «إضافة دولة» والبحث */
    var box = tb.closest("div.p-5") || tb.parentElement.parentElement;
    if (!box) return;
    var bar = null;
    for (var i = 0; i < box.children.length; i++) {
      var k = box.children[i];
      if (k.contains(tb)) break;
      if (k.querySelector && k.querySelector("button")) bar = k;
    }
    if (!bar) return;
    css();
    var tools = ce("div"); tools.id = "nur-prices-tools";
    var shot = ce("button", "np-btn"); shot.type = "button";
    shot.title = "لقطة شاشة"; shot.setAttribute("aria-label", "لقطة شاشة");
    shot.appendChild(ico("camera")); shot.onclick = save;
    var sh = ce("button", "np-btn"); sh.type = "button";
    sh.title = "مشاركة اللقطة"; sh.setAttribute("aria-label", "مشاركة اللقطة");
    sh.appendChild(ico("share")); sh.onclick = share;
    tools.appendChild(shot); tools.appendChild(sh);
    bar.appendChild(tools);
  }

  function run() {
    if (!(location.hash || "").match(/^#\//)) return;
    var box = document.getElementById("nur-prices-tools");
    if (box && !pricesTable()) { box.remove(); return; }
    inject();
  }

  setInterval(run, 1200);
  window.addEventListener("hashchange", function () { setTimeout(run, 500); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
