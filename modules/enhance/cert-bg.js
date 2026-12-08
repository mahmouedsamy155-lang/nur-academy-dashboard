/* cert-bg.js — صفحة «شهادات التقدير»: ٦ مربعات تدرج زي القديم
   ذهبي فاتح (مختار) · بيج · أخضر · أزرق · وردي · أبيض */
(function () {
  "use strict";
  if (window.__nurCertBg) return;
  window.__nurCertBg = true;

  var BGS = [
    ["ذهبي فاتح", "linear-gradient(135deg,#fffaf0,#f3e3b5 60%,#e7cf8a)"],
    ["بيج", "linear-gradient(160deg,#fdf8ee,#efe3c8)"],
    ["أخضر", "linear-gradient(135deg,#f1f8f1,#cfe8d2)"],
    ["أزرق", "linear-gradient(135deg,#f2f7ff,#cfdff5)"],
    ["وردي", "linear-gradient(135deg,#fff5f8,#f6d3df)"],
    ["أبيض", "#ffffff"]
  ];
  var picked = 0;

  function onCert() {
    return (location.hash || "").indexOf("certificates") > -1;
  }

  function preview() {
    var els = document.querySelectorAll(".route-content div, .route-content canvas");
    for (var i = 0; i < els.length; i++) {
      var s = getComputedStyle(els[i]);
      if (/gradient|rgb/.test(s.backgroundImage) && els[i].clientWidth > 200 && els[i].clientHeight > 150) return els[i];
      if (/gradient/.test(s.backgroundImage) && els[i].clientWidth > 200) return els[i];
    }
    return null;
  }

  function apply(idx, save) {
    if (save) picked = idx;
    var pv = preview();
    if (pv) {
      if (idx === 5) { pv.style.setProperty("background-image", "none", "important"); pv.style.setProperty("background-color", "#ffffff", "important"); }
      else {
        pv.style.setProperty("background-image", BGS[idx][1], "important");
        pv.style.setProperty("background-color", "transparent", "important");
      }
    }
    var row = document.querySelector(".nur-certbg");
    if (row) {
      var bs = row.querySelectorAll("button");
      for (var i = 0; i < bs.length; i++) bs[i].classList.toggle("on", i === picked);
    }
  }

  function css() {
    if (document.getElementById("nur-certbg-css")) return;
    var st = document.createElement("style"); st.id = "nur-certbg-css";
    st.textContent = [
      ".nur-certbg{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 2px}",
      ".nur-certbg button{width:44px;height:34px;border-radius:10px;border:1px solid #e6dcc4;cursor:pointer;padding:0}",
      ".nur-certbg button.on{outline:2px solid #c9a227;outline-offset:2px}"
    ].join("");
    document.head.appendChild(st);
  }

  function run() {
    if (!onCert()) return;
    css();
    var labs = document.querySelectorAll(".route-content label");
    for (var i = 0; i < labs.length; i++) {
      if (!/الخلفية/.test(labs[i].textContent || "")) continue;
      var box = labs[i].parentElement;
      if (!box || box.querySelector(".nur-certbg")) { if (box) { var ex = box.querySelector(".nur-certbg"); if (ex) apply(picked, false); } return; }
      var cb = box.querySelector("button[role='combobox']");
      if (cb) cb.style.setProperty("display", "none", "important");
      var row = document.createElement("div");
      row.className = "nur-certbg";
      BGS.forEach(function (b, idx) {
        var bt = document.createElement("button");
        bt.type = "button";
        bt.title = b[0];
        bt.setAttribute("aria-label", b[0]);
        bt.style.background = b[1];
        bt.onclick = function () { apply(idx, true); };
        row.appendChild(bt);
      });
      box.appendChild(row);
      apply(picked, false);
      return;
    }
  }

  function boot() {
    run();
    setInterval(run, 1200);
    new MutationObserver(function () { run(); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
