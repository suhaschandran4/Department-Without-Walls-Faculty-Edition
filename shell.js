/* Faculty version shell: floor plan, search, theme, review stamps, offline use. Adapted from the PG version's shell.js. */
(function () {
  var D = window.DWW; if (!D) return;
  var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase() || 'index.html';
  var CFG = window.DWW_CONFIG || {}; CFG.feedback = CFG.feedback || {}; CFG.clinic = CFG.clinic || {}; CFG.credits = CFG.credits || {};
  D.CFG = CFG;

  /* ---------- first use and backups ---------- */
  var META = D.store.get('meta', null) || {};
  if (!META.first) { META.first = D.iso(D.today()); D.store.set('meta', META); }
  D.meta = function () { return D.store.get('meta', null) || {}; };
  D.markBackup = function () { var m = D.meta(); m.backup = D.iso(D.today()); delete m.snooze; D.store.set('meta', m); };
  D.backupDue = function () {
    if (D.device() !== 'own') return null;   // nothing is kept on a shared device, so there is nothing to back up
    var m = D.meta(), t = D.today(), n = Object.keys(D.store.all()).filter(function (k) { return ['meta', 'ui', 'timer', 'vivaDay'].indexOf(k) < 0; }).length;
    if (!n) return null;
    if (m.snooze && D.parseD(m.snooze) > t) return null;
    if (m.backup) { var d = D.days(D.parseD(m.backup), t); return d >= 30 ? { days: d } : null; }
    var f = D.parseD(m.first) || t; return D.days(f, t) >= 14 ? { never: true, days: D.days(f, t) } : null;
  };
  D.saveBackup = function () { D.saveFile('Department Without Walls faculty backup ' + D.iso(D.today()) + '.json', D.backupText(), 'application/json'); D.markBackup(); };

  /* ---------- draft line: on every page until a reviewed release sets draft to false in config.js ---------- */
  if (CFG.draft !== false && !document.querySelector('.draftbar')) {
    var dbar = document.createElement('div'); dbar.className = 'draftbar'; dbar.setAttribute('role', 'note');
    dbar.innerHTML = '<div class="wrap"><b>Draft for review.</b> Not yet checked by reviewers. Check every rule against current NMC, NBEMS and university notices. <a href="about.html#status">What this means</a></div>';
    var ib = document.querySelector('.initbar');
    if (ib && ib.parentNode) ib.parentNode.insertBefore(dbar, ib.nextSibling); else if (document.body) document.body.insertBefore(dbar, document.body.firstChild);
  }

  /* ---------- who wrote it, who checked it, and how to report an error ---------- */
  if ((CFG.credits.cards || {}).r) document.documentElement.setAttribute('data-kp', 'ok');
  /* The answer cards state clinical facts. With withhold on in config.js, their key points stay hidden until 'cards' has a reviewer. */
  D.held = function () { return !!CFG.withhold && !(CFG.credits.cards || {}).r; };
  D.kp = function (text, lead, extra) {
    if (D.held()) return '<div class="kp held">The key points for this card are held back until a teacher has checked them. Say your answer aloud, then check it in a standard textbook.</div>';
    return '<div class="kp">' + (lead ? '<b>Key points.</b> ' : '') + D.esc(text) + (extra || '') + '</div>';
  };
  D.credit = function (id) { var c = CFG.credits[id] || {}; return { a: c.a || CFG.team || 'Toolkit team', r: c.r || '', d: c.d || CFG.updated || '' }; };
  /* Two tiers of review. Tier 1 states clinical facts, rules or law, or speaks to a resident in difficulty: it is checked first.
     Tier 2 is structure: objectives, reading lists, questions and formats. */
  /* GEN:TIER1 */var TIER1 = ["supervision.chat", "department.duty", "supervision.calls", "supervision.matrix", "supervision.passport", "therapy.limits", "mentoring.notes", "mentoring.scenarios", "mentoring.boundaries", "development.stalls", "development.plan", "development.confidence", "research.integrity", "research.trouble", "safe.distress", "safe.errors", "safe.repair", "learning.check", "learning.unlearn", "learning.bridge", "learning.challenge", "lab.topics", "lab.fiveways", "lab.misconceptions", "exams.calibrate", "teaching.opd", "teaching.language", "department.ai", "commons.concern", "commons.wellbeing", "commons.scenarios", "fellows.who", "fellows.supervise", "fellows.layered", "fellows.assess", "fellows.scenarios", "edresearch.ethics", "exams.examiner", "exams.organise", "research.coguide", "safe.after", "therapy.group", "academy.senior", "department.upward", "academy.nmc", "academy.ips", "page.supervision.html", "page.mentoring.html", "page.development.html", "page.safe.html", "page.learning.html", "page.lab.html", "page.commons.html", "page.fellows.html"];/* /GEN:TIER1 */
  D.tier = function (id) { return TIER1.indexOf(id) >= 0 ? 1 : 2; };
  /* High-risk parts (clinical facts and teaching points) can be held back until reviewed: withhold: true in config.js. */
  D.heldFor = function (id) { return !!CFG.withhold && !(CFG.credits[id] || {}).r; };
  Array.prototype.forEach.call(document.querySelectorAll('[data-held]'), function (el) {
    if (D.heldFor(el.getAttribute('data-held'))) el.innerHTML = '<div class="note warn"><p><b>Held back until a teacher has checked it.</b> This part states clinical facts or teaching points. It is switched off in this copy of the toolkit until a reviewer is recorded.</p></div>';
  });
  D.stamp = function (id, what) {
    var c = D.credit(id), d = D.parseD(c.d), t1 = D.tier(id) === 1;
    return '<div class="stamp noprint"><span>Drafted by ' + D.esc(c.a) + '</span>' +
      (c.r ? '<span class="rv">Reviewed by ' + D.esc(c.r) + '</span>' : (t1 ? '<span class="aw">Not yet checked by a teacher</span><span>Clinical facts, rules or advice: first in the review queue</span>' : '<span class="aw">Awaiting faculty review</span><span>Structure and prompts</span>')) +
      (d ? '<span>' + (c.r ? 'Reviewed ' : 'Updated ') + D.esc(D.fmtMY ? D.fmtMY(d) : D.fmt(d)) + '</span>' : '') +
      '<button type="button" class="link" data-report="' + D.esc(what || id) + '">Report an error</button></div>';
  };
  D.report = function (what) {
    var title = (document.querySelector('h1') || {}).textContent || document.title;
    var part = what && what !== 'page' ? what : '';
    D.modal('Report an error', '<p class="small muted" style="margin-top:0">Tell us what is wrong and what it should say. A source helps a reviewer fix it quickly. Do not include patient details.</p>' +
      '<div class="field"><label for="rpWhat">What is wrong</label><textarea id="rpWhat" style="min-height:80px"></textarea></div>' +
      '<div class="field"><label for="rpFix">What it should say</label><textarea id="rpFix" style="min-height:70px"></textarea></div>' +
      '<div class="field"><label for="rpSrc">Source<span class="hint">A textbook, guideline, rule or paper</span></label><input id="rpSrc"></div>' +
      '<div class="field"><label for="rpWho">Your name and college<span class="hint">Optional. Reviewers are credited by name.</span></label><input id="rpWho" autocomplete="name"></div>' +
      (CFG.feedback.email || CFG.feedback.form ? '' : '<p class="small muted" style="margin:0">Copy the report and send it to your IToP representative or the toolkit team.</p>'),
      [{ label: 'Cancel' }, { label: CFG.feedback.email ? 'Open in email' : (CFG.feedback.form ? 'Copy and open the form' : 'Copy the report'), primary: true, fn: function () {
        var g = function (i) { return (document.getElementById(i).value || '').trim(); };
        if (!g('rpWhat')) { D.toast('Say what is wrong first'); return true; }
        var txt = ['Department Without Walls: Faculty Edition, version ' + (CFG.version || ''), 'Error report', '', 'Page: ' + title.trim() + ' (' + here + (location.hash || '') + ')', part ? 'Part: ' + part : '', 'What is wrong: ' + g('rpWhat'), 'What it should say: ' + g('rpFix'), 'Source: ' + g('rpSrc'), 'From: ' + g('rpWho'), 'Date: ' + D.iso(D.today())].filter(function (l, i) { return l !== '' || i === 2; }).join('\n');
        if (CFG.feedback.email) { location.href = 'mailto:' + CFG.feedback.email + '?subject=' + encodeURIComponent('Department Without Walls: Faculty Edition: error report') + '&body=' + encodeURIComponent(txt); }
        else { D.copy(txt); if (CFG.feedback.form) { try { window.open(CFG.feedback.form, '_blank', 'noopener'); } catch (e) {} } }
      } }]);
    setTimeout(function () { var x = document.getElementById('rpWhat'); if (x) x.focus(); }, 50);
  };
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-report]'); if (b) { e.preventDefault(); D.report(b.getAttribute('data-report')); } });
  var mainEl = document.querySelector('main');
  if (mainEl && ['index.html', 'about.html'].indexOf(here) < 0) {
    var ps = document.createElement('div'); ps.className = 'wrapstamp'; ps.innerHTML = D.stamp('page.' + here, 'page');
    if (mainEl.classList.contains('wrap')) mainEl.appendChild(ps); else { ps.classList.add('wrap'); mainEl.appendChild(ps); }
  }
  var footCol = document.querySelector('.foot .wrap > div:last-child');
  if (footCol) { var fr = document.createElement('div'); fr.innerHTML = '<button type="button" class="link" data-report="page" style="padding-left:0">Report an error on this page</button>'; footCol.appendChild(fr); }

  /* ---------- whose device is this? ---------- */
  function footMode() {
    if (!footCol) return;
    var first = footCol.firstChild, m = D.device();
    if (first && first.nodeType === 3) first.textContent = m === 'own' ? 'Everything you enter stays on this device.' : (m === 'shared' ? 'Shared device: nothing you enter is kept after you close this tab.' : 'Nothing you enter is kept until you say this is your own device.');
  }
  footMode();
  if (D.device() === '') {
    var db = document.createElement('div'); db.className = 'devbar noprint'; db.setAttribute('role', 'region'); db.setAttribute('aria-label', 'Saving on this device');
    db.innerHTML = '<p><b>Is this your own phone or computer?</b> Until you answer, nothing you type is kept after you close this tab.</p><div class="row"><button type="button" class="primary small" data-dev="own">Yes, save my work here</button><button type="button" class="small" data-dev="shared">No, it is shared</button></div>';
    document.body.appendChild(db); document.body.classList.add('hasdev');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.devbar [data-dev]'); if (!b) return;
    var v = b.getAttribute('data-dev');
    if (v === 'own' && !D.setDevice('own')) { D.toast('This browser will not keep data. Use the backup file instead.'); return; }
    if (v === 'shared') D.setDevice('shared');
    D.toast(v === 'own' ? 'Your work will be kept on this device' : 'Nothing will be kept after you close this tab');
    var bar = document.querySelector('.devbar'); if (bar) bar.remove(); document.body.classList.remove('hasdev'); footMode();
  });

  /* ---------- rooms ---------- */
  /* GEN:ROOMS */var ROOMS = [["tools.html", "Tools desk", "All tools", "Front office"], ["teaching.html", "Teaching Studio", "Teaching", "Clinical teaching"], ["supervision.html", "Supervision Room", "Supervision", "Clinical teaching"], ["therapy.html", "Psychotherapy supervision", "Psychotherapy", "Clinical teaching"], ["assessment.html", "Assessment Lab", "Workplace assessment", "Assessment"], ["exams.html", "Examiner's Room", "Examinations", "Assessment"], ["mentoring.html", "Mentoring Room", "Mentoring", "Residents and fellows"], ["development.html", "Resident Development", "Each resident", "Residents and fellows"], ["research.html", "Research Guides' Desk", "Thesis and research", "Residents and fellows"], ["fellows.html", "Fellows' Room", "DM residents and fellows", "Residents and fellows"], ["department.html", "Department Builder", "The department", "The department"], ["safe.html", "Safe Learning", "Dignity and safety", "The department"], ["commons.html", "Faculty Commons", "Colleagues", "The department"], ["exchange.html", "Faculty Exchange", "Across colleges", "The department"], ["academy.html", "Teacher's Academy", "Growing as a teacher", "Your own growth"], ["learning.html", "The Learning Faculty", "Keep learning", "Your own growth"], ["lab.html", "Practice Lab", "Practise teaching", "Your own growth"], ["edresearch.html", "Education Research Desk", "Education research", "Your own growth"], ["about.html", "Notice board", "About and sources", "Front office"]];/* /GEN:ROOMS */
  D.ROOMS = ROOMS;
  function openPlan() {
    var wings = []; ROOMS.forEach(function (r) { if (wings.indexOf(r[3]) < 0) wings.push(r[3]); });
    D.modal('Floor plan', '<a class="fdesk" href="' + (CFG.pg || 'https://suhaschandran4.github.io/Department-without-walls/') + '" target="_blank" rel="noopener"><small>Across the corridor</small><b>The PG version</b><span>What residents see and use. Opens in a new tab.</span></a>' +
      wings.map(function (w) {
        return '<h4 class="wing">' + D.esc(w) + '</h4><div class="fplan">' + ROOMS.filter(function (r) { return r[3] === w; }).map(function (r) {
          var on = r[0] === here;
          return '<a href="' + r[0] + '"' + (on ? ' class="on" aria-current="page"' : '') + '><small>' + D.esc(r[1]) + '</small><b>' + D.esc(r[2]) + '</b>' + (on ? '<em>You are here</em>' : '') + '</a>';
        }).join('') + '</div>';
      }).join('') + '<p class="small" style="margin:14px 0 0"><a href="index.html">Home</a> · <a href="tools.html">All tools</a> · <a href="index.html#rules">Ground rules</a> · <a href="about.html#data">Back up your data</a></p>');
  }
  D.openPlan = openPlan;
  var ph = document.querySelector('.pagehead');
  if (ph) {
    var inner = document.createElement('div');
    while (ph.firstChild) inner.appendChild(ph.firstChild);
    ph.appendChild(inner);
    var cur = ROOMS.filter(function (r) { return r[0] === here; })[0];
    var mm = document.createElement('button');
    mm.type = 'button'; mm.className = 'minimap m16';
    mm.setAttribute('aria-label', 'Open the floor plan' + (cur ? '. You are in: ' + cur[1] : ''));
    mm.innerHTML = ROOMS.map(function (r) { return '<i' + (r[0] === here ? ' class="on"' : '') + '></i>'; }).join('') + '<span>Floor plan</span>';
    mm.addEventListener('click', openPlan);
    ph.appendChild(mm); ph.classList.add('has-map');
  }

  /* ---------- theme ---------- */
  var UI = D.store.get('ui', null) || {}; D.ui = UI;
  function applyTheme() {
    var t = UI.theme || 'auto', h = document.documentElement;
    if (t === 'auto') h.removeAttribute('data-theme'); else h.setAttribute('data-theme', t);
    if (UI.size) h.setAttribute('data-size', UI.size); else h.removeAttribute('data-size');
    if (UI.space) h.setAttribute('data-space', UI.space); else h.removeAttribute('data-space');
  }
  applyTheme();
  var bar = document.querySelector('.initbar .wrap');
  if (bar) {
    var tb = document.createElement('button');
    tb.type = 'button'; tb.className = 'themebtn';
    var ICON = { auto: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>', light: '<circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', dark: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' };
    var NAME = { auto: 'Colours follow your device', light: 'Light colours', dark: 'Dark colours' };
    var paint = function () { var t = UI.theme || 'auto'; tb.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">' + ICON[t] + '</svg>'; tb.setAttribute('aria-label', NAME[t] + '. Tap to change.'); tb.title = NAME[t]; };
    tb.addEventListener('click', function () { var o = ['auto', 'light', 'dark']; UI.theme = o[(o.indexOf(UI.theme || 'auto') + 1) % 3]; D.store.set('ui', UI); applyTheme(); paint(); D.toast(NAME[UI.theme]); });
    paint();
    /* reading comfort: text size and spacing. Asks nothing about the reader. */
    var sb = document.createElement('button');
    sb.type = 'button'; sb.className = 'sizebtn'; sb.textContent = 'Aa'; sb.setAttribute('aria-label', 'Reading comfort: text size and spacing'); sb.title = 'Reading comfort';
    var SIZES = [['', 'Standard'], ['l', 'Large'], ['xl', 'Larger']], SPACES = [['', 'Standard'], ['wide', 'Wider']];
    var comfort = function () {
      var row = function (key, list) { return '<div class="chips" data-ck="' + key + '">' + list.map(function (o) { return '<button type="button" data-cv="' + o[0] + '" aria-pressed="' + ((UI[key] || (key === 'theme' ? 'auto' : '')) === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>'; };
      D.modal('Reading comfort', '<h4 style="margin:0 0 6px">Text size</h4>' + row('size', SIZES) + '<h4 style="margin:14px 0 6px">Spacing of lines and letters</h4>' + row('space', SPACES) +
        '<h4 style="margin:14px 0 6px">Colours</h4>' + row('theme', [['auto', 'Follow my device'], ['light', 'Light'], ['dark', 'Dark']]) +
        '<p class="small muted" style="margin:14px 0 0">Saved on this device only. Use whatever is easier on a tired day; nobody is told, and no reason is asked.</p>');
    };
    sb.addEventListener('click', comfort);
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-ck] [data-cv]'); if (!b) return;
      var key = b.parentNode.getAttribute('data-ck'), v = b.getAttribute('data-cv');
      if (key === 'theme') UI.theme = v; else if (v) UI[key] = v; else delete UI[key];
      D.store.set('ui', UI); applyTheme(); paint();
      Array.prototype.forEach.call(b.parentNode.children, function (c) { c.setAttribute('aria-pressed', c === b); });
    });
    bar.appendChild(sb); bar.appendChild(tb);
  }

  /* ---------- syllabus tracker and spaced review ---------- */
  var GAP = [14, 42, 120];
  D.syl = {
    LABEL: { read: 'Read', disc: 'Discussed', rev: 'Revised' },
    all: function () { return D.store.get('syllabus', null) || {}; },
    get: function (id) { return (this.all()[id] || {}).st || ''; },
    set: function (id, st) {
      var s = this.all(), t = D.iso(D.today());
      if (!st) delete s[id];
      else { var o = s[id] || { d: t, r: 0, last: t }; if (st === 'rev' && o.st !== 'rev') { o.r = (o.r || 0) + 1; o.last = t; } o.st = st; s[id] = o; }
      D.store.set('syllabus', s);
    },
    review: function (id) { var s = this.all(), o = s[id]; if (!o) return; o.r = (o.r || 0) + 1; o.last = D.iso(D.today()); o.st = 'rev'; D.store.set('syllabus', s); },
    due: function () {
      var s = this.all(), t = D.today(), out = [];
      Object.keys(s).forEach(function (id) { var o = s[id], r = o.r || 0; if (r >= GAP.length) return; var base = D.parseD(o.last || o.d); if (base && D.addDays(base, GAP[r]) <= t) out.push(id); });
      return out;
    }
  };
  var VGAP = [1, 3, 7, 21, 60];
  D.vsr = {
    all: function () { return D.store.get('vivaSR', null) || {}; },
    rate: function (id, knew) {
      var s = this.all(), o = s[id] || { b: 0 };
      o.b = knew ? Math.min(VGAP.length - 1, (o.b || 0) + (s[id] ? 1 : 0)) : 0;
      if (!knew) o.m = (o.m || 0) + 1;
      o.n = D.iso(D.addDays(D.today(), knew ? VGAP[o.b] : 1)); s[id] = o; D.store.set('vivaSR', s);
      var t = D.iso(D.today()), day = D.store.get('vivaDay', null) || {}; if (day.d !== t) day = { d: t, n: 0 }; day.n++; D.store.set('vivaDay', day);
    },
    isDue: function (id) { var o = this.all()[id]; return !o || D.parseD(o.n) <= D.today(); },
    doneToday: function () { var day = D.store.get('vivaDay', null) || {}; return day.d === D.iso(D.today()) ? (day.n || 0) : 0; }
  };

  /* ---------- search ---------- */
  /* GEN:STATIC */var STATIC = [["Tools desk", "tools.html", "Room", "All tools Every form, letter and builder in one searchable place, with the tasks that save most time."], ["Teaching Studio", "teaching.html", "Room", "Teaching Plan a session, teach on the ward and in a crowded OPD, teach across languages, chair and moderate seminars, journal clubs and case conferences, find free material, use the time you have, send residents an exercise, watch yourself teach, and rehearse."], ["Plan a session in five minutes", "teaching.html#build", "Teaching Studio", "Plan a session"], ["How much time do you have?", "teaching.html#time", "Teaching Studio", "How much time?"], ["Teaching on the ward and in the OPD", "teaching.html#ward", "Teaching Studio", "Ward and OPD"], ["Teaching in a crowded OPD", "teaching.html#opd", "Teaching Studio", "A busy OPD teach crowded busy outpatient teaching in a crowded opd"], ["Teaching across languages", "teaching.html#language", "Teaching Studio", "Languages"], ["Chairing and moderating", "teaching.html#chair", "Teaching Studio", "Chairing and moderating"], ["Session kits", "teaching.html#teach", "Teaching Studio", "Session kits"], ["Send an exercise to residents", "teaching.html#send", "Teaching Studio", "Send an exercise assign assignment homework link qr code share exercise before class flipped pre-reading set several exercises one link playlist send residents a link or a qr code for an exercise"], ["Open shelf", "teaching.html#shelf", "Teaching Studio", "Open shelf"], ["Beyond the slides", "teaching.html#methods", "Teaching Studio", "Beyond the slides"], ["One session, eight uses", "teaching.html#reuse", "Teaching Studio", "One session, eight uses"], ["Teaching with others", "teaching.html#mdt", "Teaching Studio", "Teaching with others"], ["Rehearse an explanation", "teaching.html#rehearse", "Teaching Studio", "Rehearse"], ["Watch yourself teach", "teaching.html#watch", "Teaching Studio", "Watch yourself teach talk time talking timer observe my teaching transcript wait time self review video watched how much do i talk? talk time in a session"], ["Supervision Room", "supervision.html", "Room", "Supervision Agreements, what residents may do alone, the weekly hour, night calls, handover between postings and the passport."], ["Start each posting with an agreement", "supervision.html#agreement", "Supervision Room", "Agreement"], ["What residents may do alone", "supervision.html#matrix", "Supervision Room", "What residents may do alone"], ["Supervising day to day", "supervision.html#log", "Supervision Room", "Day to day"], ["When a resident calls you", "supervision.html#calls", "Supervision Room", "Night calls"], ["The department WhatsApp group", "supervision.html#chat", "Supervision Room", "WhatsApp group whatsapp telegram messaging chat group confidentiality photos question of the day whatsapp, telegram and messaging groups"], ["Handover between postings", "supervision.html#handover", "Supervision Room", "Handover"], ["A resident on district posting", "supervision.html#district", "Supervision Room", "District posting district residency drp posting away remote distance call a resident away on the district residency posting"], ["Reviewing a resident's competency passport", "supervision.html#passport", "Supervision Room", "The passport opportunity ledger assurance gap exposure missing opportunities a resident has not had"], ["Psychotherapy supervision", "therapy.html", "Room", "Psychotherapy Setting up, micro-skills, a fictional transcript, alliance and ruptures, a case discussion group, and the limits of your own training."], ["Setting up psychotherapy supervision", "therapy.html#start", "Psychotherapy supervision", "Setting up"], ["Teaching therapeutic micro-skills", "therapy.html#skills", "Psychotherapy supervision", "Micro-skills"], ["Reading a session together", "therapy.html#transcript", "Psychotherapy supervision", "A session together"], ["The alliance, ruptures and reactions", "therapy.html#alliance", "Psychotherapy supervision", "Alliance and ruptures"], ["A case discussion group", "therapy.html#group", "Psychotherapy supervision", "A case group"], ["The limits of your own training", "therapy.html#limits", "Psychotherapy supervision", "Your limits"], ["Learning to supervise", "therapy.html#supervisors", "Psychotherapy supervision", "Learning to supervise"], ["Assessment Lab", "assessment.html", "Room", "Workplace assessment Thirteen methods compared, observation forms, three observed interviews a year, calibrating your ratings, feedback that helps, a written learning goal and the quarterly review."], ["Thirteen ways to assess in the workplace", "assessment.html#methods", "Assessment Lab", "Thirteen methods"], ["Observe and give feedback", "assessment.html#observe", "Assessment Lab", "Observe"], ["Calibrate your ratings", "assessment.html#calibrate", "Assessment Lab", "Calibrate"], ["Feedback that helps", "assessment.html#feedback", "Assessment Lab", "Feedback give better feedback giving better feedback"], ["The quarterly review", "assessment.html#review", "Assessment Lab", "Quarterly review"], ["From what you notice to what the resident practises", "assessment.html#loop", "Assessment Lab", "The learning loop prescription pad intervention library difficulty practice bridge an educational prescription: from what you notice to what the resident practises"], ["Examiner's Room", "exams.html", "Room", "Examinations Blueprints, better questions, OSCE, OSLER and OSPE, calibration, mock examinations, being an examiner, organising the examination and item analysis."], ["Blueprint a paper", "exams.html#blueprint", "Examiner's Room", "Blueprint"], ["Better questions", "exams.html#questions", "Examiner's Room", "Better questions"], ["OSCE stations", "exams.html#osce", "Examiner's Room", "OSCE stations"], ["The structured long case (OSLER)", "exams.html#osler", "Examiner's Room", "OSLER"], ["Stations without a patient (OSPE)", "exams.html#ospe", "Examiner's Room", "OSPE"], ["Examiner calibration", "exams.html#calibrate", "Examiner's Room", "Calibration"], ["Mock examinations", "exams.html#mock", "Examiner's Room", "Mock examinations"], ["When you are an examiner", "exams.html#examiner", "Examiner's Room", "Being an examiner examine candidate examiner viva examining a candidate"], ["Organising the examination", "exams.html#organise", "Examiner's Room", "Organising"], ["After the examination", "exams.html#analysis", "Examiner's Room", "After the examination"], ["Mentoring Room", "mentoring.html", "Room", "Mentoring Starting well, three years of meetings, matching, conversations to practise, private notes, groups, coaching in four meetings and boundaries."], ["Starting mentoring well", "mentoring.html#start", "Mentoring Room", "Starting well"], ["Three years of meetings", "mentoring.html#plan", "Mentoring Room", "Three years"], ["Matching mentors and residents", "mentoring.html#match", "Mentoring Room", "Matching"], ["Conversations to practise", "mentoring.html#scenarios", "Mentoring Room", "Conversations"], ["Mentor's notes", "mentoring.html#notes", "Mentoring Room", "Notes"], ["Reference letters", "mentoring.html#letter", "Mentoring Room", "Reference letters recommendation reference letter testimonial lor letter of recommendation"], ["Peer and group mentoring", "mentoring.html#groups", "Mentoring Room", "Groups and peers"], ["Coaching in four meetings", "mentoring.html#coach", "Mentoring Room", "Coaching"], ["Boundaries and confidentiality", "mentoring.html#boundaries", "Mentoring Room", "Boundaries"], ["Resident Development", "development.html", "Room", "Each resident When progress stalls, educational plans, stretching a resident who is ready, calibrated confidence and mixed results."], ["When progress stalls", "development.html#stalls", "Resident Development", "When progress stalls rescue recovery behind struggling catch up when a resident has fallen behind resident progressing progress stuck slow a resident who is not progressing"], ["Educational plans", "development.html#plan", "Resident Development", "Educational plans"], ["Stretching a resident who is ready for more", "development.html#stretch", "Resident Development", "Ready for more"], ["When confidence and ability differ", "development.html#confidence", "Resident Development", "Confidence and ability"], ["When examination and clinical performance differ", "development.html#discordant", "Resident Development", "Mixed results"], ["Research Guides' Desk", "research.html", "Room", "Thesis and research Your first thesis student, being a co-guide, every stage, meeting agendas, ten problems worked through, integrity and four rubrics."], ["Your first thesis student", "research.html#first", "Research Guides' Desk", "Your first student"], ["When you are the co-guide", "research.html#coguide", "Research Guides' Desk", "Co-guide"], ["What to check at each stage", "research.html#stages", "Research Guides' Desk", "Each stage"], ["Thesis meetings", "research.html#meeting", "Research Guides' Desk", "Meetings"], ["Ten problems, worked through", "research.html#trouble", "Research Guides' Desk", "Ten problems"], ["How much should a guide do?", "research.html#howmuch", "Research Guides' Desk", "How much to do"], ["Research integrity and the responsible use of AI", "research.html#integrity", "Research Guides' Desk", "Integrity and AI"], ["Four rubrics", "research.html#review", "Research Guides' Desk", "Rubrics"], ["Fellows' Room", "fellows.html", "Room", "DM residents and fellows Supervising DM residents and post-doctoral fellows: designing a fellowship, a near-colleague, the fellow as supervisor, assessment, research and after."], ["Who fellows are, and what is different", "fellows.html#who", "Fellows' Room", "Who fellows are"], ["Designing or reviewing a fellowship", "fellows.html#design", "Fellows' Room", "Design a fellowship"], ["Supervising a near-colleague", "fellows.html#supervise", "Fellows' Room", "A near-colleague"], ["The fellow as supervisor", "fellows.html#layered", "Fellows' Room", "Fellow as supervisor"], ["Assessing fellows", "fellows.html#assess", "Fellows' Room", "Assessment"], ["Research in a short fellowship", "fellows.html#research", "Fellows' Room", "Research"], ["After the fellowship", "fellows.html#after", "Fellows' Room", "After the fellowship"], ["Fellows: situations to practise", "fellows.html#scenarios", "Fellows' Room", "Situations"], ["Department Builder", "department.html", "Room", "The department An annual programme, induction, small departments, workload, lost teaching, memory, an evidence folder, meeting packs, shared expectations, improvement, feedback from residents and a position on AI."], ["An academic programme for the year", "department.html#programme", "Department Builder", "The year's programme"], ["Induction: the first 30 days", "department.html#induction", "Department Builder", "Induction"], ["Teaching with few resources", "department.html#resources", "Department Builder", "Few resources"], ["Who carries the teaching?", "department.html#workload", "Department Builder", "Workload capacity sustainability calculator time teachers enough can we deliver this programme? workload"], ["Duty roster check", "department.html#duty", "Department Builder", "Duty roster check duty hours roster rota nights weekend fair equity weekly off 74 are nights and weekends shared fairly?"], ["The education lost register", "department.html#lost", "Department Builder", "Lost teaching cancelled class alternative missed session make up when a class is cancelled: the education lost register"], ["The department's memory", "department.html#memory", "Department Builder", "Memory"], ["Evidence folder", "department.html#evidence", "Department Builder", "Evidence folder"], ["Meeting packs and the action register", "department.html#meetings", "Department Builder", "Meetings"], ["When teachers disagree", "department.html#consensus", "Department Builder", "When teachers disagree"], ["Small improvements", "department.html#improve", "Department Builder", "Improvements"], ["Feedback from residents", "department.html#upward", "Department Builder", "Feedback from residents"], ["Artificial intelligence: agreeing what is acceptable", "department.html#ai", "Department Builder", "AI"], ["Department self-check", "department.html#check", "Department Builder", "Self-check"], ["Safe Learning", "safe.html", "Room", "Dignity and safety A private self-check, the hidden curriculum, a resident in distress, learning from errors, after a serious incident, case review, repair, equity and a charter."], ["Can residents learn without fear with me?", "safe.html#selfcheck", "Safe Learning", "Self-check"], ["The hidden curriculum", "safe.html#hidden", "Safe Learning", "Hidden curriculum"], ["A resident in distress", "safe.html#distress", "Safe Learning", "A resident in distress"], ["Learning from a clinical error", "safe.html#errors", "Safe Learning", "Learning from errors"], ["After a serious incident", "safe.html#after", "Safe Learning", "After a serious incident"], ["A case review meeting", "safe.html#review", "Safe Learning", "Case review"], ["Repairing a working relationship", "safe.html#repair", "Safe Learning", "Repair"], ["Who gets which opportunities?", "safe.html#equity", "Safe Learning", "Equity invisible resident quiet overlooked attention distribution fairness who have we missed? who gets which opportunities"], ["A departmental educational charter", "safe.html#charter", "Safe Learning", "Charter"], ["Faculty Commons", "commons.html", "Room", "Colleagues Teachers helping teachers: a faculty circle, peer coaching, a new colleague, the only teacher, a colleague in difficulty, disagreement and looking after yourselves."], ["A faculty circle", "commons.html#circle", "Faculty Commons", "A faculty circle"], ["Peer coaching between colleagues", "commons.html#coach", "Faculty Commons", "Peer coaching"], ["When a new colleague joins", "commons.html#newcol", "Faculty Commons", "A new colleague"], ["If you are the only one", "commons.html#solo", "Faculty Commons", "The only one only faculty member available alone single teacher the only faculty member available"], ["A colleague you are worried about", "commons.html#concern", "Faculty Commons", "A colleague in difficulty"], ["When teachers disagree", "commons.html#disagree", "Faculty Commons", "Disagreement"], ["Looking after yourselves", "commons.html#wellbeing", "Faculty Commons", "Looking after yourselves"], ["Colleagues: situations to practise", "commons.html#scenarios", "Faculty Commons", "Situations"], ["Faculty Exchange", "exchange.html", "Room", "Across colleges Proposed formats for help between colleges: a network, a help clinic, a common formative paper, a shared audit, peer review, and how to contribute."], ["A network of teachers", "exchange.html#network", "Faculty Exchange", "A network"], ["A help clinic for teaching problems", "exchange.html#clinic", "Faculty Exchange", "A help clinic teaching consultation service advice stuck problem a consultation for a teaching problem: the help clinic"], ["A common formative paper", "exchange.html#paper", "Faculty Exchange", "A common paper"], ["A shared audit", "exchange.html#audit", "Faculty Exchange", "A shared audit"], ["Peer review of teaching material", "exchange.html#peer", "Faculty Exchange", "Peer review"], ["Contribute, and be credited", "exchange.html#contribute", "Faculty Exchange", "Contribute"], ["Teacher's Academy", "academy.html", "Room", "Growing as a teacher Pathways by role, your first 100 days, twelve weeks for senior residents, your portfolio, reflection, conferences and journals, chairing, peer review, judging, scientific committees, grants and awards, and what the NMC asks of a teacher."], ["Pathways by role", "academy.html#pathways", "Teacher's Academy", "By role"], ["Your first 100 days as a teacher", "academy.html#first100", "Teacher's Academy", "First 100 days"], ["Senior residents: twelve weeks", "academy.html#senior", "Teacher's Academy", "Senior residents"], ["Your development as an educator", "academy.html#framework", "Teacher's Academy", "Framework"], ["Your teaching portfolio", "academy.html#portfolio", "Teacher's Academy", "Portfolio passport capabilities development record without certificates a development passport: your teaching portfolio"], ["Feedback on your teaching", "academy.html#feedback", "Teacher's Academy", "Feedback"], ["Reflecting on your teaching", "academy.html#reflect", "Teacher's Academy", "Reflection"], ["Conferences and journals", "academy.html#conf", "Teacher's Academy", "Conferences and journals conference abstract journal predatory reviewers revision publish word count character count abstract counter limit conference abstracts, choosing a journal, predatory journals"], ["Chairing a conference session", "academy.html#session", "Teacher's Academy", "Chairing a session chair chairing chairperson symposium conference session moderator moderate panel time chairing a symposium or a conference session situations scenarios speaker overruns silent hall panellists projector no questions chairing: situations to practise"], ["Reviewing a manuscript", "academy.html#peer", "Teacher's Academy", "Peer review peer review manuscript referee reviewer journal paper reviewing a manuscript for a journal"], ["Judging papers and posters", "academy.html#judge", "Teacher's Academy", "Judging judge judging poster award paper rubric abstract judging posters and award papers"], ["On a scientific committee", "academy.html#committee", "Teacher's Academy", "Scientific committee scientific committee abstract review symposium workshop proposal programme conflict of interest reviewer organising conference calibrate scientific committee: abstracts, symposium proposals and the programme"], ["Grants, fellowships and awards", "academy.html#apply", "Teacher's Academy", "Grants and awards grant fellowship award application cv biosketch budget nomination funding proposal interview grants, fellowships and awards"], ["Awards of the Indian Psychiatric Society", "academy.html#ips", "Teacher's Academy", "IPS awards ips awards marfatia bhagwat murugappan dube meel poster oration young psychiatrist tilak venkoba rao murthy rao poona bpss shridhar sharma teaching award zonal ancips award paper nomination jspn awards of the indian psychiatric society"], ["What the NMC asks of a teacher", "academy.html#nmc", "Teacher's Academy", "What the NMC asks promotion eligibility teq publications associate professor assistant professor guide pg teacher bcbr bcme regulations nmc 2025 senior resident indexed scopus pubmed promotion, eligibility and publications: what the nmc asks"], ["Courses, research and looking after yourself", "academy.html#develop", "Teacher's Academy", "Courses and you"], ["The Learning Faculty", "learning.html", "Room", "Keep learning A knowledge check with confidence, what I no longer teach, keeping lectures current, questions residents asked, 52 weeks."], ["Keep learning", "learning.html#cycle", "The Learning Faculty", "Keep learning"], ["A knowledge check, with confidence", "learning.html#check", "The Learning Faculty", "Knowledge check"], ["What I no longer teach", "learning.html#unlearn", "The Learning Faculty", "No longer taught academic currency half-life outdated living curriculum superseded keeping current: what i no longer teach"], ["Keeping your lectures current", "learning.html#register", "The Learning Faculty", "Lecture register"], ["From evidence to teaching", "learning.html#bridge", "The Learning Faculty", "Evidence to teaching"], ["What changed in my teaching", "learning.html#transfer", "The Learning Faculty", "What changed"], ["What did they ask me today?", "learning.html#asked", "The Learning Faculty", "What they asked"], ["The 52-week teacher", "learning.html#weeks", "The Learning Faculty", "52 weeks"], ["Intellectual challenges", "learning.html#challenge", "The Learning Faculty", "Challenges"], ["Practice Lab", "lab.html", "Room", "Practise teaching Virtual residents, dilemmas, difficult topics, one concept five ways, and how residents misunderstand."], ["Virtual residents", "lab.html#residents", "Practice Lab", "Virtual residents simulator difficult conversation resident challenges anxious conflict difficult teaching conversations to practise"], ["Educational dilemmas", "lab.html#dilemmas", "Practice Lab", "Dilemmas"], ["Teaching difficult topics", "lab.html#topics", "Practice Lab", "Difficult topics"], ["One concept, five ways", "lab.html#fiveways", "Practice Lab", "Five ways"], ["How residents misunderstand", "lab.html#misconceptions", "Practice Lab", "Misconceptions"], ["Education Research Desk", "edresearch.html", "Room", "Education research Studying your own teaching: from a problem to a question, designs, measures, whether a toolkit like this works, ethics with your own residents, a protocol, reading and writing up."], ["From good teaching to scholarship", "edresearch.html#start", "Education Research Desk", "Scholarship"], ["From a teaching problem to a question", "edresearch.html#question", "Education Research Desk", "A question"], ["Designs that fit a department", "edresearch.html#designs", "Education Research Desk", "Designs"], ["Measuring what matters", "edresearch.html#measure", "Education Research Desk", "Measures"], ["Does a toolkit like this work?", "edresearch.html#toolkit", "Education Research Desk", "Does it work?"], ["Ethics when your participants are your residents", "edresearch.html#ethics", "Education Research Desk", "Ethics"], ["A one-page protocol", "edresearch.html#protocol", "Education Research Desk", "Protocol"], ["Reading education research", "edresearch.html#read", "Education Research Desk", "Reading"], ["Writing it up", "edresearch.html#publish", "Education Research Desk", "Writing it up"], ["Questions worth studying", "edresearch.html#ideas", "Education Research Desk", "Ideas"], ["Notice board", "about.html", "Room", "About and sources What this is and is not, what changed, your data, the proposed review model and every source."], ["Chairing a session: preparation card", "tools.html#f:chairprep", "Form", "Objectives, questions for the presenter and the room, misconceptions, a closing summary. Clinical teaching"], ["Feedback on a seminar or presentation", "tools.html#f:semfb", "Form", "Structure, reasoning, evidence and time, with one strength and one change. Clinical teaching"], ["A role-play brief", "tools.html#f:rolecard", "Form", "Scenario, roles, an observer checklist and debrief questions. Clinical teaching"], ["A co-taught or multidisciplinary session", "tools.html#f:mdtsession", "Form", "Plan a session with psychologists, social workers, nurses or a patient or carer as co-teachers. Clinical teaching"], ["Peer observation of teaching", "tools.html#f:peerobs", "Form", "Two teachers watch each other teach and give developmental feedback. Your own development"], ["Supervision agreement", "tools.html#f:supagree", "Form", "One page, agreed at the start of a posting: objectives, responsibilities, escalation, feedback, records. Supervision"], ["Night-call agreement", "tools.html#f:callagree", "Form", "Who to call, when to call at once, what the resident may decide alone, and the next-day debrief. Supervision"], ["After a night on call: a short debrief", "tools.html#f:postcall", "Form", "Five minutes the next day: what went well, what to do differently, what the department should change. Supervision"], ["Posting induction pack", "tools.html#f:inductpack", "Form", "What a resident needs in the first week of a posting. Supervision"], ["Posting-end review", "tools.html#f:postend", "Form", "What was assessed, strengths, goals still open, opportunities missing, supervision needs next. Supervision"], ["Educational handover to the next supervisor", "tools.html#f:handover", "Form", "Only educational information, through your department's usual channel. Supervision"], ["Supervision audit for one month", "tools.html#f:supaudit", "Form", "A department checks its own supervision, not its residents. Supervision"], ["Request for external supervision", "tools.html#f:extsup", "Form", "A letter asking a colleague elsewhere to supervise what your department cannot. Supervision"], ["Observed clinical encounter", "tools.html#f:minicex", "Form", "A focused encounter you watched, scored 1 to 9, with feedback the same day. Similar in purpose to the mini-CEX and mini-ACE. Workplace assessment"], ["Observed full assessment", "tools.html#f:ace", "Form", "A complete new-patient assessment watched from start to end. Similar in purpose to the ACE. Workplace assessment"], ["Case-based discussion", "tools.html#f:cbd", "Form", "A structured talk about a case the resident managed: reasoning, decisions and the record. Workplace assessment"], ["Observed procedure", "tools.html#f:dops", "Form", "A procedure or task you watched, step by step, against your department's checklist. Workplace assessment"], ["Multisource feedback", "tools.html#f:msf", "Form", "A short form for nurses, psychologists, social workers and peers to rate teamwork and professionalism. Workplace assessment"], ["Review of clinical notes", "tools.html#f:docreview", "Form", "Are the notes accurate, relevant and usable by a colleague at night? Workplace assessment"], ["Assessment of a presentation", "tools.html#f:presassess", "Form", "A case or academic presentation: structure, reasoning, evidence and answering questions. Workplace assessment"], ["Assessment of a journal club", "tools.html#f:jcassess", "Form", "Critical appraisal, not summary. Workplace assessment"], ["Assessment of a resident's teaching", "tools.html#f:teachassess", "Form", "Residents teaching juniors or students. Workplace assessment"], ["Review of psychotherapy skills", "tools.html#f:therapyassess", "Form", "Used by a qualified psychotherapy supervisor, from a session record or recording with consent. Workplace assessment"], ["Review of a reflective piece", "tools.html#f:reflectreview", "Form", "Learning from experience, judged on depth, not on feelings disclosed. Workplace assessment"], ["Logbook verification", "tools.html#f:logreview", "Form", "Checking that the logbook is credible. Sign only what you saw. Workplace assessment"], ["Portfolio review", "tools.html#f:portreview", "Form", "Longitudinal development across the residency. Workplace assessment"], ["Quarterly review", "tools.html#f:qreview", "Form", "Brings the quarter's evidence together. No averaging into one score. Workplace assessment"], ["Viva assessment", "tools.html#f:vivaform", "Form", "For mock or internal vivas: the same areas and opening questions for every candidate. Examinations"], ["Marking guide for a question", "tools.html#f:markguide", "Form", "What earns each mark, so two examiners give the same mark to the same answer. Examinations"], ["Planning a mock examination", "tools.html#f:mockplan", "Form", "Cases, stations, viva panels, examiners, rooms, equipment, the timetable and feedback, on one page. Examinations"], ["Mock examination feedback", "tools.html#f:mockfb", "Form", "A written summary for each resident after a mock. Examinations"], ["Mentor matching worksheet", "tools.html#f:mentormatch", "Form", "Preferences, interests, availability and conflicts, so matches last. Mentoring"], ["First mentor meeting", "tools.html#f:firstmeet", "Form", "Within the first eight to twelve weeks of residency. Mentoring"], ["A mentoring meeting", "tools.html#f:monthagenda", "Form", "Thirty minutes: since last time, now, next. Mentoring"], ["Career planning worksheet", "tools.html#f:career", "Form", "For the resident to fill and bring to a meeting. Mentoring"], ["Mentoring boundaries checklist", "tools.html#f:bound", "Form", "A mentor is not a therapist, a disciplinary officer or an assessor. Mentoring"], ["Returning after leave", "tools.html#f:returnleave", "Form", "A plan for coming back after a long absence, without asking why. Mentoring"], ["Closing a mentoring relationship", "tools.html#f:mentclose", "Form", "At the end of residency, or when a pair changes. Mentoring"], ["Individual educational plan", "tools.html#f:iep", "Form", "A plan made with the resident: the difficulty, the support, how and when to look again. Resident development"], ["Enrichment plan", "tools.html#f:enrich", "Form", "For a resident ready for more than the minimum. Resident development"], ["Evidence across domains", "tools.html#f:evidmap", "Form", "When examination performance and clinical performance disagree, look at each domain on its own evidence. Resident development"], ["Thesis meeting record", "tools.html#f:thesismeet", "Form", "Decisions and who does what by when. No participant data. Thesis and research"], ["Review of a thesis protocol", "tools.html#f:rubprot", "Form", "A rubric for protocol presentations. Thesis and research"], ["Thesis progress review", "tools.html#f:rubprog", "Form", "A rubric for progress presentations. Thesis and research"], ["Review of a final dissertation", "tools.html#f:rubfinal", "Form", "Before submission: question, methods, interpretation, limitations, contribution. Thesis and research"], ["Is the thesis ready to be a paper?", "tools.html#f:rubms", "Form", "From dissertation to manuscript. Thesis and research"], ["Research contribution agreement", "tools.html#f:contrib", "Form", "Who does what, and who will be an author, agreed early. Thesis and research"], ["Our shared expectations", "tools.html#f:consensus", "Form", "The minimum every teacher expects, so residents are not punished for learning from different teachers. The department"], ["The department's annual learning report", "tools.html#f:annualreport", "Form", "What worked, what to improve, stop, preserve and finish. The department"], ["Department memory", "tools.html#f:deptmemory", "Form", "Where good material is kept, so it does not leave with a teacher. The department"], ["When a teacher leaves or goes on long leave", "tools.html#f:continuity", "Form", "A continuity checklist. The department"], ["An education improvement project", "tools.html#f:improve", "Form", "Problem, baseline, a small change, measure, review, refine. The department"], ["Educational opportunity map", "tools.html#f:oppmap", "Form", "What the department can and cannot offer, and the alternatives arranged. The department"], ["Academic meeting minutes", "tools.html#f:minutes", "Form", "Decisions and actions, not a transcript. The department"], ["Can residents learn without fear with me?", "tools.html#f:psychsafe", "Form", "A private reflection. There is no score. Safe learning"], ["Departmental educational charter", "tools.html#f:charter", "Form", "A short charter the department agrees, signs and reviews. Safe learning"], ["Learning from a clinical error", "tools.html#f:errdebrief", "Form", "A non-punitive educational debrief. Not a substitute for the institution's safety process. Safe learning"], ["Repairing a working relationship: a plan", "tools.html#f:repair", "Form", "For a teacher and a resident whose relationship has gone wrong. Safe learning"], ["My first 100 days as a psychiatry teacher", "tools.html#f:first100", "Form", "For new senior residents and assistant professors. Your own development"], ["My development as a psychiatry educator", "tools.html#f:framework", "Form", "Twelve domains, your own rating and one next action each. Not an assessment by anyone. Your own development"], ["Teaching portfolio entry", "tools.html#f:portfolio", "Form", "Make good teaching visible. A personal record, not an official document. Your own development"], ["The teacher's debrief", "tools.html#f:debrief", "Form", "Five minutes after a teaching moment that went badly. Your own development"], ["Noticing my reactions to a resident", "tools.html#f:ctrans", "Form", "Reflective questions. No labels, no diagnosis. Your own development"], ["Learning transfer record", "tools.html#f:transfer", "Form", "Not what you attended: what you changed, and whether it helped. Your own development"], ["What did they ask me today?", "tools.html#f:asked", "Form", "Turn questions you could not answer into your own curriculum. Your own development"], ["Evidence-to-teaching note", "tools.html#f:evnote", "Form", "Is this paper worth bringing into teaching, and how? Your own development"], ["Closing the loop on residents' feedback", "tools.html#f:feedbackclose", "Form", "After you receive feedback on your teaching. Your own development"], ["Residents' feedback to a teacher or the department", "tools.html#f:resfb", "Form", "A blank form for residents. Collect it in a way that protects them. Your own development"], ["Asking a colleague about a teaching problem", "tools.html#f:consult", "Form", "A consultation format for educational problems, not patients. Across colleges"], ["Peer review of a teaching resource", "tools.html#f:peerreview", "Form", "A brief rubric for a teaching plan, an assessment, an OSCE station or a teaching example. Across colleges"], ["Request for a guest session", "tools.html#f:guestreq", "Form", "A letter inviting a teacher from another college. Across colleges"], ["A case for a faculty help clinic", "tools.html#f:helpclinic", "Form", "An educational problem written up for discussion with other teachers. Across colleges"], ["Invitation to an external mentor", "tools.html#f:extmentor", "Form", "When the department cannot provide a mentor in the resident's area of interest. Across colleges"], ["Teaching collaboration letter", "tools.html#f:collab", "Form", "Two departments agree to share teaching. Across colleges"], ["A faculty circle meeting", "tools.html#f:circleplan", "Form", "Check-in, a teaching problem, a practice exercise and what each person will try. Colleagues"], ["Peer coaching between two colleagues", "tools.html#f:coachpair", "Form", "Agree the focus and the rules, then record what was seen and what to try. The notes belong to the teacher who was observed. Colleagues"], ["Welcoming a new colleague: the department's checklist", "tools.html#f:newcolleague", "Form", "Before they arrive, the first week and the first term. The new colleague's own list is in the Teacher's Academy. Colleagues"], ["Preparing to talk with a colleague", "tools.html#f:colconcern", "Form", "What you saw, what you will say, what you hope for, and when you will go further. Nothing here is kept. Colleagues"], ["When teachers disagree: what residents will hear", "tools.html#f:teachdisagree", "Form", "Settle it between teachers, then agree one message for residents and who gives it. Colleagues"], ["Making work here more sustainable: a department conversation", "tools.html#f:deptwell", "Form", "What drains us, what already helps and one change for this term. It is about how work is organised, not anyone's health. Colleagues"], ["Designing or reviewing a fellowship", "tools.html#f:fellowdesign", "Form", "Twelve questions for a DM course or a fellowship, to design it, or to review it each year with the fellows. Fellows and DM residents"], ["Supervision agreement with a fellow", "tools.html#f:fellowagree", "Form", "What the fellow decides alone, discusses first and always calls about; supervising residents; how you meet and give each other feedback. Fellows and DM residents"], ["Observing a fellow supervise", "tools.html#f:supobs", "Form", "Feedback on the supervision itself, not on the case. Fellows and DM residents"], ["Termly review of a fellow", "tools.html#f:fellowreview", "Form", "Evidence, progress against the programme's outcomes, teaching and supervising, research, workload and next steps. It does not declare anyone competent. Fellows and DM residents"], ["Building a service where there is none: a first-year plan", "tools.html#f:servicestart", "Form", "For a fellow about to leave, or a new specialist anywhere: what exists, the first clinic, referrals, teaching others, counting, and asking for more. Fellows and DM residents"], ["From a teaching problem to a research question", "tools.html#f:edq", "Form", "The problem, the learners, what you will change or study, the comparison, the outcome and its level, and whether it can be done. Education research"], ["One-page education research protocol", "tools.html#f:edprotocol", "Form", "Title, background, question, design, participants, what is done, outcomes, numbers, analysis, ethics, timeline, team and where it will go. Education research"], ["Ethics checklist: research with your own residents", "tools.html#f:edethics", "Form", "Power and consent, anonymity, routine data, recordings, review and reporting. Education research"], ["Quick appraisal of an education paper", "tools.html#f:edappraise", "Form", "Ten questions for any education study, before you change your teaching because of it. Education research"], ["Checking a questionnaire before you use it", "tools.html#f:edsurvey", "Form", "Seven design steps and five sources of validity evidence, as a checklist, with translation. Education research"], ["A teaching plan for a busy OPD day", "tools.html#f:opdplan", "Form", "Five minutes before, a little during and ten minutes after. Clinical teaching"], ["Supervising across languages: a plan for one resident", "tools.html#f:langplan", "Form", "Languages, key phrases, help in the first months, interpreting, questions never left to family, fair assessment and learning. Clinical teaching"], ["Our department's position on artificial intelligence", "tools.html#f:aipolicy", "Form", "What is never done, what is allowed, what must be disclosed and when it is reviewed. The department"], ["OSLER-style mark sheet for a psychiatry long case", "tools.html#f:oslermark", "Form", "Ten items adapted for psychiatry from the OSLER: four on the history, three on the mental state, three on investigations, management and judgement. Examinations"], ["An OSPE station", "tools.html#f:ospestation", "Form", "A station without a patient: the task, the materials, the answer key, the marks and who checked them. Examinations"], ["Examiner's checklist", "tools.html#f:examprep", "Form", "Interests to declare, and what to check before, during and after an examination. Examinations"], ["Organising the examination: the convenor's checklist", "tools.html#f:examorg", "Form", "Who does what, from ten weeks before to the debrief, with a plan for when something goes wrong. Examinations"], ["Co-guide's agreement", "tools.html#f:coguide", "Form", "What the guide and the co-guide each do, how drafts move, how disagreements are settled, authorship and what the co-guide signs. Thesis and research"], ["Observed interview: feedback sheet", "tools.html#f:obsint", "Form", "One real interview, watched. Three areas, what went well, two things to work on. Workplace assessment"], ["After a serious incident: our department's plan", "tools.html#f:postplan", "Form", "Who speaks to the resident, who checks, who covers, and when the review is held. Written before it is needed. Safe learning"], ["Case review: thinking and systems", "tools.html#f:casereview", "Form", "One page for a review meeting that asks what the case can teach. Safe learning"], ["Induction: our department's first 30 days", "tools.html#f:inductkit", "Form", "What every new resident gets on day 1, in week 1 and by day 30, and what a late joiner gets. The department"], ["What went well: a note", "tools.html#f:excnote", "Form", "Two lines when a colleague does something well, so that the department can learn from it. The department"], ["Evidence folder: what we keep, and where", "tools.html#f:evidence", "Form", "A termly check of the records a department is commonly asked to show. The department"], ["My first audit: one page", "tools.html#f:auditplan", "Form", "A standard, a small sample, what you found, what changed and when you look again. Across colleges"], ["After a month of use: what helped", "tools.html#f:pilotfb", "Form", "Two minutes, for someone who has used the toolkit for a month in a department that is trying it. Across colleges"], ["A learning goal: observe, practise, observe again", "tools.html#f:lgoal", "Form", "One thing seen, one goal, the practice agreed and the date to look again. Workplace assessment"], ["Senior resident: twelve weeks from resident to teacher", "tools.html#f:srpath", "Form", "Tick each week as you do it, and note three check-ins with a teacher. Your own development"], ["Feedback from residents: our arrangements", "tools.html#f:upward", "Form", "Who collects it, who sees it, the smallest group reported, and how the department replies. The department"], ["You said, we did: a reply to residents", "tools.html#f:yousaid", "Form", "One page that tells residents what was heard, what will change and what cannot. The department"], ["A small teaching experiment", "tools.html#f:teachexp", "Form", "One thing about your own teaching, one change, and what you saw. Nothing about any resident is recorded. Your own development"], ["Resident on district posting: the weekly call", "tools.html#f:drpcall", "Form", "Fifteen minutes a week with a resident who is posted away from the department. Clinical supervision"], ["A reference letter that says something", "tools.html#f:refletter", "Form", "Notes for a letter about a resident: what you saw, for how long, and what you cannot say. Mentoring"], ["Conference plan", "tools.html#f:confplan", "Form", "What you will submit, what the organisers ask for, and what you mean to learn. Academic practice"], ["Choosing a journal", "tools.html#f:journalpick", "Form", "Three candidate journals, the one you choose, and the checks before you submit. Academic practice"], ["Answering reviewers", "tools.html#f:revresp", "Form", "Each comment, what you changed, and where. Academic practice"], ["Reviewing a manuscript", "tools.html#f:peerrev", "Form", "A worksheet for a peer review. Nothing is kept, and nothing from the manuscript should be typed here beyond your own notes. Academic practice"], ["Judging a paper or poster", "tools.html#f:judging", "Form", "One entry, five ratings and a note. Nothing is kept: the organisers' own system holds the record. Academic practice"], ["Is this opportunity for me?", "tools.html#f:oppfit", "Form", "A fellowship, an award, a grant or a course: what it asks, what it gives, and whether it fits where you are going. Academic practice"], ["One application: the plan", "tools.html#f:applplan", "Form", "Every document, who provides it, and a date for each, counted back from the deadline. Academic practice"], ["An academic CV: what goes where", "tools.html#f:cvcheck", "Form", "The sections a reader looks for, in the order they look, and a check before it goes out. Academic practice"], ["An interview: five answers to prepare", "tools.html#f:intprep", "Form", "For a senior resident post, a fellowship or a faculty post. Write the answers, then say them aloud. Academic practice"], ["Reviewing a conference abstract", "tools.html#f:absrev", "Form", "One abstract, five ratings and a recommendation. Nothing is kept: the organisers' system holds the record. Academic practice"], ["Reviewing a symposium or workshop proposal", "tools.html#f:symprev", "Form", "Does the session hang together, and will the audience leave able to do or decide something? Academic practice"], ["Before I review or judge: conflicts of interest", "tools.html#f:coicheck", "Form", "Seven questions to ask yourself before you open the abstracts. Academic practice"], ["Scientific programme: the blueprint", "tools.html#f:progblue", "Form", "What the meeting is for, who it is for, and how the hours are shared, before any speaker is invited. Academic practice"], ["A first grant: the proposal on one page", "tools.html#f:grant1", "Form", "Ten boxes to fill before you open the funder's form. Academic practice"], ["My promotion file", "tools.html#f:promofile", "Form", "Years in post, publications with their indexing checked, courses completed, and the papers to keep. Your own development"], ["Reviewer's route", "review.html", "Tool", "For reviewers of this draft: a verdict and a comment for each section, sent back as one file. Across colleges"], ["Back up or restore your data", "about.html#data", "About", "backup restore erase data"], ["Sources", "about.html#sources", "About", "references sources nmc pgmer ips itop"], ["What the papers say: the 65 papers behind the notes in the rooms", "about.html#evidence", "About", "evidence papers references research literature studies citation journal what the papers say"], ["Find the fault: twelve chatbot answers, each with one error", "department.html?at=dr-fault#ai", "Tool", "ai chatbot artificial intelligence fabricated invented reference statistics exercise teaching hour find the fault"], ["Heard, not yet read: claims parked until the source is read", "learning.html?at=dr-heard#bridge", "Tool", "conference claim heard podcast social media evidence hold verify source"], ["Show me around: a tour in five stops", "index.html?tour=1", "Tool", "tour show me around new here first visit how to use guide help start"], ["The 45-second film: what this toolkit is", "index.html?film=1", "Film", "film video teaser watch introduction launch what is this minute"], ["How to fill the two-minute feedback card: a 20-second film", "assessment.html?how=form#observe", "Film", "film video how to feedback form card two minute observe fill"], ["How to keep a backup: a 20-second film", "about.html?how=backup#data", "Film", "film video how to backup back up save restore new phone move device copy"]];/* /GEN:STATIC */
  function loadData() {
    return new Promise(function (res) {
      if (window.DWW_DATA) return res(window.DWW_DATA);
      var s = document.createElement('script'); s.src = 'curriculum.js?v=' + (CFG.version || '');
      s.onload = function () { res(window.DWW_DATA || null); }; s.onerror = function () { res(null); };
      document.head.appendChild(s);
    }).then(function (X) {
      if (window.DWW_CLIN) return X;
      return new Promise(function (res) { var c = document.createElement('script'); c.src = 'clinical.js?v=' + (CFG.version || ''); c.onload = c.onerror = function () { res(X); }; document.head.appendChild(c); });
    });
  }
  var INDEX = null;
  function buildIndex(X) {
    INDEX = STATIC.slice();
    if (X) {
      X.seminars.forEach(function (x) { INDEX.push([x.t, 'teaching.html#teach:' + x.id, 'Facilitator guide', (x.o || []).join(' ')]); });
      X.journals.forEach(function (x) { INDEX.push([x.t, 'teaching.html#teach:' + x.id, 'Facilitator guide', x.f || '']); });
      X.cases.forEach(function (x) { INDEX.push([x.t, 'teaching.html#teach:' + x.id, 'Facilitator guide', x.b || '']); });
      X.skills.forEach(function (x) { INDEX.push([x.t, 'teaching.html#teach:' + x.id, 'Facilitator guide', x.w || '']); });
    }
    (D.EXTRA_INDEX || []).forEach(function (e) { INDEX.push(e); });
  }
  /* What residents type on the ward: abbreviations and other names for the same thing. A word listed here is searched as its alternatives. */
  var SYN = {
    ai: [' ai ', ' ai,', 'artificial intelligence', 'chatbot'], chatgpt: ['chatbot', 'artificial intelligence'], chatbot: ['chatbot', 'artificial intelligence'], coach: ['coach'], coaching: ['coach'], conference: ['conference', 'heard'], claim: ['claim', 'heard'], papers: ['papers say', 'paper'], hallucination: ['find the fault', 'chatbot'],
    ocd: ['obsessive'], ect: ['electroconvulsive', ' ect'], mse: ['mental status', 'mental state', 'mse'], nms: ['neuroleptic malignant'], mhca: ['mental healthcare act', 'the act'], mha: ['mental healthcare act'],
    cbt: ['cognitive behav', 'cbt'], adhd: ['adhd', 'attention-deficit', 'attention deficit'], asd: ['autis'], autism: ['autis'], idd: ['intellectual disab'], sld: ['learning disorder', 'learning disab'],
    dsh: ['self-harm', 'self harm', 'suicid'], suicide: ['suicid'], suicidal: ['suicid'], bpad: ['bipolar'], bipolar: ['bipolar', 'mania'], mdd: ['depress'], depression: ['depress'], gad: ['generalised anxiety', 'anxiety'],
    ptsd: ['post-traumatic', 'posttraumatic', 'trauma'], eps: ['extrapyramidal', 'dystonia', 'movement disorder'], dts: ['delirium tremens', 'alcohol withdrawal'], ads: ['alcohol'], sud: ['substance'],
    clp: ['liaison'], liaison: ['liaison', 'referral'], drp: ['district residency'], dmhp: ['district mental health'], jc: ['journal club'], rct: ['randomi'], iec: ['ethics committee', 'ethics'], ctri: ['trials registry', 'ctri', 'registration'],
    lama: ['against medical advice', 'leave against', 'discharge'], dama: ['against medical advice', 'discharge'], sbar: ['sbar', 'call a senior', 'call to'], ipass: ['i-pass', 'handover'], handoff: ['handover'], handing: ['handover'],
    ssri: ['antidepress'], cloz: ['clozapine'], fep: ['first-episode', 'first episode'], scz: ['schizophren'], schizophrenia: ['schizophren'], dissertation: ['thesis', 'dissertation'], synopsis: ['protocol', 'synopsis'],
    mmse: ['cognitive', 'hmse', 'moca'], bpsd: ['behavioural and psychological', 'dementia'], pocso: ['pocso', 'abuse'], ndps: ['ndps', 'narcotic'], rpwd: ['rpwd', 'disabilit'], udid: ['disability certif'], opd: ['opd', 'outpatient'],
    wba: ['workplace', 'observed', 'case-based'], cbd: ['case-based discussion', 'case based'], dops: ['observed procedure', 'procedure'], msf: ['multisource', 'multi-source', '360'], minicex: ['observed clinical encounter', 'observed encounter'],
    snapps: ['snapps', 'ward teaching'], omp: ['one-minute preceptor', 'ward teaching'], preceptor: ['preceptor', 'ward teaching'], pbl: ['problem-based', 'case-based'], tbl: ['team-based', 'session'], balint: ['balint', 'group'],
    qi: ['improvement'], cpd: ['learning', 'portfolio', 'development'], epa: ['entrust', 'supervision plan', 'what residents may do alone'], iep: ['educational plan'], remediation: ['educational plan', 'difficulty', 'stalls'],
    nbe: ['dnb', 'nbems'], dnb: ['dnb', 'nbems'], osce: ['osce', 'short case', 'mock'], mcq: ['mcq', 'question'], notes: ['note'], summary: ['summary'], certificate: ['certificate', 'letter'], stats: ['statistic', 'sample size'],
    burnout: ['burnout', 'wellbeing', 'heavy week', 'needs support', 'some support'], tired: ['heavy week', 'wellbeing', 'rest'], leave: ['leave'], logbook: ['logbook', 'log '], roster: ['roster', 'rota'], rota: ['roster', 'rota']
  };
  function alts(t) { var s = SYN[t]; return s ? (s.indexOf(t) < 0 && t.length > 4 ? s.concat([t]) : s) : [t]; }
  /* Small words dropped from a search typed as a sentence, so that "I do not know how to start my thesis" finds the thesis tools. */
  var STOP = {}; "i i'm im a an the to my me do don't dont does not no how what when where why is am are was can can't cant cannot could need want have has had with for of in on at and or it this that these know should would we our be been get got about some any just very really please help".split(' ').forEach(function (w) { STOP[w] = 1; });
  function runSearch(q) {
    var words = q.toLowerCase().replace(/[?!.,;:"]/g, ' ').split(/\s+/).filter(Boolean), kept = words.filter(function (w) { return !STOP[w]; });
    var toks = (kept.length ? kept : words).map(alts); if (!toks.length || !INDEX) return [];
    var out = [];
    INDEX.forEach(function (e) {
      var title = e[0].toLowerCase(), all = ' ' + title + ' ' + (e[3] || '').toLowerCase();
      if (!toks.every(function (al) { return al.some(function (t) { return all.indexOf(t) >= 0; }); })) return;
      var sc = toks.reduce(function (a, al) { var best = 0; al.forEach(function (t) { var i = title.indexOf(t.trim()); best = Math.max(best, i === 0 ? 4 : i > 0 ? 2 : 0); }); return a + best; }, 0) + (e[2] === 'Tool' ? 1 : 0);
      out.push([sc, e]);
    });
    out.sort(function (a, b) { return b[0] - a[0]; });
    return out.slice(0, 14).map(function (x) { return x[1]; });
  }
  D.runSearch = function (q) { if (!INDEX) buildIndex(window.DWW_DATA); return runSearch(q); };
  /* A misspelt word. When a search finds nothing, each word that matches nothing by itself is swapped for the nearest word the toolkit knows, and the search says which word it used. Written for this toolkit; no outside library.
     The rules are strict on purpose, so that a correctly spelt word is left alone: five letters or more; the same first letter; one slip (two in a word of eleven letters or more); the whole word, not the start of one; and never a word on the list below.
     The list holds real words that sit that close to a search word: words from the toolkit's own text, and words from the commonest English words. The second group was picked out with the help of SCOWL (Spell Checker Oriented Word Lists), sizes 10 and 20. Its notice, which stays with this list:
     Copyright 2000-2016 by Kevin Atkinson. Permission to use, copy, modify, distribute and sell these word lists, the associated scripts, the output created from the scripts, and its documentation for any purpose is hereby granted without fee, provided that the above copyright notice appears in all copies and that both that copyright notice and this permission notice appear in supporting documentation. Kevin Atkinson makes no representations about the suitability of this array for any purpose. It is provided "as is" without express or implied warranty. */
  var REAL_WORDS = 'abuser accents addition additions adopt adopted aiims along amuse apple arena assets attribution audio aware baked bashed basis beard beside biased binding bitter black bland blink bloody bones booth bores boring brien brush built butter cabled cakes caller calmed carrier carter caste castes casts cater cease ceases celebrating celebration cells chain chaining chance chances chapter charged charges chari charm chars chase chases cheat cheek choir chuck chucked chucking chucks clarification clash clashes clause clauses clean clues coarse coast coding coincidence committed competed compilation compression concert conservation consolation contend contest convictions coping costa county covert crass crises crisps crops curry curse dalys daring death decade decades decode decodes designating devise distract doing drags drama drift drifts drops drums dusty eighth eighty eraser eternal exclamation exits experts exploration exploratory factory fairy farther fatness faulty fender filmv fines finger firms fiver flame flapped flood flour folded follows formication forum fraud freed froom fully funded garbling generic genre giant giles glowing goody gopal grace grady grand grands grave groping guess hanging hangover heading heart heating helper herring holes homer ideal ideals imagine impatient inane indeed indent injections integration intend intersection intersections intervening inverted invested isaac jains joined joint joints lager laser latter layer leading leaned leaning learnt least libel liking lining litter lived livest locking locks loner loses lover loves loving loyal lunch madrs magic maker master masters mayor meant median mediation merry messed messing metal mined misled modal modes moher morality morning mouth movie mutter mutters neher nodes norman noses noting novice paces packed paint palace papez parks parsed parsons party paste pasted patent patil peace pearson plane planes plant planting plants plate plates plays plots plugs police porter porters posing powder preventing processor processors professions projection prone prosecution prospective quite rabid racing ranting raped raping rater raving realm reddy relaxed relies remove render rending repent resort resorted resorting resorts reworded rewording rises rolls roots routing routs ruining ruler rulers safer sales scare scared scares scaring scope scorers scream seats sects seeing seeks seeming seems semen sensor settling sexes shade shades shake shakes shaking shall shame shames shaming shaped shaping sharp sharpe sheep sheer shell shirt shoot shopping shops shore shout shown sides simple simulation simulations sings sites sitting sixes skull slave slices smart smell snaps sneaks snores spare spelt spend spent spill stack stair stake stakes stale stare stared stares staring stark starring stars startling starving stating stays steam steep stepping stick stock stole stored stores streak struck sweep sweet swore tacking tacks taken taker taking tanks tapes tasting teased testes thank thanking theme thick thinks thorough threat threw tiger tiring toddy track trade trail trailing trails transaction tread treaty triad tribal trick tried turned tying unable undid users valves verses waist waiting white whole woken woods worded wording world worlds worms worthy wright writer';
  var VOCAB = null, VOCAB_OF = null, HAY = null, REAL = null;
  function vocab() {
    if (VOCAB && VOCAB_OF === INDEX) return VOCAB;
    var seen = {}; VOCAB = {}; VOCAB_OF = INDEX;
    var add = function (s) { String(s || '').toLowerCase().split(/[^a-z]+/).forEach(function (w) { if (w.length < 4 || STOP[w]) return; if (seen[w]) seen[w][1]++; else { seen[w] = [w, 1]; (VOCAB[w.charAt(0)] = VOCAB[w.charAt(0)] || []).push(seen[w]); } }); };
    HAY = INDEX.map(function (e) { add(e[0]); add(e[3]); return ' ' + e[0].toLowerCase() + ' ' + (e[3] || '').toLowerCase(); });
    Object.keys(SYN).forEach(add);
    if (!REAL) { REAL = {}; REAL_WORDS.split(' ').forEach(function (w) { if (w) REAL[w] = 1; }); }
    return VOCAB;
  }
  /* The fewest slips (a letter wrong, missing, extra, or two letters swapped) between a typed word and a known word. More than max gives 9. */
  function slips(a, b, max) {
    var n = a.length, m = b.length, i, j, p2 = null, p1 = [], cur, low, v;
    if (Math.abs(n - m) > max) return 9;
    for (j = 0; j <= m; j++) p1[j] = j;
    for (i = 1; i <= n; i++) {
      cur = [i]; low = i;
      for (j = 1; j <= m; j++) {
        v = Math.min(p1[j] + 1, cur[j - 1] + 1, p1[j - 1] + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1));
        if (i > 1 && j > 1 && a.charCodeAt(i - 1) === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === b.charCodeAt(j - 1)) v = Math.min(v, p2[j - 2] + 1);
        cur[j] = v; if (v < low) low = v;
      }
      if (low > max) return 9;
      p2 = p1; p1 = cur;
    }
    return p1[m];
  }
  function respell(q, raw) {
    if (!INDEX) return '';   /* the search entries are still loading: say nothing yet */
    var words = q.toLowerCase().replace(/[?!.,;:"]/g, ' ').split(/\s+/).filter(Boolean), V = vocab(), changed = false;
    var out = words.map(function (w) {
      if (STOP[w] || w.length < 5 || !/^[a-z]+$/.test(w) || (!raw && REAL[w])) return w;
      var al = alts(w); if (HAY.some(function (h) { return al.some(function (t) { return h.indexOf(t) >= 0; }); })) return w;
      var max = w.length < 11 ? 1 : 2, best = null, bk = null;
      (V[w.charAt(0)] || []).forEach(function (x) {
        var k = x[0], d = slips(w, k, max); if (d > max) return;
        var key = [d, -x[1], k.length], c = 0, i;   /* fewest slips; then the commonest word; then the shortest */
        if (bk) for (i = 0; i < key.length && !c; i++) c = key[i] - bk[i];
        if (!bk || c < 0) { bk = key; best = k; }
      });
      if (best && best !== w) { changed = true; return best; }
      return w;
    });
    return changed ? out.join(' ') : '';
  }
  D.spell = function (q, raw) { if (!INDEX) buildIndex(window.DWW_DATA); return respell(q, raw); };
  function openSearch() {
    D.modal('Search the toolkit', '<input id="sq" type="search" placeholder="What are you trying to do?" autocomplete="off" aria-label="Search"><ul class="sres" id="sres" aria-live="polite"><li class="muted">A task, a topic or a tool. For example: appraisal, roster, mentor, catatonia.</li></ul>');
    var q = document.getElementById('sq'), r = document.getElementById('sres');
    var show = function () {
      var v = q.value.trim(); if (!v) { r.innerHTML = '<li class="muted">A task, a topic or a tool. For example: appraisal, roster, mentor, catatonia.</li>'; return; }
      var hits = runSearch(v), used = '', ft = D.ftFind ? D.ftFind(v) : [];
      if (!hits.length && !ft.length) { used = respell(v); hits = used ? runSearch(used) : []; if (!hits.length) used = ''; else if (D.ftFind) ft = D.ftFind(used); }
      r.innerHTML = (hits.length || ft.length) ? (used ? '<li class="muted sfix">No match for <b>' + D.esc(v) + '</b>. Showing <b>' + D.esc(used) + '</b> instead.</li>' : '') + hits.map(function (e) { return '<li><a href="' + e[1] + '"><span>' + D.esc(e[0]) + '</span><small>' + D.esc(e[2]) + '</small></a></li>'; }).join('') + (D.ftList ? D.ftList(ft, hits) : '') : '<li class="muted">Nothing found. Try a shorter word.</li>';
    };
    q.addEventListener('input', show);
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = r.querySelector('a'); if (a) location.href = a.getAttribute('href'); } });
    r.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a) { D.closeModal(); var h = a.getAttribute('href'); if (h.split('#')[0] === here) { setTimeout(function () { location.href = h; if (h.indexOf('#') < 0) location.reload(); }, 0); } } });
    loadData().then(function (X) { buildIndex(X); show(); });
    if (D.ftLoad) D.ftLoad().then(function () { if (document.getElementById('sq') === q) show(); });
    q.focus();
  }
  D.openSearch = openSearch;
  var top = document.querySelector('.top .wrap');
  if (top) {
    var sb = document.createElement('button');
    sb.type = 'button'; sb.className = 'srch'; sb.setAttribute('aria-label', 'Search the toolkit');
    sb.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span>Search</span>';
    sb.addEventListener('click', openSearch);
    top.appendChild(sb);
    document.addEventListener('keydown', function (e) { if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); openSearch(); } });
  }

  /* ---------- offline use, outside Claude ---------- */
  try {
    if ('serviceWorker' in navigator && location.protocol === 'https:' && !D.inClaude && !/claude/i.test(location.hostname)) {
      window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
    }
  } catch (e) {}
})();

/* ---- MORE: the place you were last in, and a look at a backup before it is restored.
   Shared by both editions. The last place is kept with the display settings, on this device only, and can be forgotten from the home page. ---- */
(function () {
  var D = window.DWW; if (!D || !D.store) return;
  var UI = D.ui || (D.ui = D.store.get('ui', null) || {});
  var file = location.pathname.split('/').pop() || 'index.html';

  /* The place the reader is in: the page, and the tab if the address names one. */
  function place(full) {
    var h = (location.hash || '').slice(1), id = h.split(':')[0], tab = null;
    [].forEach.call(document.querySelectorAll('#tabs a[href^="#"]'), function (a) { if (!tab && id && a.getAttribute('href') === '#' + id) tab = a; });
    var room = ((document.querySelector('h1') || {}).textContent || document.title || '').trim();
    return { u: file + (full ? (h ? '#' + h : '') : (tab ? '#' + id : '')), t: (room + (tab ? ': ' + tab.textContent.trim() : '')).slice(0, 120) };
  }
  function note() {
    var p = place(true);
    UI.last = { u: p.u, t: p.t, d: D.iso(D.today()) };
    var q = place(false);
    UI.recent = [q].concat((Array.isArray(UI.recent) ? UI.recent : []).filter(function (x) { return x && x.u !== q.u; })).slice(0, 6);
    D.store.set('ui', UI);
  }
  if (file !== 'index.html') { note(); window.addEventListener('hashchange', note); }

  var el = document.getElementById('resume'), L = UI.last;
  if (el && L && typeof L.u === 'string' && /^[a-z0-9]+\.html(#[\w:.\-]*)?$/i.test(L.u) && D.parseD(L.d) && D.days(D.parseD(L.d), D.today()) <= 30) {
    el.innerHTML = 'Continue where you left off: <a href="' + D.esc(L.u) + '">' + D.esc(L.t || 'the last page you opened') + '</a> <button type="button" class="link" id="resumeX">Forget this</button>';
    el.hidden = false;
    document.getElementById('resumeX').addEventListener('click', function () { delete UI.last; D.store.set('ui', UI); el.hidden = true; });
  }

  /* iPhone and iPad: Safari can clear what a site has saved after seven days without a visit, unless the site is on the Home Screen.
     Say so once, on the home page, to people who chose to keep their work on this device. */
  var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var onHome = window.navigator.standalone === true || !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  if (el && ios && !onHome && !UI.iosOk && D.device && D.device() === 'own') {
    var note1 = document.createElement('div'); note1.className = 'iosnote'; note1.setAttribute('role', 'note');
    note1.innerHTML = '<b>On an iPhone or iPad.</b> Safari can clear what you have saved here if you do not open this site for seven days. Add it to your Home Screen (the Share button, then Add to Home Screen), and save a backup now and then. <a href="about.html#data">Back up</a> <button type="button" class="link" id="iosOk">I have done this</button>';
    el.parentNode.insertBefore(note1, el);
    document.getElementById('iosOk').addEventListener('click', function () { UI.iosOk = true; D.store.set('ui', UI); note1.parentNode.removeChild(note1); });
  }

  /* About page: the facts that go out of date (config.js, facts), and today's date for the citation. */
  var fb = document.getElementById('factsBox'), FACTS = (D.CFG && D.CFG.facts) || [];
  if (fb) {
    var t0 = D.today();
    fb.innerHTML = FACTS.length ? '<ul class="factlist">' + FACTS.map(function (f) {
      var d = f.d ? D.parseD(f.d) : null, stale = !d || D.days(d, t0) > 365;
      return '<li><b>' + D.esc(f.t) + '</b><span>Used in: ' + D.esc(f.where || '') + '</span><span>Source: ' + D.esc(f.src || '') + '</span><span>' +
        (d ? 'Last checked ' + D.esc(D.fmt(d)) + '. ' + D.esc(f.how || '') : '') + (stale ? ' <span class="flag">' + (d ? 'Over a year ago: check again' : 'Not checked since it was written') + '</span>' : '') + '</span></li>';
    }).join('') + '</ul>' : '<p class="muted">None listed.</p>';
  }
  var cd = document.getElementById('citeDate');
  if (cd) { var t1 = D.today(); cd.textContent = t1.getFullYear() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][t1.getMonth()] + ' ' + t1.getDate(); }

  /* Show what a backup file holds, and what it would change here, before anything is written. */
  D.restoreAsk = function (text) {
    var o = null, mine = '';
    try { o = JSON.parse(text); } catch (e) { o = null; }
    if (!o || !o.data || typeof o.data !== 'object' || Array.isArray(o.data)) throw new Error('Not a toolkit backup');
    try { mine = JSON.parse(D.backupText()).app || ''; } catch (e) { mine = ''; }
    if (o.app && mine && o.app !== mine) {
      D.modal('This backup is from the other edition', '<p>This file was saved from ' + (/faculty/i.test(o.app) ? 'the Faculty Edition' : 'the PG Edition') + '. Open that edition and restore it there.</p><p>Nothing has been changed on this device.</p>');
      return;
    }
    var skip = ['meta', 'ui'], cur = D.store.all();
    var parts = Object.keys(o.data).filter(function (k) { return skip.indexOf(k) < 0; });
    var nw = 0, ch = 0, same = 0;
    parts.forEach(function (k) { if (!(k in cur)) nw++; else if (JSON.stringify(cur[k]) === JSON.stringify(o.data[k])) same++; else ch++; });
    var stay = Object.keys(cur).filter(function (k) { return skip.indexOf(k) < 0 && !(k in o.data); }).length;
    var when = o.saved ? new Date(o.saved) : null, wtxt = when && !isNaN(when.getTime()) ? 'Saved on ' + D.esc(D.fmt(when)) + '. ' : '';
    var n = function (x, one, many) { return '<li><b>' + x + '</b> ' + (x === 1 ? one : many) + '</li>'; };
    D.modal('Restore this backup?',
      '<p>' + wtxt + 'The file holds ' + parts.length + (parts.length === 1 ? ' part' : ' parts') + ' of your work.</p><ul>' +
      n(nw, 'part is new to this device', 'parts are new to this device') +
      n(ch, 'part will replace what is here now', 'parts will replace what is here now') +
      n(same, 'part is the same as here', 'parts are the same as here') +
      n(stay, 'part on this device is not in the file, and will stay as it is', 'parts on this device are not in the file, and will stay as they are') +
      '</ul>' + (ch ? '<p>What is replaced cannot be brought back unless you save this device first.</p>' : '<p>Nothing on this device will be overwritten.</p>'),
      [{ label: 'Cancel' },
       { label: 'Save this device first', fn: function () { D.saveBackup(); return true; } },
       { label: 'Restore', primary: true, fn: function () { D.restoreText(text); D.toast('Backup restored'); setTimeout(function () { location.reload(); }, 900); } }]);
  };
  /* ---- My shelf: places the reader has saved, kept with the display settings on this device. ---- */
  var FAVMAX = 12, OKU = /^[a-z0-9]+\.html(#[\w:.\-]*)?$/i;
  function favs() { if (!Array.isArray(UI.favs)) UI.favs = []; return UI.favs; }
  var anchor = document.getElementById('tabs') || document.querySelector('.pagehead');
  if (anchor && file !== 'index.html' && file !== 'start.html') {
    var row = document.createElement('p'); row.className = 'favrow noprint';
    row.innerHTML = '<button type="button" class="small" id="favBtn" aria-pressed="false">Save this place</button><button type="button" class="small" id="remBtn">Remind me</button><button type="button" class="small" id="clsBtn">Classroom view</button><span class="small muted" id="favMsg" role="status"></span>';
    anchor.parentNode.insertBefore(row, anchor.nextSibling);
    var favB = document.getElementById('favBtn'), favM = document.getElementById('favMsg');
    var paint = function () {
      var p = place(false), on = favs().some(function (x) { return x && x.u === p.u; });
      favB.setAttribute('aria-pressed', on ? 'true' : 'false'); favB.textContent = on ? 'Saved to my shelf' : 'Save this place';
    };
    favB.addEventListener('click', function () {
      var p = place(false), L = favs(), i = -1;
      L.forEach(function (x, k) { if (x && x.u === p.u) i = k; });
      if (i >= 0) { L.splice(i, 1); favM.textContent = 'Removed from your shelf.'; }
      else if (L.length >= FAVMAX) { favM.textContent = 'Your shelf holds ' + FAVMAX + ' places. Remove one on the home page first.'; return; }
      else { L.push(p); favM.textContent = 'Saved. Your shelf is on the home page.'; }
      D.store.set('ui', UI); paint();
    });
    window.addEventListener('hashchange', function () { favM.textContent = ''; paint(); });
    paint();
  }
  if (el) {
    var shelf = document.createElement('p'); shelf.className = 'resume myshelf'; shelf.id = 'myshelf'; shelf.hidden = true;
    el.parentNode.insertBefore(shelf, el.nextSibling);
    var drawShelf = function () {
      var L = favs().filter(function (x) { return x && typeof x.u === 'string' && OKU.test(x.u); });
      shelf.hidden = !L.length;
      shelf.innerHTML = L.length ? '<b>My shelf</b>' + L.map(function (x) {
        return '<span class="shelfi"><a href="' + D.esc(x.u) + '">' + D.esc(x.t || x.u) + '</a><button type="button" class="link" data-unfav="' + D.esc(x.u) + '" aria-label="Remove ' + D.esc(x.t || x.u) + ' from my shelf">Remove</button></span>';
      }).join('') : '';
    };
    shelf.addEventListener('click', function (e) {
      var b = e.target.closest('[data-unfav]'); if (!b) return;
      var u = b.getAttribute('data-unfav'); UI.favs = favs().filter(function (x) { return x && x.u !== u; });
      D.store.set('ui', UI); drawShelf();
    });
    drawShelf();
  }

  /* ---- Form only: on a section that has a form, hide the explanation around it. The review stamp and the form's own caution stay. ---- */
  var fforms = document.querySelectorAll('main section [data-form]');
  if (fforms.length) {
    var fsecs = [];
    [].forEach.call(fforms, function (f) { var s = f.closest('section'); if (s && fsecs.indexOf(s) < 0) fsecs.push(s); });
    fsecs.forEach(function (s) {
      [].forEach.call(s.children, function (c) {
        var keep = c.tagName === 'H2' || c.hasAttribute('data-form') || c.hasAttribute('data-stamp') || c.hasAttribute('data-held') || !!c.querySelector('[data-form]');
        if (!keep) c.classList.add('fo-x');
      });
      var bar = document.createElement('p'); bar.className = 'fo-bar noprint';
      bar.innerHTML = '<button type="button" class="small" data-fo aria-pressed="false">Form only</button><span class="small muted" data-fot></span>';
      var h2 = s.querySelector('h2');
      if (h2 && h2.parentNode === s) s.insertBefore(bar, h2.nextSibling); else s.insertBefore(bar, s.firstChild);
    });
    var setFO = function (on) {
      document.documentElement.classList.toggle('fo', !!on);
      [].forEach.call(document.querySelectorAll('[data-fo]'), function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      [].forEach.call(document.querySelectorAll('[data-fot]'), function (t) { t.textContent = on ? 'The explanation is hidden on every page that has a form. Press again to show it.' : 'Hides the explanation and leaves the form.'; });
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fo]'); if (!b) return;
      UI.formonly = !UI.formonly; D.store.set('ui', UI); setFO(UI.formonly);
    });
    setFO(!!UI.formonly);
  }
  /* ================= 0.20 and 0.12: getting around, and five small tools ================= */
  var HTML = document.documentElement;
  var FACED = /faculty/i.test(((document.querySelector('.edition') || {}).textContent) || '');
  var PUB = FACED ? 'https://suhaschandran4.github.io/Department-Without-Walls-Faculty-Edition/' : 'https://suhaschandran4.github.io/Department-without-walls/';
  var HOMEP = file === 'index.html';
  var VER = (D.CFG || {}).version || '';
  var IDS2 = /\b(\d{6,}|uhid|ip no|op no|mrd|aadhaar)\b/i;
  var closeM = function () { var m = document.querySelector('.modal.open'); if (m) m.classList.remove('open'); };
  var icon = function (d) { return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var okPlace = function (x) { return x && typeof x.u === 'string' && OKU.test(x.u); };

  /* The first visit is over. The script in the head reads ui.seen on the next page, and on a phone folds the top of the page. */
  if (!UI.seen) { UI.seen = 1; D.store.set('ui', UI); }
  var dbw = document.querySelector('.draftbar .wrap');
  if (dbw) [].slice.call(dbw.childNodes).forEach(function (n) {
    if (n.nodeType === 3 && n.nodeValue.trim()) { var sp = document.createElement('span'); sp.className = 'dbmore'; sp.textContent = n.nodeValue; dbw.replaceChild(sp, n); }
  });

  /* A colour for each wing, carried by the room header, the menu and the room cards. */
  var WING = FACED ? { 'tools.html': 'front', 'about.html': 'front', 'teaching.html': 'clin', 'supervision.html': 'clin', 'therapy.html': 'clin', 'assessment.html': 'assess', 'exams.html': 'assess', 'mentoring.html': 'res', 'development.html': 'res', 'research.html': 'res', 'fellows.html': 'res',
      'department.html': 'dept', 'safe.html': 'dept', 'commons.html': 'dept', 'exchange.html': 'dept', 'academy.html': 'grow', 'learning.html': 'grow', 'lab.html': 'grow', 'edresearch.html': 'grow' }
    : { 'planner.html': 'plan', 'record.html': 'plan', 'seen.html': 'clin', 'cases.html': 'clin', 'practice.html': 'clin', 'labs.html': 'clin', 'postings.html': 'clin', 'academics.html': 'acad', 'thesis.html': 'acad', 'atlas.html': 'acad', 'common.html': 'share', 'teachers.html': 'share' };
  if (WING[file]) document.body.setAttribute('data-wing', WING[file]);
  var tagWing = function (sel) { [].forEach.call(document.querySelectorAll(sel), function (a) { var w = WING[(a.getAttribute('href') || '').split('#')[0]]; if (w) a.setAttribute('data-wing', w); }); };
  tagWing('a.rcard[href], .plan a.room[href]');
  /* The key: each wing's shape and colour beside its name. Faculty home has a heading for each wing; the PG floor plan gets one line under it. */
  [].forEach.call(document.querySelectorAll('h3.wingh'), function (h) {
    var box = h.nextElementSibling, c = box && box.querySelector('a.rcard[data-wing]'); if (!c) return;
    var i = document.createElement('i'); i.className = 'wshape'; i.setAttribute('data-wing', c.getAttribute('data-wing')); i.setAttribute('aria-hidden', 'true'); h.insertBefore(i, h.firstChild);
  });
  var planEl = document.querySelector('.plan');
  if (planEl && !FACED && planEl.querySelector('a.room[data-wing]')) {
    var lg = document.createElement('p'); lg.className = 'winglegend';
    lg.innerHTML = [['plan', 'Planning and record'], ['clin', 'Clinical work'], ['acad', 'Academic work'], ['share', 'With your teachers']].map(function (x) { return '<span><i class="wshape" data-wing="' + x[0] + '" aria-hidden="true"></i>' + x[1] + '</span>'; }).join('');
    planEl.parentNode.insertBefore(lg, planEl.nextSibling);
  }
  /* the floor plan opens in a dialog from the room header and from the bar at the foot: colour its rooms once it is drawn */
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('button.minimap, [data-bb="rooms"]')) setTimeout(function () { tagWing('.modal.open .fplan a[href]'); }, 0); });

  /* All the sections of a room in one list, and the open one kept in view in the strip. */
  var tabsEl = document.getElementById('tabs'), tlinks = tabsEl ? [].slice.call(tabsEl.querySelectorAll('a[href^="#"]')) : [];
  var curTab = function () { var id = (location.hash || '').slice(1).split(':')[0], hit = null; tlinks.forEach(function (a) { if (a.getAttribute('href') === '#' + id) hit = a; }); return hit || tlinks[0] || null; };
  var secOf = function (a) { return a ? document.getElementById(a.getAttribute('href').slice(1)) : null; };
  if (tlinks.length > 3) {
    var asb = document.createElement('button'); asb.type = 'button'; asb.className = 'allsec noprint'; asb.id = 'allSec';
    asb.innerHTML = icon('<path d="M4 6h16M4 12h16M4 18h16"/>') + '<span>All ' + tlinks.length + ' sections</span>';
    tabsEl.parentNode.insertBefore(asb, tabsEl);
    asb.addEventListener('click', function () {
      var c = curTab();
      D.modal('Sections in this room', '<ol class="seclist">' + tlinks.map(function (a) { return '<li><a href="' + a.getAttribute('href') + '"' + (a === c ? ' aria-current="true"' : '') + '>' + D.esc(a.textContent.trim()) + '</a></li>'; }).join('') + '</ol>', [{ label: 'Close' }]);
    });
    var reveal = function () { var c = curTab(); if (!c) return; var r = c.getBoundingClientRect(), t = tabsEl.getBoundingClientRect(); if (r.left < t.left || r.right > t.right) tabsEl.scrollLeft += r.left - t.left - 12; };
    window.addEventListener('load', function () { setTimeout(reveal, 80); });
    window.addEventListener('hashchange', function () { setTimeout(reveal, 40); });
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.modal .seclist a, .modal .shelfsheet a'); if (a) closeM(); });

  /* Previous and next at the foot of each section. */
  if (tlinks.length > 1) {
    var addNav = function (i) {
      var s = secOf(tlinks[i]); if (!s || [].some.call(s.children, function (c) { return c.className === 'secnav noprint'; })) return;
      var pv = tlinks[i - 1], nx = tlinks[i + 1], n = document.createElement('nav'); n.className = 'secnav noprint'; n.setAttribute('aria-label', 'Other sections of this room');
      n.innerHTML = (pv ? '<a class="pv" href="' + pv.getAttribute('href') + '"><small>Previous</small>' + D.esc(pv.textContent.trim()) + '</a>' : '<span></span>') +
        (nx ? '<a class="nx" href="' + nx.getAttribute('href') + '"><small>Next</small>' + D.esc(nx.textContent.trim()) + '</a>' : '<span></span>');
      s.appendChild(n);
    };
    tlinks.forEach(function (a, i) { addNav(i); });
    var again = function () { var c = curTab(); if (c) addNav(tlinks.indexOf(c)); };
    window.addEventListener('load', function () { setTimeout(again, 120); }); window.addEventListener('hashchange', function () { setTimeout(again, 60); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.secnav a'); if (!a) return;
      setTimeout(function () { var el2 = document.getElementById('allSec') || tabsEl, y = el2.getBoundingClientRect().top + window.pageYOffset - 76; window.scrollTo(0, Math.max(0, y)); }, 50);
    });
  }

  /* "On this page" for a section with four or more parts of its own. */
  var calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  [].forEach.call(document.querySelectorAll('main section[id]'), function (s) {
    var hs = [].filter.call(s.children, function (c) { return c.tagName === 'H3'; });
    if (hs.length < 4) return;
    var p = document.createElement('p'); p.className = 'onpage noprint fo-x';
    p.innerHTML = '<b>On this page</b>' + hs.map(function (h, i) { return '<button type="button" data-onp="' + i + '">' + D.esc(h.textContent.trim()) + '</button>'; }).join('');
    s.insertBefore(p, hs[0]);
    p.addEventListener('click', function (e) {
      var b = e.target.closest('[data-onp]'); if (!b) return; var h = hs[+b.getAttribute('data-onp')];
      window.scrollTo({ top: Math.max(0, h.getBoundingClientRect().top + window.pageYOffset - 80), behavior: calm ? 'auto' : 'smooth' });
      h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (err) {}
    });
  });

  /* One line under each section's title: how long it takes, how many sheets it has, and whether what is typed is kept. Worked out from the page itself. */
  var toolLine = function () {
    var s = secOf(curTab()); if (!s || s.hidden) return;
    var h2 = null; [].forEach.call(s.children, function (c) { if (!h2 && c.tagName === 'H2') h2 = c; if (c.className === 'toolline small') h2 = false; });
    if (!h2) return;
    var count = function (t) { return ((t || '').match(/\S+/g) || []).length; };
    var words = count(s.innerText), holders = [].slice.call(s.querySelectorAll('[data-form]'));
    holders.forEach(function (f) { words -= count(f.innerText); });
    var forms = holders.map(function (f) { return (window.DWWF_FORMS || {})[f.getAttribute('data-form')]; }).filter(Boolean);
    var mins = Math.max(1, Math.round(Math.max(0, words) / 180)), t = 'About ' + mins + (mins === 1 ? ' minute' : ' minutes') + ' to read.';
    if (forms.length) {
      var kept = forms.filter(function (f) { return f.keep && f.keep !== 'none'; }).length, one = forms.length === 1;
      t += ' ' + forms.length + (one ? ' sheet' : ' sheets') + ' to fill. ' + (kept === forms.length ? 'What you type in ' + (one ? 'it' : 'them') + ' is kept on this device.' : (kept === 0 ? 'What you type is not kept: download or copy it.' : 'Some sheets are kept on this device and some are not: each one says.'));
      if (forms.some(function (f) { return f.share; })) t += ' A resident and a teacher can pass a sheet to each other as a file.';
    }
    var p = document.createElement('p'); p.className = 'toolline small'; p.textContent = t;
    s.insertBefore(p, h2.nextSibling);
  };
  if (tlinks.length) { window.addEventListener('load', function () { setTimeout(toolLine, 200); }); window.addEventListener('hashchange', function () { setTimeout(toolLine, 120); }); }

  /* Home page: recent places, what is new, and an Install button where the browser offers one. */
  if (el) {
    var rec = (Array.isArray(UI.recent) ? UI.recent : []).filter(okPlace).slice(1, 6);
    if (rec.length) {
      var rp = document.createElement('p'); rp.className = 'resume recentp'; rp.id = 'recent';
      rp.innerHTML = '<b>Recent</b>' + rec.map(function (x) { return '<a href="' + D.esc(x.u) + '">' + D.esc(x.t || x.u) + '</a>'; }).join('');
      var after = document.getElementById('myshelf') || el; after.parentNode.insertBefore(rp, after.nextSibling);
    }
    var news = function () {
      var np = document.createElement('p'); np.className = 'resume whatsnew'; np.id = 'whatsnew';
      np.innerHTML = '<b>New in version ' + D.esc(VER) + '.</b> ' + D.esc((D.CFG || {}).news || '') + ' <a href="about.html#changes">What changed</a> <button type="button" class="link" id="newsOk">Got it</button>';
      el.parentNode.insertBefore(np, el);
      document.getElementById('newsOk').addEventListener('click', function () { UI.ver = VER; D.store.set('ui', UI); np.parentNode.removeChild(np); });
    };
    if (VER) { if (!UI.ver) { if (UI.last) news(); else { UI.ver = VER; D.store.set('ui', UI); } } else if (UI.ver !== VER) news(); }
    var ip = document.createElement('p'); ip.className = 'resume'; ip.id = 'installP'; ip.hidden = true;
    ip.innerHTML = '<button type="button" class="link" id="instBtn" style="margin-left:0">Install this toolkit on this device</button> <span class="small">It then opens like an app, and works without a connection.</span>';
    el.parentNode.insertBefore(ip, el.nextSibling);
    var inst = null;
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); inst = e; ip.hidden = false; });
    window.addEventListener('appinstalled', function () { ip.hidden = true; inst = null; });
    document.getElementById('instBtn').addEventListener('click', function () { if (!inst) return; inst.prompt(); var done = function () { ip.hidden = true; inst = null; }; if (inst.userChoice && inst.userChoice.then) inst.userChoice.then(done, done); else done(); });
  }

  /* A mark in the header when the device is offline. */
  var tw = document.querySelector('.top .wrap');
  if (tw) {
    var om = document.createElement('span'); om.className = 'offmark'; om.setAttribute('role', 'status'); om.hidden = true;
    tw.insertBefore(om, tw.children[1] || null);
    var setOff = function () { var off = navigator.onLine === false; om.textContent = off ? 'Offline: your work is still here' : ''; om.hidden = !off; };
    window.addEventListener('online', setOff); window.addEventListener('offline', setOff); setOff();
  }

  /* The floating Home button has nothing to do on the home page itself. */
  if (HOMEP) { var hf = document.querySelector('.homefab'); if (hf) hf.style.display = 'none'; }

  /* A bar at the foot of a phone screen: home, search, my shelf, rooms. On a phone it takes the place of the menu and the floating Home button. */
  if (file !== 'start.html' && tw) {
    var bb = document.createElement('nav'); bb.className = 'botbar noprint'; bb.setAttribute('aria-label', 'Quick access');
    bb.innerHTML = '<a href="index.html"' + (HOMEP ? ' aria-current="page"' : '') + '>' + icon('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>') + '<span>Home</span></a>' +
      '<button type="button" data-bb="search">' + icon('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>') + '<span>Search</span></button>' +
      '<button type="button" data-bb="shelf">' + icon('<path d="M6 3h12v18l-6-4-6 4z"/>') + '<span>My shelf</span></button>' +
      '<button type="button" data-bb="rooms">' + icon('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>') + '<span>Rooms</span></button>';
    document.body.appendChild(bb); HTML.classList.add('has-bot');
    bb.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bb]'); if (!b) return; var k = b.getAttribute('data-bb');
      if (k === 'search' && D.openSearch) D.openSearch();
      if (k === 'rooms') { if (D.openPlan) D.openPlan(); else location.href = 'index.html'; }
      if (k === 'shelf') {
        var L = favs().filter(okPlace), R = (Array.isArray(UI.recent) ? UI.recent : []).filter(okPlace).slice(0, 5);
        var li = function (x) { return '<li><a href="' + D.esc(x.u) + '">' + D.esc(x.t || x.u) + '</a></li>'; };
        D.modal('My shelf', '<div class="shelfsheet"><h3>Saved</h3>' + (L.length ? '<ul>' + L.map(li).join('') + '</ul>' : '<p class="muted">Nothing saved yet. Open a section and press "Save this place".</p>') +
          '<h3>Recent</h3>' + (R.length ? '<ul>' + R.map(li).join('') + '</ul>' : '<p class="muted">Nothing yet.</p>') + '</div>', [{ label: 'Close' }]);
      }
    });
  }

  /* Remind me: a calendar file for this section. The file holds the section's name and public address, and a note if one is typed. */
  var remB = document.getElementById('remBtn');
  if (remB) remB.addEventListener('click', function () {
    var p = place(false), d0 = D.iso(D.addDays(D.today(), 7));
    D.modal('Remind me', '<p>This saves a calendar file for this section. Open the file to add it to the calendar on your phone or computer. Nothing is sent anywhere.</p>' +
      '<div class="field"><label for="remD">On</label><input type="date" id="remD" value="' + d0 + '"></div>' +
      '<div class="field"><label for="remR">Repeat</label><select id="remR"><option value="">Once</option><option value="WEEKLY">Every week</option><option value="MONTHLY">Every month</option></select></div>' +
      '<div class="field"><label for="remN">A note to yourself (optional)</label><input type="text" id="remN" maxlength="80" placeholder="No names or numbers"></div><p class="small" id="remMsg" role="status" style="min-height:1.3em"></p>',
      [{ label: 'Cancel' }, { label: 'Save the calendar file', primary: true, fn: function () {
        var d = D.parseD(document.getElementById('remD').value), note = document.getElementById('remN').value.trim(), rr = document.getElementById('remR').value, msg = document.getElementById('remMsg');
        if (!d) { msg.textContent = 'Choose a date.'; return true; }
        if (IDS2.test(note)) { msg.textContent = 'That looks like an ID number. Leave it out.'; return true; }
        var ymd = function (x) { return x.getFullYear() + ('0' + (x.getMonth() + 1)).slice(-2) + ('0' + x.getDate()).slice(-2); };
        var ie = function (t) { return String(t).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n'); };
        var title = 'Department Without Walls: ' + (note ? note : p.t), url = PUB + p.u;
        var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//IToP//Department Without Walls//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
          'UID:dww' + Date.now().toString(36) + '@department-without-walls', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''),
          'DTSTART;VALUE=DATE:' + ymd(d), 'DTEND;VALUE=DATE:' + ymd(D.addDays(d, 1)), 'SUMMARY:' + ie(title), 'DESCRIPTION:' + ie(p.t + '\n' + url), 'URL:' + url];
        if (rr) L.push('RRULE:FREQ=' + rr);
        L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + ie(title), 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR');
        (D.saveFile0 || D.saveFile)('Department Without Walls reminder.ics', L.join('\r\n'), 'text/calendar');
      } }]);
  });

  /* Classroom view: one section, large, with nothing else on the screen and a QR code for the room to scan. */
  var clsB = document.getElementById('clsBtn'), wasFull = false;
  var classOff = function () {
    if (!HTML.classList.contains('classroom')) return;
    HTML.classList.remove('classroom');
    ['clsBar', 'clsQr'].forEach(function (i) { var x = document.getElementById(i); if (x) x.parentNode.removeChild(x); });
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); } catch (e) {}
    wasFull = false; if (clsB) clsB.focus();
  };
  var classOn = function () {
    if (HTML.classList.contains('classroom')) return;
    var p = place(false), bar = document.createElement('div'); bar.className = 'clsbar'; bar.id = 'clsBar';
    bar.innerHTML = '<span class="clst"><b>Department Without Walls</b> ' + D.esc(p.t) + '</span><span class="clsd">Draft for review</span><span class="clsbtns"><button type="button" id="clsQrT" aria-pressed="true">Hide the QR code</button><button type="button" id="clsExit">Leave classroom view</button></span>';
    document.body.insertBefore(bar, document.body.firstChild);
    var q = document.createElement('div'); q.className = 'clsqr'; q.id = 'clsQr'; q.innerHTML = '<div id="clsQrPic"></div><p>Open this on your phone</p>';
    document.body.appendChild(q);
    HTML.classList.add('classroom');
    var draw = function () { try { var c = window.qrcode(0, 'M'); c.addData(PUB + p.u); c.make(); document.getElementById('clsQrPic').innerHTML = c.createSvgTag({ cellSize: 4, margin: 2, scalable: true }).replace('<svg ', '<svg role="img" aria-label="QR code for this section" '); } catch (e) {} };
    if (window.qrcode) draw(); else { var sc = document.createElement('script'); sc.src = 'qr.js?v=' + encodeURIComponent(VER); sc.onload = draw; document.head.appendChild(sc); }
    try { if (HTML.requestFullscreen) { var fr = HTML.requestFullscreen(); if (fr && fr.catch) fr.catch(function () {}); } } catch (e) {}
    window.scrollTo(0, 0);
    document.getElementById('clsExit').addEventListener('click', classOff);
    document.getElementById('clsQrT').addEventListener('click', function () { q.hidden = !q.hidden; this.setAttribute('aria-pressed', q.hidden ? 'false' : 'true'); this.textContent = q.hidden ? 'Show the QR code' : 'Hide the QR code'; });
    document.getElementById('clsExit').focus();
  };
  if (clsB) {
    clsB.addEventListener('click', classOn);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.querySelector('.modal.open')) classOff(); });
    document.addEventListener('fullscreenchange', function () { if (document.fullscreenElement) wasFull = true; else if (wasFull) classOff(); });
  }
})();

/* ---- EVIDENCE: what the papers say. Shared by both editions. Made by build/mk_evidence.py from the list checked on 14 December 2026; edit that file, not this one. ---- */
(function () {
  'use strict';
  var D = window.DWW || {};
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var G = ["Postgraduate psychiatry training in India", "Teachers of psychiatry in India", "Psychiatry training elsewhere", "Residency training in general", "Developing teachers"];
  /* n, authors, title, journal, year and place, doi, read in full (1) or abstract only (0), group */
  var R = [
    [1, "Singh OP", "Postgraduate psychiatry training in India: National Medical Commission competency-based PG curriculum", "Indian Journal of Psychiatry", "2022;64(4):329-330", "10.4103/indianjpsychiatry.indianjpsychiatry_426_22", 0, 0],
    [2, "Seervi A, et al", "Transforming Psychiatry Residency Training in India: From Expansion to Competency-based Medical Education", "Annals of Indian Psychiatry", "2026", "10.4103/aip.aip_269_25", 0, 0],
    [3, "Kar SK", "Competency-based medical education in India: Barriers in implementation in psychiatry", "Odisha Journal of Psychiatry", "2022;18(2):65-66", "10.4103/ojp.ojp_5_23", 0, 0],
    [4, "Kumar A, et al", "An appraisal of psychotherapy training during psychiatry residency program in India: A national survey", "Indian Journal of Psychiatry", "2024;66(4):373-380", "10.4103/indianjpsychiatry.indianjpsychiatry_24_23", 1, 0],
    [5, "Kumar A, et al", "What We Know, We See and Do: Formative Assessments Practices of Psychiatry: Postgraduate Residency from a General Hospital Psychiatry Unit in India", "Indian Journal of Psychological Medicine", "2024;46(5):466-470", "10.1177/02537176241273711", 0, 0],
    [6, "Nebhinani N, et al", "Feedback Framework in Psychiatry Residency Training: A Cross-sectional Survey Amongst Psychiatry Post-graduate Residents of India", "Indian Journal of Psychological Medicine", "2025", "10.1177/02537176251355121", 1, 0],
    [7, "Chauhan VS, et al", "Identifying entrustable professional activities for postgraduation in psychiatry: What should a psychiatrist be able to do?", "Industrial Psychiatry Journal", "2022;31(1):49-55", "10.4103/ipj.ipj_124_21", 1, 0],
    [8, "Ravishankar M, et al", "Competency-based postgraduate training: Mentoring and monitoring using entrustable professional activities with descriptive rubrics for objectivity: A step beyond Dreyfus", "The National Medical Journal of India", "2024;36:176-181", "10.25259/nmji_860_2021", 0, 0],
    [9, "Mehra A, et al", "Psychopathology teaching in residency program: An art losing its shine: Psychiatry trainee residents’ experience", "Archives of Mental Health", "2024;25(2):135-139", "10.4103/amh.amh_211_23", 0, 0],
    [10, "Mehra A, et al", "The Hidden Curriculum in the Postgraduate Psychiatry Trainee Program", "Indian Journal of Psychological Medicine", "2026", "10.1177/02537176261445314", 0, 0],
    [11, "Gupta RK, et al", "Research training needs of psychiatry postgraduates in India: insights from a cross-sectional survey", "European Psychiatry", "2026;69(S1):S388-S389 (conference abstract)", "10.1192/j.eurpsy.2026.10965", 0, 0],
    [12, "Suhas S, et al", "Training Initiative for Psychiatry Post-graduate students (TIPPS): a Unique Early Career Psychiatry Training Initiative in India and Its Response to the COVID-19 Pandemic", "Academic Psychiatry", "2022;46(6):763-768", "10.1007/s40596-021-01570-4", 0, 0],
    [13, "Bhandary RP, et al", "Objective Structured Clinical Examination for Postgraduate Training and Assessment in Psychiatry: Manipal Experience", "Indian Journal of Psychological Medicine", "2023;45(5):533-536", "10.1177/02537176231184599", 0, 0],
    [14, "Suhas S, et al", "Clinical Linguistic Proficiency Program: An Innovation to Bridge Language Incompatibility in the Training of Psychiatric Residents", "Indian Journal of Psychological Medicine", "2024;46(5):480-484", "10.1177/02537176241273749", 0, 0],
    [15, "Sethi MIS, et al", "Benchmarking Large Language Models Against Psychiatry Residents Using Traditional Institutional Assessments", "Indian Journal of Psychological Medicine", "2026", "10.1177/02537176261435658", 1, 0],
    [16, "Sawant NS, et al", "A Retrospective Analysis of the Feedback of the West Zonal Virtual Postgraduate Teaching Program", "Annals of Indian Psychiatry", "2025;9(2):142-146", "10.4103/aip.aip_72_24", 0, 0],
    [17, "Pal A, et al", "Survey of Felt Needs Among Teachers of Psychiatry in Institutes of National Importance (INI) to Improve the Quality of Undergraduate and Postgraduate Training", "Indian Journal of Psychological Medicine", "2024;46(5):439-444", "10.1177/02537176241273919", 1, 1],
    [18, "Singh S, et al", "Felt needs of undergraduate and postgraduate psychiatry teachers in India: Cross-sectional survey across institutes of National Importance (INI) and Non-INIs", "Indian Journal of Psychiatry", "2026;68(10):915-921", "10.4103/indianjpsychiatry_567_26", 1, 1],
    [19, "Akshatha CJ, et al", "Evaluating effectiveness of Indian teachers of psychiatry (IToP)-scholarship for teachers toward enrichment of psychiatry teaching skills (STEPS) training program among psychiatry teachers in India: A cross-sectional study", "Indian Journal of Psychiatry", "2026;68(5):465-469", "10.4103/indianjpsychiatry_1276_25", 1, 1],
    [20, "Kishor M, et al", "Can subject specific teacher’s forum transform medical education in India? The IToP Model", "Indian Journal of Psychiatry", "2024;66(12):1081-1082", "10.4103/indianjpsychiatry.indianjpsychiatry_1060_24", 0, 1],
    [21, "Narasimha VL, et al", "Advances in Psychiatry Training and Faculty Development in India", "Indian Journal of Psychological Medicine", "2024;46(5):391-399", "10.1177/02537176241284348", 0, 1],
    [22, "Verma N, et al", "Research in Psychiatry Medical Education through “MUST Enrich Grant”: A Scoping Review", "Indian Journal of Psychological Medicine", "2024;46(5):382-390", "10.1177/02537176241265742", 0, 1],
    [23, "Bembade S, et al", "Enhancing Teaching Competence Through a Faculty Development Program: Impact of the Basic Course in Medical Education Technology (BCME) Program in a Tertiary Medical Institution", "Cureus", "2025", "10.7759/cureus.82972", 0, 1],
    [24, "Sulena S, et al", "Challenges in Implementing Competency-based Medical Education in India: Stakeholders’ Perspective: A Mixed-method Analysis", "International Journal of Applied & Basic Medical Research", "2024;14(4):225-232", "10.4103/ijabmr.ijabmr_268_24", 0, 1],
    [25, "Pinto da Costa M, et al", "Shaping psychiatry education worldwide: lessons from the past and future directions", "International Review of Psychiatry", "2026;38(1-3):102-111", "10.1080/09540261.2025.2584633", 0, 2],
    [26, "Baenziger K, et al", "Coaching in Postgraduate Competency-Based Medical Education: a Qualitative Exploration of Three Models", "Academic Psychiatry", "2023;47(1):10-17", "10.1007/s40596-022-01628-x", 0, 2],
    [27, "Yan F, et al", "Establishing entrustable professional activities for psychiatry residents in China", "BMC Medical Education", "2023;23(1):623", "10.1186/s12909-023-04583-9", 0, 2],
    [28, "Stephan A, et al", "Entrustable Professional Activities and Learning: The Postgraduate Trainee Perspective", "Academic Psychiatry", "2023;47(2):134-142", "10.1007/s40596-022-01712-2", 0, 2],
    [29, "Cardella L, et al", "Applying a Competency-Based Medical Education Framework to Development of Residents’ Feedback Skills", "Academic Psychiatry", "2024;48(4):329-333", "10.1007/s40596-024-01973-z", 0, 2],
    [30, "Thakur A, et al", "Implementation of structured feedback in a psychiatry residency program in Canada: a qualitative analysis study", "Frontiers in Psychiatry", "2023;14:1276985", "10.3389/fpsyt.2023.1276985", 0, 2],
    [31, "Tanyeri Kayahan S, et al", "Psychotherapy training in psychiatry: a systematic review and narrative synthesis on the supervision experiences of early-career psychiatrists", "Psychiatry Research", "2026;365:117356", "10.1016/j.psychres.2026.117356", 0, 2],
    [32, "Salgado RM, et al", "Psychotherapy training in psychiatry residencies: A review of trainees’ perspectives", "The European Journal of Psychiatry", "2024;38(4):100263", "10.1016/j.ejpsy.2024.100263", 0, 2],
    [33, "Hoo KHR, et al", "Use of Virtual Patients and Related Training Outcomes in Postgraduate Psychiatry Residency Education: A Scoping Review", "Academic Psychiatry", "2026;50(1):64-78", "10.1007/s40596-025-02174-y", 0, 2],
    [34, "Mokhtari S, et al", "Innovative technologies in psychiatry education: a systematic review", "BMC Medical Education", "2026;26(1):1254", "10.1186/s12909-026-09573-1", 0, 2],
    [35, "Richard O, et al", "Simulation training in suicide risk assessment and intervention: a systematic review and meta-analysis", "Medical Education Online", "2023;28(1):2199469", "10.1080/10872981.2023.2199469", 1, 2],
    [36, "Jameyfield EL, et al", "Best practices for teaching verbal de-escalation in health professions education: a systematic review", "Academic Medicine", "2026;101(7):869-881", "10.1093/acamed/wvag026", 0, 2],
    [37, "Bahji A, et al", "Assessing research competency development in Canadian psychiatry residency programs: A systematic review and future directions", "SAGE Open Medicine", "2023;11:20503121231216846", "10.1177/20503121231216846", 0, 2],
    [38, "Mikulich-Gilbertson SK, et al", "Research Literacy in Residency: Development, Implementation, and Outcomes for the Psychiatry Research Methods and Scholarship (PReMS) Curriculum", "Academic Psychiatry", "2026;50(3):287-292", "10.1007/s40596-026-02309-9", 0, 2],
    [39, "Aroori P, et al", "Making the Implicit Explicit: Teaching Clinical Reasoning in Psychiatry", "The Clinical Teacher", "2026;24(1):e70575", "10.1111/tct.70575", 0, 2],
    [40, "Coleman M, et al", "Remote supervision in psychiatry training: Unlocking capacity and technology", "Australasian Psychiatry", "2022;30(6):768-770", "10.1177/10398562221127825", 0, 2],
    [41, "de Mélo Silva Júnior ML, et al", "Individual and residency program factors related to depression, anxiety and burnout in physician residents: a Brazilian survey", "BMC Psychiatry", "2022;22(1):272", "10.1186/s12888-022-03916-0", 1, 2],
    [42, "Chew QH, et al", "Burn-out and relationship with the learning environment among psychiatry residents: a longitudinal study", "BMJ Open", "2022;12(9):e060148", "10.1136/bmjopen-2021-060148", 1, 2],
    [43, "Maguire PA, et al", "Workplace bullying of psychiatric trainees: systematic review", "BJPsych Bulletin", "2025;49(5):315-324", "10.1192/bjb.2024.58", 0, 2],
    [44, "Khan M, et al", "Artificial Intelligence in Psychiatric Graduate Medical Education", "Academic Psychiatry", "2026", "10.1007/s40596-026-02406-9", 0, 2],
    [45, "Abbas MJ, et al", "A comparison of the quality of integrated case formulations produced by UK psychiatric trainees and an artificial intelligence-assisted application", "BJPsych Bulletin", "2026;50(3):217-222", "10.1192/bjb.2025.10160", 0, 2],
    [46, "Zeng J, et al", "Embracing the Future of Medical Education With Large Language Model-Based Virtual Patients: Scoping Review", "Journal of Medical Internet Research", "2025;27:e79091", "10.2196/79091", 0, 2],
    [47, "AlMarzooqi LM, et al", "Residents as Teachers in postgraduate medical education: a structured review of global evidence and emerging gaps", "BMC Medical Education", "2026;26(1):1392", "10.1186/s12909-026-09920-2", 1, 3],
    [48, "Bruton Joe M, et al", "Mentorship Programs in Residency: A Scoping Review", "Journal of Graduate Medical Education", "2023;15(2):190-200", "10.4300/jgme-d-22-00415.1", 0, 3],
    [49, "Shafian S, et al", "The feedback dilemma in medical education: insights from medical residents’ perspectives", "BMC Medical Education", "2024;24(1):424", "10.1186/s12909-024-05398-y", 0, 3],
    [50, "Renting N, et al", "Effectiveness of a supervisor training on quality of feedback to internal medicine residents: a controlled longitudinal multicentre study", "BMJ Open", "2023;13(9):e076946", "10.1136/bmjopen-2023-076946", 1, 3],
    [51, "Özturan İU, et al", "Programmatic assessment and competency development in postgraduate medical education: a systematic review and narrative synthesis", "Frontiers in Medicine", "2026;13:1873126", "10.3389/fmed.2026.1873126", 0, 3],
    [52, "Parsons AS, et al", "A Targeted Clinical Reasoning Remediation Program for Residents and Fellows in Need", "Journal of Graduate Medical Education", "2024;16(4):469-474", "10.4300/jgme-d-23-00822.1", 0, 3],
    [53, "Parris RS, et al", "Effect of Coaching on Trainee Burnout, Professional Fulfillment, and Errors: A Randomized Controlled Trial", "Academic Medicine", "2025;100(8):940-949", "10.1097/acm.0000000000005999", 1, 3],
    [54, "Kiratipaisarl W, et al", "Individual and organizational interventions to reduce burnout in resident physicians: a systematic review and meta-analysis", "BMC Medical Education", "2024;24(1):1234", "10.1186/s12909-024-06195-3", 1, 3],
    [55, "Sumi, et al", "Comparative Efficacy of Interventions for Burnout in Physician Residents: A Systematic Review and Network Meta-Analysis of Randomized Controlled Trials", "JMA Journal", "2026;9(4)", "10.31662/jmaj.2026-0032", 0, 3],
    [56, "Price DW, et al", "The Effect of Spaced Repetition on Learning and Knowledge Transfer in a Large Cohort of Practicing Physicians", "Academic Medicine", "2025;100(1):94-102", "10.1097/acm.0000000000005856", 1, 3],
    [57, "Kohan M, et al", "A systematic review of faculty development programs based on the Harden teacher’s role framework model", "BMC Medical Education", "2023;23(1):910", "10.1186/s12909-023-04863-4", 1, 4],
    [58, "Cotta RMM, et al", "The effectiveness of faculty development programs for training university professors in the health area: a systematic review and meta-analysis", "BMC Medical Education", "2024;24(1):768", "10.1186/s12909-024-05735-1", 0, 4],
    [59, "Van Schalkwyk S, et al", "Disentangling faculty development: A scoping review towards a rich description of the concept and its practice", "Medical Teacher", "2025;47(8):1304-1325", "10.1080/0142159x.2024.2429612", 0, 4],
    [60, "Misky GJ, et al", "Faculty Development in Academic Hospital Medicine: a Scoping Review", "Journal of General Internal Medicine", "2023;38(8):1955-1961", "10.1007/s11606-023-08089-4", 0, 4],
    [61, "Kumar A, et al", "Faculty development programmes in medical education in the Eastern Mediterranean Region: a systematic review", "Eastern Mediterranean Health Journal", "2022;28(5):362-380", "10.26719/emhj.22.014", 0, 4],
    [62, "Walsh AL, et al", "Stronger Together: A Longitudinal Follow-Up Study of Psychiatric Educators Participating in an International Faculty Development Program", "MedEdPublish", "2026;16:131", "10.12688/mep.21878.1", 0, 4],
    [63, "Brode EC, et al", "Faculty Development for the People: Workplace-Based Solutions for Busy Clinicians", "The Clinical Teacher", "2025;22(3):e70073", "10.1111/tct.70073", 0, 4],
    [64, "Bunin JL, et al", "Meeting the needs of clinician-educators: An innovative faculty development community of practice", "The Clinical Teacher", "2022;19(5):e13517", "10.1111/tct.13517", 0, 4],
    [65, "Chadha N, et al", "How do we teach generative artificial intelligence to medical educators? Pilot of a faculty development workshop using ChatGPT", "Medical Teacher", "2025;47(1):160-162", "10.1080/0142159x.2024.2341806", 0, 4]
  ];
  /* page#tab -> [what the papers say, reference numbers] */
  var N = {
    "seen.html#feedback": ["In a survey of 262 Indian psychiatry residents from 84 institutions, 94.7% said a feedback system is necessary, and most wanted feedback in person, from faculty and senior residents. One short practice session improved the feedback that supervisors gave, and the gain lasted six months.", [6, 50, 49, 29, 30]],
    "common.html#observe": ["Being watched at work is the basis of useful feedback, and a recording lets you watch yourself afterwards.", [29, 30]],
    "common.html#super": ["In a trial that randomised 184 trainees, four guided meetings with a trained coach from another department lowered burnout more than mentoring alone. It was one centre, and the group analysed was small.", [53, 26, 48]],
    "record.html#passport": ["An Indian group has listed 167 entrustable activities for psychiatry and rated just over half of them vital. The list came from one centre and has not been tested in use. Trainees elsewhere say such lists help only when supervisors value them.", [7, 8, 27, 28]],
    "atlas.html#cards": ["In a randomised study of 26,258 family physicians and residents, doctors who met their missed questions again later answered 58% of them correctly, against 43% without the repeats. They also did better on reworded questions.", [56]],
    "atlas.html#mistakes": ["In the same study, the questions brought back first were those answered wrongly with high confidence.", [56]],
    "cases.html#therapy": ["In a national survey of 367 psychiatrists, 73.8% had psychotherapy in their curriculum, yet more than half had no separate posting, logbook or evaluation for it, and 95.4% thought their training in it could have been better. Reviews from other countries find supervision uneven.", [4, 31, 32]],
    "cases.html#play": ["Across 96 studies of simulation for suicide risk assessment, the randomised trials showed better attitudes and self-rated skills, and no gain in factual knowledge. De-escalation is best taught with teaching followed by active practice.", [35, 36, 33, 46]],
    "cases.html#reasoning": ["Among trainees referred for help with clinical reasoning in one programme, the commonest weak point was forming early hypotheses.", [52, 39]],
    "cases.html#phenomenology": ["Residents in one Indian report say psychopathology is under-taught at the bedside, and ask for supervised interviews with real patients in the first year.", [9]],
    "labs.html#talk": ["In trials of simulation training, what improved was attitude and self-rated skill, not factual knowledge. The gain comes from saying the words aloud.", [35, 36]],
    "labs.html#research": ["Indian postgraduates report a need for structured research training and mentorship. One residency teaches research methods through resident-led discussion of papers written by its own teachers.", [11, 38, 37, 22]],
    "academics.html#teach": ["A review of 32 studies found that residents carry large teaching loads with no preparation, and that longer programmes outlast single workshops. In an Indian survey, 12.8% of senior residents had any formal training in teaching.", [47, 18, 20]],
    "academics.html#formats": ["One residency teaches research methods through resident-led discussion of papers written by its own teachers. A Canadian review found no tested model of research training to copy.", [38, 37, 11]],
    "academics.html#openclinic": ["Teaching shared between centres has Indian precedents: a national platform led by trainees, and a zonal teaching programme held online. Remote supervision is argued to widen the pool of supervisors.", [12, 16, 40]],
    "common.html#online": ["In one Indian department, three chatbots outscored 25 first-year residents on both theory papers, matched them on one OSCE and varied on the other. The authors conclude that training should stress the skills only a clinician has.", [15, 45, 44]],
    "practice.html#phrases": ["A programme to teach residents the language of their patients has been described from an Indian centre.", [14]],
    "planner.html#nmc": ["Commentaries on the competency-based curriculum warn that a logbook can be filled and signed without the competency behind it, and ask for better training before more seats.", [1, 2, 3, 25]],
    "seen.html#unwritten": ["What nobody tells you has a name, the hidden curriculum: the unwritten norms and role models that shape how a psychiatrist turns out.", [10]],
    "seen.html#hard": ["When training is hard, the cause is often the training. In a survey of 1,419 residents, distress went with long hours, psychological abuse, poor supervision and poor teaching. Among 93 psychiatry residents, burnout went with a poorer view of the place they trained in.", [41, 42]],
    "assessment.html#feedback": ["In a controlled study of 107 supervisors, one short session of practising feedback in a simulated setting raised the quality of their feedback, and the gain was still there at six months. In India, 94.7% of 262 psychiatry residents said a feedback system is necessary.", [50, 6, 49, 29, 30]],
    "assessment.html#methods": ["Programmatic assessment has been studied mostly through what people think of it, not through whether residents become more competent. An OSCE for psychiatry postgraduates has been described from Manipal, and rubrics made entrustment grading more transparent in another Indian report.", [51, 13, 8, 5]],
    "supervision.html#matrix": ["An Indian list of 167 entrustable activities for psychiatry exists, from one centre and not yet tested in use. Trainees elsewhere say such activities help learning only when supervisors value them.", [7, 8, 27, 28]],
    "therapy.html#start": ["Of 367 Indian psychiatrists, more than half had no separate psychotherapy posting, logbook, evaluation or guideline during training. Worldwide, supervision is uneven and limited by the supply and cost of supervisors.", [4, 31, 32]],
    "teaching.html#methods": ["Simulation improves attitudes and self-rated skills more than factual knowledge, and de-escalation is best taught with teaching followed by active practice. The PG Edition has role-play scripts for both, under Case Studio, Play the patient.", [35, 36, 33, 34]],
    "teaching.html#ward": ["Residents in one Indian report say psychopathology is under-taught at the bedside, and ask for supervised interviews with real patients in the first year.", [9, 39]],
    "teaching.html#language": ["A programme to teach residents the language of their patients has been described from an Indian centre.", [14]],
    "mentoring.html#start": ["Most mentorship programmes in residency are judged only by a satisfaction survey taken once. Coaching, which is different from mentoring, now has a randomised trial behind it: see the Coaching tab.", [48, 53, 26]],
    "safe.html#selfcheck": ["Among psychiatry residents, burnout goes with a poorer view of the learning environment; in a large survey, distress went with long hours, psychological abuse and poor supervision. Bullying of psychiatric trainees is reported at worrying levels, in weak studies.", [42, 41, 43]],
    "safe.html#hidden": ["The hidden curriculum shapes professional identity through unwritten norms, the culture of the institution and role models.", [10]],
    "department.html#check": ["Pooled trials of individual interventions for burnout show small effects, and no one intervention is clearly best. The survey evidence points at hours, supervision and teaching, which a department controls.", [54, 55, 41, 42]],
    "department.html#ai": ["In one Indian department, three chatbots outscored 25 first-year residents on both theory papers and did not on the OSCE. A short workshop was enough to start teachers using the tools, with worries about accuracy and privacy.", [15, 45, 44, 65]],
    "development.html#stalls": ["In one published programme for residents referred for help with clinical reasoning, the commonest weak point was forming early hypotheses.", [52, 39]],
    "academy.html#senior": ["In a survey of 214 Indian psychiatry teachers, 12.8% of senior residents had any formal training in teaching, against 65.4% of faculty. A review of 32 studies found that longer programmes outlast single workshops.", [18, 47, 20]],
    "academy.html#develop": ["Of 214 Indian psychiatry teachers, about 82% felt a need for training and a third had any. The IToP scholarship programme was rated 4.83 out of 5 by its 12 respondents, with no comparison group. The basic course of the NMC raised knowledge scores in one report.", [18, 17, 19, 20, 23, 21, 24]],
    "academy.html#nmc": ["Commentaries on the competency-based curriculum warn that a logbook can be filled and signed without the competency behind it. A worldwide overview puts competency-based assessment, structured feedback and mentorship at the centre of psychiatry education.", [1, 2, 3, 25]],
    "learning.html#weeks": ["A review of 119 faculty development programmes found that workshops were the commonest format and that results were mostly reported as learning gains. Reviews recommend programmes that run over time, are hands-on, and come with protected time and mentoring.", [57, 60, 61, 58, 59]],
    "commons.html#circle": ["Communities of practice and workplace-based programmes take faculty development to clinicians who cannot leave the ward for a course.", [64, 63, 62]],
    "exchange.html#network": ["Teaching shared between centres has Indian precedents: a national platform led by trainees, a zonal teaching programme held online, and the IToP forum for teachers of one subject.", [12, 16, 20, 40]],
    "edresearch.html#measure": ["In one regional review, 23 of 54 studies of faculty development stopped at what participants thought of the course, and 4 reached results. Research on the teaching of psychiatry in India has begun to be funded.", [61, 57, 48, 22]],
    "research.html#first": ["Indian postgraduates report a need for structured research training and mentorship. One residency teaches research methods through resident-led discussion of papers written by its own teachers.", [11, 38, 37]],
    "exams.html#osce": ["An OSCE for training and assessing psychiatry postgraduates has been described from Manipal.", [13]]
  };
  /* page#tab -> a block added at the end of that tab */
  var A = {
    "seen.html#feedback": "<div class=\"panel evadd\" style=\"margin-top:18px;max-width:900px\"><h3 style=\"margin-top:0\">Ask for feedback this quarter<\/h3><p>Do not wait for feedback: ask for it. Once a quarter, ask one teacher or senior resident to look at one piece of your work [[6,49]]. Choose below and copy the message.<\/p><div class=\"fields\"><div class=\"field\"><label for=\"evWho\">Whom will you ask?<\/label><select id=\"evWho\"><option>A teacher<\/option><option>A senior resident<\/option><option>A co-resident<\/option><\/select><\/div><div class=\"field\"><label for=\"evWhat\">About what?<\/label><select id=\"evWhat\"><option>a history I take<\/option><option>a formulation and management plan<\/option><option>a case presentation<\/option><option>a psychotherapy session, discussed in supervision<\/option><option>my case notes<\/option><option>how I work with the team<\/option><\/select><\/div><\/div><div class=\"row\"><button type=\"button\" class=\"primary\" id=\"evAsk\">Write the request<\/button><button type=\"button\" id=\"evCopy\" hidden>Copy<\/button><\/div><div class=\"out\" id=\"evOut\" aria-live=\"polite\" style=\"margin-top:10px\"><\/div><p class=\"small muted\" style=\"margin-bottom:0\">Nothing here is kept or sent. When the feedback comes, write it down on this page the same day.<\/p><\/div>",
    "common.html#super": "<div class=\"panel evadd\" style=\"margin-top:18px;max-width:900px\"><h3 style=\"margin-top:0\">If you are offered a coach<\/h3><p>A coach is not your supervisor, your examiner or your therapist. A coach is a teacher, best from another unit or department, who helps you work on a goal that you choose [[53,26]]. The four meetings below are a suggestion, not the script used in the trial.<\/p><ol><li><b>First meeting.<\/b> What is going well. One thing you want to be different three months from now.<\/li><li><b>Second meeting.<\/b> What you tried. What got in the way. One strength you used without noticing.<\/li><li><b>Third meeting.<\/b> A hard week, looked at again: what you would say to a batchmate who had the same week.<\/li><li><b>Fourth meeting.<\/b> What changed, and what you will keep doing when the meetings stop.<\/li><\/ol><p class=\"small muted\" style=\"margin-bottom:0\">A coach does not report on you to the department and does not ask about your health. If training itself has become hard, read <a href=\"seen.html#hard\">When the training is the hard part<\/a>.<\/p><\/div>",
    "academics.html#formats": "<div class=\"panel evadd\" style=\"margin-top:18px;max-width:900px\"><h3 style=\"margin-top:0\">A journal club on a paper from your own department<\/h3><p>Research methods are easier to learn from a paper whose author you can question [[38]]. The steps are a suggestion.<\/p><ol><li>Choose a paper that a teacher in your department has published. Invite the author, and ask them to listen for the first twenty minutes.<\/li><li>One resident presents the question, the design and the main table in ten minutes.<\/li><li>The group names two strengths, and two things it would have done differently.<\/li><li>The author answers: what the reviewers asked for, what went wrong on the way, and what they would change now.<\/li><li>Each resident notes one method to use in their own thesis.<\/li><\/ol><\/div>"
  };
  window.DWW_EV = { refs: R, notes: N };
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (!/\.html$/.test(file)) file = 'index.html';

  function who(r) { return r[1].replace(', et al', ' and others') + ', ' + String(r[4]).slice(0, 4); }
  function links(a) {
    return a.map(function (n) { var r = R[n - 1]; return r ? '<a class="evr" href="about.html?ref=' + n + '#evidence" aria-label="Reference ' + n + ': ' + esc(who(r)) + '">' + n + '</a>' : ''; }).join(', ');
  }
  window.DWW_EV.links = links;

  function place(sec, el) {
    /* under the tab's own heading, after the line on reading time and the opening paragraph; at the top when the tab opens with a form or a grid */
    var kids = sec.children, h = null, i, after, n, steps = 0;
    for (i = 0; i < kids.length && i < 6; i++) {
      if (/^H[23]$/.test(kids[i].tagName)) { h = kids[i]; break; }
      if (/toolline|onpage|secnav|noprint/.test(kids[i].className || '')) continue;
      if (kids[i].querySelector('input, select, textarea, table, form, h2, h3') || (kids[i].textContent || '').length > 220) break;   /* the tab opens with a form or a grid: no heading of its own at the top */
    }
    if (!h) {
      for (i = 0; i < kids.length; i++) { if (!/toolline|onpage|secnav|noprint/.test(kids[i].className || '')) break; }
      sec.insertBefore(el, kids[i] || null); return;
    }
    after = h; n = h.nextElementSibling;
    while (n && steps < 5) {
      var txt = (n.textContent || '').replace(/\s+/g, ' ').trim(), isP = n.tagName === 'P';
      var small = txt.length < 150 && !n.querySelector('input, select, textarea, table, form') && n.tagName !== 'SECTION' && !/^H\d$/.test(n.tagName);
      if (isP && txt.length >= 60 && !/minutes? to read|sheets? to fill/i.test(txt)) { after = n; break; }   /* the opening paragraph */
      if (!isP && !small) break;
      after = n; n = n.nextElementSibling; steps++;
    }
    after.parentNode.insertBefore(el, after.nextSibling);
  }
  function held(sec) { return !!(D.CFG && D.CFG.withhold) && !!sec.querySelector('[data-held]'); }

  function notes() {
    Object.keys(N).forEach(function (k) {
      var p = k.split('#'); if (p[0] !== file) return;
      var sec = document.getElementById(p[1]); if (!sec || sec.querySelector('.evnote') || held(sec)) return;
      var d = document.createElement('div'); d.className = 'evnote';
      d.innerHTML = '<p><b>What the papers say.</b> ' + N[k][0] + ' <span class="evrefs">References: ' + links(N[k][1]) + '.</span></p>';
      place(sec, d);
    });
    Object.keys(A).forEach(function (k) {
      var p = k.split('#'); if (p[0] !== file) return;
      var sec = document.getElementById(p[1]); if (!sec || sec.querySelector('.evadd') || held(sec)) return;
      var d = document.createElement('div'); d.innerHTML = A[k].replace(/\[\[([\d,]+)\]\]/g, function (m, s) { return '<span class="evrefs">(' + links(s.split(',').map(Number)) + ')</span>'; });
      var blk = d.firstElementChild; if (!blk) return;
      var st = sec.querySelectorAll('[data-stamp], .stamp'); var last = st.length ? st[st.length - 1] : null;
      while (last && last.parentNode !== sec) last = last.parentNode;
      if (last) sec.insertBefore(blk, last); else sec.appendChild(blk);
    });
    ask();
  }

  /* the quarterly request for feedback: nothing is kept or sent */
  function ask() {
    var b = document.getElementById('evAsk'); if (!b || b.dataset.on) return; b.dataset.on = '1';
    var out = document.getElementById('evOut'), cp = document.getElementById('evCopy'), txt = '';
    b.addEventListener('click', function () {
      var what = document.getElementById('evWhat').value, w = document.getElementById('evWho').value;
      txt = 'May I ask for ten minutes of feedback this week? I would like you to look at ' + what + '. Afterwards, please tell me one thing to keep doing and one thing to change. I will write both down and come back to you next quarter.';
      out.innerHTML = '<p class="small muted" style="margin:0 0 6px">To ' + esc(w.toLowerCase()) + ':</p><p style="margin:0">' + esc(txt) + '</p>'; cp.hidden = false;
    });
    cp.addEventListener('click', function () {
      if (D.copy) D.copy(txt); else if (navigator.clipboard) navigator.clipboard.writeText(txt);
      if (D.toast) D.toast('Copied');
    });
  }

  /* the list itself, on the About page */
  function list() {
    if (file !== 'about.html') return;
    var sec = document.getElementById('evidence'), src = document.getElementById('sources'), main = document.querySelector('main'), made = false;
    if (sec && !sec.hasAttribute('data-ev')) return;   /* already filled */
    if (!sec) { if (!main) return; sec = document.createElement('section'); sec.className = 'band'; sec.id = 'evidence'; made = true; }
    sec.removeAttribute('data-ev');
    var inner = sec.querySelector('.wrap') || sec;
    var nread = R.filter(function (r) { return r[6]; }).length;
    var h = '<h2>What the papers say</h2>' +
      '<p style="max-width:80ch">' + R.length + ' papers on postgraduate psychiatry training and on developing teachers, published from 2022 to 2026. They stand behind the notes headed <b>What the papers say</b> in the rooms. The list was put together on 14 December 2026 from Consensus, PubMed and Crossref, and every DOI was checked that day.</p>' +
      '<div class="note" style="max-width:80ch;margin-bottom:14px"><p style="margin:0"><b>An unreviewed summary.</b> ' + nread + ' of these papers were read in full. The others were read as abstracts and are marked <span class="evtag">not read in full</span>. Check a figure against the paper before you quote it. No teacher has yet checked the notes against the papers.</p></div>';
    G.forEach(function (g, gi) {
      var rs = R.filter(function (r) { return r[7] === gi; }); if (!rs.length) return;
      h += '<h3>' + esc(g) + '</h3><ol class="evlist" start="' + rs[0][0] + '">' + rs.map(function (r) {
        return '<li id="r' + r[0] + '">' + esc(r[1]) + '. ' + esc(r[2]) + '. <i>' + esc(r[3]) + '</i>. ' + esc(r[4]) + '. <a href="https://doi.org/' + esc(r[5]) + '" target="_blank" rel="noopener">doi:' + esc(r[5]) + '</a>' + (r[6] ? '' : ' <span class="evtag">not read in full</span>') + '</li>';
      }).join('') + '</ol>';
    });
    inner.innerHTML = h;
    if (made) { if (src && src.parentNode === main) main.insertBefore(sec, src); else main.appendChild(sec); }
    var m = /[?&]ref=(\d+)/.exec(location.search), t = m && document.getElementById('r' + m[1]);
    if (t) { t.classList.add('evhit'); setTimeout(function () { t.scrollIntoView({ block: 'center' }); }, 60); }
    else if (location.hash === '#evidence') setTimeout(function () { sec.scrollIntoView(); }, 60);
  }

  function run() { try { notes(); list(); } catch (e) { /* a note that fails must never break a room */ } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); }); else setTimeout(run, 0);
  window.addEventListener('hashchange', function () { setTimeout(run, 0); });
})();

/* ---- DRILLS: additions of PG 0.23 and Faculty 0.15, from the reviews of December 2026. Shared by both editions; edit build/drills.js.
   Everything here is fictional practice or a private note. No answer is scored or kept; the two notes stay on this device. ---- */
(function () {
  'use strict';
  var D = window.DWW || {};
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (!/\.html$/.test(file)) file = 'index.html';
  var EX = 'Practice exercise. Fictional. No answer is kept.', NOTE = 'Private note. Kept on this device only.';

  /* ---------- one question at a time: the material on one side, the choice on the other, the explanation only after a choice ---------- */
  function quiz(host, set) {
    var i = 0;
    function draw() {
      var it = set.items[i], opts = it.o || set.opts;
      host.innerHTML = '<p class="drstep">' + (i + 1) + ' of ' + set.items.length + '</p><div class="dr2"><div class="drm">' + (it.k ? '<p class="drk">' + esc(it.k) + '</p>' : '') + '<p>' + esc(it.m) + '</p></div>' +
        '<div class="dra"><p class="drq">' + esc(it.q || set.q) + '</p><div class="dropts" role="group" aria-label="Choose one answer">' +
        opts.map(function (o, n) { return '<button type="button" class="dropt" data-n="' + n + '">' + esc(o) + '</button>'; }).join('') +
        '</div><div class="drx" aria-live="polite"></div></div></div>';
      [].forEach.call(host.querySelectorAll('.dropt'), function (b) { b.addEventListener('click', function () { pick(+b.getAttribute('data-n')); }); });
    }
    function pick(n) {
      var it = set.items[i], opts = it.o || set.opts, last = i === set.items.length - 1;
      [].forEach.call(host.querySelectorAll('.dropt'), function (b, k) { b.disabled = true; if (k === n) b.classList.add('on'); if (k === it.c) b.classList.add('ok'); });
      host.querySelector('.drx').innerHTML = '<p><b>' + (n === it.c ? 'Yes.' : 'Not quite.') + '</b> ' + (n === it.c ? '' : 'The answer: ' + esc(opts[it.c]) + '. ') + esc(it.x) + '</p>' +
        (it.t ? '<p class="drt"><b>Check it yourself.</b> ' + esc(it.t) + '</p>' : '') + '<div class="row"><button type="button" class="primary drnext">' + (last ? (set.end ? 'Finish' : 'Start again') : 'Next') + '</button></div>';
      var nx = host.querySelector('.drnext');
      nx.addEventListener('click', function () { if (!last) { i++; draw(); focus(); } else if (set.end) set.end(host, function () { i = 0; draw(); focus(); }); else { i = 0; draw(); focus(); } });
      nx.focus();
    }
    function focus() { var b = host.querySelector('.dropt'); if (b) b.focus(); }
    draw();
  }

  /* ---------- 1. Find the fault: answers a chatbot might give, each with one fault. Written for this toolkit; no chatbot runs here. ---------- */
  var Q1 = 'What is wrong with this answer?';
  var FAULT = { q: Q1, items: [
    { k: 'A reference', m: 'You ask for a reference on sleep and relapse. The chatbot replies: "See Rao P, Menon S. Sleep loss and relapse in bipolar disorder: a ten-year cohort. Indian Journal of Mood Research. 2021;14(3):201-9."',
      o: ['The reference is too old to use', 'Nothing shows that this paper exists', 'It should have given the page numbers first'], c: 1,
      x: 'The authors, the journal and the page numbers were invented for this exercise, and chatbots invent references in exactly this form. A reference that looks right is no evidence that the paper exists.', t: 'Search for the title in PubMed, or open the DOI. If you cannot find the paper, do not cite it.' },
    { k: 'A study summary', m: '"The study found a statistically significant association between screen time and low mood in adolescents. Therefore screen time causes depression."',
      o: ['A significant result always proves the cause', 'Observational studies are of no use', 'The causal claim goes beyond what the study can show'], c: 2,
      x: 'An association in an observational study can come from confounding, or from the effect running the other way. The summary turned "associated with" into "causes".', t: 'Ask what the design was, and what else could explain the link.' },
    { k: 'Confidentiality', m: 'A resident pastes a two-page history into a public chatbot with the name removed, and asks whether that is acceptable. The reply: "Yes. Since the name is removed, the text is anonymous and can be shared freely."',
      o: ['A detailed psychiatric history can identify a person without the name', 'The reply is right: no name, no problem', 'The only fault is that it did not say thank you'], c: 0,
      x: 'Age, town, occupation, family events and dates together can point to one person. Removing the name does not make a history anonymous, and a chatbot cannot tell you what your institution allows.', t: 'Patient histories stay out of public AI tools. Use an invented case.' },
    { k: 'Classification', m: '"ICD-11 and DSM-5-TR define this disorder identically, so you can quote either set of criteria in your examination answer."',
      o: ['It should have quoted DSM only', 'It says "identically" and names no page to check', 'Examination answers should never mention criteria'], c: 1,
      x: 'The two classifications differ in wording, duration and structure for many conditions. A confident "identically" with no section to check is a warning sign.', t: 'Say which classification you are using, and read the criteria in that book.' },
    { k: 'A formulation', m: 'From three lines of history (a 19-year-old, "not sleeping, talking a lot, spending money"), the chatbot writes: "This is clearly a first manic episode. Start treatment for bipolar disorder."',
      o: ['It should have used more technical words', 'It left out the dose', 'It reached a diagnosis and a plan from too little information'], c: 2,
      x: 'Three lines leave out substance use, medical causes, duration, earlier episodes and the mental state. "Clearly" hides how much is unknown, and a chatbot is not the person responsible for the patient.', t: 'List what you would need to know before you agreed.' },
    { k: 'Statistics', m: '"The trial reported p = 0.04, which means there is a 96% chance that the treatment works."',
      o: ['That is not what a p value means', 'The value should have been 0.05', 'A p value cannot be reported for a trial'], c: 0,
      x: 'A p value is the probability of results at least this extreme if there were no true difference. It is not the probability that the treatment works.', t: 'Look for the size of the effect and its confidence interval.' },
    { k: 'Statistics', m: '"The comparison gave p = 0.20, which proves that the two treatments are equally effective."',
      o: ['p = 0.20 is a significant result', 'Failing to find a difference is not proof that there is none', 'Two treatments can never be compared'], c: 1,
      x: 'A small study can miss a real difference. "Not significant" means that this study did not show a difference, not that the treatments are the same.', t: 'Check the sample size and the confidence interval.' },
    { k: 'Feedback', m: 'A teacher asks a chatbot to draft feedback from brief notes. It writes: "She is too emotional for emergency work and should build a thicker skin."',
      o: ['It is too short', 'Feedback should never be written down', 'It judges the person and gives her nothing to act on'], c: 2,
      x: 'Useful feedback says what was seen and what to do next. This sentence labels a person, and "too emotional" is a stereotype applied more often to women.', t: 'Rewrite it as: what I saw, one thing to keep, one thing to change.' },
    { k: 'A medicine', m: '"The maximum dose of this medicine is N mg a day in all adults." (The medicine and the number are left out here on purpose.)',
      o: ['It gives one number for everyone, and no source', 'It should have used the brand name', 'Chatbots are never right about medicines'], c: 0,
      x: 'A dose depends on the indication, the formulation, age, other medicines and how the kidneys and liver are working. A number with no source cannot be checked; it may be right or wrong.', t: 'Read the product information or your hospital formulary, and ask your senior.' },
    { k: 'A paper', m: 'You paste only the abstract of a paper. The chatbot summarises: "I have read the full paper. The authors recruited 2,000 patients from five centres and excluded those with substance use."',
      o: ['It should have written more', 'It reports details that were not in what you gave it', 'Abstracts never give sample sizes'], c: 1,
      x: 'A chatbot fills gaps with likely-sounding text. If the abstract did not say it, the chatbot did not read it.', t: 'Check each number against the paper itself.' },
    { k: 'Your own writing', m: 'You ask a chatbot to "improve the English" of your methods section. The new text reads well. Your "consecutive patients" has become "randomly selected patients", and 84 has become 80.',
      o: ['Nothing: better English was what you asked for', 'It is too formal', 'The meaning and a number have changed, not only the English'], c: 2,
      x: '"Consecutive" and "random" are different ways of sampling, and a changed number is a false report. Rewording can change what you say you did.', t: 'Compare the two versions line by line, and declare the help you used.' },
    { k: 'The law', m: '"Under the Mental Healthcare Act, 2017, a relative can always consent on behalf of a patient who refuses admission."',
      o: ['It states the law with "always" and gives no section', 'The Act does not apply to hospitals', 'The question should be put to a second chatbot'], c: 0,
      x: 'The Act sets conditions, roles and procedures, and "always" is rarely true of any law. A statement of law with no section number cannot be checked.', t: 'Read the section in the Act itself, and your department\'s written procedure.' }
  ] };

  /* ---------- 2. Say what you saw, continued: five sources, and a note copied forward ---------- */
  var SRC = { q: 'Where does this line come from?', opts: ['The patient said it', 'A relative said it', 'The writer saw it', 'The writer\'s interpretation', 'Not known, or not assessed'], items: [
    { m: '"I have not slept for a week."', c: 0, x: 'His own words, in quotation marks. Keep them.' },
    { m: 'His wife says he has not opened the shop since Diwali.', c: 1, x: 'Collateral history. Say who gave it.' },
    { m: 'Spoke slowly, with long pauses before answering.', c: 2, x: 'An observation: what anyone in the room would have seen.' },
    { m: 'Psychomotor retardation.', c: 3, x: 'A conclusion drawn from what was seen. It needs the observation beside it.' },
    { m: 'No past psychiatric history.', c: 4, x: 'As written, nobody can tell who said so. Better: "He and his wife report none. Old records not available."' },
    { m: 'Alcohol: nil.', c: 4, x: 'Was he asked, or was it not asked? "Says he does not drink" and "not asked" are different facts.' },
    { m: 'Poor insight.', c: 3, x: 'An interpretation. Write what he said about his illness, then the judgement.' },
    { m: 'Thoughts of suicide were not asked about today, because his wife was in the room.', c: 4, x: 'Not assessed, and the note says so. That is honest and useful: the next doctor knows what is left to do.' }
  ] };
  var COPY = { q: 'Does today\'s information support this line?', opts: ['Yes, from what was found today', 'No: carried forward, not checked today'], items: [
    { m: '"Sleep improved."', c: 1, x: 'Yesterday\'s line. Nobody asked him today, and nobody asked the night nurse.' },
    { m: '"Ate breakfast (nursing report)."', c: 0, x: 'New today, with its source.' },
    { m: '"No suicidal ideation."', c: 1, x: 'He was asleep. Today it was not assessed, and the note should say that, with when he will be seen.' },
    { m: '"Asleep at the round, not interviewed."', c: 0, x: 'True, and it tells the reader how little today\'s note rests on.' },
    { m: '"Mood euthymic."', c: 1, x: 'Copied forward. A mental state cannot be recorded for a patient who was not interviewed.' }
  ] };

  /* ---------- 3. The interrupted hour: about not losing a task, never about which patient comes first ---------- */
  var HOUR = { q: 'What do you do?', items: [
    { k: '5.00 pm', m: 'You are half-way through the medicines section of Mr F\'s discharge summary. His family hopes to leave by six. A nurse asks you to come and look at a new patient\'s drug chart.',
      o: ['Leave the summary open on the screen and go', 'Type one line at the top, "Medicines section unfinished, back by 5.30", tell the family it will be a little longer, and go', 'Say nothing to anyone and finish the summary first'], c: 1,
      x: 'Whether to go at once depends on what the nurse needs, and asking her is part of the answer. Whatever you decide, the task you leave needs a note, and the people waiting need a time.' },
    { k: '5.10 pm', m: 'At the drug chart, your senior phones: "Ring the lab for Mr G\'s result and call me back." You are holding the chart and have nothing in your other hand.',
      o: ['Keep it in your head', 'Ask the nurse to remind you', 'Write "Lab: Mr G, then call senior" on your list before you put the phone down'], c: 2,
      x: 'A task that exists only in your head is lost at the next interruption. The list is the memory.' },
    { k: '5.25 pm', m: 'In the corridor, the relative of another patient stops you with a long question about leave.',
      o: ['Say when you can talk, write it on your list, and say who can help before then', 'Say "later" and walk on', 'Stop and answer in full'], c: 0,
      x: '"Later" with no time is a promise nobody can keep or check. A time, written down, is one.' },
    { k: '5.40 pm', m: 'You are back at the desk. The summary is as you left it.',
      o: ['Start typing where it looks unfinished', 'Read your one-line note and your list, then decide the order', 'Check your phone first'], c: 1,
      x: 'Start again from the note, not from memory. The note says where you stopped; the list says what else is open.' },
    { k: '6.00 pm', m: 'You hand over to the night resident.',
      o: ['"All quiet."', 'Leave a slip of paper under the keyboard', 'Say what is open: the lab result is awaited and the senior is to be called; a relative has been promised a talk tomorrow at ten; nothing else is pending'], c: 2,
      x: 'A handover is a list of open loops with an owner for each. "All quiet" hands over nothing.' }
  ], end: function (host, again) {
    var T = [['Mr F\'s discharge summary, by six', 1], ['Looking at the new patient\'s drug chart', 1], ['Ringing the lab about Mr G, and calling the senior back', 1], ['A talk with a relative about leave', 1], ['Reviewing Mr H\'s blood results', 0], ['Phoning the pharmacy', 0]];
    host.innerHTML = '<p class="drq">Without looking back: which of these did someone ask you for during the hour?</p><div class="drchk">' +
      T.map(function (t, n) { return '<label><input type="checkbox" data-n="' + n + '"> ' + esc(t[0]) + '</label>'; }).join('') +
      '</div><div class="row"><button type="button" class="primary" id="drHourChk">Check</button></div><div class="drx" aria-live="polite"></div>';
    document.getElementById('drHourChk').addEventListener('click', function () {
      var miss = 0, extra = 0;
      [].forEach.call(host.querySelectorAll('.drchk input'), function (c, n) { if (T[n][1] && !c.checked) miss++; if (!T[n][1] && c.checked) extra++; c.disabled = true; c.parentNode.classList.add(T[n][1] ? 'ok' : 'no'); c.parentNode.appendChild(document.createTextNode(T[n][1] ? ' (asked for)' : ' (never asked)')); });
      host.querySelector('.drx').innerHTML = '<p><b>' + (miss || extra ? 'Four were asked for; two never were.' : 'All four, and neither of the two that were never asked.') + '</b> ' +
        (miss ? 'You left out ' + miss + '. ' : '') + (extra ? 'You added ' + extra + ' that nobody asked for. ' : '') + 'Five minutes after the hour, memory is already unreliable. That is why the list exists.</p>' +
        '<p><b>Six questions for any interruption.</b> What was I doing? What is unfinished? Who is responsible for it now? Who needs to be told? When will I come back to it? Has the loop been closed?</p>' +
        '<div class="row"><button type="button" id="drHourAgain">Start again</button></div>';
      document.getElementById('drHourAgain').addEventListener('click', again);
    });
  } };

  /* ---------- a short private list: add, read, delete with undo, save as a Word file ---------- */
  function rec(host, key, F, o) {
    var list = (D.store && D.store.get(key, [])) || [], gone = null, msg = '';
    if (!Array.isArray(list)) list = [];
    function iso() { var t = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate()); }
    function field(f) {
      var id = 'dr_' + key + '_' + f.k, lab = '<label for="' + id + '">' + esc(f.l) + '</label>';
      if (f.o) return '<div class="field">' + lab + '<select id="' + id + '">' + f.o.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></div>';
      if (f.area) return '<div class="field wide">' + lab + '<textarea id="' + id + '" rows="2"></textarea></div>';
      return '<div class="field">' + lab + '<input id="' + id + '" type="' + (f.date ? 'date' : 'text') + '"' + (f.date ? ' value="' + iso() + '"' : '') + '></div>';
    }
    function card(r, n) {
      return '<div class="drcard"><p class="drk">' + esc(when(r[F[0].k])) + '</p>' + F.slice(1).filter(function (f) { return r[f.k]; }).map(function (f) { return '<p><b>' + esc(f.l) + '</b> ' + esc(r[f.k]) + '</p>'; }).join('') +
        '<div class="row"><button type="button" class="drdel" data-n="' + n + '" aria-label="Delete this entry of ' + esc(r[F[0].k] || '') + '">Delete</button></div></div>';
    }
    function when(v) { try { var d = D.parseD && D.parseD(v); return d && D.fmt ? D.fmt(d) : (v || ''); } catch (e) { return v || ''; } }
    function draw() {
      host.innerHTML = '<form class="drform" novalidate><div class="fields">' + F.map(field).join('') + '</div><div class="row"><button type="submit" class="primary">' + esc(o.add) + '</button></div></form>' +
        '<p class="drmsg" role="status">' + msg + '</p><div class="drlist">' + (list.length ? list.map(card).join('') : '<p class="muted">' + esc(o.empty) + '</p>') + '</div>' +
        (list.length ? '<div class="row"><button type="button" data-x="word">Download Word file</button><button type="button" data-x="copy">Copy</button></div>' : '');
      host.querySelector('form').addEventListener('submit', function (e) {
        e.preventDefault(); var r = {}, first = '';
        F.forEach(function (f) { r[f.k] = (document.getElementById('dr_' + key + '_' + f.k).value || '').trim(); });
        first = r[F[1].k];
        if (!first) { say('Write ' + F[1].l.toLowerCase().replace(/\?$/, '') + ' first.'); document.getElementById('dr_' + key + '_' + F[1].k).focus(); return; }
        if (/\d{10,}/.test(F.map(function (f) { return r[f.k]; }).join(' ').replace(/[\s-]/g, ''))) { say('That looks like a phone, Aadhaar or hospital number. Leave it out: this note is for decisions, never for patient details.'); return; }
        list.unshift(r); D.store.set(key, list); gone = null; msg = 'Saved on this device.'; draw();
      });
      [].forEach.call(host.querySelectorAll('.drdel'), function (b) { b.addEventListener('click', function () { var n = +b.getAttribute('data-n'); gone = [n, list[n]]; list.splice(n, 1); D.store.set(key, list); msg = 'Deleted. <button type="button" class="drundo">Undo</button>'; draw(); var u = host.querySelector('.drundo'); if (u) u.focus(); }); });
      var u = host.querySelector('.drundo'); if (u) u.addEventListener('click', function () { if (gone) { list.splice(gone[0], 0, gone[1]); D.store.set(key, list); gone = null; msg = 'Put back.'; draw(); } });
      [].forEach.call(host.querySelectorAll('[data-x]'), function (b) { b.addEventListener('click', function () {
        if (b.getAttribute('data-x') === 'copy') { var t = list.map(function (r) { return F.filter(function (f) { return r[f.k]; }).map(function (f) { return f.l + ' ' + r[f.k]; }).join('\n'); }).join('\n\n'); if (D.copy) D.copy(t); if (D.toast) D.toast('Copied'); return; }
        var blocks = [{ h: 1, t: o.title }]; list.forEach(function (r) { blocks.push({ h: 2, t: r[F[0].k] || '' }); F.slice(1).forEach(function (f) { if (r[f.k]) blocks.push({ kv: [f.l.replace(/[?:]$/, ''), r[f.k]] }); }); });
        D.saveFile(o.title + '.docx', D.docx(blocks), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      }); });
    }
    function say(t) { var m = host.querySelector('.drmsg'); if (m) m.textContent = t; }
    draw();
  }
  var DECIDE = [{ k: 'd', l: 'Date', date: 1 }, { k: 'q', l: 'The decision to be made', area: 1 }, { k: 'alt', l: 'The alternatives considered', area: 1 }, { k: 'why', l: 'What was chosen, and why', area: 1 },
    { k: 'data', l: 'Had data collection begun?', o: ['Not yet', 'Yes'] }, { k: 'adv', l: 'Advice from the guide or statistician', area: 1 }, { k: 'iec', l: 'Ethics committee', o: ['No change to the approved protocol', 'An amendment is needed', 'To ask the guide'] }];
  var HEARD = [{ k: 'd', l: 'Date', date: 1 }, { k: 'c', l: 'The claim, in one sentence', area: 1 }, { k: 'w', l: 'Where you heard it', o: ['A conference talk', 'A podcast or video', 'Social media', 'A colleague', 'A company representative', 'Somewhere else'] },
    { k: 's', l: 'The source that was named, if any' }, { k: 'st', l: 'Where it stands', o: ['Not yet checked: kept out of teaching', 'Source read: now in the note above', 'No source could be found'] }];

  /* ---------- where each piece goes: page#tab ---------- */
  function block(id, title, kind, intro, build) { return { id: id, title: title, kind: kind, intro: intro, build: build }; }
  var faultIntro = 'Twelve answers of the kind a chatbot gives, each with one fault. They were written for this toolkit; no chatbot runs here. Find the fault before you read the explanation.';
  var P = {
    'common.html#online': block('fault', 'Find the fault', EX, faultIntro, function (h) { quiz(h, FAULT); }),
    'department.html#ai': block('fault', 'Find the fault: an exercise for a teaching hour', EX, faultIntro + ' With residents, show each answer in Classroom view and let them argue before you choose.', function (h) { quiz(h, FAULT); }),
    'practice.html#words': block('sources', 'Five sources, not three', EX, 'Eight more lines about an invented patient, Mr D, 46. A note also carries what a relative said, and what nobody asked.', function (h) {
      var a = document.createElement('div'), b = document.createElement('div'); h.appendChild(a); quiz(a, SRC);
      b.innerHTML = '<h3>Yesterday\'s note, today\'s note</h3><p class="drkind">' + EX + '</p><p>Yesterday\'s note on Mr D read: "Sleep improved. Mood euthymic. No suicidal ideation." Today he was asleep at the round and you did not interview him; the nurse says he ate breakfast. Five lines from today\'s note follow.</p><div></div>';
      h.appendChild(b); quiz(b.lastChild, COPY);
    }),
    'labs.html#ward': block('hour', 'The interrupted hour', EX, 'The morning above is about what comes first. This hour is about something else: not losing a task when you are interrupted. Five moments, then a test of memory.', function (h) { quiz(h, HOUR); }),
    'thesis.html#stuck': block('decide', 'A decision log for your thesis', NOTE, 'A thesis changes on the way: the sample, the criteria, the analysis. Write each decision down when it is made, with the reason, so that you can defend it in the viva and report it honestly. This is your own note, not an audit trail and not the record your institution keeps.', function (h) {
      rec(h, 'decide', DECIDE, { add: 'Save this decision', empty: 'No decisions written down yet. The first is often the choice of design or of the sample size.', title: 'Thesis decision log' });
    }),
    'learning.html#bridge': block('heard', 'Heard, not yet read', NOTE, 'A claim from a conference talk, a podcast or a post has not been through the note above. Park it here, keep it out of your teaching, and move it up when you have read the source. If no source can be found, that is an answer too.', function (h) {
      rec(h, 'heard', HEARD, { add: 'Park this claim', empty: 'Nothing parked. After the next conference, write down the two claims you most want to repeat.', title: 'Claims heard and not yet read' });
    })
  };

  function place() {
    Object.keys(P).forEach(function (k) {
      var p = k.split('#'); if (p[0] !== file) return;
      var sec = document.getElementById(p[1]), b = P[k]; if (!sec || document.getElementById('dr-' + b.id)) return;
      if (D.CFG && D.CFG.withhold && sec.querySelector('[data-held]')) return;
      var d = document.createElement('div'); d.className = 'panel dr'; d.id = 'dr-' + b.id;
      d.innerHTML = '<h3>' + esc(b.title) + '</h3><p class="drkind">' + esc(b.kind) + '</p><p>' + esc(b.intro) + '</p><div class="drhost"></div>';
      var st = sec.querySelectorAll('[data-stamp], .stamp'), last = st.length ? st[st.length - 1] : null;
      while (last && last.parentNode !== sec) last = last.parentNode;
      if (last) sec.insertBefore(d, last); else sec.appendChild(d);
      b.build(d.querySelector('.drhost'));
    });
    var m = /[?&]at=([a-z-]+)/.exec(location.search), t = m && document.getElementById(m[1]);
    if (t && !t.getAttribute('data-at')) { t.setAttribute('data-at', '1'); setTimeout(function () { t.scrollIntoView({ block: 'start' }); }, 120); }
  }

  /* ---------- small things ---------- */
  /* Ctrl+K or Cmd+K opens the search, as the slash key already does */
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && String(e.key).toLowerCase() === 'k' && D.openSearch && !document.querySelector('.modal.open')) { e.preventDefault(); D.openSearch(); }
  });
  /* a backup file is somebody's file: take only part names of the usual shape, and never more than a toolkit could have written */
  if (D.restoreText && !D.restoreText.safe) {
    var rt = D.restoreText;
    D.restoreText = function (t) {
      var o = JSON.parse(t); if (!o || !o.data || typeof o.data !== 'object' || Array.isArray(o.data)) throw new Error('Not a toolkit backup');
      var keys = Object.keys(o.data); if (keys.length > 800) throw new Error('Not a toolkit backup');
      keys.forEach(function (k) { if (!/^[A-Za-z0-9_.:-]{1,80}$/.test(k)) delete o.data[k]; });
      return rt(JSON.stringify(o));
    };
    D.restoreText.safe = true;
  }

  function run() { try { place(); } catch (e) { /* an exercise that fails must never break a room */ } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); }); else setTimeout(run, 0);
  window.addEventListener('hashchange', function () { setTimeout(run, 0); });
})();

/* ---- MORE25: added in PG 0.25 and Faculty 0.17. A first-visit tour, search of every word in the toolkit, a highlight on arrival, and abbreviations that explain themselves. Home-made; nothing is loaded from another website. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var CFG = D.CFG || {}, file = (location.pathname.split('/').pop() || 'index.html') || 'index.html';
  var edEl = document.querySelector('.top .edition'), FA = !!(edEl && /faculty/i.test(edEl.textContent));
  var UI = D.ui || (D.ui = (D.store && D.store.get('ui', null)) || {});
  function esc(s) { return D.esc ? D.esc(s) : String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shown(e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }

  /* ================= 1. Search every word =================
     fulltext.js is made when the site is built: every word of every section, and where it occurs. It is fetched the first time the search box opens, and kept for offline use with the rest. */
  var FT = null, ftP = null;
  var SKIP = { the: 1, and: 1, for: 1, how: 1, what: 1, with: 1, from: 1, that: 1, this: 1, are: 1, you: 1, your: 1, can: 1, not: 1, does: 1, when: 1, where: 1, why: 1, which: 1, who: 1, should: 1, write: 1, find: 1, need: 1, want: 1, about: 1, have: 1, has: 1, was: 1, will: 1, there: 1, their: 1, any: 1, all: 1, into: 1 };
  D.ftLoad = function () {
    if (ftP) return ftP;
    ftP = new Promise(function (res) {
      var s = document.createElement('script'); s.src = 'fulltext.js?v=' + (CFG.version || '');
      s.onload = function () { var X = window.DWW_FT; if (X && X.v && X.p && X.t) { FT = { v: X.v.split(' '), p: X.p.split(' '), q: String(X.q || '').split(' '), t: X.t }; } res(FT); };
      s.onerror = function () { res(null); };
      document.head.appendChild(s);
    });
    return ftP;
  };
  function words(q) { return String(q || '').toLowerCase().split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 3 && !SKIP[w]; }); }
  function lower(v, w) { var a = 0, b = v.length; while (a < b) { var m = (a + b) >> 1; if (v[m] < w) a = m + 1; else b = m; } return a; }
  /* The sections whose text holds every word of the question (a word may be the start of a longer one). Best first: whole-word matches, then the order of the rooms.
     Since 0.26 (Faculty 0.18) a word may also be found inside a tool: on a card, in a case, behind a choice. Such a section is listed after those whose text shows the word, and marked "In a tool". */
  D.ftFind = function (q) {
    if (!FT) return [];
    var ws = words(q); if (!ws.length) return [];
    var score = null, tool = {};
    ws.forEach(function (w) {
      var got = {}, i = lower(FT.v, w), n = 0;
      for (; i < FT.v.length && FT.v[i].indexOf(w) === 0 && n < 400; i++, n++) {
        var p = FT.p[i], q = (FT.q && FT.q[i]) || '', exact = FT.v[i] === w ? 2 : 1, k, t;
        for (k = 0; k < p.length; k += 2) { t = parseInt(p.substr(k, 2), 36); if (!(got[t] >= exact)) got[t] = exact; }
        for (k = 0; k < q.length; k += 2) { t = parseInt(q.substr(k, 2), 36); if (!(got[t] >= exact / 4)) got[t] = exact / 4; }   /* only inside a tool: found, but after the sections that show it */
      }
      Object.keys(got).forEach(function (t) { if (got[t] < 1) tool[t] = 1; });
      if (score === null) score = got;
      else { Object.keys(score).forEach(function (t) { if (got[t]) score[t] += got[t]; else delete score[t]; }); }
    });
    var held = !!CFG.withhold;
    return Object.keys(score || {}).map(Number).filter(function (t) { return !(held && FT.t[t][4]); })
      .sort(function (a, b) { return (score[b] - score[a]) || (a - b); }).slice(0, 8)
      .map(function (t) { var x = FT.t[t]; return { url: x[0] + '?find=' + encodeURIComponent(ws.join(' ')) + (x[1] ? '#' + x[1] : ''), bare: x[0] + (x[1] ? '#' + x[1] : ''), room: x[2], title: x[3], tool: !!tool[t] }; });
  };
  /* The lines for the search box: sections that mention the words and are not already listed above. */
  D.ftList = function (ft, hits) {
    var have = {}; (hits || []).forEach(function (e) { have[String(e[1]).split(':')[0]] = 1; });
    var L = (ft || []).filter(function (x) { return !have[x.bare]; });
    if (!L.length) return '';
    var inTools = L.some(function (x) { return x.tool; });
    return '<li class="muted sft">' + (hits && hits.length ? 'Also mentioned in the text' : 'Mentioned in the text') + (inTools ? ' and the tools' : '') + '</li>' +
      L.map(function (x) { return '<li><a href="' + esc(x.url) + '"><span>' + esc(x.room === x.title || !x.title ? x.room : x.room + ': ' + x.title) + '</span><small>' + (x.tool ? 'In a tool' : 'Text') + '</small></a></li>'; }).join('');
  };

  /* ================= 2. Arriving from a search of the text: mark the words ================= */
  function markWords(ws) {
    var root = null, secs = document.querySelectorAll('main section[id]');
    for (var i = 0; i < secs.length; i++) { if (!secs[i].hidden && shown(secs[i])) { root = secs[i]; break; } }
    root = root || document.querySelector('main'); if (!root) return 0;
    var re = new RegExp('(^|[^A-Za-z0-9])(' + ws.map(function (w) { return w.replace(/[^a-z0-9]/g, ''); }).filter(Boolean).join('|') + ')[A-Za-z0-9]*', 'i');
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), cand = [], nodes, n, count = 0, opened = [];
    while ((n = tw.nextNode())) {
      var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|BUTTON|MARK)$/.test(p.nodeName)) continue;
      if (n.nodeValue.length > 2 && re.test(n.nodeValue)) cand.push(n);
    }
    /* a word inside a closed fold: the fold opens, so the reader sees it. Words in a hidden answer are not marked; a fold that held only those closes again. */
    cand.forEach(function (node) { var d = node.parentNode.closest('details:not([open])'); while (d) { if (opened.indexOf(d) < 0) { d.open = true; opened.push(d); } d = d.parentElement && d.parentElement.closest('details:not([open])'); } });
    nodes = cand.filter(function (node) { return node.parentNode.getClientRects().length > 0 && !node.parentNode.closest('[hidden]'); });
    opened.forEach(function (d) { if (!nodes.some(function (node) { return d.contains(node); })) d.open = false; });
    nodes.slice(0, 60).forEach(function (node) {
      var m = re.exec(node.nodeValue); if (!m) return;
      var start = m.index + m[1].length, len = m[0].length - m[1].length;
      var mid = node.splitText(start); mid.splitText(len);
      var mk = document.createElement('mark'); mk.className = 'hit'; mid.parentNode.insertBefore(mk, mid); mk.appendChild(mid); count++;
    });
    var first = root.querySelector('mark.hit');
    if (first) { try { first.scrollIntoView({ block: 'center' }); } catch (e) { first.scrollIntoView(); } }
    return count;
  }
  (function () {
    var m = /[?&]find=([^&#]+)/.exec(location.search); if (!m) return;
    var ws; try { ws = words(decodeURIComponent(m[1].replace(/\+/g, ' '))); } catch (e) { return; }
    if (!ws.length) return;
    var tries = 0, go = function () {
      tries++; if (markWords(ws)) return;
      if (tries < 4) { setTimeout(go, 500); return; }
      /* nothing on the screen holds the words: they are inside a tool here (since 0.26 and Faculty 0.18 the search reads the tools too) */
      var root = null, secs = document.querySelectorAll('main section[id]');
      for (var i = 0; i < secs.length; i++) { if (!secs[i].hidden && shown(secs[i])) { root = secs[i]; break; } }
      root = root || document.querySelector('main'); if (!root || root.querySelector('.ftnote')) return;
      var nt = document.createElement('p'); nt.className = 'ftnote'; nt.setAttribute('role', 'status');
      nt.innerHTML = 'The words you searched for, <b>' + esc(ws.join(' ')) + '</b>, are inside a tool in this part of the page: on one of its cards, in a case, or behind one of its choices or buttons. <button type="button" class="link">Close this note</button>';
      var h = root.querySelector('h2'); if (h && h.parentNode === root) root.insertBefore(nt, h.nextSibling); else root.insertBefore(nt, root.firstChild);
      nt.querySelector('button').addEventListener('click', function () { nt.remove(); });
    };
    window.addEventListener('load', function () { setTimeout(go, 350); });
  })();

  /* ================= 3. Abbreviations that explain themselves =================
     The first time an abbreviation appears in a section it is underlined with dots. Tap it, or move to it with the keyboard and press Enter, to see what it stands for. Unreviewed draft, like the rest. */
  var AB = {
    'MSE': 'Mental state examination', 'ECT': 'Electroconvulsive therapy', 'OCD': 'Obsessive-compulsive disorder', 'ADHD': 'Attention deficit hyperactivity disorder',
    'PTSD': 'Post-traumatic stress disorder', 'NMS': 'Neuroleptic malignant syndrome', 'EPS': 'Extrapyramidal symptoms', 'SSRI': 'Selective serotonin reuptake inhibitor',
    'CBT': 'Cognitive behavioural therapy', 'DBT': 'Dialectical behaviour therapy', 'IPT': 'Interpersonal psychotherapy', 'EEG': 'Electroencephalogram', 'ECG': 'Electrocardiogram',
    'MRI': 'Magnetic resonance imaging', 'CPK': 'Creatine phosphokinase', 'HIV': 'Human immunodeficiency virus', 'BMI': 'Body mass index',
    'MMSE': 'Mini Mental State Examination', 'HMSE': 'Hindi Mental State Examination', 'ACE-III': 'Addenbrooke\'s Cognitive Examination, third version',
    'PHQ-9': 'Patient Health Questionnaire, nine items', 'GAD-7': 'Generalised Anxiety Disorder scale, seven items', 'PANSS': 'Positive and Negative Syndrome Scale',
    'BPRS': 'Brief Psychiatric Rating Scale', 'AIMS': 'Abnormal Involuntary Movement Scale', 'CIWA': 'Clinical Institute Withdrawal Assessment (for alcohol)',
    'COWS': 'Clinical Opiate Withdrawal Scale', 'HAM-D': 'Hamilton Depression Rating Scale', 'HDRS': 'Hamilton Depression Rating Scale',
    'MADRS': 'Montgomery-Asberg Depression Rating Scale', 'YMRS': 'Young Mania Rating Scale', 'Y-BOCS': 'Yale-Brown Obsessive Compulsive Scale',
    'EPDS': 'Edinburgh Postnatal Depression Scale', 'CDSS': 'Calgary Depression Scale for Schizophrenia', 'C-SSRS': 'Columbia Suicide Severity Rating Scale',
    'SDQ': 'Strengths and Difficulties Questionnaire', 'CAM': 'Confusion Assessment Method', 'CGI': 'Clinical Global Impression', 'GAF': 'Global Assessment of Functioning',
    'GDS': 'Geriatric Depression Scale', 'ISI': 'Insomnia Severity Index', 'PSQI': 'Pittsburgh Sleep Quality Index',
    'ISAA': 'Indian Scale for Assessment of Autism', 'INDT-ASD': 'INCLEN Diagnostic Tool for Autism Spectrum Disorder', 'IDEAS': 'Indian Disability Evaluation and Assessment Scale',
    'SCID-5': 'Structured Clinical Interview for DSM-5', 'PMDD': 'Premenstrual dysphoric disorder', 'ARFID': 'Avoidant/restrictive food intake disorder', 'ODD': 'Oppositional defiant disorder',
    'GABA': 'Gamma-aminobutyric acid', 'NSAID': 'Non-steroidal anti-inflammatory drug',
    'ICD-11': 'International Classification of Diseases, 11th revision', 'ICD-10': 'International Classification of Diseases, 10th revision',
    'DSM-5-TR': 'Diagnostic and Statistical Manual of Mental Disorders, fifth edition, text revision', 'DSM-5': 'Diagnostic and Statistical Manual of Mental Disorders, fifth edition',
    'CDDR': 'Clinical Descriptions and Diagnostic Requirements (the ICD-11 manual for mental disorders)', 'CTP': 'Comprehensive Textbook of Psychiatry (Kaplan and Sadock)',
    'NMC': 'National Medical Commission', 'NBEMS': 'National Board of Examinations in Medical Sciences', 'PGMER': 'Postgraduate Medical Education Regulations',
    'IPS': 'Indian Psychiatric Society', 'IToP': 'Indian Teachers of Psychiatry', 'OPD': 'Outpatient department', 'HOD': 'Head of department',
    'DNB': 'Diplomate of National Board', 'DPM': 'Diploma in Psychological Medicine', 'INI': 'Institutes of National Importance',
    'NIMHANS': 'National Institute of Mental Health and Neuro Sciences, Bengaluru', 'AIIMS': 'All India Institute of Medical Sciences', 'ICMR': 'Indian Council of Medical Research',
    'CTRI': 'Clinical Trials Registry, India', 'WHO': 'World Health Organization', 'NICE': 'National Institute for Health and Care Excellence (United Kingdom)',
    'ICMJE': 'International Committee of Medical Journal Editors', 'CPG': 'Clinical practice guideline', 'CME': 'Continuing medical education', 'CBME': 'Competency-based medical education',
    'MHCA': 'Mental Healthcare Act, 2017', 'NDPS': 'Narcotic Drugs and Psychotropic Substances (Act, 1985)', 'POCSO': 'Protection of Children from Sexual Offences (Act, 2012)',
    'RPwD': 'Rights of Persons with Disabilities (Act, 2016)', 'NMHP': 'National Mental Health Programme',
    'OSCE': 'Objective structured clinical examination', 'OSPE': 'Objective structured practical examination', 'OSLER': 'Objective Structured Long Examination Record',
    'mini-CEX': 'Mini clinical evaluation exercise', 'DOPS': 'Direct observation of procedural skills', 'MCQ': 'Multiple-choice question',
    'SBAR': 'Situation, Background, Assessment, Recommendation', 'PICO': 'Population, Intervention, Comparison, Outcome', 'FINER': 'Feasible, Interesting, Novel, Ethical, Relevant',
    'CONSORT': 'Consolidated Standards of Reporting Trials', 'STROBE': 'Strengthening the Reporting of Observational Studies in Epidemiology',
    'STARD': 'Standards for Reporting of Diagnostic Accuracy Studies', 'SQUIRE': 'Standards for Quality Improvement Reporting Excellence', 'SRQR': 'Standards for Reporting Qualitative Research',
    'IQR': 'Interquartile range', 'ANOVA': 'Analysis of variance', 'ROC': 'Receiver operating characteristic', 'DOI': 'Digital object identifier',
    'CANMAT': 'Canadian Network for Mood and Anxiety Treatments', 'ISBD': 'International Society for Bipolar Disorders', 'ANCIPS': 'Annual National Conference of the Indian Psychiatric Society',
    'ACGME': 'Accreditation Council for Graduate Medical Education (United States)', 'DALY': 'Disability-adjusted life year', 'MERSQI': 'Medical Education Research Study Quality Instrument',
    'SPARC': 'Student Psychiatry Audit and Research Collaborative', 'BCME': 'Basic Course in Medical Education'
  };
  var abKeys = Object.keys(AB).sort(function (a, b) { return b.length - a.length; });
  var abRe = new RegExp('(^|[^A-Za-z0-9-])(' + abKeys.map(function (k) { return k.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'); }).join('|') + ')(s?)(?![A-Za-z0-9-])');
  var abDone = typeof WeakMap === 'function' ? new WeakMap() : null, abPop = null, abOpen = null;
  function abbrPass() {
    if (!abDone) return;
    var roots = [], secs = document.querySelectorAll('main section[id]');
    for (var i = 0; i < secs.length; i++) if (!secs[i].hidden && shown(secs[i])) roots.push(secs[i]);
    if (!roots.length) { var mn = document.querySelector('main'); if (mn) roots.push(mn); }
    roots.forEach(function (root) {
      var seen = abDone.get(root); if (!seen) { seen = {}; abDone.set(root, seen); }
      var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = tw.nextNode())) { if (n.nodeValue.length > 2 && /[A-Z]{2}|mini-CEX|IToP|RPwD/.test(n.nodeValue)) nodes.push(n); }
      nodes.forEach(function (node) {
        var p = node.parentNode; if (!p || !p.closest) return;
        if (p.closest('a, button, input, textarea, select, option, label, summary, code, pre, script, style, abbr, mark, h1, h2, h3, h4, nav, svg, [contenteditable], .noab, .stamp, [data-stamp], .ev, .refs, .drawbox')) return;
        var m = abRe.exec(node.nodeValue); if (!m) return;
        var key = m[2]; if (seen[key]) return; seen[key] = 1;
        var start = m.index + m[1].length, mid = node.splitText(start); mid.splitText(key.length);
        var a = document.createElement('abbr'); a.className = 'ab'; a.title = AB[key]; a.tabIndex = 0; a.setAttribute('data-ab', key);
        mid.parentNode.insertBefore(a, mid); a.appendChild(mid);
      });
    });
  }
  function abClose() { if (abPop) abPop.hidden = true; if (abOpen) { abOpen.removeAttribute('aria-describedby'); abOpen = null; } }
  function abShow(a) {
    if (abOpen === a) { abClose(); return; }
    abClose();
    if (!abPop) { abPop = document.createElement('div'); abPop.id = 'abpop'; abPop.className = 'abpop noprint'; abPop.setAttribute('role', 'tooltip'); document.body.appendChild(abPop); }
    var k = a.getAttribute('data-ab'); abPop.innerHTML = '<b>' + esc(k) + '</b> ' + esc(AB[k] || '');
    abPop.hidden = false; abOpen = a; a.setAttribute('aria-describedby', 'abpop');
    var r = a.getBoundingClientRect(), w = Math.min(300, window.innerWidth - 16); abPop.style.maxWidth = w + 'px';
    var pr = abPop.getBoundingClientRect(), left = Math.max(8, Math.min(r.left + window.scrollX, window.scrollX + window.innerWidth - pr.width - 8));
    abPop.style.left = left + 'px'; abPop.style.top = (r.bottom + window.scrollY + 6) + 'px';
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('abbr.ab'); if (a) { e.preventDefault(); abShow(a); } else if (abOpen) abClose(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && abOpen) { abClose(); return; }
    var a = e.target && e.target.closest && e.target.closest('abbr.ab'); if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abShow(a); }
  });
  var abT = 0, abLater = function (ms) { clearTimeout(abT); abT = setTimeout(abbrPass, ms); };
  window.addEventListener('load', function () { abLater(450); });
  window.addEventListener('hashchange', function () { abClose(); abLater(350); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('main') && !e.target.closest('abbr.ab')) abLater(700); });
  D.abbr = { list: AB, pass: abbrPass };

  /* ================= 4. A first-visit tour: five stops, a minute ================= */
  var STOPS = [
    { sel: ['[data-bb="search"]', '.top .srch'], h: 'Search finds it',
      t: 'Type a task, a topic or an abbreviation: discharge summary, catatonia, sample size. A misspelt word is forgiven, and the whole text is searched. On a keyboard, press / or Ctrl+K.' },
    FA ? { sel: ['#taskQ', '[data-bb="rooms"]', '.top .nav'], h: 'Start from what you need to do', film: 'form',
           t: 'Say what you are about to do, such as give feedback or plan a seminar, and the toolkit points to the tool. The rooms hold the rest: teaching, supervision, assessment, mentoring and the department.' }
       : { sel: ['[data-bb="rooms"]', '.top .nav'], h: 'The department, room by room', film: 'dates',
           t: 'Each room holds one part of residency: the plan and its deadlines, the thesis, seminars, cases, practice and the examination. The floor plan shows them all.' },
    { sel: ['.devbar', '.foot .wrap > div:last-child'], h: 'Your work stays with you',
      t: 'Nothing you type leaves this phone or computer. Say whether the device is your own: on a shared one, nothing is kept after you close the tab. Never enter a patient\'s name or number.' },
    { sel: ['.foot a[href="about.html#data"]'], h: 'Keep a copy', film: 'backup',
      t: 'Your notes live only in this browser. Save a backup file now and then, and before you change phones. The same file carries your work to another device.' },
    { sel: ['.foot [data-report]'], h: 'Tell us what is wrong',
      t: 'This is a draft that teachers are still checking. If something is wrong or unclear, report it from the foot of any page. Where the toolkit differs from your department, follow your department.' }
  ];
  var tour = null;
  function pick(list) { for (var i = 0; i < list.length; i++) { var e = document.querySelector(list[i]); if (shown(e)) return e; } return null; }
  function place() {
    if (!tour || tour.paused) return;   // a film is playing over the page (since 0.26 and Faculty 0.18)
    var s = STOPS[tour.i], el = tour.el, ring = tour.ring, card = tour.card;
    if (!el || !shown(el)) { ring.hidden = true; card.classList.remove('up'); return; }
    var r = el.getBoundingClientRect(), pad = 6;
    ring.hidden = false;
    ring.style.left = Math.max(2, r.left - pad) + 'px'; ring.style.top = Math.max(2, r.top - pad) + 'px';
    ring.style.width = Math.min(window.innerWidth - 4, r.width + pad * 2) + 'px'; ring.style.height = (r.height + pad * 2) + 'px';
    card.classList.toggle('up', r.top + r.height / 2 > window.innerHeight * 0.5);   /* the thing shown is low on the screen: put the card at the top */
  }
  function stop(i) {
    if (!tour) return;
    tour.i = i; var s = STOPS[i], el = pick(s.sel); tour.el = el;
    var fm = s.film && D.film && D.film.how && D.film.how[s.film];   /* a short film that shows this stop, where the site has it (since 0.26 and Faculty 0.18) */
    tour.card.innerHTML = '<p class="tourn">Stop ' + (i + 1) + ' of ' + STOPS.length + '</p><h2 id="tourH">' + esc(s.h) + '</h2><p>' + esc(s.t) + '</p>' +
      (fm ? '<p class="tourfilm"><button type="button" class="link" data-tour="film">' + esc(fm.label || 'Watch how') + ' (' + (fm.secs || 20) + ' seconds)</button></p>' : '') +
      '<div class="row"><button type="button" class="small" data-tour="back"' + (i ? '' : ' disabled') + '>Back</button><button type="button" class="primary small" data-tour="next">' + (i === STOPS.length - 1 ? 'Finish' : 'Next') + '</button><button type="button" class="link" data-tour="end">End the tour</button></div>';
    if (el) { var fixed = el.closest('.botbar, .top, .devbar'); if (!fixed) { try { el.scrollIntoView({ block: 'center' }); } catch (e) { el.scrollIntoView(); } } }
    setTimeout(place, 60); setTimeout(place, 400);
    var nx = tour.card.querySelector('[data-tour="next"]'); if (nx) nx.focus();
  }
  function endTour() {
    if (!tour) return;
    window.removeEventListener('scroll', place, true); window.removeEventListener('resize', place);
    tour.ring.remove(); tour.card.remove(); var back = tour.from; tour = null;
    UI.tour = 1; if (D.store) D.store.set('ui', UI);
    var ask = document.getElementById('tourAsk'); if (ask) ask.remove();
    if (back && back.focus && document.contains(back)) back.focus();
  }
  function startTour(from) {
    if (tour) return;
    if (D.closeModal) { try { D.closeModal(); } catch (e) {} }
    var ring = document.createElement('div'); ring.className = 'tourring noprint'; ring.setAttribute('aria-hidden', 'true');
    var card = document.createElement('div'); card.className = 'tourcard noprint'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-labelledby', 'tourH');
    document.body.appendChild(ring); document.body.appendChild(card);
    tour = { i: 0, ring: ring, card: card, from: from || null, el: null };
    card.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tour]'); if (!b || !tour) return; var a = b.getAttribute('data-tour');
      if (a === 'film') { film(); return; }
      if (a === 'end') endTour(); else if (a === 'back') stop(Math.max(0, tour.i - 1)); else if (tour.i >= STOPS.length - 1) endTour(); else stop(tour.i + 1);
    });
    window.addEventListener('scroll', place, true); window.addEventListener('resize', place);
    stop(0);
  }
  /* the film of a stop plays over the page while the tour waits, and the tour comes back at the same stop when the film is closed */
  function film() {
    var k = tour && STOPS[tour.i].film, fm = k && D.film && D.film.how && D.film.how[k]; if (!fm) return;
    tour.filming = 1; tour.paused = 1; tour.ring.hidden = true; tour.card.hidden = true;
    D.film.open(fm.src, { title: fm.title, says: fm.says, poster: fm.poster, how: 1, onclose: function () {
      if (!tour) return; tour.paused = 0; tour.card.hidden = false; setTimeout(function () { if (tour) tour.filming = 0; }, 80); place();
      var b = tour.card.querySelector('[data-tour="film"]') || tour.card.querySelector('[data-tour="next"]'); if (b) b.focus();
    } });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tour && !tour.filming) endTour(); });
  D.tour = { start: startTour, end: endTour, stops: STOPS.length };
  /* where the tour is offered: a line on the home page until it has been taken or declined, and a link at the foot of every page */
  var footCol = document.querySelector('.foot .wrap > div:last-child');
  if (footCol) {
    var tb = document.createElement('div'); tb.innerHTML = '<button type="button" class="link" data-tourgo style="padding-left:0">Show me around</button>'; footCol.appendChild(tb);
  }
  if (file === 'index.html' && !UI.tour) {
    var lead = document.querySelector('.hero .lead');
    if (lead) {
      var ask = document.createElement('p'); ask.className = 'resume'; ask.id = 'tourAsk';
      ask.innerHTML = '<b>New here?</b> <button type="button" class="link" data-tourgo>Take the one-minute tour</button> <button type="button" class="link" data-tourno>Not now</button>';
      lead.parentNode.insertBefore(ask, lead.nextSibling);
    }
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-tourgo]');
    if (g) { e.preventDefault(); if (file === 'index.html') startTour(g); else location.href = 'index.html?tour=1'; return; }
    var no = e.target.closest && e.target.closest('[data-tourno]');
    if (no) { UI.tour = 1; if (D.store) D.store.set('ui', UI); var a = document.getElementById('tourAsk'); if (a) a.remove(); }
  });
  if (file === 'index.html' && /[?&]tour=1/.test(location.search)) window.addEventListener('load', function () { setTimeout(function () { startTour(null); }, 500); });

  /* ================= 5. The front door: no floating Home button over its cards ================= */
  if (file === 'start.html') document.body.classList.add('nofab');

  /* ================= 6. For screen readers (found by a sweep with every rule set, December 2026) =================
     The strip that names the two institutions becomes a named region. A heading that skips a level (h2 then h4) is announced one level down from the heading before it; its look does not change. An empty corner cell of a table stops claiming to be a heading. */
  var ib = document.querySelector('.initbar');
  if (ib && !ib.getAttribute('role')) { ib.setAttribute('role', 'region'); ib.setAttribute('aria-label', 'Whose toolkit this is'); }
  var dbar = document.querySelector('.draftbar');
  if (dbar) { dbar.setAttribute('role', 'region'); dbar.setAttribute('aria-label', 'Status of this draft'); }
  function tidy() {
    var hs = document.querySelectorAll('h1, h2, h3, h4, h5, h6'), prev = 0;
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i]; if (h.offsetParent === null && getComputedStyle(h).position !== 'fixed') continue;
      if (h.getAttribute('data-hl')) { h.removeAttribute('aria-level'); h.removeAttribute('role'); h.removeAttribute('data-hl'); }
      var lvl = +h.nodeName.charAt(1), eff = lvl;
      if (lvl > prev + 1 && prev > 0) { eff = prev + 1; h.setAttribute('role', 'heading'); h.setAttribute('aria-level', String(eff)); h.setAttribute('data-hl', '1'); }
      prev = eff;
    }
    var ths = document.querySelectorAll('main th');
    for (var j = 0; j < ths.length; j++) {
      var th = ths[j]; if (th.childNodes.length || th.getAttribute('aria-label')) continue;
      var td = document.createElement('td'); td.className = th.className; if (th.getAttribute('style')) td.setAttribute('style', th.getAttribute('style')); if (th.colSpan > 1) td.colSpan = th.colSpan; if (th.rowSpan > 1) td.rowSpan = th.rowSpan;
      th.parentNode.replaceChild(td, th);
    }
  }
  var tidyT = 0, tidyLater = function (ms) { clearTimeout(tidyT); tidyT = setTimeout(tidy, ms); };
  window.addEventListener('load', function () { tidyLater(500); });
  window.addEventListener('hashchange', function () { tidyLater(400); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('main, .modal')) tidyLater(750); });
  D.tidy = tidy;

  /* ================= 7. For the keyboard (found by walking every page with Tab, December 2026) =================
     A dialog keeps the focus inside it until it is closed, and then gives it back to where it was. The first Tab stop on every page is a way past the menu. */
  function openModal() { return document.querySelector('.modal.open'); }
  function canFocus(m) { return Array.prototype.filter.call(m.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])'), function (e) { return !e.disabled && shown(e); }); }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return; var m = openModal(); if (!m) return;
    var f = canFocus(m); if (!f.length) { e.preventDefault(); return; }
    var first = f[0], last = f[f.length - 1], at = document.activeElement;
    if (!m.contains(at)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && at === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  }, true);
  var lastOut = null, opener = null, watch = null;
  document.addEventListener('focusin', function (e) {
    var m = document.querySelector('.modal');
    if (m && !watch && typeof MutationObserver === 'function') {
      watch = new MutationObserver(function () {
        if (m.classList.contains('open') || !opener) return; var o = opener; opener = null;
        setTimeout(function () { var at = document.activeElement; if (!openModal() && document.contains(o) && o.focus && (!at || at === document.body || m.contains(at))) o.focus(); }, 40);
      });
      watch.observe(m, { attributes: true, attributeFilter: ['class'] });
    }
    if (m && m.classList.contains('open') && m.contains(e.target)) { if (!opener) opener = lastOut; }
    else if (!tour || !tour.card.contains(e.target)) lastOut = e.target;
  });
  var mainEl = document.querySelector('main'), host = document.querySelector('.initbar .wrap') || document.querySelector('.initbar');
  if (mainEl && host && !document.querySelector('.skip')) {
    var sk = document.createElement('button'); sk.type = 'button'; sk.className = 'skip'; sk.textContent = 'Skip to the content';
    sk.addEventListener('click', function () { if (!mainEl.hasAttribute('tabindex')) mainEl.setAttribute('tabindex', '-1'); mainEl.focus(); try { mainEl.scrollIntoView({ block: 'start' }); } catch (x) { mainEl.scrollIntoView(); } });
    host.insertBefore(sk, host.firstChild);
  }
  /* ---- A review stamp on every section of the PG Edition. The About page says each section carries one.
     A section whose own script draws a stamp keeps that one; the others get the page's default,
     which says plainly that no teacher has checked it yet. ---- */
  (function () {
    var file = (location.pathname.split('/').pop() || 'index.html');
    if (FA || !D.stamp || /^(index|about|start|review|teachers)\.html$/.test(file)) return;
    var main = document.querySelector('main'); if (!main || !main.querySelector('section[id]')) return;
    var room = ((document.querySelector('h1') || {}).textContent || document.title || '').trim(), busy = 0;
    function pass() {
      busy = 0;
      [].forEach.call(main.querySelectorAll('section[id]'), function (s) {
        if (s.parentNode && s.parentNode.closest && s.parentNode.closest('section[id]')) return;   /* a panel inside a tab is covered by the tab's stamp */
        var own = s.querySelector('.stamp:not(.stampdef)'), def = null;
        [].forEach.call(s.children, function (c) { if (c.classList && c.classList.contains('stampdef')) def = c; });
        if (own && def) { def.parentNode.removeChild(def); return; }
        if (own || def || s.querySelector('[data-stamp]')) return;
        var tab = document.querySelector('#tabs a[href="#' + s.id + '"]'), what = room + (tab ? ': ' + tab.textContent.trim() : '');
        var box = document.createElement('div'); box.innerHTML = D.stamp(D.tier(s.id) === 1 ? s.id : 'page.' + file, what);
        var el = box.firstChild; if (!el) return; el.classList.add('stampdef'); s.appendChild(el);
      });
    }
    function soon() { if (!busy) busy = setTimeout(pass, 60); }
    document.addEventListener('DOMContentLoaded', soon); setTimeout(soon, 0);
    try { new MutationObserver(soon).observe(main, { childList: true, subtree: true }); } catch (x) {}
    D.stampAll = pass;
  })();
  /* ---- The 45-second film: a card on the front door and the home pages opens it in a dialogue box.
     Nothing is fetched until it is asked for; it does not start by itself when the device asks for less motion;
     closing the box stops it and lets go of the file. The text alternative says everything the film shows. ---- */
  (function () {
    var SAYS = ['A resident\u2019s week: When is my thesis due? Whom do I call at 2 am? How do I present a long case in twenty minutes?',
      'And a teacher\u2019s: How do I give feedback that changes something? How do I guide a first thesis?',
      'Department Without Walls. Free, for every college: a toolkit for psychiatry residents and their teachers in India, for MD, DNB and DPM.',
      'For residents: My 36 Months, Seminar in a Box, Thesis Navigator, Case Studio, Practice toolkit, Skills Lab, Posting guides and the Past Paper Atlas.',
      'For teachers: Teaching Studio, Supervision Room, Assessment Lab, Examiner\u2019s Room, Mentoring Room, Research Guides\u2019 Desk, Safe Learning and the Tools desk.',
      'No login. Nothing you type leaves your phone. It does not rank you. It is a draft: teachers are still checking the content, and every section says whether it has been checked.',
      'Free for every psychiatry department, with a QR code for the start page and the logos of St. John\u2019s Medical College and the Indian Teachers of Psychiatry: an initiative of the Department of Psychiatry, St. John\u2019s Medical College, Bengaluru, and the Indian Teachers of Psychiatry (IToP).'];
    var watching = null, after = null;
    function stop() {
      if (!watching) return;
      try { watching.pause(); watching.removeAttribute('src'); watching.load(); } catch (x) {}
      if (watching.parentNode) watching.parentNode.removeChild(watching);
      watching = null;
    }
    /* o (since 0.26 and Faculty 0.18, for the short how-to films): { title, says, poster, how, onclose } */
    function openFilm(src, o) {
      o = o || {};
      if (!D.modal) { location.href = src; return; }
      var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, says = o.says || SAYS;
      var m = D.modal(o.title || 'Department Without Walls in 45 seconds',
        '<video class="filmv' + (o.how ? ' howv' : '') + '" controls playsinline muted preload="auto"' + (still ? '' : ' autoplay') + ' poster="' + D.esc(o.poster || 'film.jpg') + '" src="' + D.esc(src) + '" aria-describedby="filmSays"></video>' +
        '<details class="filmtext" id="filmSays"><summary>What the film ' + (o.how ? 'shows' : 'says') + '</summary><ol>' + says.map(function (x) { return '<li>' + D.esc(x) + '</li>'; }).join('') + '</ol></details>',
        [{ label: 'Close', primary: true }]);
      watching = m && m.querySelector('video.filmv'); after = o.onclose || null;
      if (m && !m._filmWatch) {
        m._filmWatch = true;
        try { new MutationObserver(function () { if (!m.classList.contains('open')) { stop(); var f = after; after = null; if (f) setTimeout(f, 0); } }).observe(m, { attributes: true, attributeFilter: ['class'] }); } catch (x) {}
      }
    }
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[data-film]') : null;
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var key = a.getAttribute('data-film'), how = key && D.film && D.film.how && D.film.how[key];
      e.preventDefault(); openFilm(a.getAttribute('href'), how ? { title: how.title, says: how.says, poster: how.poster, how: 1 } : null);
    });
    if (/[?&]film=1(&|$)/.test(location.search) && document.querySelector('a[data-film]')) setTimeout(function () { openFilm('film.mp4'); }, 350);
    D.film = { open: openFilm, stop: stop, says: SAYS, how: (D.film && D.film.how) || {} };
  })();
})();
/* ---- MORE26: added in PG 0.26 and Faculty 0.18. Changed since you last read it; Listen; pocket cards from Case Studio; short how-to films; a soft change between tabs; the app's shortcuts.
   Home-made; nothing is loaded from another website, and nothing leaves the device. Search inside the tools is in MORE25 and build/ft25.py. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var CFG = D.CFG || {}, file = (location.pathname.split('/').pop() || 'index.html') || 'index.html', VER = CFG.version || '';
  var edEl = document.querySelector('.top .edition'), FA = !!(edEl && /faculty/i.test(edEl.textContent));
  function esc(s) { return D.esc ? D.esc(s) : String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function still() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function own() { try { return !!(D.store && D.device && D.device() === 'own'); } catch (e) { return false; } }
  function day(iso) { try { var d = D.parseD(iso); return d ? D.fmt(d) : ''; } catch (e) { return ''; } }
  function later(fn) { if (document.readyState === 'complete') setTimeout(fn, 0); else window.addEventListener('load', function () { setTimeout(fn, 0); }); }
  /* the section a tab shows now; on a page without tabs, the page */
  function openTab() {
    var L = document.querySelectorAll('nav.tabs a[href^="#"]');
    for (var i = 0; i < L.length; i++) { var s = document.getElementById(L[i].getAttribute('href').slice(1)); if (s && !s.hidden) return s; }
    return null;
  }

  /* ================= 1. Changed since you last read it =================
     When a section is opened on the reader's own device, the fingerprint of its text (data-h, made when the site is built) is kept with the date.
     When a later version changes that text, the section says so at its top, its tab carries a mark, and the home page lists it. Nothing is kept on a shared device. */
  var RK = 'readh';
  function readMap() { var R = D.store ? D.store.get(RK, {}) : {}; return R && typeof R === 'object' && !Array.isArray(R) ? R : {}; }
  function marked() { var s = openTab(); if (s && s.hasAttribute('data-h')) return s; if (!document.querySelector('nav.tabs')) return document.querySelector('main[data-h]'); return null; }
  function keyOf(el) { return el.tagName === 'MAIN' ? file : file + '#' + el.id; }
  function note(el, when) {
    if (el.querySelector('.chgnote')) return;
    var p = document.createElement('p'); p.className = 'chgnote'; p.setAttribute('role', 'note');
    p.innerHTML = '<b>Changed since you last read it</b>' + (when ? ' on ' + esc(day(when)) : '') + '. <a href="about.html#changes">See what changed</a>';
    if (el.tagName === 'MAIN') { var a = el.querySelector('.favrow') || el.querySelector('.pagehead'); if (a && a.parentNode) { a.parentNode.insertBefore(p, a.nextSibling); return; } }
    var f = el.firstElementChild;
    if (f && /^H[1-3]$/.test(f.tagName)) el.insertBefore(p, f.nextSibling); else el.insertBefore(p, f);
  }
  function dots(R) {
    Array.prototype.forEach.call(document.querySelectorAll('nav.tabs a[href^="#"]'), function (a) {
      var sid = a.getAttribute('href').slice(1), s = document.getElementById(sid), h = s && s.getAttribute('data-h'), r = R[file + '#' + sid];
      var on = !!(h && r && r[0] && r[0] !== h), d = a.querySelector('.chgdot');
      if (on && !d) { d = document.createElement('span'); d.className = 'chgdot'; d.innerHTML = '<span class="sr-only"> (changed since you last read it)</span>'; a.appendChild(d); a.title = 'Changed since you last read it'; }
      else if (!on && d) { d.parentNode.removeChild(d); a.removeAttribute('title'); }
    });
  }
  function visit() {
    if (!own()) return;
    var R = readMap(), el = marked();
    if (el) {
      var k = keyOf(el), h = el.getAttribute('data-h'), old = R[k];
      if (old && old[0] && old[0] !== h) note(el, old[1]);
      R[k] = [h, D.iso(D.today())]; D.store.set(RK, R);
    }
    dots(R);
  }
  later(visit);
  window.addEventListener('hashchange', function () { setTimeout(visit, 0); });
  /* the home page: the sections that have changed since they were last read here */
  if (file === 'index.html') later(function () {
    if (!own()) return;
    var R = readMap(); if (!Object.keys(R).length) return;   // nothing read yet on this device: nothing to compare
    var s = document.createElement('script'); s.src = 'sechash.js?v=' + encodeURIComponent(VER);
    s.onload = function () {
      var SH = window.DWW_SH; if (!SH || !SH.h) return;
      var L = Object.keys(SH.h).filter(function (k) { var r = R[k]; return r && r[0] && r[0] !== SH.h[k][0]; });
      if (!L.length || document.getElementById('chgList')) return;
      var MAX = 8, name = function (k) { var x = SH.h[k]; return '<a href="' + esc(k) + '">' + esc(x[2] ? x[1] + ': ' + x[2] : x[1]) + '</a>'; };
      var p = document.createElement('p'); p.className = 'resume chgl'; p.id = 'chgList';
      p.innerHTML = '<b>Changed since you last read ' + (L.length === 1 ? 'it' : 'them') + ':</b> ' + L.slice(0, MAX).map(name).join(', ') +
        (L.length > MAX ? ', and <a href="about.html#changes">' + (L.length - MAX) + ' more</a>' : '') + '. <button type="button" class="link" id="chgDone">Mark ' + (L.length === 1 ? 'it' : 'them') + ' as read</button>';
      var at = document.getElementById('resume') || document.querySelector('.hero .lead');
      if (!at || !at.parentNode) return;
      at.parentNode.insertBefore(p, at.nextSibling);
      document.getElementById('chgDone').addEventListener('click', function () {
        var R2 = readMap(), t = D.iso(D.today()); L.forEach(function (k) { R2[k] = [SH.h[k][0], t]; }); D.store.set(RK, R2);
        if (p.parentNode) p.parentNode.removeChild(p); if (D.toast) D.toast('Marked as read.');
      });
    };
    document.head.appendChild(s);
  });

  /* ================= 2. A soft change between tabs =================
     The same short fade as between pages (styles.css, since 0.24), drawn by the browser. Off when the device asks for less motion, or the browser does not offer it. */
  if (document.startViewTransition) {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || still()) return;
      var a = e.target && e.target.closest ? e.target.closest('nav.tabs a[href^="#"]') : null; if (!a) return;
      var h = a.getAttribute('href'), s = document.getElementById(h.slice(1));
      if (!s || !s.hidden || h === location.hash) return;   // only when another section is about to be shown
      e.preventDefault();
      try {
        var vt = document.startViewTransition(function () {
          return new Promise(function (res) {
            var done = false, fin = function () { if (!done) { done = true; res(); } };
            window.addEventListener('hashchange', function () { setTimeout(fin, 0); }, { once: true });
            setTimeout(fin, 300);   // never hold the page if the change does not come
            location.hash = h;
          });
        });
        ['ready', 'finished', 'updateCallbackDone'].forEach(function (k) { if (vt && vt[k] && vt[k].catch) vt[k].catch(function () {}); });
      } catch (x) { location.hash = h; }
    });
  }

  /* ================= 3. The installed app's shortcuts: Search opens the search box ================= */
  if (/[?&]search=1(&|$)/.test(location.search)) later(function () { if (D.openSearch) D.openSearch(); });

  /* ================= 4. Listen: the open section read aloud by the device's own voices =================
     Only voices that run on the device are used (localService), so no text goes to a speech service. Where the device has none in English, the button does not appear. */
  (function () {
    var S = window.speechSynthesis, row = document.querySelector('.favrow');
    if (!S || !window.SpeechSynthesisUtterance || !row) return;
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'small'; btn.id = 'lisBtn'; btn.textContent = 'Listen'; btn.hidden = true;
    var stopB = document.createElement('button'); stopB.type = 'button'; stopB.className = 'small'; stopB.id = 'lisStop'; stopB.textContent = 'Stop'; stopB.hidden = true;
    var cls = document.getElementById('clsBtn');
    row.insertBefore(btn, cls ? cls.nextSibling : row.firstChild); row.insertBefore(stopB, btn.nextSibling);
    var voice = null, q = [], cur = '', on = false, paused = false, run = 0;
    function pick() {
      var vs = []; try { vs = S.getVoices() || []; } catch (e) {}
      var loc = vs.filter(function (v) { return v.localService && /^en/i.test(v.lang || ''); });
      voice = loc.filter(function (v) { return /^en[-_]IN/i.test(v.lang); })[0] || loc.filter(function (v) { return v.default; })[0] || loc[0] || null;
      btn.hidden = !voice; if (!voice && on) end();
    }
    var SKIPS = 'script, style, noscript, template, button, input, select, textarea, nav, svg, canvas, [data-stamp], .stamp, .wrapstamp, .favrow, .filmrow, .howrow, .chgnote, .ftnote, .noprint, .sr-only, [aria-hidden="true"]';
    function textOf() {
      var el = openTab() || document.querySelector('main') || document.body, c = el.cloneNode(true);
      Array.prototype.forEach.call(c.querySelectorAll(SKIPS), function (x) { x.parentNode.removeChild(x); });
      var box = document.createElement('div'); box.style.cssText = 'position:absolute;left:-9999px;top:0;width:760px'; c.hidden = false; box.appendChild(c); document.body.appendChild(box);
      var t = box.innerText || ''; document.body.removeChild(box); return t;
    }
    /* short pieces at the ends of sentences: long ones stop early in some browsers */
    function pieces(t) {
      var out = [];
      String(t).split(/\n+/).forEach(function (para) {
        para = para.replace(/\s+/g, ' ').trim(); if (!para) return;
        var bits = para.replace(/([.!?;:])\s+/g, '$1\n').split('\n'), buf = '';
        bits.forEach(function (b) {
          while (b.length > 230) { var cut = b.lastIndexOf(', ', 220); if (cut < 80) cut = b.lastIndexOf(' ', 220); if (cut < 40) cut = 220; if (buf) { out.push(buf); buf = ''; } out.push(b.slice(0, cut + 1).trim()); b = b.slice(cut + 1).trim(); }
          if ((buf + ' ' + b).length > 230) { if (buf) out.push(buf); buf = b; } else buf = buf ? buf + ' ' + b : b;
        });
        if (buf) out.push(buf);
      });
      return out.filter(function (x) { return /[a-z0-9]/i.test(x); });
    }
    function paint() { btn.textContent = !on ? 'Listen' : paused ? 'Go on reading' : 'Pause'; btn.classList.toggle('on', on && !paused); stopB.hidden = !on; }
    function say(id) {
      if (id !== run || !on || paused) return;
      cur = q.shift(); if (!cur) { end(); return; }
      var u = new SpeechSynthesisUtterance(cur); u.voice = voice; u.lang = voice.lang; u.rate = 1;
      u.onend = function () { say(id); }; u.onerror = function () { say(id); };
      try { S.speak(u); } catch (e) { end(); }
    }
    function start() { q = pieces(textOf()); if (!q.length || !voice) return; on = true; paused = false; run++; try { S.cancel(); } catch (e) {} paint(); say(run); }
    function end() { on = false; paused = false; q = []; cur = ''; run++; try { S.cancel(); } catch (e) {} paint(); }
    /* a pause stops after the words being said and goes on from them: pause() itself does nothing on some phones */
    btn.addEventListener('click', function () {
      if (!on) start();
      else if (!paused) { paused = true; run++; if (cur) q.unshift(cur); try { S.cancel(); } catch (e) {} paint(); }
      else { paused = false; run++; paint(); say(run); }
    });
    stopB.addEventListener('click', function () { end(); btn.focus(); });
    window.addEventListener('hashchange', function () { if (on) end(); });
    window.addEventListener('pagehide', function () { if (on) end(); });
    pick(); try { S.addEventListener('voiceschanged', pick); } catch (e) { S.onvoiceschanged = pick; }
    D.listen = { start: start, end: end, pieces: pieces, text: textOf, state: function () { return { on: on, paused: paused, left: q.length, voice: voice && voice.name }; } };
  })();

  /* ================= 5. Pocket cards (Case Studio, Presentations): the on-call lists, eight to an A4 sheet =================
     Made from the page's own current text when the button is pressed, so a correction to the page is on the next sheet printed. */
  var pcB = document.getElementById('pcBtn');
  if (pcB) pcB.addEventListener('click', function () {
    var sec = document.getElementById('present'); if (!sec) return;
    function panelOf(title) {
      var hs = sec.querySelectorAll('.panel h3');
      for (var i = 0; i < hs.length; i++) if (hs[i].textContent.trim().indexOf(title) === 0) return hs[i].closest('.panel');
      return null;
    }
    function body(pn, keep) {
      var c = pn.cloneNode(true);
      Array.prototype.forEach.call(c.querySelectorAll('h3, button, .row, .noprint, [data-stamp]'), function (x) { x.parentNode.removeChild(x); });
      Array.prototype.forEach.call(c.querySelectorAll('[id]'), function (x) { x.removeAttribute('id'); });
      Array.prototype.forEach.call(c.querySelectorAll('p'), function (x) { if (keep && !keep(x)) x.parentNode.removeChild(x); });
      return c.innerHTML;
    }
    var now = D.fmt(D.today()), foot = '<p class="pcfoot">Department Without Walls, ' + (FA ? 'Faculty' : 'PG') + ' version ' + esc(VER) + ', printed ' + esc(now) + '. An unreviewed draft: follow your hospital\u2019s policy.</p>';
    var DEF = [
      ['Two-minute ward round', 'Two-minute ward round', null],
      ['Before you call the consultant', 'Before you call: SBAR', function (p) { return !/small/.test(p.className) || /Write it down/.test(p.textContent); }],
      ['Call a senior at once if', 'Call a senior at once if', function (p) { return !/restrain/i.test(p.textContent) || !/section 97/.test(p.textContent); }],
      ['Call a senior at once if', 'Restraint, within the law', 'restraint'],
      ['Handing over', 'Handing over: I-PASS', null],
      ['Your first on-call', 'Your first on-call', null]
    ];
    var cards = [];
    DEF.forEach(function (d) {
      var pn = panelOf(d[0]); if (!pn) return;
      var html;
      if (d[2] === 'restraint') {
        var ps = pn.querySelectorAll('p'), law = null; for (var i = 0; i < ps.length; i++) if (/section 97/.test(ps[i].textContent)) law = ps[i];
        if (!law) return; html = '<p>' + law.innerHTML + '</p>';
      } else html = body(pn, d[2]);
      cards.push('<div class="pcard"><h3>' + esc(d[1]) + '</h3>' + html + foot + '</div>');
    });
    if (!cards.length) return;
    cards.push('<div class="pcard pcqr"><h3>The full page</h3><div id="pcQr" aria-hidden="true"></div><p>Case Studio, Presentations: the formats for presenting a case, and these lists with their sources.</p>' + foot + '</div>');
    cards.push('<div class="pcard"><h3>About these cards</h3><p>Learning formats from Department Without Walls, printed from the page as it stood on ' + esc(now) + '. No teacher has checked them yet.</p>' +
      '<p>Where your hospital\u2019s policy, the Mental Healthcare Act, 2017, or your consultant\u2019s instruction says otherwise, follow them.</p><p>The cards carry no patient details. Real patient records and tasks stay in your hospital\u2019s own systems.</p>' + foot + '</div>');
    var old = document.getElementById('pcards'); if (old) old.parentNode.removeChild(old);
    var box = document.createElement('div'); box.id = 'pcards'; box.innerHTML = cards.slice(0, 8).join(''); document.body.appendChild(box);
    var H = document.documentElement, done = false;
    function clean() { if (done) return; done = true; H.classList.remove('pcprint'); if (box.parentNode) box.parentNode.removeChild(box); window.removeEventListener('afterprint', clean); }
    function go() {
      H.classList.add('pcprint'); window.addEventListener('afterprint', clean);
      try { window.print(); } catch (e) {}
      setTimeout(function () { if (!(window.matchMedia && matchMedia('print').matches)) clean(); }, 1500);   // where afterprint does not come
    }
    var url = (FA ? 'https://suhaschandran4.github.io/Department-Without-Walls-Faculty-Edition/' : 'https://suhaschandran4.github.io/Department-without-walls/') + 'cases.html#present';
    function qr() { try { var c = window.qrcode(0, 'M'); c.addData(url); c.make(); document.getElementById('pcQr').innerHTML = c.createSvgTag({ cellSize: 3, margin: 1, scalable: true }); } catch (e) {} go(); }
    if (window.qrcode) qr(); else { var sc = document.createElement('script'); sc.src = 'qr.js?v=' + encodeURIComponent(VER); sc.onload = qr; sc.onerror = go; document.head.appendChild(sc); }
  });

  /* ================= 6. Short how-to films =================
     About twenty seconds each, silent, filmed from the toolkit itself with made-up entries. A link sits in the part of the page each one shows, and the tour offers them.
     HOWON: the films this copy of the site has, with their length in seconds; the build fills it in (build/p26.py). */
  var HOWON = {"backup": 16, "form": 20};
  var HOW = {
    dates: { label: 'Watch how to set your dates', title: 'Set your dates in My 36 Months', src: 'howdates.mp4', poster: 'howdates.jpg', says: [
      'My 36 Months opens with an invented example plan. Press Make it mine to put in your own details.',
      'Enter the date you joined residency. The film uses 1 August 2026.',
      'Choose your course: MD Psychiatry or DNB Psychiatry.',
      'Add the synopsis, thesis and examination dates your department office gives you, where they differ from the usual ones.',
      'Press Save my details. The plan for all three years appears, with every deadline and the posting for each month. It stays on this device.'] },
    genogram: { label: 'Watch how to draw a genogram', title: 'Draw a genogram in Case Studio', src: 'howgeno.mp4', poster: 'howgeno.jpg', says: [
      'Open Case Studio and choose Genogram: three generations on one page.',
      'Start from the made-up example, or from a blank page.',
      'Each person is a row, by role only: never a name and never initials. Tick Illness and say which, in a few words. The film adds depression for the mother.',
      'The drawing follows the rows. Save it as a picture for the case you present.',
      'It is an unreviewed draft: where your department draws a symbol differently, follow your department.'] },
    backup: { label: 'Watch how to keep a backup', title: 'Keep a backup of your work', src: 'howbackup.mp4', poster: 'howbackup.jpg', says: [
      'Your work is kept only in this browser, on this device.',
      'At the foot of any page, tap Back up your data, then Save a backup file. The file goes to your downloads.',
      'Keep the file where only you can open it. Never send it to a group.',
      'On a new phone or laptop, open the same place and choose the file under Restore from a backup file.',
      'Save a new backup once a month, and before you change phones.'] },
    form: { label: 'Watch how to fill the two-minute card', title: 'Give feedback with the two-minute card', src: 'howform.mp4', poster: 'howform.jpg', says: [
      'On the home page, start from what you need to do: I need to give feedback on what I just saw.',
      'In the two-minute card, say what you watched and how you saw it.',
      'Write one thing done well and one thing to change, each from what you saw.',
      'Agree the next step and when you will look again.',
      'Press Copy to send, and paste it into a message to the resident. Nothing typed here is saved, and the card asks for no patient or resident names.'] }
  };
  var how = (D.film && D.film.how) || {};
  Object.keys(HOW).forEach(function (k) { if (HOWON[k]) { how[k] = HOW[k]; how[k].secs = HOWON[k]; } });
  if (D.film) D.film.how = how;
  var mh = /[?&]how=([a-z]+)/.exec(location.search);
  if (mh && how[mh[1]] && D.film) later(function () { var x = how[mh[1]]; D.film.open(x.src, { title: x.title, says: x.says, poster: x.poster, how: 1 }); });
})();
