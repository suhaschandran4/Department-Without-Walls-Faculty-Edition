/* Department Without Walls: Faculty Edition, added in 0.11:
   send a resident exercise as a link and a QR code, a tap timer for who is talking in a session, and two fictional teaching transcripts.
   Nothing here is stored, and nothing is sent anywhere by the toolkit. The link that is made holds only the address of an exercise. */
(function () {
  var D = window.DWW; if (!D) return;
  var esc = D.esc, $ = function (id) { return document.getElementById(id); };
  var PGB = 'https://suhaschandran4.github.io/Department-without-walls/';

  /* ====================== send an activity ====================== */
  if ($('sendBox')) {
    var ACT = window.DWW_EX || [];   /* the list is in exercises.js, which the PG Edition's front door reads too */
    var FLAT = {}; ACT.forEach(function (g) { g[1].forEach(function (a) { FLAT[a[0]] = a; }); });
    $('sendPick').innerHTML = '<option value="">Choose an exercise</option>' + ACT.map(function (g) { return '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (a) { return '<option value="' + esc(a[0]) + '">' + esc(a[1]) + '</option>'; }).join('') + '</optgroup>'; }).join('');
    var message = function (a) {
      var note = $('sendNote').value.trim().replace(/\s+/g, ' ');
      return (note ? note + '\n\n' : '') + 'Please do this before we meet: "' + a[1] + '" in Department Without Walls' + (a[3] ? ' (about ' + a[3] + ' minutes)' : '') + '.\n' + a[2] + '\n' + PGB + a[0] + '\n\nIt opens in your browser. Nothing you type there is sent to me or to anyone.';
    };
    var qrSvg = function (url) { try { var q = window.qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }).replace('<svg ', '<svg role="img" aria-label="QR code for the link" '); } catch (e) { return ''; } };
    var drawSend = function () {
      var a = FLAT[$('sendPick').value], out = $('sendOut');
      if (!a) { out.innerHTML = ''; return; }
      var url = PGB + a[0], svg = qrSvg(url);
      out.innerHTML = '<div class="qrbox">' + (svg || '<p class="muted">The QR code could not be drawn on this device. The link still works.</p>') +
        '<div class="qrl"><p><b>' + esc(a[1]) + '</b>' + (a[3] ? ' <span class="small muted">about ' + a[3] + ' minutes</span>' : '') + '<br>' + esc(a[2]) + '</p><p class="small" id="sendUrl">' + esc(url) + '</p>' +
        '<div class="row"><button type="button" class="primary" id="sendMsg">Copy a message for the group</button><button type="button" id="sendLink">Copy the link</button><button type="button" id="sendShare"' + (navigator.share ? '' : ' hidden') + '>Share</button><button type="button" id="sendPrint">Print the code</button><button type="button" id="sendAdd">Add to a set</button></div>' +
        '<p class="small muted" style="margin-bottom:0">The link holds the address of the exercise and nothing else: no name, no date, nothing about you or the resident.</p></div></div>';
    };
    $('sendPick').addEventListener('change', drawSend);

    /* a set: two to five exercises behind one link, shown in order on the PG Edition's front door */
    var SET = [], setEl = document.createElement('div'); setEl.id = 'sendSet'; setEl.setAttribute('aria-live', 'polite'); $('sendBox').appendChild(setEl);
    var hasId = function () { return /\b(\d{6,}|uhid|mrn|ip no|op no|cr no|mrd|aadhaar)\b/i.test($('sendNote').value); };
    var setUrl = function () { return PGB + 'start.html?set=' + SET.map(function (p) { return window.DWW_EXID(p); }).join(','); };
    var setMsg = function () {
      var note = $('sendNote').value.trim().replace(/\s+/g, ' '), mins = SET.reduce(function (n, p) { return n + (FLAT[p][3] || 0); }, 0);
      return (note ? note + '\n\n' : '') + 'Please do these before we meet, in this order (about ' + mins + ' minutes in all):\n' + SET.map(function (p, i) { return (i + 1) + '. ' + FLAT[p][1]; }).join('\n') + '\n' + setUrl() + '\n\nIt opens in your browser. Nothing you type there is sent to me or to anyone.';
    };
    var drawSet = function () {
      if (!SET.length) { setEl.innerHTML = ''; return; }
      var h = '<h4 style="margin:18px 0 4px">A set</h4><ol class="setlist">' + SET.map(function (p, i) { return '<li><span>' + (i + 1) + '. ' + esc(FLAT[p][1]) + '</span><button type="button" class="small" data-setdel="' + i + '" aria-label="Remove ' + esc(FLAT[p][1]) + ' from the set">Remove</button></li>'; }).join('') + '</ol>';
      if (SET.length < 2) h += '<p class="small muted">Add one more exercise to make a set. A set holds up to five.</p>';
      else h += '<div class="qrbox">' + (qrSvg(setUrl()) || '') + '<div class="qrl"><p class="small" id="setUrl">' + esc(setUrl()) + '</p><div class="row"><button type="button" class="primary" id="setMsg">Copy a message for the group</button><button type="button" id="setLink">Copy the link</button></div>' +
        '<p class="small muted" style="margin-bottom:0">Residents see the set on the front door of the PG Edition, in this order. The link holds the short names of the exercises and nothing else.</p></div></div>';
      setEl.innerHTML = h;
    };
    setEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-setdel')) { SET.splice(+b.getAttribute('data-setdel'), 1); drawSet(); return; }
      if (b.id === 'setLink') D.copy(setUrl());
      if (b.id === 'setMsg') { if (hasId()) { D.toast('Your line looks as if it holds an ID number. Remove it first.'); return; } D.copy(setMsg()); }
    });
    $('sendOut').addEventListener('click', function (e) {
      var b = e.target.closest('button'), a = FLAT[$('sendPick').value]; if (!b || !a) return;
      if (b.id === 'sendLink') D.copy(PGB + a[0]);
      if (b.id === 'sendAdd') {
        if (a[0] === 'start.html') { D.toast('The front door cannot go into a set. Choose an exercise.'); return; }
        if (SET.indexOf(a[0]) >= 0) { D.toast('That one is already in the set'); return; }
        if (SET.length >= 5) { D.toast('A set holds up to five. Remove one first.'); return; }
        SET.push(a[0]); drawSet(); return;
      }
      if (b.id === 'sendMsg') {
        if (/\b(\d{6,}|uhid|mrn|ip no|op no|cr no|mrd|aadhaar)\b/i.test($('sendNote').value)) { D.toast('Your line looks as if it holds an ID number. Remove it first.'); return; }
        D.copy(message(a));
      }
      if (b.id === 'sendShare' && navigator.share) navigator.share({ text: message(a) }).catch(function () {});
      if (b.id === 'sendPrint') {
        var w = window.open('', '_blank'); if (!w) { D.toast('Allow pop-ups to print the code'); return; }
        var svg = ($('sendOut').querySelector('svg') || {}).outerHTML || '';
        w.document.write('<!DOCTYPE html><title>' + esc(a[1]) + '</title><body style="font-family:Arial,sans-serif;text-align:center;padding:30px"><h1 style="font-size:26px">' + esc(a[1]) + '</h1><p style="font-size:16px">' + esc(a[2]) + '</p><div style="width:320px;margin:20px auto">' + svg + '</div><p style="font-size:14px;overflow-wrap:anywhere">' + esc(PGB + a[0]) + '</p><p style="font-size:13px;color:#444">Department Without Walls</p></body>');
        w.document.close(); w.focus(); w.print();
      }
    });
    window.DWWF_SEND = ACT;
  }

  /* ====================== who is talking ====================== */
  if ($('talkBox')) {
    var WHO = { t: 'The teacher', r: 'A resident', q: 'Quiet, or thinking' }, segs = [], cur = null, t0 = 0, timer = null;
    var now = function () { return Date.now(); };
    var mmss = function (ms) { var s = Math.round(ms / 1000), m = Math.floor(s / 60); s = s % 60; return m + ':' + (s < 10 ? '0' : '') + s; };
    var totals = function (end) {
      var T = { t: 0, r: 0, q: 0 }, turns = 0, longest = 0, all = segs.slice();
      if (cur) all.push({ w: cur.w, a: cur.a, b: end });
      all.forEach(function (s, i) { var d = s.b - s.a; T[s.w] += d; if (s.w === 'r') turns++; if (s.w === 't' && d > longest) longest = d; });
      return { T: T, turns: turns, longest: longest, total: T.t + T.r + T.q };
    };
    var bar = function (x) {
      if (!x.total) return '';
      var pc = function (k) { return Math.round(100 * x.T[k] / x.total); };
      return '<div class="talkbar" role="img" aria-label="Teacher ' + pc('t') + ' percent, residents ' + pc('r') + ' percent, quiet ' + pc('q') + ' percent"><i class="t1" style="width:' + (100 * x.T.t / x.total) + '%"></i><i class="t2" style="width:' + (100 * x.T.r / x.total) + '%"></i><i class="t3" style="width:' + (100 * x.T.q / x.total) + '%"></i></div>';
    };
    var live = function () {
      var x = totals(now());
      $('talkLive').innerHTML = cur ? '<p class="small" style="margin:0">Running: ' + mmss(x.total) + '. Now: ' + esc(WHO[cur.w]) + '.</p>' + bar(x) : '';
    };
    var press = function (w) {
      var t = now();
      if (cur && cur.w === w) return;
      if (cur) segs.push({ w: cur.w, a: cur.a, b: t }); else { segs = []; t0 = t; $('talkOut').innerHTML = ''; }
      cur = { w: w, a: t };
      [].forEach.call(document.querySelectorAll('[data-talk]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-talk') === w ? 'true' : 'false'); });
      $('talkStop').disabled = false;
      if (!timer) timer = setInterval(live, 1000);
      live();
    };
    var summary = function (x) {
      var pc = function (k) { return x.total ? Math.round(100 * x.T[k] / x.total) : 0; };
      return ['Who was talking, over ' + mmss(x.total) + ' of one session',
        'The teacher: ' + pc('t') + '% (' + mmss(x.T.t) + ')', 'Residents: ' + pc('r') + '% (' + mmss(x.T.r) + '), in ' + x.turns + (x.turns === 1 ? ' turn' : ' turns'),
        'Quiet or thinking: ' + pc('q') + '% (' + mmss(x.T.q) + ')', 'Longest stretch of the teacher talking: ' + mmss(x.longest)];
    };
    $('talkBox').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-talk')) { press(b.getAttribute('data-talk')); return; }
      if (b.id === 'talkStop' && cur) {
        var t = now(); segs.push({ w: cur.w, a: cur.a, b: t }); cur = null; clearInterval(timer); timer = null;
        var x = totals(t), L = summary(x);
        [].forEach.call(document.querySelectorAll('[data-talk]'), function (y) { y.setAttribute('aria-pressed', 'false'); });
        $('talkStop').disabled = true; $('talkLive').innerHTML = '';
        var say = x.total < 60000 ? 'Under a minute was timed. Time a whole session for a picture worth having.' :
          (x.T.t / x.total > 0.7 ? 'The teacher spoke for more than two thirds of the time. Is that what this session was for?' :
            (x.turns < 3 ? 'Residents spoke, but in very few turns. Who did not speak at all?' : 'Look at the quiet time as well: thinking needs it.'));
        $('talkOut').innerHTML = '<div class="panel" id="talkSum"><h4 style="margin-top:0">' + esc(L[0]) + '</h4>' + bar(x) + '<ul>' + L.slice(1).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><p style="margin-bottom:0">' + esc(say) + '</p></div><div class="row"><button type="button" id="talkCopy">Copy the summary</button><button type="button" id="talkAgain">Start again</button></div>';
        $('talkOut').setAttribute('data-sum', L.join('\n'));
        return;
      }
      if (b.id === 'talkCopy') D.copy($('talkOut').getAttribute('data-sum') || '');
      if (b.id === 'talkAgain') { segs = []; cur = null; $('talkOut').innerHTML = ''; $('talkLive').innerHTML = ''; }
    });
  }

  /* ====================== two teaching transcripts ====================== */
  if ($('tsBox')) {
    var TS = [
      { t: 'The round at bed four, as it often goes', lines: [
          ['T', 'Bed four. Present.'],
          ['R1', 'A 24-year-old man, brought by his brother. For three weeks he has been talking to himself, not sleeping, and saying that the neighbours are sending signals through the walls.'],
          ['T', 'Stop. That is psychosis. Diagnosis?'],
          ['R1', 'Schizophrenia?'],
          ['T', 'In three weeks? Can you diagnose schizophrenia in three weeks? No. Duration. Nobody reads the criteria any more. This is an acute and transient psychotic disorder unless there is a substance behind it. Did you ask about cannabis?'],
          ['R1', 'I... no, sir.'],
          ['T', 'Always ask. Cannabis, alcohol, all of it. And family history. And the mental state: was there thought broadcast? First-rank symptoms. People still mix them up. Thought insertion, withdrawal, broadcast, voices arguing, voices commenting, passivity, delusional perception. Write them down. In my time we were asked the whole list on the first day. Now, the differential in any first episode is substance, organic, mood, then the primary psychoses. Bloods, a urine screen, and think about a scan. Then start an antipsychotic, low dose, go slowly. Clear?'],
          ['R1', 'Yes, sir.'],
          ['T', 'Any questions? No? Good. Bed five.']],
        ask: 'What did the first-year resident learn in these two minutes? What did the teacher learn about the resident?',
        notes: ['Every question could be answered in one word, and the teacher answered most of them himself.', 'The resident was stopped after one sentence. Nobody found out what else he knew, or what worried him about the patient.', 'The content was correct, and there was a great deal of it. Very little will be remembered, because the resident did none of the thinking.',
                '"Nobody reads the criteria any more" taught the residents standing behind something too: that a wrong answer costs you.', '"Any questions? No? Good." asks for silence and gets it.', 'The second-year resident on the round was never used.'] },
      { t: 'The same patient, another way', lines: [
          ['T', 'Bed four. Before you present: what is the one thing you are least sure about with him?'],
          ['R1', 'Whether it is schizophrenia. He has voices and he thinks the neighbours send signals, but it has only been three weeks.'],
          ['T', 'Good. Hold that. Give me the story in three sentences.'],
          ['R1', 'A 24-year-old man with three weeks of talking to himself, poor sleep and a belief that neighbours send signals through the walls. No earlier illness that his brother knows of. I have not yet asked about substances.'],
          ['T', 'You said three weeks makes you unsure. Why does the time matter?'],
          ['R1', 'Because... the diagnosis needs the symptoms to last longer?'],
          ['T', 'Yes. So what would you call it today?'],
          ['R1', 'An acute psychotic disorder. And see what happens.'],
          ['T', 'Right. Anything to add from the second year?'],
          ['R2', 'I would want to know about cannabis, and whether his mood changed first. And whether he is eating.'],
          ['T', 'Three good questions. Which of them changes what we do today?'],
          ['R2', 'Eating. And cannabis, for what we tell the family.'],
          ['T', 'I agree. One point from me: in a first episode we look for a cause outside psychiatry before we settle on one inside it. By tomorrow, ask him and his brother about substances, and tell me what you found and whether it changes your mind.'],
          ['R1', 'Yes. Should I read about first-rank symptoms?'],
          ['T', 'Read them tonight, then tell me tomorrow which ones he has.']],
        ask: 'This took about the same time. What did the teacher do differently, in order?',
        notes: ['The first question asked for the resident\'s uncertainty, so the teaching began where the resident was.', 'The teacher asked "why", waited, and let a half-right answer stand long enough to be finished.', 'The second-year resident was brought in, and then asked to choose between her own three points.', 'There was one teaching point, stated once.',
                'The round ended with a task and a time to report back, so tomorrow\'s teaching is already planned.', 'Less was said about psychopathology. The resident will read it tonight, for a patient he knows.'] }
    ];
    var share = function (L) { var t = 0, r = 0; L.forEach(function (l) { var n = l[1].split(/\s+/).length; if (l[0] === 'T') t += n; else r += n; }); return Math.round(100 * t / (t + r)); };
    var NAME = { T: 'Teacher', R1: 'First year', R2: 'Second year' };
    $('tsBox').innerHTML = TS.map(function (s, i) {
      return '<div class="panel" style="margin-bottom:16px"><h4 style="margin-top:0">' + (i + 1) + '. ' + esc(s.t) + '</h4><p class="fict">Fictional. No real teacher, resident or patient is described.</p><div class="tscript">' + s.lines.map(function (l) { return '<p><b>' + NAME[l[0]] + '</b> ' + esc(l[1]) + '</p>'; }).join('') + '</div>' +
        '<div class="field"><label for="tsa' + i + '">' + esc(s.ask) + '</label><textarea id="tsa' + i + '" rows="3"></textarea></div><div class="row"><button type="button" data-ts="' + i + '">Show a commentary</button><span class="small muted" role="status" id="tsm' + i + '"></span></div><div id="tso' + i + '"></div></div>';
    }).join('');
    $('tsBox').addEventListener('click', function (e) {
      var b = e.target.closest('[data-ts]'); if (!b) return; var i = +b.getAttribute('data-ts'), s = TS[i];
      if ($('tsa' + i).value.trim().split(/\s+/).filter(Boolean).length < 6) { $('tsm' + i).textContent = 'Write a line of your own first.'; return; }
      $('tsm' + i).textContent = '';
      var pc = share(s.lines), qs = s.lines.filter(function (l) { return l[0] === 'T' && /\?/.test(l[1]); }).length;
      $('tso' + i).innerHTML = '<div class="note" style="margin-top:10px"><p><b>Counted from the transcript:</b> the teacher spoke ' + pc + '% of the words, and asked a question in ' + qs + ' of ' + s.lines.filter(function (l) { return l[0] === 'T'; }).length + ' turns.</p><p><b>A draft commentary, not a verdict.</b></p><ul style="margin-bottom:0">' + s.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div>';
    });
  }
})();
