/* ============================================================
   academy-templates.js — قوالب رسائل «نظام الأكاديمية»
   التطبيق القديم فيه ٨ قوالب جاهزة (ترحيب، ولي أمر، نظام الحلقة، قبول المعلم،
   نظام المعلم، إعلان المعلم، إعلان الطالب، نظام التقرير) وكل قالب فيه
   «إرسال عبر واتساب / نسخ الرسالة / تحديث القالب»، وتحته «رسائل مخصّصة».
   الموديول ده بيضيف البلوك ده فوق تبويب «نظام الأكاديمية» وبيسيب
   الحقول القديمة (برنامج التواصل، نظام الحلقة، شروط الأكاديمية) زي ما هي.
   القوالب بتتحفظ في IndexedDB على الجهاز.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurAcademyTpl) return;
  window.__nurAcademyTpl = true;

  var DEFAULTS = [
    { k: "welcome", t: "رسالة الترحيب", x: "أهلًا بك في [اسم الأكاديمية]\nتم تسجيل [اسم الطالب] مع المعلم [اسم المعلم].\nموعد الحلقة: [الوقت].\nنسأل الله أن يبارك في حفظه." },
    { k: "guardian", t: "رسالة ولي الأمر", x: "السلام عليكم ورحمة الله\nنطمئنك على [اسم الطالب] في حلقة [اسم المعلم].\nالحضور منتظم والحفظ في تحسّن، جزاك الله خيرًا." },
    { k: "halaqa", t: "نظام الحلقة", x: "نظام الحلقة في [اسم الأكاديمية]:\n١. الحضور قبل الموعد بخمس دقائق.\n٢. المراجعة اليومية واجبة.\n٣. الغياب بدون عذر يُحسب حصة.\n٤. المتابعة الأسبوعية مع ولي الأمر." },
    { k: "teacher_accept", t: "قبول المعلم", x: "أهلًا بك معلمًا في [اسم الأكاديمية]\nتم قبول طلبك، وموعد المقابلة: [الوقت].\nبرجاء إحضار ما يثبت المؤهل." },
    { k: "teacher_system", t: "نظام المعلم", x: "نظام المعلمين في [اسم الأكاديمية]:\n١. تسجيل الحصة بعد انتهائها مباشرة.\n٢. كتابة تقرير كل طالب أسبوعيًا.\n٣. إبلاغ الإدارة بأي غياب قبل الموعد.\n٤. الالتزام بمواعيد الحلقات." },
    { k: "teacher_announce", t: "إعلان المعلم", x: "إعلان للمعلمين: [النص]\nبرجاء الالتزام والتنفيذ من تاريخ [التاريخ]." },
    { k: "student_announce", t: "إعلان الطالب", x: "إعلان للطلاب: [النص]\nبرجاء الالتزام والتنفيذ من تاريخ [التاريخ]." },
    { k: "report_system", t: "نظام التقرير", x: "تقرير [اسم الطالب] — [التاريخ]\nالمعلم: [اسم المعلم]\nالحفظ: \nالمراجعة: \nالسلوك: \nتوصية المعلم: " }
  ];
  var PH = ["[اسم الطالب]", "[اسم المعلم]", "[اسم الأكاديمية]", "[الوقت]", "[التاريخ]", "[النص]"];

  var S = { tpl: {}, custom: [], dirty: {}, open: null, editing: false };
  var root = null, hidden = [], writing = false;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function uid(p) { return p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function db() { return new Promise(function (res, rej) { var r = window.__nurDashReq(); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function allRows() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readonly");
        var q = tx.objectStore("rows").getAll();
        q.onsuccess = function () { res(q.result || []); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function putRow(row) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").put(row);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }
  function delRow(key) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").delete(key);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function toast(msg) {
    var t = ce("div", null, msg);
    t.style.cssText = "position:fixed;bottom:96px;left:50%;transform:translateX(-50%);z-index:130;background:#c9a227;color:#fff;font-family:Cairo,system-ui,sans-serif;font-size:13px;padding:10px 16px;border-radius:999px;box-shadow:0 12px 30px -12px rgba(0,0,0,.6)";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }

  function load() {
    return allRows().then(function (rs) {
      S.tpl = {};
      rs.filter(function (r) { return r.table === "academy_templates"; }).forEach(function (r) { S.tpl[r.value.k] = r.value; });
      S.custom = rs.filter(function (r) { return r.table === "academy_messages"; }).map(function (r) { return r.value; });
      /* رسائل مستوردة من نسخة القديم (مفتاح messages) — كانت بتتحفظ ومش
         بتتعرض. بتظهر هنا كرسالة مخصّصة مع واتساب ونسخ. */
      var imported = rs.filter(function (r) { return r.table === "messages"; }).map(function (r) {
        var v = r.value || {};
        return {
          id: "imp-" + (v.id || r.key),
          name: v.name || v.title || v.label || "رسالة مستوردة",
          text: v.text || v.body || v.message || v.content || "",
          created_at: v.created_at || v.createdAt || v.date || "",
          imported: true
        };
      }).filter(function (m) { return !!m.text; });
      S.custom = S.custom.concat(imported);
      S.custom.sort(function (a, b) { return String(b.created_at || "").localeCompare(String(a.created_at || "")); });
    });
  }

  function textOf(k) { return (S.tpl[k] && S.tpl[k].x) || (DEFAULTS.filter(function (d) { return d.k === k; })[0] || {}).x || ""; }

  function sendWa(txt, num) {
    var d = (num || "").replace(/\D/g, "");
    var url = (d.length >= 8 ? "https://wa.me/" + d : "https://wa.me/") + "?text=" + encodeURIComponent(txt);
    window.open(url, "_blank");
  }
  function copyTxt(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast("تم نسخ الرسالة"); }, function () { toast("تعذر النسخ"); });
    } else {
      var ta = ce("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast("تم نسخ الرسالة"); } catch (e) { toast("تعذر النسخ"); }
      ta.remove();
    }
  }

  var CSS = [
    "#nur-academy-tpl{font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b2419;margin:0 0 14px}",
    "#nur-academy-tpl .at-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px}",
    "#nur-academy-tpl .at-title{font-family:Amiri,serif;font-size:19px;font-weight:700;margin:0}",
    "#nur-academy-tpl .at-sub{font-size:12px;color:#7a7059;margin:2px 0 0}",
    "#nur-academy-tpl .at-grid{display:grid;gap:8px;grid-template-columns:1fr}",
    "@media(min-width:640px){#nur-academy-tpl .at-grid{grid-template-columns:1fr 1fr}}",
    "#nur-academy-tpl .at-card{border:1px solid #e6dcc4;border-radius:14px;background:#fff;padding:11px 12px;box-shadow:0 6px 18px -16px rgba(0,0,0,.4)}",
    "#nur-academy-tpl .at-card h4{margin:0 0 6px;font-size:13.5px;font-weight:700;display:flex;align-items:center;gap:6px}",
    "#nur-academy-tpl .at-card h4 .dot{width:7px;height:7px;border-radius:50%;background:#c9a227;display:inline-block}",
    "#nur-academy-tpl .at-card p{margin:0;font-size:12px;line-height:1.6;color:#5c5340;white-space:pre-wrap;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-overflow:ellipsis}",
    "#nur-academy-tpl textarea{width:100%;min-height:110px;border:1px solid #e2d7bd;border-radius:10px;padding:9px 11px;font-family:inherit;font-size:12.5px;line-height:1.7;resize:vertical}",
    "#nur-academy-tpl .at-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}",
    "#nur-academy-tpl .at-btn{border:1px solid #e2d7bd;background:#fff;color:#2b2419;border-radius:9px;font-family:inherit;font-size:12px;padding:8px 11px;cursor:pointer;min-height:36px}",
    "#nur-academy-tpl .at-btn.wa{background:#c9a227;border-color:#c9a227;color:#fff}",
    "#nur-academy-tpl .at-btn.pri{background:#c9a227;border-color:#c9a227;color:#fff}",
    "#nur-academy-tpl .at-btn:disabled{opacity:.45;cursor:default}",
    "#nur-academy-tpl .at-ph{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 0}",
    "#nur-academy-tpl .at-ph button{border:1px dashed #ddd0b2;background:#fdfbf5;color:#7a5c14;border-radius:999px;font-family:inherit;font-size:11px;padding:4px 9px;cursor:pointer}",
    "#nur-academy-tpl .at-custom{margin-top:14px;border:1px solid #e6dcc4;border-radius:14px;background:#fdfbf5;padding:11px 12px}",
    "#nur-academy-tpl .at-crow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;border-bottom:1px dashed #e6dcc4;padding:8px 0}",
    "#nur-academy-tpl .at-crow:last-child{border-bottom:0}",
    "#nur-academy-tpl .at-wa{width:100%;height:34px;border:1px solid #e6dcc4;border-radius:9px;background:#fff;font-family:inherit;font-size:12.5px;padding:0 10px;margin:0 0 6px;direction:rtl}",
    "#nur-academy-tpl .at-wa-l{display:block;font-size:11.5px;color:#7a7059;margin:8px 0 3px}",
    "#nur-academy-tpl .at-cname{font-size:12.5px;font-weight:600;min-width:90px}",
    "#nur-academy-tpl .at-ctext{font-size:11.5px;color:#7a7059;flex:1;min-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    "#nur-academy-tpl .at-new{display:grid;gap:6px;margin-top:8px}",
    "#nur-academy-tpl .at-new input{width:100%;border:1px solid #e2d7bd;border-radius:9px;padding:9px 11px;font-family:inherit;font-size:12.5px;min-height:40px}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-academy-tpl-css")) return;
    var st = ce("style"); st.id = "nur-academy-tpl-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function render() {
    if (!root) return;
    writing = true;
    root.innerHTML = "";
    var head = ce("div", "at-head");
    var box = ce("div");
    box.appendChild(ce("h3", "at-title", "قوالب الرسائل"));
    box.appendChild(ce("p", "at-sub", "ثمانية قوالب جاهزة — عدّل القالب ثم أرسله على واتساب أو انسخه."));
    head.appendChild(box);
    root.appendChild(head);

    var grid = ce("div", "at-grid");
    DEFAULTS.forEach(function (d) {
      var card = ce("div", "at-card");
      var h = ce("h4");
      h.appendChild(ce("span", "dot"));
      h.appendChild(ce("span", null, d.t));
      card.appendChild(h);
      var editing = S.editing === d.k;
      if (editing) {
        var ta = ce("textarea");
        ta.value = textOf(d.k);
        ta.oninput = function () { S.dirty[d.k] = ta.value; };
        card.appendChild(ta);
        var ph = ce("div", "at-ph");
        PH.forEach(function (p) {
          var b = ce("button", null, p);
          b.onclick = function () {
            var pos = ta.selectionStart || ta.value.length;
            ta.value = ta.value.slice(0, pos) + p + ta.value.slice(pos);
            S.dirty[d.k] = ta.value;
            ta.focus();
          };
          ph.appendChild(b);
        });
        card.appendChild(ph);
        var acts = ce("div", "at-acts");
        var save = ce("button", "at-btn pri", "تحديث القالب");
        save.onclick = function () {
          var v = ta.value;
          putRow({ table: "academy_templates", key: "academy_templates:" + d.k, value: { id: d.k, k: d.k, t: d.t, x: v, updated_at: new Date().toISOString() } })
            .then(load).then(function () { S.editing = null; render(); toast("تم تحديث القالب"); });
        };
        var cancel = ce("button", "at-btn", "إلغاء");
        cancel.onclick = function () { S.editing = null; render(); };
        acts.appendChild(save); acts.appendChild(cancel);
        card.appendChild(acts);
      } else {
        card.appendChild(ce("p", null, textOf(d.k)));
        var waIn = ce("input", "at-wa");
        waIn.type = "tel";
        waIn.placeholder = "رقم واتساب (اختياري)";
        waIn.value = (S.tpl[d.k] && S.tpl[d.k].wa) || "";
        waIn.onchange = function () {
          var v = (waIn.value || "").trim();
          var row = S.tpl[d.k] || { id: d.k, k: d.k, t: d.t, x: textOf(d.k) };
          row.wa = v;
          putRow({ table: "academy_templates", key: "academy_templates:" + d.k, value: row }).then(load);
        };
        card.appendChild(waIn);
        var a2 = ce("div", "at-acts");
        var wa = ce("button", "at-btn wa", "إرسال عبر واتساب");
        wa.onclick = function () { sendWa(textOf(d.k), waIn.value); };
        var cp = ce("button", "at-btn", "نسخ الرسالة");
        cp.onclick = function () { copyTxt(textOf(d.k)); };
        var ed = ce("button", "at-btn", "تحديث القالب");
        ed.onclick = function () { S.editing = d.k; render(); };
        a2.appendChild(wa); a2.appendChild(cp); a2.appendChild(ed);
        card.appendChild(a2);
      }
      grid.appendChild(card);
    });
    root.appendChild(grid);

    var cst = ce("div", "at-custom");
    var ch = ce("div", "at-head");
    ch.appendChild(ce("h4", "at-title", "رسائل مخصّصة"));
    var addBtn = ce("button", "at-btn pri", "إضافة رسالة جديدة");
    addBtn.onclick = function () { S.open = S.open ? null : {}; render(); };
    ch.appendChild(addBtn);
    cst.appendChild(ch);

    if (S.open) {
      var nf = ce("div", "at-new");
      var nm = ce("input"); nm.placeholder = "اسم الرسالة"; nm.id = "at-new-name";
      var tx = ce("textarea"); tx.placeholder = "نص الرسالة"; tx.id = "at-new-text";
      var row = ce("div", "at-acts");
      var ok = ce("button", "at-btn pri", "حفظ الرسالة");
      ok.onclick = function () {
        var name = (nm.value || "").trim(), body = (tx.value || "").trim();
        if (!name) { toast("اكتب اسم الرسالة"); return; }
        if (!body) { toast("اكتب نص الرسالة"); return; }
        var id = uid("msg");
        putRow({ table: "academy_messages", key: "academy_messages:" + id, value: { id: id, name: name, text: body, created_at: new Date().toISOString() } })
          .then(load).then(function () { S.open = null; render(); toast("تم حفظ الرسالة"); });
      };
      var cn = ce("button", "at-btn", "إلغاء");
      cn.onclick = function () { S.open = null; render(); };
      row.appendChild(ok); row.appendChild(cn);
      nf.appendChild(nm); nf.appendChild(tx); nf.appendChild(row);
      cst.appendChild(nf);
    }

    if (!S.custom.length) {
      var em = ce("p", "at-sub", "لا توجد رسائل مخصّصة بعد.");
      em.style.padding = "6px 0";
      cst.appendChild(em);
    } else {
      S.custom.forEach(function (m) {
        var r = ce("div", "at-crow");
        r.appendChild(ce("span", "at-cname", m.name));
        r.appendChild(ce("span", "at-ctext", m.text));
        var acts = ce("div", "at-acts");
        var wa = ce("button", "at-btn wa", "واتساب");
        wa.onclick = function () { sendWa(m.text); };
        var cp = ce("button", "at-btn", "نسخ");
        cp.onclick = function () { copyTxt(m.text); };
        var dl = ce("button", "at-btn", "حذف");
        dl.onclick = function () { delRow("academy_messages:" + m.id).then(load).then(render); };
        acts.appendChild(wa); acts.appendChild(cp);
        if (!m.imported) acts.appendChild(dl);
        r.appendChild(acts);
        cst.appendChild(r);
      });
    }
    root.appendChild(cst);
    writing = false;
  }

  function activeTab() {
    var b = document.querySelector('button[aria-selected="true"]');
    return b ? (b.textContent || "").trim() : "";
  }

  function sync() {
    if (writing) return;
    var on = activeTab() === "نظام الأكاديمية";
    var pn = document.querySelector(".route-content");
    if (!on || !pn) {
      if (root && root.parentNode) root.parentNode.removeChild(root);
      root = null;
      return;
    }
    if (root && root.parentNode === pn) return;
    if (root && root.parentNode) root.parentNode.removeChild(root);
    injectCSS();
    root = ce("div"); root.id = "nur-academy-tpl";
    pn.insertBefore(root, pn.firstChild);
    writing = true; root.innerHTML = ""; writing = false;
    load().then(render).catch(function () { toast("تعذر قراءة القوالب"); });
  }

  function start() {
    var t = null;
    new MutationObserver(function () {
      if (writing) return;
      clearTimeout(t); t = setTimeout(sync, 180);
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "class"] });
    setTimeout(sync, 700);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
