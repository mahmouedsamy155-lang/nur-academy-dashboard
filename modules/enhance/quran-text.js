/* quran-text.js — البند ٣: نص السورة بالرسم العثماني من assets/quran-uthmani.json زي القديم.
   القديم: عنوان «القرآن» + اسم السورة + نصها كامل بأرقام ﴿١﴾. */
(function () {
  "use strict";
  if (window.__nurQuranText) return;
  window.__nurQuranText = true;

  var DATA = null, loading = false, cur = 0, box = null;

  var CSS = [
    "#nur-qr-text{font-family:Amiri,'Noto Naskh Arabic',serif;font-size:22px;line-height:2.4;color:#2b2419;direction:rtl;text-align:justify;padding:12px 4px 4px;word-spacing:2px}",
    "#nur-qr-text .qayah{white-space:normal}",
    "#nur-qr-text .qnum{color:#a8891f;font-family:Tajawal,Cairo,sans-serif;font-size:16px;padding:0 2px}"
  ].join("\n");

  function style() {
    if (document.getElementById("nur-qr-css")) return;
    var s = document.createElement("style"); s.id = "nur-qr-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function load(cb) {
    if (DATA) return cb();
    if (loading) return;
    loading = true;
    fetch("./assets/quran-uthmani.json").then(function (r) { return r.json(); }).then(function (d) {
      DATA = d; loading = false; cb();
    }).catch(function () { loading = false; });
  }

  function num(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }

  function render(surah) {
    style();
    var host = document.querySelector(".route-content #quran");
    if (!host) return;
    var card = host.closest(".rounded-xl") || host.parentElement;
    if (!card) return;
    if (!box || !box.parentNode || box.parentNode !== card) {
      box = document.createElement("div"); box.id = "nur-qr-text";
      card.appendChild(box);
    }
    if (box.getAttribute("data-surah") === String(surah)) return;
    var ayahs = DATA.ayahs.filter(function (a) { return a[0] === surah; });
    box.innerHTML = "";
    ayahs.forEach(function (a) {
      var span = document.createElement("span"); span.className = "qayah";
      span.appendChild(document.createTextNode(a[3].replace(/^\uFEFF/, "") + " "));
      var n = document.createElement("span"); n.className = "qnum"; n.textContent = "﴿" + num(a[1]) + "﴾ ";
      span.appendChild(n);
      box.appendChild(span);
    });
    box.setAttribute("data-surah", String(surah));
  }

  function run() {
    var sel = document.querySelector(".route-content select.qr__select");
    if (!sel) return;
    var title = document.querySelector(".route-content .qr__title");
    if (title && title.textContent.trim() === "القرآن الكريم") title.textContent = "القرآن";
    var s = parseInt(sel.value, 10) || 1;
    if (s === cur && box && box.parentNode) return;
    cur = s;
    load(function () { try { render(s); } catch (e) { } });
  }

  var pending = null;
  function schedule() { if (pending) return; pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 200); }
  function boot() {
    run();
    document.addEventListener("change", schedule, true);
    document.addEventListener("click", schedule, true);
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    setInterval(schedule, 1200);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
