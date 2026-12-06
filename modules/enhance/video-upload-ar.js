/* video-upload-ar.js — حقل «صوت (MP3)» في إنشاء الفيديو كان input ملف إنجليزي خام
   (Choose File / No file chosen). بنخفيه وبنحط مكانه زرار عربي واسم الملف. */
(function () {
  "use strict";
  if (window.__nurVideoUploadAr) return;
  window.__nurVideoUploadAr = true;

  var CSS = [
    ".nur-vup{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".nur-vup-btn{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 14px;border-radius:10px;border:1px solid #e2d7bd;background:#fffdf8;color:#5d4712;font:600 12.5px/1 var(--font-sans,Tajawal,sans-serif);cursor:pointer}",
    ".nur-vup-btn:active{transform:scale(.98)}",
    ".nur-vup-name{font:500 12px/1.4 var(--font-sans,Tajawal,sans-serif);color:#6b6252;max-width:190px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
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
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "nur-vup-btn";
    btn.textContent = "اختر ملف الصوت (MP3)";
    var nm = document.createElement("span"); nm.className = "nur-vup-name"; nm.textContent = "لا يوجد ملف";
    btn.addEventListener("click", function (e) { e.preventDefault(); inp.click(); });
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      nm.textContent = f ? f.name : "لا يوجد ملف";
    });
    inp.parentNode.insertBefore(box, inp);
    box.appendChild(btn); box.appendChild(nm); box.appendChild(inp);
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
