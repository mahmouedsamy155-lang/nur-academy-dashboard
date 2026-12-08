# MAPPING-FIX — إصلاح mapping الاستيراد (handoff)

حالة: **التنفيذ الأساسي اتعمل في v670 (6c11e4b) واتقاس على اللايف.**
اتنفذ: أزواج الأهل · `start_date` · `lessons_per_month` · `total_lessons` · `start_time` من `endTime − duration` · `duration_min` · السعر من `teacherRate` · توحيد الحالة للعربي وكتابة `active` صريح.
مقاس على اللايف v670: أعمدة الأهل مليانة · «عدد الحصص» ٤/٨ · «تاريخ البداية» ظاهر · «الحالة» نشط · الحصص `١٦:٠٠ · ٦٠ د` و٠ `undefined` · الرئيسية ٢ نشط / ٠ متوقف للطلاب والمعلمين · تاب المعلمون ٠ سبينر.
**لسه مفتوح:** السعر في الحصص (ملف الاختبار مفيهوش سعر) · سبينر المعلمين و«لا توجد بيانات بعد» في الطلاب لم يتكرروا — محتاجين ملف محمود الحقيقي · مفتاح حالة المعلم لو ملفه مختلف.
كل الأرقام تحت مقاسة باستيراد ملف بشكل القديم بالحرف على `https://mahmouedsamy155-lang.github.io/nur-academy-dashboard/` (٠ أخطاء كونسول).

## ١) مكان التنفيذ

موديول واحد: `modules/enhance/key-alias.js` (مسجّل في `index.html`، وبيعمل wrap لـ`IDBObjectStore.put/add` + backfill مرة واحدة).
الـMAP الحالي فيه camel→snake. المطلوب: توسيعه + إضافة اشتقاقات.

## ٢) aliases في الاتجاهين (هي سبب أعمدة الأهل الفاضية)

كود التطبيق عند القراءة بيعمل:
`guardian_name: s.father` · `guardian_phone: s.fatherPhone` · `mother_name: s.mother` · `mother_phone: s.motherPhone`.
الصفوف المخزّنة فيها الاتجاه التاني، فالنتيجة «—» في ٤ أعمدة.

| camel (ملف القديم) | snake (التطبيق) |
| --- | --- |
| `father` | `guardian_name` |
| `fatherPhone` | `guardian_phone` |
| `mother` | `mother_name` |
| `motherPhone` | `mother_phone` |
| `startDate` | `start_date` |
| `lessonsPerMonth` | `lessons_per_month` |
| `perLessonRate` | `per_lesson_rate` (موجود) |
| `fromDate` / `toDate` | `from_date` / `to_date` (موجود) |

قاعدة التنفيذ: `fill()` بيضيف الناقص بس، ممنوع يحذف أو يستبدل قيمة موجودة. لازم يبقى في الاتجاهين عشان أي مسار كتابة (استيراد / إنشاء من الفورم / backfill).

## ٣) الحصص: الوقت والمدة والسعر

- التطبيق بيقرا: `student_id` · `teacher_id` · `date` · **`start_time`** · **`duration_min`** · `attendance` · `status` · `price`.
- القديم بيخزّن: `date` · **`endTime`** · **`duration`** · `repeat` · `weekdays[]` · `until` · `exceptions[]` · `seriesId` · `attendanceMap{}` · `price` / `teacherRate` · `priceMap` · `occurrenceRecords`.
- **مفيش `start_time` في داتا القديم خالص** → «الوقت» بيطلع فاضي/`undefined`.
- الاشتقاق المطلوب عند الحفظ: `start_time = endTime − duration` (وإن مفيش `endTime`، جرّب `time` أو `start`)، و`duration_min = duration`، و`price` من `price` وإلا `teacherRate`.
- `student_id` / `teacher_id` بيشتغلوا صح عندي (الأسماء بتترسم: «طالب تجربة · معلم اتفاق»)، فمشكلة محمود فيهم مش مؤكدة — تتأكد على ملفه.

## ٤) مسار الـ`undefined` الخام

تاب الحصص بيطبع `t.start_time` خام في خلية الجدول من غير fallback، فلو المفتاح مش موجود بيظهر `undefined` بدل «—».
القاعدة المطلوبة: **ممنوع أي `undefined` للمستخدم** — أي حقل فاضي يطلع `—`. التنفيذ: إما fallback في renderer (موديول `lessons-table.js` الموجود)، أو ضمان إن الاشتقاق في (٣) بيملأ الحقل دائمًا.

## ٥) الحالة (نشط/متوقف)

- كلمة `isActive` **مش موجودة ولا مرة** في بندل التطبيق؛ القديم بيستخدم `status: "active"`.
- مقاس: الطلاب `النشطون ٢ · المتوقفون ٠` ✅ (بيقرا حالة الطالب صح) — **المعلمون `النشطون ٠ · المتوقفون ٢`** ❌.
- المطلوب: تحديد مفتاح حالة المعلم في كود القديم مقابل التطبيق وإضافة الـalias. لو ملف محمود طلع كل الطلاب «متوقف» كمان، يبقى حالة الطالب في ملفه بمفتاح تالت — يتأكد على ملفه.

## ٦) مشاكل اتشخصت بس **لم تتكرر** على داتا اختبار بشكل القديم (محتاجة ملف محمود)

- تاب «المعلمون» سبينر: عندي بيرسم جدولين و٤ صفوف و٠ سبينر.
- تاب «الطلاب» «لا توجد بيانات بعد» بعد فلتر «كل الفترة»: عندي الجدول مليان. النظرية: الفلتر بيصفّي على مفتاح تاريخ مش موجود → صفر صفوف (نفس جذر `start_date`).
- «عدد الحصص = ٠» في جدول الطلاب مع `lessonsPerMonth: 8` → alias `lessons_per_month`.
- «تاريخ البداية = —» مع `startDate` موجود → alias `start_date`.
- «الحالة» بتطلع `active` بالإنجليزي بدل «نشط» → تنسيق عرض، مش mapping.

## ٧) قواعد ثابتة قبل أي «اتصلح»

1. اختبار على **ملف محمود الحقيقي** لما يوصل، مش على synthetic بس.
2. فريم لكل تاب (الحصص · الطلاب · المعلمون) على اللايف، وصفر `undefined`، وصفر «لا توجد بيانات بعد» مع بيانات موجودة.
3. أي تعديل: `data-build` جديد + `?b=<build>` في `index.html` + اسم كاش جديد في `sw.js`.
4. قبل أي push: اختبار الراوت (`same:true`) واختبار الـreload (`rows13:3`, `errs:0`).
