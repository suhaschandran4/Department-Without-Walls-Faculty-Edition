/* Offline use for the Faculty Edition: fresh from the network when online, from the saved copy when not.
   Its saved copy is named dwwf-v...; it never touches the PG version's copy (dww-v...) or any other site's. */
var V = '0.44';   /* keep in step with version in config.js and the ?v= on every page */
var PRE = 'dwwf-v', CACHE = PRE + V;
var PAGES = ['./', 'index.html', 'tools.html', 'teaching.html', 'supervision.html', 'therapy.html', 'assessment.html', 'exams.html', 'mentoring.html', 'development.html', 'research.html', 'fellows.html', 'department.html', 'safe.html', 'commons.html', 'exchange.html', 'academy.html', 'learning.html', 'lab.html', 'edresearch.html', 'about.html', 'review.html', 'sheets.html'];
var CODE = ['sechash.js', 'notebook.js', 'styles.css', 'config.js', 'core.js', 'shell.js', 'curriculum.js', 'clinical.js', 'learn.js', 'faculty.js', 'faculty2.js', 'faculty3.js', 'faculty4.js', 'faculty5.js', 'faculty6.js', 'faculty7.js', 'fhome.js', 'exercises.js', 'debrief.js', 'sims35.js', 'sims36.js', 'sims37.js', 'more38.js', 'more40.js', 'more41.js', 'longround.html', 'ipsawards.js', 'qr.js', 'abscount.js', 'health.js', 'fdata1.js', 'fdata2.js', 'fdata3.js', 'fdata4.js', 'fdata5.js', 'fdata6.js', 'review.js', 'reviewmap.js', 'fulltext.js', 'library.js'];
var OTHER = ['licence.txt', 'sourceserif600.woff2', 'sourceserif700.woff2', 'inter400.woff2', 'inter500.woff2', 'inter600.woff2', 'inter700.woff2', 'barlow400.woff2', 'barlow500.woff2', 'barlow600.woff2', 'barlow700.woff2', 'barlowcondensed600.woff2', 'barlowcondensed700.woff2', 'stjohns.png', 'itop.png', 'icon-192.png', 'icon-512.png', 'manifest.json'];
/* What must be saved together, and what may be missing. A page and its scripts are one thing: they are saved together, from one release, or the release that is already on the device stays. */
var MUST = PAGES.concat(CODE.map(function (f) { return f + '?v=' + V; })), MAY = OTHER;
var FILES = MUST.concat(MAY);
/* 0.51: a page that is not in the offline copy is named as missing. The home page is no longer shown under another page's address. */
function missing51(u) {
  var name = (u.pathname.split('/').pop() || 'This page').replace(/[^\w.\-]/g, '');
  var html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Not in the offline copy</title>' +
    '<style>body{font:17px/1.55 system-ui,-apple-system,Segoe UI,Arial,sans-serif;margin:0;padding:24px;max-width:40em;color:#1c1c1c;background:#fff}h1{font-size:22px;line-height:1.3}a{color:#27286b}p.n{border-left:5px solid #a33;padding:8px 12px;background:#f6f1ea}</style></head><body>' +
    '<h1>This page is not in the offline copy</h1><p><b>' + name + '</b>, a page of Department Without Walls, Faculty Edition, was not saved on this device, and there is no connection to fetch it now. The link is not broken: open it again when you are connected.</p>' +
    '<p class="n">Urgent? Call now. If there is no answer, use your unit\'s next contact or its emergency route. Nothing on this site has to be read or filled in first.</p><p><a href="index.html">The home page of this edition</a> is saved, and lists what is.</p></body></html>';
  return new Response(html, { status: 503, statusText: 'Not kept for offline use', headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
function one52(f) { return new Request(f, { cache: 'reload' }); }   /* 'reload' skips the browser's own short-term copy, so the saved set is all from this release */
function add52(c, f) { return c.add(one52(f)).catch(function () { return new Promise(function (ok) { setTimeout(ok, 1200); }).then(function () { return c.add(one52(f)); }); }); }   /* asked for twice before it is called missing */
function light52(f) { return /^fonts\//.test(f) || /\.(woff2?|png|jpe?g|svg|txt|json|mp4|webm)$/i.test(f); }   /* a typeface or a picture: the page can be read without it */
function whole52(k) { return caches.open(k).then(function (c) { return c.match('offline-missing.json'); }).then(function (r) { return r ? r.json() : ['?']; }).catch(function () { return ['?']; }).then(function (m) { return !(m || []).some(function (f) { return !light52(String(f)); }); }); }
function json52(x) { return new Response(JSON.stringify(x), { headers: { 'Content-Type': 'application/json' } }); }
self.addEventListener('install', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf(PRE) === 0 && k !== CACHE; }).map(whole52));   /* only this edition's older copies are ever looked at */
  }).then(function (older) {
    var last = older.some(Boolean);
    return caches.open(CACHE).then(function (c) {
      var miss = [], take = function (L) { return Promise.all(L.map(function (f) { return add52(c, f).catch(function () { miss.push(f.split('?')[0]); }); })); };
      return take(MUST).then(function () {
        if (miss.length && last) return caches.delete(CACHE).then(function () { throw new Error('The new copy is not whole. The one already saved stays.'); });   /* 0.52: one page that did not arrive used to cost the reader the last good edition */
        return take(MAY);
      }).then(function () { return Promise.all([c.put('offline-missing.json', json52(miss)), c.put('offline-set.json', json52({ v: V, must: MUST.map(function (f) { return f.split('?')[0]; }), may: MAY }))]); });   /* what could not be kept is written down, so that the page can say so */
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(whole52(CACHE).then(function (whole) { return whole ? caches.keys() : []; }).then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf(PRE) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));   /* only this edition's older copies: the other editions keep their own */
  }).then(function () { return self.clients.claim(); }));
});
function keep52(r, u, res) {   /* a page that names another release's scripts, or a script of another release, does not go into this copy */
  var m = /[?&]v=([\w.]+)/.exec(u.search); if (m && m[1] !== V) return;
  if (r.mode !== 'navigate') { caches.open(CACHE).then(function (c) { c.put(r, res); }); return; }
  res.clone().text().then(function (t) { var n = /core\.js\?v=([\w.]+)/.exec(t); if (n && n[1] !== V) return; return caches.open(CACHE).then(function (c) { return c.put(r, res); }); }).catch(function () {});
}
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url); if (u.origin !== location.origin) return;
  if (/\.(mp4|webm|m4v)$/i.test(u.pathname) || r.headers.has('range')) return;   /* films stream from the server in pieces: never through this worker, never into its store */
  if (/\/corrections\.json$/.test(u.pathname)) return;   /* asked of the server each time, and never answered from a saved copy */
  /* pages are always checked with the server, so a page never pairs with code from another release */
  var net = r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' }) : fetch(r);
  e.respondWith(net.then(function (res) {
    if (res && res.ok) { try { keep52(r, u, res.clone()); } catch (x) {} }
    return res;
  }).catch(function () {
    return caches.open(CACHE).then(function (c) {
      var exact = /[?&]v=/.test(u.search) && r.mode !== 'navigate';   /* a script is answered only by the same release's script: this copy's, or that of an older page still on the device */
      return c.match(r).then(function (m) { return m || (exact ? undefined : c.match(r, { ignoreSearch: true })); }).then(function (m) { return m || caches.match(r); })
        .then(function (m) { return m || (r.mode === 'navigate' ? missing51(u) : new Response('', { status: 504, statusText: 'Not kept for offline use' })); });   /* 0.33: the home page stands in for nothing */
    });
  }));
});
