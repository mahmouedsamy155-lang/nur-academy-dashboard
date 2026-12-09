/* يحمّل كود القديم نفسه في node ويطلع منه دوال المحرك المالي */
const fs = require('fs');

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
    apply() { return p; },
    construct() { return p; }
  });
  return p;
}

function load(path, names) {
  let src = fs.readFileSync(path, 'utf8');
  src = src.replace(/import\.meta/g, '({})');
  src = src.replace(/\bimport\s*\{[^}]*\}\s*from\s*["'][^"']*["']\s*;?/g, '');
  src = src.replace(/\bimport\s+[^;]+?from\s*["'][^"']*["']\s*;?/g, '');
  src = src.replace(/^\s*import\s*["'][^"']*["']\s*;?/gm, '');
  src = src.replace(/export\s*\{[^}]*\}\s*;?/g, '');
  src = src.replace(/export\s+default\s+/g, 'var __d = ');
  const stub = new Proxy({}, {
    get(t, k) {
      if (k === Symbol.unscopables) return undefined;
      if (!(k in t)) t[k] = universal();
      return t[k];
    },
    has() { return true; }
  });
  const body = src + '\n;return {' + names.map(n => `${JSON.stringify(n)}: typeof ${n}!=="undefined"?${n}:undefined`).join(',') + '};';
  const fn = new Function('__stub', 'with(__stub){' + body + '}');
  return fn(stub);
}

module.exports = { load };
