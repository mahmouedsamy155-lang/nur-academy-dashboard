/* book-sections.js — «كتاب الأكاديمية» جوه تاب الكتاب، مطابق للقديم بالحرف.
   المواد ١١ ثابتة، والبيانات في جدولين: bookSections {id,subjectId,title}
   و bookLessons {id,subjectId,sectionId,title,content}. المكتبة الحالية
   (nur-book) مش بتتلمس. */
(function () {
  "use strict";
  if (window.__nurBookSections) return;
  window.__nurBookSections = true;

  var SUBJECTS = [
    { id: "aqeedah", name: "العقيدة" },
    { id: "fiqh", name: "الفقه" },
    { id: "hadith", name: "الحديث" },
    { id: "seerah", name: "السيرة" },
    { id: "stories", name: "القصص الإسلامية" },
    { id: "shamail", name: "شمائل النبي ﷺ" },
    { id: "adab", name: "الآداب" },
    { id: "adhkar", name: "الأذكار" },
    { id: "akhlaq", name: "الأخلاق والسلوك" },
    { id: "tafsir", name: "التفسير" },
    { id: "tajweed", name: "التجويد" }
  ];
  var VIEW_KEY = "nur-book-view";
  var st = {
    view: "own", screen: { type: "subjects" }, sections: [], lessons: [],
    dialog: null, loaded: false
  };

  var CSS = [
    "body.nur-bk-own main > *:not(.nur-bk-wrap){display:none!important}",
    ".nur-bk-wrap{padding:10px 4px 96px;font-family:inherit}",
    ".nur-bk-sw{display:flex;gap:8px;margin:0 0 12px}",
    ".nur-bk-sw button{flex:1;height:38px;border-radius:11px;border:1px solid #e6dcc4;background:#fff;color:#6b5f47;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer}",
    ".nur-bk-sw button.on{background:#c9a227;border-color:#c9a227;color:#fff}",
    ".nur-bk-h{display:flex;align-items:center;gap:8px;margin:6px 0 10px}",
    ".nur-bk-h h3{margin:0;font-size:16px;font-weight:800;color:#2b2419;flex:1}",
    ".nur-bk-back{width:32px;height:32px;border-radius:9px;border:1px solid #e6dcc4;background:#fff;color:#6b5f47;font-size:15px;font-weight:800;cursor:pointer}",
    ".nur-bk-acts{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}",
    ".nur-bk-p{height:34px;padding:0 14px;border-radius:10px;border:1px solid #c9a227;background:#c9a227;color:#fff;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer}",
    ".nur-bk-g{height:34px;padding:0 14px;border-radius:10px;border:1px solid #e6dcc4;background:#fff;color:#6b5f47;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer}",
    ".nur-bk-lbl{font-size:12.5px;font-weight:800;color:#8b8271;margin:12px 0 6px}",
    ".nur-bk-card{background:#fff;border:1px solid #eee3c9;border-radius:14px;margin-bottom:9px}",
    ".nur-bk-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px;cursor:pointer;font-size:14px;font-weight:800;color:#2b2419}",
    ".nur-bk-row small{font-weight:700;color:#8b8271;font-size:11.5px}",
    ".nur-bk-pen{width:30px;height:30px;border-radius:8px;border:1px solid #eee3c9;background:#faf6ea;color:#8a6d1f;font-size:13px;cursor:pointer;flex:none}",
    ".nur-bk-empty{padding:16px;color:#8b8271;font-size:12.5px;text-align:center}",
    ".nur-bk-body{padding:0 14px 16px;font-size:13.5px;line-height:1.95;color:#3a332a;white-space:pre-wrap}",
    ".nur-bk-ov{position:fixed;inset:0;background:rgba(30,24,12,.45);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px}",
    ".nur-bk-pan{background:#fff;border-radius:16px;max-width:430px;width:100%;max-height:88vh;overflow:auto;padding:16px;font-family:inherit}",
    ".nur-bk-pan h4{margin:0 0 10px;font-size:15px;font-weight:800;color:#2b2419}",
    ".nur-bk-pan input[type=text]{width:100%;height:40px;border:1px solid #e6dcc4;border-radius:10px;padding:0 10px;font-family:inherit;font-size:13.5px;margin-bottom:10px}",
    ".nur-bk-pan textarea{width:100%;min-height:180px;border:1px solid #e6dcc4;border-radius:10px;padding:10px;font-family:inherit;font-size:13.5px;line-height:1.9}",
    ".nur-bk-pan .row{display:flex;gap:8px;margin-top:12px}",
    ".nur-bk-pan .row button{flex:1;height:40px;border-radius:11px;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer}",
    ".nur-bk-ok{background:#c9a227;border:1px solid #c9a227;color:#fff}",
    ".nur-bk-no{background:#fff;border:1px solid #e6dcc4;color:#6b5f47}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-bk-css")) return;
    var s = document.createElement("style"); s.id = "nur-bk-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function uid(p) { return p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function db() { return window.__nurDB(); }
  function allRows() {
    return db().then(function (d) {
      return new Promise(function (res) {
        try {
          var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
          q.onsuccess = function () { res(q.result || []); };
          q.onerror = function () { res([]); };
        } catch (e) { res([]); }
      });
    }).catch(function () { return []; });
  }
  function putRow(table, value) {
    return db().then(function (d) {
      return new Promise(function (res) {
        try {
          var tx = d.transaction("rows", "readwrite");
          tx.objectStore("rows").put({ key: table + ":" + value.id, table: table, value: value });
          tx.oncomplete = function () { res(true); };
          tx.onerror = function () { res(false); };
        } catch (e) { res(false); }
      });
    }).catch(function () { return false; });
  }

  function refresh() {
    return allRows().then(function (rows) {
      var secs = [], les = [];
      rows.forEach(function (r) {
        if (!r || !r.value) return;
        if (r.table === "bookSections") secs.push(r.value);
        else if (r.table === "bookLessons") les.push(r.value);
      });
      st.sections = secs;
      st.lessons = les;
      st.loaded = true;
      render();
    });
  }

  function secsOf(subjectId) {
    return st.sections.filter(function (s) { return String(s.subjectId) === String(subjectId); });
  }
  function lesOf(subjectId, sectionId) {
    return st.lessons.filter(function (l) {
      return String(l.subjectId) === String(subjectId) && String(l.sectionId || "") === String(sectionId || "");
    });
  }
  function subjName(id) {
    for (var i = 0; i < SUBJECTS.length; i++) if (SUBJECTS[i].id === id) return SUBJECTS[i].name;
    return id;
  }

  var lastHtml = null;
  function render() {
    var wrap = document.querySelector(".nur-bk-wrap");
    if (!wrap) return;
    var host = wrap.querySelector(".nur-bk-host");
    if (!host) return;
    if (st.view === "lib") { document.body.classList.remove("nur-bk-own"); if (host.firstChild) host.innerHTML = ""; return; }
    document.body.classList.add("nur-bk-own");

    var out = [];
    var sc = st.screen;

    if (sc.type === "subjects") {
      out.push("<div class='nur-bk-h'><h3>كتاب الأكاديمية</h3></div>");
      SUBJECTS.forEach(function (s) {
        var n = lesOf(s.id, "").length;
        secsOf(s.id).forEach(function (sec) { n += lesOf(s.id, sec.id).length; });
        out.push("<div class='nur-bk-card'><div class='nur-bk-row' data-open-sub='" + esc(s.id) + "'><span>" + esc(s.name) + "</span><small>" + n + " درس</small></div></div>");
      });
    } else if (sc.type === "subject") {
      out.push("<div class='nur-bk-h'><button class='nur-bk-back' data-home='1'>›</button><h3>" + esc(subjName(sc.subjectId)) + "</h3></div>");
      out.push("<div class='nur-bk-acts'><button class='nur-bk-p' data-add-sec='1'>إضافة قسم</button><button class='nur-bk-g' data-add-les='1'>إضافة درس</button></div>");
      out.push("<div class='nur-bk-lbl'>الأقسام</div>");
      var secs = secsOf(sc.subjectId);
      if (!secs.length) out.push("<div class='nur-bk-card'><div class='nur-bk-empty'>لا توجد أقسام بعد</div></div>");
      secs.forEach(function (sec) {
        out.push("<div class='nur-bk-card'><div class='nur-bk-row' data-open-sec='" + esc(sec.id) + "'><span>" + esc(sec.title || "قسم بدون عنوان") + "</span>" +
          "<button class='nur-bk-pen' data-ren-sec='" + esc(sec.id) + "'>✎</button></div></div>");
      });
      out.push("<div class='nur-bk-lbl'>الدروس</div>");
      var own = lesOf(sc.subjectId, "");
      if (!own.length) out.push("<div class='nur-bk-card'><div class='nur-bk-empty'>لا توجد دروس بعد</div></div>");
      own.forEach(function (l) {
        out.push("<div class='nur-bk-card'><div class='nur-bk-row' data-open-les='" + esc(l.id) + "'><span>" + esc(l.title || "درس بدون عنوان") + "</span><small>" + (l.content ? "" : "فاضي") + "</small></div></div>");
      });
    } else if (sc.type === "section") {
      out.push("<div class='nur-bk-h'><button class='nur-bk-back' data-back-sub='1'>›</button><h3>" + esc(sc.sectionTitle || "قسم") + "</h3></div>");
      out.push("<div class='nur-bk-acts'><button class='nur-bk-p' data-add-les='1'>إضافة درس</button></div>");
      var list = lesOf(sc.subjectId, sc.sectionId);
      if (!list.length) out.push("<div class='nur-bk-card'><div class='nur-bk-empty'>لا توجد دروس بعد</div></div>");
      list.forEach(function (l) {
        out.push("<div class='nur-bk-card'><div class='nur-bk-row' data-open-les='" + esc(l.id) + "'><span>" + esc(l.title || "درس بدون عنوان") + "</span><small>" + (l.content ? "" : "فاضي") + "</small></div></div>");
      });
    } else if (sc.type === "lesson") {
      var les = st.lessons.filter(function (x) { return String(x.id) === String(sc.lessonId); })[0];
      out.push("<div class='nur-bk-h'><button class='nur-bk-back' data-back-from-les='1'>›</button><h3>" + esc(les ? les.title : "") + "</h3></div>");
      if (les) {
        out.push("<div class='nur-bk-acts'><button class='nur-bk-g' data-edit-les='" + esc(les.id) + "'>تعديل الدرس</button></div>");
        out.push("<div class='nur-bk-card'><div class='nur-bk-body'>" + (les.content ? esc(les.content) : "<span style='color:#8b8271'>الدرس فاضي.</span>") + "</div></div>");
      }
    }

    var html = out.join("");
    if (html === lastHtml && host.firstChild) return;
    lastHtml = html;
    host.innerHTML = html;
    bind(host);
  }

  function openLessonDialog(mode, opts) {
    st.dialog = { mode: mode, id: opts.id || "", title: opts.title || "", content: opts.content || "", subjectId: opts.subjectId, sectionId: opts.sectionId || "" };
    var ov = document.createElement("div");
    ov.className = "nur-bk-ov";
    ov.innerHTML = "<div class='nur-bk-pan'><h4>" + (mode === "edit" ? "تعديل الدرس" : "درس جديد") + "</h4>" +
      "<input type='text' class='nur-bk-t' placeholder='عنوان الدرس' value='" + esc(opts.title || "") + "'>" +
      "<textarea class='nur-bk-c' placeholder='شرح الدرس ومحتواه'>" + esc(opts.content || "") + "</textarea>" +
      "<div class='row'><button class='nur-bk-no' data-pick-txt='1'>إدخال محتوى محفوظ</button></div>" +
      "<div class='row'><button class='nur-bk-ok' data-save='1'>حفظ</button><button class='nur-bk-no' data-cancel='1'>إلغاء</button></div>" +
      "<input type='file' accept='.txt,text/plain' style='display:none' data-txt='1'></div>";
    document.body.appendChild(ov);
    var t = ov.querySelector(".nur-bk-t"), c = ov.querySelector(".nur-bk-c"), f = ov.querySelector("[data-txt]");
    t.focus();
    ov.querySelector("[data-pick-txt]").onclick = function () { f.click(); };
    f.onchange = function () {
      var file = f.files && f.files[0]; if (!file) return;
      var fr = new FileReader();
      fr.onload = function () { c.value = String(fr.result || ""); };
      fr.readAsText(file);
    };
    ov.querySelector("[data-cancel]").onclick = function () { ov.remove(); st.dialog = null; };
    ov.querySelector("[data-save]").onclick = function () {
      var title = (t.value || "").trim();
      if (!title) { t.focus(); return; }
      var row = {
        id: opts.id || uid("bl"),
        subjectId: opts.subjectId,
        sectionId: opts.sectionId || "",
        title: title,
        content: c.value || ""
      };
      putRow("bookLessons", row).then(function () { ov.remove(); st.dialog = null; refresh(); });
    };
  }

  function renameSection(id) {
    var sec = st.sections.filter(function (s) { return String(s.id) === String(id); })[0];
    if (!sec) return;
    window.__nurPrompt({
      title: "اسم القسم", kind: "text", value: sec.title || "", okText: "حفظ",
      validate: function (v) {
        var n = String(v || "").trim();
        if (!n) return "اكتب اسم القسم";
        var dup = st.sections.some(function (s) {
          return String(s.id) !== String(id) && String(s.title || "").trim() === n;
        });
        return dup ? "فيه قسم بالاسم ده بالفعل" : "";
      }
    }).then(function (name) {
      if (name == null) return;
      sec.title = String(name).trim();
      putRow("bookSections", sec).then(refresh);
    });
  }

  function bind(host) {
    host.querySelectorAll("[data-open-sub]").forEach(function (el) {
      el.onclick = function () { st.screen = { type: "subject", subjectId: el.getAttribute("data-open-sub") }; render(); };
    });
    host.querySelectorAll("[data-home]").forEach(function (el) {
      el.onclick = function () { st.screen = { type: "subjects" }; render(); };
    });
    host.querySelectorAll("[data-open-sec]").forEach(function (el) {
      el.onclick = function (e) {
        if (e.target.closest("[data-ren-sec]")) return;
        var id = el.getAttribute("data-open-sec");
        var sec = st.sections.filter(function (s) { return String(s.id) === String(id); })[0];
        st.screen = { type: "section", subjectId: st.screen.subjectId, sectionId: id, sectionTitle: sec ? sec.title : "" };
        render();
      };
    });
    host.querySelectorAll("[data-ren-sec]").forEach(function (el) {
      el.onclick = function (e) { e.stopPropagation(); renameSection(el.getAttribute("data-ren-sec")); };
    });
    host.querySelectorAll("[data-back-sub]").forEach(function (el) {
      el.onclick = function () { st.screen = { type: "subject", subjectId: st.screen.subjectId }; render(); };
    });
    host.querySelectorAll("[data-add-sec]").forEach(function (el) {
      el.onclick = function () {
        window.__nurPrompt({
          title: "اسم القسم الجديد", kind: "text", okText: "إضافة",
          validate: function (v) {
            var n = String(v || "").trim();
            if (!n) return "اكتب اسم القسم";
            var dup = st.sections.some(function (s) { return String(s.title || "").trim() === n; });
            return dup ? "فيه قسم بالاسم ده بالفعل" : "";
          }
        }).then(function (name) {
          if (name == null) return;
          putRow("bookSections", { id: uid("bs"), subjectId: st.screen.subjectId, title: String(name).trim() }).then(refresh);
        });
      };
    });
    host.querySelectorAll("[data-add-les]").forEach(function (el) {
      el.onclick = function () {
        openLessonDialog("new", {
          subjectId: st.screen.subjectId,
          sectionId: st.screen.type === "section" ? st.screen.sectionId : ""
        });
      };
    });
    host.querySelectorAll("[data-open-les]").forEach(function (el) {
      el.onclick = function () {
        st.screen = { type: "lesson", subjectId: st.screen.subjectId, sectionId: st.screen.sectionId || "", lessonId: el.getAttribute("data-open-les"), from: st.screen.type };
        render();
      };
    });
    host.querySelectorAll("[data-back-from-les]").forEach(function (el) {
      el.onclick = function () {
        var from = st.screen.from;
        if (from === "section") st.screen = { type: "section", subjectId: st.screen.subjectId, sectionId: st.screen.sectionId, sectionTitle: "" };
        else st.screen = { type: "subject", subjectId: st.screen.subjectId };
        render();
      };
    });
    host.querySelectorAll("[data-edit-les]").forEach(function (el) {
      el.onclick = function () {
        var id = el.getAttribute("data-edit-les");
        var les = st.lessons.filter(function (x) { return String(x.id) === String(id); })[0];
        if (!les) return;
        openLessonDialog("edit", { id: les.id, title: les.title, content: les.content, subjectId: les.subjectId, sectionId: les.sectionId });
      };
    });
  }

  function isBookRoute() { return /#\/tools\/book/.test(location.hash || ""); }

  function mount() {
    if (!isBookRoute()) {
      document.body.classList.remove("nur-bk-own");
      var old = document.querySelector(".nur-bk-wrap");
      if (old) old.remove();
      return;
    }
    var main = document.querySelector("main");
    if (!main) return;
    var wrap = main.querySelector(".nur-bk-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "nur-bk-wrap";
      wrap.innerHTML = "<div class='nur-bk-sw'><button data-v='own'>كتاب الأكاديمية</button><button data-v='lib'>المكتبة</button></div><div class='nur-bk-host'></div>";
      main.insertBefore(wrap, main.firstChild);
      wrap.querySelectorAll("[data-v]").forEach(function (b) {
        b.onclick = function () {
          st.view = b.getAttribute("data-v");
          try { localStorage.setItem(VIEW_KEY, st.view); } catch (e) { }
          syncSwitch(); render();
        };
      });
    }
    syncSwitch();
    render();
    if (!st.loaded) refresh();
  }
  function syncSwitch() {
    var wrap = document.querySelector(".nur-bk-wrap");
    if (!wrap) return;
    wrap.querySelectorAll("[data-v]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-v") === st.view);
    });
  }

  function boot() {
    css();
    try { st.view = localStorage.getItem(VIEW_KEY) === "lib" ? "lib" : "own"; } catch (e) { }
    var t = null;
    function soon() { if (t) return; t = setTimeout(function () { t = null; try { mount(); } catch (e) { } }, 300); }
    window.addEventListener("hashchange", function () { setTimeout(mount, 250); });
    try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
    mount();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
