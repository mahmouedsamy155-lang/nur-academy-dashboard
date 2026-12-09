/* route-skeleton.js — هيكل تحميل فوري: أول ما الصفحة تتغيّر وفيها محتوى فاضي،
   نرسم هياكل رمادية خفيفة مكان الكروت لحد ما المحتوى الحقيقي يظهر.
   الهدف: مفيش شاشة بيضا ولو لثانية. */
(function () {
  "use strict";
  if (window.__nurRouteSkeleton) return;
  window.__nurRouteSkeleton = true;

  var CSS = [
    ".nur-skel{position:absolute;inset:0;padding:14px 12px;display:flex;flex-direction:column;gap:12px;z-index:5;pointer-events:none}",
    ".nur-skel .sk-card{background:#fff;border:1px solid #ece0c6;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px}",
    ".nur-skel .sk-line{height:12px;border-radius:999px;background:linear-gradient(90deg,#f0e8d6 25%,#f7f1e2 37%,#f0e8d6 63%);background-size:400% 100%;animation:nurSk 1.2s ease-in-out infinite}",
    ".nur-skel .sk-line.w40{width:40%}.nur-skel .sk-line.w70{width:70%}.nur-skel .sk-line.w90{width:90%}",
    ".nur-skel .sk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}",
    ".nur-skel .sk-tile{height:74px;border-radius:14px;background:linear-gradient(90deg,#f2ebda 25%,#f8f3e6 37%,#f2ebda 63%);background-size:400% 100%;animation:nurSk 1.2s ease-in-out infinite}",
    "@keyframes nurSk{0%{background-position:100% 0}100%{background-position:0 0}}",
    ".nur-skel[hidden]{display:none}"
  ].join("");
  function css() {
    if (document.getElementById("nur-skel-css")) return;
    var s = document.createElement("style");
    s.id = "nur-skel-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function build() {
    var w = document.createElement("div");
    w.className = "nur-skel";
    w.setAttribute("aria-hidden", "true");
    var html = "";
    for (var i = 0; i < 2; i++) {
      html += '<div class="sk-card"><div class="sk-line w40"></div><div class="sk-line w90"></div><div class="sk-line w70"></div></div>';
    }
    html += '<div class="sk-grid">' + new Array(7).join('<div class="sk-tile"></div>') + "</div>";
    w.innerHTML = html;
    return w;
  }

  var wrap = null, timer = null;
  function contentEl() {
    return document.querySelector(".route-content") || document.querySelector("main");
  }
  function hasContent(el) {
    if (!el) return true;
    /* شريط التابات جوه .route-content وبيعدّي حد الـ٣٠ حرف، فكان بيمنع الهيكل يظهر.
       بنشيل نسخته من الحساب. */
    var t = "";
    try {
      var c = el.cloneNode(true), tls = c.querySelectorAll("[role=tablist]");
      for (var i = 0; i < tls.length; i++) if (tls[i].parentNode) tls[i].parentNode.removeChild(tls[i]);
      t = (c.textContent || "").trim();
    } catch (e) { t = (el.textContent || "").trim(); }
    /* «يتم التحميل...» مش محتوى: كان بيخلي الهيكل يختفي والشاشة تفضل فاضية لحد ما الجدول يجه */
    if (/^(يتم التحميل|جاري التحميل|جارٍ التحميل)/.test(t) && t.length < 40) return false;
    return t.length > 30; /* textContent مش innerText: الأخير بيعمل reflow */
  }
  function ensure() {
    var el = contentEl();
    if (!el) return;
    if (hasContent(el)) { hide(); return; }
    if (!wrap) { wrap = build(); }
    if (!wrap.parentNode) {
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.appendChild(wrap);
    }
    wrap.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(hide, 8000);
  }
  function hide() {
    if (wrap) { wrap.hidden = true; if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }
  }

  var iv = null;
  function start() {
    ensure();
    clearInterval(iv);
    var t0 = Date.now();
    iv = setInterval(function () {
      ensure();
      /* بنقفل المؤقت بعد ٦ ثواني لو مفيش هيكل ظاهر، أو أول ما المحتوى يوصل */
      if (Date.now() - t0 > 6000 && !(wrap && wrap.parentNode)) clearInterval(iv);
    }, 150);
  }
  function boot() {
    css();
    start();
    /* ضغطة تاب/زرار جوه الشاشة: الهيكل يظهر فوراً بدل شاشة بيضا لحد ما الداتا تجه (كان بيشتغل على hashchange بس) */
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var hit = t.closest('[role=tab], nav a, header button, .route-content button, .route-content a');
      if (!hit) return;
      if (hit.closest("[data-nur-empty-state], #nur-fabbar, #nur-ver")) return;
      start();
    }, true);
    window.addEventListener("hashchange", function () { hide(); start(); });
    window.addEventListener("load", start);
  }
  window.__nurSkelShow = function (on) { css(); if (on) { if (!wrap) wrap = build(); var el = contentEl(); if (el && !wrap.parentNode) el.appendChild(wrap); wrap.hidden = false; } else { hide(); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
