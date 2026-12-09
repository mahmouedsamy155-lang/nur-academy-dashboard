#!/usr/bin/env python3
# يبني modules/enhance/finance-engine.js من كود التطبيق القديم نفسه.
# بياخد دوال المحرك المالي بتبعياتها (إغلاق متعدّي) وينسخها حرفيًا، فالأرقام بتطلع من نفس الكود.
import io, re, os, json, sys

DIR = '/tmp/oldapp'
OUT = '/tmp/patchtest/modules/enhance/finance-engine.js'

dist = io.open(DIR + '/dist-BxTyK_L_.js', encoding='utf-8').read()
lc = io.open(DIR + '/LessonCounter-SPWsgM5_.js', encoding='utf-8').read()

# خريطة التصدير: اسم مستعار → اسم داخلي
em = re.search(r'export\s*\{([^}]*)\}', dist)
alias = {}
for part in em.group(1).split(','):
    b = part.strip().split(' as ')
    if len(b) == 2:
        alias[b[1].strip()] = b[0].strip()

def depth_map(src):
    """عمق الأقواس عند كل حرف (مع تجاهل النصوص)"""
    dep = [0] * len(src)
    d = 0
    i = 0
    n = len(src)
    while i < n:
        ch = src[i]
        if ch in '"\'"`':
            q = ch
            i += 1
            while i < n:
                if src[i] == '\\':
                    i += 2
                    continue
                if src[i] == q:
                    break
                i += 1
            i += 1
            continue
        if ch == '{':
            d += 1
        elif ch == '}':
            d -= 1
        dep[i] = d
        i += 1
    return dep


def defs_of(src):
    """التعريفات على المستوى الأعلى فقط: name → (start, end, text)"""
    out = {}
    dep = depth_map(src)
    for m in re.finditer(r'\bfunction\s+([A-Za-z_$][\w$]*)\s*\(', src):
        name = m.group(1)
        i = m.start()
        if dep[i] != 0: continue
        # نلاقي قوس الباراميترز ونقفله، وبعده يبدأ جسم الدالة
        pi = m.end() - 1
        depth2 = 0
        k2 = pi
        while k2 < len(src):
            if src[k2] == '(': depth2 += 1
            elif src[k2] == ')':
                depth2 -= 1
                if depth2 == 0: break
            k2 += 1
        j = src.index('{', k2)
        depth = 0
        k = j
        while k < len(src):
            if src[k] == '{': depth += 1
            elif src[k] == '}':
                depth -= 1
                if depth == 0:
                    k += 1
                    break
            k += 1
        out[name] = (i, k, src[i:k])
    for m in re.finditer(r'\b(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=', src):
        name = m.group(1)
        if name in out: continue
        i = m.start()
        if dep[i] != 0: continue
        k = m.end()
        depth = 0
        while k < len(src):
            ch = src[k]
            if ch in '([{': depth += 1
            elif ch in ')]}':
                depth -= 1
                if depth < 0: break
            elif ch == ';' and depth == 0:
                k += 1
                break
            k += 1
        out[name] = (i, k, src[i:k])
    return out

D = defs_of(dist)
L = defs_of(lc)

# استيرادات LessonCounter من dist: الاسم المحلي → اسم dist الداخلي
lc_imports = {}
for m in re.finditer(r'import\{([^}]*)\}from"\./dist-BxTyK_L_\.js"', lc):
    for part in m.group(1).split(','):
        b = part.strip().split(' as ')
        if len(b) == 2:
            lc_imports[b[1].strip()] = alias.get(b[0].strip(), b[0].strip())

ROOTS = [('lc', n) for n in ('O', 'A', 'k', 'M', 'N')]

IDENT = re.compile(r'(?<![.\w$"\'])([A-Za-z_$][\w$]*)')
KEYWORDS = set('''if else for while return var let const function new typeof instanceof in of do switch case break continue
try catch finally throw this null true false undefined void delete yield await class extends super async
Math Number String Boolean Array Object JSON Date Map Set Promise Intl isNaN parseInt parseFloat RegExp Error
Symbol Infinity NaN console window document localStorage crypto setTimeout clearTimeout queueMicrotask
encodeURIComponent decodeURIComponent structuredClone'''.split())

def body_of(where, name):
    src, table = (lc, L) if where == 'lc' else (dist, D)
    return table[name][2] if name in table else None

seen = set()
order = []

def visit(where, name):
    key = (where, name)
    if key in seen: return
    body = body_of(where, name)
    if body is None:
        return
    seen.add(key)
    order.append(key)
    for ident in IDENT.findall(body):
        if ident in KEYWORDS or ident == name: continue
        if where == 'lc' and ident in lc_imports:
            visit('dist', lc_imports[ident])
        elif where == 'dist' and ident in D:
            visit('dist', ident)
        elif where == 'lc' and ident in L:
            visit('lc', ident)

for w, n in ROOTS:
    visit(w, n)

missing = []
for w, n in list(order):
    body = body_of(w, n)
    for ident in IDENT.findall(body):
        if ident in KEYWORDS: continue
        if w == 'lc' and ident in lc_imports:
            if lc_imports[ident] not in D: missing.append((n, ident))
        elif (w == 'dist' and ident not in D) or (w == 'lc' and ident not in L and ident not in lc_imports):
            missing.append((n, ident))

header = '''/* ============================================================
   finance-engine.js — محرك مالية التطبيق القديم، منسوخ حرفيًا.
   كل دالة هنا مأخوذة كما هي من ملفات بناء التطبيق القديم (dist / LessonCounter)،
   بأسماء داخلية أصلية، عشان الأرقام تطلع بنفس الكود اللي كان بيطلعها في القديم.
   المرجع الكامل: tools/legacy-engine/reference.js
   المصدر: dist-BxTyK_L_.js + LessonCounter-SPWsgM5_.js
   مفيش أي إعادة تأليف — التعديل الوحيد إن اللف بيتصدّر بره الـIIFE.
   ============================================================ */
(function () {
  "use strict";
'''

footer = '''
  window.NurFinanceEngine = {
    compute: O,          /* الشاشة: subs / salaries / occurrences / totals */
    cycleOccurrences: A,
    filterPeople: k,
    cycle: M,
    nextNumber: N
  };
})();
'''

parts = [header]
for w, n in order:
    parts.append('  /* --- %s:%s --- */' % (w, n))
    parts.append('  ' + body_of(w, n))
    parts.append('')

io.open(OUT, 'w', encoding='utf-8').write('\n'.join(parts) + footer)
print('functions:', len(order))
print('missing refs:', sorted(set(missing))[:20])
print('bytes:', os.path.getsize(OUT))
