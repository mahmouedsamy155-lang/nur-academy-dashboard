/* ============================================================
   images-pro.js — محرر صور الباقات والعروض (الصور)
   يُحمَّل بسطر في index.html:
   <script src="./modules/enhance/images-pro.js" defer></script>
   بيضيف زر «🖼️ محرر الصور» في تبويب «الصور» جوه نور الدين:
   قالب + مقاس (ستوري/منشور) + اسم الأكاديمية + رقم واتساب + نص العرض + الشعار،
   مع معاينة حية وحفظ/مشاركة الصورة. لا يعدّل أي بيانات في التطبيق.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurImagesPro) return;
  window.__nurImagesPro = true;

  var SIZES = { story: [1080, 1920], post: [1080, 1080] };
  var S = { tpl: "offer", size: "story", academy: "", phone: "", offer: "", logo: "", title: "" };

  var el = {};

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[Number(d)]; }); }

  function onImagesTab() {
    if ((location.hash || "").indexOf("#/noor") === -1) return false;
    var all = document.querySelectorAll("h3,div,span");
    for (var i = 0; i < all.length; i++) {
      if (/باقات الاشتراك الشهرية/.test(all[i].textContent || "") && all[i].children.length === 0) return true;
    }
    return false;
  }

  var CSS = [
    ".ipx-fab{position:fixed;bottom:78px;inset-inline-end:16px;z-index:66;display:none;align-items:center;gap:6px;",
    "padding:10px 16px;border-radius:999px;background:#2a221a;color:#fff;border:0;font-family:Cairo,system-ui,sans-serif;",
    "font-size:13px;box-shadow:0 10px 26px -10px rgba(0,0,0,.5);cursor:pointer}",
    ".ipx-fab.on{display:inline-flex}",
    ".ipx-wrap{position:fixed;inset:0;z-index:70;display:none;align-items:flex-start;justify-content:center;background:rgba(20,26,21,.45);padding:16px;overflow:auto;font-family:Cairo,system-ui,sans-serif;direction:rtl}",
    ".ipx-wrap.on{display:flex}",
    ".ipx-card{background:#fff;color:#2b2419;border-radius:18px;width:min(860px,100%);padding:16px;box-shadow:0 24px 60px -24px rgba(0,0,0,.5)}",
    ".ipx-card h3{margin:0 0 10px;font-family:Amiri,serif;font-size:19px}",
    ".ipx-grid{display:grid;gap:10px;grid-template-columns:1fr;align-items:start}",
    "@media(min-width:720px){.ipx-grid{grid-template-columns:320px 1fr}}",
    ".ipx-f{display:flex;flex-direction:column;font-size:12px;color:#6b6255;gap:4px;margin-bottom:8px}",
    ".ipx-f input,.ipx-f select,.ipx-f textarea{padding:8px;border-radius:10px;border:1px solid #e6ddcb;font-family:inherit;font-size:13px;background:#fff;color:#2b2419}",
    ".ipx-f textarea{min-height:70px;resize:vertical}",
    ".ipx-btn{border:1px solid #e6ddcb;background:#fff;color:#2b2419;border-radius:10px;padding:8px 12px;font-size:13px;cursor:pointer;font-family:inherit}",
    ".ipx-btn.gold{background:#b8912f;border-color:#b8912f;color:#fff}",
    ".ipx-prev{background:#faf6ec;border:1px solid #efe6d4;border-radius:14px;padding:10px;display:flex;justify-content:center}",
    ".ipx-prev canvas{max-width:100%;height:auto;border-radius:10px;box-shadow:0 10px 30px -18px rgba(0,0,0,.5)}",
    ".ipx-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}"
  ].join("\n");

  function build() {
    var st = ce("style"); st.textContent = CSS; document.head.appendChild(st);

    var fab = ce("button", "ipx-fab", ""); fab.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg> محرر الصور';
    fab.type = "button";
    fab.addEventListener("click", openPanel);
    el.fab = fab;
    document.body.appendChild(fab);

    var wrap = ce("div", "ipx-wrap");
    wrap.addEventListener("click", function (e) { if (e.target === wrap) wrap.classList.remove("on"); });
    el.wrap = wrap;
    document.body.appendChild(wrap);

    setInterval(function () { el.fab.classList.toggle("on", onImagesTab()); }, 900);
  }

  function openPanel() {
    el.wrap.innerHTML = "";
    var card = ce("div", "ipx-card");
    card.appendChild(ce("h3", "", "محرر صور الباقات"));
    el.wrap.appendChild(card);
    el.wrap.classList.add("on");
    readAcademies().then(function (academies) {
      S.academy = S.academy || (academies[0] && academies[0].name) || "";
      render(card, academies);
    }).catch(function () { render(card, []); });
  }

  function readAcademies() {
    return new Promise(function (res) {
      var r = indexedDB.open("nur-dash");
      r.onerror = function () { res([]); };
      r.onsuccess = function () {
        var db = r.result;
        if (!db.objectStoreNames.contains("rows")) return res([]);
        var t = db.transaction("rows", "readonly").objectStore("rows").getAll();
        t.onerror = function () { res([]); };
        t.onsuccess = function () {
          var out = [];
          (t.result || []).forEach(function (row) {
            if (row && row.table === "academies" && row.value) out.push(row.value);
          });
          res(out);
        };
      };
    });
  }

  function render(card, academies) {
    var grid = ce("div", "ipx-grid");
    var form = ce("div");
    var side = ce("div");

    var selTpl = ce("select");
    [["offer", "عرض / خصم"], ["package", "باقة اشتراك"], ["welcome", "ترحيب بطالب جديد"]].forEach(function (p) {
      var o = ce("option", null, p[1]); o.value = p[0]; selTpl.appendChild(o);
    });
    selTpl.value = S.tpl;
    selTpl.addEventListener("change", function () { S.tpl = selTpl.value; draw(); });
    form.appendChild(wrapField("القالب", selTpl));

    var selSize = ce("select");
    [["story", "ستوري ١٠٨٠×١٩٢٠"], ["post", "منشور ١٠٨٠×١٠٨٠"]].forEach(function (p) {
      var o = ce("option", null, p[1]); o.value = p[0]; selSize.appendChild(o);
    });
    selSize.value = S.size;
    selSize.addEventListener("change", function () { S.size = selSize.value; draw(); });
    form.appendChild(wrapField("المقاس", selSize));

    form.appendChild(input("اسم الأكاديمية", S.academy, function (v) { S.academy = v; draw(); }));
    form.appendChild(input("رقم واتساب", S.phone, function (v) { S.phone = v; draw(); }, "01xxxxxxxxx"));
    form.appendChild(input("عنوان كبير", S.title, function (v) { S.title = v; draw(); }, "مثال: خصم ٢٠٪"));
    form.appendChild(textarea("نص العرض", S.offer, function (v) { S.offer = v; draw(); }, "اكتب العرض هنا…"));

    var logoRow = ce("div", "ipx-f");
    logoRow.appendChild(document.createTextNode("الشعار"));
    var file = ce("input");
    file.type = "file";
    file.accept = "image/*";
    file.addEventListener("change", function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () { S.logo = String(fr.result || ""); draw(); };
      fr.readAsDataURL(f);
    });
    logoRow.appendChild(file);
    form.appendChild(logoRow);

    if (academies.length) {
      var pick = ce("div", "ipx-f");
      pick.appendChild(document.createTextNode("اختيار سريع من الأكاديميات"));
      var chips = ce("div");
      chips.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
      academies.forEach(function (a) {
        var b = ce("button", "ipx-btn", a.name || "أكاديمية");
        b.type = "button";
        b.addEventListener("click", function () { S.academy = a.name || ""; draw(); });
        chips.appendChild(b);
      });
      pick.appendChild(chips);
      form.appendChild(pick);
    }

    var prev = ce("div", "ipx-prev");
    var cv = ce("canvas");
    prev.appendChild(cv);
    side.appendChild(prev);

    var acts = ce("div", "ipx-actions");
    var save = ce("button", "ipx-btn gold", "حفظ الصورة");
    save.type = "button";
    save.addEventListener("click", function () {
      toBlob(cv).then(function (b) { download(b, "باقة-" + (S.academy || "نور-الدين") + ".png"); }).catch(function () {});
    });
    var share = ce("button", "ipx-btn", "مشاركة / واتساب");
    share.type = "button";
    share.addEventListener("click", function () {
      toBlob(cv).then(function (b) {
        var f = new File([b], "باقة.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: "باقة " + S.academy }).catch(function () { download(b, "باقة.png"); });
        } else {
          download(b, "باقة.png");
          window.open("https://wa.me/?text=" + encodeURIComponent("باقة " + (S.academy || "")), "_blank");
        }
      }).catch(function () {});
    });
    var close = ce("button", "ipx-btn", "إغلاق");
    close.type = "button";
    close.addEventListener("click", function () { el.wrap.classList.remove("on"); });
    acts.appendChild(save); acts.appendChild(share); acts.appendChild(close);
    side.appendChild(acts);

    grid.appendChild(form);
    grid.appendChild(side);
    card.appendChild(grid);

    function draw() {
      var size = SIZES[S.size] || SIZES.story;
      cv.width = size[0]; cv.height = size[1];
      var ctx = cv.getContext("2d");
      if (!ctx) return;
      paint(ctx, cv.width, cv.height);
    }
    draw();
    el.draw = draw;
    el.canvas = cv;
  }

  function paint(ctx, W, H) {
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#fdfaf4");
    g.addColorStop(1, "#f3e9d4");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // إطار ذهبي
    ctx.strokeStyle = "#b8912f";
    ctx.lineWidth = W * 0.012;
    ctx.strokeRect(W * 0.035, W * 0.035, W - W * 0.07, H - W * 0.07);
    ctx.lineWidth = W * 0.003;
    ctx.strokeStyle = "#dcb84e";
    ctx.strokeRect(W * 0.06, W * 0.06, W - W * 0.12, H - W * 0.12);

    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    var y = H * 0.16;

    // الشعار
    if (S.logo) {
      try {
        var img = el.logoImg;
        if (!img || img.src !== S.logo) {
          img = new Image();
          img.src = S.logo;
          el.logoImg = img;
          img.onload = function () { if (el.draw) el.draw(); };
        }
        if (img.complete && img.width) {
          var s = Math.min(W * 0.28, H * 0.16);
          ctx.save();
          ctx.beginPath();
          ctx.arc(W / 2, y, s / 2, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, W / 2 - s / 2, y - s / 2, s, s);
          ctx.restore();
          ctx.beginPath();
          ctx.arc(W / 2, y, s / 2, 0, Math.PI * 2);
          ctx.strokeStyle = "#b8912f";
          ctx.lineWidth = W * 0.006;
          ctx.stroke();
          y += s * 0.75;
        }
      } catch (e) { /* ignore */ }
    }

    // اسم الأكاديمية
    ctx.fillStyle = "#2a221a";
    ctx.font = '700 ' + Math.round(W * 0.055) + 'px "Amiri","Noto Naskh Arabic",serif';
    wrapText(ctx, S.academy || "أكاديمية نور الدين", W / 2, y, W * 0.82, W * 0.07);
    y += W * 0.11;

    // خط ذهبي
    ctx.beginPath();
    ctx.moveTo(W * 0.28, y);
    ctx.lineTo(W * 0.72, y);
    ctx.strokeStyle = "#dcb84e";
    ctx.lineWidth = W * 0.006;
    ctx.stroke();
    y += W * 0.1;

    // العنوان الكبير
    var title = S.title || (S.tpl === "package" ? "باقة الاشتراك" : S.tpl === "welcome" ? "أهلاً بكم" : "عرض خاص");
    ctx.fillStyle = "#b8912f";
    ctx.font = '700 ' + Math.round(W * 0.095) + 'px "Amiri","Noto Naskh Arabic",serif';
    y = wrapText(ctx, title, W / 2, y, W * 0.8, W * 0.12);
    y += W * 0.09;

    // نص العرض
    if (S.offer) {
      ctx.fillStyle = "#3a3126";
      ctx.font = '400 ' + Math.round(W * 0.042) + 'px "Cairo","Segoe UI",Tahoma,sans-serif';
      y = wrapText(ctx, S.offer, W / 2, y, W * 0.76, W * 0.062);
    }

    // رقم واتساب أسفل الصورة
    if (S.phone) {
      ctx.fillStyle = "#2a221a";
      ctx.font = '700 ' + Math.round(W * 0.045) + 'px "Cairo","Segoe UI",Tahoma,sans-serif';
      var phone = toAr(S.phone);
      var bw = W * 0.6, bh = W * 0.13, bx = (W - bw) / 2, by = H - W * 0.2 - bh;
      ctx.fillStyle = "#b8912f";
      roundRect(ctx, bx, by, bw, bh, bh / 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText("واتساب " + phone, W / 2, by + bh / 2);
    }

    ctx.fillStyle = "#8a7f70";
    ctx.font = '400 ' + Math.round(W * 0.028) + 'px "Cairo",sans-serif';
    ctx.fillText("نور الدين — إدارة الحصص والأكاديميات", W / 2, H - W * 0.1);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxW, lineH) {
    var words = String(text).split(/\s+/);
    var line = "", lines = [];
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    for (var j = 0; j < lines.length; j++) ctx.fillText(lines[j], x, y + j * lineH);
    return y + lines.length * lineH;
  }

  function toBlob(cv) {
    return new Promise(function (res, rej) { cv.toBlob(function (b) { b ? res(b) : rej(new Error("no-blob")); }, "image/png"); });
  }
  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function input(label, val, onChange, ph) {
    var w = ce("label", "ipx-f");
    w.appendChild(document.createTextNode(label));
    var i = ce("input");
    i.value = val || "";
    if (ph) i.placeholder = ph;
    i.addEventListener("input", function () { onChange(i.value); });
    w.appendChild(i);
    return w;
  }
  function textarea(label, val, onChange, ph) {
    var w = ce("label", "ipx-f");
    w.appendChild(document.createTextNode(label));
    var t = ce("textarea");
    t.value = val || "";
    if (ph) t.placeholder = ph;
    t.addEventListener("input", function () { onChange(t.value); });
    w.appendChild(t);
    return w;
  }
  function wrapField(label, node) {
    var w = ce("label", "ipx-f");
    w.appendChild(document.createTextNode(label));
    w.appendChild(node);
    return w;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
