/* student-form.js — فورم «طالب جديد»: يفتح من زرار الإضافة في أي شاشة، يحفظ في نفس المخزن،
   والليستة تتحدث بعد الحفظ من غير reload. */
(function () {
  "use strict";
  if (window.__nurStudentForm) return;
  window.__nurStudentForm = true;

  var CSS = [
    ".nsf-ov{position:fixed;inset:0;background:rgba(30,26,18,.45);z-index:9000;display:flex;align-items:flex-end;justify-content:center}",
    ".nsf{background:#fffdf8;width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 16px 18px;direction:rtl;font-family:inherit}",
    ".nsf h3{margin:0 0 10px;font-size:16px;font-weight:800;color:#3d3527}",
    ".nsf label{display:block;font-size:12px;color:#6b6252;margin:8px 0 3px;font-weight:600}",
    ".nsf input,.nsf select{width:100%;height:38px;border:1px solid #e6dcc4;border-radius:10px;padding:0 10px;font-size:13px;background:#fff;color:#3d3527;font-family:inherit}",
    ".nsf .row{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
    ".nsf .acts{display:flex;gap:8px;margin-top:14px}",
    ".nsf .acts button{flex:1;height:42px;border-radius:12px;font-size:14px;font-weight:700;border:0;font-family:inherit}",
    ".nsf .save{background:linear-gradient(135deg,#dcb84e,#c9a227);color:#fffdf7}",
    ".nsf .cancel{background:#f3eee1;color:#6b6252}"
  ].join("\n");

  function css() {
    if (document.getElementById("nsf-css")) return;
    var s = document.createElement("style"); s.id = "nsf-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function el(t, c, txt) { var n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; }
  function db() { return new Promise(function (res, rej) { var r = indexedDB.open("nur-dash"); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function rows() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
        q.onsuccess = function () { res(q.result || []); }; q.onerror = function () { rej(q.error); };
      });
    });
  }
  function save(rec) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").put({ key: "students:" + rec.id, table: "students", value: rec });
        tx.oncomplete = function () { res(true); }; tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function open() {
    if (document.querySelector(".nsf-ov")) return;
    css();
    rows().then(function (rs) {
      var acs = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
      var tcs = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
      var ov = el("div", "nsf-ov");
      var f = el("div", "nsf");
      f.appendChild(el("h3", null, "طالب جديد"));
      function field(lbl, id, type) {
        var w = el("div");
        w.appendChild(el("label", null, lbl));
        var i = el("input"); i.id = id; i.type = type || "text";
        w.appendChild(i); f.appendChild(w); return i;
      }
      var name = field("اسم الطالب *", "nsf-name");
      var phone = field("رقم هاتف الطالب", "nsf-phone", "tel");
      var gname = field("اسم الوالد", "nsf-gname");
      var gphone = field("هاتف الوالد", "nsf-gphone", "tel");
      var mname = field("اسم الوالدة", "nsf-mname");
      var mphone = field("هاتف الوالدة", "nsf-mphone", "tel");
      function sel(lbl, id, list) {
        var w = el("div"); w.appendChild(el("label", null, lbl));
        var s = el("select"); s.id = id;
        var o0 = el("option", null, "—"); o0.value = ""; s.appendChild(o0);
        list.forEach(function (x) { var o = el("option", null, x.name || ""); o.value = x.id; s.appendChild(o); });
        w.appendChild(s); f.appendChild(w); return s;
      }
      var ac = sel("الأكاديمية", "nsf-ac", acs);
      var tc = sel("المعلم", "nsf-tc", tcs);
      var nat = field("الجنسية", "nsf-nat");
      var mem = field("المحفوظ", "nsf-mem");
      var start = field("تاريخ البداية", "nsf-start", "date");
      var acts = el("div", "acts");
      var cancel = el("button", "cancel", "إلغاء");
      var ok = el("button", "save", "حفظ");
      acts.appendChild(cancel); acts.appendChild(ok); f.appendChild(acts);
      ov.appendChild(f); document.body.appendChild(ov);
      function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
      cancel.onclick = close;
      ov.onclick = function (e) { if (e.target === ov) close(); };
      ok.onclick = function () {
        var nm = (name.value || "").trim();
        if (!nm) { name.style.borderColor = "#d9534f"; name.focus(); return; }
        var rec = {
          id: "student-" + Date.now(),
          name: nm, phone: (phone.value || "").trim(),
          guardian_name: (gname.value || "").trim(), guardian_phone: (gphone.value || "").trim(),
          mother_name: (mname.value || "").trim(), mother_phone: (mphone.value || "").trim(),
          academy_id: ac.value || "", teacher_id: tc.value || "",
          nationality: (nat.value || "").trim(), memorized: (mem.value || "").trim(),
          start_date: start.value || "", status: "active",
          created_at: new Date().toISOString()
        };
        ok.disabled = true;
        save(rec).then(function () {
          close();
          try { window.__nurRefreshStudents && window.__nurRefreshStudents(); } catch (e) { }
          try { window.__nurRefreshHomeStudents && window.__nurRefreshHomeStudents(); } catch (e) { }
        }).catch(function () { ok.disabled = false; });
      };
      setTimeout(function () { name.focus(); }, 60);
    });
  }
  window.__nurOpenStudentAdd = open;

  /* أي زرار «طالب جديد» في التطبيق يفتح الفورم بدل ما يودّي على نظرة عامة */
  function hook(e) {
    var b = e.target && e.target.closest ? e.target.closest("button,a") : null;
    if (!b) return;
    if (b.closest(".nsf-ov")) return;
    var t = (b.textContent || "").trim();
    if (!/طالب جديد/.test(t)) return;
    e.preventDefault(); e.stopPropagation();
    open();
  }
  document.addEventListener("click", hook, true);

  /* الزرار الأصلي بيستخدم مستمع React — بنستبدله بنسخة مفكوكة من المستمع
     عشان ما يودّيش على «نظرة عامة» بعد أول حفظ. */
  function rebind() {
    var all = document.querySelectorAll("button,a");
    for (var i = 0; i < all.length; i++) {
      var b = all[i];
      if (b.closest(".nsf-ov") || b.getAttribute("data-nsf") === "1") continue;
      if (!/طالب جديد/.test((b.textContent || "").trim())) continue;
      var r = b.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      /* الزرار الأصلي بيتصرف لوحده (بيروح راوت) — بنعطّله ونحطّ زرار بتاعنا فوقه بالظبط */
      b.style.setProperty("pointer-events", "none", "important");
      var par = b.parentNode;
      var cs = getComputedStyle(par);
      if (cs.position === "static") par.style.position = "relative";
      var ov = document.createElement("button");
      ov.type = "button";
      ov.setAttribute("data-nsf", "1");
      ov.setAttribute("aria-label", "طالب جديد");
      ov.style.cssText = "position:absolute;z-index:40;background:transparent;border:0;padding:0;cursor:pointer;" +
        "left:" + (r.left - par.getBoundingClientRect().left) + "px;" +
        "top:" + (r.top - par.getBoundingClientRect().top) + "px;" +
        "width:" + r.width + "px;height:" + r.height + "px;";
      ov.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); open(); }, true);
      par.appendChild(ov);
    }
  }
  function boot2() { rebind(); setInterval(rebind, 1200); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot2);
  else boot2();
  window.addEventListener("hashchange", function () { setTimeout(rebind, 400); });
})();
