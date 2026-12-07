/* teachers-screen.js — شاشة «إدارة المعلمين» زي القديم:
   تولبار (بحث + لقطة + مشاركة + معلم جديد) + جدول ٩ أعمدة + dialog «بيانات المعلم». */
(function () {
  "use strict";
  if (window.__nurTeachersScreen) return;
  window.__nurTeachersScreen = true;

  var S = { teachers: [], academies: [], lessons: [], q: "" };
  var root = null, hidden = [], writing = false;

  var NS = "http://www.w3.org/2000/svg";
  function ico(kind) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    var paths = {
      camera: ["M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z", "M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"],
      share: ["M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7", "M16 6l-4-4-4 4", "M12 2v13"],
      plus: ["M5 12h14", "M12 5v14"],
      ed: ["M12 20h9", "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"],
      del: ["M3 6h18", "M8 6V4h8v2", "M19 6l-1 14H6L5 6"]
    }[kind] || [];
    paths.forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); });
    return s;
  }
  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function num(n) { return window.__nurAr ? window.__nurAr(n) : String(n); }
  function fmtDate(d) {
    if (!d) return "—";
    var p = String(d).slice(0, 10).split("-");
    if (p.length < 3) return String(d);
    var months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    return num(Number(p[2])) + " " + months[Number(p[1]) - 1] + " " + num(p[0]);
  }
  var NSTATUS = { active: "نشط", paused: "متوقف مؤقت", inactive: "متوقف", stopped: "متوقف مؤقت", archived: "مؤرشف" };

  function load() {
    return window.__nurDB().then(function (d) {
      return new Promise(function (res, rej) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () {
          var rs = q.result || [];
          S.teachers = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
          S.academies = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
          S.lessons = rs.filter(function (r) { return r.table === "lessons"; }).map(function (r) { return r.value; });
          res();
        };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function aName(id) { var a = S.academies.filter(function (x) { return x.id === id; })[0]; return a ? a.name : "—"; }
  function lessonsOf(id) { return S.lessons.filter(function (l) { return String(l.teacher_id) === String(id); }).length; }

  var CSS = [
    "#nur-teachers{direction:rtl;margin-top:8px}",
    "#nur-teachers .tt-card{background:#fffdf8;border:1px solid #e9e0c9;border-radius:16px;padding:12px}",
    "#nur-teachers .tt-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:10px}",
    "#nur-teachers .tt-ttl{font-size:15px;font-weight:800;color:#3d3527}",
    "#nur-teachers .tt-search{position:relative;width:100%;max-width:260px;margin-bottom:8px}",
    "#nur-teachers .tt-search input{width:100%;height:38px;border:1px solid #e6dcc4;border-radius:12px;padding:0 12px 0 34px;font-size:13px;font-family:inherit;background:#fff}",
    "#nur-teachers .tt-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}",
    "#nur-teachers .tt-btn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:10px;border:1px solid #e6dcc4;background:#fff;color:#5c5341;font-size:12.5px;font-weight:600;font-family:inherit;cursor:pointer}",
    "#nur-teachers .tt-btn svg{width:15px;height:15px}",
    "#nur-teachers .tt-add{background:linear-gradient(135deg,#dcb84e,#c9a227);border:1px solid #c9a227;color:#fffdf7}",
    "#nur-teachers .tt-scroll{overflow-x:auto}",
    "#nur-teachers table{width:100%;border-collapse:collapse;font-size:12.5px;min-width:820px}",
    "#nur-teachers th{background:#f7f1e3;color:#5d4712;font-weight:700;padding:8px 10px;text-align:right;white-space:nowrap;border-bottom:1px solid #e9e0c9}",
    "#nur-teachers td{padding:9px 10px;border-bottom:1px solid #f0e8d4;color:#3d3527;white-space:nowrap}",
    "#nur-teachers .tt-empty{padding:26px 10px;text-align:center;color:#8a7f6a;font-size:13px}",
    "#nur-teachers .tt-acts{display:flex;gap:10px}",
    "#nur-teachers .tt-acts button{background:none;border:0;padding:0;cursor:pointer;color:#c9a13c}",
    "#nur-teachers .tt-acts .tt-del{color:#d9534f}",
    "#nur-teachers .tt-acts svg{width:16px;height:16px}",
    ".ntf-ov{position:fixed;inset:0;background:rgba(30,26,18,.45);z-index:9500;display:flex;align-items:flex-end;justify-content:center}",
    ".ntf{background:#fffdf8;width:100%;max-width:520px;max-height:90vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 16px 20px;direction:rtl}",
    ".ntf h3{margin:0 0 10px;font-size:16px;font-weight:800;color:#3d3527}",
    ".ntf label{display:block;font-size:12px;color:#6b6252;margin:10px 0 4px;font-weight:600}",
    ".ntf input,.ntf select,.ntf textarea{width:100%;border:1px solid #e6dcc4;border-radius:10px;padding:8px 10px;font-size:13px;background:#fff;color:#3d3527;font-family:inherit}",
    ".ntf .av-grid{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}",
    ".ntf .av{width:40px;height:40px;border-radius:999px;border:2px solid #eee;cursor:pointer}",
    ".ntf .av.on{border-color:#c9a227;box-shadow:0 0 0 2px #f0e2b8}",
    ".ntf .av-lbl{font-size:11.5px;color:#8a7f6a;margin:8px 0 2px}",
    ".ntf .sw-grid{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}",
    ".ntf .sw{aspect-ratio:1;border-radius:6px;cursor:pointer;border:1px solid rgba(0,0,0,.06)}",
    ".ntf .sw.on{outline:2px solid #c9a227;outline-offset:1px}",
    ".ntf .row{display:flex;gap:8px;margin-top:14px}",
    ".ntf .row button{flex:1;height:42px;border-radius:12px;font-size:14px;font-weight:700;border:0;font-family:inherit;cursor:pointer}",
    ".ntf .save{background:linear-gradient(135deg,#dcb84e,#c9a227);color:#fffdf7}",
    ".ntf .cancel{background:#f3eee1;color:#6b6252}"
  ].join("\n");
  function css() { if (document.getElementById("nur-tt-css")) return; var s = document.createElement("style"); s.id = "nur-tt-css"; s.textContent = CSS; document.head.appendChild(s); }

  function activeTab() {
    var b = document.querySelector('.route-content button[role=tab][aria-selected="true"]');
    return b ? (b.textContent || "").trim() : "";
  }
  function hideContent(pn) {
    var tl = pn.querySelector('[role="tablist"]');
    var keep = tl ? (tl.closest(".mb-3") || tl.parentElement) : null;
    Array.prototype.slice.call(pn.children).forEach(function (ch) {
      if (keep && (ch === keep || ch.contains(keep))) {
        Array.prototype.slice.call(ch.children).forEach(function (sib) {
          if (sib === keep || sib.contains(keep)) return;
          if (getComputedStyle(sib).display === "none") return;
          hidden.push({ el: sib, d: sib.style.display }); sib.style.display = "none";
        });
      } else {
        if (getComputedStyle(ch).display === "none") return;
        hidden.push({ el: ch, d: ch.style.display }); ch.style.display = "none";
      }
    });
  }
  function restore() {
    hidden.forEach(function (h) { if (h.el && h.el.style) h.el.style.display = (h.d === "none" ? "" : h.d); });
    hidden = [];
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }

  function render() {
    if (!root) return;
    writing = true; root.innerHTML = "";
    var card = ce("div", "tt-card");
    var hd = ce("div", "tt-hd");
    hd.appendChild(ce("div", "tt-ttl", "إدارة المعلمين"));
    card.appendChild(hd);
    var search = ce("div", "tt-search");
    var inp = ce("input"); inp.type = "search"; inp.placeholder = "بحث...";
    inp.value = S.q;
    inp.oninput = function () { S.q = inp.value; render(); setTimeout(function () { var i2 = root.querySelector(".tt-search input"); if (i2) { i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); } }, 0); };
    search.appendChild(inp);
    card.appendChild(search);
    var acts = ce("div", "tt-actions");
    var shot = ce("button", "tt-btn"); shot.type = "button"; shot.appendChild(ico("camera")); shot.appendChild(document.createTextNode("لقطة شاشة"));
    var share = ce("button", "tt-btn"); share.type = "button"; share.appendChild(ico("share")); share.appendChild(document.createTextNode("مشاركة اللقطة"));
    var add = ce("button", "tt-btn tt-add"); add.type = "button"; add.appendChild(ico("plus")); add.appendChild(document.createTextNode("معلم جديد"));
    add.onclick = function () { openForm(null); };
    acts.appendChild(shot); acts.appendChild(share); acts.appendChild(add);
    card.appendChild(acts);

    var list = S.teachers.filter(function (t) {
      var q = S.q.trim();
      if (!q) return true;
      return (t.name || "").indexOf(q) >= 0 || String(t.phone || "").indexOf(q) >= 0;
    });

    if (!list.length) {
      card.appendChild(ce("div", "tt-empty", "لا توجد بيانات بعد"));
    } else {
      var sc = ce("div", "tt-scroll");
      var t = ce("table");
      var thead = ce("thead"), hr = ce("tr");
      ["الاسم", "الهاتف", "الأكاديمية", "خصم الأكاديمية", "الانضمام", "الحالة", "عدد الحصص", "الراتب المستحق", "الإجراءات"].forEach(function (h) { hr.appendChild(ce("th", null, h)); });
      thead.appendChild(hr); t.appendChild(thead);
      var tb = ce("tbody");
      list.forEach(function (x) {
        var tr = ce("tr");
        tr.appendChild(ce("td", null, x.name || "بدون اسم"));
        tr.appendChild(ce("td", null, x.phone ? num(String(x.phone)) : "—"));
        tr.appendChild(ce("td", null, aName(x.academy_id)));
        tr.appendChild(ce("td", null, x.academy_discount != null ? num(String(x.academy_discount)) + "٪" : "—"));
        tr.appendChild(ce("td", null, fmtDate(x.join_date || x.created_at)));
        tr.appendChild(ce("td", null, NSTATUS[String(x.status || "").toLowerCase()] || "—"));
        tr.appendChild(ce("td", null, num(String(lessonsOf(x.id)))));
        tr.appendChild(ce("td", null, x.salary != null ? num(String(x.salary)) + " ج.م" : "—"));
        var td = ce("td");
        var box = ce("div", "tt-acts");
        var ed = ce("button", "tt-ed"); ed.type = "button"; ed.appendChild(ico("ed"));
        ed.onclick = function () { openForm(x); };
        var dl = ce("button", "tt-del"); dl.type = "button"; dl.appendChild(ico("del"));
        dl.onclick = function () {
          if (!confirm("حذف المعلم «" + (x.name || "") + "»؟")) return;
          window.__nurDB().then(function (d) {
            var tx = d.transaction("rows", "readwrite");
            tx.objectStore("rows").delete("teachers:" + x.id);
            tx.oncomplete = function () { load().then(render); };
          });
        };
        box.appendChild(ed); box.appendChild(dl); td.appendChild(box); tr.appendChild(td);
        tb.appendChild(tr);
      });
      t.appendChild(tb); sc.appendChild(t); card.appendChild(sc);
    }
    root.appendChild(card);
    writing = false;
  }

  var SWATCHES = ["#e8dcc0","#d9c9a3","#b99b62","#8a6d2f","#a97c14","#c9a227","#e3b505","#f2c200","#d4a72c","#b8860b",
    "#7ec8f2","#3f9be0","#1e6fd9","#0b3fa8","#2ec4d6","#17a2b8","#0e7c86","#128a7a","#1f9d78","#0f6b52",
    "#e83e8c","#c2185b","#8e1b4f","#b39ddb","#9575cd","#7e57c2","#5e35b1","#4527a0","#311b92","#1a237e",
    "#d84315","#bf360c","#ef9a9a","#e57373","#ef5350","#e53935","#c62828","#8e0000","#f8bbd0","#f06292",
    "#1b5e20","#66bb6a","#43a047","#2e7d32","#1b7a3d","#0b6b3a","#ffcc80","#ffa726","#fb8c00","#ef6c00",
    "#0d1b2a","#1b263b","#90a4ae","#78909c","#546e7a","#37474f","#d4e157","#9ccc65","#7cb342","#558b2f",
    "#ffd600","#ffc400","#ffab00","#c49a00","#a67c00","#8d6708"];
  var AV_GROUPS = [["أولاد (٠–٥ سنوات)", 5], ["بنات (٠–٥ سنوات)", 5], ["أولاد (٥–١٠ سنوات)", 5], ["بنات (٥–١٠ سنوات)", 5], ["أولاد (١٠–١٥ سنة)", 5], ["بنات (١٠–١٥ سنة)", 5]];

  function openForm(rec) {
    if (document.querySelector(".ntf-ov")) return;
    css();
    var ov = ce("div", "ntf-ov");
    var f = ce("div", "ntf");
    f.appendChild(ce("h3", null, "بيانات المعلم"));
    var state = { avatar: rec && rec.avatar || "", color: rec && rec.color || "" };

    f.appendChild(ce("label", null, "صورة المعلم"));
    var photo = ce("input"); photo.type = "file"; photo.accept = "image/*"; f.appendChild(photo);

    f.appendChild(ce("label", null, "الصورة الرمزية للمعلم"));
    AV_GROUPS.forEach(function (g, gi) {
      f.appendChild(ce("div", "av-lbl", g[0]));
      var grid = ce("div", "av-grid");
      for (var i = 0; i < g[1]; i++) {
        var a = ce("button", "av"); a.type = "button";
        var hue = (gi * 60 + i * 18) % 360;
        a.style.background = "hsl(" + hue + ",60%,82%)";
        a.setAttribute("data-v", gi + "-" + i);
        a.onclick = function (e) {
          var v = e.currentTarget.getAttribute("data-v");
          state.avatar = v;
          f.querySelectorAll(".av").forEach(function (x) { x.classList.remove("on"); });
          e.currentTarget.classList.add("on");
        };
        if (state.avatar === gi + "-" + i) a.classList.add("on");
        grid.appendChild(a);
      }
      f.appendChild(grid);
    });

    f.appendChild(ce("label", null, "لون المعلم"));
    var sw = ce("div", "sw-grid");
    SWATCHES.forEach(function (c) {
      var b = ce("button", "sw"); b.type = "button"; b.style.background = c; b.setAttribute("data-c", c);
      b.onclick = function (e) {
        state.color = c;
        sw.querySelectorAll(".sw").forEach(function (x) { x.classList.remove("on"); });
        e.currentTarget.classList.add("on");
      };
      if (state.color === c) b.classList.add("on");
      sw.appendChild(b);
    });
    f.appendChild(sw);

    function field(lbl, id, type, val) {
      f.appendChild(ce("label", null, lbl));
      var i = ce("input"); i.id = id; i.type = type || "text"; if (val != null) i.value = val;
      f.appendChild(i); return i;
    }
    var name = field("الاسم", "ntf-name", "text", rec && rec.name || "");
    var phone = field("الهاتف", "ntf-phone", "tel", rec && rec.phone || "");
    f.appendChild(ce("label", null, "الأكاديمية"));
    var ac = ce("select"); ac.id = "ntf-ac";
    var o0 = ce("option", null, "—"); o0.value = ""; ac.appendChild(o0);
    S.academies.forEach(function (a) { var o = ce("option", null, a.name || ""); o.value = a.id; ac.appendChild(o); });
    if (rec && rec.academy_id) ac.value = rec.academy_id;
    f.appendChild(ac);
    var join = field("تاريخ الانضمام", "ntf-join", "date", (rec && (rec.join_date || "")) || "");
    f.appendChild(ce("label", null, "الحالة"));
    var st = ce("select"); st.id = "ntf-status";
    [["active", "نشط"], ["paused", "متوقف مؤقت"]].forEach(function (p) { var o = ce("option", null, p[1]); o.value = p[0]; st.appendChild(o); });
    st.value = (rec && rec.status) || "active";
    f.appendChild(st);
    f.appendChild(ce("label", null, "ملاحظات"));
    var notes = ce("textarea"); notes.id = "ntf-notes"; notes.rows = 3; notes.value = (rec && rec.notes) || "";
    f.appendChild(notes);

    var row = ce("div", "row");
    var cancel = ce("button", "cancel", "إلغاء");
    var ok = ce("button", "save", "حفظ");
    row.appendChild(cancel); row.appendChild(ok); f.appendChild(row);
    ov.appendChild(f); document.body.appendChild(ov);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    cancel.onclick = close;
    ov.onclick = function (e) { if (e.target === ov) close(); };
    ok.onclick = function () {
      var nm = (name.value || "").trim();
      if (!nm) { name.style.borderColor = "#d9534f"; name.focus(); return; }
      var v = {
        id: (rec && rec.id) || ("teacher-" + Date.now()),
        name: nm, phone: (phone.value || "").trim(),
        academy_id: ac.value || "", join_date: join.value || "",
        status: st.value || "active", notes: (notes.value || "").trim(),
        avatar: state.avatar, color: state.color,
        created_at: (rec && rec.created_at) || new Date().toISOString()
      };
      window.__nurDB().then(function (d) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").put({ key: "teachers:" + v.id, table: "teachers", value: v });
        tx.oncomplete = function () { close(); load().then(render); };
      });
    };
  }

  function sync() {
    if (writing) return;
    var h = location.hash || "";
    var on = activeTab() === "المعلمون" && (h.indexOf("#/noor") === 0 || h.indexOf("#/academies") === 0);
    var pn = document.querySelector(".route-content");
    if (!on || !pn) { if (root || hidden.length) restore(); return; }
    if (root && root.parentNode === pn) return;
    restore();
    css();
    hideContent(pn);
    root = ce("div"); root.id = "nur-teachers";
    pn.appendChild(root);
    load().then(render).catch(function () { render(); });
  }

  function boot() {
    var t = null;
    new MutationObserver(function () { if (writing) return; clearTimeout(t); t = setTimeout(sync, 200); }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", function () { setTimeout(sync, 250); });
    setInterval(sync, 1500);
    sync();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
