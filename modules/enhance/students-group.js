/* students-group.js — تاب الطلاب: الطلبة متجمّعين تحت عناوين
   أكاديمية + معلم، وأكاديمية نور الدين الأولانية، والطلبة اللي ليهم معلم
   منفصلين عن اللي على الأكاديمية بس. الترتيب جوّه كل مجموعة زي ما التطبيق عمله. */
(function () {
  "use strict";
  if (window.__nurStudentsGroup) return;
  window.__nurStudentsGroup = true;

  var CSS = [
    ".nur-sg-h td{background:#f7f1e3;color:#7a5c14;font-weight:700;font-size:12px;padding:8px 10px;border-radius:10px;border:0!important;text-align:right!important;padding-right:14px!important;white-space:nowrap;position:sticky!important;right:0!important;z-index:6}",
    ".nur-sg-h td .nur-sg-n{color:#a8842a;font-weight:700;margin-inline-start:6px}",
    "@media(max-width:640px){.nur-sg-h{display:block!important;margin:14px 0 4px;border:0!important;box-shadow:none!important;background:transparent!important;padding:0!important}.nur-sg-h td{display:block!important;border:0!important;background:#f7f1e3!important;border-radius:10px;padding:8px 12px;text-align:right!important;position:sticky!important;right:0!important}}"
  ].join("\n");

  function injectCss() {
    if (document.getElementById("nur-sg-css")) return;
    var s = document.createElement("style");
    s.id = "nur-sg-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function txt(el) { return ((el && el.textContent) || "").replace(/\s+/g, " ").trim(); }

  function cellTexts(tr) {
    return Array.prototype.map.call(tr.children, function (td) { return txt(td); });
  }

  function groupOf(tr) {
    var c = cellTexts(tr).map(function (x) { return x === "—" ? "" : x; });
    var academy = c[6] || "", teacher = c[7] || "";
    /* لو الترتيب مختلف، بنلاقي الخانتين بالنص */
    if (!academy || /^[0-9]+$/.test(academy)) {
      for (var i = 0; i < c.length; i++) {
        if (/^أكاديمية|^معهد|^مركز/.test(c[i])) { academy = c[i]; break; }
      }
    }
    if (!teacher || /^[0-9]+$/.test(teacher)) {
      for (var j = 0; j < c.length; j++) {
        if (j > 1 && /^(الشيخ|الأستاذ|أ\.|د\.)/.test(c[j])) { teacher = c[j]; break; }
      }
    }
    return { academy: academy || "بدون أكاديمية", teacher: teacher || "" };
  }

  function rank(academy) {
    return /نور الدين/.test(academy) ? 0 : 1;
  }

  function run() {
    var table = document.querySelector("table.nur-scards");
    if (!table) return;
    injectCss();
    var tb = table.tBodies[0];
    if (!tb) return;
    var rows = Array.prototype.filter.call(tb.rows, function (tr) {
      return !tr.classList.contains("nur-sg-h");
    });
    if (rows.length < 2) {
      var old = tb.querySelectorAll(".nur-sg-h");
      for (var o = 0; o < old.length; o++) old[o].parentNode.removeChild(old[o]);
      return;
    }

    var groups = {}, order = [];
    rows.forEach(function (tr) {
      var g = groupOf(tr);
      var key = g.academy + "||" + g.teacher;
      if (!groups[key]) { groups[key] = { academy: g.academy, teacher: g.teacher, rows: [] }; order.push(key); }
      groups[key].rows.push(tr);
    });

    order.sort(function (a, b) {
      var A = groups[a], B = groups[b];
      var ra = rank(A.academy) - rank(B.academy);
      if (ra) return ra;
      var na = A.academy.localeCompare(B.academy, "ar");
      if (na) return na;
      /* اللي ليه معلم قبل اللي على الأكاديمية بس */
      if (!A.teacher && B.teacher) return 1;
      if (A.teacher && !B.teacher) return -1;
      return A.teacher.localeCompare(B.teacher, "ar");
    });

    /* هل الترتيب الحالي هو المطلوب؟ لو أيوه مش بنلمس حاجة */
    var desired = [];
    order.forEach(function (k) {
      var g = groups[k];
      desired.push({ header: (g.academy + (g.teacher ? " · " + g.teacher : "")) + " (" + g.rows.length + ")", rows: g.rows });
    });
    var currentHeaders = Array.prototype.map.call(tb.querySelectorAll(".nur-sg-h"), function (h) { return txt(h); });
    var wantedHeaders = desired.map(function (d) { return d.header; });
    var same = currentHeaders.length === wantedHeaders.length && currentHeaders.every(function (h, i) { return h === wantedHeaders[i]; });
    var currentOrder = Array.prototype.map.call(rows, function (r) { return r; });
    var wantedOrder = [];
    desired.forEach(function (d) { d.rows.forEach(function (r) { wantedOrder.push(r); }); });
    var sameOrder = currentOrder.length === wantedOrder.length && currentOrder.every(function (r, i) { return r === wantedOrder[i]; });
    if (same && sameOrder) return;

    /* إعادة البناء */
    Array.prototype.forEach.call(tb.querySelectorAll(".nur-sg-h"), function (h) { h.parentNode.removeChild(h); });
    desired.forEach(function (d) {
      var tr = document.createElement("tr");
      tr.className = "nur-sg-h";
      var td = document.createElement("td");
      td.setAttribute("colspan", "14");
      td.appendChild(document.createTextNode(d.header.replace(/\s*\(\d+\)$/, "")));
      var n = document.createElement("span");
      n.className = "nur-sg-n";
      var m = d.header.match(/\((\d+)\)$/);
      n.textContent = m ? " (" + m[1] + ")" : "";
      td.appendChild(n);
      tr.appendChild(td);
      tb.appendChild(tr);
      d.rows.forEach(function (r) { tb.appendChild(r); });
    });
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(run, 120); }

  function start() {
    run();
    setTimeout(run, 900);
    setTimeout(run, 2000);
    var root = document.getElementById("root");
    if (root) new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
