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
    "#nur-dlg-ov button:focus-visible{outline:2px solid #c9a227;outline-offset:2px}";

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

  window.__nurAsk = function (a) { return build(a); };
  window.__nurSay = function (a) {
    var o = norm(a);
    o.cancelText = null;
    o.title = o.title || "تنبيه";
    o.okText = o.okText || "حسناً";
    return build(o).then(function () { });
  };
})();
