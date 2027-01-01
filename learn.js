/* Learning that responds to the resident: why a question was missed, support and challenge views,
   start again, rehearsals before a first, and private early signals. Everything is worked out on the device. */
(function () {
  var D = window.DWW; if (!D) return;
  var esc = D.esc, L = D.learn = {};
  var get = function (k, d) { var v = D.store.get(k, null); return v === null || v === undefined ? d : v; };
  function clin() { return window.DWW_CLIN || null; }

  /* ====================== why did I miss it? ====================== */
  L.WHY = [
    ['new', 'I never learnt this'],
    ['forgot', 'I read it, but forgot'],
    ['apply', 'I know it, but could not use it on a patient'],
    ['mix', 'I mix it up with something similar'],
    ['say', 'I knew it, but could not say it'],
    ['frame', 'I cannot organise it'],
    ['load', 'I am too stretched to learn just now']
  ];
  var WHYN = {}; L.WHY.forEach(function (w) { WHYN[w[0]] = w[1]; });
  L.whyHTML = function (c) {
    c = c || {};
    return '<div class="whybox" data-wt="' + esc(c.t || '') + '" data-wkit="' + esc(c.kit || '') + '" data-wph="' + (c.ph === undefined || c.ph === null ? '' : c.ph) + '" data-wrc="' + esc(c.rc || '') + '" data-wsrc="' + esc(c.src || '') + '">' +
      '<p style="margin:0 0 8px"><b>Why did you miss it?</b> <span class="small muted">Optional. One tap, and the next step changes.</span>' + (c.t ? '<span class="small muted" style="display:block">' + esc(c.t) + '</span>' : '') + '</p>' +
      '<div class="chips">' + L.WHY.map(function (w) { return '<button type="button" data-why="' + w[0] + '">' + esc(w[1]) + '</button>'; }).join('') + '</div></div>';
  };
  L.route = function (why, c) {
    var kit = c.kit ? 'academics.html#' + c.kit : '';
    var a = function (h, t) { return '<a href="' + h + '">' + esc(t) + '</a>'; };
    if (why === 'new') return 'Then start at the beginning, and do not test yourself yet. ' + (kit ? a(kit, 'Open the kit') + ' and choose Support me.' : 'Find its kit with Search, and choose Support me.');
    if (why === 'forgot') return 'This is a memory problem, and reading it again will not fix it. Test yourself instead: the question comes back soon, and ' + a('academics.html#reading', 'How to study') + ' shows the method.';
    if (why === 'apply') return 'You need a patient more than a page. ' + a('cases.html#reasoning' + (c.rc ? ':' + c.rc : ''), 'Work through a reasoning case') + ', or ' + a('cases.html#record', 'write up the next patient') + ' you see with this.';
    if (why === 'mix') return 'Put the two side by side. ' + a('cases.html#phenomenology' + (c.ph !== '' && c.ph !== undefined && c.ph !== null ? ':' + c.ph : ''), 'Open the phenomenology lab') + ' and test yourself on the pair.';
    if (why === 'say') return 'Knowing and saying are different skills. Say the answer aloud against ' + a('cases.html#timer', 'the timer') + ', or to one colleague in a ' + a('academics.html#circles', 'Batch Circle') + '.';
    if (why === 'frame') return 'Build the frame before the facts. ' + a('atlas.html#writing', 'The answer skeletons') + ' give the headings; fill them from memory, then check.';
    return 'Then today is not the day for this, and that is a fair answer. ' + a('planner.html#catchup', 'Make a lighter plan') + ' or ' + a('seen.html#restart', 'plan a focused week') + '. If it has felt like this for weeks, tell your mentor. If you are having thoughts of suicide, call Tele MANAS on <a href="tel:14416">14416</a> today, free at any hour; if you might act on them, call <a href="tel:112">112</a> or go to the nearest emergency department now.';
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-why]'); if (!b) return;
    var box = b.closest('.whybox'); if (!box) return;
    var c = { t: box.getAttribute('data-wt'), kit: box.getAttribute('data-wkit'), ph: box.getAttribute('data-wph'), rc: box.getAttribute('data-wrc'), src: box.getAttribute('data-wsrc') };
    var why = b.getAttribute('data-why');
    var log = get('whyLog', []); log.push({ d: D.iso(D.today()), w: why, t: c.t, s: c.src }); if (log.length > 400) log = log.slice(-400); D.store.set('whyLog', log);
    box.innerHTML = '<p style="margin:0"><b>' + esc(WHYN[why]) + '.</b> ' + L.route(why, c) + '</p>';
  });
  L.whyTop = function (days) {
    var from = D.addDays(D.today(), -(days || 30)), n = {}, tot = 0;
    get('whyLog', []).forEach(function (x) { var d = D.parseD(x.d); if (d && d >= from) { n[x.w] = (n[x.w] || 0) + 1; tot++; } });
    var best = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; })[0];
    return best ? { w: best, label: WHYN[best], n: n[best], total: tot } : null;
  };
  var WHYTIP = {
    new: 'Give new topics a first reading in Support view before you test yourself on them.',
    forgot: 'Read less and recall more: close the book and answer aloud, and let the spaced cards do the rest.',
    apply: 'Tie each topic to a patient. Use Seen today, a reasoning case or a full case write-up each week.',
    mix: 'Learn look-alikes in pairs. The phenomenology lab is built for this.',
    say: 'Practise aloud. Two minutes on the timer, or one question a week in your Batch Circle.',
    frame: 'Before the facts, write the headings. Use the answer skeletons, then a formulation.',
    load: 'The problem may be the load, not the learning. Make a lighter plan and talk to your mentor.'
  };
  L.whyTip = function (w) { return WHYTIP[w] || ''; };

  /* ====================== support me, core, challenge me ====================== */
  L.LEVELS = [['s', 'Support me'], ['c', 'Core'], ['x', 'Challenge me']];
  L.level = function (id) { return get('level', {})[id] || 'c'; };
  L.setLevel = function (id, v) { var s = get('level', {}); if (v === 'c') delete s[id]; else s[id] = v; D.store.set('level', s); };
  L.levelBar = function (id) {
    var cur = L.level(id);
    return '<div class="chips lvl" role="group" aria-label="How hard should this be?">' + L.LEVELS.map(function (l) { return '<button type="button" data-lvl="' + l[0] + '" data-id="' + esc(id) + '" aria-pressed="' + (cur === l[0]) + '">' + l[1] + '</button>'; }).join('') + '</div><span class="small muted" style="flex-basis:100%">Your choice for today. Only you see it, and it is not a grade.</span>';
  };
  /* what the toolkit already holds for a kit: answer cards, look-alike pairs and a reasoning case */
  L.forKit = function (id) {
    var C = clin(), out = { cards: [], pairs: [], rc: '' }; if (!C) return out;
    var ci = [], pi = [], own = (C.KIT || {})[id];
    if (own) { (own.v || []).forEach(function (i) { ci.push(i); }); (own.p || []).forEach(function (i) { pi.push(i); }); }
    /* prefer the presentations for which this kit is the main one, so that the questions fit the kit */
    var prim = C.ENC.filter(function (e) { return e.kits[0] === id || e.cs === id; });
    var use = prim.length ? prim : C.ENC.filter(function (e) { return e.kits.indexOf(id) >= 0; });
    use.forEach(function (e) {
      e.viva.forEach(function (i) { if (ci.indexOf(i) < 0) ci.push(i); });
      e.ph.forEach(function (i) { if (pi.indexOf(i) < 0) pi.push(i); });
      if (e.rc && !out.rc) out.rc = e.rc;
    });
    out.cards = ci.map(function (i) { return C.VIVA[i]; }).filter(Boolean);
    out.pairs = pi.map(function (i) { return [i, C.PH[i]]; }).filter(function (x) { return x[1]; });
    return out;
  };
  /* o: { t, kits: [kit], cards: [[cat, q, a]], pairs: [[i, pair]], clinical } */
  L.support = function (o) {
    var h = '', k = o.kits[0];
    if (o.pairs.length) { var p = o.pairs[0][1]; h += '<h4>1. Start with the words</h4><p style="margin:0 0 6px"><b>' + esc(p.a) + '.</b> ' + esc(p.da) + '</p><p style="margin:0"><b>' + esc(p.b) + '.</b> ' + esc(p.db) + '</p>'; }
    else if (k) h += '<h4>1. What you need to be able to do</h4><ul class="tell">' + k.o.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p class="small muted" style="margin:6px 0 0">Take the first one only, today.</p>';
    else h += '<h4>1. Name it</h4><p style="margin:0">Write the one word or phrase you did not understand. Look up that, and only that, first.</p>';
    h += '<h4>2. One question at a time</h4>';
    if (o.cards.length) h += '<p class="small muted" style="margin:0 0 8px">Open one. Read the key points aloud. Close it and say them again. Then the next.</p>' + o.cards.slice(0, 3).map(function (v) { return '<details class="vq"><summary>' + esc(v[1]) + '</summary>' + D.kp(v[2], true) + '</details>'; }).join('');
    else if (k) h += '<p style="margin:0">' + esc(k.v[0]) + '</p><p class="small muted" style="margin:6px 0 0">Find the answer in the reading below before you try the others.</p>';
    else h += '<p class="muted" style="margin:0">No question is matched to this topic yet.</p>';
    h += '<h4>3. Read this first, and stop there</h4>';
    if (k) h += '<p style="margin:0">' + esc(String(k.r).split(';')[0].trim()) + '. <a href="academics.html#' + k.id + '">Open the kit</a></p>';
    else h += '<p style="margin:0">The chapter on this topic in your main textbook. One chapter, once.</p>';
    h += '<h4>4. Ask for one thing</h4><p style="margin:0">Ask a senior resident to watch you do one small part of this with a patient, and to tell you one thing to change.</p>' +
      '<p class="small" style="margin:10px 0 0">Still not clear? <a href="seen.html#restart">Plan a focused week</a>.</p>';
    return h;
  };
  L.challenge = function (o) {
    var h = '', k = o.kits[0], qs = [];
    o.kits.forEach(function (x) { x.q.forEach(function (q) { if (qs.length < 3) qs.push(q); }); });
    h += '<h4>1. Take a side</h4>' + (qs.length ? '<ol class="tell">' + qs.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>' : '<p style="margin:0">State the commonest view on this topic, and the strongest objection to it.</p>') + '<p class="small muted" style="margin:6px 0 0">Pick one. Argue it for two minutes, then argue the opposite as well as you can.</p>';
    if (o.clinical !== false) h += '<h4>2. Change one fact</h4><ul class="tell"><li>It began yesterday, not months ago.</li><li>The patient is much older, or much younger.</li><li>There is a new neurological sign.</li><li>There is heavy substance use.</li><li>The patient is pregnant.</li></ul><p class="small muted" style="margin:6px 0 0">For each: what would you now ask, test and fear? Take your answers to a teacher or the Open Clinic. There is no key.</p>';
    else h += '<h4>2. Make it clinical</h4><p style="margin:0">Name one decision about a patient this week that this knowledge should change. If you cannot, ask a teacher why it is in the syllabus.</p>';
    h += '<h4>3. Say it three ways</h4><ul class="tell"><li>In one sentence, for your consultant.</li><li>In three sentences, for a family, with no technical words.</li>' + (o.clinical !== false ? '<li>As a formulation, without using a diagnostic label.</li>' : '<li>As a diagram, drawn from memory.</li>') + '</ul>';
    h += '<h4>4. Go to the evidence</h4><p style="margin:0">Find one paper from the last two years that would change ' + (k ? 'this kit' : 'what the textbook says') + ', and write a one-page <a href="academics.html#formats">evidence brief</a>.</p>';
    h += '<h4>5. Teach it</h4><p style="margin:0">Present it to your <a href="academics.html#circles">Batch Circle</a>. Then write key points for its questions and send them, countersigned by a teacher, through <a href="teachers.html#contribute">Contribute</a>.</p>';
    return h;
  };

  /* ====================== a focused week (stored as restart) ====================== */
  L.RESTART = [
    ['lost', 'I want to get my bearings in residency', [
      ['Read the first on-call card and the ward round card', 'cases.html#present'],
      ['Do one Seen today loop on a patient from this week', 'seen.html'],
      ['Set your joining date, and tick off what you have already done', 'planner.html'],
      ['Talk to one person: a senior resident, your mentor or your guide. "I would like help making a plan" is enough', ''],
      ['On day seven, come back here and say how the week went', '']]],
    ['basics', 'I want to strengthen the basics', [
      ['Read the two mental status examination kits in Support view', 'academics.html#s2'],
      ['Phenomenology lab: two pairs a day', 'cases.html#phenomenology'],
      ['Five viva cards a day, psychopathology first', 'cases.html#viva'],
      ['Write one mental status examination in three layers, on a patient you see, without identifiers', 'cases.html#record'],
      ['Ask a senior resident to read that one page with you', '']]],
    ['present', 'I want to present cases well', [
      ['Read the presentation ladder', 'cases.html#present'],
      ['Present one patient in two minutes to the timer, alone', 'cases.html#timer'],
      ['Present the same patient to one colleague, and ask for one change', ''],
      ['Use the ward round card on your next round', 'cases.html#present'],
      ['Write one formulation of ten sentences', 'cases.html#formulation']]],
    ['study', 'I want a way of studying that works', [
      ['Read How to study. It takes ten minutes', 'academics.html#reading'],
      ['This week\'s kit only: read it, then answer its questions aloud with the book closed', 'academics.html'],
      ['Five viva cards a day', 'cases.html#viva'],
      ['One timed answer at the weekend, marked against the rubric', 'atlas.html#writing'],
      ['Make a week-by-week plan from the hours you really have', 'planner.html#catchup']]],
    ['thesis', 'I want to move my thesis forward', [
      ['Mark the stage you are at', 'thesis.html'],
      ['Find the next step under Troubleshooting', 'thesis.html#stuck'],
      ['Check whether your recruitment will finish in time', 'thesis.html#recruitment'],
      ['Send your guide three lines: done, waiting on, need from you. Ask to meet this week', ''],
      ['Make a week-by-week plan around the thesis', 'planner.html#catchup']]],
    ['afraid', 'I want to speak up in academic sessions', [
      ['Prepare one question from this week\'s kit, and ask it in the first ten minutes of the session', 'academics.html'],
      ['Answer five viva cards aloud, alone', 'cases.html#viva'],
      ['Speak in a smaller room first: a Batch Circle, or one senior resident', 'academics.html#circles'],
      ['Write one question from the session in the debrief. Nobody else sees it', 'seen.html#debrief'],
      ['Volunteer once as scribe or timekeeper: a role with a voice and no spotlight', '']]],
    ['failed', 'I am preparing to sit an examination again', [
      ['Take a few days away from the books first. Then find out which part needs the most work: theory, the long case or the viva', ''],
      ['Ask your guide or HOD to go through your marks or the examiners\' comments with you, if your university gives them', ''],
      ['Make the plan for the next sitting', 'planner.html#catchup'],
      ['Each week: one timed answer and one long case against the timer', 'cases.html#timer'],
      ['Tell one person you trust how you are. Many good psychiatrists sat an examination twice', '']]],
    ['away', 'I want to settle into a new city and hospital', [
      ['Find one resident from your state or your language in the college, in any department. A senior or the residents\' association will know', ''],
      ['Join or start a Batch Circle: residents of your year in other colleges, one hour a week', 'academics.html#circles'],
      ['Learn the phrases you need most for a history in the local language. Ask a nurse or a social worker to teach you five a day', ''],
      ['Fix one call home at the same time each week, and one meal a week that you do not eat alone', ''],
      ['Tell your mentor or one senior that you are new to the city. "I do not know anyone here yet" is enough', '']]],
    ['again', 'I want to reset my plan', [
      ['Tick off what you have done in My 36 Months, so the plan shows what is left', 'planner.html'],
      ['Fill in your training map, so that you know what to use here and what to ask your teachers for', 'planner.html#gaps'],
      ['Choose the next required date, and work on that one only', 'planner.html'],
      ['One Seen today loop a day for a week', 'seen.html'],
      ['Book a time with your mentor', '']]]
  ];
  L.restart = function () { return get('restart', null); };
  L.restartPlan = function (k) { return L.RESTART.filter(function (r) { return r[0] === k; })[0] || null; };

  /* ====================== a heavy week, or time away ====================== */
  L.heavy = function () {
    var h = get('heavy', null); if (!h || !h.until) return null;
    var u = D.parseD(h.until); if (!u) return null;
    return { until: u, mode: h.mode || 'heavy', active: u >= D.today(), from: h.from };
  };
  L.setHeavy = function (days, mode) { D.store.set('heavy', { until: D.iso(D.addDays(D.today(), days - 1)), mode: mode || 'heavy', from: D.iso(D.today()) }); };
  L.endHeavy = function () { D.store.del('heavy'); };
  L.heavyAsk = function () {
    D.modal('A heavy week', '<p style="margin-top:0">Some weeks the ward takes everything. Say so, and this toolkit will show only what cannot wait: required dates in the next seven days, and one five-minute thing a day. Reminders and early signals go quiet. Nothing is lost, and nothing is counted.</p>' +
      '<h4 style="margin:12px 0 6px">A heavy patch at work</h4><div class="chips"><button type="button" data-hv="3">Three days</button><button type="button" data-hv="7">One week</button><button type="button" data-hv="14">Two weeks</button></div>' +
      '<h4 style="margin:14px 0 6px">On leave, or unwell</h4><div class="chips"><button type="button" data-hv="7" data-hvm="away">Away for a week</button><button type="button" data-hv="14" data-hvm="away">Away for two weeks</button><button type="button" data-hv="28" data-hvm="away">Away for four weeks</button></div>' +
      '<p class="small muted" style="margin:14px 0 0">If most weeks feel like this one, talk to your mentor or your guide about what can move. A plan that fits the hours you have is better than one you cannot keep.</p>', [{ label: 'Cancel' }]);
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-hv]');
    if (b) { L.setHeavy(+b.getAttribute('data-hv'), b.getAttribute('data-hvm') || 'heavy'); D.closeModal(); D.toast(b.getAttribute('data-hvm') ? 'Paused. It will wait for you.' : 'Showing the minimum only'); if (L.onHeavy) L.onHeavy(); else if (/(^|\/)(index\.html)?$/.test(location.pathname)) location.reload(); else location.href = 'index.html#mine'; return; }
    if (e.target.closest && e.target.closest('[data-hvask]')) { e.preventDefault(); L.heavyAsk(); return; }
    if (e.target.closest && e.target.closest('[data-hvend]')) { L.endHeavy(); if (L.onHeavy) L.onHeavy(); }
  });

  /* ====================== private early signals ====================== */
  L.lastActivity = function () {
    var t = D.today(), max = null;
    var see = function (iso) { var d = D.parseD(iso); if (d && d <= t && (!max || d > max)) max = d; };
    get('seen', []).forEach(function (x) { see(x.d); });
    get('debrief', []).forEach(function (x) { see(x.d); });
    get('therapy', []).forEach(function (x) { see(x.d); });
    get('circleLog', []).forEach(function (x) { see(x.d); });
    get('writing', []).forEach(function (x) { see(x.d); });
    get('mocks', []).forEach(function (x) { see(x.d); });
    get('whyLog', []).forEach(function (x) { see(x.d); });
    get('feedback', []).forEach(function (x) { see(x.d); });
    var syl = get('syllabus', {}); Object.keys(syl).forEach(function (k) { see(syl[k].last || syl[k].d); });
    var rc = get('reasoning', {}); Object.keys(rc).forEach(function (k) { see(rc[k]); });
    var vd = get('vivaDay', {}); see(vd.d);
    var pd = (D.getProfile() || {}).done || {}; Object.keys(pd).forEach(function (k) { if (typeof pd[k] === 'string') see(pd[k]); });
    return max;
  };
  L.signals = function () {
    var p = D.getProfile(); if (!(p && p.join) || p.example) return [];
    var hv = L.heavy(); if (hv && hv.active) return [];   // a heavy week or time away: signals stay quiet
    var t = D.today(), out = [], snooze = get('signals', {});
    var ms = D.milestones(p).filter(function (m) { return D.msStatus(m, p, t) !== 'done'; });
    var late = ms.filter(function (m) { return m.d < t && !m.opt; });
    var ticked = Object.keys(p.done || {}).length > 0;
    var fresh = late.length >= 4 && !ticked;   // joined mid-residency and has not ticked anything yet: not a signal
    var hard = late.filter(function (m) { return m.ty === 'rule' || m.ty === 'uni' || m.ty === 'con'; });
    if (hard.length && !fresh) out.push({ id: 'dates', t: hard.length === 1 ? 'A required date has passed' : hard.length + ' required dates have passed', why: hard.slice(0, 2).map(function (m) { return m.t + ' (' + D.fmt(m.d) + ')'; }).join('; ') + (hard.length > 2 ? '; and ' + (hard.length - 2) + ' more' : '') + '.', act: ['planner.html#all', 'Open my deadlines'] });
    var th = late.filter(function (m) { return m.a === 'thesis' && m.ty === 'sug'; });
    if (th.length >= 2 && !fresh) out.push({ id: 'thesis', t: th.length + ' suggested thesis steps are waiting', why: th.slice(0, 2).map(function (m) { return m.t + ' (' + D.fmt(m.d) + ')'; }).join('; ') + '.', act: ['thesis.html#stuck', 'See the next step'] });
    var vs = get('vivaSR', {}), sr = get('seenSR', {});
    var miss = Object.keys(vs).filter(function (k) { return (vs[k].m || 0) >= 3; }).length + Object.keys(sr).filter(function (k) { return (sr[k].m || 0) >= 2; }).length;
    var top = L.whyTop(30);
    if (miss || (top && top.n >= 3)) out.push({ id: 'miss', t: miss ? (miss === 1 ? 'One question keeps coming back' : miss + ' questions keep coming back') : 'One reason keeps coming up when you miss a question', why: (miss ? 'Missed three times or more on the cards, or twice on a loop. ' : '') + (top ? 'Your commonest reason in the last 30 days: "' + top.label + '" (' + top.n + ' of ' + top.total + '). ' + L.whyTip(top.w) : 'Next time you miss one, tap why. The next step depends on the reason.'), act: top && top.w === 'load' ? ['seen.html#restart', 'Plan a lighter week'] : ['cases.html#viva', 'Open the cards'] });
    var first = D.parseD((D.meta ? D.meta() : {}).first), last = L.lastActivity();
    var base = last; if (hv && (!base || hv.until > base)) base = hv.until;   // time in a heavy week or away is not a quiet patch
    if (first && D.days(first, t) >= 21) { var gap = base ? D.days(base, t) : D.days(first, t); if (gap >= 21) out.push({ id: 'quiet', t: 'No entries here for ' + gap + ' days', why: (last ? 'Your last entry was on ' + D.fmt(last) + '. ' : '') + 'It may only mean that you have been busy. If something is in the way, a focused week can help.', act: ['seen.html#restart', 'Plan a focused week'] }); }
    var soon = ms.filter(function (m) { return m.d >= t && D.days(t, m.d) <= 21 && m.ty !== 'sug'; });
    get('presentations', []).forEach(function (x) { var d = D.parseD(x.d); if (d && d >= t && D.days(t, d) <= 21) soon.push({ t: 'You present: ' + (x.title || 'untitled'), d: d }); });
    if (soon.length >= 3) out.push({ id: 'pile', t: soon.length + ' deadlines fall in the next three weeks', why: soon.sort(function (a, b) { return a.d - b.d; }).slice(0, 3).map(function (m) { return m.t + ' (' + D.fmt(m.d) + ')'; }).join('; ') + '.', act: ['planner.html#catchup', 'Make a week-by-week plan'] });
    return out.filter(function (s) { return !(snooze[s.id] && D.parseD(snooze[s.id]) > t); });
  };
  L.snooze = function (id) { var s = get('signals', {}); s[id] = D.iso(D.addDays(D.today(), 14)); D.store.set('signals', s); };
  L.signalsHTML = function () {
    var s = L.signals(); if (!s.length) return '';
    return '<div class="signals"><h3 style="margin:0 0 2px">Early signals</h3><p class="small muted" style="margin:0 0 8px">These are shown on this device only, to whoever opens it. They are worked out on this device from what you entered, and each one shows why it appeared.</p><ul>' +
      s.slice(0, 3).map(function (x) { return '<li><div class="st">' + esc(x.t) + '</div><div class="sw">' + esc(x.why) + '</div><div class="row" style="margin-top:6px"><a class="btn small" href="' + x.act[0] + '">' + esc(x.act[1]) + '</a><button type="button" class="small" data-snooze="' + x.id + '">Not now</button></div></li>'; }).join('') + '</ul></div>';
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-snooze]'); if (!b) return;
    L.snooze(b.getAttribute('data-snooze')); var li = b.closest('li'), box = b.closest('.signals'); if (li) li.remove(); if (box && !box.querySelector('li')) box.remove(); D.toast('Hidden for two weeks');
  });
})();
