/* academy-create.js — «أكاديمية جديدة» على #/academies، شغال حتى لو البروفايل فاضي.
   القديم: addLabel «أكاديمية جديدة» → يفتح شيت «بيانات الأكاديمية» → الحفظ هو اللي بيكتب السجل.
   هنا نفس المنطق: الزرار بيفتح شيت بالحقول، ومفيش أي كتابة في الستور غير لما تدوس «حفظ».
   إلغاء أو قفل الشيت = مفيش سجل اتعمل. الحالة الافتراضية «نشطة». */
(function () {
  "use strict";
  if (window.__nurAcadCreate) return;
  window.__nurAcadCreate = true;

  var CSS = [
    "#nur-acnew-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px;direction:rtl}",
    "#nur-acnew-bar>button{border:1px solid #c9a227;background:#c9a227;color:#fff;border-radius:10px;",
    "font-family:Cairo,system-ui,sans-serif;font-size:13px;padding:10px 14px;min-height:44px;cursor:pointer}",
    "#nur-acnew-ov{position:fixed;inset:0;background:rgba(43,36,25,.45);z-index:99995;display:flex;align-items:center;",
    "justify-content:center;padding:10px;direction:rtl;font-family:Cairo,system-ui,sans-serif}",
    "#nur-acnew-ov .nac-p{background:#fffdf8;border:1px solid #e6dcc4;border-radius:16px;width:100%;max-width:560px;",
    "max-height:calc(100dvh - 20px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px -20px rgba(0,0,0,.5)}",
    "#nur-acnew-ov .nac-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid #eee3ca}",
    "#nur-acnew-ov .nac-h b{font-size:15px;color:#2b2419}",
    "#nur-acnew-ov .nac-x{width:32px;height:32px;border-radius:9px;border:0;background:#f4efe2;color:#7a7059;font-size:16px;cursor:pointer}",
    "#nur-acnew-ov .nac-b{padding:14px 16px;overflow-y:auto;display:grid;gap:10px;flex:1 1 auto;min-height:0}",
    "#nur-acnew-ov label{display:block;font-size:11.5px;color:#7a7059;margin:0 0 4px}",
    "#nur-acnew-ov input,#nur-acnew-ov select{width:100%;box-sizing:border-box;border:1px solid #e2d7bd;border-radius:10px;",
    "background:#fff;padding:10px 12px;font:inherit;font-size:13px;min-height:44px;color:#2b2419}",
    "#nur-acnew-ov .nac-f{display:flex;flex-direction:column;gap:8px;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));",
    "border-top:1px solid #eee3ca;background:#fffdf8}",
    "#nur-acnew-ov .nac-f button{width:100%;min-height:44px;border-radius:10px;font:inherit;font-size:13.5px;cursor:pointer}",
    "#nur-acnew-ov .nac-save{background:#c9a227;border:1px solid #c9a227;color:#fff;font-weight:700}",
    "#nur-acnew-ov .nac-cancel{background:#fff;border:1px solid #e2d7bd;color:#2b2419}"
  ].join("");

  function inject() {
    if (document.getElementById("nur-acnew-css")) return;
    var st = document.createElement("style");
    st.id = "nur-acnew-css";
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function openDb() {
    return new Promise(function (res, rej) {
      var rq = indexedDB.open("nur-dash", 2);
      rq.onupgradeneeded = function () {
        var d = rq.result;
        if (!d.objectStoreNames.contains("rows")) d.createObjectStore("rows", { keyPath: "key" });
        if (!d.objectStoreNames.contains("meta")) d.createObjectStore("meta", { keyPath: "key" });
      };
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { rej(rq.error); };
    });
  }

  function save(value) {
    return openDb().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction("rows", "readwrite");
        tx.objectStore("rows").put({ key: "academies:" + value.id, table: "academies", value: value });
        tx.oncomplete = function () { res(value.id); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function field(wrap, label, el) {
    var l = document.createElement("label");
    l.textContent = label;
    wrap.appendChild(l);
    wrap.appendChild(el);
    return el;
  }

  function input(type, ph) {
    var i = document.createElement("input");
    i.type = type || "text";
    if (ph) i.placeholder = ph;
    return i;
  }

  function sheet() {
    var ov = document.createElement("div");
    ov.id = "nur-acnew-ov";
    var p = document.createElement("div");
    p.className = "nac-p";
    var h = document.createElement("div");
    h.className = "nac-h";
    var t = document.createElement("b");
    t.textContent = "بيانات الأكاديمية";
    var x = document.createElement("button");
    x.type = "button"; x.className = "nac-x"; x.textContent = "✕"; x.setAttribute("aria-label", "إغلاق");
    h.appendChild(t); h.appendChild(x);
    var b = document.createElement("div");
    b.className = "nac-b";
    var name = field(b, "اسم الأكاديمية", input("text", "اكتب اسم الأكاديمية"));
    var phone = field(b, "الهاتف", input("tel"));
    var addr = field(b, "العنوان", input("text"));
    var hour = field(b, "سعر الساعة", input("number"));
    var pack = field(b, "سعر الباقة", input("number"));
    var pless = field(b, "عدد حصص الباقة", input("number"));
    var joined = field(b, "تاريخ الانضمام", input("date"));
    var contact = field(b, "برنامج التواصل", input("text"));
    var st = document.createElement("select");
    ["نشطة", "متوقفة"].forEach(function (v) {
      var o = document.createElement("option");
      o.value = v; o.textContent = v;
      st.appendChild(o);
    });
    field(b, "الحالة", st);
    var f = document.createElement("div");
    f.className = "nac-f";
    var sv = document.createElement("button");
    sv.type = "button"; sv.className = "nac-save"; sv.textContent = "حفظ";
    var cn = document.createElement("button");
    cn.type = "button"; cn.className = "nac-cancel"; cn.textContent = "إلغاء";
    f.appendChild(sv); f.appendChild(cn);
    p.appendChild(h); p.appendChild(b); p.appendChild(f);
    ov.appendChild(p);

    function close() { ov.remove(); }
    x.onclick = close; cn.onclick = close;
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });

    sv.onclick = function () {
      var nm = (name.value || "").trim();
      if (!nm) { name.focus(); name.style.borderColor = "#9b2c2c"; return; }
      sv.disabled = true; sv.textContent = "جاري الحفظ…";
      var v = {
        id: "ac" + Date.now().toString(36),
        name: nm,
        phone: (phone.value || "").trim(),
        address: (addr.value || "").trim(),
        hourly_price: Number(hour.value) || 0,
        package_price: Number(pack.value) || 0,
        package_lessons: Number(pless.value) || 0,
        joined_at: joined.value || "",
        contact_program: (contact.value || "").trim(),
        status: st.value || "نشطة",
        created_at: new Date().toISOString()
      };
      save(v).then(function () { location.reload(); }).catch(function () {
        sv.disabled = false; sv.textContent = "حفظ";
      });
    };
    (document.body || document.documentElement).appendChild(ov);
    setTimeout(function () { try { name.focus(); } catch (e) { } }, 60);
  }

  function bar() {
    if (!/^#\/academies/.test(location.hash || "")) return;
    var main = document.querySelector(".route-content") || document.querySelector("main");
    if (!main) return;
    var existing = document.getElementById("nur-acnew-bar");
    var dup = [].slice.call(document.querySelectorAll("button")).filter(function (b) {
      return b.offsetParent && /^(أكاديمية جديدة|إضافة أكاديمية)$/.test((b.textContent || "").trim()) && !b.closest("#nur-acnew-bar");
    })[0];
    if (dup) { if (existing) existing.remove(); return; }
    if (existing) return;
    var el = document.createElement("div");
    el.id = "nur-acnew-bar";
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = "أكاديمية جديدة";
    b.onclick = sheet;
    el.appendChild(b);
    main.insertBefore(el, main.firstChild);
  }

  function start() {
    inject();
    var t = null;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(bar, 150); })
      .observe(document.body, { childList: true, subtree: true });
    [800, 1800, 3200].forEach(function (d) { setTimeout(bar, d); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
