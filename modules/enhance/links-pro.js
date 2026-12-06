/* ============================================================
   links-pro.js — قوالب رسائل واتساب + فتح واتساب مباشر
   يُحمَّل بسطر في index.html:
   <script src="./modules/enhance/links-pro.js" defer></script>
   بيضيف زر «رسائل واتساب»: قوالب جاهزة (إضافة/تعديل/حذف) + اختيار طالب
   + معاينة الرسالة بعد تعبئة الاسم + فتح واتساب مباشرة.
   القوالب بتتحفظ في المتصفح (localStorage) — مش بيعدّل بيانات التطبيق.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurWaPro) return;
  window.__nurWaPro = true;

  var KEY = "nur-wa-templates";
  var DB = "nur-dash", STORE = "rows";
  var el = {}, students = [], editingId = null;

  var DEFAULT = [
    { id: "t1", name: "تذكير بحصة", body: "السلام عليكم ورحمة الله\nنذكّركم بحصة {{اسم الطالب}} مع {{اسم المعلم}} اليوم الساعة {{الوقت}}.\nأكاديمية {{الأكاديمية}}" },
    { id: "t2", name: "غياب", body: "السلام عليكم\nابنتكم/ابنكم {{اسم الطالب}} لم يحضر حصة اليوم.\nنرجو التواصل لتحديد موعد البديل.\nأكاديمية {{الأكاديمية}}" },
    { id: "t3", name: "تسميع اليوم", body: "السلام عليكم\nتسميع {{اسم الطالب}} اليوم: {{الدرجة}}.\nجزاكم الله خيرًا." },
    { id: "t4", name: "تأخر في السداد", body: "السلام عليكم\nنودّ تذكيركم بمستحقات {{اسم الطالب}}.\nبرجاء التكرم بالسداد. أكاديمية {{الأكاديمية}}" }
  ];

  function onWaPage() {
    var h = location.hash || "";
    return h.indexOf("/tools/links") !== -1 || h === "" || h === "#/" || h.indexOf("/home") !== -1;
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return DEFAULT.slice();
      var a = JSON.parse(raw);
      return Array.isArray(a) && a.length ? a : DEFAULT.slice();
    } catch (e) { return DEFAULT.slice(); }
  }
  function save(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

  function openDb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB);
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function readStudents() {
    return openDb().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
        t.onsuccess = function () {
          var out = [];
          (t.result || []).forEach(function (row) {
            if (row && row.table === "students" && row.value) out.push(row.value);
          });
          res(out);
        };
        t.onerror = function () { rej(t.error); };
      });
    });
  }

  function phoneOf(s) {
    var p = s.phone || s.student_phone || s.mobile || s.whatsapp ||
      s.father_phone || s.parent_phone || s.guardian_phone || s.mother_phone || "";
    p = String(p).replace(/[^\d+]/g, "");
    if (/^01\d{9}$/.test(p)) p = "20" + p.slice(1);
    if (/^1\d{9}$/.test(p)) p = "20" + p;
    if (/^\+/.test(p)) p = p.slice(1);
    return p;
  }

  function fill(body, s) {
    var map = {
      "اسم الطالب": s.name || s.student_name || "الطالب",
      "اسم المعلم": s.teacher_name || "المعلم",
      "الأكاديمية": s.academy_name || s.academy || "الأكاديمية",
      "الوقت": s.time || "",
      "التاريخ": s.date || "",
      "الدرجة": s.score || "",
      "عدد الحصص": s.lessons_count || ""
    };
    return String(body).replace(/\{\{([^}]+)\}\}/g, function (m, k) {
      var key = String(k).trim();
      return map[key] != null && map[key] !== "" ? map[key] : "";
    }).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
  }

  var CSS = [
    ".wa-fab{position:fixed;bottom:78px;inset-inline-start:16px;z-index:66;display:none;align-items:center;gap:6px;padding:10px 16px;border-radius:999px;background:#25a35a;color:#fff;border:0;font-family:Cairo,system-ui,sans-serif;font-size:13px;box-shadow:0 10px 26px -10px rgba(0,0,0,.5);cursor:pointer}",
    ".wa-fab.on{display:inline-flex}",
    ".wa-wrap{position:fixed;inset:0;z-index:70;display:none;align-items:flex-start;justify-content:center;background:rgba(20,26,21,.45);padding:18px;overflow:auto;direction:rtl}",
    ".wa-wrap.on{display:flex}",
    ".wa-card{background:#fff;border-radius:16px;padding:16px;width:min(640px,96vw);font-family:Cairo,system-ui,sans-serif;box-shadow:0 20px 60px -20px rgba(0,0,0,.45)}",
    ".wa-card h3{margin:0 0 10px;font-size:17px;color:#2a221a}",
    ".wa-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}",
    ".wa-row select,.wa-row input,.wa-row textarea{flex:1;min-width:150px;padding:8px 10px;border:1px solid #e5ddce;border-radius:10px;font-family:Cairo,system-ui;font-size:13px;background:#fdfaf4}",
    ".wa-row textarea{min-height:96px;resize:vertical}",
    ".wa-tpl{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid #e5ddce;border-radius:10px;margin-bottom:6px;background:#fdfaf4}",
    ".wa-tpl b{font-size:13px;color:#2a221a;font-weight:600}",
    ".wa-tpl .wa-mini{display:flex;gap:6px}",
    ".wa-btn{padding:8px 14px;border-radius:10px;border:1px solid #e5ddce;background:#fff;font-family:Cairo,system-ui;font-size:13px;cursor:pointer}",
    ".wa-btn.green{background:#25a35a;border-color:#25a35a;color:#fff}",
    ".wa-btn.gold{background:#bc9041;border-color:#bc9041;color:#fff}",
    ".wa-btn.sm{padding:4px 10px;font-size:12px}",
    ".wa-prev{white-space:pre-wrap;background:#f6f3ea;border:1px dashed #e5ddce;border-radius:10px;padding:10px;font-size:13px;color:#2a221a;margin-bottom:10px;min-height:60px}",
    ".wa-hint{font-size:11px;color:#736757;margin-bottom:10px}",
    ".wa-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:6px}"
  ].join("");

  function h(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }

  function build() {
    var st = h("style"); st.textContent = CSS; document.head.appendChild(st);
    var alignedStyle = document.createElement("style"); alignedStyle.textContent = "\n.wa-fab{position:static;inset:auto;min-height:44px;margin:0 0 12px;padding:10px 16px;gap:8px;background:var(--primary,#c9a227);color:var(--primary-foreground,#2a2415);border:1px solid var(--border,#e3ce92);box-shadow:0 4px 12px #57441912;font:600 14px var(--font-sans,Tajawal,sans-serif)}\n.wa-fab svg{width:18px;height:18px;flex-shrink:0}\n.wa-wrap{box-sizing:border-box;padding:16px 12px 90px;overscroll-behavior:contain;background:#17140f66}\n.wa-card{box-sizing:border-box;max-width:100%;min-width:0;background:var(--card,#fff);color:var(--foreground,#2a2415);border:1px solid var(--border,#e3ce92);border-radius:var(--radius,1rem);font-family:var(--font-sans,Tajawal,sans-serif);overflow-x:auto;box-shadow:0 20px 60px #342b1926}\n.wa-card h3{font-family:inherit;font-weight:700}\n.wa-card button,.wa-card input,.wa-card select,.wa-card textarea{box-sizing:border-box;min-height:44px;max-width:100%;font:inherit;border-color:var(--border,#e3ce92);color:var(--foreground,#2a2415);background:var(--card,#fff);border-radius:12px}\n.wa-card button{cursor:pointer;touch-action:manipulation}\n.wa-card .gold,.wa-card .green{background:var(--primary,#c9a227);color:var(--primary-foreground,#2a2415);border-color:var(--border,#e3ce92)}\n.wa-card button:focus-visible,.wa-fab:focus-visible,.wa-card input:focus-visible,.wa-card select:focus-visible,.wa-card textarea:focus-visible{outline:3px solid var(--primary,#c9a227);outline-offset:2px}\n.wa-card .wa-hint,.wa-card .wa-sub{color:var(--foreground,#51452f);line-height:1.7}\n.wa-card button,.wa-fab{transition:transform 120ms ease,box-shadow 150ms ease,background-color 150ms ease}\n.wa-card button:active,.wa-fab:active{transform:scale(.97)}\n.wa-wrap.on .wa-card{animation:module-in 160ms ease-out}\n@keyframes module-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}\n@media(prefers-reduced-motion:reduce){.wa-wrap.on .wa-card{animation:none}.wa-card button,.wa-fab{transition:none}.wa-card button:active,.wa-fab:active{transform:none}}\n@media(max-width:480px){.wa-grid{grid-template-columns:1fr}.wa-filters{align-items:stretch}.wa-f{flex:1 1 130px;min-width:0}.wa-row{flex-direction:column}.wa-row select,.wa-row input,.wa-row textarea{width:100%;min-width:0}.wa-actions{flex-wrap:wrap}.wa-opt b{font-size:20px}.wa-card .wa-sub{font-size:13px}}\n"; document.head.appendChild(alignedStyle);

    var fab = h("button", "wa-fab", "رسائل واتساب");
    fab.type = "button";
    fab.addEventListener("click", open);
    document.body.appendChild(fab);
    el.fab = fab; var icon=document.createElementNS("http://www.w3.org/2000/svg","svg");icon.setAttribute("viewBox","0 0 24 24");icon.setAttribute("fill","none");icon.setAttribute("stroke","currentColor");icon.setAttribute("stroke-width","1.8");icon.setAttribute("stroke-linecap","round");icon.setAttribute("stroke-linejoin","round");icon.setAttribute("aria-hidden","true");var path=document.createElementNS("http://www.w3.org/2000/svg","path");path.setAttribute("d","M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z");icon.appendChild(path);fab.prepend(icon);
    var wrap = h("div", "wa-wrap");
    wrap.addEventListener("click", function (e) { if (e.target === wrap) wrap.classList.remove("on"); });
    document.body.appendChild(wrap);
    el.wrap = wrap;
    setInterval(function () { el.fab.classList.toggle("on", onWaPage()); var host=document.querySelector("main"); if(host && el.fab.classList.contains("on") && el.fab.parentElement!==host) host.prepend(el.fab); }, 900);

    window.addEventListener("hashchange", function () { if (el.wrap) el.wrap.classList.remove("on"); });
  }

  function open() {
    el.wrap.innerHTML = "";
    var card = h("div", "wa-card");
    card.appendChild(h("h3", null, "رسائل واتساب"));
    card.appendChild(h("div", "wa-hint", "اكتب القالب مرة واحدة واستخدم {{اسم الطالب}} و{{اسم المعلم}} و{{الأكاديمية}} — هيتعبّوا لوحدهم."));

    var tplBox = h("div");
    card.appendChild(tplBox);
    renderTemplates(tplBox, card);

    el.wrap.appendChild(card);
    el.wrap.classList.add("on");

    readStudents().then(function (list) {
      students = list;
      renderSend(card);
    }).catch(function () { renderSend(card); });
  }

  function renderTemplates(box, card) {
    box.innerHTML = "";
    var list = load();
    list.forEach(function (t) {
      var row = h("div", "wa-tpl");
      row.appendChild(h("b", null, t.name));
      var mini = h("div", "wa-mini");
      var ed = h("button", "wa-btn sm", "تعديل");
      ed.type = "button";
      ed.addEventListener("click", function () { editForm(box, card, t); });
      var del = h("button", "wa-btn sm", "حذف");
      del.type = "button";
      del.addEventListener("click", function () {
        save(load().filter(function (x) { return x.id !== t.id; }));
        renderTemplates(box, card);
        toast("تم حذف القالب");
      });
      mini.appendChild(ed); mini.appendChild(del);
      row.appendChild(mini);
      box.appendChild(row);
    });
    var add = h("button", "wa-btn gold", "قالب جديد");
    add.type = "button";
    add.addEventListener("click", function () { editForm(box, card, null); });
    box.appendChild(add);
  }

  function editForm(box, card, t) {
    box.innerHTML = "";
    var name = h("input");
    name.placeholder = "اسم القالب";
    name.value = t ? t.name : "";
    var body = h("textarea");
    body.placeholder = "نص الرسالة";
    body.value = t ? t.body : "";
    var r1 = h("div", "wa-row"); r1.appendChild(name);
    var r2 = h("div", "wa-row"); r2.appendChild(body);
    box.appendChild(r1); box.appendChild(r2);
    var acts = h("div", "wa-actions");
    var cancel = h("button", "wa-btn", "إلغاء");
    cancel.type = "button";
    cancel.addEventListener("click", function () { renderTemplates(box, card); });
    var ok = h("button", "wa-btn green", "حفظ");
    ok.type = "button";
    ok.addEventListener("click", function () {
      var list = load();
      if (t) {
        list = list.map(function (x) { return x.id === t.id ? { id: t.id, name: name.value || x.name, body: body.value } : x; });
      } else {
        list.push({ id: "t" + Date.now(), name: name.value || "قالب", body: body.value });
      }
      save(list);
      renderTemplates(box, card);
      toast("تم حفظ القالب");
    });
    acts.appendChild(cancel); acts.appendChild(ok);
    box.appendChild(acts);
  }

  function renderSend(card) {
    var old = card.querySelector(".wa-send");
    if (old) old.remove();
    var box = h("div", "wa-send");
    box.appendChild(h("h3", null, "إرسال"));

    var selS = h("select");
    var opt0 = h("option", null, "اختار الطالب");
    opt0.value = "";
    selS.appendChild(opt0);
    students.forEach(function (s, i) {
      var o = h("option", null, (s.name || s.student_name || "طالب") + (phoneOf(s) ? "" : " (بدون رقم)"));
      o.value = String(i);
      selS.appendChild(o);
    });

    var selT = h("select");
    load().forEach(function (t) {
      var o = h("option", null, t.name);
      o.value = t.id;
      selT.appendChild(o);
    });

    var row = h("div", "wa-row");
    row.appendChild(selS); row.appendChild(selT);
    box.appendChild(row);

    var prev = h("div", "wa-prev", "—");
    box.appendChild(prev);

    function refresh() {
      var t = load().filter(function (x) { return x.id === selT.value; })[0];
      var s = students[Number(selS.value)] || {};
      prev.textContent = t ? fill(t.body, s) : "—";
    }
    selS.addEventListener("change", refresh);
    selT.addEventListener("change", refresh);
    refresh();

    var acts = h("div", "wa-actions");
    var send = h("button", "wa-btn green", "فتح واتساب");
    send.type = "button";
    send.addEventListener("click", function () {
      var s = students[Number(selS.value)];
      if (!s) { toast("اختار الطالب الأول"); return; }
      var p = phoneOf(s);
      if (!p) { toast("مفيش رقم لهذا الطالب"); return; }
      var t = load().filter(function (x) { return x.id === selT.value; })[0];
      var text = t ? fill(t.body, s) : "";
      window.open("https://wa.me/" + p + "?text=" + encodeURIComponent(text), "_blank");
    });
    var copy = h("button", "wa-btn", "نسخ الرسالة");
    copy.type = "button";
    copy.addEventListener("click", function () {
      var txt = prev.textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast("تم النسخ"); });
      else toast("النسخ غير متاح");
    });
    acts.appendChild(copy); acts.appendChild(send);
    box.appendChild(acts);
    card.appendChild(box);
  }

  function toast(msg) {
    var t = h("div", null, msg);
    t.style.cssText = "position:fixed;bottom:130px;inset-inline-start:16px;z-index:90;background:#243024;color:#fff;padding:8px 14px;border-radius:10px;font:13px Cairo,system-ui";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 1800);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
