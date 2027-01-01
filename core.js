/* Department Without Walls, faculty version: shared helpers (storage, dates, files, dialogs).
   Copied from the PG version. The only differences: the saved-data prefix and the backup label. */
window.DWW = (function () {
  'use strict';
  var PREFIX = 'dwwf.';   /* the PG version uses 'dww.': the two never read each other's data */
  var APP = 'Department Without Walls faculty';

  /* ---------- storage ----------
     On the resident's own device their work is kept (localStorage).
     On a shared device, or until they have said whose device it is, it lasts only until the tab closes (sessionStorage). */
  function box(kind) { try { var s = window[kind], t = PREFIX + 't'; s.setItem(t, '1'); s.removeItem(t); return s; } catch (e) { return null; } }
  var LS = box('localStorage'), SS = box('sessionStorage'), MEM = {};
  var memBox = { getItem: function (k) { return Object.prototype.hasOwnProperty.call(MEM, k) ? MEM[k] : null; }, setItem: function (k, v) { MEM[k] = String(v); }, removeItem: function (k) { delete MEM[k]; }, key: function (i) { return Object.keys(MEM)[i] || null; } };
  Object.defineProperty(memBox, 'length', { get: function () { return Object.keys(MEM).length; } });
  var DEV = PREFIX + 'device';
  function keysOf(s) { var ks = []; try { for (var i = 0; i < s.length; i++) { var k = s.key(i); if (k && k.indexOf(PREFIX) === 0 && k !== DEV) ks.push(k); } } catch (e) {} return ks; }
  var ASKED = PREFIX.slice(0, -1) + '_asked';   /* set once the question has been answered on this device. It is not work: it is never moved, erased or backed up. (0.33) */
  function findMode() {
    try {
      if (LS && LS.getItem(DEV) === 'own') return 'own';
      if (LS && !LS.getItem(ASKED) && keysOf(LS).length) { LS.setItem(DEV, 'own'); LS.setItem(ASKED, '1'); return 'own'; }   // work kept here by a version from before the question was asked. Once the question has been answered, old work alone never switches saving back on.
      if (SS && SS.getItem(DEV) === 'shared') return 'shared';
    } catch (e) {}
    return '';
  }
  var mode = findMode(), devFns = [];
  /* The answer in storage wins over the one this page remembers. It is read again before every read and write, so a tab left open
     cannot go on keeping work on a device that another tab has since set as shared, and cannot switch saving back on. (0.33) */
  function sync() {
    var was = mode;
    try {
      if (!LS) return;
      var d = LS.getItem(DEV);
      if (mode === 'own' && d !== 'own') { mode = 'shared'; if (SS) SS.setItem(DEV, 'shared'); }
      else if (mode !== 'own' && d === 'own') {
        var temp = SS || memBox;
        keysOf(temp).forEach(function (k) { if (LS.getItem(k) === null) LS.setItem(k, temp.getItem(k)); temp.removeItem(k); });   // what the other tab already keeps is left as it is
        if (SS) SS.removeItem(DEV); mode = 'own';
      }
    } catch (e) {}
    if (mode !== was) setTimeout(function () { devFns.forEach(function (f) { try { f(mode, was); } catch (e) {} }); }, 0);
  }
  function back() { sync(); return mode === 'own' && LS ? LS : (SS || memBox); }
  try { window.addEventListener('storage', function (e) { if (e.key === DEV || e.key === null) sync(); }); } catch (e) {}
  function setDevice(m) {
    try {
      var temp = SS || memBox;
      if (m === 'own') {
        if (!LS) return false;
        keysOf(temp).forEach(function (k) { LS.setItem(k, temp.getItem(k)); temp.removeItem(k); });
        LS.setItem(DEV, 'own'); LS.setItem(ASKED, '1'); if (SS) SS.removeItem(DEV); mode = 'own';
      } else {
        if (LS) { LS.setItem(ASKED, '1'); LS.removeItem(DEV); keysOf(LS).forEach(function (k) { temp.setItem(k, LS.getItem(k)); LS.removeItem(k); }); }   // the answer goes first, so that no other tab writes here while the work moves out. It goes when this tab closes.
        if (SS) SS.setItem(DEV, 'shared'); mode = 'shared';
      }
      return true;
    } catch (e) { return false; }
  }
  /* ---------- what looks like a hospital or ID number is never kept (0.33) ----------
     While a box on the page holds such text, nothing typed on that page is written to this device, and whatever was written since the
     reader went into that box is taken back, so that a number typed one digit at a time leaves no part of itself behind.
     Copying, Word files and downloads wait as well, and a print shows a notice in place of the page. Display settings are still kept.
     Boxes that are meant to hold figures (a backup's text, marks, a blueprint) carry data-idok or are named in IDOK. */
  var IDRE = /\b(\d{6,}|uhid|mrn|ip no|op no|cr no|mrd|aadhaar)\b/i;
  var FREE = 'textarea, input[type=text], input:not([type])', IDOK = /^(pasteBox|iaData|pcQ|rvIn)$/, FREEKEYS = ['ui', 'meta'];
  var held = [], edit = null, lastSkip = 0;
  var IDTEXT = 'This looks like a hospital or ID number. Nothing typed on this page is kept, copied or downloaded until you take it out. A laboratory count can be written with commas.';
  function isFree(el) { try { return !!(el && el.matches && el.matches(FREE) && !el.readOnly && !IDOK.test(el.id || '') && !el.closest('[data-idok]')); } catch (e) { return false; } }
  function holding() {
    held = held.filter(function (el) { return el.isConnected && IDRE.test(el.value || ''); });
    try { document.documentElement.classList.toggle('idhold', held.length > 0); } catch (e) {}
    idBar();
    return held.length > 0;
  }
  /* While a box holds a number, nothing on the page is kept. The box may be in a tab that is not showing, so the page's header says so
     for as long as it lasts, names the tab, and has a button that goes to the box. */
  function tabOf(el) {
    var sec = el && el.closest ? el.closest('section[id]') : null, t = sec ? document.querySelector('[data-tab="' + sec.id + '"], [aria-controls="' + sec.id + '"], a[href="#' + sec.id + '"]') : null;
    return { sec: sec, away: !el.offsetParent, name: t ? (t.textContent || '').replace(/\s+/g, ' ').trim() : '' };
  }
  function idShow() {
    var el = held[0]; if (!el) return; var w = tabOf(el);
    if (w.away && w.sec) { try { location.hash = '#' + w.sec.id; } catch (e) {} setTimeout(function () { try { el.focus(); } catch (e) {} }, 400); }
    else { try { el.focus(); } catch (e) {} }
  }
  function idBar() {
    try {
      var bar = document.getElementById('idBar');
      if (!held.length) { if (bar) bar.remove(); return; }
      if (!bar) {
        bar = document.createElement('div'); bar.id = 'idBar'; bar.className = 'idbar'; bar.setAttribute('role', 'status');
        bar.innerHTML = '<b>Nothing on this page is being kept.</b> <span></span> <button type="button">Show me the box</button>';
        bar.querySelector('button').addEventListener('click', idShow);
        var top = document.querySelector('.top'); if (top) top.appendChild(bar); else document.body.insertBefore(bar, document.body.firstChild);
      }
      var w = tabOf(held[0]), s = 'A box ' + (w.away ? (w.name ? 'under ' + w.name : 'in another part of this page') : 'on this page') + ' holds what looks like a hospital or ID number. Take it out, and saving starts again.';
      var sp = bar.querySelector('span'); if (sp.textContent !== s) sp.textContent = s;
    } catch (e) {}
  }
  function skipped() {
    var n = Date.now();
    if (n - lastSkip > 8000 && held[0] && document.activeElement !== held[0]) { lastSkip = n; setTimeout(function () { toast('Not kept: a box on this page holds what looks like a hospital or ID number. Take it out first.'); }, 0); }
  }
  function takeBack() {
    if (!edit) return; var s = back();
    Object.keys(edit.prior).forEach(function (k) { try { if (edit.prior[k] === null) s.removeItem(PREFIX + k); else s.setItem(PREFIX + k, edit.prior[k]); } catch (e) {} });
  }
  function idNote(el, on) {
    try {
      if (on && !el._idn) {
        var n = document.createElement('p'); n.className = 'idnote'; n.setAttribute('role', 'alert'); n.id = 'idn' + Math.random().toString(36).slice(2, 8); n.textContent = IDTEXT;
        el.insertAdjacentElement('afterend', n); el._idn = n; el.setAttribute('aria-invalid', 'true');
        el.setAttribute('aria-describedby', ((el.getAttribute('aria-describedby') || '') + ' ' + n.id).trim());
      } else if (!on && el._idn) {
        el.setAttribute('aria-describedby', (el.getAttribute('aria-describedby') || '').replace(el._idn.id, '').trim()); if (!el.getAttribute('aria-describedby')) el.removeAttribute('aria-describedby');
        el.removeAttribute('aria-invalid'); el._idn.remove(); el._idn = null;
      }
    } catch (e) {}
  }
  /* a refusal that the reader can act on: when the box is in another tab of the page, the message says which, and opens it */
  function idStop(what) {
    if (!holding()) return false;
    var w = tabOf(held[0]);
    toast(w.away ? 'Nothing is ' + what + ' yet. A box ' + (w.name ? 'under ' + w.name : 'in another part of this page') + ' holds what looks like a hospital or ID number. Take it out first.' : 'Take out the hospital or ID number first. Nothing is ' + what + ' while it is on the page.');
    idShow();
    return true;
  }
  try {
    document.addEventListener('focusin', function (e) { var el = e.target; if (isFree(el) && (!edit || edit.el !== el)) edit = { el: el, prior: {} }; }, true);
    window.addEventListener('hashchange', function () { if (held.length) setTimeout(holding, 350); });
    document.addEventListener('input', function (e) {   // on the way down, before the tool's own listener saves anything
      var el = e.target; if (!isFree(el)) return;
      if (!edit || edit.el !== el) edit = { el: el, prior: {} };
      var bad = IDRE.test(el.value || ''), i = held.indexOf(el);
      if (bad && i < 0) { held.push(el); takeBack(); idNote(el, true); holding(); return; }
      if (!bad && i >= 0) { held.splice(i, 1); idNote(el, false); holding(); }
      /* A long piece of writing is not all lost to one number at its end: whenever the text before the cursor does not end in a digit,
         what has been kept so far is taken as safe, and a later number takes back only what was written after that point. */
      if (!bad) { var c = el.selectionStart, before = (el.value || '').slice(0, typeof c === 'number' ? c : (el.value || '').length); if (!/\d$/.test(before)) edit.prior = {}; }
    }, true);
  } catch (e) {}
  /* which saved parts hold text that looks like an identifier: asked before a backup file is made */
  function idScan() {
    var out = [], all = store.all();
    Object.keys(all).forEach(function (k) {
      if (FREEKEYS.indexOf(k) >= 0) return; var hit = false;
      (function walk(v) { if (hit) return; if (typeof v === 'string') { if (v.length < 4000 && IDRE.test(v) && !/^\d{8}$/.test(v) && !/^https?:/.test(v)) hit = true; } else if (v && typeof v === 'object') Object.keys(v).forEach(function (x) { walk(v[x]); }); })(all[k]);
      if (hit) out.push(k);
    });
    return out;
  }
  /* ---------- 0.50 / 0.42: a second tab never overwrites the first ----------
     seen50[k] is the text of key k as this page last read or wrote it. At a write, if the saved text differs from it, another tab has written:
     the page's own change (base -> mine) is applied to the saved copy (cur). Lists of entries are matched by id, or by the entry itself where it has none.
     A list of plain values is merged place by place when all three have the same length; otherwise the page's list is written, as before.
     An entry the page removed is not removed if the other tab changed it, and an entry the other tab removed is not put back unless the page changed it. */
  var seen50 = {};
  function eq50(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function obj50(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function empty50(x) { return x === '' || x === null || x === undefined || (Array.isArray(x) && !x.length) || (obj50(x) && !Object.keys(x).length); }
  function keys50(list) { var n = {}; return list.map(function (x) { var k = obj50(x) && (typeof x.id === 'string' || typeof x.id === 'number') ? 'i:' + x.id : 'j:' + JSON.stringify(x); n[k] = (n[k] || 0) + 1; return k + '#' + n[k]; }); }
  function merge50(base, mine, cur) {
    if (eq50(mine, base)) return cur;
    if (eq50(cur, base)) return mine;
    if (Array.isArray(mine) && Array.isArray(cur)) {
      if (!Array.isArray(base)) base = [];
      var recs = function (a) { return a.every(function (x) { return x !== null && typeof x === 'object'; }); };
      if (!(recs(base) && recs(mine) && recs(cur))) {
        if (base.length === mine.length && mine.length === cur.length) return mine.map(function (x, i) { return merge50(base[i], x, cur[i]); });
        return mine;
      }
      var kb = keys50(base), km = keys50(mine), kc = keys50(cur), B = {}, M = {}, out = [], ko = [];
      kb.forEach(function (k, i) { B[k] = base[i]; }); km.forEach(function (k, i) { M[k] = mine[i]; });
      cur.forEach(function (x, i) {
        var k = kc[i];
        if (k in M) { out.push(k in B && !eq50(M[k], B[k]) ? merge50(B[k], M[k], x) : x); ko.push(k); }
        else if (k in B) { if (!eq50(x, B[k])) { out.push(x); ko.push(k); } }   /* the page removed it; the other tab had changed it, so it stays */
        else { out.push(x); ko.push(k); }                                        /* the other tab added it */
      });
      mine.forEach(function (x, i) {
        var k = km[i]; if (ko.indexOf(k) >= 0) return;
        if (k in B && eq50(x, B[k])) return;                                      /* the other tab removed an entry this page did not touch */
        var at = -1, j;
        for (j = i - 1; j >= 0 && at < 0; j--) { var p = ko.indexOf(km[j]); if (p >= 0) at = p + 1; }
        if (at < 0) { for (j = i + 1; j < mine.length && at < 0; j++) { var q = ko.indexOf(km[j]); if (q >= 0) at = q; } }
        if (at < 0) at = out.length;
        out.splice(at, 0, x); ko.splice(at, 0, k);
      });
      return out;
    }
    if (obj50(mine) && obj50(cur)) {
      if (!obj50(base)) base = {};
      var res = {}, all = {};
      [base, mine, cur].forEach(function (o) { Object.keys(o).forEach(function (k) { all[k] = 1; }); });
      Object.keys(all).forEach(function (k) {
        var b = base[k], m = mine[k], c = cur[k], v;
        if (eq50(m, b)) v = c;                                                   /* the page did not change it */
        else if (eq50(c, b)) v = m;                                              /* only the page changed it */
        else if (b === undefined && empty50(m)) v = c;                           /* the page's empty starting value does not replace what another tab saved */
        else if (m === undefined) v = c;                                         /* removed here, changed there: it stays */
        else v = merge50(b, m, c);
        if (v !== undefined) res[k] = v;
      });
      return res;
    }
    return mine;
  }
  var store = {
    get: function (k, d) { try { var v = back().getItem(PREFIX + k); if (FREEKEYS.indexOf(k) < 0) seen50[k] = v; return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) {
      try {
        var s = back(), key = PREFIX + k;
        if (FREEKEYS.indexOf(k) < 0) {
          if (holding()) { skipped(); return true; }   // not a failure of the browser: the page says why, beside the box
          if (edit && !(k in edit.prior)) edit.prior[k] = s.getItem(key);
        }
        var out50 = JSON.stringify(v);
        if (FREEKEYS.indexOf(k) < 0 && (k in seen50)) {
          var cur50 = s.getItem(key);
          if (cur50 !== null && cur50 !== seen50[k]) { try { out50 = JSON.stringify(merge50(seen50[k] === null ? undefined : JSON.parse(seen50[k]), v, JSON.parse(cur50))); store.merged50 = (store.merged50 || 0) + 1; } catch (x) { out50 = JSON.stringify(v); } }
        }
        s.setItem(key, out50); if (s.getItem(key) !== out50) return false;   /* read back: a write that was not kept is not reported as kept */
        if (FREEKEYS.indexOf(k) < 0) seen50[k] = JSON.stringify(v);
        return true;
      } catch (e) { return false; }
    },
    del: function (k) { delete seen50[k]; try { var s = back(); if (edit && !(k in edit.prior)) edit.prior[k] = s.getItem(PREFIX + k); s.removeItem(PREFIX + k); } catch (e) {} },
    all: function () { var o = {}, s = back(); try { keysOf(s).forEach(function (k) { o[k.slice(PREFIX.length)] = JSON.parse(s.getItem(k)); }); } catch (e) {} return o; },
    clear: function () { seen50 = {}; var s = back(); try { keysOf(s).forEach(function (k) { s.removeItem(k); }); } catch (e) {} },
    has50: function (k) { return k in seen50; },
    ok: function () { return !!(LS || SS); }
  };

  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- dates (local, never UTC for calendar dates) ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parseD(s) { if (!s) return null; var a = String(s).split('-').map(Number); if (!a[0]) return null; return new Date(a[0], (a[1] || 1) - 1, a[2] || 1); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function ym(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function ymd(d) { return '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function addMonths(d, n) { var r = new Date(d.getFullYear(), d.getMonth() + n, 1); var last = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate(); r.setDate(Math.min(d.getDate(), last)); return r; }
  function today() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function days(a, b) { return Math.round((b - a) / 86400000); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmt(d) { return d ? d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear() : ''; }
  function fmtMY(d) { return d ? MON[d.getMonth()] + ' ' + d.getFullYear() : ''; }
  function fmtM(d) { return d ? MON[d.getMonth()] + ' ' + String(d.getFullYear()).slice(2) : ''; }

  /* ---------- residency profile ---------- */
  var ROTA = [
    { n: 'General psychiatry (ward and OPD)', k: 'gen', s: 1, d: 6 },
    { n: 'Clinical psychology', k: 'psy', s: 7, d: 1 },
    { n: 'Emergency and internal medicine', k: 'med', s: 8, d: 1 },
    { n: 'Neurology', k: 'neuro', s: 9, d: 2 },
    { n: 'General psychiatry (ward and OPD)', k: 'gen', s: 11, d: 2 },
    { n: 'Child and adolescent psychiatry', k: 'cap', s: 13, d: 3 },
    { n: 'Addiction psychiatry', k: 'add', s: 16, d: 3 },
    { n: 'District Residency Programme', k: 'drp', s: 19, d: 3 },
    { n: 'Consultation-liaison psychiatry', k: 'cl', s: 22, d: 3 },
    { n: 'Community psychiatry', k: 'comm', s: 25, d: 2 },
    { n: 'Psychiatric hospital and forensic psychiatry', k: 'foren', s: 27, d: 1 },
    { n: 'Elective', k: 'elect', s: 28, d: 2 },
    { n: 'General psychiatry (ward and OPD)', k: 'gen', s: 30, d: 7 }
  ];
  var POSTING_KINDS = [
    ['gen', 'General psychiatry'], ['cap', 'Child and adolescent'], ['add', 'Addiction'], ['cl', 'Consultation-liaison'],
    ['neuro', 'Neurology'], ['comm', 'Community'], ['elect', 'Elective'], ['med', 'Emergency and medicine'],
    ['foren', 'Psychiatric hospital and forensic'], ['psy', 'Clinical psychology'], ['drp', 'District Residency'], ['other', 'Other']
  ];

  function profileDefaults(join, course) {
    var j = join || new Date(today().getFullYear(), today().getMonth(), 1);
    var exam = addMonths(j, 35), dnb = course === 'dnb';
    return {
      name: '', university: '', college: '', course: dnb ? 'dnb' : 'md', uniType: '', internal: '', pat: null,
      join: iso(j), exam: ym(exam), drpSem: '4', drpStart: '',
      protocolDue: dnb ? iso(addDays(j, 180)) : iso(addDays(addMonths(j, 6), -1)),
      thesisDue: dnb ? iso(addMonths(j, 26)) : iso(addMonths(new Date(exam.getFullYear(), exam.getMonth(), 1), -6)),
      rota: ROTA.map(function (r) { return { n: r.n, k: r.k, s: r.s, d: r.d }; }),
      done: {}, custom: []
    };
  }
  function exampleProfile() {
    var t = today();
    var j = new Date(t.getFullYear(), t.getMonth() - 10, 1);
    var p = profileDefaults(j);
    p.name = 'Example resident';
    p.example = true;
    p.done = { guide: iso(addDays(j, 10)), elog: iso(addDays(j, 7)), topic: iso(addMonths(j, 3)), rc: iso(addMonths(j, 5)), protocol: iso(addDays(addMonths(j, 6), -3)), iec: iso(addMonths(j, 7)), ctri: iso(addMonths(j, 7)) };
    return p;
  }
  function getProfile() { return store.get('profile', null); }
  function monthOf(p, d) {
    var j = parseD(p.join); if (!j) return 0;
    var k = (d.getFullYear() - j.getFullYear()) * 12 + (d.getMonth() - j.getMonth());
    if (d.getDate() < j.getDate()) k -= 1;
    return k + 1;
  }
  function monthStart(p, k) { return addMonths(parseD(p.join), k - 1); }
  function monthEnd(p, k) { return addDays(addMonths(parseD(p.join), k), -1); }
  function postingAt(p, k) {
    var hit = null; (p.rota || []).forEach(function (r) { if (k >= +r.s && k < +r.s + +r.d) hit = r; });
    return hit;
  }

  /* ---------- toast, modal, confirm ---------- */
  var toastEl, modalEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }
  devFns.push(function (m) { toast(m === 'own' ? 'This device was set as your own in another tab. Your work is kept here now.' : 'This device was set as shared in another tab. What you type here now lasts only until this tab closes.'); });
  function modal(title, bodyHtml, actions) {
    if (!modalEl) {
      modalEl = document.createElement('div'); modalEl.className = 'modal'; modalEl.setAttribute('role', 'dialog'); modalEl.setAttribute('aria-modal', 'true'); modalEl.setAttribute('aria-labelledby', 'mTitle');
      modalEl.innerHTML = '<div class="box"><h2 id="mTitle"></h2><div id="mBody"></div><div class="row end" id="mAct" style="margin-top:16px"></div></div>';
      document.body.appendChild(modalEl);
      modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeModal(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modalEl.classList.contains('open')) closeModal(); });
    }
    if (!modalEl.classList.contains('open')) from50 = document.activeElement;   /* 0.50: where the reader was, to go back to */
    modalEl.querySelector('#mTitle').textContent = title;
    modalEl.querySelector('#mBody').innerHTML = bodyHtml;
    var act = modalEl.querySelector('#mAct'); act.innerHTML = '';
    (actions || [{ label: 'Close' }]).forEach(function (a) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = a.label; if (a.primary) b.className = 'primary';
      b.addEventListener('click', function () { var keep = a.fn ? a.fn() : false; if (keep !== true) closeModal(); });
      act.appendChild(b);
    });
    modalEl.classList.add('open');
    /* 0.50: a panel opens at its top. A list of links used to open scrolled down to its Close button, the first thing in it that could take focus. */
    var f = modalEl.querySelector('#mBody textarea, #mBody input, #mBody select'), t50 = modalEl.querySelector('#mTitle');
    if (f) f.focus(); else if (t50) { t50.setAttribute('tabindex', '-1'); try { t50.focus({ preventScroll: true }); } catch (x) { t50.focus(); } }
    var bx50 = modalEl.querySelector('.box'); if (bx50) bx50.scrollTop = 0; modalEl.scrollTop = 0;
    return modalEl;
  }
  var from50 = null;
  function closeModal() {
    if (!modalEl) return; var was50 = modalEl.classList.contains('open'); modalEl.classList.remove('open');
    if (was50 && from50) { var f = from50, ae = document.activeElement; from50 = null; try { if (f.focus && document.contains(f) && (!ae || ae === document.body || modalEl.contains(ae))) f.focus({ preventScroll: true }); } catch (e) {} }
  }
  function confirmBox(title, text, yes) {
    return new Promise(function (res) {
      modal(title, '<p>' + esc(text) + '</p>', [{ label: 'Cancel', fn: function () { res(false); } }, { label: yes || 'Yes', primary: true, fn: function () { res(true); } }]);
    });
  }

  /* ---------- copy and files ---------- */
  function showText(title, text, note) {
    modal(title, (note ? '<p class="small muted">' + esc(note) + '</p>' : '') + '<textarea readonly id="mText"></textarea>', [{ label: 'Copy', primary: true, fn: function () { copy(text); return true; } }, { label: 'Close' }]);
    var ta = document.getElementById('mText'); ta.value = text; ta.focus(); ta.select();
  }
  function copy(text) {
    if (idStop('copied')) return Promise.resolve(false);
    var fail50 = function () {
      showText('Copy this text', text, 'Not copied for you: the browser did not allow it. Select all and copy.');
      setTimeout(function () { [].forEach.call(document.querySelectorAll('[role=status], [aria-live]'), function (e) { if (!e.closest('.modal') && /^Copied\b/.test((e.textContent || '').trim())) e.textContent = 'Not copied for you. The text is in the box on the screen: select it and copy it.'; }); }, 0);
      return false;
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(function () { toast('Copied'); return true; }, fail50);
      }
    } catch (e) {}
    return Promise.resolve(fail50());
  }
  var inClaude = !!(window.claude && typeof window.claude.use === 'function');
  var dl = null;
  if (inClaude) { try { window.claude.use('downloads').then(function (d) { dl = d; }, function () {}); } catch (e) {} }
  var CLAUDE_OK = /\.(txt|json|md|docx|csv|html|pdf|xlsx|zip)$/i;
  function saveFile(name, data, mime) {
    if (idStop('downloaded')) return Promise.resolve(false);
    if (inClaude) {
      if (dl && CLAUDE_OK.test(name)) {
        return dl.save({ filename: name, data: data }).then(function () { toast('Saved'); return true; }, function (err) {
          if (err && err.code === 'declined') { toast('Not saved'); return false; }
          fallback(); return false;
        });
      }
      fallback(); return Promise.resolve(false);
    }
    try {
      var blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'text/plain' });
      var url = URL.createObjectURL(blob); var a = document.createElement('a');
      a.href = url; a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 2000);
      toast('Downloading ' + name); return Promise.resolve(true);
    } catch (e) { fallback(); return Promise.resolve(false); }
    function fallback() {
      if (typeof data === 'string') showText(name, data, 'This viewer cannot save this kind of file. Copy the text below, or open the website version of the toolkit to download it.');
      else modal('Download not available here', '<p>This viewer cannot save this file. Open the website version of the toolkit to download it.</p>');
    }
  }
  function printPage() {
    if (idStop('printed')) return;
    if (inClaude) { modal('Printing', '<p>Printing is blocked inside the Claude viewer. Open the website version of the toolkit and print from there, or use Copy or Download.</p>'); return; }
    try { window.print(); } catch (e) { toast('Printing is not available here'); }
  }

  /* ---------- calendar ---------- */
  function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function fold(line) { var out = []; while (line.length > 73) { out.push(line.slice(0, 73)); line = ' ' + line.slice(73); } out.push(line); return out.join('\r\n'); }
  function ics(events, calName) {
    var now = new Date(); var stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//IToP//Department Without Walls//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsEsc(calName || 'Residency')];
    events.forEach(function (e, i) {
      L.push('BEGIN:VEVENT', 'UID:' + (e.uid || ('dww' + i + ymd(e.date))) + '@department-without-walls', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + ymd(e.date), 'DTEND;VALUE=DATE:' + ymd(addDays(e.date, 1)), 'SUMMARY:' + icsEsc(e.title));
      if (e.desc) L.push('DESCRIPTION:' + icsEsc(e.desc));
      if (e.alarm) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(e.title), 'TRIGGER:-P' + e.alarm + 'D', 'END:VALARM');
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }
  function gcal(title, date, details) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + ymd(date) + '/' + ymd(addDays(date, 1)) + '&details=' + encodeURIComponent(details || '');
  }

  /* ---------- Word (.docx) writer: Times New Roman 12, 1.5 spacing, A4 ---------- */
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0, true); h.setUint16(8, 0, true);
      h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true);
      h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0, true); c.setUint16(10, 0, true);
      c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
      c.setUint16(28, name.length, true); c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true);
      c.setUint32(38, 0, true); c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), name);
      offset += 30 + name.length + data.length;
    });
    var cdSize = central.reduce(function (s, a) { return s + a.length; }, 0);
    var e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(4, 0, true); e.setUint16(6, 0, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, cdSize, true); e.setUint32(16, offset, true); e.setUint16(20, 0, true);
    return new Blob(parts.concat(central, [new Uint8Array(e.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  function x(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
  /* blocks: [{h:1|2|3,t:'...'}, {p:'...'}, {li:'...'}, {kv:['Label','value']}] */
  function docx(blocks) {
    var body = blocks.map(function (b) {
      if (b.h) return '<w:p><w:pPr><w:pStyle w:val="Heading' + b.h + '"/></w:pPr><w:r><w:t xml:space="preserve">' + x(b.h === 1 ? b.t : b.t) + '</w:t></w:r></w:p>';
      if (b.kv) return '<w:p><w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">' + x(b.kv[0]) + ': </w:t></w:r><w:r><w:t xml:space="preserve">' + x(b.kv[1]) + '</w:t></w:r></w:p>';
      var t = b.li !== undefined ? '\u2022 ' + b.li : (b.p || '');
      return String(t).split(/\n/).map(function (line) { return '<w:p>' + (b.li !== undefined ? '<w:pPr><w:ind w:left="360" w:hanging="360"/></w:pPr>' : '') + '<w:r><w:t xml:space="preserve">' + x(line) + '</w:t></w:r></w:p>'; }).join('');
    }).join('');
    var W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + W + '><w:body>' + body +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
    var rpr = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:color w:val="000000"/>';
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ' + W + '>' +
      '<w:docDefaults><w:rPrDefault><w:rPr>' + rpr + '<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="en-IN"/></w:rPr></w:rPrDefault>' +
      '<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="160" w:after="60"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>' +
      '</w:styles>';
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
    var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
    var drels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
    return zip([{ name: '[Content_Types].xml', data: ct }, { name: '_rels/.rels', data: rels }, { name: 'word/document.xml', data: doc }, { name: 'word/_rels/document.xml.rels', data: drels }, { name: 'word/styles.xml', data: styles }]);
  }

  /* ---------- CSV ---------- */
  function csvCell(v) { var s = String(v === undefined || v === null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function toCSV(rows) { return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n'; }
  function parseCSV(text) {
    var rows = [], row = [], f = '', q = false, i = 0, c;
    text = String(text).replace(/^\uFEFF/, '');
    for (; i < text.length; i++) {
      c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    rows = rows.map(function (r) { return r.map(function (v) { return /^'[=+\-@\t\r]/.test(v) ? v.slice(1) : v; }); });   // undo the guard that export adds, so a round trip leaves the text as it was
    return rows.filter(function (r) { return r.some(function (v) { return String(v).trim() !== ''; }); });
  }

  /* ---------- backup ---------- */
  function backupText() { return JSON.stringify({ app: APP, version: 1, saved: new Date().toString(), data: store.all() }, null, 1); }
  function restoreText(t) {
    var o = JSON.parse(t); if (!o || !o.data || typeof o.data !== 'object' || (o.app && o.app !== APP)) throw new Error('Not a backup from the faculty version');
    /* Write every part, read each one back, and if any part was not kept put all of them back as they were. (0.33)
       The error says whether what was here before is intact, so that the page never reports a restore that did not happen. */
    var keys = Object.keys(o.data), s = back(), prior = {}, tried = [];
    keys.forEach(function (k) { try { prior[k] = s.getItem(PREFIX + k); } catch (e) { prior[k] = null; } });
    try {
      keys.forEach(function (k) {
        var t2 = JSON.stringify(o.data[k]); tried.push(k); s.setItem(PREFIX + k, t2);
        if (s.getItem(PREFIX + k) !== t2) throw new Error('not kept');
      });
    } catch (e) {
      var intact = true;
      tried.forEach(function (k) {
        try { if (prior[k] === null) s.removeItem(PREFIX + k); else s.setItem(PREFIX + k, prior[k]); } catch (x) {}
        try { if (s.getItem(PREFIX + k) !== prior[k]) intact = false; } catch (x) { intact = false; }
      });
      var err = new Error('Restore stopped'); err.stopped = true; err.intact = intact; throw err;
    }
    return keys.length;
  }
  function readFile(input) {
    return new Promise(function (res, rej) { var f = input.files && input.files[0]; if (!f) return rej(new Error('No file')); var r = new FileReader(); r.onload = function () { res(String(r.result)); }; r.onerror = rej; r.readAsText(f); });
  }

  /* ---------- hash tabs: <nav class="tabs" data-tabs> with <a href="#name"> and sections id="name" ---------- */
  /* a link can carry one argument after the tab name: page.html#tab:argument */
  function hashArg() { var h = (location.hash || '').slice(1), i = h.indexOf(':'); if (i < 0) return ''; try { return decodeURIComponent(h.slice(i + 1)); } catch (e) { return h.slice(i + 1); } }
  function tabs(nav, onShow) {
    var links = [].slice.call(nav.querySelectorAll('a[href^="#"]'));
    var names = links.map(function (a) { return a.getAttribute('href').slice(1); });
    function show() {
      var raw = (location.hash || '').slice(1), h = raw.split(':')[0], el = null, sec;
      /* 0.34: an address may name something inside a section (an exercise, a form). The section that holds it is opened, and the page moves to it.
         Where the thing is drawn by a script after the page has loaded, the address is tried once more a moment later. */
      if (names.indexOf(h) < 0) {
        try { el = raw && /^[A-Za-z][\w-]*$/.test(raw) ? document.getElementById(raw) : null; } catch (e) { el = null; }
        sec = el && el.closest ? el.closest('section[id]') : null; while (sec && names.indexOf(sec.id) < 0) sec = sec.parentElement ? sec.parentElement.closest('section[id]') : null;   /* 0.49: a part inside a tab's section opens that tab, from any tab */
        if (sec && names.indexOf(sec.id) >= 0) h = sec.id; else { if (raw && !el && !show.again) { show.again = 1; setTimeout(show, 450); } el = null; h = names.indexOf(show.last) >= 0 && raw && !show.first ? show.last : names[0]; }
      }
      show.first = 0; show.last = h;
      names.forEach(function (n) { var s = document.getElementById(n); if (s) s.hidden = n !== h; });
      links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + h ? 'true' : 'false'); });
      if (onShow) onShow(h);
      if (el) setTimeout(function () { try { el.scrollIntoView({ block: 'start' }); var hd = /^H[1-4]$/.test(el.tagName) ? el : el.querySelector('h2, h3'); if (hd) { if (!hd.hasAttribute('tabindex')) hd.setAttribute('tabindex', '-1'); hd.focus({ preventScroll: true }); } } catch (e) {} }, 30);
    }
    show.first = 1;
    window.addEventListener('hashchange', function () { show.again = 0; show(); }); show();
    return show;
  }

  /* ---------- residency milestones (shared by home, planner, seminars) ---------- */
  var THESIS_STAGES = ['Topic', 'Feasibility', 'Protocol', 'Committee and university', 'Ethics approval', 'Pilot', 'Data collection', 'Analysis', 'Writing', 'Submission', 'Paper'];
  function drpWindow(p) {
    var j = parseD(p.join);
    var s = p.drpStart ? parseD(p.drpStart) : (p.drpSem ? addMonths(j, (+p.drpSem - 1) * 6) : addMonths(j, 18));
    return { start: s, end: addDays(addMonths(s, 3), -1) };
  }
  function examDate(p) { var j = parseD(p.join); return (p.exam ? parseD(p.exam) : null) || addMonths(j, 35); }
  function milestones(p, all) {
    if (!all && p.na) { var na = p.na; return milestones(p, true).filter(function (m) { return !na[m.id]; }); }   // what does not apply to this resident is left out everywhere but the planner's own lists
    var j = parseD(p.join); if (!j) return [];
    var exam = examDate(p);
    var thesisDue = parseD(p.thesisDue) || addMonths(exam, -6);
    var protocolDue = parseD(p.protocolDue) || addDays(addMonths(j, 6), -1);
    function endOf(k) { return addDays(addMonths(j, k), -1); }
    var iec = addMonths(protocolDue, 1), dcStart = addDays(iec, 14), dcEnd = addMonths(thesisDue, -4);
    var midT = (dcStart.getTime() + dcEnd.getTime()) / 2, mid = new Date(midT); mid = new Date(mid.getFullYear(), mid.getMonth(), mid.getDate());
    var drp = drpWindow(p);
    var L = [
      { id: 'elog', t: 'Set up your e-logbook and update it every week', d: addDays(j, 7), ty: 'rule', a: 'clinical', n: 'PGMER-2023 asks for a weekly e-logbook that your guide authenticates every month.' },
      { id: 'guide', t: 'Meet your thesis guide and agree how often you will meet', d: addDays(j, 14), ty: 'sug', a: 'thesis' },
      { id: 'topic', t: 'Thesis topic agreed with your guide', d: endOf(3), ty: 'sug', a: 'thesis' },
      { id: 'ptstart', t: 'Start your first supervised psychotherapy case', d: endOf(3), ty: 'con', a: 'therapy', n: 'IPS and IToP consensus on psychotherapy training (2025): training should begin within the first few months of residency.' },
      { id: 'mentor', t: 'A faculty mentor assigned for your three years', d: addDays(j, 84), ty: 'con', a: 'clinical', n: 'IPS and IToP consensus on faculty mentorship (2026): mentoring should begin at induction, within 8 to 12 weeks of joining, with the same mentor for three years and protected one-to-one time. Your thesis guide is your research mentor. Where a department is short of mentors, faculty from another college, or retired senior faculty, with at least ten years of experience can take part.' },
      { id: 'rc', t: 'Protocol to the department or institutional research committee', d: addMonths(protocolDue, -1), ty: 'sug', a: 'thesis' },
      { id: 'protocol', t: 'Protocol (synopsis) submitted to the university', d: protocolDue, ty: 'uni', a: 'thesis', n: 'Universities set different deadlines. Enter yours in your details.' },
      { id: 'iec', t: 'Ethics committee approval received', d: iec, ty: 'sug', a: 'thesis', n: 'No participant can be enrolled before approval.' },
      { id: 'ctri', t: 'CTRI registration, if your study is a clinical trial', d: addDays(iec, 10), ty: 'rule', opt: true, a: 'thesis', n: 'Register before the first participant is enrolled. Tick it off if your study is not a trial.' },
      { id: 'dcstart', t: 'Start data collection', d: dcStart, ty: 'sug', a: 'thesis' },
      { id: 'dchalf', t: 'Half of your sample recruited', d: mid, ty: 'sug', a: 'thesis' },
      { id: 'dcend', t: 'Data collection complete', d: dcEnd, ty: 'sug', a: 'thesis' },
      { id: 'analysis', t: 'Analysis done and tables drafted', d: addMonths(thesisDue, -3), ty: 'sug', a: 'thesis' },
      { id: 'draft', t: 'Full thesis draft to your guide', d: addMonths(thesisDue, -2), ty: 'sug', a: 'thesis' },
      { id: 'thesis', t: 'Thesis submitted to the university', d: thesisDue, ty: 'rule', a: 'thesis', n: 'NMC MD Psychiatry guidelines: at least six months before the theory and practical examinations. Whether it must also be accepted before you can sit the exam is set by your university, so check its ordinance.' },
      { id: 'rm', t: 'Online research methodology course certificate', d: endOf(12), ty: 'rule', a: 'courses', n: 'PGMER-2023: complete it in the first year. You need the certificate to sit the final exam.' },
      { id: 'ethics', t: 'Ethics course (Good Clinical Practice) certificate', d: endOf(12), ty: 'rule', a: 'courses', n: 'PGMER-2023: ideally in the first year. You need the certificate to sit the final exam.' },
      { id: 'bcls', t: 'BCLS and ACLS certificates', d: endOf(12), ty: 'rule', a: 'courses', n: 'PGMER-2023: ideally in the first year. You need them to sit the final exam.' },
      { id: 'pt30', t: '30 supervised psychotherapy hours logged', d: endOf(12), ty: 'sug', a: 'therapy', n: 'Pacing towards the NMC minimum of 100 supervised hours.' },
      { id: 'poster', t: 'Poster at a state, zonal or national conference', d: endOf(18), ty: 'sug', a: 'research', n: 'Any one of a poster, a podium talk or an accepted first-author paper meets the PGMER-2023 requirement. Aim for more than one.' },
      { id: 'drp', t: 'District Residency Programme begins', d: drp.start, ty: 'rule', a: 'drp', n: 'PGMER-2023: three months in a district hospital in the 3rd, 4th or 5th semester. You need the completion certificate to sit the final exam.' },
      { id: 'drpend', t: 'District Residency ends: collect your completion certificate', d: drp.end, ty: 'rule', a: 'drp' },
      { id: 'papersub', t: 'First-author paper submitted to a journal', d: endOf(24), ty: 'sug', a: 'research' },
      { id: 'pt65', t: '65 supervised psychotherapy hours logged', d: endOf(24), ty: 'sug', a: 'therapy' },
      { id: 'podium', t: 'Podium presentation at a conference', d: endOf(30), ty: 'sug', a: 'research' },
      { id: 'revision', t: 'Start structured revision for the final exam', d: addDays(thesisDue, 14), ty: 'sug', a: 'exam' },
      { id: 'mock1', t: 'Mock exam 1: long case and viva', d: addMonths(exam, -4), ty: 'sug', a: 'exam' },
      { id: 'eligible', t: 'Eligibility check: poster, podium talk or accepted first-author paper', d: addMonths(exam, -3), ty: 'rule', a: 'research', n: 'PGMER-2023 needs at least one of the three before the final exam. Some universities ask for more.' },
      { id: 'cme', t: 'Two CME programmes attended', d: addMonths(exam, -3), ty: 'rule', a: 'courses', n: 'NMC MD Psychiatry curriculum: at least two CME programmes in three years.' },
      { id: 'ptcases', t: 'Six to ten psychotherapy cases, each with a written formulation', d: addMonths(exam, -3), ty: 'con', a: 'therapy', n: 'IPS and IToP consensus on psychotherapy training (2025): at least 6 to 10 cases during training, with formulations documented and available to the external examiners at the final examination.' },
      { id: 'pt100', t: '100 supervised psychotherapy hours logged', d: addMonths(exam, -3), ty: 'rule', a: 'therapy', n: 'NMC MD Psychiatry curriculum: at least 100 supervised hours of psychological interventions, individual and group.' },
      { id: 'mock2', t: 'Mock exam 2: long case, short cases and viva', d: addDays(exam, -45), ty: 'sug', a: 'exam' },
      { id: 'exam', t: 'Final university examination', d: exam, ty: 'uni', a: 'exam', n: 'Set the month your university announces.' }
    ];
    var inter = +p.internal || 0;
    if (inter) { for (var km = inter; km <= 30; km += inter) L.push({ id: 'int' + km, t: 'Internal examination, month ' + km, d: endOf(km), ty: 'uni', a: 'exam', n: 'Your college or university sets the real date. Add it under My own deadlines and tick this one off.' }); }
    if (p.course === 'dnb') L.forEach(function (m) {
      if (m.id === 'exam') { m.t = 'DNB final examination'; m.n = 'NBEMS announces the session and its dates. Set the month in your details.'; return; }
      if (m.id === 'protocol') { m.t = 'Thesis protocol submitted to NBEMS'; m.ty = 'uni'; m.n = 'This date is 180 days from joining, from the NBEMS notice of November 2023. NBEMS revised its provisions in 2026: for the 2025 admission session onwards, the protocol is reported to be due within one year of the scheduled last date of joining. The earlier date is kept here so that nothing is missed. Read the current notice for your batch and change the date in your details.'; return; }
      if (m.id === 'thesis') { m.t = 'Thesis submitted to NBEMS'; m.ty = 'uni'; m.n = 'Within 26 months of joining for three-year courses (NBEMS notices of November 2023 and 2026). Trainees admitted from 2025 complete the Basic Course in Biomedical Research before submitting. An NBEMS notice of 2 July 2026 also sets outer limits: the thesis no later than two years after the scheduled end of training, accepted within two years of submission, and the course completed within seven years. Check the latest notice and the information bulletin for your exam session.'; return; }
      if (m.ty === 'rule') { m.ty = 'uni'; m.n = 'For MD, the rule is: ' + (m.n || 'set by the NMC.') + ' NBEMS sets its own requirements for DNB trainees. Check its information bulletin and your institution, then change this date or tick it off.'; }
    });
    (p.custom || []).forEach(function (c) { var d = parseD(c.d); if (d && c.t) L.push({ id: 'c_' + c.id, t: c.t, d: d, ty: 'own', a: 'own' }); });
    L.sort(function (a, b) { return a.d - b.d; });
    return L;
  }
  function msStatus(m, p, t) {
    if (p.na && p.na[m.id]) return 'na';
    if (p.done && p.done[m.id]) return 'done';
    var dd = days(t, m.d);
    if (dd < 0) return 'late';
    if (dd <= 30) return 'soon';
    return 'later';
  }

  /* ---------- textareas that grow with their text ---------- */
  function grow(el) { if (!el || el.tagName !== 'TEXTAREA' || !el.offsetParent) return; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 3, 1400) + 'px'; }
  function autogrow(root) {
    if (!root) return;
    root.addEventListener('input', function (e) { grow(e.target); });
    var run = function () { [].slice.call(root.querySelectorAll('textarea')).forEach(grow); };
    run(); return run;
  }

  return {
    grow: grow, autogrow: autogrow,
    THESIS_STAGES: THESIS_STAGES, drpWindow: drpWindow, examDate: examDate, milestones: milestones, msStatus: msStatus,
    store: store, esc: esc, parseD: parseD, iso: iso, ym: ym, ymd: ymd, addDays: addDays, addMonths: addMonths, today: today, days: days,
    fmt: fmt, fmtMY: fmtMY, fmtM: fmtM, MON: MON, ROTA: ROTA, POSTING_KINDS: POSTING_KINDS,
    profileDefaults: profileDefaults, exampleProfile: exampleProfile, getProfile: getProfile, monthOf: monthOf, monthStart: monthStart, monthEnd: monthEnd, postingAt: postingAt,
    toast: toast, modal: modal, closeModal: closeModal, confirmBox: confirmBox, showText: showText, copy: copy, saveFile: saveFile, printPage: printPage, inClaude: inClaude,
    ics: ics, gcal: gcal, docx: docx, toCSV: toCSV, parseCSV: parseCSV, backupText: backupText, restoreText: restoreText, hashArg: hashArg, readFile: readFile, tabs: tabs,
    device: function () { sync(); return mode; }, setDevice: setDevice, canKeep: function () { return !!LS; },
    onDevice: function (f) { devFns.push(f); }, idCheck: function (t) { return IDRE.test(String(t || '')); }, holding: holding, idScan: idScan, idStop: idStop,
    mix: function (A) { var a = A.slice(), i, j, t; for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }   /* a new order each time: answer options are never shown in the order they were written */
  };
})();
