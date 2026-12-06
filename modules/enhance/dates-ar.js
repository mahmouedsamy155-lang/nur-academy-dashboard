/* dates-ar.js — حقول التاريخ والوقت بصيغة يوم/شهر/سنة وأرقام عربية بغض النظر عن لغة الجهاز.
   الحقل الأصلي بيفضل شغال (اختيار + لوحة الجهاز)، والنص الظاهر هو اللي بيتغير. */
(function () {
  "use strict";
  if (window.__nurDatesAr) return;
  window.__nurDatesAr = true;
  var D = "٠١٢٣٤٥٦٧٨٩";
  function ar(s) { return String(s); } /* الأرقام لاتينية زي القديم */
  var css = document.createElement("style");
  css.textContent =
    "input[type=number]{color:transparent!important;caret-color:var(--foreground,#1f1a10)}input[type=date]::-webkit-datetime-edit,input[type=time]::-webkit-datetime-edit{color:transparent!important}" +
    "input[type=date]::-webkit-datetime-edit-fields-wrapper,input[type=time]::-webkit-datetime-edit-fields-wrapper{color:transparent!important}" +
    ".nur-dl{position:absolute;display:flex;align-items:center;pointer-events:none;padding-inline:14px;font:inherit;color:var(--foreground,#1f1a10);white-space:nowrap;overflow:hidden;z-index:1}" +
    ".nur-dl.ph{color:var(--muted-foreground,#625c4e);font-size:11.5px!important;padding-inline:10px!important;text-overflow:clip!important}";
  document.head.appendChild(css);
  function fmt(inp) {
    var v = inp.value;
    if (inp.type === "number") return v ? ar(v) : "";
    if (!v) return inp.type === "date" ? "يوم / شهر / سنة" : "--:--";
    if (inp.type === "date") { var p = v.split("-"); return p.length === 3 ? ar(p[2] + "/" + p[1] + "/" + p[0]) : v; }
    var t = v.split(":"), h = +t[0], ap = h < 12 ? "ص" : "م"; h = h % 12 || 12;
    return ar((h < 10 ? "0" + h : h) + ":" + t[1]) + " " + ap;
  }
  function sync(inp) {
    var sp = inp.__nurDl;
    if (!sp || !sp.isConnected) {
      var host = inp.parentNode; if (!host) return;
      if (getComputedStyle(host).position === "static") host.style.position = "relative";
      sp = document.createElement("span"); sp.className = "nur-dl";
      inp.parentNode.insertBefore(sp, inp.nextSibling); inp.__nurDl = sp;
    }
    var txt = fmt(inp);
    if (sp.textContent !== txt) sp.textContent = txt;
    sp.classList.toggle("ph", !inp.value);sp.style.paddingInline=(inp.type==="number"?"14px":"48px 14px");
    sp.style.left = inp.offsetLeft + "px"; sp.style.top = inp.offsetTop + "px";
    sp.style.width = inp.offsetWidth + "px"; sp.style.height = inp.offsetHeight + "px";
    sp.style.display = inp.offsetWidth ? "flex" : "none";
  }
  function run() {
    var l = document.querySelectorAll("input[type=date],input[type=time],input[type=number]");
    for (var i = 0; i < l.length; i++) sync(l[i]);
  }
  ["input", "change"].forEach(function (e) { document.addEventListener(e, function (ev) { var t = ev.target; if (t && t.tagName === "INPUT" && (t.type === "date" || t.type === "time" || t.type === "number")) sync(t); }, true); });
  setInterval(run, 400);
})();
