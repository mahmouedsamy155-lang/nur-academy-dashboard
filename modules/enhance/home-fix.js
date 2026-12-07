/* home-fix.js — مطابقة الرئيسية بالقديم: التابات جوه «البيانات العامة للطلاب»،
   مفيش «أضف الحصص»، اللابل بنص القديم، ومفيش زرار تقارير على الرئيسية. */
(function () {
  "use strict";
  if (window.__nurHomeFix) return;
  window.__nurHomeFix = true;

  function isHome() {
    var h = location.hash || "";
    return h === "" || h === "#/" || h === "#/home";
  }

  function run() {
    var rc = document.querySelector(".route-content");
    if (!rc) return;

    document.querySelectorAll(".nur-add-tile").forEach(function (e) {
      e.style.setProperty("display", "none", "important");
    });

    var h3s = Array.prototype.slice.call(document.querySelectorAll(".home-page h3, .route-content h3"));
    h3s.forEach(function (h) {
      var t = (h.textContent || "").trim();
      if (!/^البيانات العامة$/.test(t)) return;
      /* نحط النص في أعمق عقدة نصية عشان ما نكسرش أي أيقونة جوّه العنوان */
      var walk = function (n) {
        for (var i = 0; i < n.childNodes.length; i++) {
          var c = n.childNodes[i];
          if (c.nodeType === 3 && /البيانات العامة/.test(c.nodeValue)) { c.nodeValue = c.nodeValue.replace("البيانات العامة", "البيانات العامة للطلاب"); return true; }
          if (c.nodeType === 1 && walk(c)) return true;
        }
        return false;
      };
      if (!walk(h)) h.textContent = "البيانات العامة للطلاب";
    });

    if (!isHome()) {
      var fb = document.querySelector(".nur-fab-rep");
      if (fb && fb.style.display === "none") fb.style.removeProperty("display");
      return;
    }

    var fab = document.querySelector(".nur-fab-rep");
    if (fab) fab.style.setProperty("display", "none", "important");

    var strip = rc.querySelector(".mb-3.nur-tabs-sticky") || rc.querySelector(".nur-tabs-sticky");
    var label = h3s.filter(function (h) { return /البيانات العامة/.test(h.textContent || ""); })[0];
    if (strip && label) {
      var card = label.closest(".rounded-xl") || label.parentElement;
      if (card && !card.contains(strip)) {
        strip.style.setProperty("margin", "6px 0 12px", "important");
        label.insertAdjacentElement("afterend", strip);
      }
    }
  }

  function boot() {
    run();
    var t = null;
    try {
      new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 200); }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { }
    window.addEventListener("hashchange", function () { setTimeout(run, 300); });
    setInterval(run, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
