/* video-upload-ar.js — حقل «صوت (MP3)» في إنشاء الفيديو كان input ملف إنجليزي خام
   (Choose File / No file chosen). بنخفيه وبنحط مكانه نفس ستايل «اختار صورة» بالظبط:
   صندوق بعرض الخانة، أيقونة + «اختار ملف صوتي»، وتحته اسم الملف أو «مفيش ملف مختار». */
(function () {
  "use strict";
  if (window.__nurVideoUploadAr) return;
  window.__nurVideoUploadAr = true;

  var ICON = '<svg class="nur-vup-ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';

  var CSS = [
    ".nur-vup{display:flex;flex-direction:column;gap:4px;width:100%}",
    ".nur-vup-box{display:flex;align-items:center;gap:8px;height:40px;width:100%;padding:0 12px;border:1px solid #e2d7bd;border-radius:10px;background:#fffdf8;cursor:pointer;font:500 12px/1 var(--font-sans,Tajawal,sans-serif);color:#6b6252}",
    ".nur-vup-box:active{transform:scale(.995)}",
    ".nur-vup-ic{width:16px;height:16px;flex:none;color:#8a7a55}",
    ".nur-vup-lbl{white-space:nowrap}",
    ".nur-vup-name{font:500 11px/1.5 var(--font-sans,Tajawal,sans-serif);color:#8a7a55;padding-right:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".nur-vup-name.has{color:#5d4712;font-weight:600}",
    ".nur-vup input[type=file]{display:none!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-vup-css")) return;
    var s = document.createElement("style"); s.id = "nur-vup-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function wrap(inp) {
    if (!inp || inp.__nurVup) return;
    inp.__nurVup = true;
    var box = document.createElement("div"); box.className = "nur-vup";
    var row = document.createElement("div");
    row.className = "nur-vup-box";
    row.innerHTML = ICON + '<span class="nur-vup-lbl">اختار ملف صوتي</span>';
    var nm = document.createElement("span"); nm.className = "nur-vup-name"; nm.textContent = "مفيش ملف مختار";
    row.addEventListener("click", function (e) { e.preventDefault(); inp.click(); });
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      if (f) { nm.textContent = f.name; nm.classList.add("has"); }
      else { nm.textContent = "مفيش ملف مختار"; nm.classList.remove("has"); }
    });
    inp.parentNode.insertBefore(box, inp);
    box.appendChild(row); box.appendChild(nm); box.appendChild(inp);
  }

  function run() {
    var ins = document.querySelectorAll('input[type=file][accept*="audio"]');
    for (var i = 0; i < ins.length; i++) wrap(ins[i]);
  }

  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 250); }
  function boot() {
    css(); run();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
    setInterval(sched, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
