/* games-art.js — رسومات SVG بدل الإيموجي في بطاقات الألعاب (نفس أسلوب رسومات الأصل المسطحة).
   بيستبدل أي عنصر نصه إيموجي لعبة بخلفية SVG بدون ما يلمس عقد React. */
(function () {
  "use strict";
  if (window.__nurGamesArt) return;
  window.__nurGamesArt = true;

  var G = "#c9a227", GD = "#7a5a17", CR = "#fffdf7", INK = "#3b2e12";
  function svg(body) {
    return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>" + body + "</svg>";
  }
  function wheel() {
    var cols = ["#c9a227", "#2f6f4f", "#c0504a", "#2c5aa0", "#e3c158", "#8e5aa8", "#d9822b", "#0f766e"], s = "";
    for (var i = 0; i < 8; i++) {
      var a0 = (i * 45 - 90) * Math.PI / 180, a1 = ((i + 1) * 45 - 90) * Math.PI / 180;
      s += "<path d='M32 34L" + (32 + 26 * Math.cos(a0)).toFixed(1) + " " + (34 + 26 * Math.sin(a0)).toFixed(1) + "A26 26 0 0 1 " + (32 + 26 * Math.cos(a1)).toFixed(1) + " " + (34 + 26 * Math.sin(a1)).toFixed(1) + "Z' fill='" + cols[i] + "' stroke='" + CR + "' stroke-width='1.2'/>";
    }
    return svg(s + "<circle cx='32' cy='34' r='5' fill='" + CR + "' stroke='" + GD + "' stroke-width='2'/><path d='M32 3l5 9h-10z' fill='" + INK + "'/>");
  }
  var ART = {
    "🎡": wheel(),
    "❎": svg("<rect x='6' y='6' width='52' height='52' rx='10' fill='#f7f0d6' stroke='" + G + "' stroke-width='2'/><path d='M24 8v48M40 8v48M8 24h48M8 40h48' stroke='#d9c48a' stroke-width='2'/><path d='M11 11l10 10M21 11L11 21' stroke='#c0504a' stroke-width='3.5' stroke-linecap='round'/><circle cx='32' cy='32' r='6' fill='none' stroke='#2c5aa0' stroke-width='3.5'/><path d='M43 43l10 10M53 43L43 53' stroke='#c0504a' stroke-width='3.5' stroke-linecap='round'/>"),
    "✊": svg("<path d='M14 26a6 6 0 0 1 6-6h24a8 8 0 0 1 8 8v14c0 10-7 16-17 16h-8c-9 0-13-6-13-14z' fill='#f4d6b0' stroke='#a8743f' stroke-width='2' stroke-linejoin='round'/><path d='M22 20v14M31 20v14M40 20v14' stroke='#a8743f' stroke-width='2'/><path d='M14 40c-6 0-8-8-3-12l5 3' fill='#f4d6b0' stroke='#a8743f' stroke-width='2' stroke-linejoin='round'/>"),
    "✋": svg("<path d='M20 30V14a3.5 3.5 0 0 1 7 0v12V9a3.5 3.5 0 0 1 7 0v17V11a3.5 3.5 0 0 1 7 0v17V17a3.5 3.5 0 0 1 7 0v22c0 12-7 19-17 19-8 0-12-5-16-13l-4-8a3.5 3.5 0 0 1 6-3z' fill='#f4d6b0' stroke='#a8743f' stroke-width='2' stroke-linejoin='round'/>"),
    "✌️": svg("<path d='M22 8l6 24M40 8l-6 24' stroke='#a8743f' stroke-width='9' stroke-linecap='round'/><path d='M22 8l6 24M40 8l-6 24' stroke='#f4d6b0' stroke-width='5' stroke-linecap='round'/><rect x='18' y='30' width='28' height='26' rx='11' fill='#f4d6b0' stroke='#a8743f' stroke-width='2'/>"),
    "⚽": svg("<circle cx='32' cy='32' r='26' fill='#fff' stroke='" + INK + "' stroke-width='2'/><path d='M32 20l10 7-4 12H26l-4-12z' fill='" + INK + "'/><path d='M32 20V8M42 27l12-4M38 39l8 10M26 39l-8 10M22 27L10 23' stroke='" + INK + "' stroke-width='2'/>"),
    "🏀": svg("<circle cx='32' cy='32' r='26' fill='#e8872f' stroke='#6b3410' stroke-width='2'/><path d='M6 32h52M32 6v52M13 13c10 8 10 30 0 38M51 13c-10 8-10 30 0 38' fill='none' stroke='#6b3410' stroke-width='2'/>"),
    "🎳": svg("<path d='M22 6c-4 0-5 6-3 12 1 4 0 6-2 10-2 5 0 12 5 12s7-7 5-12c-2-4-3-6-2-10 2-6 1-12-3-12z' fill='#fff' stroke='" + INK + "' stroke-width='2'/><path d='M18 18h8' stroke='#c0504a' stroke-width='3'/><circle cx='44' cy='44' r='14' fill='#2c5aa0' stroke='" + INK + "' stroke-width='2'/><circle cx='40' cy='40' r='2' fill='" + INK + "'/><circle cx='46' cy='39' r='2' fill='" + INK + "'/><circle cx='43' cy='45' r='2' fill='" + INK + "'/>"),
    "🎣": svg("<path d='M10 6l30 30' stroke='" + GD + "' stroke-width='3' stroke-linecap='round'/><path d='M12 8c18-2 30 8 30 26' fill='none' stroke='" + INK + "' stroke-width='1.2'/><path d='M42 34v6a3 3 0 1 1-4-3' fill='none' stroke='" + INK + "' stroke-width='2'/><path d='M14 52c8-10 22-10 30 0-8 10-22 10-30 0z' fill='#2c8fb0' stroke='#14566d' stroke-width='2'/><path d='M44 52l10-7v14z' fill='#2c8fb0' stroke='#14566d' stroke-width='2' stroke-linejoin='round'/><circle cx='21' cy='50' r='2' fill='#fff'/>"),
    "🐸": svg("<circle cx='20' cy='20' r='9' fill='#5aa84a' stroke='#2b6a2b' stroke-width='2'/><circle cx='44' cy='20' r='9' fill='#5aa84a' stroke='#2b6a2b' stroke-width='2'/><ellipse cx='32' cy='38' rx='24' ry='19' fill='#6cbc57' stroke='#2b6a2b' stroke-width='2'/><circle cx='20' cy='20' r='4.5' fill='#fff'/><circle cx='44' cy='20' r='4.5' fill='#fff'/><circle cx='20' cy='21' r='2.2' fill='" + INK + "'/><circle cx='44' cy='21' r='2.2' fill='" + INK + "'/><path d='M18 40q14 12 28 0' fill='none' stroke='#2b6a2b' stroke-width='2.5' stroke-linecap='round'/>"),
    "🎁": svg("<path d='M10 28h44v28H10z' fill='#c0504a'/><path d='M6 18h52v12H6z' fill='#d9645d'/><path d='M28 18h8v38h-8z' fill='#e3c158'/><path d='M32 17c-20-2-16-14-7-9l7 9c20-2 16-14 7-9' fill='none' stroke='#e3c158' stroke-width='3' stroke-linecap='round'/>"),
    "🎈": svg("<ellipse cx='32' cy='26' rx='19' ry='22' fill='#d9645d'/><path d='M32 47l-4 6h8z' fill='#b34a44'/><path d='M32 53q-8 5 0 10' fill='none' stroke='" + INK + "' stroke-width='1.6'/><path d='M20 22q0-10 8-13' fill='none' stroke='#fff' stroke-width='3' stroke-linecap='round' opacity='.7'/>"),
    "🥚": svg("<path d='M32 5C20 5 10 28 10 40c0 22 44 22 44 0C54 28 44 5 32 5z' fill='#f4e3bd' stroke='" + G + "' stroke-width='2'/><path d='M12 36l7 6 7-6 6 6 6-6 7 6 7-6' fill='none' stroke='" + G + "' stroke-width='2.5' stroke-linejoin='round'/><path d='M20 22q3-9 8-12' fill='none' stroke='#fff' stroke-width='3' stroke-linecap='round'/>"),
    "🚗": svg("<path d='M6 40v-8l8-3 8-10h20l10 10 6 2v9z' fill='#c0504a' stroke='" + INK + "' stroke-width='2' stroke-linejoin='round'/><path d='M24 21h8v8H17zM36 21h6l8 8H36z' fill='#cfe8f3' stroke='" + INK + "' stroke-width='1.5'/><circle cx='18' cy='42' r='7' fill='" + INK + "'/><circle cx='46' cy='42' r='7' fill='" + INK + "'/><circle cx='18' cy='42' r='3' fill='#ccc'/><circle cx='46' cy='42' r='3' fill='#ccc'/>"),
    "🚀": svg("<path d='M32 4c10 8 12 22 8 34H24C20 26 22 12 32 4z' fill='#f1ede2' stroke='" + INK + "' stroke-width='2' stroke-linejoin='round'/><circle cx='32' cy='22' r='5' fill='#2c8fb0' stroke='" + INK + "' stroke-width='2'/><path d='M24 30l-10 12 10-2zM40 30l10 12-10-2z' fill='#c0504a' stroke='" + INK + "' stroke-width='2' stroke-linejoin='round'/><path d='M27 40h10l-5 20z' fill='#e8872f'/>"),
    "🧱": svg("<g stroke='#6b3410' stroke-width='1.8'><rect x='6' y='40' width='24' height='14' fill='#c0644a'/><rect x='34' y='40' width='24' height='14' fill='#c0644a'/><rect x='20' y='25' width='24' height='14' fill='#d9785a'/><rect x='6' y='25' width='10' height='14' fill='#d9785a'/><rect x='48' y='25' width='10' height='14' fill='#d9785a'/><rect x='20' y='10' width='24' height='14' fill='#c0644a'/></g>"),
    "🧗": svg("<path d='M2 58L24 20l10 14 8-10 20 34z' fill='#9aa28c' stroke='" + INK + "' stroke-width='2' stroke-linejoin='round'/><path d='M24 20l-6 10 6-3 5 6 5-9z' fill='#fff' stroke='" + INK + "' stroke-width='1.5' stroke-linejoin='round'/><path d='M24 20V6' stroke='" + INK + "' stroke-width='2'/><path d='M24 6l12 4-12 4z' fill='#c0504a'/>"),
    "🌳": svg("<path d='M28 36h8v22h-8z' fill='#8a5a2b' stroke='#5a3a17' stroke-width='1.5'/><path d='M32 4C18 2 10 16 16 26 6 30 8 46 22 44c4 8 18 8 22 0 14 2 18-14 6-18C56 14 46 2 32 4z' fill='#4f9a4a' stroke='#2b6a2b' stroke-width='2'/><circle cx='24' cy='24' r='3' fill='#d9645d'/><circle cx='40' cy='30' r='3' fill='#d9645d'/><circle cx='30' cy='38' r='3' fill='#d9645d'/>"),
    "📦": svg("<path d='M6 20l26-12 26 12v26L32 58 6 46z' fill='#d9a45a' stroke='#6b3410' stroke-width='2' stroke-linejoin='round'/><path d='M6 20l26 12 26-12M32 32v26' fill='none' stroke='#6b3410' stroke-width='2'/><path d='M19 14l26 12v8l-8-4v-6L19 18z' fill='#f1d9a8' opacity='.8'/>"),
    "🧺": svg("<path d='M10 32h44l-6 24H16z' fill='#c8964e' stroke='#6b3410' stroke-width='2' stroke-linejoin='round'/><path d='M14 40h36M17 48h30' stroke='#6b3410' stroke-width='1.6'/><circle cx='22' cy='24' r='9' fill='#d9645d' stroke='#7a2a26' stroke-width='1.8'/><circle cx='38' cy='22' r='9' fill='#e07a5a' stroke='#7a2a26' stroke-width='1.8'/><path d='M22 15q2-5 5-6M38 13q1-4 4-5' stroke='#2b6a2b' stroke-width='2' fill='none' stroke-linecap='round'/>"),
    "🗺️": svg("<path d='M4 12l17-6 22 6 17-6v46l-17 6-22-6-17 6z' fill='#f1e1b4' stroke='#8a6a1f' stroke-width='2' stroke-linejoin='round'/><path d='M21 6v46M43 12v46' stroke='#d9c48a' stroke-width='1.5'/><path d='M12 44q6-22 20-8t20-22' fill='none' stroke='#c0504a' stroke-width='2.5' stroke-dasharray='4 4'/><path d='M48 10l8 8M56 10l-8 8' stroke='#c0504a' stroke-width='3' stroke-linecap='round'/>")
  };
  var keys = Object.keys(ART);

  function norm(t) { return String(t || "").replace(/\uFE0F/g, "").trim(); }
  var normMap = {};
  keys.forEach(function (k) { normMap[norm(k)] = ART[k]; });

  function apply(el) {
    var t = norm(el.textContent);
    var art = normMap[t];
    if (!art) return;
    var uri = "url(\"data:image/svg+xml;utf8," + encodeURIComponent(art) + "\")";
    el.setAttribute("data-nur-art", "1");
    var st = el.style;
    st.display = "inline-block";
    st.width = "1.35em";
    st.height = "1.35em";
    st.lineHeight = "1";
    st.overflow = "hidden";
    st.textIndent = "-9999px";
    st.whiteSpace = "nowrap";
    st.color = "transparent";
    st.backgroundImage = uri;
    st.backgroundSize = "contain";
    st.backgroundRepeat = "no-repeat";
    st.backgroundPosition = "center";
    st.flexShrink = "0";
  }

  function scan() {
    var root = document.getElementById("root");
    if (!root) return;
    var els = root.querySelectorAll("span,div,b,i,p");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.children.length || el.getAttribute("data-nur-art")) continue;
      var tx = el.textContent;
      if (!tx || tx.length > 6) continue;
      apply(el);
    }
  }

  var tm = null;
  function sched() { clearTimeout(tm); tm = setTimeout(scan, 50); }
  function start() {
    scan();
    var root = document.getElementById("root");
    if (root) new MutationObserver(sched).observe(root, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
