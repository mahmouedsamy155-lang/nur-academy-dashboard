/* يحاكي جهاز محمود بعد استيراد ٦ ديسمبر: الجداول الأساسية موجودة، والأنواع التانية مركونة في legacy.
   بعدين يفتح التطبيق ويتأكد إن الترحيل حوّلها مرة واحدة. */
const puppeteer = require('/downloads/node_modules/puppeteer-core');

const legacyData = {
  finance: {
    charges: [
      { id: 'L1|s1|2026-11-02|t1|ac1', occurrenceKey: 'L1|s1|2026-11-02', lessonId: 'L1', date: '2026-11-02', studentId: 's1', teacherId: 't1', academyId: 'ac1', subscriptionId: 'sub1', salaryRecordId: 'sal1', amount: 50, active: true, createdAt: '2026-11-02T10:00:00Z' }
    ],
    payments: [
      { id: 'pay1', target: 'subscription', recordId: 'sub1', amount: 300, date: '2026-11-01', method: 'كاش', actor: 'مستخدم', createdAt: '2026-11-01T09:00:00Z' },
      { id: 'pay2', target: 'salary', recordId: 'sal1', amount: 100, date: '2026-11-05', method: 'كاش', actor: 'مستخدم', createdAt: '2026-11-05T09:00:00Z' }
    ],
    adjustments: [
      { id: 'adj1', studentId: 's1', academyId: 'ac1', subscriptionId: 'sub1', executed: 2, actor: 'مستخدم', date: '2026-11-06', baselineKeys: ['L1|s1|2026-11-02'], archivedKeys: [] }
    ],
    audit: [
      { id: 'aud1', recordId: 'sub1', action: 'تحصيل دفعة', at: '2026-11-01T09:00:00Z', actor: 'مستخدم', before: { paid: 0 }, after: { paid: 300 } }
    ]
  },
  bookSections: [{ id: 'bs1', subjectId: 'fiqh', title: 'باب الطهارة' }],
  bookLessons: [{ id: 'bl1', subjectId: 'fiqh', sectionId: 'bs1', title: 'الوضوء', content: 'محتوى الدرس' }],
  certTemplates: [{ id: 'tpl1', name: 'قالب أساسي', items: [{ text: 'شهادة' }], bg: '#fff' }],
  certRecords: [{ id: 'cr1', studentId: 's1', title: 'شهادة تقدير', date: '2026-11-10', items: [{ text: 'ممتاز' }] }],
  docs: { d1: { name: 'مستند أ', body: 'نص المستند' } },
  gallery: [{ id: 'g1', title: 'صورة أ', url: 'https://example.com/a.jpg' }],
  dailyExpectations: { '2026-11-02': { expected: 12 } },
  taskTypes: [{ id: 'tt1', name: 'مراجعة' }],
  deletedIds: ['x1'],
  listOrders: { students: ['s1'] }
};

const base = {
  students: [{ id: 's1', name: 'طالب أ', academy_id: 'ac1', teacher_id: 't1' }],
  teachers: [{ id: 't1', name: 'معلم أ', academy_id: 'ac1' }],
  academies: [{ id: 'ac1', name: 'أكاديمية الاختبار' }],
  subscriptions: [{ id: 'sub1', student_id: 's1', academy_id: 'ac1', teacher_id: 't1', lessons: 8, amount: 800, start_date: '2026-11-01', paid: 300 }],
  salaries: [{ id: 'sal1', teacher_id: 't1', student_id: 's1', academy_id: 'ac1', lessons: 8, per_lesson_rate: 50, start_date: '2026-11-01' }],
  lessons: [{ id: 'L1', series_id: 'L1', student_id: 's1', teacher_id: 't1', academy_id: 'ac1', date: '2026-11-02', time: '10:00', attendance: 'present' }]
};

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--user-data-dir=/tmp/migprof' + Date.now()]
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 140)); });

  // ١) نفتح مرة عشان يتعمل الـ DB
  await page.goto('http://127.0.0.1:8099/index.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 3000));

  // ٢) نزرع حالة ٦ ديسمبر: جداول + صفوف legacy
  const seeded = await page.evaluate(async (base, legacy) => {
    const d = await window.__nurDB();
    const rows = [];
    Object.keys(base).forEach(t => {
      base[t].forEach(v => rows.push({ key: t + ':' + v.id, table: t, value: v }));
    });
    Object.keys(legacy).forEach(k => rows.push({ key: 'legacy:' + k, table: 'legacy', value: { id: k, key: k, value: legacy[k] } }));
    await new Promise((res, rej) => {
      const tx = d.transaction('rows', 'readwrite');
      const st = tx.objectStore('rows');
      rows.forEach(r => st.put(r));
      tx.oncomplete = res; tx.onerror = rej;
    });
    return rows.length;
  }, base, legacyData);
  console.log('seeded rows:', seeded);

  // ٣) إعادة تحميل = أول فتح بعد النشر
  await page.goto('http://127.0.0.1:8099/index.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 9000));

  const after = await page.evaluate(async () => {
    const d = await window.__nurDB();
    const all = await new Promise(res => {
      const tx = d.transaction('rows', 'readonly');
      const r = tx.objectStore('rows').getAll();
      r.onsuccess = () => res(r.result || []);
    });
    const by = {};
    all.forEach(x => { by[x.table] = (by[x.table] || 0) + 1; });
    const flag = all.find(x => x.key === 'meta:legacy-migrated-v1');
    const legacyMarked = all.filter(x => x.table === 'legacy' && x.migrated_at).length;
    const snap = all.find(x => x.key === 'meta:pre-legacy-migration-snapshot');
    return { by, flag: flag ? flag.value : null, legacyMarked, total: all.length,
             snap: snap ? { count: snap.value.count, rows: (snap.value.rows || []).length, at: snap.value.at } : null };
  });
  console.log('tables after:', JSON.stringify(after.by));
  console.log('flag:', JSON.stringify(after.flag));
  console.log('legacy rows marked:', after.legacyMarked);
  console.log('snapshot:', JSON.stringify(after.snap));
  console.log('flag counts:', JSON.stringify(after.flag && after.flag.info && after.flag.info.counts), 'total:', after.flag && after.flag.info && after.flag.info.total);
  console.log('errors:', errs.length, errs.slice(0, 5).join(' | '));
  await page.goto('http://127.0.0.1:8099/index.html#/settings', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 4000));
  const note = await page.evaluate(() => { const e = document.getElementById('nur-mig-note'); return e ? e.textContent : null; });
  console.log('settings note:', JSON.stringify(note));
  await page.screenshot({ path: '/downloads/shots/mig-settings.png' });

  // ٤) إعادة تحميل تانية: لازم مايتكررش التحويل (نفس الأعداد)
  await page.goto('http://127.0.0.1:8099/index.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 5000));
  const again = await page.evaluate(async () => {
    const d = await window.__nurDB();
    const all = await new Promise(res => {
      const tx = d.transaction('rows', 'readonly');
      const r = tx.objectStore('rows').getAll();
      r.onsuccess = () => res(r.result || []);
    });
    const by = {};
    all.forEach(x => { by[x.table] = (by[x.table] || 0) + 1; });
    return { by, total: all.length };
  });
  console.log('second load tables:', JSON.stringify(again.by));
  console.log('no duplicate growth:', JSON.stringify(after.by) === JSON.stringify(again.by));
  await page.screenshot({ path: '/downloads/shots/mig-after.png' });
  await browser.close();
})();
