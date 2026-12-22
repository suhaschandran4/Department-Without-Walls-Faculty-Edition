/* Department Without Walls: Faculty Edition, added in 0.9.
   The duty roster check and the question of the day. Both work on what is typed into the page and keep nothing. */
(function () {
  var D = window.DWW; if (!D) return;
  var esc = D.esc, $ = function (id) { return document.getElementById(id); };

  /* ====================== duty roster check ====================== */
  var box = $('dutyRows');
  if (box) {
    var YEARS = ['First year', 'Second year', 'Third year', 'Senior resident'];
    var rowHTML = function (v) {
      v = v || {};
      var n = box.children.length + 1, num = function (k, l, max) { return '<label>' + l + '<input type="number" inputmode="numeric" min="0" max="' + max + '" data-k="' + k + '" value="' + esc(v[k] === undefined ? '' : v[k]) + '"></label>'; };
      return '<div class="dutyrow"><label>Resident (initials or a code)<input type="text" maxlength="6" data-k="who" autocomplete="off" value="' + esc(v.who || '') + '" aria-label="Resident ' + n + ', initials or a code"></label>' +
        '<label>Year<select data-k="yr">' + YEARS.map(function (y) { return '<option' + (v.yr === y ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></label>' +
        num('nights', 'Night duties', 31) + num('wk', 'Weekend or holiday duties', 15) + num('off', 'Weekly days off given', 6) + num('hrs', 'Busiest week, in hours (optional)', 168) +
        '<button type="button" class="small" data-dutydel="1" aria-label="Remove resident ' + n + '">Remove</button></div>';
    };
    var add = function (v) { box.insertAdjacentHTML('beforeend', rowHTML(v)); }, exOn = false, exEdited = false;
    /* 0.23: every row is read as typed. A blank stays a blank, a number that cannot be right stops the check, and a row that is left out is named. */
    var LAB = { nights: 'night duties', wk: 'weekend or holiday duties', off: 'weekly days off', hrs: 'hours in the busiest week' };
    var readAll = function () {
      return [].map.call(box.children, function (r, n) {
        var o = { row: n + 1, raw: {} }; [].forEach.call(r.querySelectorAll('[data-k]'), function (i) { var k = i.getAttribute('data-k'), v = i.value.trim(); if (k === 'who' || k === 'yr') o[k] = v; else { o.raw[k] = v; o[k] = v === '' ? null : +v; } }); return o;
      });
    };
    for (var i0 = 0; i0 < 4; i0++) add();
    $('dutyAdd').addEventListener('click', function () { add(); });
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-dutydel]'); if (b && box.children.length > 1) box.removeChild(b.closest('.dutyrow')); });
    $('dutyEx').addEventListener('click', function () {
      box.innerHTML = ''; exEdited = false;
      [['AK', 'First year', 9, 3, 2, 82], ['RS', 'First year', 5, 2, 4, 66], ['MJ', 'Second year', 5, 2, 4, 64], ['PT', 'Second year', 4, 1, 4, null], ['VN', 'Third year', 2, 1, 4, 52], ['SD', 'Third year', 2, 0, 4, null]].forEach(function (x) { add({ who: x[0], yr: x[1], nights: x[2], wk: x[3], off: x[4], hrs: x[5] === null ? undefined : x[5] }); });
      check(true);
    });
    var check = function (keep) {
      if (keep) exOn = true; else keep = exOn;   /* 0.33: the mark stays with the invented numbers until the table is cleared, whichever button is pressed */
      var out = $('dutyOut'), wRaw = $('dutyWeeks').value.trim(), weeks = +wRaw, A = readAll(), errs = [], left = [], seenWho = {};
      var days = weeks * 7, LIM = { nights: days, wk: days, off: days, hrs: 168 };
      if (!(wRaw !== '' && weeks >= 1 && weeks <= 6 && Math.floor(weeks) === weeks)) errs.push('Weeks covered must be a whole number from 1 to 6.');
      else A.forEach(function (o) {
        var any = o.who || Object.keys(o.raw).some(function (k) { return o.raw[k] !== ''; }), name = 'Row ' + o.row + (o.who ? ' (' + o.who + ')' : '');
        if (!any) return;
        Object.keys(LAB).forEach(function (k) {
          var v = o[k]; if (v === null) return;
          if (!isFinite(v) || v < 0 || Math.floor(v) !== v || v > LIM[k]) errs.push(name + ': ' + LAB[k] + ' is "' + o.raw[k] + '". It must be a whole number from 0 to ' + LIM[k] + (k === 'hrs' ? '.' : ' for ' + weeks + (weeks === 1 ? ' week.' : ' weeks.')));
        });
        if (!o.who) left.push(name + ' has no initials or code.'); else if (o.nights === null) left.push(name + ' has no number of night duties.');
        /* 0.33: counts that cannot all be true of the same days, and two rows that carry one code */
        if (o.nights !== null && o.off !== null && isFinite(o.nights) && isFinite(o.off) && o.nights + o.off > days) errs.push(name + ': ' + o.nights + ' night duties and ' + o.off + ' days off cannot both fit in ' + days + ' days. A day off here is a day with no duty at all.');
        if (o.who) { var code = o.who.toUpperCase(); if (seenWho[code]) errs.push('Rows ' + seenWho[code] + ' and ' + o.row + ' have the same code (' + o.who + '). Each resident needs a code of their own, or one person is counted twice.'); else seenWho[code] = o.row; }
      });
      var keepEx = keep ? '<p class="fict">Fictional example: ' + (exEdited ? 'invented residents, with numbers changed by hand' : 'six invented residents') + '</p>' : '';
      if (errs.length) { out.innerHTML = keepEx + '<p class="note warn"><b>Correct these first. Nothing has been worked out.</b></p><ul>' + errs.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>'; return; }
      var R = A.filter(function (o) { return o.who && o.nights !== null; });
      var leftHTML = left.length ? '<p class="note warn"><b>Left out of every number below:</b> ' + esc(left.join(' ')) + '</p>' : '';
      if (R.length < 2) { out.innerHTML = keepEx + leftHTML + '<p class="small">Enter at least two residents, each with initials and the number of night duties.</p>'; return; }
      var lines = [], flags = [], of = function (n, G) { return n === G.length ? 'all ' + n : n + ' of ' + G.length; };
      YEARS.forEach(function (y) {
        var G = R.filter(function (r) { return r.yr === y; }); if (!G.length) return;
        var nn = G.map(function (r) { return r.nights; }), ww = G.filter(function (r) { return r.wk !== null; }).map(function (r) { return r.wk; });
        var mn = Math.min.apply(null, nn), mx = Math.max.apply(null, nn), avg = nn.reduce(function (a, b) { return a + b; }, 0) / G.length;
        lines.push(y + ': ' + G.length + (G.length === 1 ? ' resident' : ' residents') + ', ' + (mn === mx ? mn + ' nights each' : mn + ' to ' + mx + ' nights') + ', ' + avg.toFixed(1) + ' on average' +
          (ww.length ? '; weekend and holiday duties entered for ' + of(ww.length, G) + (ww.length < G.length ? ' (a blank is not counted as zero)' : '') : '; no weekend or holiday duties entered') + '.');
        if (G.length > 1 && mx - mn >= 3) flags.push('Within the ' + y.toLowerCase() + ' group, night duties range from ' + mn + ' to ' + mx + ' (' + G.length + ' residents).');
        if (ww.length > 1 && Math.max.apply(null, ww) - Math.min.apply(null, ww) >= 2) flags.push('Within the ' + y.toLowerCase() + ' group, weekend and holiday duties range from ' + Math.min.apply(null, ww) + ' to ' + Math.max.apply(null, ww) + ' (' + of(ww.length, G) + ' residents with a number entered).');
      });
      var offN = R.filter(function (r) { return r.off !== null; }).length, hrsN = R.filter(function (r) { return r.hrs !== null; }).length;
      lines.push('Weekly days off were entered for ' + of(offN, R) + ' residents, and the busiest week for ' + of(hrsN, R) + '. A blank is left out, not read as zero.');
      R.forEach(function (r) {
        if (r.off !== null && r.off < weeks) flags.push(r.who + ' had ' + r.off + (r.off === 1 ? ' weekly day off' : ' weekly days off') + ' in ' + weeks + ' weeks.');
        if (r.hrs !== null && r.hrs > 74) flags.push(r.who + '\'s busiest week was ' + r.hrs + ' hours. The Task Force recommended no more than 74.');
      });
      var tot = R.reduce(function (a, r) { return a + r.nights; }, 0), first = R.filter(function (r) { return r.yr === YEARS[0]; }), ft = first.reduce(function (a, r) { return a + r.nights; }, 0);
      if (first.length && first.length < R.length && tot && ft / tot > first.length / R.length * 1.5) flags.push('First-year residents are ' + Math.round(100 * first.length / R.length) + '% of those listed and do ' + Math.round(100 * ft / tot) + '% of the nights.');
      var text = (keep ? 'FICTIONAL EXAMPLE: ' + (exEdited ? 'invented residents, with numbers changed by hand' : 'six invented residents') + '\n' : '') + 'Duty roster check, ' + weeks + ' weeks, ' + R.length + ' residents\n' + (left.length ? 'Left out: ' + left.join(' ') + '\n' : '') + lines.join('\n') + '\n' + (flags.length ? 'To look at:\n- ' + flags.join('\n- ') : 'Nothing stands out in these numbers.');
      out.innerHTML = keepEx + leftHTML + '<h3 style="margin:14px 0 6px">What the numbers show</h3><ul>' + lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' +
        (flags.length ? '<h3 style="margin:14px 0 6px">To look at</h3><ul>' + flags.map(function (f) { return '<li class="flag">' + esc(f) + '</li>'; }).join('') + '</ul>' : '<p>Nothing stands out in these numbers.</p>') +
        '<p class="small muted">The numbers cannot see leave, examinations, swaps that residents asked for, or how heavy each night was. A flag is a reason to talk, not a finding: ask before you conclude, look at the roster together with the residents, and note what you agreed. This check certifies nothing.</p>' +
        '<div class="row noprint"><button type="button" class="small" id="dutyCopy">Copy the summary</button></div>';
      $('dutyCopy').addEventListener('click', function () { D.copy(text); });
    };
    $('dutyGo').addEventListener('click', function () { check(false); });
    $('dutyClear').addEventListener('click', function () { box.innerHTML = ''; for (var i = 0; i < 4; i++) add(); $('dutyOut').innerHTML = ''; exOn = false; exEdited = false; });
    /* 0.33: a result belongs to the numbers that made it. The first change to any number withdraws it, with its Copy button. */
    var withdraw = function () { if (exOn) exEdited = true; var o = $('dutyOut'); if (o.querySelector('h3, ul')) o.innerHTML = (exOn ? '<p class="fict">Fictional example: invented residents, with numbers changed by hand</p>' : '') + '<p class="note" role="status">The numbers have changed since the last check, so its result has been taken away. Press Check the roster again.</p>'; };
    box.addEventListener('input', withdraw); box.addEventListener('change', withdraw); $('dutyWeeks').addEventListener('input', withdraw);
    box.addEventListener('click', function (e) { if (e.target.closest('[data-dutydel]')) withdraw(); }); $('dutyAdd').addEventListener('click', withdraw);
  }

  /* ====================== chairing a session: the clock ====================== */
  if ($('sessGo')) {
    $('sessGo').addEventListener('click', function () {
      var T = +$('sessT').value, n = Math.round(+$('sessN').value), oc = +$('sessO').value, d = +$('sessD').value, out = $('sessOut');
      if (!(T > 0) || !(n > 0) || oc < 0 || d < 0) { out.innerHTML = '<p class="small">Enter the length of the session and the number of speakers.</p>'; return; }
      var each = Math.floor((T - oc - d) / n * 2) / 2;
      if (each < 3) { out.innerHTML = '<p class="small">That leaves under three minutes for each speaker. Shorten the discussion, or ask the organisers for a longer session.</p>'; return; }
      var open = Math.ceil(oc / 2), close = oc - open, t = 0, L = [], mm = function (x) { var m = Math.floor(x), sec = Math.round((x - m) * 60); return m + ':' + ('0' + sec).slice(-2); };
      if (open) { L.push(mm(t) + '  Opening: the theme, the order, the rule on time'); t += open; }
      for (var i = 1; i <= n; i++) { L.push(mm(t) + '  Speaker ' + i + ' (' + each + ' minutes; signal at ' + mm(t + each - 2) + ')'); t += each; }
      if (d) { L.push(mm(t) + '  Discussion (' + d + ' minutes)'); t += d; }
      L.push(mm(t) + '  Closing: two sentences on what the session showed, and thanks'); 
      var spare = T - (open + close + each * n + d), text = 'Session plan: ' + T + ' minutes, ' + n + (n === 1 ? ' speaker' : ' speakers') + '\n' + L.join('\n') + '\nEnds at ' + mm(T - spare) + (spare > 0 ? ' (' + spare + ' minutes in hand)' : '');
      out.innerHTML = '<p><b>' + each + ' minutes for each speaker.</b></p><pre class="sessplan">' + esc(text) + '</pre><div class="row noprint"><button type="button" class="small" id="sessCopy">Copy the plan</button></div><p class="small muted">Follow the printed programme where it differs. Tell each speaker their time before the session starts.</p>';
      $('sessCopy').addEventListener('click', function () { D.copy(text); });
    });
  }

  /* ====================== question of the day ====================== */
  var qb = $('qotd'), src = $('qotdData');
  if (qb && src) {
    var Q = []; try { Q = JSON.parse(src.textContent) || []; } catch (e) { Q = []; }
    if (Q.length) {
      var day = Math.floor(D.today().getTime() / 864e5), at = day % Q.length;
      var qText = function (q) { return 'Question of the day\nTrue or false, and why?\n"' + q[0] + '"\n\nReply with your reasoning, not only the answer. The explanation comes tomorrow.'; };
      var aText = function (q) { return 'Yesterday\'s question: "' + q[0] + '"\n\nIt is a common misunderstanding. ' + q[1] + '\n\nTry this: ' + q[2]; };
      var draw = function () {
        var q = Q[at], y = Q[(at - 1 + Q.length) % Q.length];
        qb.innerHTML = '<p class="small muted" style="margin:0">Today</p><p style="font-size:18px;margin:4px 0 10px">True or false, and why? "' + esc(q[0]) + '"</p>' +
          '<div class="row"><button type="button" class="primary" id="qCopy">Copy today\'s question</button><button type="button" id="qNext">A different question</button></div>' +
          '<details style="margin-top:12px"><summary>The explanation, for tomorrow</summary><p>' + esc(q[1]) + '</p><p><b>Try this:</b> ' + esc(q[2]) + '</p><button type="button" class="small" id="qAns">Copy this explanation</button></details>' +
          '<p class="small muted" style="margin:12px 0 0">Yesterday\'s was: "' + esc(y[0]) + '" <button type="button" class="link" id="qYest">Copy its explanation</button></p>';
        $('qCopy').addEventListener('click', function () { D.copy(qText(q)); });
        $('qAns').addEventListener('click', function () { D.copy(aText(q)); });
        $('qYest').addEventListener('click', function () { D.copy(aText(y)); });
        $('qNext').addEventListener('click', function () { at = (at + 1) % Q.length; draw(); });
      };
      draw();
    }
  }
})();
