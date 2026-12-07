/* follow-duration.js — مدة الحلقة في تقرير المتابعة: القديم شرائح 15…55 + ساعة + ساعة ونصف + مدة مخصصة
   عندنا نفس القيم بالظبط بس جوه قائمة منسدلة. بنعرضها شرائح، والضغط بيفتح القائمة ويختار نفس القيمة
   (مش بنغيّر قيمة ولا بنخترع خيارات: بنستخدم خيارات التطبيق نفسه). */
(function () {
  "use strict";
  if (window.__nurFollowDuration) return;
  window.__nurFollowDuration = true;

  var VALUES = ["15", "20", "25", "30", "35", "40", "45", "50", "55", "ساعة", "ساعة ونصف", "مدة مخصصة"];

  var CSS = [
    ".nur-dur-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}",
    ".nur-dur-chips button{height:32px;padding:0 12px;border-radius:10px;border:1px solid #e2d7bd;background:#fff;font-family:inherit;font-size:12px;font-weight:600;color:#5c5340;cursor:pointer}",
    ".nur-dur-chips button.on{background:var(--accent,#c9a227);border-color:transparent;color:#fff}",
    ".nur-dur-hide{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;border:0!important}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-dur-css")) return;
    var s = document.createElement("style");
    s.id = "nur-dur-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function combo() {
    var labels = document.querySelectorAll("label");
    for (var i = 0; i < labels.length; i++) {
      if (/مدة الحلقة/.test(labels[i].textContent || "")) {
        var box = labels[i].parentElement;
        var btn = box && box.querySelector('button[role="combobox"]');
        if (btn) return { label: labels[i], box: box, btn: btn };
      }
    }
    return null;
  }

  function pick(btn, value) {
    btn.click();
    setTimeout(function () {
      var opts = document.querySelectorAll('[role="option"]');
      for (var i = 0; i < opts.length; i++) {
        if ((opts[i].textContent || "").trim() === value) { opts[i].click(); return; }
      }
      btn.click();
    }, 120);
  }

  function run() {
    css();
    var c = combo();
    if (!c) return;
    var cur = (c.btn.textContent || "").trim();
    var row = c.box.querySelector(".nur-dur-chips");
    if (!row) {
      row = document.createElement("div");
      row.className = "nur-dur-chips";
      VALUES.forEach(function (v) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = v;
        b.setAttribute("data-v", v);
        b.onclick = function () { pick(c.btn, v); };
        row.appendChild(b);
      });
      c.box.appendChild(row);
    }
    c.btn.classList.add("nur-dur-hide");
    var kids = row.children;
    for (var i = 0; i < kids.length; i++) {
      kids[i].classList.toggle("on", kids[i].getAttribute("data-v") === cur);
    }
  }

  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 200);
  }
  function boot() {
    run();
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
