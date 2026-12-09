/* native-dialogs.js — ديالوجات التطبيق المخصصة بدل confirm/alert بتاعة المتصفح.
   __nurAsk(opts) → Promise<boolean>   (تأكيد: «تأكيد» / «إلغاء»، والإلغاء أو Esc = false)
   __nurSay(opts) → Promise<void>      (تنبيه: زرار «حسناً» واحد)
   opts: string أو {title, body, okText, cancelText, danger} */
(function () {
  "use strict";
  if (window.__nurAsk) return;

  var CSS = "" +
    "#nur-dlg-ov{position:fixed;inset:0;background:rgba(35,28,14,.45);display:flex;align-items:center;" +
    "justify-content:center;padding:18px;z-index:100000;direction:rtl}" +
    "#nur-dlg-ov .nur-dlg-box{background:#fff;border:1px solid #e6dcc4;border-radius:16px;" +
    "width:420px!important;max-width:100%!important;height:auto!important;max-height:80vh!important;overflow:auto!important;" +
    "box-shadow:0 24px 60px -24px rgba(0,0,0,.45);padding:18px 18px 14px!important;font-family:inherit}" +
    "#nur-dlg-ov h3{margin:0 0 8px;font-size:16px;font-weight:700;color:#2f2718}" +
    "#nur-dlg-ov p{margin:0 0 16px;font-size:13.5px;line-height:1.7;color:#5c5344;white-space:pre-line}" +
    "#nur-dlg-ov .nur-dlg-row{display:flex;gap:8px;justify-content:flex-start;flex-wrap:wrap}" +
    "#nur-dlg-ov button{font-family:inherit;font-size:13px;font-weight:700;padding:9px 16px;border-radius:10px;" +
    "cursor:pointer;border:1px solid #e2d7bd;background:#fff;color:#5c5344}" +
    "#nur-dlg-ov button.ok{background:#c9a227;border-color:#c9a227;color:#fff}" +
    "#nur-dlg-ov button.ok.danger{background:#b4453b;border-color:#b4453b}" +
    "#nur-dlg-ov button:focus-visible{outline:2px solid #c9a227;outline-offset:2px}" +
    "#nur-dlg-ov .nur-dlg-in{width:100%;box-sizing:border-box;font-family:inherit;font-size:14px;color:#2f2718;" +
    "border:1px solid #e2d7bd;border-radius:10px;padding:10px 12px;margin:0 0 6px;background:#fffdf8}" +
    "#nur-dlg-ov .nur-dlg-in:focus{outline:none;border-color:#c9a227;box-shadow:0 0 0 2px #f6ecc9}" +
    "#nur-dlg-ov .nur-dlg-err{min-height:16px;margin:0 0 10px;font-size:12px;color:#b4453b}" +
    "#nur-dlg-ov button[disabled]{opacity:.45;cursor:not-allowed}";

  function style() {
    if (document.getElementById("nur-dlg-css")) return;
    var s = document.createElement("style");
    s.id = "nur-dlg-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function norm(a) {
    if (typeof a === "string") return { body: a };
    return a || {};
  }

  var open = null;
  function close(result) {
    if (!open) return;
    var o = open; open = null;
    try { if (o.ov.parentNode) o.ov.parentNode.removeChild(o.ov); } catch (e) { }
    document.removeEventListener("keydown", o.onKey, true);
    o.resolve(result);
  }

  function build(a) {
    var o = norm(a);
    style();
    if (open) close(false);
    return new Promise(function (resolve) {
      var ov = document.createElement("div");
      ov.id = "nur-dlg-ov";
      var box = document.createElement("div");
      box.className = "nur-dlg-box";
      ov.setAttribute("role", "alertdialog");
      ov.setAttribute("aria-modal", "true");
      var h = document.createElement("h3");
      h.textContent = o.title || (o.okText && !o.cancelText ? "تنبيه" : "تأكيد");
      box.appendChild(h);
      var p = document.createElement("p");
      p.textContent = o.body || "";
      box.appendChild(p);
      var row = document.createElement("div");
      row.className = "nur-dlg-row";
      var ok = document.createElement("button");
      ok.className = "ok" + (o.danger ? " danger" : "");
      ok.textContent = o.okText || (o.cancelText === null ? "حسناً" : "تأكيد");
      ok.addEventListener("click", function () { close(true); });
      var cancel = null;
      if (o.cancelText !== null) {
        cancel = document.createElement("button");
        cancel.textContent = o.cancelText || "إلغاء";
        cancel.addEventListener("click", function () { close(false); });
      }
      row.appendChild(ok);
      if (cancel) row.appendChild(cancel);
      box.appendChild(row);
      ov.appendChild(box);
      ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(false); });
      var onKey = function (e) {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(false); }
        else if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); close(true); }
      };
      document.addEventListener("keydown", onKey, true);
      document.body.appendChild(ov);
      open = { ov: ov, onKey: onKey, resolve: resolve };
      try { ok.focus(); } catch (e) { }
    });
  }

  function buildPrompt(a) {
    var o = norm(a);
    var kind = o.kind || "text";
    style();
    if (open) close(false);
    return new Promise(function (resolve) {
      var ov = document.createElement("div");
      ov.id = "nur-dlg-ov";
      ov.setAttribute("role", "alertdialog");
      ov.setAttribute("aria-modal", "true");
      var box = document.createElement("div");
      box.className = "nur-dlg-box";
      var h = document.createElement("h3");
      h.textContent = o.title || "إدخال";
      box.appendChild(h);
      if (o.body) { var p0 = document.createElement("p"); p0.textContent = o.body; box.appendChild(p0); }
      var inp;
      if (kind === "textarea") {
        inp = document.createElement("textarea");
        inp.rows = 3;
      } else {
        inp = document.createElement("input");
        inp.type = kind === "number" ? "number" : "text";
        if (kind === "number") { inp.setAttribute("inputmode", "numeric"); inp.min = "1"; inp.step = "1"; }
      }
      inp.className = "nur-dlg-in";
      if (o.placeholder) inp.placeholder = o.placeholder;
      if (o.value != null) inp.value = String(o.value);
      box.appendChild(inp);
      var err = document.createElement("p");
      err.className = "nur-dlg-err";
      box.appendChild(err);
      var row = document.createElement("div");
      row.className = "nur-dlg-row";
      var ok = document.createElement("button");
      ok.className = "ok" + (o.danger ? " danger" : "");
      ok.textContent = o.okText || "حفظ";
      var cancel = document.createElement("button");
      cancel.textContent = o.cancelText || "إلغاء";
      row.appendChild(ok); row.appendChild(cancel);
      box.appendChild(row);
      ov.appendChild(box);

      var touched = false;
      function check(show) {
        var v = String(inp.value == null ? "" : inp.value);
        var msg = "";
        if (o.validate) { msg = o.validate(v) || ""; }
        else if (kind === "number") {
          var n = Number(v);
          if (v.trim() === "") msg = "اكتب رقم";
          else if (!isFinite(n)) msg = "الرقم غير صحيح";
          else if (!(n > 0)) msg = "لازم يكون أكبر من صفر";
        } else if (kind !== "textarea" && !v.trim()) {
          msg = "الحقل مطلوب";
        }
        /* الرسالة الحمرا متظهرش قبل ما يلمس الحقل أو يدوس حفظ */
        err.textContent = (touched || show) ? msg : "";
        ok.disabled = !!msg;
        return !msg;
      }
      inp.addEventListener("input", function () { touched = true; check(); });
      inp.addEventListener("blur", function () { touched = true; check(); });
      ok.addEventListener("click", function () { if (check(true)) close(String(inp.value).trim()); });
      cancel.addEventListener("click", function () { close(null); });
      ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(null); });
      var onKey = function (e) {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(null); }
        else if (e.key === "Enter" && kind !== "textarea") { e.preventDefault(); e.stopPropagation(); if (check(true)) close(String(inp.value).trim()); }
      };
      document.addEventListener("keydown", onKey, true);
      document.body.appendChild(ov);
      open = { ov: ov, onKey: onKey, resolve: resolve };
      check();
      try { inp.focus(); inp.select && inp.select(); } catch (e) { }
    });
  }

  window.__nurPrompt = function (a) { return buildPrompt(a); };
  window.__nurAsk = function (a) { return build(a); };
  window.__nurSay = function (a) {
    var o = norm(a);
    o.cancelText = null;
    o.title = o.title || "تنبيه";
    o.okText = o.okText || "حسناً";
    return build(o).then(function () { });
  };
})();
