/* ============================================================
   cert-fonts.js — مكتبة خطوط عربية لشهادة التقدير
   يُحمَّل بسطر في index.html:
   <script src="./modules/enhance/cert-fonts.js" defer></script>
   بيضيف زر «الخطوط» في صفحة شهادة التقدير: ١٦ خط عربي + الافتراضي،
   وبيطبّق الخط على كل نصوص الشهادة ويحفظ الاختيار في المتصفح.
   لا يعدّل أي بيانات في التطبيق — تغيير عرض فقط.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurCertFonts) return;
  window.__nurCertFonts = true;

  var KEY = "nur-cert-font";
  var FONTS = [
    ["Amiri", "أميري"],
    ["Scheherazade New", "شهرزاد"],
    ["Aref Ruqaa", "عارف رقعة"],
    ["Reem Kufi", "ريم كوفي"],
    ["Noto Naskh Arabic", "نسخ"],
    ["Noto Kufi Arabic", "كوفي"],
    ["Cairo", "القاهرة"],
    ["Tajawal", "تجوال"],
    ["Almarai", "المراعي"],
    ["El Messiri", "المسيري"],
    ["Markazi Text", "مركزي"],
    ["Lateef", "لطيف"],
    ["Harmattan", "هرمتان"],
    ["Mada", "مدى"],
    ["Rakkas", "رقّاص"],
    ["Marhey", "مرحّ"]
  ];
  var GF = "https://fonts.googleapis.com/css2?display=swap&" + FONTS.map(function (f) {
    return "family=" + encodeURIComponent(f[0]).replace(/%20/g, "+") + ":wght@400;700";
  }).join("&");

  var el = {}, current = "", observer = null;

  function onCertPage() {
    return (location.hash || "").indexOf("/tools/certificates") !== -1;
  }

  function canvas() {
    var c = document.querySelector('[class*="aspect-[1400/990]"]');
    if (c) return c;
    var leaf = null, all = document.querySelectorAll("main *");
    for (var i = 0; i < all.length; i++) {
      if (all[i].children.length === 0 && /شهادة تقدير|اسم الطالب/.test(all[i].textContent || "")) { leaf = all[i]; break; }
    }
    var n = leaf;
    while (n && n !== document.body) {
      var cs = getComputedStyle(n);
      if (/gradient/.test(cs.backgroundImage) && n.getBoundingClientRect().width > 300) return n;
      n = n.parentElement;
    }
    return null;
  }

  function leaves(root) {
    var out = [], all = root.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var n = all[i];
      if (n.children.length === 0 && (n.textContent || "").trim()) out.push(n);
    }
    return out;
  }

  function apply(font) {
    var c = canvas();
    if (!c) return false;
    leaves(c).forEach(function (n) {
      var want = font ? '"' + font + '", "Noto Naskh Arabic", serif' : "";
      if (n.style.fontFamily !== want) n.style.fontFamily = want;
    });
    return true;
  }

  function watch() {
    if (observer) observer.disconnect();
    var c = canvas();
    if (!c) return;
    observer = new MutationObserver(function () {
      if (current) apply(current);
    });
    observer.observe(c, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
  }

  function ensureFonts() {
    if (document.getElementById("nur-cert-fonts-css")) return;
    var l = document.createElement("link");
    l.id = "nur-cert-fonts-css";
    l.rel = "stylesheet";
    l.href = GF;
    document.head.appendChild(l);
  }

  function toast(msg) {
    var t = document.createElement("div");
    t.textContent = msg;
    t.style.cssText = "position:fixed;bottom:130px;inset-inline-end:16px;z-index:90;background:#243024;color:#fff;padding:8px 14px;border-radius:10px;font:13px Cairo,system-ui;box-shadow:0 10px 24px -10px rgba(0,0,0,.5)";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 1800);
  }

  var CSS = [
    ".cf-fab{position:fixed;bottom:78px;inset-inline-start:16px;z-index:66;display:none;align-items:center;gap:6px;padding:10px 16px;border-radius:999px;background:#b8912f;color:#fff;border:0;font-family:Cairo,system-ui,sans-serif;font-size:13px;box-shadow:0 10px 26px -10px rgba(0,0,0,.5);cursor:pointer}",
    ".cf-fab.on{display:inline-flex}",
    ".cf-wrap{position:fixed;inset:0;z-index:70;display:none;align-items:flex-start;justify-content:center;background:rgba(20,26,21,.45);padding:18px;overflow:auto;direction:rtl}",
    ".cf-wrap.on{display:flex}",
    ".cf-card{background:#fff;border-radius:16px;padding:16px;width:min(560px,96vw);font-family:Cairo,system-ui,sans-serif;box-shadow:0 20px 60px -20px rgba(0,0,0,.45)}",
    ".cf-card h3{margin:0 0 4px;font-size:17px;color:#2a221a}",
    ".cf-sub{font-size:12px;color:#736757;margin-bottom:12px}",
    ".cf-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;max-height:60vh;overflow:auto}",
    ".cf-opt{display:flex;flex-direction:column;gap:2px;align-items:flex-start;padding:10px 12px;border:1px solid #e5ddce;border-radius:12px;background:#fdfaf4;cursor:pointer;text-align:start}",
    ".cf-opt.sel{border-color:#b8912f;background:#fbf3e3}",
    ".cf-opt b{font-size:17px;font-weight:400;color:#2a221a}",
    ".cf-opt span{font-size:11px;color:#736757;font-family:Cairo,system-ui}",
    ".cf-actions{display:flex;gap:8px;margin-top:12px;justify-content:flex-end}",
    ".cf-btn{padding:8px 14px;border-radius:10px;border:1px solid #e5ddce;background:#fff;font-family:Cairo,system-ui;font-size:13px;cursor:pointer}",
    ".cf-btn.gold{background:#b8912f;border-color:#b8912f;color:#fff}"
  ].join("");

  function build() {
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
    var alignedStyle = document.createElement("style"); alignedStyle.textContent = "\n.cf-fab{position:static;inset:auto;min-height:44px;margin:0 0 12px;padding:10px 16px;gap:8px;background:var(--primary,#c9a227);color:var(--primary-foreground,#2a2415);border:1px solid var(--border,#e3ce92);box-shadow:0 4px 12px #57441912;font:600 14px var(--font-sans,Tajawal,sans-serif)}\n.cf-fab svg{width:18px;height:18px;flex-shrink:0}\n.cf-wrap{box-sizing:border-box;padding:16px 12px 90px;overscroll-behavior:contain;background:#17140f66}\n.cf-card{box-sizing:border-box;max-width:100%;min-width:0;background:var(--card,#fff);color:var(--foreground,#2a2415);border:1px solid var(--border,#e3ce92);border-radius:var(--radius,1rem);font-family:var(--font-sans,Tajawal,sans-serif);overflow-x:auto;box-shadow:0 20px 60px #342b1926}\n.cf-card h3{font-family:inherit;font-weight:700}\n.cf-card button,.cf-card input,.cf-card select,.cf-card textarea{box-sizing:border-box;min-height:44px;max-width:100%;font:inherit;border-color:var(--border,#e3ce92);color:var(--foreground,#2a2415);background:var(--card,#fff);border-radius:12px}\n.cf-card button{cursor:pointer;touch-action:manipulation}\n.cf-card .gold,.cf-card .green{background:var(--primary,#c9a227);color:var(--primary-foreground,#2a2415);border-color:var(--border,#e3ce92)}\n.cf-card button:focus-visible,.cf-fab:focus-visible,.cf-card input:focus-visible,.cf-card select:focus-visible,.cf-card textarea:focus-visible{outline:3px solid var(--primary,#c9a227);outline-offset:2px}\n.cf-card .cf-hint,.cf-card .cf-sub{color:var(--foreground,#51452f);line-height:1.7}\n.cf-card button,.cf-fab{transition:transform 120ms ease,box-shadow 150ms ease,background-color 150ms ease}\n.cf-card button:active,.cf-fab:active{transform:scale(.97)}\n.cf-wrap.on .cf-card{animation:module-in 160ms ease-out}\n@keyframes module-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}\n@media(prefers-reduced-motion:reduce){.cf-wrap.on .cf-card{animation:none}.cf-card button,.cf-fab{transition:none}.cf-card button:active,.cf-fab:active{transform:none}}\n@media(max-width:480px){.cf-grid{grid-template-columns:1fr}.cf-filters{align-items:stretch}.cf-f{flex:1 1 130px;min-width:0}.cf-row{flex-direction:column}.cf-row select,.cf-row input,.cf-row textarea{width:100%;min-width:0}.cf-actions{flex-wrap:wrap}.cf-opt b{font-size:20px}.cf-card .cf-sub{font-size:13px}}\n"; document.head.appendChild(alignedStyle);


    var fab = document.createElement("button");
    fab.className = "cf-fab";
    fab.type = "button";
    fab.textContent = "الخطوط";
    fab.addEventListener("click", open);
    document.body.appendChild(fab);
    el.fab = fab; var icon=document.createElementNS("http://www.w3.org/2000/svg","svg");icon.setAttribute("viewBox","0 0 24 24");icon.setAttribute("fill","none");icon.setAttribute("stroke","currentColor");icon.setAttribute("stroke-width","1.8");icon.setAttribute("stroke-linecap","round");icon.setAttribute("stroke-linejoin","round");icon.setAttribute("aria-hidden","true");var path=document.createElementNS("http://www.w3.org/2000/svg","path");path.setAttribute("d","M4 5h16M12 5v15M8 20h8M5 11h14");icon.appendChild(path);fab.prepend(icon);

    var wrap = document.createElement("div");
    wrap.className = "cf-wrap";
    wrap.addEventListener("click", function (e) { if (e.target === wrap) wrap.classList.remove("on"); });
    document.body.appendChild(wrap);
    el.wrap = wrap;

    function hideEmptyTemplates() {
      var els = document.querySelectorAll("div,span,p,h1,h2,h3,h4");
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        if (e.children.length) continue;
        var t = (e.textContent || "").trim();
        if (!/^قوالب فارغة \(0\)$/.test(t)) continue;
        var node = e;
        for (var k = 0; k < 5 && node.parentElement; k++) {
          node = node.parentElement;
          if (String(node.className || "").indexOf("rounded-xl") > -1) { node.style.display = "none"; break; }
        }
      }
      var notes = document.querySelectorAll("div,span,p");
      for (var j = 0; j < notes.length; j++) {
        var n = notes[j];
        if (n.children.length) continue;
        if ((n.textContent || "").trim() !== "لا توجد قوالب محفوظة") continue;
        n.style.display = "none";
      }
    }

    setInterval(function () { el.fab.classList.toggle("on", onCertPage()); var host=document.querySelector("main"); if(host && el.fab.classList.contains("on") && el.fab.parentElement!==host) host.prepend(el.fab); try { if (onCertPage()) hideEmptyTemplates(); } catch (e) {} }, 900);

    window.addEventListener("hashchange", function () { if (el.wrap) el.wrap.classList.remove("on"); });

    current = localStorage.getItem(KEY) || "";
    if (current) { ensureFonts(); setTimeout(function () { apply(current); watch(); }, 800); }
  }

  function open() {
    ensureFonts();
    el.wrap.innerHTML = "";
    var card = document.createElement("div");
    card.className = "cf-card";
    var h = document.createElement("h3");
    h.textContent = "خطوط الشهادة";
    card.appendChild(h);
    var sub = document.createElement("div");
    sub.className = "cf-sub";
    sub.textContent = "اختار الخط — بيتطبّق على كل نصوص الشهادة وبيفضل محفوظ.";
    card.appendChild(sub);

    var grid = document.createElement("div");
    grid.className = "cf-grid";
    FONTS.forEach(function (f) {
      var b = document.createElement("button");
      b.className = "cf-opt" + (current === f[0] ? " sel" : "");
      b.type = "button";
      var t = document.createElement("b");
      t.textContent = "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم";
      t.style.fontFamily = '"' + f[0] + '", "Noto Naskh Arabic", serif';
      var s = document.createElement("span");
      s.textContent = f[1] + " · " + f[0];
      b.appendChild(t);
      b.appendChild(s);
      b.addEventListener("click", function () {
        current = f[0];
        localStorage.setItem(KEY, current);
        apply(current);
        watch();
        grid.querySelectorAll(".cf-opt").forEach(function (x) { x.classList.remove("sel"); });
        b.classList.add("sel");
        toast("تم تطبيق خط " + f[1]);
      });
      grid.appendChild(b);
    });
    card.appendChild(grid);

    var acts = document.createElement("div");
    acts.className = "cf-actions";
    var reset = document.createElement("button");
    reset.className = "cf-btn";
    reset.type = "button";
    reset.textContent = "الخط الافتراضي";
    reset.addEventListener("click", function () {
      current = "";
      localStorage.removeItem(KEY);
      apply("");
      toast("رجع للخط الافتراضي");
    });
    var close = document.createElement("button");
    close.className = "cf-btn gold";
    close.type = "button";
    close.textContent = "إغلاق";
    close.addEventListener("click", function () { el.wrap.classList.remove("on"); });
    acts.appendChild(reset);
    acts.appendChild(close);
    card.appendChild(acts);

    el.wrap.appendChild(card);
    el.wrap.classList.add("on");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
