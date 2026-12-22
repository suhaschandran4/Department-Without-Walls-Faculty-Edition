/* Department Without Walls: the reviewer's route.
   One page on which a reviewer gives a verdict and a comment for each section they know, answers a few questions,
   and sends the whole review back as one file. The list of sections comes from reviewmap.js, which the build writes.
   The draft is kept on this device only, like everything else in the toolkit. Nothing is sent anywhere by this page. */
(function () {
  var D = window.DWW, M = window.DWW_REVIEW, box = document.getElementById('rvBox');
  if (!D || !M || !box) return;
  var esc = D.esc, KEY = 'review';
  var S = D.store.get(KEY, null) || {};
  S.who = S.who || {}; S.v = S.v || {}; S.c = S.c || {}; S.q = S.q || {};
  var VERD = [['', 'Not looked at'], ['ok', 'Sound as it stands'], ['change', 'Needs a change'], ['hold', 'Withhold until fixed'], ['skip', 'Outside my area']];
  var VL = {}; VERD.forEach(function (v) { VL[v[0]] = v[1]; });
  var WHO = [['name', 'Your name'], ['role', 'Designation'], ['college', 'College or institution'], ['areas', 'Areas you know best']];
  var QS = M.questions || [];
  /* review.html?room=cases shows one room only, so that a reviewer can be asked for fifteen minutes on what they know best. */
  var only = (/[?&]room=([a-z0-9]+)/i.exec(location.search) || [])[1] || '';
  var ROOMS = only ? M.rooms.filter(function (r) { return r.f === only + '.html'; }) : M.rooms;
  if (!ROOMS.length) { ROOMS = M.rooms; only = ''; }
  var NAMED = ['Yes', 'No', 'Ask me first'];
  function $(id) { return document.getElementById(id); }
  function all() { var a = []; M.rooms.forEach(function (r) { r.tabs.forEach(function (t) { a.push({ r: r, t: t }); }); }); return a; }
  function marked(r) { return r.tabs.filter(function (t) { return S.v[t.k]; }).length; }
  /* Two tabs of this page may be open at once. Each save reads what is kept, lays over it only what this page changed since it last
     read, and takes in the rest, so that one tab does not write an old copy of the whole review over the other. When both changed the
     same piece of text, both versions are kept in the box for the reviewer to choose. (0.33) */
  var G = ['who', 'v', 'c', 'q'], BASE = JSON.parse(JSON.stringify(S));
  function boxOf(g, k) { return g === 'c' ? (box.querySelector('.rvrow[data-k="' + k + '"] textarea')) : g === 'q' ? $('rvQ' + k) : g === 'who' ? $('rvW' + k) : box.querySelector('.rvrow[data-k="' + k + '"] select'); }
  function merge(write) {
    var K = D.store.get(KEY, null) || {}, both = 0;
    G.forEach(function (g) {
      K[g] = K[g] || {}; var B = BASE[g] || {}, ks = {};
      Object.keys(S[g]).concat(Object.keys(B), Object.keys(K[g])).forEach(function (k) { ks[k] = 1; });
      Object.keys(ks).forEach(function (k) {
        var mine = S[g][k], was = B[k], theirs = K[g][k], el;
        if (mine !== was) {   // changed on this page
          if (theirs !== was && theirs !== mine && g !== 'v' && theirs && mine) { mine = S[g][k] = mine + '\n[Also written in another tab: ' + theirs + ']'; both++; el = boxOf(g, k); if (el) el.value = mine; }
          if (mine === undefined) delete K[g][k]; else K[g][k] = mine;
        } else if (theirs !== mine) {   // changed in the other tab only: take it in, and show it
          if (theirs === undefined) delete S[g][k]; else S[g][k] = theirs;
          el = boxOf(g, k); if (el && document.activeElement !== el) { el.value = theirs || ''; if (g === 'v') { var ta = boxOf('c', k); if (ta) ta.hidden = !(theirs === 'change' || theirs === 'hold'); } }
        }
      });
    });
    if (S.named !== BASE.named) K.named = S.named; else if (K.named !== S.named) { S.named = K.named; if ($('rvNamed')) $('rvNamed').value = S.named || ''; }
    if (write) D.store.set(KEY, K);
    BASE = JSON.parse(JSON.stringify(S));
    if (both && $('rvMsg')) $('rvMsg').textContent = 'The same box was also changed in another tab. Both versions are in the box now: delete the one you do not want.';
  }
  function save() { merge(true); count(); }
  try { window.addEventListener('storage', function (e) { if (e.key === null || /\.review$/.test(e.key || '')) { merge(false); count(); } }); } catch (e) {}
  function count() {
    var n = all().filter(function (x) { return S.v[x.t.k]; }).length;
    var c = $('rvCount'); if (c) c.textContent = n ? n + (n === 1 ? ' section marked' : ' sections marked') + ' so far' : 'No section marked yet';
    var on = others(), ow = $('rvOthersP'); if (ow) { ow.hidden = !on; if ($('rvOthN')) $('rvOthN').textContent = on; }
    ROOMS.forEach(function (r, i) { var e = $('rvN' + i); if (e) { var m = marked(r); e.textContent = r.tabs.length + (r.tabs.length === 1 ? ' section' : ' sections') + (m ? ', ' + m + ' marked' : ''); } });
  }
  function row(r, t) {
    var v = S.v[t.k] || '', need = v === 'change' || v === 'hold';
    return '<div class="rvrow" data-k="' + esc(t.k) + '"><div class="rvt"><a href="' + esc(r.f + (t.id ? '#' + t.id : '')) + '" target="_blank" rel="noopener">' + esc(t.t) + '</a>' +
      (t.t1 ? ' <span class="flag">First in the queue</span>' : '') + '</div>' +
      '<select aria-label="Verdict on ' + esc(t.t) + '">' + VERD.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
      '<textarea' + (need ? '' : ' hidden') + ' aria-label="What to change in ' + esc(t.t) + '" placeholder="What is wrong, and what should it say? A source helps.">' + esc(S.c[t.k] || '') + '</textarea></div>';
  }
  box.innerHTML =
    '<div class="panel"><h3 style="margin-top:0">About you</h3><div class="fgrid2">' + WHO.map(function (w) {
      return '<div class="field"><label for="rvW' + w[0] + '">' + w[1] + '</label><input id="rvW' + w[0] + '" data-who="' + w[0] + '" autocomplete="off" value="' + esc(S.who[w[0]] || '') + '"></div>';
    }).join('') + '</div><p class="small muted" style="margin:6px 0 0">Kept on this device until you send the file. A reviewer is named on a section only with their consent.</p></div>' +
    '<h3 style="margin-top:24px">The sections</h3>' + (only ? '<div class="note"><p style="margin:0">You have been asked to look at one room: <b>' + esc(ROOMS[0].n) + '</b>. About fifteen minutes. <a href="review.html">Show every room</a></p></div>' : '') +
    '<p>' + (only ? '' : 'Open a room you know. ') + 'For each section, choose a verdict. If it needs a change, say what. Leave the rest untouched. <b id="rvCount"></b>.</p>' +
    ROOMS.map(function (r, i) {
      return '<details class="rvroom"' + (only ? ' open' : '') + '><summary><b>' + esc(r.n) + '</b><span id="rvN' + i + '"></span></summary>' + r.tabs.map(function (t) { return row(r, t); }).join('') + '</details>';
    }).join('') +
    '<h3 style="margin-top:26px">' + (QS.length === 1 ? 'One question' : QS.length + ' questions') + '</h3>' +
    QS.map(function (q, i) { return '<div class="field"><label for="rvQ' + i + '">' + (i + 1) + '. ' + esc(q) + '</label><textarea id="rvQ' + i + '" data-q="' + i + '" style="min-height:70px">' + esc(S.q[i] || '') + '</textarea></div>'; }).join('') +
    '<div class="field" style="max-width:420px"><label for="rvNamed">May we name you as the reviewer of sections you marked sound?</label><select id="rvNamed"><option value="">Choose</option>' +
    NAMED.map(function (o) { return '<option' + (S.named === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>' +
    '<p id="rvOthersP" hidden><label class="check"><input type="checkbox" id="rvOthers"> Also send what I marked in other rooms (<span id="rvOthN">0</span> ' + 'more). Left unticked, the file holds this room only.</label></p>' +
    '<p class="small" role="status" id="rvMsg" style="min-height:1.3em"></p>' +
    '<div class="row noprint"><button type="button" class="primary" id="rvWord">Download the review as a Word file</button><button type="button" id="rvCopy">Copy the review</button>' +
    '<button type="button" id="rvData">Save a data file as well</button><button type="button" id="rvPrint">Print</button><button type="button" id="rvClear">Clear</button></div>' +
    '<p class="small muted">The Word file is the review. The data file is optional: it lets the editor put several reviewers\' verdicts side by side.</p>' +
    '<p class="small muted">' + esc(M.send || 'Send the file to the person who asked you to review.') + '</p><div id="rvOut" class="rvout" hidden></div>';
  count();

  box.addEventListener('change', function (e) {
    var rowEl = e.target.closest && e.target.closest('.rvrow');
    if (rowEl && e.target.tagName === 'SELECT') {
      var k = rowEl.getAttribute('data-k'), v = e.target.value, ta = rowEl.querySelector('textarea');
      if (v) S.v[k] = v; else delete S.v[k];
      ta.hidden = !(v === 'change' || v === 'hold'); if (!ta.hidden) ta.focus();
      save(); return;
    }
    if (e.target.id === 'rvNamed') { S.named = e.target.value; save(); }
  });
  box.addEventListener('input', function (e) {
    var t = e.target, rowEl = t.closest && t.closest('.rvrow');
    if (rowEl && t.tagName === 'TEXTAREA') { S.c[rowEl.getAttribute('data-k')] = t.value; save(); }
    else if (t.hasAttribute('data-who')) { S.who[t.getAttribute('data-who')] = t.value; save(); }
    else if (t.hasAttribute('data-q')) { S.q[t.getAttribute('data-q')] = t.value; save(); }
  });

  /* What leaves this device (0.33). A reviewer asked for one room sends that room, unless they tick the box that adds the others.
     A comment travels only with a verdict that asks for a change: one written and then withdrawn stays here as a private note.
     The data file records the fingerprint of each section as it was read, so that an editor can tell a verdict on the present text
     from one on an earlier text. Every export first shows exactly what it holds. */
  function scoped() {
    var A = all(), inc = $('rvOthers');
    if (!only || (inc && inc.checked)) return A;
    return A.filter(function (x) { return ROOMS.indexOf(x.r) >= 0; });
  }
  function others() { return only ? all().filter(function (x) { return ROOMS.indexOf(x.r) < 0 && S.v[x.t.k]; }).length : 0; }
  function asks(k) { return S.v[k] === 'change' || S.v[k] === 'hold'; }
  function blocks() {
    var b = [{ h: 1, t: 'Review of Department Without Walls' + (M.edition ? ': ' + M.edition : '') + ', version ' + (M.version || '') }];
    WHO.forEach(function (w) { b.push({ kv: [w[1], (S.who[w[0]] || '').trim()] }); });
    b.push({ kv: ['Date', D.fmt(D.today())] });
    b.push({ kv: ['May be named as a reviewer', S.named || 'Not answered'] });
    var A = scoped(), grp = function (v) { return A.filter(function (x) { return S.v[x.t.k] === v; }); };
    [['hold', 'Withhold until fixed'], ['change', 'Needs a change']].forEach(function (g) {
      var L = grp(g[0]); if (!L.length) return;
      b.push({ h: 2, t: g[1] });
      L.forEach(function (x) { b.push({ kv: [x.r.n + ': ' + x.t.t, x.r.f + (x.t.id ? '#' + x.t.id : '')] }); b.push({ p: (S.c[x.t.k] || '').trim() || 'No comment written.' }); });
    });
    [['ok', 'Sound as it stands'], ['skip', 'Outside my area: not reviewed, for another reviewer']].forEach(function (g) {
      var L = grp(g[0]); if (!L.length) return;
      b.push({ h: 2, t: g[1] });
      L.forEach(function (x) { b.push({ li: x.r.n + ': ' + x.t.t }); });
    });
    b.push({ h: 2, t: 'Questions' });
    QS.forEach(function (q, i) { b.push({ kv: [(i + 1) + '. ' + q, ''] }); b.push({ p: (S.q[i] || '').trim() || 'No answer.' }); });
    b.push({ p: 'Sections not listed above were not looked at' + (others() && A.length < all().length ? ', or were marked in another room and left out of this file' : '') + '. Made with the reviewer\'s route in Department Without Walls. Kept on the reviewer\'s device until sent.' });
    return b;
  }
  function text(b) { return b.map(function (x) { return x.h ? '\n' + x.t.toUpperCase() : x.kv ? x.kv[0] + ': ' + x.kv[1] : (x.li !== undefined ? '- ' + x.li : x.p); }).join('\n').trim(); }
  function dataFile() {
    var v = {}, c = {}, h = {}, SH = (window.DWW_SH || {}).h || {};
    scoped().forEach(function (x) {
      var k = x.t.k; if (!S.v[k]) return; v[k] = S.v[k];
      if (asks(k) && (S.c[k] || '').trim()) c[k] = S.c[k];
      var f = SH[x.r.f + (x.t.id ? '#' + x.t.id : '')]; if (f) h[k] = f[0];
    });
    return { app: 'dww-review', v: 2, edition: M.edition || '', version: M.version || '', saved: D.iso(D.today()), who: S.who, named: S.named || '', verdicts: v, comments: c, answers: S.q, read: h };
  }
  function ready() {
    var A = scoped(), n = A.filter(function (x) { return S.v[x.t.k]; }).length, q = QS.some(function (x, i) { return (S.q[i] || '').trim(); });
    if (!n && !q) { $('rvMsg').textContent = 'Mark at least one section, or answer one question, first.'; return false; }
    var miss = A.filter(function (x) { return asks(x.t.k) && !(S.c[x.t.k] || '').trim(); });
    $('rvMsg').textContent = miss.length ? 'Note: ' + miss.length + (miss.length === 1 ? ' section is' : ' sections are') + ' marked for change with no comment. A line on what to change makes the review usable.' : '';
    return true;
  }
  /* Show what the file will hold, in full, before it is made. */
  function preview(what, go) {
    if (!ready()) return;
    var A = scoped().filter(function (x) { return S.v[x.t.k]; }), n = others(), inc = !!($('rvOthers') && $('rvOthers').checked);
    var by = function (v) { return A.filter(function (x) { return S.v[x.t.k] === v; }).length; };
    D.modal('Before this leaves your device',
      '<p>' + esc(what) + ' will hold <b>' + A.length + (A.length === 1 ? ' section' : ' sections') + '</b>' + (only && !inc ? ' from ' + esc(ROOMS[0].n) : '') + ': ' + by('hold') + ' to withhold, ' + by('change') + ' to change, ' + by('ok') + ' sound, ' + by('skip') + ' outside your area.' +
      (n ? ' <b>' + n + '</b> marked in other rooms ' + (inc ? (n === 1 ? 'is' : 'are') + ' included.' : (n === 1 ? 'stays' : 'stay') + ' on this device.') : '') + '</p>' +
      '<p class="small muted">A comment on a section you no longer mark for change is not sent. This is the whole text:</p><pre class="rvpre" tabindex="0">' + esc(text(blocks())) + '</pre>',
      [{ label: 'Cancel' }, { label: what === 'The copied text' ? 'Copy the text' : 'Make ' + what.charAt(0).toLowerCase() + what.slice(1), primary: true, fn: function () { go(); } }]);   /* the button says what it does: nothing is sent by the page */
  }
  function fname() { var n = (S.who.name || '').replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim(); return 'Review of Department Without Walls' + (n ? ' ' + n : '') + '.docx'; }
  $('rvWord').addEventListener('click', function () { preview('The Word file', function () { D.saveFile(fname(), D.docx(blocks())); }); });
  $('rvCopy').addEventListener('click', function () { preview('The copied text', function () { D.copy(text(blocks())); }); });
  $('rvData').addEventListener('click', function () {
    preview('The data file', function () {
      var n = (S.who.name || '').replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
      D.saveFile('Review data' + (n ? ' ' + n : '') + '.json', JSON.stringify(dataFile(), null, 1), 'application/json');
    });
  });
  $('rvPrint').addEventListener('click', function () {
    if (!ready()) return;
    var out = $('rvOut');
    out.innerHTML = blocks().map(function (x) { return x.h ? '<h' + (x.h + 1) + '>' + esc(x.t) + '</h' + (x.h + 1) + '>' : x.kv ? '<p><b>' + esc(x.kv[0]) + (x.kv[1] ? ':</b> ' + esc(x.kv[1]) : '</b>') + '</p>' : (x.li !== undefined ? '<p>&bull; ' + esc(x.li) + '</p>' : '<p>' + esc(x.p).replace(/\n/g, '<br>') + '</p>'); }).join('');
    out.hidden = false;
    if (D.printOnly) D.printOnly(out); else window.print();
  });
  var oth = $('rvOthers'); if (oth) oth.addEventListener('change', count);
  /* ---------- for the editor: a link for each room, and several reviewers' data files side by side ---------- */
  /* For the editor: what has not been checked. Facts come from config.js; the two lists were worked out when this version was built. */
  var hb = document.getElementById('rvHealth'), HL = window.DWW_HEALTH;
  if (hb) {
    var FC = (D.CFG && D.CFG.facts) || [], t0 = D.today();
    var never = FC.filter(function (f) { return !f.d; }), old = FC.filter(function (f) { return f.d && D.parseD(f.d) && D.days(D.parseD(f.d), t0) > 180; });
    var lst = function (L) { return '<ul>' + L.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; };
    var row = function (n, label, L) { return '<details class="rvroom"><summary><b>' + n + '</b><span>' + esc(label) + '</span></summary><div style="padding:4px 16px 10px">' + (L.length ? lst(L) : '<p class="muted">None.</p>') + '</div></details>'; };
    var hh = '<h3 style="margin-top:22px">Health report</h3><p class="small muted">' + FC.length + ' facts that go out of date are listed on the About page.' + (HL ? ' The two lists of sections were counted from the page files when this version was built, on ' + esc(D.fmt(D.parseD(HL.made))) + '. A section whose text is drawn by a script may appear although it has a source.' : '') + '</p>';
    hh += row(never.length, 'facts never checked against their source', never.map(function (f) { return f.t; }));
    hh += row(old.length, 'facts checked more than six months ago', old.map(function (f) { return f.t + ' (' + D.fmt(D.parseD(f.d)) + ')'; }));
    if (HL) {
      hh += row(HL.nosrc.length, 'sections first in the queue with no source line on the page', HL.nosrc);
      hh += row(HL.unpaired.length, 'of ' + HL.sections + ' sections have no link to the ' + HL.other, HL.unpaired);
    }
    hb.innerHTML = hh;
  }
  var ed = document.getElementById('rvEditor');
  if (ed) {
    var base = location.href.split(/[?#]/)[0];
    ed.innerHTML = '<h3 style="margin-top:0">A link for one room</h3><p class="small muted">Ask each reviewer for one room. Copy the link and send it with a date.</p><ul class="loglist">' +
      M.rooms.filter(function (r) { return r.tabs.length > 1 || r.tabs[0].id; }).map(function (r) {
        var u = base + '?room=' + r.f.replace('.html', '');
        return '<li><span>' + esc(r.n) + ' <span class="small muted">(' + r.tabs.length + ' sections)</span></span><button type="button" class="small" data-rvlink="' + esc(u) + '">Copy the link</button></li>';
      }).join('') + '</ul>' +
      '<h3 style="margin-top:22px">Put reviews side by side</h3><p class="small muted">Choose the data files reviewers sent you. They are read on this device and go nowhere.</p>' +
      '<input type="file" id="rvFiles" accept=".json,application/json" multiple aria-label="Choose reviewers\' data files"><p class="small" role="status" id="rvEdMsg" style="min-height:1.3em"></p><div id="rvMerge"></div>';
    ed.addEventListener('click', function (e) { var b = e.target.closest('[data-rvlink]'); if (b) D.copy(b.getAttribute('data-rvlink')); });
    var MB = [];
    var readOne = function (f) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { try { res(JSON.parse(String(r.result))); } catch (e) { res(null); } }; r.onerror = function () { res(null); }; r.readAsText(f); }); };
    document.getElementById('rvFiles').addEventListener('change', function (e) {
      Promise.all([].map.call(e.target.files || [], readOne)).then(function (L) {
        var ok = L.filter(function (o) { return o && o.app === 'dww-review' && o.verdicts && (o.edition || '') === (M.edition || ''); }), bad = L.length - ok.length;
        /* One opinion for each reviewer (0.33): an exact copy is counted once, and of two files from the same person the later one stands.
           A verdict counts for the text as it stands now only if the file was made on this version, or it records that the section read
           is the section here. "Outside my area" is a reviewer declining: it never counts as a section looked at. */
        var sig = function (o) { return JSON.stringify([o.who || {}, o.verdicts, o.comments || {}, o.answers || {}, o.version || '']); };
        var idOf = function (o, i) { var w = o.who || {}, n = (w.name || '').trim().toLowerCase(); return n ? n + '|' + (w.college || '').trim().toLowerCase() : 'anon' + i; };
        var copies = 0, earlier = 0, sigs = {}, byWho = {}, order = [];
        ok.forEach(function (o, i) {
          var s = sig(o); if (sigs[s]) { copies++; return; } sigs[s] = 1;
          var id = idOf(o, i), p = byWho[id];
          if (!p) { byWho[id] = o; order.push(id); return; }
          earlier++; if (String(o.saved || '') >= String(p.saved || '')) byWho[id] = o;
        });
        var good = order.map(function (k) { return byWho[k]; });
        var SH = (window.DWW_SH || {}).h || {}, here = M.version || '';
        var cur = function (o, x) { var k = x.t.k, f = SH[x.r.f + (x.t.id ? '#' + x.t.id : '')]; if (o.read && o.read[k] && f) return o.read[k] === f[0]; return (o.version || '') === here; };
        var SUB = { ok: 1, change: 1, hold: 1 };
        var oldv = good.filter(function (o) { return (o.version || '') !== here; }).length;
        var names = good.map(function (o, i) { return (((o.who || {}).name || '').trim() || 'Reviewer ' + (i + 1)) + ((o.version || '') !== here ? ' (on version ' + (o.version || 'not given') + ')' : ''); });
        var A = all();
        var seen = A.filter(function (x) { return good.some(function (o) { return SUB[o.verdicts[x.t.k]] && cur(o, x); }); });
        var stale = A.filter(function (x) { return seen.indexOf(x) < 0 && good.some(function (o) { return SUB[o.verdicts[x.t.k]] && !cur(o, x); }); });
        var declined = A.filter(function (x) { return seen.indexOf(x) < 0 && good.some(function (o) { return o.verdicts[x.t.k] === 'skip'; }); });
        var none = A.filter(function (x) { return seen.indexOf(x) < 0; }), none1 = none.filter(function (x) { return x.t.t1; });
        var notes = [];
        if (copies) notes.push(copies + (copies === 1 ? ' file was a copy of another and was counted once' : ' files were copies of others and were counted once'));
        if (earlier) notes.push(earlier + (earlier === 1 ? ' earlier file from the same reviewer was set aside' : ' earlier files from the same reviewers were set aside') + ' for the later one');
        if (oldv) notes.push(oldv + (oldv === 1 ? ' review was' : ' reviews were') + ' made on another version: ' + (oldv === 1 ? 'its' : 'their') + ' verdicts count only where the section is known to read the same now');
        if (bad) notes.push(bad + (bad === 1 ? ' file was' : ' files were') + ' not a review of this edition and ' + (bad === 1 ? 'was' : 'were') + ' left out');
        document.getElementById('rvEdMsg').textContent = good.length + (good.length === 1 ? ' review read' : ' reviews read') + (notes.length ? '. ' + notes.join('. ') : '') + '.';
        MB = [{ h: 1, t: 'Reviews side by side: ' + (M.edition || '') + ', version ' + here }, { kv: ['Reviewers', names.join('; ') || 'None'] }, { kv: ['Sections reviewed as they read now', seen.length + ' of ' + A.length] },
          { kv: ['Declined as outside the reviewer\'s area, to reassign', String(declined.length)] }, { kv: ['Reviewed in an earlier text, to read again', String(stale.length)] }, { kv: ['First in the queue and still waiting for a first review', String(none1.length)] }];
        if (notes.length) MB.push({ p: notes.join('. ') + '.' });
        var h = '<p><b>' + seen.length + ' of ' + A.length + '</b> sections ' + (seen.length === 1 ? 'has been reviewed as it reads now' : 'have been reviewed as they read now') + '. <b>' + none1.length + '</b> ' + (none1.length === 1 ? 'section that is first in the queue is' : 'sections that are first in the queue are') + ' still waiting for a first review.' +
          (declined.length ? ' <b>' + declined.length + '</b> ' + (declined.length === 1 ? 'was' : 'were') + ' declined as outside the reviewer\'s area and ' + (declined.length === 1 ? 'needs' : 'need') + ' another reviewer.' : '') +
          (stale.length ? ' <b>' + stale.length + '</b> ' + (stale.length === 1 ? 'was' : 'were') + ' reviewed in an earlier text and ' + (stale.length === 1 ? 'needs' : 'need') + ' reading again.' : '') + '</p>';
        ['hold', 'change', 'ok'].forEach(function (v) {
          var rows = A.filter(function (x) { return good.some(function (o) { return o.verdicts[x.t.k] === v && cur(o, x); }); }); if (!rows.length) return;
          h += '<h4>' + esc(VL[v]) + ' (' + rows.length + ')</h4><ul>'; MB.push({ h: 2, t: VL[v] });
          rows.forEach(function (x) {
            var who = [], cm = [];
            good.forEach(function (o, i) { if (o.verdicts[x.t.k] === v && cur(o, x)) { who.push(names[i]); var c = ((o.comments || {})[x.t.k] || '').trim(); if (c && (v === 'hold' || v === 'change')) cm.push(names[i] + ': ' + c); } });
            h += '<li><b>' + esc(x.r.n + ': ' + x.t.t) + '</b> <span class="small muted">' + esc(who.join(', ')) + '</span>' + cm.map(function (n) { return '<br>' + esc(n); }).join('') + '</li>';
            MB.push({ li: x.r.n + ': ' + x.t.t + ' (' + who.join(', ') + ')' }); cm.forEach(function (n) { MB.push({ p: n }); });
          });
          h += '</ul>';
        });
        var plain = function (title, L, by) {
          if (!L.length) return;
          h += '<h4>' + esc(title) + ' (' + L.length + ')</h4><ul>'; MB.push({ h: 2, t: title });
          L.forEach(function (x) { var w = by ? by(x) : ''; h += '<li>' + esc(x.r.n + ': ' + x.t.t) + (w ? ' <span class="small muted">' + esc(w) + '</span>' : '') + '</li>'; MB.push({ li: x.r.n + ': ' + x.t.t + (w ? ' (' + w + ')' : '') }); });
          h += '</ul>';
        };
        plain('Reviewed in an earlier text: read again', stale, function (x) { var w = []; good.forEach(function (o, i) { if (SUB[o.verdicts[x.t.k]] && !cur(o, x)) w.push(names[i] + ': ' + VL[o.verdicts[x.t.k]].toLowerCase()); }); return w.join('; '); });
        plain('Declined as outside the reviewer\'s area: needs another reviewer', declined, function (x) { var w = []; good.forEach(function (o, i) { if (o.verdicts[x.t.k] === 'skip') w.push(names[i]); }); return w.join(', '); });
        plain('First in the queue, still waiting for a first review', none1);
        good.forEach(function (o, i) { QS.forEach(function (q, j) { var a = ((o.answers || {})[j] || '').trim(); if (a) { if (!MB.q) { MB.push({ h: 2, t: 'Answers to the questions' }); MB.q = 1; } MB.push({ kv: [names[i] + ', question ' + (j + 1), a] }); } }); });
        document.getElementById('rvMerge').innerHTML = good.length ? h + '<div class="row"><button type="button" class="primary" id="rvMergeWord">Download this as a Word file</button></div>' : '';
        var mw = document.getElementById('rvMergeWord'); if (mw) mw.addEventListener('click', function () { D.saveFile('Reviews side by side.docx', D.docx(MB)); });
      });
    });
  }
  $('rvClear').addEventListener('click', function () {
    D.confirmBox('Clear this review?', 'Every verdict, comment and answer on this page will be removed from this device.', 'Clear').then(function (ok) {
      if (!ok) return; D.store.set(KEY, null); location.reload();
    });
  });
})();
