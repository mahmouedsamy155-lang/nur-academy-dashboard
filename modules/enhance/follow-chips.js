/* follow-chips.js — بند ٢٧: «رقم الحلقة» في تقرير المتابعة شرائح من ١ لـ ٣٠
   زي التطبيق القديم، بدل خانة كتابة فاضية. */
(function () {
  "use strict";
  if (window.__nurFollowChips) return;
  window.__nurFollowChips = true;

  var MAX = 30;
  var CSS = [
    ".nur-ln{display:flex;flex-wrap:nowrap;gap:6px;padding:2px 0 4px;overflow-x:auto;scrollbar-width:none}",
    ".nur-ln::-webkit-scrollbar{display:none}",
    "div:has(>.nur-ln){grid-column:1/-1!important}",
    ".nur-ln button{width:34px!important;min-width:34px!important;height:34px!important;min-height:34px!important;padding:0!important;border-radius:10px!important;border:1px solid #e6dcc6!important;background:#fffdf8!important;color:#3a2f22!important;font-size:12.5px!important;font-weight:700}",
    ".nur-ln button.on{background:#c9a227!important;border-color:#c9a227!important;color:#fff!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-ln-css")) return;
    var s = document.createElement("style"); s.id = "nur-ln-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function setReactValue(input, val) {
    var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, String(val));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function findInput() {
    var labels = document.querySelectorAll("label");
    for (var i = 0; i < labels.length; i++) {
      if ((labels[i].textContent || "").trim().indexOf("رقم الحلقة") > -1) {
        var wrap = labels[i].parentElement;
        if (wrap) { var inp = wrap.querySelector("input"); if (inp) return { input: inp, wrap: wrap }; }
      }
    }
    return null;
  }

  function run() {
    var f = findInput();
    if (!f || !f.input) return;
    if (f.input.getAttribute("data-nur-ln") === "1") return;
    f.input.setAttribute("data-nur-ln", "1");
    f.input.style.display = "none";
    var box = ce("div", "nur-ln");
    var cur = Number(f.input.value) || 1;
    for (var n = 1; n <= MAX; n++) {
      (function (n) {
        var b = ce("button", n === cur ? "on" : null, String(n));
        b.type = "button";
        b.onclick = function () {
          setReactValue(f.input, n);
          var all = box.querySelectorAll("button");
          for (var k = 0; k < all.length; k++) all[k].classList.remove("on");
          b.classList.add("on");
        };
        box.appendChild(b);
      })(n);
    }
    f.input.parentNode.insertBefore(box, f.input);
  }

  var t = null;
  function schedule() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) { } }, 200); }

  function boot() {
    css(); run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
