/* ============================================================
   press-motion.js — حركة الضغط على كل عنصر بيتلمس
   المرجع: التطبيق القديم (active:scale-95 على الكروت والأزرار).
   قصيرة ونضيفة: 120ms، تقليل بسيط، ومفيش حركة لو المستخدم طالب
   تقليل الحركة في إعدادات الجهاز.
   كمان: مقاسات شرائح التسميع (نوع الواجب / الفترة) زي القديم 34px
   بدل 44px اللي الشل بيفرضها على كل زر.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurPressMotion) return;
  window.__nurPressMotion = true;

  var CSS = [
    "@media (prefers-reduced-motion: no-preference) {",
    "  button:not(:disabled), [role='button']:not([aria-disabled='true']), a[href], .press {",
    "    transition: transform 120ms cubic-bezier(.2,.8,.3,1), box-shadow 120ms ease-out, background-color 120ms ease-out;",
    "    -webkit-tap-highlight-color: transparent;",
    "  }",
    "  button:not(:disabled):active, [role='button']:not([aria-disabled='true']):active, .press:active {",
    "    transform: scale(.96);",
    "  }",
    "  a[href]:active { transform: scale(.97); }",
    "  .tool-card, .stat-card, .nur-tc, .nur-stack-row, .nur-tl-row, tr { transition: transform 140ms cubic-bezier(.2,.8,.3,1), background-color 140ms ease-out; }",
    "  .tool-card:active, .stat-card:active { transform: scale(.97); }",
    "  @keyframes nurPageIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }",
    "  .nur-page-in { animation: nurPageIn 200ms cubic-bezier(.2,.8,.3,1); }",
    "}",
    /* شرائح التسميع: صف كامل زي القديم، مقاس 34px، والاختيار ذهبي */
    ".tasmi-chips-field, div:has(> .tasmi-chips) { grid-column: 1 / -1; }",
    ".tasmi-chips { display: flex; flex-wrap: wrap; gap: 8px; }",
    ".tasmi-chips button {",
    "  min-height: 34px !important;",
    "  height: 34px;",
    "  padding-inline: 14px !important;",
    "  font-size: 12.5px !important;",
    "  line-height: 1 !important;",
    "  border-radius: 9999px !important;",
    "  box-shadow: none !important;",
    "  background: #fffdf8 !important;",
    "  border: 1px solid #e6dcc6 !important;",
    "  color: #3a2f22 !important;",
    "}",
    ".tasmi-chips button[data-variant='default'] {",
    "  background: #c9a227 !important;",
    "  border-color: #c9a227 !important;",
    "  color: #fffdf8 !important;",
    "  font-weight: 600;",
    "}",
    ".tasmi-chips button[data-variant='outline']:hover { background: #faf5ea !important; }"
  ].join("\n");

  function add() {
    if (document.getElementById("nur-press-motion")) return;
    var st = document.createElement("style");
    st.id = "nur-press-motion";
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* كانت بتشيل الكلاس وتقرأ offsetWidth وتضيفه تاني = reflow متزامن للصفحة كلها
     مع كل تنقّل (مع ٣٢٧ صف كان ~٩٦ms للتنقّل على ×6). Web Animations بتعمل نفس
     الحركة بدون كلاس ولا reflow قسري. */
  function pageIn() {
    var m = document.querySelector("main");
    if (!m) return;
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!m.animate) return;
      m.animate(
        [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
        { duration: 200, easing: "cubic-bezier(.2,.8,.3,1)" }
      );
    } catch (e) { }
  }

  function boot() {
    add();
    pageIn();
    window.addEventListener("hashchange", function () { setTimeout(pageIn, 30); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
