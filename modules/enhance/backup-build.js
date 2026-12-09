/* backup-build.js — يضيف رقم البيلد جوه ملف الباكب الأصلي (نفس الزرار، مفيش زرار جديد).
   بيلف URL.createObjectURL: أي Blob جيسون بيتقرا، يتضاف له build، ويترجع زي ما هو. */
(function () {
  "use strict";
  if (window.__nurBackupBuild) return;
  window.__nurBackupBuild = true;
  var orig = URL.createObjectURL.bind(URL);
  function buildTag() {
    var el = document.querySelector("[data-build]");
    return (el && el.getAttribute("data-build")) || "";
  }
  URL.createObjectURL = function (blob) {
    try {
      if (blob && blob.type && blob.type.indexOf("json") > -1) {
        var url = orig(blob);
        var txt = null;
        try {
          var x = new XMLHttpRequest();
          x.open("GET", url, false);
          x.send(null);
          txt = x.responseText;
        } catch (e) { txt = null; }
        if (txt) {
          var obj = JSON.parse(txt);
          if (obj && typeof obj === "object" && !obj.build) {
            obj.build = buildTag();
            var nb = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
            URL.revokeObjectURL(url);
            return orig(nb);
          }
        }
        return url;
      }
    } catch (e) { }
    return orig(blob);
  };
})();
