/* lesson-duration.js — بند ٢٨: مدة الحصة تبقى شيبس ١٥…٥٥ من غير أي واحدة مختارة افتراضيًا
   (القديم: خانة رقم فاضية، مفيش مدة افتراضية — اتأكدنا من باندل LessonsPanel). */
(function () {
  "use strict";
  if (window.__nurLessonDuration) return;
  window.__nurLessonDuration = true;

  var STEPS = [15, 20, 25, 30, 35, 40, 45, 50, 55];
  var CSS = [
    ".nur-dur{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0 0}",
    ".nur-dur button{width:100%;min-width:0;height:34px;border:1px solid #e2d7bd;background:#fff;color:#5b5344;border-radius:999px;font-family:inherit;font-size:12px;padding:0 9px;cursor:pointer}",
    ".nur-dur button.on{background:#c9a227;border-color:#c9a227;color:#fff;font-weight:700}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-dur-css")) return;
    var s = document.createElement("style"); s.id = "nur-dur-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  function setVal(inp, v) {
    var set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    set.call(inp, v);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
  }

  var cleared = new WeakSet();

  function run() {
    css();
    var dialogs = document.querySelectorAll('[role="dialog"]');
    for (var i = 0; i < dialogs.length; i++) {
      var d = dialogs[i];
      var txt = d.innerText || "";
      if (!/المدة \(دقيقة\)/.test(txt)) continue;
      if (d.querySelector(".nur-dur")) continue;
      var inp = d.querySelector('input[type="number"]');
      if (!inp) continue;
      /* القديم بيفتح من غير مدة: نمسح الافتراضي مرة واحدة لكل نافذة */
      if (!cleared.has(d)) { cleared.add(d); if (inp.value && inp.value !== "") setVal(inp, ""); }

      var row = document.createElement("div");
      row.className = "nur-dur";
      STEPS.forEach(function (n) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = String(n);
        b.setAttribute("aria-label", n + " دقيقة");
        b.onclick = function () {
          setVal(inp, String(n));
          Array.prototype.slice.call(row.children).forEach(function (x) { x.classList.remove("on"); });
          b.classList.add("on");
        };
        row.appendChild(b);
      });
      var holder = inp.closest("label") || inp.parentElement;
      holder.appendChild(row);
      inp.style.display = "none";
    }
  }

  var t = null;
  function sched() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 220); }

  function boot() {
    run();
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
