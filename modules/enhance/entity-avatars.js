/* ============================================================
   entity-avatars.js — الصورة الرمزية واللون في نماذج الطالب/المعلم/الأكاديمية
   مطابق للقديم حرفيًا (assets/FormDialog-*.js):
   - حقل avatar: بانل واحد قابل للسكرول، كل العائلات العشر فوق بعض بعناوينها،
     مربعات 44px، المختار عليه إطار + ring، والضغط على المختار يلغي الاختيار.
   - حقل palette: ٧٢ لون بنفس ترتيب القديم، دوائر 24px، المختار عليه إطار غامق.
   - العناوين من القديم: «الصورة الرمزية للطالب/للمعلم/للأكاديمية» و«لون الطالب/المعلم/الأكاديمية».
   - إعادة الفتح بتحميل المختار من السجل (القديم بيعمل كده).
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurEntityAvatars) return;
  window.__nurEntityAvatars = true;

  var FAMILIES = [
    { id: "kids-b", l: "أولاد (٥–١٠ سنوات)", n: 5 },
    { id: "kids-g", l: "بنات (٥–١٠ سنوات)", n: 5 },
    { id: "teen-b", l: "أولاد (١٠–١٥ سنة)", n: 5 },
    { id: "teen-g", l: "بنات (١٠–١٥ سنة)", n: 5 },
    { id: "youth-b", l: "شباب (١٥–٢٥ سنة)", n: 5 },
    { id: "youth-w", l: "شابات (١٥–٢٥ سنة)", n: 5 },
    { id: "men", l: "رجال (٢٥–٥٠ سنة)", n: 5 },
    { id: "women", l: "نساء (٢٥–٥٠ سنة)", n: 5 },
    { id: "teachers", l: "معلمون ومعلمات", n: 10 },
    { id: "academies", l: "أكاديميات", n: 6 }
  ];

  var PALETTE = ["#c9a227","#b8860b","#e3c158","#e2b714","#f0c419","#a67c00","#8b5e00","#6b4f1d","#7f6a3c","#c2a878","#d9c7a3","#efe0bb",
    "#0f766e","#14b8a6","#2dd4bf","#0e7490","#06b6d4","#22d3ee","#1d4ed8","#2563eb","#3b82f6","#60a5fa","#1e40af","#312e81",
    "#4c1d95","#6d28d9","#7c3aed","#a78bfa","#8b5cf6","#c084fc","#9d174d","#be185d","#db2777","#ec4899","#f472b6","#f9a8d4",
    "#991b1b","#b91c1c","#dc2626","#ef4444","#f87171","#fca5a5","#9a3412","#c2410c","#ea580c","#f97316","#fb923c","#fdba74",
    "#166534","#15803d","#16a34a","#22c55e","#4ade80","#86efac","#365314","#4d7c0f","#65a30d","#84cc16","#a3e635","#bef264",
    "#334155","#475569","#64748b","#94a3b8","#1f2937","#111827","#78350f","#92400e","#a16207","#ca8a04","#eab308","#facc15"];

  var S = { avatar: "", color: "", pending: null, touched: false, touchedColor: false };
  var box = null;

  function ce(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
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

  var CSS = [
    ".nur-av{display:block!important;height:auto!important;flex-direction:column;grid-column:1/-1;margin:8px 0 6px;min-width:0;max-width:100%;width:100%;box-sizing:border-box;overflow:visible;border:0;padding-bottom:0;font-family:Cairo,system-ui,sans-serif;direction:rtl}",
    ".nur-av h4{margin:0 0 6px;font-size:12.5px;color:#7a5c14;font-weight:700}",
    ".nur-av-sum{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:6px 10px;border:1px solid #e2d7bd;border-radius:12px;background:#fff;cursor:pointer;font:inherit;text-align:right}.nur-av-sum .pic{width:34px;height:34px;border-radius:50%;object-fit:cover;flex:none;background:#f4efe2;display:grid;place-items:center;font-size:15px;color:#8a7f66;overflow:hidden}.nur-av-sum .pic img{width:100%;height:100%;object-fit:cover;display:block}.nur-av-sum .dot{width:22px;height:22px;border-radius:50%;border:2px solid #e2d7bd;flex:none;background:#f4efe2}.nur-av-sum .lbl{flex:1;min-width:0;font-size:12.5px;font-weight:700;color:#7a5c14;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nur-av-sum .chev{flex:none;width:16px;height:16px;border-right:2px solid #a08c5b;border-bottom:2px solid #a08c5b;transform:rotate(45deg);transition:transform .15s;margin-top:-4px}.nur-av-body{display:none;margin-top:8px}.nur-av.nur-av-open .nur-av-body{display:block}.nur-av.nur-av-open .nur-av-sum .chev{transform:rotate(-135deg);margin-top:4px}.nur-av-pan{max-height:none;overflow:visible;border:1px solid #e2d7bd;border-radius:10px;padding:8px;background:#fff;scrollbar-width:thin}",
    ".nur-av-fam{margin:0 0 12px}",
    ".nur-av-fam:last-child{margin-bottom:0}",
    ".nur-av-fam p{margin:0 0 4px;font-size:11.5px;font-weight:700;color:#8a7f66}",
    ".nur-av-row{display:flex;flex-wrap:wrap;gap:6px}",
    ".nur-av-row button{width:44px;height:44px;min-width:44px;max-width:44px;min-height:44px;max-height:44px;flex:0 0 44px;padding:0;overflow:hidden;border-radius:8px;border:1px solid #e2d7bd;background:#f4efe2;cursor:pointer;line-height:0}",
    ".nur-av-row button.on{border-color:#c9a227;background:#f7f1e3;box-shadow:0 0 0 2px #c9a227}",
    ".nur-av-row img{width:100%;height:100%;object-fit:cover;display:block}",
    ".nur-av-pal{display:grid;grid-template-columns:repeat(10,24px);gap:5px;justify-content:start;border:1px solid #e2d7bd;border-radius:10px;padding:8px;background:#fff}",
    ".nur-av-pal button{width:24px;height:24px;min-width:24px;max-width:24px;min-height:24px;max-height:24px;flex:0 0 24px;padding:0;border-radius:50%;border:2px solid transparent;cursor:pointer}",
    ".nur-av-pal button.on{border-color:#1f2937}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("nur-av-css")) return;
    var st = ce("style"); st.id = "nur-av-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* المستهدف صريح: النافذة لازم تكون معلَّمة بـ data-nur-form.
     مفيش أي تخمين من نص النافذة، فمستحيل يحقن في نافذة تقارير أو أي نافذة تانية. */
  var INFO = {
    students: { kind: "students", field: "avatar", name: "اسم الطالب", av: "الصورة الرمزية للطالب", col: "لون الطالب" },
    teachers: { kind: "teachers", field: "avatar", name: "اسم المعلم", av: "الصورة الرمزية للمعلم", col: "لون المعلم" },
    academies: { kind: "academies", field: "avatar", name: "اسم الأكاديمية", av: "الصورة الرمزية للأكاديمية", col: "لون الأكاديمية" }
  };

  function detect(d) {
    if (!d || !d.getAttribute) return null;
    var k = d.getAttribute("data-nur-form");
    if (!k || !INFO[k]) return null;
    if (d.classList.contains("nrd-ov") || d.querySelector(".nrd-card")) return null;
    if (d.classList.contains("nsf-ov")) return null; // فورم الطالب بيرسم حقله بنفسه
    /* شيتاتنا الداخلية (.ntf/.nsf) بترسم الصورة الرمزية واللون بنفسها. لو حقنّا فيها،
       سطر إخفاء حقل اللون القديم بياخد أب الليبل — وده كان بيطلع الشيت كله display:none. */
    if (d.classList.contains("ntf-ov") || d.querySelector(".ntf,.nsf")) return null;
    return INFO[k];
  }

  /* تعليم نوافذ التطبيق (React) بالفورم اللي بتعمله: بالتاب النشِط، ومش من نص النافذة.
     وبنطلب كمان إنها تكون فورم حقيقي (٣ حقول على الأقل) عشان لو تاب المعلمين فتح ورقة تواصل ما تتعلّمش. */
  var TAB_FORM = { "المعلمون": "teachers", "الأكاديميات": "academies" };
  function tagDialogs() {
    var tabs = document.querySelectorAll('[role="tab"][aria-selected="true"]');
    var label = tabs.length ? (tabs[0].textContent || "").trim() : "";
    var kind = TAB_FORM[label];
    if (!kind) return;
    var list = document.querySelectorAll('[role="dialog"]:not([data-nur-form])');
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      if (d.classList.contains("nrd-ov") || d.classList.contains("nsf-ov")) continue;
      if (d.querySelectorAll("input,select,textarea").length < 3) continue;
      d.setAttribute("data-nur-form", kind);
    }
  }

  function build(d, info) {
    if (d.querySelector(".nur-av")) return;
    S.avatar = ""; S.color = ""; S.touched = false; S.touchedColor = false; S.applied = null;
    injectCSS();
    box = ce("div", "nur-av");

    box.appendChild(ce("h4", null, info.av));
    var pan = ce("div", "nur-av-pan");
    var tiles = [];
    FAMILIES.forEach(function (f) {
      var g = ce("div", "nur-av-fam");
      g.appendChild(ce("p", null, f.l));
      var row = ce("div", "nur-av-row");
      for (var i = 1; i <= f.n; i++) {
        var path = "./assets/avatars/av-" + f.id + "-" + i + ".jpg";
        var b = ce("button");
        b.type = "button"; b.dataset.src = path; b.title = f.l;
        var im = ce("img");
        im.src = path; im.alt = f.l; im.loading = "eager";
        b.appendChild(im);
        b.onclick = function (src) {
          return function () {
            S.touched = true;
            S.avatar = S.avatar === src ? "" : src;
            markAvatar();
          };
        }(path);
        tiles.push(b);
        row.appendChild(b);
      }
      g.appendChild(row);
      pan.appendChild(g);
    });
    box.appendChild(pan);

    box.appendChild(ce("h4", null, info.col));
    var pal = ce("div", "nur-av-pal");
    PALETTE.forEach(function (c) {
      var b = ce("button");
      b.type = "button"; b.style.backgroundColor = c; b.title = c; b.dataset.c = c.toLowerCase();
      b.onclick = function () { S.color = c; S.touchedColor = true; markColor(); };
      pal.appendChild(b);
    });
    box.appendChild(pal);

    // صف مختصر: الصورة الحالية + اللون الحالي + سهم، واللوحة بتتفتح لما يتدوس عليه
    var body = ce("div", "nur-av-body");
    while (box.firstChild) body.appendChild(box.firstChild);
    var sum = ce("button", "nur-av-sum");
    sum.type = "button";
    var pic = ce("span", "pic");
    var dot = ce("span", "dot");
    var lbl = ce("span", "lbl", "الصورة الرمزية واللون");
    var chev = ce("span", "chev");
    sum.appendChild(pic); sum.appendChild(dot); sum.appendChild(lbl); sum.appendChild(chev);
    sum.onclick = function () { box.classList.toggle("nur-av-open"); refreshSum(); };
    box.appendChild(sum);
    box.appendChild(body);

    function refreshSum() {
      pic.innerHTML = "";
      if (S.avatar) {
        var im2 = ce("img"); im2.src = S.avatar; im2.alt = ""; pic.appendChild(im2);
      } else {
        pic.textContent = "؟";
      }
      dot.style.background = S.color || "#f4efe2";
      dot.style.borderColor = S.color ? "#ffffff" : "#e2d7bd";
    }

    function norm(p) { return String(p || "").replace(/^\.\//, ""); }
    function markAvatar() {
      tiles.forEach(function (b) { b.classList.toggle("on", !!S.avatar && norm(b.dataset.src) === norm(S.avatar)); });
      if (typeof refreshSum === "function") refreshSum();
      var on = tiles.filter(function (b) { return b.classList.contains("on"); })[0];
      if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: "nearest" }); } catch (e) { } }
    }
    function markColor() {
      var t = (S.color || "").toLowerCase();
      Array.prototype.slice.call(pal.children).forEach(function (x) { x.classList.toggle("on", x.dataset.c === t); });
      if (typeof refreshSum === "function") refreshSum();
    }

    // the original app renders its own colour field; ours replaces it, so hide theirs (same `color` field)
    Array.prototype.slice.call(d.querySelectorAll("label")).forEach(function (l) {
      if ((l.textContent || "").trim() !== info.col) return;
      var w = l.parentElement;
      if (!w || w === d || w.contains(d)) return;
      /* ممنوع نخفي غلاف نافذة أو شيت: ده اللي كان بيخلي .ntf كله ٠×٠ */
      if (w.matches('[role="dialog"],.ntf,.nsf,.ntf-ov,.nsf-ov')) return;
      if (w.querySelector('[role="dialog"],.ntf,.nsf')) return;
      if (!w.querySelector(".nur-av")) w.style.display = "none";
    });

    var saveBtn = Array.prototype.slice.call(d.querySelectorAll("button")).filter(function (b) { return /^حفظ$|^إضافة$|^إنشاء$/.test((b.textContent || "").trim()); })[0];
    var footer = saveBtn ? (saveBtn.closest("div.flex") || saveBtn.parentElement) : null;
    var grid0 = d.querySelector("div.grid") || d.querySelector("div.space-y-3") || d;
    var photo = grid0.firstElementChild;
    if (photo && photo.nextSibling) grid0.insertBefore(box, photo.nextSibling);
    else if (photo) grid0.appendChild(box);
    else (footer && footer.parentElement ? footer.parentElement : d).appendChild(box);

    function nameInput() {
      var l = Array.prototype.slice.call(d.querySelectorAll("label")).filter(function (x) { return x.textContent.trim() === info.name; })[0];
      return l && l.parentElement ? l.parentElement.querySelector("input") : null;
    }
    function applyExisting() {
      var inp = nameInput();
      var nm = inp && inp.value ? inp.value.trim() : "";
      if (!nm) return;
      allRows().then(function (rs) {
        var rec = rs.filter(function (r) { return r.table === info.kind && ((r.value.name || "").trim()) === nm; })[0];
        if (!rec) return;
        var v = rec.value || {};
        var photo = v[info.field];
        if (photo && !S.touched) { S.avatar = photo; markAvatar(); }
        if (v.color && !S.touchedColor) { S.color = v.color; markColor(); }
      });
    }
    applyExisting();
    var ni = nameInput();
    if (ni) ni.addEventListener("input", function () { setTimeout(applyExisting, 250); });

    d.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null;
      if (!b) return;
      if (/حفظ|إضافة|إنشاء/.test(b.textContent || "")) {
        var inp = nameInput();
        S.pending = { kind: info.kind, field: info.field, name: inp ? inp.value.trim() : "", avatar: S.avatar, color: S.color };
        S.applied = null;
      }
    }, true);
  }

  function save() {
    var p = S.pending;
    if (!p || (!p.avatar && !p.color)) return;
    allRows().then(function (rs) {
      var rows = rs.filter(function (r) { return r.table === p.kind; });
      var target = p.name ? rows.filter(function (r) { return (r.value.name || "").trim() === p.name; })[0] : null;
      if (!target) {
        var now = Date.now();
        target = rows.filter(function (r) { var t = Date.parse(r.value.created_at || ""); return !isNaN(t) && now - t < 120000; })[0];
      }
      if (!target) return;
      var merged = Object.assign({}, target.value);
      if (p.avatar) merged[p.field] = p.avatar;
      if (p.color) merged.color = p.color;
      return putRow({ table: p.kind, key: target.key, value: merged });
    });
  }

  // Put our avatar/colour on the record the app is about to write, before it writes it.
  // Same write, same in-memory state, no second write and no timer.
  var patched = false;
  function hookWrites() {
    if (patched || !window.IDBObjectStore) return;
    patched = true;
    var orig = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (val) {
      try {
        var p = S.pending;
        if (this.name === "rows" && val && val.value && p && val.table === p.kind && (!p.name || (val.value.name || "").trim() === p.name)) {
          if (p.avatar) val.value[p.field] = p.avatar;
          if (p.color) val.value.color = p.color;
          S.applied = p;
        }
      } catch (e) { }
      return orig.apply(this, arguments);
    };
  }

  function scan() {
    tagDialogs();
    var list = document.querySelectorAll('[data-nur-form]');
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      var info = detect(d);
      if (info && !d.querySelector(".nur-av")) build(d, info);
    }
  }

  /* حقن مشترك: يرجّع حقل (صورة رمزية + لون) جاهز، عشان الفورم اللي بنعمله بنفسنا
     (فورم الطالب) يحطه جوّه الفورم بدل أي حقن من برّه. */
  window.__nurAvatarField = function (kind) {
    var info = INFO[kind];
    if (!info) return null;
    injectCSS();
    var st = { avatar: "", color: "" };
    var host = ce("div", "nur-av");
    var pan = ce("div", "nur-av-pan");
    var tiles = [];
    FAMILIES.forEach(function (fam) {
      var g = ce("div", "nur-av-fam");
      g.appendChild(ce("p", null, fam.l));
      var row = ce("div", "nur-av-row");
      for (var i = 1; i <= fam.n; i++) {
        var path = "./assets/avatars/av-" + fam.id + "-" + i + ".jpg";
        var b = ce("button"); b.type = "button"; b.dataset.src = path; b.title = fam.l;
        var im = ce("img"); im.src = path; im.alt = fam.l; im.loading = "lazy";
        b.appendChild(im);
        b.onclick = function (src) {
          return function () {
            st.avatar = st.avatar === src ? "" : src;
            tiles.forEach(function (t) { t.classList.toggle("on", t.dataset.src === st.avatar); });
            refresh();
          };
        }(path);
        tiles.push(b); row.appendChild(b);
      }
      g.appendChild(row); pan.appendChild(g);
    });
    host.appendChild(pan);
    host.appendChild(ce("h4", null, info.col));
    var pal = ce("div", "nur-av-pal");
    PALETTE.forEach(function (c) {
      var b = ce("button"); b.type = "button"; b.style.backgroundColor = c; b.title = c; b.dataset.c = c.toLowerCase();
      b.onclick = function () {
        st.color = st.color.toLowerCase() === c.toLowerCase() ? "" : c;
        Array.prototype.slice.call(pal.children).forEach(function (x) { x.classList.toggle("on", x.dataset.c === st.color.toLowerCase()); });
        refresh();
      };
      pal.appendChild(b);
    });
    host.appendChild(pal);
    var body = ce("div", "nur-av-body");
    while (host.firstChild) body.appendChild(host.firstChild);
    var sum = ce("button", "nur-av-sum"); sum.type = "button";
    var pic = ce("span", "pic"), dot = ce("span", "dot"), lbl = ce("span", "lbl", info.av), chev = ce("span", "chev");
    sum.appendChild(pic); sum.appendChild(dot); sum.appendChild(lbl); sum.appendChild(chev);
    sum.onclick = function () { host.classList.toggle("nur-av-open"); refresh(); };
    host.appendChild(sum); host.appendChild(body);
    function refresh() {
      pic.innerHTML = "";
      if (st.avatar) { var im2 = ce("img"); im2.src = st.avatar; im2.alt = ""; pic.appendChild(im2); }
      else pic.textContent = "؟";
      dot.style.background = st.color || "#f4efe2";
      dot.style.borderColor = st.color ? "#ffffff" : "#e2d7bd";
    }
    refresh();
    return { node: host, value: function () { return { avatar: st.avatar, color: st.color }; } };
  };
  function start() {
    var t = null;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(scan, 150);
    }).observe(document.body, { childList: true, subtree: true });
    scan();
    setInterval(scan, 800);
    hookWrites();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
