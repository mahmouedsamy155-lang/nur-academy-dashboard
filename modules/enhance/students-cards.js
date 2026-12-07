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
    ".route-content .rounded-xl.border,.route-content .st-card{background:transparent!important;border-color:transparent!important;box-shadow:none!important}",
    "table.nur-scards{display:none!important}",
    ".nsc-list{display:flex!important;flex-direction:column!important;gap:12px!important;margin:4px 0 8px}",
    ".nsc{position:relative;background:#fff;border:1px solid #ece3cf;border-radius:16px;padding:10px 12px 8px;box-shadow:0 1px 3px rgba(0,0,0,.04);direction:rtl}",
    ".nsc-av{position:absolute;left:10px;top:-18px;width:47px;height:47px;border-radius:999px;background:#f4f3ef;border:2px solid #ddd9d0;display:flex;align-items:center;justify-content:center;font-weight:800;color:#8a6a1c;font-size:16px;margin:0}",
    ".nsc-num{position:absolute;top:6px;right:8px;width:22px;height:22px;border-radius:999px;background:linear-gradient(135deg,#e3c158,#c9a13c);color:#3a2f16;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;border:1.5px solid #fff}",
    ".nsc-name{font-size:13.5px;font-weight:800;color:#3d3527;margin:0 0 4px;padding:8px 0 0 68px}",
    ".nsc-det{font-size:11.5px;color:#8a7f6a;line-height:1.5;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important;font-size:11px!important;letter-spacing:-0.1px}",
    ".nsc-meta{display:flex;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap}",
    ".nsc-nat{font-size:11.5px;color:#5c5341}",
    ".nsc-lbl{font-size:11.5px;color:#8a7f6a;margin-right:4px}",
    ".nsc-st{font-size:11px;font-weight:700;color:#8a6a1c;background:#f3ebcf;border:1px solid #e8dcbc;border-radius:6px;padding:2px 8px}",
    ".nsc-acts{display:flex;gap:14px;justify-content:flex-start;margin-top:6px;padding-top:6px;border-top:1px dashed #f0e8d4}",
    ".nsc-acts button{width:28px!important;height:28px!important;min-height:28px!important;max-height:28px!important;flex:0 0 28px!important;padding:0!important;border:0!important;background:transparent!important;display:flex!important;align-items:center!important;justify-content:center!important;cursor:pointer}",
    ".nsc-acts button svg{width:15px!important;height:15px!important;display:block!important;stroke:currentColor!important}",
    ".nsc-acts .nsc-del{color:#d9534f}.nsc-acts .nsc-ed{color:#c9a13c}.nsc-acts .nsc-wa{color:#25a35a}",
    "}"
  ].join("");

  var STATUS = { paused: "متوقف مؤقت", active: "نشط", inactive: "متوقف", stopped: "متوقف مؤقت", archived: "مؤرشف", pending: "قيد الانتظار" };
  var FLAG_SVG = {
    "مصري": '<svg width="16" height="12" viewBox="0 0 3 2" style="vertical-align:-1px;border-radius:2px;display:inline-block"><rect width="3" height="2" fill="#fff"/><rect width="3" height="0.667" fill="#ce1126"/><rect y="1.333" width="3" height="0.667" fill="#000"/><circle cx="1.5" cy="1" r="0.22" fill="#c09300"/></svg>',
    "سعودي": '<svg width="16" height="12" viewBox="0 0 3 2" style="vertical-align:-1px;border-radius:2px;display:inline-block"><rect width="3" height="2" fill="#006c35"/></svg>',
    "سوداني": '<svg width="16" height="12" viewBox="0 0 3 2" style="vertical-align:-1px;border-radius:2px;display:inline-block"><rect width="3" height="2" fill="#fff"/><rect width="3" height="0.667" fill="#d21034"/><rect y="1.333" width="3" height="0.667" fill="#000"/><path d="M0 0 L1.2 1 L0 2 Z" fill="#007229"/></svg>',
    "يمني": '<svg width="16" height="12" viewBox="0 0 3 2" style="vertical-align:-1px;border-radius:2px;display:inline-block"><rect width="3" height="0.667" fill="#ce1126"/><rect y="0.667" width="3" height="0.667" fill="#fff"/><rect y="1.333" width="3" height="0.667" fill="#000"/></svg>',
    "ليبي": '<svg width="16" height="12" viewBox="0 0 3 2" style="vertical-align:-1px;border-radius:2px;display:inline-block"><rect width="3" height="2" fill="#239e46"/></svg>'
  };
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

  function headMap(t) {
    var ths = t.querySelectorAll("thead th"), m = {};
    for (var i = 0; i < ths.length; i++) m[(ths[i].textContent || "").trim()] = i;
    return m;
  }

  function isStudentRow(tr) {
    var c = tr.children;
    if (!c || c.length < 5) return false;
    for (var i = 0; i < c.length; i++) if (c[i].hasAttribute("colspan")) return false;
    return true;
  }

  function build(tr, idx, map) {
    var c = tr.children;
    var ix = function (label, fallback) { return (map && map[label] != null) ? map[label] : fallback; };
    var iName = ix("اسم الطالب", 0), iPhone = ix("رقم هاتف الطالب", 1),
        iNat = ix("الجنسية", 8), iLes = ix("عدد الحصص", 9), iMem = ix("المحفوظ", 10),
        iSt = ix("الحالة", 12), iAct = ix("الإجراءات", 13);
    var txt = function (i) { return ((c[i] && c[i].textContent) || "").trim(); };
    var at = function (i) { return txt(i); };
    var nameEl = c[iName] ? c[iName].querySelector("[data-slot=avatar]") : null;
    var initial = nameEl ? (nameEl.textContent || "").trim().slice(0, 1) : "";
    if (!initial) initial = (txt(iName) || "").trim().slice(0, 1) || "؟";
    var name = txt(iName).replace(/^\s*\S\s*/, "") || txt(iName);
    if (nameEl) name = txt(iName).slice(initial.length).trim() || name;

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
    var lessons = txt(iLes), mem = txt(iMem), phone = txt(iPhone);
    var parts = [];
    if (lessons) parts.push("عدد الحصص " + lessons);
    if (mem) parts.push("المحفوظ: " + mem);
    if (phone) parts.push("رقم هاتف الطالب " + phone);
    det.textContent = parts.join(" \u00b7 ");
    card.appendChild(det);

    var meta = document.createElement("div");
    meta.className = "nsc-meta";
    var nat = txt(iNat);
    if (nat) {
      var n = document.createElement("span");
      n.className = "nsc-nat";
      n.textContent = "الجنسية: " + nat + " ";
      if (FLAG_SVG[nat]) { n.insertAdjacentHTML("beforeend", FLAG_SVG[nat]); }
      meta.appendChild(n);
    }
    var st = txt(iSt);
    if (!st) { var rt = (tr.textContent || ""); if (/متوقف/.test(rt)) st = "paused"; else if (/نشط/.test(rt)) st = "active"; }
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
    var src = c[iAct] ? c[iAct].querySelectorAll("button") : [];
    var order = [["wa", "nsc-wa"], ["ed", "nsc-ed"], ["del", "nsc-del"]];
    order.forEach(function (pair) {
      var target = null;
      for (var i = 0; i < src.length; i++) { if (kind(src[i]) === pair[0]) { target = src[i]; break; } }
      if (!target) {
        var fb = { del: src[2], ed: src[1], wa: src[0] }[pair[0]];
        if (!fb) return;
        target = fb;
      }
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
    var all = document.querySelectorAll(".route-content table");
    var tables = [], i;
    for (i = 0; i < all.length; i++) {
      var head = all[i].querySelector("thead");
      if (!head || !/اسم الطالب/.test(head.textContent || "")) continue;
      var vis = all[i].getBoundingClientRect();
      if (all[i].offsetParent === null || vis.width === 0) continue; /* جدول مخفي/مكرر */
      tables.push(all[i]);
    }
    var lists = document.querySelectorAll(".nsc-list");
    if (!tables.length) {
      for (i = 0; i < lists.length; i++) lists[i].remove();
      return;
    }
    var seen = {}, picked = [], map = null, host = null;
    for (i = 0; i < tables.length; i++) {
      var t = tables[i];
      t.style.setProperty("display", "none", "important");
      var m = headMap(t);
      var rows = [].filter.call(t.querySelectorAll("tbody tr"), isStudentRow);
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r], c = row.children;
        var nameCell = c[m["اسم الطالب"] != null ? m["اسم الطالب"] : 0];
        var nm = (nameCell || {}).textContent || "";
        var av = nameCell ? nameCell.querySelector("[data-slot=avatar]") : null;
        if (av) nm = nm.slice((av.textContent || "").trim().length);
        var ph = (c[m["رقم هاتف الطالب"] != null ? m["رقم هاتف الطالب"] : 1] || {}).textContent || "";
        var k = nm.replace(/\s+/g, " ").trim() + "|" + ph.replace(/\s+/g, "");
        if (seen[k]) continue;
        seen[k] = 1;
        picked.push({ row: row, map: m });
        if (!map) map = m;
      }
      if (!host) {
        var wrap = t.closest(".nur-mtable-on") || t.parentElement;
        host = (wrap.parentElement || wrap);
      }
      // إخفاء تلميح السحب
      var hint = t.parentElement ? t.parentElement.parentElement : null;
      if (hint) {
        var cands = hint.querySelectorAll("p,div,span");
        for (var h = 0; h < cands.length; h++) {
          if (/اسحب الجدول/.test(cands[h].textContent || "") && cands[h].children.length === 0) cands[h].style.setProperty("display", "none", "important");
        }
      }
    }
    if (!picked.length || !host) return;
    var sig = picked.length + "|" + picked.map(function (o) { return (o.row.textContent || "").trim().slice(0, 50); }).join("#");
    var olds = document.querySelectorAll(".nsc-list");
    if (olds.length === 1 && olds[0].getAttribute("data-sig") === sig) return;
    for (var oi = 0; oi < olds.length; oi++) olds[oi].remove();
    var list = document.createElement("div");
    list.className = "nsc-list";
    list.setAttribute("data-sig", sig);
    for (var q = 0; q < picked.length; q++) list.appendChild(build(picked[q].row, q + 1, picked[q].map));
    host.insertBefore(list, host.firstChild);
    var pnl = host;
    for (var up = 0; up < 3 && pnl; up++) {
      if (pnl.classList && (pnl.classList.contains("st-card") || (pnl.classList.contains("rounded-xl") && pnl.classList.contains("border")))) {
        pnl.style.setProperty("background", "transparent", "important");
        pnl.style.setProperty("background-color", "transparent", "important");
        pnl.style.setProperty("border-color", "transparent", "important");
        pnl.style.setProperty("box-shadow", "none", "important");
        break;
      }
      pnl = pnl.parentElement;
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
