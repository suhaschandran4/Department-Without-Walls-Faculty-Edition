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
  function save() { D.store.set(KEY, S); count(); }
  function count() {
    var n = all().filter(function (x) { return S.v[x.t.k]; }).length;
    var c = $('rvCount'); if (c) c.textContent = n ? n + (n === 1 ? ' section marked' : ' sections marked') + ' so far' : 'No section marked yet';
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

  function blocks() {
    var b = [{ h: 1, t: 'Review of Department Without Walls' + (M.edition ? ': ' + M.edition : '') + ', version ' + (M.version || '') }];
    WHO.forEach(function (w) { b.push({ kv: [w[1], (S.who[w[0]] || '').trim()] }); });
    b.push({ kv: ['Date', D.fmt(D.today())] });
    b.push({ kv: ['May be named as a reviewer', S.named || 'Not answered'] });
    var A = all(), grp = function (v) { return A.filter(function (x) { return S.v[x.t.k] === v; }); };
    [['hold', 'Withhold until fixed'], ['change', 'Needs a change']].forEach(function (g) {
      var L = grp(g[0]); if (!L.length) return;
      b.push({ h: 2, t: g[1] });
      L.forEach(function (x) { b.push({ kv: [x.r.n + ': ' + x.t.t, x.r.f + (x.t.id ? '#' + x.t.id : '')] }); b.push({ p: (S.c[x.t.k] || '').trim() || 'No comment written.' }); });
    });
    [['ok', 'Sound as it stands'], ['skip', 'Outside my area']].forEach(function (g) {
      var L = grp(g[0]); if (!L.length) return;
      b.push({ h: 2, t: g[1] });
      L.forEach(function (x) { b.push({ li: x.r.n + ': ' + x.t.t }); });
    });
    b.push({ h: 2, t: 'Questions' });
    QS.forEach(function (q, i) { b.push({ kv: [(i + 1) + '. ' + q, ''] }); b.push({ p: (S.q[i] || '').trim() || 'No answer.' }); });
    b.push({ p: 'Sections not listed above were not looked at. Made with the reviewer\'s route in Department Without Walls. Kept on the reviewer\'s device until sent.' });
    return b;
  }
  function text(b) { return b.map(function (x) { return x.h ? '\n' + x.t.toUpperCase() : x.kv ? x.kv[0] + ': ' + x.kv[1] : (x.li !== undefined ? '- ' + x.li : x.p); }).join('\n').trim(); }
  function ready() {
    var n = all().filter(function (x) { return S.v[x.t.k]; }).length, q = QS.some(function (x, i) { return (S.q[i] || '').trim(); });
    if (!n && !q) { $('rvMsg').textContent = 'Mark at least one section, or answer one question, first.'; return false; }
    var miss = all().filter(function (x) { return (S.v[x.t.k] === 'change' || S.v[x.t.k] === 'hold') && !(S.c[x.t.k] || '').trim(); });
    $('rvMsg').textContent = miss.length ? 'Note: ' + miss.length + (miss.length === 1 ? ' section is' : ' sections are') + ' marked for change with no comment. A line on what to change makes the review usable.' : '';
    return true;
  }
  function fname() { var n = (S.who.name || '').replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim(); return 'Review of Department Without Walls' + (n ? ' ' + n : '') + '.docx'; }
  $('rvWord').addEventListener('click', function () { if (ready()) D.saveFile(fname(), D.docx(blocks())); });
  $('rvCopy').addEventListener('click', function () { if (ready()) D.copy(text(blocks())); });
  $('rvData').addEventListener('click', function () {
    if (!ready()) return;
    var n = (S.who.name || '').replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
    D.saveFile('Review data' + (n ? ' ' + n : '') + '.json', JSON.stringify({ app: 'dww-review', v: 1, edition: M.edition || '', version: M.version || '', saved: D.iso(D.today()), who: S.who, named: S.named || '', verdicts: S.v, comments: S.c, answers: S.q }, null, 1), 'application/json');
  });
  $('rvPrint').addEventListener('click', function () {
    if (!ready()) return;
    var out = $('rvOut');
    out.innerHTML = blocks().map(function (x) { return x.h ? '<h' + (x.h + 1) + '>' + esc(x.t) + '</h' + (x.h + 1) + '>' : x.kv ? '<p><b>' + esc(x.kv[0]) + (x.kv[1] ? ':</b> ' + esc(x.kv[1]) : '</b>') + '</p>' : (x.li !== undefined ? '<p>&bull; ' + esc(x.li) + '</p>' : '<p>' + esc(x.p).replace(/\n/g, '<br>') + '</p>'); }).join('');
    out.hidden = false;
    if (D.printOnly) D.printOnly(out); else window.print();
  });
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
        var good = L.filter(function (o) { return o && o.app === 'dww-review' && o.verdicts && (o.edition || '') === (M.edition || ''); }), bad = L.length - good.length;
        var names = good.map(function (o, i) { return ((o.who || {}).name || '').trim() || 'Reviewer ' + (i + 1); });
        var A = all(), seen = A.filter(function (x) { return good.some(function (o) { return o.verdicts[x.t.k]; }); });
        var none = A.filter(function (x) { return seen.indexOf(x) < 0; }), none1 = none.filter(function (x) { return x.t.t1; });
        document.getElementById('rvEdMsg').textContent = good.length + (good.length === 1 ? ' review read' : ' reviews read') + (bad ? '. ' + bad + (bad === 1 ? ' file was' : ' files were') + ' not a review of this edition and ' + (bad === 1 ? 'was' : 'were') + ' left out' : '') + '.';
        MB = [{ h: 1, t: 'Reviews side by side: ' + (M.edition || '') + ', version ' + (M.version || '') }, { kv: ['Reviewers', names.join('; ') || 'None'] }, { kv: ['Sections looked at', seen.length + ' of ' + A.length] }, { kv: ['First in the queue and not yet looked at', String(none1.length)] }];
        var h = '<p><b>' + seen.length + ' of ' + A.length + '</b> sections have been looked at by someone. <b>' + none1.length + '</b> sections that are first in the queue have not.</p>';
        ['hold', 'change', 'ok', 'skip'].forEach(function (v) {
          var rows = seen.filter(function (x) { return good.some(function (o) { return o.verdicts[x.t.k] === v; }); }); if (!rows.length) return;
          h += '<h4>' + esc(VL[v]) + ' (' + rows.length + ')</h4><ul>'; MB.push({ h: 2, t: VL[v] });
          rows.forEach(function (x) {
            var who = [], notes = [];
            good.forEach(function (o, i) { if (o.verdicts[x.t.k] === v) { who.push(names[i]); var c = ((o.comments || {})[x.t.k] || '').trim(); if (c && (v === 'hold' || v === 'change')) notes.push(names[i] + ': ' + c); } });
            h += '<li><b>' + esc(x.r.n + ': ' + x.t.t) + '</b> <span class="small muted">' + esc(who.join(', ')) + '</span>' + notes.map(function (n) { return '<br>' + esc(n); }).join('') + '</li>';
            MB.push({ li: x.r.n + ': ' + x.t.t + ' (' + who.join(', ') + ')' }); notes.forEach(function (n) { MB.push({ p: n }); });
          });
          h += '</ul>';
        });
        if (none1.length) { h += '<h4>First in the queue, not yet looked at (' + none1.length + ')</h4><ul>' + none1.map(function (x) { return '<li>' + esc(x.r.n + ': ' + x.t.t) + '</li>'; }).join('') + '</ul>'; MB.push({ h: 2, t: 'First in the queue, not yet looked at' }); none1.forEach(function (x) { MB.push({ li: x.r.n + ': ' + x.t.t }); }); }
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
