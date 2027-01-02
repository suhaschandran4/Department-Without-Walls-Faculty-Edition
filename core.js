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
  /* ---------- 0.51 / 0.43 / 0.21: whose device, tab by tab ----------
     What was said in a tab stands for that tab. A tab set as shared, or one that holds work typed before anyone answered, is not switched to
     keeping its work by an answer given in another tab: its work is kept only by an answer given in the tab that holds it.
     When work typed in a tab joins work already kept, both stay: entries of both lists, and the kept entry where two share an id. */
  var NOTWORK51 = {}; ['ui', 'meta', 'entered'].forEach(function (k) { NOTWORK51[PREFIX + k] = 1; });
  var busy51 = [];   /* other holders of unsaved words in this page (the notebook) */
  /* Whether this tab holds work that was typed before it was keeping work. The tab's storage also holds small flags of the pages
     (a notice already shown, and the like), so the names in it are not the test: a mark is set when the toolkit itself writes work there. */
  var TEMP51 = PREFIX.slice(0, -1) + '_temp', tempMem51 = false;
  function mark51() { tempMem51 = true; try { if (SS) SS.setItem(TEMP51, '1'); } catch (e) {} }
  function unmark51() { tempMem51 = false; try { if (SS) SS.removeItem(TEMP51); } catch (e) {} }
  function temp51() { try { if (SS && SS.getItem(TEMP51) === '1') return true; } catch (e) {} return tempMem51 || busy51.some(function (f) { try { return !!f(); } catch (e) { return false; } }); }
  function join51(m, c) {
    var isO = function (x) { return !!x && typeof x === 'object' && !Array.isArray(x); };
    if (Array.isArray(m) && Array.isArray(c)) {
      var rec = function (a) { return a.every(function (x) { return x !== null && typeof x === 'object'; }); };
      if (!(rec(m) && rec(c))) return m;
      var key = function (x) { return isO(x) && (typeof x.id === 'string' || typeof x.id === 'number') ? 'i:' + x.id : 'j:' + JSON.stringify(x); }, have = {}, out = c.slice();
      c.forEach(function (x) { have[key(x)] = 1; }); m.forEach(function (x) { if (!have[key(x)]) out.push(x); });
      return out;
    }
    if (isO(m) && isO(c)) { var r = {}; Object.keys(c).forEach(function (k) { r[k] = c[k]; }); Object.keys(m).forEach(function (k) { r[k] = (k in c) ? join51(m[k], c[k]) : m[k]; }); return r; }
    return m;
  }
  function findMode() {
    try {
      if (SS && SS.getItem(DEV) === 'shared') return 'shared';
      if (LS && LS.getItem(DEV) === 'own') return (SS && SS.getItem(TEMP51) === '1') ? '' : 'own';
      if (LS && !LS.getItem(ASKED) && keysOf(LS).length) { LS.setItem(DEV, 'own'); LS.setItem(ASKED, '1'); return 'own'; }   // work kept here by a version from before the question was asked. Once the question has been answered, old work alone never switches saving back on.
    } catch (e) {}
    return '';
  }
  var mode = findMode(), devFns = [], endFns51 = [], born51 = Date.now();
  /* The answer in storage is read again before every read and write, so a tab left open cannot go on keeping work on a device
     that another tab has since set as shared (0.33). The other way round nothing moves by itself (0.51). */
  function sync() {
    var was = mode;
    try {
      if (!LS) return;
      var d = LS.getItem(DEV), temp = SS || memBox;
      if (mode === 'own' && d !== 'own') { mode = 'shared'; if (SS) SS.setItem(DEV, 'shared'); }
      else if (mode === '' && d === 'own' && !temp51()) {
        keysOf(temp).forEach(function (k) { if (LS.getItem(k) === null) LS.setItem(k, temp.getItem(k)); temp.removeItem(k); });   // display settings only: nothing that was typed is here
        mode = 'own';
      }
    } catch (e) {}
    if (mode !== was) setTimeout(function () { devFns.forEach(function (f) { try { f(mode, was); } catch (e) {} }); }, 0);
  }
  function back() { sync(); return mode === 'own' && LS ? LS : (SS || memBox); }
  function other51() { try { return !!LS && mode !== 'own' && LS.getItem(DEV) === 'own'; } catch (e) { return false; } }
  try { window.addEventListener('storage', function (e) { if (e.key === DEV || e.key === null) sync(); }); } catch (e) {}
  function setDevice(m) {
    try {
      var temp = SS || memBox, was = mode;
      if (m === 'own') {
        if (!LS) return false;
        keysOf(temp).forEach(function (k) {
          var t = temp.getItem(k), cur = LS.getItem(k);
          if (cur !== null && cur !== t) { if (NOTWORK51[k]) t = cur; else { try { t = JSON.stringify(join51(JSON.parse(t), JSON.parse(cur))); } catch (x) {} } }
          LS.setItem(k, t); temp.removeItem(k);
        });
        LS.setItem(DEV, 'own'); LS.setItem(ASKED, '1'); if (SS) SS.removeItem(DEV); mode = 'own'; unmark51();
      } else if (LS && mode !== 'own' && LS.getItem(DEV) === 'own') {
        if (SS) SS.setItem(DEV, 'shared'); mode = 'shared';   // another tab keeps work on this device: "shared", said here, is for this tab, and takes nothing out of what that tab keeps
      } else {
        if (LS) { LS.setItem(ASKED, '1'); LS.removeItem(DEV); keysOf(LS).forEach(function (k) { temp.setItem(k, LS.getItem(k)); LS.removeItem(k); }); }   // the answer goes first, so that no other tab writes here while the work moves out. It goes when this tab closes.
        if (SS) SS.setItem(DEV, 'shared'); mode = 'shared';
      }
      if (mode !== was) setTimeout(function () { devFns.forEach(function (f) { try { f(mode, was, true); } catch (e) {} }); }, 0);
      return true;
    } catch (e) { return false; }
  }
  /* End session: for a tab that is not keeping work. Everything this edition holds in the tab goes now, the boxes on the page are emptied,
     and a page brought back by Back is loaded afresh. Nothing kept on a device set as someone's own is touched. */
  var ENDED51 = PREFIX.slice(0, -1) + '_ended';
  function endSession() {
    sync(); if (mode === 'own') return false;
    try { var temp = SS || memBox; keysOf(temp).forEach(function (k) { temp.removeItem(k); }); MEM = {}; } catch (e) {}
    unmark51();
    try { if (SS) SS.setItem(ENDED51, String(Date.now())); } catch (e) {}
    endFns51.forEach(function (f) { try { f(); } catch (e) {} });
    try {
      [].forEach.call(document.querySelectorAll('textarea, input, select'), function (el) {
        if (el.type === 'checkbox' || el.type === 'radio') el.checked = el.defaultChecked;
        else if (el.tagName === 'SELECT') el.selectedIndex = 0;
        else if (el.type !== 'hidden' && el.type !== 'button' && el.type !== 'submit' && el.type !== 'file') el.value = '';
      });
    } catch (e) {}
    return true;
  }
  try {
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      try { var t = SS && +SS.getItem(ENDED51); if (t && t > born51) location.reload(); } catch (x) {}
    });
    /* In a tab that is not keeping work the browser is asked not to remember what was typed into a box, so that Back does not bring it back. */
    document.addEventListener('focusin', function (e) {
      var el = e.target; if (mode === 'own' || !el || !el.matches) return;
      try { if (el.matches('textarea, input, select') && el.getAttribute('autocomplete') !== 'off') el.setAttribute('autocomplete', 'off'); } catch (x) {}
    }, true);
  } catch (e) {}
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
  /* ---------- 0.52 / 0.44 / 0.22: two tabs, one record. The same routine in the three editions ----------
     base52[k] is key k as this page knows it: what it first read, or last wrote. An entry that another tab adds is learnt when the page reads the key again; an entry that the
     other tab CHANGED is not, because a form on this page may still show the older words. At a write, if the saved text is not what the page knows, another tab has written:
     - what only this page changed is written, what only the other tab changed stays, entry by entry and field by field (as since 0.50);
     - where both changed the same words, the words that are already saved stay, and this page's entry is HELD beside them until the reader chooses. Nothing is overwritten in silence;
     - an entry that was deleted in one tab while it was being changed in the other is not put back in silence either: it is held, and the reader chooses.
     Numbers, ticks and the lists the toolkit keeps for itself (QUIET52) are settled without a question: the last one wins. */
  var base52 = {}, found52 = [], HELD52 = 'held52';
  var QUIET52 = /^(held52|readh|vivaSR|vivaDay|seenSR|timer|level|signals|heavy|offlineTold|home37|brought37|last|path|five|again|nums|gcLast|lip36)$/;
  function eq50(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function obj50(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function empty50(x) { return x === '' || x === null || x === undefined || (Array.isArray(x) && !x.length) || (obj50(x) && !Object.keys(x).length); }
  function recs52(a) { return Array.isArray(a) && a.every(function (x) { return x !== null && typeof x === 'object'; }); }
  function key52(x) { return obj50(x) && (typeof x.id === 'string' || typeof x.id === 'number') ? 'i:' + x.id : 'j:' + JSON.stringify(x); }
  function keys50(list) { var n = {}; return list.map(function (x) { var k = key52(x); n[k] = (n[k] || 0) + 1; return k + '#' + n[k]; }); }
  /* what the page may be taken to know after it has read v: new entries and new names are learnt, changed ones are not */
  function learn52(b, v) {
    if (b === undefined) return v;
    if (recs52(b) && recs52(v)) { var kb = keys50(b), out = b.slice(); keys50(v).forEach(function (k, i) { if (kb.indexOf(k) < 0) out.push(v[i]); }); return out; }
    if (obj50(b) && obj50(v)) { var o = {}; Object.keys(b).forEach(function (k) { o[k] = k in v ? learn52(b[k], v[k]) : b[k]; }); Object.keys(v).forEach(function (k) { if (!(k in o)) o[k] = v[k]; }); return o; }
    return b;
  }
  function text52(x) { return typeof x === 'string' && x !== ''; }
  /* found: a list to which the clashes of this one entry are added, or null where the last one simply wins */
  function merge50(base, mine, cur, found, where) {
    if (eq50(mine, cur) || eq50(mine, base)) return cur;
    if (eq50(cur, base)) return mine;
    if (Array.isArray(mine) && Array.isArray(cur)) {
      if (!Array.isArray(base)) base = [];
      if (!(recs52(base) && recs52(mine) && recs52(cur))) {
        if (base.length === mine.length && mine.length === cur.length) return mine.map(function (x, i) { return merge50(base[i], x, cur[i], found, where); });
        if (found) { found.push({ m: mine, c: cur }); return cur; }
        return mine;
      }
      var kb = keys50(base), km = keys50(mine), kc = keys50(cur), B = {}, M = {}, out = [], ko = [];
      kb.forEach(function (k, i) { B[k] = base[i]; }); km.forEach(function (k, i) { M[k] = mine[i]; });
      cur.forEach(function (x, i) {
        var k = kc[i], f;
        if (k in M) {
          f = where && !where.length ? [] : found;   /* the list of entries itself: each entry has its own clash */
          out.push(k in B && !eq50(M[k], B[k]) ? merge50(B[k], M[k], x, f, where && !where.length ? [k] : where) : x); ko.push(k);
          if (f && f !== found && f.length) found52.push({ how: 'both', id: k, mine: M[k], theirs: x });
        }
        else if (k in B) { if (!eq50(x, B[k])) { out.push(x); ko.push(k); if (where && !where.length) found52.push({ how: 'kept', id: k, theirs: x }); } }   /* this page removed it; the other tab had changed it, so it stays, and the page says so */
        else { out.push(x); ko.push(k); }                                        /* the other tab added it */
      });
      mine.forEach(function (x, i) {
        var k = km[i]; if (ko.indexOf(k) >= 0) return;
        if (k in B && eq50(x, B[k])) return;                                      /* the other tab removed an entry this page did not touch */
        if (k in B && where && !where.length && /^i:/.test(k)) { found52.push({ how: 'gone', id: k, mine: x }); return; }   /* deleted there, changed here: held, not put back */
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
      var res = {}, all = {}, top = where && !where.length;
      [base, mine, cur].forEach(function (o) { Object.keys(o).forEach(function (k) { all[k] = 1; }); });
      Object.keys(all).forEach(function (k) {
        var b = base[k], m = mine[k], c = cur[k], v, f;
        if (eq50(m, c)) v = c;
        else if (eq50(m, b)) v = c;                                              /* the page did not change it */
        else if (eq50(c, b)) v = m;                                              /* only the page changed it */
        else if (b === undefined && empty50(m)) v = c;                           /* the page's empty starting value does not replace what another tab saved */
        else if (m === undefined) v = c;                                         /* removed here, changed there: it stays */
        else if (c === undefined && top && typeof m === 'object') { found52.push({ how: 'gone', id: 'k:' + k, mine: m }); v = undefined; }
        else { f = top ? [] : found; v = merge50(b, m, c, f, top ? [k] : where); if (top && f.length) found52.push({ how: 'both', id: 'k:' + k, mine: m, theirs: c }); }
        if (v !== undefined) res[k] = v;
      });
      return res;
    }
    if (found && (text52(mine) || text52(cur))) { found.push({ m: mine, c: cur }); return cur; }
    return mine;
  }
  function settle52(k, v, curRaw) {   /* the text to write for key k */
    var cur = JSON.parse(curRaw); found52 = [];
    if (QUIET52.test(k)) return JSON.stringify(merge50(base52[k], v, cur, null, null));
    var found = [], out = merge50(base52[k], v, cur, found, []);
    if (found.length) found52.push({ how: 'both', id: '', mine: v, theirs: cur });   /* a single text, or a plain list, kept under a key of its own */
    return JSON.stringify(out);
  }
  function hold52(k) {   /* this page's version of each entry that clashed, kept on the device beside the saved one until the reader chooses */
    var L = found52; found52 = []; if (!L.length) return;
    try {
      var s = back(), old = s.getItem(PREFIX + HELD52), H = old ? JSON.parse(old) : []; if (!Array.isArray(H)) H = [];
      L.forEach(function (x) { H = H.filter(function (h) { return !(h.k === k && h.id === x.id && h.tab === TAB52); }); H.push({ k: k, id: x.id, how: x.how, mine: x.mine, at: new Date().toISOString(), tab: TAB52, page: location.pathname.split('/').pop() || 'index.html' }); });
      s.setItem(PREFIX + HELD52, JSON.stringify(H));
    } catch (e) {}
    store.clashes52 = (store.clashes52 || 0) + L.length;
    clash52.forEach(function (f) { try { f(k, L); } catch (e) {} });
  }
  var clash52 = [], TAB52 = Math.random().toString(36).slice(2, 10);
  /* 0.52: the browser refused to keep something (it is full, or set to refuse). Whatever the tool then writes beside its button, the page says that it was not kept */
  var told52 = 0;
  function refused52(k, v) {
    if (FREEKEYS.indexOf(k) >= 0) return false;
    var NOT = 'Not kept: this browser refused to save. Copy what you wrote before you leave the page.';
    var say = function () { [].forEach.call(document.querySelectorAll('[role=status], [aria-live]'), function (e) { if (!(e.closest && e.closest('.modal, .nb51')) && !e.children.length && /^(Saved|Kept|Added|Recorded)\b/.test((e.textContent || '').trim())) e.textContent = NOT; }); };
    setTimeout(say, 0); setTimeout(say, 90); setTimeout(say, 400);
    /* and a tool that empties its boxes after saving does not empty them here: the words it was trying to keep go back where they were typed */
    var txt = ''; try { txt = JSON.stringify(v) || ''; } catch (e) {}
    var was = [].map.call(document.querySelectorAll('input[id], textarea[id]'), function (e) { return /^(checkbox|radio|file|hidden|button|submit|date|month|number)$/.test(e.type) || !(e.value || '').trim() || (e.closest && e.closest('.nb51')) || txt.indexOf(JSON.stringify(e.value.trim()).slice(1, -1)) < 0 ? null : [e.id, e.value]; }).filter(Boolean);
    var back52 = function () { was.forEach(function (x) { var e = document.getElementById(x[0]); if (e && !e.value) e.value = x[1]; }); };
    setTimeout(back52, 0); setTimeout(back52, 120);
    if (Date.now() - told52 > 60000) { told52 = Date.now(); setTimeout(function () { try { toast(NOT); } catch (e) {} }, 0); }
    return false;
  }
  var store = {
    get: function (k, d) {
      try {
        var v = back().getItem(PREFIX + k), o = v === null ? undefined : JSON.parse(v);
        if (FREEKEYS.indexOf(k) < 0) base52[k] = k in base52 && !/^f\./.test(k) ? (o === undefined ? base52[k] : learn52(base52[k], JSON.parse(v))) : (v === null ? undefined : JSON.parse(v));   /* the forms (f.) read again before every write and ask for themselves */
        return v === null ? d : o;
      } catch (e) { return d; }
    },
    set: function (k, v) {
      try {
        var s = back(), key = PREFIX + k;
        if (FREEKEYS.indexOf(k) < 0) {
          if (holding()) { skipped(); return true; }   // not a failure of the browser: the page says why, beside the box
          if (edit && !(k in edit.prior)) edit.prior[k] = s.getItem(key);
        }
        var out50 = JSON.stringify(v), cur50, clash = false;
        if (FREEKEYS.indexOf(k) < 0 && (k in base52)) {
          cur50 = s.getItem(key);
          if (cur50 === null && !empty50(base52[k]) && typeof base52[k] === 'object' && !QUIET52.test(k)) cur50 = Array.isArray(base52[k]) ? '[]' : '{}';   /* cleared in another tab: what this page did not touch is not brought back */
          if (cur50 !== null && cur50 !== JSON.stringify(base52[k]) && cur50 !== out50) { try { out50 = settle52(k, v, cur50); clash = found52.length > 0; store.merged50 = (store.merged50 || 0) + 1; } catch (x) { out50 = JSON.stringify(v); found52 = []; } }
        }
        s.setItem(key, out50); if (s.getItem(key) !== out50) return refused52(k, v);   /* read back: a write that was not kept is not reported as kept */
        if (FREEKEYS.indexOf(k) < 0) base52[k] = JSON.parse(JSON.stringify(v));
        if (clash) hold52(k);
        return true;
      } catch (e) { return refused52(k, v); }
    },
    del: function (k) { delete base52[k]; try { var s = back(); if (edit && !(k in edit.prior)) edit.prior[k] = s.getItem(PREFIX + k); s.removeItem(PREFIX + k); } catch (e) {} },
    all: function () { var o = {}, s = back(); try { keysOf(s).forEach(function (k) { o[k.slice(PREFIX.length)] = JSON.parse(s.getItem(k)); }); } catch (e) {} return o; },
    clear: function () { base52 = {}; var s = back(); try { keysOf(s).forEach(function (k) { s.removeItem(k); }); } catch (e) {} },
    has50: function (k) { return k in base52; },
    onClash: function (f) { clash52.push(f); },
    forget52: function () { base52 = {}; },   /* whose device this is has changed: what the page knew belongs to the other place */
    /* the reader's choice. pick: 'mine', 'theirs' or 'both'. Reads and writes the saved copy itself, not what this page remembers */
    settle: function (h, pick) {
      try {
        var s = back(), key = PREFIX + h.k, raw = s.getItem(key), cur = raw === null ? (Array.isArray(h.mine) ? [] : undefined) : JSON.parse(raw), H = JSON.parse(s.getItem(PREFIX + HELD52) || '[]'), i;
        if (pick === 'mine0') { /* nothing to write */ }
        else if (pick !== 'theirs') {
          if (!h.id) cur = h.mine;
          else if (/^k:/.test(h.id)) { cur = obj50(cur) ? cur : {}; if (pick === 'mine') cur[h.id.slice(2)] = h.mine; else return false; }
          else {
            cur = Array.isArray(cur) ? cur : []; i = keys50(cur).indexOf(h.id);
            if (pick === 'mine') { if (i >= 0) cur[i] = h.mine; else cur.push(h.mine); }
            else { var two = JSON.parse(JSON.stringify(h.mine)); if (typeof two.id === 'number') two.id = Date.now(); else two.id = String(two.id) + '-2' + Math.random().toString(36).slice(2, 5); cur.splice(i >= 0 ? i + 1 : cur.length, 0, two); }
          }
          var out = JSON.stringify(cur); s.setItem(key, out); if (s.getItem(key) !== out) return false;
        } else if (h.how === 'kept') {   /* the entry this page had deleted: delete it after all */
          i = keys50(Array.isArray(cur) ? cur : []).indexOf(h.id); if (i >= 0) { cur.splice(i, 1); s.setItem(key, JSON.stringify(cur)); }
        }
        H = H.filter(function (x) { return !(x.k === h.k && x.id === h.id && x.at === h.at); });
        if (H.length) s.setItem(PREFIX + HELD52, JSON.stringify(H)); else s.removeItem(PREFIX + HELD52);
        return true;
      } catch (e) { return false; }
    },
    heldNow: function () { try { var H = JSON.parse(back().getItem(PREFIX + HELD52) || '[]'); return Array.isArray(H) ? H : []; } catch (e) { return []; } },
    savedOf: function (h) { try { var raw = back().getItem(PREFIX + h.k), cur = raw === null ? undefined : JSON.parse(raw); if (!h.id) return cur; if (/^k:/.test(h.id)) return cur ? cur[h.id.slice(2)] : undefined; var i = keys50(Array.isArray(cur) ? cur : []).indexOf(h.id); return i < 0 ? undefined : cur[i]; } catch (e) { return undefined; } },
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
  devFns.push(function (m, was, here) { if (here) return; toast(m === 'own' ? 'This device was set as your own in another tab. Your work is kept here now.' : 'This device was set as shared in another tab. What you type here now lasts only until this tab closes.'); });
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
        return navigator.clipboard.writeText(text).then(function () { toast('Copied. This page cannot take a copy back.'); return true; }, fail50);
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
      toast('Downloading ' + name + '. The file stays in your downloads until you delete it.'); return Promise.resolve(true);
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
    device: function () { sync(); return mode; }, setDevice: setDevice, devOther: other51, endSession: endSession, onEnd: function (f) { endFns51.push(f); }, onTemp: function (f) { busy51.push(f); }, tempMark: mark51, prefix: PREFIX, canKeep: function () { return !!LS; },
    onDevice: function (f) { devFns.push(f); }, idCheck: function (t) { return IDRE.test(String(t || '')); }, holding: holding, idScan: idScan, idStop: idStop,
    mix: function (A) { var a = A.slice(), i, j, t; for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }   /* a new order each time: answer options are never shown in the order they were written */
  };
})();
/* ---- CORE51 begin: End session, and the question about the device when another tab has answered it (PG 0.51, Faculty 0.43, CAP 0.21) ---- */
(function () {
  var D = window.DWW; if (!D || !D.endSession || !D.prefix) return;
  var NOTE = D.prefix.slice(0, -1) + '_endnote';
  /* Work that the toolkit writes into a tab which is not keeping work is marked as such, so that an answer given in another tab does not move it. */
  try {
    var set51 = D.store.set;
    D.store.set = function (k) { var r = set51.apply(D.store, arguments); if (r !== false && k !== 'ui' && k !== 'meta' && D.device() !== 'own' && D.tempMark) D.tempMark(); return r; };
  } catch (e) {}
  function foot() {
    var col = document.querySelector('.foot .wrap > div:last-child'); if (!col) return;
    var old = document.getElementById('end51'), m = D.device();
    if (m === 'own') { if (old) old.parentNode.removeChild(old); return; }
    if (old) return;
    var s = document.createElement('span'); s.id = 'end51'; s.className = 'noprint';
    s.innerHTML = '<button type="button" class="link" data-end51>End session</button>: removes what was typed in this tab now.<br>';
    var br = col.querySelector('br'); col.insertBefore(s, br ? br.nextSibling : col.firstChild);
  }
  function bar() {
    var p = document.querySelector('.devbar p'); if (!p || !D.devOther || !D.devOther() || p.getAttribute('data-other51')) return;
    p.setAttribute('data-other51', '1');
    p.innerHTML = '<b>Keep what was typed in this tab?</b> This device was set as your own in another tab. What was typed in this tab before that is not kept until you answer here.';
    var y = document.querySelector('.devbar [data-dev="own"]'), n = document.querySelector('.devbar [data-dev="shared"]');
    if (y) y.textContent = 'Yes, keep it on this device'; if (n) n.textContent = 'No, leave this tab out';
  }
  function paint() { try { foot(); bar(); } catch (e) {} }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-end51]'); if (!b) return;
    Promise.resolve(D.confirmBox('End this session?', 'What was typed in this tab since it was opened is removed from the tab now, and the boxes on this page are emptied. Nothing is removed from a device that was set as someone\'s own. Text that was copied, files that were saved and pages that were printed are not removed: this site cannot reach them.', 'End session')).then(function (ok) {
      if (!ok || !D.endSession()) return;
      try { sessionStorage.setItem(NOTE, '1'); } catch (x) {}
      location.replace('index.html');
    });
  });
  if (D.onDevice) D.onDevice(paint);
  try { window.addEventListener('storage', function () { setTimeout(paint, 30); }); window.addEventListener('pageshow', paint); } catch (e) {}
  function start() {
    paint();
    try { new MutationObserver(function () { bar(); }).observe(document.body, { childList: true }); } catch (e) {}
    try { if (sessionStorage.getItem(NOTE)) { sessionStorage.removeItem(NOTE); D.toast('Session ended. This tab holds nothing that was typed before.'); } } catch (e) {}
  }
  /* A print that a button on the page asked for is told apart from the browser's own Print. In the browser's own, what was typed into the
     boxes of a page is left out: a tool's Print button is the way to print a filled sheet. */
  try {
    var native = window.print;
    window.print = function () {
      var H = document.documentElement, off = function () { H.classList.remove('asked51'); window.removeEventListener('afterprint', off); };
      H.classList.add('asked51'); window.addEventListener('afterprint', off);
      setTimeout(function () { if (!(window.matchMedia && matchMedia('print').matches)) off(); }, 1500);
      return native.apply(window, arguments);
    };
  } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
/* ---- CORE51 end ---- */
/* ---- CORE52 begin: two versions of one entry, and the choice between them (the same in the three editions) ---- */
(function () {
  var D = window.DWW; if (!D || !D.store || !D.store.onClash) return;
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  if (D.onDevice) D.onDevice(function () { D.store.forget52(); paint(); });
  /* the words of an entry, in the order it holds them. Names of fields are the toolkit's own, so they are not shown */
  function leaves(x, path, out) {
    if (x === null || x === undefined) return out; if (typeof x === 'string') { if (x.trim()) out.push([path, x]); return out; }
    if (typeof x === 'object') Object.keys(x).forEach(function (k) { if (k !== 'id') leaves(x[k], path + '/' + k, out); }); return out;
  }
  function two(mine, theirs) {   /* the words that differ come first in each version */
    var M = leaves(mine, '', []), T = leaves(theirs, '', []), tm = {}, mm = {}; T.forEach(function (x) { tm[x[0]] = x[1]; }); M.forEach(function (x) { mm[x[0]] = x[1]; });
    var show = function (L, other) { var a = [], b = []; L.forEach(function (x) { (other[x[0]] !== x[1] ? a : b).push(x[1]); }); var t = a.concat(b.length ? ['(the same in both) ' + b.join(' \u00b7 ')] : []).join('\n'); return t.length > 3000 ? t.slice(0, 3000) + '\u2026' : t; };
    return [show(M, tm), show(T, mm)];
  }
  function ask(h) {
    var now = D.store.savedOf(h), t = two(h.mine, now), gone = h.how === 'gone' || (h.how === 'both' && now === undefined), list = h.id && !/^k:/.test(h.id);
    var head = h.how === 'kept' ? 'You deleted this entry, and it was changed in another tab' : gone ? 'This entry was deleted in another tab while it was being changed here' : 'Two versions of one entry';
    var body = '<p>' + (h.how === 'kept' ? 'It is still there, with the change. Nothing has been lost.' : gone ? 'It has not been put back. Your version is kept here until you choose.' : 'It was changed in another tab after it was opened here. Both versions are kept on this device until you choose.') + '</p><div class="two52">' +
      (h.how === 'kept' ? '' : '<div><h3>Yours, from this page</h3><pre data-mine52>' + (esc(t[0]) || '(empty)') + '</pre></div>') + (gone ? '' : '<div><h3>Saved by the other tab</h3><pre data-theirs52>' + (esc(t[1]) || '(empty)') + '</pre></div>') + '</div>';
    var done = function (pick, say) { return function () { var ok = D.store.settle(h, pick); if (!ok) { D.toast('Not done: the browser did not allow it. Both versions are still here.'); paint(); return; } paint(say); }; };
    var B = [{ label: 'Decide later' }];
    if (h.how === 'kept') B = B.concat([{ label: 'Keep it', fn: done('mine0', 'Kept, with the change made in the other tab.') }, { label: 'Delete it', fn: done('theirs', 'Deleted.') }]);
    else if (gone) B = B.concat([{ label: 'Leave it deleted', fn: done('theirs', 'Left deleted.') }, { label: 'Put mine back', primary: true, fn: done('mine', 'Your version is back.') }]);
    else { B.push({ label: 'Keep the other', fn: done('theirs', 'The other tab\u2019s version is kept.') }); if (list) B.push({ label: 'Keep both', fn: done('both', 'Both are kept, as two entries.') }); B.push({ label: 'Keep mine', primary: true, fn: done('mine', 'Your version is kept.') }); }
    D.modal(head, body, B);
  }
  var bar = null;
  function paint(said) {
    var H = D.store.heldNow();
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar); bar = null;
    if (!H.length && !said) return;
    bar = document.createElement('div'); bar.className = 'held52 noprint'; bar.id = 'held52'; bar.setAttribute('role', 'alert');
    bar.innerHTML = H.length ? (said ? esc(said) + ' ' : '') + (H.length === 1 ? '<b>One entry has two versions.</b> It was changed in two tabs. Nothing has been written over.' : '<b>' + H.length + ' entries have two versions.</b> They were changed in two tabs. Nothing has been written over.') + '<br><button type="button" class="primary" data-h52="ask">See both, and choose</button><button type="button" data-h52="hide">Later</button>'
      : esc(said) + ' Reload this page to see what is saved now. Copy first anything you have typed and not yet saved.<br><button type="button" class="primary" data-h52="load">Reload</button><button type="button" data-h52="hide">Hide</button>';
    document.body.appendChild(bar);
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-h52]') : null; if (!b) return; var a = b.getAttribute('data-h52');
    if (a === 'ask') { var H = D.store.heldNow(); if (H.length) ask(H[0]); else paint(); } else if (a === 'load') location.reload(); else if (bar && bar.parentNode) { bar.parentNode.removeChild(bar); bar = null; }
  });
  D.store.onClash(function () { paint(); });
  function start() { if (D.store.heldNow().length) paint(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  D.held52 = ask;
})();
/* ---- CORE52 end ---- */
/* ---- CORE52B begin: what is saved for use without a connection, and a part that has been corrected (the same in the three editions) ---- */
(function () {
  var D = window.DWW; if (!D) return; var CFG = window.DWW_CONFIG || D.CFG || {}, V = String(CFG.version || ''), FILE = location.pathname.split('/').pop() || 'index.html';
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* ---------- a review belongs to the wording that was read. config.js may give the fingerprint of that wording (h) beside the reviewer's name. Where the part has
     been changed since, the review is taken off, the part is "not yet checked" again wherever its state is shown, and the part says whose reading is owed again ---------- */
  D.H52 = {"academy.apply":"c9139a3a7a","academy.committee":"729281c0ad","academy.conf":"09d86ce112","academy.develop":"74964bcf27","academy.feedback":"ab2ccf9c2b","academy.first100":"cf70a07f10","academy.framework":"d4c329fd31","academy.ips":"cbb3a72fac","academy.judge":"bfa4be651a","academy.nmc":"5209905b8a","academy.pathways":"a7a8368956","academy.peer":"21287ecbd6","academy.portfolio":"06c28dbbc1","academy.reflect":"036459b3a1","academy.roles":"d8a85f2f1d","academy.senior":"e109ff3ec7","academy.session":"06d112cb0a","assessment.activities":"42b53a7a4d","assessment.calibrate":"f6239b9745","assessment.feedback":"b52fc0e525","assessment.loop":"bf0790bed1","assessment.methods":"07f4b3f48e","assessment.observe":"09573ccee2","assessment.review":"dcbf2010ba","commons.circle":"dfc960926b","commons.coach":"00d5db2227","commons.concern":"214f59da7a","commons.disagree":"9efcc3d7c6","commons.newcol":"2bf103623f","commons.scenarios":"c036ad6a7f","commons.solo":"1d1517fdf3","commons.wellbeing":"d65e52e66b","department.ai":"450a45fa8d","department.check":"66608cd6ac","department.consensus":"8e00f60021","department.duty":"58198b98c0","department.evidence":"8bcea98cb7","department.improve":"169e81b5f5","department.induction":"e7ad68dd58","department.lost":"b373d83f24","department.meetings":"599e42618d","department.memory":"7fb0959049","department.programme":"26c003cff1","department.resources":"d3b7480b0e","department.rounds":"53a8a510c4","department.setup":"bfa060b526","department.upward":"cf4acd8f34","department.workload":"3fbd3c4d65","development.confidence":"60155d81d1","development.discordant":"3d6f1ead59","development.plan":"68fcab213d","development.stalls":"1be77fed62","development.stretch":"87d317de07","edresearch.designs":"605b17a3bb","edresearch.ethics":"c5a0644468","edresearch.ideas":"23cc859f3a","edresearch.measure":"b9f191a792","edresearch.protocol":"822d7b0841","edresearch.publish":"ce9485a8e0","edresearch.question":"710dab4fe2","edresearch.read":"dfb514081d","edresearch.start":"523f1ceb0b","edresearch.toolkit":"00c305dab0","exams.analysis":"eb5dcb5712","exams.blueprint":"70d17074f4","exams.calibrate":"b57bc7a832","exams.examiner":"69c2934a7e","exams.mock":"f21eabb532","exams.organise":"5eade5cbbe","exams.osce":"efa75a0b3c","exams.osler":"7628b80a14","exams.ospe":"e1afad58aa","exams.questions":"ec89c4984c","exchange.audit":"037dbd65ca","exchange.clinic":"c6a99b9fb5","exchange.contribute":"1c1d752c15","exchange.network":"9cd0484e5f","exchange.paper":"60ba442933","exchange.peer":"5db4b7ba00","fellows.after":"4024ba1b53","fellows.assess":"f7c7b489bb","fellows.design":"a919154b66","fellows.layered":"b2e35a58ea","fellows.research":"6ce0fcff76","fellows.scenarios":"2c93fed509","fellows.supervise":"a75cb76c44","fellows.who":"5527555fb3","lab.contra":"b1b7b963e5","lab.dilemmas":"44150a4e9e","lab.fiveways":"b92c54d896","lab.misconceptions":"c0fe718df1","lab.residents":"93be876cb4","lab.topics":"1586b22b9e","lab.twins":"22e5b0bc83","learning.asked":"4bd8b80aa7","learning.bridge":"5179b15186","learning.challenge":"5fbc1f3828","learning.check":"f003c106f8","learning.cycle":"3e56e04e6d","learning.register":"b51c926386","learning.transfer":"a988b515c6","learning.unlearn":"38b3be7b00","learning.weeks":"9c27ba4767","mentoring.boundaries":"449c227061","mentoring.coach":"b8684d5122","mentoring.groups":"7b7de8e830","mentoring.letter":"8f3247e44c","mentoring.match":"e9a1e11c43","mentoring.notes":"22cbcf2e7f","mentoring.plan":"d4d6efefc3","mentoring.scenarios":"3d86db4417","mentoring.start":"89fd52dcd4","research.coguide":"ace765b547","research.first":"29fd5328f9","research.howmuch":"09be326ebd","research.integrity":"a614cb3c59","research.meeting":"2b503232b0","research.review":"774fef42c6","research.stages":"152f05056d","research.trouble":"d0b6b8cad2","s1":"4cdbe999cd","safe.after":"51c26a021b","safe.charter":"38c32dd5ae","safe.distress":"6824735d48","safe.equity":"7f9510070c","safe.errors":"b5a7f65857","safe.hidden":"690f98e53e","safe.repair":"ba747f33eb","safe.review":"103bbe5a24","safe.selfcheck":"dd5fb364fb","sheet.C1A":"841b9673e8","sheet.C1B":"77e94aaf45","sheet.C1C":"ac545c02e9","sheet.D1":"cb22d163f1","sheet.D2":"71347015ce","sheet.F1":"fc2300c70a","sheet.F2":"d6ce23f61c","sheet.F3":"582ec3929e","sheet.G1":"87cb0c2623","sheet.G2":"8f9193dabb","sheet.G3":"1a68c619c9","sheet.G4":"1488002fd4","sheet.G5":"50d433805e","sheet.G6":"035f4f723c","sheet.R0":"389954400f","sheet.R1A":"571acb5354","sheet.R1B":"e719d52118","sheet.R2A":"959148a638","sheet.R2B":"f9063f6cff","sheet.R3A":"64ae9d7b15","sheet.R3B":"e9a39e9d54","sheet.S0":"8ea814d18d","sheet.S1":"60ceb77cb5","sheet.S2":"be495b51bb","sheet.S3":"1643e90efc","sheet.S4":"d8325fa929","sheet.S5":"8f3e95b600","sheet.T1":"a2dcb2ace8","sheet.T2":"3d4adbff9a","sheet.T3":"7a3d08bf20","sheet.T4":"58bf295fea","sheet.T5":"de18f7b3f9","supervision.agreement":"86073f24c8","supervision.calls":"2cf6a39a81","supervision.chat":"3c33a5e21a","supervision.district":"96707de042","supervision.handover":"8fd2a572cd","supervision.log":"ddae7ca564","supervision.matrix":"b6e8f2a074","supervision.passport":"5c88230341","teaching.build":"4433b4d6c6","teaching.chair":"d893465928","teaching.language":"665bc3c081","teaching.mdt":"63aef02a42","teaching.methods":"cf6f45d0bc","teaching.onecase":"c0ee52fd78","teaching.opd":"6affa7252a","teaching.phones":"b51fc62874","teaching.rehearse":"868c893e34","teaching.reuse":"1085895bf9","teaching.send":"c181a27d47","teaching.shelf":"f503702ea8","teaching.teach":"4cdbe999cd","teaching.time":"0c9d6076cf","teaching.ward":"2ec99bce7f","teaching.watch":"8e9ae83b0a","therapy.alliance":"82e082938b","therapy.group":"72fc36fbfd","therapy.limits":"047fd16802","therapy.skills":"01b3c8c13c","therapy.start":"192b7ea0b1","therapy.supervisors":"78fece1f5d","therapy.transcript":"8856c7cf1b"};/*H52*/
  var OWED = [];
  (function () {
    var C = CFG.credits || {}, R = CFG.reviewed || {}, H = D.H52;
    Object.keys(C).forEach(function (id) { var c = C[id]; if (c && c.r && c.h && H[id] && H[id] !== c.h) { OWED.push([id, c.r, c.d || '']); c.was = c.r; c.r = ''; c.d = ''; } });
    Object.keys(R).forEach(function (id) { var c = R[id]; if (c && c.by && c.h && H[id] && H[id] !== c.h) { OWED.push([id, c.by, c.on || '']); delete R[id]; } });
    if (!OWED.length) return; D.owed52 = OWED;
    function say() {
      OWED.forEach(function (o) {
        var e = document.querySelector('.stamp[data-sid="' + o[0] + '"], [data-stamp="' + o[0] + '"], [data-label="' + o[0] + '"], [data-sub="' + o[0] + '"]'); if (!e || (e.nextElementSibling && e.nextElementSibling.classList.contains('owed52'))) return;
        var p = document.createElement('p'); p.className = 'small owed52'; p.textContent = 'An earlier wording of this part was read by ' + o[1] + (o[2] ? ' (' + o[2] + ')' : '') + '. It has changed since, and has to be read again.'; e.parentNode.insertBefore(p, e.nextSibling);
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(say, 400); }); else setTimeout(say, 400);
  })();
  /* ---------- the offline copy, counted from the copy itself ---------- */
  function count() {
    var box = document.getElementById('offset52'); if (!box) return;
    var never = '<p class="small"><b>Never saved here:</b> the films, the papers, Acts and forms on other websites, and the files you have downloaded (they are in your own downloads folder). The other two editions each keep a copy of their own, when you have opened them.</p>';
    if (!window.caches || !('serviceWorker' in navigator)) { box.innerHTML = '<p>This browser does not keep pages for use without a connection, or the page was not opened from its own address.</p>' + never; return; }
    var pre = { 'dww.': 'dww-v', 'dwwf.': 'dwwf-v', 'dwwc.': 'dwwc-v' }[D.prefix] || 'dww-v';
    caches.keys().then(function (ks) {
      ks = ks.filter(function (k) { return k.indexOf(pre) === 0; }); var k = ks.indexOf(pre + V) >= 0 ? pre + V : ks.sort().pop();
      if (!k) { box.innerHTML = '<p>Nothing is saved yet. The first copy is made while you are reading: open this page again in a minute.</p>' + never; return; }
      return caches.open(k).then(function (c) {
        return Promise.all([c.match('offline-set.json').then(function (r) { return r ? r.json() : null; }), c.match('offline-missing.json').then(function (r) { return r ? r.json() : []; })]).then(function (x) {
          var set = x[0], miss = x[1] || []; if (!set) { box.innerHTML = '<p>A copy made by an earlier version is saved. It is replaced, whole, the next time this page is opened with a connection.</p>' + never; return; }
          var pg = set.must.filter(function (f) { return /\.html$/.test(f); }), co = set.must.filter(function (f) { return f !== './' && !/\.html$/.test(f); }), out = function (L) { return L.filter(function (f) { return miss.indexOf(f) < 0; }).length; }, gone = miss.filter(function (f) { return set.must.indexOf(f) >= 0; });
          box.innerHTML = '<p><b>Saved on this device, from version ' + esc(set.v) + ':</b> ' + out(pg) + ' of ' + pg.length + ' pages, ' + out(co) + ' of ' + co.length + ' scripts and word lists, ' + out(set.may) + ' of ' + set.may.length + ' typefaces and pictures.' + (set.v !== V ? ' You are reading version ' + esc(V) + ' from the network. The saved copy is replaced when the whole of the new one has arrived.' : '') + '</p>' +
            (gone.length ? '<p><b>Not saved, so not there without a connection:</b> ' + gone.map(esc).join(', ') + '.</p>' : '') + never;
        });
      });
    }).catch(function () { box.innerHTML = '<p>This browser does not let the page look at its saved copy.</p>' + never; });
  }
  /* ---------- a part, a piece of a part, or one question, held back by its address. The list is hold in config.js, and hold in corrections.json, which is asked for on every visit
     with a connection: so a hold put there also reaches a device that opens an older copy, and stays on that device when there is no connection ---------- */
  D.AT52 = {"about.html#dedication":"about.html#trust","about.html#facts":"about.html#trust","about.html#free":"about.html#trust","about.html#phone":"about.html#trust","about.html#presenting":"about.html#trust","academy.html#asked":"academy.html#roles","academy.html#batchmates":"academy.html#senior","academy.html#c-grant":"academy.html#roles","academy.html#c-programme":"academy.html#roles","academy.html#didnotwork":"academy.html#reflect","academy.html#fifteen":"academy.html#roles","academy.html#firsts":"academy.html#roles","academy.html#handingover":"academy.html#roles","academy.html#invented":"academy.html#roles","academy.html#judgepull":"academy.html#judge","academy.html#juniorheard":"academy.html#senior","academy.html#longround":"academy.html#senior","academy.html#media":"academy.html#roles","academy.html#organise":"academy.html#committee","academy.html#posterlink":"academy.html#judge","academy.html#rolepairs":"academy.html#roles","academy.html#sevenq":"academy.html#roles","academy.html#talk":"academy.html#conf","academy.html#toteacher":"academy.html#senior","academy.html#twelve":"academy.html#develop","assessment.html#ending":"assessment.html#calibrate","assessment.html#sameresident":"assessment.html#calibrate","assessment.html#secondattempt":"assessment.html#feedback","assessment.html#supplied":"assessment.html#loop","commons.html#whatif":"commons.html#circle","department.html#borrowed":"department.html#workload","department.html#broughtback":"department.html#improve","department.html#debt":"department.html#lost","department.html#deptcase":"department.html#rounds","department.html#deptpressure":"department.html#check","department.html#legacy":"department.html#memory","department.html#onepage":"department.html#setup","department.html#pilot":"department.html#improve","department.html#stop":"department.html#improve","department.html#studio":"department.html#improve","department.html#uncounted":"department.html#workload","department.html#unitsheet":"department.html#induction","department.html#watched":"department.html#check","department.html#whoelse":"department.html#memory","development.html#blindspot":"development.html#stalls","development.html#fourkinds":"development.html#stalls","development.html#oppaudit":"development.html#stalls","development.html#remediate":"development.html#stalls","exams.html#biasbrief":"exams.html#examiner","exams.html#elicit":"exams.html#examiner","exams.html#keyontrial":"exams.html#questions","exams.html#lastmonth":"exams.html#mock","exams.html#oneanswer":"exams.html#calibrate","exams.html#tworeadings":"exams.html#calibrate","exams.html#whothought":"exams.html#calibrate","lab.html#predict":"lab.html#misconceptions","lab.html#questiongym":"lab.html#fiveways","lab.html#threechairs":"lab.html#twins","lab.html#twointerviews":"lab.html#twins","learning.html#ownpractice":"learning.html#cycle","learning.html#reconsider":"learning.html#unlearn","learning.html#renewal":"learning.html#check","learning.html#retraction":"learning.html#unlearn","mentoring.html#twohats":"mentoring.html#notes","research.html#allstudents":"research.html#meeting","research.html#ofwhat":"research.html#meeting","safe.html#dependable":"safe.html#equity","safe.html#familytest":"safe.html#hidden","safe.html#sixq":"safe.html#repair","safe.html#whatwesay":"safe.html#hidden","supervision.html#comesback":"supervision.html#handover","supervision.html#endposting":"supervision.html#handover","supervision.html#residenthas":"supervision.html#agreement","supervision.html#twosides":"supervision.html#agreement","teaching.html#afterclinic":"teaching.html#opd","teaching.html#filter":"teaching.html#opd","teaching.html#fiveacts":"teaching.html#onecase","teaching.html#fivejc":"teaching.html#build","teaching.html#fourvoices":"teaching.html#ward","teaching.html#interpreter":"teaching.html#language","teaching.html#minutes":"teaching.html#time","teaching.html#moodaffect":"teaching.html#time","teaching.html#morningreport":"teaching.html#time","teaching.html#neverpresented":"teaching.html#methods","teaching.html#nonpsych":"teaching.html#mdt","teaching.html#planwork":"teaching.html#methods","teaching.html#smalltasks":"teaching.html#teach","teaching.html#whosupplied":"teaching.html#watch","teaching.html#workshop":"teaching.html#methods"};/*AT52*/
  var HKEY = 'dww-held.v1.' + D.prefix.replace('.', ''), HELD52 = D.prefix === 'dwwc.' ? [] : (CFG.hold || []).slice();   /* the CAP Edition reads the hold list of its config.js itself, by the names of its parts */
  function bare(u) { return String(u || '').replace(/^[^#?]*\//, '').replace(/\?[^#]*/, '').split(':')[0]; }
  try { (JSON.parse(localStorage.getItem(HKEY) || '[]') || []).forEach(function (n) { if (HELD52.indexOf(n) < 0) HELD52.push(n); }); } catch (e) {}
  D.heldName = function (u) { if (!HELD52.length) return false; var n = bare(u); return HELD52.indexOf(n) >= 0 || (!!D.AT52[n] && HELD52.indexOf(D.AT52[n]) >= 0); };
  function hide52() {
    HELD52.forEach(function (n) {
      var p = String(n).split('#'), t = p[0] === FILE && p[1] ? document.getElementById(p[1]) : null; if (!t || t.hasAttribute('data-hold52')) return;
      t.setAttribute('data-hold52', ''); var o = document.createElement('div'), x; o.className = 'hold52n note warn'; o.innerHTML = '<p><b>Held back.</b> This is not to be used until a teacher has checked it. If you have an older copy of it, saved or printed, do not use it.</p>';
      if (t.tagName === 'SECTION') { t.classList.add('hold52'); x = t.querySelector('h1, h2'); if (x && x.parentNode === t) t.insertBefore(o, x.nextSibling); else t.insertBefore(o, t.firstChild); }
      else if (/^H[2-6]$/.test(t.tagName)) { for (x = t.nextElementSibling; x && !(/^H[1-6]$/.test(x.tagName) && +x.tagName.charAt(1) <= +t.tagName.charAt(1)) && !(x.matches && x.matches('.nb51, .secnav')); x = x.nextElementSibling) x.classList.add('hold52x'); t.parentNode.insertBefore(o, t.nextSibling); }
      else { t.classList.add('hold52x'); t.parentNode.insertBefore(o, t); }
    });
  }
  /* ---------- a part corrected since this page was made: the correction is read before the older text ---------- */
  function older(a, b) { a = String(a).split('.').map(Number); b = String(b).split('.').map(Number); for (var i = 0; i < 3; i++) { var x = a[i] || 0, y = b[i] || 0; if (x !== y) return x < y; } return false; }
  function look() {
    if (navigator.onLine === false || !/^https?:$/.test(location.protocol) || D.inClaude || !window.fetch) return;
    fetch('corrections.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (c) {
      if (c && Array.isArray(c.hold)) {
        var H52L = c.hold.map(bare).filter(Boolean); try { if (H52L.length) localStorage.setItem(HKEY, JSON.stringify(H52L)); else localStorage.removeItem(HKEY); } catch (e) {}
        H52L.forEach(function (n) { if (HELD52.indexOf(n) < 0) HELD52.push(n); }); hide52();
      }
      (c && c.items || []).forEach(function (x) {
        var id = String(x.id || '').split('#'); if (id[0] !== FILE || !older(V, x.fixed)) return;
        var sec = document.getElementById(id[1] || ''); if (!sec || sec.querySelector('.fixed52')) return;
        var old = document.createElement('details'), n = document.createElement('div'); old.className = 'old52'; old.innerHTML = '<summary>The older text of this part. It has been corrected: do not use it</summary>';
        while (sec.firstChild) old.appendChild(sec.firstChild);
        n.className = 'fixed52 note warn'; n.setAttribute('role', 'alert'); n.innerHTML = '<p><b>This part has been corrected' + (x.on ? ', on ' + esc(x.on) : '') + '. The page in front of you is older.</b></p><p>' + esc(x.say) + '</p><p><button type="button" class="primary" data-fix52>Load the corrected part</button></p>';
        n.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-fix52]')) location.reload(); });
        sec.appendChild(n); sec.appendChild(old);
      });
    }).catch(function () {});
  }
  function start() { hide52(); count(); look(); window.addEventListener('online', look); if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(function () { setTimeout(count, 4500); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
  /* ---- 0.52: the same word on several buttons (Copy, Print, Clear, Remove, Show): each also carries the name of its card,
     for somebody who hears the page and does not see where the button stands. What is written on the button does not change. ---- */
  (function () {
    var busy = 0;
    function txt(e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); }
    function place(b, sec) {
      for (var x = b.parentElement; x; x = x.parentElement) {
        var g = (x.getAttribute('role') === 'group' || x.tagName === 'FIELDSET') && x.getAttribute('aria-label'); if (g) return g;
        var L = x.querySelectorAll('h2, h3, h4, h5, summary, legend, caption, .tag36, th[scope=row]'), last = '';
        for (var i = 0; i < L.length; i++) if (!L[i].contains(b) && (L[i].compareDocumentPosition(b) & 4)) { var t = txt(L[i]); if (t) last = t; }
        if (last) return last;
        if (x === sec) break;
      }
      return '';
    }
    function run() {
      busy = 0;
      var S = document.querySelectorAll('main section'), A = S.length ? [].slice.call(S).filter(function (s) { return !s.hidden && !(s.parentElement && s.parentElement.closest('section')); }) : [document.querySelector('main')];
      A.forEach(function (sec) {
        if (!sec) return; var m = {};
        [].forEach.call(sec.querySelectorAll('button'), function (b) {
          if (b.closest('.nb51') || (b.hasAttribute('aria-label') && !b.hasAttribute('data-nm52')) || b.hasAttribute('aria-labelledby')) return;
          var k = txt(b); if (k) (m[k] = m[k] || []).push(b);
        });
        Object.keys(m).forEach(function (k) {
          var L = m[k];
          if (L.length < 2) { if (L[0].hasAttribute('data-nm52')) { L[0].removeAttribute('data-nm52'); L[0].removeAttribute('aria-label'); } return; }
          var P = L.map(function (b) { return place(b, sec).slice(0, 90); }), n = {}, at = {};
          P.forEach(function (p) { n[p] = (n[p] || 0) + 1; });
          L.forEach(function (b, i) {
            var p = P[i]; at[p] = (at[p] || 0) + 1;
            var name = k + (p ? ': ' + p : '') + (n[p] > 1 ? ', ' + at[p] + ' of ' + n[p] : '');
            if (b.getAttribute('aria-label') !== name) { b.setAttribute('aria-label', name); b.setAttribute('data-nm52', ''); }
          });
        });
      });
    }
    function soon() { if (!busy) busy = setTimeout(run, 180); }
    function start() {
      var main = document.querySelector('main'); if (!main) return; soon();
      try { new MutationObserver(soon).observe(main, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); } catch (e) {}
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();
  /* ---------- 0.52, on paper: which part this is, in which edition and version, whether anyone has checked it, and what it is not.
     Once at the end of what is printed and, where the browser can write in the margin, at the foot of every page, so that one page taken out still says it ---------- */
  (function () {
    var CAP = D.prefix === 'dwwc.', NM = CAP ? 'Child and Adolescent Psychiatry Edition' : D.prefix === 'dwwf.' ? 'Faculty Edition' : 'PG Edition';
    function part() { var cur = document.querySelector('nav.tabs a[aria-current="true"]'), on = cur && document.getElementById((cur.getAttribute('href') || '').split('#')[1] || ''); if (on && !on.hidden) return on; var S = [].filter.call(document.querySelectorAll('main section[id]'), function (x) { return !x.hidden && x.getClientRects().length && !(x.parentElement && x.parentElement.closest('section[id]')); }); return S.length === 1 ? S[0] : null; }
    function checked(box) {
      var t = ((box && (box.querySelector('.stamp .rv, .stamp .aw') || box.querySelector('[data-label]'))) || {}).textContent || ''; t = t.replace(/\s+/g, ' ');
      var m = /(Reviewed|Checked) by .{2,110}/.exec(t) || /Not yet checked by [^.]*/.exec(t) || /Awaiting faculty review/.exec(t); return m ? m[0].trim().replace(/\.?$/, '. ') : 'Not yet checked by a teacher. ';
    }
    function line() { var sec = part(); return 'Department Without Walls, ' + NM + ' ' + V + '. Part: ' + FILE + (sec ? '#' + sec.id : '') + '. ' + checked(sec || document.querySelector('main')) + 'For learning and teaching, not for decisions about a ' + (CAP ? 'child.' : 'patient.'); }
    function put() {
      var main = document.querySelector('main'); if (!main || document.body.classList.contains('up52')) return; var t = line(), p = document.getElementById('pcode52'), st = document.getElementById('paper52');
      if (!p) { p = document.createElement('p'); p.id = 'pcode52'; p.className = 'printonly pfoot'; } p.textContent = t; main.appendChild(p);
      if (!st) { st = document.createElement('style'); st.id = 'paper52'; document.head.appendChild(st); }
      st.textContent = '@page{@bottom-left{content:"' + t.replace(/[\\"<>]/g, '') + '";width:100%;font:7.5pt/1.25 Arial,Helvetica,sans-serif;color:#000;text-align:left;vertical-align:top;padding-top:1.5mm}}';
    }
    function off() { ['pcode52', 'paper52'].forEach(function (i) { var e = document.getElementById(i); if (e) e.parentNode.removeChild(e); }); }
    window.addEventListener('beforeprint', put); window.addEventListener('afterprint', off);
    /* a text of the toolkit's own that is copied out says where it came from and whether it has been checked. What the reader wrote, a letter and a table of data stay as they are */
    var OWN52 = '#ebCopy,#wardCopy,#pgCopy,#ntCopy,#qCopy,#qAns,#qYest,#tgCopy,#osCopy,#mpCopy,#tmCopy', last = null, copy0 = D.copy;
    document.addEventListener('click', function (e) { last = e.target && e.target.closest ? e.target.closest('button') : null; }, true);
    if (copy0) D.copy = function (t) {
      var a = [].slice.call(arguments), b = last, sec = part();
      if (b && b.isConnected && b.matches(OWN52) && String(t).indexOf('Department Without Walls') < 0) a[0] = String(t).replace(/\s+$/, '') + '\n\nFrom Department Without Walls, ' + NM + ' ' + V + ', ' + FILE + (sec ? '#' + sec.id : '') + '. ' + checked(sec || document.querySelector('main')).trim();
      return copy0.apply(this, a);
    };
  })();
})();
/* ---- CORE52B end ---- */
