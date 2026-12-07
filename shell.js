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
  /* GEN:TIER1 */var TIER1 = ["supervision.chat", "department.duty", "supervision.calls", "supervision.matrix", "supervision.passport", "therapy.limits", "mentoring.notes", "mentoring.scenarios", "mentoring.boundaries", "development.stalls", "development.plan", "development.confidence", "research.integrity", "research.trouble", "safe.distress", "safe.errors", "safe.repair", "learning.check", "learning.unlearn", "learning.bridge", "learning.challenge", "lab.topics", "lab.fiveways", "lab.misconceptions", "exams.calibrate", "teaching.opd", "teaching.language", "department.ai", "commons.concern", "commons.wellbeing", "commons.scenarios", "fellows.who", "fellows.supervise", "fellows.layered", "fellows.assess", "fellows.scenarios", "edresearch.ethics", "exams.examiner", "exams.organise", "research.coguide", "safe.after", "therapy.group", "academy.senior", "department.upward", "page.supervision.html", "page.mentoring.html", "page.development.html", "page.safe.html", "page.learning.html", "page.lab.html", "page.commons.html", "page.fellows.html"];/* /GEN:TIER1 */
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
  /* GEN:STATIC */var STATIC = [["Tools desk", "tools.html", "Room", "All tools Every form, letter and builder in one searchable place, with the tasks that save most time."], ["Teaching Studio", "teaching.html", "Room", "Teaching Plan a session, teach on the ward and in a crowded OPD, teach across languages, chair and moderate seminars, journal clubs and case conferences, find free material, use the time you have, and rehearse."], ["Plan a session in five minutes", "teaching.html#build", "Teaching Studio", "Plan a session"], ["How much time do you have?", "teaching.html#time", "Teaching Studio", "How much time?"], ["Teaching on the ward and in the OPD", "teaching.html#ward", "Teaching Studio", "Ward and OPD"], ["Teaching in a crowded OPD", "teaching.html#opd", "Teaching Studio", "A busy OPD teach crowded busy outpatient teaching in a crowded opd"], ["Teaching across languages", "teaching.html#language", "Teaching Studio", "Languages"], ["Chairing and moderating", "teaching.html#chair", "Teaching Studio", "Chairing and moderating"], ["Session kits", "teaching.html#teach", "Teaching Studio", "Session kits"], ["Open shelf", "teaching.html#shelf", "Teaching Studio", "Open shelf"], ["Beyond the slides", "teaching.html#methods", "Teaching Studio", "Beyond the slides"], ["One session, eight uses", "teaching.html#reuse", "Teaching Studio", "One session, eight uses"], ["Teaching with others", "teaching.html#mdt", "Teaching Studio", "Teaching with others"], ["Rehearse an explanation", "teaching.html#rehearse", "Teaching Studio", "Rehearse"], ["Supervision Room", "supervision.html", "Room", "Supervision Agreements, what residents may do alone, the weekly hour, night calls, handover between postings and the passport."], ["Start each posting with an agreement", "supervision.html#agreement", "Supervision Room", "Agreement"], ["What residents may do alone", "supervision.html#matrix", "Supervision Room", "What residents may do alone"], ["Supervising day to day", "supervision.html#log", "Supervision Room", "Day to day"], ["When a resident calls you", "supervision.html#calls", "Supervision Room", "Night calls"], ["The department WhatsApp group", "supervision.html#chat", "Supervision Room", "WhatsApp group whatsapp telegram messaging chat group confidentiality photos question of the day whatsapp, telegram and messaging groups"], ["Handover between postings", "supervision.html#handover", "Supervision Room", "Handover"], ["A resident on district posting", "supervision.html#district", "Supervision Room", "District posting district residency drp posting away remote distance call a resident away on the district residency posting"], ["Reviewing a resident's competency passport", "supervision.html#passport", "Supervision Room", "The passport opportunity ledger assurance gap exposure missing opportunities a resident has not had"], ["Psychotherapy supervision", "therapy.html", "Room", "Psychotherapy Setting up, micro-skills, a fictional transcript, alliance and ruptures, a case discussion group, and the limits of your own training."], ["Setting up psychotherapy supervision", "therapy.html#start", "Psychotherapy supervision", "Setting up"], ["Teaching therapeutic micro-skills", "therapy.html#skills", "Psychotherapy supervision", "Micro-skills"], ["Reading a session together", "therapy.html#transcript", "Psychotherapy supervision", "A session together"], ["The alliance, ruptures and reactions", "therapy.html#alliance", "Psychotherapy supervision", "Alliance and ruptures"], ["A case discussion group", "therapy.html#group", "Psychotherapy supervision", "A case group"], ["The limits of your own training", "therapy.html#limits", "Psychotherapy supervision", "Your limits"], ["Learning to supervise", "therapy.html#supervisors", "Psychotherapy supervision", "Learning to supervise"], ["Assessment Lab", "assessment.html", "Room", "Workplace assessment Thirteen methods compared, observation forms, three observed interviews a year, calibrating your ratings, feedback that helps, a written learning goal and the quarterly review."], ["Thirteen ways to assess in the workplace", "assessment.html#methods", "Assessment Lab", "Thirteen methods"], ["Observe and give feedback", "assessment.html#observe", "Assessment Lab", "Observe"], ["Calibrate your ratings", "assessment.html#calibrate", "Assessment Lab", "Calibrate"], ["Feedback that helps", "assessment.html#feedback", "Assessment Lab", "Feedback give better feedback giving better feedback"], ["The quarterly review", "assessment.html#review", "Assessment Lab", "Quarterly review"], ["From what you notice to what the resident practises", "assessment.html#loop", "Assessment Lab", "The learning loop prescription pad intervention library difficulty practice bridge an educational prescription: from what you notice to what the resident practises"], ["Examiner's Room", "exams.html", "Room", "Examinations Blueprints, better questions, OSCE, OSLER and OSPE, calibration, mock examinations, being an examiner, organising the examination and item analysis."], ["Blueprint a paper", "exams.html#blueprint", "Examiner's Room", "Blueprint"], ["Better questions", "exams.html#questions", "Examiner's Room", "Better questions"], ["OSCE stations", "exams.html#osce", "Examiner's Room", "OSCE stations"], ["The structured long case (OSLER)", "exams.html#osler", "Examiner's Room", "OSLER"], ["Stations without a patient (OSPE)", "exams.html#ospe", "Examiner's Room", "OSPE"], ["Examiner calibration", "exams.html#calibrate", "Examiner's Room", "Calibration"], ["Mock examinations", "exams.html#mock", "Examiner's Room", "Mock examinations"], ["When you are an examiner", "exams.html#examiner", "Examiner's Room", "Being an examiner examine candidate examiner viva examining a candidate"], ["Organising the examination", "exams.html#organise", "Examiner's Room", "Organising"], ["After the examination", "exams.html#analysis", "Examiner's Room", "After the examination"], ["Mentoring Room", "mentoring.html", "Room", "Mentoring Starting well, three years of meetings, matching, conversations to practise, private notes, groups and boundaries."], ["Starting mentoring well", "mentoring.html#start", "Mentoring Room", "Starting well"], ["Three years of meetings", "mentoring.html#plan", "Mentoring Room", "Three years"], ["Matching mentors and residents", "mentoring.html#match", "Mentoring Room", "Matching"], ["Conversations to practise", "mentoring.html#scenarios", "Mentoring Room", "Conversations"], ["Mentor's notes", "mentoring.html#notes", "Mentoring Room", "Notes"], ["Reference letters", "mentoring.html#letter", "Mentoring Room", "Reference letters recommendation reference letter testimonial lor letter of recommendation"], ["Peer and group mentoring", "mentoring.html#groups", "Mentoring Room", "Groups and peers"], ["Boundaries and confidentiality", "mentoring.html#boundaries", "Mentoring Room", "Boundaries"], ["Resident Development", "development.html", "Room", "Each resident When progress stalls, educational plans, stretching a resident who is ready, calibrated confidence and mixed results."], ["When progress stalls", "development.html#stalls", "Resident Development", "When progress stalls rescue recovery behind struggling catch up when a resident has fallen behind resident progressing progress stuck slow a resident who is not progressing"], ["Educational plans", "development.html#plan", "Resident Development", "Educational plans"], ["Stretching a resident who is ready for more", "development.html#stretch", "Resident Development", "Ready for more"], ["When confidence and ability differ", "development.html#confidence", "Resident Development", "Confidence and ability"], ["When examination and clinical performance differ", "development.html#discordant", "Resident Development", "Mixed results"], ["Research Guides' Desk", "research.html", "Room", "Thesis and research Your first thesis student, being a co-guide, every stage, meeting agendas, ten problems worked through, integrity and four rubrics."], ["Your first thesis student", "research.html#first", "Research Guides' Desk", "Your first student"], ["When you are the co-guide", "research.html#coguide", "Research Guides' Desk", "Co-guide"], ["What to check at each stage", "research.html#stages", "Research Guides' Desk", "Each stage"], ["Thesis meetings", "research.html#meeting", "Research Guides' Desk", "Meetings"], ["Ten problems, worked through", "research.html#trouble", "Research Guides' Desk", "Ten problems"], ["How much should a guide do?", "research.html#howmuch", "Research Guides' Desk", "How much to do"], ["Research integrity and the responsible use of AI", "research.html#integrity", "Research Guides' Desk", "Integrity and AI"], ["Four rubrics", "research.html#review", "Research Guides' Desk", "Rubrics"], ["Fellows' Room", "fellows.html", "Room", "DM residents and fellows Supervising DM residents and post-doctoral fellows: designing a fellowship, a near-colleague, the fellow as supervisor, assessment, research and after."], ["Who fellows are, and what is different", "fellows.html#who", "Fellows' Room", "Who fellows are"], ["Designing or reviewing a fellowship", "fellows.html#design", "Fellows' Room", "Design a fellowship"], ["Supervising a near-colleague", "fellows.html#supervise", "Fellows' Room", "A near-colleague"], ["The fellow as supervisor", "fellows.html#layered", "Fellows' Room", "Fellow as supervisor"], ["Assessing fellows", "fellows.html#assess", "Fellows' Room", "Assessment"], ["Research in a short fellowship", "fellows.html#research", "Fellows' Room", "Research"], ["After the fellowship", "fellows.html#after", "Fellows' Room", "After the fellowship"], ["Fellows: situations to practise", "fellows.html#scenarios", "Fellows' Room", "Situations"], ["Department Builder", "department.html", "Room", "The department An annual programme, induction, small departments, workload, lost teaching, memory, an evidence folder, meeting packs, shared expectations, improvement, feedback from residents and a position on AI."], ["An academic programme for the year", "department.html#programme", "Department Builder", "The year's programme"], ["Induction: the first 30 days", "department.html#induction", "Department Builder", "Induction"], ["Teaching with few resources", "department.html#resources", "Department Builder", "Few resources"], ["Who carries the teaching?", "department.html#workload", "Department Builder", "Workload capacity sustainability calculator time teachers enough can we deliver this programme? workload"], ["Duty roster check", "department.html#duty", "Department Builder", "Duty roster check duty hours roster rota nights weekend fair equity weekly off 74 are nights and weekends shared fairly?"], ["The education lost register", "department.html#lost", "Department Builder", "Lost teaching cancelled class alternative missed session make up when a class is cancelled: the education lost register"], ["The department's memory", "department.html#memory", "Department Builder", "Memory"], ["Evidence folder", "department.html#evidence", "Department Builder", "Evidence folder"], ["Meeting packs and the action register", "department.html#meetings", "Department Builder", "Meetings"], ["When teachers disagree", "department.html#consensus", "Department Builder", "When teachers disagree"], ["Small improvements", "department.html#improve", "Department Builder", "Improvements"], ["Feedback from residents", "department.html#upward", "Department Builder", "Feedback from residents"], ["Artificial intelligence: agreeing what is acceptable", "department.html#ai", "Department Builder", "AI"], ["Department self-check", "department.html#check", "Department Builder", "Self-check"], ["Safe Learning", "safe.html", "Room", "Dignity and safety A private self-check, the hidden curriculum, a resident in distress, learning from errors, after a serious incident, case review, repair, equity and a charter."], ["Can residents learn without fear with me?", "safe.html#selfcheck", "Safe Learning", "Self-check"], ["The hidden curriculum", "safe.html#hidden", "Safe Learning", "Hidden curriculum"], ["A resident in distress", "safe.html#distress", "Safe Learning", "A resident in distress"], ["Learning from a clinical error", "safe.html#errors", "Safe Learning", "Learning from errors"], ["After a serious incident", "safe.html#after", "Safe Learning", "After a serious incident"], ["A case review meeting", "safe.html#review", "Safe Learning", "Case review"], ["Repairing a working relationship", "safe.html#repair", "Safe Learning", "Repair"], ["Who gets which opportunities?", "safe.html#equity", "Safe Learning", "Equity invisible resident quiet overlooked attention distribution fairness who have we missed? who gets which opportunities"], ["A departmental educational charter", "safe.html#charter", "Safe Learning", "Charter"], ["Faculty Commons", "commons.html", "Room", "Colleagues Teachers helping teachers: a faculty circle, peer coaching, a new colleague, the only teacher, a colleague in difficulty, disagreement and looking after yourselves."], ["A faculty circle", "commons.html#circle", "Faculty Commons", "A faculty circle"], ["Peer coaching between colleagues", "commons.html#coach", "Faculty Commons", "Peer coaching"], ["When a new colleague joins", "commons.html#newcol", "Faculty Commons", "A new colleague"], ["If you are the only one", "commons.html#solo", "Faculty Commons", "The only one only faculty member available alone single teacher the only faculty member available"], ["A colleague you are worried about", "commons.html#concern", "Faculty Commons", "A colleague in difficulty"], ["When teachers disagree", "commons.html#disagree", "Faculty Commons", "Disagreement"], ["Looking after yourselves", "commons.html#wellbeing", "Faculty Commons", "Looking after yourselves"], ["Colleagues: situations to practise", "commons.html#scenarios", "Faculty Commons", "Situations"], ["Faculty Exchange", "exchange.html", "Room", "Across colleges Proposed formats for help between colleges: a network, a help clinic, a common formative paper, a shared audit, peer review, and how to contribute."], ["A network of teachers", "exchange.html#network", "Faculty Exchange", "A network"], ["A help clinic for teaching problems", "exchange.html#clinic", "Faculty Exchange", "A help clinic teaching consultation service advice stuck problem a consultation for a teaching problem: the help clinic"], ["A common formative paper", "exchange.html#paper", "Faculty Exchange", "A common paper"], ["A shared audit", "exchange.html#audit", "Faculty Exchange", "A shared audit"], ["Peer review of teaching material", "exchange.html#peer", "Faculty Exchange", "Peer review"], ["Contribute, and be credited", "exchange.html#contribute", "Faculty Exchange", "Contribute"], ["Teacher's Academy", "academy.html", "Room", "Growing as a teacher Pathways by role, your first 100 days, twelve weeks for senior residents, a framework, your portfolio, feedback, reflection and development."], ["Pathways by role", "academy.html#pathways", "Teacher's Academy", "By role"], ["Your first 100 days as a teacher", "academy.html#first100", "Teacher's Academy", "First 100 days"], ["Senior residents: twelve weeks", "academy.html#senior", "Teacher's Academy", "Senior residents"], ["Your development as an educator", "academy.html#framework", "Teacher's Academy", "Framework"], ["Your teaching portfolio", "academy.html#portfolio", "Teacher's Academy", "Portfolio passport capabilities development record without certificates a development passport: your teaching portfolio"], ["Feedback on your teaching", "academy.html#feedback", "Teacher's Academy", "Feedback"], ["Reflecting on your teaching", "academy.html#reflect", "Teacher's Academy", "Reflection"], ["Courses, research and looking after yourself", "academy.html#develop", "Teacher's Academy", "Courses and you"], ["The Learning Faculty", "learning.html", "Room", "Keep learning A knowledge check with confidence, what I no longer teach, keeping lectures current, questions residents asked, 52 weeks."], ["Keep learning", "learning.html#cycle", "The Learning Faculty", "Keep learning"], ["A knowledge check, with confidence", "learning.html#check", "The Learning Faculty", "Knowledge check"], ["What I no longer teach", "learning.html#unlearn", "The Learning Faculty", "No longer taught academic currency half-life outdated living curriculum superseded keeping current: what i no longer teach"], ["Keeping your lectures current", "learning.html#register", "The Learning Faculty", "Lecture register"], ["From evidence to teaching", "learning.html#bridge", "The Learning Faculty", "Evidence to teaching"], ["What changed in my teaching", "learning.html#transfer", "The Learning Faculty", "What changed"], ["What did they ask me today?", "learning.html#asked", "The Learning Faculty", "What they asked"], ["The 52-week teacher", "learning.html#weeks", "The Learning Faculty", "52 weeks"], ["Intellectual challenges", "learning.html#challenge", "The Learning Faculty", "Challenges"], ["Practice Lab", "lab.html", "Room", "Practise teaching Virtual residents, dilemmas, difficult topics, one concept five ways, and how residents misunderstand."], ["Virtual residents", "lab.html#residents", "Practice Lab", "Virtual residents simulator difficult conversation resident challenges anxious conflict difficult teaching conversations to practise"], ["Educational dilemmas", "lab.html#dilemmas", "Practice Lab", "Dilemmas"], ["Teaching difficult topics", "lab.html#topics", "Practice Lab", "Difficult topics"], ["One concept, five ways", "lab.html#fiveways", "Practice Lab", "Five ways"], ["How residents misunderstand", "lab.html#misconceptions", "Practice Lab", "Misconceptions"], ["Education Research Desk", "edresearch.html", "Room", "Education research Studying your own teaching: from a problem to a question, designs, measures, ethics with your own residents, a protocol, reading and writing up."], ["From good teaching to scholarship", "edresearch.html#start", "Education Research Desk", "Scholarship"], ["From a teaching problem to a question", "edresearch.html#question", "Education Research Desk", "A question"], ["Designs that fit a department", "edresearch.html#designs", "Education Research Desk", "Designs"], ["Measuring what matters", "edresearch.html#measure", "Education Research Desk", "Measures"], ["Ethics when your participants are your residents", "edresearch.html#ethics", "Education Research Desk", "Ethics"], ["A one-page protocol", "edresearch.html#protocol", "Education Research Desk", "Protocol"], ["Reading education research", "edresearch.html#read", "Education Research Desk", "Reading"], ["Writing it up", "edresearch.html#publish", "Education Research Desk", "Writing it up"], ["Questions worth studying", "edresearch.html#ideas", "Education Research Desk", "Ideas"], ["Notice board", "about.html", "Room", "About and sources What this is and is not, what changed, your data, the proposed review model and every source."], ["Chairing a session: preparation card", "tools.html#f:chairprep", "Form", "Objectives, questions for the presenter and the room, misconceptions, a closing summary. Clinical teaching"], ["Feedback on a seminar or presentation", "tools.html#f:semfb", "Form", "Structure, reasoning, evidence and time, with one strength and one change. Clinical teaching"], ["A role-play brief", "tools.html#f:rolecard", "Form", "Scenario, roles, an observer checklist and debrief questions. Clinical teaching"], ["A co-taught or multidisciplinary session", "tools.html#f:mdtsession", "Form", "Plan a session with psychologists, social workers, nurses or a patient or carer as co-teachers. Clinical teaching"], ["Peer observation of teaching", "tools.html#f:peerobs", "Form", "Two teachers watch each other teach and give developmental feedback. Your own development"], ["Supervision agreement", "tools.html#f:supagree", "Form", "One page, agreed at the start of a posting: objectives, responsibilities, escalation, feedback, records. Supervision"], ["Night-call agreement", "tools.html#f:callagree", "Form", "Who to call, when to call at once, what the resident may decide alone, and the next-day debrief. Supervision"], ["After a night on call: a short debrief", "tools.html#f:postcall", "Form", "Five minutes the next day: what went well, what to do differently, what the department should change. Supervision"], ["Posting induction pack", "tools.html#f:inductpack", "Form", "What a resident needs in the first week of a posting. Supervision"], ["Posting-end review", "tools.html#f:postend", "Form", "What was assessed, strengths, goals still open, opportunities missing, supervision needs next. Supervision"], ["Educational handover to the next supervisor", "tools.html#f:handover", "Form", "Only educational information, through your department's usual channel. Supervision"], ["Supervision audit for one month", "tools.html#f:supaudit", "Form", "A department checks its own supervision, not its residents. Supervision"], ["Request for external supervision", "tools.html#f:extsup", "Form", "A letter asking a colleague elsewhere to supervise what your department cannot. Supervision"], ["Observed clinical encounter", "tools.html#f:minicex", "Form", "A focused encounter you watched, scored 1 to 9, with feedback the same day. Similar in purpose to the mini-CEX and mini-ACE. Workplace assessment"], ["Observed full assessment", "tools.html#f:ace", "Form", "A complete new-patient assessment watched from start to end. Similar in purpose to the ACE. Workplace assessment"], ["Case-based discussion", "tools.html#f:cbd", "Form", "A structured talk about a case the resident managed: reasoning, decisions and the record. Workplace assessment"], ["Observed procedure", "tools.html#f:dops", "Form", "A procedure or task you watched, step by step, against your department's checklist. Workplace assessment"], ["Multisource feedback", "tools.html#f:msf", "Form", "A short form for nurses, psychologists, social workers and peers to rate teamwork and professionalism. Workplace assessment"], ["Review of clinical notes", "tools.html#f:docreview", "Form", "Are the notes accurate, relevant and usable by a colleague at night? Workplace assessment"], ["Assessment of a presentation", "tools.html#f:presassess", "Form", "A case or academic presentation: structure, reasoning, evidence and answering questions. Workplace assessment"], ["Assessment of a journal club", "tools.html#f:jcassess", "Form", "Critical appraisal, not summary. Workplace assessment"], ["Assessment of a resident's teaching", "tools.html#f:teachassess", "Form", "Residents teaching juniors or students. Workplace assessment"], ["Review of psychotherapy skills", "tools.html#f:therapyassess", "Form", "Used by a qualified psychotherapy supervisor, from a session record or recording with consent. Workplace assessment"], ["Review of a reflective piece", "tools.html#f:reflectreview", "Form", "Learning from experience, judged on depth, not on feelings disclosed. Workplace assessment"], ["Logbook verification", "tools.html#f:logreview", "Form", "Checking that the logbook is credible. Sign only what you saw. Workplace assessment"], ["Portfolio review", "tools.html#f:portreview", "Form", "Longitudinal development across the residency. Workplace assessment"], ["Quarterly review", "tools.html#f:qreview", "Form", "Brings the quarter's evidence together. No averaging into one score. Workplace assessment"], ["Viva assessment", "tools.html#f:vivaform", "Form", "For mock or internal vivas: the same areas and opening questions for every candidate. Examinations"], ["Marking guide for a question", "tools.html#f:markguide", "Form", "What earns each mark, so two examiners give the same mark to the same answer. Examinations"], ["Planning a mock examination", "tools.html#f:mockplan", "Form", "Cases, stations, viva panels, examiners, rooms, equipment, the timetable and feedback, on one page. Examinations"], ["Mock examination feedback", "tools.html#f:mockfb", "Form", "A written summary for each resident after a mock. Examinations"], ["Mentor matching worksheet", "tools.html#f:mentormatch", "Form", "Preferences, interests, availability and conflicts, so matches last. Mentoring"], ["First mentor meeting", "tools.html#f:firstmeet", "Form", "Within the first eight to twelve weeks of residency. Mentoring"], ["A mentoring meeting", "tools.html#f:monthagenda", "Form", "Thirty minutes: since last time, now, next. Mentoring"], ["Career planning worksheet", "tools.html#f:career", "Form", "For the resident to fill and bring to a meeting. Mentoring"], ["Mentoring boundaries checklist", "tools.html#f:bound", "Form", "A mentor is not a therapist, a disciplinary officer or an assessor. Mentoring"], ["Returning after leave", "tools.html#f:returnleave", "Form", "A plan for coming back after a long absence, without asking why. Mentoring"], ["Closing a mentoring relationship", "tools.html#f:mentclose", "Form", "At the end of residency, or when a pair changes. Mentoring"], ["Individual educational plan", "tools.html#f:iep", "Form", "A plan made with the resident: the difficulty, the support, how and when to look again. Resident development"], ["Enrichment plan", "tools.html#f:enrich", "Form", "For a resident ready for more than the minimum. Resident development"], ["Evidence across domains", "tools.html#f:evidmap", "Form", "When examination performance and clinical performance disagree, look at each domain on its own evidence. Resident development"], ["Thesis meeting record", "tools.html#f:thesismeet", "Form", "Decisions and who does what by when. No participant data. Thesis and research"], ["Review of a thesis protocol", "tools.html#f:rubprot", "Form", "A rubric for protocol presentations. Thesis and research"], ["Thesis progress review", "tools.html#f:rubprog", "Form", "A rubric for progress presentations. Thesis and research"], ["Review of a final dissertation", "tools.html#f:rubfinal", "Form", "Before submission: question, methods, interpretation, limitations, contribution. Thesis and research"], ["Is the thesis ready to be a paper?", "tools.html#f:rubms", "Form", "From dissertation to manuscript. Thesis and research"], ["Research contribution agreement", "tools.html#f:contrib", "Form", "Who does what, and who will be an author, agreed early. Thesis and research"], ["Our shared expectations", "tools.html#f:consensus", "Form", "The minimum every teacher expects, so residents are not punished for learning from different teachers. The department"], ["The department's annual learning report", "tools.html#f:annualreport", "Form", "What worked, what to improve, stop, preserve and finish. The department"], ["Department memory", "tools.html#f:deptmemory", "Form", "Where good material is kept, so it does not leave with a teacher. The department"], ["When a teacher leaves or goes on long leave", "tools.html#f:continuity", "Form", "A continuity checklist. The department"], ["An education improvement project", "tools.html#f:improve", "Form", "Problem, baseline, a small change, measure, review, refine. The department"], ["Educational opportunity map", "tools.html#f:oppmap", "Form", "What the department can and cannot offer, and the alternatives arranged. The department"], ["Academic meeting minutes", "tools.html#f:minutes", "Form", "Decisions and actions, not a transcript. The department"], ["Can residents learn without fear with me?", "tools.html#f:psychsafe", "Form", "A private reflection. There is no score. Safe learning"], ["Departmental educational charter", "tools.html#f:charter", "Form", "A short charter the department agrees, signs and reviews. Safe learning"], ["Learning from a clinical error", "tools.html#f:errdebrief", "Form", "A non-punitive educational debrief. Not a substitute for the institution's safety process. Safe learning"], ["Repairing a working relationship: a plan", "tools.html#f:repair", "Form", "For a teacher and a resident whose relationship has gone wrong. Safe learning"], ["My first 100 days as a psychiatry teacher", "tools.html#f:first100", "Form", "For new senior residents and assistant professors. Your own development"], ["My development as a psychiatry educator", "tools.html#f:framework", "Form", "Twelve domains, your own rating and one next action each. Not an assessment by anyone. Your own development"], ["Teaching portfolio entry", "tools.html#f:portfolio", "Form", "Make good teaching visible. A personal record, not an official document. Your own development"], ["The teacher's debrief", "tools.html#f:debrief", "Form", "Five minutes after a teaching moment that went badly. Your own development"], ["Noticing my reactions to a resident", "tools.html#f:ctrans", "Form", "Reflective questions. No labels, no diagnosis. Your own development"], ["Learning transfer record", "tools.html#f:transfer", "Form", "Not what you attended: what you changed, and whether it helped. Your own development"], ["What did they ask me today?", "tools.html#f:asked", "Form", "Turn questions you could not answer into your own curriculum. Your own development"], ["Evidence-to-teaching note", "tools.html#f:evnote", "Form", "Is this paper worth bringing into teaching, and how? Your own development"], ["Closing the loop on residents' feedback", "tools.html#f:feedbackclose", "Form", "After you receive feedback on your teaching. Your own development"], ["Residents' feedback to a teacher or the department", "tools.html#f:resfb", "Form", "A blank form for residents. Collect it in a way that protects them. Your own development"], ["Asking a colleague about a teaching problem", "tools.html#f:consult", "Form", "A consultation format for educational problems, not patients. Across colleges"], ["Peer review of a teaching resource", "tools.html#f:peerreview", "Form", "A brief rubric for a teaching plan, an assessment, an OSCE station or a teaching example. Across colleges"], ["Request for a guest session", "tools.html#f:guestreq", "Form", "A letter inviting a teacher from another college. Across colleges"], ["A case for a faculty help clinic", "tools.html#f:helpclinic", "Form", "An educational problem written up for discussion with other teachers. Across colleges"], ["Invitation to an external mentor", "tools.html#f:extmentor", "Form", "When the department cannot provide a mentor in the resident's area of interest. Across colleges"], ["Teaching collaboration letter", "tools.html#f:collab", "Form", "Two departments agree to share teaching. Across colleges"], ["A faculty circle meeting", "tools.html#f:circleplan", "Form", "Check-in, a teaching problem, a practice exercise and what each person will try. Colleagues"], ["Peer coaching between two colleagues", "tools.html#f:coachpair", "Form", "Agree the focus and the rules, then record what was seen and what to try. The notes belong to the teacher who was observed. Colleagues"], ["Welcoming a new colleague: the department's checklist", "tools.html#f:newcolleague", "Form", "Before they arrive, the first week and the first term. The new colleague's own list is in the Teacher's Academy. Colleagues"], ["Preparing to talk with a colleague", "tools.html#f:colconcern", "Form", "What you saw, what you will say, what you hope for, and when you will go further. Nothing here is kept. Colleagues"], ["When teachers disagree: what residents will hear", "tools.html#f:teachdisagree", "Form", "Settle it between teachers, then agree one message for residents and who gives it. Colleagues"], ["Making work here more sustainable: a department conversation", "tools.html#f:deptwell", "Form", "What drains us, what already helps and one change for this term. It is about how work is organised, not anyone's health. Colleagues"], ["Designing or reviewing a fellowship", "tools.html#f:fellowdesign", "Form", "Twelve questions for a DM course or a fellowship, to design it, or to review it each year with the fellows. Fellows and DM residents"], ["Supervision agreement with a fellow", "tools.html#f:fellowagree", "Form", "What the fellow decides alone, discusses first and always calls about; supervising residents; how you meet and give each other feedback. Fellows and DM residents"], ["Observing a fellow supervise", "tools.html#f:supobs", "Form", "Feedback on the supervision itself, not on the case. Fellows and DM residents"], ["Termly review of a fellow", "tools.html#f:fellowreview", "Form", "Evidence, progress against the programme's outcomes, teaching and supervising, research, workload and next steps. It does not declare anyone competent. Fellows and DM residents"], ["Building a service where there is none: a first-year plan", "tools.html#f:servicestart", "Form", "For a fellow about to leave, or a new specialist anywhere: what exists, the first clinic, referrals, teaching others, counting, and asking for more. Fellows and DM residents"], ["From a teaching problem to a research question", "tools.html#f:edq", "Form", "The problem, the learners, what you will change or study, the comparison, the outcome and its level, and whether it can be done. Education research"], ["One-page education research protocol", "tools.html#f:edprotocol", "Form", "Title, background, question, design, participants, what is done, outcomes, numbers, analysis, ethics, timeline, team and where it will go. Education research"], ["Ethics checklist: research with your own residents", "tools.html#f:edethics", "Form", "Power and consent, anonymity, routine data, recordings, review and reporting. Education research"], ["Quick appraisal of an education paper", "tools.html#f:edappraise", "Form", "Ten questions for any education study, before you change your teaching because of it. Education research"], ["Checking a questionnaire before you use it", "tools.html#f:edsurvey", "Form", "Seven design steps and five sources of validity evidence, as a checklist, with translation. Education research"], ["A teaching plan for a busy OPD day", "tools.html#f:opdplan", "Form", "Five minutes before, a little during and ten minutes after. Clinical teaching"], ["Supervising across languages: a plan for one resident", "tools.html#f:langplan", "Form", "Languages, key phrases, help in the first months, interpreting, questions never left to family, fair assessment and learning. Clinical teaching"], ["Our department's position on artificial intelligence", "tools.html#f:aipolicy", "Form", "What is never done, what is allowed, what must be disclosed and when it is reviewed. The department"], ["OSLER-style mark sheet for a psychiatry long case", "tools.html#f:oslermark", "Form", "Ten items adapted for psychiatry from the OSLER: four on the history, three on the mental state, three on investigations, management and judgement. Examinations"], ["An OSPE station", "tools.html#f:ospestation", "Form", "A station without a patient: the task, the materials, the answer key, the marks and who checked them. Examinations"], ["Examiner's checklist", "tools.html#f:examprep", "Form", "Interests to declare, and what to check before, during and after an examination. Examinations"], ["Organising the examination: the convenor's checklist", "tools.html#f:examorg", "Form", "Who does what, from ten weeks before to the debrief, with a plan for when something goes wrong. Examinations"], ["Co-guide's agreement", "tools.html#f:coguide", "Form", "What the guide and the co-guide each do, how drafts move, how disagreements are settled, authorship and what the co-guide signs. Thesis and research"], ["Observed interview: feedback sheet", "tools.html#f:obsint", "Form", "One real interview, watched. Three areas, what went well, two things to work on. Workplace assessment"], ["After a serious incident: our department's plan", "tools.html#f:postplan", "Form", "Who speaks to the resident, who checks, who covers, and when the review is held. Written before it is needed. Safe learning"], ["Case review: thinking and systems", "tools.html#f:casereview", "Form", "One page for a review meeting that asks what the case can teach. Safe learning"], ["Induction: our department's first 30 days", "tools.html#f:inductkit", "Form", "What every new resident gets on day 1, in week 1 and by day 30, and what a late joiner gets. The department"], ["What went well: a note", "tools.html#f:excnote", "Form", "Two lines when a colleague does something well, so that the department can learn from it. The department"], ["Evidence folder: what we keep, and where", "tools.html#f:evidence", "Form", "A termly check of the records a department is commonly asked to show. The department"], ["My first audit: one page", "tools.html#f:auditplan", "Form", "A standard, a small sample, what you found, what changed and when you look again. Across colleges"], ["After a month of use: what helped", "tools.html#f:pilotfb", "Form", "Two minutes, for someone who has used the toolkit for a month in a department that is trying it. Across colleges"], ["A learning goal: observe, practise, observe again", "tools.html#f:lgoal", "Form", "One thing seen, one goal, the practice agreed and the date to look again. Workplace assessment"], ["Senior resident: twelve weeks from resident to teacher", "tools.html#f:srpath", "Form", "Tick each week as you do it, and note three check-ins with a teacher. Your own development"], ["Feedback from residents: our arrangements", "tools.html#f:upward", "Form", "Who collects it, who sees it, the smallest group reported, and how the department replies. The department"], ["You said, we did: a reply to residents", "tools.html#f:yousaid", "Form", "One page that tells residents what was heard, what will change and what cannot. The department"], ["A small teaching experiment", "tools.html#f:teachexp", "Form", "One thing about your own teaching, one change, and what you saw. Nothing about any resident is recorded. Your own development"], ["Resident on district posting: the weekly call", "tools.html#f:drpcall", "Form", "Fifteen minutes a week with a resident who is posted away from the department. Clinical supervision"], ["A reference letter that says something", "tools.html#f:refletter", "Form", "Notes for a letter about a resident: what you saw, for how long, and what you cannot say. Mentoring"], ["Reviewer's route", "review.html", "Tool", "For reviewers of this draft: a verdict and a comment for each section, sent back as one file. Across colleges"], ["Back up or restore your data", "about.html#data", "About", "backup restore erase data"], ["Sources", "about.html#sources", "About", "references sources nmc pgmer ips itop"]];/* /GEN:STATIC */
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
  function openSearch() {
    D.modal('Search the toolkit', '<input id="sq" type="search" placeholder="What are you trying to do?" autocomplete="off" aria-label="Search"><ul class="sres" id="sres" aria-live="polite"><li class="muted">A task, a topic or a tool. For example: appraisal, roster, mentor, catatonia.</li></ul>');
    var q = document.getElementById('sq'), r = document.getElementById('sres');
    var show = function () {
      var v = q.value.trim(); if (!v) { r.innerHTML = '<li class="muted">A task, a topic or a tool. For example: appraisal, roster, mentor, catatonia.</li>'; return; }
      var hits = runSearch(v);
      r.innerHTML = hits.length ? hits.map(function (e) { return '<li><a href="' + e[1] + '"><span>' + D.esc(e[0]) + '</span><small>' + D.esc(e[2]) + '</small></a></li>'; }).join('') : '<li class="muted">Nothing found. Try a shorter word.</li>';
    };
    q.addEventListener('input', show);
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = r.querySelector('a'); if (a) location.href = a.getAttribute('href'); } });
    r.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a) { D.closeModal(); var h = a.getAttribute('href'); if (h.split('#')[0] === here) { setTimeout(function () { location.href = h; if (h.indexOf('#') < 0) location.reload(); }, 0); } } });
    loadData().then(function (X) { buildIndex(X); show(); });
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

  function note() {
    var h = (location.hash || '').slice(1), id = h.split(':')[0], tab = null;
    [].forEach.call(document.querySelectorAll('#tabs a[href^="#"]'), function (a) { if (!tab && id && a.getAttribute('href') === '#' + id) tab = a; });
    var room = ((document.querySelector('h1') || {}).textContent || document.title || '').trim();
    UI.last = { u: file + (h ? '#' + h : ''), t: (room + (tab ? ': ' + tab.textContent.trim() : '')).slice(0, 120), d: D.iso(D.today()) };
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
})();
