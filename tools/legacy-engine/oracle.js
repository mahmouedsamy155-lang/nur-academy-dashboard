/* أوراكل: بيشغّل محرك القديم نفسه على أي بيانات ويطلع الأرقام */
const fs = require('fs');

const DIR = '/tmp/oldapp';

function universal() {
  const f = function () { return p; };
  const p = new Proxy(f, {
    get(t, k) {
      if (k === Symbol.unscopables) return undefined;
      if (k === Symbol.toPrimitive) return function () { return 0; };
      if (k === 'toString') return function () { return ''; };
      if (k === 'length') return 0;
      if (k === Symbol.iterator) return function () { return [][Symbol.iterator](); };
      return p;
    },
    apply() { return p; }, construct() { return p; }
  });
  return p;
}

function prep(file) {
  let src = fs.readFileSync(DIR + '/' + file, 'utf8');
  src = src.replace(/import\.meta/g, '({})');
  src = src.replace(/\bimport\s*\{[^}]*\}\s*from\s*["'][^"']*["']\s*;?/g, '');
  src = src.replace(/\bimport\s+[^;]+?from\s*["'][^"']*["']\s*;?/g, '');
  src = src.replace(/^\s*import\s*["'][^"']*["']\s*;?/gm, '');
  src = src.replace(/export\s*\{[^}]*\}\s*;?/g, '');
  return src;
}

function makeScope(provide) {
  const base = {};
  return new Proxy(base, {
    get(t, k) {
      if (k === Symbol.unscopables) return undefined;
      if (k in provide) return provide[k];
      if (!(k in t)) t[k] = universal();
      return t[k];
    },
    has() { return true; }
  });
}

function run(code, names, provide) {
  const scope = makeScope(provide || {});
  const body = code + '\n;return {' + names.map(n => JSON.stringify(n) + ': typeof ' + n + '!=="undefined"?' + n + ':undefined').join(',') + '};';
  return new Function('__stub', 'with(__stub){' + body + '}')(scope);
}

function exportMap(file) {
  const src = fs.readFileSync(DIR + '/' + file, 'utf8');
  const m = src.match(/export\s*\{([^}]*)\}/);
  const map = {};
  if (!m) return map;
  m[1].split(',').forEach(function (part) {
    const bits = part.trim().split(/\s+as\s+/);
    if (bits.length === 2) map[bits[1].trim()] = bits[0].trim();
  });
  return map;
}

/* استيرادات ملف من dist */
function distImports(file) {
  const src = fs.readFileSync(DIR + '/' + file, 'utf8');
  const out = [];
  const re = /import\{([^}]*)\}from"\.\/dist-BxTyK_L_\.js"/g;
  let m;
  while ((m = re.exec(src))) {
    m[1].split(',').forEach(function (part) {
      const bits = part.trim().split(/\s+as\s+/);
      if (bits.length === 2) out.push([bits[1].trim(), bits[0].trim()]);
      else out.push([bits[0].trim(), bits[0].trim()]);
    });
  }
  return out;
}

function build() {
  const dm = exportMap('dist-BxTyK_L_.js');
  const locals = [...new Set(Object.values(dm))];
  const dist = run(prep('dist-BxTyK_L_.js'), locals);
  /* alias (زي ما الملفات التانية بتستورده) → الدالة الحقيقية */
  const alias = {};
  Object.keys(dm).forEach(function (a) { alias[a] = dist[dm[a]]; });

  const provide = {};
  distImports('LessonCounter-SPWsgM5_.js').forEach(function (pair) {
    provide[pair[0]] = alias[pair[1]];
  });
  const lcNames = ['O', 'A', 'k', 'M', 'N'];
  const lc = run(prep('LessonCounter-SPWsgM5_.js'), lcNames, provide);
  return { dist: dist, alias: alias, lc: lc };
}

module.exports = { build };
