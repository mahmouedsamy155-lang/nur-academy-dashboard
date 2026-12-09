/* حالة جهاز محمود: جداول أساسية + finance مركون في legacy → ترحيل → شاشة المالية */
const puppeteer = require('/downloads/node_modules/puppeteer-core');

const base = {
  students: [{ id: 's1', name: 'طالب أ', academy_id: 'ac1', teacher_id: 't1' }],
  teachers: [{ id: 't1', name: 'معلم أ', academy_id: 'ac1' }],
  academies: [{ id: 'ac1', name: 'أكاديمية الاختبار' }],
  subscriptions: [{ id: 'sub1', student_id: 's1', academy_id: 'ac1', teacher_id: 't1', lessons: 8, amount: 800, start_date: '2026-11-01', paid: 300, kind: 'package' }],
  salaries: [{ id: 'sal1', teacher_id: 't1', student_id: 's1', academy_id: 'ac1', lessons: 8, per_lesson_rate: 50, start_date: '2026-11-01' }],
  lessons: [{ id: 'L1', series_id: 'L1', student_id: 's1', teacher_id: 't1', academy_id: 'ac1', date: '2026-11-02', time: '10:00', attendance: 'present' }]
};
const legacy = {
  finance: {
    charges: [{ id: 'L1|s1|2026-11-02|t1|ac1', occurrenceKey: 'L1|s1|2026-11-02', lessonId: 'L1', date: '2026-11-02', studentId: 's1', teacherId: 't1', academyId: 'ac1', subscriptionId: 'sub1', salaryRecordId: 'sal1', amount: 50, active: true }],
    payments: [
      { id: 'pay1', target: 'subscription', recordId: 'sub1', amount: 300, date: '2026-11-01', method: 'كاش', actor: 'مستخدم' },
      { id: 'pay2', target: 'salary', recordId: 'sal1', amount: 100, date: '2026-11-05', method: 'كاش', actor: 'مستخدم' }
    ],
    adjustments: [{ id: 'adj1', studentId: 's1', academyId: 'ac1', subscriptionId: 'sub1', executed: 2, actor: 'مستخدم', date: '2026-11-06', baselineKeys: ['L1|s1|2026-11-02'], archivedKeys: [] }],
    audit: [{ id: 'aud1', recordId: 'sub1', action: 'تحصيل دفعة', at: '2026-11-01T09:00:00Z', actor: 'مستخدم', before: {}, after: {} }]
  }
};

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--user-data-dir=/tmp/fin2prof' + Date.now()]
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 140)); });

  await page.goto('http://127.0.0.1:8099/index.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 2500));
  await page.evaluate(async (base, legacy) => {
    const d = await window.__nurDB();
    const rows = [];
    Object.keys(base).forEach(t => base[t].forEach(v => rows.push({ key: t + ':' + v.id, table: t, value: v })));
    Object.keys(legacy).forEach(k => rows.push({ key: 'legacy:' + k, table: 'legacy', value: { id: k, key: k, value: legacy[k] } }));
    await new Promise((res, rej) => { const tx = d.transaction('rows', 'readwrite'); const st = tx.objectStore('rows'); rows.forEach(r => st.put(r)); tx.oncomplete = res; tx.onerror = rej; });
  }, base, legacy);

  await page.goto('http://127.0.0.1:8099/index.html?r=' + Date.now() + '#/salaries', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 9000));

  const out = await page.evaluate(() => {
    const w = document.getElementById('nur-fin-wrap');
    const cards = w ? [...w.querySelectorAll('.nur-fin-cards b')].map(b => b.textContent) : null;
    const rows = w ? [...w.querySelectorAll('tbody tr')].map(tr => [...tr.children].map(td => td.innerText.replace(/\n/g, ' ')).join(' | ')) : null;
    const tabs = w ? [...w.querySelectorAll('#nur-fin-tabs button')].map(b => b.textContent + (b.className === 'on' ? '*' : '')) : null;
    return { cards, rows, tabs };
  });
  console.log('CARDS:', JSON.stringify(out.cards));
  console.log('TABS:', JSON.stringify(out.tabs));
  console.log('ROWS:', JSON.stringify(out.rows));
  await page.screenshot({ path: '/downloads/shots/fin-migrated.png' });

  await page.evaluate(() => [...document.querySelectorAll('#nur-fin-tabs button')].find(b => b.textContent.includes('اشتراكات')).click());
  await new Promise(r => setTimeout(r, 1500));
  const subs = await page.evaluate(() => [...document.querySelectorAll('#nur-fin-wrap tbody tr')].map(tr => [...tr.children].map(td => td.innerText.replace(/\n/g, ' ')).join(' | ')));
  console.log('SUBS ROWS:', JSON.stringify(subs));
  await page.screenshot({ path: '/downloads/shots/fin-migrated-subs.png' });
  const dbg = await page.evaluate(async () => {
    const d = await window.__nurDB();
    const all = await new Promise(res => { const tx = d.transaction('rows','readonly'); const g = tx.objectStore('rows').getAll(); g.onsuccess = () => res(g.result||[]); });
    const by = {}; all.forEach(x => by[x.table] = (by[x.table]||0)+1);
    const pays = all.filter(x => x.table === 'payments').map(x => ({ target: x.value.target, record_id: x.value.record_id, recordId: x.value.recordId, amount: x.value.amount }));
    return { by, pays, log: window.__nurMigLog || [] };
  });
  console.log('DB:', JSON.stringify(dbg));
  console.log('errors:', errs.length, errs.slice(0, 4).join(' | '));
  await browser.close();
})();
