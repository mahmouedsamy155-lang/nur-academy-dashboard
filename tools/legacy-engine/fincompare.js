const fs = require('fs');
const { build } = require('/tmp/oracle.js');

/* بيانات اختبار مالية: أكاديمية واحدة، معلم، طالبين، حصص بحضور، اشتراك، اتفاق أجر، دفعات، تعديل */
const data = {
  settings: { currency: 'EGP', compactMode: false },
  academies: [{ id: 'ac1', name: 'أكاديمية الاختبار' }],
  teachers: [{ id: 't1', name: 'معلم أ', academyId: 'ac1' }],
  students: [
    { id: 's1', name: 'طالب أ', academyId: 'ac1', teacherId: 't1', lessonsPerMonth: 8 },
    { id: 's2', name: 'طالب ب', academyId: 'ac1', teacherId: 't1', lessonsPerMonth: 8 }
  ],
  links: [{ id: 'l1', academyId: 'ac1', teacherId: 't1', studentId: 's1' }],
  prices: [{ id: 'p1', academyId: 'ac1', lessons: 8, amount: 800 }],
  subscriptions: [
    { id: 'sub1', studentId: 's1', academyId: 'ac1', teacherId: 't1', kind: 'package', lessons: 8, amount: 800, startDate: '2026-11-01', payDate: '', paid: 300, financeManaged: true, cycleNumber: 1, confirmed: true }
  ],
  salaryRecords: [
    { id: 'sal1', teacherId: 't1', studentId: 's1', academyId: 'ac1', lessons: 8, perLessonRate: 50, startDate: '2026-11-01', financeAgreement: true }
  ],
  lessons: [
    { id: 'L1', seriesId: 'L1', studentId: 's1', teacherId: 't1', academyId: 'ac1', date: '2026-11-02', time: '10:00', attendance: 'present' },
    { id: 'L2', seriesId: 'L1', studentId: 's1', teacherId: 't1', academyId: 'ac1', date: '2026-11-02', time: '10:00', attendanceMap: { '2026-11-03': 'present', '2026-11-04': 'absent_paid' }, occurrenceRecords: { '2026-11-03': { subscriptionId: 'sub1', number: 2 }, '2026-11-04': { subscriptionId: 'sub1', number: 3 } } },
    { id: 'L3', seriesId: 'L3', studentId: 's2', teacherId: 't1', academyId: 'ac1', date: '2026-11-05', time: '12:00', attendance: 'absent' }
  ],
  finance: {
    charges: [
      { id: 'L1|s1|2026-11-02|t1|ac1', occurrenceKey: 'L1|s1|2026-11-02', lessonId: 'L1', date: '2026-11-02', studentId: 's1', teacherId: 't1', academyId: 'ac1', subscriptionId: 'sub1', salaryRecordId: 'sal1', amount: 50, active: true, createdAt: '2026-11-02T10:00:00Z' },
      { id: 'L1|s1|2026-11-03|t1|ac1', occurrenceKey: 'L1|s1|2026-11-03', lessonId: 'L1', date: '2026-11-03', studentId: 's1', teacherId: 't1', academyId: 'ac1', subscriptionId: 'sub1', salaryRecordId: 'sal1', amount: 50, active: true, createdAt: '2026-11-03T10:00:00Z' }
    ],
    payments: [
      { id: 'pay1', target: 'subscription', recordId: 'sub1', amount: 300, date: '2026-11-01', method: 'كاش', actor: 'مستخدم', createdAt: '2026-11-01T09:00:00Z' }
    ],
    adjustments: [],
    audit: []
  },
  tasks: [], activity: [], followUps: [], docs: {}, messages: []
};

const o = build();
const K = o.lc.O(data, {});
console.log('ORACLE totals:', JSON.stringify(K.totals));
console.log('ORACLE subs:', K.subs.map(s => s.record.id + ' paid=' + s.paid + ' due=' + s.due + ' status=' + s.status + ' executed=' + s.executed).join(' | '));
console.log('ORACLE salaries:', K.salaries.map(s => s.record.id + ' total=' + s.total + ' paid=' + s.paid + ' due=' + s.due + ' status=' + s.status).join(' | '));
console.log('ORACLE occ:', K.occurrences.length, K.occurrences.map(x => x.date + ':' + (x.attendance || '-') + ':' + x.earning + '/' + x.teacherEarned).join(' | '));

/* نفس البيانات على النسخة اللي هتتشحن */
const sandbox = { window: {}, document: { querySelector: () => null, querySelectorAll: () => [] }, console };
const vm = require('vm');
const src = fs.readFileSync('/tmp/patchtest/modules/enhance/finance-engine.js', 'utf8');
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
const E = sandbox.window.NurFinanceEngine;
console.log('ENGINE loaded:', !!E, typeof E.compute);
const K2 = E.compute(JSON.parse(JSON.stringify(data)), {});
console.log('ENGINE totals:', JSON.stringify(K2.totals));
console.log('ENGINE subs:', K2.subs.map(s => s.record.id + ' paid=' + s.paid + ' due=' + s.due + ' status=' + s.status + ' executed=' + s.executed).join(' | '));
console.log('ENGINE salaries:', K2.salaries.map(s => s.record.id + ' total=' + s.total + ' paid=' + s.paid + ' due=' + s.due + ' status=' + s.status).join(' | '));
console.log('ENGINE occ:', K2.occurrences.length, K2.occurrences.map(x => x.date + ':' + (x.attendance || '-') + ':' + x.earning + '/' + x.teacherEarned).join(' | '));

const same = JSON.stringify(K.totals) === JSON.stringify(K2.totals);
console.log('MATCH totals:', same);
fs.writeFileSync('/tmp/fin-fixture.json', JSON.stringify({ data }, null, 1));
