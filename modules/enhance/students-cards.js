/* students-cards.js — كومپوننت كارت الطالب على الموبايل (زي القديم)
   على ≤639px الجدول بيتخفي خالص والكروت بتترسم من نفس صفوفه.
   أزرار الكارت بتنده أزرار الصف الأصلي (فالهاندلر الحقيقي شغال). */
(function () {
  "use strict";
  if (window.__nurStudentsCards) return;
  window.__nurStudentsCards = true;

  var CSS = [
    "@media(max-width:639px){",
    ".nsc-list~*{}",
    ".route-content .rounded-xl.border{background:transparent!important;border-color:transparent!important;box-shadow:none!important}",
    "table.nur-scards{display:none!important}",
    ".nsc-list{display:flex!important;flex-direction:column!important;gap:12px!important;margin:4px 0 8px}",
    ".nsc{position:relative;background:#fff;border:1px solid #ece3cf;border-radius:16px;padding:10px 12px 8px;box-shadow:0 1px 3px rgba(0,0,0,.04);direction:rtl}",
    ".nsc-av{position:absolute;left:10px;top:-18px;width:44px;height:44px;border-radius:999px;background:#f4f3ef;border:2px solid #ddd9d0;display:flex;align-items:center;justify-content:center;font-weight:800;color:#8a6a1c;font-size:16px;margin:0}",
    ".nsc-num{position:absolute;top:6px;right:8px;width:22px;height:22px;border-radius:999px;background:linear-gradient(135deg,#e3c158,#c9a13c);color:#3a2f16;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;border:1.5px solid #fff}",
    ".nsc-name{font-size:17px;font-weight:800;color:#3d3527;margin:0 0 4px;padding-top:10px}",
    ".nsc-det{font-size:11.5px;color:#8a7f6a;line-height:1.5;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important;font-size:11px!important;letter-spacing:-0.1px}",
    ".nsc-meta{display:flex;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap}",
    ".nsc-nat{font-size:11.5px;color:#5c5341}",
    ".nsc-lbl{font-size:11.5px;color:#8a7f6a;margin-right:4px}",
    ".nsc-st{font-size:11px;font-weight:700;color:#8a6a1c;background:#f3ebcf;border:1px solid #e8dcbc;border-radius:6px;padding:2px 8px}",
    ".nsc-acts{display:flex;gap:8px;justify-content:flex-start;margin-top:6px;padding-top:6px;border-top:1px dashed #f0e8d4}",
    ".nsc-acts button{width:32px!important;height:32px!important;min-height:32px!important;max-height:32px!important;flex:0 0 32px!important;padding:0!important;border-radius:9px!important;border:1px solid #eee3cc!important;background:#fff!important;display:flex!important;align-items:center!important;justify-content:center!important;cursor:pointer}",
    ".nsc-acts button svg{width:15px!important;height:15px!important;display:block!important;stroke:currentColor!important}",
    ".nsc-acts .nsc-del{color:#d9534f}.nsc-acts .nsc-ed{color:#c9a13c}.nsc-acts .nsc-wa{color:#25a35a}",
    "}"
  ].join("");

  var STATUS = { paused: "متوقف مؤقت", active: "نشط", inactive: "متوقف", stopped: "متوقف مؤقت", archived: "مؤرشف", pending: "قيد الانتظار" };
  var FLAG = { "مصري": "🇪🇬", "سعودي": "🇸🇦", "سوداني": "🇸🇩", "يمني": "🇾🇪", "ليبي": "🇱🇾", "أردني": "🇯🇴", "سوري": "🇸🇾", "فلسطيني": "🇵🇸", "مغربي": "🇲🇦", "جزائري": "🇩🇿", "تونسي": "🇹🇳", "عراقي": "🇮🇶", "كويتي": "🇰🇼", "إماراتي": "🇦🇪", "قطري": "🇶🇦", "بحريني": "🇧🇭", "عماني": "🇴🇲" };

  function css() {
    if (document.getElementById("nsc-css")) return;
    var s = document.createElement("style");
    s.id = "nsc-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var ICONS = {
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
    ed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5Z"/></svg>'
  };

  function kind(btn) {
    var svg = btn.querySelector("svg");
    var cls = svg ? (svg.getAttribute("class") || "") : "";
    var t = (btn.getAttribute("title") || btn.getAttribute("aria-label") || "").toLowerCase();
    if (/واتس|whats/.test(t) || /whats/.test(cls)) return "wa";
    if (/trash|delete|حذف/.test(cls + t)) return "del";
    if (/pencil|edit|تعديل/.test(cls + t)) return "ed";
    return "";
  }

  function build(tr, idx) {
    var c = tr.children;
    var txt = function (i) { return ((c[i] && c[i].textContent) || "").trim(); };
    var nameEl = c[0] ? c[0].querySelector("[data-slot=avatar]") : null;
    var initial = nameEl ? (nameEl.textContent || "").trim().slice(0, 1) : "";
    if (!initial) initial = (txt(0) || "").trim().slice(0, 1) || "؟";
    var name = txt(0).replace(/^\s*\S\s*/, "") || txt(0);
    if (nameEl) name = txt(0).slice(initial.length).trim() || name;

    var card = document.createElement("div");
    card.className = "nsc";

    var av = document.createElement("div");
    av.className = "nsc-av";
    av.textContent = "";
    av.style.setProperty("color","#8a6a1c","important");
    av.style.setProperty("font-size","17px","important");
    var num = document.createElement("i");
    num.className = "nsc-num";
    num.textContent = window.__nurAr ? window.__nurAr(idx) : String(idx);
    card.appendChild(av);
    card.appendChild(num);

    var nameD = document.createElement("div");
    nameD.className = "nsc-name";
    nameD.textContent = name;
    card.appendChild(nameD);

    var det = document.createElement("div");
    det.className = "nsc-det";
    var lessons = txt(9), mem = txt(10), phone = txt(1);
    var parts = [];
    if (lessons) parts.push("عدد الحصص " + lessons);
    if (mem) parts.push("المحفوظ: " + mem);
    if (phone) parts.push("رقم هاتف الطالب " + phone);
    det.textContent = parts.join(" \u00b7 ");
    card.appendChild(det);

    var meta = document.createElement("div");
    meta.className = "nsc-meta";
    var nat = txt(8);
    if (nat) {
      var n = document.createElement("span");
      n.className = "nsc-nat";
      n.textContent = "الجنسية: " + nat + (FLAG[nat] ? " " + FLAG[nat] : "");
      meta.appendChild(n);
    }
    var st = txt(12);
    if (st) {
      var lbl = document.createElement("span");
      lbl.className = "nsc-lbl";
      lbl.textContent = "الحالة:";
      meta.appendChild(lbl);
      var s = document.createElement("span");
      s.className = "nsc-st";
      s.textContent = STATUS[st.toLowerCase()] || st;
      meta.appendChild(s);
    }
    card.appendChild(meta);

    var acts = document.createElement("div");
    acts.className = "nsc-acts";
    var src = c[13] ? c[13].querySelectorAll("button") : [];
    var order = [["wa", "nsc-wa"], ["ed", "nsc-ed"], ["del", "nsc-del"]];
    order.forEach(function (pair) {
      var target = null;
      for (var i = 0; i < src.length; i++) { if (kind(src[i]) === pair[0]) { target = src[i]; break; } }
      if (!target) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = pair[1];
      b.innerHTML = ICONS[pair[0]];
      b.onclick = function () { target.click(); };
      acts.appendChild(b);
    });
    if (acts.children.length) card.appendChild(acts);
    return card;
  }

  function run() {
    css();
    var tables = [];
    var all = document.querySelectorAll(".route-content table");
    for (var q = 0; q < all.length; q++) {
      var head = all[q].querySelector("thead");
      if (head && /اسم الطالب/.test(head.textContent || "")) tables.push(all[q]);
    }
    var lists = document.querySelectorAll(".nsc-list");
    if (!tables.length) {
      for (var z = 0; z < lists.length; z++) lists[z].remove();
      return;
    }
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      t.style.setProperty("display", "none", "important");
      var wrap = t.closest(".nur-mtable-on") || t.parentElement;
      var host = wrap.parentElement || wrap;
      var rows = t.querySelectorAll("tbody tr");
      var sig = i + "|" + rows.length + "|" + [].map.call(rows, function (r) { return (r.textContent || "").trim().slice(0, 60); }).join("#");
      var existing = null;
      for (var k = 0; k < lists.length; k++) {
        if (lists[k].getAttribute("data-for") === String(i)) { existing = lists[k]; break; }
      }
      if (existing && existing.getAttribute("data-sig") === sig) continue;
      var list = document.createElement("div");
      list.className = "nsc-list";
      list.setAttribute("data-sig", sig);
      list.setAttribute("data-for", String(i));
      for (var r2 = 0; r2 < rows.length; r2++) list.appendChild(build(rows[r2], r2 + 1));
      if (existing) existing.replaceWith(list);
      else host.insertBefore(list, wrap.nextSibling);
    }
  }

  var pending = null;
  function schedule() { if (pending) return; pending = setTimeout(function () { pending = null; try { run(); } catch (e) { window.__nscErr = (e && e.message) + ' @ ' + ((e && e.stack || '').split('\n')[1] || ''); } }, 300); }
  function boot() {
    try { run(); } catch (e) { window.__nscErr = 'boot ' + (e && e.message); }
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("resize", schedule);
    setInterval(schedule, 2000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
