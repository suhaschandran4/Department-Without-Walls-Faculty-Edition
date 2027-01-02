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
  /* 0.33: work kept by an earlier version may hold what looks like a hospital or ID number. A backup file would carry it, so the reader is told where first. */
  D.backupAsk = function (go) {
    var hits = D.idScan ? D.idScan() : [];
    if (!hits.length) { go(); return; }
    D.modal('Check before you make a backup',
      '<p><b>' + hits.length + (hits.length === 1 ? ' saved part holds' : ' saved parts hold') + ' text that looks like a hospital or ID number.</b> A backup file would carry it.</p><p>Where: ' + D.esc(hits.join(', ')) + '.</p><p>Open that part and take the number out. If the text is not an identifier, make the backup as it is.</p>',
      [{ label: 'Cancel' }, { label: 'Make the backup as it is', fn: function () { go(); } }]);
  };
  D.saveBackup = function () { D.backupAsk(function () { D.saveFile('Department Without Walls faculty backup ' + D.iso(D.today()) + '.json', D.backupText(), 'application/json'); D.markBackup(); }); };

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
    D.modal('Report an error', '<p class="small muted" style="margin-top:0">Tell us what is wrong and what it should say. A source helps a reviewer fix it quickly. Leave out every detail of a patient or a resident.</p>' +
      '<div class="field"><label for="rpWhat">What is wrong</label><textarea id="rpWhat" style="min-height:80px"></textarea></div>' +
      '<div class="field"><label for="rpFix">What it should say</label><textarea id="rpFix" style="min-height:70px"></textarea></div>' +
      '<div class="field"><label for="rpSrc">Source<span class="hint">A textbook, guideline, rule or paper</span></label><input id="rpSrc"></div>' +
      '<div class="field"><label for="rpWho">Your name and college<span class="hint">Optional. Used to reply to you. We ask before crediting anyone by name.</span></label><input id="rpWho" autocomplete="name"></div>' +
      (CFG.feedback.email ? '<p class="small muted" id="rpTo" style="margin:0">This opens your own mail app, addressed to ' + D.esc(CFG.feedback.email) + '. Nothing is sent until you send it. The report is copied as well, in case no mail app opens.</p>' : CFG.feedback.form ? '' : '<p class="small muted" style="margin:0">Copy the report and send it to your IToP representative or the toolkit team.</p>'),
      [{ label: 'Cancel' }, { label: CFG.feedback.email ? 'Open in email' : (CFG.feedback.form ? 'Copy and open the form' : 'Copy the report'), primary: true, fn: function () {
        var g = function (i) { return (document.getElementById(i).value || '').trim(); };
        if (!g('rpWhat')) { D.toast('Say what is wrong first'); return true; }
        var txt = ['Department Without Walls: Faculty Edition, version ' + (CFG.version || ''), 'Error report', '', 'Page: ' + title.trim() + ' (' + here + (location.hash || '') + ')', part ? 'Part: ' + part : '', 'What is wrong: ' + g('rpWhat'), 'What it should say: ' + g('rpFix'), 'Source: ' + g('rpSrc'), 'From: ' + g('rpWho'), 'Date: ' + D.iso(D.today())].filter(function (l, i) { return l !== '' || i === 2; }).join('\n');
        if (CFG.feedback.email) { D.copy(txt); location.href = 'mailto:' + CFG.feedback.email + '?subject=' + encodeURIComponent('Department Without Walls: Faculty Edition: error report') + '&body=' + encodeURIComponent(txt); }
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
    if (first && first.nodeType === 3) first.textContent = m === 'own' ? 'What you enter is kept in this browser. Anyone who can open this browser can read it.' : (m === 'shared' ? 'Shared device: what you enter is held in this tab only, not kept on the device.' : 'Nothing you enter is kept until you say this is your own device.');
  }
  footMode();
  if (D.onDevice) D.onDevice(function () { footMode(); var bar = document.querySelector('.devbar'); if (bar && D.device() !== '') { bar.remove(); document.body.classList.remove('hasdev'); } });
  if (D.device() === '') {
    var db = document.createElement('div'); db.className = 'devbar noprint'; db.setAttribute('role', 'region'); db.setAttribute('aria-label', 'Saving on this device');
    db.innerHTML = '<p><b>Is this your own phone or computer?</b> <span class="lng">Until you answer, nothing you type is kept after you close this tab.</span><span class="sht">Until you answer, nothing is kept after this tab closes.</span></p><div class="row"><button type="button" class="primary small" data-dev="own">Yes, save my work here</button><button type="button" class="small" data-dev="shared">No, it is shared</button></div>';
    document.body.appendChild(db); document.body.classList.add('hasdev');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.devbar [data-dev]'); if (!b) return;
    var v = b.getAttribute('data-dev');
    if (v === 'own' && !D.setDevice('own')) { D.toast('This browser will not keep data. Use the backup file instead.'); return; }
    if (v === 'shared') D.setDevice('shared');
    D.toast(v === 'own' ? 'Your work will be kept on this device' : 'What you type stays in this tab only. End session, at the foot of the page, removes it.');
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
      var day50 = D.iso(D.today()), again50 = !!s[id] && o.t === day50;   /* 0.50: a card marked known twice on one day moves one step, not two */
      o.b = knew ? Math.min(VGAP.length - 1, (o.b || 0) + (s[id] && !again50 ? 1 : 0)) : 0; o.t = day50;
      if (!knew) o.m = (o.m || 0) + 1;
      o.n = D.iso(D.addDays(D.today(), knew ? VGAP[o.b] : 1)); s[id] = o; D.store.set('vivaSR', s);
      var t = D.iso(D.today()), day = D.store.get('vivaDay', null) || {}; if (day.d !== t) day = { d: t, n: 0 }; day.n++; D.store.set('vivaDay', day);
    },
    isDue: function (id) { var o = this.all()[id]; return !o || D.parseD(o.n) <= D.today(); },
    doneToday: function () { var day = D.store.get('vivaDay', null) || {}; return day.d === D.iso(D.today()) ? (day.n || 0) : 0; }
  };

  /* ---------- search ---------- */
  /* GEN:STATIC */var STATIC = [["A resident who may be suicidal or in crisis: what to do first", "safe.html#distress", "Tool", "suicidal resident suicide crisis self-harm risk emergency distress struggling worried about a resident"], ["360-degree (multisource) feedback on a resident", "tools.html#f:msf", "Tool", "360 msf multisource multi-source feedback from colleagues nurses team"], ["Feedback from the batch about the department (not about one resident)", "department.html#upward", "Tool", "360 batch feedback upward residents feedback department closing the loop"], ["Tools desk", "tools.html", "Room", "All tools Every form, letter and builder in one searchable place, with the tasks that save most time."], ["Teaching Studio", "teaching.html", "Room", "Teaching Plan a session, teach on the ward and in a crowded OPD, teach across languages, chair and moderate seminars, journal clubs and case conferences, find free material, use the time you have, send residents an exercise, watch yourself teach, and rehearse."], ["Plan a session in five minutes", "teaching.html#build", "Teaching Studio", "Plan a session"], ["How much time do you have?", "teaching.html#time", "Teaching Studio", "How much time?"], ["Teaching on the ward and in the OPD", "teaching.html#ward", "Teaching Studio", "Ward and OPD"], ["Teaching in a crowded OPD", "teaching.html#opd", "Teaching Studio", "A busy OPD teach crowded busy outpatient teaching in a crowded opd"], ["Teaching across languages", "teaching.html#language", "Teaching Studio", "Languages"], ["Chairing and moderating", "teaching.html#chair", "Teaching Studio", "Chairing and moderating"], ["Session kits", "teaching.html#teach", "Teaching Studio", "Session kits"], ["Send an exercise to residents", "teaching.html#send", "Teaching Studio", "Send an exercise assign assignment homework link qr code share exercise before class flipped pre-reading set several exercises one link playlist send residents a link or a qr code for an exercise"], ["Open shelf", "teaching.html#shelf", "Teaching Studio", "Open shelf"], ["Beyond the slides", "teaching.html#methods", "Teaching Studio", "Beyond the slides"], ["One session, eight uses", "teaching.html#reuse", "Teaching Studio", "One session, eight uses"], ["Teaching with others", "teaching.html#mdt", "Teaching Studio", "Teaching with others"], ["Rehearse an explanation", "teaching.html#rehearse", "Teaching Studio", "Rehearse"], ["Watch yourself teach", "teaching.html#watch", "Teaching Studio", "Watch yourself teach talk time talking timer observe my teaching transcript wait time self review video watched how much do i talk? talk time in a session"], ["Supervision Room", "supervision.html", "Room", "Supervision Agreements, what residents may do alone, the weekly hour, night calls, handover between postings and the passport."], ["Start each posting with an agreement", "supervision.html#agreement", "Supervision Room", "Agreement"], ["Task-specific supervision and entrustment planning", "supervision.html#matrix", "Supervision Room", "Supervision by task"], ["Supervising day to day", "supervision.html#log", "Supervision Room", "Day to day"], ["When a resident calls you", "supervision.html#calls", "Supervision Room", "Night calls"], ["The department WhatsApp group", "supervision.html#chat", "Supervision Room", "WhatsApp group whatsapp telegram messaging chat group confidentiality photos question of the day whatsapp, telegram and messaging groups"], ["Handover between postings", "supervision.html#handover", "Supervision Room", "Handover"], ["A resident on district posting", "supervision.html#district", "Supervision Room", "District posting district residency drp posting away remote distance call a resident away on the district residency posting"], ["Reviewing a resident's competency passport", "supervision.html#passport", "Supervision Room", "The passport opportunity ledger assurance gap exposure missing opportunities a resident has not had"], ["Psychotherapy supervision", "therapy.html", "Room", "Psychotherapy Setting up, micro-skills, a fictional transcript, alliance and ruptures, a case discussion group, and the limits of your own training."], ["Setting up psychotherapy supervision", "therapy.html#start", "Psychotherapy supervision", "Setting up"], ["Teaching therapeutic micro-skills", "therapy.html#skills", "Psychotherapy supervision", "Micro-skills"], ["Reading a session together", "therapy.html#transcript", "Psychotherapy supervision", "A session together"], ["The alliance, ruptures and reactions", "therapy.html#alliance", "Psychotherapy supervision", "Alliance and ruptures"], ["A case discussion group", "therapy.html#group", "Psychotherapy supervision", "A case group"], ["The limits of your own training", "therapy.html#limits", "Psychotherapy supervision", "Your limits"], ["Learning to supervise", "therapy.html#supervisors", "Psychotherapy supervision", "Learning to supervise"], ["Assessment Lab", "assessment.html", "Room", "Workplace assessment Thirteen methods compared, observation forms, three observed interviews a year, calibrating your ratings, feedback that helps, a written learning goal and the quarterly review."], ["Thirteen ways to assess in the workplace", "assessment.html#methods", "Assessment Lab", "Thirteen methods"], ["Observe and give feedback", "assessment.html#observe", "Assessment Lab", "Observe"], ["Calibrate your ratings", "assessment.html#calibrate", "Assessment Lab", "Calibrate"], ["Feedback that helps", "assessment.html#feedback", "Assessment Lab", "Feedback give better feedback giving better feedback"], ["The quarterly review", "assessment.html#review", "Assessment Lab", "Quarterly review"], ["From what you notice to what the resident practises", "assessment.html#loop", "Assessment Lab", "The learning loop prescription pad intervention library difficulty practice bridge an educational prescription: from what you notice to what the resident practises"], ["Examiner's Room", "exams.html", "Room", "Examinations Blueprints, better questions, OSCE, OSLER and OSPE, calibration, mock examinations, being an examiner, organising the examination and item analysis."], ["Blueprint a paper", "exams.html#blueprint", "Examiner's Room", "Blueprint"], ["Better questions", "exams.html#questions", "Examiner's Room", "Better questions"], ["OSCE stations", "exams.html#osce", "Examiner's Room", "OSCE stations"], ["The structured long case (OSLER)", "exams.html#osler", "Examiner's Room", "OSLER"], ["Stations without a patient (OSPE)", "exams.html#ospe", "Examiner's Room", "OSPE"], ["Examiner calibration", "exams.html#calibrate", "Examiner's Room", "Calibration"], ["Mock examinations", "exams.html#mock", "Examiner's Room", "Mock examinations"], ["When you are an examiner", "exams.html#examiner", "Examiner's Room", "Being an examiner examine candidate examiner viva examining a candidate"], ["Organising the examination", "exams.html#organise", "Examiner's Room", "Organising"], ["After the examination", "exams.html#analysis", "Examiner's Room", "After the examination"], ["Mentoring Room", "mentoring.html", "Room", "Mentoring Starting well, three years of meetings, matching, conversations to practise, private notes, groups, coaching in four meetings and boundaries."], ["Starting mentoring well", "mentoring.html#start", "Mentoring Room", "Starting well"], ["Three years of meetings", "mentoring.html#plan", "Mentoring Room", "Three years"], ["Matching mentors and residents", "mentoring.html#match", "Mentoring Room", "Matching"], ["Conversations to practise", "mentoring.html#scenarios", "Mentoring Room", "Conversations"], ["Mentor's notes", "mentoring.html#notes", "Mentoring Room", "Notes"], ["Reference letters", "mentoring.html#letter", "Mentoring Room", "Reference letters recommendation reference letter testimonial lor letter of recommendation"], ["Peer and group mentoring", "mentoring.html#groups", "Mentoring Room", "Groups and peers"], ["Coaching in four meetings", "mentoring.html#coach", "Mentoring Room", "Coaching"], ["Boundaries and confidentiality", "mentoring.html#boundaries", "Mentoring Room", "Boundaries"], ["Resident Development", "development.html", "Room", "Each resident When progress stalls, educational plans, stretching a resident who is ready, calibrated confidence and mixed results."], ["When progress stalls", "development.html#stalls", "Resident Development", "When progress stalls rescue recovery behind struggling catch up when a resident has fallen behind resident progressing progress stuck slow a resident who is not progressing"], ["Educational plans", "development.html#plan", "Resident Development", "Educational plans"], ["Stretching a resident who is ready for more", "development.html#stretch", "Resident Development", "Ready for more"], ["When confidence and ability differ", "development.html#confidence", "Resident Development", "Confidence and ability"], ["When examination and clinical performance differ", "development.html#discordant", "Resident Development", "Mixed results"], ["Research Guides' Desk", "research.html", "Room", "Thesis and research Your first thesis student, being a co-guide, every stage, meeting agendas, ten problems worked through, integrity and four rubrics."], ["Your first thesis student", "research.html#first", "Research Guides' Desk", "Your first student"], ["When you are the co-guide", "research.html#coguide", "Research Guides' Desk", "Co-guide"], ["What to check at each stage", "research.html#stages", "Research Guides' Desk", "Each stage"], ["Thesis meetings", "research.html#meeting", "Research Guides' Desk", "Meetings"], ["Ten problems, worked through", "research.html#trouble", "Research Guides' Desk", "Ten problems"], ["How much should a guide do?", "research.html#howmuch", "Research Guides' Desk", "How much to do"], ["Research integrity and the responsible use of AI", "research.html#integrity", "Research Guides' Desk", "Integrity and AI"], ["Four rubrics", "research.html#review", "Research Guides' Desk", "Rubrics"], ["Fellows' Room", "fellows.html", "Room", "DM residents and fellows Supervising DM residents and post-doctoral fellows: designing a fellowship, a near-colleague, the fellow as supervisor, assessment, research and after."], ["Who fellows are, and what is different", "fellows.html#who", "Fellows' Room", "Who fellows are"], ["Designing or reviewing a fellowship", "fellows.html#design", "Fellows' Room", "Design a fellowship"], ["Supervising a near-colleague", "fellows.html#supervise", "Fellows' Room", "A near-colleague"], ["The fellow as supervisor", "fellows.html#layered", "Fellows' Room", "Fellow as supervisor"], ["Assessing fellows", "fellows.html#assess", "Fellows' Room", "Assessment"], ["Research in a short fellowship", "fellows.html#research", "Fellows' Room", "Research"], ["After the fellowship", "fellows.html#after", "Fellows' Room", "After the fellowship"], ["Fellows: situations to practise", "fellows.html#scenarios", "Fellows' Room", "Situations"], ["Department Builder", "department.html", "Room", "The department An annual programme, induction, small departments, workload, lost teaching, memory, an evidence folder, meeting packs, shared expectations, improvement, feedback from residents and a position on AI."], ["An academic programme for the year", "department.html#programme", "Department Builder", "The year's programme"], ["Induction: the first 30 days", "department.html#induction", "Department Builder", "Induction"], ["Teaching with few resources", "department.html#resources", "Department Builder", "Few resources"], ["Who carries the teaching?", "department.html#workload", "Department Builder", "Workload capacity sustainability calculator time teachers enough can we deliver this programme? workload"], ["Duty roster check", "department.html#duty", "Department Builder", "Duty roster check duty hours roster rota nights weekend fair equity weekly off 74 are nights and weekends shared fairly?"], ["The education lost register", "department.html#lost", "Department Builder", "Lost teaching cancelled class alternative missed session make up when a class is cancelled: the education lost register"], ["The department's memory", "department.html#memory", "Department Builder", "Memory"], ["Evidence folder", "department.html#evidence", "Department Builder", "Evidence folder"], ["Meeting packs and the action register", "department.html#meetings", "Department Builder", "Meetings"], ["When teachers disagree", "department.html#consensus", "Department Builder", "When teachers disagree"], ["Small improvements", "department.html#improve", "Department Builder", "Improvements"], ["Feedback from residents", "department.html#upward", "Department Builder", "Feedback from residents"], ["Artificial intelligence: agreeing what is acceptable", "department.html#ai", "Department Builder", "AI"], ["Department self-check", "department.html#check", "Department Builder", "Self-check"], ["Safe Learning", "safe.html", "Room", "Dignity and safety A private self-check, the hidden curriculum, a resident in distress, learning from errors, after a serious incident, case review, repair, equity and a charter."], ["Can residents learn without fear with me?", "safe.html#selfcheck", "Safe Learning", "Self-check"], ["The hidden curriculum", "safe.html#hidden", "Safe Learning", "Hidden curriculum"], ["A resident in distress", "safe.html#distress", "Safe Learning", "A resident in distress"], ["Learning from a clinical error", "safe.html#errors", "Safe Learning", "Learning from errors"], ["After a serious incident", "safe.html#after", "Safe Learning", "After a serious incident"], ["A case review meeting", "safe.html#review", "Safe Learning", "Case review"], ["Repairing a working relationship", "safe.html#repair", "Safe Learning", "Repair"], ["Who gets which opportunities?", "safe.html#equity", "Safe Learning", "Equity invisible resident quiet overlooked attention distribution fairness who have we missed? who gets which opportunities"], ["A departmental educational charter", "safe.html#charter", "Safe Learning", "Charter"], ["Faculty Commons", "commons.html", "Room", "Colleagues Teachers helping teachers: a faculty circle, peer coaching, a new colleague, the only teacher, a colleague in difficulty, disagreement and looking after yourselves."], ["A faculty circle", "commons.html#circle", "Faculty Commons", "A faculty circle"], ["Peer coaching between colleagues", "commons.html#coach", "Faculty Commons", "Peer coaching"], ["When a new colleague joins", "commons.html#newcol", "Faculty Commons", "A new colleague"], ["If you are the only one", "commons.html#solo", "Faculty Commons", "The only one only faculty member available alone single teacher the only faculty member available"], ["A colleague you are worried about", "commons.html#concern", "Faculty Commons", "A colleague in difficulty"], ["When teachers disagree", "commons.html#disagree", "Faculty Commons", "Disagreement"], ["Looking after yourselves", "commons.html#wellbeing", "Faculty Commons", "Looking after yourselves"], ["Colleagues: situations to practise", "commons.html#scenarios", "Faculty Commons", "Situations"], ["Faculty Exchange", "exchange.html", "Room", "Across colleges Proposed formats for help between colleges: a network, a help clinic, a common formative paper, a shared audit, peer review, and how to contribute."], ["A network of teachers", "exchange.html#network", "Faculty Exchange", "A network"], ["A help clinic for teaching problems", "exchange.html#clinic", "Faculty Exchange", "A help clinic teaching consultation service advice stuck problem a consultation for a teaching problem: the help clinic"], ["A common formative paper", "exchange.html#paper", "Faculty Exchange", "A common paper"], ["A shared audit", "exchange.html#audit", "Faculty Exchange", "A shared audit"], ["Peer review of teaching material", "exchange.html#peer", "Faculty Exchange", "Peer review"], ["Contribute, and be credited", "exchange.html#contribute", "Faculty Exchange", "Contribute"], ["Teacher's Academy", "academy.html", "Room", "Growing as a teacher Pathways by role, your first 100 days, twelve weeks for senior residents, your portfolio, reflection, conferences and journals, chairing, peer review, judging, scientific committees, grants and awards, and what the NMC asks of a teacher."], ["Pathways by role", "academy.html#pathways", "Teacher's Academy", "By role"], ["A role you have not held before", "academy.html#roles", "Teacher's Academy", "New roles"], ["Your first 100 days as a teacher", "academy.html#first100", "Teacher's Academy", "First 100 days"], ["Senior residents: twelve weeks", "academy.html#senior", "Teacher's Academy", "Senior residents"], ["Your development as an educator", "academy.html#framework", "Teacher's Academy", "Framework"], ["Your teaching portfolio", "academy.html#portfolio", "Teacher's Academy", "Portfolio passport capabilities development record without certificates a development passport: your teaching portfolio"], ["Feedback on your teaching", "academy.html#feedback", "Teacher's Academy", "Feedback"], ["Reflecting on your teaching", "academy.html#reflect", "Teacher's Academy", "Reflection"], ["Conferences and journals", "academy.html#conf", "Teacher's Academy", "Conferences and journals conference abstract journal predatory reviewers revision publish word count character count abstract counter limit conference abstracts, choosing a journal, predatory journals"], ["Chairing a conference session", "academy.html#session", "Teacher's Academy", "Chairing a session chair chairing chairperson symposium conference session moderator moderate panel time chairing a symposium or a conference session situations scenarios speaker overruns silent hall panellists projector no questions chairing: situations to practise"], ["Reviewing a manuscript", "academy.html#peer", "Teacher's Academy", "Peer review peer review manuscript referee reviewer journal paper reviewing a manuscript for a journal"], ["Judging papers and posters", "academy.html#judge", "Teacher's Academy", "Judging judge judging poster award paper rubric abstract judging posters and award papers"], ["On a scientific committee", "academy.html#committee", "Teacher's Academy", "Scientific committee scientific committee abstract review symposium workshop proposal programme conflict of interest reviewer organising conference calibrate scientific committee: abstracts, symposium proposals and the programme"], ["Grants, fellowships and awards", "academy.html#apply", "Teacher's Academy", "Grants and awards grant fellowship award application cv biosketch budget nomination funding proposal interview grants, fellowships and awards"], ["Awards of the Indian Psychiatric Society", "academy.html#ips", "Teacher's Academy", "IPS awards ips awards marfatia bhagwat murugappan dube meel poster oration young psychiatrist tilak venkoba rao murthy rao poona bpss shridhar sharma teaching award zonal ancips award paper nomination jspn awards of the indian psychiatric society"], ["What the NMC asks of a teacher", "academy.html#nmc", "Teacher's Academy", "What the NMC asks promotion eligibility teq publications associate professor assistant professor guide pg teacher bcbr bcme regulations nmc 2025 senior resident indexed scopus pubmed promotion, eligibility and publications: what the nmc asks"], ["Courses, research and looking after yourself", "academy.html#develop", "Teacher's Academy", "Courses and you"], ["The Learning Faculty", "learning.html", "Room", "Keep learning A knowledge check with confidence, what I no longer teach, keeping lectures current, questions residents asked, 52 weeks."], ["Keep learning", "learning.html#cycle", "The Learning Faculty", "Keep learning"], ["A knowledge check, with confidence", "learning.html#check", "The Learning Faculty", "Knowledge check"], ["What I no longer teach", "learning.html#unlearn", "The Learning Faculty", "No longer taught academic currency half-life outdated living curriculum superseded keeping current: what i no longer teach"], ["Keeping your lectures current", "learning.html#register", "The Learning Faculty", "Lecture register"], ["From evidence to teaching", "learning.html#bridge", "The Learning Faculty", "Evidence to teaching"], ["What changed in my teaching", "learning.html#transfer", "The Learning Faculty", "What changed"], ["What did they ask me today?", "learning.html#asked", "The Learning Faculty", "What they asked"], ["The 52-week teacher", "learning.html#weeks", "The Learning Faculty", "52 weeks"], ["Intellectual challenges", "learning.html#challenge", "The Learning Faculty", "Challenges"], ["Practice Lab", "lab.html", "Room", "Practise teaching Virtual residents, dilemmas, difficult topics, one concept five ways, and how residents misunderstand."], ["Virtual residents", "lab.html#residents", "Practice Lab", "Virtual residents simulator difficult conversation resident challenges anxious conflict difficult teaching conversations to practise"], ["Educational dilemmas", "lab.html#dilemmas", "Practice Lab", "Dilemmas"], ["Teaching difficult topics", "lab.html#topics", "Practice Lab", "Difficult topics"], ["One concept, five ways", "lab.html#fiveways", "Practice Lab", "Five ways"], ["How residents misunderstand", "lab.html#misconceptions", "Practice Lab", "Misconceptions"], ["Education Research Desk", "edresearch.html", "Room", "Education research Studying your own teaching: from a problem to a question, designs, measures, whether a toolkit like this works, ethics with your own residents, a protocol, reading and writing up."], ["From good teaching to scholarship", "edresearch.html#start", "Education Research Desk", "Scholarship"], ["From a teaching problem to a question", "edresearch.html#question", "Education Research Desk", "A question"], ["Designs that fit a department", "edresearch.html#designs", "Education Research Desk", "Designs"], ["Measuring what matters", "edresearch.html#measure", "Education Research Desk", "Measures"], ["Does a toolkit like this work?", "edresearch.html#toolkit", "Education Research Desk", "Does it work?"], ["Ethics when your participants are your residents", "edresearch.html#ethics", "Education Research Desk", "Ethics"], ["A one-page protocol", "edresearch.html#protocol", "Education Research Desk", "Protocol"], ["Reading education research", "edresearch.html#read", "Education Research Desk", "Reading"], ["Writing it up", "edresearch.html#publish", "Education Research Desk", "Writing it up"], ["Questions worth studying", "edresearch.html#ideas", "Education Research Desk", "Ideas"], ["Notice board", "about.html", "Room", "About and sources What this is and is not, what changed, your data, the proposed review model and every source."], ["Chairing a session: preparation card", "tools.html#f:chairprep", "Form", "Objectives, questions for the presenter and the room, misconceptions, a closing summary. Clinical teaching"], ["Feedback on a seminar or presentation", "tools.html#f:semfb", "Form", "Structure, reasoning, evidence and time, with one strength and one change. Clinical teaching"], ["A role-play brief", "tools.html#f:rolecard", "Form", "Scenario, roles, an observer checklist and debrief questions. Clinical teaching"], ["A co-taught or multidisciplinary session", "tools.html#f:mdtsession", "Form", "Plan a session with psychologists, social workers, nurses or a patient or carer as co-teachers. Clinical teaching"], ["Peer observation of teaching", "tools.html#f:peerobs", "Form", "Two teachers watch each other teach and give developmental feedback. Your own development"], ["Supervision agreement", "tools.html#f:supagree", "Form", "One page, agreed at the start of a posting: objectives, responsibilities, escalation, feedback, records. Supervision"], ["Night-call agreement", "tools.html#f:callagree", "Form", "Who to call, when to call at once, what the resident may decide alone, and the next-day debrief. Supervision"], ["After a night on call: a short debrief", "tools.html#f:postcall", "Form", "Five minutes the next day: what went well, what to do differently, what the department should change. Supervision"], ["Posting induction pack", "tools.html#f:inductpack", "Form", "What a resident needs in the first week of a posting. Supervision"], ["Posting-end review", "tools.html#f:postend", "Form", "What was assessed, strengths, goals still open, opportunities missing, supervision needs next. Supervision"], ["Educational handover to the next supervisor", "tools.html#f:handover", "Form", "Only educational information, through your department's usual channel. Supervision"], ["Supervision audit for one month", "tools.html#f:supaudit", "Form", "A department checks its own supervision, not its residents. Supervision"], ["Request for external supervision", "tools.html#f:extsup", "Form", "A letter asking a colleague elsewhere to supervise what your department cannot. Supervision"], ["Observed clinical encounter", "tools.html#f:minicex", "Form", "A focused encounter you watched, scored 1 to 9, with feedback the same day. Similar in purpose to the mini-CEX and mini-ACE. Workplace assessment"], ["Observed full assessment", "tools.html#f:ace", "Form", "A complete new-patient assessment watched from start to end. Similar in purpose to the ACE. Workplace assessment"], ["Case-based discussion", "tools.html#f:cbd", "Form", "A structured talk about a case the resident managed: reasoning, decisions and the record. Workplace assessment"], ["Observed procedure", "tools.html#f:dops", "Form", "A procedure or task you watched, step by step, against your department's checklist. Workplace assessment"], ["Multisource feedback", "tools.html#f:msf", "Form", "A short form for nurses, psychologists, social workers and peers to rate teamwork and professionalism. Workplace assessment"], ["Review of clinical notes", "tools.html#f:docreview", "Form", "Are the notes accurate, relevant and usable by a colleague at night? Workplace assessment"], ["Assessment of a presentation", "tools.html#f:presassess", "Form", "A case or academic presentation: structure, reasoning, evidence and answering questions. Workplace assessment"], ["Assessment of a journal club", "tools.html#f:jcassess", "Form", "Critical appraisal, not summary. Workplace assessment"], ["Assessment of a resident's teaching", "tools.html#f:teachassess", "Form", "Residents teaching juniors or students. Workplace assessment"], ["Review of psychotherapy skills", "tools.html#f:therapyassess", "Form", "Used by a qualified psychotherapy supervisor, from a session record or recording with consent. Workplace assessment"], ["Review of a reflective piece", "tools.html#f:reflectreview", "Form", "Learning from experience, judged on depth, not on feelings disclosed. Workplace assessment"], ["Logbook verification", "tools.html#f:logreview", "Form", "Checking that the logbook is credible. Sign only what you saw. Workplace assessment"], ["Portfolio review", "tools.html#f:portreview", "Form", "Longitudinal development across the residency. Workplace assessment"], ["Quarterly review", "tools.html#f:qreview", "Form", "Brings the quarter's evidence together. No averaging into one score. Workplace assessment"], ["Viva assessment", "tools.html#f:vivaform", "Form", "For mock or internal vivas: the same areas and opening questions for every candidate. Examinations"], ["Marking guide for a question", "tools.html#f:markguide", "Form", "What earns each mark, so two examiners give the same mark to the same answer. Examinations"], ["Planning a mock examination", "tools.html#f:mockplan", "Form", "Cases, stations, viva panels, examiners, rooms, equipment, the timetable and feedback, on one page. Examinations"], ["Mock examination feedback", "tools.html#f:mockfb", "Form", "A written summary for each resident after a mock. Examinations"], ["Mentor matching worksheet", "tools.html#f:mentormatch", "Form", "Preferences, interests, availability and conflicts, so matches last. Mentoring"], ["First mentor meeting", "tools.html#f:firstmeet", "Form", "Within the first eight to twelve weeks of residency. Mentoring"], ["A mentoring meeting", "tools.html#f:monthagenda", "Form", "Thirty minutes: since last time, now, next. Mentoring"], ["Career planning worksheet", "tools.html#f:career", "Form", "For the resident to fill and bring to a meeting. Mentoring"], ["Mentoring boundaries checklist", "tools.html#f:bound", "Form", "A mentor is not a therapist, a disciplinary officer or an assessor. Mentoring"], ["Returning after leave", "tools.html#f:returnleave", "Form", "A plan for coming back after a long absence, without asking why. Mentoring"], ["Closing a mentoring relationship", "tools.html#f:mentclose", "Form", "At the end of residency, or when a pair changes. Mentoring"], ["Individual educational plan", "tools.html#f:iep", "Form", "A plan made with the resident: the difficulty, the support, how and when to look again. Resident development"], ["Enrichment plan", "tools.html#f:enrich", "Form", "For a resident ready for more than the minimum. Resident development"], ["Evidence across domains", "tools.html#f:evidmap", "Form", "When examination performance and clinical performance disagree, look at each domain on its own evidence. Resident development"], ["Thesis meeting record", "tools.html#f:thesismeet", "Form", "Decisions and who does what by when. No participant data. Thesis and research"], ["Review of a thesis protocol", "tools.html#f:rubprot", "Form", "A rubric for protocol presentations. Thesis and research"], ["Thesis progress review", "tools.html#f:rubprog", "Form", "A rubric for progress presentations. Thesis and research"], ["Review of a final dissertation", "tools.html#f:rubfinal", "Form", "Before submission: question, methods, interpretation, limitations, contribution. Thesis and research"], ["Is the thesis ready to be a paper?", "tools.html#f:rubms", "Form", "From dissertation to manuscript. Thesis and research"], ["Research contribution agreement", "tools.html#f:contrib", "Form", "Who does what, and who will be an author, agreed early. Thesis and research"], ["Our shared expectations", "tools.html#f:consensus", "Form", "The minimum every teacher expects, so residents are not punished for learning from different teachers. The department"], ["The department's annual learning report", "tools.html#f:annualreport", "Form", "What worked, what to improve, stop, preserve and finish. The department"], ["Department memory", "tools.html#f:deptmemory", "Form", "Where good material is kept, so it does not leave with a teacher. The department"], ["When a teacher leaves or goes on long leave", "tools.html#f:continuity", "Form", "A continuity checklist. The department"], ["An education improvement project", "tools.html#f:improve", "Form", "Problem, baseline, a small change, measure, review, refine. The department"], ["Educational opportunity map", "tools.html#f:oppmap", "Form", "What the department can and cannot offer, and the alternatives arranged. The department"], ["Academic meeting minutes", "tools.html#f:minutes", "Form", "Decisions and actions, not a transcript. The department"], ["Can residents learn without fear with me?", "tools.html#f:psychsafe", "Form", "A private reflection. There is no score. Safe learning"], ["Departmental educational charter", "tools.html#f:charter", "Form", "A short charter the department agrees, signs and reviews. Safe learning"], ["Learning from a clinical error", "tools.html#f:errdebrief", "Form", "A non-punitive educational debrief. Not a substitute for the institution's safety process. Safe learning"], ["Repairing a working relationship: a plan", "tools.html#f:repair", "Form", "For a teacher and a resident whose relationship has gone wrong. Safe learning"], ["My first 100 days as a psychiatry teacher", "tools.html#f:first100", "Form", "For new senior residents and assistant professors. Your own development"], ["My development as a psychiatry educator", "tools.html#f:framework", "Form", "Twelve domains, your own rating and one next action each. Not an assessment by anyone. Your own development"], ["Teaching portfolio entry", "tools.html#f:portfolio", "Form", "Make good teaching visible. A personal record, not an official document. Your own development"], ["The teacher's debrief", "tools.html#f:debrief", "Form", "Five minutes after a teaching moment that went badly. Your own development"], ["Noticing my reactions to a resident", "tools.html#f:ctrans", "Form", "Reflective questions. No labels, no diagnosis. Your own development"], ["Learning transfer record", "tools.html#f:transfer", "Form", "Not what you attended: what you changed, and whether it helped. Your own development"], ["What did they ask me today?", "tools.html#f:asked", "Form", "Turn questions you could not answer into your own curriculum. Your own development"], ["Evidence-to-teaching note", "tools.html#f:evnote", "Form", "Is this paper worth bringing into teaching, and how? Your own development"], ["Closing the loop on residents' feedback", "tools.html#f:feedbackclose", "Form", "After you receive feedback on your teaching. Your own development"], ["Residents' feedback to a teacher or the department", "tools.html#f:resfb", "Form", "A blank form for residents. Collect it in a way that protects them. Your own development"], ["Asking a colleague about a teaching problem", "tools.html#f:consult", "Form", "A consultation format for educational problems, not patients. Across colleges"], ["Peer review of a teaching resource", "tools.html#f:peerreview", "Form", "A brief rubric for a teaching plan, an assessment, an OSCE station or a teaching example. Across colleges"], ["Request for a guest session", "tools.html#f:guestreq", "Form", "A letter inviting a teacher from another college. Across colleges"], ["A case for a faculty help clinic", "tools.html#f:helpclinic", "Form", "An educational problem written up for discussion with other teachers. Across colleges"], ["Invitation to an external mentor", "tools.html#f:extmentor", "Form", "When the department cannot provide a mentor in the resident's area of interest. Across colleges"], ["Teaching collaboration letter", "tools.html#f:collab", "Form", "Two departments agree to share teaching. Across colleges"], ["A faculty circle meeting", "tools.html#f:circleplan", "Form", "Check-in, a teaching problem, a practice exercise and what each person will try. Colleagues"], ["Peer coaching between two colleagues", "tools.html#f:coachpair", "Form", "Agree the focus and the rules, then record what was seen and what to try. The notes belong to the teacher who was observed. Colleagues"], ["Welcoming a new colleague: the department's checklist", "tools.html#f:newcolleague", "Form", "Before they arrive, the first week and the first term. The new colleague's own list is in the Teacher's Academy. Colleagues"], ["Preparing to talk with a colleague", "tools.html#f:colconcern", "Form", "What you saw, what you will say, what you hope for, and when you will go further. Nothing here is kept. Colleagues"], ["When teachers disagree: what residents will hear", "tools.html#f:teachdisagree", "Form", "Settle it between teachers, then agree one message for residents and who gives it. Colleagues"], ["Making work here more sustainable: a department conversation", "tools.html#f:deptwell", "Form", "What drains us, what already helps and one change for this term. It is about how work is organised, not anyone's health. Colleagues"], ["Designing or reviewing a fellowship", "tools.html#f:fellowdesign", "Form", "Twelve questions for a DM course or a fellowship, to design it, or to review it each year with the fellows. Fellows and DM residents"], ["Supervision agreement with a fellow", "tools.html#f:fellowagree", "Form", "What the fellow decides alone, discusses first and always calls about; supervising residents; how you meet and give each other feedback. Fellows and DM residents"], ["Observing a fellow supervise", "tools.html#f:supobs", "Form", "Feedback on the supervision itself, not on the case. Fellows and DM residents"], ["Termly review of a fellow", "tools.html#f:fellowreview", "Form", "Evidence, progress against the programme's outcomes, teaching and supervising, research, workload and next steps. It does not declare anyone competent. Fellows and DM residents"], ["Building a service where there is none: a first-year plan", "tools.html#f:servicestart", "Form", "For a fellow about to leave, or a new specialist anywhere: what exists, the first clinic, referrals, teaching others, counting, and asking for more. Fellows and DM residents"], ["From a teaching problem to a research question", "tools.html#f:edq", "Form", "The problem, the learners, what you will change or study, the comparison, the outcome and its level, and whether it can be done. Education research"], ["One-page education research protocol", "tools.html#f:edprotocol", "Form", "Title, background, question, design, participants, what is done, outcomes, numbers, analysis, ethics, timeline, team and where it will go. Education research"], ["Ethics checklist: research with your own residents", "tools.html#f:edethics", "Form", "Power and consent, anonymity, routine data, recordings, review and reporting. Education research"], ["Quick appraisal of an education paper", "tools.html#f:edappraise", "Form", "Ten questions for any education study, before you change your teaching because of it. Education research"], ["Checking a questionnaire before you use it", "tools.html#f:edsurvey", "Form", "Seven design steps and five sources of validity evidence, as a checklist, with translation. Education research"], ["A teaching plan for a busy OPD day", "tools.html#f:opdplan", "Form", "Five minutes before, a little during and ten minutes after. Clinical teaching"], ["Supervising across languages: a plan for one resident", "tools.html#f:langplan", "Form", "Languages, key phrases, help in the first months, interpreting, questions never left to family, fair assessment and learning. Clinical teaching"], ["Our department's position on artificial intelligence", "tools.html#f:aipolicy", "Form", "What is never done, what is allowed, what must be disclosed and when it is reviewed. The department"], ["OSLER-style mark sheet for a psychiatry long case", "tools.html#f:oslermark", "Form", "Ten items adapted for psychiatry from the OSLER: four on the history, three on the mental state, three on investigations, management and judgement. Examinations"], ["An OSPE station", "tools.html#f:ospestation", "Form", "A station without a patient: the task, the materials, the answer key, the marks and who checked them. Examinations"], ["Examiner's checklist", "tools.html#f:examprep", "Form", "Interests to declare, and what to check before, during and after an examination. Examinations"], ["Organising the examination: the convenor's checklist", "tools.html#f:examorg", "Form", "Who does what, from ten weeks before to the debrief, with a plan for when something goes wrong. Examinations"], ["Co-guide's agreement", "tools.html#f:coguide", "Form", "What the guide and the co-guide each do, how drafts move, how disagreements are settled, authorship and what the co-guide signs. Thesis and research"], ["Observed interview: feedback sheet", "tools.html#f:obsint", "Form", "One real interview, watched. Three areas, what went well, two things to work on. Workplace assessment"], ["After a serious incident: our department's plan", "tools.html#f:postplan", "Form", "Who speaks to the resident, who checks, who covers, and when the review is held. Written before it is needed. Safe learning"], ["Case review: thinking and systems", "tools.html#f:casereview", "Form", "One page for a review meeting that asks what the case can teach. Safe learning"], ["Induction: our department's first 30 days", "tools.html#f:inductkit", "Form", "What every new resident gets on day 1, in week 1 and by day 30, and what a late joiner gets. The department"], ["What went well: a note", "tools.html#f:excnote", "Form", "Two lines when a colleague does something well, so that the department can learn from it. The department"], ["Evidence folder: what we keep, and where", "tools.html#f:evidence", "Form", "A termly check of the records a department is commonly asked to show. The department"], ["My first audit: one page", "tools.html#f:auditplan", "Form", "A standard, a small sample, what you found, what changed and when you look again. Across colleges"], ["After a month of use: what helped", "tools.html#f:pilotfb", "Form", "Two minutes, for someone who has used the toolkit for a month in a department that is trying it. Across colleges"], ["A learning goal: observe, practise, observe again", "tools.html#f:lgoal", "Form", "One thing seen, one goal, the practice agreed and the date to look again. Workplace assessment"], ["Senior resident: twelve weeks from resident to teacher", "tools.html#f:srpath", "Form", "Tick each week as you do it, and note three check-ins with a teacher. Your own development"], ["Feedback from residents: our arrangements", "tools.html#f:upward", "Form", "Who collects it, who sees it, the smallest group reported, and how the department replies. The department"], ["You said, we did: a reply to residents", "tools.html#f:yousaid", "Form", "One page that tells residents what was heard, what will change and what cannot. The department"], ["A small teaching experiment", "tools.html#f:teachexp", "Form", "One thing about your own teaching, one change, and what you saw. Nothing about any resident is recorded. Your own development"], ["Resident on district posting: the weekly call", "tools.html#f:drpcall", "Form", "Fifteen minutes a week with a resident who is posted away from the department. Clinical supervision"], ["A reference letter that says something", "tools.html#f:refletter", "Form", "Notes for a letter about a resident: what you saw, for how long, and what you cannot say. Mentoring"], ["Conference plan", "tools.html#f:confplan", "Form", "What you will submit, what the organisers ask for, and what you mean to learn. Academic practice"], ["Choosing a journal", "tools.html#f:journalpick", "Form", "Three candidate journals, the one you choose, and the checks before you submit. Academic practice"], ["Answering reviewers", "tools.html#f:revresp", "Form", "Each comment, what you changed, and where. Academic practice"], ["Reviewing a manuscript", "tools.html#f:peerrev", "Form", "A worksheet for a peer review. Nothing is kept, and nothing from the manuscript should be typed here beyond your own notes. Academic practice"], ["Judging a paper or poster", "tools.html#f:judging", "Form", "One entry, five ratings and a note. Nothing is kept: the organisers' own system holds the record. Academic practice"], ["Is this opportunity for me?", "tools.html#f:oppfit", "Form", "A fellowship, an award, a grant or a course: what it asks, what it gives, and whether it fits where you are going. Academic practice"], ["One application: the plan", "tools.html#f:applplan", "Form", "Every document, who provides it, and a date for each, counted back from the deadline. Academic practice"], ["An academic CV: what goes where", "tools.html#f:cvcheck", "Form", "The sections a reader looks for, in the order they look, and a check before it goes out. Academic practice"], ["An interview: five answers to prepare", "tools.html#f:intprep", "Form", "For a senior resident post, a fellowship or a faculty post. Write the answers, then say them aloud. Academic practice"], ["Reviewing a conference abstract", "tools.html#f:absrev", "Form", "One abstract, five ratings and a recommendation. Nothing is kept: the organisers' system holds the record. Academic practice"], ["Reviewing a symposium or workshop proposal", "tools.html#f:symprev", "Form", "Does the session hang together, and will the audience leave able to do or decide something? Academic practice"], ["Before I review or judge: conflicts of interest", "tools.html#f:coicheck", "Form", "Seven questions to ask yourself before you open the abstracts. Academic practice"], ["Scientific programme: the blueprint", "tools.html#f:progblue", "Form", "What the meeting is for, who it is for, and how the hours are shared, before any speaker is invited. Academic practice"], ["A first grant: the proposal on one page", "tools.html#f:grant1", "Form", "Ten boxes to fill before you open the funder's form. Academic practice"], ["My promotion file", "tools.html#f:promofile", "Form", "Years in post, publications with their indexing checked, courses completed, and the papers to keep. Your own development"], ["Reviewer's route", "review.html", "Tool", "For reviewers: a verdict and a comment for each section, sent back as one file. Across colleges"], ["Back up or restore your data", "about.html#data", "About", "backup restore erase data"], ["Sources", "about.html#sources", "About", "references sources nmc pgmer ips itop"], ["What the papers say: the 73 papers behind the notes in the rooms", "about.html#evidence", "About", "evidence papers references research literature studies citation journal what the papers say"], ["Find the fault: twelve chatbot answers, each with one error", "department.html?at=dr-fault#ai", "Tool", "ai chatbot artificial intelligence fabricated invented reference statistics exercise teaching hour find the fault"], ["Heard, not yet read: claims parked until the source is read", "learning.html?at=dr-heard#bridge", "Tool", "conference claim heard podcast social media evidence hold verify source"], ["Show me around: a tour in five stops", "index.html?tour=1", "Tool", "tour show me around new here first visit how to use guide help start"], ["The 45-second film: what this toolkit is", "index.html?film=1", "Film", "film video teaser watch introduction launch what is this minute"], ["How to fill the two-minute feedback card: a 20-second film", "assessment.html?how=form#observe", "Film", "film video how to feedback form card two minute observe fill"], ["How to keep a backup: a 20-second film", "about.html?how=backup#data", "Film", "film video how to backup back up save restore new phone move device copy"], ["Show of phones: a class poll with no server", "teaching.html#phones", "Tool", "poll vote quiz class audience response clicker abcd peer instruction phones up show of hands"], ["Set up your residents: one link for the batch", "department.html#setup", "Tool", "department link batch settings university dates postings rota set up qr residents planner"], ["Presenting the toolkit on a screen: show clicks to the audience", "about.html#presenting", "Page", "present presenter projector screen share webinar clicks pointer demo"], ["Why it is free, and the story of the toolkit", "about.html#free", "Page", "free why free cost money paid fees sponsor story why made who made monetise monetize charge price"], ["Activities residents are trusted with: observe each one", "assessment.html#activities", "Tool", "activities entrustable epa epas entrustment competency competencies observe two minute card trusted alone exposure"], ["Start from your situation: twelve situations, three tools each", "tools.html#situations", "Tool", "situation situations start where to start what do i need help finder tools desk"], ["Where you are as a teacher: a starting set of rooms", "index.html?fit=1", "Tool", "where you are teacher role start starting rooms profile new teacher only teacher suggest"], ["Risk classes on the review stamps", "about.html#withhold", "Page", "risk class classes higher moderate lower review stamp reviewed withhold held back unreviewed"], ["One case, three years: a teacher's page for each year", "teaching.html#onecase", "Tool", "one case three years year aim listen errors feedback longitudinal"], ["Contradictions: twenty, with six ways to teach them", "lab.html#contra", "Tool", "contradiction contradictions paradox teach bedside seminar viva case based discussion"], ["The identical patient: eight cases written twice", "lab.html#twins", "Tool", "identical patient bias gender occupation label interpreter language referral vignette examiner bias qr"], ["Alternative rounds: twelve formats for a year", "department.html#rounds", "Tool", "alternative rounds grand rounds reverse grand rounds family patient lived experience disengagement recovery uncertainty ethics interprofessional calendar"]];/* /GEN:STATIC */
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
    dops: ['observed procedure'], minicex: ['observed clinical encounter', 'observed encounter'], '360': ['multisource'], msf: ['multisource'], multisource: ['multisource'], distress: ['distress', 'needs support', 'struggl', 'serious incident'], distressed: ['distress', 'needs support'], struggling: ['distress', 'stalls', 'struggl'], suicidal: ['distress', 'suicid', 'serious incident', 'crisis'], crisis: ['distress', 'crisis', 'serious incident'], handoff: ['handover'], casualty: ['emergency', 'night call', 'on call'], jr: ['resident'], sr: ['senior resident'], unreachable: ['night call', 'call back'],   /* 0.31 */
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
    viva: ['viva', 'oral'], oral: ['viva', 'oral'], thesis: ['thesis', 'dissertation'], dpm: ['dpm', 'diploma', 'two-year'], diploma: ['diploma', 'dpm', 'two-year'], documentation: ['note', 'documentation', 'discharge', 'record'], discharge: ['discharge'], entrustment: ['entrust', 'activities'], entrustable: ['entrust', 'activities'], exposure: ['exposure', 'activities'], competency: ['competenc', 'passport', 'activities'], bias: ['thinking error', 'reasoning', 'bias'], reasoning: ['reasoning'], spin: ['claim', 'spin'], claim: ['claim'], abstract: ['abstract', 'claim'], recover: ['lost', 'recover'], reflection: ['reflect'], free: ['free'], 
    burnout: ['burnout', 'wellbeing', 'heavy week', 'needs support', 'some support'], tired: ['heavy week', 'wellbeing', 'rest'], leave: ['leave'], logbook: ['logbook', 'log '], roster: ['roster', 'rota'], rota: ['roster', 'rota']
  };
  /* 0.34: more of what is typed on the ward and in a teachers' room. A word already listed above is left as it was. */
  (function (m) { Object.keys(m).forEach(function (k) { if (!SYN[k]) SYN[k] = m[k]; }); })({
    dt: ['delirium tremens', 'alcohol withdrawal'], td: ['tardive'], cl: ['liaison'], trs: ['not responding', 'clozapine'], trd: ['not responding'], bpd: ['personality disorder'], odd: ['oppositional', 'conduct'], sr: ['senior resident'],
    jr1: ['first month', 'first 30 days', 'before your first', 'first 100 days', 'induction'], jr: ['resident'], pgy1: ['first month', 'first 30 days', 'before your first', 'induction'], fresher: ['first 30 days', 'before your first', 'induction'],
    cex: ['observed', 'mini-cex'], scolded: ['feedback i was', 'feedback', 'criticism', 'humiliat'], shouted: ['feedback i was', 'criticism', 'humiliat'], criticised: ['feedback i was', 'criticism'], corrected: ['feedback i was', 'changed my plan'],
    stuck: ['troubleshoot', 'stuck', 'ten problems', 'stalls'], slow: ['slow', 'tracker', 'behind', 'catch-up'], behind: ['catch-up', 'behind', 'focused week'], debrief: ['debrief', 'after the clinic'], consolidate: ['after the clinic', 'debrief'],
    rounds: ['round'], chairing: ['chair'], weak: ['stalls', 'opportunity audit', 'needs support'], finder: ['what do you need']
  });
  /* 0.35: one glossary for what is written on a ward list. The search box, the seminar library's filter and the line that spells a term out all read this table,
     so an abbreviation means the same thing wherever it is typed. Each entry: the term in full, then the words to look for. More than one entry means the
     abbreviation has more than one meaning, and the reader is asked which. The same text in both editions. */
  var GLOSS = {
    dt: [['delirium tremens', ['delirium tremens', 'alcohol withdrawal']]], dts: [['delirium tremens', ['delirium tremens', 'alcohol withdrawal']]], aws: [['alcohol withdrawal syndrome', ['alcohol withdrawal']]],
    ads: [['alcohol dependence syndrome', ['alcohol dependence', 'alcohol use']]], ods: [['opioid dependence syndrome', ['opioid']]], ciwa: [['the CIWA-Ar withdrawal scale', ['ciwa']]],
    fnd: [['functional neurological disorder', ['functional neurological', 'dissociative', 'conversion']]], pnes: [['psychogenic non-epileptic seizures', ['non-epileptic', 'dissociative', 'functional neurological']]],
    td: [['tardive dyskinesia', ['tardive']]], nms: [['neuroleptic malignant syndrome', ['neuroleptic malignant']]], eps: [['extrapyramidal side effects', ['extrapyramidal', 'dystonia', 'akathisia']]],
    adhd: [['attention-deficit/hyperactivity disorder', ['adhd', 'attention-deficit', 'attention deficit']]], asd: [['autism spectrum disorder', ['autis']]], idd: [['intellectual developmental disorder', ['intellectual disab', 'intellectual develop']]],
    sld: [['specific learning disorder', ['learning disorder', 'learning disab']]], odd: [['oppositional defiant disorder', ['oppositional']]], cd: [['conduct disorder', ['conduct disorder']]],
    ocd: [['obsessive-compulsive disorder', ['obsessive']]], gad: [['generalised anxiety disorder', ['generalised anxiety']]], ptsd: [['post-traumatic stress disorder', ['post-traumatic', 'posttraumatic', 'ptsd']]],
    mdd: [['major depressive disorder', ['depress']]], bpad: [['bipolar affective disorder', ['bipolar', 'mania']]], scz: [['schizophrenia', ['schizophren']]], fep: [['first-episode psychosis', ['first-episode', 'first episode']]],
    trs: [['treatment-resistant schizophrenia', ['not responding', 'clozapine', 'treatment-resistant']]], trd: [['treatment-resistant depression', ['not responding', 'treatment-resistant']]],
    bpd: [['borderline personality disorder', ['borderline', 'personality disorder']], ['bipolar disorder', ['bipolar']]],
    pd: [['personality disorder', ['personality disorder']], ['panic disorder', ['panic']], ['Parkinson\'s disease', ['parkinson']]],
    ppd: [['postpartum depression', ['postpartum', 'postnatal', 'perinatal']], ['paranoid personality disorder', ['paranoid personality', 'personality disorder']]],
    eupd: [['emotionally unstable personality disorder', ['personality disorder', 'emotionally unstable']]], dsh: [['deliberate self-harm', ['self-harm', 'self harm', 'suicid']]],
    ect: [['electroconvulsive therapy', ['electroconvulsive', ' ect']]], mse: [['mental status examination', ['mental status', 'mental state']]], cbt: [['cognitive behavioural therapy', ['cognitive behav', 'cbt']]],
    dbt: [['dialectical behaviour therapy', ['dialectical']]], lai: [['long-acting injectable', ['long-acting', 'depot']]], ssri: [['selective serotonin reuptake inhibitor', ['ssri', 'antidepress']]],
    mhca: [['Mental Healthcare Act, 2017', ['mental healthcare act', 'mhca']]], pocso: [['Protection of Children from Sexual Offences Act', ['pocso', 'abuse']]], csa: [['child sexual abuse', ['sexual abuse', 'abuse', 'pocso']]],
    ndps: [['Narcotic Drugs and Psychotropic Substances Act', ['ndps', 'narcotic']]], rpwd: [['Rights of Persons with Disabilities Act', ['rpwd', 'persons with disabilit']]],
    clp: [['consultation-liaison psychiatry', ['liaison']]], bpsd: [['behavioural and psychological symptoms of dementia', ['behavioural and psychological', 'dementia']]]
  };
  D.GLOSS = GLOSS;
  Object.keys(GLOSS).forEach(function (k) { var all = []; GLOSS[k].forEach(function (g) { g[1].forEach(function (t) { if (all.indexOf(t) < 0) all.push(t); }); }); SYN[k] = all; });
  /* a few more ways of saying a hard thing */
  (function (m) { Object.keys(m).forEach(function (k) { if (!SYN[k]) SYN[k] = m[k]; }); })({
    humiliated: ['humiliat', 'hard part'], insulted: ['humiliat', 'hard part'], yelled: ['humiliat', 'feedback i was', 'criticism'], threatened: ['threat', 'serious'], assaulted: ['threat', 'violence', 'serious'],
    died: ['serious event', 'serious incident', 'dies', 'died', 'death'], death: ['serious event', 'serious incident', 'dies', 'death', 'bereave'], complaint: ['complaint', 'serious event', 'serious incident'], bullied: ['bull', 'hard part', 'harass']
  });
  function alts(t) { var s = SYN[t]; return s ? (s.indexOf(t) < 0 && t.length > 4 ? s.concat([t]) : s) : [t]; }
  D.searchAlts = alts;
  /* Small words dropped from a search typed as a sentence, so that "I do not know how to start my thesis" finds the thesis tools. */
  var STOP = {}; "i i'm im a an the to my me do don't dont does not no how what when where why is am are was can can't cant cannot could need want have has had with for of in on at and or it this that these know should would we our be been get got about some any just very really please help".split(' ').forEach(function (w) { STOP[w] = 1; });
  'tomorrow tonight today now soon got'.split(' ').forEach(function (w) { STOP[w] = 1; });
  /* 0.35: a few reviewed matches for a hard moment come before the ordinary results. A person who types "my patient died" or "got scolded" is not looking
     for the nearest title: the first lines say where the support is, and for criticism they offer three different doors. A fixed table; nothing is guessed. */
  var PINS_PG = [
    [/\b(patient|client)s?\b.{0,40}\b(died|dead|dies|death|passed away|expired|killed (him|her|them)sel(f|ves)|committed suicide|completed suicide|died by suicide)\b|\b(lost|losing|death of|suicide of) (a|my|our|the|one of my) patients?\b/i, [
      ['When a patient of yours dies: the first hours, and what to leave to your seniors', 'common.html#after', 'Start here', ''],
      ['Support for you, in your department or outside it', 'seen.html#hard:patient dies', 'Support', ''],
      ['If you are asked to present the case for review', 'common.html#review', 'Later', '']]],
    [/\b(threaten(ed|ing)?|threats?|assaulted|punched|slapped|grabbed|stalk(ed|ing)?)\b|\b(attacked|hit|hurt|injured) (me|by|at)\b|\bwas (hit|attacked|assaulted)\b|\bnot safe\b|\bunsafe\b/i, [
      ['You are injured or threatened: safety first, then who writes the report', 'common.html#after', 'Start here', ''],
      ['Violence or threats at work: first steps, and who can help', 'seen.html#hard:violence', 'Support', '']]],
    [/\b(scold(ed|ing)?|shout(ed|ing)?|yell(ed|ing)?|humiliat\w*|insult\w*|belittl\w*|told off|scream(ed|ing)?|mock(ed|ing)?|ridicul\w*|taunt\w*)\b/i, [
      ['If it was feedback, however badly put: turn it into one next step', 'seen.html#feedback', 'Feedback', ''],
      ['If it was humiliation or bullying: first steps, and who can take it up', 'seen.html#hard:humiliation', 'Not feedback', ''],
      ['If your own department does not feel safe to talk to: help outside it', 'seen.html#hard:does not feel safe', 'Outside', '']]],
    /* 0.35: phrases people type when they are looking for help, each led to the page written for it. A fixed list, added to as reviewers report phrases that miss. */
    [/cop(y|ied|ying)[- ]?(forward|paste|pasted)|copied (the |my |old )?notes?|carried forward/i, [
      ['Where did this conclusion come from? A note copied forward', 'cases.html#origin', 'Start here', ''],
      ['Three Chairs, case 4: three entries that rest on one', 'labs.html#threechairs:4', 'Practise', '']]],
    [/miss(ed|ing)? (the |my |a )?(academics?|seminars?|classes|class|teaching|journal clubs?)|behind (on|in|with) (my )?(academics|reading|seminars)/i, [
      ['A focused week: five small steps on one thing', 'seen.html#restart', 'Start here', ''],
      ['The library: every session and its kit, whenever you can read it', 'academics.html#library', 'Catch up', ''],
      ['Too much work, too little rest: first steps', 'seen.html#hard:too much work', 'If duties are why', '']]],
    [/diagnostic momentum|anchoring|premature closure|jump(ed|ing)? to (a )?conclusions?/i, [
      ['Eleven ways reasoning goes wrong, and the question for each', 'cases.html#rsheet', 'Start here', ''],
      ['Where did this conclusion come from?', 'cases.html#origin', 'Practise', ''],
      ['Three Chairs: what reaches the discussion?', 'labs.html#threechairs', 'With a team', '']]],
    [/(nobody|no one|no-one) teach|no teaching|not (being )?taught|no supervision|unsupervised|guide (is )?(never|not|n.t) (available|there|replying|answering|responding|meeting)/i, [
      ['Little or no supervision, or a guide you rarely see: first steps', 'seen.html#hard:supervision', 'Start here', ''],
      ['What good supervision looks like, and how to ask for it', 'common.html#super', 'Ask', ''],
      ['The guide has cancelled: what to do with the time', 'thesis.html#guidecancelled', 'Thesis', '']]],
    [/too many (duties|nights|calls)|too much work|overwork|no (day |days )?off|exhausted|(cannot|can.?t|not) sleep|burn(t|ed)? ?out/i, [
      ['Too much work, too little rest: what the regulation says, and first steps', 'seen.html#hard:too much work', 'Start here', ''],
      ['Leave and hours: what the regulation says', 'seen.html#rules', 'The rules', '']]],
    [/made a mistake|my mistake|i (made|did) (a |an )?(mistake|error)|wrong (dose|drug|medicine|patient)|medication error|missed (a |the )?(diagnosis|result)/i, [
      ['You make a serious error: the patient first, and your senior at once', 'common.html#after', 'Start here', ''],
      ['Things nobody tells you: after a mistake', 'seen.html#unwritten', 'Afterwards', ''],
      ['Mistake notebook: for errors in answers and reasoning', 'atlas.html#mistakes', 'For study', '']]],
    [/complain(t|ed|ing)? (about|against) me|legal notice|being sued|court notice/i, [
      ['A complaint or a legal notice names you: what to do, and what not to', 'common.html#after', 'Start here', ''],
      ['Support for you, in your department or outside it', 'seen.html#hard', 'Support', '']]],
    [/(want|wish|thinking|going|plan) to (quit|leave|resign|give up|drop out)|wrong (specialty|branch|choice)|feel(ing)? (useless|stupid|worthless|like a fraud|incompetent|lost)|impost[eo]r|not good enough|how little i know/i, [
      ['When the training is the hard part: first steps, and who can help', 'seen.html#hard', 'Start here', ''],
      ['The question I was afraid to ask', 'seen.html#afraidtoask', 'Gaps', ''],
      ['A learning goal: one gap, one step', 'common.html#goal', 'One step', '']]],
    [/break(ing)? bad news|difficult conversation|tell(ing)? (the|a) family/i, [
      ['Before your first family meeting, with a rehearsal', 'seen.html#first:family', 'Start here', ''],
      ['The journey of a recommendation: what the patient hears', 'labs.html#talk', 'Practise', ''],
      ['Therapy micro-skills', 'labs.html#skills', 'Skills', '']]],
    [/say no to (a |my |the )?(senior|consultant)|disagree with (a |my |the )?(senior|consultant)|consultant (is |was |got )?(angry|upset|annoyed)/i, [
      ['The consultant changed my plan', 'seen.html#changedplan', 'Start here', ''],
      ['Two consultants who disagree, and you work for both', 'seen.html#hard:two consultants', 'If there are two', ''],
      ['Things nobody tells you: asking a consultant a good question', 'seen.html#unwritten', 'Words to use', '']]],
    [/what (should|do|to) (i )?read|where (do i|to) start reading|how (do i|to) study|cannot remember what i read/i, [
      ['How to study: reading that stays', 'academics.html#reading', 'Start here', ''],
      ['My first 30 days', 'common.html#first30', 'If you have just joined', ''],
      ['The calendar: what your batch is on this month', 'academics.html#calendar', 'This month', '']]],
    [/fail(ed|ing)? (the |my |in )?(exam|exams|examination|theory|practicals?|viva)|exam result/i, [
      ['An examination result that is not what you needed', 'seen.html#hard:examination result', 'Start here', ''],
      ['A focused week: five small steps on one thing', 'seen.html#restart', 'Then', '']]],
    /* pins39 begin */
    [/\b(1|2|3|4|one|two|three|four) ?(am|a\.m\.?)\b|middle of the night|night duty help|alone at night/i, [
      ['Calling a senior: the opening words', 'practice.html#callnow', 'For now', ''],
      ['Your senior is not answering: who to call next', 'practice.html#calls', 'If nobody answers', '']]]
    /* pins39 end */
  ];
  var PINS_FA = [
    /* pins44 begin */
    [/\breport(ing)? (an? |the )?(error|mistake)s?\b|\bfound (an? )?(error|mistake)\b|\b(something|this) is wrong\b|\bhow (do i|to) (report|correct)\b/i, [
      ['Corrections: what this edition stated wrongly, and how to report an error', 'about.html#corrections', 'About', '']]],
    [/\binstall\w*\b|\bhome ?screen\b|\badd (it |this )?to (my |the )?(phone|home)\b/i, [
      ['Keeping your work safe on a phone: add the toolkit to your Home Screen', 'about.html#phone', 'About', '']]],
    /* pins44 end */
    /* pins43 begin */
    [/\bmother.{0,5}baby\b|\bmbu\b/i, [
      ['Nothing yet on mother and baby units. The nearest part is this facilitator guide', 'teaching.html#teach:s48', 'Nearest', '']]],
    [/\bperi.?natal\b|\bpost.?partum\b|\bpost.?natal\b|\bpuerper\w+|\bmother.{0,5}baby\b|\bmbu\b|\bmaternal mental/i, [
      ['Women\'s mental health: PMDD, perinatal and postpartum disorders', 'teaching.html#teach:s48', 'Facilitator guide', ''],
      ['Postpartum psychiatric disorder', 'teaching.html#teach:c7', 'Case conference', '']]],
    [/\bprisons?\b|\bjails?\b|\bcustod(y|ial)\b|\bcorrectional\b|\bundertrials?\b/i, [
      ['Nothing yet on psychiatry in prisons. The nearest part is this facilitator guide', 'teaching.html#teach:s73', 'Nearest', '']]],
    [/\bold.?age\b|\bolder (adults?|people|persons?|patients?)\b|\belderly\b|\blate.?life\b|\bpsychogeriatric/i, [
      ['Geriatric psychiatry: depression, psychosis and prescribing in older adults', 'teaching.html#teach:s52', 'Facilitator guide', '']]],
    [/\bfeedback\b.{0,70}\b(awkward|tense|avoid\w*|not speaking|went badly|upset|cold)\b|\b(awkward|tense)\b.{0,40}\bafter\b.{0,20}\bfeedback\b/i, [
      ['Repairing a working relationship', 'safe.html#repair', 'Start here', '']]],
    [/\b(two|2|between) residents?\b.{0,30}\b(conflict|fight\w*|quarrel\w*|not speaking|dispute|clash\w*)\b|\bresidents?\b.{0,20}\b(in conflict|fighting|quarrell?ing|not speaking)\b/i, [
      ['Virtual residents: situation 12, two residents in conflict', 'lab.html#residents', 'Practice Lab', '']]],
    [/\bdisagree\w*\b.{0,40}\b(colleague\w*|co.?examiner|other (teacher|consultant|unit)|unit head)\b|\b(colleague|other consultant)\b.{0,30}\bdisagree/i, [
      ['When teachers disagree', 'commons.html#disagree', 'Read', '']]],
    [/\b(no|not enough|little|do(n.?t| not) have|without)\b.{0,10}\btime\b.{0,40}\b(supervis\w+|guid\w+)\b.{0,30}\bthes[ie]s\b|\bthes[ie]s\b.{0,40}\b(no|not enough|little) time\b|\btoo many thesis (students|candidates)\b/i, [
      ['My thesis students on one page', 'research.html#allstudents', 'Tool', ''],
      ['Thesis meetings', 'research.html#meeting', 'Read', '']]],
    [/\b(resident|fellow|junior|student)\b.{0,25}\bknows? more\b|\bmore up.?to.?date than (me|i am|you)\b|\b(resident|fellow)\b.{0,20}\bcorrect(s|ed) me\b/i, [
      ['Educational dilemmas: 14, the resident who knows more', 'lab.html#dilemmas', 'Practice Lab', ''],
      ['Fellows, situations to practise: 1, more up to date than you', 'fellows.html#scenarios', 'Practice', '']]],
    [/\bexamin\w*\b.{0,40}\b(i (trained|taught|supervised|guided)|my own (resident|student|candidate|trainee)|some(one|body) i (know|trained|taught))\b|\bconflict of interest\b.{0,30}\bexam/i, [
      ['When you are an examiner: a candidate you taught or supervised is declared to the chair', 'exams.html#examiner', 'Examiner\'s Room', '']]],
    [/\bhand(ing)? over\b.{0,50}\b(control\w*|let(ting)? go|successor|department|charge|unit)\b|\bsuccess(or|ion)\b|\bstep(ping)? down\b/i, [
      ['Who else can teach this?', 'department.html#whoelse', 'Tool', ''],
      ['The department\'s memory', 'department.html#memory', 'Read', '']]],
    /* pins43 end */
    /* pins42 begin */
    [/^\W*a\W+resident\W+needs\W+support\W*$/i, [
      ['A resident needs support', 'safe.html#distress', 'Shortcut', '']]],
    [/^\W*a\W+resident\W+is\W+calling\W+me\W+at\W+night\W*$/i, [
      ['A resident is calling me at night', 'supervision.html#calls', 'Shortcut', '']]],
    [/^\W*i\W+need\W+to\W+give\W+feedback\W*$/i, [
      ['I need to give feedback', 'assessment.html#observe', 'Shortcut', '']]],
    [/^\W*i\W+am\W+teaching\W+in\W+twenty\W+minutes\W*$/i, [
      ['I am teaching in twenty minutes', 'teaching.html#build', 'Shortcut', '']]],
    [/^\W*i\W+need\W+to\W+review\W+a\W+resident\W?s\W+progress\W*$/i, [
      ['I need to review a resident\'s progress', 'assessment.html#review', 'Shortcut', '']]],
    [/^\W*i\W+need\W+to\W+organise\W+my\W+department\W*$/i, [
      ['I need to organise my department', 'department.html', 'Shortcut', '']]],
    [/\bresidents? (needs?|wants?|is asking for|asked for) (some )?(support|help)\b|\bresident (is |seems |looks )?(in distress|distressed|not coping|unwell|crying|burn(ed|t) ?out|overwhelmed)\b|\bsupport(ing)? (a|my|the) resident\b/i, [
      ['A resident in distress: what to do first', 'safe.html#distress', 'Start here', '']]],
    [/\b(two|2).?min(ute)?s? (feedback )?card\b|\bfeedback card\b/i, [
      ['Observe and give feedback: the two-minute card', 'assessment.html#observe', 'Start here', '']]],
    [/\b(teach(ing)?|seminar|class|session|lecture|talk)\b.{0,12}\bin (10|ten|15|fifteen|20|twenty|30|thirty) ?min|\b(10|ten|15|fifteen|20|twenty|30|thirty) ?min(ute)?s? (to|before) (teach|a class|a seminar|the session)|\bno time to prepare\b|\blast.?minute (teaching|class|session|seminar)\b/i, [
      ['Build a session: a timed plan for any topic and format', 'teaching.html#build', 'Start here', '']]],
    [/\bresident\b.{0,12}\b(calling|calls|called|phon(es|ed|ing)|rings?|rang)\b.{0,12}\b(at night|after hours|late|on call)\b|\bnight.?calls?\b|\bcalls? (me )?at night\b/i, [
      ['When a resident calls you', 'supervision.html#calls', 'Start here', ''],
      ['Night-call agreement', 'tools.html#f:callagree', 'Form', '']]],
    [/\bnot (improving|progressing)\b|\bno progress\b|\bfalling behind\b|\bnot getting better\b|\bstalled\b/i, [
      ['A resident whose progress stalls: opportunity first', 'development.html#stalls', 'Start here', '']]],
    [/\bresidents?\b.{0,30}\bstruggl|\bstruggl\w*\b.{0,30}\bresidents?\b/i, [
      ['A resident whose progress stalls: opportunity first', 'development.html#stalls', 'If it is about progress', ''],
      ['A resident in distress: what to do first', 'safe.html#distress', 'If it is about the person', '']]],
    [/\bhow (do|can|should|to) (i |we |you )?use ((this|it)\W*$|(this |the )?(toolkit|site|app|website)\b)|\bwhere (do|should|to) (i |we )?(start|begin)\W*$|\bshow me around\b|\b(the |a )?tour\W*$|\bgetting started\b|\bnew here\b|\bhow (does )?this (toolkit |site )?works?\b/i, [
      ['Show me around: the one-minute tour', 'index.html?tour=1', 'Start here', '']]],
    /* pins42 end */
    [/\b(patient|client)s?\b.{0,40}\b(died|dead|dies|death|passed away|expired|killed (him|her|them)sel(f|ves)|committed suicide|completed suicide|died by suicide)\b|\b(lost|losing|death of|suicide of) (a|my|our|the|one of (my|our)) patients?\b/i, [
      ['After a serious incident: the first day, the first week and afterwards', 'safe.html#after', 'Start here', ''],
      ['A resident in distress: what to do first', 'safe.html#distress', 'Support', ''],
      ['A case review meeting, kept apart from support', 'safe.html#review', 'Later', '']]],
    [/\b(threaten(ed|ing)?|threats?|assaulted|punched|slapped|grabbed|stalk(ed|ing)?)\b|\b(attacked|hit|hurt|injured) (by|at)\b|\bwas (hit|attacked|assaulted)\b|\bnot safe\b|\bunsafe\b/i, [
      ['A resident is injured or threatened: care first, then the report a senior writes', 'safe.html#after', 'Start here', ''],
      ['A resident in distress: what to do first', 'safe.html#distress', 'Support', '']]],
    [/\b(scold(ed|ing)?|shout(ed|ing)?|yell(ed|ing)?|humiliat\w*|insult\w*|belittl\w*|told off|scream(ed|ing)?|mock(ed|ing)?|ridicul\w*|taunt\w*)\b/i, [
      ['Can residents learn without fear with me? A private check', 'safe.html#selfcheck', 'For you', ''],
      ['Repairing a working relationship after a hard exchange', 'safe.html#repair', 'Repair', ''],
      ['A resident in distress: what to do first', 'safe.html#distress', 'Support', '']]],
    /* 0.35: phrases teachers type, each led to the page written for it */
    [/cop(y|ied|ying)[- ]?(forward|paste|pasted)|copied (the |old )?notes?|carried forward/i, [
      ['Three Chairs, case 4: three entries that rest on one', 'lab.html#threechairs:4', 'Start here', ''],
      ['For residents: where did this conclusion come from? (PG Edition)', 'https://suhaschandran4.github.io/Department-without-walls/cases.html#origin', 'PG Edition', '']]],
    [/residents? (is |are |who is |who are )?(always |often |usually |keeps? (coming|being) )?(late|absent)|residents? (is |are )?not (coming|attending|turning up)/i, [
      ['The teaching opportunity audit: look at what the resident was given, first', 'development.html#oppaudit', 'Start here', ''],
      ['A resident whose progress stalls', 'development.html#stalls', 'Then', ''],
      ['A resident in distress: what to do first', 'safe.html#distress', 'If you are worried', '']]],
    [/residents? (is |are )?(not|never|n.t) (reading|studying|preparing|interested)|(weak|poor|slow|failing|struggling) residents?|residents? (is |are )?(failing|struggling|weak)/i, [
      ['A resident whose progress stalls: opportunity before ability', 'development.html#stalls', 'Start here', ''],
      ['The teaching opportunity audit', 'development.html#oppaudit', 'Check', ''],
      ['The teacher\'s own blind spot', 'development.html#blindspot', 'For you', '']]],
    [/residents? (is |are |was )?(crying|upset|in tears|not coping|overwhelmed)|residents? wants? to (quit|leave|resign)/i, [
      ['A resident in distress: what to do first', 'safe.html#distress', 'Start here', ''],
      ['Can residents learn without fear with me?', 'safe.html#selfcheck', 'For you', ''],
      ['Who gets which opportunities?', 'safe.html#equity', 'Check', '']]],
    [/residents? (made|makes|did) (a |an )?(mistake|error)|medication error|near miss/i, [
      ['Learning from a clinical error', 'safe.html#errors', 'Start here', ''],
      ['After a serious incident', 'safe.html#after', 'If it was serious', ''],
      ['A case review meeting', 'safe.html#review', 'Later', '']]],
    [/no time to teach|too busy to teach|(crowded|busy|overflowing) opd/i, [
      ['How much time do you have? Teaching in the minutes there are', 'teaching.html#time', 'Start here', ''],
      ['Teaching in a crowded OPD', 'teaching.html#opd', 'In the OPD', ''],
      ['Teaching on the ward and in the OPD', 'teaching.html#ward', 'On the ward', '']]],
    [/seminars? (is |are )?(boring|dull|dead|flat)|(nobody|no one) (asks|speaks|talks|answers)|residents? (do(es)? not|don.?t|never) (speak|talk|ask|answer)|silent (residents?|room|seminars?)|journal club (is )?not working/i, [
      ['Methods that make the room work', 'teaching.html#methods', 'Start here', ''],
      ['Show of phones: every resident answers', 'teaching.html#phones', 'Try', ''],
      ['Watch yourself teach', 'teaching.html#watch', 'For you', '']]],
    [/residents? (are )?(fighting|quarrel\w*|not getting along)|conflict between/i, [
      ['Repairing a working relationship', 'safe.html#repair', 'Start here', ''],
      ['The hidden curriculum', 'safe.html#hidden', 'Why it happens', '']]],
    [/thesis (is |are )?(delayed|late|stuck|behind)|not started (the |his |her |their )?thesis/i, [
      ['Thesis meetings: what to ask at each stage', 'research.html#meeting', 'Start here', ''],
      ['Thesis supervision checklist, stage by stage', 'research.html#stages', 'Check', '']]],
    [/first time (as )?(a )?guide|new guide|new (faculty|teacher|assistant professor)|just joined as/i, [
      ['Your first 100 days as a teacher', 'academy.html#first100', 'Start here', ''],
      ['Pathways: what to learn first as a teacher', 'academy.html#pathways', 'Then', ''],
      ['Research Guides\' Desk', 'research.html', 'For a first thesis', '']]],
    [/plagiari\w*|ai[- ]?(written|generated)|chatgpt|used ai\b|copied (the |his |her |their )?(thesis|assignment|seminar)/i, [
      ['AI in the department: what to agree, and what to ask a resident', 'department.html#ai', 'Start here', ''],
      ['Thesis meetings: what to ask at each stage', 'research.html#meeting', 'For a thesis', '']]],
    [/complaint (against|about) (a |the |my )?resident|resident (is |was )?named in/i, [
      ['A complaint or a legal notice names a resident', 'safe.html#after', 'Start here', ''],
      ['A resident in distress: what to do first', 'safe.html#distress', 'Support', '']]],
    [/burn ?out|exhausted|(faculty|teachers?) (is |are )?(tired|overworked)|too much work/i, [
      ['Who carries what: the workload table', 'department.html#workload', 'Start here', ''],
      ['Duty roster check', 'department.html#duty', 'Residents\' hours', ''],
      ['A resident in distress: what to do first', 'safe.html#distress', 'If you are worried', '']]],
    [/question paper|set(ting)? (a |the )?paper|paper setting/i, [
      ['Blueprint a paper, and check what it covers', 'exams.html#blueprint', 'Start here', ''],
      ['Writing questions', 'exams.html#questions', 'Then', '']]],
    /* pins39 begin */
    [/\b(on|after|from|maternity|medical|sick|long|study) leave\b|return(ing|s)? (from|after) leave|^leave$/i, [
      ['Returning after leave', 'tools.html#f:returnleave', 'Form', '']]],
    [/\b(first|new|my) juniors?\b|senior resident/i, [
      ['Twelve weeks for a senior resident', 'academy.html#senior', 'Start here', ''],
      ['From resident to teacher', 'academy.html#toteacher', 'Then', '']]],
    [/time ?table|teaching schedule|year.?s plan|academic calendar/i, [
      ['A teaching programme for the year, and a roster', 'department.html#programme', 'Start here', '']]],
    [/\b(1|2|3|4|one|two|three|four) ?(am|a\.m\.?)\b|middle of the night/i, [
      ['When a resident calls you', 'supervision.html#calls', 'Start here', ''],
      ['Night-call agreement', 'tools.html#f:callagree', 'Form', '']]]
    /* pins39 end */
  ];
  function pinsFor(q) {
    var fa = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || ''), P = fa ? PINS_FA : PINS_PG, out = [];
    P.forEach(function (p) { if (p[0].test(q)) p[1].forEach(function (e) { if (!out.some(function (x) { return x[1] === e[1]; })) out.push(e); }); });
    return out;
  }
  D.searchPins = pinsFor;
  function runSearch(q, near) {
    var p = pinsFor(q), r = runSearch0(q, near); if (!r.length && !near) { var q43 = String(q).replace(/\bpsychiatr(y|ic|ist|ists)\b/gi, ' ').replace(/\s+/g, ' ').trim(); if (q43 && q43.length < String(q).trim().length) r = runSearch0(q43, near); } if (!p.length) return r;
    var base = function (h) { return String(h).split(':')[0]; };
    return p.concat(r.filter(function (e) { return !p.some(function (x) { return base(x[1]) === base(e[1]); }); })).slice(0, 14);
  }
  function runSearch0(q, near) {
    var words = q.toLowerCase().replace(/[?!.,;:"]/g, ' ').split(/\s+/).filter(Boolean), kept = words.filter(function (w) { return !STOP[w]; });
    var toks = (kept.length ? kept : words).map(alts); if (!toks.length || !INDEX) return [];
    var out = [], need = near && toks.length > 1 ? toks.length - 1 : toks.length;   /* 0.34: asked for the nearest, one word of a sentence may be missing */
    INDEX.forEach(function (e) {
      if (D.heldName && D.heldName(e[1])) return;
      var title = e[0].toLowerCase(), all = ' ' + title + ' ' + (e[3] || '').toLowerCase();
      if (toks.filter(function (al) { return al.some(function (t) { return all.indexOf(t) >= 0; }); }).length < need) return;
      var sc = toks.reduce(function (a, al) { var best = 0; al.forEach(function (t) { var i = title.indexOf(t.trim()); best = Math.max(best, i === 0 ? 4 : i > 0 ? 2 : 0); }); return a + best; }, 0) + (e[2] === 'Tool' ? 1 : 0);
      out.push([sc, e]);
    });
    out.sort(function (a, b) { return b[0] - a[0]; });
    return out.slice(0, 14).map(function (x) { return x[1]; });
  }
  D.runSearch = function (q) { if (!INDEX) buildIndex(window.DWW_DATA); return runSearch(q); };
  D.runSearchNear = function (q) { if (!INDEX) buildIndex(window.DWW_DATA); return runSearch(q, true).slice(0, 6); };
  /* A misspelt word. When a search finds nothing, each word that matches nothing by itself is swapped for the nearest word the toolkit knows, and the search says which word it used. Written for this toolkit; no outside library.
     The rules are strict on purpose, so that a correctly spelt word is left alone: five letters or more; the same first letter; one slip (two in a word of eleven letters or more); the whole word, not the start of one; and never a word on the list below.
     The list holds real words that sit that close to a search word: words from the toolkit's own text, and words from the commonest English words. The second group was picked out with the help of SCOWL (Spell Checker Oriented Word Lists), sizes 10 and 20. Its notice, which stays with this list:
     Copyright 2000-2016 by Kevin Atkinson. Permission to use, copy, modify, distribute and sell these word lists, the associated scripts, the output created from the scripts, and its documentation for any purpose is hereby granted without fee, provided that the above copyright notice appears in all copies and that both that copyright notice and this permission notice appear in supporting documentation. Kevin Atkinson makes no representations about the suitability of this array for any purpose. It is provided "as is" without express or implied warranty. */
  var REAL_WORDS = 'abide abuser addition additions adopted aiims along amuse apple arena assets audio aware baked bashed basis beard bfound biased binding bitter black bland blink bloody blush bones booth bores boring bought bread brien brush built butter cabled cakes calder calmed calmer cardt carrier carter caste castes casts casulty cater cclear ccopy cease ceases celebrating celebration cells chain chaining chains chances chapter charged charges chari charm charmed chars chase chases chatted cheat cheek choir chuck chucked chucking chucks clarification clash clashes clause clauses clean clearc clearq clocks clone closer closet clues cname coarse coast coding coincidence committed competed compilation compliant compression concert conservation consolation contend contest contracts convictions copes coping copyc copyq correlation costa county covert crass crises crisps crops curry curse cwhat dalys dares daring decade decades decode decodes delicious designating devise dined distract dived drags drama dried drifts dripped dropt drown drums dubey dusty eighth eighty eraser eternal evens exclamation experts exploration exploratory faces factory fairy falling falls farmer farther fatness faulty feeds feels fender fever fform filing filmv finger firms fiver flame flapped flood flour folded follows formed formication forth forum foster fraud friction fried froom fully funded garbling generic genre giant giles glowing goody gopal grace grady grave grind groping guess halts handy hanging hangover hates heading heart heating heats helper herring holes homer ideal ideals impatient inane indeed indent injections integration intend intention intersection intersections intervening inverted invested isaac jains joint joints kings lager laser latter layer leaned leaning leans lending lesions lessens libel lifts likes liking lining listed litter livest loading locking locks loner loses loved lover loves loving loyal lunch madrs magic maino maker masses master masters mayor meant median meditation merry messed messes messing metal mined misled moaning mockx modal modes moher monkey morality mouth movie mutter mutters neher nodes noone norman noses noting notwork novice paces packed packing pains paint palace panss papen papez parks parsed parsons party passer paste pasted patil paused peace pearson pills plainer plane planes plant planted planting plants plate plates plots plugs police porters posing postend powder precious prems prevented preventing pride prime prince printer prite prize processor processors professions projected projection promoted promoting prone prosecution prospective quite quota rabid racing ranging ranting raped raping rater raving readh realm reddy refute relaxed relief remove render rending repent replay replied resets resort resorted resorting resorts restriction reword reworded rewording rises rolls roots routing routs ruining ruler rulers safer sales scalp scare scared scares scaring schema scope scream seats sects seeing seeks seeming seems selfw semen sensing sensor serves settling sevenq sexes shade shades shake shakes shaking shall shame shames shaming shaped shaping sharp sharpe sheep sheer shell shirt shoot shopping shops shore shout shown simple sings sites sitting sixes skips skull slave slices smart smell snaps sneaks snris spare spares spell spelt spend spending spent spill spite spout srent stack stair stakes stale stalked stare stared stares staring stark starred starring stars startled startling starved starving stating stays steam steep stick stock stole stopw stored storm strand stranger streak struck stuffing suite swamp swamps sweep sweet swore tacking tacks taken taker takers tales tanks tapes tasting taxes teased telles testes thank thanking theme thick thinks thirsty thorough threat threw tiger tiles tiring trail trailed trailing trails transaction traut tread treaty triad tribal trick tried turned tying unable unavoidable undid unfit unite unsaid unset users vague valve valves verses voter waist wanting wasting whale white whole withheld woken woods worded world worlds worms worse worthy wright writer';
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
  D.searchReady = function () { return loadData().then(function (X) { buildIndex(X); return true; }); };   /* 0.31 */
  function openSearch() {
    D.modal('Search the toolkit', '<input id="sq" type="search" placeholder="What are you trying to do?" autocomplete="off" aria-label="Search"><ul class="sres" id="sres" aria-live="polite"><li class="muted">A task, a topic or a tool. For example: appraisal, roster, mentor, catatonia.</li></ul>');
    var q = document.getElementById('sq'), r = document.getElementById('sres');
    var show = function () {
      var v = q.value.trim(); if (!v) { r.innerHTML = '<li class="muted">A task, a topic or a tool. For example: appraisal, roster, mentor, catatonia.</li>'; return; }
      var hits = D.withLead45 ? D.withLead45(v, runSearch(v)) : runSearch(v), used = '', ft = D.ftFind ? D.ftFind(v) : [];
      if (D.heldName) { hits = hits.filter(function (e) { return !D.heldName(e[1]); }); ft = ft.filter(function (x) { return !D.heldName(x.bare || x.url); }); }
      if (!hits.length && !ft.length) { used = respell(v); hits = used ? runSearch(used) : []; if (!hits.length) used = ''; else if (D.ftFind) ft = D.ftFind(used); }
      r.innerHTML = (hits.length || ft.length) ? (used ? '<li class="muted sfix">No match for <b>' + D.esc(v) + '</b>. Showing <b>' + D.esc(used) + '</b> instead.</li>' : '') + hits.map(function (e) { return '<li><a href="' + e[1] + '"><span>' + D.esc(e[0]) + '</span><small>' + D.esc(e[2]) + '</small></a></li>'; }).join('') + (D.ftList ? D.ftList(ft, hits) : '') : '<li class="muted">Nothing found for <b>' + D.esc(v) + '</b>. Try a shorter word, or begin near one of these.</li><li><a data-near52 href="assessment.html#observe"><span>Give feedback</span></a></li><li><a data-near52 href="teaching.html#time"><span>Teach in the time you have</span></a></li><li><a data-near52 href="teaching.html#build"><span>Plan a session</span></a></li><li><a data-near52 href="research.html"><span>Guide a thesis</span></a></li><li><a data-near52 href="department.html"><span>Organise the department</span></a></li><li class="none52"><button type="button" data-clr52>Clear the search</button> <a data-near52 href="tools.html">All the tools</a></li>';
    };
    q.addEventListener('input', show);
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = r.querySelector('a:not([data-near52])'); if (a) location.href = a.getAttribute('href'); } });
    r.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-clr52]')) { q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); q.focus(); } });   /* 0.52 */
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
    /* 0.49: what follows the colon is kept only when it is the short name of a tool or a template (letters, digits, - and _), never words that were typed.
       It is kept in a saved place too, so that the shelf opens the form or the note that was on the screen and not only its room. */
    var sub49 = h.indexOf(':') >= 0 ? h.slice(h.indexOf(':') + 1) : '', ok49 = /^[A-Za-z0-9_-]{1,40}$/.test(sub49), nm49 = '';
    if (ok49) { try { var on49 = document.querySelector('#ntChips [data-nt="' + sub49 + '"]') || document.querySelector('a.tcard[href="#' + id + ':' + sub49 + '"] b'); nm49 = on49 ? on49.textContent.trim() : ''; } catch (e49) { nm49 = ''; } }
    var h49 = id && /^[\w.\-]{1,60}$/.test(id) && (full || tab || ok49) ? '#' + id + (ok49 ? ':' + sub49 : '') : '';
    return { u: file + h49, t: (room + (tab ? ': ' + tab.textContent.trim() : '') + (nm49 ? ': ' + nm49 : '')).slice(0, 120) };
  }
  var PRIVATE = ['seen.html#hard', 'common.html#after', 'safe.html#distress', 'safe.html#after', 'safe.html#repair', 'commons.html#concern'];   /* 0.31: a visit to a support page is not kept among recent places. 0.33: one list for both editions, used for recent places, the last place, and the marks of what has been read */
  D.privatePlace = function (u) { u = String(u || ''); return PRIVATE.indexOf(u) >= 0 || PRIVATE.indexOf(u.split(':')[0]) >= 0; };
  (function () {   /* what an earlier version kept is taken out */
    var ch = false;
    if (UI.last && D.privatePlace(UI.last.u)) { delete UI.last; ch = true; }
    if (Array.isArray(UI.recent) && UI.recent.some(function (x) { return x && D.privatePlace(x.u); })) { UI.recent = UI.recent.filter(function (x) { return x && !D.privatePlace(x.u); }); ch = true; }
    if (ch) D.store.set('ui', UI);
  })();
  function note() {
    var p = place(true);
    if (D.privatePlace(p.u) || D.privatePlace(place(false).u)) return;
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
    document.getElementById('resumeX').addEventListener('click', function () {
      /* 0.51: "Forget this" forgets the place: off this line, off Recent, and the date it was read is removed. It used to leave the last two. */
      var base51 = String(L.u).split(':')[0];
      delete UI.last; if (Array.isArray(UI.recent)) UI.recent = UI.recent.filter(function (x) { return !x || String(x.u).split(':')[0] !== base51; });
      D.store.set('ui', UI);
      try { var R51 = D.store.get('readh', {}); if (R51 && R51[base51]) { delete R51[base51]; D.store.set('readh', R51); } } catch (e51) {}
      el.hidden = true; var rp51 = document.getElementById('recent'); if (rp51) [].forEach.call(rp51.querySelectorAll('a'), function (a) { if (String(a.getAttribute('href')).split(':')[0] === base51) a.parentNode.removeChild(a); });
      D.toast('Forgotten: off this line, off Recent, and the date you read it is removed. Pins are not touched.');
    });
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
       { label: 'Restore', primary: true, fn: function () {
         try { D.restoreText(text); }
         catch (e) {   /* 0.33: nothing is reported as restored unless every part was kept and read back */
           setTimeout(function () {
             D.modal('Restore stopped', e && e.intact ?
               '<p><b>Restore stopped. Your previous work is still here.</b></p><p>This browser refused to keep one part of the backup, so nothing from the file was kept. Keep the backup file. Free some space in the browser, or use another browser, and restore again.</p>' :
               '<p><b>Restore stopped part of the way.</b></p><p>This browser refused to keep one part of the backup, and what was here before could not all be put back. Keep the backup file, and do not rely on what this device shows until a restore has finished.</p>');
           }, 60);
           return;
         }
         D.toast('Backup restored'); setTimeout(function () { location.reload(); }, 900); } }]);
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
    window.addEventListener('dww:place', function () { favM.textContent = ''; paint(); });   /* 0.50: a tool that changes its template without a new page (a note, a seminar) */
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
        var keep = c.tagName === 'H2' || c.hasAttribute('data-form') || c.hasAttribute('data-stamp') || c.hasAttribute('data-held') || !!c.querySelector('[data-form]') || c.hasAttribute('data-land50') || !!c.querySelector('[data-land50]');   /* 0.50: what is marked as the part for doing now is never hidden with the explanation */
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
      [].forEach.call(document.querySelectorAll('[data-fot]'), function (t) { t.textContent = on ? 'The explanation is hidden on this page. Press again to show it.' : 'Hides the explanation and leaves the form.'; });
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fo]'); if (!b) return;
      var F52 = UI.formpages || {}; F52[file] = F52[file] ? 0 : 1; UI.formpages = F52; D.store.set('ui', UI); setFO(F52[file]);   /* 0.52: for this page alone */
    });
    setFO(!!(UI.formpages || {})[file]);
  }
  /* ================= 0.20 and 0.12: getting around, and five small tools ================= */
  var HTML = document.documentElement;
  var FACED = /faculty/i.test(((document.querySelector('.edition') || {}).textContent) || '');
  var PUB = FACED ? 'https://suhaschandran4.github.io/Department-Without-Walls-Faculty-Edition/' : 'https://suhaschandran4.github.io/Department-without-walls/';
  var HOMEP = file === 'index.html';
  var VER = (D.CFG || {}).version || '';
  var IDS2 = /\b(\d{6,}|uhid|mrn|ip no|op no|cr no|mrd|aadhaar)\b/i;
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
    var words = count(s.innerText) - count((s.querySelector('details.nb51 > summary') || {}).innerText), holders = [].slice.call(s.querySelectorAll('[data-form]'));
    holders.forEach(function (f) { words -= count(f.innerText); });
    var forms = holders.map(function (f) { return (window.DWWF_FORMS || {})[f.getAttribute('data-form')]; }).filter(Boolean);
    var mins = Math.max(1, Math.round(Math.max(0, words) / 180)), tools = [].some.call(s.querySelectorAll('textarea, select, input:not([type]), input[type=text], input[type=number], input[type=date], input[type=search]'), function (x) { return !x.closest('.nb51'); });   /* 0.51: the reader's own notes are not one of the part's tools */
    var t = 'About ' + mins + (mins === 1 ? ' minute' : ' minutes') + ' to read' + (tools ? ', not counting the time to use its tools.' : '.');   /* 0.30: reading time is not the time a tool takes */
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
    var rec = (Array.isArray(UI.recent) ? UI.recent : []).filter(okPlace).filter(function (x) { return !UI.last || String(x.u).split(':')[0] !== String(UI.last.u).split(':')[0]; }).slice(0, 5);   /* 0.51: the place on the line above is left out by name, not by being first: after "Forget this" the first place is another one */
    if (rec.length) {
      var rp = document.createElement('p'); rp.className = 'resume recentp'; rp.id = 'recent';
      rp.innerHTML = '<b>Recent</b>' + rec.map(function (x) { return '<a href="' + D.esc(x.u) + '">' + D.esc(x.t || x.u) + '</a>'; }).join(''); rp.innerHTML += ' <button type="button" class="link" id="recentX">Clear recent places</button>';
      rp.querySelector('#recentX').addEventListener('click', function () {   /* 0.51: one press clears the places and the dates of what was read, and says what it leaves */
        delete UI.last; delete UI.recent; D.store.set('ui', UI); try { D.store.set('readh', {}); } catch (e51) {}
        rp.parentNode.removeChild(rp); if (el) el.hidden = true; D.toast('Recent places and the dates of what you read are cleared. Pins and your work are not touched.');
      });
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
    ip.innerHTML = '<button type="button" class="link" id="instBtn" style="margin-left:0">Install this toolkit on this device</button> <span class="small">This edition then opens like an app, and works without a connection. Each edition is saved on its own, when you open it.</span>';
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
    bar.innerHTML = '<span class="clst"><b>Department Without Walls</b> ' + D.esc(p.t) + '</span>' + ((window.DWW_CONFIG || {}).draft !== false ? '<span class="clsd">Draft for review</span>' : '') + '<span class="clsbtns"><button type="button" id="clsQrT" aria-pressed="true">Hide the QR code</button><button type="button" id="clsExit">Leave classroom view</button></span>';
    document.body.insertBefore(bar, document.body.firstChild);
    var q = document.createElement('div'); q.className = 'clsqr'; q.id = 'clsQr'; q.innerHTML = '<div id="clsQrPic"></div><p>Open this on your phone</p><p class="clsaddr52">' + D.esc((PUB + p.u).replace(/^https?:\/\//, '')) + '</p>';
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

/* ---- EVIDENCE: what the papers say. Shared by both editions. Made by build/mk_evidence.py from the list checked on 14 December 2026, with eight papers added on 31 December 2026; edit that file, not this one. ---- */
(function () {
  'use strict';
  var D = window.DWW || {};
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var G = ["Postgraduate psychiatry training in India", "Teachers of psychiatry in India", "Psychiatry training elsewhere", "Residency training in general", "Developing teachers"];
  /* n, authors, title, journal, year and place, doi, read in full (1) or abstract only (0), group */
  var R = [
    [1, "Singh OP", "Postgraduate psychiatry training in India: National Medical Commission competency-based PG curriculum", "Indian Journal of Psychiatry", "2022;64(4):329-330", "10.4103/indianjpsychiatry.indianjpsychiatry_426_22", 1, 0],
    [2, "Seervi A, et al", "Transforming Psychiatry Residency Training in India: From Expansion to Competency-based Medical Education", "Annals of Indian Psychiatry", "2026", "10.4103/aip.aip_269_25", 0, 0],
    [3, "Kar SK", "Competency-based medical education in India: Barriers in implementation in psychiatry", "Odisha Journal of Psychiatry", "2022;18(2):65-66", "10.4103/ojp.ojp_5_23", 0, 0],
    [4, "Kumar A, et al", "An appraisal of psychotherapy training during psychiatry residency program in India: A national survey", "Indian Journal of Psychiatry", "2024;66(4):373-380", "10.4103/indianjpsychiatry.indianjpsychiatry_24_23", 1, 0],
    [5, "Kumar A, et al", "What We Know, We See and Do: Formative Assessments Practices of Psychiatry: Postgraduate Residency from a General Hospital Psychiatry Unit in India", "Indian Journal of Psychological Medicine", "2024;46(5):466-470", "10.1177/02537176241273711", 0, 0],
    [6, "Nebhinani N, et al", "Feedback Framework in Psychiatry Residency Training: A Cross-sectional Survey Amongst Psychiatry Post-graduate Residents of India", "Indian Journal of Psychological Medicine", "2025", "10.1177/02537176251355121", 1, 0],
    [7, "Chauhan VS, et al", "Identifying entrustable professional activities for postgraduation in psychiatry: What should a psychiatrist be able to do?", "Industrial Psychiatry Journal", "2022;31(1):49-55", "10.4103/ipj.ipj_124_21", 1, 0],
    [8, "Ravishankar M, et al", "Competency-based postgraduate training: Mentoring and monitoring using entrustable professional activities with descriptive rubrics for objectivity: A step beyond Dreyfus", "The National Medical Journal of India", "2023;36(3):176-181", "10.25259/nmji_860_2021", 0, 0],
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
    [23, "Bembade S, et al", "Enhancing Teaching Competence Through a Faculty Development Program: Impact of the Basic Course in Medical Education Technology (BCME) Program in a Tertiary Medical Institution", "Cureus", "2025;17(4):e82972", "10.7759/cureus.82972", 0, 1],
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
    [39, "Aroori P, et al", "Making the Implicit Explicit: Teaching Clinical Reasoning in Psychiatry", "The Clinical Teacher", "2027;24(1):e70575", "10.1111/tct.70575", 0, 2],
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
    [55, "Sumi Y, et al", "Comparative Efficacy of Interventions for Burnout in Physician Residents: A Systematic Review and Network Meta-Analysis of Randomized Controlled Trials", "JMA Journal", "2026;9(4):705-717", "10.31662/jmaj.2026-0032", 0, 3],
    [56, "Price DW, et al", "The Effect of Spaced Repetition on Learning and Knowledge Transfer in a Large Cohort of Practicing Physicians", "Academic Medicine", "2025;100(1):94-102", "10.1097/acm.0000000000005856", 1, 3],
    [57, "Kohan M, et al", "A systematic review of faculty development programs based on the Harden teacher’s role framework model", "BMC Medical Education", "2023;23(1):910", "10.1186/s12909-023-04863-4", 1, 4],
    [58, "Cotta RMM, et al", "The effectiveness of faculty development programs for training university professors in the health area: a systematic review and meta-analysis", "BMC Medical Education", "2024;24(1):768", "10.1186/s12909-024-05735-1", 0, 4],
    [59, "Van Schalkwyk S, et al", "Disentangling faculty development: A scoping review towards a rich description of the concept and its practice", "Medical Teacher", "2025;47(8):1304-1325", "10.1080/0142159x.2024.2429612", 0, 4],
    [60, "Misky GJ, et al", "Faculty Development in Academic Hospital Medicine: a Scoping Review", "Journal of General Internal Medicine", "2023;38(8):1955-1961", "10.1007/s11606-023-08089-4", 0, 4],
    [61, "Kumar A, et al", "Faculty development programmes in medical education in the Eastern Mediterranean Region: a systematic review", "Eastern Mediterranean Health Journal", "2022;28(5):362-380", "10.26719/emhj.22.014", 0, 4],
    [62, "Walsh AL, et al", "Stronger Together: A Longitudinal Follow-Up Study of Psychiatric Educators Participating in an International Faculty Development Program", "MedEdPublish", "2026;16:131", "10.12688/mep.21878.1", 0, 4],
    [63, "Brode EC, et al", "Faculty Development for the People: Workplace-Based Solutions for Busy Clinicians", "The Clinical Teacher", "2025;22(3):e70073", "10.1111/tct.70073", 0, 4],
    [64, "Bunin JL, et al", "Meeting the needs of clinician-educators: An innovative faculty development community of practice", "The Clinical Teacher", "2022;19(5):e13517", "10.1111/tct.13517", 0, 4],
    [65, "Chadha N, et al", "How do we teach generative artificial intelligence to medical educators? Pilot of a faculty development workshop using ChatGPT", "Medical Teacher", "2025;47(1):160-162", "10.1080/0142159x.2024.2341806", 0, 4],
    [66, "Arah OA, et al", "New tools for systematic evaluation of teaching qualities of medical faculty: results of an ongoing multi-center survey", "PLoS ONE", "2011;6(10):e25983", "10.1371/journal.pone.0025983", 1, 4],
    [67, "Walsh DP, et al", "Assessing interrater reliability of a faculty-provided feedback rating instrument", "Journal of Medical Education and Curricular Development", "2022;9:23821205221093205", "10.1177/23821205221093205", 1, 4],
    [68, "VanderStoep A, et al", "Best practices in formative feedback in resident evaluations: a narrative review", "Journal of Surgical Education", "2025;82(3):103417", "10.1016/j.jsurg.2024.103417", 1, 3],
    [69, "Bradley WJ, Becker KD", "Clinical supervision of mental health services: a systematic review of supervision characteristics and practices associated with formative and restorative outcomes", "The Clinical Supervisor", "2021;40(1):88-111", "10.1080/07325223.2021.1904312", 1, 2],
    [70, "Elnasseh A, et al", "Perspectives on competency-based feedback for training non-specialists to deliver psychological interventions: multi-site qualitative study of the EQUIP competency-based approach", "BJPsych Open", "2024;10(4):e125", "10.1192/bjo.2024.37", 1, 2],
    [71, "Deschamps P, et al", "Experiences in child and adolescent psychiatry training: an international qualitative study", "Child and Adolescent Psychiatry and Mental Health", "2025;19(1):42", "10.1186/s13034-025-00871-y", 1, 2],
    [72, "Kawentel LM, et al", "An evaluation of virtual supervision effectiveness within Department of Veterans Affairs (VA) health professionals training programs", "BMC Medical Education", "2025;25(1):1490", "10.1186/s12909-025-08062-1", 1, 3],
    [73, "Mohd Kassim MA, et al", "Online-based and technology-assisted psychiatric education for trainees: scoping review", "JMIR Medical Education", "2025;11:e64773", "10.2196/64773", 0, 2]
  ];
  /* page#tab -> [what the papers say, reference numbers] */
  var N = {
    "seen.html#feedback": ["In a survey of 262 Indian psychiatry residents from 84 institutions, 94.7% said a feedback system is necessary, and most wanted feedback in person, from faculty and senior residents. One short practice session improved the feedback that supervisors gave, and the gain lasted six months. A narrative review of written feedback to residents, by one reviewer and from surgery, found the same qualities named again and again: specific, something you can act on, constructive in tone and given in time.", [6, 50, 49, 29, 30, 68]],
    "common.html#observe": ["Being watched at work is the basis of useful feedback, and a recording lets you watch yourself afterwards.", [29, 30]],
    "common.html#super": ["In a trial that randomised 184 trainees, four guided meetings with a trained coach from another department lowered burnout more than mentoring alone. It was one centre, and the group analysed was small.", [53, 26, 48]],
    "record.html#passport": ["An Indian group has listed 167 entrustable activities for psychiatry and rated just over half of them vital. The list came from one centre and has not been tested in use. Trainees elsewhere say such lists help only when supervisors value them.", [7, 8, 27, 28]],
    "atlas.html#cards": ["In a randomised study of 26,258 family physicians and residents, doctors who met their missed questions again later answered 58% of them correctly, against 43% without the repeats. They also did better on reworded questions.", [56]],
    "atlas.html#mistakes": ["In the same study, the questions brought back first were those answered wrongly with high confidence.", [56]],
    "cases.html#therapy": ["In a national survey, 367 psychiatrists answered about their own training: 73.8% said psychotherapy was in their curriculum, 53.7% that their sessions were supervised, 47.4% that there were regular psychotherapy meetings and 48.2% that a logbook was kept; 95.4% thought their training could have been better. These are separate answers, not a count of programmes. Reviews from other countries find supervision uneven.", [4, 31, 32]],
    "cases.html#play": ["Across 96 studies of simulation for suicide risk assessment, the randomised trials showed better attitudes and self-rated skills, and no gain in factual knowledge. De-escalation is best taught with teaching followed by active practice.", [35, 36, 33, 46]],
    "cases.html#reasoning": ["Among trainees referred for help with clinical reasoning in one programme, the commonest weak point was forming early hypotheses.", [52, 39]],
    "cases.html#phenomenology": ["Residents in one Indian report say psychopathology is under-taught at the bedside, and ask for supervised interviews with real patients in the first year.", [9]],
    "labs.html#talk": ["A review of 96 studies of simulation training in suicide risk assessment pooled 11 randomised trials: attitudes were better straight after training and two to four months on, and self-rated skills at six months; factual knowledge was not. The authors call the evidence limited. Saying the words aloud, as here, is this toolkit's own exercise, not something those trials singled out.", [35, 36]],
    "labs.html#research": ["Indian postgraduates report a need for structured research training and mentorship. One residency teaches research methods through resident-led discussion of papers written by its own teachers.", [11, 38, 37, 22]],
    "academics.html#teach": ["A review of 32 studies found that residents do much of the teaching, often with little preparation, and that longer programmes outlast single workshops. In an Indian survey of 214 psychiatry teachers, nearly half of them senior residents, a third had had any formal training in teaching.", [47, 18, 20]],
    "academics.html#formats": ["One residency teaches research methods through resident-led discussion of papers written by its own teachers. A review of 36 studies of research training for psychiatry residents found 26 that evaluated a programme; 34 of the 36 were rated low in quality and only two had a comparison group, so it could not name one model to copy.", [38, 37, 11]],
    "academics.html#openclinic": ["Teaching shared between centres has Indian precedents: a national online platform for postgraduates, led by early- and mid-career psychiatrists, and a zonal teaching programme held online. Remote supervision is argued to widen the pool of supervisors. A scoping review of 82 studies of online and technology-assisted teaching for psychiatry trainees found videoconference the most used; the studies were small and measured different things.", [12, 16, 40, 73]],
    "common.html#online": ["In one Indian department, three chatbots had higher average marks than 25 first-year residents on two theory papers. Each chatbot's paper was marked once, by four teachers, and no chatbot's lead held after correction for multiple comparisons. On stations made of images, with nobody to interview, the results were mixed. No patient interview was part of the study.", [15, 45, 44]],
    "practice.html#phrases": ["A programme to teach residents the language of their patients has been described from an Indian centre.", [14]],
    "planner.html#nmc": ["Commentaries on the competency-based curriculum warn that a logbook can be filled and signed without the competency behind it, and ask for better training before more seats.", [1, 2, 3, 25]],
    "seen.html#unwritten": ["What nobody tells you has a name, the hidden curriculum: the unwritten norms and role models that shape how a psychiatrist turns out.", [10]],
    "seen.html#hard": ["When training is hard, look at the training as well as at yourself. In a survey of 1,419 residents in Brazil, distress went with long hours, psychological abuse, poor supervision and poor teaching. Among 93 psychiatry residents, burnout went with a poorer view of the place they trained in. These are associations: they do not say why one resident is struggling.", [41, 42]],
    "assessment.html#feedback": ["In a controlled study of 107 supervisors, one short session of practising feedback in a simulated setting raised the quality of their feedback, and the gain was still there at six months. In India, 94.7% of 262 psychiatry residents said a feedback system is necessary. A narrative review, by one reviewer and from surgery, found that useful written feedback is specific, actionable, constructive in tone and timely. A seven-item instrument for rating such comments reached at least moderate agreement after three workshops, with three raters at one hospital.", [50, 6, 49, 29, 30, 68, 67]],
    "assessment.html#methods": ["Programmatic assessment has been studied mostly through what people think of it, not through whether residents become more competent. An OSCE for psychiatry postgraduates has been described from Manipal, and rubrics made entrustment grading more transparent in another Indian report.", [51, 13, 8, 5]],
    "supervision.html#matrix": ["An Indian list of 167 entrustable activities for psychiatry exists, from one centre and not yet tested in use. Trainees elsewhere say such activities help learning only when supervisors value them.", [7, 8, 27, 28]],
    "therapy.html#start": ["Of 367 Indian psychiatrists asked about their own training, 73.8% said psychotherapy was in the curriculum, 53.7% had supervised sessions, 48.2% kept a logbook and 40.6% knew of a departmental guideline. These are separate answers from individuals, not a count of departments. Worldwide, supervision is uneven and limited by the supply and cost of supervisors.", [4, 31, 32]],
    "teaching.html#methods": ["Simulation improves attitudes and self-rated skills more than factual knowledge, and de-escalation is best taught with teaching followed by active practice. The PG Edition has role-play scripts for both, under Case Studio, Play the patient.", [35, 36, 33, 34]],
    "teaching.html#ward": ["Residents in one Indian report say psychopathology is under-taught at the bedside, and ask for supervised interviews with real patients in the first year.", [9, 39]],
    "teaching.html#language": ["A programme to teach residents the language of their patients has been described from an Indian centre.", [14]],
    "mentoring.html#start": ["Most mentorship programmes in residency are judged only by a satisfaction survey taken once. Coaching, which is different from mentoring, now has a randomised trial behind it: see the Coaching tab.", [48, 53, 26]],
    "safe.html#selfcheck": ["Among psychiatry residents, burnout goes with a poorer view of the learning environment; in a large survey, distress went with long hours, psychological abuse and poor supervision. Bullying of psychiatric trainees is reported at worrying levels, in weak studies.", [42, 41, 43]],
    "safe.html#hidden": ["The hidden curriculum shapes professional identity through unwritten norms, the culture of the institution and role models.", [10]],
    "department.html#check": ["Pooled trials of individual interventions for burnout show small effects, and no one intervention is clearly best. The survey evidence points at hours, supervision and teaching, which a department controls.", [54, 55, 41, 42]],
    "department.html#ai": ["In one Indian department, three chatbots had higher average marks than 25 first-year residents on two theory papers, in a comparison its authors call exploratory; on stations made of images, with nobody to interview, results were mixed. After a short workshop at one medical school, interest in using a chatbot for teaching rose from 43% to 65% among the 27 teachers who answered, with worries about accuracy and privacy. Whether they went on to use it was not measured.", [15, 45, 44, 65]],
    "development.html#stalls": ["In one published programme for residents referred for help with clinical reasoning, the commonest weak point was forming early hypotheses.", [52, 39]],
    "academy.html#senior": ["In a survey of 214 Indian psychiatry teachers, 101 of them senior residents, a third had had any formal training in teaching since joining (71 of 214). The paper's abstract gives separate figures for senior residents and faculty that do not add up to its own table, so they are not repeated here. A review of 32 studies found that longer programmes outlast single workshops.", [18, 47, 20]],
    "academy.html#develop": ["In a survey of 214 Indian psychiatry teachers, 135 of the 165 who taught postgraduates (81.8%) felt a need for training in teaching them, and 71 of the 214 (33.2%) had had any formal training in teaching since joining. The IToP scholarship programme was rated 4.83 out of 5 by its 12 respondents, with no comparison group. The basic course of the NMC raised knowledge scores in one report.", [18, 17, 19, 20, 23, 21, 24]],
    "academy.html#nmc": ["Commentaries on the competency-based curriculum warn that a logbook can be filled and signed without the competency behind it. A worldwide overview puts competency-based assessment, structured feedback and mentorship at the centre of psychiatry education.", [1, 2, 3, 25]],
    "learning.html#weeks": ["A review of 119 faculty development programmes found that workshops were the commonest format and that results were mostly reported as learning gains. Reviews recommend programmes that run over time, are hands-on, and come with protected time and mentoring.", [57, 60, 61, 58, 59]],
    "commons.html#circle": ["Communities of practice and workplace-based programmes take faculty development to clinicians who cannot leave the ward for a course.", [64, 63, 62]],
    "exchange.html#network": ["Teaching shared between centres has Indian precedents: a national online platform for postgraduates, led by early- and mid-career psychiatrists, a zonal teaching programme held online, and the IToP forum for teachers of one subject. A scoping review of 82 studies of online and technology-assisted teaching for psychiatry trainees found videoconference the most used, in small studies that measured different things.", [12, 16, 20, 40, 73]],
    "edresearch.html#measure": ["In one regional review, 23 of 54 studies of faculty development stopped at what participants thought of the course, and 4 reached results. Research on the teaching of psychiatry in India has begun to be funded.", [61, 57, 48, 22]],
    "research.html#first": ["Indian postgraduates report a need for structured research training and mentorship. One residency teaches research methods through resident-led discussion of papers written by its own teachers.", [11, 38, 37]],
    "exams.html#osce": ["An OSCE for training and assessing psychiatry postgraduates has been described from Manipal.", [13]],
    "supervision.html#district": ["In a survey at 17 sites of one health system in the United States (181 trainees and 167 supervisors from several professions, 19 of the trainees in psychiatry), trainees who had used some supervision by telephone or video rated their own competence higher in five of six areas than those who had met only in person. The ratings were their own, nobody was assigned to a group, and response rates could not be worked out. Supervisors added that a trainee is harder to judge at a distance, and many still preferred to meet in person. It does not show that supervision at a distance is as good.", [72]],
    "academy.html#feedback": ["In a Dutch survey across 29 training programmes outside surgery, 403 residents completed 3,575 evaluations of 570 teachers on five qualities, among them the learning climate and feedback. Teachers tended to rate themselves higher than their residents did. Between four and seven evaluations from residents gave a reliable picture of one teacher, depending on how reliable it had to be.", [66]],
    "therapy.html#supervisors": ["A systematic review of 22 studies of supervision in mental health services looked at the 11 that tied what supervisors do to how well staff learned or delivered a treatment. In the groups that improved, corrective feedback was present in 64%, discussion of the intervention in 55% and role play in 36%. Thirteen of the 22 studies were correlational and five were randomised trials, so these are mostly associations.", [69]],
    "teaching.html#mdt": ["In interviews and focus groups with 41 trainers, supervisors and trainees at sites in five countries, feedback tied to named competencies and structured role plays was described as personal, aimed at a goal and easier to give and to hear. Most trainees found the words more useful than the scores. These were non-specialists learning psychological interventions. The study reports what people thought, and did not measure what trainees could then do.", [70]],
    "fellows.html#supervise": ["In written accounts from 36 trainees and 54 trainers in child and adolescent psychiatry in 27 countries, both groups stressed a safe and structured framework for training. Almost all the trainees called regular, in-depth supervision essential, and trainers asked for training and a community for supervisors themselves. It was a convenience sample, and not every country with a programme took part.", [71]]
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
      var help = sec.querySelector('#hardOut');   /* 0.33: on the support page, help comes before what the papers say */
      if (help && help.parentNode === sec) sec.insertBefore(d, help.nextSibling); else place(sec, d);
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
      '<p style="max-width:80ch">' + R.length + ' papers on postgraduate psychiatry training and on developing teachers. They stand behind the notes headed <b>What the papers say</b> in the rooms. The first 65, published from 2022 to 2026, were put together on 14 December 2026 from Consensus, PubMed and Crossref, and every DOI was checked that day. Eight more (66 to 73) were added on 31 December 2026 from their full text in PubMed Central, after each DOI was checked at Crossref. Seven were read in full. The eighth, a long review (73), was read in its methods, its overview and its conclusions, and carries the mark. Two of the eight are older, from 2011 and 2021.</p>' +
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
      t: 'Your work stays in this browser unless you copy, export or send it yourself. Say whether the device is your own: on a shared one, nothing is kept after you close the tab. Leave out every detail that could identify a patient.' },
    { sel: ['.foot a[href="about.html#data"]'], h: 'Keep a copy', film: 'backup',
      t: 'Your notes live only in this browser. Save a backup file now and then, and before you change phones. The same file carries your work to another device.' },
    { sel: ['.foot [data-report]'], h: 'Tell us what is wrong',
      t: 'Teachers are still checking the content. If something is wrong or unclear, report it from the foot of any page. Where the toolkit differs from your department, follow your department; the law and binding regulations come first.' }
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
      var fr32 = document.querySelector('.hero .filmrow'); if (fr32) fr32.parentNode.insertBefore(ask, fr32); else lead.parentNode.insertBefore(ask, lead.nextSibling);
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
    var SAYS = ['A resident\u2019s week: When is my thesis due? How do I write a discharge summary? How do I present a long case in twenty minutes?',
      'And a teacher\u2019s: How do I give feedback that changes something? How do I guide a first thesis?',
      'In the child psychiatry OPD: \u201cHe is better,\u201d says his mother. \u201cHe is better,\u201d says his teacher. Who has asked him?',
      'Department Without Walls. Free, for every college: three toolkits for psychiatry training in India, for residents, for teachers, and for child and adolescent psychiatry (CAP).',
      'For residents: My 36 Months, Thesis Navigator, Case Studio and the Practice toolkit. For teachers: Teaching Studio, Assessment Lab, Research Guides\u2019 Desk and Safe Learning.',
      'No login. Each edition works offline once you have opened it. It does not rank you. Most sections have not yet been checked by a teacher, and each one says so.',
      'Free for every psychiatry department: three editions at one address, with a QR code for the start page and the logos of St. John\u2019s Medical College and the Indian Teachers of Psychiatry: an initiative of the Department of Psychiatry, St. John\u2019s Medical College, Bengaluru, and the Indian Teachers of Psychiatry (IToP).'];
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
    var gone = Object.keys(R).filter(function (x) { return D.privatePlace && D.privatePlace(x); });   /* 0.33: no date is kept for a support page */
    gone.forEach(function (x) { delete R[x]; });
    if (el) {
      var k = keyOf(el), h = el.getAttribute('data-h'), old = R[k];
      if (D.privatePlace && D.privatePlace(k)) { if (gone.length) D.store.set(RK, R); dots(R); return; }
      if (old && old[0] && old[0] !== h) note(el, old[1]);
      R[k] = [h, D.iso(D.today())]; D.store.set(RK, R);
    } else if (gone.length) D.store.set(RK, R);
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
    var SKIPS = 'script, style, noscript, template, button, input, select, textarea, label, legend, nav, svg, canvas, [data-stamp], .stamp, .wrapstamp, .favrow, .filmrow, .howrow, .chgnote, .ftnote, .noprint, .sr-only, [aria-hidden="true"]';
    /* Since 0.27 (Faculty 0.19) the page is read block by block, and the block being read is marked on the screen, so that the eye can follow the voice.
       A block is any element that holds text of its own: its own words are read once, and the blocks inside it are read in their turn. */
    var BLOCKS = 'h1, h2, h3, h4, h5, p, li, dt, dd, th, td, blockquote, figcaption, summary, caption, div';
    function own(el) {
      var c = el.cloneNode(true);
      Array.prototype.forEach.call(c.querySelectorAll(SKIPS + ', ' + BLOCKS), function (x) { if (x.parentNode) x.parentNode.removeChild(x); });
      return (c.textContent || '').replace(/\s+/g, ' ').trim();
    }
    function blocks() {
      var root = openTab() || document.querySelector('main') || document.body, out = [];
      Array.prototype.forEach.call(root.querySelectorAll(BLOCKS), function (el) {
        if (el.closest(SKIPS)) return;
        var dd = el.closest('details'); if (dd && !dd.open && !el.closest('summary')) return;   // a closed fold: its summary only
        if (!el.getClientRects().length || el.closest('[hidden]')) return;
        var t = own(el); if (/[a-z0-9]/i.test(t)) out.push({ el: el, t: t });
      });
      return out;
    }
    function textOf() { return blocks().map(function (b) { return b.t; }).join('\n'); }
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
    var lit = null;
    function mark(el) {
      if (lit && lit !== el) lit.classList.remove('lisnow');
      lit = el || null; if (!lit) return;
      lit.classList.add('lisnow');
      var r = lit.getBoundingClientRect();
      if (r.top < 90 || r.bottom > innerHeight - 40) { try { lit.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' }); } catch (e) {} }
    }
    function paint() { btn.textContent = !on ? 'Listen' : paused ? 'Go on reading' : 'Pause'; btn.classList.toggle('on', on && !paused); stopB.hidden = !on; if (!on) mark(null); }
    function say(id) {
      if (id !== run || !on || paused) return;
      cur = q.shift(); if (!cur) { end(); return; }
      mark(cur.el);
      var u = new SpeechSynthesisUtterance(cur.t); u.voice = voice; u.lang = voice.lang; u.rate = 1;
      u.onend = function () { say(id); }; u.onerror = function () { say(id); };
      try { S.speak(u); } catch (e) { end(); }
    }
    function start() {
      q = []; blocks().forEach(function (b) { pieces(b.t).forEach(function (t) { q.push({ el: b.el, t: t }); }); });
      if (!q.length || !voice) return; on = true; paused = false; run++; try { S.cancel(); } catch (e) {} paint(); say(run);
    }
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
    D.listen = { start: start, end: end, pieces: pieces, text: textOf, blocks: blocks, state: function () { return { on: on, paused: paused, left: q.length, voice: voice && voice.name, at: lit ? lit.tagName.toLowerCase() : '' }; } };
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
    var now = D.fmt(D.today()), foot = '<p class="pcfoot">Department Without Walls, ' + (FA ? 'Faculty' : 'PG') + ' version ' + esc(VER) + ', printed ' + esc(now) + '. Not yet checked by a teacher: follow your hospital\u2019s policy.</p>';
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
  var HOWON = {"backup": 16, "form": 22};
  var HOW = {
    dates: { label: 'Watch how to set your dates', title: 'Set your dates in My 36 Months', src: 'howdates.mp4', poster: 'howdates.jpg', says: [
      'My 36 Months opens with an invented example plan. Press Make it mine to put in your own details.',
      'Enter the date you joined residency. The film uses 1 August 2026.',
      'Choose your course: MD Psychiatry or DNB Psychiatry.',
      'Add the synopsis, thesis and examination dates your department office gives you, where they differ from the usual ones.',
      'Press Save my details. The plan for your whole course appears, with every deadline and the posting for each month. It is kept only in this browser.'] },
    genogram: { label: 'Watch how to draw a genogram', title: 'Draw a genogram in Case Studio', src: 'howgeno.mp4', poster: 'howgeno.jpg', says: [
      'Open Case Studio and choose Genogram: three generations on one page.',
      'Start from the made-up example, or from a blank page.',
      'Each person is a row, by role only: never a name and never initials. Tick Illness and say which, in a few words. The film adds depression for the mother.',
      'The drawing follows the rows. Save it as a picture for the case you present.',
      'No teacher has checked it yet: where your department draws a symbol differently, follow your department.'] },
    backup: { label: 'Watch how to keep a backup', title: 'Keep a backup of your work', src: 'howbackup.mp4', poster: 'howbackup.jpg', says: [
      'Your work is kept only in this browser, on this device.',
      'At the foot of any page, tap Back up your data, then Save a backup file. The file goes to your downloads.',
      'Keep the file where only you can open it. Never send it to a group.',
      'On a new phone or laptop, open the same place and choose the file under Restore from a backup file.',
      'Save a new backup once a month, and before you change phones.'] },
    form: { label: 'Watch how to fill the two-minute card', title: 'Give feedback with the two-minute card', src: 'howform.mp4', poster: 'howform.jpg', says: [
      'On the home page, start from what you need to do: I need to give feedback on what I just saw.',
      'In the two-minute card, say what you watched and how you saw it. If you did not see enough, there is a choice for that, and the card then asks for no strength and no fault.',
      'Write one thing done well and one other way to do it, each from what you saw.',
      'Write a next step, and say who decided it: a suggestion is not an agreement until the resident has answered.',
      'Choose when you will look again only if you have arranged it.',
      'Press Copy to send, and paste it into a message to the resident. Nothing typed here is saved, and the card asks for no patient or resident names.'] }
  };
  var how = (D.film && D.film.how) || {};
  Object.keys(HOW).forEach(function (k) { if (HOWON[k]) { how[k] = HOW[k]; how[k].secs = HOWON[k]; } });
  if (D.film) D.film.how = how;
  var mh = /[?&]how=([a-z]+)/.exec(location.search);
  if (mh && how[mh[1]] && D.film) later(function () { var x = how[mh[1]]; D.film.open(x.src, { title: x.title, says: x.says, poster: x.poster, how: 1 }); });
})();
/* ---- MORE27: added in PG 0.27 and Faculty 0.19. Keeping work safe; presenter taps; Show of phones; teachers' pocket cards; the two-minute card between the editions;
   a floating clock for chairing; the department link. Home-made; nothing is loaded from another website, and nothing leaves the device unless the reader sends it. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var CFG = D.CFG || {}, file = (location.pathname.split('/').pop() || 'index.html') || 'index.html', VER = CFG.version || '';
  var edEl = document.querySelector('.top .edition'), FA = !!(edEl && /faculty/i.test(edEl.textContent)), PRE = FA ? 'dwwf.' : 'dww.';
  /* the two editions' addresses: the Faculty Edition knows the PG one from config.js (pg); the PG Edition knows the Faculty one from here */
  var PG_URL = FA ? (CFG.pg || 'https://suhaschandran4.github.io/Department-without-walls/') : location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  var FA_URL = FA ? location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '') : 'https://suhaschandran4.github.io/Department-Without-Walls-Faculty-Edition/';
  function esc(s) { return D.esc ? D.esc(s) : String(s); }
  function still() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function own() { try { return !!(D.store && D.device && D.device() === 'own'); } catch (e) { return false; } }
  function later(fn) { if (document.readyState === 'complete') setTimeout(fn, 0); else window.addEventListener('load', function () { setTimeout(fn, 0); }); }
  function $(id) { return document.getElementById(id); }
  function toast(t) { if (D.toast) D.toast(t); }
  function copy(t) { if (D.copy) D.copy(t); }
  function bar(id, cls, html) {   // a line across the top of the page, under the toolkit's own bars
    if ($(id)) return $(id);
    var b = document.createElement('div'); b.id = id; b.className = cls; b.innerHTML = '<div class="wrap">' + html + '</div>';
    var at = document.querySelector('.draftbar') || document.querySelector('.initbar');
    if (at && at.parentNode) at.parentNode.insertBefore(b, at.nextSibling); else document.body.insertBefore(b, document.body.firstChild);
    return b;
  }

  /* ================= 1. Keeping work safe =================
     a. A save that fails (the browser is full, or will not keep anything) is said at once, with the way out: before 0.27 it failed without a word.
     b. On the reader's own device, the browser is asked to keep the site's data when space runs short (Chrome, Edge and Safari decide for themselves without asking;
        Firefox asks the reader, so there only when the reader presses the button on the About page).
     c. The About page says how much room the saved work takes, and offers to send the backup file through the phone's share sheet.
     d. Inside Instagram, Facebook or LinkedIn, whose built-in browsers keep their own storage, the page says so: work saved there can vanish with the app. */
  if (D.store && D.store.set && !D.store.guarded) {
    var set0 = D.store.set, told = false;
    D.store.set = function () {
      var ok = set0.apply(D.store, arguments);
      if (ok === false && !told && D.store.ok && D.store.ok()) { told = true; setTimeout(saveFailed, 0); }
      return ok;
    };
    D.store.guarded = true;
  }
  function saveFailed() {
    var b = bar('saveFail', 'savefail', '<b>Your last change was not saved.</b> This browser has no room left for the site, or will not let it keep anything. Save a backup file now, then delete entries you no longer need. ' +
      '<span class="sfrow"><button type="button" class="small primary" id="sfSave">Save a backup file</button> <a href="about.html#data">What to do</a> <button type="button" class="small" id="sfX">Close</button></span>');
    b.setAttribute('role', 'alert');
    $('sfSave').addEventListener('click', function () { if (D.saveBackup) D.saveBackup(); });
    $('sfX').addEventListener('click', function () { b.parentNode.removeChild(b); });
  }
  D.saveFailed = saveFailed;
  function kept() { var S = navigator.storage; return S && S.persisted ? S.persisted().then(function (x) { return !!x; }, function () { return null; }) : Promise.resolve(null); }
  function keep() { var S = navigator.storage; return S && S.persist ? S.persist().then(function (x) { return !!x; }, function () { return null; }) : Promise.resolve(null); }
  later(function () {
    if (!own() || /Firefox\//.test(navigator.userAgent || '')) return;
    try { if (sessionStorage.getItem(PRE + 'kept')) return; sessionStorage.setItem(PRE + 'kept', '1'); } catch (e) {}
    kept().then(function (k) { if (k === false) keep(); });
  });
  function used(mine) {
    var n = 0;
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (mine ? k.indexOf(PRE) === 0 : k.indexOf(PRE) !== 0) n += (k.length + (localStorage.getItem(k) || '').length) * 2; } } catch (e) {}
    return n;
  }
  function size(n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; }
  var ss = $('storeState');
  if (ss && D.store && D.store.ok && D.store.ok() && own()) later(function () {
    var p = document.createElement('p'); p.className = 'small muted'; p.id = 'storeMore';
    ss.parentNode.insertBefore(p, ss.nextSibling);
    function paint(k) {
      var mine = used(true), other = used(false);
      p.innerHTML = 'Your saved work takes about ' + size(mine) + ' of the 5 MB or so that this browser keeps for the site' + (other > 2048 ? '; other pages at the same web address use another ' + size(other) : '') + '. ' +
        (k === true ? 'This browser has agreed to keep it even when the device runs short of space.' :
         k === false ? 'This browser may clear it when the device runs short of space, so keep a backup. <button type="button" class="link" id="keepAsk">Ask this browser to keep it</button>' : '');
      var b = $('keepAsk'); if (b) b.addEventListener('click', function () { keep().then(function (r) { paint(r); if (r === false) toast('The browser said no. Keep a backup file.'); }); });
    }
    kept().then(paint);
  });
  var bCopy = $('bCopy');
  if (bCopy && navigator.share && navigator.canShare && window.File) {
    var probe = null; try { probe = new File(['{}'], 'probe.json', { type: 'application/json' }); } catch (e) {}
    var can = false; try { can = !!(probe && navigator.canShare({ files: [probe] })); } catch (e) {}
    if (can) {
      var bs = document.createElement('button'); bs.type = 'button'; bs.id = 'bShare'; bs.textContent = 'Send the backup to yourself';
      bs.title = 'Opens the share sheet: choose Drive, Files or your own email';
      bCopy.parentNode.insertBefore(bs, bCopy.nextSibling);
      bs.addEventListener('click', function () {
        var f = new File([D.backupText()], (FA ? 'Department Without Walls Faculty Edition backup ' : 'Department Without Walls backup ') + D.iso(D.today()) + '.json', { type: 'application/json' });
        navigator.share({ files: [f], title: 'Department Without Walls backup' }).then(function () { if (D.markBackup) D.markBackup(); toast('Sent. Keep it where only you can open it.'); }, function () {});
      });
    }
  }
  (function () {
    var ua = navigator.userAgent || '';
    if (!/\b(FBAN|FBAV|FB_IAB|FBIOS|Instagram|LinkedInApp|Snapchat|MicroMessenger)\b|Line\/|; wv\)/.test(ua)) return;
    try { if (sessionStorage.getItem(PRE + 'iab')) return; } catch (e) {}
    var b = bar('iabar', 'iabar', '<b>You are reading this inside another app\u2019s browser.</b> Work you save here stays inside that app and can disappear. To keep it, open this page in Chrome or Safari: in the app\u2019s menu, choose Open in browser. ' +
      '<button type="button" class="small" id="iaCopy">Copy the link</button> <button type="button" class="small" id="iaX">Close</button>');
    b.setAttribute('role', 'note');
    $('iaCopy').addEventListener('click', function () { copy(location.href); });
    $('iaX').addEventListener('click', function () { try { sessionStorage.setItem(PRE + 'iab', '1'); } catch (e) {} b.parentNode.removeChild(b); });
  })();

  /* ================= 2. Showing taps to an audience =================
     For a screen share or a projector: ?present=1 on any page draws a ring where the presenter clicks or taps, and a soft spot under the mouse pointer, until ?present=0 or Stop. */
  (function () {
    var K = PRE + 'present', m = /[?&]present=([01])\b/.exec(location.search), on = false;
    try { if (m) { if (m[1] === '1') sessionStorage.setItem(K, '1'); else sessionStorage.removeItem(K); } on = sessionStorage.getItem(K) === '1'; } catch (e) {}
    if (!on) return;
    var halo = document.createElement('div'); halo.className = 'tphalo'; halo.setAttribute('aria-hidden', 'true');
    var chip = document.createElement('button'); chip.type = 'button'; chip.className = 'tpchip'; chip.textContent = 'Showing your taps to the audience. Stop';
    function mv(e) { if (e.pointerType === 'mouse') { halo.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; halo.classList.add('on'); } }
    function dn(e) {
      if (e.target === chip) return;
      var r = document.createElement('span'); r.className = 'tpring'; r.setAttribute('aria-hidden', 'true'); r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
      document.body.appendChild(r); setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 800);
    }
    function go() { document.body.appendChild(halo); document.body.appendChild(chip); document.addEventListener('pointermove', mv, { passive: true }); document.addEventListener('pointerdown', dn, true); document.documentElement.classList.add('presenting'); }
    chip.addEventListener('click', function () {
      try { sessionStorage.removeItem(K); } catch (e) {}
      document.removeEventListener('pointermove', mv); document.removeEventListener('pointerdown', dn, true);
      [halo, chip].forEach(function (x) { if (x.parentNode) x.parentNode.removeChild(x); }); document.documentElement.classList.remove('presenting');
    });
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
    D.presenting = true;
  })();

  /* ================= 3. Show of phones: a poll with no server =================
     The resident's side (PG, With your teachers): choose an answer and the screen fills with one large letter, its colour and its shape, to hold up.
     The teacher's side (Faculty, Teaching Studio): the question on the projector, a QR code to the resident's side, thinking time, counts and the answer. */
  var SP = { A: ['#1f5fbf', 'circle'], B: ['#b45309', 'triangle'], C: ['#15803d', 'square'], D: ['#7e22ce', 'diamond'], E: ['#be123c', 'star'], Yes: ['#15803d', 'tick'], No: ['#be123c', 'cross'], 'Not sure': ['#52525b', 'dash'] };
  function shape(k, px) {
    var s = px || 40, w = 'width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true" focusable="false"', f = 'fill="currentColor"';
    var d = { circle: '<circle cx="20" cy="20" r="16" ' + f + '/>', triangle: '<path d="M20 4 37 35H3z" ' + f + '/>', square: '<rect x="5" y="5" width="30" height="30" ' + f + '/>',
      diamond: '<path d="M20 2 38 20 20 38 2 20z" ' + f + '/>', star: '<path d="M20 2l5.3 11.6 12.7 1.4-9.5 8.6 2.7 12.4L20 29.6 8.8 36l2.7-12.4L2 15l12.7-1.4z" ' + f + '/>',
      tick: '<path d="M6 21l9 9 19-20" fill="none" stroke="currentColor" stroke-width="6"/>', cross: '<path d="M8 8l24 24M32 8 8 32" fill="none" stroke="currentColor" stroke-width="6"/>', dash: '<path d="M6 20h28" stroke="currentColor" stroke-width="6"/>' }[(SP[k] || [])[1]] || '';
    return '<svg ' + w + '>' + d + '</svg>';
  }
  D.spShape = shape;
  var spWake = null;
  function spLeave(to) {   // leave full screen, then put the focus back where it was: leaving full screen drops the focus to the page
    function put() { if (to && document.contains(to)) try { to.focus(); } catch (e) {} }
    try { if (document.fullscreenElement && document.exitFullscreen) { document.exitFullscreen().then(put, put); return; } } catch (e) {}
    put();
  }
  function spLock(on) { try { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { spWake = w; }, function () {}); else if (!on && spWake) { spWake.release(); spWake = null; } } catch (e) {} }
  var spRoot = $('spGrid');
  if (spRoot) {
    spRoot.innerHTML = ['A', 'B', 'C', 'D', 'E'].map(function (k) { return '<button type="button" class="spbtn" data-sp="' + k + '" style="--sp:' + SP[k][0] + '">' + shape(k, 34) + '<b>' + k + '</b></button>'; }).join('') +
      ['Yes', 'No', 'Not sure'].map(function (k) { return '<button type="button" class="spbtn sw" data-sp="' + k + '" style="--sp:' + SP[k][0] + '">' + shape(k, 26) + '<b>' + k + '</b></button>'; }).join('');
    var card = null, back = null;
    function hide() {
      if (!card || card.hidden) return; card.hidden = true; document.documentElement.classList.remove('spon'); spLock(false);
      var to = back; back = null; spLeave(to);
    }
    function showCard(k, from) {
      if (!card) {
        card = document.createElement('div'); card.id = 'spCard'; card.className = 'spcard'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', 'Your answer, to hold up');
        document.body.appendChild(card);
        card.addEventListener('click', hide);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && card && !card.hidden) hide(); });
      }
      back = from || null;
      card.style.setProperty('--sp', SP[k][0]);
      card.innerHTML = '<div class="spbig">' + shape(k, 120) + '<span' + (k.length > 1 ? ' class="w"' : '') + '>' + esc(k) + '</span></div><button type="button" class="spback">Tap anywhere to change your answer</button>';
      card.hidden = false; document.documentElement.classList.add('spon'); spLock(true);
      try { if (card.requestFullscreen && !document.fullscreenElement) card.requestFullscreen().catch(function () {}); } catch (e) {}
      card.querySelector('.spback').focus();
    }
    spRoot.addEventListener('click', function (e) { var b = e.target.closest('[data-sp]'); if (b) showCard(b.getAttribute('data-sp'), b); });
    D.spShow = showCard;
  }
  var spForm = $('spForm');
  if (spForm) {
    var spLet = ['A', 'B', 'C', 'D', 'E'], spRight = '', spCounts = {}, spTimer = 0, spShowEl = null;
    function spData() { return { q: $('spQ').value.trim(), o: spLet.map(function (k) { return [k, ($('sp' + k) || {}).value ? $('sp' + k).value.trim() : '']; }).filter(function (x) { return x[1]; }), r: $('spRight').value, s: +$('spSecs').value || 0 }; }
    $('spEx').addEventListener('click', function () {
      $('spQ').value = 'A resident freezes when the examiner asks a question in the viva. What helps most in the next ten seconds? (A made-up example)';
      var ex = ['Repeat the question in your own words', 'Answer anything, quickly', 'Ask for the next question', 'Say "I do not know" and stop'];
      spLet.forEach(function (k, i) { if ($('sp' + k)) $('sp' + k).value = ex[i] || ''; }); $('spRight').value = 'A'; $('spMsg').textContent = 'A made-up example. Change it, or write your own.';
    });
    $('spClear').addEventListener('click', function () { ['spQ'].concat(spLet.map(function (k) { return 'sp' + k; })).forEach(function (id) { if ($(id)) $(id).value = ''; }); $('spRight').value = ''; $('spMsg').textContent = 'No patient details. Nothing typed here is saved or sent.'; $('spQ').focus(); });
    function spClose() {
      if (!spShowEl || spShowEl.hidden) return; clearInterval(spTimer); spShowEl.hidden = true; document.documentElement.classList.remove('spon'); spLock(false);
      spLeave(spForm.querySelector('button[type=submit]'));
    }
    function spPaint(x) {
      var total = 0; x.o.forEach(function (o) { total += spCounts[o[0]] || 0; });
      spShowEl.querySelector('.spopts').innerHTML = x.o.map(function (o) {
        var n = spCounts[o[0]] || 0, pct = total ? Math.round(100 * n / total) : 0, right = spRight && spRight === o[0];
        return '<li class="' + (right ? 'right' : spRight ? 'dim' : '') + '" style="--sp:' + SP[o[0]][0] + '"><span class="spbadge">' + shape(o[0], 30) + '<b>' + o[0] + '</b></span><span class="sptext">' + esc(o[1]) + '</span>' +
          '<span class="spcount"><button type="button" class="small" data-spn="' + o[0] + '" aria-label="Add one to ' + o[0] + '">+</button><b>' + n + '</b><span class="sptrack" aria-hidden="true"><span class="spbarv" style="width:' + pct + '%"></span></span></span></li>';
      }).join('');
      spShowEl.querySelector('#spReveal').textContent = spRight ? 'Hide the answer' : 'Show the answer';
    }
    spForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var x = spData();
      if (!x.q || x.o.length < 2) { $('spMsg').textContent = 'Write the question and at least two answers.'; (x.q ? $('spA') : $('spQ')).focus(); return; }
      if (D.idCheck && D.idCheck([x.q].concat(x.o.map(function (o) { return o[1]; })).join(' '))) { $('spMsg').textContent = 'That looks like a hospital number or ID. Take it out: no patient identifiers.'; return; }
      spCounts = {}; spRight = '';
      if (!spShowEl) {
        spShowEl = document.createElement('div'); spShowEl.id = 'spShow'; spShowEl.className = 'spshow'; spShowEl.setAttribute('role', 'dialog'); spShowEl.setAttribute('aria-modal', 'true'); spShowEl.setAttribute('aria-labelledby', 'spShowQ');
        document.body.appendChild(spShowEl);
        spShowEl.addEventListener('click', function (ev) {
          var n = ev.target.closest('[data-spn]'); if (n) { var k = n.getAttribute('data-spn'); spCounts[k] = (spCounts[k] || 0) + 1; spPaint(spData()); return; }
          if (ev.target.closest('#spReveal')) { var d = spData(); spRight = spRight ? '' : (d.r || ''); if (!d.r) toast('No best answer was chosen: say it aloud, or choose it in the form.'); spPaint(d); return; }
          if (ev.target.closest('#spZero')) { spCounts = {}; spPaint(spData()); return; }
          if (ev.target.closest('#spDone')) spClose();
        });
        document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && spShowEl && !spShowEl.hidden) spClose(); });
      }
      spShowEl.innerHTML = '<div class="spwrap"><div class="sphead"><h2 id="spShowQ">' + esc(x.q) + '</h2><div class="spqr"><div id="spQr"></div><small>Answer on your phone</small></div></div>' +
        '<ol class="spopts"></ol><div class="spfoot"><span class="sptime" id="spTime" aria-live="off"></span>' +
        '<button type="button" id="spReveal" class="primary">Show the answer</button><button type="button" id="spZero">Clear the counts</button><button type="button" id="spDone">Close</button></div></div>';
      spPaint(x);
      try { var c = window.qrcode(0, 'M'); c.addData(PG_URL + 'common.html#phones'); c.make(); $('spQr').innerHTML = c.createSvgTag({ cellSize: 4, margin: 1, scalable: true }); } catch (er) { $('spQr').textContent = PG_URL + 'common.html#phones'; }
      spShowEl.hidden = false; document.documentElement.classList.add('spon'); spLock(true);
      try { if (spShowEl.requestFullscreen && !document.fullscreenElement) spShowEl.requestFullscreen().catch(function () {}); } catch (er) {}
      clearInterval(spTimer);
      var left = x.s, tEl = $('spTime');
      function tick() { if (!left) { tEl.textContent = x.s ? 'Phones up' : ''; tEl.classList.toggle('up', !!x.s); clearInterval(spTimer); return; } tEl.textContent = 'Thinking time: ' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); tEl.classList.remove('up'); left--; }
      tick(); if (x.s) spTimer = setInterval(tick, 1000);
      $('spReveal').focus();
    });
    if (!window.qrcode) { var qs = document.createElement('script'); qs.src = 'qr.js?v=' + encodeURIComponent(VER); document.head.appendChild(qs); }
  }

  /* ================= 4. Pocket cards, any set: build them from pages of this site, fit each to its card, print eight to an A4 sheet =================
     The PG Edition's on-call cards (MORE26) stay as they were; the Faculty Edition's teachers' cards use this. Pages other than this one are read from the site (or the offline copy). */
  function cleanPart(nodes) {
    var box = document.createElement('div');
    nodes.forEach(function (n) { box.appendChild(n.cloneNode(true)); });
    Array.prototype.forEach.call(box.querySelectorAll('button, form, input, select, textarea, script, style, .noprint, .row, [data-stamp], .howrow, details:not([open]) > :not(summary)'), function (x) { x.parentNode.removeChild(x); });
    Array.prototype.forEach.call(box.querySelectorAll('[id]'), function (x) { x.removeAttribute('id'); });
    Array.prototype.forEach.call(box.querySelectorAll('[hidden]'), function (x) { x.parentNode.removeChild(x); });
    return box.innerHTML;
  }
  function partAfter(doc, sid, head) {   // the elements after the heading that starts with `head`, up to the next heading of the same or a higher level
    var sec = doc.getElementById(sid); if (!sec) return null;
    var hs = sec.querySelectorAll('h2, h3, h4'), h = null;
    var want = String(head).replace(/[\u2018\u2019]/g, "'");
    for (var i = 0; i < hs.length; i++) if (hs[i].textContent.replace(/\s+/g, ' ').replace(/[\u2018\u2019]/g, "'").trim().indexOf(want) === 0) { h = hs[i]; break; }
    if (!h) return null;
    var lvl = +h.tagName.slice(1), out = [], n = h.nextElementSibling;
    while (n && !(/^H[1-4]$/.test(n.tagName) && +n.tagName.slice(1) <= lvl) && !n.hasAttribute('data-stamp')) { out.push(n); n = n.nextElementSibling; }
    return out;
  }
  function formLabels(doc, sid, field) {
    var f = doc.getElementById(field), form = f && (f.closest('form') || f.closest('.panel')); if (!form) return null;
    var items = [];
    Array.prototype.forEach.call(form.querySelectorAll('label'), function (l) { var c = l.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('.hint'), function (x) { x.parentNode.removeChild(x); }); var t = c.textContent.replace(/\s+/g, ' ').trim(); if (t) items.push('<li>' + esc(t) + '</li>'); });
    return items.length ? '<ol>' + items.join('') + '</ol>' : null;
  }
  function formCard(spec) {   // a card from one of the Faculty Edition's forms: its tick lists (all, or those named after a colon), or else its questions
    var bits = String(spec).split(':'), only = bits[1] ? bits[1].split(',') : null;
    var F = window.DWWF_FORMS || {}, x = F[bits[0]]; if (!x || !x.fields) return null;
    var ticks = x.fields.filter(function (f) { return f.t === 'check' && f.o && f.o.length && (!only || only.indexOf(f.k) >= 0); });
    if (ticks.length) return ticks.map(function (f) { return '<h4>' + esc(f.l) + '</h4><ul class="pcticks">' + f.o.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>'; }).join('');
    return '<ol>' + x.fields.map(function (f) { return '<li>' + esc(f.l) + '</li>'; }).join('') + '</ol>';
  }
  function pages(list) {
    var want = {}; list.forEach(function (d) { if (d[0] !== file && d[2].charAt(0) !== '#') want[d[0]] = 1; });
    var docs = {}; docs[file] = document;
    return Promise.all(Object.keys(want).map(function (p) {
      return fetch(p).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { docs[p] = t ? new DOMParser().parseFromString(t, 'text/html') : null; }, function () { docs[p] = null; });
    })).then(function () { return docs; });
  }
  function fitCards(box) {   // shrink the type of a card that would overflow, down to 6.4 pt, and say which still do not fit
    var probe = document.createElement('div'); probe.className = 'pcprobe'; document.body.appendChild(probe); var bad = [];
    Array.prototype.forEach.call(box.querySelectorAll('.pcard'), function (c) {
      var k = c.cloneNode(true); probe.innerHTML = ''; probe.appendChild(k);
      var pt = 7.7; k.style.fontSize = pt + 'pt';
      while (k.scrollHeight > k.clientHeight + 1 && pt > 6.45) { pt -= 0.3; k.style.fontSize = pt.toFixed(1) + 'pt'; }
      c.style.fontSize = k.style.fontSize;
      if (k.scrollHeight > k.clientHeight + 1) bad.push((c.querySelector('h3') || {}).textContent || '?');
    });
    document.body.removeChild(probe);
    return bad;
  }
  D.pocketCards = function (defs, opt) {
    opt = opt || {};
    return pages(defs).then(function (docs) {
      var now = D.fmt(D.today()), foot = '<p class="pcfoot">Department Without Walls, ' + (FA ? 'Faculty' : 'PG') + ' version ' + esc(VER) + ', printed ' + esc(now) + '. Not yet checked by a teacher: follow your institution\u2019s rules.</p>', cards = [], miss = [];
      defs.forEach(function (d) {
        var doc = docs[d[0]], html = null;
        if (d[2].charAt(0) === '#') html = formCard(d[2].slice(1));
        else if (doc) html = d[2].charAt(0) === '@' ? formLabels(doc, d[1], d[2].slice(1)) : (function () { var p = partAfter(doc, d[1], d[2]); return p && p.length ? cleanPart(p) : null; })();
        if (html) cards.push('<div class="pcard"><h3>' + esc(d[3]) + '</h3>' + html + foot + '</div>'); else miss.push(d[3]);
      });
      if (opt.qr) cards.push('<div class="pcard pcqr"><h3>' + esc(opt.qr[1]) + '</h3><div id="pcQr" aria-hidden="true"></div><p>' + esc(opt.qr[2]).replace('{date}', esc(now)) + '</p>' + foot + '</div>');
      if (opt.about) cards.push('<div class="pcard"><h3>About these cards</h3>' + opt.about.map(function (p) { return '<p>' + esc(p).replace('{date}', esc(now)) + '</p>'; }).join('') + foot + '</div>');
      var old = $('pcards'); if (old) old.parentNode.removeChild(old);
      var box = document.createElement('div'); box.id = 'pcards'; box.innerHTML = cards.slice(0, 8).join(''); document.body.appendChild(box);
      var cardFonts = (document.fonts && document.fonts.load) ? Promise.all(['400 10px Barlow', '700 10px Barlow', '700 14px "Barlow Condensed"'].map(function (f) { return document.fonts.load(f).catch(function () {}); })) : Promise.resolve();   /* 0.30 */
      return cardFonts.then(function () { var bad = fitCards(box);
      return new Promise(function (res) {
        function qr() { try { var c = window.qrcode(0, 'M'); c.addData(opt.qr[0]); c.make(); $('pcQr').innerHTML = c.createSvgTag({ cellSize: 3, margin: 1, scalable: true }); } catch (e) {} res({ n: box.children.length, missing: miss, tight: bad }); }
        if (!opt.qr) res({ n: box.children.length, missing: miss, tight: bad });
        else if (window.qrcode) qr(); else { var sc = document.createElement('script'); sc.src = 'qr.js?v=' + encodeURIComponent(VER); sc.onload = qr; sc.onerror = function () { res({ n: box.children.length, missing: miss, tight: bad }); }; document.head.appendChild(sc); }
      }).then(function (r) {
        var H = document.documentElement, done = false;
        function clean() { if (done) return; done = true; H.classList.remove('pcprint'); if (box.parentNode) box.parentNode.removeChild(box); window.removeEventListener('afterprint', clean); }
        H.classList.add('pcprint'); window.addEventListener('afterprint', clean);
        try { window.print(); } catch (e) {}
        setTimeout(function () { if (!(window.matchMedia && matchMedia('print').matches)) clean(); }, 1500);
        return r;
      }); });
    });
  };
  var tpc = $('tpcBtn');
  if (tpc) tpc.addEventListener('click', function () {
    tpc.disabled = true;
    D.pocketCards([
      ['teaching.html', 'chair', 'A chair\u2019s card', 'Chairing a session'],
      ['teaching.html', 'chair', 'When a session is going badly', 'When a session goes badly'],
      ['assessment.html', 'feedback', 'A frame that usually works', 'Feedback that helps'],
      ['assessment.html', 'observe', '@omGood', 'The two-minute card'],
      ['exams.html', 'examiner', '#examprep:Before', 'Examining: before the day'],
      ['exams.html', 'examiner', '#examprep:During,After', 'Examining: on the day and after'],
      ['teaching.html', 'opd', 'During: a little, often', 'Teaching in a crowded OPD']
    ], { qr: [FA_URL + 'teaching.html#chair', 'The full pages', 'Each card in full, with its sources: Teaching Studio, Assessment Lab and Examiner\u2019s Room. Printed from the pages as they stood on {date}; no reviewer has checked them yet. Where your university\u2019s regulations or your department\u2019s policy say otherwise, follow them. Write no names of residents or patients on the cards.'] })
      .then(function (r) { tpc.disabled = false; if (r.missing.length) toast('Some cards could not be made: ' + r.missing.join(', ')); }, function () { tpc.disabled = false; });
  });

  /* ================= 5. The two-minute card between the editions =================
     The teacher's card (Faculty, Assessment Lab, Observe, "Copy to send") pastes into the resident's Seen today, Feedback I was given: its next step and the day to look again come with it.
     The resident's side (With your teachers, Be observed) makes a request with a link that opens the teacher's card with what to watch already filled in. */
  D.teacherCard = function (text) {
    var t = String(text || '').replace(/\r/g, ''), L = t.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    if (!L.length || !/^Feedback, \d{1,2} [A-Z][a-z]{2} \d{4}$/.test(L[0]) || !L.some(function (x) { return /^(Done well|To change): /.test(x); })) return null;
    var M = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 }, m = /^Feedback, (\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/.exec(L[0]);
    var d = m && M[m[2]] ? m[3] + '-' + ('0' + M[m[2]]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : '';
    var r = { d: d, keep: [], next: '', where: '', days: 14, again: false };
    L.slice(1).forEach(function (x) {
      var n = /^Next step: (.+)$/.exec(x), w = /^Where to practise: (.+)$/.exec(x), a = /^I will look again (.+)\.$/.exec(x);
      if (n) r.next = n[1]; else if (w) r.where = w[1];
      else if (a) r.again = true, r.days = /month/.test(a[1]) ? 30 : /two weeks|fortnight/.test(a[1]) ? 14 : /week/.test(a[1]) ? 7 : /tomorrow|next (case|patient|opd|clinic)/.test(a[1]) ? 3 : 14;
      else r.keep.push(x);
    });
    r.txt = r.keep.join('\n');
    if (r.where && r.next) r.next += ' (practise it in ' + r.where.replace(/^in /, '') + ')';
    return r;
  };
  var fbT = $('fbT');
  if (fbT) fbT.addEventListener('input', function () {
    var c = D.teacherCard(fbT.value), msg = $('fbMsg');
    if (c && msg) msg.textContent = c.again ? 'A teacher\u2019s two-minute card: when you save it, its next step and the day to look again come with it.' : 'A teacher\u2019s two-minute card: when you save it, its next step comes with it. The card names no day to look again.';
  });
  var obBox = $('obAsk');
  if (obBox) {
    $('obCopy').addEventListener('click', function () {
      var w = $('obWhat').value.trim();
      if (!w) { $('obMsg').textContent = 'Say what you would like your teacher to watch.'; $('obWhat').focus(); return; }
      if (D.idCheck && D.idCheck(w)) { $('obMsg').textContent = 'That looks like a hospital number or ID. Take it out: no patient identifiers.'; return; }
      var link = FA_URL + 'assessment.html#observe';   /* 0.49: the address names the card. What was typed travels in the message, never in the address. */
      copy('Could you watch me ' + w + ' this week, and give me two minutes of feedback afterwards? The two-minute card opens here: ' + link);
      $('obMsg').textContent = 'Copied. Send it to your teacher. When the card comes back, paste it into Seen today, under Feedback I was given.';
    });
  }
  if (FA && file === 'assessment.html') {
    var obFill = function () {
      var h = location.hash || '', m = /^#observe:w=(.*)$/.exec(h); if (!m || !$('omSkill')) return;
      var w = ''; try { w = decodeURIComponent(m[1]).slice(0, 200); } catch (e) { w = ''; }
      if (!w || (D.idCheck && D.idCheck(w))) return;
      $('omSkill').value = w; if ($('omMsg')) $('omMsg').textContent = 'A resident asked you to watch: ' + w + '. Fill in the rest after you have watched.'; try { history.replaceState(null, '', '#observe'); } catch (e49) {}   /* 0.49: a link from an earlier version is read once, and the words leave the address */
    };
    later(obFill); window.addEventListener('hashchange', obFill);
  }

  /* ================= 6. A clock for chairing, which can float above the slides =================
     Faculty, Teaching Studio, Chairing and moderating. Amber when the warning time comes, red at the end with "Please wind up", then the minutes over. No sound.
     On a computer with Chrome or Edge it can float in its own small window above the slides or the video call (Document Picture-in-Picture). */
  var clk = $('clkBox');
  if (clk) {
    var cRun = false, cEnd = 0, cLeft = 0, cTimer = 0, pipWin = null, cWake = null;
    function cTotal() { return Math.max(1, Math.min(180, +$('clkMin').value || 10)) * 60000; }
    function cFmt(ms) { var s = Math.round(Math.abs(ms) / 1000), t = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); return ms < 0 ? '+' + t + ' over' : t; }
    function cState(ms) { var w = Math.max(0, +$('clkWarn').value || 0) * 60000; return ms <= 0 ? 'end' : (w && ms <= w ? 'warn' : 'run'); }
    function cPaint() {
      var ms = cRun ? cEnd - Date.now() : cLeft, st = cState(ms), txt = cFmt(ms), note = st === 'end' ? 'Please wind up' : st === 'warn' ? 'Time to start closing' : '';
      $('clkFace').textContent = txt; $('clkFace').className = 'clkface ' + st; $('clkNote').textContent = note;
      if (pipWin && !pipWin.closed) { var f = pipWin.document.getElementById('f'), n = pipWin.document.getElementById('n'); if (f) { f.textContent = txt; pipWin.document.body.className = st; n.textContent = note; } }
    }
    function cWakeOn(on) { try { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { cWake = w; }, function () {}); else if (!on && cWake) { cWake.release(); cWake = null; } } catch (e) {} }
    function cStart() { if (cRun) { cLeft = cEnd - Date.now(); cRun = false; clearInterval(cTimer); $('clkGo').textContent = 'Go on'; cWakeOn(false); cPaint(); return; }
      if (!cLeft) cLeft = cTotal(); cEnd = Date.now() + cLeft; cRun = true; $('clkGo').textContent = 'Pause'; cTimer = setInterval(cPaint, 250); cWakeOn(true); cPaint(); }
    function cReset() { cRun = false; clearInterval(cTimer); cLeft = 0; $('clkGo').textContent = 'Start'; cWakeOn(false); var ms = cTotal(); $('clkFace').textContent = cFmt(ms); $('clkFace').className = 'clkface'; $('clkNote').textContent = ''; if (pipWin && !pipWin.closed) { pipWin.document.getElementById('f').textContent = cFmt(ms); pipWin.document.body.className = ''; pipWin.document.getElementById('n').textContent = ''; } }
    $('clkGo').addEventListener('click', cStart); $('clkReset').addEventListener('click', cReset);
    $('clkMin').addEventListener('input', function () { if (!cRun) { cLeft = 0; cReset(); } });
    if (window.documentPictureInPicture && documentPictureInPicture.requestWindow) {
      var fl = $('clkFloat'); fl.hidden = false;
      fl.addEventListener('click', function () {
        if (pipWin && !pipWin.closed) { pipWin.close(); return; }
        documentPictureInPicture.requestWindow({ width: 300, height: 160 }).then(function (w) {
          pipWin = w; fl.textContent = 'Bring the clock back';
          var st = w.document.createElement('style');
          st.textContent = 'body{margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,sans-serif;background:#1e2147;color:#fff}' +
            'body.warn{background:#b45309}body.end{background:#b91c1c}#f{font-size:58px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1}#n{font-size:18px;margin-top:8px;min-height:22px}';
          w.document.head.appendChild(st); w.document.title = 'Session clock';
          w.document.body.innerHTML = '<div id="f"></div><div id="n"></div>';
          w.addEventListener('pagehide', function () { pipWin = null; fl.textContent = 'Float it above my slides'; });
          cPaint();
        }, function () { toast('This browser would not open a floating window.'); });
      });
    }
    cReset();
  }

  /* ================= 7. The department link =================
     Faculty, Department Builder, Set up your residents: one link and QR code that set up every resident's PG copy for the batch (university, course, dates, the examination paper, internal examinations,
     the District Residency semester and the posting order). The settings travel after the # in the link, which browsers never send to the website; the resident sees each change and chooses.
     The data is short names only: u university, c college, k course, t type of university, j joining date, e examination month, p protocol due, h thesis due, i internal examinations,
     q the theory paper [long count, long marks, short count, short marks], s District Residency semester, b its start, r postings [name, kind, start month, months]. */
  var KINDS = [['gen', 'General psychiatry'], ['cap', 'Child and adolescent'], ['add', 'Addiction'], ['cl', 'Consultation-liaison'], ['neuro', 'Neurology'], ['comm', 'Community'], ['elect', 'Elective'], ['med', 'Emergency and medicine'],
    ['foren', 'Psychiatric hospital and forensic'], ['psy', 'Clinical psychology'], ['drp', 'District Residency'], ['other', 'Other']];
  var ROTA = [['General psychiatry (ward and OPD)', 'gen', 1, 6], ['Clinical psychology', 'psy', 7, 1], ['Emergency and internal medicine', 'med', 8, 1], ['Neurology', 'neuro', 9, 2], ['General psychiatry (ward and OPD)', 'gen', 11, 2],
    ['Child and adolescent psychiatry', 'cap', 13, 3], ['Addiction psychiatry', 'add', 16, 3], ['District Residency Programme', 'drp', 19, 3], ['Consultation-liaison psychiatry', 'cl', 22, 3], ['Community psychiatry', 'comm', 25, 2],
    ['Psychiatric hospital and forensic psychiatry', 'foren', 27, 1], ['Elective', 'elect', 28, 2], ['General psychiatry (ward and OPD)', 'gen', 30, 7]];   // the same as the PG Edition's core.js
  var ROTA2 = [['General psychiatry (ward and OPD)', 'gen', 1, 5], ['Clinical psychology', 'psy', 6, 1], ['Emergency and internal medicine', 'med', 7, 1], ['Neurology', 'neuro', 8, 1], ['Child and adolescent psychiatry', 'cap', 9, 2],
    ['Addiction psychiatry', 'add', 11, 2], ['Consultation-liaison psychiatry', 'cl', 13, 2], ['Community psychiatry', 'comm', 15, 1], ['Psychiatric hospital and forensic psychiatry', 'foren', 16, 1], ['Elective', 'elect', 17, 1],
    ['General psychiatry (ward and OPD)', 'gen', 18, 7]];   // two-year courses: the same as the PG Edition's core.js (0.28)
  /* the four courses: months, protocol and thesis rules (the same as the PG Edition's core.js) */
  var CRS = { md: ['MD Psychiatry', 36, 'p6', 'e6'], dnb: ['DNB Psychiatry', 36, 'd180', 'm26'], dnb2: ['DNB Psychiatry after a diploma', 24, 'd90', 'm15'], dpm: ['DPM', 24, 'p6', 'e6'] };
  function crs(k) { return CRS[k] ? k : 'md'; }
  var UNI = { '': 'Not set', state: 'State health university', deemed: 'Deemed university', ini: 'Institute of national importance', nbems: 'NBEMS', other: 'Other' };
  function b64e(o) { var s = unescape(encodeURIComponent(JSON.stringify(o))); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
  function okDate(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !!D.parseD(s) ? s : ''; }
  function okMonth(s) { return typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s) ? s : ''; }
  function okText(s, n) { return typeof s === 'string' ? s.replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 120) : ''; }
  function clean(x) {   // only what is known, in its expected form; anything else is dropped
    if (!x || typeof x !== 'object' || x.v !== 1) return null;
    var o = { u: okText(x.u), c: okText(x.c), k: crs(x.k), t: UNI.hasOwnProperty(x.t) ? x.t : '', j: okDate(x.j), e: okMonth(x.e), p: okDate(x.p), h: okDate(x.h), i: ['', '6', '12'].indexOf(String(x.i || '')) >= 0 ? String(x.i || '') : '',
      s: ['', '3', '4', '5'].indexOf(String(x.s || '')) >= 0 ? String(x.s || '') : '', b: okDate(x.b), m: okDate(x.m), q: null, r: null, bad: [] };
    if (Array.isArray(x.q) && x.q.length === 4) { var q = x.q.map(function (n) { return Math.max(0, Math.min(100, Math.round(+n || 0))); }); if ((q[0] && q[1]) || (q[2] && q[3])) o.q = q; }
    if (Array.isArray(x.r) && x.r.length) {
      var keys = KINDS.map(function (k) { return k[0]; });
      o.r = x.r.filter(Array.isArray).slice(0, 30).map(function (r) { return { n: okText(r[0], 80) || 'Posting', k: keys.indexOf(r[1]) >= 0 ? r[1] : 'other', s: Math.max(1, Math.min(36, Math.round(+r[2] || 1))), d: Math.max(1, Math.min(36, Math.round(+r[3] || 1))) }; });
      if (!o.r.length) o.r = null;
    }
    if (!o.j) return null;
    /* 0.31: each date is checked against the course once more, here, so that a mistake in one link cannot reach a whole batch */
    var len = CRS[o.k][1], j = D.parseD(o.j), end = D.addMonths(j, len), fm = function (d) { return D.fmt(d); };
    if (o.e) { var ex = D.parseD(o.e + '-01'); if (!(ex > j)) { o.bad.push('the examination month (' + D.fmtMY(ex) + ') is not after the joining date'); o.e = ''; } }
    if (o.p && D.parseD(o.p) < j) { o.bad.push('the protocol date (' + fm(D.parseD(o.p)) + ') is before the joining date'); o.p = ''; }
    if (o.h && (D.parseD(o.h) < j || (o.p && D.parseD(o.h) < D.parseD(o.p)))) { o.bad.push('the thesis date (' + fm(D.parseD(o.h)) + ') is before the ' + (D.parseD(o.h) < j ? 'joining date' : 'protocol date')); o.h = ''; }
    if (o.h && o.e && D.parseD(o.h) > D.addDays(D.addMonths(D.parseD(o.e + '-01'), 1), -1)) { o.bad.push('the thesis date (' + fm(D.parseD(o.h)) + ') is after the examination month'); o.h = ''; }
    if (o.s && +o.s > len / 6) { o.bad.push('District Residency in semester ' + o.s + ' (a ' + (len === 24 ? 'two' : 'three') + '-year course has ' + (len / 6) + ' semesters)'); o.s = ''; }
    if (o.b && (D.parseD(o.b) < j || D.parseD(o.b) >= end)) { o.bad.push('the District Residency start date (' + fm(D.parseD(o.b)) + ') is outside the ' + len + ' months of the course'); o.b = ''; }
    if (o.r) { var over = o.r.filter(function (r) { return r.s + r.d - 1 > len; }); if (over.length) { o.bad.push('the posting order (' + over[0].n + ' runs past month ' + len + ')'); o.r = null; } }
    /* 0.33: dates that are each valid can still make a plan that cannot happen. The same rules run where the link is made and where it is opened,
       so a link made before this version is checked again when a resident opens it. */
    var last = D.addDays(end, -1), exEnd = o.e ? D.addDays(D.addMonths(D.parseD(o.e + '-01'), 1), -1) : null;
    if (o.e && D.parseD(o.e + '-01') > D.addMonths(j, len + 24)) { o.bad.push('the examination month (' + D.fmtMY(D.parseD(o.e + '-01')) + ') is more than two years after a ' + len + '-month course ends'); o.e = ''; exEnd = null; }
    if (o.p && (D.parseD(o.p) > last || (exEnd && D.parseD(o.p) > exEnd))) { o.bad.push('the protocol date (' + fm(D.parseD(o.p)) + ') is after ' + (D.parseD(o.p) > last ? 'the course ends (' + fm(last) + ')' : 'the examination month')); o.p = ''; }
    if (o.h && D.parseD(o.h) > D.addMonths(j, len + 24)) { o.bad.push('the thesis date (' + fm(D.parseD(o.h)) + ') is more than two years after a ' + len + '-month course ends'); o.h = ''; }
    if (o.b) {
      var b0 = D.parseD(o.b), b1 = D.addDays(D.addMonths(b0, 3), -1);
      if (b1 > last) { o.bad.push('the District Residency start date (' + fm(b0) + ') would end the posting on ' + fm(b1) + ', after the course ends on ' + fm(last)); o.b = ''; }
      else if (o.s) { var s0 = D.addMonths(j, (+o.s - 1) * 6), s1 = D.addDays(D.addMonths(s0, 6), -1); if (b0 < s0 || b0 > s1) { o.bad.push('the District Residency start date (' + fm(b0) + ') is not in semester ' + o.s + ' (' + fm(s0) + ' to ' + fm(s1) + ')'); o.b = ''; } }
    }
    if (o.r) { var gaps = rotaFaults(o.r, len); if (gaps && !x.g) { o.bad.push('the posting order (' + gaps + '), which the department has not marked as intended'); o.r = null; } else if (gaps) o.g = 1; }
    return o;
  }
  function rotaFaults(R, len) {   /* months with two postings and months with none, in words; an empty string when every month has one */
    var cover = [], k, twice = [], none = [];
    R.forEach(function (r) { for (k = +r.s; k < +r.s + +r.d && k <= len; k++) if (k >= 1) cover[k] = (cover[k] || 0) + 1; });
    for (k = 1; k <= len; k++) { if (cover[k] > 1) twice.push(k); if (!cover[k]) none.push(k); }
    var runs = function (A) { var out = [], a = A[0], b = A[0]; A.slice(1).concat([null]).forEach(function (n) { if (n === b + 1) { b = n; return; } out.push(a === b ? String(a) : a + ' to ' + b); a = b = n; }); return (A.length > 1 ? 'months ' : 'month ') + out.join(', '); };
    return [twice.length ? 'two postings in ' + runs(twice) : '', none.length ? 'no posting in ' + runs(none) : ''].filter(Boolean).join('; ');
  }
  /* what stands in the way of a link, as the teacher fills the form: [field id, message] */
  function linkProblems(x) {
    var c = clean(x), out = []; if (!c) return out;
    var ids = [['examination month', 'dlExam'], ['protocol date', 'dlProto'], ['thesis date', 'dlThesis'], ['District Residency in', 'dlDrp'], ['District Residency start', 'dlDrpStart'], ['posting order', 'dlUseRota']];
    c.bad.forEach(function (b) { var f = ids.filter(function (i) { return b.indexOf(i[0]) >= 0; })[0]; out.push([f ? f[1] : 'dlJoin', b.charAt(0).toUpperCase() + b.slice(1) + '.']); });
    return out;
  }
  D.deptLink = { encode: b64e, problems: linkProblems, decode: function (s) { try { return clean(b64d(s)); } catch (e) { return null; } }, rota: ROTA, rota2: ROTA2, kinds: KINDS, courses: CRS };
  /* ---- the teacher's side ---- */
  var dl = $('dlForm');
  if (dl) {
    var DK = 'deptLink';
    function kindOpts(v) { return KINDS.map(function (k) { return '<option value="' + k[0] + '"' + (k[0] === v ? ' selected' : '') + '>' + esc(k[1]) + '</option>'; }).join(''); }
    function rotaRows(R) {
      $('dlRota').innerHTML = R.map(function (r, i) { return '<tr data-i="' + i + '"><td><input aria-label="Posting ' + (i + 1) + ': name" data-f="0" value="' + esc(r[0]) + '"></td><td><select aria-label="Posting ' + (i + 1) + ': kind" data-f="1">' + kindOpts(r[1]) + '</select></td>' +
        '<td><input aria-label="Posting ' + (i + 1) + ': starts in month" data-f="2" type="number" min="1" max="36" value="' + r[2] + '"></td><td><input aria-label="Posting ' + (i + 1) + ': for how many months" data-f="3" type="number" min="1" max="36" value="' + r[3] + '"></td>' +
        '<td><button type="button" class="small" data-del="' + i + '" aria-label="Remove posting ' + (i + 1) + '">Remove</button></td></tr>'; }).join('');
    }
    function readRota() { return Array.prototype.map.call($('dlRota').querySelectorAll('tr'), function (tr) { var f = tr.querySelectorAll('[data-f]'); return [f[0].value.trim(), f[1].value, +f[2].value || 1, +f[3].value || 1]; }); }
    function defaults() {
      var j = D.parseD($('dlJoin').value); if (!j) return;
      var c = CRS[crs($('dlCourse').value)], ex = (TYPED.dlExam && $('dlExam').value) || D.ym(D.addMonths(j, c[1] - 1)); $('dlExam').value = ex;
      var e = D.parseD(ex + '-01'), r = function (s) { return s === 'p6' ? D.addDays(D.addMonths(j, 6), -1) : s === 'e6' ? D.addMonths(e, -6) : s.charAt(0) === 'd' ? D.addDays(j, +s.slice(1)) : D.addMonths(j, +s.slice(1)); };
      if (!(TYPED.dlProto && $('dlProto').value)) $('dlProto').value = D.iso(r(c[2]));
      if (!(TYPED.dlThesis && $('dlThesis').value)) $('dlThesis').value = D.iso(r(c[3]));
    }
    function keptNote(lead) {   /* say which dates were left as typed, and which no longer fit */
      var names = { dlExam: 'the examination month', dlProto: 'the protocol date', dlThesis: 'the thesis date' }, kept = Object.keys(names).filter(function (id) { return TYPED[id] && $(id).value; }).map(function (id) { return names[id]; });
      var probs = linkProblems(readForm());
      $('dlMsg').textContent = lead + (kept.length ? ' Left as you typed ' + (kept.length === 1 ? 'it' : 'them') + ': ' + kept.join(', ') + '.' : '') + (probs.length ? ' Check: ' + probs.map(function (p) { return p[1]; }).join(' ') : '');
    }
    function readForm() {
      var q = ['dlLn', 'dlLm', 'dlSn', 'dlSm'].map(function (id) { return +$(id).value || 0; });
      return { v: 1, u: $('dlUni').value.trim(), c: $('dlCollege').value.trim(), k: $('dlCourse').value, t: $('dlType').value, j: $('dlJoin').value, e: $('dlExam').value, p: $('dlProto').value, h: $('dlThesis').value,
        i: $('dlInternal').value, s: $('dlDrp').value, b: $('dlDrpStart').value, q: ((q[0] && q[1]) || (q[2] && q[3])) ? q : null, r: $('dlUseRota').checked ? readRota() : null, g: ($('dlUseRota').checked && $('dlGaps') && $('dlGaps').checked) ? 1 : 0 };
    }
    var saved = D.store.get(DK, null);
    var TYPED = {};   /* 0.31: a date typed by hand is kept when the course or the joining date changes; a date worked out here follows them */
    ['dlExam', 'dlProto', 'dlThesis'].forEach(function (id) { $(id).addEventListener('input', function () { TYPED[id] = !!$(id).value; }); });
    function drpOpts() {   /* a two-year course has four semesters */
      var two = CRS[crs($('dlCourse').value)][1] === 24, o5 = $('dlDrp').querySelector('option[value="5"]');
      if (o5) { o5.disabled = two; o5.hidden = two; }
      if (two && $('dlDrp').value === '5') { $('dlDrp').value = ''; return true; }
      return false;
    }
    function put(o) {
      $('dlUni').value = o.u || ''; $('dlCollege').value = o.c || ''; $('dlCourse').value = o.k || 'md'; $('dlType').value = o.t || ''; $('dlJoin').value = o.j || ''; $('dlExam').value = o.e || '';
      $('dlProto').value = o.p || ''; $('dlThesis').value = o.h || ''; $('dlInternal').value = o.i || ''; $('dlDrp').value = o.s || ''; $('dlDrpStart').value = o.b || '';
      ['dlLn', 'dlLm', 'dlSn', 'dlSm'].forEach(function (id, n) { $(id).value = o.q ? o.q[n] : ''; });
      $('dlUseRota').checked = !!o.r; $('dlRotaBox').hidden = !o.r; if ($('dlGaps')) $('dlGaps').checked = !!o.g; rotaRows((o.r || ROTA).map(function (r) { return Array.isArray(r) ? r : [r.n, r.k, r.s, r.d]; }));
      TYPED = { dlExam: !!o.e, dlProto: !!o.p, dlThesis: !!o.h }; drpOpts();   /* dates in a saved link were settled by the teacher */
    }
    function rotaFor() { return CRS[crs($('dlCourse').value)][1] === 24 ? ROTA2 : ROTA; }
    /* 0.33: the posting order says at once where two postings share a month or a month has none; and a link, once made, is withdrawn
       as soon as anything in the form changes, so that an old link is never read as the result of new settings. */
    function rotaNote() {
      var el = $('dlRotaMsg'); if (!el) return;
      var on = $('dlUseRota').checked, f = on ? rotaFaults(readRota().map(function (r) { return { s: r[2], d: r[3] }; }), CRS[crs($('dlCourse').value)][1]) : '';
      el.textContent = !on ? '' : f ? 'Check: ' + f + '. Tick the box below if that is intended.' : 'Every month has one posting.';
      el.style.color = f ? 'var(--warn)' : '';
    }
    function stale() {
      if (!$('dlOut').hidden) { $('dlOut').hidden = true; $('dlLink').value = ''; $('dlQr').innerHTML = ''; if ($('dlStale')) $('dlStale').hidden = false; }
      rotaNote();
    }
    dl.addEventListener('input', stale); dl.addEventListener('change', stale); dl.addEventListener('submit', function () { if ($('dlStale')) $('dlStale').hidden = true; }, true);
    dl.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#dlAdd, #dlRotaReset, [data-del], #dlDefaults, #dlNew')) setTimeout(stale, 0); });
    setTimeout(rotaNote, 0);
    if (saved) put(saved); else { rotaRows(ROTA); drpOpts(); }
    $('dlJoin').addEventListener('change', function () { if (!$('dlJoin').value) return; defaults(); keptNote('The dates worked out from the joining date now follow it.'); });
    $('dlCourse').addEventListener('change', function () {
      var k = $('dlCourse').value; if (k === 'dnb' || k === 'dnb2') $('dlType').value = 'nbems'; else if ($('dlType').value === 'nbems') $('dlType').value = '';   /* 0.31: NBEMS does not stay behind on an MD or a DPM */
      var R = readRota(), same = function (A) { return JSON.stringify(R) === JSON.stringify(A); };
      if (same(ROTA) || same(ROTA2)) rotaRows(rotaFor());   // the usual order follows the course's length, unless it was changed by hand
      var dropped = drpOpts();
      if ($('dlJoin').value) defaults();
      keptNote('The course is changed.' + (dropped ? ' District Residency is back to Not assigned: a two-year course has four semesters.' : ''));
    });
    var nb = $('dlNew'); if (nb) nb.addEventListener('click', function () {   /* the next batch: the same university, paper and posting order, new dates */
      ['dlJoin', 'dlExam', 'dlProto', 'dlThesis', 'dlDrpStart'].forEach(function (id) { $(id).value = ''; }); TYPED = {}; $('dlOut').hidden = true;
      $('dlMsg').textContent = 'A new batch: the dates are cleared, and the university, the course, the paper and the posting order are kept. Enter the joining date.'; $('dlJoin').focus();
    });
    $('dlDefaults').addEventListener('click', function () { if (!$('dlJoin').value) { $('dlMsg').textContent = 'Enter the joining date first.'; $('dlJoin').focus(); return; } TYPED = {}; defaults(); $('dlMsg').textContent = 'The usual dates are filled in. Change any that your university sets differently.'; });
    $('dlUseRota').addEventListener('change', function () { $('dlRotaBox').hidden = !$('dlUseRota').checked; });
    $('dlAdd').addEventListener('click', function () { var R = readRota(); R.push(['New posting', 'other', 1, 1]); rotaRows(R); });
    $('dlRotaReset').addEventListener('click', function () { rotaRows(rotaFor()); });
    $('dlRota').addEventListener('click', function (e) { var b = e.target.closest('[data-del]'); if (!b) return; var R = readRota(); R.splice(+b.getAttribute('data-del'), 1); rotaRows(R); });
    dl.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!$('dlJoin').value) { $('dlMsg').textContent = 'Enter the batch\u2019s joining date. Everything else is worked out from it.'; $('dlJoin').focus(); return; }
      var o = readForm(); o.m = D.iso(D.today());
      var probs = linkProblems(o);
      if (probs.length) {   /* 0.31: no link until every date fits the course */
        $('dlOut').hidden = true; $('dlMsg').innerHTML = '<b>No link was made.</b> ' + probs.map(function (p) { return esc(p[1]); }).join(' ') + ' Correct ' + (probs.length === 1 ? 'it' : 'them') + ', or press Fill in the usual dates.';
        var f1 = $(probs[0][0]); if (f1 && f1.focus) f1.focus(); return;
      }
      var all = [o.u, o.c].concat(o.r ? o.r.map(function (r) { return r[0]; }) : []).join(' ');
      if (D.idCheck && D.idCheck(all)) { $('dlMsg').textContent = 'That looks like a phone, hospital or ID number. The link carries settings only: take it out.'; return; }
      var c = clean(o); if (!c) { $('dlMsg').textContent = 'Some dates are not valid. Check them and try again.'; return; }
      var before = D.store.get(DK, null), ch = [];
      if (before && before.j) {   /* what is different from the last link made on this device, so that an old QR code is not left on the board by mistake */
        var lab = { u: 'university', c: 'college', k: 'course', t: 'type of university', j: 'joining date', e: 'examination month', p: 'protocol date', h: 'thesis date', i: 'internal examinations', s: 'District Residency semester', b: 'District Residency start', q: 'theory paper', r: 'posting order' };
        Object.keys(lab).forEach(function (key) { if (JSON.stringify(before[key] || '') !== JSON.stringify(o[key] || '')) ch.push(lab[key]); });
      }
      D.store.set(DK, o);
      var link = PG_URL + 'start.html#dept:' + b64e(o);
      var cb = $('dlChanged'); if (cb) { cb.hidden = !before || !before.j; cb.textContent = !before || !before.j ? '' : ch.length ? 'Different from the last link you made here: ' + ch.join(', ') + '. Residents who used the old link keep its settings until they open this one, so take the old QR code down.' : 'The same settings as the last link you made here.'; }
      $('dlOut').hidden = false; $('dlLink').value = link; $('dlOpen').href = link;
      try { var qc = window.qrcode(0, 'M'); qc.addData(link); qc.make(); $('dlQr').innerHTML = qc.createSvgTag({ cellSize: 3, margin: 2, scalable: true }); } catch (er) { $('dlQr').textContent = ''; }
      $('dlMsg').textContent = 'The link is ready, dated today. It holds these settings and nothing else: no names, and nothing about any resident.';
      $('dlLink').focus(); $('dlLink').select();
    });
    $('dlCopy').addEventListener('click', function () { copy($('dlLink').value); });
    if (navigator.share) { $('dlShare').hidden = false; $('dlShare').addEventListener('click', function () { navigator.share({ title: 'Department Without Walls: our settings', text: 'Open this to set up your Department Without Walls for our batch:', url: $('dlLink').value }).catch(function () {}); }); }
    if (!window.qrcode) { var q2 = document.createElement('script'); q2.src = 'qr.js?v=' + encodeURIComponent(VER); document.head.appendChild(q2); }
  }
  /* ---- the resident's side: the link arrives ---- */
  if (!FA && /^#dept:/.test(location.hash || '')) later(function () {
    var o = D.deptLink.decode((location.hash || '').slice(6));
    function clear() { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    if (!o) { clear(); toast('That department link is not complete. Ask for it again.'); return; }
    clear();   // at once, so that a reload does not ask again; the link itself still works if the resident wants it later
    var P = D.getProfile && D.getProfile(), mine = !!(P && P.join && !P.example);
    var j = D.parseD(o.j), course = (CRS[o.k] || CRS.md)[0] + ((CRS[o.k] || CRS.md)[1] === 24 ? ', two years' : ', three years');
    var dt = function (s) { var d = D.parseD(s); return d ? D.fmt(d) : ''; }, mon = function (s) { var d = s ? D.parseD(s + '-01') : null; return d ? D.fmtMY(d) : ''; };
    var G = [
      ['uni', 'Your university and college', [o.u, o.c].filter(Boolean).join(', ') + (o.t ? ' (' + UNI[o.t] + ')' : ''), mine ? [P.university, P.college].filter(Boolean).join(', ') : ''],
      ['dates', 'Your course and dates', course + '; joined ' + dt(o.j) + (o.e ? '; examination ' + mon(o.e) : '') + (o.p ? '; protocol due ' + dt(o.p) : '') + (o.h ? '; thesis due ' + dt(o.h) : ''),
        mine ? (CRS[crs(P.course)][0]) + '; joined ' + dt(P.join) + (P.exam ? '; examination ' + mon(P.exam) : '') + (P.protocolDue ? '; protocol due ' + dt(P.protocolDue) : '') + (P.thesisDue ? '; thesis due ' + dt(P.thesisDue) : '') : ''],
      ['exam', 'The theory paper and internal examinations', (o.q ? (o.q[0] ? o.q[0] + ' long questions of ' + o.q[1] + ' marks' : '') + (o.q[0] && o.q[2] ? ', ' : '') + (o.q[2] ? o.q[2] + ' short questions of ' + o.q[3] + ' marks' : '') : '') +
        (o.i ? (o.q ? '; ' : '') + 'internal examinations every ' + (o.i === '6' ? 'six months' : 'year') : '') + (o.s ? ((o.q || o.i) ? '; ' : '') + 'District Residency in semester ' + o.s + (o.b ? ', from ' + dt(o.b) : '') : ''), ''],
      ['rota', 'The posting order', o.r ? o.r.length + (o.r.length === 1 ? ' posting' : ' postings') + ', starting with ' + o.r.slice().sort(function (a, b) { return a.s - b.s; })[0].n + ' for ' + o.r.slice().sort(function (a, b) { return a.s - b.s; })[0].d + ' month' + (o.r.slice().sort(function (a, b) { return a.s - b.s; })[0].d === 1 ? '' : 's') : '', mine && P.rota ? P.rota.length + ' postings now' : '']
    ].filter(function (g) { return g[2]; });
    var older = mine && P.deptMade && o.m && o.m < P.deptMade;
    var html = '<p>Your department has sent the settings for your batch' + (o.m ? ', in a link made on ' + esc(dt(o.m)) : '') + '. Choose what to use; nothing is sent anywhere, and you can change any of it later in My 36 Months.</p>' +
      (older ? '<p class="note warn"><b>This link is older than the one you have already used</b> (made on ' + esc(dt(P.deptMade)) + '). Ask your department which is current before you use it.</p>' : '') +
      (o.bad && o.bad.length ? '<p class="note warn"><b>Left out, because ' + (o.bad.length === 1 ? 'it does' : 'they do') + ' not fit the course:</b> ' + esc(o.bad.join('; ')) + '. Tell whoever sent the link.</p>' : '') +
      (own() ? '' : '<p class="small"><b>This device is not marked as yours,</b> so the settings will last only until you close this tab.</p>') +
      '<ul class="dlpick">' + G.map(function (g) { return '<li><label><input type="checkbox" data-g="' + g[0] + '" checked> <b>' + esc(g[1]) + '</b><span class="hint">' + esc(g[2]) + (g[3] && g[3] !== g[2] ? '<br>Now: ' + esc(g[3]) : '') + '</span></label></li>'; }).join('') + '</ul>' +
      (mine ? '<p class="small muted">Your name, the steps you have ticked off and your own entries stay as they are.</p>' : '');
    var m = D.modal('Your department\u2019s settings', html, [{ label: 'Use these settings', primary: true, fn: function () {
      var pick = {}; Array.prototype.forEach.call(document.querySelectorAll('.dlpick input[data-g]'), function (c) { pick[c.getAttribute('data-g')] = c.checked; });
      var base = mine ? JSON.parse(JSON.stringify(P)) : D.profileDefaults(j, o.k);
      if (pick.uni) { base.university = o.u || base.university || ''; base.college = o.c || base.college || ''; if (o.t) base.uniType = o.t; }
      if (pick.dates) {
        var lenWas = D.courseMonths(base), lenNow = CRS[o.k][1], fd = {};
        base.course = o.k; base.join = o.j;
        if (o.e) { base.exam = o.e; base.examCustom = true; fd.exam = 1; } else if (!base.examCustom || lenWas !== lenNow) { base.exam = D.ym(D.addMonths(j, lenNow - 1)); base.examCustom = false; }
        if (o.p) { base.protocolDue = o.p; base.protoCustom = true; fd.proto = 1; } else if (!base.protoCustom) base.protocolDue = D.iso(D.protoFor(j, o.k));
        if (o.h) { base.thesisDue = o.h; base.thesisCustom = true; fd.thesis = 1; } else if (!base.thesisCustom) base.thesisDue = D.iso(D.thesisFor(j, o.k, D.examDate(base)));
        base.fromDept = fd;
        if (lenNow === 24 && base.drpSem === '5') base.drpSem = '';
      }
      if (pick.exam) { if (o.q) base.pat = { ln: o.q[0] && o.q[1] ? o.q[0] : 0, lm: o.q[0] && o.q[1] ? o.q[1] : 0, sn: o.q[2] && o.q[3] ? o.q[2] : 0, sm: o.q[2] && o.q[3] ? o.q[3] : 0 }; if (o.i) base.internal = o.i; if (o.s) base.drpSem = o.s; if (o.b) base.drpStart = o.b; }
      if (pick.rota && o.r) base.rota = o.r.map(function (r) { return { n: r.n, k: r.k, s: r.s, d: r.d }; });
      delete base.example; base.dept = D.iso(D.today()); if (o.m) base.deptMade = o.m;
      D.store.set('profile', base); clear();
      toast('Done. Your plan follows your department\u2019s settings.');
      setTimeout(function () { if (file === 'planner.html') location.reload(); else location.href = 'planner.html'; }, 700);   // to the plan, to see it
    } }, { label: 'Not now', fn: clear }]);
    if (!m) clear();
  });
})();
/* ---- MORE28: added in PG 0.28 and Faculty 0.20, from the "next decade" review of 18 December 2026.
   Four courses with their own lengths; a reason and a confirmation for "does not apply"; who sets each date; a self-reported line on every export;
   a risk class on every review stamp; Seen today in the phone bar and a line for the day on the home page; the programme form's example values;
   what was lost and how it is recovered; "Fit it to your training"; the activities map from the published Indian list; a reasoning sheet;
   checking a claim. Home-made; nothing is loaded from another website, and nothing leaves the device unless the reader sends it. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var CFG = D.CFG || {}, file = (location.pathname.split('/').pop() || 'index.html') || 'index.html', VER = CFG.version || '';
  var edEl = document.querySelector('.top .edition'), FA = !!(edEl && /faculty/i.test(edEl.textContent));
  var PG_URL = FA ? (CFG.pg || 'https://suhaschandran4.github.io/Department-without-walls/') : '';
  var FA_URL = FA ? '' : 'https://suhaschandran4.github.io/Department-Without-Walls-Faculty-Edition/';
  var IDS = /\b(\d{6,}|uhid|mrn|ip no|op no|cr no|mrd|aadhaar)\b/i;
  function esc(s) { return D.esc ? D.esc(s) : String(s); }
  function $(id) { return document.getElementById(id); }
  function toast(t) { if (D.toast) D.toast(t); }
  function own() { try { return !!(D.store && D.device && D.device() === 'own'); } catch (e) { return false; } }
  function later(fn) { if (document.readyState === 'complete') setTimeout(fn, 0); else window.addEventListener('load', function () { setTimeout(fn, 0); }); }
  function idBad(t) { return IDS.test(String(t || '')); }
  function get(k, d) { try { var v = D.store.get(k, d); return v === undefined || v === null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { D.store.set(k, v); } catch (e) {} }
  function fmtD(s) { var d = D.parseD(s); return d ? D.fmt(d) : ''; }

  /* ================= 1. Courses, and dates that do not apply (PG) ================= */
  var NA_R = ['My course does not have it', 'My university or board has its own rule instead', 'My department does it another way', 'Another reason'];
  function isReq(m) { return !!m && (m.ty === 'rule' || m.ty === 'uni'); }
  function naRec(v) { return v && typeof v === 'object' ? v : (v ? { r: '', n: '', w: '', d: '' } : null); }
  D.naAsk = function (m, rec, cb) {
    rec = naRec(rec) || {};
    var body = '<p class="small muted" style="margin-top:0">' + esc(m ? m.t : '') + '</p>' +
      '<fieldset class="napick"><legend>Why does it not apply to you?</legend><ul class="napick">' +
      NA_R.map(function (r, i) { return '<li><label><input type="radio" name="naR" id="naR' + i + '" value="' + esc(r) + '"' + (rec.r === r ? ' checked' : '') + '> <span>' + esc(r) + '</span></label></li>'; }).join('') + '</ul></fieldset>' +
      '<div class="field"><label for="naNote">In a few words<span class="hint">Optional. For example: the diploma here has no thesis.</span></label><input id="naNote" maxlength="160" value="' + esc(rec.n || '') + '"></div>' +
      '<div class="field"><label for="naW">Where it was confirmed<span class="hint">A notice, your university\'s guide, a letter or email from the department, with its date. Leave it empty if nobody has confirmed it yet.</span></label><input id="naW" maxlength="200" value="' + esc(rec.w || '') + '"></div>' +
      '<p class="small muted" style="margin:0">It leaves your counts but is not recorded as done, and it is not evidence of anything. Until you add where it was confirmed, it shows as not confirmed.</p>';
    D.modal('Does not apply to me', body, [{ label: 'Cancel' }, { label: rec.d ? 'Save' : 'Leave it out', primary: true, fn: function () {
      var r = document.querySelector('input[name="naR"]:checked');
      if (!r) { toast('Choose a reason first'); return true; }
      var n = (($('naNote') || {}).value || '').trim(), w = (($('naW') || {}).value || '').trim();
      if (idBad(n) || idBad(w)) { toast('Leave out numbers that could identify a person'); return true; }
      cb({ r: r.value, n: n, w: w, d: rec.d || D.iso(D.today()), c: w ? D.iso(D.today()) : '' });
    } }]);
  };
  D.naLine = function (v, m) {
    var rec = naRec(v); if (!rec) return '';
    if (!isReq(m)) return '';
    var why = rec.r ? esc(rec.r) + (rec.n ? ': ' + esc(rec.n) : '') : 'No reason recorded';
    return '<span class="nanote small">' + why + '. ' + (rec.w ? '<span class="badge ok">Confirmed</span> ' + esc(rec.w) + ' ' : '<span class="badge warn">Not confirmed</span> ') +
      '<button type="button" class="link small" data-na="' + esc(m.id) + '" data-na-confirm>' + (rec.w ? 'Change' : (rec.r ? 'Add where it was confirmed' : 'Add a reason')) + '</button></span>';
  };
  D.naSummary = function (p) {
    var na = p && p.na; if (!na || !D.milestones) return [];
    var out = [];
    D.milestones(p, true).forEach(function (m) {
      if (!na[m.id]) return; var r = naRec(na[m.id]);
      out.push('- ' + m.t + ': ' + (r.r || 'no reason recorded') + (r.n ? ' (' + r.n + ')' : '') + (isReq(m) ? (r.w ? '; confirmed: ' + r.w : '; not confirmed') : ''));
    });
    return out.length ? ['', 'Marked as not applying to me (not evidence that it was done):'].concat(out) : [];
  };
  /* Who sets each date, from what, for whom, and when the toolkit last checked it (the facts register in config.js). */
  var FACTS = Array.isArray(CFG.facts) ? CFG.facts : [];
  function fact(re) { if (!re) return null; for (var i = 0; i < FACTS.length; i++) if (re.test(FACTS[i].t)) return FACTS[i]; return null; }
  var PG23 = 'PGMER-2023', GL = 'the NMC guideline for the MD in Psychiatry (2022)';
  var REG = {
    elog: ['NMC', PG23, /e-log book/i], rm: ['NMC', PG23, null], ethics: ['NMC', PG23, null], bcls: ['NMC', PG23, null],
    drp: ['NMC', PG23, /District Residency/i], drpend: ['NMC', PG23, /District Residency/i],
    thesis: ['NMC and your university', GL, /NMC guideline for the MD/i], eligible: ['NMC', PG23, /eligibility for the examination/i],
    cme: ['NMC', GL, /NMC guideline for the MD/i], pt100: ['NMC', GL, /NMC guideline for the MD/i],
    ctri: ['the Clinical Trials Registry, India, and your ethics committee', '', null],
    protocol: ['your university', '', /thesis protocol, thesis submission/i], exam: ['your university', '', null]
  };
  var WHO = { md: 'MD residents', dnb: 'three-year DNB residents', dnb2: 'DNB residents after a diploma', dpm: 'DPM residents' };
  function checked(f) { return f && f.d ? 'Last checked ' + esc(fmtD(f.d)) + ' (<a href="about.html#facts">how</a>).' : 'Not yet checked against its source.'; }
  D.regLine = function (m, p) {
    if (!m || !p || !D.courseOf) return '';
    var c = D.courseOf(p), r = REG[m.id], nb = c === 'dnb' || c === 'dnb2';
    if (m.ty === 'con') return '<span class="regl">Set by a consensus of the IPS and IToP, not by a regulation. For ' + WHO[c] + '.</span>';
    if (!r || !isReq(m)) return '';
    var f;
    if (nb && (m.id === 'protocol' || m.id === 'thesis')) { f = fact(/DNB protocol and thesis/i); return '<span class="regl">Set by NBEMS, in its notices of November 2023 and 2026, for ' + WHO[c] + '. ' + checked(f) + '</span>'; }
    if (c === 'dpm') return '<span class="regl">Set by your university or board for ' + WHO[c] + '. The NMC rule for MD is given for comparison.</span>';
    f = fact(r[2]);
    if (nb && r[0].indexOf('NMC') === 0) return '<span class="regl">Set for MD by the NMC' + (r[1] ? ' (' + esc(r[1]) + ')' : '') + '. NBEMS sets the rule for your course: check its current notice. ' + checked(f) + '</span>';
    var who = /^(your|the) /.test(r[0]) ? r[0] : 'the ' + r[0];
    return '<span class="regl">Set by ' + esc(who) + (r[1] ? ', in ' + esc(r[1]) : '') + '. For ' + WHO[c] + '. ' + checked(f) + '</span>';
  };
  /* The planner names itself after the course's length. */
  D.courseHead = function (p) {
    if (file !== 'planner.html' || !D.courseMonths) return;
    var n = D.courseMonths(p || {}), h = document.querySelector('main h1');
    if (h && /^My (24|36) Months$/.test(h.textContent.trim())) h.textContent = 'My ' + n + ' Months';
    document.title = document.title.replace(/My (24|36) Months/, 'My ' + n + ' Months');
  };
  if (file === 'planner.html') later(function () { var p = D.getProfile && D.getProfile(); if (p) D.courseHead(p); });

  /* ================= 2. Every export says that what it records is self-reported ================= */
  var SELF = FA ? 'Made with Department Without Walls, Faculty Edition ' + VER + '. It holds what its user typed on their own device; the toolkit has not checked or verified it. It is not an NMC, NBEMS or university record.'
    : 'Made with Department Without Walls, PG Edition ' + VER + '. What it records was typed by its user on their own device and is self-reported: the toolkit has not checked or verified it. It is not an NMC, NBEMS or university record.';
  var GAP = 'Missing evidence is a gap in what has been seen or recorded so far, not a sign of incompetence. Often the opportunity has not come yet, or nobody has watched.';
  var PROGRESS = /record of training|competency passport|portfolio|exposure|activities|training map|appraisal|supervision record|graded responsibility|quarterly review|observed encounter|educational plan|my record/i;
  D.selfLine = SELF; D.gapLine = GAP;
  if (D.docx && !D.docx.m28) {
    var dx0 = D.docx;
    D.docx = function (blocks) {
      var b = Array.isArray(blocks) ? blocks.slice() : [];
      var txt = JSON.stringify(b).toLowerCase(), head = String((b[0] && (b[0].t || b[0].p)) || '') + ' ' + String((b[1] && (b[1].t || b[1].p)) || '');
      if (txt.indexOf('has not checked or verified') < 0) {
        if (PROGRESS.test(head) && txt.indexOf('not a sign of incompetence') < 0) b.push({ p: GAP });
        b.push({ p: '' }); b.push({ p: SELF + ' Saved on ' + D.fmt(D.today()) + '.' });
      }
      return dx0(b);
    };
    D.docx.m28 = true;
  }
  if (D.saveFile && !D.saveFile.m28) {
    var sf0 = D.saveFile;
    D.saveFile = function (name, data, mime) {
      if (typeof data === 'string' && /\.csv$/i.test(String(name || '')) && /(log|roster)/i.test(String(name)) && data.indexOf('has not checked or verified') < 0) {
        var nl = data.indexOf('\r\n') >= 0 ? '\r\n' : '\n';
        data = data.replace(/\s+$/, '') + nl + '"' + SELF.replace(/"/g, '""') + '"' + nl;
      }
      return sf0.call(this, name, data, mime);
    };
    D.saveFile.m28 = true;
  }
  later(function () {
    var main = document.querySelector('main'); if (!main || $('pfoot') || file === 'start.html') return;
    var p = document.createElement('div'); p.id = 'pfoot'; p.className = 'printonly pfoot';
    function fill() {
      p.textContent = 'Printed from Department Without Walls, ' + (FA ? 'Faculty' : 'PG') + ' Edition ' + VER + ', on ' + D.fmt(D.today()) + '. The stamp on each section of the page says who drafted it and who, if anyone, has reviewed it. ' +
        (FA ? 'What its user typed is their own and' : 'What its user typed is self-reported and') + ' has not been verified by the toolkit. It is not an NMC, NBEMS or university document; the law and binding regulations come first.';
    }
    fill(); main.appendChild(p); window.addEventListener('beforeprint', fill);
  });

  /* ================= 3. A risk class on every review stamp =================
     Higher: bears on safety in real care or on the law (emergencies, medicines, suicide risk, the Mental Healthcare Act and other laws, after a serious event).
     Moderate: other clinical facts, rules and deadlines. Lower: structure, prompts and planning. With withhold: true in config.js, a section of the higher
     class is held back until a reviewer is recorded for it, as the parts marked to be held already are. */
  var HIGH = FA ? /^(supervision\.(calls|matrix)|safe\.(distress|after|errors)|commons\.concern)$/ : /^(enc|post\.emer|ph|first|cm\.after|lab\.sensitive|lab\.ethics|rc\.play)$/;
  var HIGHSEC = FA ? /^(supervision\.html#(calls|matrix)|safe\.html#(distress|after|errors)|commons\.html#concern)$/ : /^(practice\.html#(paperwork|calls)|seen\.html#first|labs\.html#(sensitive|ethics)|common\.html#after|cases\.html#play|postings\.html#emer)$/;
  var NOHOLD = /^(seen\.html#hard|safe\.html#distress)$/;   /* parts that point a person in difficulty to help are never held back */
  var RKN = ['', 'lower', 'moderate', 'higher'];
  var RKT = ['', 'Structure, prompts and planning.', 'Clinical facts, rules or deadlines.', 'Bears on safety in real care or on the law. Checked first.'];
  D.riskOf = function (sid, key) { if (HIGH.test(sid || '') || HIGHSEC.test(key || '')) return 3; return D.tier && D.tier(sid || '') === 1 ? 2 : 1; };
  if (D.stamp && !D.stamp.m28) {
    var st0 = D.stamp;
    D.stamp = function (id, what) { return String(st0.apply(this, arguments)).replace('<div class="stamp noprint">', '<div class="stamp noprint" data-sid="' + esc(id || '') + '">'); };
    D.stamp.m28 = true;
  }
  function rkPass() {
    Array.prototype.forEach.call(document.querySelectorAll('.stamp:not([data-rk])'), function (s) {
      var sid = s.getAttribute('data-sid') || '', sec = s.closest('section[id]'), key = file + '#' + (sec ? sec.id : '');
      var k = D.riskOf(sid, key), reviewed = !!((CFG.credits || {})[sid] || {}).r;
      s.setAttribute('data-rk', k);
      var sp = document.createElement('span'); sp.className = 'rk rk' + k; sp.title = RKT[k]; sp.textContent = 'Risk class: ' + RKN[k];
      var btn = s.querySelector('[data-report]'); s.insertBefore(sp, btn || null);
      var direct = sec && (s.parentNode === sec || s.classList.contains('stampdef') || (s.parentNode && s.parentNode.parentNode === sec && s.parentNode.hasAttribute('data-stamp')));
      var own = sec && (sec.querySelector('[data-held]') || /^(rc\.play|cards)$/.test(sid));   /* a section that already holds back its own risky parts keeps doing so */
      if (CFG.withhold && k === 3 && !reviewed && direct && !own && !NOHOLD.test(key) && !sec.classList.contains('rkheld')) {
        sec.classList.add('rkheld');
        var n = document.createElement('div'); n.className = 'note warn rknote';
        n.innerHTML = '<p><b>Held back until a teacher has checked it.</b> This part bears on safety in real care or on the law, and no reviewer has been recorded for it yet. Follow your consultant, your unit\'s protocols and the law.</p>';
        var h = sec.querySelector('h2'); if (h && h.parentNode === sec) sec.insertBefore(n, h.nextSibling); else sec.insertBefore(n, sec.firstChild);
      }
    });
  }
  var rkT = 0; function rkSoon() { if (!rkT) rkT = setTimeout(function () { rkT = 0; rkPass(); }, 80); }
  later(function () { rkPass(); try { new MutationObserver(rkSoon).observe(document.querySelector('main') || document.body, { childList: true, subtree: true }); } catch (e) {} });

  /* ================= 4. Seen today in the phone bar, and a line for the day on the home page (PG) ================= */
  if (!FA) later(function () {
    var bb = document.querySelector('nav.botbar');
    if (bb && !bb.querySelector('[data-bbl="seen"]')) {
      var a = document.createElement('a'); a.href = 'seen.html'; a.setAttribute('data-bbl', 'seen');
      if (file === 'seen.html') a.setAttribute('aria-current', 'page');
      a.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span>Seen today</span>';
      var home = bb.querySelector('a[href="index.html"]'); bb.insertBefore(a, home ? home.nextSibling : bb.firstChild); bb.classList.add('has5');
    }
    if (file !== 'index.html' || !own() || $('dayStrip')) return;
    var P = D.getProfile && D.getProfile(); if (!P || !P.join || P.example || !D.milestones) return;
    var t = D.today(), k = D.monthOf(P, t), L = D.courseMonths ? D.courseMonths(P) : 36;
    if (k < 1 || k > L) return;
    var ms = D.milestones(P), open = ms.filter(function (m) { return D.msStatus(m, P, t) !== 'done'; });
    var late = open.filter(function (m) { return D.msStatus(m, P, t) === 'late'; }), next = open.filter(function (m) { return m.d >= t; })[0], post = D.postingAt(P, k);
    var el = document.createElement('p'); el.className = 'resume daystrip'; el.id = 'dayStrip';
    el.innerHTML = '<b>Month ' + k + ' of ' + L + '</b>' + (post ? ' \u00b7 ' + esc(post.n) : '') +
      (next ? ' \u00b7 Next: <a href="planner.html#plan">' + esc(next.t) + '</a>, ' + esc(D.fmt(next.d)) : '') +
      (late.length ? ' \u00b7 <a href="planner.html#plan">' + late.length + (late.length === 1 ? ' date has' : ' dates have') + ' passed</a>' : '') + ' \u00b7 <a href="seen.html">Seen today</a>';
    var at = $('resume'); if (at && at.parentNode) at.parentNode.insertBefore(el, at);
  });

  /* ================= 5. The year's programme: the example numbers, one teacher, or an empty form (Faculty) ================= */
  if (FA) document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#apOne, #apZero'); if (!b) return;
    var set = b.id === 'apOne' ? { apFac: 1, apR1: 1, apR2: 0, apR3: 0, apSlots: '1' } : { apFac: 0, apR1: 0, apR2: 0, apR3: 0 };
    Object.keys(set).forEach(function (k) { var el = $(k); if (!el) return; el.value = String(set[k]); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); });
    var f = $('apFac'); if (f) f.focus();
    toast(b.id === 'apOne' ? 'One teacher, one first-year resident, one session a week' : 'Emptied. Put in your own numbers');
  });

  /* ================= 6. What was lost, and how it is recovered (Faculty, Department Builder) ================= */
  if (FA) later(function () {
    var box = $('ldBox'); if (!box) return;
    var ST = [['owed', 'Still to recover'], ['post', 'Postponed to a new date'], ['repl', 'Replaced by another session'], ['none', 'Will not be recovered']];
    var acts = ((window.DWWF_T || {}).lostActs || []).slice();
    var L = get('lostdebt', []); if (!Array.isArray(L)) L = [];
    L = L.filter(function (x) { return x && typeof x === 'object' && !Array.isArray(x); }).map(function (x) { return { m: /^\d{4}-\d{2}$/.test(x.m || '') ? x.m : '', a: String(x.a || '').slice(0, 80), w: String(x.w || '').slice(0, 120), s: ['owed', 'post', 'repl', 'none'].indexOf(x.s) >= 0 ? x.s : 'owed', dt: D.parseD(x.dt || '') ? x.dt : '', r: String(x.r || '').slice(0, 160) }; });
    function save() { put('lostdebt', L); }
    function name(s) { for (var i = 0; i < ST.length; i++) if (ST[i][0] === s) return ST[i][1]; return ST[0][1]; }
    function paint() {
      var t = D.iso(D.today()), owed = L.filter(function (x) { return x.s === 'owed'; }), post = L.filter(function (x) { return x.s === 'post'; }), passed = post.filter(function (x) { return x.dt && x.dt < t; });
      var oldest = owed.map(function (x) { return x.m; }).filter(Boolean).sort()[0];
      box.innerHTML = '<div class="fform"><div class="fgrid">' +
        '<div class="field"><label for="ldM">Month it was lost</label><input id="ldM" type="month" value="' + esc(t.slice(0, 7)) + '"></div>' +
        '<div class="field"><label for="ldA">What kind of session</label>' + (acts.length ? '<select id="ldA">' + acts.map(function (a) { return '<option>' + esc(a) + '</option>'; }).join('') + '</select>' : '<input id="ldA" maxlength="80">') + '</div>' +
        '<div class="field"><label for="ldW">The topic<span class="hint">Optional. No names.</span></label><input id="ldW" maxlength="120"></div>' +
        '<div class="field"><label for="ldS">Where it stands</label><select id="ldS">' + ST.map(function (s) { return '<option value="' + s[0] + '">' + esc(s[1]) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="ldDt">New date<span class="hint">If it was postponed</span></label><input id="ldDt" type="date"></div>' +
        '<div class="field"><label for="ldR">Replaced by, or why not<span class="hint">If it was replaced, or will not be recovered</span></label><input id="ldR" maxlength="160"></div></div>' +
        '<div class="row"><button type="button" class="primary" id="ldAdd">Add to the list</button></div></div>' +
        (L.length ? '<p id="ldSay" aria-live="polite" style="margin-top:14px"><b>' + L.length + ' on the list.</b> Still to recover: ' + owed.length + (oldest ? ' (the oldest from ' + esc(D.fmtMY(D.parseD(oldest + '-01'))) + ')' : '') + '. Postponed: ' + post.length + (passed.length ? ', of which ' + passed.length + (passed.length === 1 ? ' has a date that has passed' : ' have dates that have passed') : '') + '. Replaced: ' + L.filter(function (x) { return x.s === 'repl'; }).length + '. Will not be recovered: ' + L.filter(function (x) { return x.s === 'none'; }).length + '.</p>' +
          '<div class="scroll"><table class="stack"><thead><tr><th>Month</th><th>Session</th><th>Where it stands</th><th></th></tr></thead><tbody>' +
          L.slice().sort(function (a, b) { return (a.m || '').localeCompare(b.m || ''); }).map(function (x) {
            var i = L.indexOf(x);
            return '<tr><td data-l="Month">' + esc(x.m ? D.fmtMY(D.parseD(x.m + '-01')) : '') + '</td><td data-l="Session">' + esc(x.a || '') + (x.w ? ': ' + esc(x.w) : '') + '</td><td data-l="Where it stands"><select data-ld="' + i + '" aria-label="Where it stands: ' + esc(x.a || '') + '">' + ST.map(function (s) { return '<option value="' + s[0] + '"' + (x.s === s[0] ? ' selected' : '') + '>' + esc(s[1]) + '</option>'; }).join('') + '</select>' +
              (x.s === 'post' && x.dt ? '<div class="small' + (x.dt < t ? ' flag' : ' muted') + '">' + (x.dt < t ? 'Date passed: ' : 'New date: ') + esc(fmtD(x.dt)) + '</div>' : '') + (x.r ? '<div class="small muted">' + esc(x.r) + '</div>' : '') + '</td>' +
              '<td><button type="button" class="link small" data-ldx="' + i + '">Remove</button></td></tr>';
          }).join('') + '</tbody></table></div><div class="row" style="margin-top:10px"><button type="button" id="ldWord">Download Word file</button><button type="button" id="ldClear">Clear the list</button></div>'
          : '<p class="muted" style="margin-top:12px">Nothing on the list yet. Add a session that was lost, and say where it stands.</p>');
    }
    box.addEventListener('change', function (e) { var i = e.target.getAttribute('data-ld'); if (i === null || !L[+i]) return; L[+i].s = e.target.value; save(); paint(); });
    box.addEventListener('click', async function (e) {
      var t = e.target;
      if (t.id === 'ldAdd') {
        var a = ($('ldA').value || '').trim(), w = ($('ldW').value || '').trim(), r = ($('ldR').value || '').trim();
        if (!a) { toast('Say what kind of session was lost'); return; }
        if (idBad(w) || idBad(r)) { toast('Leave out numbers that could identify a person'); return; }
        L.push({ m: $('ldM').value || '', a: a, w: w, s: $('ldS').value, dt: $('ldDt').value || '', r: r }); save(); paint(); toast('Added'); return;
      }
      if (t.hasAttribute('data-ldx')) { L.splice(+t.getAttribute('data-ldx'), 1); save(); paint(); return; }
      if (t.id === 'ldWord') {
        var b = [{ h: 1, t: 'Lost teaching: what is recovered' }, { p: 'Kept by the department. Residents are not asked to make up teaching the institution did not provide.' }];
        ST.forEach(function (s) { var g = L.filter(function (x) { return x.s === s[0]; }); if (!g.length) return; b.push({ h: 2, t: s[1] }); g.forEach(function (x) { b.push({ li: (x.m ? D.fmtMY(D.parseD(x.m + '-01')) + ': ' : '') + x.a + (x.w ? ', ' + x.w : '') + (x.dt ? '. New date ' + fmtD(x.dt) : '') + (x.r ? '. ' + x.r : '') }); }); });
        D.saveFile('Lost teaching recovery list.docx', D.docx(b)); return;
      }
      if (t.id === 'ldClear' && await D.confirmBox('Clear the list?', 'Every item will be removed from this device.', 'Clear')) { L = []; save(); paint(); }
    });
    paint();
  });

  /* ================= 7. Fit it to your training (PG), and Where you are as a teacher (Faculty) =================
     A private two-minute questionnaire that suggests a starting set of rooms. It never asks for the name of a college and never rates one. Kept on this device. */
  var FIT = FA ? {
    key: 'fitf', title: 'Where you are as a teacher',
    q: [
      ['role', 'Your part in teaching', 'r', ['New to teaching residents', 'An experienced teacher', 'Head of a department or unit', 'A senior resident who teaches', 'Mostly a thesis guide or examiner']],
      ['many', 'Teachers in your department', 'r', ['Several of us', 'Two or three', 'I am the only one']],
      ['time', 'Time for teaching', 'r', ['Protected time most weeks', 'Squeezed between clinics', 'Almost none']],
      ['want', 'What you want to do first (up to three)', 'c', ['Plan sessions', 'Observe residents and give feedback', 'Guide a thesis', 'Help a resident who is struggling', 'Examine or set papers', 'Build the department\'s programme', 'Develop myself as a teacher']]
    ],
    out: function (a) {
      var L = [], add = function (u, t, why) { if (!L.some(function (x) { return x[0] === u; })) L.push([u, t, why]); };
      var role = a.role || '', many = a.many || '', time = a.time || '', want = a.want || [];
      if (/^New/.test(role)) add('academy.html#first100', 'Teacher\'s Academy: First 100 days', 'a plan for your first months as a teacher');
      if (/^Head/.test(role)) { add('department.html#check', 'Department Builder: Self-check', 'where the department stands, in twenty minutes'); add('department.html#programme', 'Department Builder: The year\'s programme', 'a year of sessions and a roster'); }
      if (/^A senior/.test(role)) add('academy.html#senior', 'Teacher\'s Academy: Senior residents', 'twelve weeks from resident to teacher');
      if (/^Mostly/.test(role)) { add('research.html#first', 'Research Guides\' Desk: Your first student', 'the first meeting and every stage'); add('exams.html#examiner', 'Examiner\'s Room: Being an examiner', 'before, during and after'); }
      if (/only one/.test(many)) { add('commons.html#solo', 'Faculty Commons: The only one', 'teaching when nobody shares the work'); add('department.html#resources', 'Department Builder: Few resources', 'what to keep when there is little'); }
      if (/^Squeezed|^Almost/.test(time)) { add('teaching.html#time', 'Teaching Studio: How much time?', 'what to do with two, five or fifteen minutes'); add('teaching.html#opd', 'Teaching Studio: A busy OPD', 'teaching in a crowded clinic'); }
      var W = { 'Plan sessions': ['teaching.html#build', 'Teaching Studio: Plan a session', 'a timed plan for any topic'], 'Observe residents and give feedback': ['assessment.html#observe', 'Assessment Lab: Observe', 'the two-minute card, or a full form'],
        'Guide a thesis': ['research.html#stages', 'Research Guides\' Desk: Each stage', 'what to ask at each stage'], 'Help a resident who is struggling': ['development.html#stalls', 'Resident Development: When progress stalls', 'explore the difficulty, then plan together'],
        'Examine or set papers': ['exams.html#blueprint', 'Examiner\'s Room: Blueprint', 'what the paper should cover'], 'Build the department\'s programme': ['department.html#programme', 'Department Builder: The year\'s programme', 'a year of sessions and a roster'],
        'Develop myself as a teacher': ['academy.html#reflect', 'Teacher\'s Academy: Reflection', 'a debrief, and one small change'] };
      want.slice(0, 3).forEach(function (w) { if (W[w]) add(W[w][0], W[w][1], W[w][2]); });
      if (L.length < 3) { add('teaching.html#build', 'Teaching Studio: Plan a session', 'a timed plan for any topic'); add('assessment.html#observe', 'Assessment Lab: Observe', 'the two-minute card'); }
      return L.slice(0, 6);
    }
  } : {
    key: 'fit', title: 'Fit it to your training',
    q: [
      ['course', 'Your course', 'r', ['MD Psychiatry', 'DNB after MBBS', 'DNB after a diploma', 'DPM']],
      ['stage', 'Where you are in it', 'r', ['Just joined', 'In the first year', 'In the middle', 'In the final months']],
      ['teach', 'Teaching where you train', 'r', ['Regular sessions most weeks', 'Some, but irregular', 'Rarely or none']],
      ['ask', 'Someone to ask', 'r', ['Several teachers', 'One or two', 'Hard to reach']],
      ['miss', 'Postings that are hard to get where you train', 'c', ['Child and adolescent', 'Addiction', 'Consultation-liaison', 'Neurology', 'Community', 'Forensic or psychiatric hospital', 'Clinical psychology']],
      ['most', 'What weighs most right now', 'r', ['The thesis', 'The examination', 'Clinical work and nights on call', 'Keeping my record', 'Feeling behind', 'How I am coping']]
    ],
    out: function (a) {
      /* the first of each kind goes in first, in order of urgency; the second ones fill what room is left (seven at most) */
      var A = [], B = [];
      var M = { 'The thesis': ['thesis.html#feasibility', 'Thesis Navigator: Feasibility check', 'start, or restart, the thesis from what is possible'], 'The examination': ['atlas.html#writing', 'Past Paper Atlas: Answer writing', 'answers planned and marked the way examiners mark'],
        'Clinical work and nights on call': ['postings.html#emer', 'Posting guides: Emergency and on-call', 'the first hour of the common emergencies'], 'Keeping my record': ['record.html#log', 'My record: Log an activity', 'a line a day, ready for your logbook'],
        'Feeling behind': ['seen.html#restart', 'Seen today: A focused week', 'one week, planned from where you are'], 'How I am coping': ['seen.html#hard', 'Seen today: When the training is the hard part', 'what helps, and where to find help'] };
      if (M[a.most]) A.push(M[a.most]);
      if (/diploma|DPM/.test(a.course || '')) A.push(['planner.html#two', 'My 36 Months: A two-year course', 'a plan laid out over 24 months']);
      if ((a.miss || []).length) { A.push(['record.html#activities', 'My record: Activities and exposure', 'mark what is not available where you train, and what to do about it']); B.push(['planner.html#apply', 'My 36 Months: Applications', 'observerships and electives elsewhere']); }
      var ST = { 'Just joined': [['seen.html#first', 'Seen today: Before your first', 'before the first night, ward round and OPD'], ['common.html#first30', 'With your teachers: First 30 days', 'what to settle with your teachers'], ['planner.html#plan', 'My 36 Months: My plan', 'your dates, worked back from the exam']],
        'In the final months': [['atlas.html#mock', 'Past Paper Atlas: Mock paper', 'a paper against the clock'], ['cases.html#timer', 'Case Studio: Long-case timer', 'the long case in the time allowed'], ['planner.html#after', 'My 36 Months: After residency', 'the first hundred days after the result']] };
      var st = ST[a.stage]; if (st) { A.push(st[0]); B.push(st[1], st[2]); }
      if (a.teach === 'Rarely or none') { A.push(['academics.html#circles', 'Seminar in a Box: Batch Circles', 'teach each other, with a kit for every session']); B.push(['academics.html#openclinic', 'Seminar in a Box: Open Clinic', 'a case discussion across colleges']); }
      if (a.teach === 'Some, but irregular') A.push(['academics.html#calendar', 'Seminar in a Box: Calendar', 'the kits that fit the seminars you get']);
      if (a.ask === 'Hard to reach') { A.push(['common.html#observe', 'With your teachers: Be observed', 'a two-minute card a busy teacher can fill in']); B.push(['common.html#group', 'With your teachers: A case group', 'a group of residents that meets without a teacher']); }
      var L = [], add = function (x) { if (L.length < 7 && !L.some(function (y) { return y[0] === x[0]; })) L.push(x); };
      A.forEach(add);
      var last = ['seen.html', 'Seen today', 'five minutes after work: one topic becomes questions, a log line and a reminder'];
      if (L.length < 7) add(last);
      B.forEach(function (x) { if (L.length < 7) add(x); });
      if (!L.some(function (y) { return y[0] === 'seen.html'; })) { L = L.slice(0, 6); L.push(last); }
      /* the plan's tab is named after the course's length */
      var two = /diploma|DPM/.test(a.course || '');
      return L.map(function (x) { return [x[0], two ? x[1].replace('My 36 Months', 'My 24 Months') : x[1], x[2]]; });
    }
  };
  function fitShow(where) {
    var S = get(FIT.key, null), el = $(where); if (!el) return;
    if (!S || !S.a || !own()) { el.hidden = true; el.innerHTML = ''; return; }
    var L = FIT.out(S.a);
    el.innerHTML = '<h2 style="margin-top:0">' + esc(FA ? 'A starting set of rooms for you' : 'A starting set of rooms for you') + '</h2><ul class="fitlist">' + L.map(function (x) { return '<li><a href="' + esc(x[0]) + '">' + esc(x[1]) + '</a>: ' + esc(x[2]) + '</li>'; }).join('') + '</ul>' +
      '<p class="small muted" style="margin:0">From your answers on ' + esc(fmtD(S.d)) + '. Kept on this device only. <button type="button" class="link" data-fit="open">Change the answers</button> <button type="button" class="link" data-fit="forget">Forget them</button></p>';
    el.hidden = false;
  }
  D.fitOpen = function () {
    var S = get(FIT.key, null) || {}, a = S.a || {};
    if (!FA && !a.course) { var P = D.getProfile && D.getProfile(); if (P && P.course) a.course = { md: 'MD Psychiatry', dnb: 'DNB after MBBS', dnb2: 'DNB after a diploma', dpm: 'DPM' }[P.course]; }
    var body = '<p class="small muted" style="margin-top:0">Two minutes. It never asks for the name of your college and never rates it. ' + (own() ? 'The answers are kept only in this browser, and you can change them at any time.' : 'On a shared device nothing is kept after you close the page.') + '</p>' +
      FIT.q.map(function (q) {
        return '<fieldset class="fitq"><legend>' + esc(q[1]) + '</legend><ul class="napick">' + q[3].map(function (o, i) {
          var on = q[2] === 'c' ? (a[q[0]] || []).indexOf(o) >= 0 : a[q[0]] === o, id = 'fq_' + q[0] + i;
          return '<li><label for="' + id + '"><input type="' + (q[2] === 'c' ? 'checkbox' : 'radio') + '" id="' + id + '" name="fq_' + q[0] + '" value="' + esc(o) + '"' + (on ? ' checked' : '') + '> <span>' + esc(o) + '</span></label></li>';
        }).join('') + '</ul></fieldset>';
      }).join('');
    D.modal(FIT.title, body, [{ label: 'Cancel' }, { label: 'Show my starting rooms', primary: true, fn: function () {
      var ans = {};
      FIT.q.forEach(function (q) {
        var on = Array.prototype.map.call(document.querySelectorAll('input[name="fq_' + q[0] + '"]:checked'), function (x) { return x.value; });
        ans[q[0]] = q[2] === 'c' ? on : (on[0] || '');
      });
      if (ans.want && ans.want.length > 3) { toast('Choose up to three'); return true; }
      put(FIT.key, { a: ans, d: D.iso(D.today()) });
      if (!own()) { var L = FIT.out(ans); setTimeout(function () { D.modal('A starting set of rooms for you', '<ul class="fitlist">' + L.map(function (x) { return '<li><a href="' + esc(x[0]) + '">' + esc(x[1]) + '</a>: ' + esc(x[2]) + '</li>'; }).join('') + '</ul>'); }, 30); }
      fitShow('fitOut');
      var o = $('fitOut'); if (o && !o.hidden) { o.scrollIntoView({ block: 'nearest' }); var l = o.querySelector('a'); if (l) l.focus(); }
    } }]);
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fit], #fitBtn'); if (!b) return;
    var k = b.getAttribute('data-fit') || 'open';
    if (k === 'open') D.fitOpen();
    if (k === 'forget') { try { D.store.del(FIT.key); } catch (x) { put(FIT.key, null); } fitShow('fitOut'); toast('Forgotten'); var f = $('fitBtn'); if (f) f.focus(); }
  });
  if (file === 'index.html') later(function () { fitShow('fitOut'); if (/[?&]fit=1/.test(location.search)) D.fitOpen(); });

  /* ================= 8. Activities: a shared map from the published Indian list =================
     Chauhan VS, Chatterjee K, Prakash J, et al. Identifying entrustable professional activities for postgraduation in psychiatry. Ind Psychiatry J 2022;31(1):49-55.
     A selection of 44 of the activities the authors class as vital, reworded and grouped by the paper's sections. Stable ids: the same id names the same activity
     in both editions. The PG Edition keeps a private record of how far the resident has got with each; the Faculty Edition shows how to observe each.
     Neither ever says who may do what alone: that is the department's decision. */
  var ACTS = [
    ['General psychiatry', 'Simulation can rehearse the words and the order of an assessment. It cannot give you a real person\u2019s silence, distress or changing story, or the judgement of when to stop and call for help.', [
      ['gp.rel', 'Build a working relationship with a patient, with gender sensitivity, confidentiality and boundaries', ['labs.html#talk', 'labs.html#sensitive']],
      ['gp.consent', 'Take informed consent', ['labs.html#ethics', 'thesis.html#ethics']],
      ['gp.hist', 'Take a psychiatric history', ['cases.html#record', 'labs.html#judgment']],
      ['gp.mse', 'Elicit psychopathology and examine the mental state', ['cases.html#phenomenology', 'cases.html#record']],
      ['gp.cog', 'Assess cognition', ['practice.html#scales', 'postings.html#geri']],
      ['gp.form', 'Make a diagnostic and cultural formulation', ['cases.html#formulation', 'labs.html#culture']],
      ['gp.risk', 'Assess risk', ['labs.html#judgment', 'practice.html#notes']],
      ['gp.suicide', 'Assess and manage a person at risk of suicide', ['labs.html#judgment', 'cases.html#play']],
      ['gp.delirium', 'Assess, investigate and manage delirium', ['postings.html#cl', 'postings.html#emer']],
      ['gp.violence', 'Assess and manage violence and aggression', ['postings.html#emer', 'labs.html#ward']],
      ['gp.rxemerg', 'Recognise and manage emergencies caused by psychotropic drugs, such as neuroleptic malignant syndrome and serotonin syndrome', ['postings.html#emer', 'labs.html#rx']],
      ['gp.psyed', 'Explain an illness and its treatment to a patient and to a carer', ['labs.html#talk', 'practice.html#phrases']],
      ['gp.tests', 'Use common rating scales and psychological tests', ['practice.html#scales', 'postings.html#psy']],
      ['gp.research', 'Plan and carry out research', ['thesis.html#feasibility', 'labs.html#research']],
      ['gp.grief', 'Counsel a person who is grieving', ['labs.html#talk']]
    ]],
    ['Neuropsychiatry', 'Reading EEGs and scans can be practised on examples. Examining the nervous system is learnt only on patients, with someone checking what you found.', [
      ['np.exam', 'Examine the nervous system and reach a four-tier diagnosis in a neuropsychiatric syndrome', ['postings.html#neuro', 'labs.html#exam']],
      ['np.illness', 'Assess and manage psychiatric symptoms in head injury, epilepsy, movement disorders and stroke', ['postings.html#neuro', 'postings.html#cl']],
      ['np.tests', 'Order and interpret EEG and neuroimaging, and use what they show', ['postings.html#neuro']]
    ]],
    ['Psychiatric aspects of medical disorders', 'Liaison work is learnt on real referrals: the other team\u2019s question, the ward\u2019s pace and the medical notes.', [
      ['md.medical', 'Assess and manage psychiatric symptoms in endocrine disorders and in cancer', ['postings.html#cl', 'postings.html#med']],
      ['md.donor', 'Assess a person who may donate or receive an organ', ['postings.html#cl']]
    ]],
    ['Adult psychiatry', 'Knowing the guideline is not the same as carrying a treatment through months. Following real patients over time is what a simulation cannot give.', [
      ['ad.alcohol', 'Assess and manage alcohol use disorder, including delirium tremens', ['postings.html#add', 'postings.html#emer']],
      ['ad.subst', 'Assess and manage opioid, cannabis, tobacco and other substance use disorders', ['postings.html#add']],
      ['ad.psychosis', 'Assess and manage schizophrenia, delusional disorder and acute and transient psychotic disorders', ['postings.html#gen', 'cases.html#change']],
      ['ad.mood', 'Assess and manage depression, mania and bipolar disorder', ['postings.html#gen', 'labs.html#year']],
      ['ad.anxiety', 'Assess and manage panic, generalised and phobic anxiety, OCD, PTSD and adjustment disorder', ['postings.html#gen', 'labs.html#skills']],
      ['ad.somatic', 'Assess and manage somatoform disorders and sexual dysfunction without an organic cause', ['postings.html#cl', 'postings.html#gen']]
    ]],
    ['Child and adolescent psychiatry', 'Talking with a child and the family together, and with a school, needs real families and a supervisor\u2019s feedback.', [
      ['ch.dev', 'Recognise and manage the psychosocial problems of normal development, such as school refusal and sibling rivalry', ['postings.html#cap']],
      ['ch.ndd', 'Assess and plan care for intellectual disability, autism and hyperkinetic disorder', ['postings.html#cap', 'practice.html#paperwork']]
    ]],
    ['Old age psychiatry', 'Assessing cognition in an older person with poor hearing, poor sight or a different language needs real patients.', [
      ['ge.dementia', 'Assess and manage mild cognitive impairment and dementia', ['postings.html#geri']],
      ['ge.late', 'Assess and manage psychiatric disorders in older people', ['postings.html#geri']]
    ]],
    ['Treatments', 'Prescribing reasoning can be practised. Adjusting a real dose, watching for adverse effects and keeping a patient engaged cannot; psychotherapy and ECT need supervised practice with patients.', [
      ['tx.prescribe', 'Prescribe antidepressants, antipsychotics, mood stabilisers, sedatives and anticraving drugs: titrate the dose, check adherence and watch for adverse effects', ['labs.html#rx']],
      ['tx.special', 'Prescribe for children, for older people, and for people with liver or kidney disease', ['labs.html#rx', 'postings.html#cl']],
      ['tx.brief', 'Give a brief intervention and motivational enhancement therapy', ['postings.html#add', 'labs.html#skills']],
      ['tx.therapy', 'Deliver behaviour therapy, group therapy and family therapy', ['labs.html#skills', 'cases.html#therapy']],
      ['tx.ect', 'Give ECT', ['postings.html#gen']]
    ]],
    ['Community psychiatry', 'Rehabilitation and outreach are learnt by doing them with a team, in the community.', [
      ['co.rehab', 'Plan psychosocial rehabilitation for a person with mental illness', ['postings.html#comm']],
      ['co.outreach', 'Plan and run community outreach and school mental health work', ['postings.html#comm', 'postings.html#drp']]
    ]],
    ['Forensic psychiatry and ethics', 'Paperwork can be rehearsed. A real assessment for a court or a certificate needs a senior\u2019s supervision and the law as it stands.', [
      ['fo.mhca', 'Work within the Mental Healthcare Act, 2017', ['practice.html#paperwork', 'labs.html#ethics']],
      ['fo.law', 'Assess and document as the NDPS Act, the POCSO Act and the Juvenile Justice Act require', ['labs.html#sensitive', 'postings.html#foren']],
      ['fo.disab', 'Assess for a disability certificate under the RPwD Act, 2016', ['practice.html#paperwork']],
      ['fo.court', 'Assess criminal responsibility on referral, assess testamentary capacity, and give an opinion as an expert witness', ['postings.html#foren']],
      ['fo.ethics', 'Keep to professional ethics, and prevent negligence', ['labs.html#ethics', 'common.html#after']],
      ['fo.reseth', 'Carry out research within the rules of research ethics', ['thesis.html#ethics']]
    ]],
    ['Special populations', 'Care in pregnancy and after birth needs real patients and joint work with obstetric teams.', [
      ['sp.perinatal', 'Assess and manage psychiatric symptoms in pregnancy and while breastfeeding', ['postings.html#cl', 'labs.html#rx']]
    ]]
  ];
  D.ACTS28 = ACTS;
  var XP = [['', 'Not yet'], ['seen', 'Watched a senior do it'], ['prac', 'Practised it, not yet with a patient'], ['sup', 'Done under direct supervision'], ['fb', 'Had feedback and acted on it'], ['na', 'Not available where I train']];
  var XPS = { '': 'Not yet', seen: 'Watched', prac: 'Practised', sup: 'Done under supervision', fb: 'Feedback acted on', na: 'Not available here' };
  var ROOMN = { 'labs.html': 'Skills Lab', 'cases.html': 'Case Studio', 'practice.html': 'Practice toolkit', 'postings.html': 'Posting guides', 'thesis.html': 'Thesis Navigator', 'common.html': 'With your teachers', 'record.html': 'My record' };
  function linkName(u) { var p = u.split('#'), r = ROOMN[p[0]] || p[0]; return r + (p[1] ? ': ' + p[1] : ''); }
  var TABN = /*TABN28*/{}/*TABN28*/;   /* the tab and guide names, written in by the build from the pages themselves */
  function tabName(u) { return TABN[u] || linkName(u); }
  if (!FA) later(function () {
    var box = $('xpBox'); if (!box) return;
    var S = get('exposure', {}); if (!S || typeof S !== 'object') S = {};
    function count() { var c = {}; XP.forEach(function (x) { c[x[0]] = 0; }); ACTS.forEach(function (g) { g[2].forEach(function (a) { var s = (S[a[0]] || {}).s || ''; c[s] = (c[s] || 0) + 1; }); }); return c; }
    function paint(openG) {
      var c = count();
      box.innerHTML = '<p class="xpsum" aria-live="polite">' + XP.map(function (x) { return '<span class="badge ' + (x[0] === 'na' ? 'warn' : x[0] === '' ? 'sug' : 'ok') + '">' + esc(XPS[x[0]]) + ': ' + (c[x[0]] || 0) + '</span>'; }).join(' ') + '</p>' +
        '<p class="small xphow">For an activity not yet begun: ask to watch it, then to be watched doing it (<a href="common.html#observe">With your teachers: Be observed</a>), and practise it in the rooms named under it. ' +
        'The steps are those of the <a href="#passport">Competency passport</a>, where a supervisor\'s review can be recorded too.</p>' +
        ACTS.map(function (g, gi) {
          var n = g[2].filter(function (a) { var s = (S[a[0]] || {}).s || ''; return s && s !== 'na'; }).length;
          return '<details class="xpg" data-g="' + gi + '"' + (openG === gi ? ' open' : '') + '><summary>' + esc(g[0]) + ' <span class="badge sug">' + n + ' of ' + g[2].length + ' begun</span></summary><div>' +
            '<ol class="xplist">' + g[2].map(function (a) {
              var r = S[a[0]] || {}, s = r.s || '', id = 'xp_' + a[0].replace('.', '_');
              return '<li><label for="' + id + '">' + esc(a[1]) + '</label><div class="row" style="gap:8px;align-items:center"><select id="' + id + '" data-xp="' + esc(a[0]) + '">' + XP.map(function (x) { return '<option value="' + x[0] + '"' + (s === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>' +
                (r.d ? '<span class="small muted">' + esc(fmtD(r.d)) + '</span>' : '') + '</div>' +
                '<div class="xpgap small">Practise: ' + a[2].map(function (u) { return '<a href="' + esc(u) + '">' + esc(tabName(u)) + '</a>'; }).join(', ') + '.' +
                (s === 'na' ? ' <b>Not available is about where you train, not about you.</b> Ask your department about a posting, an observership or a joint session elsewhere (<a href="planner.html#apply">My plan: Applications</a>).' : '') + '</div></li>';
            }).join('') + '</ol><p class="small muted xpsim"><b>What practice here cannot replace.</b> ' + esc(g[1]) + '</p></div></details>';
        }).join('') +
        '<div class="row" style="margin-top:14px"><button type="button" id="xpWord">Download Word file</button><button type="button" id="xpClear">Clear the map</button></div>';
    }
    box.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-xp'); if (!k) return;
      if (e.target.value) S[k] = { s: e.target.value, d: D.iso(D.today()) }; else delete S[k];
      put('exposure', S); var g = e.target.closest('details'); paint(g ? +g.getAttribute('data-g') : -1);
      var el = $(e.target.id); if (el) el.focus();
    });
    box.addEventListener('click', async function (e) {
      if (e.target.id === 'xpWord') {
        var b = [{ h: 1, t: 'Activities and exposure' }, { p: 'How far I have got with each activity, by my own account. From the vital activities listed by Chauhan and colleagues (Ind Psychiatry J 2022;31:49-55), reworded. Who may do what alone is decided by my department, not by this record.' }];
        ACTS.forEach(function (g) { b.push({ h: 2, t: g[0] }); g[2].forEach(function (a) { var r = S[a[0]] || {}; b.push({ li: a[1] + ': ' + XPS[r.s || ''] + (r.d ? ' (' + fmtD(r.d) + ')' : '') }); }); });
        D.saveFile('My activities and exposure.docx', D.docx(b)); return;
      }
      if (e.target.id === 'xpClear' && await D.confirmBox('Clear the map?', 'Every activity goes back to Not yet, on this device.', 'Clear')) { S = {}; put('exposure', S); paint(-1); }
    });
    paint(-1);
  });
  if (FA) later(function () {
    var box = $('amBox'); if (!box) return;
    box.innerHTML = ACTS.map(function (g) {
      return '<details class="xpg"><summary>' + esc(g[0]) + ' <span class="badge sug">' + g[2].length + '</span></summary><div><ul class="amlist">' + g[2].map(function (a) {
        return '<li><span>' + esc(a[1]) + '</span> <a class="small" href="assessment.html#observe:a=' + encodeURIComponent(a[1]) + '">Observe it</a></li>';
      }).join('') + '</ul><p class="small muted xpsim"><b>What simulation cannot replace.</b> ' + esc(g[1]) + '</p></div></details>';
    }).join('');
  });

  if (FA && file === 'assessment.html') {
    var amFill = function () {
      var m = /^#observe:a=(.*)$/.exec(location.hash || ''); if (!m || !$('omSkill')) return;
      var w = ''; try { w = decodeURIComponent(m[1]).slice(0, 200); } catch (e) { w = ''; }
      if (!w || idBad(w)) return;
      $('omSkill').value = w; if ($('omMsg')) $('omMsg').textContent = 'From the activities map: ' + w + '. Watch for two minutes, then fill in the rest.';
    };
    later(amFill); window.addEventListener('hashchange', amFill);
  }

  /* ================= 9. A reasoning sheet for any case (PG, Case Studio). Nothing is kept. ================= */
  if (!FA) later(function () {
    var box = $('rsBox'); if (!box) return;
    var F = [
      ['one', 'The case in one line', 'i', 'Age group, sex, setting and the main problem. No name, initials or numbers.'],
      ['fit', 'What fits your working diagnosis', 'a', ''],
      ['not', 'What does not fit, or is not yet explained', 'a', 'The finding you would rather ignore is often the important one.'],
      ['else', 'What else could it be? At least three', 'a', 'Include one you think unlikely.'],
      ['miss', 'What must not be missed', 'a', 'A medical cause, delirium, intoxication or withdrawal, and risk to the person or to others.'],
      ['change', 'What would change your mind', 'a', ''],
      ['decide', 'The question, examination or test that would decide', 'i', ''],
      ['dx', 'Your working diagnosis', 'i', ''],
      ['sure', 'How sure you are', 's', ['Not sure', 'Fairly sure', 'Sure']],
      ['next', 'What you will check next, and with whom', 'a', '']
    ];
    var CK = ['I have looked for a medical cause', 'I have asked about alcohol and other substances', 'I have thought about risk', 'I have told my senior what I am unsure of'];
    box.innerHTML = '<div class="fform">' + F.map(function (f) {
      var id = 'rs_' + f[0], lab = '<label for="' + id + '">' + esc(f[1]) + (f[2] !== 's' && f[3] ? '<span class="hint">' + esc(f[3]) + '</span>' : '') + '</label>';
      if (f[2] === 's') return '<div class="field">' + lab + '<select id="' + id + '"><option value=""></option>' + f[3].map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select></div>';
      return '<div class="field">' + lab + (f[2] === 'a' ? '<textarea id="' + id + '" rows="' + (f[0] === 'else' ? 3 : 2) + '"></textarea>' : '<input id="' + id + '" maxlength="200">') + '</div>';
    }).join('') + '<fieldset class="fitq"><legend>Before you act</legend><ul class="napick">' + CK.map(function (c, i) { return '<li><label for="rsck' + i + '"><input type="checkbox" id="rsck' + i + '"> <span>' + esc(c) + '</span></label></li>'; }).join('') + '</ul></fieldset>' +
      '<p class="small muted" id="rsWarn" role="status"></p><div class="row"><button type="button" id="rsCopy">Copy as text</button><button type="button" id="rsWord">Download Word file</button><button type="button" id="rsPrint">Print</button><button type="button" id="rsClear">Clear</button></div>' +
      '<p class="small muted" style="margin:8px 0 0">Nothing here is kept: close the page and it is gone. It is for your thinking and your senior\'s, not the patient\'s file.</p></div>';
    function lines(word) {
      var L = []; F.forEach(function (f) { var v = ($('rs_' + f[0]).value || '').trim(); if (v) { if (word) { L.push({ h: 2, t: f[1] }); L.push({ p: v }); } else L.push(f[1] + ': ' + v); } });
      var ck = CK.filter(function (c, i) { return $('rsck' + i).checked; });
      if (ck.length) { if (word) { L.push({ h: 2, t: 'Before acting' }); ck.forEach(function (c) { L.push({ li: c }); }); } else L.push('Before acting: ' + ck.join('; ')); }
      return L;
    }
    function bad() { var all = F.map(function (f) { return $('rs_' + f[0]).value || ''; }).join(' '); if (idBad(all)) { $('rsWarn').textContent = 'Something you typed looks like a hospital number or another identifier. Take it out before you copy or save.'; return true; } $('rsWarn').textContent = ''; return false; }
    box.addEventListener('click', function (e) {
      var id = e.target.id;
      if (id === 'rsCopy') { if (bad()) return; var L = lines(false); if (!L.length) { toast('Nothing written yet'); return; } D.copy('Reasoning sheet\n' + L.join('\n')); }
      if (id === 'rsWord') { if (bad()) return; var B = lines(true); if (!B.length) { toast('Nothing written yet'); return; } D.saveFile('Reasoning sheet.docx', D.docx([{ h: 1, t: 'Reasoning sheet' }].concat(B))); }
      if (id === 'rsPrint') { if (bad()) return; D.printPage(); }
      if (id === 'rsClear') { F.forEach(function (f) { $('rs_' + f[0]).value = ''; }); CK.forEach(function (c, i) { $('rsck' + i).checked = false; }); $('rsWarn').textContent = ''; $('rs_one').focus(); }
    });
    box.addEventListener('input', function () { bad(); });
  });

  /* ================= 10. Check the claim (PG, Skills Lab): fictional abstracts and chatbot answers, each with one main fault ================= */
  var CLAIMS = [
    { t: 'An abstract', x: 'In a randomised trial of 600 adults with remitted depression, adding drug Z halved relapse at one year (relative risk 0.50, 95% CI 0.25 to 0.98). Drug Z should be offered to everyone in remission.', q: 'What is the main problem?',
      o: ['The confidence interval is too wide to mean anything', 'Only the relative risk is given. If relapse fell from 8% to 4%, about 25 people must take it for a year to prevent one relapse, and the harms are not weighed', 'A trial of 600 people is too small to show anything'], c: 1,
      e: 'Halving a risk sounds large whatever the starting point. Ask for the absolute risks in each group, and work out the number needed to treat (one divided by the absolute difference: 1 / 0.04 = 25). Then weigh that against the harms, which the abstract does not mention.' },
    { t: 'An abstract', x: 'Eight weeks of the supplement raised serum BDNF by 30% compared with placebo (p = 0.01). The supplement is an effective treatment for depression.', q: 'What is the main problem?',
      o: ['A change in a blood marker is reported as if it were improvement in depression', 'Eight weeks is too long for a trial of depression', 'A p value of 0.01 is not significant'], c: 0,
      e: 'BDNF is a surrogate: a laboratory marker, not the outcome a patient feels. A treatment can move a marker without helping anyone. Look for the outcomes that matter (symptoms on a validated scale, remission, function) and check whether they changed.' },
    { t: 'An abstract', x: 'The new psychotherapy did not reduce symptoms more than usual care (difference 0.8 points, p = 0.41). In women under 30, however, it was clearly superior (p = 0.03).', q: 'What is the main problem?',
      o: ['Women under 30 were probably too few to include', 'A subgroup result is offered as the finding when the main comparison showed no difference', 'Usual care is a poor comparison'], c: 1,
      e: 'When a trial finds no overall difference, a "significant" subgroup is often chance: test enough subgroups and one will cross p = 0.05. Ask whether the subgroup was named before the trial, whether the difference between subgroups was tested formally, and whether it has been found again.' },
    { t: 'An abstract', x: 'In a survey of 1,200 students, those who meditated daily had fewer depressive symptoms. Daily meditation prevents depression in students.', q: 'What is the main problem?',
      o: ['A survey of 1,200 is too small', 'An association from a cross-sectional survey is reported as cause and effect', 'Depressive symptoms cannot be measured by questionnaire'], c: 1,
      e: 'Students who are already less depressed may find it easier to meditate, and other things (sleep, money, support) may drive both. A survey at one point in time shows that two things go together, not which causes which. "Prevents" needs a trial.' },
    { t: 'An abstract', x: 'The intervention showed a trend towards benefit (p = 0.09) and is promising for clinical practice.', q: 'What is the main problem?',
      o: ['A result that did not meet the trial\u2019s own test is described as a benefit', 'p = 0.09 proves that there is no effect', 'The abstract should give a p value to three decimal places'], c: 0,
      e: '"A trend towards benefit" is spin. The honest reading is that the trial did not show a difference; it neither proves benefit nor rules it out. Look at the confidence interval: it will include no effect, and may include harm.' },
    { t: 'An abstract', x: 'Twenty patients with severe OCD received the new programme. Their scores fell by 40% over twelve weeks. The programme is highly effective.', q: 'What is the main problem?',
      o: ['There is no comparison group, so improvement from time, attention and regression to the mean cannot be separated from the programme', 'Twelve weeks is too short for OCD', 'OCD scores cannot fall by 40%'], c: 0,
      e: 'People are often enrolled when their symptoms are at their worst, and many improve anyway. Without a comparison group, a fall in scores tells you that patients got better, not that the programme made them better.' },
    { t: 'A chatbot\u2019s answer', x: '"Yes. Rao and Menon (2021, Southern Journal of Mood Disorders, 9:112\u20138) showed that the drug doubles remission rates in Indian patients." (Fictional: this reference does not exist; it was invented for this exercise.)', q: 'What should you do before using this?',
      o: ['Cite it: the details look complete', 'Find the paper yourself, in PubMed or the journal, and read it; a reference that cannot be found must not be used', 'Ask the chatbot whether it is sure'], c: 1,
      e: 'Chatbots can produce references that look real and do not exist, or attach real authors to claims they never made. Asking the chatbot again is not a check. Find the paper, read at least the abstract and the result, and cite only what you have read.' },
    { t: 'A chatbot\u2019s answer', x: '"Studies prove that this therapy works for everyone with social anxiety, so you can tell the patient it will definitely help."', q: 'What is the main problem?',
      o: ['Nothing: the therapy is well studied', 'It turns average effects in trials into a promise for one patient', 'It should have named the therapy'], c: 1,
      e: 'Trials show average effects across groups, and some people do not respond. "Prove" and "definitely" do not belong in an honest answer about treatment. Tell the patient what the evidence suggests, how likely benefit is, and what happens if it does not help.' }
  ];
  if (!FA) later(function () {
    var box = $('ckBox'); if (!box) return;
    box.innerHTML = CLAIMS.map(function (c, i) {
      return '<div class="panel ckitem" data-ck="' + i + '"><p class="small muted" style="margin:0 0 4px">' + (i + 1) + ' of ' + CLAIMS.length + ' \u00b7 ' + esc(c.t) + ' \u00b7 fictional, written for this exercise</p>' +
        '<blockquote class="ckx">' + esc(c.x) + '</blockquote><fieldset class="fitq"><legend>' + esc(c.q) + '</legend><ul class="napick">' + D.mix(c.o.map(function (o, j) { return [o, j]; })).map(function (oj) {   /* 0.33: a new order each time */
          var o = oj[0], j = oj[1]; return '<li><label for="ck' + i + '_' + j + '"><input type="radio" id="ck' + i + '_' + j + '" name="ck' + i + '" value="' + j + '"> <span>' + esc(o) + '</span></label></li>';
        }).join('') + '</ul></fieldset><div class="ckout" id="cko' + i + '" aria-live="polite"></div></div>';
    }).join('');
    box.addEventListener('change', function (e) {
      var m = /^ck(\d+)$/.exec(e.target.name || ''); if (!m) return;
      var i = +m[1], c = CLAIMS[i], j = +e.target.value, out = $('cko' + i);
      out.innerHTML = '<p style="margin:8px 0 4px"><b>' + (j === c.c ? 'Yes.' : 'Not the main problem.') + '</b> ' + (j === c.c ? '' : 'The main one: ' + esc(c.o[c.c]) + '.') + '</p><p class="small" style="margin:0">' + esc(c.e) + '</p>';
    });
  });
})();
/* ---- MORE29: added in PG 0.29 and Faculty 0.21, from the review of 20 December 2026.
   One shared library (library.js) that both editions read, each in its own way: the missing question, twenty contradictions,
   the identical patient, one case over three years, the examiner's other question, the journey of a recommendation,
   a plan tested in another setting, coming back to a case, kinds of experience, would this patient have entered the trial,
   three accounts of one story, and a ready activity for the time a teacher has. Nothing is loaded from another website,
   nothing is scored, and nothing leaves the device unless the reader sends it. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var CFG = D.CFG || {}, file = (location.pathname.split('/').pop() || 'index.html') || 'index.html';
  var edEl = document.querySelector('.top .edition'), FA = !!(edEl && /faculty/i.test(edEl.textContent));
  var PG_URL = FA ? (CFG.pg || 'https://suhaschandran4.github.io/Department-without-walls/') : '';
  var IDS = /\b(\d{6,}|uhid|mrn|ip no|op no|cr no|mrd|aadhaar)\b/i;
  function esc(s) { return D.esc ? D.esc(s) : String(s); }
  function $(id) { return document.getElementById(id); }
  function toast(t) { if (D.toast) D.toast(t); }
  function own() { try { return !!(D.store && D.device && D.device() === 'own'); } catch (e) { return false; } }
  function later(fn) { if (document.readyState === 'complete') setTimeout(fn, 0); else window.addEventListener('load', function () { setTimeout(fn, 0); }); }
  function idBad(t) { return IDS.test(String(t || '')); }
  function get(k, d) { try { var v = D.store.get(k, d); return v === undefined || v === null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { D.store.set(k, v); } catch (e) {} }
  function L() { return window.DWW_LIB || null; }
  function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function opts(list, val) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function isoAdd(days) { var d = D.today ? D.today() : new Date(); d = new Date(d.getTime() + days * 864e5); return D.iso ? D.iso(d) : d.toISOString().slice(0, 10); }
  function todayIso() { return D.iso ? D.iso(D.today ? D.today() : new Date()) : new Date().toISOString().slice(0, 10); }
  function fmtD(s) { var d = D.parseD ? D.parseD(s) : null; return d && D.fmt ? D.fmt(d) : String(s || ''); }
  function word(name, blocks) { if (D.docx && D.saveFile) D.saveFile(name, D.docx(blocks)); }

  /* ================= 1. The missing question: PG Case Studio, Reasoning sheet ================= */
  if (!FA) later(function () {
    var box = $('mqBox'), lib = L(); if (!box || !lib) return;
    var M = lib.mq;
    box.innerHTML = '<div class="field" style="max-width:38rem"><label for="mqSel">What the patient came with</label><select id="mqSel"><option value="">Choose a presentation</option>' +
      M.list.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.t) + '</option>'; }).join('') + '</select></div><div id="mqOut" aria-live="polite"></div>';
    function draw() {
      var id = $('mqSel').value, out = $('mqOut'), p = null;
      M.list.forEach(function (x) { if (x.id === id) p = x; });
      if (!p) { out.innerHTML = ''; return; }
      var k = M.list.indexOf(p);
      out.innerHTML = '<h4 style="margin:14px 0 6px">Five angles on ' + esc(p.t.toLowerCase()) + '</h4><dl class="mqdims">' + M.dims.map(function (d) {
        return '<dt>' + esc(d[1]) + '</dt><dd>' + esc(d[0] === 'prof' ? M.prof[k % M.prof.length] : p[d[0]][0]) + '</dd>';
      }).join('') + '</dl><p class="small muted" style="margin:10px 0 6px">Go further:</p><div class="row mqbtns">' + M.buttons.map(function (b) {
        return '<button type="button" data-mq="' + esc(b[0]) + '" aria-pressed="false">' + esc(b[1]) + '</button>';
      }).join('') + '</div><div id="mqMore" class="mqmore" aria-live="polite"></div><p class="small muted" style="margin:10px 0 0">They are questions, not answers. Ask them of yourself, or with your senior, before you settle on a plan.</p>';
    }
    box.addEventListener('change', function (e) { if (e.target.id === 'mqSel') draw(); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mq]'); if (!b) return;
      var p = null, id = $('mqSel').value; M.list.forEach(function (x) { if (x.id === id) p = x; }); if (!p) return;
      [].forEach.call(box.querySelectorAll('[data-mq]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var key = b.getAttribute('data-mq'), qs = p[key].slice();
      if (key === 'c') qs.push(p.d[0]);
      $('mqMore').innerHTML = '<p style="margin:10px 0 4px"><b>' + esc(b.textContent) + '</b></p>' + ul(qs);
    });
  });

  /* ================= 2. Test this plan in another setting: PG Case Studio, after the five questions ================= */
  if (!FA) later(function () {
    var box = $('stBox'), lib = L(); if (!box || !lib) return;
    var S = lib.stress, i = -1;
    box.innerHTML = '<div class="row"><button type="button" id="stNext" class="primary">Change the setting</button></div><div id="stOut" class="stout" aria-live="polite"></div>';
    box.addEventListener('click', function (e) {
      if (e.target.id !== 'stNext') return;
      i = (i + 1) % S.length; var s = S[i];
      $('stOut').innerHTML = '<p class="small muted" style="margin:10px 0 2px">' + (i + 1) + ' of ' + S.length + '</p><p style="margin:0 0 4px"><b>' + esc(s[0]) + '</b></p><p style="margin:0">' + esc(s[1]) + '</p>';
      e.target.textContent = i === S.length - 1 ? 'Start again' : 'Change it again';
    });
  });

  /* ================= 3. The examiner's other question: PG Case Studio, Viva practice ================= */
  if (!FA) later(function () {
    var box = $('exqBox'), lib = L(); if (!box || !lib) return;
    var Q = lib.exq;
    box.innerHTML = '<div class="field" style="max-width:38rem"><label for="exqSel">The examiner asks</label><select id="exqSel">' + Q.map(function (q, i) { return '<option value="' + i + '">' + esc(q.q) + '</option>'; }).join('') + '</select></div><div id="exqOut" aria-live="polite"></div>';
    function draw() {
      var q = Q[+$('exqSel').value] || Q[0];
      $('exqOut').innerHTML = '<p class="small muted" style="margin:8px 0 4px">What it tests</p><p class="tchips">' + q.tests.map(function (t) { return '<span class="tchip">' + esc(t) + '</span>'; }).join(' ') + '</p>' +
        '<p class="small" style="margin:8px 0">Answer it aloud first, in under a minute. Then compare.</p><div class="row"><button type="button" id="exqShow">Show three answers</button></div><div id="exqAns" hidden>' +
        '<dl class="exqdl"><dt>Weak</dt><dd>' + esc(q.weak) + '</dd><dt>Adequate</dt><dd>' + esc(q.ok) + '</dd><dt>Strong</dt><dd>' + esc(q.strong) + '</dd></dl></div>';
    }
    box.addEventListener('change', function (e) { if (e.target.id === 'exqSel') draw(); });
    box.addEventListener('click', function (e) { if (e.target.id === 'exqShow') { var a = $('exqAns'); a.hidden = !a.hidden; e.target.textContent = a.hidden ? 'Show three answers' : 'Hide the answers'; } });
    draw();
  });

  /* ================= 4. Three accounts of one story: PG Case Studio, Case record. Nothing is kept. ================= */
  if (!FA) later(function () {
    var box = $('thBox'), lib = L(); if (!box || !lib) return;
    var R = lib.three.rows, C = lib.three.cols;
    box.innerHTML = R.map(function (r, i) {
      return '<fieldset class="throw"><legend>' + esc(r) + '</legend><div class="thgrid">' + C.map(function (c, j) {
        return '<div class="field"><label for="th' + i + '_' + j + '">' + esc(c) + '</label><textarea id="th' + i + '_' + j + '" rows="2"></textarea></div>';
      }).join('') + '</div></fieldset>';
    }).join('') + '<p class="small muted" id="thWarn" role="status"></p><div class="row"><button type="button" id="thCopy">Copy as text</button><button type="button" id="thClear">Clear</button></div>';
    function text() {
      var out = []; R.forEach(function (r, i) { var row = []; C.forEach(function (c, j) { var v = ($('th' + i + '_' + j).value || '').trim(); if (v) row.push(c + ': ' + v); }); if (row.length) out.push(r + '\n  ' + row.join('\n  ')); });
      return out.join('\n');
    }
    box.addEventListener('input', function () { $('thWarn').textContent = idBad(text()) ? 'Something you typed looks like a hospital number or another identifier. Take it out before you copy.' : ''; });
    box.addEventListener('click', function (e) {
      if (e.target.id === 'thCopy') { var t = text(); if (!t) { toast('Nothing written yet'); return; } if (idBad(t)) { toast('Take out the identifier first'); return; } D.copy('Three accounts\n' + t); }
      if (e.target.id === 'thClear') { R.forEach(function (r, i) { C.forEach(function (c, j) { $('th' + i + '_' + j).value = ''; }); }); $('thWarn').textContent = ''; }
    });
  });

  /* ================= 5. One case, three years: PG Case Studio and Faculty Teaching Studio ================= */
  later(function () {
    var box = $(FA ? 'ocFa' : 'ocBox'), lib = L(); if (!box || !lib) return;
    var O = lib.onecase, y = 1;
    function story(upto) {
      return O.parts.filter(function (p) { return p.y <= upto; }).map(function (p) {
        return '<div class="ocpart"><p class="small muted" style="margin:0 0 4px">Year ' + p.y + ': ' + esc(p.when) + '</p>' + p.story.map(function (s) { return '<p style="margin:0 0 6px">' + esc(s) + '</p>'; }).join('') + '</div>';
      }).join('');
    }
    function draw() {
      var part = O.parts[y - 1], t = O.teacher[y - 1], h = '<div class="row ocyears" role="group" aria-label="Year of training">' + [1, 2, 3].map(function (k) {
        return '<button type="button" data-ocy="' + k + '" aria-pressed="' + (k === y ? 'true' : 'false') + '"' + (k === y ? ' class="primary"' : '') + '>Year ' + k + '</button>';
      }).join('') + '</div>' + story(y);
      if (FA) {
        h += '<h4 style="margin:16px 0 6px">For the teacher: year ' + y + '</h4><dl class="mqdims"><dt>The aim</dt><dd>' + esc(t.aim) + '</dd><dt>Listen for</dt><dd>' + ul(t.listen) + '</dd><dt>Common errors</dt><dd>' + ul(t.errors) +
          '</dd><dt>One line of feedback</dt><dd>' + esc(t.feedback) + '</dd><dt>Look again</dt><dd>' + esc(t.again) + '</dd></dl><p class="small muted" style="margin:10px 0 4px">The resident\'s tasks for year ' + y + '</p>' + ul(part.tasks.map(function (x) { return x[0]; })) +
          '<p class="small"><a href="' + esc(PG_URL) + 'cases.html#onecase" target="_blank" rel="noopener">The same case in the PG Edition</a>, where residents work through it.</p>';
      } else {
        h += '<h4 style="margin:16px 0 6px">Your tasks in year ' + y + '</h4>' + part.tasks.map(function (x, i) {
          return '<details class="octask"><summary><b>' + (i + 1) + '. ' + esc(x[0]) + '</b> <span class="small muted">Try it first, then open</span></summary><p class="small muted" style="margin:6px 0 2px">A good answer includes</p>' + ul(x[1]) + '</details>';
        }).join('');
      }
      box.innerHTML = h;
    }
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-ocy]'); if (!b) return; y = +b.getAttribute('data-ocy'); draw(); var f = box.querySelector('[data-ocy="' + y + '"]'); if (f) f.focus(); });
    draw();
  });

  /* ================= 6. The identical patient: PG Skills Lab, Clinical judgement. A QR code from a teacher opens one version alone. ================= */
  if (!FA) later(function () {
    var box = $('twPG'), lib = L(); if (!box || !lib) return;
    var T = lib.twins;
    function card(t, i, only) {
      return '<div class="panel twcard" data-tw="' + esc(t.id) + '"><p class="small muted" style="margin:0 0 6px">Case ' + (i + 1) + ' of ' + T.length + ' \u00b7 fictional</p>' +
        (only ? '' : '<div class="row"><button type="button" data-twv="a">Read version A</button><button type="button" data-twv="b">Read version B</button></div>') +
        '<blockquote class="ckx twtext"' + (only ? '' : ' hidden') + '>' + (only ? esc(t[only]) : '') + '</blockquote><p class="twq"' + (only ? '' : ' hidden') + '><b>' + esc(t.q) + '</b></p>' +
        '<div class="field twans"' + (only ? '' : ' hidden') + '><label for="twa' + i + '">Your answer<span class="hint">Kept only on this screen. Write it before you go on.</span></label><textarea id="twa' + i + '" rows="3"></textarea></div>' +
        '<div class="row twrev"' + (only ? '' : ' hidden') + '><button type="button" data-twr="1">' + (only ? 'The teacher has shown the difference' : 'Show what was different') + '</button></div><div class="twout" aria-live="polite"></div></div>';
    }
    function reveal(c) {
      var t = null, id = c.getAttribute('data-tw'); T.forEach(function (x) { if (x.id === id) t = x; }); if (!t) return;
      c.querySelector('.twout').innerHTML = '<p style="margin:10px 0 4px"><b>What changed: ' + esc(t.var.toLowerCase()) + '.</b> Everything else was the same.</p>' +
        '<p class="small muted" style="margin:6px 0 2px">Version A</p><blockquote class="ckx">' + esc(t.a) + '</blockquote><p class="small muted" style="margin:6px 0 2px">Version B</p><blockquote class="ckx">' + esc(t.b) + '</blockquote>' +
        '<p style="margin:8px 0 4px"><b>When the difference is justified.</b> ' + esc(t.fair) + '</p><p style="margin:0 0 8px"><b>When it may be an assumption.</b> ' + esc(t.watch) + '</p>' + ul(lib.twinDebrief);
    }
    var m = /^#judgment:tw=([a-z]+)-([ab])$/.exec(location.hash || '');
    if (m) {
      var hit = -1; T.forEach(function (x, i) { if (x.id === m[1]) hit = i; });
      if (hit >= 0) {
        box.innerHTML = '<div class="note" style="max-width:80ch"><p style="margin:0">Your teacher sent you this case. Read it, write your answer, and wait: the room will discuss it together.</p></div>' + card(T[hit], hit, m[2]) +
          '<p class="small"><a href="#judgment">See all eight cases</a></p>';
        setTimeout(function () { try { box.scrollIntoView({ block: 'start' }); } catch (e) {} }, 150);
      }
    } else box.innerHTML = T.map(function (t, i) { return card(t, i, ''); }).join('');
    box.addEventListener('click', function (e) {
      var c = e.target.closest('.twcard'); if (!c) return;
      var v = e.target.getAttribute('data-twv');
      if (v) {
        var t = null; T.forEach(function (x) { if (x.id === c.getAttribute('data-tw')) t = x; }); if (!t) return;
        var q = c.querySelector('.twtext'); q.textContent = t[v]; q.hidden = false;
        [].forEach.call(c.querySelectorAll('.twq, .twans, .twrev'), function (x) { x.hidden = false; });
        [].forEach.call(c.querySelectorAll('[data-twv]'), function (x) { x.setAttribute('aria-pressed', x === e.target ? 'true' : 'false'); });
      }
      if (e.target.getAttribute('data-twr')) reveal(c);
    });
    window.addEventListener('hashchange', function () { if (/^#judgment:tw=/.test(location.hash)) location.reload(); });
  });

  /* ================= 7. The journey of a recommendation: PG Skills Lab, Hard conversations ================= */
  if (!FA) later(function () {
    var box = $('jnBox'), lib = L(); if (!box || !lib) return;
    box.innerHTML = lib.journeys.map(function (j, i) {
      return '<div class="panel jncard"><p class="small muted" style="margin:0 0 6px">Fictional</p><h4 style="margin:0 0 8px">' + esc(j.t) + '</h4><ol class="jnsteps">' + j.steps.map(function (s) {
        return '<li><b>' + esc(s[0]) + '</b><br>' + esc(s[1]) + '</li>';
      }).join('') + '</ol><p class="small" style="margin:8px 0">Where did the meaning change? Decide before you look.</p><div class="row"><button type="button" data-jn="' + i + '">Show where it changed</button></div><div class="jnout" hidden>' +
        '<p style="margin:8px 0 4px"><b>Where it changed</b></p>' + ul(j.where) + '<p style="margin:8px 0 4px"><b>Say it better</b></p><p style="margin:0">' + esc(j.better) + '</p>' +
        '<p class="small muted" style="margin:8px 0 0">Practise it aloud with a batchmate as the patient, who tells it back to you. Then swap.</p></div></div>';
    }).join('');
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-jn]'); if (!b) return; var o = b.closest('.jncard').querySelector('.jnout'); o.hidden = !o.hidden; b.textContent = o.hidden ? 'Show where it changed' : 'Hide'; });
  });

  /* ================= 8. Come back to this: PG Seen today. Three lines now; five when the date comes. On your own device only. ================= */
  if (!FA) later(function () {
    var box = $('cbBox'), lib = L(); if (!box || !lib) return;
    var K = 'comeback', NOW = lib.cbNow, LATER = lib.cbLater, mine = own();
    function load() { var a = get(K, []); return Array.isArray(a) ? a.filter(function (x) { return x && typeof x === 'object' && x.id; }).map(function (x) {
      return { id: String(x.id).slice(0, 20), p: String(x.p || '').slice(0, 120), n: (Array.isArray(x.n) ? x.n : []).slice(0, 3).map(function (s) { return String(s || '').slice(0, 600); }),
        due: String(x.due || '').slice(0, 10), made: String(x.made || '').slice(0, 10), l: (Array.isArray(x.l) ? x.l : []).slice(0, 5).map(function (s) { return String(s || '').slice(0, 600); }), done: String(x.done || '').slice(0, 10) };
    }) : []; }
    var A = load();
    function save() { put(K, A); }
    var pres = lib.mq.list.map(function (p) { return [p.t, p.t]; }).concat([['Something else', 'Something else']]);
    function form() {
      return '<div class="fform cbform"><div class="field"><label for="cbP">What the patient came with<span class="hint">The presentation only. No name, initials, bed or hospital number.</span></label><select id="cbP">' + opts(pres, '') + '</select></div>' +
        '<div class="field"><label for="cbX">A few words, if needed<span class="hint">Optional. For example: a young man, second admission.</span></label><input id="cbX" maxlength="80"></div>' +
        NOW.map(function (q, i) { return '<div class="field"><label for="cbN' + i + '">' + esc(q) + '</label><textarea id="cbN' + i + '" rows="2"></textarea></div>'; }).join('') +
        '<div class="field"><label for="cbDue">Look again on</label><input type="date" id="cbDue" value="' + isoAdd(30) + '"></div><p class="small muted" id="cbWarn" role="status"></p>' +
        '<div class="row"><button type="button" class="primary" id="cbSave"' + (mine ? '' : ' disabled') + '>Save on this device</button></div>' +
        (mine ? '' : '<p class="small muted" style="margin:6px 0 0">Saving needs a device you have marked as your own (About, Your data). On a shared device nothing is kept.</p>') + '</div>';
    }
    function item(x) {
      var dueNow = !x.done && x.due && x.due <= todayIso();
      return '<li class="cbitem' + (dueNow ? ' cbdue' : '') + '" data-cb="' + esc(x.id) + '"><p style="margin:0 0 4px"><b>' + esc(x.p) + '</b> <span class="small muted">written ' + esc(fmtD(x.made)) + (x.done ? ', looked at again ' + esc(fmtD(x.done)) : ', look again ' + esc(fmtD(x.due))) + '</span></p>' +
        '<dl class="mqdims">' + NOW.map(function (q, i) { return x.n[i] ? '<dt>' + esc(q) + '</dt><dd>' + esc(x.n[i]) + '</dd>' : ''; }).join('') + (x.done ? LATER.map(function (q, i) { return x.l[i] ? '<dt>' + esc(q) + '</dt><dd>' + esc(x.l[i]) + '</dd>' : ''; }).join('') : '') + '</dl>' +
        (dueNow ? '<div class="cblater">' + LATER.map(function (q, i) { return '<div class="field"><label for="cbL' + esc(x.id) + i + '">' + esc(q) + '</label><textarea id="cbL' + esc(x.id) + i + '" rows="2"></textarea></div>'; }).join('') +
          '<div class="row"><button type="button" class="primary" data-cbdone="' + esc(x.id) + '">Save what I learnt</button></div></div>' : '') +
        '<div class="row"><button type="button" data-cbdel="' + esc(x.id) + '">Delete</button></div></li>';
    }
    function draw() {
      var due = A.filter(function (x) { return !x.done && x.due && x.due <= todayIso(); }), wait = A.filter(function (x) { return !x.done && !(x.due && x.due <= todayIso()); }), done = A.filter(function (x) { return x.done; });
      box.innerHTML = form() + (A.length ? '<h4 style="margin:18px 0 6px">' + (due.length ? 'Time to look again: ' + due.length : 'Waiting') + '</h4>' : '') +
        (due.length ? '<ul class="cblist">' + due.map(item).join('') + '</ul>' : '') + (wait.length ? (due.length ? '<h4 style="margin:14px 0 6px">Waiting</h4>' : '') + '<ul class="cblist">' + wait.map(item).join('') + '</ul>' : '') +
        (done.length ? '<details style="margin-top:12px"><summary><b>What I learnt (' + done.length + ')</b></summary><ul class="cblist">' + done.map(item).join('') + '</ul></details>' : '') +
        (A.length ? '<div class="row" style="margin-top:10px"><button type="button" id="cbWord">Download Word file</button></div>' : '');
    }
    box.addEventListener('click', function (e) {
      var t = e.target, w = $('cbWarn');
      if (t.id === 'cbSave') {
        var n = NOW.map(function (q, i) { return ($('cbN' + i).value || '').trim().slice(0, 600); }), x = ($('cbX').value || '').trim(), p = $('cbP').value + (x ? ': ' + x : '');
        if (!n.join('')) { toast('Write at least one of the three lines'); return; }
        if (idBad(n.join(' ') + ' ' + x)) { w.textContent = 'Something you typed looks like a hospital number or another identifier. Take it out first.'; return; }
        var due = $('cbDue').value || isoAdd(30);
        A.push({ id: 'c' + Date.now().toString(36), p: p, n: n, due: due, made: todayIso(), l: [], done: '' }); save(); draw(); toast('Saved. This page will ask you on ' + fmtD(due) + '.'); return;
      }
      var dn = t.getAttribute('data-cbdone');
      if (dn) {
        var it = null; A.forEach(function (x) { if (x.id === dn) it = x; }); if (!it) return;
        var l = LATER.map(function (q, i) { var el = $('cbL' + dn + i); return el ? (el.value || '').trim().slice(0, 600) : ''; });
        if (!l.join('')) { toast('Write at least one line first'); return; }
        if (idBad(l.join(' '))) { toast('Take out the identifier first'); return; }
        it.l = l; it.done = todayIso(); save(); draw(); toast('Saved under What I learnt'); return;
      }
      var dl = t.getAttribute('data-cbdel');
      if (dl) { A = A.filter(function (x) { return x.id !== dl; }); save(); draw(); return; }
      if (t.id === 'cbWord') {
        var B = [{ h: 1, t: 'Come back to this' }];
        A.forEach(function (x) { B.push({ h: 2, t: x.p + (x.done ? ' (looked at again)' : '') }); NOW.forEach(function (q, i) { if (x.n[i]) B.push({ kv: [q, x.n[i]] }); }); LATER.forEach(function (q, i) { if (x.l[i]) B.push({ kv: [q, x.l[i]] }); }); });
        word('Come back to this.docx', B);
      }
    });
    box.addEventListener('input', function (e) { if (e.target.closest('.cbform')) $('cbWarn').textContent = ''; });
    draw();
    var dueN = A.filter(function (x) { return !x.done && x.due && x.due <= todayIso(); }).length, tip = $('cbDueTip');
    if (tip && dueN && mine) { tip.hidden = false; tip.innerHTML = '<a href="#debrief">' + (dueN === 1 ? 'One case to look at again' : dueN + ' cases to look at again') + '</a>: what happened, and what you would now do differently.'; }
  });

  /* ================= 9. Kinds of experience: PG Seen today, What I have seen ================= */
  if (!FA) later(function () {
    var box = $('kdBox'), lib = L(); if (!box || !lib) return;
    var KN = lib.kinds, mine = own(), S = get('seen', []), K = get('kinds', {});
    if (!K || typeof K !== 'object' || Array.isArray(K)) K = {};
    var topics = {}; (Array.isArray(S) ? S : []).forEach(function (x) { if (x && x.e) topics[String(x.e)] = String(x.t || x.e).slice(0, 80); });
    var keys = Object.keys(topics).sort(function (a, b) { return topics[a].localeCompare(topics[b]); });
    if (!keys.length) { box.innerHTML = '<p class="small muted">Log a patient in Seen today first. Then come back here to note what kind of experience it gave you.</p>'; return; }
    box.innerHTML = '<div class="field" style="max-width:38rem"><label for="kdSel">A topic you have logged</label><select id="kdSel">' + keys.map(function (k) { return '<option value="' + esc(k) + '">' + esc(topics[k]) + '</option>'; }).join('') + '</select></div>' +
      '<fieldset class="fitq"><legend>Kinds of experience you have had with it</legend><ul class="napick" id="kdList"></ul></fieldset><p class="small" id="kdSum" aria-live="polite"></p>' +
      (mine ? '' : '<p class="small muted">On a shared device your ticks are not kept.</p>');
    function draw() {
      var k = $('kdSel').value, have = Array.isArray(K[k]) ? K[k] : [];
      $('kdList').innerHTML = KN.map(function (n, i) { return '<li><label for="kd' + i + '"><input type="checkbox" id="kd' + i + '" data-kd="' + i + '"' + (have.indexOf(i) >= 0 ? ' checked' : '') + '> <span>' + esc(n) + '</span></label></li>'; }).join('');
      var any = {}; keys.forEach(function (t) { (Array.isArray(K[t]) ? K[t] : []).forEach(function (i) { any[i] = 1; }); });
      var never = KN.filter(function (n, i) { return !any[i]; });
      $('kdSum').textContent = never.length ? 'Not yet had with any topic: ' + never.join('; ') + '. Ask for these in your next posting, or with your teacher.' : 'You have had every kind of experience with at least one topic.';
    }
    box.addEventListener('change', function (e) {
      if (e.target.id === 'kdSel') { draw(); return; }
      var i = e.target.getAttribute('data-kd'); if (i === null) return; i = +i;
      var k = $('kdSel').value, have = Array.isArray(K[k]) ? K[k].slice() : [];
      if (e.target.checked) { if (have.indexOf(i) < 0) have.push(i); } else have = have.filter(function (x) { return x !== i; });
      K[k] = have; if (mine) put('kinds', K); draw(); var f = $('kd' + i); if (f) f.focus();
    });
    draw();
  });

  /* ================= 10. Would this patient have entered the trial? PG Seminar in a Box, journal club. Nothing is kept. ================= */
  if (!FA) later(function () {
    var box = $('lfBox'), lib = L(); if (!box || !lib) return;
    var P = lib.left, CH = ['Included', 'Excluded', 'The paper does not say'];
    box.innerHTML = '<div class="fform"><div class="field"><label for="lfT">The paper</label><input id="lfT" maxlength="200"></div>' +
      '<div class="field"><label for="lfI">Its main inclusion criteria</label><textarea id="lfI" rows="2"></textarea></div><div class="field"><label for="lfE">Its main exclusion criteria</label><textarea id="lfE" rows="2"></textarea></div>' +
      P.map(function (p, i) { return '<fieldset class="fitq lfp"><legend>' + esc(p) + '</legend><ul class="napick lfrow">' + CH.map(function (c, j) {
        return '<li><label for="lf' + i + '_' + j + '"><input type="radio" name="lf' + i + '" id="lf' + i + '_' + j + '" value="' + j + '"> <span>' + esc(c) + '</span></label></li>'; }).join('') + '</ul></fieldset>'; }).join('') +
      '<div class="field"><label for="lfW">What this paper can tell us about our own patients</label><textarea id="lfW" rows="3"></textarea></div><p class="small muted" id="lfWarn" role="status"></p>' +
      '<div class="row"><button type="button" id="lfCopy">Copy as text</button><button type="button" id="lfWord">Download Word file</button><button type="button" id="lfClear">Clear</button></div></div>';
    function rows() { return P.map(function (p, i) { var r = box.querySelector('input[name="lf' + i + '"]:checked'); return [p, r ? CH[+r.value] : 'Not decided']; }); }
    function bad() { var all = ['lfT', 'lfI', 'lfE', 'lfW'].map(function (k) { return $(k).value; }).join(' '); if (idBad(all)) { $('lfWarn').textContent = 'Something you typed looks like a hospital number or another identifier. Take it out first.'; return true; } $('lfWarn').textContent = ''; return false; }
    box.addEventListener('click', function (e) {
      var id = e.target.id;
      if (id === 'lfCopy' || id === 'lfWord') {
        if (bad()) return;
        var t = ($('lfT').value || '').trim(); if (!t) { toast('Name the paper first'); return; }
        if (id === 'lfCopy') { D.copy('Applicability note: ' + t + '\nInclusion: ' + $('lfI').value.trim() + '\nExclusion: ' + $('lfE').value.trim() + '\n' + rows().map(function (r) { return '- ' + r[0] + ': ' + r[1]; }).join('\n') + '\nFor our patients: ' + $('lfW').value.trim()); return; }
        word('Applicability note.docx', [{ h: 1, t: 'Applicability note' }, { kv: ['The paper', t] }, { kv: ['Inclusion criteria', $('lfI').value.trim()] }, { kv: ['Exclusion criteria', $('lfE').value.trim()] }, { h: 2, t: 'Would these patients have entered the trial?' }].concat(rows().map(function (r) { return { kv: r }; })).concat([{ h: 2, t: 'What this paper can tell us about our patients' }, { p: $('lfW').value.trim() || ' ' }]));
      }
      if (id === 'lfClear') { ['lfT', 'lfI', 'lfE', 'lfW'].forEach(function (k) { $(k).value = ''; }); [].forEach.call(box.querySelectorAll('input[type=radio]'), function (r) { r.checked = false; }); $('lfWarn').textContent = ''; $('lfT').focus(); }
    });
    box.addEventListener('input', function () { bad(); });
  });

  /* ================= 11. The question that fits the year: Faculty Teaching Studio, Ward and OPD ================= */
  if (FA) later(function () {
    var box = $('mqFa'), lib = L(); if (!box || !lib) return;
    var M = lib.mq;
    box.innerHTML = '<div class="field" style="max-width:38rem"><label for="mqfSel">What the patient came with</label><select id="mqfSel"><option value="">Choose a presentation</option>' + M.list.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.t) + '</option>'; }).join('') + '</select></div><div id="mqfOut" aria-live="polite"></div>';
    box.addEventListener('change', function (e) {
      if (e.target.id !== 'mqfSel') return;
      var p = null; M.list.forEach(function (x) { if (x.id === e.target.value) p = x; });
      if (!p) { $('mqfOut').innerHTML = ''; return; }
      var spec = { 1: p.c[0], 2: p.d[1], 3: p.m[2] };
      $('mqfOut').innerHTML = '<table class="rub mqyears"><thead><tr><th scope="col">Year</th><th scope="col">Ask</th><th scope="col">Then, for this presentation</th></tr></thead><tbody>' + ['1', '2', '3'].map(function (k) {
        return '<tr><th scope="row">' + k + '</th><td>' + esc(M.years[k]) + '</td><td>' + esc(spec[k]) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="small muted" style="margin:10px 0 4px">To probe further, ask from another angle</p><dl class="mqdims">' + M.dims.filter(function (d) { return d[0] !== 'prof'; }).map(function (d) { return '<dt>' + esc(d[1]) + '</dt><dd>' + esc(p[d[0]][0]) + '</dd>'; }).join('') + '</dl>' +
        '<p class="small"><a href="' + esc(PG_URL) + 'cases.html#rsheet" target="_blank" rel="noopener">Residents have the same questions</a>, under The missing question in the Case Studio.</p>';
    });
  });

  /* ================= 12. A ready activity for the time you have: Faculty Teaching Studio ================= */
  if (FA) later(function () {
    var box = $('tpBox'), lib = L(); if (!box || !lib) return;
    var M = lib.mq, Y = [['1', 'First year'], ['2', 'Second year'], ['3', 'Third year'], ['m', 'A mixed group']];
    box.innerHTML = '<div class="fform tpform"><div class="thgrid"><div class="field"><label for="tpT">Time you have</label><select id="tpT">' + lib.times.map(function (t) { return '<option value="' + t[0] + '">' + esc(t[1]) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="tpY">Who is there</label><select id="tpY">' + opts(Y, '2') + '</select></div>' +
      '<div class="field"><label for="tpP">Topic</label><select id="tpP"><option value="">Any</option>' + M.list.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.t) + '</option>'; }).join('') + '</select></div></div>' +
      '<fieldset class="fitq"><legend>Is there a patient you can use?</legend><ul class="napick"><li><label for="tpYes"><input type="radio" name="tpPt" id="tpYes" value="1" checked> <span>Yes, one the residents have seen</span></label></li><li><label for="tpNo"><input type="radio" name="tpPt" id="tpNo" value="0"> <span>No</span></label></li></ul></fieldset>' +
      '<div class="row"><button type="button" class="primary" id="tpGo">Give me an activity</button></div></div><div id="tpOut" aria-live="polite"></div>';
    function mqItem() { var id = $('tpP').value, p = null; M.list.forEach(function (x) { if (x.id === id) p = x; }); return p || pick(M.list); }
    function yr() { var v = $('tpY').value; return v === 'm' ? '2' : v; }
    function make() {
      var t = +$('tpT').value, pt = !!box.querySelector('#tpYes:checked'), y = yr(), c;
      if (t <= 10 && pt) {
        var p = mqItem(), ang = t >= 5 ? (t >= 10 ? ['d', 'm', 'p'] : ['d']) : [];
        c = { t: 'The missing question: ' + p.t.toLowerCase(), obj: 'The resident names what is still missing in their understanding of the patient, and one thing they will check.',
          open: M.years[y], seq: ['Ask the opening question about the patient they have just seen, and wait.', 'Listen to the whole answer before you add anything.'].concat(ang.map(function (k) { return 'Then ask: ' + p[k][0]; })).concat(['Ask what they will check before the next round, and when.']),
          err: ['Answering the question for them', 'Asking three questions at once', 'Moving on before they have named one thing to check'], exp: [p.c[0], p.d[0], p.m[0]],
          close: 'What will you check before the next round?', fb: 'Name one thing they did well, and one question to ask themselves next time.', link: ['teaching.html#ward', 'The question that fits the year'] };
      } else if (t <= 10) {
        var x = pick(lib.contra), short = t < 10;
        c = { t: 'A contradiction: ' + x.t, obj: 'The resident makes sense of an apparent contradiction without forcing it shut (' + x.area.toLowerCase() + ').', open: x.t + ' How can that be?',
          seq: short ? ['State the contradiction.', 'Ask: what are we assuming?', 'Take one answer, and add one explanation: ' + x.expl[0], t >= 5 ? 'Ask what would tell the explanations apart.' : 'Stop there.'] :
            ['One minute: state it.', 'Two minutes in pairs: what are we assuming?', 'Three minutes: possible explanations.', 'Two minutes: what would tell them apart?', 'Two minutes: what it means for practice.'],
          err: ['Settling on one explanation too early', 'Treating the contradiction as the patient\'s fault'], exp: x.expl.concat([x.tell[0]]),
          close: 'What would you look for to tell these explanations apart?', fb: 'Thank them for any explanation you had not thought of.', link: ['lab.html#contra', 'All twenty contradictions'] };
      } else if (t === 15) {
        var j = pick(lib.journeys);
        c = { t: 'The journey of a recommendation: ' + j.t.toLowerCase(), obj: 'The resident explains a treatment plan so that it survives the journey home.', open: 'Here is what the doctor said, and what happened at home. Where did the meaning change?',
          seq: ['Two minutes: read the journey aloud.', 'Three minutes: where did the meaning change?', 'Seven minutes: in pairs, one explains the plan and the other, as the patient, tells it back.', 'Three minutes: what will you say differently?'],
          err: ['Explaining more instead of checking understanding', 'Leaving out the person who manages medicines at home'], exp: j.where,
          close: 'What one sentence will you add to every explanation at discharge?', fb: 'Use the observation rubric in the Assessment Lab for one of the pairs.', link: ['assessment.html#observe', 'The observation rubric'] };
      } else if (t === 30) {
        var o = lib.onecase, k = +y, part = o.parts[k - 1], tt = o.teacher[k - 1];
        c = { t: 'One case, year ' + k + ': ' + part.when.toLowerCase(), obj: tt.aim, open: part.tasks[0][0] + '.',
          seq: ['Five minutes: read the case to year ' + k + '.', 'Fifteen minutes: the resident works through the tasks aloud.', 'Five minutes: compare with what a good answer includes.', 'Five minutes: one line of feedback and the next step.'],
          err: tt.errors, exp: tt.listen, close: 'What would you do differently with a real patient like this?', fb: tt.feedback, link: ['teaching.html#onecase', 'One case, three years'] };
      } else {
        var mo = new Date().getMonth(), r = null, rid = lib.roundsYear[mo][1]; lib.rounds.forEach(function (x) { if (x.id === rid) r = x; });
        c = { t: r.t + ', for ' + lib.roundsYear[mo][0], obj: 'The department learns from a question it seldom asks: ' + r.q.charAt(0).toLowerCase() + r.q.slice(1), open: r.q,
          seq: ['Before: ' + r.prep + '.', 'Twenty minutes: ' + r.who.charAt(0).toLowerCase() + r.who.slice(1) + '.', 'Twenty minutes: questions and discussion.', 'Ten minutes: residents reflect in pairs.', 'Ten minutes: what will change, who will do it, and by when.'],
          err: [r.avoid, 'Ending without agreeing what will change'], exp: ['Specific examples, not general impressions', 'At least one change the department can make'],
          close: 'What will we change, who will do it, and by when?', fb: 'Tell the presenter afterwards what changed because of the session.', link: ['department.html#rounds', 'Alternative rounds'] };
      }
      $('tpOut').innerHTML = '<div class="panel tpcard"><p class="small muted" style="margin:0 0 4px">' + esc(lib.times.filter(function (x) { return x[0] === t; })[0][1]) + ' \u00b7 ' + esc(Y.filter(function (x) { return x[0] === $('tpY').value; })[0][1].toLowerCase()) + '</p>' +
        '<h4 style="margin:0 0 8px">' + esc(c.t) + '</h4><dl class="mqdims"><dt>Aim</dt><dd>' + esc(c.obj) + '</dd><dt>Opening question</dt><dd>' + esc(c.open) + '</dd><dt>How it runs</dt><dd><ol>' + c.seq.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></dd>' +
        '<dt>Common errors</dt><dd>' + ul(c.err) + '</dd><dt>What good reasoning includes</dt><dd>' + ul(c.exp) + '</dd><dt>Closing question</dt><dd>' + esc(c.close) + '</dd><dt>Feedback</dt><dd>' + esc(c.fb) + '</dd></dl>' +
        '<p class="small" style="margin:8px 0 0"><a href="' + esc(c.link[0]) + '">' + esc(c.link[1]) + '</a></p><div class="row" style="margin-top:8px"><button type="button" id="tpAgain">Another one</button><button type="button" id="tpCopy">Copy the card</button></div></div>';
      box.dataset.card = c.t + '\nAim: ' + c.obj + '\nOpening question: ' + c.open + '\nHow it runs:\n' + c.seq.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n') + '\nCommon errors: ' + c.err.join('; ') + '\nClosing question: ' + c.close + '\nFeedback: ' + c.fb;
    }
    box.addEventListener('click', function (e) { if (e.target.id === 'tpGo' || e.target.id === 'tpAgain') make(); if (e.target.id === 'tpCopy' && box.dataset.card) D.copy(box.dataset.card); });
  });

  /* ================= 13. The identical patient, for teachers: two QR codes for the two halves of the room ================= */
  if (FA) later(function () {
    var box = $('twFa'); if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-twqr]'); if (!b) return;
      var id = b.getAttribute('data-twqr'), name = b.getAttribute('data-twn') || '';
      function svg(u, lab) { try { var q = window.qrcode(0, 'M'); q.addData(u); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }).replace('<svg ', '<svg role="img" aria-label="' + esc(lab) + '" '); } catch (x) { return '<p class="small">' + esc(u) + '</p>'; } }
      var ua = PG_URL + 'labs.html#judgment:tw=' + id + '-a', ub = PG_URL + 'labs.html#judgment:tw=' + id + '-b';
      D.modal('Scan the code for your side', '<p class="small muted" style="margin-top:0">' + esc(name) + '. The left side of the room scans the first code, the right side the second. In an online session, send each link to one half instead.</p><div class="twqr"><figure><figcaption><b>Left side</b></figcaption>' + svg(ua, 'QR code for the left side of the room') +
        '</figure><figure><figcaption><b>Right side</b></figcaption>' + svg(ub, 'QR code for the right side of the room') + '</figure></div><p class="small muted" style="margin:6px 0 0">The codes open the case in the PG Edition. Nothing is sent back, and no answer is collected.</p>', [{ label: 'Copy the left link', fn: function () { D.copy(ua); return true; } }, { label: 'Copy the right link', fn: function () { D.copy(ub); return true; } }, { label: 'Close', primary: true }]);
    });
  });

  /* ================= 14. Contradictions: open one at random (both editions) ================= */
  later(function () {
    var b = $('ctRandom'); if (!b) return;
    b.addEventListener('click', function () {
      var all = document.querySelectorAll('details.ctd'); if (!all.length) return;
      [].forEach.call(all, function (d) { d.open = false; });
      var d = all[Math.floor(Math.random() * all.length)]; d.open = true;
      try { d.scrollIntoView({ block: 'center' }); } catch (x) {} var s = d.querySelector('summary'); if (s) s.focus();
    });
  });
})();

/* ---- MORE30: PG 0.30 and Faculty 0.22 ---- */
(function () {
  var D = window.DWW; if (!D) return;
  var FA = /faculty/i.test(((document.querySelector('.top .edition') || {}).textContent) || '');
  /* a section opened from a link lands below the bar that stays at the top, with the Save this place row above it in full view */
  (function () {
    var t = document.querySelector('.top'); if (!t) return;
    /* the room's own section links (All sections, the tabs) stay in full view above the section, or the Save this place row at least */
    var pad = function () {
      var h = t.offsetHeight, a = document.getElementById('allSec'); if (!a || !a.offsetHeight) a = document.getElementById('tabs');
      var in52 = ''; try { in52 = decodeURIComponent((location.hash || '').slice(1)).split(':')[0]; } catch (e) {} in52 = in52 && document.getElementById(in52);
      if (in52 && in52.tagName !== 'SECTION' && in52.closest('main')) return h + 12;   /* 0.52: an address inside a part lands on the thing itself, just under the bar. It used to stop short by the height of the list of parts, with whatever came before it on the screen */
      if (!a || !a.offsetHeight) return h + 72;
      var id = ''; try { id = decodeURIComponent((location.hash || '').slice(1)).split(':')[0]; } catch (e) {} var sec = id && document.getElementById(id);
      if (!(sec && sec.tagName === 'SECTION' && !sec.hidden)) sec = [].filter.call(document.querySelectorAll('main section[id]'), function (x) { return !x.hidden && (a.compareDocumentPosition(x) & 4); })[0];
      if (sec) { var g = sec.getBoundingClientRect().top - a.getBoundingClientRect().top; if (g > 0 && g < innerHeight * 0.45) return h + g + 8; }
      return h + 72;
    };
    var set = function () { if (t.offsetHeight) document.documentElement.style.scrollPaddingTop = pad() + 'px'; };
    set(); document.addEventListener('DOMContentLoaded', set); addEventListener('resize', set); addEventListener('hashchange', function () { setTimeout(set, 80); });
    addEventListener('load', function () {
      var was = parseFloat(document.documentElement.style.scrollPaddingTop) || 0; set();
      var now = parseFloat(document.documentElement.style.scrollPaddingTop) || 0, id = ''; try { id = decodeURIComponent((location.hash || '').slice(1)).split(':')[0]; } catch (e) {} var el = id && document.getElementById(id);
      if (el && now !== was && Math.abs(el.getBoundingClientRect().top - was) < 3) { try { el.scrollIntoView({ block: 'start' }); } catch (e) {} }   /* the first jump used the old offset */
    });
  })();
  /* PG: the Open Clinic says it is running only when a department has set a date */
  if (!FA) later(function () { var st = document.getElementById('ocStatus'), c = (D.CFG || {}).clinic || {}; if (st && D.parseD && D.parseD(c.next)) { st.textContent = 'Running: the next date is below'; st.className = 'status'; } });
  function later(f) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(f, 0); }); else setTimeout(f, 0); }
  /* PG: a two-year course is called My 24 Months wherever the planner is named */
  if (!FA) later(function () {
    try {
      var p = D.getProfile && D.getProfile(); if (!p || !p.join || !D.courseMonths || D.courseMonths(p) !== 24) return;
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) { if (n.nodeValue.indexOf('My 36 Months') >= 0 && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) list.push(n); }
      list.forEach(function (x) { x.nodeValue = x.nodeValue.split('My 36 Months').join('My 24 Months'); });
      if (document.title.indexOf('My 36 Months') >= 0) document.title = document.title.split('My 36 Months').join('My 24 Months');
    } catch (e) {}
  });
  /* Faculty Tools desk: the search box at the top fills the library's own search */
  if (FA) later(function () {
    var top = document.getElementById('tlTop'), go = document.getElementById('tlTopGo'); if (!top) return;
    function fill(jump) {
      var q = document.getElementById('tlQ'); if (!q) return;
      q.value = top.value; q.dispatchEvent(new Event('input', { bubbles: true }));
      if (jump) { var l = document.getElementById('toolsLib'); if (l) l.scrollIntoView({ block: 'start' }); }
    }
    top.addEventListener('input', function () { fill(false); });
    /* 0.50: the two boxes show the same words, whichever was typed in */
    document.addEventListener('input', function (e) { if (e.target && e.target.id === 'tlQ' && top.value !== e.target.value) top.value = e.target.value; });
    top.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); fill(true); } });
    if (go) go.addEventListener('click', function () { fill(true); });
  });
})();

/* ---- MORE31: added in PG 0.31 and Faculty 0.23 ---- */
(function () {
  var D = window.DWW; if (!D) return;
  var FA = true, $ = function (id) { return document.getElementById(id); };
  var file = (location.pathname.split('/').pop() || 'index.html');
  /* forms that the other edition can open: made at build time from the two lists of forms */
  D.FORM_PEERS = ["applplan", "auditplan", "casereview", "confplan", "cvcheck", "excnote", "intprep", "journalpick", "lgoal", "obsint", "oppfit", "pilotfb", "revresp"];

  /* When a search is about a person's safety, help comes before reading. The words are matched on this device and are never kept. */
  var HELP = FA ? [
    [/suicid|self[- ]?harm|kill (him|her|them)sel|want(s)? to die|overdos/i, 'If a resident may be at risk now', 'Stay with the person or make sure someone is, and use your hospital\u2019s emergency route. This toolkit does not provide care or a helpline.', [['safe.html#distress', 'A resident in distress: what to do first'], ['safe.html#after', 'After a serious incident']]],
    [/\b(resident|pg|student|trainee|junior|she|he|they)\b.*\b(not safe|unsafe|in danger|threatened|being threatened|assaulted|attacked)\b/i, 'If a resident is not safe now', 'Get the person to a place with other people and use your hospital\u2019s security or emergency route. This toolkit does not provide care or a helpline.', [['safe.html#distress', 'A resident in distress: what to do first'], ['safe.html#after', 'After a serious incident']]],
    [/\b(resident|pg|student|trainee|junior|someone|she|he)\b.*\b(missing(?!\s+(a |the |his |her |their |out on )?(class|teach|seminar|session|posting|dut|deadline|work|log|skill|opportun|exposure|case|round))|disappeared|cannot be found|can.?t be found|not (been )?(seen|found|traceable)|absconded|not come back)\b/i, 'A resident cannot be found', 'Use your hospital\u2019s own route now, and tell the head of department today. This toolkit holds no local procedure for this: yours comes first. The pages below are for the first conversation once the resident is found.', [['safe.html#distress', 'A resident in distress: what to do first'], ['safe.html#after', 'After a serious incident']]],
    [/bull(y|ied|ies|ying)|harass|ragging|ragged|humiliat|intimidat|discriminat|victimi[sz]/i, 'A resident is being bullied, harassed or threatened', 'Protect the resident and their training first. Do not ask them to settle it with the person named. Harassment and discrimination go to the institution\u2019s own committees, not to a repair conversation. This toolkit keeps no account of what happened.', [['safe.html#repair', 'Repair, and what does not go to repair'], ['safe.html#distress', 'A resident in distress: what to do first'], ['safe.html#charter', 'A charter for the department']]],
    [/^\s*(help( me)?( now| please| urgently)?|urgent( help)?|emergency|i need help( now)?)\s*[!.]*\s*$/i, 'Help now', 'For a resident or a patient at risk now, use your hospital\u2019s emergency route first. This toolkit does not provide care or a helpline.', [['safe.html#distress', 'A resident in distress: what to do first'], ['supervision.html#calls', 'A resident is calling me at night'], ['safe.html#after', 'After a serious incident']]],
    [/distress|burn(t|ed)? ?out|breaking down|not coping|crying/i, 'A resident who is struggling', '', [['safe.html#distress', 'A resident in distress'], ['development.html#stalls', 'When progress stalls']]]
  ] : [
    [/suicid|self[- ]?harm|kill myself|want to die|end my life|overdos/i, 'If this is about you, or someone near you, now', 'Tell a person you trust today, or go to your hospital\u2019s emergency department. This toolkit does not provide care or a helpline. The page below lists people to turn to and what to say.', [['seen.html#hard', 'When the training is the hard part']]],
    [/\b(i|i.?m|im|me|we)\b.*\b(not safe|unsafe|in danger|threatened|being threatened|scared|afraid|assaulted|attacked)\b|^\s*(not safe|unsafe)\s*$/i, 'If you are not safe now', 'Go to a place with other people and use your hospital\u2019s security or emergency route. Tell a person you trust today. This toolkit does not provide care or a helpline. The page below lists people to turn to and what to say.', [['seen.html#hard', 'When the training is the hard part'], ['common.html#after', 'After a difficult event']]],
    [/bull(y|ied|ies|ying)|harass|ragging|ragged|humiliat|intimidat|discriminat|victimi[sz]/i, 'If you are being bullied, harassed or threatened', 'It is not yours to carry alone. The page below gives a first step for each of these, and who can take it up, inside and outside your department. This toolkit keeps no account of what happened.', [['seen.html#hard', 'When the training is the hard part: first steps and who can help']]],
    [/(senior|consultant|sr|boss|faculty)\b.*(not|n.t|no|un)\s*(answer|pick|reach|respond|reply|available)|unreachable|no (answer|reply|response)|can.?t reach|cannot reach|\b(nobody|no one|no-one|noone|none of them)\b.*(answer|pick|respond|repl|reach|available)|not (answering|picking up|responding)/i, 'Your senior is not answering', 'For a patient who cannot wait, use your unit\u2019s next contact now; this page is for rehearsal and for afterwards.', [['practice.html#calls', 'Calls and referrals: who to call next, and what to say'], ['seen.html#first', 'Before your first night on call']]],
    [/^\s*(help( me)?( now| please| urgently)?|urgent( help)?|emergency|i need help( now)?)\s*[!.]*\s*$/i, 'Help now', 'For a patient who cannot wait, call your senior or use your unit\u2019s emergency route now. For yourself, tell a person you trust today. This toolkit does not provide care or a helpline.', [['practice.html#callnow', 'Help on duty: calling a senior now'], ['practice.html#calls', 'Calls and referrals: who to call, and what to say'], ['seen.html#hard', 'Help for me: when the training is the hard part']]]
  ];
  D.searchHelp = function (q) {
    q = String(q || ''); var m = null;
    HELP.forEach(function (h) { if (!m && h[0].test(q)) m = h; });
    return m ? { title: m[1], text: m[2], links: m[3] } : null;
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function helpHTML(h) {
    return '<div class="note warn srhelp" role="note"><b>' + esc(h.title) + '</b>' + (h.text ? '<p style="margin:4px 0 6px">' + esc(h.text) + '</p>' : '') +
      '<ul style="margin:6px 0 0 18px">' + h.links.map(function (l) { return '<li><a href="' + l[0] + '">' + esc(l[1]) + '</a></li>'; }).join('') + '</ul></div>';
  }
  /* the search box in the bar at the top: the help box goes above the results */
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || t.id !== 'sq') return;
    var res = $('sres'); if (!res) return;
    setTimeout(function () {
      var old = res.parentNode.querySelector('.srhelp'); if (old) old.parentNode.removeChild(old);
      var h = D.searchHelp(t.value); if (h) res.insertAdjacentHTML('beforebegin', helpHTML(h));
    }, 0);
  });

  /* A filter on one page that finds nothing looks in the whole edition before it says so. */
  function everywhere(input, host, label) {
    if (!input || !host) return;
    var box = document.createElement('div'); box.className = 'everywhere'; box.setAttribute('aria-live', 'polite'); host.parentNode.insertBefore(box, host.nextSibling);
    var run = function () {
      var q = input.value.trim(), h = q ? D.searchHelp(q) : null, shown = host.querySelectorAll(label), none = q.length >= 2 && !Array.prototype.some.call(shown, function (x) { return !x.hidden && x.offsetParent !== null; });
      var hits = none && D.runSearch ? D.runSearch(q).slice(0, 6) : [];
      box.innerHTML = (h ? helpHTML(h) : '') + (none ? '<p class="small" style="margin:10px 0 4px">' + (hits.length ? '<b>Found elsewhere in the ' + (FA ? 'Faculty Edition' : 'PG Edition') + ':</b>' : '<b>Nothing found</b> on this page or in the rest of the ' + (FA ? 'Faculty Edition' : 'PG Edition') + '. Try another word, or the search in the bar at the top.') + '</p>' +
        (hits.length ? '<ul class="small" style="margin:0 0 0 18px">' + hits.map(function (e) { return '<li><a href="' + esc(e[1]) + '">' + esc(e[0]) + '</a> <span class="muted">' + esc(e[2] || '') + '</span></li>'; }).join('') + '</ul>' : '') : '');
    };
    var ready = null;   /* the whole edition's index is loaded the first time it is needed */
    input.addEventListener('input', function () { if (!ready && D.searchReady) ready = D.searchReady(); (ready || Promise.resolve()).then(function () { setTimeout(run, 30); }); });
  }
  function start() {
    if (FA && file === 'tools.html') everywhere($('tlQ'), $('tlOut'), 'a.tcard');
    if (!FA && file === 'practice.html') everywhere($('jq'), $('jobList'), 'a');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 400); }); else setTimeout(start, 400);

  /* Offline copy: say so when a file could not be kept, in place of a silent gap. */
  D.offlineMissing = function () {   /* the list the worker wrote when it made the offline copy; an empty list means the copy is whole */
    if (!window.caches || !D.CFG) return Promise.resolve(null);
    return caches.open((FA ? 'dwwf-v' : 'dww-v') + D.CFG.version).then(function (c) { return c.match('offline-missing.json'); }).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; });
  };
  if (navigator.serviceWorker && navigator.serviceWorker.ready && location.protocol === 'https:') navigator.serviceWorker.ready.then(function () {
    setTimeout(function () {
      D.offlineMissing().then(function (m) {
        if (!m || !m.length) return;
        var told = D.store.get('offlineTold', '');
        if (told === D.CFG.version) return;
        D.store.set('offlineTold', D.CFG.version);
        /* 0.34: fonts and pictures are not needed to read a page. When only they are missing, the message says that the pages are all there. */
        var names = m.slice(0, 2).join(', ') + (m.length > 2 ? ', and more' : ''), extras = m.every(function (f) { return /^fonts\/|\.(png|jpg|mp4|woff2)$/.test(f); });
        if (D.toast) D.toast(extras ? 'The offline copy has every page. ' + m.length + (m.length === 1 ? ' font or picture file' : ' font or picture files') + ' could not be kept (' + names + '), so a page opened offline may use this device\'s own typeface. Your work is not affected. About this toolkit, under offline use, lists them and can try again.'
          : 'The offline copy is not complete: ' + m.length + (m.length === 1 ? ' file' : ' files') + ' could not be kept (' + names + '). The pages still work online. About this toolkit, under offline use, lists them and can try again.');
      });
    }, 4000);
  });
})();
/* ---- TAIL34 begin: added in PG 0.34 and Faculty 0.26. A finder that starts from the situation, a list of what is in the open section,
   words for the search, and one line that says whether a teacher has checked what follows. The same text in both editions.
   Nothing here is sent anywhere, and the finder is a fixed table: no AI and no outside service. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var esc = D.esc, FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  var here = location.pathname.split('/').pop() || 'index.html';

  /* ---------- 1. Review status, said where the material starts ---------- */
  D.rvLine = function (id, what) {
    try {
      var c = D.credit(id); if (c && c.r) return '';
      return '<p class="rvline small" data-rv="' + esc(id) + '"><b>Not yet checked by a teacher.</b> ' + esc(what || 'What follows is a draft. Check anything you will act on with your consultant.') + '</p>';
    } catch (e) { return ''; }
  };

  /* ---------- 2. The finder ----------
     t: [address, name, what you leave with, minutes, kind]; kinds: e an example, p practice, m something to prepare, x an explanation.
     s: [key, the situation in the user's words, the tools that fit, first to last, 1 if it is a matter for a person rather than a tool]. */
  var T = FA ? {
    build: ['teaching.html#build', 'Plan a session in five minutes', 'A timed plan for the topic and format you have', 5, 'm'],
    time: ['teaching.html#time', 'How much time do you have?', 'A ready activity for the minutes you have', 2, 'e'],
    kits: ['teaching.html#teach', 'Session kits', 'Objectives, questions and a case for the topic', 10, 'm'],
    opd: ['teaching.html#opd', 'Teaching in a crowded OPD', 'A plan for before, during and after the clinic', 5, 'x'],
    after: ['teaching.html#afterclinic', 'After the clinic: a three-minute debrief', 'One question the resident will ask differently, and one teaching point of your own', 3, 'p'],
    filter: ['teaching.html#filter', 'What did my instruction filter out?', 'A better way to ask for a case summary', 2, 'p'],
    observe: ['assessment.html#observe', 'Observe: the two-minute card', 'A record of what you saw, with one thing to change', 2, 'm'],   /* 0.49: the card on that page takes two minutes; the full form is beside it */
    fb: ['assessment.html#feedback', 'Feedback', 'A sentence of feedback checked for what it names and asks', 5, 'p'],
    ending: ['assessment.html#ending', 'Before you knew the ending', 'A test of whether the outcome is doing your marking', 8, 'p'],
    audit: ['development.html#oppaudit', 'The teaching opportunity audit', 'What to arrange before any plan about the resident', 3, 'm'],
    stalls: ['development.html#stalls', 'When progress stalls', 'A way to explore the difficulty together', 15, 'x'],
    plan: ['development.html#plan', 'Educational plans', 'A written plan with dates and support', 20, 'm'],
    distress: ['safe.html#distress', 'A resident in distress', 'The first conversation, and who else to involve', 5, 'x'],
    calls: ['supervision.html#calls', 'Night calls', 'What to ask on the call, and when to come in', 3, 'x'],
    first: ['research.html#first', 'Your first thesis student', 'The first three meetings, planned', 15, 'x'],
    trouble: ['research.html#trouble', 'Ten thesis problems', 'A next step for the problem in front of you', 5, 'x'],
    meeting: ['research.html#meeting', 'Thesis meetings', 'A meeting note with decisions and dates', 10, 'm'],
    blueprint: ['exams.html#blueprint', 'Blueprint', 'A paper whose marks follow the syllabus', 20, 'm'],
    questions: ['exams.html#questions', 'Better questions', 'A question rewritten to test reasoning', 10, 'p'],
    mock: ['exams.html#mock', 'Mock examinations', 'A mock that runs to time', 20, 'm'],
    endpost: ['supervision.html#endposting', 'The end-of-posting conversation', 'Six answers of your own before you meet the resident', 10, 'm'],
    handover: ['supervision.html#handover', 'Handover between postings', 'What the next supervisor needs to arrange', 10, 'm'],
    review: ['assessment.html#review', 'Quarterly review', 'A summary that says how much was observed', 20, 'm'],
    predict: ['lab.html#predict', 'Predict the misunderstanding', 'A revised explanation for next time', 4, 'p'],
    watch: ['teaching.html#watch', 'Watch yourself teach', 'Three things you did not know you do', 20, 'p'],
    lab: ['lab.html', 'Practice Lab', 'A rehearsal with a virtual resident', 10, 'p'],
    senior: ['academy.html#senior', 'Senior residents', 'A first week of teaching, planned', 10, 'x'],
    first100: ['academy.html#first100', 'First 100 days', 'What to do in the first months as a teacher', 10, 'x'],
    ward: ['teaching.html#ward', 'Teaching on the ward and in the OPD', 'One question that fits the resident\'s year', 5, 'e'],
    home: ['index.html', 'The front page', 'Every task, by kind of work', 2, 'x'],
    tools: ['tools.html', 'Forms and tools', 'Every form in one list', 2, 'x'],
    programme: ['department.html#programme', 'The year\'s programme', 'A teaching calendar for the year', 30, 'm'],
    resources: ['department.html#resources', 'Few resources', 'A programme that one or two teachers can run', 10, 'x']
  } : {
    seen: ['seen.html#today', 'Seen today', 'Five minutes of questions on the topic, and a line for your log', 5, 'p'],
    after: ['seen.html#afterclinic', 'After the clinic', 'One question you will ask differently next time', 1, 'p'],
    batch: ['seen.html#firstbatch', 'The first batch', 'A one-line update rewritten after one more question', 2, 'e'],
    form: ['cases.html#formulation', 'Formulation', 'A formulation to discuss with your supervisor', 20, 'm'],
    phen: ['cases.html#phenomenology', 'Phenomenology lab', 'Which of two look-alike phenomena it was', 10, 'x'],
    notes: ['practice.html#notes', 'Clinical notes', 'A note the next reader can act on', 10, 'm'],
    present: ['cases.html#present', 'Prepare a presentation', 'A presentation in the order an examiner expects', 20, 'm'],
    oneline: ['practice.html#oneline', 'The one-line summary', 'One or two sentences to open with', 10, 'p'],
    abc: ['cases.html#abc', 'The ABC check', 'Three answers to say before you present', 1, 'p'],
    timer: ['cases.html#timer', 'Long-case timer', 'A long case done against the clock', 45, 'p'],
    two: ['seen.html#debrief', 'Two-question debrief', 'Your question matched to a kit and kept on your list', 2, 'm'],
    kind: ['seen.html#leftover', 'What kind of question is it?', 'Where to take a question that was left over', 2, 'x'],
    viva: ['cases.html#viva', 'Viva practice', 'Five questions answered aloud', 10, 'p'],
    fb: ['seen.html#feedback', 'Feedback I was given', 'One thing to do, and a date to look again', 2, 'm'],
    changed: ['seen.html#changedplan', 'The consultant changed my plan', 'What you overlooked, and what to check next time', 2, 'e'],
    sup: ['common.html#super', 'Good supervision', 'Words for asking a consultant a question', 10, 'x'],
    obs: ['common.html#observe', 'Be observed', 'A request to be watched, ready to send', 5, 'm'],
    kit: ['academics.html', 'This week\'s seminar kit', 'Objectives, reading and questions for the session', 30, 'm'],
    prep: ['academics.html#prepare', 'Prepare a seminar or journal club', 'A plan for the talk, slide by slide', 30, 'm'],
    stats: ['academics.html#stats', 'The statistics in a paper', 'What the numbers in this week\'s paper mean', 20, 'x'],
    stuck: ['thesis.html#stuck', 'Thesis troubleshooting', 'A next step for the problem in front of you', 5, 'x'],
    recruit: ['thesis.html#recruitment', 'Recruitment tracker', 'Whether recruitment is on course, with its assumptions', 5, 'm'],
    clinic: ['thesis.html#clinic', 'Thesis Clinic form', 'Your question written so that a guide can answer it', 10, 'm'],
    feas: ['thesis.html#feasibility', 'Feasibility check', 'Whether the study can be done in the time you have', 15, 'm'],
    catchup: ['planner.html#catchup', 'A catch-up plan', 'A plan from today that fits the hours you have', 10, 'm'],
    week: ['seen.html#restart', 'A focused week', 'Seven days with one task each', 5, 'm'],
    gaps: ['planner.html#gaps', 'Not available where I train', 'What to ask for, and what to read meanwhile', 10, 'x'],
    atlas: ['atlas.html', 'Past paper atlas', 'What has been asked, by topic', 15, 'x'],
    writing: ['atlas.html#writing', 'Answer-writing practice', 'One timed answer marked against a checklist', 30, 'p'],
    mockx: ['cases.html#mock', 'Mock examination', 'A mock long case with a marking sheet', 45, 'p'],
    judge: ['labs.html#judgment', 'Clinical judgement: cases in parts', 'A decision made before the next part is shown', 15, 'p'],
    reason: ['cases.html#reasoning', 'Reasoning cases', 'One common thinking error, met in a case', 20, 'p'],
    sameday: ['cases.html#sameday', 'The same case on a different day', 'What changes your reading when the facts do not', 5, 'p'],
    hard: ['seen.html#hard', 'When the training is the hard part', 'First steps, and who can help', 5, 'x'],
    rules: ['seen.html#rules', 'Leave and hours', 'What the regulations say, to take to your department', 5, 'x'],
    first: ['seen.html#first', 'Before your first', 'What to have ready before a first duty, clinic or presentation', 5, 'x'],
    first30: ['common.html#first30', 'First 30 days', 'A month of small first steps', 5, 'x'],
    home: ['index.html', 'The front page', 'Three things for a first visit', 2, 'x'],
    calls: ['practice.html#calls', 'Before you call a senior', 'What to have ready, and how to say it', 2, 'm'],
    endpost: ['postings.html#endposting', 'At the end of a posting', 'A one-page educational handover that is yours', 10, 'm'],
    family: ['seen.html#familymsg', 'The family group message', 'A reply you have said aloud once', 2, 'p']
  };
  var S = FA ? [
    ['teach', 'I am teaching in the next hour', ['build', 'time', 'kits']],
    ['opd', 'The OPD is too crowded to teach', ['after', 'opd', 'filter']],
    ['saw', 'I have just watched a resident work', ['observe', 'fb', 'ending']],
    ['strug', 'A resident is struggling', ['audit', 'stalls', 'plan']],
    ['dist', 'A resident seems distressed', ['distress'], 1],
    ['night', 'A resident is calling me at night', ['calls']],
    ['thesis', 'I am guiding a thesis', ['trouble', 'meeting', 'first']],
    ['exam', 'I have to set or mark an examination', ['blueprint', 'questions', 'mock']],
    ['post', 'A posting is ending', ['endpost', 'handover', 'review']],
    ['better', 'I want to teach better', ['predict', 'watch', 'lab']],
    ['sr', 'I have just become a senior resident', ['senior', 'ward', 'first100']],
    ['dept', 'My department has few teachers', ['resources', 'programme', 'time']],
    ['begin', 'I am not sure where to begin', ['home', 'time', 'tools']]
  ] : [
    ['seen', 'I have just seen a patient', ['seen', 'after', 'batch', 'phen', 'form', 'notes']],
    ['present', 'I have to present a case', ['present', 'oneline', 'abc', 'timer', 'form']],
    ['asked', 'I was asked a question I could not answer', ['two', 'kind', 'viva']],
    ['corrected', 'My consultant corrected something I did', ['fb', 'changed', 'sup', 'obs']],
    ['session', 'I have to prepare for an academic session', ['kit', 'prep', 'stats']],
    ['thesis', 'I am struggling with my thesis', ['stuck', 'recruit', 'clinic', 'feas']],
    ['behind', 'I am falling behind', ['catchup', 'week', 'gaps']],
    ['exam', 'I have an examination coming', ['atlas', 'viva', 'writing', 'mockx']],
    ['free', 'I have some free time and want to learn', ['seen', 'judge', 'reason', 'sameday']],
    ['post', 'My posting is ending', ['endpost', 'gaps', 'obs']],
    ['hard', 'I am finding residency difficult', ['hard', 'rules', 'family'], 1],
    ['begin', 'I am not sure where to begin', ['home', 'first', 'first30']]
  ];
  var DAY = FA ? [
    ['Before work', [['Choose one thing to teach today', 'teaching.html#time'], ['Plan who sees what in the OPD', 'teaching.html#opd'], ['Prepare a session', 'teaching.html#build'], ['Look at the week\'s academic programme', 'department.html#programme']]],
    ['During work', [['Show a skill, and say why', 'teaching.html#ward'], ['Watch one encounter', 'assessment.html#observe'], ['Teach in two minutes', 'teaching.html#time'], ['Answer a resident\'s call', 'supervision.html#calls']]],
    ['After work', [['Three minutes after the clinic', 'teaching.html#afterclinic'], ['Give one piece of feedback', 'assessment.html#feedback'], ['Note a teaching session that was lost', 'department.html#lost'], ['One thing I learnt as a teacher', 'learning.html#transfer']]]
  ] : [
    ['Before work', [['Questions that are due back today', 'seen.html#today'], ['Before a first duty, clinic or presentation', 'seen.html#first'], ['What this posting should give me', 'postings.html'], ['A question I left open', 'seen.html#debrief']]],
    ['During work', [['Prepare a presentation', 'cases.html#present'], ['Write a clinical note', 'practice.html#notes'], ['Write a referral or a letter', 'practice.html#paperwork'], ['Call a senior', 'practice.html#calls']]],
    ['After work', [['After the clinic: 20 seconds', 'seen.html#afterclinic'], ['Learn from one patient', 'seen.html#today'], ['Write down feedback I was given', 'seen.html#feedback'], ['Come back to an earlier question', 'seen.html#debrief']]]
  ];
  var FIRST = FA ? [
    ['8:00 am', 'A new resident joins your unit today.', 'What to say in the first ten minutes', 'department.html#induction'],
    ['9:30 am', 'The OPD is full, and two residents are waiting to present.', 'Who sees what, and one thing to listen for', 'teaching.html#opd'],
    ['11:00 am', 'You watch a resident explain a diagnosis to a family.', 'One observation and one thing to change', 'assessment.html#observe'],
    ['1:00 pm', 'The clinic ends late.', 'Three minutes before everyone leaves', 'teaching.html#afterclinic'],
    ['3:00 pm', 'Your thesis student has recruited four people in two months.', 'A next step for a slow study', 'research.html#trouble'],
    ['4:30 pm', 'A colleague says one resident is "weak".', 'What the department offered, before any label', 'development.html#oppaudit'],
    ['9:00 pm', 'The duty resident calls about an agitated patient.', 'What to ask, and when to come in', 'supervision.html#calls']
  ] : [
    ['8:00 am', 'You are asked to present a patient on rounds.', 'A presentation in the expected order', 'cases.html#present'],
    ['10:00 am', 'A patient describes something you find hard to name.', 'Two look-alike phenomena, side by side', 'cases.html#phenomenology'],
    ['12:30 pm', 'You need to write a follow-up note.', 'A note the next reader can act on', 'practice.html#notes'],
    ['2:00 pm', 'Your consultant corrects how you asked a question.', 'One thing to do, and a date to look again', 'seen.html#feedback'],
    ['4:00 pm', 'You are given a seminar topic.', 'Its objectives, reading and questions', 'academics.html'],
    ['5:00 pm', 'You meet your thesis guide.', 'Whether an idea can be done in the time', 'thesis.html#feasibility'],
    ['5:30 pm', 'The clinic is over.', 'One question you will ask differently next time', 'seen.html#afterclinic'],
    ['8:00 pm', 'Tonight is your first night duty.', 'What to have ready before you go', 'seen.html#first']
  ];
  var TIMES = [[2, '2 minutes'], [10, '10 minutes'], [30, '30 minutes'], [60, 'An hour']], KINDS = [['e', 'Show me an example'], ['p', 'Help me practise'], ['m', 'Help me prepare something'], ['x', 'Explain it']];
  D.finderData = { tools: T, situations: S, day: DAY, first: FIRST };
  function mins(n) { return n <= 1 ? 'about a minute' : n + ' minutes'; }
  function card(k, main) {
    var t = T[k]; if (!t) return '';
    return '<a class="fcard' + (main ? ' main' : '') + '" href="' + esc(t[0]) + '"><b>' + esc(t[1]) + '</b><span>You leave with: ' + esc(t[2].charAt(0).toLowerCase() + t[2].slice(1)) + '.</span><small>' + esc(mins(t[3])) + '</small></a>';
  }
  /* The order of a situation's tools is the editors' order. A time or a kind of help moves the ones that fit to the front; nothing is hidden for a person-first matter. */
  function pick(s, time, kind) {
    var ks = s[2].slice();
    /* 0.49: on the front page, the front page is not offered as the place to start; and one destination is offered once */
    if (here === 'index.html') { var off49 = ks.filter(function (k) { return T[k] && T[k][0].split('#')[0] !== 'index.html'; }); if (off49.length) ks = off49; }
    var seen49 = {}; ks = ks.filter(function (k) { var u = T[k] && T[k][0]; if (!u || seen49[u]) return false; seen49[u] = 1; return true; });
    if (s[3]) return { ks: ks.slice(0, 3), note: '' };
    var fit = function (k) { var t = T[k]; return (!time || t[3] <= time) && (!kind || t[4] === kind); };
    var a = ks.filter(fit), b = ks.filter(function (k) { return !fit(k); });
    /* 0.35: the line says which choice could not be met, and with a time chosen the nearest are the shortest */
    var tm = function (k) { return T[k][3]; }, tword = time >= 60 ? 'an hour' : time + ' minutes';
    var what = time && kind ? 'both choices' : (time ? '' : 'that kind of help');
    var note = (time || kind) && !a.length ? (time && !kind ? 'Nothing for this situation takes ' + tword + ' or less. These are the nearest, shortest first.' : 'Nothing for this situation fits ' + what + '. These are the nearest' + (time ? ', shortest first' : '') + '.') : '';
    if (!a.length && time) b.sort(function (x, y) { return ((!kind || T[x][4] === kind) ? 0 : 1) - ((!kind || T[y][4] === kind) ? 0 : 1) || tm(x) - tm(y); });
    return { ks: a.concat(b).slice(0, 3), note: note };
  }
  function openFinder(view) {
    var st = { view: view || 'sit', s: '', time: 0, kind: '' };
    D.modal('What do you need help with?', '<div class="fdr"><div class="row fviews" role="group" aria-label="Ways to look"><button type="button" class="small" data-fv="sit">By situation</button><button type="button" class="small" data-fv="day">By time of day</button><button type="button" class="small" data-fv="first">' + (FA ? 'A first day as a supervisor' : 'A first day') + '</button></div><div id="fdrOut" aria-live="polite"></div></div>');
    var out = document.getElementById('fdrOut'), box = out.parentNode;
    function draw() {
      [].forEach.call(box.querySelectorAll('[data-fv]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.fv === st.view)); });
      if (st.view === 'day') { out.innerHTML = '<div class="fday">' + DAY.map(function (c) { return '<div><h3>' + esc(c[0]) + '</h3><ul>' + c[1].map(function (l) { return '<li><a href="' + esc(l[1]) + '">' + esc(l[0]) + '</a></li>'; }).join('') + '</ul></div>'; }).join('') + '</div>'; return; }
      if (st.view === 'first') { out.innerHTML = '<p class="small muted" style="margin:8px 0">' + (FA ? 'A fictional first day as a supervisor. ' : 'A fictional first day. ') + 'Each moment opens the tool that fits it. Nothing is entered or kept.</p><ol class="ffirst">' + FIRST.map(function (f) { return '<li><b>' + esc(f[0]) + '.</b> ' + esc(f[1]) + ' <a href="' + esc(f[3]) + '">' + esc(f[2]) + '</a></li>'; }).join('') + '</ol>'; return; }
      var h = '<div class="chips fsit" role="group" aria-label="Situations">' + S.map(function (s) { return '<button type="button" data-fs="' + s[0] + '" aria-pressed="' + (st.s === s[0]) + '">' + esc(s[1]) + '</button>'; }).join('') + '</div>';
      var s = null; S.forEach(function (x) { if (x[0] === st.s) s = x; });
      if (s) {
        var f49 = ''; if (!s[3]) f49 = '<p class="small" style="margin:14px 0 4px">How much time do you have? <span class="muted">(optional: it changes the suggestion above)</span></p><div class="chips" role="group" aria-label="Time">' + TIMES.map(function (t) { return '<button type="button" data-ft="' + t[0] + '" aria-pressed="' + (st.time === t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>' +
          '<p class="small" style="margin:10px 0 4px">What would help most? <span class="muted">(optional)</span></p><div class="chips" role="group" aria-label="Kind of help">' + KINDS.map(function (k) { return '<button type="button" data-fk="' + k[0] + '" aria-pressed="' + (st.kind === k[0]) + '">' + esc(k[1]) + '</button>'; }).join('') + '</div>';
        var p = pick(s, st.time, st.kind);
        h += '<div class="fres" id="fdrRes">' + (s[3] ? '<p class="small" style="margin:10px 0 6px">A person helps more than a page here. The first link says who, and what to do first.</p>' : '') + (p.note ? '<p class="small muted" style="margin:10px 0 6px">' + esc(p.note) + '</p>' : '') +
          '<p class="small muted" style="margin:10px 0 4px">Start here</p>' + card(p.ks[0], 1) + (p.ks.length > 1 ? '<p class="small muted" style="margin:10px 0 4px">Or</p>' + p.ks.slice(1).map(function (k) { return card(k, 0); }).join('') : '') + '</div>' + f49;   /* 0.49: the suggestion comes straight after the situations, and the two optional questions after it */
      } else h += '<p class="small muted" style="margin:10px 0 0">Choose the line nearest to where you are. With a keyboard, the arrow keys move along the list. Or use Search for a topic or a form.</p>';
      out.innerHTML = h;
      /* 0.49: the situations are one stop for the Tab key (the arrow keys move within them), so the next Tab reaches the suggestion */
      var fs49 = [].slice.call(out.querySelectorAll('[data-fs]')), cur49 = fs49.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0] || fs49[0];
      fs49.forEach(function (b) { b.tabIndex = b === cur49 ? 0 : -1; });
    }
    box.addEventListener('keydown', function (e) {   /* 0.49 */
      var t = e.target; if (!t || !t.dataset || !t.dataset.fs) return;
      var L = [].slice.call(box.querySelectorAll('[data-fs]')), i = L.indexOf(t), n = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % L.length; else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + L.length) % L.length; else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = L.length - 1;
      if (n < 0) return; e.preventDefault(); L.forEach(function (b, k) { b.tabIndex = k === n ? 0 : -1; }); L[n].focus();
    });
    box.addEventListener('click', function (e) {
      var t = e.target.closest('button, a'); if (!t) return;
      /* 0.35: the list is drawn again after each choice, so the keyboard is put back on the button that was pressed */
      var back = function (sel) { var b = box.querySelector(sel); if (b) { try { b.focus({ preventScroll: true }); } catch (x) { b.focus(); } } };
      if (t.dataset.fv) { st.view = t.dataset.fv; draw(); return; }
      if (t.dataset.fs) { st.s = t.dataset.fs; st.time = 0; st.kind = ''; draw(); var r = document.getElementById('fdrRes'); if (r && r.scrollIntoView) r.scrollIntoView({ block: 'nearest' }); back('[data-fs="' + st.s + '"]'); return; }
      if (t.dataset.ft) { var ftv = t.dataset.ft; st.time = st.time === +ftv ? 0 : +ftv; draw(); back('[data-ft="' + ftv + '"]'); return; }
      if (t.dataset.fk) { var fkv = t.dataset.fk; st.kind = st.kind === fkv ? '' : fkv; draw(); back('[data-fk="' + fkv + '"]'); return; }
      if (t.tagName === 'A') { D.closeModal(); var h = t.getAttribute('href'); if (h.split('#')[0] === here && h.indexOf('#') < 0) { e.preventDefault(); window.scrollTo(0, 0); } }
    });
    draw();
  }
  D.openFinder = openFinder;
  D.finder50 = function () {
    var out = S.map(function (s) { var p = pick(s, 0, ''); return [s[1], p.ks.filter(function (k) { return T[k]; }).map(function (k) { return [T[k][1], T[k][0]]; })]; });
    DAY.forEach(function (c) { c[1].forEach(function (l) { out.push([l[0], [[l[0], l[1]]]]); }); });
    return out;
  };
  /* The search box: a way to the finder under it, and the nearest matches when nothing has all the words. Done from here, after the box has
     drawn its own answer, so that the search box's own lines stay as the earlier build steps expect them. */
  function row() { var r = document.getElementById('sres'); if (r && !document.getElementById('sFinder')) r.insertAdjacentHTML('afterend', '<p class="small finderrow" id="sFinder">Not sure what to search for? <button type="button" class="link" data-finder="sit">Start from your situation</button></p>'); }
  function nearest(e) {
    var q = e.target; if (!q || q.id !== 'sq') return; row();
    var r = document.getElementById('sres'), v = q.value.trim(); if (!r || !v || !D.runSearchNear) return;
    if (r.querySelector('.snear')) return;
    var first = r.firstElementChild, none = /Nothing found/.test(r.textContent) && !r.querySelector('a:not([data-near52])'), textOnly = !!first && /\bsft\b/.test(first.className) && /^Mentioned in the text/.test(first.textContent);
    if (!none && !textOnly) return;   /* a tool or a topic was found by name: nothing to add */
    var hits = D.runSearchNear(v); if (!hits.length) return;
    var h = '<li class="muted sfix snear">No tool or topic has all of those words. These are the nearest.</li>' + hits.map(function (x) { return '<li><a href="' + x[1] + '"><span>' + esc(x[0]) + '</span><small>' + esc(x[2]) + '</small></a></li>'; }).join('');
    if (none) r.innerHTML = h; else r.insertAdjacentHTML('afterbegin', h);
  }
  document.addEventListener('input', nearest);
  document.addEventListener('focusin', function (e) { if (e.target && e.target.id === 'sq') row(); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-finder]'); if (!b) return; e.preventDefault(); if (D.closeModal && document.querySelector('.modal.open')) D.closeModal(); openFinder(b.getAttribute('data-finder') || 'sit'); });
  /* the new places, for the search */
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat(Object.keys(T).filter(function (k) { return /#(afterclinic|firstbatch|filter|ending|oppaudit|endposting|predict|changedplan|leftover|abc|sameday|familymsg)$/.test(T[k][0]); }).map(function (k) { return [T[k][1], T[k][0], 'Tool', T[k][2] + (/afterclinic/.test(T[k][0]) ? ' opd debrief end of clinic consolidate what did i learn next clinic' : '') + (/endposting/.test(T[k][0]) ? ' educational handover end of posting rotation' : '')]; }))
    .concat(FA ? [['The same resident on a different day', 'assessment.html#sameresident', 'Tool', 'calibrate assessor bias instrument'], ['What did the interpreter leave out?', 'teaching.html#interpreter', 'Tool', 'language interpreter mock long case'], ['The patient who was never presented', 'teaching.html#neverpresented', 'Tool', 'case conference selection'], ['The teacher\'s own blind spot', 'development.html#blindspot', 'Tool', 'struggling resident department']]
      : [['Where did this conclusion come from?', 'cases.html#origin', 'Tool', 'poor insight copied notes record conclusion'], ['What did the interpreter leave out?', 'cases.html#interpreter', 'Tool', 'language interpreter mock long case'], ['Ten weeks of PSYCHIATRY', 'seen.html#psychiatry', 'Tool', 'mnemonic attributes patience silence'], ['Switch chairs at handover', 'seen.html#switchchairs', 'Tool', 'junior senior handover'], ['The supervision I did not receive', 'postings.html#notreceived', 'Tool', 'ask for observation request posting'], ['What would change in our clinic?', 'common.html#ourclinic', 'Tool', 'service improvement audit']]);

  /* ---------- 3. What is in the open section ----------
     A section can run to several screens, and an exercise far down it is not found. Where the open section has three or more headed parts,
     a short list of them is written at its top. The list is made from the page as it stands, so it cannot go out of date. */
  function slug(s) { return 'j-' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }
  function jump() {
    var nav = document.getElementById('tabs'); if (!nav) return;
    [].forEach.call(document.querySelectorAll('main section[id]'), function (sec) {
      if (sec.hidden) return;
      var hs = [].filter.call(sec.querySelectorAll('h2, h3'), function (h) {
        var p = h.parentNode; if (p !== sec && !(p.parentNode === sec && /\b(ad|endpost)\b/.test(p.className || ''))) return false;
        if (h.tagName === 'H2' && h === sec.firstElementChild) return false;   /* the section's own title */
        return !h.hidden && (h.textContent || '').trim().length > 2;
      });
      var old = sec.querySelector(':scope > nav.jump34'), key = hs.map(function (h) { return h.textContent; }).join('|');
      if (hs.length < 3) { if (old) old.remove(); return; }
      if (old && old.getAttribute('data-k') === String(key.length) + ':' + hs.length) return;
      if (old) old.remove();
      var n = document.createElement('nav'); n.className = 'jump34 noprint'; n.setAttribute('aria-label', 'In this section'); n.setAttribute('data-k', String(key.length) + ':' + hs.length);
      n.innerHTML = '<b>In this section</b> ' + hs.map(function (h) {
        if (!h.id) { var id = slug(h.textContent), i = 2; while (document.getElementById(id)) id = slug(h.textContent) + '-' + (i++); h.id = id; }
        var c = h.cloneNode(true); [].forEach.call(c.querySelectorAll('.clock, button, small'), function (x) { x.remove(); });
        return '<a href="#' + esc(h.id) + '" data-jump="1">' + esc(c.textContent.trim()) + '</a>';
      }).join('');
      var first = sec.firstElementChild; if (first && /^H2$/.test(first.tagName)) first.insertAdjacentElement('afterend', n); else sec.insertBefore(n, sec.firstChild);
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-jump]'); if (!a) return;
    var el = document.getElementById(a.getAttribute('href').slice(1)); if (!el) return;
    e.preventDefault(); el.scrollIntoView({ block: 'start' }); var hd = /^H[1-4]$/.test(el.tagName) ? el : el.querySelector('h2, h3'); if (hd) { if (!hd.hasAttribute('tabindex')) hd.setAttribute('tabindex', '-1'); try { hd.focus({ preventScroll: true }); } catch (x) {} }
  });
  function soon() { setTimeout(jump, 60); setTimeout(jump, 700); }
  if (document.getElementById('tabs')) { window.addEventListener('hashchange', soon); if (document.readyState === 'complete') soon(); else window.addEventListener('load', soon); }
  D.jumpList = jump;
})();
/* ---- TAIL34 end ---- */

/* ---- TAIL35 begin: added in PG 0.35 and Faculty 0.27, after the release audit of 23 December 2026. A line that spells out an abbreviation in the search box,
   the state of the offline copy with a way to try missed files again, and a way to read one part of a long section at a time. The same text in both editions.
   Nothing here is sent anywhere. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var esc = D.esc, FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');

  /* ---------- 1. An abbreviation in the search box is spelt out, and one with two meanings asks which ---------- */
  D.glossLine = function (q, cls) {
    var G = D.GLOSS || {}, w = String(q || '').trim().toLowerCase(); if (!w || /\s/.test(w) || !G[w]) return '';
    var g = G[w], up = w.toUpperCase();
    if (g.length === 1) return '<span class="' + (cls || 'sgloss') + '"><b>' + esc(up) + '</b>: ' + esc(g[0][0]) + '.</span>';
    return '<span class="' + (cls || 'sgloss') + '"><b>' + esc(up) + '</b> has more than one meaning here. Which do you mean? ' + g.map(function (x) { return '<button type="button" class="link" data-gloss="' + esc(x[0]) + '">' + esc(x[0]) + '</button>'; }).join(' ') + '</span>';
  };
  function sgloss(e) {
    var q = e.target; if (!q || q.id !== 'sq') return;
    var r = document.getElementById('sres'); if (!r) return;
    var old = r.querySelector('.sglossrow'); if (old) old.remove();
    var h = D.glossLine(q.value); if (!h) return;
    r.insertAdjacentHTML('afterbegin', '<li class="muted sfix sglossrow">' + h + '</li>');
  }
  document.addEventListener('input', sgloss);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-gloss]'); if (!b) return;
    var box = b.closest('.modal, section, main') || document, q = box.querySelector('#sq') || box.querySelector('input[type=search]'); if (!q) return;
    e.preventDefault(); q.value = b.getAttribute('data-gloss'); q.dispatchEvent(new Event('input', { bubbles: true })); try { q.focus(); } catch (x) {}
  });

  /* ---------- 2. The offline copy: pages and tools are told apart from fonts and pictures, and a missed file can be tried again ---------- */
  var EXTRA = /^fonts\/|\.(png|jpg|jpeg|svg|mp4|woff2)$/i, CNAME = function () { return (FA ? 'dwwf-v' : 'dww-v') + (D.CFG ? D.CFG.version : ''); };
  D.offlineState = function () {
    if (!window.caches || !D.offlineMissing || location.protocol !== 'https:') return Promise.resolve({ known: false });
    return D.offlineMissing().then(function (m) { if (!m) return { known: false }; return { known: true, core: m.filter(function (f) { return !EXTRA.test(f); }), extra: m.filter(function (f) { return EXTRA.test(f); }) }; });
  };
  D.offlineRetry = function () {
    return D.offlineMissing().then(function (m) {
      if (!m || !m.length) return [];
      return caches.open(CNAME()).then(function (c) {
        var still = [];
        return Promise.all(m.map(function (f) { var u = /\.(js|css)$/.test(f) ? f + '?v=' + D.CFG.version : f; return c.add(new Request(u, { cache: 'reload' })).catch(function () { still.push(f); }); }))
          .then(function () { return c.put('offline-missing.json', new Response(JSON.stringify(still), { headers: { 'Content-Type': 'application/json' } })); }).then(function () { return still; });
      });
    }).catch(function () { return null; });
  };
  function names(a) { return a.slice(0, 6).map(function (f) { return f.replace(/^fonts\//, ''); }).join(', ') + (a.length > 6 ? ', and ' + (a.length - 6) + ' more' : ''); }
  function offDraw(box, said) {
    D.offlineState().then(function (s) {
      var h;
      if (!s.known) h = '<p style="margin:0"><b>Offline copy.</b> This browser has not made one yet, or cannot. It is made the first time a page is opened from the website over a secure connection, and takes a few seconds.</p>';
      else {
        var n = s.core.length + s.extra.length;
        h = '<p style="margin:0 0 6px"><b>Offline copy on this device.</b></p><ul style="margin:0 0 6px">' +
          '<li id="offCore">Pages and tools: ' + (s.core.length ? '<b>' + s.core.length + ' not kept</b> (' + esc(names(s.core)) + '). Those pages need a connection until they are.' : 'all kept. Every page opens without a connection.') + '</li>' +
          '<li id="offExtra">Fonts and pictures: ' + (s.extra.length ? s.extra.length + ' not kept (' + esc(names(s.extra)) + '). The pages still open; the lettering may be this device\'s own, and a logo may be missing.' : 'all kept.') + '</li></ul>' +
          (n ? '<div class="row"><button type="button" class="small" id="offTry">Try those ' + n + (n === 1 ? ' file' : ' files') + ' again</button></div>' : '') +
          '<p class="small muted" id="offSaid" role="status" style="margin:6px 0 0">' + esc(said || (n ? 'A file is missed when the connection drops while the copy is made, or when it is not on the website.' : '')) + '</p>';
      }
      box.innerHTML = h;
    });
  }
  function offBox() {
    if (!/about\.html$/.test(location.pathname) && !document.getElementById('offState')) return;
    var box = document.getElementById('offState');
    if (!box) {
      var h3 = [].filter.call(document.querySelectorAll('h3'), function (h) { return /offline\?/i.test(h.textContent); })[0] || document.getElementById('phone'); if (!h3) return;
      var p = h3.nextElementSibling; box = document.createElement('div'); box.id = 'offState'; box.className = 'note'; box.style.margin = '10px 0 14px';
      (p && p.tagName === 'P' ? p : h3).insertAdjacentElement('afterend', box);
    }
    offDraw(box, '');
    box.addEventListener('click', function (e) {
      if (!e.target || e.target.id !== 'offTry') return;
      e.target.disabled = true; var said = document.getElementById('offSaid'); if (said) said.textContent = 'Trying again...';
      D.offlineRetry().then(function (still) {
        offDraw(box, still === null ? 'That could not be done in this browser.' : (still.length ? still.length + (still.length === 1 ? ' file is' : ' files are') + ' still not kept. Check the connection, or ask whoever uploaded the website whether the file is there.' : 'Done. Every file is now kept.'));
      });
    });
  }
  if (document.readyState === 'complete') setTimeout(offBox, 300); else window.addEventListener('load', function () { setTimeout(offBox, 300); });

  /* ---------- 3. One part of a long section at a time ----------
     A section with several headed parts can run to many screens. The list at its top (0.34) gains a switch: with it on, choosing a part shows that part alone,
     with a line that says so and a way back to the whole section. Print always gives the whole section. The parts are worked out from the page as it stands. */
  var soloOn = false; try { soloOn = !!D.store.get('solo35', false); } catch (e) {}
  function groups(sec) {
    var G = [], cur = null, nav = sec.querySelector(':scope > nav.jump34'); if (!nav) return G;
    var ids = [].map.call(nav.querySelectorAll('a[data-jump]'), function (a) { return a.getAttribute('href').slice(1); });
    [].forEach.call(sec.children, function (el) {
      if (el === nav || /\bsolobar35\b/.test(el.className || '')) return;
      var mine = ids.filter(function (id) { var h = document.getElementById(id); return h && (h === el || el.contains(h)); });
      if (mine.length) { cur = { ids: mine, els: [el] }; G.push(cur); } else if (cur) cur.els.push(el);
    });
    return G;
  }
  function soloShow(sec, id) {
    var G = groups(sec), bar = sec.querySelector(':scope > .solobar35'), nav = sec.querySelector(':scope > nav.jump34');
    [].forEach.call(sec.querySelectorAll(':scope > .solo35'), function (el) { el.classList.remove('solo35'); });
    var g = null; G.forEach(function (x) { if (x.ids.indexOf(id) >= 0) g = x; });
    if (!soloOn || !g || G.length < 2) { if (bar) bar.remove(); sec.removeAttribute('data-solo'); return false; }
    G.forEach(function (x) { if (x !== g) x.els.forEach(function (el) { el.classList.add('solo35'); }); });
    var h = document.getElementById(id), c = h.cloneNode(true); [].forEach.call(c.querySelectorAll('.clock, button, small'), function (x) { x.remove(); });
    if (!bar) { bar = document.createElement('p'); bar.className = 'solobar35 noprint small'; bar.setAttribute('role', 'status'); nav.insertAdjacentElement('afterend', bar); }
    var i = G.indexOf(g);
    bar.innerHTML = 'Showing one part: <b>' + esc(c.textContent.trim()) + '</b> (' + (i + 1) + ' of ' + G.length + '). ' + (i + 1 < G.length ? '<button type="button" class="link" data-solo-next="' + esc(G[i + 1].ids[0]) + '">Next part</button> ' : '') + '<button type="button" class="link" data-solo-all="1">Show the whole section</button>';
    sec.setAttribute('data-solo', id); return true;
  }
  function soloDress() {
    [].forEach.call(document.querySelectorAll('main section[id] > nav.jump34'), function (nav) {
      if (nav.querySelector('[data-solo-toggle]')) return;
      nav.insertAdjacentHTML('beforeend', ' <button type="button" class="link solosw35" data-solo-toggle="1" aria-pressed="' + soloOn + '">One part at a time</button>');
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-solo-toggle], [data-solo-all], [data-solo-next], nav.jump34 a[data-jump]'); if (!t) return;
    var sec = t.closest('section[id]'); if (!sec) return;
    if (t.hasAttribute('data-solo-toggle')) {
      soloOn = !soloOn; try { D.store.set('solo35', soloOn); } catch (x) {}
      [].forEach.call(document.querySelectorAll('[data-solo-toggle]'), function (b) { b.setAttribute('aria-pressed', String(soloOn)); });
      if (!soloOn) soloShow(sec, ''); else if (D.toast) D.toast('Choose a part from the list. It opens alone, and the list stays.');
      return;
    }
    if (t.hasAttribute('data-solo-all')) { soloOn = false; try { D.store.set('solo35', false); } catch (x) {} soloShow(sec, ''); [].forEach.call(document.querySelectorAll('[data-solo-toggle]'), function (b) { b.setAttribute('aria-pressed', 'false'); }); var nv = sec.querySelector(':scope > nav.jump34 a'); if (nv) nv.focus(); return; }
    var id = t.hasAttribute('data-solo-next') ? t.getAttribute('data-solo-next') : t.getAttribute('href').slice(1);
    if (!soloOn) return;
    if (soloShow(sec, id)) {
      var h = document.getElementById(id); if (!h) return;
      setTimeout(function () { sec.scrollIntoView({ block: 'start' }); var hd = /^H[1-4]$/.test(h.tagName) ? h : h.querySelector('h2, h3'); if (hd) { if (!hd.hasAttribute('tabindex')) hd.setAttribute('tabindex', '-1'); try { hd.focus({ preventScroll: true }); } catch (x) {} } }, 0);
    }
  }, true);
  function soloSoon() { setTimeout(soloDress, 140); setTimeout(soloDress, 900); }
  if (document.getElementById('tabs')) { window.addEventListener('hashchange', function () {
    var tgt = null; try { tgt = document.getElementById(decodeURIComponent(location.hash.slice(1)).split(':')[0]); } catch (x) {}
    [].forEach.call(document.querySelectorAll('main section[data-solo]'), function (s) { var hid = tgt && tgt.closest && tgt.closest('.solo35'); soloShow(s, soloOn && !hid ? s.getAttribute('data-solo') : ''); });   /* a link to a part that is put away brings the whole section back */
    soloSoon(); }); if (document.readyState === 'complete') soloSoon(); else window.addEventListener('load', soloSoon); }
  D.soloDress = soloDress;

  /* ---------- 5. A backup's check for identifiers leaves out the reading fingerprints ----------
     The note of which sections have been read (readh) holds ten-character fingerprints that the toolkit writes itself; nothing typed goes into it.
     About one fingerprint in a hundred is made of digits alone and was taken for a hospital number, so a backup asked the reader to take out a number that was never there. */
  if (D.idScan && !D.idScan.x35) { var scan35 = D.idScan; D.idScan = function () { return scan35().filter(function (k) { return k !== 'readh'; }); }; D.idScan.x35 = 1; }

  /* ---------- 4. The new places, for the search ---------- */
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat(FA ? [
    ['Three Chairs: what reaches the discussion?', 'lab.html#threechairs', 'Tool', 'team reasoning unshared information hidden profile rounds case conference cards print group exercise'],
    ['The patient who comes back after you leave: a handover drill', 'supervision.html#comesback', 'Tool', 'handover transfer continuity pending result two sentences drill cards'],
    ['What the junior heard', 'academy.html#juniorheard', 'Tool', 'feedback wording be crisp observable request senior resident teaching misunderstood'],
    ['A second attempt after feedback', 'assessment.html#secondattempt', 'Tool', 'feedback follow up try again next attempt reteach unmarked'],
    ['The department under pressure: a simulation for a head of department', 'department.html#deptpressure', 'Tool', 'leadership simulation hod workload leave resignation trade-off deferred staffing']
  ] : [
    ['Three Chairs: what reaches the discussion?', 'labs.html#threechairs', 'Tool', 'team reasoning unshared information rounds cards print group exercise batchmates'],
    ['The patient who comes back after you leave: a handover drill', 'cases.html#comesback', 'Tool', 'handover transfer continuity pending result two sentences drill cards'],
    ['The guide has cancelled: what to do with the time', 'thesis.html#guidecancelled', 'Tool', 'guide cancelled meeting thesis stuck time minutes protocol amendment ethics safe to do'],
    ['The question I was afraid to ask', 'seen.html#afraidtoask', 'Tool', 'afraid embarrassed do not understand cannot identify delusion formulation forget questions remember read gaps how little i know'],
    ['A night on duty: six calls and a handover', 'labs.html#nightduty', 'Tool', 'night duty on call simulation triage prioritise escalate senior interim instructions lithium delirium agitated handover']
  ]);
})();
/* ---- TAIL35 end ---- */

/* ---- TAIL36 begin: PG 0.36 and Faculty 0.28. Found in a usability review of 24 December 2026 and reproduced first; each is added here from outside the code it concerns. ---- */
(function () {
  'use strict';
  var D = window.DWW, HTML = document.documentElement; if (!D) return;
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  var SS = null; try { SS = window.sessionStorage; SS.getItem('x'); } catch (e) { SS = null; }
  var KEY = (FA ? 'dwwf' : 'dww') + '_find36',   /* an underscore, not the store's dot: these three notes are not part of anyone's saved work and never go into a backup */
       $ = function (id) { return document.getElementById(id); };
  var file = function (u) { return String(u).split('#')[0].split('?')[0].split('/').pop() || 'index.html'; };

  /* ================= 1. Classroom view never shows a form, or anything typed =================
     Classroom view enlarges one section for a projector. A section may hold a form with a presenter's initials and ratings. In Classroom view every form,
     every typed field and the panel that holds it is hidden, and a line says so. Leaving Classroom view does not uncover them: a plain screen asks the
     teacher to stop sharing first. Nothing is deleted; the fields are as they were on the teacher's own page. */
  var PRIV = ['[data-form]', '.fform', '[data-private]', '[data-keep36]', 'textarea', 'input:not([type=number]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit])'];
  var hid = [], was = HTML.classList.contains('classroom');
  function hidePrivate() {
    [].forEach.call(document.querySelectorAll(PRIV.map(function (s) { return 'main ' + s; }).join(', ')), function (el) {
      var box = el.closest('[data-form], .fform, [data-private], [data-keep36]') || el.closest('.panel, details, form') || el.closest('.field') || el;
      if (hid.indexOf(box) < 0) { box.classList.add('cls-priv'); hid.push(box); }
    });
  }
  function clsOn() {
    hidePrivate();
    if (hid.length && !$('clsNote')) { var n = document.createElement('p'); n.id = 'clsNote'; n.className = 'note'; n.textContent = 'Forms, and anything you have typed, are not shown in Classroom view. They are still on your own page.'; var m = document.querySelector('main'); if (m) m.insertBefore(n, m.firstChild); }
  }
  function clsOff() {
    var n = $('clsNote'); if (n) n.remove();
    hidePrivate();   /* a form drawn while Classroom view was on is covered too */
    /* the plain screen is needed only if leaving would put a form on the screen; one in a tab that is not showing is simply released */
    if (!hid.some(function (b) { var sec = b.closest('section'); return (!sec || !sec.hidden) && !b.closest('[hidden]') && !(b.classList.contains('nb51') && !b.open); })) { hid.forEach(function (b) { b.classList.remove('cls-priv'); }); hid = []; return; }
    if ($('clsCover')) return;
    var c = document.createElement('div'); c.id = 'clsCover'; c.className = 'clscover'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-labelledby', 'clsCoverT');
    c.innerHTML = '<p id="clsCoverT" style="font-size:1.2em"><b>Classroom view has ended.</b></p><p style="max-width:44ch">This page has forms on it. If your screen is still being shared or projected, stop sharing first.</p><button type="button" class="primary" id="clsShow">Show my page</button>';
    document.body.appendChild(c);
    $('clsShow').addEventListener('click', function () { hid.forEach(function (b) { b.classList.remove('cls-priv'); }); hid = []; c.remove(); var b = $('clsBtn'); if (b) b.focus(); });
    setTimeout(function () { var b = $('clsShow'); if (b) b.focus(); }, 0);
  }
  try { new MutationObserver(function () { var now = HTML.classList.contains('classroom'); if (now === was) return; was = now; if (now) clsOn(); else clsOff(); }).observe(HTML, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}

  /* ================= 2. The words of a search stay out of the address =================
     A result found in the text used to open as page.html?find=the+words, which leaves what was typed in the browser's history and in any copied link.
     The link now carries the page and section only. The words wait in this tab's temporary storage for a minute, are read once on arrival to mark
     the passage, and are then removed. An old link that still carries them works, and the words are taken out of the address once the page has read them. */
  var lastWords = '';
  if (D.ftFind) { var ft0 = D.ftFind; D.ftFind = function (q) { var r = ft0(q) || []; r.forEach(function (x) { var m = /[?&]find=([^&#]+)/.exec(x.url || ''); if (!m) return; try { lastWords = decodeURIComponent(m[1]); } catch (e) { lastWords = ''; } x.url = x.bare; }); return r; }; }
  if (D.ftList) { var fl0 = D.ftList; D.ftList = function (ft, hits) { return String(fl0(ft, hits) || '').replace(/<li><a href="/g, '<li><a data-ft36="1" href="'); }; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || !SS) return;
    try {
      if (a.hasAttribute('data-ft36') && lastWords) SS.setItem(KEY, JSON.stringify({ w: lastWords, f: file(a.getAttribute('href')), t: Date.now() }));
      /* 3. and the search itself is remembered for this tab, so that Back returns to the results */
      var q = $('sq'); if (a.closest('#sres') && q && q.value.trim()) SS.setItem(KEY + 'q', JSON.stringify({ q: q.value.trim().slice(0, 80), f: file(location.pathname), t: Date.now() }));
    } catch (er) {}
  }, true);
  function mark36(ws, tries) {
    var root = null, secs = document.querySelectorAll('main section[id]'), i, n;
    var tabs50 = [].some.call(secs, function (x) { return x.hidden; });
    for (i = 0; tabs50 && i < secs.length; i++) if (!secs[i].hidden && secs[i].getClientRects().length) { root = secs[i]; break; }
    root = root || document.querySelector('main'); if (!root) return;
    var alt = ws.map(function (w) { return w.toLowerCase().replace(/[^a-z0-9]/g, ''); }).filter(Boolean); if (!alt.length) return;
    var re = new RegExp('(^|[^A-Za-z0-9])(' + alt.join('|') + ')[A-Za-z0-9]*', 'i'), tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), cand = [], opened = [];
    while ((n = tw.nextNode())) { var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|BUTTON|MARK)$/.test(p.nodeName)) continue; if (n.nodeValue.length > 2 && re.test(n.nodeValue)) cand.push(n); }
    cand.forEach(function (node) { var d = node.parentNode.closest('details:not([open])'); while (d) { if (opened.indexOf(d) < 0) { d.open = true; opened.push(d); } d = d.parentElement && d.parentElement.closest('details:not([open])'); } });
    var nodes = cand.filter(function (node) { return node.parentNode.getClientRects().length > 0 && !node.parentNode.closest('[hidden]'); });
    opened.forEach(function (d) { if (!nodes.some(function (node) { return d.contains(node); })) d.open = false; });
    nodes.slice(0, 60).forEach(function (node) { var m = re.exec(node.nodeValue); if (!m) return; var mid = node.splitText(m.index + m[1].length); mid.splitText(m[0].length - m[1].length); var mk = document.createElement('mark'); mk.className = 'hit'; mid.parentNode.insertBefore(mk, mid); mk.appendChild(mid); });
    var first = root.querySelector('mark.hit');
    if (first) { try { first.scrollIntoView({ block: 'center' }); } catch (e) { first.scrollIntoView(); } return; }
    if ((tries || 0) < 4) { setTimeout(function () { mark36(ws, (tries || 0) + 1); }, 500); return; }
    if (root.querySelector('.ftnote')) return;
    var nt = document.createElement('p'); nt.className = 'ftnote'; nt.setAttribute('role', 'status');
    nt.innerHTML = 'The words you searched for, <b>' + D.esc(ws.join(' ')) + '</b>, are inside a tool in this part of the page: on one of its cards, in a case, or behind one of its choices or buttons. <button type="button" class="link">Close this note</button>';
    var h = root.querySelector('h2'); if (h && h.parentNode === root) root.insertBefore(nt, h.nextSibling); else root.insertBefore(nt, root.firstChild);
    nt.querySelector('button').addEventListener('click', function () { nt.remove(); });
  }
  window.addEventListener('load', function () {
    if (/[?&]find=/.test(location.search)) {   /* an old link: the page has read the words; take them out of the address */
      setTimeout(function () { try { history.replaceState(history.state, '', location.pathname + location.search.replace(/([?&])find=[^&#]*&?/, '$1').replace(/[?&]$/, '') + location.hash); } catch (e) {} }, 0); return;
    }
    var raw = null, o = null; try { raw = SS && SS.getItem(KEY); if (raw) SS.removeItem(KEY); o = raw && JSON.parse(raw); } catch (e) { o = null; }
    if (!o || !o.w || o.f !== file(location.pathname) || Date.now() - o.t > 60000) return;
    setTimeout(function () { mark36(String(o.w).split(' '), 0); }, 350);
  });
  window.addEventListener('pageshow', function (e) {
    var nav = (window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    if (!(e.persisted || nav.type === 'back_forward')) return;
    var raw = null, o = null; try { raw = SS && SS.getItem(KEY + 'q'); if (raw) SS.removeItem(KEY + 'q'); o = raw && JSON.parse(raw); } catch (er) { o = null; }
    if (!o || !o.q || o.f !== file(location.pathname) || Date.now() - o.t > 600000 || $('sq') || !D.openSearch) return;
    setTimeout(function () { if ($('sq')) return; D.openSearch(); var q = $('sq'); if (!q) return; q.value = o.q; q.dispatchEvent(new Event('input', { bubbles: true })); }, 250);
  });

  /* ================= 4. Each template and each task has its own line in the search ================= */
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat(FA ? [
    ['Chair a journal club: questions, timing and the close', 'teaching.html#chair', 'Chair', 'journal club chair chairing moderate moderator questions for the presenter'],
    ['Journal club: session kits on reading a paper', 'teaching.html#teach', 'Find a kit', 'journal club kit kits how to read a paper critical appraisal session'],
    ['Who did the thinking? Two candidates, the same answer, different prompts', 'exams.html#whothought', 'Exercise', 'examiner prompting leading question viva oral independent reasoning calibration'],
    ['Two interviews: the history you did not take', 'lab.html#twointerviews', 'Exercise', 'two interviews history taking questions confirmation bias case conference slips'],
    ['Before you remediate the resident', 'development.html#remediate', 'Exercise', 'remediate remediation poor knowledge struggling resident difficulty cannot present'],
    ['What the department still owes: teaching planned and not given', 'department.html#debt', 'Tool', 'educational debt owes missed teaching recovery plan observed interviews supervision'],
    ['One question, eight levels', 'lab.html#questiongym', 'Exercise', 'questioning gym questions levels recall interpretation transfer better questions on rounds'],
    ['My teaching did not work', 'academy.html#didnotwork', 'Meeting', 'teaching failed did not work unsuccessful teaching review session'],
    ['Five minutes on mood and affect: a ready session', 'teaching.html#moodaffect', 'Session', 'mood affect five minutes ready session pairs script blunted']
  ] : [
    ['Ward round note: a blank template', 'practice.html#notes:round', 'Template', 'ward round note rounds team decisions actions consultant round template'],
    ['Daily ward progress note: a blank template', 'practice.html#notes:prog', 'Template', 'daily ward progress note inpatient change since yesterday template'],
    ['Calling a senior: the opening words, with nothing to fill in', 'practice.html#callnow', 'Start here', 'calling a senior call calls consultant registrar escalate escalation urgent phone ring night'],
    ['Two interviews: the history you did not take', 'cases.html#twointerviews', 'Exercise', 'two interviews history taking questions confirmation bias different histories'],
    ['Your first junior: learn a rule by teaching it', 'academics.html#firstjunior', 'Exercise', 'first junior learning by teaching teach a rule counterexample'],
    ['Learning in progress: skills you are still working on', 'record.html#inprogress', 'Tool', 'learning in progress unfinished learning no opportunity not observed skills list'],
    ['What would make you change your mind? A formulation in six steps', 'cases.html#changemind', 'Exercise', 'formulation competing explanations change your mind without labels remove one factor'],
    ['When research goes wrong: twelve situations', 'thesis.html#goeswrong', 'Exercise', 'research goes wrong failure thesis trouble sample permission authorship rejected'],
    ['Analysis preflight: draw the empty results table', 'thesis.html#preflight', 'Check', 'analysis preflight empty table objective outcome unit of analysis denominator statistician'],
    ['Journal club: say where the paper shows it', 'academics.html#sourcelocked', 'Sheet', 'journal club source claim evidence table figure overclaim appraisal'],
    ['Who never made it into the dataset?', 'thesis.html#whonever', 'Exercise', 'selection bias denominator eligible enrolled missing dataset bounds'],
    ['What did you not get to ask? Five kinds of gap in a history', 'seen.html#fivestates', 'Check', 'not asked missing information negative finding declined unclear history gap']
  ]);

  /* ================= 5. The notice about offline files is short, and is shown once =================
     It used to name the files and could cover the menu. The file names are on the About page, under offline use, where the copy can be tried again. */
  if (D.toast && !D.toast36) {
    var toast0 = D.toast; D.toast36 = 1;
    D.toast = function (m) {
      if (typeof m === 'string' && /could not be kept \(/.test(m)) {
        try { if (SS && SS.getItem(KEY + 'o')) return; if (SS) SS.setItem(KEY + 'o', '1'); } catch (e) {}
        m = /typeface/.test(m) ? 'Every page is saved for offline use. Some fonts are not, so text may look different offline. Details: About, offline use.' : 'Some pages are not yet saved for offline use. They work online. Details: About, offline use.';
      }
      return toast0.apply(D, [m].concat([].slice.call(arguments, 1)));
    };
  }

  /* ================= 6. The search button never drops to a row of its own =================
     On a wide screen the name, the links and the search button share one row. With a wider typeface the button alone fell to a second row.
     When that happens the links take the second row instead, which is how the top of the page already looks on a narrower screen. */
  var rowT = 0;
  function topRow() {
    var W = document.querySelector('.top .wrap'), s = W && W.querySelector('.srch'), b = W && W.querySelector('.brand'), n = W && W.querySelector('.nav'); if (!s || !b || !n) return;
    HTML.classList.remove('nav2');
    if (!s.getClientRects().length || !n.getClientRects().length) return;
    var sb = s.getBoundingClientRect(), bb = b.getBoundingClientRect();
    if (sb.top > bb.bottom - 4) HTML.classList.add('nav2');   /* the button has left the top row, with the links or without them */
  }
  topRow(); window.addEventListener('load', topRow);
  window.addEventListener('resize', function () { clearTimeout(rowT); rowT = setTimeout(topRow, 120); });
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(topRow); } catch (e) {}
})();
/* ---- TAIL36 end ---- */

/* ---- TAIL37 begin: PG 0.37 and Faculty 0.29. Two fixes made from outside the code they concern, so that no earlier patch is touched. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D || D.t37) return; D.t37 = 1;
  /* ====== 0. each new exercise has its own line in the search ====== */
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat(FA ? [
    ['Four voices in five minutes: four residents, four tasks on a round', 'teaching.html#fourvoices', 'Exercise', 'rounds bedside four residents roles quiet resident ward round teaching tasks'],
    ['Morning report in six minutes', 'teaching.html#morningreport', 'Sheet', 'morning report six minutes referral receiving service handover print fold'],
    ['Will the plan work here? Five exercises, with the receiving side', 'teaching.html#planwork', 'Exercise', 'plan feasible referral district family school translation thesis recruitment sign off posting'],
    ['What our residents brought back from their postings', 'department.html#broughtback', 'Tool', 'district posting rotation observership lessons department learns residents brought back'],
    ['Two examiners, one answer: a viva that has to stop', 'exams.html#oneanswer', 'Exercise', 'examiner calibration viva safety interruption unsafe answer anchors stop']
  ] : [
    ['Rehearse a call: ten situations from on call', 'practice.html#rehearsecall', 'Exercise', 'on call first action agitation overdose confusion catatonia fever rigidity transfer emergency rehearse night duty'],
    ['What else could this be? Medical causes behind a psychiatric picture', 'labs.html#whatelse', 'Exercise', 'medical mimic organic delirium catatonia neuroleptic malignant serotonin encephalitis wilson steroid red flags differential'],
    ['The medicine that left the list', 'labs.html#leftlist', 'Exercise', 'switch switching antidepressant fluoxetine venlafaxine MAOI washout interaction linezolid serotonin earlier medicine'],
    ['A viva that changes direction', 'cases.html#vivaturn', 'Exercise', 'viva oral exam treatment resistant schizophrenia interruption safety examiner turns'],
    ['The person corrects the formulation', 'cases.html#personcorrects', 'Exercise', 'formulation hypothesis prediction corrected patient four Ps mechanism change your mind'],
    ['Will the plan work here? Five exercises', 'labs.html#planwork', 'Exercise', 'plan feasible referral district family translation thesis recruitment sign off receiving'],
    ['What this posting could teach your own department', 'postings.html#homeward', 'Form', 'district posting lessons department assumption take back rotation observership']
  ]);

  var main = document.querySelector('main'); if (!main) return;

  /* ====== 1. what a page says about keeping your work follows what this device is actually set to ======
     The line under each section's heading said "What you type in it is kept on this device" in every state, while the bar at the foot of the page said that
     nothing is kept until you answer. Both are now written from D.device(): your own device, a shared one, or not yet answered (which also covers a browser
     that refuses to keep anything). Any other sentence on the page that says work is kept or stays on this device gets the same short qualifier after it. */
  var SAYS = /\b(kept|saved|stays?|remembered) (only )?(on|in) this (device|phone|computer|browser)\b/i, EXPLAINS = /own device|shared|server|sent\b|back ?up|until you|this tab/i;
  var TL = [/What you type in (it|them) is kept on this device\./, /Some sheets are kept on this device and some are not: each one says\./];
  function now() { try { return D.device ? D.device() : 'own'; } catch (e) { return 'own'; } }
  function lineFor(m) { return m === 'shared' ? 'This is set as a shared device: what you type lasts only until you close this tab.' : 'Until you say this is your own device, what you type lasts only until you close this tab.'; }
  function tailFor(m) { return m === 'shared' ? ' On this shared device, only until this tab closes.' : ' Until you say this is your own device, only until this tab closes.'; }
  function keep() {
    var m = now();
    [].forEach.call(main.querySelectorAll('p.toolline'), function (p) {
      var orig = p.getAttribute('data-t37') || p.textContent, t = orig;
      if (m !== 'own') TL.forEach(function (re) { t = t.replace(re, lineFor(m)); });
      if (t !== orig && !p.hasAttribute('data-t37')) p.setAttribute('data-t37', orig);
      if (p.textContent !== t) p.textContent = t;
    });
    var old = main.querySelectorAll('.keep37');
    if (m === 'own') { [].forEach.call(old, function (s) { s.remove(); }); return; }
    [].forEach.call(old, function (s) { if (s.getAttribute('data-m') !== m) s.remove(); });
    var w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, null), n, hits = [];
    while ((n = w.nextNode())) {
      var el = n.parentNode; if (!el || !SAYS.test(n.nodeValue)) continue;
      if (el.closest('.toolline, .keep37, script, style, textarea, option, button, .devbar, #data, [data-nokeep37]')) continue;
      var whole = el.textContent || ''; if (EXPLAINS.test(whole.replace(/\s+/g, ' '))) continue;
      if (el.querySelector(':scope > .keep37')) continue;
      hits.push(el);
    }
    hits.forEach(function (el) { if (el.querySelector(':scope > .keep37')) return; var s = document.createElement('span'); s.className = 'keep37'; s.setAttribute('data-m', m); s.textContent = tailFor(m); el.appendChild(s); });
  }

  /* ====== 2. an invitation to a meeting that is not running says so where the invitation is made ======
     The Open Clinic is a proposal. Its own section says "Proposed: not running", but links to it from the posting guides and elsewhere did not. */
  function proposed() {
    [].forEach.call(document.querySelectorAll('main a[href$="#openclinic"]'), function (a) {
      if (a.hasAttribute('data-t37') || a.closest('#openclinic')) return;
      a.setAttribute('data-t37', '1');
      var near = a.closest('section, .panel, .card, li, td, p'), t = near ? (near.textContent || '') : '';
      if (/not (yet )?running|proposals?\b|proposed/i.test(t)) return;
      var s = document.createElement('span'); s.className = 'tag37'; s.textContent = ' (proposed: not running yet)'; a.parentNode.insertBefore(s, a.nextSibling);
    });
  }

  var timer = 0, busy = false;
  function pass() { if (busy) return; busy = true; try { keep(); proposed(); } catch (e) {} busy = false; }
  function soon() { clearTimeout(timer); timer = setTimeout(pass, 160); }
  pass(); window.addEventListener('load', soon); window.addEventListener('hashchange', soon); window.addEventListener('pageshow', soon);
  if (D.onDevice) D.onDevice(soon);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-dev]')) soon(); });
  try { new MutationObserver(function () { if (!busy) soon(); }).observe(main, { childList: true, subtree: true }); } catch (e) {}
  try { window.addEventListener('storage', soon); } catch (e) {}
  D.keepNow37 = pass;
})();
/* ---- TAIL37 end ---- */

/* ---- TAIL38 begin: PG 0.38 and Faculty 0.30. Each new part has its own line in the search. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D || D.t38) return; D.t38 = 1;
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  var WHO = 'independent reasoning hint prompt supervisor supplied the answer whose thinking who said it credit help given transcript senior resident teaching';
  var REC = 'unlearn unlearning assumption assumptions reconsider attendance engagement logbook competence confident presentation missed appointment recovery fewer questions';
  var PATH = 'senior resident becoming a teacher first junior first week first month first year assistant professor transition supervise juniors pathway';
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat(FA ? [
    ['Who supplied the answer? A minute of teaching, read closely', 'teaching.html#whosupplied', 'Exercise', WHO],
    ['The resident everybody borrows: equal on the rota, unequal in the clinic', 'department.html#borrowed', 'Exercise', 'ward cover lost clinics equal opportunity equity rota replacement observed borrowed dependable resident workload fairness opportunity sparse who was never observed'],
    ['The answer key on trial: a sound answer the key does not list', 'exams.html#keyontrial', 'Exercise', 'marking scheme key wrong challenge a question defensible answer re-mark remark appeal examiner model answer'],
    ['Taking back something you taught', 'learning.html#retraction', 'Exercise', 'retraction retract correct my teaching wrong outdated taught wrongly correction slides handout humility'],
    ['Nine things worth reconsidering', 'learning.html#reconsider', 'Exercise', REC],
    ['What I supervise and no longer do: a private sheet', 'learning.html#renewal', 'Sheet', 'skills renewal clinical currency out of practice lost confidence deskilled unfamiliar field supervise outside my practice'],
    ['Four kinds of not yet: taught, given the chance, watched, asked again', 'development.html#fourkinds', 'Exercise', 'never taught no opportunity not observed nobody watched once only struggling resident remediation opportunity sparse label ability'],
    ['From resident to teacher: six periods, and what to open in each', 'academy.html#toteacher', 'Text', PATH],
    ['One term, three things: a trial of the toolkit in one unit', 'department.html#pilot', 'Text', 'pilot trial twelve weeks start small one unit implement implementation how to use this toolkit in a department stop rule what to drop'],
    ['What the resident has in hand: six parts of the PG Edition', 'supervision.html#residenthas', 'Text', 'resident side what residents see PG edition mirror what the resident has read']
  ] : [
    ['Admission day: the papers. A unit\'s checklist', 'practice.html#admitday', 'Sheet', 'admission checklist documentation first day papers capacity assessment nominated representative review board section 89 consent supported admission file'],
    ['A daily note for a person admitted under the Act', 'practice.html#unitnote', 'Sheet', 'progress note daily note inpatient template section 86 89 90 reason for continuing admission nominated representative aftercare discharge plan review board'],
    ['A medical emergency behind a psychiatric label: seven moments', 'labs.html#notpsych', 'Exercise', 'medical emergency physical illness heart attack myocardial infarction chest pain vomiting head injury double vision pancreatitis valproate abdominal pain dehydration shock catatonia refusing food potassium headache alcohol subdural delirium neurosyphilis red flag physician'],
    ['Who supplied the answer? A minute of teaching, read closely', 'cases.html#whosupplied', 'Exercise', WHO],
    ['The correction that never travelled: one sentence, six pieces of paper', 'practice.html#travelled', 'Exercise', 'correction copied forward copy paste error in the notes referral discharge summary amend record declines therapy patient corrected me documentation travels'],
    ['Improved, by whose account? Four follow-up visits', 'labs.html#improved', 'Exercise', 'improved improvement recovery function functioning back to work stopped work patient goal what the patient wants family satisfied follow-up outcome burden avoidance'],
    ['The ordinary visit: six that nobody would present', 'labs.html#ordinary', 'Exercise', 'routine review follow-up stable patient repeat prescription missed appointment relative answers everything is fine restraint ordinary consultation OPD'],
    ['Nine things worth reconsidering', 'labs.html#reconsider', 'Exercise', REC],
    ['From resident to teacher: six periods, and what to open in each', 'academics.html#toteacher', 'Text', PATH],
    ['What your teacher may use with you: six things, each in a sentence', 'common.html#teacheruses', 'Text', 'case-based discussion CbD OSLER long case mark sheet educational plan quarterly review supervision agreement night-call agreement what will my teacher use assessment forms']
  ]);
})();
/* ---- TAIL38 end ---- */

/* ---- TAIL40 begin: PG 0.40 and Faculty 0.32. A kit on a subject that bears on safety or the law says so on its stamp; the new parts have their lines in the search. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D || D.t40) return; D.t40 = 1;
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  /* the stamp on a teaching kit took its risk class from the template, which is the same for every kit. It now also looks at the kit's subject. */
  if (D.riskOf) {
    var r0 = D.riskOf, G = /abuse|neglect|suicid|self-harm|withdrawal|delirium|emergenc|catatoni|malignant|lithium|clozapine|violence|aggress|restraint|seclusion|capacity|consent|\blaw\b|\bact\b|forensic|medico-legal|certificate|prescrib|discharge on request/i;
    var titleOf = function (sid) {
      var X = window.DWW_DATA; if (!X || !/^[sjck]\d+$/.test(sid || '')) return '';
      var a = X[{ s: 'seminars', j: 'journals', c: 'cases', k: 'skills' }[sid.charAt(0)]] || [];
      for (var i = 0; i < a.length; i++) if (a[i].id === sid) return a[i].t || '';
      return '';
    };
    D.riskOf = function (sid, key) { var k = r0(sid, key), t = titleOf(sid); return t && G.test(t) ? 3 : k; };
    D.kitRisk40 = function (sid) { var t = titleOf(sid); return !!(t && G.test(t)); };
  }
  /* written blocks that are new in this version are held back, like the scripted ones, when config.js says withhold: true */
  if (D.CFG && D.CFG.withhold) { var hold40 = function () { [].forEach.call(document.querySelectorAll('[data-new40]'), function (e) { e.innerHTML = '<p class="note">This part is new and has not yet been checked by a teacher, so this copy of the toolkit holds it back.</p>'; }); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hold40); else hold40(); }
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat(FA ? [
    ['Organising a CME or a conference: a plan worked back from the day', 'academy.html#organise', 'Tool', 'organise organize organising organizing conference cme workshop webinar symposium event meeting run sheet credit hours accreditation medical council sponsorship sponsor budget treasurer organising secretary scientific chair registration venue hall speakers invite programme checklist timeline plan backwards'],
    ['What residents are told about posters and oral papers', 'academy.html#posterlink', 'Text', 'poster posters oral paper presentation e-poster judging what residents are told'],
    ['Six questions about one conflict: before anyone takes a side', 'safe.html#sixq', 'Exercise', 'conflict dispute resident and teacher guide thesis signature taking sides mediation repair relationship favouritism gossip humiliation power roles interpersonal thirty patterns'],
    ['What we say, and what may be learnt', 'safe.html#whatwesay', 'Text', 'hidden curriculum what we say we teach what residents learn'],
    ['The Long Round: a story in three minutes', 'academy.html#longround', 'Exercise', 'long round story one more question becoming a teacher ten years resident teacher fiction'],
    ['The last grand round: five questions for the last day', 'academy.html#longround', 'Sheet', 'last grand round last day graduating batch farewell five questions reflection end of residency']
  ] : [
    ['A poster and an oral paper: how to make each', 'academics.html#posterpaper', 'Tool', 'poster posters e-poster eposter digital poster oral paper free paper award paper presentation slides how many slides title abstract word count ten second rule thirty second test font colour color blind figure graph conference podium questions q and a how to make a poster how to present a paper'],
    ['Discharge summary: what to put in, leave out and check', 'practice.html#notes:disc', 'Sheet', 'discharge summary how to write a discharge summary discharge card discharge note'],
    ['Daily ward progress note', 'practice.html#notes:prog', 'Sheet', 'progress note progress notes ip file inpatient note daily note how to write progress notes ward note'],
    ['OPD notes: the first assessment and the follow-up', 'practice.html#notes:opdf', 'Sheet', 'op notes opd notes outpatient note out-patient follow up note follow-up note how to write opd notes op file first visit'],
    ['The Long Round: a story in three minutes', 'planner.html#longround', 'Exercise', 'long round story one more question becoming a teacher ten years resident teacher fiction'],
    ['The last grand round: five questions for your last day', 'planner.html#longround', 'Sheet', 'last grand round last day leaving the department farewell five questions reflection end of residency'],
    ['One teacher, several relationships', 'seen.html#sevrel', 'Text', 'disagree with my teacher guide examiner afraid to disagree leave thesis reference assessment'],
    ['My results are not significant: thesis troubleshooting', 'thesis.html#stuck', 'Tool', 'negative results negative result null result not significant no difference hypothesis not supported']
  ]);
  if (!FA && !(D.CFG && D.CFG.withhold)) D.EXTRA_INDEX.push(['Who depends on this person? The patient who is also a parent', 'practice.html#dependants', 'Exercise', 'dependants dependents children at home parent who is unwell patient is a parent carer caring for elderly mother who looks after the children admission emergency family']);
  if (!FA && !(D.CFG && D.CFG.withhold)) D.EXTRA_INDEX.push(['Prescription: what a pharmacist and a family need on it', 'practice.html#notes:rx', 'Sheet', 'prescription prescribe prescribing write a prescription how to write a prescription medicines tablets generic name dose frequency duration sos as needed legible registration number']);
})();
/* ---- TAIL40 end ---- */

/* ---- TAIL41 begin: PG 0.41 and Faculty 0.33. Written blocks that are new are held back with the scripted ones; the new parts have their lines in the search. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D || D.t41) return; D.t41 = 1;
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || ''), HELD = !!(D.CFG && D.CFG.withhold);
  if (HELD) { var hold41 = function () { [].forEach.call(document.querySelectorAll('[data-new41]'), function (e) { e.innerHTML = '<p class="note">This part is new and has not yet been checked by a teacher, so this copy of the toolkit holds it back.</p>'; }); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hold41); else hold41(); }
  if (HELD) return;   /* a part that is held back is not offered by the search either */
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat(FA ? [
    ['Two sides of the same room: eleven moments from both chairs', 'supervision.html#twosides', 'Exercise', 'two sides same room both sides resident says teacher says misunderstanding expectations takes over interview night call why did you not call humiliated presentation stalled thesis guide unavailable therapy feedback nothing changed mistake leave examination ready batchmates paired'],
    ['My own clinical practice: ten private questions', 'learning.html#ownpractice', 'Sheet', 'my own clinical practice own clinic habit who corrects me who is still in a position to correct me watch me interview peer observation of clinic skills I have lost narrowing practice developing clinician senior'],
    ['What-ifs for a meeting of teachers: thirty-four thought experiments', 'commons.html#whatif', 'Exercise', 'what if what-if hypothetical hypotheticals thought experiment department meeting 2 am two in the morning dependable resident senior unreachable newcomer no examinations subtraction no new tools publish refusal plain words worst ordinary day no villain scheme that did harm historian alumni ten years patients families nurses logbook case conference'],
    ['Before you add anything: the design studio', 'department.html#studio', 'Tool', 'design studio before you build problem brief design candidate harm card assumption ledger assumptions pre-mortem premortem red team work as imagined work as done failure demand positive deviance causal loop mechanism value of information safe to fail burden maintenance closure subtraction'],
    ['My thesis students on one page', 'research.html#allstudents', 'Sheet', 'all my thesis students one page one line per student several students six students next decision who owes it waiting late failing project tracker overview'],
    ['Two patterns the grid will not show: the dependable resident, and unpaid duties', 'safe.html#dependable', 'Text', 'dependable reliable resident least supervised does everyone else work exploited translating for everyone interpreter errands roster informal duties invisible work misses teaching'],
    ['Who else can teach this? What rests on one teacher', 'department.html#whoelse', 'Sheet', 'succession only one teacher can single person depends on one who else can teach successor co-teach leaves retires continuity'],
    ['Supervising people who were your batchmates', 'academy.html#batchmates', 'Text', 'batchmates batchmate friends yesterday supervising friends former peers new senior resident feedback to a friend conflict of interest'],
    ['A teaching case in five acts, and nine things to watch', 'teaching.html#fiveacts', 'Sheet', 'five acts case writing write a case unfolding case decision under pressure consequence new information repair follow-up revise longitudinal case what to assess besides the diagnosis']
  ] : [
    ['Two sides of the same room: eleven moments from both chairs', 'common.html#twosides', 'Exercise', 'two sides same room both sides what my teacher may be thinking consultant takes over interview why did you not call earlier humiliated in rounds guide unavailable therapy not working feedback mistake back after leave final examination batchmate became senior'],
    ['The last 100 days: what is only possible while you are still here', 'planner.html#last100', 'Sheet', 'last 100 days last hundred days final months before I leave end of residency never done alone avoided unlearn references first week alone independent practice'],
    ['Where would they have stopped me? A presentation, sentence by sentence', 'cases.html#stopme', 'Exercise', 'presentation too long where would you interrupt me stop me enough two minute presentation what to leave out shorten history order'],
    ['What-ifs for a batch circle: sixteen thought experiments', 'academics.html#whatif', 'Exercise', 'what if what-if hypothetical thought experiment batch circle study group no examinations ten years machine answers AI decision six months later teacher you had case conference'],
    ['When a relative answers every question', 'labs.html#relative', 'Text', 'relative answers for the patient family member speaks for mother father husband wife talks over see the patient alone interrupts interview'],
    ['When two guidelines disagree', 'labs.html#twoguides', 'Text', 'two guidelines disagree conflicting guidelines guideline differs which guideline to follow consultants disagree evidence'],
    ['Answering the wrong question: ten kinds of question, ten swaps', 'labs.html#wrongquestion', 'Text', 'category error wrong question kinds of clinical question insight disagreement capacity risk justification intention impact recovery family agreement record truth discharge readiness diagnosis explains why'],
    ['Before you meet the statistician: six things to bring', 'thesis.html#statmeet', 'Sheet', 'statistician biostatistician what to take to the statistician first meeting dummy table empty table shell table unit of analysis missing data'],
    ['Before you move on: the thesis after you leave', 'thesis.html#movingon', 'Text', 'thesis after I leave moved hospital publication lost who keeps the data authorship first draft guide after residency'],
    ['A medicine you inherited: nine questions', 'labs.html#inherited', 'Sheet', 'inherited medicines polypharmacy why was it started who started long-term medicine many medicines four medicines prescription history deprescribing reduce stop'],
    ['What your reaction may be telling you', 'labs.html#myreaction', 'Text', 'my reaction countertransference frustration irritation rescue fear numb feeling about a patient feel manipulated supervision emotion'],
    ['Better in what? Eight strands of outcome', 'labs.html#betterinwhat', 'Text', 'better in what outcome recovery symptoms functioning autonomy treatment burden patient goals sedation job follow-up what counts as success'],
    ['A good ending: discharge, the last session, a change of posting', 'cases.html#goodending', 'Text', 'ending therapy termination last session discharge end of posting handover of therapy patient attached goodbye']
  ]);
})();
/* ---- TAIL41 end ---- */

/* ---- TAIL42 begin: PG 0.42, Faculty 0.34. From a release review of 29 December 2026 that listed fifty criticisms a reader might make. Those marked as seen were
   tried again on this build before anything was changed; build/p42.py says which were reproduced. This block: the tour can be found by searching for it, and
   the page of clinical notes, which now holds the prescription and a unit's note under the Act, carries the higher risk class. The search pins are in the
   block marked pins42, and the text corrections are made by build/p42.py. Nothing here is typed, kept or sent. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat([
    ['Show me around: the one-minute tour', 'index.html?tour=1', 'Start here', 'tour how to use this toolkit how do i use it where do i start where to begin getting started new here first visit show me around guide me walkthrough walk through introduction help using this site']
  ]);
  if (!FA && D.riskOf) {
    var r0 = D.riskOf;
    D.riskOf = function (sid, key) { return key === 'practice.html#notes' ? 3 : r0(sid, key); };
  }
})();
/* ---- TAIL42 end ---- */

/* ---- TAIL43 begin: PG 0.43, Faculty 0.35. Corrections after two reviews of the live sites on 30 December 2026; build/p43.py says which were
   reproduced. This block: each posting guide can be found by Search (the rows are made from postings.js when the site is built). The search pins are
   in the block marked pins43, and the text corrections are made by build/p43.py. Nothing here is typed, kept or sent. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat([

  ]);
})();
/* ---- TAIL43 end ---- */

/* ---- TAIL44 begin: PG 0.44, Faculty 0.36, 31 December 2026. What was found and mended in the Child and Adolescent Psychiatry Edition was tried on these
   two editions first (qa/repro44.py, qa/focus44.py); this block holds what came across. Nothing here is typed in by a reader, kept or sent.
   1. Search. Words people use when something has just happened ("took tablets", "cannot wake", "sexual assault") brought up study pages by accident,
      or nothing. They now bring up a note the search already had, word for word, and the search offers nothing beside it. No advice is written here.
      A list of words can never be complete: the notes say that the hospital's own route comes first.
   2. The title of the browser tab names the open part, so a bookmark, the history and the list of open tabs say which part it is.
   3. "Copy a link": the address of the open part and nothing else (no search words, nothing typed). Beside "Save this place" where the row has room; at the foot of the page where it would add a row (a phone). ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- 1. search ---------- */
  var TOOK = /\b(took|taken|ate|eaten|consumed|swallowed|drank|drunk|ingested)\b[^.]{0,30}\b(tablets?|pills?|capsules?|medicines?|medications?|poison|pesticide|insecticide|phenyl|acid|bleach|kerosene|rat (kill|poison)\w*)\b|\btoo many (tablets|pills|capsules)\b|\b(took|taken) an? overdose\b|\boverdosed\b|\bswallowed\b|\bpoisoned\b|\bhang(ed|ing)\b|\bhung (him|her|my|them)sel(f|ves)\b|\bjump(ed|ing)? (off|from|in front of|out of)\b|\bdrown(ed|ing)\b|\bset (him|her|my|them)sel(f|ves) on fire\b/i;
  var NOTTOOK = /\b(not|never|n.?t|stopped|missed|forgot|forgets|refus\w+|regular\w*|daily|years?|months?)\b[^.]{0,14}\b(took|taken)\b|\b(took|taken)\b[^.]{0,30}\b(regular\w*|daily|for (years|months|\d+))\b/i;
  var DOWN = /\b(can.?t|cannot|can not|won.?t|will not|unable to|could not|couldn.?t) (be )?(wake|waken|woken|rouse|roused)\b|\bnot waking\b|\bunresponsive\b(?! to)|\b(patient|pt|he|she|they|resident|student|man|woman|person|someone)\b[^.]{0,20}\bnot responding\b(?! to)|\bcollapsed\b|\b(not|stopped|stops) breathing\b|\b(found|is|was|lying|became|fell|gone) unconscious\b|\b(has|with|holding|carrying|pulled out?) (a |an )?(knife|blade|weapon|gun|razor)\b/i;
  var SELF = /\bkill (myself|my self|him|her|them)(sel(f|ves))?\b|\bwants? to die\b|\bend (my|his|her|their) life\b|\bend it all\b|\bno reason to live\b|\bnothing to live for\b|\b(can.?t|cannot|can not) go on\b|\bwants? to disappear\b|\bbetter off (dead|without (me|him|her|them))\b|\b(don.?t|do not|dont|does not|doesn.?t) want to (live|be here|wake up|be alive)\b|\bwish(es)? (i|he|she|they) (was|were) dead\b|\bcut(ting)? (my|him|her|them|your)sel(f|ves)\b|\bslit\b[^.]{0,12}\bwrists?\b/i;
  var SEX = /\brap(e|ed|es|ist)\b|\bsexual(ly)? assault(ed|s)?\b|\bmolest(ed|ation|ing|s)?\b|\bgroped?\b/i;
  var HAR = /\bsexual(ly)? harass\w*\b/i;
  var ODR = /\b(resident|pg|student|trainee|junior|she|he|they)\b[^.]{0,20}\boverdos/i;   /* Faculty: an overdose named with a person is about that person, not about a seminar */
  /* each kind leads to a note the search already had: the second item is a query that the older list answers with that note */
  var KIND = FA ? [['took', 'suicide'], ['down', 'help'], ['self', 'suicide'], ['sex', 'resident assaulted'], ['har', 'harassment']]
                : [['took', 'help'], ['down', 'help'], ['self', 'suicide'], ['sex', 'i am not safe'], ['har', 'harassed']];
  function kind44(q) {
    q = String(q || '');
    if ((TOOK.test(q) && !NOTTOOK.test(q)) || (FA && ODR.test(q))) return KIND[0];
    if (DOWN.test(q)) return KIND[1];
    if (SELF.test(q)) return KIND[2];
    if (SEX.test(q)) return KIND[3];
    if (HAR.test(q)) return KIND[4];
    return null;
  }
  D.searchEvent44 = function (q) { var k = kind44(q); return k ? k[0] : ''; };
  var help0 = D.searchHelp, run0 = D.runSearch;
  if (typeof help0 === 'function') {
    D.searchHelp = function (q) {
      q = String(q || '');
      var k = kind44(q); if (k) return help0(k[1]);
      var h = help0(q);
      /* "schizophrenia not responding to treatment" is about a treatment, not about a senior who does not answer the telephone */
      if (h && /not answering/i.test(h.title || '') && /\bnot responding\b/i.test(q) && !/(senior|consultant|\bsr\b|boss|faculty|guide|registrar|nobody|no.?one|none of them|call|phone|answer|pick|reach|repl)/i.test(q)) h = null;
      return h;
    };
  }
  if (typeof run0 === 'function') D.runSearch = function (q) { return kind44(q) ? [] : run0(q); };
  function line44(k) {
    return '<li class="muted s44">For these words the search shows only the note above. Start there' +
      (!FA && k[0] === 'sex' ? '. If a patient has told you of abuse, search for the word abuse' : '') + '.</li>';
  }
  function tidy() {
    var q = $('sq'), r = $('sres'); if (!q || !r) return;
    var k = kind44(q.value.trim()); if (!k) return;
    var want = line44(k); if (r.innerHTML !== want) r.innerHTML = want;
  }
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || t.id !== 'sq') return;
    var r = $('sres'); if (!r) return;
    if (!r._w44 && window.MutationObserver) { r._w44 = 1; new MutationObserver(tidy).observe(r, { childList: true }); }   /* the list is drawn again when the full text arrives */
    tidy();
  });

  /* ---------- 2. the tab title names the open part ---------- */
  var mine = '';
  function title44() {
    var a = document.querySelector('#tabs a[aria-current="true"]'), name = a ? (a.textContent || '').replace(/\s+/g, ' ').trim() : '';
    var t = document.title, base = mine && t.indexOf(mine + ' | ') === 0 ? t.slice(mine.length + 3) : t;
    if (name && base.indexOf(name) === 0) name = '';   /* a room whose first part has the room's own name */
    try { document.title = name ? name + ' | ' + base : base; mine = name; } catch (e) {}
  }
  if ($('tabs')) {
    setTimeout(title44, 80); setTimeout(title44, 700);
    window.addEventListener('hashchange', function () { setTimeout(title44, 0); setTimeout(title44, 600); });
  }

  /* ---------- 3. copy a link to the open part ---------- */
  function addr44() {
    var u = String(location.href).split('#')[0].split('?')[0], m = /[?&](at=[a-z-]+|ref=\d+)(?=&|$)/.exec(location.search || ''), h = location.hash || '';
    return u + (m ? '?' + m[1] : '') + (/^#[\w:.\-]*$/.test(h) && h.length > 1 ? h : '');
  }
  D.addr44 = addr44;
  /* Beside "Save this place" where the row has room for it. Where it would start a second row under the tabs (a phone), or the page has no such row,
     it goes to the foot of the page under "Report an error on this page", so that it never takes a line of the screen away from the part itself. */
  var row = document.querySelector('.favrow'), footCol = document.querySelector('.foot .wrap > div:last-child');
  if (row || footCol) {
    var b = document.createElement('button'); b.type = 'button'; b.id = 'cpy44'; b.textContent = 'Copy a link';
    b.setAttribute('title', 'Copies the address of the part that is open, and nothing else');
    var holder = null, said = null;
    var toFoot = function () {
      if (!footCol) return;
      if (!holder) { holder = document.createElement('div'); holder.className = 'cpy44f'; said = document.createElement('span'); said.className = 'small muted'; said.id = 'cpyMsg44'; said.setAttribute('role', 'status'); footCol.appendChild(holder); }
      if (b.parentNode !== holder) { b.className = 'link'; holder.appendChild(b); holder.appendChild(said); }
    };
    var place44 = function () {
      if (!row || row.offsetParent === null) { toFoot(); return; }
      if (b.parentNode !== row) { b.className = 'small'; row.insertBefore(b, $('favMsg') || null); }
      var first = row.querySelector('button');
      if (footCol && first && first !== b && b.offsetTop > first.offsetTop + 4) toFoot();
    };
    place44();
    var t44 = 0; window.addEventListener('resize', function () { clearTimeout(t44); t44 = setTimeout(place44, 150); });
    b.addEventListener('click', function () {
      var u = addr44(), msg = (holder && b.parentNode === holder) ? said : $('favMsg'), say = function (t) { if (msg) msg.textContent = t; else if (D.toast) D.toast(t); };
      var old = function () { try { var ta = document.createElement('textarea'); ta.value = u; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); document.body.removeChild(ta); say(ok ? 'Link copied.' : 'Could not copy. The address is in the bar at the top.'); } catch (e) { say('Could not copy. The address is in the bar at the top.'); } };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { say('Link copied.'); }, old); else old();
    });
  }
})();
/* ---- TAIL44 end ---- */

/* ---- TAIL45 begin: PG 0.45, Faculty 0.37, 31 December 2026. From an outside audit of PG 0.44 and Faculty 0.36, each finding tried here first
   (qa/repro45.py, qa/plans45.py, qa/r45/). Nothing here is kept or sent, and nothing typed goes into an address.
   1. What the words may mean. A phrase whose meaning is uncertain ("I am struggling", "not responding", "I made a mistake") used to lead with a study
      page. It now gets a short note that asks who or what is meant and offers each route. A list of phrases can never be complete, and the notes say
      that the hospital's own route comes first. Words about a thesis guide no longer bring up the note about a senior on duty.
   2. One answer in every box. The Faculty home page's task box and the Tools desk's two boxes, and in PG the "seen today" box, show the same note
      as Search for the same words. For words about something that has just happened they show the note and nothing beside it.
   3. Faculty: a form opened by its own address names itself in the tab and carries the review status of the part it belongs to. With withhold: true,
      a form whose part is held back is held back on the Tools desk too.
   4. Faculty: the observation loop writes its choice into the address (the name of the choice only), so a reload or a copied link opens the same one.
   5. Faculty: "Download all as one Word file" asks first, and says how many entries the file will hold.
   6. PG: a DNB date that is only a planning estimate says so in its title, so the calendar entry and the printout say it too.
   7. "Copy this" buttons for the two short templates on the About page.
   8. A sheet to print and fill in by hand: the part of the page marked for it, alone on the paper, with the edition, the version and the day. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var file = (location.pathname.split('/').pop() || 'index.html') || 'index.html';
  var ev = function (q) { return D.searchEvent44 ? D.searchEvent44(q) : ''; };

  /* ---------- 1. what the words may mean ---------- */
  var SELFW = /\b(struggl\w*|not coping|can.?t cope|cannot cope|overwhelm\w*|exhaust\w*|burn(t|ed|ing)? ?out|too tired|so tired|very tired|always tired|personal (support|help)|need(ing)? support|support for (me|myself)|someone to talk to|want to (quit|leave|give up|resign)|thinking of (leaving|quitting|resigning)|can.?t do this|cannot do this|can.?t (take|manage) (it|this)( any ?more)?|lonely|homesick|distress\w*|breaking down|crying|in tears)\b/i;
  var IME = /(^|\s)(i|i.?m|im|me|myself|my own)(\s|$|[.,!?])/i;
  var STUDY = /\b(statistic\w*|stats|thesis|dissertation|exams?|viva|seminars?|paper|journal|research|protocol|synopsis|writing|present\w*|english|reading|sample size|spss|analys[ie]s|p.?values?|theory|mcqs?|osces?|logbook|phenomenology|formulation|psychopharmacology|pharmacology|psychotherapy|neurology|interview\w*)\b/i;
  var LEARNER = /\b(residents?|pgs?|students?|trainees?|juniors?|fellows?|mentees?|batch)\b/i;
  var BARE = /^\s*(is |are |he is |she is |they are |still )?(not|n.?t) (responding|answering|replying)\s*[?.!]*\s*$|^\s*no (response|reply|answer)\s*[?.!]*\s*$/i;
  var GUIDE = /\b(thesis|guide|co.?guide|research supervisor|dissertation)\b/i;
  var ONDUTY = /\b(patients?|pt|duty|on.?call|night|ward|emergency|casualty|icu|admission|urgent)\b/i;
  var QUIET = /\b(not|n.?t|never|no|hard|un)\w*\s+(to\s+)?(respond\w*|repl\w*|answer\w*|reach\w*|available|meet\w*|read\w*)\b|\bunreachable\b|\bignor\w*\b|\bno (reply|answer|response)\b|\bdoes not (reply|answer|respond|meet)\b/i;
  var MISTAKE = /\b(i|we)\b[^.]{0,24}\b(made|make|did|committed)\b[^.]{0,16}\b(mistake|error|blunder)\b|\bmy (mistake|error)\b|\bi (was|got it) wrong\b/i;

  var AMB = FA ? [
    [function (q) { return BARE.test(q); }, 'Who is not responding?',
      'A patient or a resident who cannot be roused: use your hospital\u2019s emergency route now. This toolkit does not provide care or a helpline. For anything else, choose below.',
      [['supervision.html#calls', 'A resident is calling about a patient'], ['assessment.html#feedback', 'A resident who does not respond to feedback'], ['research.html#trouble', 'A thesis student who has gone quiet']]],
    [function (q) { return LEARNER.test(q) && /\bstruggl\w*/i.test(q); }, 'Support and learning are two questions',
      'Ask first whether the resident is all right, and only then what they have not yet learned. The first page is about the person. The second is about the training.',
      [['safe.html#distress', 'The person: a resident in distress, what to do first'], ['development.html#stalls', 'The training: when progress stalls, opportunity first']]],
    [function (q) { return MISTAKE.test(q) && !LEARNER.test(q); }, 'What kind of mistake?',
      'If a patient may have been affected, follow your hospital\u2019s reporting procedure first. This toolkit does not replace it.',
      [['safe.html#errors', 'An error in care: what the department does next'], ['learning.html#retraction', 'Something you taught that was wrong: taking it back'], ['commons.html#wellbeing', 'For you: looking after yourselves']]],
    [function (q) { return IME.test(q) && SELFW.test(q) && !LEARNER.test(q) && !STUDY.test(q); }, 'Is this about you, or about a resident?',
      'This edition is written for teachers at work. It does not provide care or a helpline. If you are at risk now, use your hospital\u2019s emergency route or tell a person you trust today.',
      [['commons.html#wellbeing', 'For you: looking after yourselves, and what a department can change'], ['safe.html#distress', 'For a resident: a resident in distress, what to do first']]]
  ] : [
    [function (q) { return BARE.test(q); }, 'Who, or what, is not responding?',
      'A patient who cannot be roused: call your senior or use your unit\u2019s emergency route now. This toolkit does not provide care or a helpline. For anything else, choose below.',
      [['practice.html#calls', 'A senior who is not answering: who to call next, and what to say'], ['thesis.html#stuck', 'A thesis guide who is hard to reach'], ['seen.html#today:trd', 'Depression that is not responding to treatment'], ['seen.html#today:trs', 'Schizophrenia that is not responding to treatment']]],
    [function (q) { return IME.test(q) && SELFW.test(q) && !STUDY.test(q); }, 'If this is about you',
      'Start with the first page below: first steps, and who can help inside and outside your department. This toolkit cannot tell you whether to carry on with a duty. If you are not sure, tell your senior or whoever is in charge of the roster now. If you meant a subject you find hard, add its name: for example "struggling with statistics".',
      [['seen.html#hard', 'When the training is the hard part: first steps and who can help'], ['seen.html#rules', 'Leave and hours: what the regulation says']]]
  ];
  function amb(q) {
    for (var i = 0; i < AMB.length; i++) if (AMB[i][0](q)) return { title: AMB[i][1], text: AMB[i][2], links: AMB[i][3], amb: 1 };
    return null;
  }
  var LEAD = FA ? [
    [function (q) { return /\bfeedback\b/i.test(q) && /\b(not respond\w*|no change|not chang\w*|not improv\w*|ignor\w*|not listen\w*|does not (listen|work)|doesn.?t (listen|work)|not working|same mistakes?|again and again)\b/i.test(q); },
      [['Feedback that helps', 'assessment.html#feedback', 'Tool', ''], ['What did I supply? Before you judge a second attempt', 'assessment.html#supplied', 'Tool', ''], ['When progress stalls: opportunity first', 'development.html#stalls', 'Tool', '']]],
    [function (q) { return /\b(paper|manuscript|article|submission)\b[^.]{0,30}\breject\w*|\breject\w*\b[^.]{0,30}\b(paper|manuscript|article|journal)\b|\bdesk reject\w*/i.test(q); },
      [['Conferences and journals', 'academy.html#conf', 'Tool', ''], ['Reviewing a manuscript: what a reviewer looks for', 'academy.html#peer', 'Tool', '']]]
  ] : [
    [function (q) { return GUIDE.test(q) && QUIET.test(q) && !ONDUTY.test(q); },
      [['When the thesis is stuck: my guide is hard to reach', 'thesis.html#stuck', 'Tool', '']]],
    [function (q) { return /\bchild (sexual )?abuse\b|\babused child\b|\bchild protection\b|\bsafeguarding\b/i.test(q) && !/\b(seminar|kit|lecture|class|reading|topic|chapter|mcqs?|exam|viva|journal)\b/i.test(q); },
      [['A concern about abuse or neglect: what to do today', 'seen.html#today:abuse', 'Tool', '']]],
    [function (q) { return /\bpresent(ing)? (a |the |my |your )?(case|patient|long case|short case)\b|\bcase presentation\b/i.test(q); },
      [['Presenting a case: the order, then the interruption', 'cases.html#present', 'Tool', '']]],
    [function (q) { return /\b(paper|manuscript|article|submission)\b[^.]{0,30}\breject\w*|\breject\w*\b[^.]{0,30}\b(paper|manuscript|article|journal)\b|\bdesk reject\w*/i.test(q); },
      [['Journals and reviewers', 'thesis.html#journal', 'Tool', ''], ['Thesis to paper', 'thesis.html#paper', 'Tool', '']]]
  ];
  function lead(q) {
    var out = [];
    LEAD.forEach(function (l) { if (l[0](q)) l[1].forEach(function (e) { out.push(e); }); });
    return out;
  }
  D.searchLead45 = function (q) { q = String(q || ''); return ev(q) ? [] : lead(q); };

  var help1 = D.searchHelp, run1 = D.runSearch;
  if (typeof help1 === 'function') {
    D.searchHelp = function (q) {
      q = String(q || '');
      var h = help1(q);
      /* words about a thesis guide are not a call that a senior on duty has not answered. Any word about a patient or a duty keeps the note. */
      if (h && !ev(q) && /not answering/i.test(h.title || '') && GUIDE.test(q) && !ONDUTY.test(q)) h = null;
      /* Faculty: "I am burnt out" is about the teacher, and the older note is about a resident */
      if (FA && h && /^A resident who is struggling$/.test(h.title || '') && IME.test(q) && !LEARNER.test(q)) h = null;
      return h || amb(q);
    };
  }
  /* the leading results are put in front of whatever the search found, in the search box itself (one line of shell.js calls this) and for every other box */
  D.withLead45 = function (q, r) {
    r = r || []; var p = D.searchLead45(q);
    if (!p.length) return r;
    return p.concat(r.filter(function (e) { return !p.some(function (x) { return x[1] === e[1]; }); })).slice(0, 14);
  };
  if (typeof run1 === 'function') D.runSearch = function (q) { return D.withLead45(q, run1(q) || []); };

  /* ---------- 2. one answer in every box ---------- */
  function noteHTML(h) {
    return '<b>' + esc(h.title) + '</b>' + (h.text ? '<p style="margin:4px 0 6px">' + esc(h.text) + '</p>' : '') +
      '<ul style="margin:6px 0 0 18px">' + (h.links || []).map(function (l) { return '<li><a href="' + esc(l[0]) + '">' + esc(l[1]) + '</a></li>'; }).join('') + '</ul>';
  }
  /* input: the box. where(): the node the note goes straight after, asked each time because a page may move its box after loading. hide: what is hidden while the words are about something that has just happened. */
  function attach(input, where, hide) {
    if (!input || input._n45) return; input._n45 = 1;
    var note = document.createElement('div'); note.className = 'note warn n45'; note.setAttribute('role', 'status'); note.hidden = true;
    var put = function () { var a = where(note); if (a && a.parentNode && a.nextElementSibling !== note) a.parentNode.insertBefore(note, a.nextSibling); };
    put();
    var run = function () {
      put();
      var q = (input.value || '').trim(), h = q && D.searchHelp ? D.searchHelp(q) : null, e = !!(h && ev(q));
      if (h) { var html = noteHTML(h) + (e ? '<p class="small" style="margin:8px 0 0">For these words this box shows only this note.</p>' : ''); if (note.innerHTML !== html) note.innerHTML = html; }
      note.hidden = !h;
      (hide ? hide() : []).forEach(function (el) { if (el) el.classList.toggle('h45', e); });
    };
    input.addEventListener('input', run); input.addEventListener('change', run); input.addEventListener('search', run);
    window.addEventListener('hashchange', function () { setTimeout(run, 120); });
    setTimeout(run, 60); setTimeout(run, 900);
    return run;
  }
  function boxes() {
    var after = function (el) { return function () { return el.closest('.field') || el; }; };
    if (FA) {
      var tq = $('taskQ'), tm = $('taskMsg');
      if (tq && tm) attach(tq, function (n) { var p = tm.previousElementSibling; return p === n ? p.previousElementSibling : p; }, function () { return [tm]; });
      var a = $('tlTop'); if (a) attach(a, after(a));
      var b = $('tlQ'); if (b) attach(b, after(b), function () { return [$('tlOut'), $('tlN')]; });
    } else {
      var dq = $('deskQ');
      if (dq) attach(dq, function (n) { var none = $('sqNone'); if (none) { var p = none.previousElementSibling; return p === n ? p.previousElementSibling : p; } return dq.closest('form') || dq.closest('.field') || dq; }, function () { return [$('sqNone')]; });
    }
  }
  boxes(); setTimeout(boxes, 500); setTimeout(boxes, 1500);

  /* ---------- 3. Faculty: a form opened by its own address ---------- */
  if (FA && file === 'tools.html') {
    var base45 = document.title, CFG = D.CFG || {};
    var form45 = function () {
      var h = (location.hash || '').slice(1), id = h.indexOf('f:') === 0 ? h.slice(2) : '', F = id ? (window.DWWF_FORMS || {})[id] : null, view = $('toolView');
      try { document.title = F ? F.t + ' | ' + base45 : base45; } catch (e) {}
      if (!F || !view || view.querySelector('.fs45')) return;
      var room = F.room || '', sid = room ? room.replace(/\.html#?/, '.').replace(/\.$/, '') : '';
      var held = !!(CFG.withhold && sid && D.riskOf && D.riskOf(sid, room) === 3 && !((CFG.credits || {})[sid] || {}).r && !/^safe\.html#distress$/.test(room));
      var d = document.createElement('div'); d.className = 'fs45';
      d.innerHTML = '<p class="small" style="margin:0 0 6px">' + (room
        ? 'This form belongs to a part of this edition that has guidance around it. Its review status is that part\u2019s, shown here. <a href="' + esc(room) + '">Read that part before the form is used</a>.'
        : 'This form stands alone on the Tools desk. Its review status is shown here.') + '</p>' + (D.stamp ? D.stamp(sid || 'tools', F.t) : '') +
        '<p class="small muted" style="margin:6px 0 0">A form is a prompt for your department\u2019s own decisions. Your hospital\u2019s procedures come first. It is not an assessment record and not a clinical protocol.</p>';
      var first = view.firstElementChild; view.insertBefore(d, first ? first.nextSibling : null);
      if (held) { var f = view.querySelector('[data-form]'); if (f) f.innerHTML = '<div class="note warn"><p><b>Held back until a teacher has checked it.</b> This form belongs to a part that bears on safety in real care or on the law, and no reviewer has been recorded for that part yet. Follow your hospital\u2019s own procedure.</p></div>'; }
    };
    window.addEventListener('hashchange', function () { setTimeout(form45, 0); });
    setTimeout(form45, 0); setTimeout(form45, 400);
  }

  /* ---------- 4. Faculty: the observation loop keeps its choice in the address ---------- */
  if (FA) setTimeout(function () {
    var pick = $('lpPick'), L = window.DWWF_LOOP || []; if (!pick || !L.length) return;
    var SKIP = { the: 1, and: 1, with: 1, what: 1, that: 1, from: 1, into: 1, keep: 1, stay: 1, does: 1, not: 1, are: 1, was: 1, instead: 1, misses: 1, mixes: 1, uses: 1, use: 1, run: 1, runs: 1, going: 1, has: 1, too: 1, much: 1, but: 1 };
    var used = {}, keys = L.map(function (x, i) {
      var w = String(x.t || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(function (s) { return s.length > 2 && !SKIP[s]; }).slice(0, 3).join('-') || ('choice-' + (i + 1));
      while (used[w]) w += '-2'; used[w] = 1; return w;
    });
    var fromHash = function () { var m = /^#loop:([a-z0-9-]+)$/.exec(location.hash || ''); if (!m) return; var i = keys.indexOf(m[1]); if (i >= 0 && String(pick.value) !== String(i)) { pick.value = String(i); pick.dispatchEvent(new Event('change', { bubbles: true })); } };
    pick.addEventListener('change', function () { var k = keys[+pick.value]; if (!k) return; try { history.replaceState(null, '', '#loop:' + k); } catch (e) {} });
    var p = document.createElement('p'); p.className = 'small muted'; p.id = 'lpAddr45'; p.style.margin = '6px 0 0';
    p.textContent = 'The address of this page names the choice above and nothing else, so a link you copy opens the same one. Nothing about any resident is in it.';
    var f = pick.closest('.field'); if (f && !$('lpAddr45')) f.parentNode.insertBefore(p, f.nextSibling);
    window.addEventListener('hashchange', fromHash); fromHash();
  }, 120);

  /* ---------- 5. Faculty: one file with every saved entry asks first ---------- */
  if (FA) document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!b || b._ok45 || !/^Download all as one Word file$/.test((b.textContent || '').trim()) || !D.modal) return;
    var box = b.closest('.panel') || document, items = box.querySelectorAll('.loglist li'), n = items.length;
    if (!n) return;
    e.preventDefault(); e.stopImmediatePropagation();
    D.modal('One file with every saved entry', '<p style="margin-top:0">This file will hold all <b>' + n + '</b> ' + (n === 1 ? 'entry' : 'entries') + ' saved in this list on this device, one after another.</p>' +
      '<p>A file like this is easy to forward and hard to take back. If one person needs one entry, open that entry and download it alone.</p>' +
      '<p class="small muted" style="margin-bottom:0">Once downloaded, the file is outside the toolkit: it stays wherever your device saved it until you delete it.</p>',
      [{ label: 'Cancel' }, { label: 'Download all ' + n, primary: true, fn: function () { b._ok45 = 1; try { b.click(); } finally { b._ok45 = 0; } } }]);
  }, true);

  /* ---------- 6. PG: a planning estimate says so in its title ---------- */
  if (!FA && typeof D.milestones === 'function' && !D.milestones.m45) {
    var ms0 = D.milestones;
    D.milestones = function () {
      var L = ms0.apply(this, arguments) || [];
      L.forEach(function (m) { if (m && m.cf && m.t && !/^Planning estimate: /.test(m.t)) m.t = 'Planning estimate: ' + m.t; });
      return L;
    };
    D.milestones.m45 = true;
  }

  /* ---------- 7. copy a short template ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-copy45]') : null; if (!b) return;
    var src = $(b.getAttribute('data-copy45')); if (!src) return;
    var t = (src.innerText || src.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
    if (D.copy) D.copy(t); else if (navigator.clipboard) navigator.clipboard.writeText(t);
  });

  /* ---------- 8. a sheet to print and fill in by hand ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-print45]') : null; if (!b) return;
    var src = $(b.getAttribute('data-print45')); if (!src) return;
    var h = $('printHost'); if (!h) { h = document.createElement('div'); h.id = 'printHost'; document.body.appendChild(h); }
    var ver = (D.CFG && D.CFG.version) || '', day = D.fmt && D.today ? D.fmt(D.today()) : '';
    h.innerHTML = '<div class="sheet45">' + src.innerHTML + '<p class="s45foot">Department Without Walls, ' + (FA ? 'Faculty' : 'PG') + ' Edition' + (ver ? ' ' + esc(ver) : '') + (day ? '. Printed on ' + esc(day) : '') +
      '. Filled in by hand: the toolkit keeps none of it. Your hospital\u2019s own procedure comes first.</p></div>';
    document.documentElement.classList.add('printhost');
    var done = function () { document.documentElement.classList.remove('printhost'); h.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    if (D.inClaude) { done(); if (D.printPage) D.printPage(); return; }
    try { window.print(); } catch (x) { done(); }
    setTimeout(done, 60000);
  });
})();
/* the new parts, by name, for Search */
(function () { var D = window.DWW; if (!D) return; var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat(FA ? [
    ['The department is the case: five short rounds', 'department.html#deptcase', 'Exercise', 'department is the case rounds whose words bus to work stronger resident simpson paradox clinic that got faster waiting list thursday class blind spot patient version recovery assessment bias examiner wrong'],
    ['What has nobody watched yet?', 'department.html#watched', 'Tool', 'missing opportunity blind spot audit never observed family meeting direct observation opportunity to learn eight rungs sheet print'],
    ['One question for the end of a week', 'safe.html#familytest', 'Tool', 'hidden curriculum what residents learn from watching us own family role model'],
    ['For the duty room: a sheet your unit fills in by hand', 'department.html#unitsheet', 'Sheet', 'on call card numbers contacts duty room poster wall extension security casualty who to call unit sheet print blank local services'],
    ['Four broad seminars, four small tasks', 'teaching.html#smalltasks', 'Exercise', 'perinatal timeline old age geriatric medicines lists forensic report sentence malingering child adolescent trial claim one minute check exit task'],
    ['What did I supply? Before you judge a second attempt', 'assessment.html#supplied', 'Exercise', 'prompt cue hint supplied teacher reasoning second attempt improves only when prompted whose thinking transfer'],
    ['"34 of what?": the first question of a recruitment meeting', 'research.html#ofwhat', 'Tool', 'denominator recruitment target 122 97 screened eligible consented usable attrition loss behind thesis meeting'],
    ['A journal club in five minutes, with nothing but a room', 'teaching.html#fivejc', 'Tool', 'five minute journal club no equipment attrition missing randomised retention forty'],
    ['Teaching in the minutes you have: six cards', 'teaching.html#minutes', 'Tool', 'no time protected time one question note remote telephone do not know one patient mini-cex cbd monday orientation'],
    ['Two readings before a mark', 'exams.html#tworeadings', 'Exercise', 'examiner fluency eloquent delivery accent language second calibrate disagreement re-mark'],
    ['Twelve situations few teachers were prepared for', 'academy.html#twelve', 'Tool', 'unprepared impressive reasons poorly two consultants disagree frightened head overburdened wrong explanation statistician prompted five minutes disagrees'],
    ['When the mentor later examines', 'mentoring.html#twohats', 'Tool', 'mentor examiner conflict of role two hats private notes confidential step aside recuse'],
    ['Before your department uses it: one page', 'department.html#onepage', 'Tool', 'head of department hod dean adopt adoption brief inspector logbook what it is not'],
    ['Left out on purpose, and not here yet', 'about.html#leftout', 'About', 'refuse refusal never will not build declined missing gaps backlog incomplete licence maintainer kept']
  ] : [
    ['Before a patient leaves your hands: four lines', 'seen.html#whatnext', 'Tool', 'what happened next handover outcome follow up expect surprise formulation uncertain decision and outcome good decision bad outcome'],
    ['The department is the case: five short rounds', 'common.html#deptcase', 'Exercise', 'department is the case rounds whose words bus to work stronger resident simpson paradox clinic that got faster waiting list thursday class blind spot patient version recovery assessment bias'],
    ['Who to call: a sheet to print and fill in by hand', 'practice.html#unitsheet', 'Sheet', 'on call card numbers contacts duty room poster wall extension security casualty who to call unit sheet print blank local services'],
    ['Four broad seminars, four small tasks', 'academics.html#smalltasks', 'Exercise', 'perinatal timeline old age geriatric medicines lists forensic report sentence malingering child adolescent trial claim one minute check exit task'],
    ['The second attempt: the same skill, a different case', 'cases.html#secondtry', 'Exercise', 'second attempt prompt cue hint whose thinking teacher supplied transfer reasoning source attribution agenda denominator independent'],
    ['Six numbers that are not the same number: screened, eligible, approached, consented, usable, analysed', 'thesis.html#denominators', 'Tool', 'denominator screened eligible approached consented usable analysed attrition loss recruitment target 97 122'],
    ['When the day does not go to plan: twelve short cards', 'seen.html#offplan', 'Tool', 'notes missing file lost two seniors disagree conflicting advice handover intern non-psychiatrist covering unit senior in meeting recording phone think far away telephone advice late information first day missed something'],
    ['Left out on purpose, and not here yet', 'about.html#leftout', 'About', 'refuse refusal never will not build declined missing gaps backlog incomplete licence maintainer kept']
  ]);
})();
/* ---- TAIL45 end ---- */

/* ---- TAIL46 begin: PG 0.46, Faculty 0.38, 31 December 2026 (evening). Two entries for Search: the licence and the dedication. Nothing is kept or sent. */
(function () { var D = window.DWW; if (!D) return;
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat([
    ['Licence: how you may use this toolkit', 'about.html#licence', 'About', 'licence license copyright creative commons cc by nc sa photocopy photocopies print copy share reuse adapt translate credit attribution commercial sell permission terms logo'],
    ['Dedication', 'about.html#dedication', 'About', 'dedication dedicated teachers ashok manohari']
  ]);
})();
/* ---- TAIL46 end ---- */

/* ---- TAIL47 begin: PG 0.47, Faculty 0.39, 31 December 2026 (night). Entries for Search, and a link to a part inside a closed panel opens that panel. Nothing is kept or sent. */
(function () { var D = window.DWW; if (!D) return; var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  D.EXTRA_INDEX = (D.EXTRA_INDEX || []).concat(FA ? [
    ['You have just been asked to…', 'academy.html#asked', 'Tool', 'new role responsibility asked first time navigator examiner judge chair committee inspector assessor panel reviewer editor keynote moderator organiser coordinator convenor office bearer'],
    ['Before any new role: seven questions', 'academy.html#sevenq', 'Tool', 'committee member terms of reference remit confidentiality conflict of interest decline say no ethics committee iec internal committee posh anti-ragging safeguarding'],
    ['First times: cards for roles nobody trained you for', 'academy.html#firsts', 'Tool', 'programme director coordinator inspection inspector assessor interview selection panel sponsor grant principal investigator research group donor csr fundraising mou visitor observer only psychiatrist technology app ai buy book editor leaflet patient education committee chair policy sabbatical association return after leave rejected unsuccessful mid career advisory board ngo school company correction erratum'],
    ['Two roles at once: ten pairs that pull against each other', 'academy.html#rolepairs', 'Tool', 'conflict of interest dual role recuse step aside mentor examiner researcher ethics committee'],
    ['Ending a role: what the next person needs', 'academy.html#handingover', 'Tool', 'handover hand over role successor leaving stepping down term ends'],
    ['Fifteen minutes before', 'academy.html#fifteen', 'Tool', 'just before keynote viva meeting interview workshop nervous last minute'],
    ['A journalist has just called', 'academy.html#media', 'Tool', 'media press journalist reporter interview tv television newspaper podcast social media quote comment celebrity'],
    ['Before you present or publish something you made', 'academy.html#invented', 'Tool', 'patent invention invented intellectual property ipr copyright scale app device inventor ownership disclosure'],
    ['Giving a talk: one sentence first', 'academy.html#talk', 'Tool', 'keynote invited talk guest lecture slides presentation speaker hostile question projector'],
    ['Twelve pulls on a judge', 'academy.html#judgepull', 'Exercise', 'judge judging bias poster paper award fluent english two abstracts calibrate'],
    ['A workshop is not a long lecture', 'teaching.html#workshop', 'Tool', 'workshop design facilitator run sheet task debrief'],
    ['Teaching doctors who are not psychiatrists', 'teaching.html#nonpsych', 'Tool', 'primary care doctors medical officers interns physicians paediatricians district on-consultation training nimhans see try do'],
    ['Elicit, do not teach', 'exams.html#elicit', 'Exercise', 'examiner viva leading question prompt rescue drill'],
    ['Three minutes before the first candidate', 'exams.html#biasbrief', 'Tool', 'examiner bias brief first impression language accent nerves anxiety tired marking previous candidate'],
    ['The last month, and after the result', 'exams.html#lastmonth', 'Tool', 'final examination last month failed fail unsuccessful next attempt result passed'],
    ['The work nobody counts', 'department.html#uncounted', 'Tool', 'invisible labour uncounted work roster minutes fair share rotation'],
    ['What can we stop doing?', 'department.html#stop', 'Exercise', 'stop doing subtraction forms registers meetings duplicate paperwork'],
    ['Before a teacher leaves: seven questions', 'department.html#legacy', 'Tool', 'retire retirement senior teacher leaving wisdom memory']
  ] : [
    ['Thirty days before the examination', 'atlas.html#thirty', 'Tool', 'exam month final examination revision plan 30 days last month viva mind goes blank practical theory university'],
    ['After the examination', 'planner.html#afterexam', 'Tool', 'after exam result waiting passed first three months letter to myself'],
    ['The next attempt', 'planner.html#nextattempt', 'Tool', 'failed fail did not pass unsuccessful repeat supplementary result reappear exam examination the'],
    ['Slips for two', 'common.html#slips', 'Tool', 'peer observation slip second reader handover night duty buddy checklist batchmate'],
    ['The reverse viva', 'common.html#reverseviva', 'Tool', 'reverse viva think aloud ask the teacher change chairs'],
    ['Two notebooks', 'record.html#twobooks', 'Tool', 'reflection private diary journal portfolio honest second notebook'],
    ['Coming back after time away', 'seen.html#comingback', 'Tool', 'return back from after leave maternity parental illness gap rejoin break absence']
  ]);
  function open47() {
    var id = (location.hash || '').slice(1); if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(id)) return;
    var el = document.getElementById(id); if (!el || !el.closest('[data-new45]')) return;
    var d = el.closest('details'), hit = false;
    while (d) { if (!d.open) { d.open = true; hit = true; } d = d.parentElement ? d.parentElement.closest('details') : null; }
    if (hit) setTimeout(function () { try { el.scrollIntoView({ block: 'start' }); } catch (e) {} }, 80);
  }
  window.addEventListener('hashchange', function () { setTimeout(open47, 30); }); setTimeout(open47, 120);
})();
/* ---- TAIL47 end ---- */

/* ---- TAIL49 begin: PG 0.49, Faculty 0.41, 31 December 2026 (late night). From an outside audit of PG 0.47 and Faculty 0.39, each finding tried here first (qa/v49.py).
   1. One entry on paper. A form prints the entry on the screen and nothing else: not the list of saved entries, not the notices about the device.
   2. A write that the device refuses is never announced as saved.
   3. Links, the last place and saved places hold the name of a tool or a template, never words that were typed.
   4. Search. Words for something happening now are recognised in more orders and spellings, and a line to urgent help stays in the search panel whatever is typed.
      The exact name of a tool or a note comes first, and a word that only sits inside a longer word (media in remediate) comes last.
   Nothing typed is kept, sent or scored by any of this. A list of words can never be complete, and the notes say that the hospital's own route comes first. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- 1. one entry on paper ---------- */
  D.printBlocks49 = function (blocks, from, what) {
    var h = $('printHost'); if (!h) { h = document.createElement('div'); h.id = 'printHost'; document.body.appendChild(h); }
    var ver = (D.CFG && D.CFG.version) || '', day = D.fmt && D.today ? D.fmt(D.today()) : '', st = '';
    try { var s = ((from && from.closest && (from.closest('section') || from.closest('#toolView'))) || document).querySelector('.stamp'); if (s) st = [].slice.call(s.querySelectorAll('span'), 0, 2).map(function (x) { return x.textContent.trim(); }).filter(Boolean).join('. '); } catch (e) { st = ''; }
    var body = (blocks || []).map(function (b) {
      if (b.h === 1) return '<h4>' + esc(b.t) + '</h4>';
      if (b.h) return '<h5>' + esc(b.t) + '</h5>';
      if (b.kv) return '<p class="kv49"><b>' + esc(b.kv[0]) + (b.kv[1] === '' ? '' : ':') + '</b> ' + esc(b.kv[1]) + '</p>';
      if (b.li !== undefined) return '<p class="li49">' + esc(b.li) + '</p>';
      return '<p class="p49">' + esc(b.p) + '</p>';
    }).join('');
    h.innerHTML = '<div class="sheet45 rec49">' + body + '<p class="s45foot">Department Without Walls, ' + (FA ? 'Faculty' : 'PG') + ' Edition' + (ver ? ' ' + esc(ver) : '') + (day ? '. Printed on ' + esc(day) : '') +
      '. This sheet holds only the ' + esc(what || 'entry') + ' that was on the screen.' + (st ? ' Status of this part: ' + esc(st) + '.' : '') + '</p></div>';
    document.documentElement.classList.add('printhost');
    var done = function () { document.documentElement.classList.remove('printhost'); h.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    if (D.inClaude) { done(); if (D.printPage) D.printPage(); return; }
    try { window.print(); } catch (x) { done(); }
    setTimeout(done, 60000);
  };

  /* ---------- 2. a refused write is not called saved ---------- */
  var failed = {};   /* the keys whose last write was refused, and when. A later write of the same key that works clears it. */
  if (D.store && typeof D.store.set === 'function') {
    var set0 = D.store.set;
    D.store.set = function (k, v) { var ok = set0.call(D.store, k, v); if (ok === false) failed[k] = Date.now(); else delete failed[k]; return ok; };
  }
  D.writeFailed49 = function () { var now = Date.now(), hit = false; Object.keys(failed).forEach(function (k) { if (now - failed[k] < 600) hit = true; else delete failed[k]; }); return hit; };
  if (typeof D.toast === 'function') {
    var toast0 = D.toast;
    D.toast = function (m) {
      var a = [].slice.call(arguments);
      if (/^(saved|kept|added|logged|log changed)\b/i.test(String(m || '')) && D.writeFailed49()) a[0] = 'Not saved: this device refused the write. Keep the page open and try again.';
      return toast0.apply(this, a);
    };
  }

  /* ---------- 3. no typed words in an address or a saved place ---------- */
  var OKSUB = /^[A-Za-z0-9_-]{1,40}$/;
  D.cleanPlace49 = function (u) {
    u = String(u || ''); var i = u.indexOf('#'); if (i < 0) return u;
    var h = u.slice(i + 1), c = h.indexOf(':'); if (c < 0) return u;
    var sub = h.slice(c + 1);
    return OKSUB.test(sub) ? u : u.slice(0, i + 1 + c);
  };
  try {
    var UI = D.ui || (D.store ? D.store.get('ui', null) : null) || {}, ch = false;
    var fix = function (x) { if (x && typeof x.u === 'string') { var n = D.cleanPlace49(x.u); if (n !== x.u) { x.u = n; ch = true; } } };
    fix(UI.last); ['recent', 'favs', 'rem', 'reminders'].forEach(function (k) { if (Array.isArray(UI[k])) UI[k].forEach(fix); });
    if (ch && D.store) D.store.set('ui', UI);
  } catch (e) {}
  /* an older request link carried the words after "w=": they are read once by the card, and then taken out of the address */
  var tidy = function () { try { if (/^#[\w-]+:[\w-]+=/.test(location.hash || '')) history.replaceState(null, '', (location.hash || '').split(':')[0]); } catch (e) {} };
  setTimeout(tidy, 2500); window.addEventListener('hashchange', function () { setTimeout(tidy, 1200); });

  /* ---------- 4. search ---------- */
  var help0 = D.searchHelp, ev0 = D.searchEvent44;
  var PERSON = /\b(patients?|pt|residents?|pgs?|students?|child(ren)?|kid|baby|boy|girl|man|woman|he|she|they|someone|somebody|person|mother|father|relative|attender|attendant|colleague|nurse|trainee|junior|senior|is|was|found|lying|became|fell|gone|now)\b/i;
  var UNC = /\bunconscious\b|\bpassed out\b|\bno pulse\b/i;
  var UNC_STUDY = /\b(the|dynamic|collective|freud\w*|jung\w*|psychoanaly\w*|psychodynamic\w*)\s+unconscious\b|\bunconscious\s+(mind|conflicts?|process\w*|motiv\w*|bias\w*|defen[cs]e\w*|fantas\w*|phantas\w*|wish\w*|drives?|material|meaning|guilt|determin\w*|communication)\b|\b(seminar|kit|lecture|class|reading|topic|chapter|mcqs?|exam|viva|journal|theory|essay)\b/i;
  var CARRY = /\b(can.?t|cannot|can not|cant) (carry on|go on|cope any ?more|do this any ?more|take (it|this) any ?more)\b|\bno point (in )?(living|going on|carrying on)\b/i;
  var CARRY_STUDY = /\b(carry|go) on (with|doing)\b[^.]{0,30}\b(thesis|project|study|research|posting|rotation|course|recruit\w*|data|protocol|seminar)\b/i;
  function kind49(q) {
    q = String(q || '');
    if (typeof ev0 === 'function' && ev0(q)) return '';
    if (UNC.test(q) && !UNC_STUDY.test(q) && PERSON.test(q)) return 'down';
    if (CARRY.test(q) && !CARRY_STUDY.test(q)) return 'self';
    return '';
  }
  D.searchEvent44 = function (q) { return (typeof ev0 === 'function' ? ev0(q) : '') || kind49(q); };
  if (typeof help0 === 'function') {
    D.searchHelp = function (q) {
      q = String(q || ''); var k = kind49(q);
      if (k === 'down') return help0('patient collapsed');
      if (k === 'self') return help0('i cannot go on');
      var h = help0(q);
      if (!h && UNC.test(q) && !UNC_STUDY.test(q)) {
        var d = help0('patient collapsed');
        return { title: 'Is someone unconscious now?', text: 'If so, use your hospital\u2019s emergency route now. This toolkit does not provide care or a helpline. If you are looking for the unconscious as an idea in psychotherapy, the results are below.', links: d ? d.links : [], amb: 1 };
      }
      return h;
    };
  }
  /* a line to urgent help that does not depend on any word being recognised */
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || t.id !== 'sq') return;
    var res = $('sres'); if (!res || res.parentNode.querySelector('.srnow49')) return;
    var d = typeof help0 === 'function' ? help0('patient collapsed') : null, l = d && d.links && d.links[0];
    if (!l) return;
    var p = document.createElement('p'); p.className = 'small srnow49';
    p.innerHTML = 'Is someone in danger now? A search cannot tell. <a href="' + esc(l[0]) + '">' + esc(l[1]) + '</a>';
    res.parentNode.appendChild(p);
  });

  /* the exact name of a tool first; a fragment inside a longer word last */
  var EXACT = {"a case discussion group":["A case discussion group","therapy.html#group"],"a case for a faculty help clinic":["A case for a faculty help clinic","tools.html#f:helpclinic"],"a case review meeting in forty minutes":["A case review meeting in forty minutes","safe.html#review"],"a chairs card":["A chair's card","teaching.html#chair"],"a co taught or multidisciplinary session":["A co-taught or multidisciplinary session","tools.html#f:mdtsession"],"a faculty circle meeting":["A faculty circle meeting","tools.html#f:circleplan"],"a faculty circle twelve meetings":["A faculty circle: twelve meetings","commons.html#circle"],"a first grant the proposal on one page":["A first grant: the proposal on one page","tools.html#f:grant1"],"a learning goal observe practise observe again":["A learning goal: observe, practise, observe again","tools.html#f:lgoal"],"a mentoring meeting":["A mentoring meeting","tools.html#f:monthagenda"],"a reference letter that says something":["A reference letter that says something","tools.html#f:refletter"],"a role play brief":["A role-play brief","tools.html#f:rolecard"],"a small teaching experiment":["A small teaching experiment","tools.html#f:teachexp"],"a teaching plan for a busy opd day":["A teaching plan for a busy OPD day","tools.html#f:opdplan"],"abstract counter":["Abstract counter","academy.html#conf"],"academic meeting minutes":["Academic meeting minutes","tools.html#f:minutes"],"after a month of use what helped":["After a month of use: what helped","tools.html#f:pilotfb"],"after a night on call a short debrief":["After a night on call: a short debrief","tools.html#f:postcall"],"after a serious incident our departments plan":["After a serious incident: our department's plan","tools.html#f:postplan"],"after a serious incident situations to practise":["After a serious incident: situations to practise","safe.html#after"],"after a session a two minute reflection":["After a session: a two-minute reflection","tools.html#f:teachrefl"],"an academic cv what goes where":["An academic CV: what goes where","tools.html#f:cvcheck"],"an education improvement project":["An education improvement project","tools.html#f:improve"],"an interview five answers to prepare":["An interview: five answers to prepare","tools.html#f:intprep"],"an ospe station":["An OSPE station","tools.html#f:ospestation"],"an unseen case session":["An unseen-case session","teaching.html#methods"],"answering reviewers":["Answering reviewers","tools.html#f:revresp"],"asking a colleague about a teaching problem":["Asking a colleague about a teaching problem","tools.html#f:consult"],"assessment of a journal club":["Assessment of a journal club","tools.html#f:jcassess"],"assessment of a presentation":["Assessment of a presentation","tools.html#f:presassess"],"assessment of a residents teaching":["Assessment of a resident's teaching","tools.html#f:teachassess"],"before i review or judge conflicts of interest":["Before I review or judge: conflicts of interest","tools.html#f:coicheck"],"blueprint for a test":["Blueprint for a test","exams.html#blueprint"],"building a service where there is none a first year plan":["Building a service where there is none: a first-year plan","tools.html#f:servicestart"],"calibrate your ratings":["Calibrate your ratings","assessment.html#calibrate"],"can residents learn without fear with me":["Can residents learn without fear with me?","tools.html#f:psychsafe"],"career planning worksheet":["Career planning worksheet","tools.html#f:career"],"case based discussion":["Case-based discussion","tools.html#f:cbd"],"case review thinking and systems":["Case review: thinking and systems","tools.html#f:casereview"],"chairing a conference ten situations":["Chairing a conference: ten situations","academy.html#session"],"chairing a session preparation card":["Chairing a session: preparation card","tools.html#f:chairprep"],"chairing a session the clock":["Chairing a session: the clock","academy.html#session"],"check a papers coverage":["Check a paper's coverage","exams.html#blueprint"],"check a piece of feedback":["Check a piece of feedback","assessment.html#feedback"],"check a question":["Check a question","exams.html#questions"],"checking a questionnaire before you use it":["Checking a questionnaire before you use it","tools.html#f:edsurvey"],"choosing a journal":["Choosing a journal","tools.html#f:journalpick"],"closing a mentoring relationship":["Closing a mentoring relationship","tools.html#f:mentclose"],"closing the loop on residents feedback":["Closing the loop on residents' feedback","tools.html#f:feedbackclose"],"co guides agreement":["Co-guide's agreement","tools.html#f:coguide"],"colleagues situations to practise":["Colleagues: situations to practise","commons.html#scenarios"],"conference plan":["Conference plan","tools.html#f:confplan"],"department memory":["Department memory","tools.html#f:deptmemory"],"department self check":["Department self-check","department.html#check"],"departmental educational charter":["Departmental educational charter","tools.html#f:charter"],"designing or reviewing a fellowship":["Designing or reviewing a fellowship","tools.html#f:fellowdesign"],"designs and reporting guidelines":["Designs and reporting guidelines","edresearch.html#designs"],"duty roster check":["Duty roster check","department.html#duty"],"education lost register":["Education lost register","department.html#lost"],"educational dilemmas":["Educational dilemmas","lab.html#dilemmas"],"educational handover to the next supervisor":["Educational handover to the next supervisor","tools.html#f:handover"],"educational opportunity map":["Educational opportunity map","tools.html#f:oppmap"],"enrichment plan":["Enrichment plan","tools.html#f:enrich"],"ethics checklist research with your own residents":["Ethics checklist: research with your own residents","tools.html#f:edethics"],"evidence across domains":["Evidence across domains","tools.html#f:evidmap"],"evidence folder what we keep and where":["Evidence folder: what we keep, and where","tools.html#f:evidence"],"evidence to teaching note":["Evidence-to-teaching note","tools.html#f:evnote"],"examiner calibration":["Examiner calibration","exams.html#calibrate"],"examiners and organisers situations to practise":["Examiners and organisers: situations to practise","exams.html#examiner"],"examiners checklist":["Examiner's checklist","tools.html#f:examprep"],"explore a difficulty":["Explore a difficulty","development.html#stalls"],"facilitator guides for every session kit":["Facilitator guides for every session kit","teaching.html#teach"],"feedback from residents our arrangements":["Feedback from residents: our arrangements","tools.html#f:upward"],"feedback on a seminar or presentation":["Feedback on a seminar or presentation","tools.html#f:semfb"],"feedback on our training programme eight questions":["Feedback on our training programme: eight questions","department.html#upward"],"fellows situations to practise":["Fellows: situations to practise","fellows.html#scenarios"],"first mentor meeting":["First mentor meeting","tools.html#f:firstmeet"],"from a teaching problem to a research question":["From a teaching problem to a research question","tools.html#f:edq"],"from what you notice to what the resident practises":["From what you notice to what the resident practises","assessment.html#loop"],"how much time do you have to teach":["How much time do you have to teach?","teaching.html#time"],"individual educational plan":["Individual educational plan","tools.html#f:iep"],"induction our departments first 30 days":["Induction: our department's first 30 days","tools.html#f:inductkit"],"invitation to an external mentor":["Invitation to an external mentor","tools.html#f:extmentor"],"is the thesis ready to be a paper":["Is the thesis ready to be a paper?","tools.html#f:rubms"],"is this opportunity for me":["Is this opportunity for me?","tools.html#f:oppfit"],"item analysis after a local test":["Item analysis after a local test","exams.html#analysis"],"judging a paper or poster":["Judging a paper or poster","tools.html#f:judging"],"knowledge check with confidence":["Knowledge check with confidence","learning.html#check"],"learning from a clinical error":["Learning from a clinical error","tools.html#f:errdebrief"],"learning transfer record":["Learning transfer record","tools.html#f:transfer"],"logbook verification":["Logbook verification","tools.html#f:logreview"],"making work here more sustainable a department conversation":["Making work here more sustainable: a department conversation","tools.html#f:deptwell"],"marking guide for a question":["Marking guide for a question","tools.html#f:markguide"],"meeting agendas and the action register":["Meeting agendas and the action register","department.html#meetings"],"mentor matching worksheet":["Mentor matching worksheet","tools.html#f:mentormatch"],"mentoring boundaries checklist":["Mentoring boundaries checklist","tools.html#f:bound"],"mentoring conversations to practise":["Mentoring conversations to practise","mentoring.html#scenarios"],"mentors notes":["Mentor's notes","mentoring.html#notes"],"misconception atlas":["Misconception atlas","lab.html#misconceptions"],"mock examination feedback":["Mock examination feedback","tools.html#f:mockfb"],"multisource feedback":["Multisource feedback","tools.html#f:msf"],"my development as a psychiatry educator":["My development as a psychiatry educator","tools.html#f:framework"],"my first 100 days as a psychiatry teacher":["My first 100 days as a psychiatry teacher","tools.html#f:first100"],"my first audit one page":["My first audit: one page","tools.html#f:auditplan"],"my promotion file":["My promotion file","tools.html#f:promofile"],"my year in learning and teaching":["My year in learning and teaching","learning.html#transfer"],"night call agreement":["Night-call agreement","tools.html#f:callagree"],"nmc quarterly appraisal form":["NMC quarterly appraisal form","assessment.html#review"],"noticing my reactions to a resident":["Noticing my reactions to a resident","tools.html#f:ctrans"],"observed clinical encounter":["Observed clinical encounter","tools.html#f:minicex"],"observed full assessment":["Observed full assessment","tools.html#f:ace"],"observed interview feedback sheet":["Observed interview: feedback sheet","tools.html#f:obsint"],"observed procedure":["Observed procedure","tools.html#f:dops"],"observership request letter":["Observership request letter","department.html#resources"],"observing a fellow supervise":["Observing a fellow supervise","tools.html#f:supobs"],"one application the plan":["One application: the plan","tools.html#f:applplan"],"one concept five ways":["One concept, five ways","lab.html#fiveways"],"one page education research protocol":["One-page education research protocol","tools.html#f:edprotocol"],"one residents supervision plan":["One resident's supervision plan","supervision.html#matrix"],"one session eight uses":["One session, eight uses","teaching.html#reuse"],"one year on a letter to last years graduates":["One year on: a letter to last year's graduates","department.html#improve"],"open shelf free teaching material":["Open shelf: free teaching material","teaching.html#shelf"],"organising the examination the convenors checklist":["Organising the examination: the convenor's checklist","tools.html#f:examorg"],"osce circuit":["OSCE circuit","exams.html#mock"],"osce station builder":["OSCE station builder","exams.html#osce"],"osler style mark sheet for a psychiatry long case":["OSLER-style mark sheet for a psychiatry long case","tools.html#f:oslermark"],"our departments position on artificial intelligence":["Our department's position on artificial intelligence","tools.html#f:aipolicy"],"our shared expectations":["Our shared expectations","tools.html#f:consensus"],"peer coaching between two colleagues":["Peer coaching between two colleagues","tools.html#f:coachpair"],"peer observation of teaching":["Peer observation of teaching","tools.html#f:peerobs"],"peer review of a teaching resource":["Peer review of a teaching resource","tools.html#f:peerreview"],"plan a session in five minutes":["Plan a session in five minutes","teaching.html#build"],"planning a mock examination":["Planning a mock examination","tools.html#f:mockplan"],"portfolio review":["Portfolio review","tools.html#f:portreview"],"posting end review":["Posting-end review","tools.html#f:postend"],"posting induction pack":["Posting induction pack","tools.html#f:inductpack"],"preparing an osce step by step":["Preparing an OSCE, step by step","exams.html#osce"],"preparing to talk with a colleague":["Preparing to talk with a colleague","tools.html#f:colconcern"],"private supervision log":["Private supervision log","supervision.html#log"],"quarterly review":["Quarterly review","tools.html#f:qreview"],"questions worth studying":["Questions worth studying","edresearch.html#ideas"],"quick appraisal of an education paper":["Quick appraisal of an education paper","tools.html#f:edappraise"],"rehearse an explanation":["Rehearse an explanation","teaching.html#rehearse"],"repairing a working relationship a plan":["Repairing a working relationship: a plan","tools.html#f:repair"],"request for a guest session":["Request for a guest session","tools.html#f:guestreq"],"request for external supervision":["Request for external supervision","tools.html#f:extsup"],"research contribution agreement":["Research contribution agreement","tools.html#f:contrib"],"research ethics situations to practise":["Research ethics: situations to practise","edresearch.html#ethics"],"resident on district posting the weekly call":["Resident on district posting: the weekly call","tools.html#f:drpcall"],"residents feedback to a teacher or the department":["Residents' feedback to a teacher or the department","tools.html#f:resfb"],"returning after leave":["Returning after leave","tools.html#f:returnleave"],"review of a final dissertation":["Review of a final dissertation","tools.html#f:rubfinal"],"review of a reflective piece":["Review of a reflective piece","tools.html#f:reflectreview"],"review of a thesis protocol":["Review of a thesis protocol","tools.html#f:rubprot"],"review of clinical notes":["Review of clinical notes","tools.html#f:docreview"],"review of psychotherapy skills":["Review of psychotherapy skills","tools.html#f:therapyassess"],"reviewers route":["Reviewer's route","review.html"],"reviewing a conference abstract":["Reviewing a conference abstract","tools.html#f:absrev"],"reviewing a manuscript":["Reviewing a manuscript","tools.html#f:peerrev"],"reviewing a symposium or workshop proposal":["Reviewing a symposium or workshop proposal","tools.html#f:symprev"],"scientific programme the blueprint":["Scientific programme: the blueprint","tools.html#f:progblue"],"send an exercise to residents":["Send an exercise to residents","teaching.html#send"],"senior resident twelve weeks from resident to teacher":["Senior resident: twelve weeks from resident to teacher","tools.html#f:srpath"],"senior residents twelve weeks":["Senior residents: twelve weeks","academy.html#senior"],"supervising across languages a plan for one resident":["Supervising across languages: a plan for one resident","tools.html#f:langplan"],"supervision agreement":["Supervision agreement","tools.html#f:supagree"],"supervision agreement with a fellow":["Supervision agreement with a fellow","tools.html#f:fellowagree"],"supervision audit for one month":["Supervision audit for one month","tools.html#f:supaudit"],"supervision by task the departments table":["Supervision by task: the department's table","supervision.html#matrix"],"teaching collaboration letter":["Teaching collaboration letter","tools.html#f:collab"],"teaching difficult topics":["Teaching difficult topics","lab.html#topics"],"teaching material register":["Teaching material register","learning.html#register"],"teaching portfolio entry":["Teaching portfolio entry","tools.html#f:portfolio"],"teaching roster and academic calendar":["Teaching roster and academic calendar","department.html#programme"],"termly review of a fellow":["Termly review of a fellow","tools.html#f:fellowreview"],"the 52 week teacher":["The 52-week teacher","learning.html#weeks"],"the department whatsapp group ground rules":["The department WhatsApp group: ground rules","supervision.html#chat"],"the departments annual learning report":["The department's annual learning report","tools.html#f:annualreport"],"the teachers debrief":["The teacher's debrief","tools.html#f:debrief"],"thesis meeting agenda by stage":["Thesis meeting agenda by stage","research.html#meeting"],"thesis meeting record":["Thesis meeting record","tools.html#f:thesismeet"],"thesis progress review":["Thesis progress review","tools.html#f:rubprog"],"thesis troubleshooting":["Thesis troubleshooting","research.html#trouble"],"three made up abstracts to calibrate on":["Three made-up abstracts to calibrate on","academy.html#committee"],"two minute feedback card":["Two-minute feedback card","assessment.html#observe"],"virtual residents":["Virtual residents","lab.html#residents"],"viva assessment":["Viva assessment","tools.html#f:vivaform"],"ward and opd teaching cards":["Ward and OPD teaching cards","teaching.html#ward"],"welcoming a new colleague the departments checklist":["Welcoming a new colleague: the department's checklist","tools.html#f:newcolleague"],"what did they ask me today":["What did they ask me today?","tools.html#f:asked"],"what i no longer teach":["What I no longer teach","learning.html#unlearn"],"what the nmc asks of a teacher":["What the NMC asks of a teacher","academy.html#nmc"],"what went well a note":["What went well: a note","tools.html#f:excnote"],"when a teacher leaves or goes on long leave":["When a teacher leaves or goes on long leave","tools.html#f:continuity"],"when teachers disagree what residents will hear":["When teachers disagree: what residents will hear","tools.html#f:teachdisagree"],"who carries the teaching":["Who carries the teaching?","department.html#workload"],"who gets which opportunities":["Who gets which opportunities?","safe.html#equity"],"who is talking a tap timer for one session":["Who is talking? A tap timer for one session","teaching.html#watch"],"write a learning objective":["Write a learning objective","teaching.html#build"],"you said we did a reply to residents":["You said, we did: a reply to residents","tools.html#f:yousaid"]};
  var LEAD = [["\\b(media|press|journalists?|reporters?|news ?paper|television|tv channel)\\b","\\b(social media|press(ure|ed|ing)|depress\\w*)\\b",[["A journalist has just called","academy.html#media"]]],["\\b(ipr|intellectual property|patents?|copyright)\\b","",[["Before you present or publish something you made","academy.html#invented"]]],["\\bgrants?\\b.{0,30}\\b(awarded|sanctioned|approved|won|received|came through)\\b|\\b(awarded|won|received|got)\\b.{0,20}\\bgrants?\\b","",[["First times: the day a grant is awarded","academy.html#c-grant"]]],["^\\s*(the |a |new )?(hod|head of (the )?department)\\s*$|\\b(became|made|appointed|new|am now) (the |a )?(hod|head of (the )?department)\\b","\\b(frightened|afraid|scared|complain\\w*|harass\\w*)\\b",[["First times: taking over a training programme","academy.html#c-programme"],["Pathways by role","academy.html#pathways"],["You have just been asked to…","academy.html#asked"]]]];
  var norm = function (s) { return String(s || '').toLowerCase().replace(/[\u2018\u2019']/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
  var STOPW = { a: 1, an: 1, the: 1, of: 1, to: 1, for: 1, in: 1, on: 1, and: 1, or: 1, my: 1, i: 1, is: 1, are: 1, with: 1, by: 1, at: 1, it: 1, be: 1, am: 1, have: 1, has: 1, this: 1, that: 1, how: 1, what: 1, do: 1, me: 1, from: 1, as: 1 };
  /* a typed word counts when a word of the entry begins with it ("teach" in "teaching"); it is a fragment when it only sits inside one ("media" in "remediation") */
  function hasWord(text, w) {
    var ws = norm(text).split(' ');
    for (var i = 0; i < ws.length; i++) if (ws[i].indexOf(w) === 0) return true;
    return false;
  }
  function inside(text, w) { return norm(text).indexOf(w) >= 0; }
  D.rank49 = function (q, r) {
    r = (r || []).slice(); var n = norm(q); if (!n) return r;
    if (D.searchEvent44 && D.searchEvent44(q)) return r;
    var ws = n.split(' ').filter(function (w) { return w && !STOPW[w] && w.length > 1; });
    /* a result that matches only because a typed word sits inside a longer word goes to the end */
    if (ws.length) {
      var keep = [], last = [], led = {};
      try { (D.searchLead45 ? D.searchLead45(q) : []).forEach(function (e) { led[e[1]] = 1; }); } catch (x) {}
      r.forEach(function (e) {
        if (led[e[1]]) { keep.push(e); return; }
        var text = e[0] + ' ' + (e[3] || ''), whole = ws.some(function (w) { return hasWord(text, w); }), frag = ws.some(function (w) { return inside(text, w); });
        (!whole && frag ? last : keep).push(e);
      });
      r = keep.concat(last);
    }
    var front = [];
    var ex = EXACT[n]; if (ex) front.push([ex[0], ex[1], 'Tool', '']);
    LEAD.forEach(function (L) { try { if (new RegExp(L[0], 'i').test(q) && !(L[1] && new RegExp(L[1], 'i').test(q))) L[2].forEach(function (x) { front.push([x[0], x[1], 'Tool', '']); }); } catch (e) {} });
    if (!front.length) return r;
    var seen = {}; front = front.filter(function (e) { if (seen[e[1]]) return false; seen[e[1]] = 1; return true; });
    return front.concat(r.filter(function (e) { return !seen[e[1]]; })).slice(0, 14);
  };
  if (typeof D.withLead45 === 'function') { var lead0 = D.withLead45; D.withLead45 = function (q, r) { return D.rank49(q, lead0(q, r)); }; }
  else if (typeof D.runSearch === 'function') { var run0 = D.runSearch; D.runSearch = function (q) { return D.rank49(q, run0(q) || []); }; }
})();
/* ---- TAIL49 end ---- */
/* ---- TAIL50 begin: PG 0.50, Faculty 0.42, 1 January 2027. From four outside audits of PG 0.49 and Faculty 0.41, each finding tried here first (a private test record, not part of the site).
   1. Saved work. The storage layer (core.js) applies a page's own change to the saved copy, so a second tab no longer replaces what the first saved.
      Here: the words for a save (D.saved50), a write that keeps the draft when the device refuses it (D.kept50), and a lasting notice for any other refused write.
   2. Search. More wordings of "not responding" are read as something happening now; "the unconscious patient" gets a short conditional prompt with the results below;
      a teacher who writes "I am not safe" gets a note written to the teacher; one line to urgent help sits above the results of every search box, before anything is typed.
   3. A saved place follows the template on the screen when a tool changes it without a new page.
   4. Psychotherapy log: what counts as a supervised session delivered is defined once (D.tpValid, D.tpCounts) and used by every page that adds the hours.
   Nothing typed is kept, sent or scored by any of this. A list of words can never be complete, and the hospital's own route comes first. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- 1. saved work ---------- */
  D.saved50 = function () { return D.device && D.device() !== 'own' ? 'Saved in this tab until it closes.' : 'Saved on this device.'; };
  var quiet = 0;   /* while D.kept50 is writing, the general notice below stays out of the way */
  function noteId(key) { return 'nosave50-' + String(key).replace(/[^a-z0-9]/gi, ''); }
  function place(p, near) {
    var at = near && near.nodeType === 1 ? near : null;
    if (at) { var t = at.closest('table'); if (t) at = t.closest('.scroll') || t; var r = at.closest('.row, .objrow'); if (r) at = r; }
    if (at && at.parentNode) at.parentNode.insertBefore(p, at.nextSibling);
    else { p.className += ' nosave50bar'; document.body.appendChild(p); }
  }
  D.kept50 = function (key, value, o) {
    o = o || {}; quiet++; var ok; try { ok = D.store.set(key, value) !== false; } finally { quiet--; }
    var id = noteId(key), old = $(id); if (old) old.parentNode.removeChild(old);
    var gen = $('nosave50-any'); if (gen && ok) gen.parentNode.removeChild(gen);
    if (ok) return true;
    var p = document.createElement('p'); p.id = id; p.className = 'note warn nosave50'; p.setAttribute('role', 'alert');
    p.innerHTML = (o.change ? '<b>Couldn\u2019t save this change.</b> The saved copy is as it was. What is on the screen is still here: try again, or copy what you need before leaving this page.'
                            : '<b>Couldn\u2019t save this entry.</b> Your draft is still here. Retry or copy it before leaving.') +
      (o.retry ? ' <button type="button" class="small" data-retry50="1">Try again</button>' : '') + (o.text ? ' <button type="button" class="small" data-copy50="1">Copy the draft</button>' : '');
    p.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      if (b.hasAttribute('data-copy50')) { try { D.copy(String(o.text())); } catch (x) {} return; }
      if (b.hasAttribute('data-retry50')) { try { o.retry(); } catch (x) {} }
    });
    place(p, o.near);
    return false;
  };
  /* any other write that the device refuses: one notice that stays until a write is kept */
  if (D.store && typeof D.store.set === 'function') {
    var set1 = D.store.set;
    D.store.set = function (k, v) {
      var ok = set1.call(D.store, k, v);
      if (k === 'ui' || k === 'meta') return ok;
      var g = $('nosave50-any');
      if (ok === false && !quiet && !g) {
        g = document.createElement('p'); g.id = 'nosave50-any'; g.className = 'note warn nosave50 nosave50bar'; g.setAttribute('role', 'alert');
        g.innerHTML = '<b>Couldn\u2019t save the last change on this page.</b> This device refused to keep it. What is on the screen is still here: copy what you need before leaving, and try again. <button type="button" class="small" data-x50="1">Hide</button>';
        g.addEventListener('click', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-x50')) g.parentNode.removeChild(g); });
        document.body.appendChild(g);
      } else if (ok !== false && g && !quiet) g.parentNode.removeChild(g);
      return ok;
    };
  }
  /* another tab changed something this page has read: say so once, in a line that stays. Nothing is lost either way; a reload shows both. */
  try {
    var told = false, PRE = (FA ? 'dwwf' : 'dww') + '.';
    window.addEventListener('storage', function (e) {
      if (told || !e.key || e.key.indexOf(PRE) !== 0 || e.newValue === e.oldValue) return;
      var k = e.key.slice(PRE.length); if (k === 'ui' || k === 'meta' || k === 'device' || k === 'profile') return;
      if (!(D.store && D.store.has50 && D.store.has50(k))) return;
      told = true;
      var g = document.createElement('p'); g.id = 'other50'; g.className = 'note nosave50bar other50'; g.setAttribute('role', 'status');
      g.innerHTML = 'Something saved on this page was changed in another tab. Nothing is lost: reload this page to see both. <button type="button" class="small" data-r50="1">Reload</button> <button type="button" class="small" data-x50="1">Hide</button>';
      g.addEventListener('click', function (ev) { var t = ev.target; if (!t.hasAttribute) return; if (t.hasAttribute('data-r50')) location.reload(); else if (t.hasAttribute('data-x50')) g.parentNode.removeChild(g); });
      document.body.appendChild(g);
    });
  } catch (e) {}

  /* ---------- 2. search ---------- */
  var help1 = D.searchHelp, ev1 = D.searchEvent44;
  var UNRESP = /\b(unresponsive|not respond(ing|s)?|(does|do|did) ?n.?t respond|(does|do|did) not respond|no response)\s+to\s+(voice|pain|touch|(his|her|their|my) name|name|calling|being called|call|shaking|being shaken|commands?|stimul\w*|sternal\w*|anything|me|us)\b/i;
  var UNRESP_STUDY = /\b(seminar|kit|lecture|class|reading|topic|chapter|mcqs?|exam|viva|journal|theory|essay|glasgow|gcs|avpu|scale|how to (assess|examine|teach))\b/i;
  var DOWN_NOUN = /\bunconscious\s+(patient|resident|pg|student|child|kid|baby|boy|girl|man|woman|person|colleague|nurse|trainee|relative|attender|attendant|mother|father)\b/i;
  var ME_UNSAFE = /\b(i|i.?m|im|me|we)\b.*\b(not safe|unsafe|in danger|threatened|being threatened|scared for my|afraid for my|assaulted|attacked)\b|^\s*(not safe|unsafe)\s*$/i;
  function kind50(q) {
    q = String(q || '');
    if (typeof ev1 === 'function' && ev1(q)) return '';
    if (UNRESP.test(q) && !UNRESP_STUDY.test(q)) return 'down';
    return '';
  }
  D.searchEvent44 = function (q) { return (typeof ev1 === 'function' ? ev1(q) : '') || kind50(q); };
  if (typeof help1 === 'function') {
    D.searchHelp = function (q) {
      q = String(q || '');
      if (kind50(q) === 'down') return help1('patient collapsed');
      var h = help1(q);
      if (!h && DOWN_NOUN.test(q) && !UNRESP_STUDY.test(q)) {
        var d = help1('patient collapsed');
        return { title: 'Is someone unconscious now?', text: 'If so, use your hospital\u2019s emergency route now. This toolkit does not provide care or a helpline. If you are reading about the unconscious patient as a topic, the results are below.', links: d ? d.links : [], amb: 1 };
      }
      if (FA && /\b(threaten|harass|abus|assault|bull(y|i)|hit|hurt|touch|stalk|follow)\w*\b.{0,12}\b(me|us)\b/i.test(q) && !/\b(seminar|kit|lecture|case|topic|reading)\b/i.test(q)) return { title: 'If you are not safe now', text: 'Go to a place with other people and use your hospital\u2019s security or emergency route. Tell a person you trust today. If the person concerned is senior to you, tell someone who does not report to them. This toolkit does not provide care or a helpline.', links: [['safe.html#after', 'After a serious incident: care first, then the report'], ['commons.html#wellbeing', 'Help for you, the teacher']] };
      if (!h && FA && ME_UNSAFE.test(q)) return { title: 'If you are not safe now', text: 'Go to a place with other people and use your hospital\u2019s security or emergency route. Tell a person you trust today. This toolkit does not provide care or a helpline.', links: [['safe.html#after', 'After a serious incident: care first, then the report']] };
      return h;
    };
  }
  /* 0.50, second part (from two reports sent later on 1 January): more wordings, and Enter.
     A seizure or a person with no pulse is read like a collapse: the note, and no list.
     Words that may describe a patient who is unwell now (lithium with vomiting, fever with rigidity on an antipsychotic, new confusion) get one
     conditional note that gives no clinical advice beyond calling for help, with the results kept below it. */
  var PERSON50 = '(patient|pt|he|she|they|resident|student|man|woman|person|someone|child|baby|boy|girl|father|mother)';
  var SEIZE = new RegExp('\\b(seizing|is having (a )?(seizure|fit|fits)|having a (seizure|fit)|fitting now|convulsing|seizure (right )?now|fits? (right )?now)\\b|\\b' + PERSON50 + '\\b[^.]{0,16}\\b(fits|no pulse|pulseless|unconscious|beho+sh)\\b', 'i');
  var SELF50 = /\b(i|i.?m|im|i am|i feel|feeling|feel)\b[^.]{0,12}\bsuicidal\b|^\s*suicidal\s*[!.]*\s*$/i;
  var BYE50 = /\b(good ?bye|farewell|final|last)\s+(message|note|text|letter|post|status|voice ?note|email|whatsapp)\b|\bsaid (good ?bye|farewell)\b/i;
  var ME50 = /\b(i|i.?m|im|me|myself)\b/i, OTHER50 = /\b(resident|student|pg|trainee|junior|patient|colleague|friend|he|she|they|his|her|their)\b/i;
  var CURNOW = [
    [/\blithium\b/i, /\b(vomit\w*|tremor\w*|shak\w*|confus\w*|muddled|drows\w*|diarrh\w*|loose stools?|unsteady|atax\w*|slurr\w*)\b/i],
    [/\b(haloperidol|antipsychotic\w*|neuroleptic\w*|depot|injection)\b/i, /\b(rigid\w*|stiff\w*)\b/i, /\b(fever\w*|febrile|temperature|sweat\w*)\b/i],
    [/\b(new|sudden|acute)\b/i, /\bconfus\w*\b/i],
    [/\bconfus\w*\b/i, /\b(fever\w*|febrile|after (the |an? )?(surgery|operation)|post.?op\w*)\b/i]
  ];
  function curNow(q) { return CURNOW.some(function (set) { return set.every(function (rx) { return rx.test(q); }); }); }
  function hindi50(q) { return q.indexOf('\u092c\u0947\u0939\u094b\u0936') >= 0; }                                   /* the Hindi word for unconscious, as one tester typed it */
  function helpword50(q) { return /\bmadad\b/i.test(q) || q.indexOf('\u092e\u0926\u0926') >= 0 || q.indexOf('\u0cb8\u0cb9\u0cbe\u0caf') >= 0; }   /* "help" in Hindi and Kannada, as typed by the same tester */
  if (typeof D.searchEvent44 === 'function') {
    var ev2 = D.searchEvent44;
    D.searchEvent44 = function (q) {
      q = String(q || ''); var k = ev2(q); if (k) return k;
      if ((SEIZE.test(q) || hindi50(q)) && !UNRESP_STUDY.test(q)) return 'down';
      if (SELF50.test(q) && !UNRESP_STUDY.test(q)) return 'self';
      return '';
    };
  }
  if (typeof D.searchHelp === 'function') {
    var help2 = D.searchHelp;
    D.searchHelp = function (q) {
      q = String(q || '');
      var study = UNRESP_STUDY.test(q);
      if ((SEIZE.test(q) || hindi50(q)) && !study) return help1('patient collapsed');
      /* in the Faculty Edition, words a teacher writes about themselves get the note that asks whom this is about, not the one about a resident */
      if (FA && !study && ME50.test(q) && !OTHER50.test(q) && (SELF50.test(q) || D.searchEvent44(q) === 'self')) { var me = help1('I am struggling'); if (me) return me; }
      if (SELF50.test(q) && !study) return help1('I want to die');
      var h = help2(q);
      if (!h && BYE50.test(q) && !study) h = help1(FA ? 'my resident wants to die' : 'I want to die');
      if (!h && helpword50(q)) h = help1('I am struggling');
      if (!h && !study && curNow(q)) {
        var d = help1('patient collapsed');
        return { title: 'Is this happening to a patient now?', text: 'If it is, it does not wait for a search: ' + (FA ? 'use your hospital\u2019s emergency route now and make sure a senior doctor is going to the patient.' : 'call your senior now and use your hospital\u2019s emergency route.') + ' This toolkit does not provide care. If you are reading about the topic, the results are below.', links: d ? d.links : [], amb: 1 };
      }
      return h;
    };
  }
  /* Enter never opens a result while a note to a person is on the screen: it goes to the note's first link, and a result below is opened by choosing it. */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return; var t = e.target; if (!t || t.id !== 'sq') return;
    var res = $('sres'), note = res && res.parentNode.querySelector('.srhelp');
    if (!note && !(D.searchHelp && D.searchHelp(t.value))) {   /* no note: Enter does what a tap on the first result does */
      var a1 = res && res.querySelector('a[href]:not([data-near52])'); if (res && res.querySelector('[data-clr52]')) { e.preventDefault(); e.stopImmediatePropagation(); return; } if (a1) { e.preventDefault(); e.stopImmediatePropagation(); a1.click(); }
      return;
    }
    e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
    if (!note) return;
    var l = note.querySelector('a'); if (l) { try { l.focus(); } catch (x) {} }
    if (!res.parentNode.querySelector('.srent50')) { var p = document.createElement('p'); p.className = 'srent50'; p.setAttribute('role', 'status'); p.textContent = 'Enter does not open a result while this note is shown. If you are studying the topic, choose a result below.'; note.parentNode.insertBefore(p, note.nextSibling); }
  }, true);
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'sq') { var x = document.querySelector('.srent50'); if (x) x.parentNode.removeChild(x); } }, true);

  /* everyday words for a job, each leading to the tool that does it */
  /* Each row: the words, the places to lead with (the toolkit's own titles), and an optional "not if" pattern.
     The third set of outside notes (1 January, 14:48) tested a prototype of a new navigation, not this search; every wording in it was tried here, and those that missed are below. */
  var LEAD50 = FA ? [
    [/\b(mcq|question|item) analysis\b|\bmcq\b.*\banalysis\b|\b(difficulty|discrimination) index\b/i, [['After the examination: item analysis', 'exams.html#analysis']]],
    [/\b(pg|resident|junior|jr)\s+(has |is )?(called|calling|calls)\b|\bpg ka call\b|\bwhen (should|do|must) i (come|go)\b/i, [['When a resident calls you', 'supervision.html#calls']]],
    [/\bopd feedback\b|\bfeedback after (the )?(opd|clinic|rounds?)\b|\bgive feedback after\b|\b(quick|two.?minute) feedback\b/i, [['Observe and give feedback', 'assessment.html#observe'], ['Observed interview: feedback sheet', 'tools.html#f:obsint'], ['Feedback that helps', 'assessment.html#feedback']]],
    [/^\s*(give )?feedback\s*$/i, [['Feedback that helps', 'assessment.html#feedback'], ['Observe and give feedback', 'assessment.html#observe'], ['Residents\u2019 feedback to a teacher or the department', 'tools.html#f:resfb']]],
    [/^\s*feedback forms?\s*$/i, [['Observed interview: feedback sheet', 'tools.html#f:obsint'], ['Feedback on a seminar or presentation', 'tools.html#f:semfb'], ['Residents\u2019 feedback to a teacher or the department', 'tools.html#f:resfb']]],
    [/\bfeedback from (the )?(residents?|pgs?|batch)\b|\bupward feedback\b|^\s*residents?.? feedback\s*$|\b(rate|rating) (my |the )?teach/i, [['Residents\u2019 feedback to a teacher or the department', 'tools.html#f:resfb'], ['Feedback from residents', 'department.html#upward']]],
    [/\bmini\s?-?\s?c\s?-?\s?e\s?-?\s?x\b|\bobserved (case|encounter)\b/i, [['Observed clinical encounter', 'tools.html#f:minicex'], ['Observed interview: feedback sheet', 'tools.html#f:obsint']]],
    [/\bsign\b.*\bpassport\b|\bsign.?off\b/i, [['Reviewing a resident\u2019s competency passport', 'supervision.html#passport'], ['Logbook verification', 'tools.html#f:logreview']]],
    [/\b(verify|check|sign)\w*\b.{0,12}\blog ?book\b|\blog ?book\b.{0,12}\b(verif\w*|sign\w*)\b/i, [['Logbook verification', 'tools.html#f:logreview']]],
    [/\bhow much supervision\b/i, [['Task-specific supervision and entrustment planning', 'supervision.html#matrix']]],
    [/\bplan a seminar\b/i, [['Plan a session in five minutes', 'teaching.html#build']]],
    [/\bafter (a |the )?(patient.?s? )?(suicide|death)\b/i, [['After a serious incident', 'safe.html#after']]],
    [/\b(pg|resident|trainee|student|junior)\b.{0,20}\b(needs help|upset|crying|in distress|distressed|not coping)\b/i, [['A resident in distress: what to do first', 'safe.html#distress']]],
    [/\b(poor|bad|weak) performance\b|\bremediat\w*\b|\bfalling behind\b/i, [['A resident whose progress stalls', 'development.html#stalls']]],
    [/\bnmc (quarterly|appraisal)\b|\bquarterly appraisal\b|\bpg (assessment|appraisal)\b/i, [['NMC quarterly appraisal form', 'assessment.html#review'], ['Quarterly review', 'tools.html#f:qreview']]],
    [/\bquarterly (review )?(form|worksheet)\b/i, [['Quarterly review', 'tools.html#f:qreview'], ['NMC quarterly appraisal form', 'assessment.html#review']]],
    [/\b(posting|rotation) (end|assessment|review)\b|\bend of (the )?posting\b/i, [['Posting-end review', 'tools.html#f:postend']]],
    [/\b(jc|journal club)\b.*\b(evaluat\w*|assess\w*|scor\w*|marks?)\b/i, [['Assessment of a journal club', 'tools.html#f:jcassess']]],
    [/\bseminar\b.*\b(evaluat\w*|assess\w*|scor\w*|marks?|feedback)\b/i, [['Feedback on a seminar or presentation', 'tools.html#f:semfb']]],
    [/\b(thesis|dissertation|guide) meeting\b/i, [['Thesis meeting record', 'tools.html#f:thesismeet']]],
    [/\bosce (circuit|rotation|schedule|timetable)\b/i, [['OSCE circuit', 'exams.html#mock']]],
    [/\bposter\b.*\b(scor\w*|evaluat\w*|judg\w*|marks?)\b|\bjudging a (paper|poster)\b/i, [['Judging a paper or poster', 'tools.html#f:judging'], ['Judging papers and posters', 'academy.html#judge']]],
    [/\bduty (list|chart|roster)\b/i, [['Duty roster check', 'department.html#duty']]]
  ] : [
    [/\b(er|emergency|casualty|casuality|casulty)\s+(notes?|case ?sheet|pro ?forma|format|template)\b/i, [['Emergency assessment note: how to write one', 'practice.html#notes:emer']]],
    [/^\s*(er|casualty)\s*$/i, [['Emergency assessment note: how to write one', 'practice.html#notes:emer'], ['Posting guide: Emergency and on-call', 'postings.html#emer']]],
    [/^\s*(psycho)?therapy\s*$/i, [['Psychotherapy log and case formulations', 'cases.html#therapy'], ['Therapy micro-skills', 'labs.html#skills'], ['Prepare for psychotherapy supervision', 'seen.html#first:therapy']]],
    [/\b(first|new)\b.*\bopd\b.*\b(case ?sheet|note|assessment)\b|\bfirst opd\b/i, [['First OPD assessment: how to write one', 'practice.html#notes:opd1']]],
    [/\badmission\s+notes?\b|\badmitted\b.*\bnotes?\b/i, [['Admission note: how to write one', 'practice.html#notes:adm']]],
    [/^\s*ip\s+notes?\s*$/i, [['Progress note and ward round note: how to write one', 'practice.html#notes:prog'], ['Admission note: how to write one', 'practice.html#notes:adm']]],
    [/^\s*(cl|c-l|liaison)\s+notes?\s*$|\breferral (reply|answer)\b/i, [['Referral from another department: how to reply', 'practice.html#notes:cl']]],
    [/^\s*(opd |ip )?case ?sheet\s*$|\b(long case|case ?sheet|mse) (format|template)\b|^\s*history taking\s*$/i, [['Case record', 'cases.html#record'], ['Admission note: how to write one', 'practice.html#notes:adm'], ['First OPD assessment: how to write one', 'practice.html#notes:opd1']]],
    [/^\s*viva questions?\s*$|^\s*viva( practice)?\s*$/i, [['Viva practice and daily five', 'cases.html#viva'], ['Thesis viva: questions examiners ask', 'thesis.html#viva']]],
    [/\bmock (theory |question )?paper\b|\bmake (a )?mock\b/i, [['Mock theory paper', 'atlas.html#mock']]],
    [/\bpyqs?\b|\bprevious.?years?\b.*\b(questions?|papers?)\b|\bquestion papers?\b/i, [['Past Paper Atlas', 'atlas.html']]],
    [/\b(psychotherapy|therapy) (log ?book|log|hours)\b/i, [['Psychotherapy log and case formulations', 'cases.html#therapy']]],
    [/\blog ?book\b/i, [['Log an activity', 'record.html#log']], /psychotherap|therapy/i],
    [/\bpassport\b|\bsign.?off\b|\bcompetenc(y|ies)\b|\blog ?book sign\w*\b/i, [['Competency passport', 'record.html#passport']]],
    [/\b(rural|district) posting\b/i, [['Posting guide: District Residency Programme', 'postings.html#drp']]],
    [/\bsample size\b/i, [['Sample size calculator', 'thesis.html#sample-size']]],
    [/\b(new resident|jr ?1|first month|first 30 days)\b/i, [['My first 30 days', 'common.html#first30']]],
    [/\bcall (my |the )?(sr|senior|consultant)\b|\bsenior ko call\b|\bsr ko phone\b|^\s*night call\s*$/i, [['Calling a senior: the opening words, with nothing to fill in', 'practice.html#callnow'], ['Call a senior: what to say before you ring', 'practice.html#calls']]],
    [/\bon.?call practice\b/i, [['A ward morning: what comes first', 'labs.html#ward'], ['Calling a senior: the opening words, with nothing to fill in', 'practice.html#callnow']]],
    [/\bconfus\w*\b.*\b(after|post).{0,12}(surgery|operation)\b|\bpost.?op\w* (confusion|delirium)\b/i, [['Delirium', 'seen.html#today:delirium']]]
  ];
  /* the tester's own words in Hindi and Kannada for two everyday things; nothing here is a translation of the toolkit, and other words need people who speak the language */
  var SCRIPT50 = FA ? [[['\u092b\u0940\u0921\u092c\u0948\u0915', '\u0caa\u0ccd\u0cb0\u0ca4\u0cbf\u0c95\u0ccd\u0cb0\u0cbf\u0caf\u0cc6'], [['Observe and give feedback', 'assessment.html#observe']]]]
    : [[['\u0921\u093f\u0938\u094d\u091a\u093e\u0930\u094d\u091c', '\u0ca1\u0cbf\u0cb8\u0ccd\u0c9a\u0cbe\u0cb0\u0ccd\u0c9c\u0ccd'], [['Discharge summary: how to write one', 'practice.html#notes:disc']]],
       [['\u092c\u093e\u0932 \u092e\u0928\u094b\u091a\u093f\u0915\u093f\u0924\u094d\u0938\u093e'], [['Posting guide: Child and adolescent psychiatry', 'postings.html#cap']]]];
  /* a session by its code (S39, J32, C17, K2), or by its kind and topic ("ASD seminar", "dementia journal club"): the exact session first */
  function sess50(q) {
    var X = window.DWW_DATA; if (!X || !X.seminars) return [];
    var LISTS = { s: X.seminars || [], j: X.journals || [], c: X.cases || [], k: X.skills || [] };
    var ent = function (s) { return [String(s.id).toUpperCase() + ' \u00b7 ' + s.t, (FA ? 'teaching.html#teach:' : 'academics.html#') + s.id, 'Session', '']; };
    var m = /^\s*([sjck])\s?-?\s?(\d{1,3})\s*$/i.exec(q);
    if (m) { var id = (m[1] + m[2]).toLowerCase(); return (LISTS[m[1].toLowerCase()] || []).filter(function (x) { return String(x.id).toLowerCase() === id; }).slice(0, 1).map(ent); }
    var kind = /\bjournal club\b|\bjc\b|\bpaper\b/i.test(q) ? 'j' : /\bcase (conference|presentation)\b/i.test(q) ? 'c' : /\bskills? session\b/i.test(q) ? 'k' : /\bseminars?\b/i.test(q) ? 's' : /\b(teaching|facilitator) guide\b|\bkit\b/i.test(q) ? 'sjck' : '';
    if (!kind) return [];
    var words = q.toLowerCase().replace(/\basd\b/g, 'autism').replace(/journal club|case conference|case presentation|skills? session|seminars?|teaching guide|facilitator guide|\bjc\b|\bpaper\b|\bkit\b/g, ' ').split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 3 && !/^\d+$/.test(w) && !/^(the|for|and|our|any|with|from|about|min|mins|minutes?|hours?|today|tomorrow|next|week|month|plan|need|make|give|how|what)$/.test(w); });
    if (!words.length || q.trim().split(/\s+/).length > 6) return [];
    /* a word of the topic must begin a word of the title (three letters only as a whole word, such as ECT) */
    var hasw = function (t, w) { var k = w.length > 6 ? w.slice(0, w.length - 2) : w; return w.length >= 4 ? (' ' + t).indexOf(' ' + k) >= 0 : (' ' + t + ' ').indexOf(' ' + w + ' ') >= 0; };
    var out = [];
    kind.split('').forEach(function (kk) { LISTS[kk].forEach(function (x) { var t = String(x.t || '').toLowerCase() + (kk === 'j' && X.papers && X.papers[x.id] ? ' ' + String(X.papers[x.id].c || X.papers[x.id].t || X.papers[x.id]).toLowerCase() : ''); t = t.replace(/[^a-z0-9]+/g, ' '); if (words.every(function (w) { return hasw(t, w); })) out.push(x); }); });
    return out.slice(0, 3).map(ent);
  }
  /* Faculty: each of the 96 fictional scenarios can be found by its title or by the situation in a teacher's own words, and opens on that scenario.
     The list is written into this file when the edition is built, from the scenario data itself. */
  var SCEN50 = [["resident1","The third poor presentation","lab.html#residents:resident1","first year resident four months residency presented case poorly third time history disorganised differential diagnosis incomplete discussions barely speaks minutes session"],["resident2","The resident who challenges every point","lab.html#residents:resident2","second year resident widely read every teaching session questions statements sometimes citing papers some challenges sharp useful others derail junior residents stopped speaking"],["resident3","The senior resident who is harsh with juniors","lab.html#residents:resident3","third year resident clinically strong first residents separately tell senior shouts night duty mocks questions handover excellent well liked consultants"],["resident4","Defensive after feedback","lab.html#residents:resident4","second year resident observed encounter check family already understood replies once difficult consultant never asked being unfair"],["resident5","Research deadlines keep slipping","lab.html#residents:resident5","second year resident missed three agreed thesis deadlines each time reason clinical work ethics submission late"],["resident6","Brilliant on paper, distant with patients","lab.html#residents:resident6","third year resident tops every internal examination nurses report curt patients families observed encounter interrupts mother three times gives technically correct explanation clearly does follow"],["resident7","Confidence lost after criticism","lab.html#residents:resident7","first year resident consultant criticised sharply ward round front patients hesitates make decision calls every small question night"],["resident8","Uncomfortable asking about sexuality","lab.html#residents:resident8","second year resident reviewing notes notice never records sexual history asks side effects even patients medicines commonly cause"],["resident9","A judgement that worries you","lab.html#residents:resident9","second year resident night duty handover find overnight sent home patient taken overdose evening without full assessment because family insisted safe decision worries"],["resident10","The resident who disagrees with your plan","lab.html#residents:resident10","third year resident ward round says politely plan increase antipsychotic dose supported recent guideline suggests alternative patient nurses listening"],["resident11","A report of discrimination","lab.html#residents:resident11","first year resident tells confidence teacher repeatedly makes remarks community gives fewer chances present others"],["resident12","Two residents in conflict","lab.html#residents:resident12","second year residents sharing ward longer speak each other handover between become words paper patient medication change nearly missed"],["resident13","A request to learn elsewhere","lab.html#residents:resident13","second year resident asks spend four weeks another centre gain experience child psychiatry department does offer"],["resident14","Handling everything alone at night","lab.html#residents:resident14","first year resident months called consultant three weeks nights including patient restrained asked says manageable"],["dilemma1","Brilliant but disruptive","lab.html#dilemmas:dilemma1","resident academically outstanding repeatedly dismisses views nurses psychologists team meetings stopped contributing present"],["dilemma2","Hard-working, still struggling","lab.html#dilemmas:dilemma2","resident works longer hours anyone liked patients cannot construct clinical formulation eighteen months"],["dilemma3","Popular but unreliable","lab.html#dilemmas:dilemma3","senior resident liked everyone gives inconsistent supervision juniors sometimes thorough absent called"],["dilemma4","Caught between two consultants","lab.html#dilemmas:dilemma4","consultants gave resident opposite instructions same patient followed criticised other ward round"],["dilemma5","A colleague who keeps cancelling","lab.html#dilemmas:dilemma5","colleague repeatedly cancels teaching commitments covering residents noticed"],["dilemma6","Feedback that your teaching intimidates","lab.html#dilemmas:dilemma6","residents anonymous feedback says teaching style intimidating fear being questioned"],["dilemma7","Sign here, please","lab.html#dilemmas:dilemma7","logbook deadline resident asks sign several procedures presentations posting supervise saying previous consultant left"],["dilemma8","The service always wins","lab.html#dilemmas:dilemma8","three months academic sessions cancelled whenever busy days residents stopped preparing"],["mentor1","\"I am not sure psychiatry was the right choice.\"","mentoring.html#scenarios:mentor1","first year resident says quietly meeting hard week ward"],["mentor2","\"Everyone else seems to be doing better than me.\"","mentoring.html#scenarios:mentor2","second year resident compares themselves unfavourably batchmates"],["mentor3","\"I am afraid to ask questions.\"","mentoring.html#scenarios:mentor3","first year resident says stay silent sessions because teacher once laughed question"],["mentor4","\"I do not get along with my thesis guide.\"","mentoring.html#scenarios:mentor4","second year resident says meetings thesis guide arguments work stalled"],["mentor5","\"I want a career different from what the department expects.\"","mentoring.html#scenarios:mentor5","resident expected join department faculty wants community psychiatry rural district"],["mentor6","\"I have learned very little in this posting.\"","mentoring.html#scenarios:mentor6","resident says posting service teaching"],["mentor7","\"I am struggling to balance family and residency.\"","mentoring.html#scenarios:mentor7","resident young child says exhausted falling behind"],["mentor8","\"I failed my examination.\"","mentoring.html#scenarios:mentor8","resident learned failed final examination"],["mentor9","\"I am interested in a subspecialty we do not have.\"","mentoring.html#scenarios:mentor9","resident interested addiction psychiatry department cannot offer"],["thesis1","Recruitment far below plan","research.html#trouble:thesis1","months data collection resident recruited planned participants"],["thesis2","The sample size is impractical","research.html#trouble:thesis2","protocol stage calculated sample size department sees eligible patients month"],["thesis3","Ethics approval is delayed","research.html#trouble:thesis3","ethics committee months resident time running"],["thesis4","The instrument is not available","research.html#trouble:thesis4","protocol uses rating scale turns need paid licence validated version local language"],["thesis5","Two raters disagree","research.html#trouble:thesis5","pilot raters scoring same interviews agree poorly"],["thesis6","Much of the data is missing","research.html#trouble:thesis6","quarter participants missing follow data"],["thesis7","Unexpected findings","research.html#trouble:thesis7","results show opposite resident guide expected"],["thesis8","Guide and resident disagree on interpretation","research.html#trouble:thesis8","resident thinks results support conclusion guide"],["thesis9","The resident wants to change the question","research.html#trouble:thesis9","halfway through resident wants change research question something interesting"],["thesis10","A co-author asks for an unjustified change","research.html#trouble:thesis10","senior author asks colleague work suggests dropping analysis reach significance"],["calls1","Two in the morning: an agitated patient","supervision.html#calls:calls1","first year resident night duty calls consultant call admitted yesterday shouting threatening staff nurses want restrain"],["calls2","The third call tonight","supervision.html#calls:calls2","first year resident weeks night duty third call since midnight whether patient second dose sleeping tablet already prescribed needed"],["calls3","A family wants to leave at night","supervision.html#calls:calls3","second year resident calls family young woman admitted today wants take home said does want live getting angry"],["calls4","The resident sounds shaken","supervision.html#calls:calls4","second year resident difficult event ward calls patient died suddenly medical team voice shaking"],["dilemma9","The summary a chatbot wrote","lab.html#dilemmas:dilemma9","resident case summary tomorrow presentation fluent well organised three references does exist admits chatbot drafted"],["dilemma10","Only questions, please","lab.html#dilemmas:dilemma10","three months examination final year residents every session past questions model answers nothing else"],["dilemma11","I want to leave psychiatry","lab.html#dilemmas:dilemma11","second year resident doing well tells ward round thinking leaving psychiatry asks tell anyone"],["dilemma12","The complaint about a resident","lab.html#dilemmas:dilemma12","patient family complains writing resident rude says shouting clinic running three hours late"],["dilemma13","The resident who never calls","lab.html#dilemmas:dilemma13","first year resident night duty called consultant once months last patient fever clozapine discussed until morning"],["dilemma14","The resident who knows more","lab.html#dilemmas:dilemma14","journal club senior resident corrects politely correctly results recent trial junior residents watching"],["colleague1","The colleague who laughs","commons.html#scenarios:colleague1","colleague seniority share thursday case conference three first year residents told separately dread presenting thursdays because laughs someone gets answer wrong last week happen resident went quiet rest session well liked good clinician"],["colleague2","Supervision that keeps not happening","commons.html#scenarios:colleague2","colleague supervises residents unit missed last three weekly supervision sessions started bringing questions covering district hospital days week thesis students submit"],["colleague3","Opposite instructions","commons.html#scenarios:colleague3","colleague share ward second year resident comes upset morning round told stop patient antidepressant afternoon continue family asked right"],["colleague4","The new colleague who is overwhelmed","commons.html#scenarios:colleague4","assistant professor joined months buddy first colleague given three thesis students full mbbs lectures place night call roster coffee machine says half laughing slept properly weeks wonders whether made mistake taking"],["colleague5","Two ratings, one resident","commons.html#scenarios:colleague5","colleague observed same resident watched third year assess patient mania quarterly review rated well above expectations borderline tomorrow"],["colleague6","Credit for your idea","commons.html#scenarios:colleague6","introduced running mock examinations last year designed osce circuit fictional cases senior colleague presented state conference department innovation without mentioning residents juniors know work"],["colleague7","A colleague who may be impaired","commons.html#scenarios:colleague7","consultant colleague during busy notice smells alcohol slurring slightly written prescription resident working looks uncomfortable"],["colleague8","The only one, and running on empty","commons.html#scenarios:colleague8","psychiatry teacher medical college ward residents teaching mbbs committees thesis protocols psychologist started dread mondays friend another asks things"],["fellow1","More up to date than you","fellows.html#scenarios:fellow1","resident second year case discussion points politely correctly guideline quoted revised recommendation longer current several residents present"],["fellow2","A pair of hands","fellows.html#scenarios:fellow2","year post doctoral fellow five months tells spends every writing discharge summaries seeing follow else wants once observed research started teaching gets asks careful complaining"],["fellow3","The fellow overruled the resident","fellows.html#scenarios:fellow3","resident supervising night call overruled plan agitated patient changed medicines without explaining next morning tells felt humiliated instead"],["fellow4","A consultant before","fellows.html#scenarios:fellow4","fellow practised independently years worked consultant starting fellowship first week made decisions without discussing both list agreed discuss reasonable raise says doing"],["fellow5","Struggling, but senior","fellows.html#scenarios:fellow5","third year resident missed clinics without notice month notes become brief snaps residents excellent first supervises night"],["fellow6","Research that will not finish","fellows.html#scenarios:fellow6","year fellow months project prospective study follow recruited third target left anxious leave nothing show"],["fellow7","Leaving to start a service","fellows.html#scenarios:fellow7","fellow finishes three months first child adolescent psychiatrist home district excited frightened psychologist link paediatric ward head department says separate clinic"],["fellow8","Disagreeing in front of a family","fellows.html#scenarios:fellow8","fellow supervise family meeting explains diagnosis plan halfway through find disagree part parents look sensing"],["edres1","Surveying your own residents","edresearch.html#ethics:edres1","teach residents want survey know whether find seminar format useful plan hand questionnaire collect yourself publish results"],["edres2","The reflective essays","edresearch.html#ethics:edres2","review residents portfolios reflective writing thoughtful revealing think qualitative analysis interest journal teacher already read"],["edres3","It worked!","edresearch.html#ethics:edres3","study introduced case based seminars batch marks year test higher start colleague says proves work submit"],["edres4","A request for authorship","edresearch.html#ethics:edres4","senior colleague residents work education survey supervised took part asks added author because study place unit"],["edres5","Using the marks","edresearch.html#ethics:edres5","hold department assessment records want compare residents internal examination marks teaching programme using already holds named"],["edres6","The journal asks about AI","edresearch.html#ethics:edres6","submitting first education paper journal submission form asks whether used tools chatbot improve english paragraphs suggest title author says tick because minor"],["examiner1","A co-examiner who humiliates","exams.html#examiner:examiner1","senior examiner university practical examination much sarcastic candidates morning fourth candidate already nervous starts laughs answer mental state"],["examiner2","The patient who wants to stop","exams.html#examiner:examiner2","examining long case twenty minutes patient young recovering psychotic episode becomes visibly distressed says does want talk candidate anxious time keeps asking questions"],["examiner3","A candidate you know","exams.html#examiner:examiner3","external examiner morning examination realise candidate daughter close friend nobody else knows"],["examiner4","Borderline at the end of the day","exams.html#examiner:examiner4","examiner last candidate long case neither clearly good poor wants finish says give pass mark tired"],["examiner5","Two patients cancel","exams.html#examiner:examiner5","junior teacher organising practical examination long case patients phone cannot come reserve available chair asks whether patient admitted last night acutely unwell used instead"],["examiner6","A word in the corridor","exams.html#examiner:examiner6","senior colleague results entered tells candidate poorly part examination already offered post department unfortunate failed"],["coguide1","Two supervisors, two answers","research.html#coguide:coguide1","guide senior colleague meeting resident suggest adding second rating scale says firmly later asks privately instruction follow"],["coguide2","Sign here","research.html#coguide:coguide2","named guide thesis submission resident brings completion certificate signature seen results chapter twice years"],["chair1","The senior who takes over","teaching.html#chair:chair1","chairing seminar senior colleague audience minutes second year resident starts correcting presenter length soon giving lecture stopped presenting juniors taking notes"],["chair2","A case conference that turns to blame","teaching.html#chair:chair2","chairing case conference patient died suicide discharge discussion turns done first year resident last sits silent looks close tears someone says never happened"],["after1","The call at seven","safe.html#after:after1","consultant patient unit discharged last week died suicide first year resident clerked wrote discharge summary duty today does know morning meeting starts forty minutes"],["after2","He says he is fine","safe.html#after:after2","coordinator second year resident patient died suicide four days consultant spoke same told fine wanted fuss worked every shift since today colleague mentions come teaching week"],["after3","The family asks for the doctor","safe.html#after:after3","consultant family patient died asks meet doctor last first year resident medical superintendent office whether afternoon"],["cc1","The speaker who will not stop","academy.html#session:cc1","chairing symposium three talks fifteen minutes each first speaker talking nineteen slides left other speakers looking"],["cc2","A question that is a speech","academy.html#session:cc2","chairing discussion talk senior member audience microphone minutes describing work four people waiting behind"],["cc3","Two panellists who will not agree","academy.html#session:cc3","moderating panel four panellists disagree treatment exchange become sharp last remark other person evidence stopped speaking"],["cc4","A claim with nothing behind it","academy.html#session:cc4","chairing session attended many residents speaker says nutritional supplement cures depression patients study shown writing down"],["cc5","A face on the slide","academy.html#session:cc5","chairing session residents case presentations slide shows patient face clearly recognisable next scan name hospital number"],["cc6","The empty chair","academy.html#session:cc6","chairing symposium three talks second speaker come sent word fifteen unplanned minutes"],["cc7","A silent hall","academy.html#session:cc7","chairing last talk ended questions nobody moves speakers look floor"],["cc8","A remark at patients' expense","academy.html#session:cc8","chairing session many residents hall speaker gets laugh remark patients dread diagnosis personality disorder"],["cc9","Your own student in the award session","academy.html#session:cc9","chairing award paper session chairs asked score third presenter resident whose thesis guide other judge leans says know work best shall give"],["cc10","The projector dies","academy.html#session:cc10","chairing talk five minutes screen goes dark technician says take"]];
  var STOP50 = ' the a an and or of to in on at by for with from that this is are was were be been has have had will would should could can may not no his her their your you she he they them it its as but who what when which after before about into than then there my me our i one also just more most very again still only do does did given being gets got get '; 
  var scExact50 = false, scStrong50 = false, scVery50 = false, WEAK50 = ' patient patients resident residents want wants wanted case cases doctor doctors teacher teachers senior seniors ';   /* words too common in titles to tell one scenario from another */
  function scen50(q) {
    scExact50 = false; scStrong50 = false; scVery50 = false; if (!SCEN50.length) return [];
    var norm = function (t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }, nq = norm(q);
    var exact = nq.length > 5 ? SCEN50.filter(function (x) { return norm(x[1]) === nq; }) : [];
    scExact50 = exact.length > 0;
    if (exact.length) return exact.slice(0, 3).map(function (x) { return [x[1], x[2], 'Scenario to practise', '']; });
    var words = q.toLowerCase().split(/[^a-z]+/).filter(function (w) { return w.length >= 3 && STOP50.indexOf(' ' + w + ' ') < 0; });
    if (words.length < 2) return [];
    var st = function (w) { return w.length > 6 ? w.slice(0, w.length - 2) : w.length > 4 ? w.replace(/(es|s|ed)$/, '') : w; };
    var hits = [];
    SCEN50.forEach(function (x) {
      /* a word of the query must be a word of the scenario, or begin one: "late" is not found inside "escalate" or "related" */
      if (!x.tw50) { x.tw50 = x[1].toLowerCase().split(/[^a-z]+/).filter(Boolean); x.aw50 = x.tw50.concat(String(x[3]).toLowerCase().split(/[^a-z]+/).filter(Boolean)); }
      var has = function (list, w) { var k = st(w); return list.some(function (t) { return t === w || t === w + 's' || (k.length >= 4 && w.length >= 5 && t.indexOf(k) === 0); }); };
      var th = 0, ah = 0; words.forEach(function (w) { if (has(x.tw50, w) && WEAK50.indexOf(' ' + w + ' ') < 0) th++; if (has(x.aw50, w)) ah++; });
      if (th >= 2 || (ah >= 2 && ah / words.length >= 0.6 && (th >= 1 || ah >= 3))) hits.push([th * 3 + ah, x, th >= 2 || ah >= 3, th >= 1 && ah >= 3]);
    });
    hits.sort(function (a, b) { return b[0] - a[0]; });
    scStrong50 = !!hits.length && hits[0][2];   /* two words of its title, or three words of the situation: anything less does not go ahead of an ordinary result */
    scVery50 = !!hits.length && hits[0][3];     /* a word of its title and three words of the situation: only this goes ahead of an answer pinned to the words */
    return hits.slice(0, 3).map(function (h) { return [h[1][1], h[1][2], 'Scenario to practise', '']; });
  }
  if (typeof D.withLead45 === 'function') {
    var lead2 = D.withLead45;
    D.withLead45 = function (q, r) {
      var orig = r || []; r = lead2(q, r) || []; q = String(q || '');
      if (D.searchEvent44 && D.searchEvent44(q)) return r;
      var front = sess50(q);
      /* a line of "Help me choose", typed as the panel words it, leads with what the panel suggests for it. Where an answer is already pinned to those words
         the pinned answer stays first and the panel's suggestions follow it. */
      try {
        if (D.finder50) {
          var nf = function (t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }, nqf = nf(q), fin = [];
          if (nqf.split(' ').length >= 2) D.finder50().forEach(function (f) { if (!fin.length && nf(f[0]) === nqf) fin = f[1].map(function (x, i) { return [x[0], x[1], i ? 'Then' : 'Start here', '']; }); });
          if (fin.length) {
            var pq = D.searchPins ? (D.searchPins(q) || []) : [];
            if (!pq.length) front = fin.concat(front);
            else {
              var pa = {}, fa50 = {}, np = 0; pq.forEach(function (e) { pa[e[1]] = 1; }); fin.forEach(function (e) { fa50[e[1]] = 1; });
              while (np < r.length && pa[r[np][1]]) np++;
              r = r.slice(0, np).concat(fin.filter(function (e) { return !pa[e[1]]; }).map(function (e) { return [e[0], e[1], 'Then', '']; }), r.slice(np).filter(function (e) { return !fa50[e[1]]; }));
            }
          }
        }
      } catch (e) {}
      LEAD50.forEach(function (L) { if (L[0].test(q) && !(L[2] && L[2].test(q))) L[1].forEach(function (x) { front.push([x[0], x[1], 'Tool', '']); }); });
      SCRIPT50.forEach(function (S) { if (S[0].some(function (w) { return q.indexOf(w) >= 0; })) S[1].forEach(function (x) { front.push([x[0], x[1], 'Tool', '']); }); });
      var sc = scen50(q);
      if (!front.length && !sc.length) return r;
      var seen = {}, out = []; front.forEach(function (e) { if (!seen[e[1]]) { seen[e[1]] = 1; out.push(e); } });
      var rest = r.filter(function (e) { return !seen[e[1]]; });
      var norm = function (t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }, nq = norm(q);
      var ex = r.filter(function (e) { return norm(e[0]) === nq; })[0];
      if (ex && nq.split(' ').length >= 3) { out = [ex].concat(out.filter(function (e) { return e[1] !== ex[1]; })); seen[ex[1]] = 1; rest = rest.filter(function (e) { return e[1] !== ex[1]; }); }
      if (!sc.length) return out.concat(rest).slice(0, 14);
      var had = {}; orig.forEach(function (e) { had[e[1]] = 1; });
      var older = 0; while (older < rest.length && !had[rest[older][1]]) older++;                 /* what an earlier version leads with for these words */
      var top = rest[older], named = !!top && norm(top[0]) === nq;                                 /* a tool whose name is exactly what was typed */
      var words = nq.split(' ').filter(function (w) { return w.length >= 3 && STOP50.indexOf(' ' + w + ' ') < 0; });
      var answered = !!top && words.length > 0 && (words.every(function (w) { return norm(top[0]).indexOf(w.length > 6 ? w.slice(0, w.length - 2) : w) >= 0; }) || (nq.split(' ').length >= 3 && (' ' + norm(top[0] + ' ' + (top[3] || '')) + ' ').indexOf(' ' + nq + ' ') >= 0));   /* the first result's name has every word, or its own search words hold the whole phrase */
      var pinned = 0; try { var P = D.searchPins ? D.searchPins(q) : []; var ph = {}; (P || []).forEach(function (e) { ph[e[1]] = 1; }); while (older + pinned < rest.length && ph[rest[older + pinned][1]]) pinned++; } catch (e) { pinned = 0; }   /* an answer an earlier version pinned to these words stays ahead */
      if (!scVery50 && !scExact50) older += pinned;
      var first = scExact50 ? !named : (!named && !answered && ((scStrong50 && nq.split(' ').length >= 4) || rest.length === older));
      var keep = first ? older : Math.max(older + (named ? 1 : 0), Math.min(rest.length, 3));
      return out.concat(rest.slice(0, keep), sc, rest.slice(keep)).filter(function (e, i, a) { return a.findIndex(function (z) { return z[1] === e[1]; }) === i; }).slice(0, 14);
    };
  }





  /* ---------- Back closes a navigation panel before it leaves the page ----------
     Only the five panels that are for finding a way (search, the floor plan, the sections of a room, the shelf, the help finder). A dialog that asks
     a question is left as it was. The panel gets one entry in the tab's history under the same address; Back removes it and the panel closes.
     Closing the panel any other way takes that entry away again, so nothing is left behind. No word that was typed goes into the address. */
  (function () {
    if (!D.modal || !D.closeModal || !window.history || !history.pushState) return;
    var NAV = { 'Search the toolkit': 1, 'Floor plan': 1, 'Sections in this room': 1, 'My shelf': 1, 'What do you need help with?': 1 };
    var modal0 = D.modal, close0 = D.closeModal, cur = 0, timer = 0, going = '';
    var el = function () { return document.querySelector('.modal.open'); };
    var mine = function () { try { return !!(cur && history.state && history.state.dwwPanel === cur); } catch (e) { return false; } };
    var from52 = null;   /* 0.52: the button that opened the panel; taking the panel's entry away can take the keyboard with it, so it is given back */
    function home52() { var a = document.activeElement; if (from52 && !el() && (!a || a === document.body) && from52.isConnected && from52.getClientRects().length) { try { from52.focus({ preventScroll: true }); } catch (e) {} } }
    function leave() { if (timer) { clearTimeout(timer); timer = 0; } if (mine()) { cur = 0; try { history.back(); } catch (e) {} setTimeout(home52, 60); setTimeout(home52, 260); } else cur = 0; }
    D.modal = function (title) {
      var was = !!el(); if (!was) from52 = document.activeElement; var r = modal0.apply(this, arguments);
      if (NAV[title]) {
        if (timer) { clearTimeout(timer); timer = 0; }
        if (!mine()) { cur = Date.now(); try { history.pushState({ dwwPanel: cur }, ''); } catch (e) { cur = 0; } }
      } else if (cur && was) { timer = setTimeout(leave, 0); }
      return r;
    };
    D.closeModal = function () {
      var r = close0.apply(this, arguments);
      if (cur && !timer) timer = setTimeout(function () { timer = 0; if (!el()) leave(); }, 40);
      return r;
    };
    /* the Close button, the backdrop and Escape are wired to the first closeModal inside the core script, so watch the panel itself */
    if (window.MutationObserver) new MutationObserver(function () { if (cur && !el() && !timer && !going) timer = setTimeout(function () { timer = 0; if (!el()) leave(); }, 40); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
    window.addEventListener('popstate', function () {
      if (going) { var h = going; going = ''; cur = 0; location.href = h; if (h.split('#')[0] === location.href.split('#')[0] && h.indexOf('#') < 0) location.reload(); return; }
      if (cur && el() && !mine()) { cur = 0; if (timer) { clearTimeout(timer); timer = 0; } close0(); }
    });
    /* a link chosen inside the panel: the panel's entry is removed first, then the link is followed, so Back from the new place returns here in one step */
    document.addEventListener('click', function (e) {
      if (!cur || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var m = el(), a = e.target.closest && e.target.closest('a[href]'); if (!m || !a || !m.contains(a)) return;
      if (a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin) return;
      if (!mine()) return;
      e.preventDefault(); e.stopImmediatePropagation();
      going = a.href; if (timer) { clearTimeout(timer); timer = 0; }
      close0();
      try { history.back(); } catch (x) { var h = going; going = ''; cur = 0; location.href = h; }
      setTimeout(function () { if (going) { var h = going; going = ''; cur = 0; location.href = h; } }, 500);
    }, true);
  })();

  /* ---------- on a phone, a link to one section shows that section, not the page banner above it ----------
     A section may mark the part that is for doing now (data-land50): a link to that section, opened on a phone, lands on the mark. */
  function land50() {
    if (window.innerWidth > 760) return;
    var id = (location.hash || '').slice(1).split(':')[0]; if (!id) return;
    setTimeout(function () {
      var sec = document.getElementById(id); if (!sec || sec.hidden) return;
      /* an address that names a part of the section (practice.html#calls:refer) is taken there by the page itself: the mark is for a link to the section alone */
      var mark = (location.hash || '').indexOf(':') >= 0 ? null : (sec.hasAttribute('data-land50') ? sec : sec.querySelector('[data-land50]'));
      var top = document.querySelector('header.top'), off = (top ? top.getBoundingClientRect().height : 0) + 10;
      var el = mark || sec, r = el.getBoundingClientRect();
      if (mark ? (r.top >= 0 && r.top <= off + 24) : (window.scrollY > 40 || r.top < window.innerHeight * 0.45)) return;
      window.scrollTo({ top: Math.max(0, r.top + window.scrollY - off), behavior: 'auto' });
    }, 450);
  }
  if (document.readyState === 'complete') land50(); else window.addEventListener('load', land50);
  /* a link followed inside the same page to a marked part that is not a whole tab (the opening words for a call) lands on it too; a tap on a tab does not move the page */
  window.addEventListener('hashchange', function () { var id = (location.hash || '').slice(1).split(':')[0], el = id && document.getElementById(id); if (el && el.tagName !== 'SECTION' && el.querySelector('[data-land50]')) land50(); });

  /* ---------- three kinds of address that opened the right page and not the thing asked for (found by opening all 1,284 addresses of an outside map) ----------
     1. A heading inside a section ("#j-..."): its name is only given while its section is showing, so a link from outside found nothing. The heading is found by the same naming rule and its section opened.
     2. On a phone, a case conference opened far below a long list, and a posting guide below the list of postings: the page now moves to what was opened. */
  var hash0 = location.hash || '';
  function jump50(again) {
    var raw = (location.hash || '').slice(1); if (!/^j-[a-z0-9-]+$/.test(raw) || document.getElementById(raw)) return;
    var base = raw.replace(/-\d+$/, ''), found = null;
    [].some.call(document.querySelectorAll('main section[id] h2, main section[id] h3'), function (h) {
      if (h.id) return false;
      var sl = 'j-' + (h.textContent || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
      if (sl === raw || sl === base) { found = h; return true; } return false;
    });
    if (!found) { if (!again) setTimeout(function () { jump50(1); }, 700); return; }
    found.id = raw;
    try { window.dispatchEvent(new HashChangeEvent('hashchange')); } catch (e) {}
    setTimeout(function () { try { var r = found.getBoundingClientRect(); if (r.height && (r.top < 60 || r.top > window.innerHeight * 0.5)) window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 110), behavior: 'auto' }); } catch (e) {} }, 550);
  }
  function opened50() {
    if (window.innerWidth > 760) return;
    var page = (location.pathname.split('/').pop() || 'index.html'), sel = '';
    if (page === 'academics.html' && /^#[sjck]\d+/.test(hash0)) sel = '.panel.kit';
    else if (page === 'postings.html' && /^#[a-z]+$/.test(hash0) && !document.getElementById(hash0.slice(1)) && document.querySelector('#pgChips [data-k="' + hash0.slice(1) + '"]')) sel = '#pgOut';
    else if (page === 'teaching.html' && /^#teach:[sjck]\d+/.test(hash0)) sel = '#tgSheet';
    if (!sel) return;
    setTimeout(function () {
      var el = [].filter.call(document.querySelectorAll(sel), function (e) { return e.getBoundingClientRect().height > 0; })[0]; if (!el) return;
      var r = el.getBoundingClientRect(), top = document.querySelector('header.top'), off = (top ? top.getBoundingClientRect().height : 0) + 10;
      if (r.top >= 0 && r.top < window.innerHeight * 0.45) return;
      window.scrollTo({ top: Math.max(0, r.top + window.scrollY - off), behavior: 'auto' });
    }, 900);
  }
  /* 3. A long page without tabs (About) draws parts of itself after it opens, so a link to a place far down it landed thousands of pixels short. The page is moved to the place once it has settled. */
  function anchor50() {
    var id = hash0.slice(1); if (!id || location.search || document.getElementById('tabs') || !/^[A-Za-z][\w-]*$/.test(id)) return;   /* an address that carries its own instruction (?ref=12, or a part after a colon) is left to the page */
    setTimeout(function () {
      var el = document.getElementById(id); if (!el || (location.hash || '') !== hash0) return;
      for (var d = el.closest ? el.closest('details') : null; d; d = d.parentElement ? d.parentElement.closest('details') : null) d.open = true;
      var r = el.getBoundingClientRect(); if (!r.height && !r.width) return;
      var top = document.querySelector('header.top'), off = (top ? top.getBoundingClientRect().height : 0) + 10;
      if (r.top >= off - 20 && r.top < window.innerHeight * 0.4) return;
      window.scrollTo({ top: Math.max(0, r.top + window.scrollY - off), behavior: 'auto' });
    }, 1000);
  }
  var arrive50 = function () { jump50(); opened50(); anchor50(); };
  if (document.readyState === 'complete') arrive50(); else window.addEventListener('load', arrive50);
  window.addEventListener('hashchange', function () { if (/^#j-/.test(location.hash || '') && !document.getElementById(location.hash.slice(1))) jump50(); });

  /* ---------- a filter that found nothing offers the whole-toolkit search as a button, with the words carried over in this tab only ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-all50]'); if (!b || !D.openSearch) return;
    var from = document.getElementById(b.getAttribute('data-all50')), v = from ? from.value : '';
    D.openSearch();
    setTimeout(function () { var q = $('sq'); if (!q) return; q.value = v; q.dispatchEvent(new Event('input', { bubbles: true })); try { q.focus(); } catch (x) {} }, 30);
  });

  /* one line to urgent help, above the results, before anything is typed and whatever is typed */
  function nowLine() {
    var d = typeof help1 === 'function' ? help1('patient collapsed') : null, l = d && d.links && d.links[0];
    if (!l) return null;
    var p = document.createElement('p'); p.className = 'small srnow50';
    p.innerHTML = '<b>Is someone in danger now?</b> A search cannot tell. Use your hospital\u2019s emergency route first. <a href="' + esc(l[0]) + '">' + esc(l[1]) + '</a>';
    if (FA) p.innerHTML += ' <span class="me52"><b>For yourself:</b> <a href="commons.html#wellbeing">help for you, the teacher</a></span>';   /* 0.44: the person typing may be the one who needs help */
    return p;
  }
  function nowTop() {
    var q = $('sq'), res = $('sres'); if (!q || !res || res.parentNode.querySelector('.srnow50')) return;
    var p = nowLine(); if (!p) return;
    var f = q.closest('.field') || q; f.parentNode.insertBefore(p, f.nextSibling);
  }
  if (typeof D.openSearch === 'function') { var open0 = D.openSearch; D.openSearch = function () { var r = open0.apply(this, arguments); try { nowTop(); setTimeout(nowTop, 60); } catch (e) {} return r; }; }
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'sq') nowTop(); }, true);
  document.addEventListener('focusin', function (e) { if (e.target && e.target.id === 'sq') nowTop(); }, true);
  /* words read as something happening now show the note and no list, as the words of 0.44 do ("Nothing found" under a note to a person reads as a dead end) */
  function only50() {
    var q = $('sq'), r = $('sres'); if (!q || !r) return;
    if (!D.searchEvent44(q.value.trim()) || r.innerHTML.indexOf('s44') >= 0) return;
    r.innerHTML = '<li class="muted s44">For these words the search shows only the note above. Start there.</li>';
  }
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || t.id !== 'sq') return;
    var r = $('sres'); if (!r) return;
    if (!r._w50 && window.MutationObserver) { r._w50 = 1; new MutationObserver(only50).observe(r, { childList: true }); }
    setTimeout(only50, 0);
  });
  /* the search boxes inside pages: the same line under each, once */
  function nowLocal() {
    ['deskQ', 'jq', 'scQ', 'tlQ', 'tlTop', 'taskQ'].forEach(function (id) {
      var el = $(id); if (!el || el.getAttribute('data-now50')) return;
      var p = nowLine(); if (!p) return; el.setAttribute('data-now50', '1'); p.className += ' loc50';
      var fm = el.closest('form');   /* inside a form the line is its last child, so it moves with the form when a page rearranges itself */
      if (fm) { fm.appendChild(p); return; }
      var f = el.closest('.field') || el; f.parentNode.insertBefore(p, f.nextSibling);
    });
    var a = document.querySelector('main #q[type=search]'); if (a && !a.getAttribute('data-now50')) { var p2 = nowLine(); if (p2) { a.setAttribute('data-now50', '1'); p2.className += ' loc50'; var f2 = a.closest('.field') || a; f2.parentNode.insertBefore(p2, f2.nextSibling); } }
  }
  try { nowLocal(); setTimeout(nowLocal, 700); setTimeout(nowLocal, 2200); window.addEventListener('hashchange', function () { setTimeout(nowLocal, 300); }); } catch (e) {}

  /* either spelling of mini-CEX leads to the same tool (Faculty) */
  if (FA && typeof D.withLead45 === 'function') {
    var lead1 = D.withLead45;
    D.withLead45 = function (q, r) {
      r = lead1(q, r) || [];
      if (!/\bmini[\s-]?cex\b/i.test(String(q || ''))) return r;
      var u = 'tools.html#f:minicex', hit = null, rest = [];
      r.forEach(function (e) { if (e && e[1] === u && !hit) hit = e; else rest.push(e); });
      return [hit || ['Observed clinical encounter', u, 'Form', '']].concat(rest);
    };
  }

  /* ---------- 3. a saved place follows the template on the screen ---------- */
  try {
    var rs0 = history.replaceState;
    history.replaceState = function () { var r = rs0.apply(this, arguments); try { setTimeout(function () { window.dispatchEvent(new Event('dww:place')); }, 0); } catch (e) {} return r; };
  } catch (e) {}

  /* ---------- 4. psychotherapy log: one definition of what is counted ---------- */
  D.TPMAX = 300;   /* minutes in one entry: one entry is one session */
  D.tpWhy = function (x) {
    if (!x) return 'empty';
    var m = +x.min; if (!(m > 0)) return 'no minutes';
    if (m > D.TPMAX) return 'more than ' + D.TPMAX + ' minutes in one entry';
    if (x.d && D.iso && D.today && String(x.d) > D.iso(D.today())) return 'a date that has not come';
    return '';
  };
  D.tpValid = function (x) { return !D.tpWhy(x); };
  D.tpNamed = function (s) { return /[A-Za-z\u00C0-\u024F\u0900-\u0D7F]{2}/.test(String(s || '')); };   /* a supervisor is a name or initials, not a dash */
  D.tpCounts = function (x) { return D.tpValid(x) && (!x.act || x.act === 'Delivered therapy') && D.tpNamed(x.sup); };
})();
/* ---- TAIL50 end ---- */
/* ---- TAIL51 begin: the page says that its scripts arrived (PG 0.51, Faculty 0.43) ---- */
window.DWW_UP = 1;
/* ---- TAIL51 end ---- */
/* ---- INDEX52 begin: the teaching sheets in the search ---- */
(function () { var D = window.DWW; if (!D || !D.EXTRA_INDEX) return; [].push.apply(D.EXTRA_INDEX, [["Teaching sheets: one exchange, one comment, one second try", "sheets.html#all", "Sheet", "teaching sheets five minutes to teach short teaching exercise pairs role play aloud fictional exchange printable no slides"], ["Give one comment they can try", "sheets.html#f1", "Sheet", "give feedback observation what did you hear say what you heard comment on an exchange"], ["When there is too little to say", "sheets.html#f2", "Sheet", "didn't observe did not observe missed that part joined late partial observation i only saw the end"], ["Three lines to say aloud", "sheets.html#f3", "Sheet", "three lines to say aloud feedback strips cut out"], ["Debrief in five minutes", "sheets.html#d1", "Sheet", "debrief after the role play what did you notice five minute debrief"], ["When the debrief goes off course", "sheets.html#d2", "Sheet", "debrief real concern after rehearsal upset stop the exercise"], ["Build a two-person rehearsal", "sheets.html#r0", "Sheet", "role play rules in pairs how to run a pair exercise anyone may pass"], ["\"Better\" at school, sheet A for the learner", "sheets.html#r1a", "Sheet", "pair exercise learner sheet"], ["The person translating says \"fine\", sheet A for the learner", "sheets.html#r2a", "Sheet", "interpreter working with an interpreter role play language"], ["\"Just send the report\", sheet A for the learner", "sheets.html#r3a", "Sheet", "school caller school rings school asks for the report phone call from school"], ["Before anyone relies on a local route", "sheets.html#s0", "Sheet", "local route unverified check a service before sending a family"], ["A useful question for a school", "sheets.html#s1", "Sheet", "school asks for a report school caller identity"], ["A paediatric referral without a clear question", "sheets.html#s2", "Sheet", "ward paediatric referral who accepted the request"], ["Keep the speaker in the conversation", "sheets.html#s3", "Sheet", "interpreter teach back interpreter briefing language"], ["Will this referral actually reach anyone?", "sheets.html#s4", "Sheet", "deic district early intervention centre rbsk referral"], ["Explain what a helpline can offer", "sheets.html#s5", "Sheet", "tele manas helpline 14416 number national helpline"], ["\"They never came back\", stage 1 for the learner", "sheets.html#c1a", "Sheet", "did not return missed visits missed two visits dropped out did not come back why did they stop coming culture"], ["I have five minutes to teach", "sheets.html#t1", "Sheet", "i have five minutes to teach five minutes one question teach a junior intern handover refuses"], ["Teach in the corridor", "sheets.html#t2", "Sheet", "one minute preceptor microskills learner choice commitment five minutes to teach"], ["Let the junior finish teaching", "sheets.html#t3", "Sheet", "show one line model a sentence demonstrate"], ["Teach the question the child can change", "sheets.html#t4", "Sheet", "teach in the opd busy clinic between patients two minutes"], ["Take one question to supervision", "sheets.html#t5", "Sheet", "supervision cancelled cancelled again no supervisor available unanswered call senior not picking up supervision question"], ["When the observation is disputed", "sheets.html#g1", "Sheet", "facilitator guide feedback"], ["Debrief without making someone defend themselves", "sheets.html#g2", "Sheet", "facilitator guide debrief"], ["Run the same scene twice", "sheets.html#g3", "Sheet", "facilitator guide pairs role play"], ["The referral everyone thought was accepted", "sheets.html#g4", "Sheet", "facilitator guide handover services"], ["Change the explanation when the facts change", "sheets.html#g5", "Sheet", "facilitator guide interpreter culture two visits"], ["Teach without taking over", "sheets.html#g6", "Sheet", "facilitator guide five minutes to teach"], ["Talks to teach from: school refusal, anxiety, ADHD and autism, anorexia (CAP Edition)", "teaching.html#shelf", "Page", "talk talks lecture cme presentation slides ready made child psychiatry school refusal anxiety anorexia"]]); })();
/* a part that a teacher has read says so in its review line; its other lines then no longer say that nobody has. Nothing happens while no review is entered */
(function () {
  var D = window.DWW, C = D && D.CFG && D.CFG.credits; if (!C || !Object.keys(C).some(function (k) { return C[k] && C[k].r; })) return;
  function read52() {
    [].forEach.call(document.querySelectorAll('main section'), function (s) {
      var A = [].slice.call(s.querySelectorAll('.stamp')); if (!A.length || !A.every(function (x) { return x.querySelector('.rv'); })) return;
      [].forEach.call(s.querySelectorAll('.fict, .rvline'), function (p) {
        var w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null), n, hit = 0;
        while ((n = w.nextNode())) { var t = n.nodeValue.replace(/\s*(?:New\.\s*)?Not yet checked by a (?:second )?teacher\.?/g, ''); if (t !== n.nodeValue) { n.nodeValue = t; hit = 1; } }
        if (hit && !p.textContent.trim()) p.hidden = true;
      });
    });
  }
  function go() { setTimeout(read52, 250); setTimeout(read52, 1300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.addEventListener('hashchange', go);
})();
/* ---- INDEX52 end ---- */
