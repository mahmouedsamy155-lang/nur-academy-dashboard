import{r as m,u as Ma,L as ae,c as qa,R as Ta,d as ee,N as We,H as za}from"./app-router.js";import{r as Pa}from"./app-react.js";import{C as da,T as ua,L as Ea,X as ma,H as Da,G as we,B as ha,a as xa,W as Ra,b as Ia,S as Oa,P as La,c as Fa,d as Ba,F as $a,N as Ua,e as Ha,f as Qa,g as Wa,h as Va,M as Ya,V as pa,A as Ja,U as De,i as Ve,j as ie,k as Re,l as le,D as _e,m as Ga,n as Ka,o as Xa,p as Za,q as Ie,r as ga,s as et,t as fa,u as at,v as Ye,w as Je,x as tt,R as ja,y as nt,z as st,I as rt,E as it}from"./app-icons.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const c of document.querySelectorAll('link[rel="modulepreload"]'))o(c);new MutationObserver(c=>{for(const n of c)if(n.type==="childList")for(const h of n.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&o(h)}).observe(document,{childList:!0,subtree:!0});function s(c){const n={};return c.integrity&&(n.integrity=c.integrity),c.referrerPolicy&&(n.referrerPolicy=c.referrerPolicy),c.crossOrigin==="use-credentials"?n.credentials="include":c.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function o(c){if(c.ep)return;c.ep=!0;const n=s(c);fetch(c.href,n)}})();var Me={exports:{}},he={};/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Ge;function lt(){if(Ge)return he;Ge=1;var a=Symbol.for("react.transitional.element"),t=Symbol.for("react.fragment");function s(o,c,n){var h=null;if(n!==void 0&&(h=""+n),c.key!==void 0&&(h=""+c.key),"key"in c){n={};for(var l in c)l!=="key"&&(n[l]=c[l])}else n=c;return c=n.ref,{$$typeof:a,type:o,key:h,ref:c!==void 0?c:null,props:n}}return he.Fragment=t,he.jsx=s,he.jsxs=s,he}var Ke;function ct(){return Ke||(Ke=1,Me.exports=lt()),Me.exports}var e=ct(),ot=Pa();const dt="nur-dash",ut=1,ce="rows",ge="meta";let ye=null;function me(){return ye||(ye=new Promise((a,t)=>{const s=indexedDB.open(dt,ut);s.onupgradeneeded=()=>{const o=s.result;o.objectStoreNames.contains(ce)||o.createObjectStore(ce,{keyPath:"key"}).createIndex("table","table",{unique:!1}),o.objectStoreNames.contains(ge)||o.createObjectStore(ge,{keyPath:"key"})},s.onsuccess=()=>a(s.result),s.onerror=()=>t(s.error)}),ye)}function ne(a,t,s){return a.transaction(t,s).objectStore(t)}function se(a){return new Promise((t,s)=>{a.onsuccess=()=>t(a.result),a.onerror=()=>s(a.error)})}async function ya(a){const t=await me(),s=ne(t,ce,"readonly").index("table");return(await se(s.getAll(a))).map(c=>({...c.value??{}}))}async function Oe(a,t){var l;const s=await me(),o=new Date().toISOString(),c=t.id||crypto.randomUUID(),n=await se(ne(s,ce,"readonly").get(`${a}:${c}`)),h={...n?n.value:{},...t,id:c,created_at:((l=n==null?void 0:n.value)==null?void 0:l.created_at)||o,updated_at:o};return await se(ne(s,ce,"readwrite").put({key:`${a}:${c}`,table:a,value:h})),h}async function mt(a,t){const s=[];for(const o of t)s.push(await Oe(a,o));return s}async function ht(a,t){const s=await me();await se(ne(s,ce,"readwrite").delete(`${a}:${t}`))}async function Le(a){const t=await me(),s=await se(ne(t,ge,"readonly").get(a));return s?s.value:null}async function va(a,t){const s=await me();await se(ne(s,ge,"readwrite").put({key:a,value:t}))}async function xt(a){const t={};for(const s of a)t[s]=await ya(s);return{version:1,created_at:new Date().toISOString(),org:await Le("org"),data:t}}function pt(a){for(const t of[a==null?void 0:a.data,a==null?void 0:a.tables,a]){if(!t||typeof t!="object"||Array.isArray(t))continue;if(Object.keys(t).filter(o=>Array.isArray(t[o])).length)return t}return{}}async function gt(a){const t=pt(a);let s=0;for(const c of Object.keys(t)){const n=t[c];if(Array.isArray(n))for(const h of n){if(!h||typeof h!="object")continue;const l={...h};delete l.org_id,delete l.owner_id,l.id||(l.id=crypto.randomUUID()),await Oe(c,l),s++}}const o=(a==null?void 0:a.org)||(a==null?void 0:a.org_identity)||(a==null?void 0:a.organization);if(o&&typeof o=="object"){const c=await Le("org")||{};await va("org",{...c,...o,id:"local"})}return s}async function ft(){const a=await me();await se(ne(a,ce,"readwrite").clear()),await se(ne(a,ge,"readwrite").delete("org"))}const Xe="dh_token",jt=["academies","teachers","students","lessons","salaries","subscriptions","tasks","certificates","progress","tasmi","reminders"],yt={id:"local",name:"أكاديمية نور الدين",logo_url:null,primary_color:"#B78A2E",accent_color:"#C9A227",phone:null,email:null,address:null};function qe(a){a?localStorage.setItem(Xe,a):localStorage.removeItem(Xe)}const ve={id:"local",email:"",name:"مسؤول الدار"},xe={register:async()=>({token:"local",user:ve,org:await xe.getOrg()}),login:async()=>({token:"local",user:ve,org:await xe.getOrg()}),me:async()=>({user:ve,org:await xe.getOrg()}),logout:async()=>({ok:!0}),updateProfile:async a=>({user:{...ve,...a}}),changePassword:async()=>({ok:!0}),getOrg:async()=>{const a=await Le("org");return{...yt,...a||{}}},saveOrg:async a=>{const s={...await xe.getOrg(),...a,id:"local"};return await va("org",s),s},list:a=>ya(a),save:(a,t)=>Oe(a,t),saveMany:(a,t)=>mt(a,t),remove:async(a,t)=>(await ht(a,t),{ok:!0}),backup:()=>xt(jt),restore:async a=>({ok:!0,imported:await gt(a)}),clearAll:()=>ft()},J=xe;function W(...a){return a.filter(Boolean).join(" ")}function _({variant:a="primary",size:t="md",loading:s,className:o,children:c,disabled:n,...h}){const l={primary:"bg-primary text-primary-foreground hover:opacity-90",outline:"border border-border bg-card text-foreground hover:bg-muted",ghost:"text-foreground hover:bg-muted",destructive:"bg-destructive text-destructive-foreground hover:opacity-90",gold:"bg-gold text-gold-foreground hover:opacity-90"},r={sm:"h-8 px-3 text-xs",md:"h-10 px-4 text-sm",icon:"size-9"};return e.jsxs("button",{className:W("inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50",l[a],r[t],o),disabled:n||s,...h,children:[s&&e.jsx(Ea,{className:"size-4 animate-spin"}),c]})}function M({className:a,children:t}){return e.jsx("div",{className:W("rounded-xl border border-border bg-card card-shadow",a),children:t})}function P({className:a,children:t}){return e.jsx("div",{className:W("p-4 pb-2",a),children:t})}function E({className:a,children:t}){return e.jsx("h3",{className:W("text-base font-bold",a),children:t})}function q({className:a,children:t}){return e.jsx("div",{className:W("p-4 pt-2",a),children:t})}function w({label:a,children:t,className:s,hint:o}){return e.jsxs("div",{className:W("space-y-1",s),children:[a&&e.jsx("label",{className:"block text-xs font-medium text-muted-foreground",children:a}),t,o&&e.jsx("p",{className:"text-[11px] text-muted-foreground",children:o})]})}const Fe="h-10 rounded-lg border border-input bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40";function C({className:a,...t}){return e.jsx("input",{...t,className:W(Fe,a??"w-full")})}function Be(a){return e.jsx("textarea",{...a,className:W(Fe,"h-auto min-h-20 py-2 leading-relaxed",a.className??"w-full")})}function L({value:a,onValueChange:t,children:s,className:o}){return e.jsx("select",{value:a,onChange:c=>t(c.target.value),className:W(Fe,"cursor-pointer pe-2",o??"w-full"),children:s})}function Q({children:a,tone:t="muted",className:s}){const o={muted:"bg-muted text-muted-foreground",primary:"bg-primary/10 text-primary",gold:"bg-gold-soft text-gold-foreground",ok:"bg-success/15 text-success",danger:"bg-destructive/10 text-destructive",warn:"bg-warning/20 text-foreground"};return e.jsx("span",{className:W("inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium",o[t],s),children:a})}function Se({open:a,onOpenChange:t,title:s,children:o,wide:c}){return m.useEffect(()=>{if(!a)return;const n=h=>h.key==="Escape"&&t(!1);return document.addEventListener("keydown",n),document.body.style.overflow="hidden",()=>{document.removeEventListener("keydown",n),document.body.style.overflow=""}},[a,t]),a?e.jsxs("div",{className:"fixed inset-0 z-50 flex items-center justify-center p-4",children:[e.jsx("div",{className:"absolute inset-0 bg-black/50",onClick:()=>t(!1)}),e.jsxs("div",{className:W("relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-xl border border-border bg-card p-5 shadow-xl",c?"max-w-3xl":"max-w-lg"),children:[e.jsxs("div",{className:"mb-4 flex items-center justify-between",children:[e.jsx("h2",{className:"text-lg font-bold",children:s}),e.jsx("button",{onClick:()=>t(!1),className:"grid size-8 place-items-center rounded-md hover:bg-muted","aria-label":"close",children:e.jsx(ma,{className:"size-4"})})]}),o]})]}):null}function F({children:a}){return e.jsxs("div",{className:"grid place-items-center gap-2 rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground",children:[e.jsx("div",{className:"grid size-12 place-items-center rounded-full bg-muted",children:e.jsx(ua,{className:"size-5 text-muted-foreground"})}),a]})}const ba=m.createContext(null);function vt({children:a}){const[t,s]=m.useState([]),o=m.useCallback((c,n)=>{const h=Date.now()+Math.random();s(l=>[...l,{id:h,kind:c,text:n}]),setTimeout(()=>s(l=>l.filter(r=>r.id!==h)),3500)},[]);return e.jsxs(ba.Provider,{value:{push:o},children:[a,e.jsx("div",{className:"fixed bottom-20 start-1/2 z-[100] flex -translate-x-1/2 flex-col gap-2 lg:bottom-6",children:t.map(c=>e.jsxs("div",{className:W("flex items-center gap-2 rounded-lg px-4 py-2 text-sm shadow-lg",c.kind==="success"?"bg-primary text-primary-foreground":"bg-destructive text-destructive-foreground"),children:[c.kind==="success"?e.jsx(da,{className:"size-4"}):e.jsx(ua,{className:"size-4"}),c.text]},c.id))})]})}function Z(){const a=m.useContext(ba);if(!a)throw new Error("useToast outside provider");return{success:t=>a.push("success",t),error:t=>a.push("error",t)}}const bt="./icon.svg",Ze=[{to:"/home",label:"الرئيسية",icon:Da},{to:"/academy",label:"نور الدين",icon:we},{to:"/academies",label:"أكاديميات",icon:ha},{to:"/calendar",label:"التقويم",icon:xa},{to:"/salaries",label:"الرواتب",icon:Ra}];function Nt({children:a}){const{pathname:t}=Ma(),s=o=>t===o||t.startsWith(o+"/");return e.jsxs("div",{className:"flex min-h-screen bg-background text-foreground",children:[e.jsxs("aside",{className:"sidebar-surface sticky top-0 hidden h-screen w-64 shrink-0 flex-col lg:flex",children:[e.jsxs(ae,{to:"/home",className:"flex items-center gap-3 px-4 py-5",children:[e.jsx("img",{src:bt,alt:"logo",className:"size-11 rounded-full ring-2 ring-gold/40"}),e.jsxs("div",{children:[e.jsx("div",{className:"font-display text-base font-bold text-sidebar-foreground",children:"نور الدين"}),e.jsx("div",{className:"text-[11px] text-sidebar-foreground/60",children:"إدارة الحصص والأكاديميات"})]})]}),e.jsxs("nav",{className:"flex-1 space-y-1 overflow-y-auto p-3",children:[Ze.map(({to:o,label:c,icon:n})=>e.jsxs(ae,{to:o,className:W("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",s(o)?"bg-sidebar-primary/15 font-semibold text-sidebar-primary ring-1 ring-sidebar-primary/40":"text-sidebar-foreground/80 hover:bg-sidebar-accent"),children:[e.jsx(n,{className:"size-4"}),c]},o)),e.jsxs(ae,{to:"/home",className:"mt-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent",children:[e.jsx(Ia,{className:"size-4"}),"منوعات"]})]}),e.jsxs("div",{className:"border-t border-sidebar-border p-3",children:[e.jsxs(ae,{to:"/settings",className:"flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent",children:[e.jsx(Oa,{className:"size-4"}),"الإعدادات"]}),e.jsx("div",{className:"px-2 pt-2 text-[11px] leading-relaxed text-sidebar-foreground/60",children:"نسخة محلية - البيانات على هذا الجهاز فقط"})]})]}),e.jsx("div",{className:"flex min-w-0 flex-1 flex-col pb-16 lg:pb-0",children:e.jsx("main",{className:"mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-5 sm:py-6",children:a})}),e.jsx("nav",{className:"fixed inset-x-0 bottom-0 z-40 border-t border-sidebar-border bg-sidebar/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden",children:e.jsx("div",{className:"grid grid-cols-5",children:Ze.map(({to:o,label:c,icon:n})=>e.jsxs(ae,{to:o,className:W("flex flex-col items-center gap-1 py-2 text-[10px]",s(o)?"font-semibold text-sidebar-primary":"text-sidebar-foreground/70"),children:[e.jsx(n,{className:"size-5"}),c]},o))})})]})}function oe({title:a,subtitle:t,action:s}){return e.jsxs("div",{className:"mb-5 flex flex-wrap items-start justify-between gap-3",children:[e.jsxs("div",{children:[e.jsx("h1",{className:"page-title text-[26px] font-bold leading-tight",children:a}),t&&e.jsx("p",{className:"mt-1 text-xs text-muted-foreground",children:t})]}),s&&e.jsx("div",{className:"flex flex-wrap items-center gap-2",children:s})]})}const Na=m.createContext(null);function wt({children:a}){const[t,s]=m.useState({id:"local",email:"",name:"مسؤول الدار"}),[o,c]=m.useState(null),[n,h]=m.useState(!0);m.useEffect(()=>{(async()=>{{try{const f=await J.me();s(f.user),c(f.org)}finally{h(!1)}return}})()},[]);const l=m.useCallback(async(f,g)=>{const d=await J.login({email:f,password:g});qe(d.token),s(d.user),c(d.org)},[]),r=m.useCallback(async f=>{const g=await J.register(f);qe(g.token),s(g.user),c(g.org)},[]),p=m.useCallback(async()=>{try{await J.logout()}catch{}qe(null),s(null),c(null)},[]),v=m.useMemo(()=>({user:t,org:o,loading:n,login:l,register:r,logout:p,setOrg:c,setUser:s}),[t,o,n,l,r,p]);return e.jsx(Na.Provider,{value:v,children:a})}function wa(){const a=m.useContext(Na);if(!a)throw new Error("useAuth outside provider");return a}const Te={academies:[],teachers:[],students:[],lessons:[],salaries:[],subscriptions:[],tasks:[],certificates:[],progress:[],tasmi:[],reminders:[]},Sa=m.createContext(null);function St({children:a}){const{user:t}=wa(),[s,o]=m.useState(Te),[c,n]=m.useState(!0),h=m.useCallback(async()=>{const f=Object.keys(Te),g=await Promise.all(f.map(i=>J.list(i))),d={};f.forEach((i,u)=>d[i]=g[u]),o(d)},[]);m.useEffect(()=>{if(!t){o(Te),n(!1);return}n(!0),h().finally(()=>n(!1))},[t,h]);const l=m.useCallback(async(f,g)=>{const d=await J.save(f,g);return o(i=>{const u=i[f],S=u.some(x=>x.id===d.id);return{...i,[f]:S?u.map(x=>x.id===d.id?d:x):[...u,d]}}),d},[]),r=m.useCallback(async(f,g)=>{const d=await J.saveMany(f,g);return o(i=>{const u=i[f],S=new Map(u.map(x=>[x.id,x]));for(const x of d)S.set(x.id,x);return{...i,[f]:Array.from(S.values())}}),d},[]),p=m.useCallback(async(f,g)=>{await J.remove(f,g),o(d=>({...d,[f]:d[f].filter(i=>i.id!==g)}))},[]),v=m.useMemo(()=>({data:s,loading:c,reload:h,save:l,saveMany:r,remove:p}),[s,c,h,l,r,p]);return e.jsx(Sa.Provider,{value:v,children:a})}function G(){const a=m.useContext(Sa);if(!a)throw new Error("useData outside provider");return a}const _a={appName:"دار حفص",appTagline:"لتعليم القرآن الكريم وعلومه",dashboard:"الرئيسية",students:"الطلاب",teachers:"المعلمين",classes:"الفصول",attendance:"الحضور والغياب",finance:"المصروفات والاشتراكات",financeShort:"المالية",misc:"منوعات",tableTennis:"تنس طاولة",assistantStaff:"كادر المساعد",certificates:"شهادات التقدير",awards:"أفضل الطلاب",reports:"التقارير",settings:"الإعدادات",signIn:"تسجيل الدخول",signUp:"إنشاء حساب",signOut:"تسجيل الخروج",email:"البريد الإلكتروني",password:"كلمة المرور",save:"حفظ",cancel:"إلغاء",edit:"تعديل",delete:"حذف",add:"إضافة",search:"بحث",all:"الكل",none:"لا يوجد",name:"الاسم",close:"إغلاق",className:"اسم الفصل",age:"السن",grade:"الصف الدراسي",phone:"رقم الهاتف",fatherName:"اسم الأب",fatherPhone:"رقم تليفون الأب",motherName:"اسم الأم",motherPhone:"رقم تليفون الأم",joinDate:"تاريخ الالتحاق",teacher:"المعلم المسؤول",memorized:"ما تم حفظه من القرآن",notes:"ملاحظات",session:"الحصة",allowOverpay:"السماح بالزيادة عن المستحق",adjustment:"تعديل مدفوع",overpaid:"زيادة",overpayBlocked:"المبلغ يتجاوز المستحق، فعّل «السماح بالزيادة» أو أدخل مبلغًا أقل",sessionExample:"مثال: الحصة الأولى",photo:"الصورة",student:"الطالب",class:"الفصل",date:"التاريخ",present:"حاضر",absent:"غائب",late:"حاضر متأخر",excused:"غائب بعذر",unmarked:"لم يتم تحديد الحالة",status:"الحالة",total:"الإجمالي",totalStudents:"إجمالي الطلاب",totalTeachers:"إجمالي المعلمين",paidStudents:"طلاب دفعوا الاشتراك",unpaidStudents:"طلاب لم يدفعوا",attendanceSummary:"ملخص الحضور",subscription:"الاشتراك",amount:"المبلغ",paid:"المدفوع",remaining:"المتبقي",required:"المطلوب",method:"طريقة الدفع",paymentsLog:"سجل المدفوعات",addPayment:"إضافة دفعة",applyToAll:"تطبيق على جميع الطلاب",classTotals:"إجماليات الفصل",startDate:"تاريخ البداية",endDate:"تاريخ الانتهاء",period:"الفترة",from:"من",to:"إلى",month:"الشهر",year:"السنة",category:"القسم",categories:"الأقسام",rank:"الترتيب",first:"الأول",second:"الثاني",third:"الثالث",appearance:"المظهر",light:"الوضع النهاري",dark:"الوضع الليلي",system:"تلقائي حسب الجهاز",language:"اللغة",timeFormat:"تنسيق الوقت",h12:"12 ساعة",h24:"24 ساعة",dataAccount:"البيانات والحساب",downloadBackup:"تنزيل بيانات الحساب",uploadBackup:"رفع بيانات الحساب",identity:"الهوية",studentsCount:"عدد الطلاب",noStudents:"لا يوجد طلاب في هذا الفصل بعد — أضف طلابًا من بطاقة الفصل.",studentProfile:"ملف الطالب",attendanceRecord:"ملف الحضور",createCertificate:"إنشاء شهادة",template:"القالب",reason:"سبب التكريم",text:"النص",preview:"معاينة",print:"طباعة",font:"الخط",fontSize:"حجم الخط",color:"اللون",align:"المحاذاة",saved:"تم الحفظ",deleted:"تم الحذف",confirmDelete:"هل أنت متأكد من الحذف؟",noData:"لا توجد بيانات بعد",mostPresent:"الأكثر حضورًا",leastPresent:"الأقل حضورًا",generate:"عرض",export:"تصدير",markAll:"تعليم الكل حاضر",paymentStatus:"حالة الدفع",bestStudents:"أفضل الطلاب",addCategory:"إضافة قسم",selectPeriod:"تحديد الفترة",results:"النتائج",back:"رجوع",profile:"بيانات الحساب",subscriptions:"الاشتراكات",expenses:"مصروفات الدار",teacherProfile:"ملف المعلم",classProfile:"صفحة الفصل",saveAttendance:"حفظ الحضور",attendanceRate:"نسبة الحضور",revenue:"الإيرادات",netIncome:"صافي الدخل",itemTitle:"البند",description:"الوصف",members:"طلاب الفصل",monthlySubscription:"الاشتراك الشهري",transferStudent:"نقل الطالب",transferTo:"نقل إلى فصل",transferred:"تم النقل",addStudents:"إضافة طلاب",editClass:"تعديل الفصل",deleteClass:"حذف الفصل",classReports:"تقارير الطلاب",availableStudents:"الطلاب المتاحون",alreadyInClass:"مسجل في فصل آخر",otherDebts:"مبالغ أخرى / مديونيات",debtItem:"اسم البند",dueDate:"التاريخ",expenseCategory:"التصنيف",fullyPaid:"مدفوع",partlyPaid:"متبقي",notPaid:"غير مدفوع",monthlySubs:"اشتراكات الشهر",quickData:"بيانات سريعة",importData:"استيراد البيانات",exportData:"تصدير البيانات",switchAccount:"تبديل الحساب",attendanceToday:"الحضور اليوم",paidThisMonth:"دفعوا الاشتراك",unpaidThisMonth:"لم يدفعوا",achievement:"الإنجاز",certNumber:"رقم الشهادة",supervisor:"المشرف",orgIdentity:"هوية الجهة",orgName:"اسم الجهة",website:"الموقع الإلكتروني",address:"العنوان",primaryColor:"اللون الأساسي",accentColor:"اللون الذهبي",certPrefix:"بادئة رقم الشهادة",certNextNumber:"رقم البداية",certNumbering:"تفعيل الترقيم التلقائي",uploadImage:"رفع صورة",removePhoto:"حذف الصورة",paidAmount:"المدفوع",issue:"إصدار الشهادة",exams:"الاختبارات",exam:"اختبار",examName:"اسم الاختبار",examType:"نوع الاختبار",examDate:"تاريخ الاختبار",maxScore:"الدرجة الكبرى",score:"الدرجة",addExam:"إضافة اختبار",level:"المستوى",levelHigh:"المتفوقين",levelMid:"المتوسطين",levelLow:"الضعفاء",levelNone:"غير محدد",classDays:"أيام الفصل",startTime:"وقت البداية",endTime:"وقت النهاية",classTime:"موعد الفصل",noClass:"بدون فصل",quickStats:"البيانات السريعة",absentToday:"غياب اليوم",uploadData:"رفع البيانات إلى الحساب",downloadData:"تنزيل بيانات الحساب",lastSync:"آخر مزامنة",noData2:"لا توجد بيانات",active:"نشط",stopped:"موقوف",suspended:"موقوف",saveScores:"حفظ الدرجات",scoreOutOf:"الدرجة من",notScoredYet:"لم تُسجل الدرجة بعد",percentage:"النسبة المئوية",invalidScore:"أدخل درجة رقمًا صحيحًا بين 0 والدرجة النهائية",reportsFor:"تقرير",period_this_month:"هذا الشهر",totalPaid:"إجمالي المدفوع",totalRequired:"إجمالي المستحق",net:"الصافي",expensesTotal:"إجمالي المصروفات",backupNote:"ملف واحد يحتوي كل بياناتك، يمكنك حفظه على جهازك أو استعادته في أي وقت.",localNote:"كل البيانات محفوظة على هذا الجهاز فقط، بدون أي نسخة سحابية. نزّل نسخة احتياطية كل فترة، لأن مسح بيانات المتصفح يمسح كل شيء.",deleteAll:"حذف كل البيانات من هذا الجهاز",confirmDeleteAll:"سيتم حذف كل البيانات من هذا الجهاز نهائيًا. نزّل نسخة احتياطية أولًا. هل أنت متأكد؟",installApp:"تثبيت التطبيق على الجهاز",installHint:'من قائمة المتصفح اختار "إضافة إلى الشاشة الرئيسية" عشان يفتح زي التطبيق.',restoreWarning:"سيتم دمج البيانات الموجودة في الملف مع بيانات الحساب الحالية.",account:"الحساب",changePassword:"تغيير كلمة المرور",currentPassword:"كلمة المرور الحالية",newPassword:"كلمة المرور الجديدة",enterName:"أدخل الاسم",required2:"هذا الحقل مطلوب",confirm:"تأكيد",addStudent:"إضافة طالب",editStudent:"تعديل طالب",noResults:"لا توجد نتائج مطابقة",attendanceFor:"حضور يوم",markAllAbsent:"تعليم الكل غائب",studentsInClass:"طالب في الفصل",notInClass:"غير مسجل",certificatesList:"الشهادات الصادرة",printCertificate:"طباعة الشهادة",issueDate:"تاريخ الإصدار",certificateBody:"نص الشهادة",defaultText:"وذلك تقديرًا لجهده وتفوقه، نسأل الله له التوفيق والسداد.",awardsPeriod:"فترة التكريم",noAwards:"لا يوجد تكريم مسجل لهذا الشهر",topByAttendance:"الأكثر حضورًا",monthlyReport:"تقرير شهري",financeReport:"تقرير مالي",attendanceReport:"تقرير الحضور",view:"عرض",totalAttendance:"إجمالي أيام الحضور",totalAbsence:"إجمالي أيام الغياب",rate:"النسبة",noExam:"لا توجد اختبارات بعد",addFirstExam:"أضف اختبارًا أولًا ثم أدخل الدرجات",studentsOfTeacher:"الطلاب المرتبطون",noTeacher:"بدون معلم",filter:"تصفية",monthNames:["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"],dayNames:["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"]},_t={..._a,appName:"Dar Hafs",appTagline:"Qur'an teaching and sciences",dashboard:"Dashboard",students:"Students",teachers:"Teachers",classes:"Classes",attendance:"Attendance",finance:"Finance",financeShort:"Finance",misc:"Misc",tableTennis:"Table tennis",assistantStaff:"Assistant staff",certificates:"Certificates",awards:"Top students",reports:"Reports",settings:"Settings",signIn:"Sign in",signUp:"Sign up",signOut:"Sign out",email:"Email",password:"Password",save:"Save",cancel:"Cancel",edit:"Edit",delete:"Delete",add:"Add",search:"Search",all:"All",none:"None",name:"Name",close:"Close",className:"Class name",age:"Age",grade:"Grade",phone:"Phone",fatherName:"Father name",fatherPhone:"Father phone",motherName:"Mother name",motherPhone:"Mother phone",joinDate:"Join date",teacher:"Teacher",memorized:"Memorized Qur'an",notes:"Notes",session:"Session",allowOverpay:"Allow overpayment",adjustment:"Payment adjustment",overpaid:"Overpaid",overpayBlocked:'Amount exceeds what is due. Enable "Allow overpayment" or enter a smaller amount',sessionExample:"e.g. First session",student:"Student",class:"Class",date:"Date",present:"Present",absent:"Absent",late:"Late",excused:"Excused",status:"Status",total:"Total",paidStudents:"Paid students",unpaidStudents:"Unpaid students",attendanceSummary:"Attendance summary",subscription:"Subscription",amount:"Amount",paid:"Paid",remaining:"Remaining",required:"Required",method:"Method",paymentsLog:"Payments log",addPayment:"Add payment",applyToAll:"Apply to all students",startDate:"Start date",endDate:"End date",period:"Period",from:"From",to:"To",month:"Month",year:"Year",category:"Category",categories:"Categories",rank:"Rank",first:"First",second:"Second",third:"Third",appearance:"Appearance",light:"Light",dark:"Dark",system:"System",language:"Language",timeFormat:"Time format",h12:"12-hour",h24:"24-hour",dataAccount:"Data & account",downloadBackup:"Download backup",uploadBackup:"Restore backup",identity:"Identity",studentsCount:"students",studentProfile:"Student profile",attendanceRecord:"Attendance record",createCertificate:"Create certificate",reason:"Reason",text:"Text",preview:"Preview",print:"Print",saved:"Saved",deleted:"Deleted",confirmDelete:"Are you sure you want to delete?",noData:"No data yet",mostPresent:"Most present",leastPresent:"Least present",export:"Export",markAll:"Mark all present",paymentStatus:"Payment status",bestStudents:"Best students",addCategory:"Add category",results:"Results",back:"Back",profile:"Account",subscriptions:"Subscriptions",expenses:"Expenses",teacherProfile:"Teacher profile",classProfile:"Class page",saveAttendance:"Save attendance",attendanceRate:"Attendance rate",revenue:"Revenue",netIncome:"Net income",itemTitle:"Item",description:"Description",members:"Class students",monthlySubscription:"Monthly subscription",transferStudent:"Transfer student",transferTo:"Transfer to class",transferred:"Transferred",addStudents:"Add students",editClass:"Edit class",deleteClass:"Delete class",availableStudents:"Available students",otherDebts:"Other debts",debtItem:"Item",dueDate:"Due date",expenseCategory:"Category",fullyPaid:"Paid",partlyPaid:"Partial",notPaid:"Unpaid",monthlySubs:"Monthly subscriptions",quickData:"Quick data",importData:"Import",exportData:"Export",switchAccount:"Switch account",attendanceToday:"Attendance today",paidThisMonth:"Paid this month",unpaidThisMonth:"Unpaid this month",achievement:"Achievement",certNumber:"Certificate no.",supervisor:"Supervisor",orgIdentity:"Organization identity",orgName:"Organization name",website:"Website",address:"Address",primaryColor:"Primary color",accentColor:"Accent color",certPrefix:"Certificate prefix",certNextNumber:"Start number",certNumbering:"Auto numbering",uploadImage:"Upload image",paidAmount:"Paid",issue:"Issue certificate",exams:"Exams",exam:"Exam",examName:"Exam name",examType:"Exam type",examDate:"Exam date",maxScore:"Max score",score:"Score",addExam:"Add exam",level:"Level",levelHigh:"Advanced",levelMid:"Intermediate",levelLow:"Needs support",levelNone:"Not set",classDays:"Class days",startTime:"Start time",endTime:"End time",classTime:"Class time",noClass:"No class",quickStats:"Quick stats",absentToday:"Absent today",active:"Active",stopped:"Stopped",suspended:"Suspended",saveScores:"Save scores",scoreOutOf:"out of",percentage:"Percentage",invalidScore:"Enter a valid score between 0 and max",totalPaid:"Total paid",totalRequired:"Total required",net:"Net",expensesTotal:"Total expenses",backupNote:"One file with all your data. Keep it safe or restore it anytime.",localNote:"All data stays on this device only, with no cloud copy. Download a backup regularly: clearing browser data deletes everything.",deleteAll:"Delete all data on this device",confirmDeleteAll:"This deletes every record on this device permanently. Download a backup first. Continue?",installApp:"Install on this device",installHint:"Use the browser menu and choose Add to Home Screen to open it like an app.",account:"Account",changePassword:"Change password",currentPassword:"Current password",newPassword:"New password",enterName:"Enter name",confirm:"Confirm",addStudent:"Add student",editStudent:"Edit student",noResults:"No matching results",studentsInClass:"students in class",certificatesList:"Issued certificates",printCertificate:"Print certificate",issueDate:"Issue date",certificateBody:"Certificate body",awardsPeriod:"Award period",noAwards:"No awards this month",attendanceReport:"Attendance report",financeReport:"Finance report",monthlyReport:"Monthly report",view:"View",totalAttendance:"Present days",totalAbsence:"Absent days",rate:"Rate",studentsOfTeacher:"Students",noTeacher:"No teacher",filter:"Filter",monthNames:["January","February","March","April","May","June","July","August","September","October","November","December"],dayNames:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]},Ct={ar:_a,en:_t},Ca=m.createContext(null);function ea(a){const t=a==="dark"||a==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",t)}function kt({children:a}){const[t,s]=m.useState(()=>localStorage.getItem("dh_lang")||"ar"),[o,c]=m.useState(()=>localStorage.getItem("dh_theme")||"light"),[n,h]=m.useState(()=>localStorage.getItem("dh_time")||"12");m.useEffect(()=>{document.documentElement.lang=t,document.documentElement.dir=t==="ar"?"rtl":"ltr",localStorage.setItem("dh_lang",t)},[t]),m.useEffect(()=>{if(ea(o),localStorage.setItem("dh_theme",o),o!=="system")return;const r=window.matchMedia("(prefers-color-scheme: dark)"),p=()=>ea("system");return r.addEventListener("change",p),()=>r.removeEventListener("change",p)},[o]),m.useEffect(()=>{localStorage.setItem("dh_time",n)},[n]);const l=m.useMemo(()=>{const r=t==="ar"?"ar-EG-u-nu-latn":"en-GB",p=Ct[t];return{lang:t,dir:t==="ar"?"rtl":"ltr",t:v=>p[v]??String(v),setLang:s,theme:o,setTheme:c,timeFormat:n,setTimeFormat:h,formatDate:v=>v?new Date(v).toLocaleDateString(r,{year:"numeric",month:"short",day:"numeric"}):"—",formatTime:v=>v?new Date(v).toLocaleTimeString(r,{hour:"2-digit",minute:"2-digit",hour12:n==="12"}):"—",monthName:v=>p.monthNames[v-1]??String(v),dayName:v=>p.dayNames[v]??"",money:v=>new Intl.NumberFormat(r,{maximumFractionDigits:2}).format(Number(v)||0)}},[t,o,n]);return e.jsx(Ca.Provider,{value:l,children:a})}function K(){const a=m.useContext(Ca);if(!a)throw new Error("useSettings outside provider");return a}const ka=[{slug:"whiteboard",title:"السبورة",desc:"سبورة للشرح والكتابة",icon:La,ready:!0},{slug:"quran",title:"القرآن",desc:"المصحف بالرسم العثماني",icon:Fa,ready:!0},{slug:"book",title:"الكتاب",desc:"دروس الكتاب",icon:Ba,ready:!1},{slug:"follow-up",title:"تقرير المتابعة",desc:"تقرير أسبوعي للطالب",icon:$a,ready:!0},{slug:"follow-up-book",title:"كراسة المتابعة",desc:"كراسة متابعة الحفظ",icon:Ua,ready:!0},{slug:"tasks",title:"المهام",desc:"مهام اليوم والأقسام",icon:Ha,ready:!0},{slug:"games",title:"الألعاب",desc:"ألعاب تعليمية",icon:Qa,ready:!0},{slug:"tasmi",title:"التسميع",desc:"تسميع ومتابعة الحفظ",icon:Wa,ready:!0},{slug:"links",title:"الربط والتوقف والتذكير",desc:"روابط ومتابعات",icon:Va,ready:!0},{slug:"ayat-mp3",title:"الآيات MP3",desc:"تلاوات للآيات",icon:Ya,ready:!0},{slug:"video-maker",title:"إنشاء فيديو MP4",desc:"فيديو من صورة وصوت",icon:pa,ready:!0},{slug:"certificates",title:"شهادة التقدير",desc:"تصميم وطباعة الشهادات",icon:Ja,ready:!0}],At=()=>new Date().toISOString().slice(0,10);function Mt(){const{data:a}=G(),{money:t,formatDate:s}=K(),o=At(),c=a.students.filter(x=>x.active).length,n=a.students.length-c,h=a.teachers.filter(x=>x.active).length,l=a.academies.filter(x=>x.active).length,r=a.lessons.filter(x=>x.date===o).sort((x,N)=>x.start_time.localeCompare(N.start_time)),p=r.find(x=>x.status==="scheduled"),v=r.reduce((x,N)=>x+Number(N.price||0),0),g=a.lessons.filter(x=>{const N=new Date(x.date),k=new Date;return N.getMonth()===k.getMonth()&&N.getFullYear()===k.getFullYear()&&x.status==="done"}).reduce((x,N)=>x+Number(N.price||0),0),d=new Date(Date.now()-6*864e5).toISOString().slice(0,10),i=a.lessons.filter(x=>x.status==="done"&&x.date>=d).reduce((x,N)=>x+Number(N.price||0),0),u=x=>{var N;return((N=a.students.find(k=>k.id===x))==null?void 0:N.name)??"—"},S=x=>{var N;return((N=a.teachers.find(k=>k.id===x))==null?void 0:N.name)??"—"};return e.jsxs("div",{children:[e.jsx(oe,{title:"الرئيسية",subtitle:"أكاديمية نور الدين - تحفيظ القرآن الكريم والأحكام الشرعية"}),e.jsx("div",{className:"mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4",children:[{label:"الطلاب النشطون",value:c,hint:`متوقف: ${n}`,icon:De},{label:"المعلمون النشطون",value:h,hint:`الكل: ${a.teachers.length}`,icon:we},{label:"الأكاديميات",value:l,hint:`الكل: ${a.academies.length}`,icon:ha},{label:"حصص اليوم",value:r.length,hint:p?`أقرب حصة ${p.start_time}`:"لا حصص قادمة",icon:xa}].map(({label:x,value:N,hint:k,icon:y})=>e.jsx(M,{className:"card-shadow",children:e.jsxs(q,{className:"p-4",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs text-muted-foreground",children:x}),e.jsx(y,{className:"size-4 text-gold"})]}),e.jsx("div",{className:"mt-1 font-display text-2xl font-bold",children:N}),e.jsx("div",{className:"text-[11px] text-muted-foreground",children:k})]})},x))}),e.jsxs("div",{className:"mb-6 grid gap-3 sm:grid-cols-3",children:[e.jsx(M,{className:"card-shadow",children:e.jsxs(q,{className:"p-4",children:[e.jsx("div",{className:"text-xs text-muted-foreground",children:"الأرباح المتوقعة اليوم"}),e.jsx("div",{className:"font-display text-xl font-bold",children:t(v)}),e.jsx("div",{className:"text-[11px] text-muted-foreground",children:"توقع اليوم، وليس مبلغًا محصلًا"})]})}),e.jsx(M,{className:"card-shadow",children:e.jsxs(q,{className:"p-4",children:[e.jsx("div",{className:"text-xs text-muted-foreground",children:"أرباح الأسبوع"}),e.jsx("div",{className:"font-display text-xl font-bold",children:t(i)}),e.jsx("div",{className:"text-[11px] text-muted-foreground",children:"من الحصص المنفذة"})]})}),e.jsx(M,{className:"card-shadow",children:e.jsxs(q,{className:"p-4",children:[e.jsx("div",{className:"text-xs text-muted-foreground",children:"أرباح الشهر"}),e.jsx("div",{className:"font-display text-xl font-bold",children:t(g)}),e.jsx("div",{className:"text-[11px] text-muted-foreground",children:"من الحصص المنفذة"})]})})]}),e.jsxs(M,{className:"mb-6 card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"منوعات"})}),e.jsx(q,{children:e.jsx("div",{className:"grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4",children:ka.map(x=>e.jsxs(ae,{to:`/tools/${x.slug}`,className:"group flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-md",children:[e.jsx("span",{className:"grid size-10 shrink-0 place-items-center rounded-lg bg-gold/15 text-primary",children:e.jsx(x.icon,{className:"size-5"})}),e.jsxs("span",{className:"min-w-0",children:[e.jsx("span",{className:"block truncate text-sm font-medium",children:x.title}),e.jsx("span",{className:"block truncate text-[11px] text-muted-foreground",children:x.ready?x.desc:"قريبًا"})]})]},x.slug))})})]}),e.jsxs("div",{className:"grid gap-4 lg:grid-cols-2",children:[e.jsxs(M,{className:"card-shadow",children:[e.jsxs(P,{className:"flex flex-row items-center justify-between pb-3",children:[e.jsx(E,{children:"جدول اليوم"}),e.jsxs(ae,{to:"/calendar",className:"flex items-center gap-1 text-xs text-primary",children:["التقويم ",e.jsx(Ve,{className:"size-3"})]})]}),e.jsxs(q,{className:"space-y-2",children:[r.length===0&&e.jsx(F,{children:"لا توجد حصص اليوم"}),r.map(x=>e.jsxs("div",{className:"flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm",children:[e.jsxs("div",{className:"min-w-0",children:[e.jsx("div",{className:"truncate font-medium",children:u(x.student_id)}),e.jsxs("div",{className:"truncate text-[11px] text-muted-foreground",children:[S(x.teacher_id)," · ",x.duration_min," دقيقة"]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"text-xs text-muted-foreground",children:x.start_time}),e.jsx(Q,{tone:x.status==="done"?"ok":x.status==="cancelled"?"danger":"primary",children:x.status==="done"?"منفذة":x.status==="cancelled"?"ملغاة":"قادمة"})]})]},x.id))]})]}),e.jsxs(M,{className:"card-shadow",children:[e.jsxs(P,{className:"flex flex-row items-center justify-between pb-3",children:[e.jsx(E,{children:"الطلاب"}),e.jsxs(ae,{to:"/academy",className:"flex items-center gap-1 text-xs text-primary",children:["الكل ",e.jsx(Ve,{className:"size-3"})]})]}),e.jsx(q,{children:a.students.length===0?e.jsx(F,{children:"لا يوجد طلاب بعد. أضف أول طالب من صفحة نور الدين."}):e.jsx("div",{className:"overflow-x-auto",children:e.jsxs("table",{className:"table-modern w-full text-sm",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"text-xs text-muted-foreground",children:[e.jsx("th",{className:"p-2 text-start",children:"الطالب"}),e.jsx("th",{className:"p-2 text-start",children:"المعلم"}),e.jsx("th",{className:"p-2 text-start",children:"الحصص"}),e.jsx("th",{className:"p-2 text-start",children:"البداية"})]})}),e.jsx("tbody",{children:[...a.students].reverse().slice(0,6).map(x=>e.jsxs("tr",{children:[e.jsx("td",{className:"p-2 font-medium",children:x.name}),e.jsx("td",{className:"p-2 text-xs text-muted-foreground",children:S(x.teacher_id)}),e.jsx("td",{className:"p-2 text-xs",children:x.total_lessons}),e.jsx("td",{className:"p-2 text-xs text-muted-foreground",children:x.start_date?s(x.start_date):"—"})]},x.id))})]})})})]})]})]})}const aa=()=>new Date().toISOString().slice(0,10);function qt(){const{data:a,save:t,remove:s}=G(),{money:o,formatDate:c}=K(),n=Z(),[h,l]=m.useState(!1),[r,p]=m.useState({name:"",phone:"",guardian_name:"",guardian_phone:"",teacher_id:"",academy_id:"",nationality:"",total_lessons:0,memorized:"",start_date:aa(),monthly_fee:0,active:!0,notes:""}),[v,f]=m.useState(!1),[g,d]=m.useState({name:"",phone:"",rate_per_lesson:0,subject:"",active:!0,academy_id:""}),i=a.academies[0],u=a.teachers,S=a.students;async function x(){if(!r.name.trim())return n.error("اكتب اسم الطالب");await t("students",{...r,total_lessons:Number(r.total_lessons||0),monthly_fee:Number(r.monthly_fee||0)}),n.success("تم الحفظ"),l(!1),p({name:"",phone:"",guardian_name:"",guardian_phone:"",teacher_id:"",academy_id:"",nationality:"",total_lessons:0,memorized:"",start_date:aa(),monthly_fee:0,active:!0,notes:""})}async function N(){if(!g.name.trim())return n.error("اكتب اسم المعلم");await t("teachers",{...g,rate_per_lesson:Number(g.rate_per_lesson||0)}),n.success("تم الحفظ"),f(!1),d({name:"",phone:"",rate_per_lesson:0,subject:"",active:!0,academy_id:""})}const k=y=>{var D;return((D=a.teachers.find(j=>j.id===y))==null?void 0:D.name)??"—"};return e.jsxs("div",{children:[e.jsx(oe,{title:"نور الدين",subtitle:i?`${i.name} · ${i.address??"بدون عنوان"}`:"أضف أكاديمية أولًا من صفحة أكاديميات",action:e.jsxs(e.Fragment,{children:[e.jsxs(_,{variant:"outline",onClick:()=>f(!0),children:[e.jsx(ie,{className:"size-4"})," معلم"]}),e.jsxs(_,{onClick:()=>l(!0),children:[e.jsx(ie,{className:"size-4"})," طالب جديد"]})]})}),e.jsx("div",{className:"mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4",children:[{label:"الطلاب",value:S.length,icon:De},{label:"الطلاب النشطون",value:S.filter(y=>y.active).length,icon:De},{label:"المعلمون",value:u.length,icon:we},{label:"الحصص",value:a.lessons.length,icon:we}].map(({label:y,value:D,icon:j})=>e.jsx(M,{className:"card-shadow",children:e.jsxs(q,{className:"p-4",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs text-muted-foreground",children:y}),e.jsx(j,{className:"size-4 text-gold"})]}),e.jsx("div",{className:"font-display text-2xl font-bold",children:D})]})},y))}),e.jsxs("div",{className:"grid gap-4 lg:grid-cols-3",children:[e.jsxs(M,{className:"card-shadow lg:col-span-1",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"المعلمون"})}),e.jsxs(q,{className:"space-y-2",children:[u.length===0&&e.jsx(F,{children:"لا يوجد معلمون بعد"}),u.map(y=>e.jsxs("div",{className:"flex items-center justify-between rounded-lg border border-border px-3 py-2",children:[e.jsxs("div",{className:"min-w-0",children:[e.jsx("div",{className:"truncate text-sm font-medium",children:y.name}),e.jsxs("div",{className:"truncate text-[11px] text-muted-foreground",children:[y.phone||"بدون هاتف"," · ",o(y.rate_per_lesson),"/حصة"]})]}),e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx(Q,{tone:y.active?"ok":"danger",children:y.active?"نشط":"موقوف"}),e.jsx(_,{size:"icon",variant:"ghost",onClick:()=>{d(y),f(!0)},children:e.jsx(Re,{className:"size-4"})})]})]},y.id))]})]}),e.jsxs(M,{className:"card-shadow lg:col-span-2",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"الطلاب"})}),e.jsx(q,{children:S.length===0?e.jsx(F,{children:"لا يوجد طلاب بعد"}):e.jsx("div",{className:"overflow-x-auto",children:e.jsxs("table",{className:"table-modern w-full min-w-[640px] text-sm",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"text-xs text-muted-foreground",children:[e.jsx("th",{className:"p-2 text-start",children:"الطالب"}),e.jsx("th",{className:"p-2 text-start",children:"المعلم"}),e.jsx("th",{className:"p-2 text-start",children:"الحصص"}),e.jsx("th",{className:"p-2 text-start",children:"الاشتراك"}),e.jsx("th",{className:"p-2 text-start",children:"البداية"}),e.jsx("th",{className:"p-2 text-start",children:"الإجراءات"})]})}),e.jsx("tbody",{children:S.map(y=>e.jsxs("tr",{children:[e.jsxs("td",{className:"p-2",children:[e.jsx("div",{className:"font-medium",children:y.name}),e.jsx("div",{className:"text-[11px] text-muted-foreground",children:y.phone||"—"})]}),e.jsx("td",{className:"p-2 text-xs",children:k(y.teacher_id)}),e.jsx("td",{className:"p-2 text-xs",children:y.total_lessons}),e.jsx("td",{className:"p-2 text-xs",children:o(y.monthly_fee)}),e.jsx("td",{className:"p-2 text-xs text-muted-foreground",children:y.start_date?c(y.start_date):"—"}),e.jsx("td",{className:"p-2",children:e.jsxs("div",{className:"flex gap-1",children:[e.jsx(_,{size:"icon",variant:"ghost",onClick:()=>{p(y),l(!0)},children:e.jsx(Re,{className:"size-4"})}),e.jsx(_,{size:"icon",variant:"ghost",onClick:()=>s("students",y.id),children:e.jsx(le,{className:"size-4 text-destructive"})})]})})]},y.id))})]})})})]})]}),e.jsxs(Se,{open:h,onOpenChange:l,title:r.id?"تعديل طالب":"طالب جديد",wide:!0,children:[e.jsxs("div",{className:"grid gap-3 sm:grid-cols-2",children:[e.jsx(w,{label:"اسم الطالب",children:e.jsx(C,{value:r.name,onChange:y=>p({...r,name:y.target.value})})}),e.jsx(w,{label:"هاتف الطالب",children:e.jsx(C,{dir:"ltr",value:r.phone??"",onChange:y=>p({...r,phone:y.target.value})})}),e.jsx(w,{label:"اسم الوالد",children:e.jsx(C,{value:r.guardian_name??"",onChange:y=>p({...r,guardian_name:y.target.value})})}),e.jsx(w,{label:"هاتف الوالد",children:e.jsx(C,{dir:"ltr",value:r.guardian_phone??"",onChange:y=>p({...r,guardian_phone:y.target.value})})}),e.jsx(w,{label:"المعلم",children:e.jsxs(L,{value:r.teacher_id??"",onValueChange:y=>p({...r,teacher_id:y}),children:[e.jsx("option",{value:"",children:"—"}),u.map(y=>e.jsx("option",{value:y.id,children:y.name},y.id))]})}),e.jsx(w,{label:"الأكاديمية",children:e.jsxs(L,{value:r.academy_id??"",onValueChange:y=>p({...r,academy_id:y}),children:[e.jsx("option",{value:"",children:"—"}),a.academies.map(y=>e.jsx("option",{value:y.id,children:y.name},y.id))]})}),e.jsx(w,{label:"عدد الحصص",children:e.jsx(C,{type:"number",value:r.total_lessons,onChange:y=>p({...r,total_lessons:y.target.value})})}),e.jsx(w,{label:"الاشتراك الشهري",children:e.jsx(C,{type:"number",value:r.monthly_fee,onChange:y=>p({...r,monthly_fee:y.target.value})})}),e.jsx(w,{label:"المحفوظ",children:e.jsx(C,{value:r.memorized??"",onChange:y=>p({...r,memorized:y.target.value}),placeholder:"مثال: جزء عمّ"})}),e.jsx(w,{label:"تاريخ البداية",children:e.jsx(C,{type:"date",value:r.start_date??"",onChange:y=>p({...r,start_date:y.target.value})})}),e.jsx(w,{label:"الجنسية",children:e.jsx(C,{value:r.nationality??"",onChange:y=>p({...r,nationality:y.target.value})})}),e.jsx(w,{label:"الحالة",children:e.jsxs(L,{value:r.active?"1":"0",onValueChange:y=>p({...r,active:y==="1"}),children:[e.jsx("option",{value:"1",children:"نشط"}),e.jsx("option",{value:"0",children:"موقوف"})]})})]}),e.jsxs("div",{className:"mt-4 flex justify-end gap-2",children:[e.jsx(_,{variant:"outline",onClick:()=>l(!1),children:"إلغاء"}),e.jsx(_,{onClick:x,children:"حفظ"})]})]}),e.jsx(Se,{open:v,onOpenChange:f,title:g.id?"تعديل معلم":"معلم جديد",children:e.jsxs("div",{className:"space-y-3",children:[e.jsx(w,{label:"الاسم",children:e.jsx(C,{value:g.name,onChange:y=>d({...g,name:y.target.value})})}),e.jsx(w,{label:"الهاتف",children:e.jsx(C,{dir:"ltr",value:g.phone??"",onChange:y=>d({...g,phone:y.target.value})})}),e.jsx(w,{label:"سعر الحصة",children:e.jsx(C,{type:"number",value:g.rate_per_lesson,onChange:y=>d({...g,rate_per_lesson:y.target.value})})}),e.jsx(w,{label:"التخصص",children:e.jsx(C,{value:g.subject??"",onChange:y=>d({...g,subject:y.target.value})})}),e.jsxs("div",{className:"flex justify-end gap-2",children:[e.jsx(_,{variant:"outline",onClick:()=>f(!1),children:"إلغاء"}),e.jsx(_,{onClick:N,children:"حفظ"})]})]})})]})}function Tt(){const{data:a,save:t,remove:s}=G(),{money:o}=K(),c=Z(),[n,h]=m.useState(!1),[l,r]=m.useState({name:"",phone:"",address:"",active:!0,notes:""});async function p(){if(!l.name.trim())return c.error("اكتب اسم الأكاديمية");await t("academies",l),c.success("تم الحفظ"),h(!1),r({name:"",phone:"",address:"",active:!0,notes:""})}const v=f=>{const g=a.students.filter(S=>S.academy_id===f),d=a.teachers.filter(S=>S.academy_id===f),i=a.lessons.filter(S=>S.academy_id===f),u=i.filter(S=>S.status==="done").reduce((S,x)=>S+Number(x.price||0),0);return{students:g,teachers:d,lessons:i,revenue:u}};return e.jsxs("div",{children:[e.jsx(oe,{title:"أكاديميات",subtitle:"كل الأكاديميات والمقارنة بينها",action:e.jsxs(_,{onClick:()=>h(!0),children:[e.jsx(ie,{className:"size-4"})," أكاديمية"]})}),a.academies.length===0?e.jsx(F,{children:"لا توجد أكاديميات بعد. أضف أول أكاديمية."}):e.jsx("div",{className:"grid gap-3 sm:grid-cols-2 xl:grid-cols-3",children:a.academies.map(f=>{const g=v(f.id);return e.jsxs(M,{className:"card-shadow",children:[e.jsxs(P,{className:"flex flex-row items-center justify-between pb-2",children:[e.jsx(E,{children:f.name}),e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx(Q,{tone:f.active?"ok":"danger",children:f.active?"نشطة":"متوقفة"}),e.jsx(_,{size:"icon",variant:"ghost",onClick:()=>{r(f),h(!0)},children:e.jsx(Re,{className:"size-4"})}),e.jsx(_,{size:"icon",variant:"ghost",onClick:()=>s("academies",f.id),children:e.jsx(le,{className:"size-4 text-destructive"})})]})]}),e.jsxs(q,{children:[e.jsxs("div",{className:"grid grid-cols-2 gap-2 text-sm",children:[e.jsxs("div",{className:"rounded-lg bg-muted/60 p-2",children:[e.jsx("div",{className:"text-[10px] text-muted-foreground",children:"الطلاب"}),e.jsx("div",{className:"font-bold",children:g.students.length})]}),e.jsxs("div",{className:"rounded-lg bg-muted/60 p-2",children:[e.jsx("div",{className:"text-[10px] text-muted-foreground",children:"المعلمون"}),e.jsx("div",{className:"font-bold",children:g.teachers.length})]}),e.jsxs("div",{className:"rounded-lg bg-muted/60 p-2",children:[e.jsx("div",{className:"text-[10px] text-muted-foreground",children:"الحصص"}),e.jsx("div",{className:"font-bold",children:g.lessons.length})]}),e.jsxs("div",{className:"rounded-lg bg-muted/60 p-2",children:[e.jsx("div",{className:"text-[10px] text-muted-foreground",children:"الإيرادات"}),e.jsx("div",{className:"font-bold",children:o(g.revenue)})]})]}),f.address&&e.jsx("p",{className:"mt-2 text-[11px] text-muted-foreground",children:f.address})]})]},f.id)})}),e.jsx(Se,{open:n,onOpenChange:h,title:l.id?"تعديل أكاديمية":"أكاديمية جديدة",children:e.jsxs("div",{className:"space-y-3",children:[e.jsx(w,{label:"الاسم",children:e.jsx(C,{value:l.name,onChange:f=>r({...l,name:f.target.value})})}),e.jsx(w,{label:"الهاتف",children:e.jsx(C,{dir:"ltr",value:l.phone??"",onChange:f=>r({...l,phone:f.target.value})})}),e.jsx(w,{label:"العنوان",children:e.jsx(C,{value:l.address??"",onChange:f=>r({...l,address:f.target.value})})}),e.jsxs("div",{className:"flex justify-end gap-2",children:[e.jsx(_,{variant:"outline",onClick:()=>h(!1),children:"إلغاء"}),e.jsx(_,{onClick:p,children:"حفظ"})]})]})})]})}const ze=()=>new Date().toISOString().slice(0,10);function zt(){const a=[];for(let t=10;t<=23;t+=1)a.push(`${String(t).padStart(2,"0")}:00`),a.push(`${String(t).padStart(2,"0")}:30`);return a}function Pt(){const{data:a,save:t}=G(),{formatDate:s,money:o}=K(),c=Z(),[n,h]=m.useState(ze()),[l,r]=m.useState(!1),[p,v]=m.useState({student_id:"",teacher_id:"",date:ze(),start_time:"10:00",duration_min:30,price:0,status:"scheduled",topic:""}),f=m.useMemo(()=>a.lessons.filter(u=>u.date===n),[a.lessons,n]),g=zt(),d=u=>{var S;return((S=a.students.find(x=>x.id===u))==null?void 0:S.name)??"—"};async function i(){if(!p.student_id)return c.error("اختر الطالب");await t("lessons",{...p,price:Number(p.price||0),duration_min:Number(p.duration_min||30)}),c.success("تم حفظ الحصة"),r(!1)}return e.jsxs("div",{children:[e.jsx(oe,{title:"التقويم",subtitle:s(n),action:e.jsxs(_,{onClick:()=>{v({...p,date:n}),r(!0)},children:[e.jsx(ie,{className:"size-4"})," إضافة حصة"]})}),e.jsx(M,{className:"mb-4 card-shadow",children:e.jsxs(q,{className:"flex flex-wrap items-end gap-3 p-4",children:[e.jsx(w,{label:"اليوم",children:e.jsx(C,{type:"date",value:n,onChange:u=>h(u.target.value),className:"w-44"})}),e.jsxs("div",{className:"flex gap-2",children:[e.jsx(_,{variant:"outline",onClick:()=>h(ze()),children:"اليوم"}),e.jsx(_,{variant:"outline",onClick:()=>{const u=new Date(n);u.setDate(u.getDate()-1),h(u.toISOString().slice(0,10))},children:"السابق"}),e.jsx(_,{variant:"outline",onClick:()=>{const u=new Date(n);u.setDate(u.getDate()+1),h(u.toISOString().slice(0,10))},children:"التالي"})]}),e.jsxs("div",{className:"text-xs text-muted-foreground",children:[f.length," حصة في هذا اليوم"]})]})}),e.jsx(M,{className:"card-shadow",children:e.jsx(q,{className:"divide-y divide-border p-0",children:g.map(u=>{const S=f.filter(x=>x.start_time===u);return e.jsxs("div",{className:"flex items-start gap-3 px-4 py-2",children:[e.jsx("div",{className:"w-16 shrink-0 pt-1 text-xs text-muted-foreground",children:u}),e.jsx("div",{className:"flex-1 space-y-1",children:S.length===0?e.jsx("button",{onClick:()=>{v({...p,date:n,start_time:u}),r(!0)},className:"w-full rounded-lg border border-dashed border-border/70 px-3 py-2 text-start text-xs text-muted-foreground transition-colors hover:border-gold/60 hover:text-foreground",children:"متاح - اضغط لإضافة حصة"}):S.map(x=>e.jsxs("div",{className:"flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2",children:[e.jsxs("div",{className:"min-w-0",children:[e.jsx("div",{className:"truncate text-sm font-medium",children:d(x.student_id)}),e.jsxs("div",{className:"truncate text-[11px] text-muted-foreground",children:[x.topic||"بدون موضوع"," · ",o(x.price)]})]}),e.jsx(Q,{tone:x.status==="done"?"ok":x.status==="cancelled"?"danger":"primary",children:x.status==="done"?"منفذة":x.status==="cancelled"?"ملغاة":"قادمة"})]},x.id))})]},u)})})}),e.jsx(Se,{open:l,onOpenChange:r,title:"إضافة حصة",children:e.jsxs("div",{className:"space-y-3",children:[e.jsx(w,{label:"الطالب",children:e.jsxs(L,{value:p.student_id,onValueChange:u=>v({...p,student_id:u}),children:[e.jsx("option",{value:"",children:"—"}),a.students.map(u=>e.jsx("option",{value:u.id,children:u.name},u.id))]})}),e.jsx(w,{label:"المعلم",children:e.jsxs(L,{value:p.teacher_id,onValueChange:u=>v({...p,teacher_id:u}),children:[e.jsx("option",{value:"",children:"—"}),a.teachers.map(u=>e.jsx("option",{value:u.id,children:u.name},u.id))]})}),e.jsxs("div",{className:"grid grid-cols-2 gap-3",children:[e.jsx(w,{label:"التاريخ",children:e.jsx(C,{type:"date",value:p.date,onChange:u=>v({...p,date:u.target.value})})}),e.jsx(w,{label:"الوقت",children:e.jsx(C,{type:"time",value:p.start_time,onChange:u=>v({...p,start_time:u.target.value})})}),e.jsx(w,{label:"المدة (دقيقة)",children:e.jsx(C,{type:"number",value:p.duration_min,onChange:u=>v({...p,duration_min:u.target.value})})}),e.jsx(w,{label:"السعر",children:e.jsx(C,{type:"number",value:p.price,onChange:u=>v({...p,price:u.target.value})})})]}),e.jsx(w,{label:"الموضوع",children:e.jsx(C,{value:p.topic??"",onChange:u=>v({...p,topic:u.target.value})})}),e.jsxs("div",{className:"flex justify-end gap-2",children:[e.jsx(_,{variant:"outline",onClick:()=>r(!1),children:"إلغاء"}),e.jsx(_,{onClick:i,children:"حفظ"})]})]})})]})}function Et(){const{data:a,save:t}=G(),{money:s,monthName:o}=K(),c=Z(),n=new Date,[h,l]=m.useState(n.getMonth()+1),[r,p]=m.useState(n.getFullYear()),[v,f]=m.useState("teachers"),g=j=>{if(!j)return!1;const T=new Date(j);return T.getMonth()+1===h&&T.getFullYear()===r},d=a.teachers.map(j=>{const T=a.lessons.filter(R=>R.teacher_id===j.id&&R.status==="done"&&g(R.date)),V=T.length*Number(j.rate_per_lesson||0),B=a.salaries.find(R=>R.teacher_id===j.id&&R.month===h&&R.year===r),b=Number((B==null?void 0:B.paid)||0);return{teacher:j,lessons:T.length,due:V,paid:b,remaining:Math.max(0,V-b),salary:B}}),i=a.students.map(j=>{const T=a.subscriptions.find(b=>b.student_id===j.id&&b.month===h&&b.year===r),V=Number((T==null?void 0:T.amount)??j.monthly_fee??0),B=Number((T==null?void 0:T.paid)||0);return{student:j,amount:V,paid:B,remaining:Math.max(0,V-B),sub:T}}),u=d.reduce((j,T)=>j+T.due,0),S=d.reduce((j,T)=>j+T.paid,0),x=i.reduce((j,T)=>j+T.amount,0),N=i.reduce((j,T)=>j+T.paid,0),k=a.lessons.filter(j=>j.status==="done"&&g(j.date)).reduce((j,T)=>j+Number(T.price||0),0);async function y(j){await t("salaries",{...j.salary||{},teacher_id:j.teacher.id,month:h,year:r,amount:j.due,paid:j.due,paid_at:new Date().toISOString().slice(0,10)}),c.success("تم تسجيل الصرف")}async function D(j){await t("subscriptions",{...j.sub||{},student_id:j.student.id,month:h,year:r,amount:j.amount,paid:j.amount,paid_at:new Date().toISOString().slice(0,10)}),c.success("تم تسجيل السداد")}return e.jsxs("div",{children:[e.jsx(oe,{title:"الرواتب والاشتراكات",subtitle:`${o(h)} ${r}`,action:e.jsxs("div",{className:"flex items-end gap-2",children:[e.jsx(w,{label:"الشهر",children:e.jsx(L,{value:String(h),onValueChange:j=>l(Number(j)),className:"w-28",children:Array.from({length:12},(j,T)=>T+1).map(j=>e.jsx("option",{value:j,children:o(j)},j))})}),e.jsx(w,{label:"السنة",children:e.jsx(L,{value:String(r),onValueChange:j=>p(Number(j)),className:"w-24",children:[r-1,r,r+1].map(j=>e.jsx("option",{value:j,children:j},j))})})]})}),e.jsx("div",{className:"mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4",children:[{label:"إجمالي اشتراكات الطلاب",value:s(x)},{label:"المحصّل من الطلاب",value:s(N)},{label:"مستحقات المعلمين",value:s(u)},{label:"صافي الفرق",value:s(N-S)}].map(j=>e.jsx(M,{className:"card-shadow",children:e.jsxs(q,{className:"p-4",children:[e.jsx("div",{className:"text-xs text-muted-foreground",children:j.label}),e.jsx("div",{className:"font-display text-lg font-bold",children:j.value})]})},j.label))}),e.jsx("div",{className:"mb-3 flex gap-1 rounded-lg bg-muted p-1",children:[["teachers","رواتب المعلمين"],["students","اشتراكات الطلاب"],["profit","أرباح الحصص"]].map(([j,T])=>e.jsx("button",{onClick:()=>f(j),className:`flex-1 rounded-md py-2 text-xs font-medium transition-colors ${v===j?"bg-card shadow-sm":"text-muted-foreground"}`,children:T},j))}),v==="teachers"&&e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"رواتب المعلمين"})}),e.jsx(q,{children:d.length===0?e.jsx(F,{children:"لا يوجد معلمون بعد"}):e.jsx("div",{className:"overflow-x-auto",children:e.jsxs("table",{className:"table-modern w-full min-w-[560px] text-sm",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"text-xs text-muted-foreground",children:[e.jsx("th",{className:"p-2 text-start",children:"المعلم"}),e.jsx("th",{className:"p-2 text-start",children:"حصص منفذة"}),e.jsx("th",{className:"p-2 text-start",children:"المستحق"}),e.jsx("th",{className:"p-2 text-start",children:"المدفوع"}),e.jsx("th",{className:"p-2 text-start",children:"الباقي"}),e.jsx("th",{className:"p-2 text-start",children:"الإجراء"})]})}),e.jsx("tbody",{children:d.map(j=>e.jsxs("tr",{children:[e.jsx("td",{className:"p-2 font-medium",children:j.teacher.name}),e.jsx("td",{className:"p-2 text-xs",children:j.lessons}),e.jsx("td",{className:"p-2 text-xs",children:s(j.due)}),e.jsx("td",{className:"p-2 text-xs",children:s(j.paid)}),e.jsx("td",{className:"p-2 text-xs",children:j.remaining?s(j.remaining):e.jsx(Q,{tone:"ok",children:"مسدد"})}),e.jsx("td",{className:"p-2",children:e.jsx(_,{size:"sm",variant:"outline",onClick:()=>y(j),children:"صرف"})})]},j.teacher.id))})]})})})]}),v==="students"&&e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"اشتراكات الطلاب"})}),e.jsx(q,{children:i.length===0?e.jsx(F,{children:"لا يوجد طلاب بعد"}):e.jsx("div",{className:"overflow-x-auto",children:e.jsxs("table",{className:"table-modern w-full min-w-[520px] text-sm",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"text-xs text-muted-foreground",children:[e.jsx("th",{className:"p-2 text-start",children:"الطالب"}),e.jsx("th",{className:"p-2 text-start",children:"الاشتراك"}),e.jsx("th",{className:"p-2 text-start",children:"المدفوع"}),e.jsx("th",{className:"p-2 text-start",children:"الباقي"}),e.jsx("th",{className:"p-2 text-start",children:"الإجراء"})]})}),e.jsx("tbody",{children:i.map(j=>e.jsxs("tr",{children:[e.jsx("td",{className:"p-2 font-medium",children:j.student.name}),e.jsx("td",{className:"p-2 text-xs",children:s(j.amount)}),e.jsx("td",{className:"p-2 text-xs",children:s(j.paid)}),e.jsx("td",{className:"p-2 text-xs",children:j.remaining?s(j.remaining):e.jsx(Q,{tone:"ok",children:"مسدد"})}),e.jsx("td",{className:"p-2",children:e.jsx(_,{size:"sm",variant:"outline",onClick:()=>D(j),children:"تسجيل سداد"})})]},j.student.id))})]})})})]}),v==="profit"&&e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"أرباح الحصص"})}),e.jsxs(q,{className:"space-y-2 text-sm",children:[e.jsxs("div",{className:"flex justify-between rounded-lg bg-muted/60 px-3 py-2",children:[e.jsx("span",{children:"إيرادات الحصص المنفذة"}),e.jsx("span",{className:"font-bold",children:s(k)})]}),e.jsxs("div",{className:"flex justify-between rounded-lg bg-muted/60 px-3 py-2",children:[e.jsx("span",{children:"رواتب المعلمين المسددة"}),e.jsx("span",{className:"font-bold",children:s(S)})]}),e.jsxs("div",{className:"flex justify-between rounded-lg bg-primary/10 px-3 py-2",children:[e.jsx("span",{children:"صافي الربح"}),e.jsx("span",{className:"font-bold",children:s(k-S)})]})]})]})]})}function Dt(){const{org:a,setOrg:t}=wa(),{reload:s}=G(),{t:o}=K(),c=Z(),n=m.useRef(null),[h,l]=m.useState({name:(a==null?void 0:a.name)??"",phone:(a==null?void 0:a.phone)??"",address:(a==null?void 0:a.address)??""}),[r,p]=m.useState(!1);async function v(){p(!0);try{const i=await J.saveOrg(h);t(i),c.success("تم الحفظ")}catch(i){c.error(i.message||"تعذر الحفظ")}finally{p(!1)}}async function f(){const i=await J.backup(),u=new Blob([JSON.stringify(i,null,2)],{type:"application/json"}),S=URL.createObjectURL(u),x=document.createElement("a");x.href=S,x.download=`nur-dashboard-backup-${new Date().toISOString().slice(0,10)}.json`,x.click(),URL.revokeObjectURL(S),c.success("تم تنزيل نسخة البيانات")}async function g(){const i=await J.backup(),u=JSON.stringify(i),S=new File([u],"nur-dashboard-backup.json",{type:"application/json"});if(navigator.canShare&&navigator.canShare({files:[S]})){await navigator.share({files:[S],title:"نسخة بيانات نور الدين"});return}await navigator.clipboard.writeText(u),c.success("تم نسخ البيانات - الصقها في أي تطبيق")}async function d(i){try{const u=JSON.parse(await i.text());await J.restore(u),await s(),c.success("تم استيراد البيانات")}catch{c.error("الملف غير صالح")}}return e.jsxs("div",{children:[e.jsx(oe,{title:"الإعدادات",subtitle:"بيانات الأكاديمية والنسخ الاحتياطي"}),e.jsxs("div",{className:"grid gap-4 lg:grid-cols-2",children:[e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"بيانات الأكاديمية"})}),e.jsxs(q,{className:"space-y-3",children:[e.jsx(w,{label:"الاسم",children:e.jsx(C,{value:h.name,onChange:i=>l({...h,name:i.target.value})})}),e.jsx(w,{label:"الهاتف",children:e.jsx(C,{dir:"ltr",value:h.phone??"",onChange:i=>l({...h,phone:i.target.value})})}),e.jsx(w,{label:"العنوان",children:e.jsx(C,{value:h.address??"",onChange:i=>l({...h,address:i.target.value})})}),e.jsx(_,{onClick:v,loading:r,children:"حفظ"})]})]}),e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"البيانات والنسخ الاحتياطي"})}),e.jsxs(q,{className:"space-y-3",children:[e.jsx("p",{className:"text-xs leading-relaxed text-muted-foreground",children:"كل البيانات محفوظة على هذا الجهاز. نزّل نسخة أو شاركها لنقلها إلى جهاز آخر، ثم استوردها هناك."}),e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsxs(_,{variant:"outline",onClick:f,children:[e.jsx(_e,{className:"size-4"})," تنزيل البيانات"]}),e.jsxs(_,{variant:"outline",onClick:g,children:[e.jsx(Ga,{className:"size-4"})," مشاركة البيانات"]}),e.jsxs(_,{variant:"outline",onClick:()=>{var i;return(i=n.current)==null?void 0:i.click()},children:[e.jsx(Ka,{className:"size-4"})," استيراد"]}),e.jsx("input",{ref:n,type:"file",accept:"application/json",className:"hidden",onChange:i=>{var u;return((u=i.target.files)==null?void 0:u[0])&&d(i.target.files[0])}})]})]})]}),e.jsxs(M,{className:"card-shadow lg:col-span-2",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"حساب جوجل والمزامنة"})}),e.jsxs(q,{className:"space-y-2",children:[e.jsx("p",{className:"text-xs leading-relaxed text-muted-foreground",children:"تسجيل الدخول بجوجل ومزامنة البيانات بين التليفون والتابلت جاهز في الكود، وينتظر معرّف عميل جوجل (Client ID) فقط. لحد ما يتوفر، انقل بياناتك بالتنزيل والاستيراد."}),e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsxs(_,{variant:"outline",disabled:!0,children:[e.jsx(Xa,{className:"size-4"})," تسجيل الدخول بجوجل"]}),e.jsxs(_,{variant:"outline",disabled:!0,children:[e.jsx(Za,{className:"size-4"})," مزامنة الآن"]})]}),e.jsx("p",{className:"text-[11px] text-muted-foreground",children:o("localNote")})]})]})]})]})}const Rt=`/* Quran reader module - off-white and gold, RTL. Everything is scoped under .qr. */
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
`,It=`/* Surah index (114). Generated once so the module does not need a network call to start. */
window.QR_SURAHS = [{"n": 1, "name": "سُورَةُ ٱلْفَاتِحَةِ", "en": "Al-Faatiha", "ayahs": 7, "type": "Meccan"}, {"n": 2, "name": "سُورَةُ البَقَرَةِ", "en": "Al-Baqara", "ayahs": 286, "type": "Medinan"}, {"n": 3, "name": "سُورَةُ آلِ عِمۡرَانَ", "en": "Aal-i-Imraan", "ayahs": 200, "type": "Medinan"}, {"n": 4, "name": "سُورَةُ النِّسَاءِ", "en": "An-Nisaa", "ayahs": 176, "type": "Medinan"}, {"n": 5, "name": "سُورَةُ المَائـِدَةِ", "en": "Al-Maaida", "ayahs": 120, "type": "Medinan"}, {"n": 6, "name": "سُورَةُ الأَنۡعَامِ", "en": "Al-An'aam", "ayahs": 165, "type": "Meccan"}, {"n": 7, "name": "سُورَةُ الأَعۡرَافِ", "en": "Al-A'raaf", "ayahs": 206, "type": "Meccan"}, {"n": 8, "name": "سُورَةُ الأَنفَالِ", "en": "Al-Anfaal", "ayahs": 75, "type": "Medinan"}, {"n": 9, "name": "سُورَةُ التَّوۡبَةِ", "en": "At-Tawba", "ayahs": 129, "type": "Medinan"}, {"n": 10, "name": "سُورَةُ يُونُسَ", "en": "Yunus", "ayahs": 109, "type": "Meccan"}, {"n": 11, "name": "سُورَةُ هُودٍ", "en": "Hud", "ayahs": 123, "type": "Meccan"}, {"n": 12, "name": "سُورَةُ يُوسُفَ", "en": "Yusuf", "ayahs": 111, "type": "Meccan"}, {"n": 13, "name": "سُورَةُ الرَّعۡدِ", "en": "Ar-Ra'd", "ayahs": 43, "type": "Medinan"}, {"n": 14, "name": "سُورَةُ إِبۡرَاهِيمَ", "en": "Ibrahim", "ayahs": 52, "type": "Meccan"}, {"n": 15, "name": "سُورَةُ الحِجۡرِ", "en": "Al-Hijr", "ayahs": 99, "type": "Meccan"}, {"n": 16, "name": "سُورَةُ النَّحۡلِ", "en": "An-Nahl", "ayahs": 128, "type": "Meccan"}, {"n": 17, "name": "سُورَةُ الإِسۡرَاءِ", "en": "Al-Israa", "ayahs": 111, "type": "Meccan"}, {"n": 18, "name": "سُورَةُ الكَهۡفِ", "en": "Al-Kahf", "ayahs": 110, "type": "Meccan"}, {"n": 19, "name": "سُورَةُ مَرۡيَمَ", "en": "Maryam", "ayahs": 98, "type": "Meccan"}, {"n": 20, "name": "سُورَةُ طه", "en": "Taa-Haa", "ayahs": 135, "type": "Meccan"}, {"n": 21, "name": "سُورَةُ الأَنبِيَاءِ", "en": "Al-Anbiyaa", "ayahs": 112, "type": "Meccan"}, {"n": 22, "name": "سُورَةُ الحَجِّ", "en": "Al-Hajj", "ayahs": 78, "type": "Medinan"}, {"n": 23, "name": "سُورَةُ المُؤۡمِنُونَ", "en": "Al-Muminoon", "ayahs": 118, "type": "Meccan"}, {"n": 24, "name": "سُورَةُ النُّورِ", "en": "An-Noor", "ayahs": 64, "type": "Medinan"}, {"n": 25, "name": "سُورَةُ الفُرۡقَانِ", "en": "Al-Furqaan", "ayahs": 77, "type": "Meccan"}, {"n": 26, "name": "سُورَةُ الشُّعَرَاءِ", "en": "Ash-Shu'araa", "ayahs": 227, "type": "Meccan"}, {"n": 27, "name": "سُورَةُ النَّمۡلِ", "en": "An-Naml", "ayahs": 93, "type": "Meccan"}, {"n": 28, "name": "سُورَةُ القَصَصِ", "en": "Al-Qasas", "ayahs": 88, "type": "Meccan"}, {"n": 29, "name": "سُورَةُ العَنكَبُوتِ", "en": "Al-Ankaboot", "ayahs": 69, "type": "Meccan"}, {"n": 30, "name": "سُورَةُ الرُّومِ", "en": "Ar-Room", "ayahs": 60, "type": "Meccan"}, {"n": 31, "name": "سُورَةُ لُقۡمَانَ", "en": "Luqman", "ayahs": 34, "type": "Meccan"}, {"n": 32, "name": "سُورَةُ السَّجۡدَةِ", "en": "As-Sajda", "ayahs": 30, "type": "Meccan"}, {"n": 33, "name": "سُورَةُ الأَحۡزَابِ", "en": "Al-Ahzaab", "ayahs": 73, "type": "Medinan"}, {"n": 34, "name": "سُورَةُ سَبَإٍ", "en": "Saba", "ayahs": 54, "type": "Meccan"}, {"n": 35, "name": "سُورَةُ فَاطِرٍ", "en": "Faatir", "ayahs": 45, "type": "Meccan"}, {"n": 36, "name": "سُورَةُ يسٓ", "en": "Yaseen", "ayahs": 83, "type": "Meccan"}, {"n": 37, "name": "سُورَةُ الصَّافَّاتِ", "en": "As-Saaffaat", "ayahs": 182, "type": "Meccan"}, {"n": 38, "name": "سُورَةُ صٓ", "en": "Saad", "ayahs": 88, "type": "Meccan"}, {"n": 39, "name": "سُورَةُ الزُّمَرِ", "en": "Az-Zumar", "ayahs": 75, "type": "Meccan"}, {"n": 40, "name": "سُورَةُ غَافِرٍ", "en": "Ghafir", "ayahs": 85, "type": "Meccan"}, {"n": 41, "name": "سُورَةُ فُصِّلَتۡ", "en": "Fussilat", "ayahs": 54, "type": "Meccan"}, {"n": 42, "name": "سُورَةُ الشُّورَىٰ", "en": "Ash-Shura", "ayahs": 53, "type": "Meccan"}, {"n": 43, "name": "سُورَةُ الزُّخۡرُفِ", "en": "Az-Zukhruf", "ayahs": 89, "type": "Meccan"}, {"n": 44, "name": "سُورَةُ الدُّخَانِ", "en": "Ad-Dukhaan", "ayahs": 59, "type": "Meccan"}, {"n": 45, "name": "سُورَةُ الجَاثِيَةِ", "en": "Al-Jaathiya", "ayahs": 37, "type": "Meccan"}, {"n": 46, "name": "سُورَةُ الأَحۡقَافِ", "en": "Al-Ahqaf", "ayahs": 35, "type": "Meccan"}, {"n": 47, "name": "سُورَةُ مُحَمَّدٍ", "en": "Muhammad", "ayahs": 38, "type": "Medinan"}, {"n": 48, "name": "سُورَةُ الفَتۡحِ", "en": "Al-Fath", "ayahs": 29, "type": "Medinan"}, {"n": 49, "name": "سُورَةُ الحُجُرَاتِ", "en": "Al-Hujuraat", "ayahs": 18, "type": "Medinan"}, {"n": 50, "name": "سُورَةُ قٓ", "en": "Qaaf", "ayahs": 45, "type": "Meccan"}, {"n": 51, "name": "سُورَةُ الذَّارِيَاتِ", "en": "Adh-Dhaariyat", "ayahs": 60, "type": "Meccan"}, {"n": 52, "name": "سُورَةُ الطُّورِ", "en": "At-Tur", "ayahs": 49, "type": "Meccan"}, {"n": 53, "name": "سُورَةُ النَّجۡمِ", "en": "An-Najm", "ayahs": 62, "type": "Meccan"}, {"n": 54, "name": "سُورَةُ القَمَرِ", "en": "Al-Qamar", "ayahs": 55, "type": "Meccan"}, {"n": 55, "name": "سُورَةُ الرَّحۡمَٰن", "en": "Ar-Rahmaan", "ayahs": 78, "type": "Medinan"}, {"n": 56, "name": "سُورَةُ الوَاقِعَةِ", "en": "Al-Waaqia", "ayahs": 96, "type": "Meccan"}, {"n": 57, "name": "سُورَةُ الحَدِيدِ", "en": "Al-Hadid", "ayahs": 29, "type": "Medinan"}, {"n": 58, "name": "سُورَةُ المُجَادلَةِ", "en": "Al-Mujaadila", "ayahs": 22, "type": "Medinan"}, {"n": 59, "name": "سُورَةُ الحَشۡرِ", "en": "Al-Hashr", "ayahs": 24, "type": "Medinan"}, {"n": 60, "name": "سُورَةُ المُمۡتَحنَةِ", "en": "Al-Mumtahana", "ayahs": 13, "type": "Medinan"}, {"n": 61, "name": "سُورَةُ الصَّفِّ", "en": "As-Saff", "ayahs": 14, "type": "Medinan"}, {"n": 62, "name": "سُورَةُ الجُمُعَةِ", "en": "Al-Jumu'a", "ayahs": 11, "type": "Medinan"}, {"n": 63, "name": "سُورَةُ المُنَافِقُونَ", "en": "Al-Munaafiqoon", "ayahs": 11, "type": "Medinan"}, {"n": 64, "name": "سُورَةُ التَّغَابُنِ", "en": "At-Taghaabun", "ayahs": 18, "type": "Medinan"}, {"n": 65, "name": "سُورَةُ الطَّلَاقِ", "en": "At-Talaaq", "ayahs": 12, "type": "Medinan"}, {"n": 66, "name": "سُورَةُ التَّحۡرِيمِ", "en": "At-Tahrim", "ayahs": 12, "type": "Medinan"}, {"n": 67, "name": "سُورَةُ المُلۡكِ", "en": "Al-Mulk", "ayahs": 30, "type": "Meccan"}, {"n": 68, "name": "سُورَةُ القَلَمِ", "en": "Al-Qalam", "ayahs": 52, "type": "Meccan"}, {"n": 69, "name": "سُورَةُ الحَاقَّةِ", "en": "Al-Haaqqa", "ayahs": 52, "type": "Meccan"}, {"n": 70, "name": "سُورَةُ المَعَارِجِ", "en": "Al-Ma'aarij", "ayahs": 44, "type": "Meccan"}, {"n": 71, "name": "سُورَةُ نُوحٍ", "en": "Nooh", "ayahs": 28, "type": "Meccan"}, {"n": 72, "name": "سُورَةُ الجِنِّ", "en": "Al-Jinn", "ayahs": 28, "type": "Meccan"}, {"n": 73, "name": "سُورَةُ المُزَّمِّلِ", "en": "Al-Muzzammil", "ayahs": 20, "type": "Meccan"}, {"n": 74, "name": "سُورَةُ المُدَّثِّرِ", "en": "Al-Muddaththir", "ayahs": 56, "type": "Meccan"}, {"n": 75, "name": "سُورَةُ القِيَامَةِ", "en": "Al-Qiyaama", "ayahs": 40, "type": "Meccan"}, {"n": 76, "name": "سُورَةُ الإِنسَانِ", "en": "Al-Insaan", "ayahs": 31, "type": "Medinan"}, {"n": 77, "name": "سُورَةُ المُرۡسَلَاتِ", "en": "Al-Mursalaat", "ayahs": 50, "type": "Meccan"}, {"n": 78, "name": "سُورَةُ النَّبَإِ", "en": "An-Naba", "ayahs": 40, "type": "Meccan"}, {"n": 79, "name": "سُورَةُ النَّازِعَاتِ", "en": "An-Naazi'aat", "ayahs": 46, "type": "Meccan"}, {"n": 80, "name": "سُورَةُ عَبَسَ", "en": "Abasa", "ayahs": 42, "type": "Meccan"}, {"n": 81, "name": "سُورَةُ التَّكۡوِيرِ", "en": "At-Takwir", "ayahs": 29, "type": "Meccan"}, {"n": 82, "name": "سُورَةُ الانفِطَارِ", "en": "Al-Infitaar", "ayahs": 19, "type": "Meccan"}, {"n": 83, "name": "سُورَةُ المُطَفِّفِينَ", "en": "Al-Mutaffifin", "ayahs": 36, "type": "Meccan"}, {"n": 84, "name": "سُورَةُ الانشِقَاقِ", "en": "Al-Inshiqaaq", "ayahs": 25, "type": "Meccan"}, {"n": 85, "name": "سُورَةُ البُرُوجِ", "en": "Al-Burooj", "ayahs": 22, "type": "Meccan"}, {"n": 86, "name": "سُورَةُ الطَّارِقِ", "en": "At-Taariq", "ayahs": 17, "type": "Meccan"}, {"n": 87, "name": "سُورَةُ الأَعۡلَىٰ", "en": "Al-A'laa", "ayahs": 19, "type": "Meccan"}, {"n": 88, "name": "سُورَةُ الغَاشِيَةِ", "en": "Al-Ghaashiya", "ayahs": 26, "type": "Meccan"}, {"n": 89, "name": "سُورَةُ الفَجۡرِ", "en": "Al-Fajr", "ayahs": 30, "type": "Meccan"}, {"n": 90, "name": "سُورَةُ البَلَدِ", "en": "Al-Balad", "ayahs": 20, "type": "Meccan"}, {"n": 91, "name": "سُورَةُ الشَّمۡسِ", "en": "Ash-Shams", "ayahs": 15, "type": "Meccan"}, {"n": 92, "name": "سُورَةُ اللَّيۡلِ", "en": "Al-Lail", "ayahs": 21, "type": "Meccan"}, {"n": 93, "name": "سُورَةُ الضُّحَىٰ", "en": "Ad-Dhuhaa", "ayahs": 11, "type": "Meccan"}, {"n": 94, "name": "سُورَةُ الشَّرۡحِ", "en": "Ash-Sharh", "ayahs": 8, "type": "Meccan"}, {"n": 95, "name": "سُورَةُ التِّينِ", "en": "At-Tin", "ayahs": 8, "type": "Meccan"}, {"n": 96, "name": "سُورَةُ العَلَقِ", "en": "Al-Alaq", "ayahs": 19, "type": "Meccan"}, {"n": 97, "name": "سُورَةُ القَدۡرِ", "en": "Al-Qadr", "ayahs": 5, "type": "Meccan"}, {"n": 98, "name": "سُورَةُ البَيِّنَةِ", "en": "Al-Bayyina", "ayahs": 8, "type": "Medinan"}, {"n": 99, "name": "سُورَةُ الزَّلۡزَلَةِ", "en": "Az-Zalzala", "ayahs": 8, "type": "Medinan"}, {"n": 100, "name": "سُورَةُ العَادِيَاتِ", "en": "Al-Aadiyaat", "ayahs": 11, "type": "Meccan"}, {"n": 101, "name": "سُورَةُ القَارِعَةِ", "en": "Al-Qaari'a", "ayahs": 11, "type": "Meccan"}, {"n": 102, "name": "سُورَةُ التَّكَاثُرِ", "en": "At-Takaathur", "ayahs": 8, "type": "Meccan"}, {"n": 103, "name": "سُورَةُ العَصۡرِ", "en": "Al-Asr", "ayahs": 3, "type": "Meccan"}, {"n": 104, "name": "سُورَةُ الهُمَزَةِ", "en": "Al-Humaza", "ayahs": 9, "type": "Meccan"}, {"n": 105, "name": "سُورَةُ الفِيلِ", "en": "Al-Fil", "ayahs": 5, "type": "Meccan"}, {"n": 106, "name": "سُورَةُ قُرَيۡشٍ", "en": "Quraish", "ayahs": 4, "type": "Meccan"}, {"n": 107, "name": "سُورَةُ المَاعُونِ", "en": "Al-Maa'un", "ayahs": 7, "type": "Meccan"}, {"n": 108, "name": "سُورَةُ الكَوۡثَرِ", "en": "Al-Kawthar", "ayahs": 3, "type": "Meccan"}, {"n": 109, "name": "سُورَةُ الكَافِرُونَ", "en": "Al-Kaafiroon", "ayahs": 6, "type": "Meccan"}, {"n": 110, "name": "سُورَةُ النَّصۡرِ", "en": "An-Nasr", "ayahs": 3, "type": "Medinan"}, {"n": 111, "name": "سُورَةُ المَسَدِ", "en": "Al-Masad", "ayahs": 5, "type": "Meccan"}, {"n": 112, "name": "سُورَةُ الإِخۡلَاصِ", "en": "Al-Ikhlaas", "ayahs": 4, "type": "Meccan"}, {"n": 113, "name": "سُورَةُ الفَلَقِ", "en": "Al-Falaq", "ayahs": 5, "type": "Meccan"}, {"n": 114, "name": "سُورَةُ النَّاسِ", "en": "An-Naas", "ayahs": 6, "type": "Meccan"}];
`,Ot=`/* Quran reader module.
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
`;function Lt(){if(document.querySelector('style[data-qr="css"]'))return;const a=document.createElement("style");a.dataset.qr="css",a.textContent=Rt,document.head.appendChild(a)}function ta(a,t){if(document.querySelector(`script[data-qr="${t}"]`))return;const s=document.createElement("script");s.dataset.qr=t,s.textContent=a,document.body.appendChild(s)}function Ft(){const a=m.useRef(null);return m.useEffect(()=>{var s;Lt(),ta(It,"surahs"),ta(Ot,"reader");const t=a.current;t&&!t.dataset.mounted&&(t.dataset.mounted="1",(s=window.createQuranReader)==null||s.call(window,t,{surahs:window.QR_SURAHS}))},[]),e.jsx(M,{className:"card-shadow overflow-hidden",children:e.jsx(q,{className:"p-0",children:e.jsx("div",{ref:a,id:"quran",className:"qr-root"})})})}const Pe=a=>a.toISOString().slice(0,10);function Bt(){var f;const{data:a}=G(),{formatDate:t,money:s}=K(),[o,c]=m.useState(((f=a.students[0])==null?void 0:f.id)??""),[n,h]=m.useState("week"),l=a.students.find(g=>g.id===o),r=a.teachers.find(g=>g.id===(l==null?void 0:l.teacher_id)),p=a.academies.find(g=>g.id===(l==null?void 0:l.academy_id)),v=m.useMemo(()=>{const g=new Date;let d="0000-00-00",i="كل الفترة";n==="week"?(d=Pe(new Date(Date.now()-6*864e5)),i="آخر 7 أيام"):n==="month"&&(d=Pe(new Date(g.getFullYear(),g.getMonth(),1)),i="الشهر الحالي");const u=a.lessons.filter(b=>b.student_id===o&&b.date>=d).sort((b,R)=>(b.date+b.start_time).localeCompare(R.date+R.start_time)),S=u.filter(b=>b.status==="done"),x=u.filter(b=>b.status==="cancelled"),N=a.progress.filter(b=>b.student_id===o&&b.date>=d).sort((b,R)=>R.date.localeCompare(b.date)),k=a.tasmi.filter(b=>b.student_id===o&&b.date>=d),y=k.length?k.reduce((b,R)=>b+Number(R.score||0),0)/k.length:0,D=new Date,j=a.subscriptions.find(b=>b.student_id===o&&b.month===D.getMonth()+1&&b.year===D.getFullYear()),T=Number((l==null?void 0:l.monthly_fee)||0),V=Number((j==null?void 0:j.paid)||0),B=u.length?Math.round(S.length/u.length*100):0;return{label:i,from:d,lessons:u,done:S,cancelled:x,progress:N,tasmi:k,avgTasmi:y,fee:T,paid:V,attendance:B}},[a,o,n,l]);return a.students.length?e.jsxs("div",{className:"space-y-4",children:[e.jsxs(M,{className:"no-print card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"اختيار التقرير"})}),e.jsxs(q,{className:"grid gap-3 sm:grid-cols-3",children:[e.jsx(w,{label:"الطالب",children:e.jsx(L,{value:o,onValueChange:c,children:a.students.map(g=>e.jsx("option",{value:g.id,children:g.name},g.id))})}),e.jsx(w,{label:"الفترة",children:e.jsxs(L,{value:n,onValueChange:h,children:[e.jsx("option",{value:"week",children:"آخر 7 أيام"}),e.jsx("option",{value:"month",children:"الشهر الحالي"}),e.jsx("option",{value:"all",children:"كل الفترة"})]})}),e.jsx("div",{className:"flex items-end",children:e.jsxs(_,{onClick:()=>window.print(),children:[e.jsx(Ie,{className:"size-4"})," طباعة / PDF"]})})]})]}),e.jsxs("div",{className:"print-sheet rounded-2xl border border-border bg-card p-6",children:[e.jsxs("div",{className:"flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4",children:[e.jsxs("div",{children:[e.jsx("div",{className:"font-display text-xl font-bold text-primary",children:"تقرير متابعة الطالب"}),e.jsxs("div",{className:"text-xs text-muted-foreground",children:["أكاديمية نور الدين · ",v.label]})]}),e.jsxs("div",{className:"text-xs text-muted-foreground",children:["تاريخ التقرير: ",t(Pe(new Date))]})]}),e.jsxs("div",{className:"mt-4 grid gap-2 text-sm sm:grid-cols-2",children:[e.jsxs("div",{children:["الطالب: ",e.jsx("b",{children:l==null?void 0:l.name})]}),e.jsxs("div",{children:["المعلم: ",e.jsx("b",{children:(r==null?void 0:r.name)??"—"})]}),e.jsxs("div",{children:["الأكاديمية: ",e.jsx("b",{children:(p==null?void 0:p.name)??"—"})]}),e.jsxs("div",{children:["الجنسية: ",e.jsx("b",{children:(l==null?void 0:l.nationality)||"—"})]}),e.jsxs("div",{children:["المحفوظ: ",e.jsx("b",{children:(l==null?void 0:l.memorized)||"—"})]}),e.jsxs("div",{children:["تاريخ البداية: ",e.jsx("b",{children:l!=null&&l.start_date?t(l.start_date):"—"})]})]}),e.jsx("div",{className:"mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4",children:[{label:"حصص منفذة",value:v.done.length},{label:"حصص ملغاة",value:v.cancelled.length},{label:"نسبة الحضور",value:`${v.attendance}%`},{label:"متوسط التسميع",value:v.avgTasmi?v.avgTasmi.toFixed(1):"—"}].map(g=>e.jsxs("div",{className:"rounded-xl border border-border bg-muted/40 p-3 text-center",children:[e.jsx("div",{className:"font-display text-lg font-bold",children:g.value}),e.jsx("div",{className:"text-[11px] text-muted-foreground",children:g.label})]},g.label))}),e.jsxs("div",{className:"mt-5",children:[e.jsx("div",{className:"mb-2 font-semibold",children:"سجل الحفظ في الفترة"}),v.progress.length===0?e.jsx("p",{className:"text-xs text-muted-foreground",children:"لا يوجد تسجيل حفظ في هذه الفترة. سجّله من كراسة المتابعة."}):e.jsxs("table",{className:"w-full text-xs",children:[e.jsx("thead",{className:"text-muted-foreground",children:e.jsxs("tr",{className:"border-b border-border",children:[e.jsx("th",{className:"py-1 text-start",children:"التاريخ"}),e.jsx("th",{className:"py-1 text-start",children:"النوع"}),e.jsx("th",{className:"py-1 text-start",children:"المقطع"}),e.jsx("th",{className:"py-1 text-start",children:"التقييم"})]})}),e.jsx("tbody",{children:v.progress.slice(0,12).map(g=>e.jsxs("tr",{className:"border-b border-border/60",children:[e.jsx("td",{className:"py-1",children:t(g.date)}),e.jsx("td",{className:"py-1",children:g.kind==="sabaq"?"سابق":g.kind==="sabqi"?"سبقي":"منزل"}),e.jsxs("td",{className:"py-1",children:[g.surah||"—",g.from_ayah?` ${g.from_ayah}-${g.to_ayah??g.from_ayah}`:""]}),e.jsx("td",{className:"py-1",children:g.grade||"—"})]},g.id))})]})]}),e.jsxs("div",{className:"mt-5 grid gap-2 text-sm sm:grid-cols-3",children:[e.jsxs("div",{children:["الاشتراك الشهري: ",e.jsx("b",{children:s(v.fee)})]}),e.jsxs("div",{children:["المدفوع هذا الشهر: ",e.jsx("b",{children:s(v.paid)})]}),e.jsxs("div",{children:["المتبقي: ",e.jsx("b",{children:s(Math.max(0,v.fee-v.paid))})]})]}),e.jsxs("div",{className:"mt-6 flex items-center justify-between text-xs text-muted-foreground",children:[e.jsx("span",{children:"توقيع المعلم: ...................."}),e.jsxs("span",{className:"flex items-center gap-1",children:[e.jsx(ga,{className:"size-3"})," تقرير آلي من لوحة نور الدين"]})]})]})]}):e.jsx(F,{children:"أضف طالبًا أولًا من تاب نور الدين ثم ارجع للتقرير."})}const $t=a=>a.toISOString().slice(0,10),na=[{v:"sabaq",l:"سابق (جديد)"},{v:"sabqi",l:"سبقي (مراجعة قريبة)"},{v:"manzil",l:"منزل (مراجعة بعيدة)"}],Ut=["ممتاز","جيد جدًا","جيد","إعادة"];function Ht(){var g,d;const{data:a,save:t,remove:s}=G(),{formatDate:o}=K(),c=Z(),[n,h]=m.useState(((g=a.students[0])==null?void 0:g.id)??""),[l,r]=m.useState({date:$t(new Date),kind:"sabaq",surah:"",from_ayah:"",to_ayah:"",grade:"ممتاز",note:""}),p=m.useMemo(()=>a.progress.filter(i=>i.student_id===n).sort((i,u)=>u.date.localeCompare(i.date)),[a.progress,n]),v=m.useMemo(()=>({sabaq:p.filter(i=>i.kind==="sabaq").length,sabqi:p.filter(i=>i.kind==="sabqi").length,manzil:p.filter(i=>i.kind==="manzil").length}),[p]);if(!a.students.length)return e.jsx(F,{children:"أضف طالبًا أولًا من تاب نور الدين."});async function f(){if(!n)return c.error("اختر الطالب");if(!l.surah.trim())return c.error("اكتب اسم السورة أو المقطع");await t("progress",{student_id:n,date:l.date,kind:l.kind,surah:l.surah.trim(),from_ayah:l.from_ayah?Number(l.from_ayah):null,to_ayah:l.to_ayah?Number(l.to_ayah):null,grade:l.grade,note:l.note||null}),r({...l,surah:"",from_ayah:"",to_ayah:"",note:""}),c.success("تم تسجيل الحفظ")}return e.jsxs("div",{className:"space-y-4",children:[e.jsxs(M,{className:"no-print card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"تسجيل جديد"})}),e.jsxs(q,{className:"space-y-3",children:[e.jsxs("div",{className:"grid gap-3 sm:grid-cols-2 lg:grid-cols-3",children:[e.jsx(w,{label:"الطالب",children:e.jsx(L,{value:n,onValueChange:h,children:a.students.map(i=>e.jsx("option",{value:i.id,children:i.name},i.id))})}),e.jsx(w,{label:"التاريخ",children:e.jsx(C,{type:"date",value:l.date,onChange:i=>r({...l,date:i.target.value})})}),e.jsx(w,{label:"النوع",children:e.jsx(L,{value:l.kind,onValueChange:i=>r({...l,kind:i}),children:na.map(i=>e.jsx("option",{value:i.v,children:i.l},i.v))})}),e.jsx(w,{label:"السورة / المقطع",children:e.jsx(C,{value:l.surah,onChange:i=>r({...l,surah:i.target.value}),placeholder:"البقرة"})}),e.jsx(w,{label:"من آية",children:e.jsx(C,{type:"number",value:l.from_ayah,onChange:i=>r({...l,from_ayah:i.target.value})})}),e.jsx(w,{label:"إلى آية",children:e.jsx(C,{type:"number",value:l.to_ayah,onChange:i=>r({...l,to_ayah:i.target.value})})}),e.jsx(w,{label:"التقييم",children:e.jsx(L,{value:l.grade,onValueChange:i=>r({...l,grade:i}),children:Ut.map(i=>e.jsx("option",{value:i,children:i},i))})}),e.jsx(w,{label:"ملاحظة",className:"sm:col-span-2",children:e.jsx(Be,{value:l.note,onChange:i=>r({...l,note:i.target.value})})})]}),e.jsxs("div",{className:"flex gap-2",children:[e.jsxs(_,{onClick:f,children:[e.jsx(ie,{className:"size-4"})," تسجيل"]}),e.jsxs(_,{variant:"outline",onClick:()=>window.print(),children:[e.jsx(Ie,{className:"size-4"})," طباعة الكراسة"]})]})]})]}),e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsxs(E,{children:["كراسة ",((d=a.students.find(i=>i.id===n))==null?void 0:d.name)??""," · ",p.length," تسجيل"]})}),e.jsxs(q,{children:[e.jsxs("div",{className:"mb-3 flex flex-wrap gap-2 text-xs",children:[e.jsxs(Q,{tone:"gold",children:["سابق: ",v.sabaq]}),e.jsxs(Q,{children:["سبقي: ",v.sabqi]}),e.jsxs(Q,{children:["منزل: ",v.manzil]})]}),p.length===0?e.jsx(F,{children:"لا توجد تسجيلات بعد"}):e.jsx("div",{className:"overflow-x-auto",children:e.jsxs("table",{className:"w-full text-sm",children:[e.jsx("thead",{className:"text-xs text-muted-foreground",children:e.jsxs("tr",{className:"border-b border-border",children:[e.jsx("th",{className:"py-2 text-start",children:"التاريخ"}),e.jsx("th",{className:"py-2 text-start",children:"النوع"}),e.jsx("th",{className:"py-2 text-start",children:"المقطع"}),e.jsx("th",{className:"py-2 text-start",children:"التقييم"}),e.jsx("th",{className:"py-2 text-start",children:"ملاحظة"}),e.jsx("th",{className:"no-print py-2"})]})}),e.jsx("tbody",{children:p.map(i=>{var u;return e.jsxs("tr",{className:"border-b border-border/60",children:[e.jsx("td",{className:"py-2 whitespace-nowrap",children:o(i.date)}),e.jsx("td",{className:"py-2",children:((u=na.find(S=>S.v===i.kind))==null?void 0:u.l.split(" ")[0])??i.kind}),e.jsxs("td",{className:"py-2",children:[i.surah||"—",i.from_ayah?` ${i.from_ayah}-${i.to_ayah??i.from_ayah}`:""]}),e.jsx("td",{className:"py-2",children:i.grade||"—"}),e.jsx("td",{className:"py-2 text-xs text-muted-foreground",children:i.note||""}),e.jsx("td",{className:"no-print py-2",children:e.jsx(_,{size:"icon",variant:"ghost",onClick:()=>s("progress",i.id),children:e.jsx(le,{className:"size-4 text-destructive"})})})]},i.id)})})]})})]})]})]})}const Qt=a=>a.toISOString().slice(0,10);function Wt(){var B;const{data:a,save:t,remove:s}=G(),{formatDate:o}=K(),c=Z(),[n,h]=m.useState(((B=a.students[0])==null?void 0:B.id)??""),[l,r]=m.useState({surah:"",from_ayah:"",to_ayah:"",score:"8",note:""}),[p,v]=m.useState(!1),[f,g]=m.useState(0),[d,i]=m.useState(null),[u,S]=m.useState(null),x=m.useRef(null),N=m.useRef([]),k=m.useRef(null);m.useEffect(()=>()=>{k.current&&window.clearInterval(k.current),u&&URL.revokeObjectURL(u)},[u]);const y=a.tasmi.filter(b=>b.student_id===n).sort((b,R)=>R.date.localeCompare(b.date));if(!a.students.length)return e.jsx(F,{children:"أضف طالبًا أولًا من تاب نور الدين."});async function D(){try{const b=await navigator.mediaDevices.getUserMedia({audio:!0});N.current=[];const R=new MediaRecorder(b);R.ondataavailable=X=>{X.data.size&&N.current.push(X.data)},R.onstop=()=>{const X=new Blob(N.current,{type:"audio/webm"});i(X),S(URL.createObjectURL(X)),b.getTracks().forEach(Ce=>Ce.stop())},R.start(),x.current=R,v(!0),g(0),k.current=window.setInterval(()=>g(X=>X+1),1e3)}catch{c.error("مفيش إذن للميكروفون. اسمح للتطبيق بالميكروفون ثم جرّب تاني.")}}function j(){var b;(b=x.current)==null||b.stop(),v(!1),k.current&&window.clearInterval(k.current)}async function T(){if(!n)return c.error("اختر الطالب");await t("tasmi",{student_id:n,date:Qt(new Date),surah:l.surah||null,from_ayah:l.from_ayah?Number(l.from_ayah):null,to_ayah:l.to_ayah?Number(l.to_ayah):null,score:Number(l.score||0),note:l.note||null,duration_sec:f}),c.success("تم حفظ التسميع"),r({...l,note:""})}function V(){if(!u)return;const b=document.createElement("a");b.href=u,b.download=`tasmi-${n}-${Date.now()}.webm`,b.click()}return e.jsxs("div",{className:"space-y-4",children:[e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"تسميع جديد"})}),e.jsxs(q,{className:"space-y-3",children:[e.jsxs("div",{className:"grid gap-3 sm:grid-cols-2 lg:grid-cols-4",children:[e.jsx(w,{label:"الطالب",children:e.jsx(L,{value:n,onValueChange:h,children:a.students.map(b=>e.jsx("option",{value:b.id,children:b.name},b.id))})}),e.jsx(w,{label:"السورة",children:e.jsx(C,{value:l.surah,onChange:b=>r({...l,surah:b.target.value}),placeholder:"الملك"})}),e.jsx(w,{label:"من آية",children:e.jsx(C,{type:"number",value:l.from_ayah,onChange:b=>r({...l,from_ayah:b.target.value})})}),e.jsx(w,{label:"إلى آية",children:e.jsx(C,{type:"number",value:l.to_ayah,onChange:b=>r({...l,to_ayah:b.target.value})})}),e.jsx(w,{label:"الدرجة (0-10)",children:e.jsx(C,{type:"number",min:0,max:10,value:l.score,onChange:b=>r({...l,score:b.target.value})})}),e.jsx(w,{label:"ملاحظة",className:"sm:col-span-2 lg:col-span-3",children:e.jsx(Be,{value:l.note,onChange:b=>r({...l,note:b.target.value})})})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[p?e.jsxs(_,{variant:"destructive",onClick:j,children:[e.jsx(fa,{className:"size-4"})," إيقاف (",f," ث)"]}):e.jsxs(_,{onClick:D,children:[e.jsx(et,{className:"size-4"})," بدء التسجيل"]}),u&&e.jsx("audio",{src:u,controls:!0,className:"h-9 max-w-[240px]"}),u&&e.jsxs(_,{variant:"outline",onClick:V,children:[e.jsx(_e,{className:"size-4"})," تنزيل التسجيل"]}),e.jsxs(_,{variant:"outline",onClick:T,children:[e.jsx(at,{className:"size-4"})," حفظ التقييم"]})]}),e.jsx("p",{className:"text-[11px] text-muted-foreground",children:"التسجيل بيتحفظ على جهازك بس لو نزّلته. اللي بيتسجل في قاعدة البيانات هو التاريخ والدرجة والملاحظة."})]})]}),e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsxs(E,{children:["سجل التسميع (",y.length,")"]})}),e.jsx(q,{children:y.length===0?e.jsx(F,{children:"لا يوجد تسميع مسجل لهذا الطالب"}):e.jsx("div",{className:"space-y-2",children:y.map(b=>e.jsxs("div",{className:"flex items-center justify-between rounded-lg border border-border px-3 py-2",children:[e.jsxs("div",{className:"min-w-0",children:[e.jsxs("div",{className:"truncate text-sm",children:[b.surah||"تسميع",b.from_ayah?` · ${b.from_ayah}-${b.to_ayah??b.from_ayah}`:""]}),e.jsxs("div",{className:"text-[11px] text-muted-foreground",children:[o(b.date),b.duration_sec?` · ${b.duration_sec} ث`:"",b.note?` · ${b.note}`:""]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs(Q,{tone:Number(b.score)>=8?"ok":Number(b.score)>=5?"gold":"danger",children:[b.score,"/10"]}),e.jsx(_,{size:"icon",variant:"ghost",onClick:()=>s("tasmi",b.id),children:e.jsx(le,{className:"size-4 text-destructive"})})]})]},b.id))})})]})]})}let Ne=null,Ee=null;function $e(){return Ne?Promise.resolve(Ne):(Ee||(Ee=fetch("./quran.json").then(a=>a.json()).then(a=>(Ne=a,a)).catch(()=>Vt())),Ee)}async function Vt(){var o;const t=await(await fetch("https://api.alquran.cloud/v1/quran/quran-uthmani")).json(),s=(((o=t==null?void 0:t.data)==null?void 0:o.surahs)??[]).map(c=>({n:c.number,name:c.name,en:c.englishName,ayahs:(c.ayahs??[]).map(n=>n.text)}));return Ne=s,s}const sa=a=>String(a).padStart(3,"0");function ra(a,t,s="Husary_128kbps"){return`https://everyayah.com/data/${s}/${sa(a)}${sa(t)}.mp3`}const ia=[{id:"Husary_128kbps",name:"محمود خليل الحصري"},{id:"Husary_Mujawwad_64kbps",name:"الحصري - مجود"},{id:"Abdul_Basit_Murattal_64kbps",name:"عبد الباسط عبد الصمد"},{id:"Minshawy_Murattal_128kbps",name:"محمد صديق المنشاوي"}];function Yt(){const[a,t]=m.useState(null),[s,o]=m.useState(""),[c,n]=m.useState(1),[h,l]=m.useState("1"),[r,p]=m.useState("7"),[v,f]=m.useState(ia[0].id),[g,d]=m.useState(null),i=m.useRef(null);m.useEffect(()=>{$e().then(t).catch(()=>o("تعذّر تحميل نص المصحف من ملف التطبيق."))},[]);const u=a==null?void 0:a.find(N=>N.n===c),S=m.useMemo(()=>{if(!u)return[];const N=Math.max(1,Number(h)||1),k=Math.min(u.ayahs.length,Number(r)||u.ayahs.length),y=[];for(let D=N;D<=k&&D-N<40;D+=1)y.push(D);return y},[u,h,r]);function x(N){i.current||(i.current=new Audio);const k=i.current;k.src=ra(c,N,v),k.play().then(()=>d(N)).catch(()=>d(null)),k.onended=()=>{const y=S.indexOf(N),D=S[y+1];D?x(D):d(null)}}return s?e.jsx(F,{children:s}):a?e.jsxs("div",{className:"space-y-4",children:[e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"اختيار الآيات"})}),e.jsxs(q,{className:"grid gap-3 sm:grid-cols-2 lg:grid-cols-4",children:[e.jsx(w,{label:"السورة",children:e.jsx(L,{value:String(c),onValueChange:N=>{var y;const k=Number(N);n(k),l("1"),p(String(((y=a.find(D=>D.n===k))==null?void 0:y.ayahs.length)??1))},children:a.map(N=>e.jsxs("option",{value:N.n,children:[N.n,". ",N.name]},N.n))})}),e.jsx(w,{label:"من آية",children:e.jsx(C,{type:"number",value:h,onChange:N=>l(N.target.value)})}),e.jsx(w,{label:"إلى آية",children:e.jsx(C,{type:"number",value:r,onChange:N=>p(N.target.value)})}),e.jsx(w,{label:"القارئ",children:e.jsx(L,{value:v,onValueChange:f,children:ia.map(N=>e.jsx("option",{value:N.id,children:N.name},N.id))})})]})]}),e.jsxs(M,{className:"card-shadow",children:[e.jsxs(P,{className:"flex flex-row items-center justify-between pb-3",children:[e.jsxs(E,{children:[u==null?void 0:u.name," · ",S.length," آية"]}),e.jsxs("div",{className:"flex gap-2",children:[e.jsxs(_,{size:"sm",onClick:()=>S[0]&&x(S[0]),children:[e.jsx(Ye,{className:"size-4"})," تشغيل الكل"]}),e.jsxs(_,{size:"sm",variant:"outline",onClick:()=>{var N;(N=i.current)==null||N.pause(),d(null)},children:[e.jsx(Je,{className:"size-4"})," إيقاف"]})]})]}),e.jsxs(q,{className:"space-y-2",children:[S.map(N=>e.jsxs("div",{className:"flex items-start gap-3 rounded-lg border border-border px-3 py-2",children:[e.jsx("span",{className:"mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-gold/15 text-[11px] font-bold text-primary",children:N}),e.jsx("p",{className:"flex-1 font-display text-lg leading-loose",children:u==null?void 0:u.ayahs[N-1]}),e.jsxs("div",{className:"flex shrink-0 gap-1",children:[e.jsx(_,{size:"icon",variant:g===N?"primary":"ghost",onClick:()=>x(N),children:g===N?e.jsx(Je,{className:"size-4"}):e.jsx(Ye,{className:"size-4"})}),e.jsx("a",{href:ra(c,N,v),target:"_blank",rel:"noreferrer",className:"grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted",title:"تنزيل MP3",children:e.jsx(_e,{className:"size-4"})})]})]},N)),S.length>=40&&e.jsxs("p",{className:"flex items-center gap-1 text-[11px] text-muted-foreground",children:[e.jsx(tt,{className:"size-3"})," بيتعرض 40 آية في المرة. قلّل المدى لو عايز باقي الآيات."]})]})]})]}):e.jsx(F,{children:"جارٍ تحميل المصحف…"})}const be=["ا","ب","ت","ث","ج","ح","خ","د"];function pe(a){const t=[...a];for(let s=t.length-1;s>0;s-=1){const o=Math.floor(Math.random()*(s+1));[t[s],t[o]]=[t[o],t[s]]}return t}function Jt(){const[a,t]=m.useState("surah"),[s,o]=m.useState(null),[c,n]=m.useState({right:0,wrong:0}),[h,l]=m.useState(0);m.useEffect(()=>{$e().then(o).catch(()=>o(null))},[]);const r=m.useMemo(()=>{if(!s)return null;const d=s[Math.floor(Math.random()*s.length)],i=d.ayahs[0].replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/,"").slice(0,90);if(a==="surah"){const u=pe(s.filter(S=>S.n!==d.n)).slice(0,3).map(S=>S.name);return{q:`﴿${i}…﴾`,answer:d.name,options:pe([d.name,...u])}}if(a==="ayahs"){const u=d.ayahs.length,S=new Set([u]);for(;S.size<4;){const x=Math.max(1,Math.round(u*(Math.random()*.8-.4))),N=Math.max(3,u+x);N!==u&&S.add(N)}return{q:`كم عدد آيات ${d.name}؟`,answer:String(u),options:pe([...S].map(String))}}return null},[s,a,h]),[p,v]=m.useState(null);function f(d){p||!r||(v(d),n(i=>d===r.answer?{...i,right:i.right+1}:{...i,wrong:i.wrong+1}))}function g(){v(null),l(d=>d+1)}return a!=="memory"&&!s?e.jsx(F,{children:"جارٍ تحميل بيانات اللعبة…"}):e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{className:"flex flex-wrap gap-2",children:[[["surah","خمّن السورة"],["ayahs","عدد الآيات"],["memory","ذاكرة الحروف"]].map(([d,i])=>e.jsx(_,{variant:a===d?"primary":"outline",size:"sm",onClick:()=>{t(d),v(null)},children:i},d)),e.jsxs(Q,{tone:"ok",children:["صح: ",c.right]}),e.jsxs(Q,{tone:"danger",children:["غلط: ",c.wrong]})]}),a==="memory"?e.jsx(Gt,{}):e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"السؤال"})}),e.jsxs(q,{className:"space-y-4",children:[e.jsx("p",{className:"font-display text-xl leading-loose",children:r==null?void 0:r.q}),e.jsx("div",{className:"grid gap-2 sm:grid-cols-2",children:r==null?void 0:r.options.map(d=>{const i=p?d===r.answer?"right":d===p?"wrong":"idle":"idle";return e.jsxs("button",{onClick:()=>f(d),className:"flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors "+(i==="right"?"border-success/60 bg-success/10":i==="wrong"?"border-destructive/60 bg-destructive/10":"border-border bg-card hover:border-gold/50"),children:[e.jsx("span",{children:d}),i==="right"&&e.jsx(da,{className:"size-4 text-success"}),i==="wrong"&&e.jsx(ma,{className:"size-4 text-destructive"})]},d)})}),p&&e.jsxs(_,{onClick:g,children:[e.jsx(ja,{className:"size-4"})," سؤال آخر"]})]})]})]})}function Gt(){const[a,t]=m.useState(()=>pe([...be,...be]).map((r,p)=>({id:p,letter:r,open:!1,done:!1}))),[s,o]=m.useState([]),[c,n]=m.useState(0);function h(r){const p=a.find(g=>g.id===r);if(!p||p.open||p.done||s.length===2)return;const v=a.map(g=>g.id===r?{...g,open:!0}:g),f=[...s,r];if(t(v),o(f),f.length===2){n(i=>i+1);const[g,d]=f.map(i=>v.find(u=>u.id===i));g.letter===d.letter?(t(v.map(i=>i.letter===g.letter?{...i,done:!0,open:!0}:i)),o([])):window.setTimeout(()=>{t(i=>i.map(u=>u.open&&!u.done?{...u,open:!1}:u)),o([])},700)}}const l=a.every(r=>r.done);return e.jsxs(M,{className:"card-shadow",children:[e.jsxs(P,{className:"flex flex-row items-center justify-between pb-3",children:[e.jsxs(E,{children:["ذاكرة الحروف (",c," محاولة)"]}),e.jsxs(_,{size:"sm",variant:"outline",onClick:()=>{t(pe([...be,...be]).map((r,p)=>({id:p,letter:r,open:!1,done:!1}))),o([]),n(0)},children:[e.jsx(ja,{className:"size-4"})," من جديد"]})]}),e.jsxs(q,{children:[e.jsx("div",{className:"grid grid-cols-4 gap-2",children:a.map(r=>e.jsx("button",{onClick:()=>h(r.id),className:"grid aspect-square place-items-center rounded-xl border font-display text-2xl transition-colors "+(r.open||r.done?"border-gold/60 bg-gold/15":"border-border bg-muted/50 text-transparent"),children:r.open||r.done?r.letter:"•"},r.id))}),l&&e.jsxs("p",{className:"mt-3 text-sm font-semibold text-primary",children:["خلصت اللوح في ",c," محاولة 🎉"]})]})]})}const Kt=a=>a.toISOString().slice(0,10),la=[{v:"link",l:"ربط (تثبيت المحفوظ الجديد بالقديم)"},{v:"stop",l:"توقف (سبب انقطاع الطالب)"},{v:"reminder",l:"تذكير (متابعة أو موعد)"}];function Xt(){var g;const{data:a,save:t,remove:s}=G(),{formatDate:o}=K(),c=Z(),[n,h]=m.useState({student_id:((g=a.students[0])==null?void 0:g.id)??"",title:"",kind:"link",date:Kt(new Date),note:""}),l=m.useMemo(()=>[...a.reminders].sort((d,i)=>i.date.localeCompare(d.date)),[a.reminders]),r=l.filter(d=>!d.done),p=l.filter(d=>d.done),v=d=>{var i;return((i=a.students.find(u=>u.id===d))==null?void 0:i.name)??"عام"};async function f(){if(!n.title.trim())return c.error("اكتب العنوان");await t("reminders",{...n,student_id:n.student_id||null,done:!1,note:n.note||null}),h({...n,title:"",note:""}),c.success("تمت الإضافة")}return e.jsxs("div",{className:"space-y-4",children:[e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"إضافة متابعة"})}),e.jsxs(q,{className:"space-y-3",children:[e.jsxs("div",{className:"grid gap-3 sm:grid-cols-2 lg:grid-cols-4",children:[e.jsx(w,{label:"النوع",children:e.jsx(L,{value:n.kind,onValueChange:d=>h({...n,kind:d}),children:la.map(d=>e.jsx("option",{value:d.v,children:d.l},d.v))})}),e.jsx(w,{label:"الطالب (اختياري)",children:e.jsxs(L,{value:n.student_id,onValueChange:d=>h({...n,student_id:d}),children:[e.jsx("option",{value:"",children:"عام"}),a.students.map(d=>e.jsx("option",{value:d.id,children:d.name},d.id))]})}),e.jsx(w,{label:"التاريخ",children:e.jsx(C,{type:"date",value:n.date,onChange:d=>h({...n,date:d.target.value})})}),e.jsx(w,{label:"العنوان",children:e.jsx(C,{value:n.title,onChange:d=>h({...n,title:d.target.value}),placeholder:"مثال: ربط البقرة 1-20 بالجزء الأول"})}),e.jsx(w,{label:"ملاحظة",className:"sm:col-span-2 lg:col-span-3",children:e.jsx(Be,{value:n.note,onChange:d=>h({...n,note:d.target.value})})})]}),e.jsxs(_,{onClick:f,children:[e.jsx(ie,{className:"size-4"})," إضافة"]})]})]}),e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsxs(E,{children:["متابعات مفتوحة (",r.length,")"]})}),e.jsxs(q,{className:"space-y-2",children:[r.length===0&&e.jsx(F,{children:"لا توجد متابعات مفتوحة"}),r.map(d=>{var i;return e.jsxs("div",{className:"flex items-start justify-between gap-3 rounded-lg border border-border px-3 py-2",children:[e.jsxs("div",{className:"min-w-0",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx(Q,{tone:d.kind==="stop"?"danger":d.kind==="link"?"gold":"muted",children:((i=la.find(u=>u.v===d.kind))==null?void 0:i.l.split(" ")[0])??d.kind}),e.jsx("span",{className:"truncate text-sm",children:d.title})]}),e.jsxs("div",{className:"text-[11px] text-muted-foreground",children:[v(d.student_id)," · ",o(d.date),d.note?` · ${d.note}`:""]})]}),e.jsxs("div",{className:"flex shrink-0 items-center gap-1",children:[e.jsx(_,{size:"icon",variant:"ghost",onClick:()=>t("reminders",{...d,done:!0}),title:"تم",children:e.jsx(nt,{className:"size-4 text-success"})}),e.jsx(_,{size:"icon",variant:"ghost",onClick:()=>s("reminders",d.id),children:e.jsx(le,{className:"size-4 text-destructive"})})]})]},d.id)})]})]}),p.length>0&&e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsxs(E,{children:["تمت (",p.length,")"]})}),e.jsx(q,{className:"space-y-2",children:p.map(d=>e.jsxs("div",{className:"flex items-center justify-between rounded-lg border border-border/60 px-3 py-2 text-sm text-muted-foreground",children:[e.jsxs("span",{className:"flex items-center gap-2",children:[e.jsx(st,{className:"size-3 text-success"}),e.jsx("span",{className:"line-through",children:d.title})]}),e.jsx(_,{size:"icon",variant:"ghost",onClick:()=>s("reminders",d.id),children:e.jsx(le,{className:"size-4 text-destructive"})})]},d.id))})]})]})}const ca=[{v:"portrait",l:"طولي 720×1280 (ستوري)",w:720,h:1280},{v:"square",l:"مربع 1080×1080",w:1080,h:1080},{v:"wide",l:"عرضي 1280×720",w:1280,h:720}];function Zt(){const a=Z(),[t,s]=m.useState(null),[o,c]=m.useState(1),[n,h]=m.useState("1"),[l,r]=m.useState("3"),[p,v]=m.useState("portrait"),[f,g]=m.useState("أكاديمية نور الدين"),[d,i]=m.useState(null),[u,S]=m.useState(null),[x,N]=m.useState(!1),[k,y]=m.useState(null),D=m.useRef(null),j=m.useRef(null),T=m.useRef(null),V=m.useRef(0);m.useEffect(()=>{$e().then(s).catch(()=>s(null))},[]);const B=t==null?void 0:t.find(A=>A.n===o),b=m.useMemo(()=>{if(!B)return"";const A=Math.max(1,Number(n)||1),O=Math.min(B.ayahs.length,Number(l)||A);return B.ayahs.slice(A-1,O).join(" ﴿"+O+"﴾ ")},[B,n,l]),R=ca.find(A=>A.v===p);m.useEffect(()=>{const A=D.current;A&&(A.width=R.w,A.height=R.h,X())},[R.w,R.h,b,f,d]);function X(A=0){const O=D.current,z=O==null?void 0:O.getContext("2d");if(!O||!z)return;const{width:I,height:U}=O;z.clearRect(0,0,I,U);const de=z.createLinearGradient(0,0,I,U);if(de.addColorStop(0,"#FBF8F0"),de.addColorStop(1,"#F3E9D2"),z.fillStyle=de,z.fillRect(0,0,I,U),d){const Y=new Image;if(Y.src=d,Y.complete){const re=Math.max(I/Y.width,U/Y.height),He=Y.width*re,Qe=Y.height*re;z.drawImage(Y,(I-He)/2,(U-Qe)/2,He,Qe),z.fillStyle="rgba(0,0,0,0.45)",z.fillRect(0,0,I,U)}}const te=!!d;z.direction="rtl",z.textAlign="center",z.fillStyle=te?"#FFFFFF":"#B78A2E",z.font=`bold ${Math.round(I/18)}px Amiri, serif`,z.fillText(f,I/2,Math.round(U*.14));const fe=Math.round(I/20);z.font=`${fe}px Amiri, "Scheherazade New", serif`,z.fillStyle=te?"#FFFFFF":"#2B2B2B";const ke=I*.84,je=(b||"اكتب الآيات أو النص").split(" "),$=[];let H="";je.forEach(Y=>{const re=H?`${H} ${Y}`:Y;z.measureText(re).width>ke?($.push(H),H=Y):H=re}),H&&$.push(H);const ue=fe*1.9,Ae=U/2-$.length*ue/2+ue/2;$.forEach((Y,re)=>z.fillText(Y,I/2,Ae+re*ue)),z.fillStyle=te?"rgba(255,255,255,0.35)":"rgba(183,138,46,0.25)",z.fillRect(I*.1,U-90,I*.8,8),z.fillStyle="#B78A2E",z.fillRect(I*.1,U-90,I*.8*A,8)}async function Ce(){const A=D.current;if(!A)return;if(!u)return a.error("اختر ملف صوت (MP3) الأول");const O=A.captureStream(30);let z=null;try{z=new AudioContext;const $=j.current,H=z.createMediaElementSource($),ue=z.createMediaStreamDestination();H.connect(ue),H.connect(z.destination),ue.stream.getAudioTracks().forEach(Ae=>O.addTrack(Ae))}catch{a.error("تعذّر تجهيز الصوت داخل الفيديو.")}const I=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm"].find($=>typeof MediaRecorder<"u"&&MediaRecorder.isTypeSupported($))||"",U=new MediaRecorder(O,I?{mimeType:I}:void 0),de=[];U.ondataavailable=$=>{$.data.size&&de.push($.data)},U.onstop=()=>{const $=I.includes("mp4")?"video/mp4":"video/webm",H=new Blob(de,{type:$});y({url:URL.createObjectURL(H),name:`nur-video-${Date.now()}.${$.includes("mp4")?"mp4":"webm"}`}),N(!1),z==null||z.close()},T.current=U,U.start(500),N(!0);const te=j.current,fe=te.duration||20,ke=performance.now(),je=()=>{var H;const $=Math.min(1,(performance.now()-ke)/(fe*1e3));X($),$<1&&((H=T.current)==null?void 0:H.state)==="recording"&&(V.current=requestAnimationFrame(je))};te.currentTime=0,te.play().catch(()=>{}),V.current=requestAnimationFrame(je),te.onended=()=>Ue()}function Ue(){var A,O;cancelAnimationFrame(V.current),(A=j.current)==null||A.pause(),((O=T.current)==null?void 0:O.state)==="recording"&&T.current.stop()}return t?e.jsxs("div",{className:"space-y-4",children:[e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"إعداد الفيديو"})}),e.jsxs(q,{className:"space-y-3",children:[e.jsxs("div",{className:"grid gap-3 sm:grid-cols-2 lg:grid-cols-4",children:[e.jsx(w,{label:"السورة",children:e.jsx(L,{value:String(o),onValueChange:A=>{c(Number(A)),h("1"),r("3")},children:t.map(A=>e.jsxs("option",{value:A.n,children:[A.n,". ",A.name]},A.n))})}),e.jsx(w,{label:"من آية",children:e.jsx(C,{type:"number",value:n,onChange:A=>h(A.target.value)})}),e.jsx(w,{label:"إلى آية",children:e.jsx(C,{type:"number",value:l,onChange:A=>r(A.target.value)})}),e.jsx(w,{label:"المقاس",children:e.jsx(L,{value:p,onValueChange:v,children:ca.map(A=>e.jsx("option",{value:A.v,children:A.l},A.v))})}),e.jsx(w,{label:"العنوان أعلى الفيديو",children:e.jsx(C,{value:f,onChange:A=>g(A.target.value)})}),e.jsx(w,{label:"صوت (MP3)",className:"sm:col-span-2",children:e.jsx("input",{type:"file",accept:"audio/*",className:"block w-full text-xs",onChange:A=>{var I;const O=(I=A.target.files)==null?void 0:I[0];if(!O)return;const z=URL.createObjectURL(O);S(z),j.current&&(j.current.src=z)}})}),e.jsx(w,{label:"صورة خلفية (اختياري)",children:e.jsxs("label",{className:"flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-input px-3 text-xs text-muted-foreground",children:[e.jsx(rt,{className:"size-4"}),d?"تم اختيار صورة":"اختر صورة",e.jsx("input",{type:"file",accept:"image/*",className:"hidden",onChange:A=>{var I;const O=(I=A.target.files)==null?void 0:I[0];if(!O)return;const z=new FileReader;z.onload=()=>i(String(z.result)),z.readAsDataURL(O)}})]})})]}),e.jsxs("div",{className:"flex flex-wrap gap-2",children:[x?e.jsxs(_,{variant:"destructive",onClick:Ue,children:[e.jsx(fa,{className:"size-4"})," إيقاف"]}):e.jsxs(_,{onClick:Ce,children:[e.jsx(pa,{className:"size-4"})," إنشاء الفيديو"]}),k&&e.jsx("a",{href:k.url,download:k.name,className:"inline-flex",children:e.jsxs(_,{variant:"outline",children:[e.jsx(_e,{className:"size-4"})," تنزيل ",k.name.endsWith("mp4")?"MP4":"WEBM"]})})]}),e.jsx("p",{className:"text-[11px] text-muted-foreground",children:"المتصفح بيختار أفضل صيغة متاحة على جهازك. لو ظهر WEBM فده لأن المتصفح مش بيدعم تسجيل MP4 مباشرة، والفيديو بيشتغل عادي."})]})]}),e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"المعاينة"})}),e.jsx(q,{className:"flex justify-center",children:e.jsx("canvas",{ref:D,className:"max-h-[520px] w-auto max-w-full rounded-xl border border-border"})})]}),e.jsx("audio",{ref:j,src:u??void 0,className:"hidden"}),k&&e.jsx("video",{src:k.url,controls:!0,className:"mx-auto max-h-[420px] rounded-xl border border-border"})]}):e.jsx(F,{children:"جارٍ تحميل النص…"})}const Aa=()=>new Date().toISOString().slice(0,10);function oa(){return e.jsxs(ae,{to:"/home",className:"mb-3 inline-flex items-center gap-1 text-xs text-primary",children:[e.jsx(ga,{className:"size-3"})," العودة إلى الرئيسية"]})}function en(){const a=m.useRef(null),t=m.useRef(!1),[s,o]=m.useState("#2B2B2B");m.useEffect(()=>{const n=a.current;if(!n)return;const h=n.getContext("2d");h&&(n.width=n.offsetWidth,n.height=420,h.fillStyle="#ffffff",h.fillRect(0,0,n.width,n.height),h.lineWidth=2.5,h.lineCap="round")},[]);function c(n){const h=n.currentTarget.getBoundingClientRect();return{x:n.clientX-h.left,y:n.clientY-h.top}}return e.jsxs(M,{className:"card-shadow",children:[e.jsxs(P,{className:"flex flex-row items-center justify-between pb-3",children:[e.jsx(E,{children:"سبورة نور الدين"}),e.jsxs("div",{className:"flex items-center gap-2",children:[["#2B2B2B","#B78A2E","#2f6f4f","#c0392b","#2c5aa0"].map(n=>e.jsx("button",{onClick:()=>o(n),className:"size-6 rounded-full ring-2 ring-offset-1",style:{background:n,boxShadow:s===n?"0 0 0 2px #C9A227":"none"}},n)),e.jsxs(_,{variant:"outline",size:"sm",onClick:()=>{const n=a.current,h=n==null?void 0:n.getContext("2d");n&&h&&(h.fillStyle="#fff",h.fillRect(0,0,n.width,n.height))},children:[e.jsx(it,{className:"size-4"})," مسح"]})]})]}),e.jsx(q,{children:e.jsx("canvas",{ref:a,className:"w-full touch-none rounded-xl border border-border bg-white",onPointerDown:n=>{var r;t.current=!0;const h=(r=a.current)==null?void 0:r.getContext("2d");if(!h)return;const l=c(n);h.beginPath(),h.moveTo(l.x,l.y)},onPointerMove:n=>{var r;if(!t.current)return;const h=(r=a.current)==null?void 0:r.getContext("2d");if(!h)return;const l=c(n);h.strokeStyle=s,h.lineTo(l.x,l.y),h.stroke()},onPointerUp:()=>{t.current=!1},onPointerLeave:()=>{t.current=!1}})})]})}function an(){const{data:a,save:t,remove:s}=G(),o=Z(),[c,n]=m.useState(""),[h,l]=m.useState(""),r=Aa(),p=a.tasks.filter(f=>f.date===r);async function v(){if(!c.trim())return o.error("اكتب المهمة");await t("tasks",{title:c,section:h,date:r,done:!1}),n("")}return e.jsxs(M,{className:"card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsxs(E,{children:["مهام اليوم (",p.length,")"]})}),e.jsxs(q,{className:"space-y-3",children:[e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsx(C,{placeholder:"مهمة جديدة",value:c,onChange:f=>n(f.target.value),className:"flex-1"}),e.jsx(C,{placeholder:"القسم",value:h,onChange:f=>l(f.target.value),className:"w-32"}),e.jsxs(_,{onClick:v,children:[e.jsx(ie,{className:"size-4"})," إضافة"]})]}),p.length===0&&e.jsx(F,{children:"لا توجد مهام غير منجزة اليوم"}),p.map(f=>e.jsxs("div",{className:"flex items-center justify-between rounded-lg border border-border px-3 py-2",children:[e.jsxs("label",{className:"flex flex-1 items-center gap-2 text-sm",children:[e.jsx("input",{type:"checkbox",checked:f.done,onChange:g=>t("tasks",{...f,done:g.target.checked})}),e.jsx("span",{className:f.done?"line-through text-muted-foreground":"",children:f.title})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[f.section&&e.jsx(Q,{children:f.section}),e.jsx(_,{size:"icon",variant:"ghost",onClick:()=>s("tasks",f.id),children:e.jsx(le,{className:"size-4 text-destructive"})})]})]},f.id))]})]})}function tn(){const{data:a,save:t}=G(),{formatDate:s}=K(),[o,c]=m.useState({student_name:"",teacher_name:"",date:Aa(),title:"شهادة تقدير",body:"هذه الشهادة تقديرًا لتميزه في حفظ كتاب الله"});return e.jsxs("div",{className:"space-y-4",children:[e.jsxs(M,{className:"no-print card-shadow",children:[e.jsx(P,{className:"pb-3",children:e.jsx(E,{children:"بيانات الشهادة"})}),e.jsxs(q,{className:"space-y-3",children:[e.jsxs("div",{className:"grid gap-3 sm:grid-cols-2",children:[e.jsx(w,{label:"اسم الطالب",children:e.jsx(C,{value:o.student_name,onChange:n=>c({...o,student_name:n.target.value})})}),e.jsx(w,{label:"اسم المعلم",children:e.jsx(C,{value:o.teacher_name,onChange:n=>c({...o,teacher_name:n.target.value})})}),e.jsx(w,{label:"العنوان",children:e.jsx(C,{value:o.title,onChange:n=>c({...o,title:n.target.value})})}),e.jsx(w,{label:"التاريخ",children:e.jsx(C,{type:"date",value:o.date,onChange:n=>c({...o,date:n.target.value})})})]}),e.jsxs("div",{className:"flex flex-wrap gap-2",children:[e.jsxs(_,{onClick:()=>window.print(),children:[e.jsx(Ie,{className:"size-4"})," طباعة"]}),e.jsxs(_,{variant:"outline",onClick:async()=>{await t("certificates",o)},children:["حفظ في السجل (",a.certificates.length,")"]})]})]})]}),e.jsxs("div",{className:"print-sheet rounded-2xl border-[6px] border-gold bg-[#fffdf6] p-10 text-center",children:[e.jsx("div",{className:"font-display text-2xl font-bold text-primary",children:"أكاديمية نور الدين"}),e.jsx("div",{className:"mt-1 text-xs text-muted-foreground",children:"لتحفيظ القرآن الكريم والأحكام الشرعية"}),e.jsx("div",{className:"my-8 font-display text-3xl font-bold",children:o.title}),e.jsx("p",{className:"text-sm",children:"تتشرف أكاديمية نور الدين بمنح الطالب"}),e.jsx("div",{className:"my-4 font-display text-2xl font-bold text-gold",children:o.student_name||"اسم الطالب"}),e.jsx("p",{className:"mx-auto max-w-md text-sm leading-relaxed",children:o.body}),e.jsxs("div",{className:"mt-10 flex items-end justify-between text-xs",children:[e.jsxs("div",{children:["المعلم: ",o.teacher_name||".........."]}),e.jsxs("div",{children:["التاريخ: ",s(o.date)]})]})]})]})}function nn(){const{slug:a=""}=qa(),t=ka.find(s=>s.slug===a);return t?e.jsxs("div",{children:[e.jsx(oa,{}),e.jsx(oe,{title:t.title,subtitle:t.desc}),a==="quran"&&e.jsx(Ft,{}),a==="whiteboard"&&e.jsx(en,{}),a==="tasks"&&e.jsx(an,{}),a==="certificates"&&e.jsx(tn,{}),a==="follow-up"&&e.jsx(Bt,{}),a==="follow-up-book"&&e.jsx(Ht,{}),a==="tasmi"&&e.jsx(Wt,{}),a==="ayat-mp3"&&e.jsx(Yt,{}),a==="games"&&e.jsx(Jt,{}),a==="links"&&e.jsx(Xt,{}),a==="video-maker"&&e.jsx(Zt,{}),!t.ready&&e.jsx(M,{className:"card-shadow",children:e.jsxs(q,{className:"p-8 text-center",children:[e.jsx(t.icon,{className:"mx-auto size-8 text-gold"}),e.jsxs("div",{className:"mt-3 font-display text-lg font-bold",children:[t.title," - قريبًا"]}),e.jsx("p",{className:"mt-1 text-xs text-muted-foreground",children:"هذه الأداة قيد التنفيذ وستصل في تحديث قريب."})]})})]}):e.jsxs("div",{children:[e.jsx(oa,{}),e.jsx(F,{children:"الأداة غير موجودة"})]})}function sn(){return e.jsx(Nt,{children:e.jsxs(Ta,{children:[e.jsx(ee,{path:"/",element:e.jsx(We,{to:"/home",replace:!0})}),e.jsx(ee,{path:"/home",element:e.jsx(Mt,{})}),e.jsx(ee,{path:"/academy",element:e.jsx(qt,{})}),e.jsx(ee,{path:"/academies",element:e.jsx(Tt,{})}),e.jsx(ee,{path:"/calendar",element:e.jsx(Pt,{})}),e.jsx(ee,{path:"/salaries",element:e.jsx(Et,{})}),e.jsx(ee,{path:"/settings",element:e.jsx(Dt,{})}),e.jsx(ee,{path:"/tools/:slug",element:e.jsx(nn,{})}),e.jsx(ee,{path:"*",element:e.jsx(We,{to:"/home",replace:!0})})]})})}const rn=za;"serviceWorker"in navigator&&window.addEventListener("load",()=>{navigator.serviceWorker.register("./sw.js").catch(()=>{})});ot.createRoot(document.getElementById("root")).render(e.jsx(m.StrictMode,{children:e.jsx(rn,{children:e.jsx(kt,{children:e.jsx(vt,{children:e.jsx(wt,{children:e.jsx(St,{children:e.jsx(sn,{})})})})})})}));window.__dhBooted=!0;
