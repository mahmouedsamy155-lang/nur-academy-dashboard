/* ============================================================
   today-cards.js — كارت الحصة في «جدول اليوم بالكامل» بشكل التطبيق القديم
   القديم: سطر أول = شريط الوقت (بيج) + اسم الطالب + «الحصة N»،
   سطر تاني = «المعلم: …» + شارة الأكاديمية،
   سطر تالت = شارة الحالة الملوّنة (حاضر/غائب/غايب باجر/انتظار)
   + أيقونات رفيعة في دواير بيضاء (ملاحظة · وقت · فلوس · إلغاء) + مشاركة.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurTodayCards) return;
  window.__nurTodayCards = true;

  var S = { lessons: [], students: [], teachers: [], academies: [], filter: "", sig: "" };
  var box = null;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function num(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  function db() { return new Promise(function (res, rej) { var r = window.__nurDashReq(); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function allRows() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () { res(q.result || []); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function putLesson(v) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").put({ key: "table:lessons:" + v.id, table: "lessons", value: v });
        tx.oncomplete = function () { res(); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }
  function delLesson(id) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").delete("table:lessons:" + id);
        tx.oncomplete = function () { res(); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function load() {
    return allRows().then(function (rs) {
      S.lessons = rs.filter(function (r) { return r.table === "lessons"; }).map(function (r) { return r.value; });
      S.students = rs.filter(function (r) { return r.table === "students"; }).map(function (r) { return r.value; });
      S.teachers = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
      S.academies = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
    });
  }
  function nameIn(list, id) { var x = list.filter(function (v) { return v.id === id; })[0]; return x ? (x.name || "") : ""; }

  var ST = { present: ["حاضر", "#1f8a5b"], absent: ["غائب", "#c0392b"], absent_paid: ["غياب بأجر", "#8a6a2f"], pending: ["انتظار", "#c98a1e"] };
  function stateOf(l) {
    var v = window.__nurAtt ? window.__nurAtt.normalize(l.attendance) : l.attendance;
    return ST[v] ? v : "pending";
  }
  function hhmm(t) {
    var p = String(t || "00:00").split(":"), h = Number(p[0] || 0), m = Number(p[1] || 0);
    var s = h < 12 ? "صباحًا" : "مساءً", h12 = h % 12; if (h12 === 0) h12 = 12;
    return num(h12) + ":" + pad(num(m)) + " " + s;
  }
  function endTime(l) {
    var p = String(l.start_time || "00:00").split(":"), h = Number(p[0] || 0), m = Number(p[1] || 0);
    var d = Number(l.duration_min || 45); m += d;
    h += Math.floor(m / 60); m = m % 60;
    return pad(h) + ":" + pad(m);
  }

  function icon(kind) {
    var paths = {
      note: ["M9 5h6v2h3v12H6V7h3V5z", "M9 11h6M9 15h4"],
      clock: ["M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z"],
      money: ["M12 3a9 9 0 100 18 9 9 0 000-18", "M14.2 9.6a2.2 2.2 0 00-2.1-1.4h-.4a1.9 1.9 0 000 3.8h.7a1.9 1.9 0 010 3.8h-.4a2.2 2.2 0 01-2.1-1.4", "M12 6.4v1.8M12 15.8v1.8"],
      close: ["M7 7l10 10M17 7L7 17"],
      share: ["M8 12l8-4M8 12l8 4M18 6a2 2 0 100 4 2 2 0 000-4zM18 14a2 2 0 100 4 2 2 0 000-4zM6 10a2 2 0 100 4 2 2 0 000-4z"]
    }[kind];
    var ns = "http://www.w3.org/2000/svg";
    var sv = document.createElementNS(ns, "svg");
    sv.setAttribute("viewBox", "0 0 24 24"); sv.setAttribute("width", "18"); sv.setAttribute("height", "18");
    sv.setAttribute("fill", "none"); sv.setAttribute("stroke", "currentColor"); sv.setAttribute("stroke-width", "1.5");
    sv.setAttribute("stroke-linecap", "round"); sv.setAttribute("stroke-linejoin", "round");
    paths.forEach(function (d) { var p = document.createElementNS(ns, "path"); p.setAttribute("d", d); sv.appendChild(p); });
    return sv;
  }

  function render() {
    if (!box) return;
    var list = S.lessons.filter(function (l) { return l.date === today(); });
    if (S.filter) list = list.filter(function (l) { return l.teacher_id === S.filter; });
    list.sort(function (a, b) { return String(a.start_time).localeCompare(String(b.start_time)); });
    var sig = JSON.stringify(list.map(function (l) { return [l.id, l.attendance, l.start_time, l.duration_min, l.price]; }));
    if (sig === S.sig && box.querySelector(".nur-tc")) return;
    S.sig = sig;
    box.innerHTML = "";
    if (!list.length) { box.appendChild(ce("div", "nur-tc-empty", "لا توجد حصص اليوم.")); return; }
    list.forEach(function (l, i) {
      var card = ce("div", "nur-tc");
      var r1 = ce("div", "nur-tc-r1");
      r1.appendChild(ce("span", "nur-tc-time", hhmm(l.start_time) + " - " + hhmm(endTime(l))));
      r1.appendChild(ce("span", "nur-tc-name", nameIn(S.students, l.student_id) || "بدون اسم"));
      r1.appendChild(ce("span", "nur-tc-no", "الحصة " + num(i + 1)));

      var r2 = ce("div", "nur-tc-r2");
      r2.appendChild(ce("span", "nur-tc-teach", "المعلم: " + (nameIn(S.teachers, l.teacher_id) || "بدون")));
      var ac = nameIn(S.academies, l.academy_id);
      if (ac) r2.appendChild(ce("span", "nur-tc-ac", ac));

      var r3 = ce("div", "nur-tc-r3");
      var st = stateOf(l);
      var chip = ce("button", "nur-tc-chip", ST[st][0]);
      chip.type = "button"; chip.style.background = ST[st][1];
      chip.onclick = function () {
        var order = ["present", "absent", "absent_paid", "pending"];
        var nx = order[(order.indexOf(st) + 1) % order.length];
        var v = Object.assign({}, l); v.attendance = nx;
        putLesson(v).then(function () { S.sig = ""; load().then(render); });
      };
      r3.appendChild(chip);
      var acts = [
        ["note", "ملاحظات", function () { window.__nurPrompt({ title: "ملاحظة على الحصة", kind: "textarea", value: l.notes || "", okText: "حفظ" }).then(function (t) { if (t === null) return; var v = Object.assign({}, l); v.notes = t; putLesson(v).then(function () { S.sig = ""; load().then(render); }); }); }],
        ["clock", "المدة", function () { window.__nurPrompt({ title: "مدة الحصة بالدقايق", kind: "number", value: String(l.duration_min || 45), okText: "حفظ" }).then(function (t) { if (t === null) return; var v = Object.assign({}, l); v.duration_min = Number(t); putLesson(v).then(function () { S.sig = ""; load().then(render); }); }); }],
        ["money", "سعر الحصة", function () { window.__nurPrompt({ title: "سعر الحصة", kind: "number", value: String(l.price || 0), okText: "حفظ" }).then(function (t) { if (t === null) return; var v = Object.assign({}, l); v.price = Number(t); putLesson(v).then(function () { S.sig = ""; load().then(render); }); }); }],
        ["close", "إلغاء الحصة", function () { window.__nurAsk({ title: "إلغاء الحصة", body: "تحذف الحصة دي؟", okText: "حذف", danger: true }).then(function (ok) { if (!ok) return; delLesson(l.id).then(function () { S.sig = ""; load().then(render); }); }); }]
      ];
      acts.forEach(function (a) {
        var b = ce("button", "nur-tc-ic"); b.type = "button"; b.title = a[1]; b.setAttribute("aria-label", a[1]);
        b.appendChild(icon(a[0])); b.onclick = a[2]; r3.appendChild(b);
      });
      var sh = ce("button", "nur-tc-share"); sh.type = "button"; sh.title = "مشاركة";
      sh.appendChild(icon("share"));
      sh.onclick = function () {
        var txt = "حصة " + (nameIn(S.students, l.student_id) || "") + " — " + hhmm(l.start_time) + " مع " + (nameIn(S.teachers, l.teacher_id) || "");
        window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
      };
      r3.appendChild(sh);

      card.appendChild(r1); card.appendChild(r2); card.appendChild(r3);
      box.appendChild(card);
    });
  }

  function css() {
    if (document.getElementById("nur-tc-css")) return;
    var st = ce("style"); st.id = "nur-tc-css";
    st.textContent = [
      ".nur-tc{background:#fff;border:1px solid #e6dcc4;border-radius:16px;padding:12px 14px;margin-bottom:10px;display:flex;flex-direction:column;gap:8px}",
      ".nur-tc-r1{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;min-width:0}",
      ".nur-tc-time{background:#f3e8cd;color:#5b4a1f;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700;white-space:nowrap;flex:none}",
      ".nur-tc-name{font-size:14px;font-weight:800;color:#2f2a1e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}",
      ".nur-tc-no{font-size:12.5px;font-weight:800;color:#b8891f;white-space:nowrap;flex:none}",
      ".nur-tc-r2{display:flex;align-items:center;gap:6px;flex-wrap:nowrap;min-width:0}",
      ".nur-tc-teach{font-size:12px;color:#6b6355;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}",
      ".nur-tc-ac{font-size:11px;border:1px solid #e2d7bd;border-radius:999px;padding:2px 8px;color:#6b6355;white-space:nowrap;flex:none}",
      ".nur-tc-r3{display:flex;align-items:center;gap:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}",
      ".nur-tc-r3::-webkit-scrollbar{display:none}",
      ".nur-tc-chip{border:0;color:#fff;font-size:12.5px;font-weight:800;border-radius:999px;height:34px!important;min-height:34px!important;max-height:34px!important;line-height:34px!important;padding:0 16px!important;cursor:pointer;flex:none;white-space:nowrap}",
      ".nur-tc-ic{transition:transform 160ms ease-out,background 160ms ease-out,color 160ms ease-out;}.nur-tc-ic:active{transform:scale(.9);background:#f4efe2}.nur-tc-chip{transition:transform 160ms ease-out,filter 160ms ease-out}.nur-tc-chip:active{transform:scale(.96);filter:brightness(.94)}.nur-tc-share{transition:transform 160ms ease-out}.nur-tc-share:active{transform:scale(.9)}",".nur-tc-ic{width:32px!important;height:32px!important;min-width:32px!important;max-width:32px!important;min-height:32px!important;max-height:32px!important;aspect-ratio:1;border-radius:50%;border:1px solid #e2d7bd;background:#fff;color:#57534a;display:grid;place-items:center;cursor:pointer;padding:0;flex:none}",
      ".nur-tc-share{width:32px!important;height:32px!important;min-width:32px;min-height:32px!important;border:0;background:transparent;color:#289058;display:grid;place-items:center;cursor:pointer;padding:0;flex:none;margin-right:auto}",
      ".nur-tc-empty{color:#8a7f66;font-size:13px;text-align:center;padding:14px 0}"
    ].join("");
    document.head.appendChild(st);
  }

  function findCard() {
    var hs = document.querySelectorAll("h1,h2,h3,h4");
    for (var i = 0; i < hs.length; i++) {
      if ((hs[i].textContent || "").trim() === "جدول اليوم بالكامل") {
        /* الكارت نفسه، مش الحاوية اللي فيها أقرب حصة كمان */
        var card = hs[i].closest("div.rounded-xl") || hs[i].parentElement;
        return card;
      }
    }
    return null;
  }

  function run() {
    var card = findCard();
    if (!card) { box = null; return; }
    var reactList = card.querySelector("div.space-y-2");
    if (reactList && reactList.style.display !== "none") reactList.style.display = "none";
    var mine = card.querySelector(".nur-tc-list");
    if (!mine) {
      mine = ce("div", "nur-tc-list");
      card.appendChild(mine);
    }
    if (mine !== box) {
      box = mine; S.sig = "";
      load().then(render);
    }
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(function () { css(); run(); }, 120); }

  function start() {
    css(); run();
    setTimeout(function () { css(); run(); }, 900);
    setTimeout(function () { css(); run(); }, 2200);
    var root = document.getElementById("root");
    if (root) new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
