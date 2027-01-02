/* Department Without Walls: My notebook (PG 0.51, Faculty 0.43, CAP 0.21). One file, the same in the three editions.
   A quick note, a note on each part of a page, and marks on paragraphs, for the reader's own learning.
   Where it is kept: only on a device the reader has said is their own, in this browser, under names that begin "dww-notes.v1." and are
   outside everything the rest of the toolkit reads, backs up, restores, moves or erases. On a shared device, or before the question is answered,
   a note lives in this page only: not in the browser's storage, and it goes when the page is left.
   Nothing here is sent anywhere, put in an address, a file name, the search, a backup or the offline copy. Reading the toolkit never needs this file. */
(function () {
  'use strict';
  var D = window.DWW; if (!D || !D.device || !D.prefix || window.DWW_NB) return;
  var ED = { 'dww.': 'pg', 'dwwf.': 'fac', 'dwwc.': 'cap' }[D.prefix]; if (!ED) return;
  var NAMES = { pg: 'PG Edition', fac: 'Faculty Edition', cap: 'CAP Edition' }, DEVKEY = { pg: 'dww.device', fac: 'dwwf.device', cap: 'dwwc.device' };
  var ROOT = 'dww-notes.v1.', NS = ROOT + ED + ':', COMMON = ROOT + 'common:', SCHEMA = 1;
  var FILE = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  /* pages with no notes on them, and why (the inventory in the test suite reads this list) */
  var SKIP = {
    pg: { 'index.html': 'the home page: a list of ways in', 'start.html': 'the way in to the editions', 'about.html': 'about the toolkit and your data: settings, not teaching text', 'review.html': 'the page for invited reviewers', 'record.html': 'your own training record: private fields' },
    fac: { 'index.html': 'the home page: a list of ways in', 'about.html': 'about the toolkit and your data: settings, not teaching text', 'review.html': 'the page for invited reviewers', 'tools.html': 'the A to Z of tools: a list of ways in' },
    cap: { 'index.html': 'the home page: a list of ways in', 'about.html': 'about the toolkit and your data: settings, not teaching text', 'map.html': 'the map of the edition: a list of ways in' }
  }[ED];
  var NOMARK = 'textarea, input, select, button, pre, output, nav, header, footer, summary, label, form, table.mine, [aria-live], [role=status], [role=log], [contenteditable], [hidden], .nb51, .nb51drawer, .modal, .devbar, .toast, .noprint, [data-nomark], [data-private]';
  var PARA = 'p, li, blockquote, dd, dt';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function own() { try { return D.device() === 'own'; } catch (e) { return false; } }
  function ls() { try { return window.localStorage; } catch (e) { return null; } }
  function idLike(t) { try { return !!(D.idCheck && D.idCheck(t)); } catch (e) { return false; } }
  function shown(el) { return !!(el && el.getClientRects && el.getClientRects().length); }

  /* ---------- the store: one record for each note, read and checked again at every save ---------- */
  var TEMP = {};   /* notes of a page that is not keeping work: here only */
  function rawGet(key) { var s = ls(); if (!s) return null; return s.getItem(key); }
  function readRec(key) {   /* {rec} | {none:true} | {bad:true} */
    var raw; try { raw = rawGet(key); } catch (e) { return { bad: true }; }
    if (raw === null || raw === undefined) return { none: true };
    try { var r = JSON.parse(raw); if (!r || typeof r !== 'object' || typeof r.text !== 'string') return { bad: true }; return { rec: r }; } catch (e) { return { bad: true }; }
  }
  function listRecs(ns) {
    var out = [], s = ls(); if (!s) return out;
    try { for (var i = 0; i < s.length; i++) { var k = s.key(i); if (k && k.indexOf(ns) === 0 && k !== ns + 'all') { var r = readRec(k); if (r.rec) { r.rec._key = k; out.push(r.rec); } } } } catch (e) {}
    return out.sort(function (a, b) { return String(b.t || '').localeCompare(String(a.t || '')); });
  }
  /* save: returns {ok} | {temp} | {id} | {fail} | {bad} | {newer} | {conflict: rec} | {gone} | {empty} */
  function save(key, fields, text, baseRev) {
    var keep = fields.kind === 'mark';   /* a mark stays when its comment is empty */
    if (!own()) { if (text || keep) TEMP[key] = { fields: fields, text: text }; else delete TEMP[key]; return { temp: true }; }
    if (idLike(text)) return { id: true };
    var s = ls(); if (!s) return { fail: true };
    var cur = readRec(key);
    if (cur.bad) return { bad: true };
    if (cur.rec && (cur.rec.v || 1) > SCHEMA) return { newer: true };
    if (cur.none && baseRev > 0) return { gone: true };
    if (cur.rec && (cur.rec.rev || 0) !== baseRev) return { conflict: cur.rec };
    if (!text && !keep) { if (cur.rec) { try { s.removeItem(key); } catch (e) { return { fail: true }; } } return { empty: true }; }
    var rec = { v: SCHEMA, ed: ED, text: text, rev: (cur.rec ? cur.rec.rev || 0 : 0) + 1, t: new Date().toISOString(), base: location.pathname.replace(/[^/]*$/, '') };
    Object.keys(fields).forEach(function (k) { rec[k] = fields[k]; });
    var out = JSON.stringify(rec);
    try { s.setItem(key, out); if (s.getItem(key) !== out) return { fail: true }; } catch (e) { return { fail: true }; }
    return { ok: true, rev: rec.rev };
  }
  function removeRec(key) { delete TEMP[key]; if (!own()) return true; var s = ls(); try { if (s) s.removeItem(key); return !s || s.getItem(key) === null; } catch (e) { return false; } }

  /* ---------- an editor: a box, a line that says where the words are, and what to do when they could not be kept ---------- */
  var EDITORS = [];   /* {key, fields, box, stat, baseRev, dirty, timer, composing, acts} */
  var LINE_OWN = 'Learning notes only. Saved in this browser. Anyone using this profile may be able to read them. Leave out patient and trainee details.';
  var LINE_TEMP = 'Temporary note. Nothing here is saved by the toolkit, and it goes when you leave this page. Copy what you need before leaving.';
  function say(ed, text, kind) { if (ed.stat.textContent !== text) ed.stat.textContent = text; ed.stat.setAttribute('data-state', kind || ''); }
  function acts(ed, html) { ed.acts.innerHTML = html || ''; }
  function flush(ed) {
    if (ed.off) return;   /* no card is chosen */
    clearTimeout(ed.timer); ed.timer = null;
    if (!ed.dirty || ed.composing) return;
    var text = ed.box.value.replace(/\s+$/, ''), r = save(ed.key, ed.fields(), text, ed.baseRev);
    if (r.temp) { ed.dirty = false; say(ed, text ? 'Temporary: in this page only.' : '', 'temp'); acts(ed); return; }
    if (r.ok) { ed.baseRev = r.rev; ed.dirty = false; say(ed, 'Saved in this browser.', 'ok'); acts(ed); changed(); return; }
    if (r.empty) { ed.baseRev = 0; ed.dirty = false; say(ed, '', ''); acts(ed); changed(); return; }
    if (r.id) { say(ed, 'Not saved. This looks like a hospital or ID number: take it out and the note will be saved.', 'bad'); acts(ed); return; }
    if (r.conflict) { conflict(ed, r.conflict); return; }
    if (r.gone) { say(ed, 'Not saved. This note was cleared in another tab. Your words are still in the box.', 'bad'); acts(ed, '<button type="button" data-nb="again">Save them as a new note</button> <button type="button" data-nb="copy">Copy this note</button>'); ed.baseRev = -1; return; }
    if (r.bad) { say(ed, 'Not saved. What is stored for this note cannot be read, so it was left as it is. Copy this before leaving.', 'bad'); acts(ed, '<button type="button" data-nb="copy">Copy this note</button>'); return; }
    if (r.newer) { say(ed, 'Not saved. This note was last written by a newer version of the toolkit, so it was left as it is. Copy this before leaving.', 'bad'); acts(ed, '<button type="button" data-nb="copy">Copy this note</button>'); return; }
    say(ed, 'Not saved. Copy this before leaving.', 'bad'); acts(ed, '<button type="button" data-nb="retry">Try again</button> <button type="button" data-nb="copy">Copy this note</button>');
  }
  function conflict(ed, cur) {
    clearTimeout(ed.timer); ed.theirs = cur;
    say(ed, 'Not saved yet. This note was changed in another tab. Both versions are here: choose which to keep.', 'bad');
    acts(ed, '<div class="nb51other"><b>The version saved from the other tab</b><div class="nb51pre"></div></div><button type="button" data-nb="mine">Keep what is in the box</button> <button type="button" data-nb="theirs">Keep the other version</button>');
    var pre = $('.nb51pre', ed.acts); if (pre) pre.textContent = cur.text;
  }
  function load(ed) {   /* put the saved words into the box: only on a device set as the reader's own, and only when asked (an open drawer, an opened "My notes") */
    ed.loaded = true; clearTimeout(ed.timer); ed.dirty = false; ed.theirs = null; acts(ed);
    if (!own()) { var t = TEMP[ed.key]; ed.box.value = t ? t.text : ''; ed.baseRev = 0; say(ed, t ? 'Temporary: in this page only.' : '', 'temp'); return; }
    var r = readRec(ed.key);
    if (r.bad) { ed.box.value = ''; ed.baseRev = 0; say(ed, 'What is stored for this note cannot be read. It has been left as it is.', 'bad'); return; }
    ed.box.value = r.rec ? r.rec.text : ''; ed.baseRev = r.rec ? r.rec.rev || 0 : 0;
    var f = ed.fields(), moved = r.rec && r.rec.cv && f.cv && r.rec.cv !== f.cv;
    say(ed, r.rec ? (moved ? 'Saved in this browser. The text of this part has changed since you wrote this note.' : 'Saved in this browser.') : '', r.rec ? 'ok' : '');
  }
  function editor(key, fields, box, stat, actsEl) {
    var ed = { key: key, fields: fields, box: box, stat: stat, acts: actsEl, baseRev: 0, dirty: false, timer: null, composing: false, loaded: false };
    box.setAttribute('autocomplete', 'off');
    box.addEventListener('compositionstart', function () { ed.composing = true; });
    box.addEventListener('compositionend', function () { ed.composing = false; ed.dirty = true; clearTimeout(ed.timer); ed.timer = setTimeout(function () { flush(ed); }, 900); });
    box.addEventListener('input', function () {
      ed.dirty = true; grow(box);
      if (ed.theirs) return;   /* a choice between two versions is waiting */
      if (ed.stat.getAttribute('data-state') !== 'bad') say(ed, own() ? 'Not saved yet.' : 'Temporary: in this page only.', own() ? 'wait' : 'temp');
      clearTimeout(ed.timer); if (!ed.composing) ed.timer = setTimeout(function () { flush(ed); }, 900);
    });
    box.addEventListener('blur', function () { if (!ed.theirs) flush(ed); });
    actsEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-nb]'); if (!b) return; var a = b.getAttribute('data-nb');
      if (a === 'retry') { ed.dirty = true; flush(ed); }
      else if (a === 'again') { ed.baseRev = 0; ed.dirty = true; flush(ed); }
      else if (a === 'copy') copyText(ed.box.value, ed.stat);
      else if (a === 'mine') { ed.baseRev = ed.theirs ? ed.theirs.rev || 0 : ed.baseRev; ed.theirs = null; ed.dirty = true; flush(ed); }
      else if (a === 'theirs') { var t = ed.theirs; ed.theirs = null; ed.box.value = t.text; ed.baseRev = t.rev || 0; ed.dirty = false; say(ed, 'Saved in this browser.', 'ok'); acts(ed); grow(box); }
      else if (a === 'savenow') { ed.dirty = true; flush(ed); }
    });
    EDITORS.push(ed); return ed;
  }
  function grow(box) { try { box.style.height = 'auto'; box.style.height = Math.min(Math.max(box.scrollHeight + 2, 84), 420) + 'px'; } catch (e) {} }
  function copyText(text, stat) {
    var done = function (ok) { if (stat) { stat.textContent = ok ? 'Copied. The copy is outside this site now: it cannot be cleared from here.' : 'Not copied for you: the browser did not allow it. Select the words in the box and copy them.'; stat.setAttribute('data-state', ok ? 'ok' : 'bad'); } };
    if (!text) { done(false); return; }
    if (idLike(text)) { if (stat) { stat.textContent = 'Not copied. This looks like a hospital or ID number: take it out first.'; stat.setAttribute('data-state', 'bad'); } return; }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); return; } } catch (e) {}
    done(false);
  }

  /* ---------- the parts of a page that can carry a note ---------- */
  function cardOf(sec) {
    var h = sec.querySelector('h1, h2, h3'), title = norm(h ? h.textContent : sec.id).slice(0, 90);
    return { id: FILE + '#' + sec.id, page: FILE + '#' + sec.id, title: title, cv: sec.getAttribute('data-h') || hash(title) };
  }
  function eligible() {   /* [{el, card}] and, for the inventory, the parts left out with the reason */
    var out = [], left = [];
    if (SKIP[FILE]) { $$('main section[id]').forEach(function (s) { left.push({ id: FILE + '#' + s.id, why: SKIP[FILE] }); }); return { list: out, left: left }; }
    $$('main section[id]').forEach(function (s) {
      var id = FILE + '#' + s.id;
      if (s.parentNode && s.parentNode.closest && s.parentNode.closest('section[id]')) return;   /* a part inside a part shares the note of the part around it */
      if (s.hasAttribute('data-nonote')) { left.push({ id: id, why: 'marked as carrying no notes' }); return; }
      try { if (D.privatePlace && D.privatePlace(id)) { left.push({ id: id, why: 'a page of support: no trace of a visit is kept' }); return; } } catch (e) {}
      out.push({ el: s, card: cardOf(s) });
    });
    return { list: out, left: left };
  }
  function cardKey(id) { return NS + 'c|' + id; }
  function markKey(id, ph, q) { return NS + 'm|' + id + '|' + ph + '|' + hash(q); }

  function area(item) {
    var sec = item.el, c = item.card;
    var old = sec.querySelector(':scope > details.nb51'); if (old) return old;
    EDITORS = EDITORS.filter(function (e) { return document.contains(e.box); });
    var d = document.createElement('details'); d.className = 'nb51 noprint'; d.setAttribute('data-card', c.id);
    var n = 'nb51t' + hash(c.id);
    d.innerHTML = '<summary><span class="nb51s">My notes</span><span class="nb51has" hidden> (a note is saved here)</span></summary>' +
      '<div class="nb51in"><p class="nb51line" data-line></p>' +
      '<label for="' + n + '">My note on this part: ' + esc(c.title) + '</label><textarea id="' + n + '" rows="3" spellcheck="true"></textarea>' +
      '<p class="nb51stat" role="status" data-stat></p><div class="nb51acts" data-acts></div>' +
      '<div class="nb51row"><button type="button" data-do="copy">Copy this note</button><button type="button" data-do="print">Print this part</button><button type="button" data-do="clear">Clear this note</button><button type="button" data-do="book">Open my notebook</button></div>' +
      '<div class="nb52cards" data-cards hidden><label for="' + n + 'c">A note on one card or case of this part</label><select id="' + n + 'c" data-cardsel></select>' +
      '<div data-cardbox hidden><label for="' + n + 'k" data-cardlab>My note on this card</label><textarea id="' + n + 'k" rows="3" spellcheck="true"></textarea><p class="nb51stat" role="status" data-cstat></p><div class="nb51acts" data-cacts></div>' +
      '<div class="nb51row"><button type="button" data-do="ccopy">Copy this note</button><button type="button" data-do="cclear">Clear this note</button></div></div></div>' +
      '<div class="nb51marks"><p class="nb51mh">Marked passages</p><div class="nb51row"><button type="button" data-do="pick">Mark a paragraph</button><button type="button" data-do="sel">Mark the selected words</button></div><ul data-marks></ul></div></div>';
    sec.appendChild(d);
    var ed = editor(cardKey(c.id), function () { var k = cardOf(sec); return { kind: 'card', card: k.id, page: k.page, title: k.title, cv: k.cv }; }, $('textarea', d), $('[data-stat]', d), $('[data-acts]', d));
    d._ed = ed; d._sec = sec; subEditor(d, c);
    d.addEventListener('toggle', function () { if (d.open) { line(d); load(ed); grow(ed.box); paintMarks(d); paintCards(d); } });
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-do]'); if (!b) return; var a = b.getAttribute('data-do');
      if (a === 'copy') { flush(ed); copyText(ed.box.value, ed.stat); }
      else if (a === 'clear') clearOne(ed, 'this note');
      else if (a === 'print') printPart(d);
      else if (a === 'pick') pick(d);
      else if (a === 'sel') markSel(d);
      else if (a === 'unmark') unmark(d, b.getAttribute('data-k'));
      else if (a === 'book') { flush(ed); openDrawer(b); }
      else if (a === 'ccopy') { flush(d._sub); copyText(d._sub.box.value, d._sub.stat); }
      else if (a === 'cclear') clearOne(d._sub, 'this note');
    });
    return d;
  }
  /* ---------- 0.52: one card, one case. A part may hold many cards, or a tool that shows one case at a time. A note can belong to one of them.
     A card is known inside its part by the words of its title, without a number in front: a card that moves keeps its note, and a card whose title changes leaves the note in the notebook, under its part. ---------- */
  var CARDT = 'h3, h4, summary', NOCARD = '.nb51, .nb51drawer, nav, .onpage, .secnav, .favrow, .toolline, .fform, .stuck37, .missed37, .why37, .hint, .modal, #end51';
  function cardTitle(h) { var c = h.cloneNode(true); $$('small, .badge, .clock, .tag36, .noprint, [hidden], button, input, select', c).forEach(function (x) { x.parentNode.removeChild(x); }); return norm(c.textContent).replace(/^\d{1,2}[.)]\s+/, '').slice(0, 90); }
  function cards(sec) {   /* in the order of the page. A heading under another heading is known by both, so that "Your version" under two conversations is two cards */
    var H = $$(CARDT, sec).filter(function (h) { return !h.closest(NOCARD) && shown(h) && cardTitle(h).length >= 3; }), big = H.filter(function (h) { return h.tagName === 'H3'; }).length, out = [], n = {}, up = '', many = {};
    if (big >= 4 && H.length > 24) { var past = false; H = H.filter(function (h) { if (h.tagName === 'H3') { past = true; return true; } return !past; }); }   /* a part with very many headings lists the cards, and not what is inside each */
    H.forEach(function (h) { var t = cardTitle(h); many[t.toLowerCase()] = (many[t.toLowerCase()] || 0) + 1; });
    H.forEach(function (h) {
      var t = cardTitle(h), low = h.tagName !== 'H3', k, name = t; if (!low) up = t;
      k = (low && up ? up + ' / ' + t : t).toLowerCase(); if (low && up && many[t.toLowerCase()] > 1) name = up + ': ' + t;
      n[k] = (n[k] || 0) + 1; out.push({ h: hash(k + (n[k] > 1 ? '#' + n[k] : '')), title: name + (n[k] > 1 ? ' (' + n[k] + ')' : ''), el: h });
    });
    return out;
  }
  function subKey(id, h) { return NS + 'k|' + id + '|' + h; }
  function subsOf(id) {   /* the cards of this part that have a note, newest first */
    if (own()) return listRecs(NS + 'k|' + id + '|').map(function (r) { return { h: r._key.split('|').pop(), title: r.sub || 'A card', text: r.text }; });
    return Object.keys(TEMP).filter(function (k) { return k.indexOf(NS + 'k|' + id + '|') === 0; }).map(function (k) { return { h: k.split('|').pop(), title: TEMP[k].fields.sub || 'A card', text: TEMP[k].text }; });
  }
  function subEditor(d, c) {
    var sel = $('[data-cardsel]', d), wrap = $('[data-cardbox]', d), box = $('textarea', wrap), at = null;
    var sub = editor('', function () {
      var k = cardOf(d._sec), m = /^#([A-Za-z][\w-]*):([\w-]+)$/.exec(location.hash || ''), f = { kind: 'sub', card: k.id, page: k.page, title: k.title, sub: at ? at.title : '', cv: k.cv };
      if (m && m[1] === d._sec.id) f.addr = m[2];   /* the address of the case that is open, where the tool gives one */
      return f;
    }, box, $('[data-cstat]', d), $('[data-cacts]', d));
    sub.off = true; d._sub = sub;
    d._choose = function (h) {
      if (!sub.off) flush(sub);
      var L = cards(d._sec).concat(subsOf(c.id)), hit = null; L.forEach(function (x) { if (!hit && x.h === h) hit = x; });
      at = hit; sub.off = !hit; wrap.hidden = !hit; if (!hit) { sub.key = ''; box.value = ''; sub.dirty = false; return; }
      sub.key = subKey(c.id, h); $('[data-cardlab]', d).textContent = 'My note on: ' + hit.title; load(sub); grow(box); sel.value = h;
    };
    sel.addEventListener('change', function () { d._choose(sel.value); if (!wrap.hidden) try { box.focus({ preventScroll: true }); } catch (e) {} });
    ['focus', 'pointerdown'].forEach(function (t) { sel.addEventListener(t, function () { paintCards(d); }); });
  }
  function paintCards(d) {
    var id = d.getAttribute('data-card'), on = cards(d._sec), has = subsOf(id), sel = $('[data-cardsel]', d), cur = sel.value, seen = {};
    var opt = function (x, mark) { seen[x.h] = 1; return '<option value="' + x.h + '">' + esc(x.title) + (mark ? ' (a note is saved)' : '') + '</option>'; }, note = {}; has.forEach(function (x) { note[x.h] = 1; });
    var html = '<option value="">' + (on.length ? 'Choose a card or case' : 'Open a case first') + '</option>' + on.map(function (x) { return opt(x, note[x.h]); }).join('');
    var rest = has.filter(function (x) { return !seen[x.h]; }); if (rest.length) html += '<optgroup label="With a note, and not open on the page now">' + rest.map(function (x) { return opt(x, 1); }).join('') + '</optgroup>';
    if (sel._html !== html) { sel.innerHTML = html; sel._html = html; sel.value = cur && $('option[value="' + cur + '"]', sel) ? cur : ''; }
    $('[data-cards]', d).hidden = !on.length && !has.length;
  }
  function line(host) { var p = $('[data-line]', host); if (p) p.textContent = own() ? LINE_OWN : LINE_TEMP; }
  function clearOne(ed, what) {
    Promise.resolve(D.confirmBox('Clear ' + what + '?', 'This removes ' + what + ' from ' + (own() ? 'this browser' : 'this page') + '. Nothing else is removed: not your other notes, not your training record, not your settings.', 'Clear')).then(function (ok) {
      if (!ok) return; clearTimeout(ed.timer);
      if (!removeRec(ed.key)) { say(ed, 'Not cleared: the browser did not allow it.', 'bad'); return; }
      ed.box.value = ''; ed.baseRev = 0; ed.dirty = false; ed.theirs = null; acts(ed); say(ed, 'Cleared.', ''); grow(ed.box); changed();
    });
  }
  function markers() {   /* the quiet sign on a part that has a note: only on a device set as the reader's own */
    $$('details.nb51').forEach(function (d) {
      var has = false; if (own()) { var id = d.getAttribute('data-card'); has = !!readRec(cardKey(id)).rec || listRecs(NS + 'm|' + id + '|').length > 0 || listRecs(NS + 'k|' + id + '|').length > 0; }
      var s = $('.nb51has', d); if (s) s.hidden = !has;
    });
  }

  /* ---------- marks on a paragraph ---------- */
  function paras(sec) { return $$(PARA, sec).filter(function (p) { return !p.closest(NOMARK) && shown(p) && norm(p.textContent).length >= 12 && !$(PARA, p); }); }
  function typedHere() { return $$('textarea, input[type=text], input:not([type])').filter(function (f) { return !f.closest('.nb51, .nb51drawer'); }).map(function (f) { return norm(f.value); }).filter(function (v) { return v.length >= 4; }); }
  function holdsTyped(text) { var t = norm(text); return typedHere().some(function (v) { return t.indexOf(v) >= 0; }); }
  function marksOf(id) {
    if (own()) return listRecs(NS + 'm|' + id + '|');
    return Object.keys(TEMP).filter(function (k) { return k.indexOf(NS + 'm|' + id + '|') === 0; }).map(function (k) { var r = { text: TEMP[k].text, _key: k }; Object.keys(TEMP[k].fields).forEach(function (f) { r[f] = TEMP[k].fields[f]; }); return r; });
  }
  function addMark(d, para, quote) {
    var sec = d._sec, c = cardOf(sec), full = norm(para.textContent); quote = norm(quote).slice(0, 300);
    var stat = $('[data-stat]', d);
    if (holdsTyped(full)) { stat.textContent = 'Not marked. This paragraph holds something typed on this page, and what is typed is never copied into a note.'; stat.setAttribute('data-state', 'bad'); return; }
    if (idLike(quote)) { stat.textContent = 'Not marked. This looks like a hospital or ID number.'; stat.setAttribute('data-state', 'bad'); return; }
    var ph = hash(full), key = markKey(c.id, ph, quote), fields = { kind: 'mark', card: c.id, page: c.page, title: c.title, cv: c.cv, ph: ph, quote: quote, whole: quote === full.slice(0, 300) };
    if (own()) {
      var cur = readRec(key); if (cur.rec) { stat.textContent = 'This passage is already marked.'; return; }
      var s = ls(), rec = { v: SCHEMA, ed: ED, text: '', rev: 1, t: new Date().toISOString(), base: location.pathname.replace(/[^/]*$/, '') }; Object.keys(fields).forEach(function (k) { rec[k] = fields[k]; });
      var out = JSON.stringify(rec);
      try { s.setItem(key, out); if (s.getItem(key) !== out) throw 0; } catch (e) { stat.textContent = 'Not marked: the browser did not keep it.'; stat.setAttribute('data-state', 'bad'); return; }
    } else TEMP[key] = { fields: fields, text: '' };
    stat.textContent = own() ? 'Marked. Saved in this browser.' : 'Marked, in this page only.'; stat.setAttribute('data-state', 'ok');
    paintMarks(d); changed();
  }
  function unmark(d, key) { removeRec(key); paintMarks(d); changed(); }
  function clearPaint(sec) {
    $$('mark.nb51m', sec).forEach(function (m) { var p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); p.removeChild(m); p.normalize(); });
    $$('.nb51p', sec).forEach(function (p) { p.classList.remove('nb51p'); p.removeAttribute('data-nb51mark'); });
  }
  function wrap(para, quote) {   /* the words, where they come once in the paragraph; otherwise the whole paragraph carries the mark */
    var walker = document.createTreeWalker(para, NodeFilter.SHOW_TEXT, null), nodes = [], text = '', n;
    while ((n = walker.nextNode())) { nodes.push([n, text.length]); text += n.nodeValue; }
    var flat = '', map = [], sp = false, i;
    for (i = 0; i < text.length; i++) { var ch = text.charAt(i); if (/\s/.test(ch)) { if (!sp) { flat += ' '; map.push(i); } sp = true; } else { flat += ch; map.push(i); sp = false; } }
    var fa = flat.indexOf(quote); if (fa < 0 || flat.indexOf(quote, fa + 1) >= 0) return false;
    var at = map[fa], end = map[fa + quote.length - 1] + 1;
    nodes.forEach(function (x) {
      var node = x[0], s = x[1], e = s + node.nodeValue.length, a = Math.max(at, s), b = Math.min(end, e); if (a >= b) return;
      var r = document.createRange(); r.setStart(node, a - s); r.setEnd(node, b - s);
      var m = document.createElement('mark'); m.className = 'nb51m'; try { r.surroundContents(m); } catch (x2) {}
    });
    return true;
  }
  var painting = false;
  function paintMarks(d) {
    var sec = d._sec, id = d.getAttribute('data-card'), list = $('[data-marks]', d), ms = marksOf(id), ps = paras(sec), byHash = {};
    painting = true;
    try {
      clearPaint(sec);
      ps.forEach(function (p) { byHash[hash(norm(p.textContent))] = p; });
      list.innerHTML = '';
      ms.forEach(function (m) {
        var p = byHash[m.ph], li = document.createElement('li'), here = !!p;
        if (p) { if (m.whole || !wrap(p, m.quote)) { p.classList.add('nb51p'); p.setAttribute('data-nb51mark', '1'); } }
        var n = 'nb51m' + hash(m._key);
        li.innerHTML = (here ? '<q class="nb51q"></q>' : '<span class="nb51lost">The words this marked are not showing on the page now, or have changed. Your comment is kept.</span>') +
          '<label for="' + n + '">My comment on this passage</label><textarea id="' + n + '" rows="2"></textarea><p class="nb51stat" role="status"></p><div class="nb51acts"></div>' +
          '<div class="nb51row"><button type="button" data-do="unmark" data-k="' + esc(m._key) + '">Remove this mark</button></div>';
        if (here) $('q', li).textContent = m.quote.length > 140 ? m.quote.slice(0, 140) + '…' : m.quote;
        list.appendChild(li);
        var f = { kind: 'mark', card: m.card, page: m.page, title: m.title, cv: m.cv, ph: m.ph, quote: m.quote, whole: !!m.whole };
        EDITORS = EDITORS.filter(function (e) { return e.key !== m._key; });
        var ed = editor(m._key, function () { return f; }, $('textarea', li), $('.nb51stat', li), $('.nb51acts', li));
        ed.keepEmpty = true; load(ed); if (own()) { ed.baseRev = m.rev || 0; ed.box.value = m.text || ''; }
        grow(ed.box);
      });
    } finally { setTimeout(function () { painting = false; }, 0); }
  }
  var picking = null;
  function pick(d) {
    if (picking) { endPick(); return; }
    var ps = paras(d._sec).filter(function (p) { return !p.closest('.toolline, .meta38, .fict, .stamp, .rvline, .chgnote, .sh52k'); });   /* 0.52: the lines about a part (minutes to read, who has checked it) are not offered: with the keyboard they came first */
    if (!ps.length) { $('[data-stat]', d).textContent = 'There is no paragraph of the toolkit\'s own text showing in this part to mark.'; return; }
    picking = { d: d, ps: ps }; d._sec.classList.add('nb51pick');
    ps.forEach(function (p) { p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-label', 'Mark this paragraph: ' + norm(p.textContent).slice(0, 60)); p.setAttribute('data-nb51pick', ''); });
    $('[data-do="pick"]', d).textContent = 'Stop marking'; $('[data-stat]', d).textContent = 'Choose a paragraph in this part: tap it, or move to it with Tab and press Enter. Escape stops.';
    try { ps[0].focus(); } catch (e) {}
  }
  function endPick() {
    if (!picking) return; var d = picking.d;
    picking.ps.forEach(function (p) { p.removeAttribute('tabindex'); p.removeAttribute('role'); p.removeAttribute('aria-label'); p.removeAttribute('data-nb51pick'); });
    d._sec.classList.remove('nb51pick'); $('[data-do="pick"]', d).textContent = 'Mark a paragraph'; picking = null;
  }
  function chosen(p) { var d = picking.d; endPick(); addMark(d, p, norm(p.textContent).slice(0, 300)); try { $('[data-do="pick"]', d).focus(); } catch (e) {} }
  document.addEventListener('click', function (e) { if (!picking) return; var p = e.target.closest && e.target.closest('[data-nb51pick]'); if (p) { e.preventDefault(); chosen(p); } }, true);
  document.addEventListener('keydown', function (e) {
    if (picking) { if (e.key === 'Escape') { var d = picking.d; endPick(); try { $('[data-do="pick"]', d).focus(); } catch (x) {} } else if ((e.key === 'Enter' || e.key === ' ') && e.target.hasAttribute && e.target.hasAttribute('data-nb51pick')) { e.preventDefault(); chosen(e.target); } return; }
    if (e.key === 'Escape' && drawer && !drawer.hidden && !$('.modal.open')) closeDrawer();
  });
  var lastSel = null;
  document.addEventListener('selectionchange', function () {
    try {
      var s = window.getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return;
      var a = s.anchorNode, b = s.focusNode, pa = a && (a.nodeType === 1 ? a : a.parentNode).closest(PARA), pb = b && (b.nodeType === 1 ? b : b.parentNode).closest(PARA);
      if (!pa || pa !== pb || pa.closest(NOMARK)) return;
      var q = norm(s.toString()); if (q.length < 3 || q.length > 300) return;
      lastSel = { para: pa, quote: q, at: Date.now() };
    } catch (e) {}
  });
  function markSel(d) {
    var stat = $('[data-stat]', d);
    if (!lastSel || !d._sec.contains(lastSel.para) || Date.now() - lastSel.at > 45000) { stat.textContent = 'Select a few words in one paragraph of this part first (up to 300 letters), then press this. Or use "Mark a paragraph".'; return; }
    var s = lastSel; lastSel = null; addMark(d, s.para, s.quote);
  }

  /* ---------- printing one part, with the note only when it is asked for, once ---------- */
  function cleanClone(sec) {
    var all = [sec].concat($$('*', sec)), clone = sec.cloneNode(true), call = [clone].concat($$('*', clone)), drop = [];
    all.forEach(function (el, i) { var c = call[i]; if (!c || i === 0) return; if (el.matches('textarea, input, select, button, details.nb51, script, style, .noprint, [hidden], [aria-live], [role=status]') || !shown(el)) drop.push(c); });
    drop.forEach(function (c) { if (c.parentNode) c.parentNode.removeChild(c); });
    $$('mark.nb51m', clone).forEach(function (m) { var p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); p.removeChild(m); });
    $$('.nb51p', clone).forEach(function (p) { p.classList.remove('nb51p'); });
    $$('[id]', clone).forEach(function (x) { x.removeAttribute('id'); }); clone.removeAttribute('id'); clone.hidden = false;
    return clone;
  }
  function printPart(d) {
    var ed = d._ed, sec = d._sec, c = cardOf(sec); flush(ed);
    if (d._sub) flush(d._sub);
    var subs = subsOf(c.id).filter(function (x) { return !!norm(x.text); }), note = [ed.box.value.replace(/\s+$/, '')].concat(subs.map(function (x) { return 'On "' + x.title + '": ' + x.text.replace(/\s+$/, ''); })).filter(Boolean).join('\n\n'), can = !!note && !idLike(note);
    var cfg = window.DWW_CONFIG || window.DWWF_CONFIG || window.DWWC_CONFIG || {}, ver = cfg.version ? ', version ' + cfg.version : '';
    D.modal('Print this part', '<p class="small">What will print: the text of this part as it shows now, and nothing typed on the page.</p>' +
      '<p><label class="nb51chk"><input type="checkbox" id="nb51inc"' + (can ? '' : ' disabled') + '> Include my note' + (subs.length ? 's' : '') + ', this once</label>' + (note && !can ? ' <span class="small">Your note looks as if it holds a hospital or ID number, so it cannot be printed.</span>' : (!note ? ' <span class="small">There is no note on this part.</span>' : '')) + '</p>' +
      '<div class="nb51prev" id="nb51prev" tabindex="0" aria-label="What will print"></div>', [
        { label: 'Cancel' },
        { label: 'Print', primary: true, fn: function () {
            var inc = !!($('#nb51inc') && $('#nb51inc').checked), host = document.createElement('div'); host.id = 'nb51print';
            host.appendChild(build(inc)); document.body.appendChild(host);
            var H = document.documentElement, done = false, end = function () { if (done) return; done = true; H.classList.remove('nb51printing'); if (host.parentNode) host.parentNode.removeChild(host); window.removeEventListener('afterprint', end); };
            H.classList.add('nb51printing'); window.addEventListener('afterprint', end);
            setTimeout(function () { try { window.print(); } catch (e) {} setTimeout(function () { if (!(window.matchMedia && matchMedia('print').matches)) end(); }, 1500); }, 60);
          } }
      ]);
    function build(inc) {
      var box = document.createElement('div'); box.className = 'nb51sheet';
      box.appendChild(cleanClone(sec));
      if (inc && can) { var n = document.createElement('div'); n.className = 'nb51pnote'; n.innerHTML = '<p><b>My own note.</b> Personal, written by the reader: not part of the toolkit\'s text, and not checked by anyone.</p><p class="nb51ptext"></p>'; $('.nb51ptext', n).textContent = note; box.appendChild(n); }
      var f = document.createElement('p'); f.className = 'nb51pfoot'; f.textContent = 'Department Without Walls, ' + NAMES[ED] + ver + '. ' + c.title + '. Printed on ' + (D.fmt ? D.fmt(D.today()) : new Date().toDateString()) + '. For learning, not for decisions about a patient. Look for a newer version before relying on a printed copy.'; box.appendChild(f);
      return box;
    }
    var prev = $('#nb51prev'), inc = $('#nb51inc');
    var show = function () { prev.innerHTML = ''; prev.appendChild(build(!!(inc && inc.checked))); };
    show(); if (inc) inc.addEventListener('change', show);
  }

  /* ---------- the drawer ---------- */
  var drawer = null, btn = null, quick = null, lastFocus = null;
  function makeDrawer() {
    if (drawer) return drawer;
    drawer = document.createElement('aside'); drawer.className = 'nb51drawer noprint'; drawer.id = 'nb51drawer'; drawer.hidden = true;
    drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'false'); drawer.setAttribute('aria-labelledby', 'nb51h');
    drawer.innerHTML = '<div class="nb51head"><h2 id="nb51h" tabindex="-1">My notebook</h2><button type="button" data-nbd="close">Close</button></div>' +
      '<div class="nb51body"><p class="nb51scope" data-scope></p><p class="nb51line" data-line></p>' +
      '<label for="nb51quick">Quick note: a question for supervision, a teaching idea, something to look up</label><textarea id="nb51quick" rows="4" spellcheck="true"></textarea>' +
      '<p class="nb51stat" role="status" data-stat></p><div class="nb51acts" data-acts></div>' +
      '<div class="nb51row"><button type="button" data-nbd="copyq">Copy this note</button><button type="button" data-nbd="clearq">Clear this note</button></div>' +
      '<div data-listwrap><h3>My notes and marked passages</h3>' +
      '<div class="nb51find"><label for="nb51find">Find in my notes</label><input type="search" id="nb51find" autocomplete="off"><label for="nb51where">Part of the edition</label><select id="nb51where"><option value="">All parts</option></select></div>' +
      '<ul class="nb51list" data-list></ul><p class="small" data-none hidden>No notes are saved in this edition on this browser.</p></div>' +
      '<details class="nb51all" data-allwrap><summary>All editions on this browser</summary><div data-all></div></details>' +
      '<details class="nb51clear" data-clearwrap><summary>Clear my notebook</summary><p class="small">This clears the notebook of the ' + NAMES[ED] + ' in this browser: the quick note, the notes on parts and the marked passages. It does not touch your training record, your settings, your pins or the notebook of another edition.</p><div class="nb51row"><button type="button" data-nbd="clearall">Clear the notebook of this edition</button></div></details>' +
      '<div data-endwrap hidden><p class="small">This tab is not keeping work. What is typed here lives in this page only.</p><div class="nb51row"><button type="button" data-end51>End session</button></div></div>' +
      '<p class="small"><a href="about.html#data">How notes are kept, and what this site cannot do</a></p></div>';
    document.body.appendChild(drawer);
    quick = editor(NS + 'q', function () { return { kind: 'quick', title: 'Quick note', page: '' }; }, $('#nb51quick', drawer), $('[data-stat]', drawer), $('[data-acts]', drawer));
    drawer.addEventListener('click', function (e) {
      var b = e.target.closest('[data-nbd]'); if (!b) return; var a = b.getAttribute('data-nbd');
      if (a === 'close') closeDrawer();
      else if (a === 'copyq') { flush(quick); copyText(quick.box.value, quick.stat); }
      else if (a === 'clearq') clearOne(quick, 'the quick note');
      else if (a === 'clearall') clearAll();
      else if (a === 'del') { var k = b.getAttribute('data-k'); Promise.resolve(D.confirmBox('Clear this note?', 'This removes this one note from this browser. Nothing else is removed.', 'Clear')).then(function (ok) { if (ok) { removeRec(k); changed(); EDITORS.forEach(function (ed) { if (ed.key === k && ed.loaded) load(ed); }); } }); }
      else if (a === 'optin') optIn(true);
      else if (a === 'optout') optIn(false);
      else if (a === 'copyc') { if (common) { flush(common); copyText(common.box.value, common.stat); } }
      else if (a === 'clearc') { if (common) clearOne(common, 'the quick note shared between editions'); }
    });
    $('#nb51find', drawer).addEventListener('input', paintList); $('#nb51where', drawer).addEventListener('change', paintList);
    $('[data-allwrap]', drawer).addEventListener('toggle', paintAll);
    return drawer;
  }
  function openDrawer(from) {
    makeDrawer(); lastFocus = (from && from.focus) ? from : document.activeElement; drawer.hidden = false; if (btn) btn.setAttribute('aria-expanded', 'true');
    paintDrawer(); try { $('#nb51h', drawer).focus({ preventScroll: true }); } catch (e) {}
  }
  function closeDrawer() {
    if (!drawer || drawer.hidden) return; EDITORS.forEach(function (ed) { if (drawer.contains(ed.box)) flush(ed); });
    drawer.hidden = true; if (btn) btn.setAttribute('aria-expanded', 'false');
    try { (lastFocus && document.contains(lastFocus) ? lastFocus : btn).focus({ preventScroll: true }); } catch (e) {}
  }
  function paintDrawer() {
    if (!drawer || drawer.hidden) return;
    var mine = own();
    $('[data-scope]', drawer).textContent = NAMES[ED] + (mine ? '. Kept in this browser, for this edition.' : '. This tab is not keeping work.');
    line(drawer); if (!quick.dirty && !quick.theirs) load(quick); grow(quick.box);
    $('[data-listwrap]', drawer).hidden = !mine; $('[data-allwrap]', drawer).hidden = !mine; $('[data-clearwrap]', drawer).hidden = !mine; $('[data-endwrap]', drawer).hidden = mine;
    if (mine) { fillWhere(); paintList(); if ($('[data-allwrap]', drawer).open) paintAll(); } else { $('[data-list]', drawer).innerHTML = ''; $('[data-all]', drawer).innerHTML = ''; }
  }
  function fillWhere() {
    var sel = $('#nb51where', drawer), cur = sel.value, pages = {};
    listRecs(NS).forEach(function (r) { if (r.page) pages[r.page.split('#')[0]] = 1; });
    sel.innerHTML = '<option value="">All parts</option>' + Object.keys(pages).sort().map(function (p) { return '<option value="' + esc(p) + '">' + esc(p.replace(/\.html$/, '')) + '</option>'; }).join('');
    sel.value = pages[cur] ? cur : '';
  }
  function rowHtml(r, base, edName) {
    var first = norm(r.text).slice(0, 160), what = r.kind === 'mark' ? 'Marked passage' : (r.kind === 'quick' ? 'Quick note' : (r.kind === 'sub' ? 'Note on a card' : 'Note'));
    var href = r.page ? (base || '') + r.page : '', gone = false;
    if (!base && r.page && r.page.split('#')[0] === FILE && !document.getElementById(r.page.split('#')[1] || '')) { gone = true; href = ''; }   /* the part is not on this page any more: the reader's words stay, and nothing of the old text is shown */
    return '<li><b>' + esc((r.title || what) + (r.sub ? ': ' + r.sub : '')) + '</b><span class="nb51meta">' + esc(what) + (edName ? ' · ' + esc(edName) : '') + '</span>' +
      (r.kind === 'mark' && r.quote && !gone ? '<q class="nb51q">' + esc(r.quote.length > 120 ? r.quote.slice(0, 120) + '…' : r.quote) + '</q>' : '') +
      (first ? '<p class="nb51first">' + esc(first) + (norm(r.text).length > 160 ? '…' : '') + '</p>' : '') +
      (gone ? '<p class="nb51lost">The part this was written on is not on its page now: it was changed or taken out. Your own words are kept.</p>' : '') +
      '<span class="nb51row">' + (href ? '<a href="' + esc(href + (r.kind === 'sub' && r.addr ? ':' + r.addr : '')) + '" data-return' + (r.kind === 'sub' ? ' data-go="' + esc(r._key.split('|').pop()) + '"' : '') + '>Return to card</a>' : '') + (base ? '' : '<button type="button" data-nbd="del" data-k="' + esc(r._key) + '">Clear</button>') + '</span></li>';
  }
  function paintList() {
    if (!drawer || !own()) return;
    var q = norm($('#nb51find', drawer).value).toLowerCase(), w = $('#nb51where', drawer).value;
    var rows = listRecs(NS).filter(function (r) { return r.kind !== 'quick'; }).filter(function (r) { return (!w || (r.page || '').split('#')[0] === w) && (!q || (r.text + ' ' + (r.title || '') + ' ' + (r.sub || '') + ' ' + (r.quote || '')).toLowerCase().indexOf(q) >= 0); });
    $('[data-list]', drawer).innerHTML = rows.map(function (r) { return rowHtml(r, '', ''); }).join('');
    var none = $('[data-none]', drawer); none.hidden = rows.length > 0; none.textContent = (q || w) ? 'No note matches.' : 'No notes are saved in this edition on this browser yet.';
  }
  function clearAll() {
    Promise.resolve(D.confirmBox('Clear the notebook of this edition?', 'This removes, from this browser, the quick note, every note on a part and every marked passage of the ' + NAMES[ED] + '. It cannot be undone. Your training record, settings and pins stay, and so does the notebook of any other edition.', 'Clear this notebook')).then(function (ok) {
      if (!ok || !own()) return; var s = ls(), ks = [];
      try { for (var i = 0; i < s.length; i++) { var k = s.key(i); if (k && k.indexOf(NS) === 0 && k !== NS + 'all') ks.push(k); } ks.forEach(function (k) { s.removeItem(k); }); } catch (e) {}
      EDITORS.forEach(function (ed) { if (ed.key.indexOf(NS) === 0) { clearTimeout(ed.timer); ed.box.value = ''; ed.baseRev = 0; ed.dirty = false; ed.theirs = null; acts(ed); say(ed, '', ''); } });
      $$('details.nb51').forEach(function (d) { if (d.open) paintMarks(d); else clearPaint(d._sec); });
      changed(); D.toast('The notebook of this edition is cleared');
    });
  }

  /* ---------- all editions on this browser: only where each edition has been chosen here, by hand ---------- */
  var common = null;
  function opted(ed) { try { var s = ls(); return !!s && s.getItem(ROOT + ed + ':all') === '1' && s.getItem(DEVKEY[ed]) === 'own'; } catch (e) { return false; } }
  function optIn(on) {
    if (!own()) return; var s = ls();
    try { if (on) s.setItem(NS + 'all', '1'); else s.removeItem(NS + 'all'); } catch (e) {}
    common = null; paintAll();
  }
  function paintAll() {
    var box = $('[data-all]', drawer); if (!box || !own()) return;
    EDITORS = EDITORS.filter(function (ed) { return ed !== common; }); common = null;
    var me = opted(ED), others = ['pg', 'fac', 'cap'].filter(function (e) { return e !== ED; }), html = '';
    html += '<p class="small">Each edition keeps its own notebook. If you use more than one edition in this browser, you can see their notes together here, and keep one quick note in common. Nothing is copied from one edition to another, and nothing leaves this browser. Each edition joins only when you choose this inside that edition.</p>';
    if (!me) { box.innerHTML = html + '<div class="nb51row"><button type="button" data-nbd="optin">Let the ' + NAMES[ED] + ' join "All editions"</button></div>'; return; }
    html += '<p class="small"><b>The ' + NAMES[ED] + ' has joined.</b></p><div class="nb51row"><button type="button" data-nbd="optout">Take the ' + NAMES[ED] + ' out of "All editions"</button></div>';
    html += '<label for="nb51common">Quick note in common, for the editions that have joined</label><textarea id="nb51common" rows="3" spellcheck="true"></textarea><p class="nb51stat" role="status" data-cstat></p><div class="nb51acts" data-cacts></div><div class="nb51row"><button type="button" data-nbd="copyc">Copy this note</button><button type="button" data-nbd="clearc">Clear this note</button></div>';
    others.forEach(function (e) {
      if (!opted(e)) { html += '<p class="small"><b>' + NAMES[e] + '.</b> Not joined in this browser at this site address. Its notes are not shown here. To join it, open that edition in this browser, set the device as your own there, and choose "All editions" in its notebook.</p>'; return; }
      var rows = listRecs(ROOT + e + ':').filter(function (r) { return r.kind !== 'quick'; });
      html += '<h4>' + NAMES[e] + '</h4>' + (rows.length ? '<ul class="nb51list">' + rows.map(function (r) { return rowHtml(r, r.base ? location.origin + r.base : '', NAMES[e]); }).join('') + '</ul>' : '<p class="small">No notes are saved in that edition.</p>');
    });
    box.innerHTML = html;
    common = editor(COMMON + 'q', function () { return { kind: 'quick', title: 'Quick note in common', page: '', ed: 'common' }; }, $('#nb51common', box), $('[data-cstat]', box), $('[data-cacts]', box));
    load(common); grow(common.box);
  }

  /* ---------- what changes outside this page ---------- */
  function changed() { markers(); if (drawer && !drawer.hidden && own()) { fillWhere(); paintList(); } }
  try {
    window.addEventListener('storage', function (e) {
      if (!e.key || e.key.indexOf(ROOT) !== 0 || !own()) return;
      EDITORS.forEach(function (ed) {
        if (ed.key !== e.key || !ed.loaded) return;
        if (!ed.dirty && !ed.theirs) load(ed);   /* nothing unsaved here: show what the other tab saved. Unsaved words stay, and the next save asks which version to keep */
      });
      $$('details.nb51').forEach(function (d) { if (d.open && e.key.indexOf(NS + 'm|' + d.getAttribute('data-card') + '|') === 0) paintMarks(d); });
      changed();
    });
  } catch (e) {}
  function modeChanged(m, was, here) {
    EDITORS.forEach(function (ed) { clearTimeout(ed.timer); ed.timer = null; });
    if (m !== 'own' && was !== 'own') { $$('details.nb51').forEach(function (d) { line(d); }); paintDrawer(); return; }   /* still not keeping work: what is in this page stays in this page */
    if (m !== 'own') {   /* the tab stops keeping work: nothing personal stays on the screen, nothing is copied anywhere, nothing is deleted */
      EDITORS.forEach(function (ed) { ed.box.value = ''; ed.baseRev = 0; ed.dirty = false; ed.theirs = null; acts(ed); say(ed, '', ''); });
      TEMP = {}; $$('details.nb51').forEach(function (d) { clearPaint(d._sec); var l = $('[data-marks]', d); if (l) l.innerHTML = ''; line(d); if (d._choose) { d._sub.off = true; d._choose(''); paintCards(d); } });
    } else {
      EDITORS.forEach(function (ed) {
        if (ed.off) return;
        var typed = ed.box.value.replace(/\s+$/, '');
        if (typed) { ed.dirty = false; ed.baseRev = 0; var cur = readRec(ed.key); if (cur.rec) { ed.baseRev = -1; conflict(ed, cur.rec); } else { say(ed, 'Not saved yet. These words were typed before this device was set as your own.', 'wait'); acts(ed, '<button type="button" data-nb="savenow">Save this note in this browser</button>'); } }
        else if (ed.loaded) load(ed);
      });
      var lostMarks = Object.keys(TEMP).some(function (k) { return TEMP[k].fields && TEMP[k].fields.kind === 'mark'; });
      TEMP = {}; $$('details.nb51').forEach(function (d) { line(d); if (d.open) { paintMarks(d); paintCards(d); } });
      if (lostMarks) D.toast('Marks made before this device was set as your own were in this page only. Mark the passages again to keep them.');
    }
    markers(); paintDrawer();
  }
  if (D.onDevice) D.onDevice(modeChanged);
  if (D.onTemp) D.onTemp(function () { return !own() && (Object.keys(TEMP).length > 0 || EDITORS.some(function (ed) { return !!ed.box.value; })); });
  if (D.onEnd) D.onEnd(function () { EDITORS.forEach(function (ed) { clearTimeout(ed.timer); ed.box.value = ''; ed.dirty = false; ed.baseRev = 0; acts(ed); say(ed, '', ''); }); TEMP = {}; $$('details.nb51').forEach(function (d) { clearPaint(d._sec); }); if (drawer) drawer.hidden = true; });
  /* Leaving the page: unsaved words are saved where they may be, and a page that holds temporary notes asks before it goes.
     When the notebook holds nothing, the device is not asked about at all: a page that has just cleared its own data reloads as it did before (0.21, found by an older check). */
  function holds() { return EDITORS.some(function (ed) { return ed.dirty || !!ed.box.value; }) || Object.keys(TEMP).length > 0; }
  window.addEventListener('beforeunload', function (e) {
    if (!holds()) return;
    var mine = own();
    if (mine) { EDITORS.forEach(function (ed) { if (ed.dirty && !ed.theirs) flush(ed); }); return; }
    if (Object.keys(TEMP).some(function (k) { return TEMP[k].text; }) || EDITORS.some(function (ed) { return !!ed.box.value; })) { e.preventDefault(); e.returnValue = ''; }
  });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && holds() && own()) EDITORS.forEach(function (ed) { if (ed.dirty && !ed.theirs) flush(ed); }); });

  /* ---------- back to a card: only the name of the part and a short code of the card's title are passed on, never a word of the note ---------- */
  var GO = 'dww-notes.go';
  function goTo() {
    var g = null; try { g = JSON.parse(sessionStorage.getItem(GO) || 'null'); } catch (e) {}
    if (!g || g.page.split('#')[0] !== FILE) return; try { sessionStorage.removeItem(GO); } catch (e) {} if (Date.now() - g.at > 30000) return;
    setTimeout(function () {
      var d = $$('details.nb51').filter(function (x) { return x.getAttribute('data-card') === g.page; })[0]; if (!d || !shown(d)) return;
      d.open = true; setTimeout(function () {
        paintCards(d); d._choose(g.h); var hit = cards(d._sec).filter(function (x) { return x.h === g.h; })[0], el = hit ? hit.el : $('[data-cardsel]', d);
        try { if (hit && !/^(SUMMARY|A|BUTTON)$/.test(el.tagName) && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.scrollIntoView({ block: 'start' }); el.focus({ preventScroll: true }); } catch (e) {}
      }, 60);
    }, 650);
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('.nb51drawer a[data-return]') : null; if (!a) return;
    if (a.hasAttribute('data-go')) try { sessionStorage.setItem(GO, JSON.stringify({ page: a.getAttribute('href').split('/').pop().split(':')[0], h: a.getAttribute('data-go'), at: Date.now() })); } catch (x) {}
    if (a.pathname.split('/').pop() === location.pathname.split('/').pop() || (FILE === 'index.html' && /\/$/.test(location.pathname))) { closeDrawer(); setTimeout(goTo, 30); }   /* the same page: the notebook makes room for the card */
  });

  /* ---------- start ---------- */
  function attach() {
    var e = eligible(); e.list.forEach(area); markers();
    var open = $$('details.nb51').filter(function (d) { return d.open; }); if (!painting) open.forEach(function (d) { if (own() || Object.keys(TEMP).length) { var n = $$('mark.nb51m, .nb51p', d._sec).length, want = marksOf(d.getAttribute('data-card')).length; if (want && !n) paintMarks(d); } });
    return e;
  }
  function button() {
    var bar = $('.initbar .wrap') || $('.top .wrap') || document.body; if ($('.nb51btn')) return;
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'nb51btn noprint'; btn.textContent = 'My notebook'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'nb51drawer');
    btn.addEventListener('click', function () { if (drawer && !drawer.hidden) closeDrawer(); else openDrawer(btn); });
    bar.appendChild(btn); seat();
    try { window.addEventListener('resize', seat); window.addEventListener('orientationchange', seat); setTimeout(seat, 600); new MutationObserver(seat).observe(document.body, { childList: true, attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  }
  /* On a phone the button stands above whatever is fixed at the foot of the screen: the bar of the PG and Faculty Editions, the "A child in danger now?" bar of the CAP Edition
     (which stays on top of everything), and the question about the device for as long as it is there. Until 2 January it knew of the first only, and in the CAP Edition it lay under the urgent bar. */
  function seat() {
    if (!btn) return;
    try {
      var vh = window.innerHeight, above = function (L) { return L.reduce(function (n, q) { var x = $(q); return x && shown(x) ? Math.max(n, vh - x.getBoundingClientRect().top) : n; }, 0); };
      btn.style.setProperty('--nb51b', Math.round(above(['.botbar', '.nowfab', '.devbar']) + 10) + 'px');
      document.documentElement.style.setProperty('--nb51c', Math.round(above(['.nowfab', '.devbar'])) + 'px');   /* these two stay on top of the open notebook: room at its end, so that its last lines are not under them */
    } catch (e) {}
  }
  var t = null;
  function start() {
    try { button(); attach(); goTo(); } catch (e) { return; }
    var main = $('main'); if (!main) return;
    try { new MutationObserver(function () { if (painting) return; clearTimeout(t); t = setTimeout(function () { try { attach(); } catch (e) {} }, 200); }).observe(main, { childList: true, subtree: true }); } catch (e) {}
  }
  window.DWW_NB = {
    ed: ED, ns: NS, skip: SKIP,
    cards: function (id) { var s = document.getElementById(id); return s ? cards(s).map(function (x) { return [x.h, x.title]; }) : []; },
    inventory: function () { var e = eligible(), have = $$('details.nb51').map(function (d) { return d.getAttribute('data-card'); }); return { page: FILE, eligible: e.list.map(function (x) { return x.card.id; }), annotated: have, left: e.left, missing: e.list.map(function (x) { return x.card.id; }).filter(function (id) { return have.indexOf(id) < 0; }), duplicate: have.filter(function (id, i) { return have.indexOf(id) !== i; }) }; },
    open: function () { openDrawer(); }, close: closeDrawer
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
