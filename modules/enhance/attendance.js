/* ============================================================
   attendance.js — قاموس حضور واحد للتطبيق كله
   القديم بيخزّن: present · absent · absent_paid · pending
   وعندنا في أكواد قديمة: unpaid_absent · paid_absent · waiting · late · none
   الموديول ده بيوحّد الكل على مفاتيح القديم، عشان العلامات والشرائح
   متختفيش لما البيانات تيجي بأسماء تانية.
   ============================================================ */
(function () {
  "use strict";
  if (window.__nurAtt) return;
  var MAP = {
    "present": "present",
    "absent": "absent", "unpaid_absent": "absent", "غياب بدون أجر": "absent",
    "absent_paid": "absent_paid", "paid_absent": "absent_paid", "late": "absent_paid", "غياب بأجر": "absent_paid",
    "pending": "pending", "waiting": "pending", "انتظار": "pending",
    "": "", "none": "", "unrecorded": ""
  };
  var LABEL = { "present": "حاضر", "absent": "غائب", "absent_paid": "غياب بأجر", "pending": "انتظار", "": "—" };
  var TONE = {
    "present": ["#E8F5EC", "#1E7B45", "#9FD3B2"],
    "absent": ["#FBEAEA", "#B23030", "#EBA9A9"],
    "absent_paid": ["#FBF3E2", "#8A6A2F", "#E4CE9C"],
    "pending": ["#FDF1E4", "#B0600F", "#F0C28F"],
    "": ["#F3F1EA", "#6b6355", "#ddd8c9"]
  };
  window.__nurAtt = {
    normalize: function (v) { var k = String(v == null ? "" : v).trim(); return MAP.hasOwnProperty(k) ? MAP[k] : k; },
    label: function (v) { var k = this.normalize(v); return LABEL.hasOwnProperty(k) ? LABEL[k] : "—"; },
    tone: function (v) { var k = this.normalize(v); return TONE[k] || TONE[""]; },
    values: ["present", "absent", "absent_paid", "pending"]
  };
})();
