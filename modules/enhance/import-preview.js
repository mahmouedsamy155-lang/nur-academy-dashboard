/* import-preview.js — استيراد نسخة القديم بمعاينة قبل الكتابة
   يقرا ملف noor-backup-*.json، يفحص الشكل، يعرض عدد الطلاب/المعلمين/الأكاديميات/الحصص،
   وما بيكتبش أي حاجة غير بعد تأكيد صريح. الكتابة نفسها بتتم عبر مستورد التطبيق الأصلي. */
(function () {
  "use strict";
  if (window.__nurImportPreview) return;
  window.__nurImportPreview = true;

  var LABELS = {
    academies: "الأكاديميات", teachers: "المعلمون", students: "الطلاب", lessons: "الحصص",
    subscriptions: "الاشتراكات", salaryRecords: "اتفاقيات/رواتب المعلمين", followUps: "تقارير المتابعة",
    prices: "أسعار الحصص", payments: "الدفعات", tasks: "المهام", messages: "الرسائل", activity: "سجل النشاط",
    links: "الروابط", agreements: "اتفاقيات المعلمين", reports: "تقارير المتابعة",
    taskTypes: "أنواع المهام", gallery: "الصور", galleryCategories: "أقسام الصور", docs: "المستندات",
    settings: "الإعدادات", dailyExpectations: "التوقعات اليومية", certTemplates: "قوالب الشهادات", certRecords: "سجلات الشهادات"
  };
  var KNOWN = ["academies", "teachers", "students", "lessons", "subscriptions", "salaryRecords", "followUps",
    "prices", "tasks", "messages", "activity", "links", "taskTypes", "gallery", "galleryCategories", "docs",
    "settings", "dailyExpectations", "certTemplates", "certRecords"];
  /* بتتحفظ زي ما هي ومش بتتحوّل لشاشة */
  var NOT_IMPORTED = {
    account: "بيانات الحساب",
    settings: "الإعدادات", dailyExpectations: "التوقعات اليومية", galleryCategories: "أقسام الصور"
  };

  var CSS = [
    ".nur-imp-ov{position:fixed;inset:0;background:rgba(30,24,12,.45);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px}",
    ".nur-imp-pan{background:#fff;border-radius:16px;max-width:420px;width:100%;max-height:86vh;overflow:auto;padding:16px;font-family:inherit;box-shadow:0 20px 60px rgba(0,0,0,.25)}",
    ".nur-imp-pan h3{margin:0 0 6px;font-size:16px;font-weight:800;color:#2b2419}",
    ".nur-imp-pan p{margin:0 0 10px;font-size:12px;color:#6b6252;line-height:1.6}",
    ".nur-imp-row{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;padding:5px 8px;border-radius:8px;background:#faf7ef;margin-bottom:4px}",
    ".nur-imp-row b{font-weight:800}",
    ".nur-imp-warn{background:#fff4f2;color:#b42318;border:1px solid #f5c2bd;border-radius:10px;padding:8px;font-size:12px;margin:8px 0}",
    ".nur-imp-okline{background:#eef8ee;color:#256b35;border:1px solid #bfe3c6;border-radius:10px;padding:8px;font-size:12px;margin:8px 0}",
    ".nur-imp-note{background:#fdf8e6;border:1px solid #ecdcae;border-radius:10px;padding:8px;font-size:11.5px;color:#6b5f47;margin:8px 0}",
    ".nur-imp-btns{display:flex;gap:8px;margin-top:12px}",
    ".nur-imp-btns button{flex:1;height:38px;border-radius:10px;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer}",
    ".nur-imp-ok{background:#c9a227;color:#fff;border:1px solid #c9a227}",
    ".nur-imp-no{background:#fff;color:#6b5f47;border:1px solid #e6dcc4}"
  ].join("\n");

  function css() {
    if (document.getElementById("nur-imp-css")) return;
    var s = document.createElement("style"); s.id = "nur-imp-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function main() { return document.querySelector("main") || document.body; }
  /* زر «استعادة نسخة» مش دايمًا جوه <main> (شاشة الإعدادات بتترسم في مكان
     تاني)، فبندوّر في الصفحة كلها. */
  function byText(t) {
    var bs = document.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var x = (bs[i].textContent || "").replace(/\s+/g, " ").trim();
      if (x === t || x.indexOf(t) === 0) return bs[i];
    }
    return null;
  }

  /* المعاينة لازم تقول الحقيقة: اللي بيتحوّل بيتعدّ، واللي بيتحفظ زي ما هو بيتسمّى */
  function analyze(obj) {
    var m = (obj && obj.data && typeof obj.data === "object") ? obj.data
    : (obj && obj.tables && typeof obj.tables === "object") ? obj.tables : obj;
    var counts = {}, parked = [], total = 0;
    function countOf(k) {
      var v = m[k];
      if (Array.isArray(v)) return v.length;
      if (k === "docs" && v && typeof v === "object") return Object.keys(v).length;
      return -1; /* مش سجل */
    }
    var fin = (m.finance && typeof m.finance === "object" && !Array.isArray(m.finance)) ? m.finance : null;
    var finParked = [];
    Object.keys(m).forEach(function (k) {
      if (k === "finance") {
        if (!fin) return;
        ["payments", "charges", "adjustments", "audit"].forEach(function (f) {
          if (Array.isArray(fin[f]) && fin[f].length) { counts[f] = fin[f].length; total += fin[f].length; }
        });
        return;
      }
      var n = countOf(k);
      if (NOT_IMPORTED[k]) { parked.push(NOT_IMPORTED[k]); return; }
      if (KNOWN.indexOf(k) > -1) {
        if (n > 0) { counts[k] = n; total += n; }
        return;
      }
      parked.push((LABELS[k] || k) + " (" + k + ")");
    });
    return { counts: counts, total: total, parked: parked, finParked: finParked, isApp: !!(obj && obj.tables) };
  }

  /* تقرير النقص قبل الكتابة: كل سجل ناقص حقول أساسية بيتعدّ هنا */
  function missing(obj) {
    var m = (obj && obj.data && typeof obj.data === "object") ? obj.data : obj;
    function has(o) { for (var i = 1; i < arguments.length; i++) { var v = o && o[arguments[i]]; if (v !== undefined && v !== null && String(v).trim() !== "") return true; } return false; }
    function count(list, fn) { var n = 0; (list || []).forEach(function (x) { if (x && typeof x === "object" && fn(x)) n++; }); return n; }
    var out = [];
    var st = Array.isArray(m.students) ? m.students : [];
    var noG = count(st, function (x) { return !has(x, "guardian_name", "father", "father_name", "parent_name", "mother_name", "mother"); });
    var noD = count(st, function (x) { return !has(x, "start_date", "startDate", "start"); });
    var noP = count(st, function (x) { return !has(x, "phone", "student_phone", "mobile"); });
    var noA = count(st, function (x) { return !has(x, "academy_id", "academyId"); });
    if (noG) out.push(noG + " طالب بلا ولي أمر");
    if (noD) out.push(noD + " بلا تاريخ بداية");
    if (noP) out.push(noP + " بلا هاتف");
    if (noA) out.push(noA + " بلا أكاديمية");
    var te = Array.isArray(m.teachers) ? m.teachers : [];
    var tP = count(te, function (x) { return !has(x, "phone", "teacher_phone", "mobile"); });
    var tA = count(te, function (x) { return !has(x, "academy_id", "academyId"); });
    if (tP) out.push(tP + " معلم بلا هاتف");
    if (tA) out.push(tA + " معلم بلا أكاديمية");
    var le = Array.isArray(m.lessons) ? m.lessons : [];
    var lT = count(le, function (x) { return !has(x, "teacher_id", "teacherId"); });
    var lS = count(le, function (x) { return !has(x, "student_id", "studentId"); });
    var lD = count(le, function (x) { return !has(x, "date", "lesson_date", "lessonDate"); });
    if (lT) out.push(lT + " حصة بلا معلم");
    if (lS) out.push(lS + " حصة بلا طالب");
    if (lD) out.push(lD + " حصة بلا تاريخ");
    return out;
  }

  function existing() {
    return new Promise(function (res) {
      try {
        if (!window.__nurDB) return res(null);
        window.__nurDB().then(function (d) {
          var tx = d.transaction("rows", "readonly");
          var st = tx.objectStore("rows");
          var out = {};
          var q = st.openCursor();
          q.onsuccess = function () {
            var c = q.result; if (!c) return res(out);
            var t = c.value && c.value.table;
            if (t) out[t] = (out[t] || 0) + 1;
            c.continue();
          };
          q.onerror = function () { res(null); };
        }).catch(function () { res(null); });
      } catch (e) { res(null); }
    });
  }

  /* بعد الاستيراد: مفيش حقل بيضيع.
     ١) وقت النهاية زي ما هو في الملف (هو المصدر، مش البداية + المدة).
     ٢) أي مفتاح مش معروف بيتحفظ كما هو في جدول legacy اللي التطبيق بيصدّره. */
  /* قاعدة الكتاب (nur-book) منفصلة عن قاعدة التطبيق: subjects + meta. */
  window.__nurBookImport = function (byS) {
    return new Promise(function (res) {
      var req = indexedDB.open("nur-book", 1);
      req.onupgradeneeded = function () {
        var d = req.result;
        if (!d.objectStoreNames.contains("subjects")) d.createObjectStore("subjects", { keyPath: "id" });
        if (!d.objectStoreNames.contains("meta")) d.createObjectStore("meta", { keyPath: "key" });
      };
      req.onerror = function () { res(false); };
      req.onsuccess = function () {
        var d = req.result;
        try {
          var tx = d.transaction("subjects", "readwrite");
          var st = tx.objectStore("subjects");
          Object.keys(byS).forEach(function (k) {
            var inc = byS[k];
            var g = st.get(inc.id);
            g.onsuccess = function () {
              var cur = g.result;
              if (!cur || !Array.isArray(cur.sections)) { st.put(inc); return; }
              /* دمج: نفس القسم بنفس الـid ما يتكررش، والدرس بيتحدث بمحتواه */
              inc.sections.forEach(function (s) {
                var ex = null;
                for (var i = 0; i < cur.sections.length; i++) if (String(cur.sections[i].id) === String(s.id)) ex = cur.sections[i];
                if (!ex) { cur.sections.push(s); return; }
                ex.title = ex.title || s.title;
                if (!Array.isArray(ex.lessons)) ex.lessons = [];
                s.lessons.forEach(function (l) {
                  var hit = null;
                  for (var j = 0; j < ex.lessons.length; j++) if (String(ex.lessons[j].id) === String(l.id)) hit = ex.lessons[j];
                  if (hit) { hit.title = l.title || hit.title; hit.content = l.content || hit.content; }
                  else ex.lessons.push(l);
                });
              });
              st.put(cur);
            };
          });
          tx.oncomplete = function () { res(true); };
          tx.onerror = function () { res(false); };
          tx.onabort = function () { res(false); };
        } catch (e) { res(false); }
      };
    });
  };

  function putRows(rows) {
    return window.__nurDB().then(function (d) {
      return new Promise(function (res) {
        var tx = d.transaction("rows", "readwrite");
        var st = tx.objectStore("rows");
        rows.forEach(function (r) { st.put(r); });
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    }).catch(function () { return false; });
  }
  function keepAll(file, data) {
    try {
      var m = (data && data.data && typeof data.data === "object") ? data.data : data;
      var endBy = {};
      (m.lessons || []).forEach(function (l) {
        var e = l.end_time || l.endTime || l.end || l.to || "";
        if (l && l.id && e) endBy[String(l.id)] = String(e);
      });
      /* ظرف الملف نفسه (app/version/build/exported_at/tables) مش بيانات —
         كان بيتحفظ في جدول legacy كأنه مفاتيح مجهولة */
      var ENVELOPE = ["app", "version", "build", "exported_at", "tables", "meta"];
      var unknown = [];
      Object.keys(m).forEach(function (k) {
        if (KNOWN.indexOf(k) > -1) return;
        if (ENVELOPE.indexOf(k) > -1) return;
        if (m[k] && typeof m[k] === "object" && !Array.isArray(m[k]) && (m[k].tables || m[k].exported_at)) return;
        unknown.push(k);
      });
      /* قراءة جديدة كل محاولة — الـsnapshot القديم مش بيشوف صفوف الاستيراد */
      function readRows() {
        return window.__nurDB().then(function (d) {
          return new Promise(function (res) {
            var q = d.transaction("rows", "readonly").objectStore("rows").getAll();
            q.onsuccess = function () { res(q.result || []); };
            q.onerror = function () { res([]); };
          });
        }).catch(function () { return []; });
      }
      /* التطبيق بيستورد بشكل غير متزامن — بنستنى لحد ما صفوف الحصص تظهر */
      var tries = 0;
      function attempt() {
        tries++;
        readRows().then(function (rows) {
          var patch = [], seen = 0;
          rows.forEach(function (r) {
            if (r.table !== "lessons" || !r.value) return;
            var e = endBy[String(r.value.id)];
            if (!e) return;
            seen++;
            if (r.value.end_time === e) return;
            r.value.end_time = e;
            patch.push(r);
          });
          var need = Object.keys(endBy).length;
          if (seen < need && tries < 8) { setTimeout(attempt, 800); }
          if (patch.length) putRows(patch);
        });
      }
      /* مكتبة الصور عند القديم = gallery (عناصر ليها category) → جدول images بتاعنا */
      var imgs = [];
      if (Array.isArray(m.gallery)) {
        m.gallery.forEach(function (it, i) {
          if (!it || typeof it !== "object") return;
          var src = it.data || it.url || it.src || it.image || it.path || "";
          if (!src) return;
          imgs.push({
            key: "images:" + (it.id || ("g" + i)),
            table: "images",
            value: {
              id: it.id || ("g" + i),
              name: it.name || it.title || ("صورة " + (i + 1)),
              section: it.category || it.section || "أخرى",
              data: src,
              created_at: it.created_at || it.date || ""
            }
          });
        });
      }
      if (imgs.length) putRows(imgs);

      /* أقسام المهام: taskTypes (ليستة نصوص في القديم) + أي section جوه المهام */
      var secNames = [];
      function addSec(n) {
        n = String(n || "").trim();
        if (!n) return;
        if (secNames.indexOf(n) > -1) return;
        secNames.push(n);
      }
      if (Array.isArray(m.taskTypes)) {
        m.taskTypes.forEach(function (t) {
          if (typeof t === "string") addSec(t);
          else if (t && typeof t === "object") addSec(t.name || t.title || t.section || "");
        });
      }
      (m.tasks || []).forEach(function (t) { if (t && t.section) addSec(t.section); });
      var secRows = secNames.map(function (n, i) {
        return { key: "sections:" + n, table: "sections", value: { id: n, name: n, order: i } };
      });
      if (secRows.length) putRows(secRows);

      /* مستندات: docs أوبجكت (مفتاح = اسم المستند، قيمة نص) أو ليستة */
      var docRows = [];
      function addDoc(name, body, id) {
        if (typeof body !== "string" || !body.trim()) return;
        var key = String(name || id || "").trim();
        if (!key) return;
        docRows.push({ key: "docs:" + (id || key), table: "docs", value: { id: id || key, name: key, body: body } });
      }
      if (m.docs && typeof m.docs === "object" && !Array.isArray(m.docs)) {
        Object.keys(m.docs).forEach(function (k) { addDoc(k, m.docs[k], k); });
      } else if (Array.isArray(m.docs)) {
        m.docs.forEach(function (d, i) {
          if (d && typeof d === "object") addDoc(d.name || d.title || ("مستند " + (i + 1)), d.body || d.text || d.content, d.id || ("d" + i));
        });
      }
      if (docRows.length) putRows(docRows);

      /* finance.payments → جدول payments (سجل الدفعات) */
      var payRows = [];
      var fin = (m.finance && typeof m.finance === "object" && !Array.isArray(m.finance)) ? m.finance : null;
      if (fin && Array.isArray(fin.payments)) {
        /* اسم الجهة محفوظ وقت الاستيراد (مش lookup وقت العرض) */
        function nameOf(list, id, keys) {
          for (var q = 0; q < (list || []).length; q++) {
            var it = list[q];
            if (!it || String(it.id) !== String(id)) continue;
            for (var w = 0; w < keys.length; w++) { var v = it[keys[w]]; if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim(); }
          }
          return "";
        }
        /* القديم بيحفظ recordId (سجل الاشتراك/الراتب)، والتطبيق بيستعمل party_id = id الشخص.
           فبنحلّ السجل لصاحبه الصح، والاسم محفوظ وقت الاستيراد. */
        function partyOf(pm) {
          var rid = pm.recordId || pm.record_id || "";
          if (pm.target === "salary") {
            var rec = (m.salaryRecords || []).filter(function (x) { return x && String(x.id) === String(rid); })[0];
            var tid = rec ? (rec.teacher_id || rec.teacherId || "") : "";
            if (!tid && nameOf(m.teachers, rid, ["name", "full_name", "teacher_name"])) tid = rid;
            return { id: tid || rid || "", name: nameOf(m.teachers, tid, ["name", "full_name", "teacher_name"]) };
          }
          if (pm.target === "subscription") {
            var sub = (m.subscriptions || []).filter(function (x) { return x && String(x.id) === String(rid); })[0];
            var sid = sub ? (sub.student_id || sub.studentId || sub.student || "") : "";
            if (!sid && nameOf(m.students, rid, ["name", "full_name", "student_name"])) sid = rid;
            return { id: sid || rid || "", name: nameOf(m.students, sid, ["name", "full_name", "student_name"]) };
          }
          return { id: pm.party_id || rid || "", name: "" };
        }
        fin.payments.forEach(function (pm, i) {
          if (!pm || typeof pm !== "object") return;
          var id = pm.id || ("pay" + i);
          var kind = pm.kind || (pm.target === "salary" ? "صرف" : (pm.target === "subscription" ? "تحصيل" : ""));
          payRows.push({
            key: "payments:" + id,
            table: "payments",
            value: {
              id: id,
              kind: kind,
              amount: Number(pm.amount) || 0,
              date: pm.date || pm.createdAt || "",
              method: pm.method || "",
              notes: pm.notes || "",
              actor: pm.actor || "",
              created_at: pm.createdAt || pm.created_at || "",
              party_id: (function () { var p2 = partyOf(pm); return p2.id; })(),
              party_name: (function () { var p2 = partyOf(pm); return pm.party_name || p2.name; })(),
              target: pm.target || "",
              record_id: pm.recordId || "",
              cycle_id: pm.cycleId || ""
            }
          });
        });
      }
      if (payRows.length) putRows(payRows);

      /* finance.charges → جدول charges (نفس شكل التطبيق: كل حصة = رسم مستحق)
         finance.adjustments → جدول adjustments (تحديد آخر حصة وصل إليها الطالب)
         finance.audit → جدول audit (سجل التدقيق المالي) */
      var chRows = [], adjRows = [], audRows = [];
      function str(v) { return v === undefined || v === null ? "" : String(v); }
      if (fin && Array.isArray(fin.charges)) {
        fin.charges.forEach(function (ch, i) {
          if (!ch || typeof ch !== "object") return;
          var id = str(ch.id) || ("chg" + i);
          chRows.push({
            key: "charges:" + id,
            table: "charges",
            value: {
              id: id,
              lesson_id: str(ch.lessonId || ch.lesson_id),
              occurrence_key: str(ch.occurrenceKey || ch.occurrence_key),
              date: str(ch.date),
              student_id: str(ch.studentId || ch.student_id),
              teacher_id: str(ch.teacherId || ch.teacher_id),
              academy_id: str(ch.academyId || ch.academy_id),
              subscription_id: str(ch.subscriptionId || ch.subscription_id),
              salary_record_id: str(ch.salaryRecordId || ch.salary_record_id),
              amount: Number(ch.amount) || 0,
              active: ch.active !== false,
              created_at: str(ch.createdAt || ch.created_at),
              source: "legacy"
            }
          });
        });
      }
      if (fin && Array.isArray(fin.adjustments)) {
        fin.adjustments.forEach(function (ad, i) {
          if (!ad || typeof ad !== "object") return;
          var id = str(ad.id) || ("adj" + i);
          adjRows.push({
            key: "adjustments:" + id,
            table: "adjustments",
            value: {
              id: id,
              student_id: str(ad.studentId || ad.student_id),
              academy_id: str(ad.academyId || ad.academy_id),
              subscription_id: str(ad.subscriptionId || ad.subscription_id),
              executed: Number(ad.executed) || 0,
              actor: str(ad.actor),
              date: str(ad.date),
              baseline_keys: JSON.stringify(ad.baselineKeys || []),
              archived_keys: JSON.stringify(ad.archivedKeys || []),
              created_at: str(ad.createdAt || ad.created_at || ad.date),
              source: "legacy"
            }
          });
        });
      }
      if (fin && Array.isArray(fin.audit)) {
        fin.audit.forEach(function (au, i) {
          if (!au || typeof au !== "object") return;
          var id = str(au.id) || ("aud" + i);
          audRows.push({
            key: "audit:" + id,
            table: "audit",
            value: {
              id: id,
              record_id: str(au.recordId || au.record_id),
              action: str(au.action),
              at: str(au.at || au.date),
              actor: str(au.actor),
              before: JSON.stringify(au.before === undefined ? null : au.before),
              after: JSON.stringify(au.after === undefined ? null : au.after),
              source: "legacy"
            }
          });
        });
      }
      if (chRows.length) putRows(chRows);
      if (adjRows.length) putRows(adjRows);
      if (audRows.length) putRows(audRows);

      /* الشهادات: مصدر واحد للحقيقة هو جدول certificates (شاشة «الشهادات
         الصادرة» هي اللي بتقراه). القوالب القديمة بتتحول لنفس الجدول كسجل
         بعنوان «قالب شهادة» عشان تفتح وتتطبع من غير ما تضيع. */
      /* الكتاب: أقسام ودروس القديم بنفس شكله (bookSections/bookLessons)
         عشان شاشة «كتاب الأكاديمية» تقراها زي القديم بالحرف. */
      var bsec = Array.isArray(m.bookSections) ? m.bookSections : [];
      var bles = Array.isArray(m.bookLessons) ? m.bookLessons : [];
      var bookRows = [];
      bsec.forEach(function (s, i) {
        if (!s || typeof s !== "object") return;
        var id = String(s.id || ("bs-" + i));
        bookRows.push({ key: "bookSections:" + id, table: "bookSections", value: { id: id, subjectId: String(s.subjectId || s.subject || ""), title: s.title || "" } });
      });
      bles.forEach(function (l, i) {
        if (!l || typeof l !== "object") return;
        var id = String(l.id || ("bl-" + i));
        bookRows.push({ key: "bookLessons:" + id, table: "bookLessons", value: { id: id, subjectId: String(l.subjectId || l.subject || ""), sectionId: String(l.sectionId || l.section || ""), title: l.title || "", content: l.content || "" } });
      });
      if (bookRows.length) putRows(bookRows);

      var tplRows = [];
      (m.certTemplates || []).forEach(function (it, i) {
        if (!it || typeof it !== "object") return;
        var id = it.id || ("tpl-" + i);
        tplRows.push({
          key: "certificates:" + id,
          table: "certificates",
          value: {
            id: id,
            title: "قالب شهادة" + (it.name ? " — " + it.name : ""),
            student_name: null,
            body: JSON.stringify({
              items: it.items || [],
              bg: it.bg || "",
              bgImage: it.image || it.bgImage || it.dataUrl || ""
            }),
            date: "",
            legacy: it
          }
        });
      });
      if (tplRows.length) putRows(tplRows);

      /* سجلات الشهادات لازم تدخل جدول certificates اللي شاشة «الشهادات الصادرة»
         بتقرا منه: {title, student_name, body(JSON نص), date}. */
      var issued = [];
      function stuNameOf(it) {
        var n = it.studentName || it.student_name || it.student || it.name || "";
        if (n) return String(n);
        var sid = it.studentId || it.student_id || "";
        if (!sid) return "";
        var list = m.students || [];
        for (var i2 = 0; i2 < list.length; i2++) {
          if (list[i2] && String(list[i2].id) === String(sid)) return String(list[i2].name || "");
        }
        return "";
      }
      (m.certRecords || []).forEach(function (it, i) {
        if (!it || typeof it !== "object") return;
        var id = it.id || ("cert-" + i);
        var items = it.items || it.fields || it.rows || [];
        var bg = it.bg || it.background || "";
        var img = it.image || it.bgImage || it.dataUrl || it.png || it.src || "";
        issued.push({
          key: "certificates:" + id,
          table: "certificates",
          value: {
            id: id,
            title: it.title || it.templateName || it.certTitle || "شهادة تقدير",
            student_name: stuNameOf(it),
            body: JSON.stringify({ items: items, bg: bg, bgImage: img }),
            date: it.date || it.issueDate || it.issuedAt || it.createdAt || "",
            legacy: it
          }
        });
      });
      if (issued.length) putRows(issued);

      /* لوجو الأكاديمية: القيمة اللي مش صورة صالحة بتطلع مربع مكسور في الهيدر.
         بنسيب الصور الحقيقية (data:/http/blob) وبنشيل أي نص غريب. */
      var logoFix = [];
      (m.academies || []).forEach(function (a) {
        if (!a || typeof a !== "object") return;
        var lg = a.logo || a.logo_url || a.avatar || "";
        if (!lg || /^(data:|https?:|blob:|\.\/)/i.test(String(lg))) return;
        logoFix.push({ key: "academies:" + a.id, table: "academies", value: null, clearLogo: true, id: a.id });
      });
      if (logoFix.length) {
        var logoTries = 0;
        (function fixLogo() {
          logoTries++;
          var left = 0;
          window.__nurDB().then(function (d) {
            try {
              var tx = d.transaction("rows", "readwrite");
              var st2 = tx.objectStore("rows");
              logoFix.forEach(function (r) {
                var g = st2.get(r.key);
                g.onsuccess = function () {
                  var row = g.result;
                  if (!row || !row.value) { left++; return; }
                  row.value.logo_url = "";
                  if (row.value.avatar && !/^(data:|https?:|blob:)/i.test(String(row.value.avatar))) row.value.avatar = "";
                  st2.put(row);
                };
              });
            } catch (e) { }
          }).then(function () {
            if (left && logoTries < 8) setTimeout(fixLogo, 700);
          });
        })();
      }

      var extra = unknown.map(function (k) {
        return { key: "legacy:" + k, table: "legacy", value: { key: k, data: m[k] } };
      });
      if (extra.length) putRows(extra);
      setTimeout(attempt, 600);
    } catch (e) { }
  }


  /* نفس كود التحويل بيستخدمه مسار الترحيل في المكان (legacy-migrate.js) */
  window.__nurKeepAll = keepAll;

  /* ====================== حماية الملفات التالفة ======================
     ملف غلط أو ناقص مايكسرش التطبيق: بنتحقق من الحجم والشكل قبل أي معالجة،
     وبأي حال بنطلع برسالة وقفل — صفر كتابة وصفر إعادة تحميل. */
  var MAX_BYTES = 8 * 1024 * 1024;
  var MAX_NODES = 200000;
  var MAX_DEPTH = 40;

  function shapeProblem(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return "الملف مش كائن بيانات صالح.";
    var keys = Object.keys(data);
    if (!keys.length) return "الملف فاضي.";
    if (keys.length > 200) return "الملف كبير أو تالف (مفاتيح أكتر من الحد).";
    var known = keys.filter(function (k) {
      return KNOWN.indexOf(k) > -1 || k === "data" || k === "tables";
    });
    if (!known.length) return "مفيش بيانات معروفة في الملف.";
    /* مسح محدود: سقف لعدد العُقد وعمق الشجرة، عشان ملف ملولب مايعلّقش الصفحة */
    var nodes = 0, stack = [[data, 1]];
    while (stack.length) {
      var it = stack.pop(), v = it[0], d = it[1];
      nodes++;
      if (nodes > MAX_NODES) return "الملف كبير أو تالف (سجلات أكتر من الحد).";
      if (d > MAX_DEPTH) return "الملف كبير أو تالف (تداخل أعمق من الحد).";
      if (Array.isArray(v)) {
        for (var i = 0; i < v.length; i++) {
          if (v[i] && typeof v[i] === "object") stack.push([v[i], d + 1]);
        }
      } else if (v && typeof v === "object") {
        for (var k in v) {
          if (!Object.prototype.hasOwnProperty.call(v, k)) continue;
          var c = v[k];
          if (c && typeof c === "object") stack.push([c, d + 1]);
        }
      }
    }
    return "";
  }

  /* رسالة واحدة + إغلاق. مفيش alert، ومفيش أي كتابة. */
  function badFile(msg) {
    try {
      var old = document.querySelector(".nur-imp-ov");
      if (old) old.remove();
      var ov = document.createElement("div");
      ov.className = "nur-imp-ov";
      var pan = document.createElement("div");
      pan.className = "nur-imp-pan";
      pan.innerHTML = "<h3>الملف غير صالح أو ناقص</h3><div class='nur-imp-warn'>" +
        msg + "</div><div class='nur-imp-btns'><button class='nur-imp-no'>إغلاق</button></div>";
      ov.appendChild(pan);
      document.body.appendChild(ov);
      pan.querySelector(".nur-imp-no").onclick = function () { ov.remove(); };
      ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove(); });
    } catch (e) { }
  }

  /* قراءة الملف + فحصه، وبعدها بس المعاينة */
  function readAndCheck(file, onOk) {
    if (!file) return;
    if (file.size > MAX_BYTES) { badFile("الملف كبير أكتر من " + Math.round(MAX_BYTES / 1048576) + " ميجا."); return; }
    var fr = new FileReader();
    fr.onerror = function () { badFile("مش قادر أقرا الملف."); };
    fr.onload = function () {
      var data;
      try { data = JSON.parse(String(fr.result)); }
      catch (e) { badFile("الملف مش JSON سليم."); return; }
      /* نسخة التطبيق القديم ملفها JSON عادي. لكن لو وصل ملف فيه قيمة التخزين
         المضغوطة بتاعته (noor-lz-parts-v1:) بنقولها بصراحة بدل «ملف غير صالح». */
      if (typeof data === "string" && /^noor-lz/.test(data)) {
        badFile("الملف ده نسخة التخزين المضغوطة بتاعة التطبيق القديم، مش ملف النسخة الاحتياطية. " +
          "من التطبيق القديم: الإعدادات ← النسخ الاحتياطي والاستعادة ← «حفظ نسخة في ملفات الجهاز».");
        return;
      }
      /* قوالب الشهادات وسجلاتها في نسخة القديم على **جذر** الملف
         (`templates`/`records`)، مش جوه `data` — بنرفعهم لمفاتيح معروفة
         عشان يتحفظوا في جداول `certTemplates`/`certRecords`. */
      try {
        var rootTpl = Array.isArray(data.templates) ? data.templates : null;
        var rootRec = Array.isArray(data.records) ? data.records : null;
        if (rootTpl && rootTpl.length) data.certTemplates = rootTpl;
        if (rootRec && rootRec.length) data.certRecords = rootRec;
        if (data.data && typeof data.data === "object") {
          if (rootTpl && rootTpl.length) data.data.certTemplates = rootTpl;
          if (rootRec && rootRec.length) data.data.certRecords = rootRec;
        }
      } catch (e) { }
      var bad = shapeProblem(data);
      if (bad) { badFile(bad); return; }
      onOk(data);
    };
    try { fr.readAsText(file); } catch (e) { badFile("مش قادر أقرا الملف."); }
  }

  function panel(file, data, ex) {
    var ov = document.createElement("div");
    ov.className = "nur-imp-ov";
    var pan = document.createElement("div");
    pan.className = "nur-imp-pan";
    var a = analyze(data);
    var h = "<h3>معاينة الاستيراد</h3>";
    h += "<p>" + (file.name || "ملف") + " — " + (a.isApp ? "نسخة تطبيقنا" : "نسخة التطبيق القديم") + "</p>";
    if (a.isApp) {
      var t = (data.tables && typeof data.tables === "object") ? Object.keys(data.tables).length : 0;
      h += "<div class='nur-imp-row'><span>جداول</span><b>" + t + "</b></div>";
    } else {
      Object.keys(a.counts).forEach(function (k) {
        if (!a.counts[k]) return;
        h += "<div class='nur-imp-row'><span>" + (LABELS[k] || k) + "</span><b>" + a.counts[k] + "</b></div>";
      });
    }
    /* سطر أخضر: اللي اتحوّل فعلاً */
    if (!a.isApp && a.total) {
      h += "<div class='nur-imp-okline'>اتحوّل: " + a.total + " سجل</div>";
    }
    /* تقرير النقص قبل الكتابة */
    if (!a.isApp) {
      var miss = missing(data);
      if (miss.length) {
        h += "<div class='nur-imp-note'>نقص في بعض السجلات: " + miss.join(" · ") + "</div>";
      }
    }
    /* سطر أصفر واحد لكل حاجة هتتحفظ كما هي — مفيش حقل بيضيع */
    if (!a.isApp && a.parked.length) {
      h += "<div class='nur-imp-note'>مش هتتحوّل لشاشة جوه التطبيق (هتتحفظ كما هي): " +
        a.parked.join(" · ") + "</div>";
    }
    if (!a.isApp && a.finParked && a.finParked.length) {
      h += "<div class='nur-imp-note'>قيود مالية هتتحفظ كما هي ومش هتتحوّل لشاشة: " + a.finParked.join(" · ") + "</div>";
    }
    if (ex) {
      var have = [];
      ["students", "teachers", "academies", "lessons"].forEach(function (k) {
        if (ex[k]) have.push(LABELS[k] + " " + ex[k]);
      });
      if (have.length) h += "<div class='nur-imp-warn'>عندك بيانات موجودة: " + have.join(" · ") +
        ". السجلات اللي ليها نفس الـid هتتحدّث، والباقي هيتضاف.</div>";
    }
    var reject = !a.isApp && !a.total;
    if (reject) h += "<div class='nur-imp-warn'>مفيش بيانات معروفة في الملف — مش هيتكتب أي حاجة.</div>";
    h += reject
      ? "<div class='nur-imp-btns'><button class='nur-imp-no'>إغلاق</button></div>"
      : "<div class='nur-imp-btns'><button class='nur-imp-no'>إلغاء</button><button class='nur-imp-ok'>تأكيد الاستيراد</button></div>";
    pan.innerHTML = h;
    ov.appendChild(pan);
    document.body.appendChild(ov);
    pan.querySelector(".nur-imp-no").onclick = function () { ov.remove(); };
    var ok = pan.querySelector(".nur-imp-ok");
    if (ok) ok.onclick = function () {
      pan.querySelectorAll("button").forEach(function (b) { b.disabled = true; b.style.opacity = ".6"; });
      var p2 = document.createElement("div");
      p2.className = "nur-imp-okline";
      p2.textContent = "جاري الاستيراد…";
      pan.appendChild(p2);
      setTimeout(function () {
        ov.remove();
        handToApp(file);
        keepAll(file, data);
      }, 60);
    };
    ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove(); });
  }

  var BYPASS = false;
  function handToApp(file) {
    var inp = main().querySelector("input[type=file][accept*='json']");
    if (!inp) { window.__nurSay({ body: "مش لاقي زر استعادة نسخة في التطبيق." }); return; }
    try {
      var dt = new DataTransfer();
      dt.items.add(file);
      inp.files = dt.files;
      BYPASS = true;
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      setTimeout(function () { BYPASS = false; }, 1500);
    } catch (e) {
      window.__nurSay({ body: "تعذّر تمرير الملف للتطبيق: " + e.message });
    }
  }


  /* نسخة احتياطية حقيقية: ملف JSON فيه كل الجداول، ينفع يترجع بالاستيراد
     (نفس شكل نسخة التطبيق: {tables:{...}}). مفيش سحابة ولا مزامنة هنا. */
  function exportAll() {
    window.__nurDB().then(function (db) {
      var q = db.transaction("rows", "readonly").objectStore("rows").getAll();
      q.onsuccess = function () {
        var tables = {};
        (q.result || []).forEach(function (r) {
          if (!r || !r.value) return;
          var t = r.table || "records";
          if (!tables[t]) tables[t] = [];
          tables[t].push(r.value);
        });
        var bEl = document.querySelector("[data-build]");
        var payload = { app: "nur-dash", version: 2, exported_at: new Date().toISOString(),
          build: (bEl && bEl.getAttribute("data-build")) || "", tables: tables };
        var blob = new Blob([JSON.stringify(payload, null, 1)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "nur-backup-" + new Date().toISOString().slice(0, 10) + ".json";
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { try { URL.revokeObjectURL(a.href); a.remove(); } catch (e) { } }, 5000);
      };
    }).catch(function () { });
  }

  window.__nurExportAll = exportAll;

  function run() {
    var anchor = byText("استعادة نسخة");
    if (!anchor || !anchor.parentElement) return;
    if (anchor.parentElement.querySelector(".nur-imp-btn")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "nur-imp-btn";
    b.textContent = "استيراد مع معاينة";
    b.style.cssText = "height:36px!important;padding:0 14px!important;border-radius:10px!important;border:1px solid #c9a227!important;background:#fff!important;color:#8a6d1f!important;font-family:inherit!important;font-size:12.5px!important;font-weight:800!important;cursor:pointer!important";
    var f = document.createElement("input");
    f.type = "file"; f.accept = "application/json,.json"; f.style.display = "none";
    f.setAttribute("data-nur-imp", "1");
    f.onchange = function () {
      var file = f.files && f.files[0];
      if (!file) return;
      readAndCheck(file, function (data) {
        existing().then(function (ex) { panel(file, data, ex); })
          .catch(function () { badFile("مش قادر أقرا البيانات الموجودة."); });
      });
      f.value = "";
    };
    b.onclick = function () { f.click(); };
    anchor.parentElement.insertBefore(b, anchor.nextSibling);
    anchor.parentElement.appendChild(f);
  }

  /* كل مسار استيراد يمر من المعاينة — حتى input التطبيق الأصلي */
  function guard() {
    document.addEventListener("change", function (e) {
      var inp = e.target;
      if (!inp || inp.tagName !== "INPUT" || inp.type !== "file") return;
      if (inp.getAttribute("data-nur-imp") === "1") return;
      /* ملفات السبورة/الأدوات ليها قارئها الخاص — مش نسخة احتياطية */
      if (inp.hasAttribute("data-nur-board-open") || (inp.closest && inp.closest(".bp-overlay"))) return;
      /* صور مكتبة الصور ليها قارئها — مش نسخة احتياطية */
      if (inp.getAttribute("data-nur-img") === "1") return;
      if (BYPASS) return;
      var file = inp.files && inp.files[0];
      if (!file) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      readAndCheck(file, function (data) {
        existing().then(function (ex) { panel(file, data, ex); })
          .catch(function () { badFile("مش قادر أقرا البيانات الموجودة."); });
      });
    }, true);
  }

  var t = null;
  function soon() { if (t) return; t = setTimeout(function () { t = null; try { run(); } catch (e) {} }, 400); }
  function boot() {
    css(); run(); guard();
    try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    setInterval(run, 1800);
    window.addEventListener("hashchange", function () { setTimeout(run, 400); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
