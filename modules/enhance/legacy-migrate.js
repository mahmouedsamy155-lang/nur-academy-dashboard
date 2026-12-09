/* legacy-migrate.js — تحويل اللي اتركن في جدول legacy (من استيراد قديم) للجداول الصح،
   مرة واحدة، على الجهاز، من غير أي تدخّل من المستخدم.

   ليه: استيراد ٦ ديسمبر كان بيحط المفاتيح اللي التطبيق مايعرفهاش في جدول legacy كما هي.
   بعد ما بقى لكل نوع جدول/شاشة، لازم اللي محفوظ هناك يتحوّل في مكانه.

   الأمان:
   - مفيش حذف ولا تعديل على صفوف legacy نفسها. بنقراها وبنكتب الجداول الجديدة، وبنعلّم بس.
   - لو أي خطوة فشلت، مفيش علامة "اتحوّل" → بيحاول تاني في الفتحة الجاية.
   - التحويل نفسه هو نفس كود الاستيراد (keepAll)، فمفيش نسختين من منطق التحويل.
   - الكتابة بمفاتيح ثابتة، فإعادة التشغيل مش بتكرر صفوف.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurLegacyMigrate) return;
  window.__nurLegacyMigrate = true;

  var FLAG = "meta:legacy-migrated-v1";
  /* المفاتيح اللي البناء ده بيحوّلها. أي مفتاح مش هنا بيفضل في legacy زي ما هو،
     وبيتحوّل في بناء لاحق لما جدوله يبقى موجود. */
  var SUPPORTED = ["bookSections", "bookLessons", "certTemplates", "certRecords", "docs", "gallery", "finance"];
  var SNAP = "meta:pre-legacy-migration-snapshot";
  var TABLES = ["legacy", "students", "teachers", "academies", "prices", "links", "subscriptions",
    "salaries", "lessons", "tasks", "followUps", "messages"];
  var WATCH = ["certificates", "bookSections", "bookLessons", "charges", "adjustments", "audit",
    "payments", "docs", "sections", "images", "dailyExpectations", "taskTypes", "gallery"];

  function db() { return window.__nurDB ? window.__nurDB() : Promise.reject(new Error("no db")); }

  function readAll() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readonly");
        var st = tx.objectStore("rows");
        var out = {};
        var names = TABLES.concat(WATCH);
        var left = names.length;
        names.forEach(function (t) {
          var r = st.getAll();
          r.onsuccess = function () {
            out[t] = (r.result || []).filter(function (x) { return x && x.table === t; }).map(function (x) { return x.value; });
            if (--left === 0) res(out);
          };
          r.onerror = function () { out[t] = []; if (--left === 0) res(out); };
        });
        tx.onerror = function () { rej(new Error("tx")); };
      });
    });
  }

  function hasFlag() {
    /* بنقرا صفوف legacy نفسها: لو فيه مفتاح مدعوم لسه من غير migrated_at يبقى فيه شغل */
    return db().then(function (d) {
      return new Promise(function (res) {
        var tx = d.transaction("rows", "readonly");
        var g = tx.objectStore("rows").getAll();
        g.onsuccess = function () {
          var rows = (g.result || []).filter(function (x) { return x && x.table === "legacy"; });
          var pending = rows.filter(function (x) {
            var k = x.key || (x.value && x.value.key) || x.id;
            k = String(k || "").replace(/^legacy:/, "");
            return SUPPORTED.indexOf(k) > -1 && !x.migrated_at;
          });
          res(pending.length === 0);
        };
        g.onerror = function () { res(true); };
      });
    });
  }

  function setFlag(info) {
    return db().then(function (d) {
      return new Promise(function (res) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").put({ key: FLAG, table: "meta", value: { done: true, at: new Date().toISOString(), info: info || {} } });
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    });
  }

  function markRows(keys) {
    if (!keys.length) return Promise.resolve();
    return db().then(function (d) {
      return new Promise(function (res) {
        var tx = d.transaction("rows", "readwrite");
        var st = tx.objectStore("rows");
        keys.forEach(function (k) {
          var g = st.get(k);
          g.onsuccess = function () {
            var row = g.result;
            if (!row) return;
            row.migrated_at = new Date().toISOString();
            st.put(row);
          };
        });
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    });
  }

  function parse(v) {
    if (v && typeof v === "object") return v;
    if (typeof v === "string" && v) { try { return JSON.parse(v); } catch (e) { return {}; } }
    return {};
  }

  /* بنعيد بناء الشكل القديم من الجداول الحالية + مفاتيح legacy */
  function buildInput(all) {
    var legacyKeys = [], legacyRows = [];
    (all.legacy || []).forEach(function (row) {
      var k = row.key || (row.value && row.value.key) || row.id;
      var d = row.value;
      /* شكلين للصف: التطبيق بيكتب {id,key,value}، وموديول المعاينة بيكتب {key,data} */
      if (d && typeof d === "object" && d.key === k) {
        if ("data" in d) d = d.data;
        else if ("value" in d) d = d.value;
      }
      if (!k || SUPPORTED.indexOf(k) < 0) return;
      legacyKeys.push(k);
      legacyRows.push({ key: "legacy:" + k, data: d });
    });

    var m = {};
    legacyRows.forEach(function (r) { m[r.key.slice(7)] = r.data; });

    m.students = (all.students || []).map(function (s) {
      return Object.assign({}, s, { id: s.id, name: s.name, academyId: s.academy_id || s.academyId || "", teacherId: s.teacher_id || s.teacherId || "" });
    });
    m.teachers = (all.teachers || []).map(function (t) {
      return Object.assign({}, t, { academyId: t.academy_id || t.academyId || "" });
    });
    m.academies = all.academies || [];
    m.prices = all.prices || [];
    m.links = all.links || [];
    m.subscriptions = (all.subscriptions || []).map(function (s) {
      return Object.assign({}, s, {
        studentId: s.student_id || s.studentId || "",
        teacherId: s.teacher_id || s.teacherId || "",
        academyId: s.academy_id || s.academyId || "",
        startDate: s.start_date || s.startDate || "",
        endDate: s.end_date || s.endDate || ""
      });
    });
    m.salaryRecords = (all.salaries || []).map(function (r) {
      return Object.assign({}, r, {
        teacherId: r.teacher_id || r.teacherId || "",
        studentId: r.student_id || r.studentId || "",
        academyId: r.academy_id || r.academyId || "",
        perLessonRate: r.per_lesson_rate != null ? r.per_lesson_rate : (r.perLessonRate || 0),
        startDate: r.start_date || r.startDate || "",
        endDate: r.end_date || r.endDate || ""
      });
    });
    m.lessons = (all.lessons || []).map(function (l) {
      return Object.assign({}, l, {
        seriesId: l.series_id || l.seriesId || l.id,
        studentId: l.student_id || l.studentId || "",
        teacherId: l.teacher_id || l.teacherId || "",
        academyId: l.academy_id || l.academyId || "",
        attendanceMap: parse(l.attendance_map || l.attendanceMap),
        occurrenceRecords: parse(l.occurrence_records || l.occurrenceRecords)
      });
    });
    return { m: m, legacyKeys: legacyKeys };
  }

  function countWatched(all) {
    var n = 0;
    WATCH.forEach(function (t) { n += (all[t] || []).length; });
    return n;
  }

  /* نسخة كاملة من الحالة قبل أي كتابة — لو الترحيل غلط نقدر نرجّع */
  function snapshot() {
    return db().then(function (d) {
      return new Promise(function (res) {
        var tx = d.transaction("rows", "readwrite");
        var st = tx.objectStore("rows");
        var g = st.getAll();
        g.onsuccess = function () {
          var all = g.result || [];
          var payload = { at: new Date().toISOString(), count: all.length, rows: all };
          try { st.put({ key: SNAP, table: "meta", value: payload }); } catch (e) { }
        };
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    }).catch(function () { return false; });
  }

  function countNow() {
    return readAll().then(function (all) {
      var c = {};
      WATCH.forEach(function (t) { if ((all[t] || []).length) c[t] = all[t].length; });
      return c;
    });
  }

  function log(x) { (window.__nurMigLog = window.__nurMigLog || []).push(x); }

  function run() {
    if (!window.__nurKeepAll) return;
    hasFlag().then(function (done) {
      log("hasFlag done=" + done);
      if (done) return;
      readAll().then(function (all) {
        log("legacy rows=" + ((all.legacy || []).length));
        if (!(all.legacy || []).length) return;   /* مفيش حاجة مركونة: منعملش علامة، وبنشوف تاني في الفتحة الجاية */
        var built = buildInput(all);
        var before = countWatched(all);
        log("keys=" + built.legacyKeys.join(",") + " before=" + before);
        snapshot().then(function (snapped) {
          log("snapshot=" + snapped);
          var ok = false;
          try { window.__nurKeepAll(null, built.m); ok = true; } catch (e) { ok = false; }
          if (!ok) return;                       /* مفيش علامة → محاولة تانية بعدين */
          var tries = 0;
          (function check() {
            tries++;
            readAll().then(function (now) {
              var after = countWatched(now);
              log("check try=" + tries + " before=" + before + " after=" + after);
              if (after > before || tries >= 6) {
                countNow().then(function (counts) {
                  var total = 0;
                  Object.keys(counts).forEach(function (k) { total += counts[k]; });
                  markRows(built.legacyKeys.map(function (k) { return "legacy:" + k; })).then(function () {
                    try { if (window.__nurReload) window.__nurReload(); } catch (e) { }
                    setTimeout(function () {
                      try { window.dispatchEvent(new CustomEvent("nur-data-changed")); } catch (e) { }
                    }, 200);
                    setFlag({ keys: built.legacyKeys, before: before, after: after, tries: tries, counts: counts, total: total, snapshot: snapped, at: new Date().toISOString() });
                  });
                });
              } else {
                setTimeout(check, 900);
              }
            }).catch(function () { if (tries < 6) setTimeout(check, 900); });
          })();
        });
      }).catch(function (e) { log("readAll failed: " + (e && e.message)); });
    }).catch(function (e) { log("hasFlag failed: " + (e && e.message)); });
  }

  /* بنستنى التطبيق يفتح و__nurKeepAll يتعرّف */
  var n = 0;
  (function boot() {
    n++;
    if (window.__nurKeepAll && window.__nurDB) { setTimeout(run, 1200); return; }
    if (n < 60) setTimeout(boot, 500);
  })();

  window.__nurLegacyMigrateRun = run;   /* للاختبار اليدوي */
})();
