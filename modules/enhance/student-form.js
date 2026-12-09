/* student-form.js — فورم «طالب جديد»: يفتح من زرار الإضافة في أي شاشة، يحفظ في نفس المخزن،
   والليستة تتحدث بعد الحفظ من غير reload. */
(function () {
  "use strict";
  if (window.__nurStudentForm) return;
  window.__nurStudentForm = true;

  var CSS = [
    ".nsf-ov{position:fixed;inset:0;background:rgba(30,26,18,.45);z-index:99990;display:flex;align-items:flex-end;justify-content:center}",
    ".nsf{background:#fffdf8;width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 16px 18px;direction:rtl;font-family:inherit}",
    ".nsf h3{margin:0 0 10px;font-size:16px;font-weight:800;color:#3d3527}",
    ".nsf label{display:block;font-size:12px;color:#6b6252;margin:8px 0 3px;font-weight:600}",
    ".nsf input,.nsf select{width:100%;height:38px;border:1px solid #e6dcc4;border-radius:10px;padding:0 10px;font-size:13px;background:#fff;color:#3d3527;font-family:inherit}",
    ".nsf .row{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
    ".nsf .acts{display:flex;gap:8px;margin-top:14px}",
    ".nsf .acts button{flex:1;height:42px;border-radius:12px;font-size:14px;font-weight:700;border:0;font-family:inherit}",
    ".nsf .save{background:linear-gradient(135deg,#dcb84e,#c9a227);color:#fffdf7}",
    ".nsf .cancel{background:#f3eee1;color:#6b6252}",
    ".nsf .photo-btn{height:38px;border:1px solid #e6dcc4;border-radius:10px;background:#fff;color:#6b6252;font:inherit;font-size:13px;width:100%;cursor:pointer}",
    ".nsf .photo-in{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}"
  ].join("\n");

  function css() {
    if (document.getElementById("nsf-css")) return;
    var s = document.createElement("style"); s.id = "nsf-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function el(t, c, txt) { var n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; }
  function db() { return new Promise(function (res, rej) { window.__nurDB().then(res, rej); }); }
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
    var prevS = document.querySelector(".nsf-ov");
    if (prevS) {
      var ps = prevS.getBoundingClientRect();
      if (ps.width > 0 && ps.height > 0) return;
      if (prevS.parentNode) prevS.parentNode.removeChild(prevS);
    }
    css();
    rows().then(function (rs) {
      var acs = rs.filter(function (r) { return r.table === "academies"; }).map(function (r) { return r.value; });
      var tcs = rs.filter(function (r) { return r.table === "teachers"; }).map(function (r) { return r.value; });
      var ov = el("div", "nsf-ov");
      ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "بيانات الطالب");
      var f = el("div", "nsf");
      f.appendChild(el("h3", null, "طالب جديد"));
      function field(lbl, id, type) {
        var w = el("div");
        w.appendChild(el("label", null, lbl));
        var i = el("input"); i.id = id; i.type = type || "text";
        w.appendChild(i); f.appendChild(w); return i;
      }
      /* صورة الطالب + الصورة الرمزية + اللون — نفس ترتيب وحقول التطبيق القديم
         (photo / avatar / color في entity-fields)، وجوّه الفورم نفسه مش محقونة من برّه. */
      var photoW = el("div");
      photoW.appendChild(el("label", null, "صورة الطالب"));
      var photoIn = el("input"); photoIn.type = "file"; photoIn.accept = "image/*"; photoIn.id = "nsf-photo"; photoIn.className = "photo-in";
      var photoBtn = el("button", "photo-btn", "اختيار صورة"); photoBtn.type = "button";
      photoBtn.onclick = function () { photoIn.click(); };
      var photoPrev = el("img");
      photoPrev.style.cssText = "display:none;width:64px;height:64px;border-radius:12px;object-fit:cover;margin-top:6px";
      var photoData = "";
      photoIn.onchange = function () {
        var fl = photoIn.files && photoIn.files[0];
        if (!fl) return;
        var r = new FileReader();
        r.onload = function () { photoData = String(r.result || ""); photoPrev.src = photoData; photoPrev.style.display = "block"; };
        r.readAsDataURL(fl);
      };
      photoW.appendChild(photoBtn); photoW.appendChild(photoIn); photoW.appendChild(photoPrev); f.appendChild(photoW);

      var avField = window.__nurAvatarField ? window.__nurAvatarField("students") : null;
      if (avField && avField.node) f.appendChild(avField.node);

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
          start_date: start.value || "", status: "نشط", active: true,
          photo: photoData,
          avatar: avField ? avField.value().avatar : "",
          color: avField ? avField.value().color : "",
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

  /* أي زرار «طالب جديد» في التطبيق يفتح الفورم — بمستمع واحد على document في مرحلة capture،
     بيشتغل مهما يتعاد الرندر، وبيقطع الـ<a> الأب قبل ما يعمل navigate. */
  function isAddBtn(el) {
    if (!el || el.nodeType !== 1) return false;
    var b = el.closest ? el.closest('button,a,[role="button"]') : null;
    if (!b) return false;
    if (b.closest(".nsf-ov")) return false;
    var aria = (b.getAttribute("aria-label") || "").trim();
    var txt = (b.textContent || "").trim();
    var title = (b.getAttribute("title") || "").trim();
    return /طالب جديد/.test(aria) || /طالب جديد/.test(txt) || /طالب جديد/.test(title);
  }
  document.addEventListener("click", function (e) {
    if (!isAddBtn(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    open();
  }, true);
  document.addEventListener("pointerdown", function (e) {
    if (!isAddBtn(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  }, true);
  window.addEventListener("hashchange", function () { });
})();
