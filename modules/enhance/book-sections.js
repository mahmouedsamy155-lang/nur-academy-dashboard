/* book-sections.js — عرض «كتاب الأكاديمية» جوه تاب الكتاب.
   القديم: مواد ← أقسام ← دروس بمحتواها. المكتبة الحالية تفضل زي ما هي،
   وفيه سويتش فوق بين الاتنين، والافتراضي كتاب الأكاديمية. */
(function () {
  "use strict";
  if (window.__nurBookSections) return;
  window.__nurBookSections = true;

  var SUBJ = {
    aqeedah: "العقيدة", fiqh: "الفقه", hadith: "الحديث", seerah: "السيرة",
    stories: "القصص الإسلامية", shamail: "شمائل النبي صلى الله عليه وسلم", adab: "الآداب",
    adhkar: "الأذكار", akhlaq: "الأخلاق والسلوك", tafsir: "التفسير", tajweed: "التجويد"
  };
  var VIEW_KEY = "nur-book-view";
  var state = { view: "own", subjects: [], openSub: "", openSec: "", openLesson: "", editing: null };

  var CSS = [
    "body.nur-bk-own main > *:not(.nur-bk-wrap){display:none!important}",
    ".nur-bk-wrap{padding:10px 4px 90px;font-family:inherit}",
    ".nur-bk-sw{display:flex;gap:8px;margin:0 0 12px}",
    ".nur-bk-sw button{flex:1;height:38px;border-radius:11px;border:1px solid #e6dcc4;background:#fff;color:#6b5f47;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer}",
    ".nur-bk-sw button.on{background:#c9a227;border-color:#c9a227;color:#fff}",
    ".nur-bk-card{background:#fff;border:1px solid #eee3c9;border-radius:14px;margin-bottom:10px;overflow:hidden}",
    ".nur-bk-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 12px;cursor:pointer;font-size:14px;font-weight:800;color:#2b2419}",
    ".nur-bk-row small{font-weight:700;color:#8b8271;font-size:11.5px}",
    ".nur-bk-sec{padding:9px 12px;border-top:1px dashed #efe6d2;cursor:pointer;font-size:13px;font-weight:700;color:#4a4133;display:flex;justify-content:space-between;gap:8px}",
    ".nur-bk-les{padding:8px 12px 8px 22px;border-top:1px solid #f6f0e0;font-size:12.5px;color:#5b5343;cursor:pointer}",
    ".nur-bk-les b{color:#2b2419;font-weight:800}",
    ".nur-bk-body{padding:10px 14px 14px;border-top:1px solid #f0e8d4;font-size:13px;line-height:1.9;color:#3a332a;white-space:pre-wrap}",
    ".nur-bk-empty{padding:14px;color:#8b8271;font-size:12.5px;text-align:center}",
    ".nur-bk-btn{height:32px;padding:0 12px;border-radius:9px;border:1px solid #e6dcc4;background:#faf6ea;color:#6b5a24;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer}",
    ".nur-bk-ta{width:100%;min-height:140px;border:1px solid #e6dcc4;border-radius:10px;padding:10px;font-family:inherit;font-size:13px;line-height:1.8;margin-top:8px}",
    ".nur-bk-in{width:100%;height:36px;border:1px solid #e6dcc4;border-radius:10px;padding:0 10px;font-family:inherit;font-size:13px;margin-top:8px}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-bk-css")) return;
    var s = document.createElement("style");
    s.id = "nur-bk-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function openDB() {
    return new Promise(function (res) {
      var r = indexedDB.open("nur-book", 1);
      r.onupgradeneeded = function () {
        var d = r.result;
        if (!d.objectStoreNames.contains("subjects")) d.createObjectStore("subjects", { keyPath: "id" });
        if (!d.objectStoreNames.contains("meta")) d.createObjectStore("meta", { keyPath: "key" });
      };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { res(null); };
    });
  }

  function load() {
    return openDB().then(function (d) {
      if (!d) return [];
      return new Promise(function (res) {
        try {
          var q = d.transaction("subjects", "readonly").objectStore("subjects").getAll();
          q.onsuccess = function () { res(q.result || []); };
          q.onerror = function () { res([]); };
        } catch (e) { res([]); }
      });
    });
  }

  function save(sub) {
    return openDB().then(function (d) {
      if (!d) return false;
      return new Promise(function (res) {
        try {
          var tx = d.transaction("subjects", "readwrite");
          tx.objectStore("subjects").put(sub);
          tx.oncomplete = function () { res(true); };
          tx.onerror = function () { res(false); };
        } catch (e) { res(false); }
      });
    });
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function subjOf(id) {
    for (var i = 0; i < state.subjects.length; i++) if (String(state.subjects[i].id) === String(id)) return state.subjects[i];
    return null;
  }

  function renderPanel() {
    var wrap = document.querySelector(".nur-bk-wrap");
    if (!wrap) return;
    var host = wrap.querySelector(".nur-bk-host");
    if (!host) return;
    var out = [];

    if (state.view === "lib") {
      document.body.classList.remove("nur-bk-own");
      host.innerHTML = "";
      return;
    }
    document.body.classList.add("nur-bk-own");

    if (!state.subjects.length) {
      out.push("<div class='nur-bk-card'><div class='nur-bk-empty'>مفيش أقسام لسه. الاستيراد بيجيبها من التطبيق القديم.</div></div>");
    }
    state.subjects.forEach(function (s) {
      var secs = Array.isArray(s.sections) ? s.sections : [];
      var lesCount = 0;
      secs.forEach(function (x) { lesCount += (x.lessons || []).length; });
      var openS = state.openSub === String(s.id);
      out.push("<div class='nur-bk-card'>");
      out.push("<div class='nur-bk-row' data-sub='" + esc(s.id) + "'><span>" + esc(SUBJ[s.id] || s.name || s.id) + "</span><small>" + lesCount + " درس · " + secs.length + " قسم</small></div>");
      if (openS) {
        secs.forEach(function (sec) {
          var openSec = state.openSec === String(s.id) + "|" + String(sec.id);
          out.push("<div class='nur-bk-sec' data-sub='" + esc(s.id) + "' data-sec='" + esc(sec.id) + "'><span>" + esc(sec.title || "قسم بدون عنوان") + "</span><small>" + (sec.lessons || []).length + " درس</small></div>");
          if (openSec) {
            (sec.lessons || []).forEach(function (l) {
              var key = String(s.id) + "|" + String(sec.id) + "|" + String(l.id);
              var isOpen = state.openLesson === key;
              out.push("<div class='nur-bk-les' data-les='" + esc(key) + "'><b>" + esc(l.title || "درس بدون عنوان") + "</b>" + (l.content ? "" : " <small>(فاضي)</small>") + "</div>");
              if (isOpen) {
                if (state.editing === key) {
                  out.push("<div class='nur-bk-body'><input class='nur-bk-in' data-edit-title='" + esc(key) + "' value='" + esc(l.title || "") + "'><textarea class='nur-bk-ta' data-edit-body='" + esc(key) + "'>" + esc(l.content || "") + "</textarea><div style='display:flex;gap:8px;margin-top:8px'><button class='nur-bk-btn' data-save='" + esc(key) + "'>حفظ</button><button class='nur-bk-btn' data-cancel='" + esc(key) + "'>إلغاء</button></div></div>");
                } else {
                  out.push("<div class='nur-bk-body'>" + (l.content ? esc(l.content) : "<span style='color:#8b8271'>الدرس فاضي زي ما هو في القديم.</span>") +
                    "<div style='margin-top:8px'><button class='nur-bk-btn' data-edit='" + esc(key) + "'>تعديل الدرس</button></div></div>");
                }
              }
            });
            out.push("<div style='padding:8px 12px'><button class='nur-bk-btn' data-addles='" + esc(s.id) + "|" + esc(sec.id) + "'>+ إضافة درس</button></div>");
          }
        });
        out.push("<div style='padding:8px 12px'><button class='nur-bk-btn' data-addsec='" + esc(s.id) + "'>+ إضافة قسم</button></div>");
      }
      out.push("</div>");
    });
    host.innerHTML = out.join("");
    bind(host);
  }

  function findLesson(key) {
    var p = key.split("|");
    var s = subjOf(p[0]); if (!s) return null;
    for (var i = 0; i < (s.sections || []).length; i++) {
      var sec = s.sections[i];
      if (String(sec.id) !== String(p[1])) continue;
      for (var j = 0; j < (sec.lessons || []).length; j++) {
        if (String(sec.lessons[j].id) === String(p[2])) return { sub: s, sec: sec, les: sec.lessons[j] };
      }
    }
    return null;
  }

  function bind(host) {
    host.querySelectorAll("[data-sub]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        if (e.target.closest("[data-sec]")) return;
        var id = el.getAttribute("data-sub");
        state.openSub = state.openSub === id ? "" : id;
        state.openSec = ""; state.openLesson = "";
        renderPanel();
      });
    });
    host.querySelectorAll("[data-sec]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        var k = el.getAttribute("data-sub") + "|" + el.getAttribute("data-sec");
        state.openSec = state.openSec === k ? "" : k;
        state.openLesson = "";
        renderPanel();
      });
    });
    host.querySelectorAll("[data-les]").forEach(function (el) {
      el.addEventListener("click", function () {
        var k = el.getAttribute("data-les");
        state.openLesson = state.openLesson === k ? "" : k;
        state.editing = null;
        renderPanel();
      });
    });
    host.querySelectorAll("[data-edit]").forEach(function (el) {
      el.addEventListener("click", function () { state.editing = el.getAttribute("data-edit"); renderPanel(); });
    });
    host.querySelectorAll("[data-cancel]").forEach(function (el) {
      el.addEventListener("click", function () { state.editing = null; renderPanel(); });
    });
    host.querySelectorAll("[data-save]").forEach(function (el) {
      el.addEventListener("click", function () {
        var k = el.getAttribute("data-save");
        var t = host.querySelector("[data-edit-title='" + k + "']");
        var b = host.querySelector("[data-edit-body='" + k + "']");
        var hit = findLesson(k);
        if (!hit) return;
        hit.les.title = t ? t.value : hit.les.title;
        hit.les.content = b ? b.value : hit.les.content;
        save(hit.sub).then(function () { state.editing = null; refresh(); });
      });
    });
    host.querySelectorAll("[data-addsec]").forEach(function (el) {
      el.addEventListener("click", function () {
        var id = el.getAttribute("data-addsec");
        var s = subjOf(id); if (!s) return;
        var name = prompt("اسم القسم الجديد:");
        if (!name || !String(name).trim()) return;
        if (!Array.isArray(s.sections)) s.sections = [];
        s.sections.push({ id: "sec-" + Date.now(), title: String(name).trim(), lessons: [] });
        save(s).then(refresh);
      });
    });
    host.querySelectorAll("[data-addles]").forEach(function (el) {
      el.addEventListener("click", function () {
        var p = el.getAttribute("data-addles").split("|");
        var s = subjOf(p[0]); if (!s) return;
        var sec = (s.sections || []).filter(function (x) { return String(x.id) === String(p[1]); })[0];
        if (!sec) return;
        var name = prompt("عنوان الدرس الجديد:");
        if (!name || !String(name).trim()) return;
        if (!Array.isArray(sec.lessons)) sec.lessons = [];
        sec.lessons.push({ id: "les-" + Date.now(), title: String(name).trim(), content: "" });
        save(s).then(refresh);
      });
    });
  }

  function refresh() {
    return load().then(function (list) {
      state.subjects = (list || []).sort(function (a, b) {
        var ia = Object.keys(SUBJ).indexOf(a.id), ib = Object.keys(SUBJ).indexOf(b.id);
        if (ia < 0) ia = 99; if (ib < 0) ib = 99;
        return ia - ib;
      });
      renderPanel();
    });
  }

  function isBookRoute() {
    return /#\/tools\/book/.test(location.hash || "");
  }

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
      wrap.innerHTML =
        "<div class='nur-bk-sw'>" +
        "<button data-v='own'>كتاب الأكاديمية</button>" +
        "<button data-v='lib'>المكتبة</button>" +
        "</div><div class='nur-bk-host'></div>";
      main.insertBefore(wrap, main.firstChild);
      wrap.querySelectorAll("[data-v]").forEach(function (b) {
        b.addEventListener("click", function () {
          state.view = b.getAttribute("data-v");
          try { localStorage.setItem(VIEW_KEY, state.view); } catch (e) { }
          syncSwitch();
          renderPanel();
        });
      });
    }
    syncSwitch();
    renderPanel();
    if (!state.loaded) { state.loaded = 1; refresh(); }
  }

  function syncSwitch() {
    var wrap = document.querySelector(".nur-bk-wrap");
    if (!wrap) return;
    wrap.querySelectorAll("[data-v]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-v") === state.view);
    });
  }

  function boot() {
    css();
    try { state.view = localStorage.getItem(VIEW_KEY) === "lib" ? "lib" : "own"; } catch (e) { }
    var t = null;
    function soon() { if (t) return; t = setTimeout(function () { t = null; try { mount(); } catch (e) { } }, 350); }
    window.addEventListener("hashchange", function () { setTimeout(mount, 300); });
    try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
    setInterval(mount, 2000);
    mount();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
