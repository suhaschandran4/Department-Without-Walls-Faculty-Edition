/* Offline use for the Faculty Edition: fresh from the network when online, from the saved copy when not.
   Its saved copy is named dwwf-v...; it never touches the PG version's copy (dww-v...) or any other site's. */
var V = '0.41';   /* keep in step with version in config.js and the ?v= on every page */
var CACHE = 'dwwf-v' + V;
var PAGES = ['./', 'index.html', 'tools.html', 'teaching.html', 'supervision.html', 'therapy.html', 'assessment.html', 'exams.html', 'mentoring.html', 'development.html', 'research.html', 'fellows.html', 'department.html', 'safe.html', 'commons.html', 'exchange.html', 'academy.html', 'learning.html', 'lab.html', 'edresearch.html', 'about.html', 'review.html'];
var CODE = ['sechash.js', 'styles.css', 'config.js', 'core.js', 'shell.js', 'curriculum.js', 'clinical.js', 'learn.js', 'faculty.js', 'faculty2.js', 'faculty3.js', 'faculty4.js', 'faculty5.js', 'faculty6.js', 'faculty7.js', 'fhome.js', 'exercises.js', 'debrief.js', 'sims35.js', 'sims36.js', 'sims37.js', 'more38.js', 'more40.js', 'more41.js', 'longround.html', 'ipsawards.js', 'qr.js', 'abscount.js', 'health.js', 'fdata1.js', 'fdata2.js', 'fdata3.js', 'fdata4.js', 'fdata5.js', 'fdata6.js', 'review.js', 'reviewmap.js', 'fulltext.js', 'library.js'];
var OTHER = ['licence.txt', 'fonts/sourceserif600.woff2', 'fonts/sourceserif700.woff2', 'fonts/inter400.woff2', 'fonts/inter500.woff2', 'fonts/inter600.woff2', 'fonts/inter700.woff2', 'fonts/barlow400.woff2', 'fonts/barlow500.woff2', 'fonts/barlow600.woff2', 'fonts/barlow700.woff2', 'fonts/barlowcondensed600.woff2', 'fonts/barlowcondensed700.woff2',
  'stjohns.png', 'itop.png', 'icon-192.png', 'icon-512.png', 'manifest.json'];
var FILES = PAGES.concat(CODE.map(function (f) { return f + '?v=' + V; }), OTHER);
function precache() {
  /* 'reload' skips the browser's own short-term copy, so the saved set is all from this release */
  return caches.open(CACHE).then(function (c) { var miss = []; return Promise.all(FILES.map(function (f) { return c.add(new Request(f, { cache: 'reload' })).catch(function () { miss.push(f.split('?')[0]); }); })).then(function () { return c.put('offline-missing.json', new Response(JSON.stringify(miss), { headers: { 'Content-Type': 'application/json' } })); });   /* 0.31: what could not be kept is written down, so that the page can say so */ });
}
self.addEventListener('install', function (e) { e.waitUntil(precache().then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  /* remove only this site's older copies */
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('dwwf-v') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url); if (u.origin !== location.origin) return;
  if (/\.(mp4|webm|m4v)$/i.test(u.pathname) || r.headers.has('range')) return;   /* films stream from the server in pieces: never through this worker, never into its store */
  /* pages are always checked with the server, so a page never pairs with code from another release */
  /* another site on the same address can clear every saved copy; if ours has gone, fill it again in the background */
  if (r.mode === 'navigate') e.waitUntil(caches.has(CACHE).then(function (has) { return has ? null : precache(); }));
  var net = r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' }) : fetch(r);
  e.respondWith(net.then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () {
    return caches.open(CACHE).then(function (c) {
      return c.match(r).then(function (m) { return m || c.match(r, { ignoreSearch: true }); }).then(function (m) { return m || (r.mode === 'navigate' ? c.match('index.html') : new Response('', { status: 504, statusText: 'Not kept for offline use' })); });   /* 0.33: the home page stands in for a page that was not kept, never for a script, a style sheet or data */
    });
  }));
});
