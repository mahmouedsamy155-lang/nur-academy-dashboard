/* academy-tabs-tables.js — تابات صفحة الأكاديمية (#/academies) زي القديم (/noor):
   كل تاب بيرسم عنوانه وجدوله برؤوسه حتى وهو فاضي، بالأعمدة والترتيب بتاع القديم. */
(function () {
  "use strict";
  if (window.__nurAcadTabTables) return;
  window.__nurAcadTabTables = true;

  var SPEC = {
    "الأكاديميات": { title: "إدارة الأكاديميات", empty: "لا توجد بيانات بعد",
      cols: ["اللوجو", "الاسم", "الهاتف", "سعر الساعة", "الباقة", "الانضمام", "التواصل", "الحالة", "الراتب المستحق", "الإجراءات"] },
    "الطلاب": { title: "طلاب الأكاديميات", empty: "لا توجد بيانات بعد",
      cols: ["اسم الطالب", "رقم هاتف الطالب", "اسم الوالد", "هاتف الوالد", "اسم الوالدة", "هاتف الوالدة", "الأكاديمية", "المعلم", "الجنسية", "عدد الحصص", "المحفوظ", "تاريخ البداية", "الإجراءات"] },
    "الحصص": { title: "تسجيل الحصص (٠ حصة معروضة)", empty: "لا توجد حصص مسجلة",
      cols: ["التاريخ", "بداية الحصة", "انتهاء الحصة", "الأكاديمية", "الطالب", "الحصة / الباقة", "المدة", "الحساب", "الحضور", "القيمة", "إجراءات"] },
    "الاشتراكات": { title: "الاشتراكات", empty: "لا توجد بيانات بعد",
      cols: ["الطالب", "الأكاديمية", "المبلغ", "الحالة", "تاريخ الدفع", "وسيلة الدفع", "الإجراءات"] },
    "اشتراكات-٦": { title: "الاشتراكات", empty: "لا توجد بيانات بعد",
      cols: ["الطالب", "المبلغ", "الحالة", "تاريخ الدفع", "وسيلة الدفع", "الإجراءات"] }
  };

  var CSS = [
    "#nur-acad-tbl{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}",
    "#nur-acad-tbl th{background:#f7f1e3;color:#6b6152;font-weight:500;font-size:14px;text-align:right;padding:0 8px;height:44px;white-space:normal;border-right:1px solid #efe6d2}",
    "#nur-acad-tbl td{padding:0 8px;height:46px;border-top:1px solid #f2ecdc;color:#3d3527;white-space:normal;text-align:right}",
    "#nur-acad-tbl th:last-child,#nur-acad-tbl td:last-child{border-right:0}",
    "#nur-acad-tbl .nat-empty{text-align:center;color:#8a7f66;height:60px}",
    "#nur-acad-h{font-size:16px;font-weight:700;color:#2b2419;margin:0 0 6px}",
    "#nur-acad-wrap{overflow-x:auto;width:100%}"
  ].join("\n");

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function style() {
    if (document.getElementById("nur-acad-css")) return;
    var s = document.createElement("style"); s.id = "nur-acad-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function selTab() {
    var t = document.querySelector('.route-content [role=tab][aria-selected="true"]');
    return t ? t.textContent.trim().replace(/\s*\(.*$/, "") : "";
  }
  /* عنصر مرسوم فعلًا — اللوحات المخفية بعرض 0 أو display:none مش بتتحسب */
  function shown(e) {
    if (!e || !e.getBoundingClientRect) return false;
    var r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    if (e.offsetParent === null && getComputedStyle(e).position !== "fixed") return false;
    var cs = getComputedStyle(e);
    if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse") return false;
    return true;
  }
  function cardFor() {
    var cards = document.querySelectorAll(".route-content .rounded-xl");
    var best = null;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.querySelector("[role=tablist]")) continue;
      if (!shown(c)) continue;
      if ((c.innerText || "").trim().length < 3) continue;
      best = c;
    }
    if (best) return best;
    /* مفيش كارت مرسوم: نستخدم آخر بلوك مرئي في route-content، وإلا الصفحة نفسها */
    var rc = document.querySelector(".route-content");
    if (!rc) return null;
    var kids = [].slice.call(rc.children).reverse();
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].classList && kids[i].classList.contains("nur-tabs-sticky")) continue;
      if (shown(kids[i])) return kids[i];
    }
    return rc;
  }

  /* صف فاضي جوه الجدول نفسه، وإخفاء كارت «لا يوجد ... بعد» اللي حواليه */
  /* عدد الحصص المعروضة فعلاً في جدول التاب (بدون صف «لا توجد …») */
  function lessonRowsCount() {
    var best = 0;
    var ts = [].slice.call(document.querySelectorAll(".route-content table")).filter(shown);
    for (var i = 0; i < ts.length; i++) {
      var trs = ts[i].querySelectorAll("tbody tr"), n = 0;
      for (var j = 0; j < trs.length; j++) if (!trs[j].querySelector(".nat-empty")) n++;
      if (n > best) best = n;
    }
    return best;
  }
  /* عنوان التاب: «تسجيل الحصص (N حصة معروضة)» — الرقم بيتحسب من الجدول نفسه،
     مش ثابت على ٠ (كان بيفضل ٠ حتى بعد الاستيراد) */
  function arNum(n) {
    /* أرقام عربية-هندية دايمًا — __nurAr بيرجّع لاتيني حسب إعداد العرض */
    return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".charAt(Number(d)); });
  }
  function titleFor(spec) {
    if (!spec || !spec.title) return "";
    if (spec.title.indexOf("تسجيل الحصص") === 0) {
      var n = lessonRowsCount();
      return "تسجيل الحصص (" + arNum(n) + " حصة معروضة)";
    }
    return spec.title;
  }
  /* صف «لا توجد …» اللي إحنا حطيناه والجدول كان لسه فاضي — بيتشال أول ما
     البيانات تظهر، وإلا بيفضل تحت صفوف موجودة */
  function pruneEmptyRows() {
    var es = document.querySelectorAll("td.nat-empty");
    for (var i = 0; i < es.length; i++) {
      var tr = es[i].parentNode;
      var tb = tr && tr.parentNode;
      var table = tb && tb.closest ? tb.closest("table") : null;
      if (!tb) continue;
      /* العدد على مستوى الجدول: التطبيق ساعات بيرسم صفوفه في tbody تاني
         غير اللي إحنا حطينا فيه صف «لا توجد» */
      var scope = table || tb;
      var trs = scope.querySelectorAll("tr"), data = 0;
      for (var j = 0; j < trs.length; j++) if (!trs[j].querySelector(".nat-empty")) data++;
      if (data > 0 && tr.parentNode) tr.parentNode.removeChild(tr);
    }
  }

  function fillEmpty(t, spec) {
    var tb = t.querySelector("tbody");
    if (!tb) { tb = ce("tbody"); t.appendChild(tb); }
    if (tb.querySelectorAll("tr").length) return;
    if (/لا توجد/.test(t.innerText || "")) return;   /* التطبيق رسم رسالة الفاضي بنفسه */
    var anyEmpty = [].slice.call(document.querySelectorAll(".route-content td,.route-content div")).some(function (e) {
      return shown(e) && /^\s*لا توجد[^\n]{0,40}\s*$/.test((e.textContent || "").trim());
    });
    if (anyEmpty) return;
    var tr = ce("tr"), td = ce("td", "nat-empty", spec.empty);
    td.colSpan = t.querySelectorAll("thead th").length;
    tr.appendChild(td); tb.appendChild(tr);
    /* إخفاء بلوك «لا يوجد ...» الفاضي اللي التطبيق بيرسمه جانب الجدول */
    /* بلوك «لا يوجد طلاب بعد» بتاع التطبيق — بيتخفي لأن الصف الفاضي بقى جوه الجدول */
    var st = document.querySelectorAll(".route-content .st-empty");
    for (var q = 0; q < st.length; q++) st[q].style.setProperty("display", "none", "important");

  }

  function build(spec) {
    var wrap = ce("div"); wrap.id = "nur-acad-wrap";
    /* عنوان واحد بس للتاب: كان بيتعمل هنا وفي ensureHead فيطلع عنوانين متطابقين */
    var h = null;
    if (!document.getElementById("nur-acad-h")) { h = ce("h2", null, spec.title); h.id = "nur-acad-h"; }
    var t = ce("table"); t.id = "nur-acad-tbl"; t.setAttribute("data-nur-acad", "1");
    var thead = ce("thead"), tr = ce("tr");
    spec.cols.forEach(function (c) { tr.appendChild(ce("th", null, c)); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = ce("tbody"), er = ce("tr"), td = ce("td", "nat-empty", spec.empty);
    td.colSpan = spec.cols.length; er.appendChild(td); tb.appendChild(er); t.appendChild(tb);
    if (h) wrap.appendChild(h);
    wrap.appendChild(t);
    return wrap;
  }

  /* عنوان التاب (h2) جوّه اللوحة النشطة — القديم بيرسمه حتى وهو فاضي */
  function ensureHead(card, spec) {
    if (document.getElementById("nur-acad-h")) return; /* فيه عنوان للتاب خلاص */
    /* التطبيق بيرسم عنوان كارت التاب بنفسه — عنوانه هو الصح، ومنضيفش عنوان تاني
       برقم مختلف (كان بيطلع «تسجيل الحصص (٠ حصة معروضة)» فوق «الحصص (٣٢٧)»). */
    var anyH = card.querySelectorAll("h1,h2,h3,h4");
    for (var hi = 0; hi < anyH.length; hi++) {
      if (shown(anyH[hi]) && (anyH[hi].textContent || "").trim()) return;
    }
    if (stem(card.innerText || "").indexOf(stem(spec.title)) > -1) return;
    function stem(x) { return (x || "").replace(/[\(（][^\)）]*[\)）]/g, "").replace(/[\s\u00a0]+/g, " ").trim(); }
    var hs = card.querySelectorAll("h2,h3");
    var want = stem(spec.title);
    for (var i = 0; i < hs.length; i++) {
      if (!shown(hs[i])) continue;
      var got = stem(hs[i].textContent);
      if (!got) continue;
      if (got === want || got.indexOf(want) === 0 || want.indexOf(got) === 0) return;
    }
    var h = ce("h2", null, spec.title); h.id = "nur-acad-h";
    h.setAttribute("data-keep-latin", "1");
    card.insertBefore(h, card.firstChild);
  }

  /* على /academies التطبيق بيرسم اللوحات والجداول بنفسه — منضيفش حاجة،
     بس نلفّ الجدول النشط في سكرول عشان كل الأعمدة تتشاف على الموبايل. */
  function isAcademies() {
    return (location.hash || "").indexOf("#/academies") === 0;
  }
  function scrollWrap(t) {
    var par = t.parentElement;
    if (!par) return;
    if (par.getAttribute && par.getAttribute("data-nur-scroll") === "1") return;
    var w = ce("div");
    w.setAttribute("data-nur-scroll", "1");
    w.style.cssText = "width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch";
    par.insertBefore(w, t);
    w.appendChild(t);
  }
  function academiesRun() {
    var cur0 = document.querySelector("#nur-acad-wrap");
    if (cur0 && cur0.parentNode) cur0.parentNode.removeChild(cur0);
    var ts = [].slice.call(document.querySelectorAll(".route-content table")).filter(shown);
    for (var i = 0; i < ts.length; i++) {
      scrollWrap(ts[i]);
      var spec = SPEC[selTab()];
      if (spec && ts[i].querySelectorAll("thead th").length === spec.cols.length) fillEmpty(ts[i], spec);
    }
  }

  /* لو التطبيق رسم عنوانه بنفسه، نشيل عنواننا */
  /* عنوان التاب في /noor زي القديم بالحرف (إدارة الطلاب · إدارة المعلمين · …) */
  function retitle(spec) {
    if ((location.hash || "").indexOf("#/academies") === 0) return;
    /* العنوان ده بتاع تابات /noor بس — الرئيسية عندها «منوعات» وعناوين أقسامها،
       وكان بينط عليها ويسمّيها «إدارة الطلاب» */
    if ((location.hash || "").indexOf("#/noor") !== 0) return;
    var base = String(spec.title || "").replace(/\s*\(.*$/, "");
    /* «تسجيل الحصص» مش في اللستة: التطبيق بيكتب عنوانه «الحصص (٣٢٧)» بعدّاد صحيح،
       وإحنا كنا بنستبدله بـ«(٠ حصة معروضة)» المحسوب من جدولنا الفاضي = تناقض. */
    if (["إدارة الطلاب", "إدارة المعلمين", "الاشتراكات"].indexOf(base) === -1) return;
    var want = titleFor(spec);
    /* العنوان مش دايمًا جوه .route-content — بنلف على كل العناوين الظاهرة
       اللي بتبدأ باسم التاب */
    var hs = document.querySelectorAll("h2,h3");
    for (var i = 0; i < hs.length; i++) {
      if (!shown(hs[i])) continue;
      var t = (hs[i].textContent || "").trim();
      if (!t || t === want) continue;
      if (hs[i].id === "nur-acad-h") continue;
      if (t.indexOf(base) !== 0 && t.indexOf(String(spec.title || "")) !== 0) continue;
      hs[i].textContent = want;
      hs[i].setAttribute("data-keep-latin", "1");
      /* بعد ما التطبيق نفسه بقى عنده نفس العنوان، عنواننا الزايد بيتشال —
         كان بيظهر مرتين لما الـReact يرسم بعد ما إحنا أضفنا عنواننا. */
      var mine = document.querySelector("#nur-acad-h");
      if (mine && mine !== hs[i] && mine.parentNode) mine.parentNode.removeChild(mine);
      return;
    }
  }

  function dedupeHead(card, spec) {
    var mine = document.querySelector("#nur-acad-h");
    if (!mine || !mine.parentNode) return;
    var want = (spec.title || "").trim();
    if (!want) return;
    /* أي عنصر ظاهر في الصفحة شايل نفس العنوان (مش بس h2/h3) معناها التطبيق
       بيرسم العنوان بنفسه — فعنواننا الزايد يتشال. */
    var nodes = document.querySelectorAll(".route-content h1,.route-content h2,.route-content h3,.route-content h4,.route-content div,.route-content span,.route-content p");
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n === mine || mine.contains(n)) continue;
      if (n.children.length) continue;
      if (!shown(n)) continue;
      if ((n.textContent || "").trim() === want) { mine.parentNode.removeChild(mine); return; }
    }
  }
  /* كارت «لا يوجد … بعد» الفاضي بيتشال لما يكون فيه جدول */
  function hideEmptyCards() {
    var rc = document.querySelector(".route-content");
    if (!rc) return;
    var hasTable = [].slice.call(rc.querySelectorAll("table")).some(shown);
    if (!hasTable) return;
    var nodes = rc.querySelectorAll("div");
    for (var i = 0; i < nodes.length; i++) {
      var e = nodes[i];
      if (!shown(e)) continue;
      if (e.querySelector("table")) continue;
      var t = (e.textContent || "").trim();
      if (/^لا يوجد[^\n]{0,40}بعد$/.test(t) || /^لا توجد[^\n]{0,40}بعد$/.test(t)) {
        e.style.setProperty("display", "none", "important");
      }
    }
  }

  function run() {
    /* الموديول ده لتابات /noor و/academies بس — كان بينط على الرئيسية
       (فيها تاب «الطلاب») ويسمّي كروتها «إدارة الطلاب» ويحط جدول زيادة */
    var hh = location.hash || "";
    if (hh.indexOf("#/noor") !== 0 && hh.indexOf("#/academies") !== 0) {
      var stale = document.querySelectorAll("#nur-acad-wrap");
      for (var si = 0; si < stale.length; si++) if (stale[si].parentNode) stale[si].parentNode.removeChild(stale[si]);
      return;
    }
    pruneEmptyRows();
    var tab = selTab();
    /* جدول التاب اللي سبناه يفضل في الصفحة بعد ما نغيّر التاب (كان جدول
       «تسجيل الحصص» الفاضي بيقعد فوق تاب الرواتب) — نشيل أي واحد مش بتاع
       التاب النشط، ونسيب واحد بس لو اتبنى مرتين. */
    var wraps = document.querySelectorAll("#nur-acad-wrap");
    var kept = false;
    for (var wi = 0; wi < wraps.length; wi++) {
      var wt = wraps[wi].getAttribute("data-tab");
      /* لو التاب لسه مش معروف (الـReact بيعيد الرسم) منلمسش حاجة */
      var drop = !!tab && (wt !== tab || kept);
      if (drop) { if (wraps[wi].parentNode) wraps[wi].parentNode.removeChild(wraps[wi]); }
      else if (wt === tab) kept = true;
    }
    var spec = SPEC[tab];
    if (!spec) return;
    style();
    /* /noor: تاب الاشتراكات عنده ٦ أعمدة (القديم)، /academies ٧ */
    var onAcad = (location.hash || "").indexOf("#/academies") === 0;
    if (tab === "الاشتراكات" && !onAcad) spec = SPEC["اشتراكات-٦"];
    if (!onAcad) {
      if (tab === "الطلاب") spec = Object.assign({}, spec, { title: "إدارة الطلاب" });
      if (tab === "المعلمون") spec = Object.assign({}, spec, { title: "إدارة المعلمين" });
    }
    var card = cardFor();
    if (!card) return;
    /* لو التطبيق نفسه بيرسم جدول بنفس عدد الأعمدة في الصفحة، منضيفش جدول تاني */
    var natives = document.querySelectorAll(".route-content table:not(#nur-acad-tbl)");
    for (var k = 0; k < natives.length; k++) {
      /* جدول التطبيق فيه صفوف حقيقية؟ يبقى هو جدول التاب مهما كان مخفي —
         كنا بنبني جدولنا الفاضي ونخفي الأصلي فيطلع «يتم التحميل...» وصف فاضي. */
      var rr = natives[k].querySelectorAll("tbody tr"), real = 0;
      for (var rz = 0; rz < rr.length; rz++) { if ((rr[rz].textContent || "").trim().length > 3) { real++; break; } }
      if (real > 0) {
        var w0 = document.querySelectorAll("#nur-acad-wrap");
        for (var q0b = 0; q0b < w0.length; q0b++) if (w0[q0b].parentNode) w0[q0b].parentNode.removeChild(w0[q0b]);
        var nd = natives[k], hops = 0;
        while (nd && nd !== document.body && hops++ < 6) {
          if (nd.style && nd.style.display === "none") { nd.style.removeProperty("display"); }
          nd = nd.parentElement;
        }
        ensureHead(card, spec);
        return;
      }
      if (!shown(natives[k])) continue;
      /* جدولنا إحنا اللي بدّل جدول التطبيق (.st-scroll/.tt-scroll/…): ممكن
         يكون فيه عمود زيادة علينا (زي «الحالة») — لسه بيغطي التاب، فمش
         نضيف جدول تاني فاضي تحته. */
      var mineT = natives[k].closest ? natives[k].closest(".st-scroll,.tt-scroll,.lt-scroll,.ac-scroll") : null;
      var nth = natives[k].querySelectorAll("thead th").length;
      if (nth === spec.cols.length || (mineT && nth >= spec.cols.length)) {
        var cur0 = document.querySelectorAll("#nur-acad-wrap");
        for (var q0 = 0; q0 < cur0.length; q0++) if (cur0[q0].parentNode) cur0[q0].parentNode.removeChild(cur0[q0]);
        ensureHead(card, spec);
        fillEmpty(natives[k], spec);
        return;
      }
    }
    /* التطبيق بيرسم جدول التاب بنفسه (class w-full) — يبقى هو المرجع، ومنبنبيش
       جدول موازي. الفحص بالوجود مش بالصفوف، لأن الصفوف بتتبدّل لحظيًا وقت الرسم. */
    if (document.querySelector(".route-content table.w-full")) return;
    ensureHead(card, spec);
    retitle(spec);
    dedupeHead(card, spec);
    hideEmptyCards();
    var cur = card.querySelector("#nur-acad-wrap");
    if (cur && cur.getAttribute("data-tab") === tab) return;
    if (cur) cur.parentNode.removeChild(cur);
    var box = build(spec);
    box.setAttribute("data-tab", tab);
    card.appendChild(box);
    /* التطبيق بيرسم جدوله بعد ما إحنا بنينا بتاعنا (الداتا بتوصل متأخرة):
       بنعيد الفحص كام مرة، وأول ما يظهر جدول حقيقي بنشيل بتاعنا.
       من غير ده كانت بتظهر ٣ جداول ورا بعض (١٤ عمود ← ١٣ ← ٤ مضغوط) = ثواني رسم. */
    (function recheck() {
      var ts = document.querySelectorAll(".route-content table:not(#nur-acad-tbl)"), hit = false;
      for (var i = 0; i < ts.length && !hit; i++) {
        var rr = ts[i].querySelectorAll("tbody tr");
        for (var j = 0; j < rr.length; j++) { if ((rr[j].textContent || "").trim().length > 3) { hit = true; break; } }
      }
      if (hit) {
        var w = document.querySelectorAll("#nur-acad-wrap");
        for (var q = 0; q < w.length; q++) if (w[q].parentNode) w[q].parentNode.removeChild(w[q]);
        return;
      }
      if ((recheck.n = (recheck.n || 0) + 1) < 8) setTimeout(recheck, 400);
    })();
    if (!shown(box)) {
      var rc0 = document.querySelector(".route-content");
      if (rc0 && card !== rc0) { rc0.appendChild(box); }
    }
  }

  var pending = null;
  function schedule() { if (pending) return; pending = setTimeout(function () { pending = null; try { run(); } catch (e) { } }, 250); }
  function boot() {
    run();
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    document.addEventListener("click", schedule, true);
    if (window.__nurTick) window.__nurTick(schedule, 1200, ["#/academies", "#/noor"]); else setInterval(schedule, 1200);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
