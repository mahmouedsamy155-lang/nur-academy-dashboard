const n=`/* Quran reader module - off-white and gold, RTL. Everything is scoped under .qr. */
.qr {
  --qr-bg: #faf8f2;
  --qr-card: #ffffff;
  --qr-ink: #2b2419;
  --qr-muted: #6b6255;
  --qr-gold: #aa813c;
  --qr-gold-soft: #f3ead9;
  --qr-border: #e6ddcb;
  direction: rtl;
  color: var(--qr-ink);
  background: var(--qr-bg);
  font-family: "IBM Plex Sans Arabic", system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif;
  display: flex;
  flex-direction: column;
  min-height: 100%;
  position: relative;
}

.qr *,
.qr *::before,
.qr *::after {
  box-sizing: border-box;
}

.qr__bar {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  background: color-mix(in oklab, var(--qr-card) 82%, transparent);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--qr-border);
}

.qr__title {
  margin: 0 auto 0 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--qr-gold);
}

.qr__select,
.qr__input {
  height: 38px;
  border: 1px solid var(--qr-border);
  border-radius: 12px;
  background: var(--qr-card);
  color: var(--qr-ink);
  padding: 0 12px;
  font-size: 14px;
  font-family: inherit;
}

.qr__input {
  width: 84px;
  text-align: center;
}

.qr__btn {
  height: 38px;
  min-width: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 12px;
  border: 1px solid var(--qr-border);
  border-radius: 12px;
  background: var(--qr-card);
  color: var(--qr-ink);
  font-size: 14px;
  font-family: inherit;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.1s ease, border-color 0.15s ease;
}

.qr__btn:hover {
  background: var(--qr-gold-soft);
  border-color: var(--qr-gold);
}

.qr__btn:active {
  transform: scale(0.97);
}

.qr__btn[aria-pressed="true"] {
  background: var(--qr-gold);
  border-color: var(--qr-gold);
  color: #fff;
}

.qr__btn--primary {
  background: var(--qr-gold);
  border-color: var(--qr-gold);
  color: #fff;
  font-weight: 600;
}

.qr__stage {
  position: relative;
  flex: 1;
  overflow: auto;
  padding: 18px 16px 96px;
}

.qr__page {
  max-width: 46rem;
  margin: 0 auto;
  background: var(--qr-card);
  border: 1px solid var(--qr-border);
  border-radius: 18px;
  padding: 22px 20px 28px;
  box-shadow: 0 1px 2px rgba(43, 36, 25, 0.05), 0 18px 40px -28px rgba(43, 36, 25, 0.35);
}

.qr__surah-head {
  text-align: center;
  margin-bottom: 18px;
}

.qr__surah-name {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: var(--qr-gold);
}

.qr__surah-meta {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--qr-muted);
}

.qr__bismillah {
  display: block;
  text-align: center;
  font-size: calc(var(--qr-font, 28px) * 0.95);
  margin: 10px 0 14px;
  color: var(--qr-ink);
}

.qr__text {
  font-family: "Amiri Quran", "Scheherazade New", "Traditional Arabic", "Times New Roman", serif;
  font-size: var(--qr-font, 28px);
  line-height: 2.15;
  text-align: right;
  word-spacing: normal;
}

.qr__ayah {
  display: inline;
}

.qr__num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.9em;
  height: 1.9em;
  margin: 0 0.15em;
  padding: 0 0.25em;
  border-radius: 50%;
  border: 1px solid var(--qr-gold);
  color: var(--qr-gold);
  font-family: "IBM Plex Sans Arabic", system-ui, sans-serif;
  font-size: 0.5em;
  line-height: 1;
  vertical-align: middle;
  background: var(--qr-gold-soft);
}

.qr__ayah--target .qr__num {
  background: var(--qr-gold);
  color: #fff;
}

.qr__page-marker {
  display: block;
  margin: 18px 0 8px;
  font-family: "IBM Plex Sans Arabic", system-ui, sans-serif;
  font-size: 12px;
  color: var(--qr-muted);
  border-top: 1px dashed var(--qr-border);
  padding-top: 8px;
}

.qr__pen {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: none;
  touch-action: none;
  cursor: crosshair;
}

.qr__pen--on {
  display: block;
}

.qr__status {
  min-height: 20px;
  font-size: 13px;
  color: var(--qr-muted);
  padding: 8px 16px 0;
  text-align: center;
}

.qr__audio {
  position: sticky;
  bottom: 0;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: color-mix(in oklab, var(--qr-card) 88%, transparent);
  backdrop-filter: blur(14px);
  border-top: 1px solid var(--qr-border);
}

.qr__audio audio {
  flex: 1;
  min-width: 0;
  height: 36px;
}

.qr__footer {
  display: flex;
  justify-content: center;
  gap: 10px;
  padding: 10px 0 0;
}

@media (max-width: 520px) {
  .qr__title {
    width: 100%;
    text-align: center;
    margin: 0 0 4px;
  }
}
`,a=`/* Surah index (114). Generated once so the module does not need a network call to start. */
window.QR_SURAHS = [{"n": 1, "name": "سُورَةُ ٱلْفَاتِحَةِ", "en": "Al-Faatiha", "ayahs": 7, "type": "Meccan"}, {"n": 2, "name": "سُورَةُ البَقَرَةِ", "en": "Al-Baqara", "ayahs": 286, "type": "Medinan"}, {"n": 3, "name": "سُورَةُ آلِ عِمۡرَانَ", "en": "Aal-i-Imraan", "ayahs": 200, "type": "Medinan"}, {"n": 4, "name": "سُورَةُ النِّسَاءِ", "en": "An-Nisaa", "ayahs": 176, "type": "Medinan"}, {"n": 5, "name": "سُورَةُ المَائـِدَةِ", "en": "Al-Maaida", "ayahs": 120, "type": "Medinan"}, {"n": 6, "name": "سُورَةُ الأَنۡعَامِ", "en": "Al-An'aam", "ayahs": 165, "type": "Meccan"}, {"n": 7, "name": "سُورَةُ الأَعۡرَافِ", "en": "Al-A'raaf", "ayahs": 206, "type": "Meccan"}, {"n": 8, "name": "سُورَةُ الأَنفَالِ", "en": "Al-Anfaal", "ayahs": 75, "type": "Medinan"}, {"n": 9, "name": "سُورَةُ التَّوۡبَةِ", "en": "At-Tawba", "ayahs": 129, "type": "Medinan"}, {"n": 10, "name": "سُورَةُ يُونُسَ", "en": "Yunus", "ayahs": 109, "type": "Meccan"}, {"n": 11, "name": "سُورَةُ هُودٍ", "en": "Hud", "ayahs": 123, "type": "Meccan"}, {"n": 12, "name": "سُورَةُ يُوسُفَ", "en": "Yusuf", "ayahs": 111, "type": "Meccan"}, {"n": 13, "name": "سُورَةُ الرَّعۡدِ", "en": "Ar-Ra'd", "ayahs": 43, "type": "Medinan"}, {"n": 14, "name": "سُورَةُ إِبۡرَاهِيمَ", "en": "Ibrahim", "ayahs": 52, "type": "Meccan"}, {"n": 15, "name": "سُورَةُ الحِجۡرِ", "en": "Al-Hijr", "ayahs": 99, "type": "Meccan"}, {"n": 16, "name": "سُورَةُ النَّحۡلِ", "en": "An-Nahl", "ayahs": 128, "type": "Meccan"}, {"n": 17, "name": "سُورَةُ الإِسۡرَاءِ", "en": "Al-Israa", "ayahs": 111, "type": "Meccan"}, {"n": 18, "name": "سُورَةُ الكَهۡفِ", "en": "Al-Kahf", "ayahs": 110, "type": "Meccan"}, {"n": 19, "name": "سُورَةُ مَرۡيَمَ", "en": "Maryam", "ayahs": 98, "type": "Meccan"}, {"n": 20, "name": "سُورَةُ طه", "en": "Taa-Haa", "ayahs": 135, "type": "Meccan"}, {"n": 21, "name": "سُورَةُ الأَنبِيَاءِ", "en": "Al-Anbiyaa", "ayahs": 112, "type": "Meccan"}, {"n": 22, "name": "سُورَةُ الحَجِّ", "en": "Al-Hajj", "ayahs": 78, "type": "Medinan"}, {"n": 23, "name": "سُورَةُ المُؤۡمِنُونَ", "en": "Al-Muminoon", "ayahs": 118, "type": "Meccan"}, {"n": 24, "name": "سُورَةُ النُّورِ", "en": "An-Noor", "ayahs": 64, "type": "Medinan"}, {"n": 25, "name": "سُورَةُ الفُرۡقَانِ", "en": "Al-Furqaan", "ayahs": 77, "type": "Meccan"}, {"n": 26, "name": "سُورَةُ الشُّعَرَاءِ", "en": "Ash-Shu'araa", "ayahs": 227, "type": "Meccan"}, {"n": 27, "name": "سُورَةُ النَّمۡلِ", "en": "An-Naml", "ayahs": 93, "type": "Meccan"}, {"n": 28, "name": "سُورَةُ القَصَصِ", "en": "Al-Qasas", "ayahs": 88, "type": "Meccan"}, {"n": 29, "name": "سُورَةُ العَنكَبُوتِ", "en": "Al-Ankaboot", "ayahs": 69, "type": "Meccan"}, {"n": 30, "name": "سُورَةُ الرُّومِ", "en": "Ar-Room", "ayahs": 60, "type": "Meccan"}, {"n": 31, "name": "سُورَةُ لُقۡمَانَ", "en": "Luqman", "ayahs": 34, "type": "Meccan"}, {"n": 32, "name": "سُورَةُ السَّجۡدَةِ", "en": "As-Sajda", "ayahs": 30, "type": "Meccan"}, {"n": 33, "name": "سُورَةُ الأَحۡزَابِ", "en": "Al-Ahzaab", "ayahs": 73, "type": "Medinan"}, {"n": 34, "name": "سُورَةُ سَبَإٍ", "en": "Saba", "ayahs": 54, "type": "Meccan"}, {"n": 35, "name": "سُورَةُ فَاطِرٍ", "en": "Faatir", "ayahs": 45, "type": "Meccan"}, {"n": 36, "name": "سُورَةُ يسٓ", "en": "Yaseen", "ayahs": 83, "type": "Meccan"}, {"n": 37, "name": "سُورَةُ الصَّافَّاتِ", "en": "As-Saaffaat", "ayahs": 182, "type": "Meccan"}, {"n": 38, "name": "سُورَةُ صٓ", "en": "Saad", "ayahs": 88, "type": "Meccan"}, {"n": 39, "name": "سُورَةُ الزُّمَرِ", "en": "Az-Zumar", "ayahs": 75, "type": "Meccan"}, {"n": 40, "name": "سُورَةُ غَافِرٍ", "en": "Ghafir", "ayahs": 85, "type": "Meccan"}, {"n": 41, "name": "سُورَةُ فُصِّلَتۡ", "en": "Fussilat", "ayahs": 54, "type": "Meccan"}, {"n": 42, "name": "سُورَةُ الشُّورَىٰ", "en": "Ash-Shura", "ayahs": 53, "type": "Meccan"}, {"n": 43, "name": "سُورَةُ الزُّخۡرُفِ", "en": "Az-Zukhruf", "ayahs": 89, "type": "Meccan"}, {"n": 44, "name": "سُورَةُ الدُّخَانِ", "en": "Ad-Dukhaan", "ayahs": 59, "type": "Meccan"}, {"n": 45, "name": "سُورَةُ الجَاثِيَةِ", "en": "Al-Jaathiya", "ayahs": 37, "type": "Meccan"}, {"n": 46, "name": "سُورَةُ الأَحۡقَافِ", "en": "Al-Ahqaf", "ayahs": 35, "type": "Meccan"}, {"n": 47, "name": "سُورَةُ مُحَمَّدٍ", "en": "Muhammad", "ayahs": 38, "type": "Medinan"}, {"n": 48, "name": "سُورَةُ الفَتۡحِ", "en": "Al-Fath", "ayahs": 29, "type": "Medinan"}, {"n": 49, "name": "سُورَةُ الحُجُرَاتِ", "en": "Al-Hujuraat", "ayahs": 18, "type": "Medinan"}, {"n": 50, "name": "سُورَةُ قٓ", "en": "Qaaf", "ayahs": 45, "type": "Meccan"}, {"n": 51, "name": "سُورَةُ الذَّارِيَاتِ", "en": "Adh-Dhaariyat", "ayahs": 60, "type": "Meccan"}, {"n": 52, "name": "سُورَةُ الطُّورِ", "en": "At-Tur", "ayahs": 49, "type": "Meccan"}, {"n": 53, "name": "سُورَةُ النَّجۡمِ", "en": "An-Najm", "ayahs": 62, "type": "Meccan"}, {"n": 54, "name": "سُورَةُ القَمَرِ", "en": "Al-Qamar", "ayahs": 55, "type": "Meccan"}, {"n": 55, "name": "سُورَةُ الرَّحۡمَٰن", "en": "Ar-Rahmaan", "ayahs": 78, "type": "Medinan"}, {"n": 56, "name": "سُورَةُ الوَاقِعَةِ", "en": "Al-Waaqia", "ayahs": 96, "type": "Meccan"}, {"n": 57, "name": "سُورَةُ الحَدِيدِ", "en": "Al-Hadid", "ayahs": 29, "type": "Medinan"}, {"n": 58, "name": "سُورَةُ المُجَادلَةِ", "en": "Al-Mujaadila", "ayahs": 22, "type": "Medinan"}, {"n": 59, "name": "سُورَةُ الحَشۡرِ", "en": "Al-Hashr", "ayahs": 24, "type": "Medinan"}, {"n": 60, "name": "سُورَةُ المُمۡتَحنَةِ", "en": "Al-Mumtahana", "ayahs": 13, "type": "Medinan"}, {"n": 61, "name": "سُورَةُ الصَّفِّ", "en": "As-Saff", "ayahs": 14, "type": "Medinan"}, {"n": 62, "name": "سُورَةُ الجُمُعَةِ", "en": "Al-Jumu'a", "ayahs": 11, "type": "Medinan"}, {"n": 63, "name": "سُورَةُ المُنَافِقُونَ", "en": "Al-Munaafiqoon", "ayahs": 11, "type": "Medinan"}, {"n": 64, "name": "سُورَةُ التَّغَابُنِ", "en": "At-Taghaabun", "ayahs": 18, "type": "Medinan"}, {"n": 65, "name": "سُورَةُ الطَّلَاقِ", "en": "At-Talaaq", "ayahs": 12, "type": "Medinan"}, {"n": 66, "name": "سُورَةُ التَّحۡرِيمِ", "en": "At-Tahrim", "ayahs": 12, "type": "Medinan"}, {"n": 67, "name": "سُورَةُ المُلۡكِ", "en": "Al-Mulk", "ayahs": 30, "type": "Meccan"}, {"n": 68, "name": "سُورَةُ القَلَمِ", "en": "Al-Qalam", "ayahs": 52, "type": "Meccan"}, {"n": 69, "name": "سُورَةُ الحَاقَّةِ", "en": "Al-Haaqqa", "ayahs": 52, "type": "Meccan"}, {"n": 70, "name": "سُورَةُ المَعَارِجِ", "en": "Al-Ma'aarij", "ayahs": 44, "type": "Meccan"}, {"n": 71, "name": "سُورَةُ نُوحٍ", "en": "Nooh", "ayahs": 28, "type": "Meccan"}, {"n": 72, "name": "سُورَةُ الجِنِّ", "en": "Al-Jinn", "ayahs": 28, "type": "Meccan"}, {"n": 73, "name": "سُورَةُ المُزَّمِّلِ", "en": "Al-Muzzammil", "ayahs": 20, "type": "Meccan"}, {"n": 74, "name": "سُورَةُ المُدَّثِّرِ", "en": "Al-Muddaththir", "ayahs": 56, "type": "Meccan"}, {"n": 75, "name": "سُورَةُ القِيَامَةِ", "en": "Al-Qiyaama", "ayahs": 40, "type": "Meccan"}, {"n": 76, "name": "سُورَةُ الإِنسَانِ", "en": "Al-Insaan", "ayahs": 31, "type": "Medinan"}, {"n": 77, "name": "سُورَةُ المُرۡسَلَاتِ", "en": "Al-Mursalaat", "ayahs": 50, "type": "Meccan"}, {"n": 78, "name": "سُورَةُ النَّبَإِ", "en": "An-Naba", "ayahs": 40, "type": "Meccan"}, {"n": 79, "name": "سُورَةُ النَّازِعَاتِ", "en": "An-Naazi'aat", "ayahs": 46, "type": "Meccan"}, {"n": 80, "name": "سُورَةُ عَبَسَ", "en": "Abasa", "ayahs": 42, "type": "Meccan"}, {"n": 81, "name": "سُورَةُ التَّكۡوِيرِ", "en": "At-Takwir", "ayahs": 29, "type": "Meccan"}, {"n": 82, "name": "سُورَةُ الانفِطَارِ", "en": "Al-Infitaar", "ayahs": 19, "type": "Meccan"}, {"n": 83, "name": "سُورَةُ المُطَفِّفِينَ", "en": "Al-Mutaffifin", "ayahs": 36, "type": "Meccan"}, {"n": 84, "name": "سُورَةُ الانشِقَاقِ", "en": "Al-Inshiqaaq", "ayahs": 25, "type": "Meccan"}, {"n": 85, "name": "سُورَةُ البُرُوجِ", "en": "Al-Burooj", "ayahs": 22, "type": "Meccan"}, {"n": 86, "name": "سُورَةُ الطَّارِقِ", "en": "At-Taariq", "ayahs": 17, "type": "Meccan"}, {"n": 87, "name": "سُورَةُ الأَعۡلَىٰ", "en": "Al-A'laa", "ayahs": 19, "type": "Meccan"}, {"n": 88, "name": "سُورَةُ الغَاشِيَةِ", "en": "Al-Ghaashiya", "ayahs": 26, "type": "Meccan"}, {"n": 89, "name": "سُورَةُ الفَجۡرِ", "en": "Al-Fajr", "ayahs": 30, "type": "Meccan"}, {"n": 90, "name": "سُورَةُ البَلَدِ", "en": "Al-Balad", "ayahs": 20, "type": "Meccan"}, {"n": 91, "name": "سُورَةُ الشَّمۡسِ", "en": "Ash-Shams", "ayahs": 15, "type": "Meccan"}, {"n": 92, "name": "سُورَةُ اللَّيۡلِ", "en": "Al-Lail", "ayahs": 21, "type": "Meccan"}, {"n": 93, "name": "سُورَةُ الضُّحَىٰ", "en": "Ad-Dhuhaa", "ayahs": 11, "type": "Meccan"}, {"n": 94, "name": "سُورَةُ الشَّرۡحِ", "en": "Ash-Sharh", "ayahs": 8, "type": "Meccan"}, {"n": 95, "name": "سُورَةُ التِّينِ", "en": "At-Tin", "ayahs": 8, "type": "Meccan"}, {"n": 96, "name": "سُورَةُ العَلَقِ", "en": "Al-Alaq", "ayahs": 19, "type": "Meccan"}, {"n": 97, "name": "سُورَةُ القَدۡرِ", "en": "Al-Qadr", "ayahs": 5, "type": "Meccan"}, {"n": 98, "name": "سُورَةُ البَيِّنَةِ", "en": "Al-Bayyina", "ayahs": 8, "type": "Medinan"}, {"n": 99, "name": "سُورَةُ الزَّلۡزَلَةِ", "en": "Az-Zalzala", "ayahs": 8, "type": "Medinan"}, {"n": 100, "name": "سُورَةُ العَادِيَاتِ", "en": "Al-Aadiyaat", "ayahs": 11, "type": "Meccan"}, {"n": 101, "name": "سُورَةُ القَارِعَةِ", "en": "Al-Qaari'a", "ayahs": 11, "type": "Meccan"}, {"n": 102, "name": "سُورَةُ التَّكَاثُرِ", "en": "At-Takaathur", "ayahs": 8, "type": "Meccan"}, {"n": 103, "name": "سُورَةُ العَصۡرِ", "en": "Al-Asr", "ayahs": 3, "type": "Meccan"}, {"n": 104, "name": "سُورَةُ الهُمَزَةِ", "en": "Al-Humaza", "ayahs": 9, "type": "Meccan"}, {"n": 105, "name": "سُورَةُ الفِيلِ", "en": "Al-Fil", "ayahs": 5, "type": "Meccan"}, {"n": 106, "name": "سُورَةُ قُرَيۡشٍ", "en": "Quraish", "ayahs": 4, "type": "Meccan"}, {"n": 107, "name": "سُورَةُ المَاعُونِ", "en": "Al-Maa'un", "ayahs": 7, "type": "Meccan"}, {"n": 108, "name": "سُورَةُ الكَوۡثَرِ", "en": "Al-Kawthar", "ayahs": 3, "type": "Meccan"}, {"n": 109, "name": "سُورَةُ الكَافِرُونَ", "en": "Al-Kaafiroon", "ayahs": 6, "type": "Meccan"}, {"n": 110, "name": "سُورَةُ النَّصۡرِ", "en": "An-Nasr", "ayahs": 3, "type": "Medinan"}, {"n": 111, "name": "سُورَةُ المَسَدِ", "en": "Al-Masad", "ayahs": 5, "type": "Meccan"}, {"n": 112, "name": "سُورَةُ الإِخۡلَاصِ", "en": "Al-Ikhlaas", "ayahs": 4, "type": "Meccan"}, {"n": 113, "name": "سُورَةُ الفَلَقِ", "en": "Al-Falaq", "ayahs": 5, "type": "Meccan"}, {"n": 114, "name": "سُورَةُ النَّاسِ", "en": "An-Naas", "ayahs": 6, "type": "Meccan"}];
`,e=`/* Quran reader module.
   Standalone: no build step, no dependencies. Mount it with
     createQuranReader(document.querySelector('#quran'), { surahs: window.QR_SURAHS })
   Text: Tanzil Uthmani (Hafs) through the AlQuran Cloud API, cached on the device.
   Audio: full-surah recitation (Mishary Alafasy) from the Islamic Network CDN. */

(function (global) {
  var API = 'https://api.alquran.cloud/v1/surah/';
  var AUDIO = 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/';
  var TEXT_CACHE = 'qr:surah:';
  var FONT_KEY = 'qr:font';

  var DEFAULTS = {
    surahs: null, // [{ n, name, ayahs, type }]
    startSurah: 1,
    reciter: 'ar.alafasy',
  };

  function readCache(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeCache(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage full or blocked: the reader still works online */
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function createQuranReader(root, options) {
    var config = Object.assign({}, DEFAULTS, options || {});
    var state = {
      surah: Number(readCache('qr:last') || config.startSurah) || 1,
      font: Number(readCache(FONT_KEY) || 28),
      pen: false,
      loading: false,
    };

    root.classList.add('qr');
    root.innerHTML = '';

    /* ------------------------------- toolbar ------------------------------- */
    var bar = el('div', 'qr__bar');
    var title = el('h2', 'qr__title', 'القرآن الكريم');

    var select = el('select', 'qr__select');
    select.setAttribute('aria-label', 'اختيار السورة');

    var pageWrap = document.createElement('label');
    pageWrap.style.display = 'flex';
    pageWrap.style.alignItems = 'center';
    pageWrap.style.gap = '6px';
    pageWrap.style.fontSize = '13px';
    pageWrap.style.color = 'var(--qr-muted)';
    pageWrap.appendChild(document.createTextNode('صفحة'));
    var pageInput = el('input', 'qr__input');
    pageInput.type = 'number';
    pageInput.min = '1';
    pageInput.max = '604';
    pageInput.inputMode = 'numeric';
    pageInput.setAttribute('aria-label', 'رقم الصفحة');
    pageWrap.appendChild(pageInput);

    var goBtn = el('button', 'qr__btn', 'انتقال');
    goBtn.type = 'button';

    var prevBtn = el('button', 'qr__btn', 'السابقة');
    prevBtn.type = 'button';
    var nextBtn = el('button', 'qr__btn', 'التالية');
    nextBtn.type = 'button';

    var zoomOut = el('button', 'qr__btn', 'أ-');
    zoomOut.type = 'button';
    zoomOut.setAttribute('aria-label', 'تصغير الخط');
    var zoomIn = el('button', 'qr__btn', 'أ+');
    zoomIn.type = 'button';
    zoomIn.setAttribute('aria-label', 'تكبير الخط');

    var penBtn = el('button', 'qr__btn', 'قلم');
    penBtn.type = 'button';
    penBtn.setAttribute('aria-pressed', 'false');
    var clearBtn = el('button', 'qr__btn', 'مسح');
    clearBtn.type = 'button';

    bar.appendChild(title);
    bar.appendChild(select);
    bar.appendChild(pageWrap);
    bar.appendChild(goBtn);
    bar.appendChild(prevBtn);
    bar.appendChild(nextBtn);
    bar.appendChild(zoomOut);
    bar.appendChild(zoomIn);
    bar.appendChild(penBtn);
    bar.appendChild(clearBtn);

    /* -------------------------------- stage -------------------------------- */
    var status = el('div', 'qr__status');
    var stage = el('div', 'qr__stage');
    var page = el('div', 'qr__page');
    var canvas = el('canvas', 'qr__pen');
    stage.appendChild(page);
    stage.appendChild(canvas);

    /* -------------------------------- audio -------------------------------- */
    var audioBar = el('div', 'qr__audio');
    var audio = document.createElement('audio');
    audio.controls = true;
    audio.preload = 'none';
    audioBar.appendChild(audio);

    root.appendChild(bar);
    root.appendChild(status);
    root.appendChild(stage);
    root.appendChild(audioBar);

    /* ------------------------------- helpers ------------------------------- */
    function setStatus(text) {
      status.textContent = text || '';
    }

    function surahMeta(n) {
      var list = config.surahs || [];
      for (var i = 0; i < list.length; i += 1) {
        if (Number(list[i].n) === Number(n)) return list[i];
      }
      return null;
    }

    function applyFont() {
      page.style.setProperty('--qr-font', state.font + 'px');
      writeCache(FONT_KEY, state.font);
    }

    function fillSelect() {
      var list = config.surahs || [];
      select.innerHTML = '';
      list.forEach(function (surah) {
        var option = document.createElement('option');
        option.value = String(surah.n);
        option.textContent = surah.n + '. ' + String(surah.name).replace(/^سُورَةُ\\s*/, '');
        select.appendChild(option);
      });
      select.value = String(state.surah);
    }

    /* ------------------------------ rendering ------------------------------ */
    function render(surah) {
      page.innerHTML = '';

      var head = el('div', 'qr__surah-head');
      head.appendChild(el('h3', 'qr__surah-name', surah.name));
      head.appendChild(
        el(
          'p',
          'qr__surah-meta',
          surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية',
        ),
      );
      head.lastChild.textContent += ' · ' + surah.numberOfAyahs + ' آية';
      page.appendChild(head);

      if (surah.number !== 1 && surah.number !== 9) {
        page.appendChild(el('span', 'qr__bismillah', 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'));
      }

      var body = el('div', 'qr__text');
      var lastPage = 0;

      surah.ayahs.forEach(function (ayah) {
        if (ayah.page && ayah.page !== lastPage) {
          if (lastPage !== 0) {
            var marker = el('span', 'qr__page-marker', 'صفحة ' + ayah.page);
            marker.dataset.page = String(ayah.page);
            body.appendChild(marker);
          }
          lastPage = ayah.page;
        }
        var span = el('span', 'qr__ayah');
        span.dataset.ayah = String(ayah.numberInSurah);
        span.dataset.page = String(ayah.page || '');
        span.appendChild(document.createTextNode(String(ayah.text).replace(/^\\uFEFF/, '') + ' '));
        span.appendChild(el('span', 'qr__num', String(ayah.numberInSurah)));
        body.appendChild(span);
        body.appendChild(document.createTextNode(' '));
      });

      page.appendChild(body);
      applyFont();
    }

    function loadSurah(number, options) {
      var target = Number(number);
      if (!target || target < 1 || target > 114) return;
      state.surah = target;
      writeCache('qr:last', target);
      select.value = String(target);
      audio.src = AUDIO + target + '.mp3';
      var meta = surahMeta(target);
      pageInput.value = '';

      var cached = readCache(TEXT_CACHE + target);
      if (cached) {
        render(cached);
        setStatus('');
        if (options && options.page) jumpToPage(options.page);
        return;
      }

      state.loading = true;
      setStatus('جارٍ تحميل السورة…');
      page.innerHTML = '';
      fetch(API + target + '/quran-uthmani')
        .then(function (response) {
          if (!response.ok) throw new Error('http ' + response.status);
          return response.json();
        })
        .then(function (payload) {
          var surah = payload.data;
          writeCache(TEXT_CACHE + target, surah);
          render(surah);
          setStatus(meta ? meta.ayahs + ' آية · محفوظة على هذا الجهاز' : '');
          if (options && options.page) jumpToPage(options.page);
        })
        .catch(function () {
          setStatus('تعذّر تحميل السورة. تحقّق من الاتصال ثم أعد المحاولة.');
        })
        .then(function () {
          state.loading = false;
        });
    }

    function jumpToPage(pageNumber) {
      var target = Number(pageNumber);
      if (!target) return;
      var nodes = page.querySelectorAll('[data-page]');
      var found = null;
      for (var i = 0; i < nodes.length; i += 1) {
        if (Number(nodes[i].dataset.page) === target) {
          found = nodes[i];
          break;
        }
      }
      if (!found) {
        setStatus('الصفحة ' + target + ' ليست داخل هذه السورة');
        return;
      }
      page.querySelectorAll('.qr__ayah--target').forEach(function (node) {
        node.classList.remove('qr__ayah--target');
      });
      if (found.classList.contains('qr__ayah')) found.classList.add('qr__ayah--target');
      stage.scrollTo({ top: Math.max(0, found.offsetTop - 80), behavior: 'smooth' });
      setStatus('صفحة ' + target);
    }

    /* --------------------------------- pen --------------------------------- */
    function sizeCanvas() {
      var rect = stage.getBoundingClientRect();
      var ratio = window.devicePixelRatio || 1;
      var saved = canvas.width && canvas.height ? canvas.toDataURL() : null;
      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      var context = canvas.getContext('2d');
      context.scale(ratio, ratio);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.lineWidth = 2.5;
      context.strokeStyle = '#c0392b';
      if (saved) {
        var image = new Image();
        image.onload = function () {
          context.drawImage(image, 0, 0, rect.width, rect.height);
        };
        image.src = saved;
      }
    }

    var drawing = false;

    function pointFrom(event) {
      var rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    canvas.addEventListener('pointerdown', function (event) {
      if (!state.pen) return;
      drawing = true;
      canvas.setPointerCapture(event.pointerId);
      var point = pointFrom(event);
      var context = canvas.getContext('2d');
      context.beginPath();
      context.moveTo(point.x, point.y);
    });

    canvas.addEventListener('pointermove', function (event) {
      if (!drawing) return;
      var point = pointFrom(event);
      var context = canvas.getContext('2d');
      context.lineTo(point.x, point.y);
      context.stroke();
    });

    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (name) {
      canvas.addEventListener(name, function () {
        drawing = false;
      });
    });

    function togglePen(on) {
      state.pen = on == null ? !state.pen : on;
      canvas.classList.toggle('qr__pen--on', state.pen);
      penBtn.setAttribute('aria-pressed', state.pen ? 'true' : 'false');
      if (state.pen) sizeCanvas();
    }

    function clearPen() {
      var context = canvas.getContext('2d');
      context.clearRect(0, 0, canvas.width, canvas.height);
    }

    /* ------------------------------- controls ------------------------------ */
    select.addEventListener('change', function () {
      loadSurah(select.value);
    });
    prevBtn.addEventListener('click', function () {
      loadSurah(Math.max(1, state.surah - 1));
    });
    nextBtn.addEventListener('click', function () {
      loadSurah(Math.min(114, state.surah + 1));
    });
    goBtn.addEventListener('click', function () {
      jumpToPage(pageInput.value);
    });
    pageInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') jumpToPage(pageInput.value);
    });
    zoomIn.addEventListener('click', function () {
      state.font = Math.min(52, state.font + 2);
      applyFont();
    });
    zoomOut.addEventListener('click', function () {
      state.font = Math.max(18, state.font - 2);
      applyFont();
    });
    penBtn.addEventListener('click', function () {
      togglePen();
    });
    clearBtn.addEventListener('click', function () {
      clearPen();
    });
    window.addEventListener('resize', function () {
      if (state.pen) sizeCanvas();
    });

    /* --------------------------------- boot -------------------------------- */
    function boot() {
      if (config.surahs && config.surahs.length) {
        fillSelect();
        loadSurah(state.surah);
        return;
      }
      fetch('https://api.alquran.cloud/v1/surah')
        .then(function (response) {
          return response.json();
        })
        .then(function (payload) {
          config.surahs = payload.data.map(function (surah) {
            return {
              n: surah.number,
              name: surah.name,
              ayahs: surah.numberOfAyahs,
              type: surah.revelationType,
            };
          });
          fillSelect();
          loadSurah(state.surah);
        })
        .catch(function () {
          setStatus('تعذّر تحميل قائمة السور. تحقّق من الاتصال.');
        });
    }

    boot();

    return {
      goToSurah: loadSurah,
      goToPage: jumpToPage,
      togglePen: togglePen,
      clearPen: clearPen,
    };
  }

  global.createQuranReader = createQuranReader;
})(window);
`;export{e as a,n as r,a as s};
