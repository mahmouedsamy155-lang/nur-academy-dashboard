/* ============================================================
   finance-legacy.js — شاشة «الرواتب والاشتراكات» بمحرك التطبيق القديم.

   القواعد منقولة من كود القديم نفسه (tools/legacy-engine/reference.js):
     - الحصص المحتسبة = كل occurrence حاضر أو غياب بأجر، مش تجريبي.
     - «تحديد آخر حصة» (adjustments) بيغيّر العدّ: executed + الجديد - القديم.
     - المدفوع = اللي متسجل في السجل (paid) + مجموع دفعات payments المرتبطة بالسجل.
     - مستحق المعلم = مجموع رسوم الحصص النشطة لاتفاقه ناقص الخصومات (أو السعر الثابت لو مش اتفاق).
     - الحالة: paid / partial / unpaid.

   كل رقم هنا لازم يطابق نفس المعادلة في القديم. المرجع والمقارنة في tools/legacy-engine/.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurFinanceLegacy) return;
  window.__nurFinanceLegacy = true;

  var CUR = "$";

  /* ---------- قراءة البيانات ---------- */
  function loadRows() {
    return window.__nurDB().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readonly");
        var st = tx.objectStore("rows");
        var g = st.getAll();
        g.onsuccess = function () {
          var all = g.result || [];
          var t = {};
          all.forEach(function (r) {
            if (!r || !r.table) return;
            (t[r.table] = t[r.table] || []).push(r.value);
          });
          res(t);
        };
        g.onerror = function () { rej(new Error("read")); };
      });
    });
  }

  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function parse(v) {
    if (v && typeof v === "object") return v;
    if (typeof v === "string" && v) { try { return JSON.parse(v); } catch (e) { return {}; } }
    return {};
  }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function today() { return iso(new Date()); }
  function money(n) { return (Math.round(num(n) * 100) / 100).toLocaleString("ar-EG") + " " + CUR; }
  function dstr(s) {
    if (!s) return "—";
    var p = String(s).slice(0, 10).split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : String(s);
  }

  /* ---------- تجهيز البيانات بالشكل اللي المحرك بيفهمه ---------- */
  function shape(t) {
    var students = (t.students || []).map(function (s) {
      return Object.assign({}, s, {
        academyId: s.academy_id || s.academyId || "",
        teacherId: s.teacher_id || s.teacherId || ""
      });
    });
    var teachers = (t.teachers || []).map(function (x) {
      return Object.assign({}, x, { academyId: x.academy_id || x.academyId || "" });
    });
    var subs = (t.subscriptions || []).map(function (s) {
      return Object.assign({}, s, {
        studentId: s.student_id || s.studentId || "",
        teacherId: s.teacher_id || s.teacherId || "",
        academyId: s.academy_id || s.academyId || "",
        startDate: s.start_date || s.startDate || "",
        endDate: s.end_date || s.endDate || "",
        kind: s.kind || "package",
        lessons: num(s.lessons),
        amount: num(s.amount),
        paid: num(s.paid)
      });
    });
    var salaries = (t.salaries || []).map(function (r) {
      return Object.assign({}, r, {
        teacherId: r.teacher_id || r.teacherId || "",
        studentId: r.student_id || r.studentId || "",
        academyId: r.academy_id || r.academyId || "",
        perLessonRate: r.per_lesson_rate != null ? num(r.per_lesson_rate) : num(r.perLessonRate),
        rate: r.rate != null ? num(r.rate) : (r.per_lesson_rate != null ? num(r.per_lesson_rate) : (r.perLessonRate != null ? num(r.perLessonRate) : 0)),
        deductions: num(r.deductions),
        startDate: r.start_date || r.startDate || "",
        endDate: r.end_date || r.endDate || "",
        financeAgreement: r.financeAgreement !== false,
        lessons: num(r.lessons)
      });
    });
    var lessons = (t.lessons || []).map(function (l) {
      return Object.assign({}, l, {
        seriesId: l.series_id || l.seriesId || l.id,
        studentId: l.student_id || l.studentId || "",
        teacherId: l.teacher_id || l.teacherId || "",
        academyId: l.academy_id || l.academyId || "",
        attendance: l.attendance || "",
        trial: !!l.trial,
        attendanceMap: parse(l.attendance_map || l.attendanceMap),
        occurrenceRecords: parse(l.occurrence_records || l.occurrenceRecords),
        priceMap: parse(l.price_map || l.priceMap)
      });
    });
    var payments = (t.payments || []).map(function (p) {
      return Object.assign({}, p, {
        target: p.target || (p.kind === "صرف" ? "salary" : "subscription"),
        recordId: p.recordId || p.record_id || "",
        amount: num(p.amount),
        date: String(p.date || "").slice(0, 10)
      });
    });
    return {
      students: students, teachers: teachers, academies: t.academies || [],
      subscriptions: subs, salaryRecords: salaries, lessons: lessons,
      agreements: (t.agreements || []).map(function (a) {
        return Object.assign({}, a, {
          teacherId: a.teacher_id || a.teacherId || "",
          studentId: a.student_id || a.studentId || "",
          rate: num(a.rate), paid: num(a.paid), status: a.status || "active"
        });
      }),
      prices: t.prices || [], links: t.links || [],
      payments: payments,
      charges: (t.charges || []).map(function (c) {
        return Object.assign({}, c, {
          active: c.active !== false,
          amount: num(c.amount),
          salaryRecordId: c.salary_record_id || c.salaryRecordId || "",
          subscriptionId: c.subscription_id || c.subscriptionId || "",
          occurrenceKey: c.occurrence_key || c.occurrenceKey || "",
          date: String(c.date || "").slice(0, 10)
        });
      }),
      adjustments: (t.adjustments || []).map(function (a) {
        return Object.assign({}, a, {
          studentId: a.student_id || a.studentId || "",
          academyId: a.academy_id || a.academyId || "",
          subscriptionId: a.subscription_id || a.subscriptionId || "",
          executed: num(a.executed),
          date: String(a.date || "").slice(0, 10),
          baselineKeys: (function () { var v = a.baseline_keys || a.baselineKeys; return Array.isArray(v) ? v : parse(v) || []; })(),
          archivedKeys: (function () { var v = a.archived_keys || a.archivedKeys; return Array.isArray(v) ? v : parse(v) || []; })()
        });
      }),
      audit: (t.audit || []).map(function (x) {
        return Object.assign({}, x, {
          recordId: x.record_id || x.recordId || "",
          at: x.at || x.date || "",
          action: x.action || ""
        });
      })
    };
  }

  /* ---------- المحرك ---------- */
  function keyOf(lesson, date) {
    return (lesson.seriesId || lesson.id) + "|" + lesson.studentId + "|" + date;
  }

  /* كل occurrence للحصة في يوم معيّن — نفس منطق De في القديم (بدون تكرار) */
  function datesOf(lesson) {
    var out = {};
    if (lesson.date) out[String(lesson.date).slice(0, 10)] = 1;
    Object.keys(lesson.attendanceMap || {}).forEach(function (d) { out[d] = 1; });
    Object.keys(lesson.occurrenceRecords || {}).forEach(function (d) { out[d] = 1; });
    return Object.keys(out).filter(Boolean).sort();
  }

  function currentSub(data, studentId, academyId, date) {
    var list = data.subscriptions.filter(function (s) {
      return s.studentId === studentId && (s.kind !== "hour" || s.financeManaged) && s.lessons > 0 &&
        (!s.academyId || s.academyId === academyId) && s.startDate <= date;
    });
    if (!list.length) return null;
    var latest = list.map(function (s) { return s.startDate; }).sort().pop();
    var same = list.filter(function (s) { return s.startDate === latest; });
    if (same.length > 1 && same.every(function (s) { return s.financeManaged; })) {
      var mx = Math.max.apply(null, same.map(function (s) { return num(s.cycleNumber) || 1; }));
      same = same.filter(function (s) { return (num(s.cycleNumber) || 1) === mx; });
    }
    return same.length === 1 ? same[0] : null;
  }

  /* الحضور اللي بيتحسب منفّذ */
  function counts(att) { return att === "present" || att === "absent_paid"; }

  function occurrences(data) {
    var map = {};
    data.lessons.forEach(function (lesson) {
      datesOf(lesson).forEach(function (date) {
        var att = (lesson.attendanceMap || {})[date];
        if (att === undefined) att = (date === String(lesson.date || "").slice(0, 10)) ? lesson.attendance : "";
        var rec = (lesson.occurrenceRecords || {})[date];
        if (!att && !rec) return;
        var sub = rec && rec.subscriptionId ? rec.subscriptionId : ((currentSub(data, lesson.studentId, lesson.academyId, date) || {}).id || "");
        var o = { lesson: lesson, date: date, attendance: att, subscriptionId: sub, number: rec && rec.number };
        var k = keyOf(lesson, date);
        var cur = map[k];
        if (!cur || (!cur.attendance && att)) map[k] = o;
        else if (cur.attendance && att && cur.attendance !== att) map[k] = Object.assign({}, cur, { attendance: "pending" });
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
      var x = a.date + (a.lesson.time || ""), y = b.date + (b.lesson.time || "");
      return x.localeCompare(y) || String(a.lesson.id).localeCompare(String(b.lesson.id));
    });
  }

  function executedOccurrences(data) {
    return occurrences(data).filter(function (o) { return !o.lesson.trial && counts(o.attendance); });
  }

  function adjustmentFor(data, studentId, academyId, subscriptionId, upto) {
    upto = upto || "9999-12-31";
    var list = data.adjustments.slice().reverse();
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      if (String(a.date).slice(0, 10) > upto) continue;
      if (subscriptionId) { if (a.subscriptionId === subscriptionId) return a; }
      else if (!a.subscriptionId && a.studentId === studentId && (a.academyId || "") === academyId) return a;
    }
    return null;
  }

  function executedFor(data, studentId, academyId, subscriptionId, upto) {
    upto = upto || "9999-12-31";
    var list = executedOccurrences(data).filter(function (o) {
      return o.lesson.studentId === studentId && (!academyId || o.lesson.academyId === academyId) &&
        o.subscriptionId === subscriptionId && o.date <= upto;
    });
    var adj = adjustmentFor(data, studentId, academyId, subscriptionId, upto);
    var have = {};
    list.forEach(function (o) { have[keyOf(o.lesson, o.date)] = 1; });
    var base = (adj && adj.baselineKeys) || [];
    var baseSet = {};
    base.forEach(function (k) { baseSet[k] = 1; });
    var n;
    if (adj) {
      var added = Object.keys(have).filter(function (k) { return !baseSet[k]; }).length;
      var gone = base.filter(function (k) { return !have[k]; }).length;
      n = Math.max(0, num(adj.executed) + added - gone);
    } else {
      n = Object.keys(have).length;
    }
    return { executed: n, nextLesson: n + 1, adjustment: adj };
  }

  /* المدفوع: اللي في السجل + دفعات payments المرتبطة بالسجل */
  function paidFor(data, target, record, from, to) {
    from = from || "";
    to = to || "9999-12-31";
    var base = 0;
    if ((!from && to === "9999-12-31") || (record.payDate && record.payDate >= from && record.payDate <= to)) {
      base = num(record.paid);
    }
    var sum = data.payments.filter(function (p) {
      return p.target === target && p.recordId === record.id && p.date >= from && p.date <= to;
    }).reduce(function (a, p) { return a + num(p.amount); }, 0);
    return base + sum;
  }

  function statusOf(amount, paid) { return paid >= amount ? "paid" : (paid > 0 ? "partial" : "unpaid"); }

  function salaryDue(data, record, from, to) {
    from = from || ""; to = to || "9999-12-31";
    if (record.fromAgreement) {
      var pair = executedOccurrences(data).filter(function (o) {
        return o.lesson.teacherId === record.teacherId && o.lesson.studentId === record.studentId && !o.lesson.trial;
      });
      var t1 = Math.max(0, num(record.rate) * pair.length - num(record.deductions));
      var p1 = paidFor(data, "salary", record, from, to);
      return { total: t1, paid: p1, due: Math.max(0, t1 - p1), status: statusOf(t1, p1), count: pair.length, charges: [] };
    }
    var chs = data.charges.filter(function (c) {
      return c.active && c.salaryRecordId === record.id && c.date >= from && c.date <= to;
    });
    var total = record.financeAgreement
      ? Math.max(0, chs.reduce(function (a, c) { return a + num(c.amount); }, 0) - num(record.deductions))
      : Math.max(0, num(record.rate) - num(record.deductions));
    var paid = paidFor(data, "salary", record, from, to);
    return { total: total, paid: paid, due: Math.max(0, total - paid), status: statusOf(total, paid), count: chs.length, charges: chs };
  }

  function subInfo(data, sub, upto) {
    var ex = executedFor(data, sub.studentId, sub.academyId || "", sub.id, upto);
    var paid = paidFor(data, "subscription", sub);
    return {
      executed: ex.executed, nextLesson: ex.nextLesson,
      remaining: Math.max(0, sub.lessons - ex.executed),
      complete: sub.lessons > 0 && ex.executed >= sub.lessons,
      paid: paid, due: Math.max(0, sub.amount - paid), status: statusOf(sub.amount, paid)
    };
  }

  /* الشاشة: نفس مخرجات دالة O في القديم */
  function compute(data, f) {
    f = f || {};
    var subs = data.subscriptions.map(function (s) {
      var st = data.students.filter(function (x) { return x.id === s.studentId; })[0];
      var teacherId = s.teacherId || (st && st.teacherId) || "";
      var academyId = s.academyId || (st && st.academyId) || "";
      var info = subInfo(data, s);
      var next = data.subscriptions.filter(function (x) { return x.renewalFrom === s.id; })[0];
      return Object.assign({ record: s, student: st, teacherId: teacherId, academyId: academyId }, info, {
        end: s.endDate || (next && next.startDate) || ""
      });
    }).filter(function (x) {
      return (!f.academy || x.academyId === f.academy) && (!f.teacher || x.teacherId === f.teacher) &&
        (!f.student || x.record.studentId === f.student) && (!f.payment || x.status === f.payment);
    });
    var havePair = {};
    data.salaryRecords.forEach(function (r) { havePair[r.teacherId + ":" + r.studentId] = 1; });
    var agreeRecords = (data.agreements || []).filter(function (a) {
      return a.teacherId && a.studentId && a.status !== "stopped" && !havePair[a.teacherId + ":" + a.studentId];
    }).map(function (a) {
      return { id: a.id || ("agr-" + a.teacherId + "-" + a.studentId), teacherId: a.teacherId, studentId: a.studentId,
        rate: a.rate, paid: a.paid, fromAgreement: true, raw: a };
    });
    var salaries = data.salaryRecords.concat(agreeRecords).map(function (r) {
      var academyId = r.academyId || ((data.teachers.filter(function (t) { return t.id === r.teacherId; })[0] || {}).academyId || "");
      var due = salaryDue(data, r);
      var prog = executedFor(data, r.studentId, academyId, currentSub(data, r.studentId, academyId, today()) ? "" : "");
      var cyc = currentSub(data, r.studentId, academyId, today());
      var prog2 = executedFor(data, r.studentId, academyId, cyc ? cyc.id : "");
      return Object.assign({ record: r, academyId: academyId, progress: prog2, cycle: cyc }, due);
    }).filter(function (x) {
      return (!f.academy || x.academyId === f.academy) && (!f.teacher || x.record.teacherId === f.teacher) &&
        (!f.student || x.record.studentId === f.student) && (!f.payment || x.status === f.payment);
    });
    var occ = occurrences(data).filter(function (o) {
      return (!f.academy || o.lesson.academyId === f.academy) && (!f.teacher || o.lesson.teacherId === f.teacher) &&
        (!f.student || o.lesson.studentId === f.student) &&
        (!f.from || o.date >= f.from) && (!f.to || o.date <= f.to);
    }).map(function (o) {
      var k = keyOf(o.lesson, o.date);
      var earned = data.charges.filter(function (c) { return c.active && c.occurrenceKey === k; })
        .reduce(function (a, c) { return a + num(c.amount); }, 0);
      return Object.assign({}, o, { id: k, teacherEarned: earned, earning: num(o.lesson.price || 0) });
    });
    return {
      subs: subs, salaries: salaries, occurrences: occ,
      totals: {
        subscription: subs.reduce(function (a, x) { return a + num(x.record.amount); }, 0),
        collected: subs.reduce(function (a, x) { return a + num(x.paid); }, 0),
        studentDue: subs.reduce(function (a, x) { return a + num(x.due); }, 0),
        salary: salaries.reduce(function (a, x) { return a + num(x.total); }, 0),
        disbursed: salaries.reduce(function (a, x) { return a + num(x.paid); }, 0),
        teacherDue: salaries.reduce(function (a, x) { return a + num(x.due); }, 0)
      }
    };
  }

  window.__nurFinanceEngine = {
    loadRows: loadRows, shape: shape, compute: compute, occurrences: occurrences,
    executedFor: executedFor, paidFor: paidFor, salaryDue: salaryDue, subInfo: subInfo,
    keyOf: keyOf, money: money, dstr: dstr, num: num
  };
})();
