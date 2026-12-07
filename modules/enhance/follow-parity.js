/* follow-parity.js — تقرير المتابعة زي القديم بالحرف:
   «يعاد» ← «يحتاج إلى متابعة» · placeholder الملاحظات · تاريخ الحلقة النهارده ·
   «إضافة واجب» ← «إضافة بند» · النصوص الفاضية «لا يوجد معلمون.» / «لا يوجد طلاب.»
   بنستخدم MutationObserver عشان أي re-render من React ما يرجّعش النص القديم. */
(function () {
  "use strict";
  if (window.__nurFollowParity) return;
  window.__nurFollowParity = true;

  function onFollow() {
    var h = location.hash || "";
    /* التطبيق بيحوّل المسار لـ#/tools/follow-up */
    return h.indexOf("follow-up") > -1 || h.indexOf("followup") > -1;
  }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }

  var MAP = {
    "يعاد": "يحتاج إلى متابعة",
    "إضافة واجب": "إضافة بند"
  };

  function fix() {
    if (!onFollow()) return;

    var nodes = document.querySelectorAll("button,span,div,li,p");
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.children.length) continue;
      var t = (n.textContent || "").trim();
      if (!MAP[t]) continue;
      if (n.closest("[role='dialog']")) continue;
      n.textContent = MAP[t];
    }

    /* الأزرار اللي فيها أيقونة: بنبدّل نص العقدة النصية بس من غير ما نمسح الأيقونة */
    var btns = document.querySelectorAll("button");
    for (var b = 0; b < btns.length; b++) {
      var bt = (btns[b].textContent || "").trim();
      if (!MAP[bt]) continue;
      if (btns[b].closest("[role='dialog']")) continue;
      for (var c = 0; c < btns[b].childNodes.length; c++) {
        var cn = btns[b].childNodes[c];
        if (cn.nodeType === 3 && (cn.textContent || "").trim() === bt) { cn.textContent = MAP[bt]; break; }
      }
    }

    /* النص الفاضي في حقلي المعلم والطالب بس — الأكاديمية ليها نصها القديم */
    var FIELD = { "المعلم": "لا يوجد معلمون.", "الطالب": "لا يوجد طلاب." };
    var labs2 = document.querySelectorAll("label");
    for (var f = 0; f < labs2.length; f++) {
      var name = (labs2[f].textContent || "").trim();
      if (!FIELD[name]) continue;
      var wrap = labs2[f].parentElement;
      if (!wrap) continue;
      var targets = wrap.querySelectorAll("button,span,div");
      for (var g = 0; g < targets.length; g++) {
        var el = targets[g];
        if (el.children.length) continue;
        var tv = (el.textContent || "").trim();
        if (tv === "بدون" || tv === "اختر الطالب" || tv === "اختر...") el.textContent = FIELD[name];
      }
    }

    var tas = document.querySelectorAll("textarea");
    for (var j = 0; j < tas.length; j++) {
      if (tas[j].closest("[role='dialog']")) continue;
      if ((tas[j].getAttribute("placeholder") || "") === "ملاحظات إضافية تظهر في نهاية التقرير") continue;
      tas[j].setAttribute("placeholder", "ملاحظات إضافية تظهر في نهاية التقرير");
    }

    var labs = document.querySelectorAll("label");
    for (var L = 0; L < labs.length; L++) {
      if (!/تاريخ الحلقة/.test(labs[L].textContent || "")) continue;
      var box = labs[L].parentElement;
      var inp = box && box.querySelector("input[type='date']");
      if (!inp || inp.value) break;
      var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, todayISO());
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      break;
    }
  }

  /* صف أرقام الحلقة ١–٣٠ كان بيمدّ الصفحة أفقيًا (scrollWidth 1194 جوّه 286px).
     بنخليه سكرول أفقي زي القديم بدل ما يزحلق الصفحة كلها. */
  function css() {
    if (document.getElementById("nur-fp-css")) return;
    var st = document.createElement("style"); st.id = "nur-fp-css";
    st.textContent = [
      /* أرقام الحلقة: شبكة ١٠ أعمدة × ٣ صفوف زي القديم */
      /* أرقام الحلقة ١٠ في الصف · ومدد الحلقة ٤ في الصف — نفس الحاوية flex بتلف */
      ".nur-ln{display:flex!important;flex-wrap:wrap!important;gap:6px!important;width:100%!important;max-width:100%!important}",
      ".nur-ln .nur-dt{flex:0 0 calc(10% - 6px)!important;min-width:0!important;height:34px!important;display:grid!important;place-items:center;padding:0!important;font-size:13px!important}",
      /* مدد الحلقة ٤ في الصف */
      ".nur-fu-dur{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;width:100%!important}",
      ".nur-fu-dur button,.nur-fu-dur .nur-dt{min-width:0!important;width:auto!important;height:34px!important;font-size:11.5px!important;padding:0 4px!important;white-space:nowrap}",
      ".nur-ln::-webkit-scrollbar{display:none}",
      ".route-content{max-width:100%!important;box-sizing:border-box}",
      ".route-content *{box-sizing:border-box;max-width:100%}",
      ".route-content button{white-space:normal}",
      ".nur-lvl{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}",
      ".nur-lvl button{height:34px;border-radius:18.4px;border:1px solid #e6dcc4;background:#fdfbf5;color:#3d3527;font-family:inherit;font-size:12.5px;padding:0 12px;cursor:pointer}",
      ".nur-lvl button.on{background:#c9a227;border-color:#c9a227;color:#fff;font-weight:700}"
    ].join("");
    document.head.appendChild(st);
  }

  /* عنصر «ساعة» في التطبيق مرسوم absolute بـ left:-182px، وهو اللي كان بيمدّ
     الصفحة ١٨٣px لبرا الشاشة. بنرجّعه للتدفق العادي بدل ما نزحلق الصفحة. */
  function unstick() {
    var bs = document.querySelectorAll(".route-content button, .route-content span");
    for (var i = 0; i < bs.length; i++) {
      var cs = getComputedStyle(bs[i]);
      if (cs.position !== "absolute") continue;
      if (parseFloat(cs.left) > -20) continue;
      bs[i].style.setProperty("position", "static", "important");
      bs[i].style.setProperty("left", "auto", "important");
    }
    /* مدد الحلقة جوه نفس صف الأرقام — بنعلّمها بس */
    /* تاريخ الحلقة ومدة الحلقة كل واحد صف كامل، ومدد الحلقة شبكة ٤ أعمدة */
    var labs3 = document.querySelectorAll(".route-content label");
    for (var L3 = 0; L3 < labs3.length; L3++) {
      var ln3 = (labs3[L3].textContent || "").trim();
      var box3 = labs3[L3].parentElement;
      if (!box3) continue;
      if (/^تاريخ الحلقة$/.test(ln3) || /^مدة الحلقة/.test(ln3) || /^مستوى عمل الطالب/.test(ln3)) {
        box3.style.setProperty("grid-column", "1 / -1", "important");
        box3.style.setProperty("width", "100%", "important");
      }
      if (/^مدة الحلقة/.test(ln3)) {
        var chips3 = null;
        for (var k3 = 0; k3 < box3.children.length; k3++) {
          if (box3.children[k3].querySelectorAll("button").length >= 6) { chips3 = box3.children[k3]; break; }
        }
        if (chips3) {
          chips3.style.setProperty("display", "grid", "important");
          chips3.style.setProperty("grid-template-columns", "repeat(4,minmax(0,1fr))", "important");
          chips3.style.setProperty("gap", "6px", "important");
          chips3.style.setProperty("width", "100%", "important");
          var cb3 = chips3.querySelectorAll("button");
          for (var m3 = 0; m3 < cb3.length; m3++) {
            cb3[m3].style.setProperty("min-width", "0", "important");
            cb3[m3].style.setProperty("width", "auto", "important");
            cb3[m3].style.setProperty("height", "34px", "important");
            cb3[m3].style.setProperty("font-size", "11.5px", "important");
            cb3[m3].style.setProperty("padding", "0 4px", "important");
          }
        }
      }
    }
  }

  /* «مستوى عمل الطالب»: ٤ أزرار زي القديم بدل القائمة المنسدلة.
     الأزرار بتضغط القائمة نفسها وتختار الخيار — الستيت بيفضل في التطبيق. */
  var LEVELS = ["ممتاز", "جيد جدًا", "جيد", "يحتاج إلى متابعة"];
  function levelChips() {
    var labs = document.querySelectorAll(".route-content label");
    for (var i = 0; i < labs.length; i++) {
      if (!/مستوى عمل الطالب/.test(labs[i].textContent || "")) continue;
      var box = labs[i].parentElement;
      if (!box) return;
      var cb = box.querySelector("button[role='combobox']");
      if (!cb) return;
      var row = box.querySelector(".nur-lvl");
      if (!row) {
        row = document.createElement("div");
        row.className = "nur-lvl";
        LEVELS.forEach(function (lv) {
          var b = document.createElement("button");
          b.type = "button";
          b.textContent = lv;
          b.onclick = function () {
            cb.click();
            setTimeout(function () {
              var opts = document.querySelectorAll("[role='option']");
              for (var o = 0; o < opts.length; o++) {
                if ((opts[o].textContent || "").trim() === lv) { opts[o].click(); return; }
              }
            }, 240);
          };
          row.appendChild(b);
        });
        cb.parentNode.insertBefore(row, cb.nextSibling);
        cb.style.setProperty("display", "none", "important");
      }
      var cur = (cb.textContent || "").trim();
      var chips = row.querySelectorAll("button");
      for (var c = 0; c < chips.length; c++) {
        var on = (chips[c].textContent || "").trim() === cur;
        if (on !== chips[c].classList.contains("on")) chips[c].classList.toggle("on", on);
      }
      return;
    }
  }

  function boot() {
    css();
    unstick();
    setInterval(unstick, 1200);
    fix();
    levelChips();
    setInterval(levelChips, 1200);
    var mo = new MutationObserver(function () { fix(); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    setInterval(fix, 1500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.addEventListener("hashchange", function () { setTimeout(fix, 300); });
})();
