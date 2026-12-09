/* ============================================================================
   app-Games.js — صفحة الألعاب (نسخة الألعاب الحقيقية)
   نفس نظام الأصل: نطاق السور → «سمّع» → تقييم بأربع درجات (ممتاز / جيد جدًا / جيد / يعاد)
   والفرق إن كل لعبة بقت لعبة حقيقية بتتلعب باللمس والكيبورد: حركة، تصادم،
   نتيجة، حياة، أفضل نتيجة محفوظة، صوت، وتقييم في الآخر زي الأصل بالظبط.
   ========================================================================== */
import { r as React, j as J } from "./app-react.js";
import { l as loadQuran } from "./app-quranData.js";
import { u as useData } from "./app-cert.js";
import { u as useToast, t as ar } from "./app-book.js";

const C = React.createElement;
const { useState, useEffect, useRef, useMemo, useCallback } = React;
const N = ar; // أرقام عربية
const GW = 360, GH = 440; // مقاس منطقي ثابت لكل ألعاب الكانفس

/* ------------------------------- الألعاب -------------------------------- */
const GAMES = [
  { id: "wheel", emoji: "🎡", name: "عجلة السور", desc: "عجلة السور المختارة", c: ["#fffbeb", "#fef9c3"], kind: "solo" },
  { id: "xo", emoji: "❎", name: "XO", desc: "تحدي السور بين لاعبين", c: ["#f0f9ff", "#e0e7ff"], kind: "solo" },
  { id: "rps", emoji: "✊", name: "حجر ورقة مقص", desc: "الفائز يحدد من يبدأ التسميع", c: ["#fefce8", "#fef3c7"], kind: "solo" },
  { id: "football", emoji: "⚽", name: "كرة القدم", desc: "سجّل الأهداف حتى كأس البطولة", c: ["#d1fae5", "#bbf7d0"], kind: "stage", hint: "اسحب من الكرة وارفع إيدك عشان تسدد — الحارس بيتحرك" },
  { id: "basket", emoji: "🏀", name: "كرة السلة", desc: "أدخل الكرة في السلة حتى الفوز", c: ["#ffedd5", "#fde68a"], kind: "stage", hint: "اسحب من الكرة لفوق وارفع إيدك — السلة بتتحرك" },
  { id: "bowling", emoji: "🎳", name: "البولينج", desc: "أسقط القوارير مع كل سورة", c: ["#ede9fe", "#e9d5ff"], kind: "stage", hint: "اسحب لأعلى بقوة عشان ترمي الكورة في القوارير" },
  { id: "fishing", emoji: "🎣", name: "صيد السمك", desc: "كل سورة متقنة تصطاد سمكة", c: ["#e0f2fe", "#a5f3fc"], kind: "stage", hint: "دوس على السمكة بسرعة قبل ما تهرب — خلي بالك من القرش" },
  { id: "frog", emoji: "🐸", name: "قفز الضفدع", desc: "الضفدع يقفز بين أوراق الزنبق", c: ["#ecfccb", "#bbf7d0"], kind: "stage", hint: "اضغط وامسك عشان تشحن القفزة، وسيبها في الوقت المناسب" },
  { id: "gifts", emoji: "🎁", name: "هدايا السور", desc: "كل سورة تفتح هدية", c: ["#fff1f2", "#fce7f3"], kind: "stage", hint: "الهدية اللي بتتهز هي اللي فيها الجايزة — دوس عليها" },
  { id: "balloons", emoji: "🎈", name: "بالونات السور", desc: "كل سورة تفقأ بالونة", c: ["#fef2f2", "#ffe4e6"], kind: "stage", hint: "دوس على البالونات قبل ما تطير لفوق" },
  { id: "eggs", emoji: "🥚", name: "بيض السور", desc: "كل سورة تفقس بيضة", c: ["#fafaf9", "#fef3c7"], kind: "stage", hint: "دوس على البيضة وهي بتلمع بالذهبي — بدري أو متأخر تخسر" },
  { id: "race", emoji: "🚗", name: "سباق السيارات", desc: "السيارة تتقدم نحو خط النهاية", c: ["#f1f5f9", "#e2e8f0"], kind: "stage", hint: "اسحب العربية يمين وشمال، وابعد عن العوائق" },
  { id: "rocket", emoji: "🚀", name: "صاروخ القمر", desc: "الصاروخ يصعد حتى يصل القمر", c: ["#e0e7ff", "#e0f2fe"], kind: "stage", hint: "اسحب الصاروخ ناحية النجوم، وابعد عن الشُهب" },
  { id: "tower", emoji: "🧱", name: "بناء البرج", desc: "كل سورة تضيف طابقًا إلى البرج", c: ["#fff7ed", "#fef3c7"], kind: "stage", hint: "دوس لما الطابق يبقى فوق اللي تحته بالظبط" },
  { id: "climb", emoji: "🧗", name: "تسلّق الجبل", desc: "تسلّق خطوة مع كل سورة حتى القمة", c: ["#fef3c7", "#e7e5e4"], kind: "stage", hint: "دوس على الناحية اللي فيها الصخرة اللي بعدها" },
  { id: "tree", emoji: "🌳", name: "زراعة الشجرة", desc: "كل سورة تنمّي الشجرة", c: ["#f7fee7", "#d1fae5"], kind: "stage", hint: "" },
  { id: "boxes", emoji: "📦", name: "صناديق السور", desc: "كل سورة تفتح صندوقًا جديدًا", c: ["#fef3c7", "#fef08a"], kind: "stage", hint: "تابع الصندوق اللي فيه الجايزة وهو بيتحرك" },
  { id: "apples", emoji: "🧺", name: "جمع التفاح", desc: "كل سورة متقنة تجمع تفاحة في السلة", c: ["#dcfce7", "#bbf7d0"], kind: "stage", hint: "اسحب السلة تحت التفاح" },
  { id: "treasure", emoji: "🗺️", name: "خريطة الكنز", desc: "كل سورة تقرّبك من الكنز", c: ["#fffbeb", "#ffedd5"], kind: "stage", hint: "دوس على أي خانة تمشي ناحيتها، أو اسحب — اجمع الجواهر وابعد عن الفخاخ" },
  { id: "memory", emoji: "🃏", name: "ذاكرة الحروف", desc: "اقلب البطاقات ووافق بين الحروف", c: ["#f5f3ff", "#e0f2fe"], kind: "solo" },
];
const BY_ID = {};
GAMES.forEach((g) => { BY_ID[g.id] = g; });

/* ---------------------------- أفضل نتيجة -------------------------------- */
const BEST_KEY = "nur-games-best-v1";
function loadBest() {
  try { return JSON.parse(localStorage.getItem(BEST_KEY) || "{}") || {}; } catch (e) { return {}; }
}
function saveBest(id, score) {
  try {
    const all = loadBest();
    if (!(all[id] >= score)) { all[id] = score; localStorage.setItem(BEST_KEY, JSON.stringify(all)); return true; }
  } catch (e) {}
  return false;
}
function bestOf(id) { return Number(loadBest()[id] || 0); }

/* -------------------------------- صوت ----------------------------------- */
let AC = null, MUTED = false;
try { MUTED = localStorage.getItem("nur-games-mute") === "1"; } catch (e) {}
function setMute(v) { MUTED = !!v; try { localStorage.setItem("nur-games-mute", MUTED ? "1" : "0"); } catch (e) {} }
function tone(freq, at, dur, type, vol) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type || "sine"; o.frequency.value = freq;
  const t0 = AC.currentTime + at;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.09, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(AC.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
  o.onended = () => { try { o.disconnect(); g.disconnect(); } catch (e) {} };
}
function beep(kind) {
  if (MUTED) return;
  try {
    if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AC = new A(); }
    if (AC.state === "suspended") AC.resume().catch(() => {});
    if (kind === "ok") { tone(660, 0, 0.12, "triangle", 0.07); tone(880, 0.06, 0.14, "triangle", 0.05); }
    else if (kind === "bad") { tone(200, 0, 0.18, "sawtooth", 0.05); }
    else if (kind === "win") { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.1, 0.22, "sine", 0.08)); }
    else if (kind === "pop") { tone(900, 0, 0.07, "square", 0.04); }
    else if (kind === "lose") { [400, 320, 240].forEach((f, i) => tone(f, i * 0.12, 0.2, "sawtooth", 0.05)); }
    else { tone(520, 0, 0.08, "sine", 0.05); }
  } catch (e) {}
}

/* ------------------------------ مساعدات --------------------------------- */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function rr(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}
function em(ctx, ch, x, y, size, rot) {
  /* كل الرسومات متجهة (مش إيموجي) عشان تطلع زي بعضها على أي جهاز */
  const art = ART[ch];
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (art) { art(ctx, size); }
  else {
    ctx.font = size + "px Cairo, system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(ch, 0, 0);
  }
  ctx.restore();
}
function txt(ctx, s, x, y, size, color, weight, align) {
  s = String(s == null ? "" : s).replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, "").trim();
  ctx.save();
  ctx.font = (weight || "700") + " " + size + 'px Cairo, system-ui, sans-serif';
  ctx.fillStyle = color || "#2a221a";
  ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
  ctx.direction = "rtl";
  ctx.fillText(s, x, y);
  ctx.restore();
}

/* ============================ محرّكات الألعاب ============================ */
/* كل لعبة: { start, update(dt), draw(ctx), down/move/up(x,y), key(k) }
   وبتكلّم api: win(data) / lose() / hud({score,lives,progress,sub}) / sound(kind) */
const IMPL = {};

/* ---------- جمع التفاح ---------- */
IMPL.apples = function (api) {
  let bx = 180, apples = [], caught = 0, missed = 0, spawn = 0.7, over = false;
  const NEED = 5;
  api.hud({ score: 0, lives: 3, progress: 0, sub: "اقبض " + N(NEED) + " تفاحات في السلة" });
  return {
    update(dt) {
      if (over) return;
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.42, 0.95 - caught * 0.09);
        apples.push({ x: rnd(34, 326), y: -18, vy: 105 + caught * 22 + rnd(0, 35), rot: rnd(-0.4, 0.4) });
      }
      bx = clamp(bx, 40, 320);
      for (const a of apples) a.y += a.vy * dt;
      apples = apples.filter((a) => {
        if (a.y > GH - 64 && a.y < GH - 22 && Math.abs(a.x - bx) < 42) {
          caught++; api.sound("ok"); api.hud({ score: caught, progress: caught / NEED });
          if (caught >= NEED) { over = true; api.win({ score: caught }); }
          return false;
        }
        if (a.y > GH + 14) {
          missed++; api.sound("bad"); api.hud({ lives: 3 - missed });
          if (missed >= 3) { over = true; api.lose(); }
          return false;
        }
        return true;
      });
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#eaf6ff"); g.addColorStop(1, "#d7f0e2");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      ctx.fillStyle = "#cbe8c3"; ctx.fillRect(0, GH - 46, GW, 46);
      em(ctx, "🌳", 40, GH - 70, 58);
      for (const a of apples) em(ctx, "🍎", a.x, a.y, 26, a.rot);
      ctx.fillStyle = "#b9895a"; rr(ctx, bx - 40, GH - 62, 80, 34, 10); ctx.fill();
      ctx.strokeStyle = "#8a6134"; ctx.lineWidth = 3;
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(bx - 40 + i * 20, GH - 62); ctx.lineTo(bx - 40 + i * 20, GH - 28); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(bx - 40, GH - 62); ctx.lineTo(bx + 40, GH - 62); ctx.stroke();
      em(ctx, "🧺", bx, GH - 44, 26);
    },
    down(x) { bx = x; }, move(x) { bx = x; },
    key(k) { if (k === "arrowleft") bx -= 26; if (k === "arrowright") bx += 26; },
  };
};

/* ---------- كرة القدم (ركلات ترجيح) ---------- */
IMPL.football = function (api) {
  let shots = 3, goals = 0, phase = "aim", aiming = false, aim = null, ball = { x: 180, y: 372 }, t = 0,
    target = null, keeperX = 180, keeperY = 118, keeperTo = 180, msg = "", msgT = 0, over = false;
  api.hud({ score: 0, lives: 3, progress: 0, sub: "سجّل هدف من ٣ تسديدات" });
  function shoot() {
    phase = "fly"; t = 0;
    keeperTo = Math.random() < 0.5 ? target : clamp(target + rnd(-110, 110), 96, 264);
    api.sound("kick");
  }
  function resolve() {
    const saved = Math.abs(target - keeperTo) < 46;
    if (!saved) {
      goals++; api.sound("ok"); api.hud({ score: goals, progress: 1, sub: "جووول! 🎉" });
      msg = "جووول! ⚽"; msgT = 1.4; over = true; api.win({ score: goals });
      return;
    }
    msg = "الحارس صدّها!"; msgT = 1.2; api.sound("bad");
    shots--; api.hud({ lives: shots });
    if (shots <= 0) { over = true; api.lose(); return; }
    phase = "aim"; ball = { x: 180, y: 372 }; keeperTo = 180;
  }
  return {
    update(dt) {
      if (msgT > 0) msgT -= dt;
      if (phase === "fly" && !over) {
        t += dt / 0.7;
        keeperY = 118 + Math.sin(Math.min(1, t) * Math.PI) * 26;
        if (t >= 1) { ball = { x: target, y: 96 }; resolve(); }
        else { ball.x = 180 + (target - 180) * t; ball.y = 372 - 276 * t - Math.sin(t * Math.PI) * 18; }
      }
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#8fd694"); g.addColorStop(1, "#4fae63");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 3;
      ctx.strokeRect(28, 34, GW - 56, GH - 74);
      ctx.beginPath(); ctx.moveTo(28, GH - 150); ctx.lineTo(GW - 28, GH - 150); ctx.stroke();
      /* الشبكة */
      ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fillRect(96, 58, 168, 64);
      ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1.2;
      for (let i = 1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(96 + i * 24, 58); ctx.lineTo(96 + i * 24, 122); ctx.stroke(); }
      for (let j = 1; j < 4; j++) { ctx.beginPath(); ctx.moveTo(96, 58 + j * 16); ctx.lineTo(264, 58 + j * 16); ctx.stroke(); }
      /* القائمين والعارضة */
      ctx.strokeStyle = "#fffdf7"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(96, 124); ctx.lineTo(96, 56); ctx.lineTo(264, 56); ctx.lineTo(264, 124); ctx.stroke();
      /* الحارس */
      keeperX = keeperTo;
      const kx = keeperTo, ky = keeperY;
      ctx.strokeStyle = "#2b3a2b"; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(kx, ky + 8); ctx.lineTo(kx, ky + 24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(kx, ky + 24); ctx.lineTo(kx - 9, ky + 36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(kx, ky + 24); ctx.lineTo(kx + 9, ky + 36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(kx, ky + 12); ctx.lineTo(kx - 17, ky - 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(kx, ky + 12); ctx.lineTo(kx + 17, ky - 2); ctx.stroke();
      ctx.fillStyle = "#e8b93c"; rr(ctx, kx - 9, ky - 2, 18, 22, 6); ctx.fill();
      _c(ctx, kx, ky - 12, 8, "#f4d6b0", "#a8743f", 1.4);
      if (aiming && aim) {
        ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = "#fff8d8"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(ball.x, ball.y); ctx.lineTo(aim.x, aim.y); ctx.stroke(); ctx.restore();
      }
      em(ctx, "⚽", ball.x, ball.y, 26);
      if (msgT > 0) {
        ctx.fillStyle = "rgba(20,30,20,.62)"; rr(ctx, 60, 190, 240, 54, 16); ctx.fill();
        txt(ctx, msg, 180, 217, 22, "#fff");
      }
      txt(ctx, "تسديدات: " + N(shots), 180, GH - 26, 15, "#ffffff");
    },
    down(x, y) { if (phase !== "aim" || over) return; aiming = true; aim = { x, y }; },
    move(x, y) { if (aiming) aim = { x, y }; },
    up(x, y) {
      if (!aiming || phase !== "aim") return;
      aiming = false;
      if (y > ball.y - 40) { aim = null; return; }
      target = clamp(180 + (x - 180) * 1.25, 108, 252);
      aim = null; shoot();
    },
    key(k) {
      if (phase !== "aim" || over) return;
      if (k === " " || k === "enter") { target = 180 + rnd(-40, 40); shoot(); }
    },
  };
};

/* ---------- كرة السلة ---------- */
IMPL.basket = function (api) {
  let shots = 3, made = 0, ball = { x: 180, y: 372, vx: 0, vy: 0, fly: false }, hoop = { x: 180, y: 96, w: 76 },
    drag = null, t = 0, msg = "", msgT = 0, over = false, hoopDir = 1;
  api.hud({ score: 0, lives: 3, progress: 0, sub: "اسحب لأعلى وسيب الكرة في السلة" });
  return {
    update(dt) {
      if (msgT > 0) msgT -= dt;
      hoop.x += hoopDir * (58 + made * 22) * dt;
      if (hoop.x < 96) { hoop.x = 96; hoopDir = 1; }
      if (hoop.x > 264) { hoop.x = 264; hoopDir = -1; }
      if (ball.fly && !over) {
        ball.vy += 620 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        if (ball.vy > 0 && ball.y > hoop.y - 4 && ball.y < hoop.y + 30 && Math.abs(ball.x - hoop.x) < hoop.w / 2 - 6) {
          made++; api.sound("ok"); api.hud({ score: made, progress: 1 });
          msg = "دخلت! 🎉"; msgT = 1.4; over = true; api.win({ score: made });
        }
        if (ball.y > GH + 30 || ball.x < -20 || ball.x > GW + 20) {
          shots--; api.hud({ lives: shots }); api.sound("bad");
          if (shots <= 0) { over = true; api.lose(); return; }
          ball = { x: 180, y: 372, vx: 0, vy: 0, fly: false };
        }
      }
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#ffeccd"); g.addColorStop(1, "#f6d9a8");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      ctx.fillStyle = "#e9c98f"; ctx.fillRect(0, GH - 54, GW, 54);
      ctx.strokeStyle = "#8a6134"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(hoop.x - 52, hoop.y - 54); ctx.lineTo(hoop.x - 52, hoop.y + 6); ctx.stroke();
      ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(hoop.x - hoop.w / 2, hoop.y); ctx.lineTo(hoop.x + hoop.w / 2, hoop.y); ctx.stroke();
      ctx.strokeStyle = "rgba(200,160,60,.75)"; ctx.lineWidth = 1.6;
      for (let i = 0; i <= 6; i++) {
        const xx = hoop.x - hoop.w / 2 + (hoop.w / 6) * i;
        ctx.beginPath(); ctx.moveTo(xx, hoop.y); ctx.lineTo(hoop.x - hoop.w / 2 + (hoop.w / 6) * i * 0.72 + hoop.w * 0.14, hoop.y + 34); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(hoop.x - hoop.w / 2 + 5, hoop.y + 34); ctx.lineTo(hoop.x + hoop.w / 2 - 5, hoop.y + 34); ctx.stroke();
      if (drag) {
        ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = "#a8762a"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(ball.x, ball.y); ctx.lineTo(drag.x, drag.y); ctx.stroke(); ctx.restore();
      }
      em(ctx, "🏀", ball.x, ball.y, 28);
      if (msgT > 0) { ctx.fillStyle = "rgba(60,40,10,.66)"; rr(ctx, 66, 200, 228, 52, 16); ctx.fill(); txt(ctx, msg, 180, 226, 22, "#fff"); }
      txt(ctx, "رميات: " + N(shots), 180, GH - 26, 15, "#5a4a2a");
    },
    down(x, y) { if (over || ball.fly) return; drag = { x, y }; },
    move(x, y) { if (drag) drag = { x, y }; },
    up(x, y) {
      if (!drag || over) return;
      const dx = x - ball.x, dy = y - ball.y;
      drag = null;
      if (dy > -60) return;
      ball.fly = true;
      ball.vx = clamp(dx * 1.5, -420, 420);
      ball.vy = clamp(dy * 1.9, -980, -420);
    },
    key(k) {
      if (over || ball.fly) return;
      if (k === " ") { ball.fly = true; ball.vx = (hoop.x - 180) * 1.2; ball.vy = -760; }
    },
  };
};

/* ---------- البولينج ---------- */
IMPL.bowling = function (api) {
  const pins = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) pins.push({ x: 180 + (i - r / 2) * 34, y: 92 + r * 30, down: false });
  let ball = { x: 180, y: 392, vx: 0, vy: 0, moving: false }, drag = null, roll = 1, knocked = 0, over = false, msg = "", msgT = 0, scored = false;
  api.hud({ score: 0, lives: 2, progress: 0, sub: "أسقط ٦ قوارير في رميتين" });
  function endRoll() {
    ball = { x: 180, y: 392, vx: 0, vy: 0, moving: false }; scored = false;
    roll++; api.hud({ lives: 3 - roll, score: knocked, progress: knocked / 6 });
    if (knocked >= 6) { over = true; api.sound("win"); api.win({ score: knocked }); return; }
    if (roll > 2) { over = true; api.sound("lose"); api.lose(); return; }
    msg = "رمية تانية"; msgT = 1.2;
  }
  return {
    update(dt) {
      if (msgT > 0) msgT -= dt;
      if (!ball.moving || over) return;
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (!scored && ball.y < 190) {
        scored = true;
        for (const p of pins) if (!p.down && Math.hypot(p.x - ball.x, p.y - ball.y) < 44) { p.down = true; knocked++; api.sound("pop"); }
        api.hud({ score: knocked, progress: knocked / 6 });
      }
      if (ball.y < -40 || ball.x < -40 || ball.x > GW + 40) endRoll();
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#f3ead2"); g.addColorStop(1, "#e2d3ad");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      ctx.fillStyle = "#d9c79b"; ctx.fillRect(48, 40, GW - 96, GH - 60);
      ctx.strokeStyle = "rgba(150,120,60,.35)"; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(48 + i * 44, GH - 20); ctx.lineTo(48 + i * 44 + 14, 40); ctx.stroke(); }
      for (const p of pins) {
        if (p.down) { em(ctx, "📍", p.x, p.y + 6, 18, 1.2); continue; }
        ctx.fillStyle = "#fffdf7"; ctx.strokeStyle = "#b9a877"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, 9, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#c0504a"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x - 5, p.y - 6); ctx.lineTo(p.x + 5, p.y - 6); ctx.stroke();
      }
      if (drag) {
        ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = "#8a6a1f"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(ball.x, ball.y); ctx.lineTo(drag.x, drag.y); ctx.stroke(); ctx.restore();
      }
      ctx.fillStyle = "#2c5aa0";
      ctx.beginPath(); ctx.arc(ball.x, ball.y, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#12335e";
      [[-4, -4], [4, -4], [0, 4]].forEach((d) => { ctx.beginPath(); ctx.arc(ball.x + d[0], ball.y + d[1], 2, 0, Math.PI * 2); ctx.fill(); });
      if (msgT > 0) { ctx.fillStyle = "rgba(50,40,20,.66)"; rr(ctx, 96, 220, 168, 48, 14); ctx.fill(); txt(ctx, msg, 180, 244, 18, "#fff"); }
      txt(ctx, "قوارير: " + N(knocked) + " / ٦", 180, GH - 22, 15, "#5a4a2a");
    },
    down(x, y) { if (ball.moving || over) return; drag = { x, y }; },
    move(x, y) { if (drag) drag = { x, y }; },
    up(x, y) {
      if (!drag || over) return;
      const dx = x - ball.x, dy = y - ball.y;
      drag = null;
      if (dy > -50) return;
      ball.moving = true; scored = false;
      ball.vx = clamp(dx * 1.6, -300, 300); ball.vy = clamp(dy * 2.2, -1100, -480);
    },
    key(k) { if (k === " " && !ball.moving && !over) { ball.moving = true; ball.vx = rnd(-40, 40); ball.vy = -820; } },
  };
};

/* ---------- صيد السمك ---------- */
IMPL.fishing = function (api) {
  let fish = [], caught = 0, time = 26, spawn = 0.4, over = false, hook = null, hookT = 0, msg = "", msgT = 0, flash = [];
  api.hud({ score: 0, lives: 0, progress: 0, time: time, sub: "اصطد ٥ سمكات قبل ما الوقت يخلص" });
  function add() {
    const shark = Math.random() < 0.22;
    const dir = Math.random() < 0.5 ? 1 : -1;
    fish.push({ x: dir > 0 ? -30 : GW + 30, y: rnd(90, GH - 80), vx: dir * rnd(46, 96), shark, ph: rnd(0, 6) });
  }
  return {
    update(dt) {
      if (over) return;
      time -= dt; api.hud({ time: Math.max(0, time) });
      if (time <= 0) { over = true; api.lose(); return; }
      spawn -= dt;
      if (spawn <= 0) { spawn = rnd(0.5, 0.95); add(); }
      for (const f of fish) { f.x += f.vx * dt; f.y += Math.sin((f.ph += dt * 2)) * 12 * dt; }
      fish = fish.filter((f) => f.x > -60 && f.x < GW + 60);
      if (hook) { hookT += dt; if (hookT > 0.4) { hook = null; } }
      flash = flash.filter((f) => (f.t -= dt) > 0);
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#bfe9f7"); g.addColorStop(1, "#4f9fbd");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const y = 70 + i * 74 + Math.sin((Date.now() / 900) + i) * 6;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(90, y - 12, 270, y + 12, GW, y); ctx.stroke();
      }
      for (const f of fish) em(ctx, f.shark ? "🦈" : "🐟", f.x, f.y, f.shark ? 40 : 30, f.vx > 0 ? 0 : Math.PI);
      for (const f of flash) { ctx.fillStyle = "rgba(255,255,255," + f.t + ")"; ctx.beginPath(); ctx.arc(f.x, f.y, 26 * (1 - f.t), 0, Math.PI * 2); ctx.fill(); }
      if (hook) em(ctx, "🎣", hook.x, hook.y, 30);
      if (msgT > 0) { ctx.fillStyle = "rgba(10,40,60,.66)"; rr(ctx, 92, 200, 176, 48, 14); ctx.fill(); txt(ctx, msg, 180, 224, 18, "#fff"); }
      txt(ctx, "السمك: " + N(caught) + " / ٥", 180, GH - 22, 15, "#fff");
    },
    down(x, y) {
      if (over) return;
      let hit = -1;
      fish.forEach((f, i) => { if (Math.hypot(f.x - x, f.y - y) < (f.shark ? 26 : 22)) hit = i; });
      if (hit < 0) return;
      const f = fish[hit];
      hook = { x: f.x, y: f.y }; hookT = 0;
      if (f.shark) {
        api.sound("bad"); msg = "قرش! 🦈"; msgT = 1; time -= 5;
        fish.splice(hit, 1);
      } else {
        caught++; api.sound("ok"); flash.push({ x: f.x, y: f.y, t: 1 });
        fish.splice(hit, 1); api.hud({ score: caught, progress: caught / 5 });
        if (caught >= 5) { over = true; api.win({ score: caught }); }
      }
    },
  };
};

/* ---------- قفز الضفدع ---------- */
IMPL.frog = function (api) {
  const pads = [];
  let px = 40;
  for (let i = 0; i < 6; i++) { px += rnd(70, 96); pads.push({ x: Math.min(px, GW - 40), w: rnd(44, 62) }); }
  let idx = -1, lives = 3, charge = 0, charging = false, jump = null, over = false, msg = "", msgT = 0;
  const frogX = () => (idx < 0 ? 34 : pads[idx].x);
  api.hud({ score: 0, lives: 3, progress: 0, sub: "اقفز على ٦ ورقات زنبق" });
  return {
    update(dt) {
      if (msgT > 0) msgT -= dt;
      if (charging) charge = Math.min(1, charge + dt / 1.1);
      if (jump) {
        jump.t += dt / 0.45;
        if (jump.t >= 1) {
          const nx = jump.to;
          const target = pads[idx + 1];
          if (target && nx > target.x - target.w / 2 && nx < target.x + target.w / 2) {
            idx++; api.sound("ok"); api.hud({ score: idx + 1, progress: (idx + 1) / 6 });
            if (idx >= pads.length - 1) { over = true; api.sound("win"); api.win({ score: idx + 1 }); }
          } else {
            lives--; api.sound("bad"); api.hud({ lives });
            msg = "وقعت في الميه! 💧"; msgT = 1.2;
            if (lives <= 0) { over = true; api.lose(); }
          }
          jump = null; charge = 0;
        }
      }
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#d9f2b0"); g.addColorStop(1, "#7fc4d6");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      ctx.fillStyle = "#5aa8c4"; ctx.fillRect(0, GH - 150, GW, 150);
      ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { const y = GH - 120 + i * 34; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(100, y - 8, 240, y + 8, GW, y); ctx.stroke(); }
      pads.forEach((p, i) => {
        const y = GH - 96 + (i % 2) * 8;
        ctx.fillStyle = i <= idx ? "#4f9a4a" : "#6cbc57";
        ctx.beginPath(); ctx.ellipse(p.x, y, p.w / 2, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(43,106,43,.6)"; ctx.lineWidth = 2; ctx.stroke();
        if (i === idx + 1) { ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, y, p.w / 2 + 4, 17, 0, 0, Math.PI * 2); ctx.stroke(); }
      });
      const fx = jump ? jump.from + (jump.to - jump.from) * jump.t : frogX();
      const fy = (jump ? GH - 104 - Math.sin(jump.t * Math.PI) * 90 : GH - 104) + (idx % 2 ? 8 : 0);
      em(ctx, "🐸", fx, fy, 32);
      ctx.fillStyle = "rgba(20,40,20,.18)"; rr(ctx, 20, GH - 30, GW - 40, 12, 6); ctx.fill();
      ctx.fillStyle = "#c9a227"; rr(ctx, 20, GH - 30, (GW - 40) * Math.min(1, charge), 12, 6); ctx.fill();
      if (msgT > 0) { ctx.fillStyle = "rgba(20,40,30,.66)"; rr(ctx, 92, 190, 176, 48, 14); ctx.fill(); txt(ctx, msg, 180, 214, 18, "#fff"); }
      txt(ctx, "الورقة " + N(Math.max(0, idx + 1)) + " / ٦", 180, 40, 15, "#2b4a2b");
    },
    down() { if (over || jump) return; charging = true; charge = 0; },
    up() {
      if (!charging || over || jump) return;
      charging = false;
      const from = frogX();
      const to = clamp(from + 30 + charge * 250, 20, GW - 20);
      jump = { from, to, t: 0 };
      api.sound("pop");
    },
    key(k) { if (k === " ") { const from = frogX(); const to = clamp(from + 150, 20, GW - 20); jump = { from, to, t: 0 }; } },
  };
};

/* ---------- هدايا السور ---------- */
IMPL.gifts = function (api, opts) {
  const SUR = (opts && opts.surahs) || [];
  const lab = (i) => (SUR.length ? SUR[i % SUR.length] : "");
  const boxes = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) boxes.push({ x: 78 + c * 102, y: 120 + r * 96, open: false, shake: 0, name: lab(r * 3 + c) });
  let target = -1, timer = 0, opened = 0, lives = 3, over = false;
  api.hud({ score: 0, lives: 3, progress: 0, sub: "افتح ٥ هدايا" });
  function nextTarget() {
    const free = boxes.map((b, i) => (b.open ? -1 : i)).filter((i) => i >= 0);
    if (!free.length) return;
    target = pick(free);
    timer = Math.max(0.75, 1.45 - opened * 0.1);
  }
  nextTarget();
  return {
    update(dt) {
      if (over) return;
      if (target >= 0) {
        timer -= dt;
        boxes[target].shake = 1;
        if (timer <= 0) {
          boxes[target].shake = 0; lives--; api.sound("bad"); api.hud({ lives });
          if (lives <= 0) { over = true; api.lose(); return; }
          nextTarget();
        }
      }
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#fff3f4"); g.addColorStop(1, "#ffe4e6");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      boxes.forEach((b) => {
        const sh = b.shake ? Math.sin(Date.now() / 45) * 4 : 0;
        ctx.fillStyle = b.open ? "#f3e6c8" : "#e0705f";
        rr(ctx, b.x - 40 + sh, b.y - 34, 80, 68, 12); ctx.fill();
        ctx.fillStyle = b.open ? "#e6d3a3" : "#f3d9a4";
        rr(ctx, b.x - 40 + sh, b.y - 12, 80, 14, 3); ctx.fill();
        rr(ctx, b.x - 8 + sh, b.y - 34, 16, 68, 2); ctx.fill();
        if (b.open) { em(ctx, "✨", b.x, b.y - 2, 26); }
        else {
          ctx.save();
          ctx.font = '700 9px Cairo, sans-serif'; ctx.fillStyle = "#fff6e2";
          ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
          const nm = (b.name || "").replace(/^سُورَةُ\s*/, "").slice(0, 9);
          ctx.fillText(nm, b.x + sh, b.y + 12);
          ctx.restore();
        }
        if (b.shake) { ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 3; rr(ctx, b.x - 44, b.y - 38, 88, 76, 14); ctx.stroke(); }
      });
      txt(ctx, "الهدايا: " + N(opened) + " / ٥", 180, 60, 16, "#7a3b3b");
    },
    down(x, y) {
      if (over) return;
      const i = boxes.findIndex((b) => Math.abs(b.x - x) < 44 && Math.abs(b.y - y) < 40);
      if (i < 0 || boxes[i].open) return;
      if (i === target) {
        boxes[i].open = true; boxes[i].shake = 0; opened++; api.sound("ok");
        api.hud({ score: opened, progress: opened / 5 });
        if (opts && opts.tasmi) { over = true; api.sound("win"); api.win({ score: opened, surah: boxes[i].name }); return; }
        if (opened >= 5) { over = true; api.sound("win"); api.win({ score: opened }); return; }
        nextTarget();
      } else {
        lives--; api.sound("bad"); api.hud({ lives });
        if (lives <= 0) { over = true; api.lose(); }
      }
    },
  };
};

/* ---------- بالونات السور ---------- */
IMPL.balloons = function (api, opts) {
  const SUR = (opts && opts.surahs) || [];
  let bs = [], popped = 0, lives = 3, spawn = 0.5, over = false;
  const COL = ["#d9645d", "#e3c158", "#2c8fb0", "#6cbc57", "#8e5aa8"];
  api.hud({ score: 0, lives: 3, progress: 0, sub: "فقّع ٩ بالونات" });
  return {
    update(dt) {
      if (over) return;
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.36, 0.8 - popped * 0.045);
        bs.push({ x: rnd(34, GW - 34), y: GH + 30, vy: rnd(52, 86) + popped * 6, c: pick(COL), r: 22, sw: rnd(0, 6), name: SUR.length ? SUR[Math.floor(Math.random() * SUR.length)] : "" });
      }
      for (const b of bs) { b.y -= b.vy * dt; b.x += Math.sin((b.sw += dt * 1.6)) * 16 * dt; }
      bs = bs.filter((b) => {
        if (b.y < -40) {
          lives--; api.sound("bad"); api.hud({ lives });
          if (lives <= 0) { over = true; api.lose(); }
          return false;
        }
        return true;
      });
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#dff1ff"); g.addColorStop(1, "#ffeef0");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      em(ctx, "☁️", 60, 60, 40); em(ctx, "☁️", 290, 100, 34);
      for (const b of bs) {
        ctx.fillStyle = b.c;
        ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r, b.r * 1.18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.45)";
        ctx.beginPath(); ctx.ellipse(b.x - 6, b.y - 8, 5, 7, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(90,70,40,.5)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(b.x, b.y + b.r * 1.18); ctx.quadraticCurveTo(b.x + 8, b.y + b.r + 18, b.x, b.y + b.r + 32); ctx.stroke();
        if (b.name) {
          ctx.save();
          ctx.font = '700 9px Cairo, sans-serif'; ctx.fillStyle = "#fffdf7";
          ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
          ctx.fillText(b.name.replace(/^سُورَةُ\s*/, "").slice(0, 8), b.x, b.y);
          ctx.restore();
        }
      }
    },
    down(x, y) {
      if (over) return;
      for (let i = bs.length - 1; i >= 0; i--) {
        const b = bs[i];
        if (Math.hypot(b.x - x, (b.y - y) * 0.85) < b.r + 6) {
          bs.splice(i, 1); popped++; api.sound("pop");
          api.hud({ score: popped, progress: popped / 8 });
          if (opts && opts.tasmi) { over = true; api.sound("win"); api.win({ score: popped, surah: b.name }); return; }
          if (popped >= 9) { over = true; api.sound("win"); api.win({ score: popped }); }
          return;
        }
      }
    },
  };
};

/* ---------- بيض السور ---------- */
IMPL.eggs = function (api, opts) {
  const SUR = (opts && opts.surahs) || [];
  let eggs = [], hatched = 0, lives = 3, over = false, spawn = 0.3, msg = "", msgT = 0;
  api.hud({ score: 0, lives: 3, progress: 0, sub: "افقس ٥ بيضات في الوقت المناسب" });
  return {
    update(dt) {
      if (over) return;
      if (msgT > 0) msgT -= dt;
      spawn -= dt;
      if (spawn <= 0 && eggs.length < 3) { spawn = rnd(0.5, 0.9); eggs.push({ x: rnd(60, GW - 60), y: rnd(120, GH - 100), t: 0, life: Math.max(0.9, 1.9 - hatched * 0.12), done: false, name: SUR.length ? SUR[Math.floor(Math.random() * SUR.length)] : "" }); }
      for (const e of eggs) e.t += dt;
      eggs = eggs.filter((e) => {
        if (!e.done && e.t > e.life) {
          lives--; api.sound("bad"); api.hud({ lives });
          msg = "فاتت الفرصة!"; msgT = 1;
          if (lives <= 0) { over = true; api.lose(); }
          return false;
        }
        return true;
      });
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#fffdf4"); g.addColorStop(1, "#fdf0cf");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      em(ctx, "🪹", 180, GH - 46, 120);
      for (const e of eggs) {
        const p = e.t / e.life;
        const ready = p > 0.55 && p < 0.9;
        ctx.strokeStyle = "rgba(180,150,80,.28)"; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(e.x, e.y, 30, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = ready ? "#c9a227" : "#e3c158"; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(e.x, e.y, 30, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ctx.stroke();
        if (e.done) { em(ctx, "🐣", e.x, e.y, 34); continue; }
        em(ctx, "🥚", e.x + (ready ? Math.sin(Date.now() / 60) * 2 : 0), e.y, ready ? 34 : 30);
        if (e.name) {
          ctx.save();
          ctx.font = '700 9px Cairo, sans-serif'; ctx.fillStyle = ready ? "#7a5a17" : "#a08c60";
          ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
          ctx.fillText(e.name.replace(/^سُورَةُ\s*/, "").slice(0, 9), e.x, e.y + 36);
          ctx.restore();
        }
      }
      if (msgT > 0) { ctx.fillStyle = "rgba(90,70,20,.62)"; rr(ctx, 96, 70, 168, 46, 14); ctx.fill(); txt(ctx, msg, 180, 93, 17, "#fff"); }
      txt(ctx, "فقس: " + N(hatched) + " / ٥", 180, GH - 22, 15, "#6b5a2a");
    },
    down(x, y) {
      if (over) return;
      for (const e of eggs) {
        if (e.done || Math.hypot(e.x - x, e.y - y) > 32) continue;
        const p = e.t / e.life;
        if (p > 0.5) {
          e.done = true; hatched++; api.sound("ok");
          api.hud({ score: hatched, progress: hatched / 5 });
          if (opts && opts.tasmi) { over = true; api.sound("win"); api.win({ score: hatched, surah: e.name }); }
          else if (hatched >= 5) { over = true; api.sound("win"); api.win({ score: hatched }); }
        } else {
          lives--; api.sound("bad"); api.hud({ lives });
          e.done = true; msg = "بدري أوي! 🥚"; msgT = 1;
          if (lives <= 0) { over = true; api.lose(); }
        }
        return;
      }
    },
  };
};

/* ---------- سباق السيارات ---------- */
IMPL.race = function (api) {
  let cx = 180, dist = 0, obs = [], lives = 3, spawn = 1.0, over = false, speed = 175, hitT = 0;
  const NEED = 2400;
  api.hud({ score: 0, lives: 3, progress: 0, sub: "وصّل العربية لخط النهاية" });
  return {
    update(dt) {
      if (over) return;
      if (hitT > 0) hitT -= dt;
      speed = 175 + (dist / NEED) * 150;
      dist += speed * dt;
      api.hud({ progress: Math.min(1, dist / NEED), score: Math.floor((dist / NEED) * 100) });
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.34, 0.95 - (dist / NEED) * 0.5);
        obs.push({ x: rnd(74, 286), y: -50, k: Math.random() < 0.5 ? "cone" : "car" });
      }
      for (const o of obs) o.y += speed * 1.12 * dt;
      obs = obs.filter((o) => {
        if (!o.hit && o.y > GH - 152 && o.y < GH - 66 && Math.abs(o.x - cx) < 33) {
          o.hit = true; hitT = 0.5; lives--; api.sound("bad"); api.hud({ lives });
          if (lives <= 0) { over = true; api.lose(); }
          return false;
        }
        return o.y < GH + 70;
      });
      if (dist >= NEED) { over = true; api.sound("win"); api.win({ score: 100 }); }
      cx = clamp(cx, 62, 298);
    },
    draw(ctx) {
      ctx.fillStyle = "#8c9a86"; ctx.fillRect(0, 0, GW, GH);
      ctx.fillStyle = "#5b6357"; ctx.fillRect(56, 0, GW - 112, GH);
      ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 4;
      ctx.setLineDash([26, 26]);
      const off = (dist * 0.6) % 52;
      for (let i = -1; i < 9; i++) {
        const y = i * 52 + off;
        ctx.beginPath(); ctx.moveTo(124, y); ctx.lineTo(124, y + 24); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(236, y); ctx.lineTo(236, y + 24); ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.strokeStyle = "#f6e7b8"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(58, 0); ctx.lineTo(58, GH); ctx.moveTo(GW - 58, 0); ctx.lineTo(GW - 58, GH); ctx.stroke();
      for (const o of obs) {
        if (o.k === "cone") {
          ctx.fillStyle = "#e2703a"; ctx.beginPath();
          ctx.moveTo(o.x, o.y - 16); ctx.lineTo(o.x + 13, o.y + 14); ctx.lineTo(o.x - 13, o.y + 14); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.fillRect(o.x - 8, o.y - 2, 16, 5);
        } else em(ctx, "🚙", o.x, o.y, 34, Math.PI);
      }
      const shake = hitT > 0 ? Math.sin(Date.now() / 30) * 4 : 0;
      em(ctx, "🚗", cx + shake, GH - 100, 40, Math.PI);
      ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(0, 0, GW, 6);
      txt(ctx, "المسافة " + N(Math.floor((dist / NEED) * 100)) + "٪", 180, 24, 15, "#2a3a2a");
    },
    down(x) { cx = x; }, move(x) { cx = x; },
    key(k) { if (k === "arrowleft") cx -= 30; if (k === "arrowright") cx += 30; },
  };
};

/* ---------- صاروخ القمر ---------- */
IMPL.rocket = function (api) {
  let rx = 180, prog = 0, lives = 3, items = [], spawn = 0.6, over = false, t = 0, hitT = 0;
  api.hud({ score: 0, lives: 3, progress: 0, sub: "اجمع النجوم لحد ما توصل للقمر" });
  return {
    update(dt) {
      if (over) return;
      t += dt; if (hitT > 0) hitT -= dt;
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.3, 0.66 - prog / 260);
        items.push({ x: rnd(30, GW - 30), y: -24, vy: rnd(90, 150) + prog, star: Math.random() < 0.55 });
      }
      for (const i of items) i.y += i.vy * dt;
      items = items.filter((i) => {
        if (Math.hypot(i.x - rx, i.y - (GH - 110)) < 30) {
          if (i.star) { prog = Math.min(100, prog + 11); api.sound("ok"); api.hud({ progress: prog / 100, score: Math.round(prog) }); }
          else { lives--; hitT = 0.4; api.sound("bad"); api.hud({ lives }); if (lives <= 0) { over = true; api.lose(); } }
          return false;
        }
        return i.y < GH + 30;
      });
      if (prog >= 100) { over = true; api.sound("win"); api.win({ score: 100 }); }
      rx = clamp(rx, 26, GW - 26);
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#1b2350"); g.addColorStop(1, "#4a5aa8");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      for (let i = 0; i < 26; i++) {
        const x = (i * 97) % GW, y = ((i * 173 + t * 40) % GH);
        ctx.fillStyle = "rgba(255,255,255," + (0.25 + (i % 3) * 0.2) + ")";
        ctx.fillRect(x, y, 2, 2);
      }
      em(ctx, "🌕", 300, 54, 46);
      for (const i of items) em(ctx, i.star ? "⭐" : "☄️", i.x, i.y, i.star ? 24 : 28);
      const shake = hitT > 0 ? Math.sin(Date.now() / 30) * 3 : 0;
      em(ctx, "🚀", rx + shake, GH - 110, 40);
      ctx.fillStyle = "rgba(255,255,255,.18)"; rr(ctx, 24, GH - 34, GW - 48, 12, 6); ctx.fill();
      ctx.fillStyle = "#e3c158"; rr(ctx, 24, GH - 34, (GW - 48) * (prog / 100), 12, 6); ctx.fill();
      txt(ctx, "الارتفاع " + N(Math.round(prog)) + "٪", 180, 24, 15, "#eef2ff");
    },
    down(x) { rx = x; }, move(x) { rx = x; },
    key(k) { if (k === "arrowleft") rx -= 26; if (k === "arrowright") rx += 26; },
  };
};

/* ---------- بناء البرج ---------- */
IMPL.tower = function (api) {
  let stack = [{ x: 180, w: 116 }], moving = { x: 40, w: 116, dir: 1, v: 130 }, falling = null, floors = 0, over = false, msg = "", msgT = 0;
  const BH = 22;
  api.hud({ score: 0, lives: 3, progress: 0, sub: "طابق ٦ طوابق فوق بعض" });
  function targetY() { return GH - 46 - stack.length * BH; }
  return {
    update(dt) {
      if (msgT > 0) msgT -= dt;
      if (over) return;
      if (falling) {
        falling.y += 900 * dt;
        if (falling.y >= targetY()) {
          const last = stack[stack.length - 1];
          const off = Math.abs(falling.x - last.x);
          if (off > last.w * 0.78) {
            api.sound("bad"); msg = "الطابق وقع! 🧱"; msgT = 1.2; over = true; api.hud({ lives: 0 }); api.lose(); return;
          }
          const w = Math.max(38, last.w - off * 0.55);
          stack.push({ x: falling.x, w });
          floors++; api.sound("ok");
          api.hud({ score: floors, progress: floors / 6 });
          moving = { x: falling.x < 180 ? GW - 60 : 40, w, dir: falling.x < 180 ? -1 : 1, v: 130 + floors * 26 };
          falling = null;
          if (floors >= 6) { over = true; api.sound("win"); api.win({ score: floors }); }
        }
      } else {
        moving.x += moving.dir * moving.v * dt;
        if (moving.x < moving.w / 2 + 12) { moving.x = moving.w / 2 + 12; moving.dir = 1; }
        if (moving.x > GW - moving.w / 2 - 12) { moving.x = GW - moving.w / 2 - 12; moving.dir = -1; }
      }
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#fff8ec"); g.addColorStop(1, "#f6e3bf");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      const camY = Math.max(0, (stack.length - 7) * BH);
      ctx.save(); ctx.translate(0, camY);
      stack.forEach((b, i) => {
        const y = GH - 46 - (i + 1) * BH;
        ctx.fillStyle = i % 2 ? "#c0644a" : "#d9785a";
        rr(ctx, b.x - b.w / 2, y, b.w, BH - 3, 3); ctx.fill();
        ctx.strokeStyle = "rgba(107,52,16,.5)"; ctx.lineWidth = 1.5; ctx.stroke();
      });
      if (falling) {
        ctx.fillStyle = "#d9785a";
        rr(ctx, falling.x - moving.w / 2, falling.y, moving.w, BH - 3, 3); ctx.fill();
        ctx.strokeStyle = "rgba(107,52,16,.5)"; ctx.stroke();
      } else if (!over) {
        ctx.fillStyle = "#e0906f";
        rr(ctx, moving.x - moving.w / 2, 70, moving.w, BH - 3, 3); ctx.fill();
        ctx.strokeStyle = "rgba(107,52,16,.5)"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = "rgba(150,110,40,.5)";
        ctx.beginPath(); ctx.moveTo(moving.x, 92); ctx.lineTo(moving.x, targetY()); ctx.stroke(); ctx.restore();
      }
      ctx.restore();
      em(ctx, "🏛️", GW - 40, GH - 24, 34);
      if (msgT > 0) { ctx.fillStyle = "rgba(80,50,20,.66)"; rr(ctx, 92, 150, 176, 48, 14); ctx.fill(); txt(ctx, msg, 180, 174, 18, "#fff"); }
      txt(ctx, "الطوابق: " + N(floors) + " / ٦", 180, 30, 16, "#6b4a2a");
    },
    down() { if (falling || over) return; falling = { x: moving.x, y: 70 }; },
    key(k) { if ((k === " " || k === "enter") && !falling && !over) falling = { x: moving.x, y: 70 }; },
  };
};

/* ---------- تسلّق الجبل ---------- */
IMPL.climb = function (api) {
  const PL = 8, CLIMB_T = 4;
  let idx = 0, lives = 3, timer = CLIMB_T, over = false, anim = 0, msg = "", msgT = 0, wrongT = 0;
  const side = (i) => i % 2; // 0 شمال ، 1 يمين
  api.hud({ score: 0, lives: 3, progress: 0, sub: "دوس على الناحية اللي فيها الصخرة اللي بعدها" });
  function ledgeY(i) { return GH - 60 - i * 44; }
  function ledgeX(i) { return side(i) === 0 ? 96 : 264; }
  return {
    update(dt) {
      if (msgT > 0) msgT -= dt;
      if (wrongT > 0) wrongT -= dt;
      if (over) return;
      if (anim > 0) { anim = Math.max(0, anim - dt * 3.4); return; }
      timer -= dt;
      if (timer <= 0) {
        lives--; api.sound("bad"); api.hud({ lives }); timer = CLIMB_T;
        msg = "بطّأت! ⏱"; msgT = 1;
        if (lives <= 0) { over = true; api.lose(); }
      }
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#cfe6f7"); g.addColorStop(1, "#efe4c9");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      ctx.fillStyle = "#9aa28c";
      ctx.beginPath(); ctx.moveTo(20, GH); ctx.lineTo(180, 40); ctx.lineTo(340, GH); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#8b947d";
      ctx.beginPath(); ctx.moveTo(180, 40); ctx.lineTo(240, 150); ctx.lineTo(120, 150); ctx.closePath(); ctx.fill();
      em(ctx, "🚩", 180, 34, 26);
      for (let i = 0; i < PL; i++) {
        const y = ledgeY(i), x = ledgeX(i);
        ctx.fillStyle = i <= idx ? "#c9a227" : "#b9a077";
        rr(ctx, x - 40, y, 80, 12, 5); ctx.fill();
        ctx.strokeStyle = "rgba(90,70,30,.4)"; ctx.lineWidth = 1.5; ctx.stroke();
        if (i === idx + 1) {
          ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 3;
          ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(x, y + 4, 24, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      const cx = ledgeX(idx) + (anim > 0 ? (ledgeX(Math.min(idx + 1, PL - 1)) - ledgeX(idx)) * (1 - anim) : 0);
      const cy = ledgeY(idx) - 18 - (anim > 0 ? (ledgeY(Math.min(idx + 1, PL - 1)) - ledgeY(idx)) * (1 - anim) : 0);
      em(ctx, "🧗", cx + (wrongT > 0 ? Math.sin(Date.now() / 40) * 4 : 0), cy, 34);
      ctx.fillStyle = "rgba(40,40,30,.2)"; rr(ctx, 20, GH - 26, GW - 40, 10, 5); ctx.fill();
      ctx.fillStyle = timer / CLIMB_T > 0.35 ? "#6cbc57" : "#d9645d";
      rr(ctx, 20, GH - 26, (GW - 40) * Math.max(0, timer / CLIMB_T), 10, 5); ctx.fill();
      if (msgT > 0) { ctx.fillStyle = "rgba(40,40,30,.66)"; rr(ctx, 96, 120, 168, 46, 14); ctx.fill(); txt(ctx, msg, 180, 143, 17, "#fff"); }
      txt(ctx, "الصخرة " + N(idx + 1) + " / " + N(PL), 180, 22, 15, "#3a4a3a");
    },
    down(x) {
      if (over || anim > 0) return;
      const want = side(idx + 1);
      const tapSide = x < GW / 2 ? 0 : 1;
      if (idx + 1 >= PL) return;
      if (tapSide === want) {
        idx++; anim = 1; timer = CLIMB_T; api.sound("ok");
        api.hud({ score: idx, progress: idx / (PL - 1) });
        if (idx >= PL - 1) { over = true; api.sound("win"); api.win({ score: PL }); }
      } else {
        lives--; wrongT = 0.3; api.sound("bad"); api.hud({ lives });
        msg = "الناحية الغلط!"; msgT = 1;
        if (lives <= 0) { over = true; api.lose(); }
      }
    },
    key(k) { if (k === "arrowleft") this.down(10); if (k === "arrowright") this.down(GW - 10); },
  };
};

/* ---------- زراعة الشجرة ---------- */
IMPL.tree = function (api) {
  let marker = 0, dir = 1, speed = 0.85, stage = 0, lives = 3, over = false, zone = [0.34, 0.66], msg = "", msgT = 0;
  api.hud({ score: 0, lives: 3, progress: 0, sub: "دوس في المنطقة الذهبية ٥ مرات" });
  return {
    update(dt) {
      if (msgT > 0) msgT -= dt;
      if (over) return;
      marker += dir * speed * dt;
      if (marker > 1) { marker = 1; dir = -1; }
      if (marker < 0) { marker = 0; dir = 1; }
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#e8f6ff"); g.addColorStop(1, "#e8f7d8");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      ctx.fillStyle = "#cbe8c3"; ctx.fillRect(0, GH - 90, GW, 90);
      em(ctx, "☀️", 300, 56, 44);
      const cx = 180, base = GH - 90;
      const trunkH = 26 + stage * 24;
      ctx.fillStyle = "#8a5a2b";
      rr(ctx, cx - 9, base - trunkH, 18, trunkH, 6); ctx.fill();
      if (stage > 0) {
        const r = 22 + stage * 13;
        ctx.fillStyle = "#4f9a4a";
        ctx.beginPath(); ctx.arc(cx, base - trunkH - r * 0.5, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#6cbc57";
        ctx.beginPath(); ctx.arc(cx - r * 0.5, base - trunkH - r * 0.2, r * 0.62, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + r * 0.5, base - trunkH - r * 0.25, r * 0.58, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < Math.min(stage, 4); i++) em(ctx, "🍎", cx - r * 0.5 + i * (r * 0.42), base - trunkH - r * 0.2 + (i % 2) * 12, 16);
      }
      ctx.fillStyle = "#e8e0cc"; rr(ctx, 30, GH - 56, GW - 60, 20, 10); ctx.fill();
      ctx.fillStyle = "rgba(201,162,39,.35)";
      rr(ctx, 30 + (GW - 60) * zone[0], GH - 56, (GW - 60) * (zone[1] - zone[0]), 20, 10); ctx.fill();
      ctx.fillStyle = "#c9a227";
      rr(ctx, 30 + (GW - 60) * zone[0], GH - 56, (GW - 60) * (zone[1] - zone[0]), 20, 10); ctx.fill();
      const mx = 30 + (GW - 60) * marker;
      ctx.fillStyle = "#3b2e12"; rr(ctx, mx - 3, GH - 62, 6, 32, 3); ctx.fill();
      if (msgT > 0) { ctx.fillStyle = "rgba(50,60,30,.66)"; rr(ctx, 96, 100, 168, 46, 14); ctx.fill(); txt(ctx, msg, 180, 123, 17, "#fff"); }
      txt(ctx, "النمو " + N(stage) + " / ٥", 180, 26, 16, "#3a5a2a");
    },
    down() {
      if (over) return;
      if (marker >= zone[0] && marker <= zone[1]) {
        stage++; speed += 0.22; api.sound("ok");
        const w = Math.max(0.06, 0.16 - stage * 0.014);
        const c = rnd(0.2, 0.8);
        zone = [clamp(c - w / 2, 0.08, 0.92 - w), 0];
        zone[1] = zone[0] + w;
        api.hud({ score: stage, progress: stage / 5 });
        if (stage >= 5) { over = true; api.sound("win"); api.win({ score: stage }); }
      } else {
        lives--; api.sound("bad"); api.hud({ lives });
        msg = "بعيد عن النص!"; msgT = 1;
        if (lives <= 0) { over = true; api.lose(); }
      }
    },
    key(k) { if (k === " " || k === "enter") this.down(); },
  };
};

/* ---------- صناديق السور (لعبة الصدفة) ---------- */
IMPL.boxes = function (api, opts) {
  const SUR = (opts && opts.surahs) || [];
  const prizeSurah = () => (SUR.length ? SUR[Math.floor(Math.random() * SUR.length)] : "");
  const pos = [90, 180, 270];
  let prize = 1, phase = "show", t = 0, swaps = [], round = 0, found = 0, lives = 3, over = false, msg = "", msgT = 0, cur = [0, 1, 2];
  api.hud({ score: 0, lives: 3, progress: 0, sub: "لاقي الصندوق اللي فيه الجايزة ٣ مرات" });
  function newRound() {
    cur = [0, 1, 2];
    prize = Math.floor(rnd(0, 3));
    swaps = [];
    const n = 2 + round;
    for (let i = 0; i < n; i++) swaps.push([Math.floor(rnd(0, 3)), Math.floor(rnd(0, 3))]);
    phase = "show"; t = 0;
  }
  newRound();
  return {
    update(dt) {
      if (msgT > 0) msgT -= dt;
      if (over) return;
      t += dt;
      if (phase === "show" && t > 1.1) { phase = "shuffle"; t = 0; }
      else if (phase === "shuffle") {
        if (t > Math.max(0.28, 0.55 - round * 0.07)) {
          t = 0;
          if (swaps.length) {
            const [a, b] = swaps.shift();
            const tmp = cur[a]; cur[a] = cur[b]; cur[b] = tmp;
            api.sound("pop");
          } else { phase = "pick"; }
        }
      }
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#fff6e0"); g.addColorStop(1, "#f7e2b8");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      ctx.fillStyle = "#e8d6ae"; rr(ctx, 24, 190, GW - 48, 90, 16); ctx.fill();
      cur.forEach((p, slot) => {
        const x = pos[slot];
        const y = 236;
        if (phase === "show" && p === prize) {
          em(ctx, "💎", x, y - 44, 30);
          ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(x, y - 44, 20, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = "#c8964e";
        rr(ctx, x - 34, y - 30, 68, 60, 10); ctx.fill();
        ctx.fillStyle = "#e6c88e"; rr(ctx, x - 34, y - 10, 68, 12, 3); ctx.fill();
        rr(ctx, x - 7, y - 30, 14, 60, 2); ctx.fill();
        if (phase === "pick") { ctx.strokeStyle = "rgba(201,162,39,.55)"; ctx.lineWidth = 3; rr(ctx, x - 38, y - 34, 76, 68, 12); ctx.stroke(); }
      });
      const label = phase === "show" ? "شوف الجايزة فين…" : phase === "shuffle" ? "بيخلطوا…" : "فين الجايزة؟";
      txt(ctx, label, 180, 120, 19, "#6b4a1a");
      if (msgT > 0) { ctx.fillStyle = "rgba(80,60,20,.66)"; rr(ctx, 96, 340, 168, 46, 14); ctx.fill(); txt(ctx, msg, 180, 363, 17, "#fff"); }
      txt(ctx, "لقيت: " + N(found) + " / ٣", 180, 408, 15, "#6b4a1a");
    },
    down(x, y) {
      if (over || phase !== "pick" || y < 170 || y > 300) return;
      let slot = -1;
      pos.forEach((p, i) => { if (Math.abs(p - x) < 38) slot = i; });
      if (slot < 0) return;
      if (cur[slot] === prize) {
        found++; round++; api.sound("ok");
        api.hud({ score: found, progress: found / 3 });
        if (opts && opts.tasmi) { over = true; api.sound("win"); api.win({ score: found, surah: prizeSurah() }); return; }
        if (found >= 3) { over = true; api.sound("win"); api.win({ score: found }); return; }
        msg = "صح! 🎉"; msgT = 1;
        newRound();
      } else {
        lives--; api.sound("bad"); api.hud({ lives });
        msg = "غلط! 💎 كان في مكان تاني"; msgT = 1.2;
        if (lives <= 0) { over = true; api.lose(); return; }
        round++; newRound();
      }
    },
  };
};

/* ---------- خريطة الكنز ---------- */
IMPL.treasure = function (api) {
  const N5 = 5, CELL = 56, OX = 40, OY = 96;
  let px = 0, py = 4, gems = [], traps = [], got = 0, lives = 3, over = false, steps = 0, msg = "", msgT = 0, chest = { x: 4, y: 0 };
  function free(x, y) { return !(x === px && y === py) && !gems.some((g) => g.x === x && g.y === y && g.got); }
  (function place() {
    const used = {};
    const take = () => {
      let x, y, k = 0;
      do { x = Math.floor(rnd(0, N5)); y = Math.floor(rnd(0, N5)); k++; } while (k < 60 && (used[x + ":" + y] || (x === 0 && y === 4) || (x === 4 && y === 0)));
      used[x + ":" + y] = 1; return { x, y };
    };
    for (let i = 0; i < 3; i++) { const p = take(); gems.push({ x: p.x, y: p.y, got: false }); }
    for (let i = 0; i < 4; i++) { const p = take(); traps.push({ x: p.x, y: p.y, hit: false }); }
  })();
  api.hud({ score: 0, lives: 3, progress: 0, sub: "اجمع ٣ جواهر وبعدين افتح الصندوق" });
  function move(dx, dy) {
    if (over) return;
    const nx = clamp(px + dx, 0, N5 - 1), ny = clamp(py + dy, 0, N5 - 1);
    if (nx === px && ny === py) return;
    px = nx; py = ny; steps++;
    const g = gems.find((g) => g.x === px && g.y === py && !g.got);
    if (g) { g.got = true; got++; api.sound("ok"); api.hud({ score: got, progress: got / 3 }); }
    const tr = traps.find((t) => t.x === px && t.y === py && !t.hit);
    if (tr) {
      tr.hit = true; lives--; api.sound("bad"); api.hud({ lives });
      msg = "فخ! 💥"; msgT = 1.6;
      if (lives <= 0) { over = true; api.lose(); return; }
    }
    if (px === chest.x && py === chest.y) {
      if (got >= 3) { over = true; api.sound("win"); api.win({ score: 3 }); }
      else { msg = "لسه فاضل جواهر! 💎"; msgT = 1.6; }
    }
  }
  return {
    update(dt) { if (msgT > 0) msgT -= dt; },
    draw(ctx) {
      ctx.fillStyle = "#f6ecd2"; ctx.fillRect(0, 0, GW, GH);
      ctx.fillStyle = "#e3d3a9"; ctx.fillRect(OX - 8, OY - 8, N5 * CELL + 16, N5 * CELL + 16);
      for (let y = 0; y < N5; y++) for (let x = 0; x < N5; x++) {
        const cx = OX + x * CELL + CELL / 2, cy = OY + y * CELL + CELL / 2;
        ctx.fillStyle = (x + y) % 2 ? "#f7f0dc" : "#efe4c6";
        ctx.fillRect(OX + x * CELL, OY + y * CELL, CELL, CELL);
        ctx.strokeStyle = "rgba(160,130,70,.25)"; ctx.lineWidth = 1;
        ctx.strokeRect(OX + x * CELL, OY + y * CELL, CELL, CELL);
        if (x === chest.x && y === chest.y) em(ctx, got >= 3 ? "🎁" : "🏛️", cx, cy, 30);
      }
      for (const g of gems) if (!g.got) em(ctx, "💎", OX + g.x * CELL + CELL / 2, OY + g.y * CELL + CELL / 2, 24);
      for (const t of traps) if (!t.hit) em(ctx, "🕳️", OX + t.x * CELL + CELL / 2, OY + t.y * CELL + CELL / 2, 22);
      em(ctx, "🧭", OX + px * CELL + CELL / 2, OY + py * CELL + CELL / 2, 30);
      txt(ctx, "جواهر: " + N(got) + " / ٣", 180, 60, 16, "#6b4a1a");
      if (msgT > 0) { ctx.fillStyle = "rgba(80,60,20,.88)"; rr(ctx, 84, GH - 55, 192, 24, 8); ctx.fill(); txt(ctx, msg, 180, GH - 39, 13, "#fff"); }
    },
    down(x, y) {
      if (over) return;
      const gx = Math.floor((x - OX) / CELL), gy = Math.floor((y - OY) / CELL);
      if (gx < 0 || gy < 0 || gx >= N5 || gy >= N5) return;
      const dx = gx - px, dy = gy - py;
      if (!dx && !dy) return;
      if (Math.abs(dx) + Math.abs(dy) === 1) { move(dx, dy); return; }
      if (Math.abs(dx) >= Math.abs(dy)) move(dx > 0 ? 1 : -1, 0);
      else move(0, dy > 0 ? 1 : -1);
    },
    move(x, y) {
      if (over) return;
      const gx = Math.floor((x - OX) / CELL), gy = Math.floor((y - OY) / CELL);
      if (gx < 0 || gy < 0 || gx >= N5 || gy >= N5) return;
      const dx = gx - px, dy = gy - py;
      if (Math.abs(dx) + Math.abs(dy) === 1) move(dx, dy);
    },
    key(k) {
      if (k === "arrowup") move(0, -1);
      else if (k === "arrowdown") move(0, 1);
      else if (k === "arrowleft") move(-1, 0);
      else if (k === "arrowright") move(1, 0);
    },
  };
};

/* ---------- عجلة السور ---------- */
IMPL.wheel = function (api, opts) {
  const items = (opts && opts.items && opts.items.length ? opts.items : ["سورة"]).slice(0, 12);
  const seg = (Math.PI * 2) / items.length;
  const COL = ["#c9a227", "#2f6f4f", "#c0504a", "#2c5aa0", "#e3c158", "#8e5aa8", "#d9822b", "#0f766e", "#b5476b", "#3f7f9c", "#7a8f3a", "#a35a2a"];
  let ang = 0, vel = 0, spinning = false, res = null, over = false, shown = 0;
  api.hud({ score: 0, lives: 0, progress: 0, sub: "أدر العجلة واقرأ اللي تطلع" });
  function resolve() {
    const two = Math.PI * 2;
    const a = (((-Math.PI / 2 - ang) % two) + two) % two;
    const i = Math.floor(a / seg) % items.length;
    res = items[i];
    over = true; api.sound("win");
    api.win({ surah: res });
  }
  return {
    spin() {
      if (spinning || over) return;
      spinning = true; vel = rnd(11, 15); api.sound("pop");
    },
    update(dt) {
      if (!spinning) return;
      ang += vel * dt;
      vel *= Math.pow(0.32, dt);
      if (vel < 0.55) { spinning = false; vel = 0; resolve(); }
    },
    draw(ctx) {
      const cx = GW / 2, cy = 200, R = 148;
      const g = ctx.createLinearGradient(0, 0, 0, GH);
      g.addColorStop(0, "#fffdf6"); g.addColorStop(1, "#f7efd9");
      ctx.fillStyle = g; ctx.fillRect(0, 0, GW, GH);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      items.forEach((name, i) => {
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.arc(0, 0, R, i * seg, (i + 1) * seg); ctx.closePath();
        ctx.fillStyle = COL[i % COL.length]; ctx.fill();
        ctx.strokeStyle = "rgba(255,253,247,.85)"; ctx.lineWidth = 2; ctx.stroke();
        ctx.save(); ctx.rotate(i * seg + seg / 2);
        ctx.fillStyle = "#fff"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.font = "700 " + (items.length > 9 ? 13 : 15) + 'px "Amiri", Cairo, serif';
        ctx.direction = "rtl";
        const label = name.replace(/^سُورَةُ\s*/, "").replace(/^سورة\s*/, "");
        ctx.fillText(label.slice(0, 14), R - 14, 0);
        ctx.restore();
      });
      ctx.restore();
      ctx.fillStyle = "#fffdf7"; ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      txt(ctx, "س", cx, cy + 2, 30, "#96762F");
      ctx.fillStyle = "#3b2e12";
      ctx.beginPath(); ctx.moveTo(cx - 13, cy - R - 20); ctx.lineTo(cx + 13, cy - R - 20); ctx.lineTo(cx, cy - R + 4); ctx.closePath(); ctx.fill();
      if (res) { txt(ctx, "طلعت: " + res, cx, GH - 34, 18, "#2f6f4f"); }
      else txt(ctx, spinning ? "بتلف…" : "دوس أدر العجلة", cx, GH - 34, 16, "#8a7550");
    },
    down(x, y) { if (Math.hypot(x - GW / 2, y - 200) < 165) this.spin(); },
    key(k) { if (k === " " || k === "enter") this.spin(); },
  };
};

/* ---------------------- أسئلة السور (لتحدي XO) ------------------------- */
function makeQuestion(list, surahs) {
  const s = pick(list);
  const kind = Math.floor(Math.random() * 3);
  const shuffled = (a) => {
    const t = a.slice();
    for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
    return t;
  };
  if (kind === 0) {
    const n = s.ayahs.length, set = new Set([n]);
    while (set.size < 3) { const d = n + (Math.floor(Math.random() * 7) - 3); if (d > 0) set.add(d); }
    return { q: "كم عدد آيات " + s.name + "؟", answer: N(n), options: shuffled(Array.from(set).map((x) => N(x))) };
  }
  if (kind === 1) {
    const others = shuffled(surahs.filter((x) => x.n !== s.n)).slice(0, 2).map((x) => x.name);
    return { q: "أي سورة عدد آياتها " + N(s.ayahs.length) + "؟", answer: s.name, options: shuffled([s.name].concat(others)) };
  }
  const nx = surahs.find((x) => x.n === s.n + 1) || surahs[0];
  const others = shuffled(surahs.filter((x) => x.n !== nx.n)).slice(0, 2).map((x) => x.name);
  return { q: "ما السورة التي بعد " + s.name + "؟", answer: nx.name, options: shuffled([nx.name].concat(others)) };
}


/* ======================= رسومات متجهة (بدل الإيموجي) ===================== */
function _c(ctx, x, y, r, fill, stroke, lw) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
}
function _poly(ctx, pts, fill, stroke, lw) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
}
const ART = {};
ART["🍎"] = (ctx, s) => {
  const r = s * 0.36;
  _c(ctx, 0, s * 0.06, r, "#d9544d", "#a83b36", 1.6);
  ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.2, r * 0.22, r * 0.34, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fill();
  ctx.strokeStyle = "#6b4a1a"; ctx.lineWidth = Math.max(1.4, s * 0.06);
  ctx.beginPath(); ctx.moveTo(0, -r * 0.85); ctx.lineTo(s * 0.04, -s * 0.4); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(s * 0.14, -s * 0.36, s * 0.13, s * 0.07, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = "#4f9a4a"; ctx.fill();
};
ART["🧺"] = (ctx, s) => {
  const w = s * 0.9, h = s * 0.52;
  _poly(ctx, [[-w / 2, -h * 0.2], [w / 2, -h * 0.2], [w * 0.36, h * 0.6], [-w * 0.36, h * 0.6]], "#c8964e", "#8a6134", 1.6);
  ctx.strokeStyle = "#8a6134"; ctx.lineWidth = 1.2;
  for (let i = 1; i < 4; i++) {
    const y = -h * 0.2 + (h * 0.8 / 4) * i;
    ctx.beginPath(); ctx.moveTo(-w * 0.46 + i * 1.2, y); ctx.lineTo(w * 0.46 - i * 1.2, y); ctx.stroke();
  }
  ctx.strokeStyle = "#a8793a"; ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.beginPath(); ctx.arc(0, -h * 0.2, w * 0.42, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
};
ART["🌳"] = (ctx, s) => {
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-s * 0.07, -s * 0.05, s * 0.14, s * 0.45);
  _c(ctx, 0, -s * 0.15, s * 0.34, "#4f9a4a", "#2b6a2b", 1.6);
  _c(ctx, -s * 0.22, -s * 0.02, s * 0.2, "#5aa84a");
  _c(ctx, s * 0.22, -s * 0.02, s * 0.2, "#5aa84a");
};
ART["⚽"] = (ctx, s) => {
  const r = s * 0.44;
  _c(ctx, 0, 0, r, "#fffdf7", "#3b2e12", Math.max(1.4, s * 0.05));
  _poly(ctx, [[0, -r * 0.45], [r * 0.42, -r * 0.14], [r * 0.26, r * 0.36], [-r * 0.26, r * 0.36], [-r * 0.42, -r * 0.14]], "#2a221a");
  ctx.strokeStyle = "#2a221a"; ctx.lineWidth = Math.max(1.2, s * 0.04);
  [[0, -r * 0.45], [r * 0.42, -r * 0.14], [r * 0.26, r * 0.36], [-r * 0.26, r * 0.36], [-r * 0.42, -r * 0.14]].forEach((p) => {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] * 1.9, p[1] * 1.9); ctx.stroke();
  });
};
ART["🧤"] = (ctx, s) => {
  const k = s * 0.34;
  ctx.fillStyle = "#f4d6b0"; ctx.strokeStyle = "#a8743f"; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-k * 0.8, k * 0.2); ctx.lineTo(-k * 0.8, -k * 0.5);
  ctx.quadraticCurveTo(-k * 0.8, -k * 0.9, -k * 0.3, -k * 0.9);
  ctx.lineTo(k * 0.5, -k * 0.9); ctx.quadraticCurveTo(k * 0.95, -k * 0.9, k * 0.95, -k * 0.35);
  ctx.lineTo(k * 0.95, k * 0.2); ctx.quadraticCurveTo(k * 0.95, k * 0.9, k * 0.05, k * 0.9);
  ctx.quadraticCurveTo(-k * 0.8, k * 0.9, -k * 0.8, k * 0.2);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#c9a227"; ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.beginPath(); ctx.moveTo(-k * 0.8, k * 0.15); ctx.lineTo(k * 0.95, k * 0.15); ctx.stroke();
};
ART["🏀"] = (ctx, s) => {
  const r = s * 0.44;
  _c(ctx, 0, 0, r, "#e8872f", "#6b3410", Math.max(1.4, s * 0.05));
  ctx.strokeStyle = "#6b3410"; ctx.lineWidth = Math.max(1.2, s * 0.045);
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
  ctx.beginPath(); ctx.arc(-r * 1.15, 0, r * 1.15, -0.9, 0.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(r * 1.15, 0, r * 1.15, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
};
ART["🎳"] = (ctx, s) => {
  const r = s * 0.3;
  _c(ctx, 0, 0, r, "#2c5aa0", "#12335e", 1.6);
  [[-0.3, -0.3], [0.3, -0.3], [0, 0.3]].forEach((d) => _c(ctx, d[0] * r, d[1] * r, r * 0.13, "#0b1c33"));
};
ART["📍"] = (ctx, s) => {
  const k = s * 0.4;
  _poly(ctx, [[-k, -k * 0.2], [k, -k * 0.2], [k, k * 0.9], [-k, k * 0.9]], "#f3ead2", "#b9a877", 1.4);
};
ART["🐟"] = (ctx, s) => {
  const w = s * 0.46;
  ctx.fillStyle = "#2c8fb0"; ctx.strokeStyle = "#14566d"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(0, 0, w, w * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  _poly(ctx, [[w * 0.85, 0], [w * 1.5, -w * 0.5], [w * 1.5, w * 0.5]], "#2c8fb0", "#14566d", 1.2);
  _c(ctx, -w * 0.45, -w * 0.12, w * 0.12, "#fff");
  _c(ctx, -w * 0.45, -w * 0.12, w * 0.06, "#12335e");
};
ART["🦈"] = (ctx, s) => {
  const w = s * 0.5;
  ctx.fillStyle = "#7b8b96"; ctx.strokeStyle = "#42525c"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(0, 0, w, w * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  _poly(ctx, [[-w * 0.1, -w * 0.42], [w * 0.18, -w * 1.0], [w * 0.34, -w * 0.36]], "#7b8b96", "#42525c", 1.2);
  _poly(ctx, [[w * 0.8, 0], [w * 1.5, -w * 0.5], [w * 1.5, w * 0.42]], "#7b8b96", "#42525c", 1.2);
  ctx.fillStyle = "#fff";
  _poly(ctx, [[-w * 0.55, w * 0.1], [-w * 0.25, w * 0.16], [-w * 0.5, w * 0.3]], "#fff");
  _c(ctx, -w * 0.6, -w * 0.12, w * 0.1, "#2a221a");
};
ART["🎣"] = (ctx, s) => {
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = Math.max(2, s * 0.07);
  ctx.beginPath(); ctx.moveTo(-s * 0.4, s * 0.4); ctx.lineTo(s * 0.2, -s * 0.4); ctx.stroke();
  ctx.strokeStyle = "#3b2e12"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(s * 0.2, -s * 0.4); ctx.quadraticCurveTo(s * 0.5, 0, s * 0.3, s * 0.3); ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.28, s * 0.36, s * 0.06, 0, Math.PI); ctx.stroke();
};
ART["🐸"] = (ctx, s) => {
  const r = s * 0.34;
  _c(ctx, -r * 0.62, -r * 0.62, r * 0.34, "#5aa84a", "#2b6a2b", 1.4);
  _c(ctx, r * 0.62, -r * 0.62, r * 0.34, "#5aa84a", "#2b6a2b", 1.4);
  _c(ctx, -r * 0.62, -r * 0.62, r * 0.16, "#fff"); _c(ctx, -r * 0.62, -r * 0.58, r * 0.08, "#2a221a");
  _c(ctx, r * 0.62, -r * 0.62, r * 0.16, "#fff"); _c(ctx, r * 0.62, -r * 0.58, r * 0.08, "#2a221a");
  ctx.beginPath(); ctx.ellipse(0, r * 0.15, r * 1.05, r * 0.8, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#6cbc57"; ctx.fill(); ctx.strokeStyle = "#2b6a2b"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.3); ctx.quadraticCurveTo(0, r * 0.85, r * 0.5, r * 0.3);
  ctx.strokeStyle = "#2b6a2b"; ctx.lineWidth = Math.max(1.4, s * 0.04); ctx.stroke();
};
ART["🎈"] = (ctx, s) => {
  const r = s * 0.36;
  ctx.fillStyle = ctx.__balloonColor || "#d9645d";
  ctx.beginPath(); ctx.ellipse(0, -r * 0.2, r, r * 1.18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.55, r * 0.2, r * 0.3, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fill();
  _poly(ctx, [[-r * 0.12, r * 0.9], [r * 0.12, r * 0.9], [0, r * 1.1]], "rgba(0,0,0,.25)");
  ctx.strokeStyle = "rgba(90,70,40,.6)"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, r * 1.1); ctx.quadraticCurveTo(r * 0.3, r * 1.6, 0, r * 2); ctx.stroke();
};
ART["☁️"] = (ctx, s) => {
  ctx.fillStyle = "#ffffff";
  _c(ctx, -s * 0.22, 0, s * 0.2, "#fff");
  _c(ctx, s * 0.02, -s * 0.08, s * 0.26, "#fff");
  _c(ctx, s * 0.28, 0, s * 0.18, "#fff");
};
ART["🥚"] = (ctx, s) => {
  const r = s * 0.4;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.15);
  ctx.bezierCurveTo(r * 0.95, -r * 0.5, r * 0.8, r * 0.95, 0, r * 0.95);
  ctx.bezierCurveTo(-r * 0.8, r * 0.95, -r * 0.95, -r * 0.5, 0, -r * 1.15);
  ctx.fillStyle = "#f7e9c6"; ctx.fill();
  ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.4, r * 0.16, r * 0.26, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fill();
};
ART["🐣"] = (ctx, s) => {
  const r = s * 0.3;
  _c(ctx, 0, r * 0.2, r, "#f7d24a", "#c9a227", 1.4);
  _c(ctx, -r * 0.32, -r * 0.1, r * 0.1, "#3b2e12");
  _c(ctx, r * 0.32, -r * 0.1, r * 0.1, "#3b2e12");
  _poly(ctx, [[0, r * 0.15], [r * 0.22, r * 0.3], [0, r * 0.42]], "#e8872f");
  ctx.fillStyle = "#f7e9c6";
  ctx.beginPath(); ctx.ellipse(0, r * 1.15, r * 0.9, r * 0.32, 0, Math.PI, 0); ctx.fill();
};
ART["🪹"] = (ctx, s) => {
  ctx.strokeStyle = "#b98a4e"; ctx.lineWidth = Math.max(3, s * 0.06);
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.45, s * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, s * 0.06, s * 0.36, s * 0.12, 0, 0, Math.PI * 2); ctx.stroke();
};
ART["🎁"] = (ctx, s) => {
  const w = s * 0.8, h = s * 0.62;
  ctx.fillStyle = "#e0705f"; ctx.fillRect(-w / 2, -h * 0.1, w, h * 0.75);
  ctx.fillStyle = "#d9645d"; ctx.fillRect(-w / 2, -h * 0.4, w, h * 0.34);
  ctx.fillStyle = "#f3d9a4"; ctx.fillRect(-w * 0.08, -h * 0.4, w * 0.16, h * 1.05);
  ctx.strokeStyle = "#f3d9a4"; ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.beginPath(); ctx.arc(-w * 0.16, -h * 0.48, w * 0.14, 0.2, Math.PI * 1.2); ctx.stroke();
  ctx.beginPath(); ctx.arc(w * 0.16, -h * 0.48, w * 0.14, Math.PI * 1.8, Math.PI * 0.8); ctx.stroke();
};
ART["📦"] = (ctx, s) => {
  const w = s * 0.8, h = s * 0.66;
  ctx.fillStyle = "#d9a45a"; ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h * 0.3); ctx.lineTo(0, -h * 0.6); ctx.lineTo(w / 2, -h * 0.3);
  ctx.lineTo(w / 2, h * 0.4); ctx.lineTo(0, h * 0.62); ctx.lineTo(-w / 2, h * 0.4);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w / 2, -h * 0.3); ctx.lineTo(0, 0); ctx.lineTo(w / 2, -h * 0.3);
  ctx.moveTo(0, 0); ctx.lineTo(0, h * 0.62); ctx.stroke();
};
ART["✨"] = (ctx, s) => {
  const r = s * 0.4;
  _poly(ctx, [[0, -r], [r * 0.22, -r * 0.22], [r, 0], [r * 0.22, r * 0.22], [0, r], [-r * 0.22, r * 0.22], [-r, 0], [-r * 0.22, -r * 0.22]], "#e3c158");
};
ART["🚗"] = (ctx, s) => {
  const w = s * 0.95, h = s * 0.5;
  ctx.fillStyle = "#c0504a"; ctx.strokeStyle = "#3b2e12"; ctx.lineWidth = 1.6;
  rr(ctx, -w / 2, -h * 0.3, w, h * 0.72, h * 0.22); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-w * 0.26, -h * 0.3); ctx.lineTo(-w * 0.12, -h * 0.72);
  ctx.lineTo(w * 0.16, -h * 0.72); ctx.lineTo(w * 0.3, -h * 0.3);
  ctx.closePath(); ctx.fillStyle = "#d9645d"; ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#cfe8f3";
  rr(ctx, -w * 0.08, -h * 0.66, w * 0.2, h * 0.3, 2); ctx.fill();
  _c(ctx, -w * 0.28, h * 0.4, h * 0.24, "#2a221a"); _c(ctx, -w * 0.28, h * 0.4, h * 0.1, "#bbb");
  _c(ctx, w * 0.28, h * 0.4, h * 0.24, "#2a221a"); _c(ctx, w * 0.28, h * 0.4, h * 0.1, "#bbb");
};
ART["🚙"] = (ctx, s) => {
  const w = s * 0.95, h = s * 0.5;
  ctx.fillStyle = "#3f6f8c"; ctx.strokeStyle = "#243b4a"; ctx.lineWidth = 1.6;
  rr(ctx, -w / 2, -h * 0.3, w, h * 0.72, h * 0.22); ctx.fill(); ctx.stroke();
  rr(ctx, -w * 0.2, -h * 0.66, w * 0.42, h * 0.4, 3); ctx.fill(); ctx.stroke();
  _c(ctx, -w * 0.28, h * 0.4, h * 0.24, "#2a221a"); _c(ctx, w * 0.28, h * 0.4, h * 0.24, "#2a221a");
};
ART["🚧"] = (ctx, s) => {
  const w = s * 0.7, h = s * 0.6;
  _poly(ctx, [[-w / 2, h / 2], [w / 2, h / 2], [w * 0.18, -h / 2], [-w * 0.18, -h / 2]], "#e2703a", "#a44820", 1.4);
  ctx.fillStyle = "#fffdf7";
  ctx.fillRect(-w * 0.28, -h * 0.05, w * 0.56, h * 0.16);
};
ART["🚀"] = (ctx, s) => {
  const h = s * 0.9;
  _poly(ctx, [[0, -h * 0.55], [h * 0.2, -h * 0.1], [h * 0.2, h * 0.25], [-h * 0.2, h * 0.25], [-h * 0.2, -h * 0.1]], "#f1ede2", "#3b2e12", 1.6);
  _poly(ctx, [[-h * 0.2, h * 0.02], [-h * 0.42, h * 0.3], [-h * 0.2, h * 0.26]], "#c0504a", "#3b2e12", 1.2);
  _poly(ctx, [[h * 0.2, h * 0.02], [h * 0.42, h * 0.3], [h * 0.2, h * 0.26]], "#c0504a", "#3b2e12", 1.2);
  _c(ctx, 0, -h * 0.1, h * 0.1, "#2c8fb0", "#3b2e12", 1.4);
  _poly(ctx, [[-h * 0.1, h * 0.26], [h * 0.1, h * 0.26], [0, h * 0.62]], "#e8872f");
};
ART["🌕"] = (ctx, s) => {
  const r = s * 0.44;
  _c(ctx, 0, 0, r, "#f5edc8", "#d9c98a", 1.6);
  _c(ctx, -r * 0.3, -r * 0.2, r * 0.16, "#e6dcae");
  _c(ctx, r * 0.25, r * 0.1, r * 0.22, "#e6dcae");
  _c(ctx, r * 0.1, -r * 0.45, r * 0.1, "#e6dcae");
};
ART["⭐"] = (ctx, s) => {
  const R = s * 0.46, r2 = R * 0.45, pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr2 = i % 2 ? r2 : R;
    pts.push([Math.cos(a) * rr2, Math.sin(a) * rr2]);
  }
  _poly(ctx, pts, "#f2c33c", "#c9a227", 1.4);
};
ART["☄️"] = (ctx, s) => {
  const r = s * 0.24;
  ctx.strokeStyle = "rgba(255,190,120,.75)"; ctx.lineWidth = Math.max(2, s * 0.07);
  ctx.beginPath(); ctx.moveTo(r * 1.2, -r * 1.2); ctx.lineTo(r * 3.4, -r * 3.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r * 1.6, -r * 0.4); ctx.lineTo(r * 3.6, -r * 1.6); ctx.stroke();
  _c(ctx, 0, 0, r, "#9a5a3a", "#5f3320", 1.4);
  _c(ctx, -r * 0.3, -r * 0.3, r * 0.3, "#c07a4a");
};
ART["🏆"] = (ctx, s) => {
  const w = s * 0.5, h = s * 0.5;
  ctx.fillStyle = "#e3c158"; ctx.strokeStyle = "#a8842a"; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h * 0.6); ctx.lineTo(w / 2, -h * 0.6);
  ctx.lineTo(w * 0.34, h * 0.1); ctx.quadraticCurveTo(0, h * 0.45, -w * 0.34, h * 0.1);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, h * 0.4); ctx.lineTo(0, h * 0.72); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w * 0.34, h * 0.78); ctx.lineTo(w * 0.34, h * 0.78); ctx.stroke();
  ctx.beginPath(); ctx.arc(-w * 0.55, -h * 0.35, w * 0.2, -1.2, 1.2); ctx.stroke();
  ctx.beginPath(); ctx.arc(w * 0.55, -h * 0.35, w * 0.2, Math.PI - 1.2, Math.PI + 1.2); ctx.stroke();
};
ART["🚩"] = (ctx, s) => {
  ctx.strokeStyle = "#5a4a2a"; ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.beginPath(); ctx.moveTo(-s * 0.2, s * 0.5); ctx.lineTo(-s * 0.2, -s * 0.5); ctx.stroke();
  _poly(ctx, [[-s * 0.2, -s * 0.5], [s * 0.35, -s * 0.3], [-s * 0.2, -s * 0.1]], "#c0504a");
};
ART["🧗"] = (ctx, s) => {
  const k = s * 0.34;
  ctx.strokeStyle = "#3b2e12"; ctx.lineWidth = Math.max(2, s * 0.055); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -k * 0.2); ctx.lineTo(0, k * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -k * 0.1); ctx.lineTo(-k * 0.7, -k * 0.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -k * 0.1); ctx.lineTo(k * 0.7, -k * 0.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, k * 0.5); ctx.lineTo(-k * 0.5, k * 1.0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, k * 0.5); ctx.lineTo(k * 0.5, k * 1.0); ctx.stroke();
  _c(ctx, 0, -k * 0.5, k * 0.34, "#f4d6b0", "#a8743f", 1.4);
};
ART["☀️"] = (ctx, s) => {
  const r = s * 0.26;
  ctx.strokeStyle = "#e8b93c"; ctx.lineWidth = Math.max(2, s * 0.05);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5);
    ctx.lineTo(Math.cos(a) * r * 2.05, Math.sin(a) * r * 2.05);
    ctx.stroke();
  }
  _c(ctx, 0, 0, r, "#f7d24a", "#e0ac2a", 1.4);
};
ART["💎"] = (ctx, s) => {
  const w = s * 0.4, h = s * 0.44;
  _poly(ctx, [[0, -h], [w, -h * 0.15], [0, h], [-w, -h * 0.15]], "#6fc6dd", "#2c8fb0", 1.6);
  _poly(ctx, [[0, -h], [w * 0.42, -h * 0.15], [0, h * 0.2], [-w * 0.42, -h * 0.15]], "rgba(255,255,255,.45)");
};
ART["🕳️"] = (ctx, s) => {
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.36, s * 0.24, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#4a4032"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.22, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#241f18"; ctx.fill();
};
ART["🧭"] = (ctx, s) => {
  _c(ctx, 0, 0, s * 0.4, "#f7efd9", "#a8842a", 1.8);
  _poly(ctx, [[0, -s * 0.28], [s * 0.1, s * 0.05], [0, s * 0.28], [-s * 0.1, s * 0.05]], "#c0504a");
};
ART["🏛️"] = (ctx, s) => {
  const w = s * 0.44;
  _poly(ctx, [[-w, -w * 0.6], [0, -w], [w, -w * 0.6]], "#d9c48a", "#a8842a", 1.4);
  ctx.fillStyle = "#e6d6a6"; ctx.fillRect(-w * 0.85, -w * 0.55, w * 1.7, w * 0.18);
  ctx.fillStyle = "#d9c48a";
  for (let i = -2; i <= 2; i++) ctx.fillRect(i * w * 0.34 - w * 0.06, -w * 0.35, w * 0.12, w * 0.9);
  ctx.fillStyle = "#c9b478"; ctx.fillRect(-w * 0.95, w * 0.55, w * 1.9, w * 0.18);
};

/* ============================== واجهة React ============================= */
const CSS = `
.ng-wrap{direction:rtl;font-family:Cairo,system-ui,sans-serif;color:#2a221a}
.ng-play{position:fixed;left:0;right:0;top:65px;bottom:66px;z-index:24;display:flex;flex-direction:column;padding:8px 10px 10px;background:#f7f2e4}
.ng-play .ng-card{flex:1 1 auto;min-height:0}
.ng-play .ng-arena{flex:1 1 auto;min-height:0}
.ng-play .ng-canvas{max-height:100%;max-width:100%;height:auto;width:auto;margin:auto}
.ng-card{background:#fffdf7;border:1px solid #ece0c6;border-radius:20px;box-shadow:0 10px 30px -18px rgba(119,94,59,.5);display:flex;flex-direction:column;flex:1 1 auto;min-height:0}
.ng-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px 10px;min-width:0}
.ng-title{font-family:Amiri,serif;font-size:20px;font-weight:700;margin:0;flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.ng-head>.ng-title{flex:1 1 0!important;min-width:0!important;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ng-head>.nur-hd-act{flex:0 0 auto}.ng-chip{background:#f6efdd;color:#8a6a1f;border-radius:999px;padding:4px 11px;font-size:12px;font-weight:700}
.ng-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 12px 16px}
@media(min-width:640px){.ng-grid{gap:12px;padding:0 16px 18px}}
.ng-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-width:0;
  border:1px solid #e3d9c4;border-radius:16px;padding:10px 6px;text-align:center;cursor:pointer;
  transition:transform .15s ease, box-shadow .15s ease;font-family:inherit}
.ng-tile:active{transform:scale(.95)}
.ng-tile-emo{font-size:30px;line-height:1}
.ng-tile-name{font-size:11.5px;font-weight:700;line-height:1.25}
.ng-tile-desc{font-size:10px;color:#8a7550;line-height:1.35}
.ng-setup{padding:0 14px 18px;display:flex;flex-direction:column;gap:12px}
.ng-label{font-size:12.5px;font-weight:700;color:#6b5a35;margin-bottom:6px;display:block}
.ng-row{display:flex;flex-wrap:wrap;gap:6px}
.ng-opt{border:1px solid #e3d9c4;background:#fff;color:#2a221a;border-radius:12px;padding:8px 12px;font-size:12.5px;
  font-family:inherit;cursor:pointer;transition:all .15s ease;font-weight:600}
.ng-opt.on{background:#c9a227;border-color:#c9a227;color:#fff;box-shadow:0 6px 16px -8px rgba(150,118,47,.8)}
.ng-opt:active{transform:scale(.96)}
.ng-toggle{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;cursor:pointer;user-select:none}
.ng-toggle input{width:18px;height:18px;accent-color:#c9a227}
.ng-select{width:100%;padding:10px 12px;border-radius:12px;border:1px solid #e3d9c4;background:#fff;font-family:inherit;font-size:13px;color:#2a221a}
.ng-surahs{display:flex;flex-wrap:wrap;gap:6px;max-height:190px;overflow:auto;border:1px solid #ece0c6;border-radius:14px;padding:8px;background:#fffdf7}
.ng-sum{font-size:12.5px;color:#8a7550;text-align:center}
.ng-start{width:100%;border:0;border-radius:14px;padding:14px;font-family:inherit;font-size:15px;font-weight:800;
  background:linear-gradient(135deg,#c9a227,#a8842a);color:#fff;cursor:pointer;box-shadow:0 12px 26px -12px rgba(150,118,47,.9)}
.ng-start:active{transform:scale(.985)}
.ng-start.ghost{background:#fff;color:#96762F;border:1.5px solid #e3d9c4;box-shadow:none}
.ng-arena{position:relative;margin:0 12px 12px;border-radius:18px;overflow:hidden;border:1px solid #e3d9c4;background:#f7f2e4;flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
.ng-canvas{display:block;width:auto;height:auto;max-width:100%;max-height:100%;margin:auto;touch-action:none}
.ng-hud{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;font-size:14px;font-weight:800;color:#6b5a35}
.ng-hud b{color:#2a221a;font-size:19px;font-weight:900;letter-spacing:.5px}
.ng-pills{display:flex;gap:6px;align-items:center}
.ng-pill{background:#f6efdd;border-radius:999px;padding:4px 10px;font-size:13px;font-weight:800}
.ng-pill.warn{background:#fdeaea;color:#b04a44}
.ng-prog{height:6px;background:#efe6d2;border-radius:999px;overflow:hidden;margin:0 14px}
.ng-prog i{display:block;height:100%;background:linear-gradient(90deg,#c9a227,#e3c158);width:0;transition:width .25s}
.ng-stage{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 14px 0;
  background:linear-gradient(135deg,#fdf6e4,#f6efdd);border:1px solid #ece0c6;border-radius:12px;padding:7px 12px}
.ng-stage-k{font-size:11.5px;font-weight:800;color:#96762F}
.ng-stage-n{font-family:Amiri,serif;font-size:16px;font-weight:700;color:#3b2e12}
.ng-panel{margin:10px 12px 0;padding:14px;border-radius:18px;background:#fffdf7;border:1px solid #ece0c6;text-align:center}
.ng-kicker{font-size:11.5px;color:#8a7550;font-weight:700;letter-spacing:.4px}
.ng-surah{font-family:Amiri,serif;font-size:26px;font-weight:700;color:#2a221a;margin:4px 0 10px}
.ng-ayahs{font-family:Amiri,serif;font-size:17px;line-height:2;color:#3b2e12;background:#fdf8ec;border-radius:12px;
  padding:10px;margin-bottom:10px;max-height:150px;overflow:auto;text-align:center}
.ng-grades{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.ng-grade{border:1px solid #e3d9c4;background:#fff;border-radius:12px;padding:11px 4px;font-family:inherit;
  font-size:13px;font-weight:800;cursor:pointer;color:#2a221a}
.ng-grade.g1{background:#2f9e63;border-color:#2f9e63;color:#fff}
.ng-grade.g2{background:#f4ead0;border-color:#e3cf9a;color:#7a5a17}
.ng-grade.g3{background:#eaf2fb;border-color:#c7dbf0;color:#255a86}
.ng-grade.g4{background:#fdf1ee;border-color:#f0cfc7;color:#a5504a}
.ng-grade:active{transform:scale(.97)}
.ng-teacher{margin:6px 12px 0;padding:8px 10px;border-radius:12px;background:#fdf8ec;border:1px dashed #d9c79a;text-align:center}
.ng-teacher-k{font-size:10.5px;font-weight:800;color:#8a7550;margin-bottom:4px}
.ng-teacher-t{font-family:Amiri,serif;font-size:15px;line-height:1.9;color:#3b2e12;max-height:110px;overflow:auto}
.ng-actions{display:flex;gap:8px;margin:10px 12px 16px;flex-wrap:wrap}
.ng-btn{flex:1;min-width:120px;border:1px solid #e3d9c4;background:#fff;border-radius:13px;padding:12px;
  font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;color:#2a221a}
.ng-btn.gold{background:#c9a227;border-color:#c9a227;color:#fff}
.ng-btn.dark{background:#3b2e12;border-color:#3b2e12;color:#fff}
.ng-board{display:grid;gap:8px;padding:14px;justify-content:center}
.ng-cell{aspect-ratio:1/1;border:1px solid #e3d9c4;background:#fff;border-radius:14px;font-family:Amiri,serif;
  font-size:20px;font-weight:700;color:#2a221a;cursor:pointer;display:flex;align-items:center;justify-content:center;
  padding:2px;text-align:center;line-height:1.15;transition:transform .12s ease}
.ng-cell:active{transform:scale(.95)}
.ng-cell.x{color:#2c5aa0;background:#eef4ff;border-color:#b9cdf0}
.ng-cell.o{color:#b04a44;background:#fdeeed;border-color:#f0c9c5}
.ng-cell.win{box-shadow:0 0 0 3px #c9a227 inset}
.ng-memo{background:#fffdf7}
.ng-memo .ng-cell{font-size:26px;color:transparent;background:#f3ead4;border-color:#e0d3b3}
.ng-memo .ng-cell.open{color:#2a221a;background:#fff}
.ng-memo .ng-cell.done{color:#96762F;background:#fdf6e4;border-color:#dcc98c}
.ng-q{text-align:center;font-size:14px;font-weight:700;padding:0 14px 10px;color:#3b2e12}
.ng-msg{text-align:center;font-size:13px;color:#8a7550;padding:0 14px 10px}
.ng-rps{display:flex;gap:10px;justify-content:center;padding:6px 0 12px}
.ng-rps-btn{width:74px;height:74px;border-radius:20px;border:1px solid #e3d9c4;background:#fff;font-size:32px;cursor:pointer;
  display:flex;align-items:center;justify-content:center;transition:transform .15s ease}
.ng-rps-btn:active{transform:scale(.9)}
.ng-rps-btn.on{border-color:#c9a227;box-shadow:0 0 0 3px #f2e3b8 inset}
.ng-versus{display:flex;align-items:center;justify-content:center;gap:18px;padding:8px 0 14px;font-size:44px}
.ng-versus small{font-size:12px;color:#8a7550;font-weight:700}
.ng-result{text-align:center;padding:18px 16px}
.ng-result h3{font-family:Amiri,serif;font-size:24px;margin:6px 0}
.ng-stars{font-size:26px;letter-spacing:3px}
.ng-mini{font-size:12px;color:#8a7550;margin-top:6px}
.ng-lock{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  background:rgba(255,253,247,.86);backdrop-filter:blur(2px);gap:10px;padding:18px;text-align:center}
.ng-lock>*{max-width:100%;box-sizing:border-box}
.ng-lock .ng-actions{width:100%!important;max-width:100%!important;margin:12px 0 0!important;justify-content:center!important;flex-wrap:wrap!important;overflow:visible!important;height:auto!important;align-items:center!important}
.ng-lock .ng-actions>button{flex:1 1 130px!important;min-width:0!important;width:auto!important;height:auto!important;max-height:none!important;white-space:nowrap!important}
.ng-lock .ng-actions .ng-btn{flex:1 1 130px;min-width:0}
.ng-lock .ng-panel{width:100%;max-width:100%}
.ng-lock h4{font-family:Amiri,serif;font-size:22px;margin:0}
.ng-lock p{margin:0;font-size:13px;color:#8a7550}
/* --- عرض الكانفس: يملأ عرض الكارت بدل 201-278px --- */
.ng-play{overflow-y:auto;overflow-x:hidden}
.ng-play .ng-arena{flex:0 0 auto;min-height:0}
.ng-play .ng-canvas{width:100%;height:auto;max-height:none;max-width:100%}
.ng-hint{font-size:11.5px;line-height:1.35}
`;
function useCss() {
  useEffect(() => {
    if (document.getElementById("ng-css")) return;
    const s = document.createElement("style");
    s.id = "ng-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }, []);
}

const RANGES = [
  { id: "r12", label: "من سورة الناس إلى سورة العصر", min: 103 },
  { id: "r20", label: "من الناس إلى الزلزلة", min: 99 },
  { id: "r30", label: "من الناس إلى الضحى", min: 93 },
  { id: "r52", label: "من الناس إلى الطارق", min: 86 },
  { id: "all", label: "جميع السور", min: 1 },
];
const GRADE_PTS = { "ممتاز": 2, "جيد جدًا": 1.5, "جيد": 1, "يعاد": 0 };

function shuffle(a) {
  const t = a.slice();
  for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  return t;
}

function Stars({ n }) {
  const one = (i) =>
    C("svg", { key: i, width: 26, height: 26, viewBox: "0 0 24 24", style: { marginInline: 2 } },
      C("path", { d: "M12 2l2.9 6.3 6.9.8-5 4.8 1.3 6.8L12 17.4 5.9 20.7 7.2 13.9 2.2 9.1l6.9-.8z", fill: "#e3c158", stroke: "#a8842a", strokeWidth: 1 }));
  return C("span", { style: { display: "inline-flex" } }, [0, 1, 2].map((i) => (i < n ? one(i) : C("span", { key: i, style: { width: 26, height: 26, display: "inline-block" } }))));
}

/* ------------------------------ قائمة الألعاب --------------------------- */
function GameList({ onPick }) {
  useCss();
  return C("div", { className: "ng-wrap" },
    C("div", { className: "ng-card" },
      C("div", { className: "ng-head" },
        C("h3", { className: "ng-title" }, "الألعاب"),
        C("span", { className: "ng-chip" }, N(GAMES.length) + " لعبة")
      ),
      C("div", { className: "ng-grid" },
        GAMES.map((g) =>
          C("button", {
            key: g.id, className: "ng-tile", onClick: () => onPick(g),
            style: { backgroundImage: "linear-gradient(135deg," + g.c[0] + "," + g.c[1] + ")" },
          },
            C("span", { className: "ng-tile-emo" }, g.emoji),
            C("span", { className: "ng-tile-name" }, g.name),
            C("span", { className: "ng-tile-desc" }, g.desc)
          )
        )
      )
    )
  );
}

/* -------------------------------- الإعداد ------------------------------- */
function Setup({ game, quran, onBack, onStart }) {
  useCss();
  const toast = useToast();
  const { data } = useData();
  const [rangeId, setRangeId] = useState("r12");
  const [hideText, setHideText] = useState(true);
  const [task, setTask] = useState("new");
  const [pick, setPick] = useState("multi");
  const [studentId, setStudentId] = useState("");
  const [count, setCount] = useState(game.id === "wheel" ? 8 : 0);
  const [single, setSingle] = useState(0);

  const range = RANGES.find((r) => r.id === rangeId) || RANGES[0];
  const pool = useMemo(() => quran.filter((s) => s.n >= range.min), [quran, range.min]);
  const defPicked = (list) => {
    const all = list.map((s) => s.n);
    if (game.id === "wheel") return all.slice(0, Math.min(8, all.length));
    return all;
  };
  const [picked, setPicked] = useState(() => defPicked(pool));

  useEffect(() => {
    setPicked(defPicked(pool));
    setSingle(0);
  }, [rangeId]);

  const pickedList = pool.filter((s) => picked.indexOf(s.n) >= 0);
  const students = (data && data.students) || [];
  const hw = useMemo(() => {
    try {
      if (!studentId) return [];
      const fu = (data.followUps || []).filter((f) => f.studentId === studentId)
        .sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.createdAt || "").localeCompare(a.createdAt || ""))[0];
      if (!fu) return [];
      const names = [].concat(fu.homeworkNew || [], fu.homeworkReview || []).filter(Boolean);
      const out = [];
      names.forEach((nm) => {
        const hit = quran.find((s) => s.name && (s.name.indexOf(nm) >= 0 || nm.indexOf(s.name.replace(/^سُورَةُ\s*/, "")) >= 0));
        if (hit && out.indexOf(hit.n) < 0) out.push(hit.n);
      });
      return out;
    } catch (e) { return []; }
  }, [studentId, data, quran]);

  const toggle = (n) => setPicked((p) => (p.indexOf(n) >= 0 ? p.filter((x) => x !== n) : p.concat([n])));

  function start(free) {
    let stages = [];
    if (free) {
      stages = [{ name: "", ayahs: [], task: "new", part: 0 }];
    } else if (pick === "single") {
      const s = quran.find((x) => x.n === single);
      if (!s) { toast.error("اختر سورة أولًا"); return; }
      const n = Math.max(1, Math.min(count || s.ayahs.length, s.ayahs.length));
      const per = Math.ceil(s.ayahs.length / n);
      for (let i = 0; i < n; i++) {
        const part = s.ayahs.slice(i * per, (i + 1) * per);
        if (!part.length) break;
        stages.push({ name: s.name, ayahs: part, task, part: i + 1, parts: n });
      }
    } else {
      if (!pickedList.length) { toast.error("اختر سورة واحدة على الأقل"); return; }
      let list = shuffle(pickedList);
      if (game.id === "xo" && list.length > 9) list = list.slice(0, 9);
      if (game.id === "wheel") { const k = Math.max(1, Math.min(12, count || 8)); list = list.slice(0, k); }
      stages = list.map((s) => ({ name: s.name, ayahs: s.ayahs, task, part: 0 }));
    }
    if (game.id === "wheel" && !free) {
      const items = pickedList.map((s) => s.name.replace(/^سُورَةُ\s*/, ""));
      if (!items.length) { toast.error("اختر السور اللي على العجلة"); return; }
      stages = stages.map((s) => Object.assign({}, s, { wheelItems: items }));
    }
    onStart({ free: !!free, stages, hideText, studentId, task, pick });
  }

  const summary = pick !== "multi"
    ? "السور المختارة: " + N(1) + " — مقاطع: " + N(count || 1)
    : game.id === "wheel"
      ? "السور المختارة: " + N(pickedList.length) + " — عناصر العجلة: " + N(Math.min(12, count || 8))
      : game.id === "xo"
        ? "السور المختارة: " + N(pickedList.length) + " (اختر ٩ على الأقل؛ ستُختار ٩ عشوائيًا)"
        : game.id === "balloons"
          ? "السور المختارة: " + N(pickedList.length) + " · ٩ عناصر؛ نتيجة كل اختيار من السور المحددة."
          : "السور المختارة: " + N(pickedList.length);

  return C("div", { className: "ng-wrap" },
    C("div", { className: "ng-card" },
      C("div", { className: "ng-head" },
        C("h3", { className: "ng-title" }, game.emoji + " " + game.name),
        C("button", { className: "ng-opt", onClick: onBack }, "رجوع")
      ),
      C("div", { className: "ng-setup" },
        C("div", null,
          C("span", { className: "ng-label" }, "نطاق السور"),
          C("div", { className: "ng-row" },
            RANGES.map((r) =>
              C("button", {
                key: r.id, className: "ng-opt" + (rangeId === r.id ? " on" : ""), onClick: () => setRangeId(r.id),
              }, r.label)
            )
          )
        ),
        C("label", { className: "ng-toggle" },
          C("input", { type: "checkbox", checked: hideText, onChange: (e) => setHideText(e.target.checked) }),
          "إخفاء نص السورة عن الطالب"
        ),
        C("div", { className: "ng-row" },
          ["new", "review"].map((t) =>
            C("button", { key: t, className: "ng-opt" + (task === t ? " on" : ""), onClick: () => setTask(t) },
              t === "new" ? "حفظ الجديد" : "حفظ المراجعة")
          )
        ),
        C("div", { className: "ng-row" },
          ["multi", "single"].map((m) =>
            C("button", { key: m, className: "ng-opt" + (pick === m ? " on" : ""), onClick: () => setPick(m) },
              m === "multi" ? "عدة سور" : "سورة واحدة")
          )
        ),
        pick === "multi" &&
          C("div", null,
            C("span", { className: "ng-label" }, "واجبات الطالب"),
            C("select", { className: "ng-select", value: studentId, onChange: (e) => setStudentId(e.target.value) },
              C("option", { value: "" }, "اختيار يدوي دون طالب"),
              students.map((s) => C("option", { key: s.id, value: s.id }, s.name))
            ),
            hw.length > 0 &&
              C("div", { style: { marginTop: 8 } },
                C("span", { className: "ng-label" }, "سور واجب الطالب"),
                C("div", { className: "ng-row" },
                  hw.map((n) => {
                    const s = quran.find((x) => x.n === n);
                    if (!s) return null;
                    return C("button", { key: n, className: "ng-opt" + (picked.indexOf(n) >= 0 ? " on" : ""), onClick: () => toggle(n) }, s.name);
                  })
                )
              )
          ),
        pick === "single" &&
          C("div", null,
            C("span", { className: "ng-label" }, "السورة"),
            C("select", { className: "ng-select", value: String(single || ""), onChange: (e) => setSingle(Number(e.target.value) || 0) },
              C("option", { value: "" }, "اختر سورة"),
              pool.map((s) => C("option", { key: s.n, value: String(s.n) }, s.name))
            ),
            C("span", { className: "ng-label", style: { marginTop: 10 } }, "عدد مقاطع السورة"),
            C("input", {
              className: "ng-select", type: "number", min: 1, max: 20, value: count || 1,
              onChange: (e) => setCount(Math.max(1, Math.min(20, Math.floor(Number(e.target.value) || 1)))),
            })
          ),
        game.id === "wheel" && pick === "multi" &&
          C("div", null,
            C("span", { className: "ng-label" }, "عدد عناصر العجلة"),
            C("input", {
              className: "ng-select", type: "number", min: 1, max: 12, value: count || 8,
              onChange: (e) => setCount(Math.max(1, Math.min(12, Math.floor(Number(e.target.value) || 8)))),
            })
          ),
        pick === "multi" &&
          C("div", null,
            C("span", { className: "ng-label" }, "السور"),
            C("div", { className: "ng-surahs" },
              pool.map((s) =>
                C("button", {
                  key: s.n, className: "ng-opt" + (picked.indexOf(s.n) >= 0 ? " on" : ""),
                  style: { fontSize: 11.5, padding: "6px 9px" }, onClick: () => toggle(s.n),
                }, s.name)
              )
            )
          ),
        C("div", { className: "ng-sum" }, summary),
        C("button", { className: "ng-start", onClick: () => start(false) }, "ابدأ اللعب")
      )
    )
  );
}

/* --------------------------------- اللعب -------------------------------- */
function Play({ game, cfg, quran, onExit, onHome }) {
  useCss();
  const toast = useToast();
  const { data, save } = useData();
  const stages = cfg.stages;
  const total = stages.length;
  const [idx, setIdx] = useState(0);
  const [grades, setGrades] = useState([]);
  const [phase, setPhase] = useState("play");
  const [round, setRound] = useState(0);
  /* قيم الهيدر بقت state كمان: أي re-render كان بيرجّعها ٠ ويمسح النتيجة بعد الفوز */
  const [hudScore, setHudScore] = useState(0);
  const [hudLives, setHudLives] = useState(3);
  const [hudTime, setHudTime] = useState(0);
  const [showText, setShowText] = useState(!cfg.hideText);
  const [teacherText, setTeacherText] = useState(false);
  const pinRef = useRef({});
  const [muted, setMuted] = useState(MUTED);
  const [wonSurah, setWonSurah] = useState(null);
  const [score, setScore] = useState(0);
  const [studentId, setStudentId] = useState(cfg.studentId || "");
  const [saved, setSaved] = useState(false);
  const [best, setBest] = useState(() => bestOf(game.id));

  const phaseRef = useRef(phase); phaseRef.current = phase;
  const pausedRef = useRef(false);
  const canvasRef = useRef(null);
  const objRef = useRef(null);
  const scoreEl = useRef(null), livesEl = useRef(null), livesPill = useRef(null),
    timeEl = useRef(null), timePill = useRef(null), progEl = useRef(null), subEl = useRef(null),
    panelRef = useRef(null);

  const baseStage = stages[Math.min(idx, total - 1)] || { name: "", ayahs: [] };
  const pinned = pinRef.current[idx];
  const stage = pinned ? Object.assign({}, baseStage, { name: pinned }) : baseStage;
  const students = (data && data.students) || [];
  const isCanvas = !!IMPL[game.id];
  const soloNoGrade = (game.kind === "solo" && game.id !== "wheel");

  useEffect(() => {
    pausedRef.current = phase !== "play";
    if (phase === "won" && panelRef.current) {
      try { panelRef.current.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
    }
  }, [phase, idx]);

  function hud(o) {
    if (!o) return;
    if (o.score != null) { setHudScore(o.score); if (scoreEl.current) scoreEl.current.textContent = N(o.score); }
    if (o.lives != null) { setHudLives(Math.max(0, o.lives)); if (livesEl.current && livesPill.current) { livesEl.current.textContent = N(Math.max(0, o.lives)); livesPill.current.style.display = ""; } }
    if (o.time != null) { setHudTime(Math.ceil(o.time)); if (timeEl.current && timePill.current) { timeEl.current.textContent = N(Math.ceil(o.time)); timePill.current.style.display = ""; } }
    if (o.progress != null && progEl.current) progEl.current.style.width = Math.round(Math.min(1, Math.max(0, o.progress)) * 100) + "%";
    if (o.sub != null && subEl.current) subEl.current.textContent = o.sub;
  }
  const apiRef = useRef(null);
  apiRef.current = {
    hud,
    sound: beep,
    win(d) {
      if (phaseRef.current !== "play") return;
      const sc = d && d.score != null ? d.score : 0;
      setScore(sc); setHudScore(sc); setBest((b) => (sc > b ? (saveBest(game.id, sc), sc) : b));
      if (d && d.surah) setWonSurah(d.surah);
      setPhase("won"); beep("win");
    },
    lose() { if (phaseRef.current !== "play") return; setPhase("lost"); beep("lose"); },
  };

  /* دورة الرسم/التحديث */
  useEffect(() => {
    if (!isCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = GW * dpr; canvas.height = GH * dpr;
    const items = (stage && stage.wheelItems) || (cfg.stages[0] && cfg.stages[0].wheelItems) || [];
    const names = pinned ? [pinned] : cfg.stages.map((st) => st.name).filter(Boolean);
    const obj = IMPL[game.id](apiRef.current, { items, surahs: names, tasmi: !cfg.free });
    objRef.current = obj;
    if (obj.spin && game.id === "wheel") { /* يبدأ بالسكون */ }
    let raf = 0, last = performance.now(), alive = true;
    const loop = (t) => {
      if (!alive) return;
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (!pausedRef.current) { try { obj.update(dt); } catch (e) {} }
      try { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); obj.draw(ctx); } catch (e) {}
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(raf); objRef.current = null; };
  }, [round, game.id, isCanvas]);

  /* لوحة المفاتيح */
  useEffect(() => {
    const onKey = (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key.toLowerCase();
      if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].indexOf(k) >= 0) e.preventDefault();
      const o = objRef.current;
      if (o && o.key && phaseRef.current === "play") o.key(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toLogical(e) {
    const c = canvasRef.current;
    if (!c) return { x: 0, y: 0 };
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * GW, y: ((e.clientY - r.top) / r.height) * GH };
  }
  const onDown = (e) => { const p = toLogical(e); const o = objRef.current; if (o && o.down) { e.currentTarget.setPointerCapture && e.currentTarget.setPointerCapture(e.pointerId); o.down(p.x, p.y); } };
  const onMove = (e) => { const p = toLogical(e); const o = objRef.current; if (o && o.move) o.move(p.x, p.y); };
  const onUp = (e) => { const p = toLogical(e); const o = objRef.current; if (o && o.up) o.up(p.x, p.y); };

  function grade(g) {
    setGrades((gs) => { const n = gs.slice(); n[idx] = g; return n; });
    if (g === "يعاد") {
      pinRef.current[idx] = wonSurah || (stage && stage.name) || "";
    } else {
      delete pinRef.current[idx];
    }
    if (g === "يعاد") {
      setWonSurah(null); setScore(0);
      setPhase("play"); setRound((r) => r + 1);
      hud({ score: 0, lives: 3, time: null, progress: 0 });
      toast.success("المرحلة دي هتتكرر — «يعاد»");
      return;
    }
    const nx = idx + 1;
    if (nx >= total) { setPhase("done"); beep("win"); }
    else { setIdx(nx); setWonSurah(null); setPhase("play"); setRound((r) => r + 1); hud({ score: 0, lives: 3, time: null, progress: 0 }); }
  }
  function retry() { setPhase("play"); setRound((r) => r + 1); }
  function nextRoundFree() { setPhase("play"); setRound((r) => r + 1); setScore(0); }

  const doneGrades = grades.filter(Boolean);
  const graded = doneGrades.length;
  const countOf = (k) => doneGrades.filter((g) => g === k).length;
  const excellent = countOf("ممتاز"), vgood = countOf("جيد جدًا"), good = countOf("جيد"), again = countOf("يعاد");
  const pts = (excellent * GRADE_PTS["ممتاز"] + vgood * GRADE_PTS["جيد جدًا"] + good * GRADE_PTS["جيد"]) / (2 * (graded || 1));
  const overall = graded === 0 ? "—" : pts >= 0.85 ? "⭐ ممتاز" : pts >= 0.7 ? "⭐ جيد جدًا" : pts >= 0.5 ? "⭐ جيد" : "🔄 يعاد";

  async function saveTasmi() {
    if (!studentId) { toast.error("اختر الطالب الأول"); return; }
    const sc = graded ? Math.round(pts * 100) : 60;
    const rating = graded === 0 ? "جيد" : pts >= 0.85 ? "ممتاز" : pts >= 0.7 ? "جيد جدًا" : pts >= 0.5 ? "جيد" : "يعاد";
    try {
      await save("tasmi", {
        student_id: studentId,
        date: new Date().toISOString().slice(0, 10),
        surah: stages.map((s) => s.name).filter(Boolean).join(" / ").slice(0, 140) || game.name,
        score: sc, rating,
        note: "لعبة " + game.name + " — " + N(graded) + " مرحلة، ممتاز " + N(excellent) + " / جيد جدًا " + N(vgood) + " / جيد " + N(good) + " / يعاد " + N(again),
        hw_type: "لعبة", source: "games", winner: "student",
      });
      setSaved(true); toast.success("تم حفظ التقييم في سجل التسميع");
    } catch (e) { toast.error("تعذر الحفظ"); }
  }

  /* ----------------------------- شاشة النتيجة ---------------------------- */
  if (phase === "done") {
    return C("div", { className: "ng-wrap" },
      C("div", { className: "ng-card ng-result" },
        C("h3", null, "أحسنت! خلّصت " + game.name),
        C("div", { className: "ng-stars" }, C(Stars, { n: pts >= 0.7 ? 3 : pts >= 0.45 ? 2 : 1 })),
        C("p", { style: { fontSize: 15, margin: "6px 0" } }, "التقييم العام: ", C("b", null, overall)),
        C("p", { className: "ng-mini" }, "ممتاز: " + N(excellent) + " — جيد جدًا: " + N(vgood) + " — جيد: " + N(good) + " — يعاد: " + N(again)),
        students.length > 0 &&
          C("div", { style: { marginTop: 14, textAlign: "start" } },
            C("span", { className: "ng-label" }, "حفظ في سجل التسميع"),
            C("select", { className: "ng-select", value: studentId, onChange: (e) => { setStudentId(e.target.value); setSaved(false); } },
              C("option", { value: "" }, "اختر الطالب"),
              students.map((s) => C("option", { key: s.id, value: s.id }, s.name))
            )
          ),
        C("div", { className: "ng-actions", style: { margin: "14px 0 0" } },
          students.length > 0 && C("button", { className: "ng-btn gold", onClick: saveTasmi, disabled: saved }, saved ? "تم الحفظ ✓" : "حفظ التقييم"),
          C("button", { className: "ng-btn", onClick: onExit }, "لعبة تانية"),
          C("button", { className: "ng-btn dark", onClick: onHome }, "كل الألعاب")
        )
      )
    );
  }

  const showGradePanel = phase === "won" && !cfg.free && !soloNoGrade;
  const overlay = phase !== "play";

  const gradeCard = C("div", { className: "ng-panel", ref: panelRef, style: { margin: 0, maxHeight: "96%", overflow: "auto" } },
    C("div", { className: "ng-kicker" }, "سمّع — " + (stage.task === "review" ? "حفظ المراجعة" : "حفظ الجديد") + (stage.parts ? " — مقطع " + N(stage.part) + " / " + N(stage.parts) : "")),
    C("div", { className: "ng-surah" }, wonSurah || stage.name || "—"),
    showText && stage.ayahs && stage.ayahs.length > 0 &&
      C("div", { className: "ng-ayahs" }, stage.ayahs.join(" ﴿ ")),
    stage.ayahs && stage.ayahs.length > 0 &&
      C("button", {
        className: "ng-opt", style: { width: "100%", marginBottom: 10 },
        onClick: () => setShowText((v) => !v),
      }, showText ? "إخفاء نص السورة عن الطالب" : "إظهار نص السورة للمعلم"),
    C("div", { className: "ng-grades" },
      C("button", { className: "ng-grade g1", onClick: () => grade("ممتاز") }, "ممتاز"),
      C("button", { className: "ng-grade g2", onClick: () => grade("جيد جدًا") }, "جيد جدًا"),
      C("button", { className: "ng-grade g3", onClick: () => grade("جيد") }, "جيد"),
      C("button", { className: "ng-grade g4", onClick: () => grade("يعاد") }, "يعاد")
    )
  );

  return C("div", { className: "ng-wrap ng-play" },
    C("div", { className: "ng-card", style: { overflow: "hidden" } },
      C("div", { className: "ng-head", style: { paddingBottom: 4 } },
        C("h3", { className: "ng-title", style: { fontSize: 17 } }, game.emoji + " " + game.name),
        null
      ),
      C("div", { className: "ng-hud" },
        C("span", null, "نقاط ", C("b", { ref: scoreEl }, N(hudScore))),
        C("div", { className: "ng-pills" },
          C("span", { className: "ng-pill", ref: livesPill, style: { display: "none" } }, "محاولات ", C("b", { ref: livesEl }, N(hudLives))),
          C("span", { className: "ng-pill", ref: timePill, style: { display: "none" } }, "الوقت ", C("b", { ref: timeEl }, N(hudTime))),
          best > 0 && C("span", { className: "ng-pill" }, "أفضل: " + N(best)),
          stage.ayahs && stage.ayahs.length > 0 &&
            C("button", { className: "ng-opt" + (teacherText ? " on" : ""), style: { padding: "4px 9px", fontSize: 11.5 }, onClick: () => setTeacherText((v) => !v) }, teacherText ? "إخفاء النص" : "نص السورة"),
          C("button", { className: "ng-opt", style: { padding: "4px 9px", fontSize: 11.5 }, onClick: () => { const m = !muted; setMuted(m); setMute(m); } }, muted ? "صامت" : "صوت"),
          C("button", { className: "ng-opt", style: { padding: "4px 9px", fontSize: 11.5 }, onClick: onExit }, "خروج")
        )
      ),
      C("div", { className: "ng-prog" }, C("i", { ref: progEl })),
      !cfg.free && !soloNoGrade &&
        C("div", { className: "ng-stage" },
          C("span", { className: "ng-stage-k" }, "المرحلة " + N(idx + 1) + " من " + N(total)),
          C("span", { className: "ng-stage-n" }, wonSurah || stage.name || "—")
        ),
      teacherText && stage.ayahs && stage.ayahs.length > 0 &&
        C("div", { className: "ng-teacher" },
          C("div", { className: "ng-teacher-k" }, "للمعلم فقط — نص السورة (مش بيأثر على التقييم)"),
          C("div", { className: "ng-teacher-t" }, stage.ayahs.join(" ﴿ "))
        ),
      C("div", { className: "ng-arena", style: { marginTop: 8 } },
        isCanvas &&
          C("canvas", {
            ref: canvasRef, className: "ng-canvas",
            onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp,
          }),
        game.id === "xo" && C(XoGame, { key: "xo-" + round, quran, stage, onWin: (d) => apiRef.current.win(d), onLose: () => apiRef.current.lose() }),
        game.id === "rps" && C(RpsGame, { key: "rps-" + round, onWin: (d) => apiRef.current.win(d), onLose: () => apiRef.current.lose() }),
        game.id === "memory" && C(MemoryGame, { key: "mem-" + round, onWin: (d) => apiRef.current.win(d) }),
        showGradePanel && C("div", { className: "ng-lock" }, gradeCard),
        phase === "lost" &&
          C("div", { className: "ng-lock" },
            C("h4", { style: { fontSize: 21 } }, "خسرت الجولة"),
            C("p", null, "جرّب تاني — المرحلة مش بتتحسب عليك"),
            C("div", { className: "ng-actions", style: { margin: 0, justifyContent: "center" } },
              C("button", { className: "ng-btn gold", onClick: retry }, "حاول تاني"),
              !cfg.free && !soloNoGrade && C("button", { className: "ng-btn", onClick: () => setPhase("won") }, "قيّم التسميع"),
              C("button", { className: "ng-btn", onClick: onHome }, "كل الألعاب")
            )
          ),
        phase === "won" && (cfg.free || soloNoGrade) &&
          C("div", { className: "ng-lock" },
            C("h4", { style: { fontSize: 21 } }, "أحسنت! خلّصت الجولة"),
            C("p", null, "نتيجتك: " + N(score) + (best > 0 ? " — أفضل نتيجة: " + N(best) : "")),
            C("div", { className: "ng-actions", style: { margin: 0, justifyContent: "center" } },
              C("button", { className: "ng-btn gold", onClick: nextRoundFree }, "جولة تانية"),
              C("button", { className: "ng-btn", onClick: onHome }, "كل الألعاب")
            )
          )
      ),
      C("div", { className: "ng-hud", style: { paddingTop: 8, paddingBottom: 10, flexWrap: "wrap", gap: 6, paddingLeft: 62, paddingRight: 136 } },
        C("span", { className: "ng-hint", style: { fontWeight: 600, color: "#8a7550" } }, game.hint || ""),
        C("span", { ref: subEl, style: { fontWeight: 700, color: "#8a6a1f" } }, "")
      )
    )
  );
}

/* ------------------------------- XO ------------------------------------- */
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function boardWinner(b) {
  for (const L of LINES) if (b[L[0]] && b[L[0]] === b[L[1]] && b[L[1]] === b[L[2]]) return { w: b[L[0]], line: L };
  return b.every(Boolean) ? { w: "draw", line: [] } : null;
}
function aiMove(b) {
  function mm(bd, player) {
    const r = boardWinner(bd);
    if (r) return { s: r.w === "O" ? 1 : r.w === "X" ? -1 : 0, i: -1 };
    let best = { s: player === "O" ? -2 : 2, i: -1 };
    for (let i = 0; i < 9; i++) {
      if (bd[i]) continue;
      bd[i] = player;
      const r2 = mm(bd, player === "O" ? "X" : "O");
      bd[i] = null;
      if (player === "O" ? r2.s > best.s : r2.s < best.s) best = { s: r2.s, i };
    }
    return best;
  }
  const m = mm(b.slice(), "O");
  return m.i >= 0 ? m.i : b.findIndex((c) => !c);
}
function XoGame({ quran, onWin, onLose }) {
  const pool = useMemo(() => (quran || []).slice().sort(() => Math.random() - 0.5).slice(0, 9), [quran]);
  const names = pool.map((s) => s.name.replace(/^سُورَةُ\s*/, ""));
  const [board, setBoard] = useState(() => Array(9).fill(null));
  const [pending, setPending] = useState(-1);
  const [q, setQ] = useState(null);
  const [msg, setMsg] = useState("دوس على خانة وجاوب صح عشان تاخدها");
  const [line, setLine] = useState([]);
  const busy = useRef(false);

  function finish(b) {
    const r = boardWinner(b);
    if (!r) return false;
    if (r.w === "X") { setLine(r.line); setMsg("كسبت! 🎉"); onWin({ score: 1 }); return true; }
    if (r.w === "O") { setLine(r.line); setMsg("الخصم كسب 😅"); onLose(); return true; }
    setMsg("تعادل 🤝"); onWin({ score: 0 }); return true;
  }
  function aiTurn(b) {
    const i = aiMove(b);
    const nb = b.slice(); nb[i] = "O"; setBoard(nb);
    if (!finish(nb)) setMsg("دورك — دوس على خانة");
    busy.current = false;
  }
  function pick(i) {
    if (busy.current || board[i] || line.length) return;
    setPending(i);
    setQ(makeQuestion(pool, quran));
    setMsg("جاوب عشان تاخد الخانة");
  }
  function answer(opt) {
    if (pending < 0) return;
    const nb = board.slice();
    if (opt === q.answer) {
      nb[pending] = "X";
      setBoard(nb); setPending(-1); setQ(null);
      if (finish(nb)) return;
      busy.current = true;
      setMsg("الخصم بيلعب…");
      window.setTimeout(() => aiTurn(nb), 420);
    } else {
      setMsg("إجابة غلط — الخصم بياخد الدور");
      setPending(-1); setQ(null);
      busy.current = true;
      window.setTimeout(() => aiTurn(nb), 420);
    }
  }
  return C("div", { style: { padding: "10px 0 14px" } },
    C("div", { className: "ng-board", style: { gridTemplateColumns: "repeat(3,76px)" } },
      board.map((v, i) =>
        C("button", {
          key: i,
          className: "ng-cell " + (v === "X" ? "x" : v === "O" ? "o" : "") + (line.indexOf(i) >= 0 ? " win" : ""),
          onClick: () => pick(i), style: { fontSize: 15 },
        }, v ? (v === "X" ? "✕" : "◯") : (names[i] || "—"))
      )
    ),
    C("div", { className: "ng-msg" }, msg),
    q &&
      C("div", null,
        C("div", { className: "ng-q" }, q.q),
        C("div", { className: "ng-board", style: { gridTemplateColumns: "repeat(3,1fr)", paddingTop: 0 } },
          q.options.map((o) =>
            C("button", { key: o, className: "ng-opt", onClick: () => answer(o) }, o)
          )
        )
      )
  );
}

/* --------------------------- حجر ورقة مقص ------------------------------- */
const RPS = [
  { k: "rock", e: "✊", n: "حجر" },
  { k: "paper", e: "✋", n: "ورقة" },
  { k: "scissors", e: "✌️", n: "مقص" },
];
const BEATS = { rock: "scissors", paper: "rock", scissors: "paper" };
function RpsGame({ onWin, onLose }) {
  const [you, setYou] = useState(null);
  const [opp, setOpp] = useState(null);
  const [ys, setYs] = useState(0);
  const [os, setOs] = useState(0);
  const [msg, setMsg] = useState("اختار — أول واحد يكسب جولتين");
  const [shaking, setShaking] = useState(false);
  const done = useRef(false);
  function play(k) {
    if (done.current || shaking) return;
    setYou(k); setOpp(null); setShaking(true); setMsg("…");
    window.setTimeout(() => {
      const r = Math.random();
      const o = r < 0.55 ? BEATS[k] : r < 0.75 ? k : Object.keys(BEATS).find((x) => BEATS[x] === k);
      setOpp(o); setShaking(false);
      let ny = ys, no = os;
      if (o === k) setMsg("تعادل — العب تاني");
      else if (BEATS[k] === o) { ny++; setYs(ny); setMsg("كسبت الجولة! 🎉"); beep("ok"); }
      else { no++; setOs(no); setMsg("الخصم كسب الجولة"); beep("bad"); }
      if (ny >= 2) { done.current = true; setMsg("كسبت الماتش — انت اللي تبدأ التسميع 🏆"); onWin({ score: 2 }); }
      else if (no >= 2) { done.current = true; setMsg("الخصم كسب — هو اللي يبدأ التسميع"); onLose(); }
    }, 620);
  }
  return C("div", { style: { padding: "10px 0 14px" } },
    C("div", { className: "ng-versus" },
      C("div", null, C("div", null, you ? (RPS.find((m) => m.k === you) || {}).e : "❔"), C("small", null, "الطالب")),
      C("div", { style: { fontSize: 15, color: "#8a7550" } }, "ضد"),
      C("div", null, C("div", null, opp ? (RPS.find((m) => m.k === opp) || {}).e : (shaking ? "✊" : "❔")), C("small", null, "المعلم"))
    ),
    C("div", { className: "ng-msg", style: { fontSize: 14, fontWeight: 700, color: "#3b2e12" } }, msg),
    C("div", { className: "ng-msg" }, "الطالب " + N(ys) + " — " + N(os) + " المعلم"),
    C("div", { className: "ng-rps" },
      RPS.map((m) =>
        C("button", { key: m.k, className: "ng-rps-btn" + (you === m.k ? " on" : ""), onClick: () => play(m.k), title: m.n }, m.e)
      )
    )
  );
}

/* ------------------------------ ذاكرة الحروف ---------------------------- */
const MEMO_LETTERS = ["ا", "ب", "ت", "ث", "ج", "ح", "خ", "د"];
function MemoryGame({ onWin }) {
  const [cards, setCards] = useState(() =>
    shuffle(MEMO_LETTERS.concat(MEMO_LETTERS)).map((l, i) => ({ id: i, l, open: false, done: false }))
  );
  const [sel, setSel] = useState([]);
  const [moves, setMoves] = useState(0);
  const won = useRef(false);
  function flip(id) {
    const c = cards.find((x) => x.id === id);
    if (!c || c.done || c.open || sel.length === 2) return;
    const nx = cards.map((x) => (x.id === id ? Object.assign({}, x, { open: true }) : x));
    const s = sel.concat([id]);
    setCards(nx); setSel(s);
    if (s.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = s.map((i2) => nx.find((x) => x.id === i2));
      const same = a.l === b.l;
      window.setTimeout(() => {
        const done = same;
        const fin = nx.map((x) => (x.id === a.id || x.id === b.id ? Object.assign({}, x, { done, open: done }) : Object.assign({}, x, { open: false })));
        setCards(fin); setSel([]);
        if (same) beep("ok");
        if (fin.every((x) => x.done) && !won.current) { won.current = true; onWin({ score: Math.max(1, 30 - moves - 1) }); }
      }, same ? 320 : 620);
    }
  }
  return C("div", { style: { padding: "10px 0 14px" } },
    C("div", { className: "ng-msg" }, "حركات: " + N(moves)),
    C("div", { className: "ng-board ng-memo", style: { gridTemplateColumns: "repeat(4,64px)" } },
      cards.map((c) =>
        C("button", {
          key: c.id, className: "ng-cell" + (c.done ? " done" : c.open ? " open" : ""),
          onClick: () => flip(c.id),
        }, c.open || c.done ? c.l : "•")
      )
    )
  );
}

/* -------------------------------- الجذر --------------------------------- */
function Games() {
  useCss();
  const [quran, setQuran] = useState(null);
  const [failed, setFailed] = useState(false);
  const [game, setGame] = useState(null);
  const [cfg, setCfg] = useState(null);
  useEffect(() => {
    let alive = true;
    loadQuran()
      .then((q) => { if (alive) setQuran(Array.isArray(q) && q.length ? q : null); })
      .catch(() => { if (alive) { setFailed(true); setQuran([]); } });
    return () => { alive = false; };
  }, []);
  if (!quran) {
    return C("div", { className: "ng-wrap" },
      C("div", { className: "ng-card", style: { padding: 26, textAlign: "center" } },
        failed ? "تعذر تحميل بيانات السور — جرّب تحديث الصفحة" : "جاري تحميل الألعاب…")
    );
  }
  if (game && cfg) {
    return C(Play, {
      game, cfg, quran,
      onExit: () => setCfg(null),
      onHome: () => { setCfg(null); setGame(null); },
    });
  }
  if (game) return C(Setup, { game, quran, onBack: () => setGame(null), onStart: (c) => setCfg(c) });
  return C(GameList, { onPick: (g) => setGame(g) });
}

export { Games };
