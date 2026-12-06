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
  var NAMED = ['Yes', 'No', 'Ask me first'];
  function $(id) { return document.getElementById(id); }
  function all() { var a = []; M.rooms.forEach(function (r) { r.tabs.forEach(function (t) { a.push({ r: r, t: t }); }); }); return a; }
  function marked(r) { return r.tabs.filter(function (t) { return S.v[t.k]; }).length; }
  function save() { D.store.set(KEY, S); count(); }
  function count() {
    var n = all().filter(function (x) { return S.v[x.t.k]; }).length;
    var c = $('rvCount'); if (c) c.textContent = n ? n + (n === 1 ? ' section marked' : ' sections marked') + ' so far' : 'No section marked yet';
    M.rooms.forEach(function (r, i) { var e = $('rvN' + i); if (e) { var m = marked(r); e.textContent = r.tabs.length + ' sections' + (m ? ', ' + m + ' marked' : ''); } });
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
    '<h3 style="margin-top:24px">The sections</h3><p>Open a room you know. For each section, choose a verdict. If it needs a change, say what. Leave the rest untouched. <b id="rvCount"></b>.</p>' +
    M.rooms.map(function (r, i) {
      return '<details class="rvroom"><summary><b>' + esc(r.n) + '</b><span id="rvN' + i + '"></span></summary>' + r.tabs.map(function (t) { return row(r, t); }).join('') + '</details>';
    }).join('') +
    '<h3 style="margin-top:26px">' + (QS.length === 1 ? 'One question' : QS.length + ' questions') + '</h3>' +
    QS.map(function (q, i) { return '<div class="field"><label for="rvQ' + i + '">' + (i + 1) + '. ' + esc(q) + '</label><textarea id="rvQ' + i + '" data-q="' + i + '" style="min-height:70px">' + esc(S.q[i] || '') + '</textarea></div>'; }).join('') +
    '<div class="field" style="max-width:420px"><label for="rvNamed">May we name you as the reviewer of sections you marked sound?</label><select id="rvNamed"><option value="">Choose</option>' +
    NAMED.map(function (o) { return '<option' + (S.named === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>' +
    '<p class="small" role="status" id="rvMsg" style="min-height:1.3em"></p>' +
    '<div class="row noprint"><button type="button" class="primary" id="rvWord">Download the review as a Word file</button><button type="button" id="rvCopy">Copy the review</button>' +
    '<button type="button" id="rvPrint">Print</button><button type="button" id="rvClear">Clear</button></div>' +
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
  $('rvPrint').addEventListener('click', function () {
    if (!ready()) return;
    var out = $('rvOut');
    out.innerHTML = blocks().map(function (x) { return x.h ? '<h' + (x.h + 1) + '>' + esc(x.t) + '</h' + (x.h + 1) + '>' : x.kv ? '<p><b>' + esc(x.kv[0]) + (x.kv[1] ? ':</b> ' + esc(x.kv[1]) : '</b>') + '</p>' : (x.li !== undefined ? '<p>&bull; ' + esc(x.li) + '</p>' : '<p>' + esc(x.p).replace(/\n/g, '<br>') + '</p>'); }).join('');
    out.hidden = false;
    if (D.printOnly) D.printOnly(out); else window.print();
  });
  $('rvClear').addEventListener('click', function () {
    D.confirmBox('Clear this review?', 'Every verdict, comment and answer on this page will be removed from this device.', 'Clear').then(function (ok) {
      if (!ok) return; D.store.set(KEY, null); location.reload();
    });
  });
})();
