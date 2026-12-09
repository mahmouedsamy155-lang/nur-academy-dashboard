/* موديول الدخول بجوجل والمزامنة — أكاديمية نور الدين
   ==========================================================================
   ملف واحد، بدون أي مكتبات وبدون خطوة build.

   الفكرة:
   1) الجهاز هو الأساس: كل البيانات بتتكتب محليًا الأول (IndexedDB، ولو مش
      متاح localStorage) والتطبيق شغال بالكامل من غير نت.
   2) السحابة نسخة: لما النت يرجع، بنرفع نسخة JSON واحدة على مساحة التطبيق
      المخفية في Drive بتاع المستخدم نفسه (appDataFolder) — مفيش سيرفر بتاعنا.
   3) التعارض: آخر تعديل يفوز لكل سجل على حدة (updatedAt)، وقبل أي دمج بناخد
      نسخة احتياطية محلية بنقدر نسترجعها في أي وقت.

   التركيب:
     <link rel="stylesheet" href="./auth-sync/auth-sync.css" />
     <script src="./auth-sync/google-config.js"></script>
     <script src="./auth-sync/auth-sync.js"></script>
     <div id="account"></div>
     <script>
       const account = createAuthSync(document.getElementById('account'), {
         onStatus(status) { console.log(status) }
       })
       // account.store  → طبقة التخزين المحلية اللي التطبيق يكتب فيها
       // account.syncNow(), account.signIn(), account.signOut()
     </script>
   ========================================================================== */

(function (global) {
  'use strict';

  var CFG = global.NUR_GOOGLE_CONFIG || {};

  var DEFAULTS = {
    config: CFG,
    namespace: CFG.namespace || 'nur-academy',
    fileBase: CFG.fileBase || 'nur-academy-backup',
    scopes:
      CFG.scopes && CFG.scopes.length
        ? CFG.scopes.slice()
        : ['openid', 'email', 'profile', 'https://www.googleapis.com/auth/drive.appdata'],
    autoSync: true, // مزامنة تلقائية أول ما تفتح وأنت داخل
    syncOnOnline: true, // مزامنة أول ما النت يرجع
    mock: null, // null = تلقائي (مفيش Client ID → وضع تجريبي)
    backupsToKeep: 3,
    onStatus: null
  };

  var GIS_SRC = 'https://accounts.google.com/gsi/client';
  var DRIVE_FILES = 'https://www.googleapis.com/drive/v3/files';
  var DRIVE_UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
  var USERINFO = 'https://www.googleapis.com/oauth2/v3/userinfo';

  /* ======================================================================
     أدوات صغيرة
     ====================================================================== */

  function now() {
    return Date.now();
  }

  function uid(prefix) {
    return (
      (prefix || 'id') +
      '-' +
      Math.random().toString(36).slice(2, 9) +
      now().toString(36).slice(-4)
    );
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function svgIcon(path, size) {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', size || 20);
    s.setAttribute('height', size || 20);
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '1.8');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', path);
    s.appendChild(p);
    return s;
  }

  function googleMark(size) {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 48 48');
    s.setAttribute('width', size || 18);
    s.setAttribute('height', size || 18);
    var parts = [
      ['#EA4335', 'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'],
      ['#4285F4', 'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'],
      ['#FBBC05', 'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z'],
      ['#34A853', 'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z']
    ];
    parts.forEach(function (p) {
      var path = document.createElementNS(ns, 'path');
      path.setAttribute('fill', p[0]);
      path.setAttribute('d', p[1]);
      s.appendChild(path);
    });
    return s;
  }

  function readLS(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeLS(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function removeLS(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      /* ignore */
    }
  }

  function bytesLabel(n) {
    if (!n) return '0 بايت';
    if (n < 1024) return n + ' بايت';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' ك.ب';
    return (n / (1024 * 1024)).toFixed(2) + ' م.ب';
  }

  function timeLabel(ts) {
    if (!ts) return '—';
    var d = new Date(ts);
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
  }

  function dateLabel(ts) {
    if (!ts) return '—';
    var d = new Date(ts);
    var day = String(d.getDate()).padStart(2, '0');
    var mon = String(d.getMonth() + 1).padStart(2, '0');
    return day + '/' + mon + '/' + d.getFullYear() + ' — ' + timeLabel(ts);
  }

  function agoLabel(ts) {
    if (!ts) return 'لم تحدث بعد';
    var diff = Math.max(0, now() - ts);
    var m = Math.floor(diff / 60000);
    if (m < 1) return 'من ثواني';
    if (m < 60) return 'من ' + m + ' دقيقة';
    var h = Math.floor(m / 60);
    if (h < 24) return 'من ' + h + ' ساعة';
    var d = Math.floor(h / 24);
    return 'من ' + d + ' يوم';
  }

  function deviceInfo(namespace) {
    var key = namespace + ':device';
    var dev = readLS(key, null);
    if (dev && dev.id) return dev;
    var ua = navigator.userAgent || '';
    var name = /Android/i.test(ua)
      ? 'موبايل أندرويد'
      : /iPhone|iPad|iPod/i.test(ua)
      ? 'آيفون / آيباد'
      : /Macintosh/i.test(ua)
      ? 'ماك'
      : /Windows/i.test(ua)
      ? 'ويندوز'
      : 'جهاز';
    dev = { id: uid('dev'), name: name, createdAt: now() };
    writeLS(key, dev);
    return dev;
  }

  /* ======================================================================
     طبقة التخزين المحلية: IndexedDB، ولو مش متاحة localStorage
     السجل الواحد شكله:
       { key:'students:s1', kind:'students', id:'s1', data:{...},
         updatedAt: 1699999999999, deleted:false, device:'dev-xxxx' }
     ====================================================================== */

  function createStore(namespace) {
    /* ====================================================================
       المخزن الواحد — قاعدة التطبيق نفسها (nur-dash / rows + meta)
       --------------------------------------------------------------------
       قبل كده كان فيه قاعدة تانية موازية اسمها nur-academy-db فيها نسخة من
       نفس السجلات، فبقى عندنا مصدرين للحقيقة والفرق بينهم صف. دلوقتي كل
       القراءة والكتابة (بما فيها المزامنة والنسخ الاحتياطي) بتحصل في قاعدة
       التطبيق، والسجلات المحذوفة بتتحفظ كـ tombstones في meta عشان المزامنة
       تفضل تعرف تنقل الحذف بين الأجهزة.
       ==================================================================== */
    var DB_NAME = 'nur-dash';
    var DB_VER = 2;
    var ROWS = 'rows';
    var META = 'meta';
    var TOMB_KEY = 'nur-sync:tombstones';
    var BK_PREFIX = 'nur-sync:backup:';
    var LS_KEY = namespace + ':records';
    var LS_BACKUPS = namespace + ':backups';
    var mode = 'idb';
    var dbPromise = null;

    function openDb() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise(function (resolve, reject) {
        if (!global.indexedDB) {
          reject(new Error('no-indexeddb'));
          return;
        }
        var req = indexedDB.open(DB_NAME, DB_VER);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains(ROWS)) {
            var s = db.createObjectStore(ROWS, { keyPath: 'key' });
            try {
              s.createIndex('table', 'table', { unique: false });
            } catch (e) { }
          }
          if (!db.objectStoreNames.contains(META)) {
            db.createObjectStore(META, { keyPath: 'key' });
          }
        };
        req.onsuccess = function () {
          resolve(req.result);
        };
        req.onerror = function () {
          reject(req.error || new Error('idb-open-failed'));
        };
        req.onblocked = function () {
          reject(new Error('idb-blocked'));
        };
      });
      return dbPromise;
    }

    function ready() {
      if (mode === 'ls') return Promise.resolve('localstorage');
      return openDb()
        .then(function () {
          return 'indexeddb';
        })
        .catch(function () {
          mode = 'ls';
          return 'localstorage';
        });
    }

    function run(storeName, writeMode, fn) {
      return openDb().then(function (db) {
        return new Promise(function (resolve, reject) {
          var t = db.transaction(storeName, writeMode);
          var s = t.objectStore(storeName);
          var request = fn(s);
          t.oncomplete = function () {
            resolve(request && 'result' in request ? request.result : undefined);
          };
          t.onerror = function () {
            reject(t.error || new Error('tx-error'));
          };
          t.onabort = function () {
            reject(t.error || new Error('tx-abort'));
          };
        });
      });
    }

    function lsAll() {
      return readLS(LS_KEY, {});
    }

    function normalize(rec) {
      var out = {
        key: rec.key || rec.kind + ':' + rec.id,
        kind: rec.kind || String(rec.key || '').split(':')[0] || 'records',
        id: rec.id != null ? rec.id : String(rec.key || '').split(':').slice(1).join(':'),
        data: rec.data == null ? null : rec.data,
        updatedAt: rec.updatedAt || now(),
        deleted: !!rec.deleted,
        device: rec.device || null
      };
      return out;
    }

    /* صف التطبيق {key,table,value} ⟷ سجل المزامنة {key,kind,id,data,updatedAt} */
    function rowToRec(row) {
      var v = row && row.value != null ? row.value : {};
      var k = String((row && row.key) || '');
      var cut = k.indexOf(':');
      var stamp = 0;
      if (v && typeof v === 'object') {
        var raw = v.updated_at || v.updatedAt || '';
        stamp = raw ? Date.parse(raw) || 0 : 0;
      }
      return {
        key: k,
        kind: (row && row.table) || (cut > 0 ? k.slice(0, cut) : 'records'),
        id: v && typeof v === 'object' && v.id != null ? v.id : cut > 0 ? k.slice(cut + 1) : k,
        data: v,
        updatedAt: stamp,
        deleted: false,
        device: v && typeof v === 'object' ? v.device || null : null
      };
    }

    function recToRow(rec) {
      return { key: rec.key, table: rec.kind, value: rec.data };
    }

    function readTombs() {
      return run(META, 'readonly', function (s) {
        return s.get(TOMB_KEY);
      }).then(function (r) {
        return (r && r.value) || {};
      });
    }

    function writeTombs(map) {
      return run(META, 'readwrite', function (s) {
        return s.put({ key: TOMB_KEY, value: map });
      });
    }

    function putRecord(rec) {
      var record = normalize(rec);
      return ready().then(function (m) {
        if (m === 'ls') {
          var all = lsAll();
          all[record.key] = record;
          writeLS(LS_KEY, all);
          return record;
        }
        return run(ROWS, 'readwrite', function (s) {
          if (record.deleted) {
            s.delete(record.key);
            return null;
          }
          return s.put(recToRow(record));
        }).then(function () {
          if (!record.deleted) return record;
          return readTombs()
            .then(function (map) {
              map[record.key] = record;
              return writeTombs(map);
            })
            .then(function () {
              return record;
            });
        });
      });
    }

    function putMany(records) {
      var list = records.map(normalize);
      return ready().then(function (m) {
        if (m === 'ls') {
          var all = lsAll();
          list.forEach(function (r) {
            all[r.key] = r;
          });
          writeLS(LS_KEY, all);
          return list.length;
        }
        var tombs = list.filter(function (r) {
          return r.deleted;
        });
        return run(ROWS, 'readwrite', function (s) {
          list.forEach(function (r) {
            if (r.deleted) s.delete(r.key);
            else s.put(recToRow(r));
          });
          return null;
        })
          .then(function () {
            if (!tombs.length) return null;
            return readTombs().then(function (map) {
              tombs.forEach(function (r) {
                map[r.key] = r;
              });
              return writeTombs(map);
            });
          })
          .then(function () {
            return list.length;
          });
      });
    }

    function getRecord(key) {
      return ready().then(function (m) {
        if (m === 'ls') return lsAll()[key] || null;
        return run(ROWS, 'readonly', function (s) {
          return s.get(key);
        }).then(function (r) {
          if (r) return rowToRec(r);
          return readTombs().then(function (map) {
            return map[key] || null;
          });
        });
      });
    }

    function listRecords(kind) {
      return ready().then(function (m) {
        if (m === 'ls') {
          var all = lsAll();
          var out = Object.keys(all).map(function (k) {
            return all[k];
          });
          return kind
            ? out.filter(function (r) {
                return r.kind === kind;
              })
            : out;
        }
        return run(ROWS, 'readonly', function (s) {
          return s.getAll();
        })
          .then(function (rows) {
            var list = (rows || []).map(rowToRec);
            return readTombs().then(function (map) {
              Object.keys(map).forEach(function (k) {
                list.push(map[k]);
              });
              return kind
                ? list.filter(function (r) {
                    return r.kind === kind;
                  })
                : list;
            });
          });
      });
    }

    /* واجهة مختصرة للتطبيق: store.set('students', student) / store.all('students') */
    function set(kind, data, id) {
      return putRecord({
        kind: kind,
        id: id != null ? id : data && (data.id || data.key) ? data.id || data.key : uid(kind),
        data: data,
        updatedAt: now()
      });
    }

    function remove(kind, id) {
      return putRecord({ kind: kind, id: id, data: null, updatedAt: now(), deleted: true });
    }

    function all(kind) {
      return listRecords(kind).then(function (rows) {
        return rows
          .filter(function (r) {
            return !r.deleted;
          })
          .map(function (r) {
            return r.data;
          });
      });
    }

    function exportSnapshot() {
      return listRecords().then(function (rows) {
        var map = {};
        var size = 0;
        rows.forEach(function (r) {
          map[r.key] = r;
          size += JSON.stringify(r).length;
        });
        return {
          version: 1,
          namespace: namespace,
          exportedAt: now(),
          records: map,
          count: rows.length,
          sizeBytes: size
        };
      });
    }

    /* استيراد نسخة كاملة (دمج المزامنة أو استرجاع باكاب): نفس محتوى النسخة
       بيبقى هو محتوى قاعدة التطبيق بالظبط — صف واحد لكل سجل، والمحذوفين
       بيتحفظوا كـ tombstones. */
    function importSnapshot(snapshot) {
      var records = (snapshot && snapshot.records) || {};
      var list = Object.keys(records).map(function (k) {
        var r = records[k];
        r.key = r.key || k;
        return normalize(r);
      });
      return ready().then(function (m) {
        if (m === 'ls') {
          var map = {};
          list.forEach(function (r) {
            map[r.key] = r;
          });
          writeLS(LS_KEY, map);
          return list.length;
        }
        return openDb().then(function (db) {
          return new Promise(function (resolve, reject) {
            var t = db.transaction([ROWS, META], 'readwrite');
            var rs = t.objectStore(ROWS);
            var ms = t.objectStore(META);
            rs.clear();
            var tombs = {};
            list.forEach(function (r) {
              if (r.deleted) tombs[r.key] = r;
              else rs.put(recToRow(r));
            });
            ms.put({ key: TOMB_KEY, value: tombs });
            t.oncomplete = function () {
              resolve(list.length);
            };
            t.onerror = function () {
              reject(t.error);
            };
          });
        });
      });
    }

    function count() {
      return ready().then(function (m) {
        if (m === 'ls') return Object.keys(lsAll()).length;
        return run(ROWS, 'readonly', function (s) {
          return s.count();
        });
      });
    }

    /* ------------------------- النسخ الاحتياطية ------------------------- */

    function backup(label) {
      return exportSnapshot().then(function (snap) {
        var bk = {
          key: BK_PREFIX + now(),
          id: 'bk-' + now(),
          label: label || 'نسخة يدوية',
          at: now(),
          snapshot: snap
        };
        return ready().then(function (m) {
          if (m === 'ls') {
            var list = readLS(LS_BACKUPS, []);
            list.unshift(bk);
            list = list.slice(0, 10);
            writeLS(LS_BACKUPS, list);
            return { id: bk.id, at: bk.at, label: bk.label };
          }
          return run(META, 'readwrite', function (s) {
            return s.put(bk);
          }).then(function () {
            return { id: bk.id, at: bk.at, label: bk.label };
          });
        });
      });
    }

    function listBackups() {
      return ready().then(function (m) {
        if (m === 'ls') {
          return readLS(LS_BACKUPS, []).map(function (b) {
            return { id: b.id, at: b.at, label: b.label, count: b.snapshot ? b.snapshot.count : 0 };
          });
        }
        return run(META, 'readonly', function (s) {
          return s.getAll();
        }).then(function (rows) {
          return (rows || [])
            .filter(function (b) {
              return String(b.key || '').indexOf(BK_PREFIX) === 0;
            })
            .map(function (b) {
              return { id: b.id, at: b.at, label: b.label, count: b.snapshot ? b.snapshot.count : 0 };
            })
            .sort(function (a, b) {
              return b.at - a.at;
            });
        });
      });
    }

    function restoreBackup(id) {
      return ready().then(function (m) {
        if (m === 'ls') {
          var list = readLS(LS_BACKUPS, []);
          var hit = list.filter(function (b) {
            return b.id === id;
          })[0];
          if (!hit) throw new Error('backup-not-found');
          return importSnapshot(hit.snapshot);
        }
        return run(META, 'readonly', function (s) {
          return s.getAll();
        }).then(function (rows) {
          var bk = (rows || []).filter(function (b) {
            return b.id === id;
          })[0];
          if (!bk) throw new Error('backup-not-found');
          return importSnapshot(bk.snapshot);
        });
      });
    }

    /* ترحيل لمرة واحدة: أي نسخة قديمة في nur-academy-db بتتنقل لقاعدة
       التطبيق (الصفوف الناقصة بس) وبعدها القاعدة القديمة بتتشال — عشان
       يفضل مصدر واحد للحقيقة من غير ما تضيع داتا موجودة على جهاز. */
    function migrateLegacy() {
      if (!global.indexedDB || !global.indexedDB.databases) return Promise.resolve(0);
      return global.indexedDB
        .databases()
        .then(function (list) {
          var has = (list || []).some(function (d) {
            return d && d.name === 'nur-academy-db';
          });
          if (!has) return 0;
          return new Promise(function (resolve) {
            var req = indexedDB.open('nur-academy-db');
            req.onerror = function () {
              resolve(0);
            };
            req.onblocked = function () {
              resolve(0);
            };
            req.onsuccess = function () {
              var old = req.result;
              if (!old.objectStoreNames.contains('records')) {
                try {
                  old.close();
                } catch (e) { }
                resolve(0);
                return;
              }
              var tx = old.transaction('records', 'readonly');
              var q = tx.objectStore('records').getAll();
              q.onsuccess = function () {
                var recs = q.result || [];
                try {
                  old.close();
                } catch (e) { }
                var moved = 0;
                var chain = Promise.resolve();
                recs.forEach(function (r) {
                  chain = chain.then(function () {
                    return getRecord(r.key).then(function (exists) {
                      if (exists) return null;
                      return putRecord(r).then(function () {
                        moved++;
                      });
                    });
                  });
                });
                chain
                  .then(function () {
                    return new Promise(function (done) {
                      try {
                        var del = indexedDB.deleteDatabase('nur-academy-db');
                        del.onsuccess = del.onerror = del.onblocked = function () {
                          done();
                        };
                      } catch (e) {
                        done();
                      }
                    });
                  })
                  .then(function () {
                    resolve(moved);
                  });
              };
              q.onerror = function () {
                try {
                  old.close();
                } catch (e) { }
                resolve(0);
              };
            };
          });
        })
        .catch(function () {
          return 0;
        });
    }

    try {
      migrateLegacy();
    } catch (e) { }

    return {
      ready: ready,
      mode: function () {
        return mode;
      },
      set: set,
      put: putRecord,
      putMany: putMany,
      get: getRecord,
      remove: remove,
      all: all,
      list: listRecords,
      count: count,
      exportSnapshot: exportSnapshot,
      importSnapshot: importSnapshot,
      backup: backup,
      listBackups: listBackups,
      restoreBackup: restoreBackup
    };
  }

  /* ======================================================================
     الدمج: آخر تعديل يفوز لكل سجل على حدة
     ====================================================================== */

  function mergeSnapshots(local, remote) {
    var L = (local && local.records) || {};
    var R = (remote && remote.records) || {};
    var out = { version: 1, exportedAt: now(), records: {} };
    var stats = { added: 0, updated: 0, kept: 0, conflicts: 0, deleted: 0 };
    var seen = {};
    var keys = [];
    Object.keys(L).forEach(function (k) {
      if (!seen[k]) {
        seen[k] = 1;
        keys.push(k);
      }
    });
    Object.keys(R).forEach(function (k) {
      if (!seen[k]) {
        seen[k] = 1;
        keys.push(k);
      }
    });

    keys.forEach(function (key) {
      var a = L[key];
      var b = R[key];
      if (!a && b) {
        out.records[key] = b;
        if (b.deleted) stats.deleted++;
        else stats.added++;
        return;
      }
      if (a && !b) {
        out.records[key] = a;
        stats.kept++;
        return;
      }
      var ta = a.updatedAt || 0;
      var tb = b.updatedAt || 0;
      if (ta === tb) {
        out.records[key] = a;
        stats.kept++;
        return;
      }
      var winner = ta > tb ? a : b;
      var loser = ta > tb ? b : a;
      var differs = JSON.stringify(winner.data) !== JSON.stringify(loser.data);
      var bothTouched = ta > 0 && tb > 0;
      if (differs && bothTouched) stats.conflicts++;
      out.records[key] = winner;
      if (winner === b) {
        if (b.deleted) stats.deleted++;
        else stats.updated++;
      } else {
        stats.kept++;
      }
    });

    out.stats = stats;
    return out;
  }

  /* ======================================================================
     جوجل: تحميل GIS، توكن، معلومات الحساب
     ====================================================================== */

  function createGoogle(cfg) {
    var token = null;
    var expiry = 0;
    var client = null;
    var gisPromise = null;

    function loadGis() {
      if (global.google && global.google.accounts && global.google.accounts.oauth2) {
        return Promise.resolve();
      }
      if (gisPromise) return gisPromise;
      gisPromise = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = GIS_SRC;
        s.async = true;
        s.defer = true;
        s.onload = function () {
          resolve();
        };
        s.onerror = function () {
          gisPromise = null;
          reject(new Error('تعذّر تحميل مكتبة جوجل. تحقّق من الاتصال.'));
        };
        document.head.appendChild(s);
      });
      return gisPromise;
    }

    function request(silent) {
      return loadGis().then(function () {
        return new Promise(function (resolve, reject) {
          if (!client) {
            client = global.google.accounts.oauth2.initTokenClient({
              client_id: cfg.clientId,
              scope: cfg.scopes.join(' '),
              callback: function (resp) {
                if (resp && resp.access_token) {
                  token = resp.access_token;
                  var ttl = resp.expires_in ? Number(resp.expires_in) : 3600;
                  expiry = now() + ttl * 1000;
                  resolve(token);
                } else {
                  reject(new Error('لم يصل توكن من جوجل.'));
                }
              },
              error_callback: function (err) {
                var type = (err && (err.type || err.message)) || 'token-error';
                reject(new Error('تعذّر الدخول: ' + type));
              }
            });
          }
          try {
            client.requestAccessToken({ prompt: silent ? '' : 'consent' });
          } catch (e) {
            reject(e);
          }
        });
      });
    }

    function ensure() {
      if (token && now() < expiry - 60000) return Promise.resolve(token);
      return request(true).catch(function () {
        return request(false);
      });
    }

    function connect() {
      return request(false);
    }

    function revoke() {
      var t = token;
      token = null;
      expiry = 0;
      if (!t || !global.google || !global.google.accounts) return Promise.resolve();
      return new Promise(function (resolve) {
        try {
          global.google.accounts.oauth2.revoke(t, function () {
            resolve();
          });
        } catch (e) {
          resolve();
        }
      });
    }

    function profile() {
      return ensure().then(function (t) {
        return fetch(USERINFO, { headers: { Authorization: 'Bearer ' + t } }).then(function (r) {
          if (!r.ok) throw new Error('userinfo-' + r.status);
          return r.json();
        });
      });
    }

    return { ensure: ensure, connect: connect, revoke: revoke, profile: profile };
  }

  /* ======================================================================
     Drive: مساحة التطبيق المخفية (appDataFolder)
     ====================================================================== */

  function createDrive(google, cfg) {
    function headers() {
      return google.ensure().then(function (t) {
        return { Authorization: 'Bearer ' + t };
      });
    }

    function findFile() {
      return headers().then(function (h) {
        var q = encodeURIComponent("name='" + cfg.fileBase + ".json' and trashed=false");
        var fields = encodeURIComponent('files(id,name,modifiedTime,size)');
        var url =
          DRIVE_FILES + '?spaces=appDataFolder&pageSize=1&orderBy=modifiedTime desc&fields=' +
          fields +
          '&q=' +
          q;
        return fetch(url, { headers: h }).then(function (r) {
          if (!r.ok) throw new Error('drive-list-' + r.status);
          return r.json();
        });
      });
    }

    function pull() {
      return findFile().then(function (res) {
        var file = res && res.files && res.files[0];
        if (!file) return null;
        return headers().then(function (h) {
          return fetch(DRIVE_FILES + '/' + file.id + '?alt=media', { headers: h }).then(function (r) {
            if (!r.ok) throw new Error('drive-get-' + r.status);
            return r.json().then(function (snap) {
              snap._fileId = file.id;
              snap._modifiedTime = file.modifiedTime;
              return snap;
            });
          });
        });
      });
    }

    function push(snapshot, fileId) {
      var body = JSON.stringify(snapshot);
      return headers().then(function (h) {
        if (fileId) {
          return fetch(DRIVE_UPLOAD + '/' + fileId + '?uploadType=media', {
            method: 'PATCH',
            headers: Object.assign({ 'Content-Type': 'application/json' }, h),
            body: body
          }).then(function (r) {
            if (!r.ok) throw new Error('drive-update-' + r.status);
            return r.json().then(function (j) {
              return j.id || fileId;
            });
          });
        }
        var boundary = 'nur' + now();
        var meta = { name: cfg.fileBase + '.json', parents: ['appDataFolder'] };
        var multipart =
          '--' +
          boundary +
          '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
          JSON.stringify(meta) +
          '\r\n--' +
          boundary +
          '\r\nContent-Type: application/json\r\n\r\n' +
          body +
          '\r\n--' +
          boundary +
          '--';
        return fetch(DRIVE_UPLOAD + '?uploadType=multipart&fields=id', {
          method: 'POST',
          headers: Object.assign(
            { 'Content-Type': 'multipart/related; boundary=' + boundary },
            h
          ),
          body: multipart
        }).then(function (r) {
          if (!r.ok) throw new Error('drive-create-' + r.status);
          return r.json().then(function (j) {
            return j.id;
          });
        });
      });
    }

    return { pull: pull, push: push, kind: 'drive' };
  }

  /* نسخة وهمية للتجربة: نفس الشكل بالظبط، بس «السحابة» على نفس الجهاز */
  function createMockDrive(namespace) {
    var KEY = namespace + ':mock-drive';
    return {
      kind: 'mock',
      pull: function () {
        return new Promise(function (resolve) {
          resolve(readLS(KEY, null));
        });
      },
      push: function (snapshot) {
        return new Promise(function (resolve) {
          writeLS(KEY, snapshot);
          resolve('mock-file');
        });
      }
    };
  }

  /* ======================================================================
     الموديول نفسه
     ====================================================================== */

  function createAuthSync(root, options) {
    var cfg = Object.assign({}, DEFAULTS, options || {});
    cfg.config = Object.assign({}, CFG, cfg.config || {});
    cfg.clientId = cfg.config.clientId || '';
    cfg.namespace = cfg.namespace || cfg.config.namespace || 'nur-academy';
    cfg.fileBase = cfg.fileBase || cfg.config.fileBase || 'nur-academy-backup';

    var useMock = cfg.mock === null || cfg.mock === undefined ? !cfg.clientId : !!cfg.mock;

    var store = createStore(cfg.namespace);
    var device = deviceInfo(cfg.namespace);
    var google = useMock ? null : createGoogle(cfg);
    var drive = useMock ? createMockDrive(cfg.namespace) : createDrive(google, cfg);

    var SESSION_KEY = cfg.namespace + ':session';
    var LOG_KEY = cfg.namespace + ':sync-log';

    var state = {
      account: readLS(SESSION_KEY, null),
      status: 'idle',
      lastSync: readLS(cfg.namespace + ':last-sync', 0),
      error: '',
      busy: false,
      log: readLS(LOG_KEY, []),
      counts: { records: 0, bytes: 0 },
      backups: []
    };

    if (!state.account) state.status = 'signed-out';
    else if (!navigator.onLine) state.status = 'offline';

    var pills = [];

    /* ------------------------------ الحالة ------------------------------ */

    function statusInfo() {
      var s = state.status;
      var map = {
        'signed-out': { cls: '', label: 'غير مسجّل الدخول' },
        idle: { cls: 'as__pill--ok', label: 'متصل' },
        offline: { cls: 'as__pill--off', label: 'بدون نت — البيانات محفوظة' },
        syncing: { cls: 'as__pill--sync', label: 'جاري المزامنة…' },
        synced: useMock
          ? { cls: 'as__pill--warn', label: 'البيانات على الجهاز ده بس' }
          : { cls: 'as__pill--ok', label: 'متزامن ' + agoLabel(state.lastSync) },
        error: { cls: 'as__pill--err', label: 'خطأ في المزامنة' }
      };
      return map[s] || map.idle;
    }

    function setStatus(next, err) {
      state.status = next;
      state.error = err ? String(err.message || err) : '';
      if (next === 'synced') {
        state.lastSync = now();
        writeLS(cfg.namespace + ':last-sync', state.lastSync);
      }
      paintPills();
      render();
      if (typeof cfg.onStatus === 'function') {
        cfg.onStatus(getStatus());
      }
    }

    function getStatus() {
      return {
        status: state.status,
        label: statusInfo().label,
        account: state.account,
        lastSync: state.lastSync,
        error: state.error,
        mode: useMock ? 'mock' : 'google',
        device: device
      };
    }

    function log(message) {
      state.log.unshift({ at: now(), message: message });
      state.log = state.log.slice(0, 20);
      writeLS(LOG_KEY, state.log);
    }

    function paintPills() {
      var info = statusInfo();
      pills.forEach(function (pill) {
        pill.className = 'as__pill ' + info.cls;
        pill.title = useMock
          ? 'المزامنة بين الأجهزة مش مفعّلة — البيانات على الجهاز ده بس. استخدم «نسخة احتياطية» في الإعدادات لتنزيل ملف وترجيعه على جهاز تاني.'
          : '';
        pill.innerHTML = '';
        pill.appendChild(el('span', 'as__dot'));
        pill.appendChild(document.createTextNode(info.label));
      });
    }

    /* ------------------------------ المزامنة ------------------------------ */

    function refreshCounts() {
      return store.exportSnapshot().then(function (snap) {
        state.counts = { records: snap.count || 0, bytes: snap.sizeBytes || 0 };
        return store.listBackups().then(function (list) {
          state.backups = list.slice(0, cfg.backupsToKeep);
          return state.counts;
        });
      });
    }

    function syncNow(reason) {
      if (!state.account) return Promise.reject(new Error('مش مسجّل دخول'));
      if (state.busy) return Promise.resolve(getStatus());
      if (!navigator.onLine) {
        log('في انتظار الاتصال — تُنفَّذ المزامنة أول ما يعود');
        setStatus('offline');
        return Promise.resolve(getStatus());
      }
      state.busy = true;
      setStatus('syncing');

      var remoteFileId = null;
      var localBackup = null;

      return store
        .ready()
        .then(function () {
          return store.backup('قبل مزامنة ' + timeLabel(now()));
        })
        .then(function (bk) {
          localBackup = bk;
          log('نسخة احتياطية قبل الدمج (' + (reason || 'مزامنة') + ')');
          return drive.pull();
        })
        .then(function (remote) {
          if (remote && remote._fileId) remoteFileId = remote._fileId;
          return store.exportSnapshot().then(function (localSnap) {
            var merged = mergeSnapshots(localSnap, remote);
            return store.importSnapshot(merged).then(function () {
              var st = merged.stats || {};
              log(
                'دمج: ' +
                  st.added +
                  ' جديد، ' +
                  st.updated +
                  ' محدّث، ' +
                  st.conflicts +
                  ' تعارض حُسم لصالح الأحدث'
              );
              return drive.push(merged, remoteFileId).then(function (fileId) {
                remoteFileId = fileId;
                log('رُفعت نسخة إلى السحابة');
                return merged;
              });
            });
          });
        })
        .then(function () {
          state.busy = false;
          return refreshCounts().then(function () {
            setStatus('synced');
            return getStatus();
          });
        })
        .catch(function (err) {
          state.busy = false;
          log('فشلت المزامنة: ' + (err.message || err));
          setStatus(navigator.onLine ? 'error' : 'offline', err);
          throw err;
        });
    }

    /* ------------------------------ الدخول ------------------------------ */

    function signIn() {
      if (useMock) {
        state.account = {
          name: 'مستخدم تجريبي',
          email: 'demo@example.com',
          picture: '',
          mock: true,
          at: now()
        };
        writeLS(SESSION_KEY, state.account);
        log('دخول تجريبي (لا يوجد Client ID)');
        setStatus(navigator.onLine ? 'idle' : 'offline');
        return Promise.resolve(state.account);
      }
      return google
        .connect()
        .then(function () {
          return google.profile();
        })
        .then(function (p) {
          state.account = {
            name: p.name || p.email,
            email: p.email,
            picture: p.picture || '',
            at: now()
          };
          writeLS(SESSION_KEY, state.account);
          log('تم الدخول بحساب جوجل');
          setStatus(navigator.onLine ? 'idle' : 'offline');
          if (cfg.autoSync) return syncNow('أول دخول').catch(function () {});
          return state.account;
        })
        .catch(function (err) {
          setStatus('error', err);
          throw err;
        });
    }

    function signOut() {
      state.account = null;
      removeLS(SESSION_KEY);
      log('تم تسجيل الخروج (البيانات المحلية باقية)');
      setStatus('signed-out');
      var done = useMock ? Promise.resolve() : google.revoke();
      return done.catch(function () {});
    }

    /* ------------------------------ الواجهة ------------------------------ */

    function card(className) {
      return el('div', 'as__card' + (className ? ' ' + className : ''));
    }

    function renderSignedOut() {
      var c = card('as__card--hero');

      var logo = el('div', 'as__logo');
      logo.appendChild(
        svgIcon('M12 21s-7-4.35-7-10V6.5L12 3l7 3.5V11c0 5.65-7 10-7 10z M9.5 11.5l1.9 1.9 3.6-3.9', 26)
      );
      c.appendChild(logo);

      c.appendChild(el('h2', 'as__h1', 'حسابك في أكاديمية نور الدين'));
      c.appendChild(
        el(
          'p',
          'as__sub',
          'سجّل الدخول بجوجل لتتزامن بياناتك بين هاتفك وحاسوبك. تُحفظ البيانات على جهازك أولاً، ويعمل التطبيق دون إنترنت، والسحابة نسخة احتياطية على حسابك.'
        )
      );

      if (useMock) {
        var note = el('div', 'as__note as__note--warn');
        note.appendChild(
          el(
            'span',
            null,
            'المزامنة بين الأجهزة لسه مش مفعّلة — بياناتك على الجهاز ده. اعمل نسخة احتياطية لو هتفتح على جهاز تاني.'
          )
        );
        c.appendChild(note);
      }

      var row = el('div', 'as__row as__row--center');
      var btn = el('button', 'as__btn as__btn--google');
      btn.type = 'button';
      btn.appendChild(googleMark(18));
      if (useMock) {
        /* مفيش Client ID: الزر ماينفعش يبان شغال */
        btn.appendChild(document.createTextNode('الدخول بجوجل — غير مفعّل بعد'));
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
        btn.title = 'المزامنة بين الأجهزة لسه مش مفعّلة — بياناتك على الجهاز ده.';
      } else {
        btn.appendChild(document.createTextNode('الدخول بجوجل'));
      }
      btn.addEventListener('click', function () {
        if (useMock) return;
        btn.disabled = true;
        signIn().catch(function () {
          /* الخطأ ظاهر في الحالة */
        }).then(function () {
          btn.disabled = false;
        });
      });
      row.appendChild(btn);
      c.appendChild(row);

      if (useMock) {
        c.appendChild(
          el(
            'p',
            'as__hint',
            'المزامنة بين الأجهزة غير مفعّلة حاليًا. بياناتك محفوظة على هذا الجهاز فقط، ولنقلها لجهاز آخر استخدم «حفظ نسخة في ملفات الجهاز» ثم «استعادة نسخة» على الجهاز التاني.'
          )
        );
      }
      var hint = el(
        'p',
        'as__hint',
        'لا نطلب سوى مساحة التطبيق المخفية على Drive (appDataFolder) واسمك وبريدك للعرض. لا يوجد خادم لنا يطّلع على بياناتك.'
      );
      c.appendChild(hint);
      root.appendChild(c);

      var facts = card();
      facts.appendChild(el('p', 'as__section-title', 'ما الذي يتزامن؟'));
      var ul = el('ul', 'as__log as__log--plain');
      [
        'الطلاب والمعلمين والأكاديميات',
        'الحصص والمواعيد والاشتراكات',
        'الرواتب والمصروفات والإيرادات',
        'الكتاب والأقسام والدروس',
        'إعدادات التطبيق'
      ].forEach(function (t) {
        ul.appendChild(el('li', null, '• ' + t));
      });
      facts.appendChild(ul);
      root.appendChild(facts);
    }

    function renderSignedIn() {
      var acc = state.account;

      /* بطاقة الحساب */
      var c1 = card();
      var row = el('div', 'as__account');
      var avatar;
      if (acc.picture) {
        avatar = el('img', 'as__avatar');
        avatar.src = acc.picture;
        avatar.alt = acc.name || '';
        avatar.referrerPolicy = 'no-referrer';
      } else {
        avatar = el('div', 'as__avatar', (acc.name || '?').trim().charAt(0));
      }
      row.appendChild(avatar);

      var who = el('div', 'as__who');
      who.appendChild(el('p', 'as__name', acc.name || 'حساب جوجل'));
      who.appendChild(el('p', 'as__email', acc.email || ''));
      row.appendChild(who);

      var out = el('button', 'as__btn as__btn--sm as__btn--ghost', 'خروج');
      out.type = 'button';
      out.addEventListener('click', function () {
        signOut();
      });
      row.appendChild(out);
      c1.appendChild(row);

      if (useMock) {
        var mockNote = el('div', 'as__note as__note--info');
        mockNote.appendChild(
          el('span', null, 'وضع تجريبي: الحساب والمزامنة تجريبيان على الجهاز نفسه حتى إضافة Client ID.')
        );
        mockNote.style.margin = '14px 0 0';
        c1.appendChild(mockNote);
      }
      root.appendChild(c1);

      /* بطاقة المزامنة */
      var c2 = card();
      var head = el('div', 'as__row');
      var pill = el('span', 'as__pill');
      pills = pills.filter(function (p) {
        return p.isConnected;
      });
      pills.push(pill);
      head.appendChild(pill);
      head.appendChild(el('span', 'as__hint', 'آخر مزامنة: ' + agoLabel(state.lastSync)));
      c2.appendChild(head);
      paintPills();

      var stats = el('div', 'as__stats');
      [
        { v: state.counts.records, l: 'سجل محفوظ' },
        { v: bytesLabel(state.counts.bytes), l: 'حجم البيانات' },
        { v: state.backups.length, l: 'نسخة احتياطية' },
        { v: device.name, l: 'هذا الجهاز' }
      ].forEach(function (s) {
        var box = el('div', 'as__stat');
        box.appendChild(el('b', null, String(s.v)));
        box.appendChild(el('span', null, s.l));
        stats.appendChild(box);
      });
      c2.appendChild(stats);

      var actions = el('div', 'as__row');
      actions.style.marginTop = '14px';

      var syncBtn = el('button', 'as__btn as__btn--primary', state.busy ? 'جاري المزامنة…' : 'مزامنة الآن');
      syncBtn.type = 'button';
      syncBtn.disabled = state.busy;
      syncBtn.addEventListener('click', function () {
        syncNow('يدوي').catch(function () {});
      });
      actions.appendChild(syncBtn);

      var bkBtn = el('button', 'as__btn', 'نسخة احتياطية الآن');
      bkBtn.type = 'button';
      bkBtn.addEventListener('click', function () {
        store.backup('نسخة يدوية').then(function () {
          log('تم عمل نسخة احتياطية يدوية');
          return refreshCounts();
        }).then(render);
      });
      actions.appendChild(bkBtn);

      if (state.backups.length) {
        var restoreBtn = el('button', 'as__btn', 'استعادة آخر نسخة');
        restoreBtn.type = 'button';
        restoreBtn.addEventListener('click', async function () {
          if (!(await window.__nurAsk({ title: 'استعادة نسخة', body: 'سيتم استرجاع آخر نسخة احتياطية واستبدال البيانات الحالية. هل نكمل؟', okText: 'استعادة', danger: true }))) return;
          store
            .restoreBackup(state.backups[0].id)
            .then(function () {
              log('تم استرجاع النسخة الاحتياطية');
              return refreshCounts();
            })
            .then(render)
            .catch(function (err) {
              window.__nurSay({ body: 'تعذّر الاسترجاع: ' + (err.message || err) });
            });
        });
        actions.appendChild(restoreBtn);
      }

      c2.appendChild(actions);

      if (state.error) {
        var errNote = el('div', 'as__note as__note--err');
        errNote.style.margin = '12px 0 0';
        errNote.appendChild(el('span', null, 'آخر خطأ: ' + state.error));
        c2.appendChild(errNote);
      }

      root.appendChild(c2);

      /* السجل */
      if (state.log.length) {
        var c3 = card();
        c3.appendChild(el('p', 'as__section-title', 'آخر عمليات المزامنة'));
        var logList = el('ul', 'as__log');
        state.log.slice(0, 6).forEach(function (entry) {
          var li = el('li');
          var t = el('time', null, timeLabel(entry.at));
          li.appendChild(t);
          li.appendChild(el('span', null, entry.message));
          logList.appendChild(li);
        });
        c3.appendChild(logList);
        root.appendChild(c3);
      }

      /* سياسة التعارض */
      var c4 = card();
      c4.appendChild(el('p', 'as__section-title', 'في حال تعارض بين جهازين'));
      c4.appendChild(
        el(
          'p',
          'as__hint',
          'كل سجل يحمل وقت آخر تعديل. عند الدمج يفوز الأحدث لكل سجل على حدة — لا للملف كله — فتتجمع التعديلات في السجلات المختلفة معاً. وقبل أي دمج تُؤخذ نسخة احتياطية على الجهاز (وتظهر بالأعلى)، فتعود إلى أي نسخة في أي وقت.'
        )
      );
      root.appendChild(c4);

      root.appendChild(
        el(
          'p',
          'as__footer',
          useMock
            ? 'وضع تجريبي — البيانات هنا على الجهاز فقط.'
            : 'البيانات محفوظة في مساحة التطبيق المخفية على Drive في حسابك: ' + cfg.fileBase + '.json'
        )
      );
    }

    function render() {
      root.classList.add('as');
      root.innerHTML = '';
      pills = pills.filter(function (p) {
        return p.isConnected;
      });
      if (!state.account) renderSignedOut();
      else renderSignedIn();
    }

    /* ------------------------------ التشغيل ------------------------------ */

    function mountPill(container) {
      var pill = el('span', 'as__pill');
      pills.push(pill);
      container.appendChild(pill);
      paintPills();
      return pill;
    }

    function boot() {
      render();
      refreshCounts().then(render);
      if (state.account && cfg.autoSync && navigator.onLine) {
        syncNow('بداية التشغيل').catch(function () {});
      }
    }

    global.addEventListener('online', function () {
      if (!state.account) return;
      log('عاد الاتصال — مزامنة تلقائية');
      if (cfg.syncOnOnline) syncNow('رجوع النت').catch(function () {});
    });

    global.addEventListener('offline', function () {
      if (!state.account) return;
      setStatus('offline');
    });

    boot();

    return {
      store: store,
      signIn: signIn,
      signOut: signOut,
      syncNow: syncNow,
      backupNow: function () {
        return store.backup('نسخة يدوية').then(function (bk) {
          return refreshCounts().then(function () {
            render();
            return bk;
          });
        });
      },
      listBackups: function () {
        return store.listBackups();
      },
      restoreBackup: function (id) {
        return store.restoreBackup(id).then(function (n) {
          return refreshCounts().then(function () {
            render();
            return n;
          });
        });
      },
      getStatus: getStatus,
      mountPill: mountPill,
      refresh: function () {
        return refreshCounts().then(function () {
          render();
          return getStatus();
        });
      },
      isMock: useMock
    };
  }

  global.createAuthSync = createAuthSync;
  global.createNurStore = createStore;
  global.NurMerge = mergeSnapshots;
})(window);
