const puppeteer = require('/downloads/node_modules/puppeteer-core');
const base = {
  students: [{ id: 's1', name: 'طالب أ', academy_id: 'ac1', teacher_id: 't1' }, { id: 's2', name: 'طالب ب', academy_id: 'ac1', teacher_id: 't1' }],
  teachers: [{ id: 't1', name: 'معلم أ', academy_id: 'ac1' }],
  academies: [{ id: 'ac1', name: 'أكاديمية الاختبار' }],
  subscriptions: [{ id: 'sub1', student_id: 's1', academy_id: 'ac1', teacher_id: 't1', lessons: 8, amount: 800, start_date: '2026-11-01', paid: 300, kind: 'package' }],
  salaries: [{ id: 'sal1', teacher_id: 't1', student_id: 's1', academy_id: 'ac1', lessons: 8, per_lesson_rate: 50, start_date: '2026-11-01' }],
  lessons: [{ id: 'L1', series_id: 'L1', student_id: 's1', teacher_id: 't1', academy_id: 'ac1', date: '2026-11-02', time: '10:00', attendance: 'present', attendance_map: { '2026-11-03': 'present', '2026-11-04': 'absent_paid' } }],
  payments: [{ id: 'pay1', target: 'subscription', record_id: 'sub1', amount: 300, date: '2026-11-01', method: 'كاش', actor: 'مستخدم' }],
  charges: [
    { id: 'c1', occurrence_key: 'L1|s1|2026-11-02', lesson_id: 'L1', date: '2026-11-02', student_id: 's1', teacher_id: 't1', academy_id: 'ac1', subscription_id: 'sub1', salary_record_id: 'sal1', amount: 50, active: true },
    { id: 'c2', occurrence_key: 'L1|s1|2026-11-03', lesson_id: 'L1', date: '2026-11-03', student_id: 's1', teacher_id: 't1', academy_id: 'ac1', subscription_id: 'sub1', salary_record_id: 'sal1', amount: 50, active: true }
  ],
  adjustments: [],
  audit: []
};

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--user-data-dir=/tmp/finprof' + Date.now()]
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 140)); });

  await page.goto('http://127.0.0.1:8099/index.html', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 2500));
  await page.evaluate(async (base) => {
    const d = await window.__nurDB();
    const rows = [];
    Object.keys(base).forEach(t => base[t].forEach(v => rows.push({ key: t + ':' + v.id, table: t, value: v })));
    await new Promise((res, rej) => { const tx = d.transaction('rows', 'readwrite'); const st = tx.objectStore('rows'); rows.forEach(r => st.put(r)); tx.oncomplete = res; tx.onerror = rej; });
  }, base);

  await page.goto('http://127.0.0.1:8099/index.html#/salaries', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 4500));

  const read = () => page.evaluate(() => {
    const w = document.getElementById('nur-fin-wrap');
    if (!w) return { ok: false };
    const cards = [...w.querySelectorAll('.nur-fin-cards b')].map(b => b.textContent);
    const tabs = [...w.querySelectorAll('#nur-fin-tabs button')].map(b => b.textContent + (b.className === 'on' ? '*' : ''));
    const rows = [...w.querySelectorAll('tbody tr')].map(tr => [...tr.children].map(td => td.innerText.replace(/\n/g, ' ')).join(' | '));
    return { ok: true, cards, tabs, rows };
  });
  console.log('SALARIES TAB:', JSON.stringify(await read(), null, 0));
  await page.screenshot({ path: '/downloads/shots/fin-salaries.png' });

  await page.evaluate(() => [...document.querySelectorAll('#nur-fin-tabs button')].find(b => b.textContent.includes('اشتراكات')).click());
  await new Promise(r => setTimeout(r, 1200));
  console.log('SUBS TAB:', JSON.stringify(await read(), null, 0));
  await page.screenshot({ path: '/downloads/shots/fin-subs.png' });

  await page.evaluate(() => [...document.querySelectorAll('#nur-fin-tabs button')].find(b => b.textContent.includes('أرباح')).click());
  await new Promise(r => setTimeout(r, 1200));
  console.log('EARNINGS TAB:', JSON.stringify(await read(), null, 0));
  await page.screenshot({ path: '/downloads/shots/fin-earnings.png' });
  console.log('errors:', errs.length, errs.slice(0, 5).join(' | '));
  await browser.close();
})();
