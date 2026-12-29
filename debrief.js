/* Department Without Walls, both editions (PG 0.34, Faculty 0.26): after the clinic, at the next clinic, and at the end of a posting.
   Each part starts only where its place exists on the page. Nothing is sent anywhere. A line is kept only on a device that keeps work,
   and every message says which kind of device this is. No part of this file gives a score, to a resident or to a teacher. */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var $ = function (id) { return document.getElementById(id); };
  var esc = D.esc || function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  var keeps = function () { try { return !!(D.device && D.device() === 'own'); } catch (e) { return false; } };
  var today = function () { return D.iso(D.today()); };
  var fmt = function (iso) { try { return D.fmt(D.parseD(iso)); } catch (e) { return iso; } };
  var stopId = function (what) { return !!(D.idStop && D.idStop(what)); };
  var uid = function () { return 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); };
  var GONE = 'This device is not keeping work, so the line will be gone when this tab closes. Say it aloud, or copy it.';

  /* ====================== 1. One debrief, fifteen settings ======================
     The question changes with the place; the three prompts and the follow-up are the same everywhere. */
  var SETS = [
    ['opd', 'OPD', 'an OPD', 'Which part of a routine consultation deserves more attention next time?'],
    ['ward', 'Ward round', 'a ward round', 'Which decision changed today, and what new information justified it?'],
    ['night', 'Night duty', 'a night on duty', 'At what point did the situation go beyond what I could safely manage alone?'],
    ['cl', 'Liaison referral', 'a liaison referral', 'Did I answer the question the referring team needed answered?'],
    ['emer', 'Emergency assessment', 'an emergency assessment', 'Which assumption could have led to an unsafe conclusion?'],
    ['psy', 'Psychotherapy session', 'a psychotherapy session', 'What did the person communicate that I moved away from too quickly?'],
    ['cap', 'Child and adolescent clinic', 'a child and adolescent clinic', 'Whose account dominated the assessment, and whose was missing?'],
    ['add', 'Addiction clinic', 'an addiction clinic', 'What did I assume about motivation that I had not established?'],
    ['comm', 'Community or district clinic', 'a community or district clinic', 'Which part of my plan was unrealistic in the person\'s circumstances?'],
    ['conf', 'Case conference', 'a case conference', 'Which other formulation did I take seriously only after the discussion?'],
    ['jc', 'Journal club', 'a journal club', 'What would have to be true before these results changed my practice?'],
    ['thesis', 'Thesis meeting', 'a thesis meeting', 'What was decided, on what evidence, and what is still unresolved?'],
    ['sem', 'Seminar', 'a seminar', 'What can the audience now explain or do?'],
    ['mock', 'Mock examination', 'a mock examination', 'Was my difficulty knowledge, recall, reasoning, expression or time?'],
    ['post', 'End of a posting', 'the end of a posting', 'What can I now do that I could not do when I began this posting?']
  ];
  var setOf = function (k) { for (var i = 0; i < SETS.length; i++) if (SETS[i][0] === k) return SETS[i]; return SETS[0]; };
  D.debriefSets = SETS;
  /* 0.35: the carried line names the next occasion of its own kind, and a thesis meeting carries a decision, what is still uncertain and the next check */
  var NEXT = { opd: 'the next clinic', ward: 'the next round', night: 'the next night on duty', cl: 'the next referral', emer: 'the next emergency assessment', psy: 'the next session', cap: 'the next clinic', add: 'the next clinic', comm: 'the next clinic',
    conf: 'the next case conference', jc: 'the next journal club', thesis: 'the next thesis meeting', sem: 'the next seminar', mock: 'the next mock examination', post: 'the next posting' };
  var nextOf = function (k) { return NEXT[k] || 'the next clinic'; };
  var isRes = function (k) { return k === 'thesis'; };
  D.debriefNext = nextOf;

  /* What can be said at the next clinic about a line carried from the last one. The fifth is the one that lets a wrong lesson be unlearnt. */
  var ANS = [
    ['helped', 'Tried it. It helped.', 'What did you hear that you might have missed before? Say the skill, not the patient\'s story.', 'done'],
    ['flat', 'Tried it. It fell flat.', 'Change one word, or the moment you ask it. Rehearse the new sentence with a colleague. It stays open for another try.', 'edit'],
    ['nofit', 'It did not fit.', 'Say why. Knowing when a learnt question does not belong is a skill too.', 'done'],
    ['wait', 'No opportunity yet.', 'Try one of the four fictional visits below; that stays labelled as practice. Or ask for a supervised opportunity. The line stays open.', 'stay'],
    ['check', 'The idea needs checking, or my first understanding was wrong.', 'Take the general question to a supervisor or a reliable source. If it affects someone\'s care now, that goes to the clinical team now, not here. Then correct the line: the earlier wording is kept beside it, struck through.', 'edit']
  ];
  var ansOf = function (k) { for (var i = 0; i < ANS.length; i++) if (ANS[i][0] === k) return ANS[i]; return null; };

  if ($('adSet') && $('adCarry')) (function () {
    var L = D.store.get('carry', []) || [];   /* { id, d, set, hear, ask, st: open | helped | nofit, was: [{ d, hear, ask }], ad } */
    var sel = $('adSet'), shown = {}, editing = '';
    sel.innerHTML = SETS.map(function (s) { return '<option value="' + s[0] + '">' + esc(s[1]) + '</option>'; }).join('');
    var setQ = function () { var s = setOf(sel.value); $('adQ').innerHTML = '<b>' + (FA ? 'A question for ' : 'The question for ') + esc(s[2]) + '.</b> ' + esc(s[3]); };
    sel.addEventListener('change', function () { setQ(); dress(); }); setQ();
    var save = function () { D.store.set('carry', L); };
    var line = function (x) { return FA ? esc(x.ask) : (isRes(x.set) ? 'Decided: <b>' + esc(x.hear || '...') + '</b>. Still uncertain, and the next check: <b>' + esc(x.ask || '...') + '</b>' : 'The next time I hear <b>' + esc(x.hear || '...') + '</b>, I will ask <b>' + esc(x.ask || '...') + '</b>'); };
    var was = function (x) { return (x.was || []).map(function (w) { return '<p class="small muted" style="margin:2px 0"><s>' + (FA ? esc(w.ask) : (isRes(x.set) ? 'Decided: ' + esc(w.hear) + '. Still uncertain, and the next check: ' + esc(w.ask) : 'The next time I hear ' + esc(w.hear) + ', I will ask ' + esc(w.ask))) + '</s> (changed on ' + esc(fmt(w.d)) + ')</p>'; }).join(''); };

    function form() {
      var k = keeps();
      $('adCarry').innerHTML = '<form class="five adkeep" id="adForm" novalidate><h3 style="margin-top:0"><span id="adHead">' + (FA ? 'One teaching point for the next clinic' : 'One line to carry to the next clinic') + '</span> <span class="clock">optional</span></h3>' +
        (FA ? '<div class="field"><label for="adAsk"><span id="adL2">At the next clinic I will</span><span class="hint">About your teaching, not about a resident or a patient.</span></label><input id="adAsk" type="text" maxlength="200" autocomplete="off" placeholder="For example: separate symptoms, functioning and what the person wants"></div>'
          : '<div class="fields"><div class="field"><label for="adHear"><span id="adL1">The next time I hear</span><span class="hint" id="adH1">A kind of sentence, not a patient.</span></label><input id="adHear" type="text" maxlength="160" autocomplete="off" placeholder="For example: I am sleeping better"></div>' +
            '<div class="field"><label for="adAsk"><span id="adL2">I will ask</span></label><input id="adAsk" type="text" maxlength="200" autocomplete="off" placeholder="For example: what can you do again that matters to you?"></div></div>') +
        '<p class="small muted" id="adMsg" role="status" style="margin:0 0 8px">' + (k ? 'Kept on this device only. At your next visit this page asks what happened.' : GONE) + '</p>' +
        '<div class="row"><button class="primary" type="submit">' + (k ? 'Keep this line' : 'Hold it for this visit') + '</button><button type="button" id="adCopy">Copy it</button></div></form><div id="adList"></div>';
      list(); dress();
    }
    function dress() {   /* 0.35: the form's own words follow the setting chosen above it; what has been typed is left alone */
      var k = sel.value, r = isRes(k), n = nextOf(k), q = function (id) { return document.getElementById(id); };
      if (q('adHead')) q('adHead').textContent = FA ? 'One teaching point for ' + n : (r ? 'Decision, remaining uncertainty, next check' : 'One line to carry to ' + n);
      if (FA) { if (q('adEx')) q('adEx').textContent = r ? '"I gave three instructions and no reasons. At the next thesis meeting I will ask what evidence each decision rests on, before we set a date."' : (/^(conf|jc|sem|mock|post)$/.test(k) ? '"I answered my own question before anyone else could. At ' + n + ' I will wait ten seconds after I ask."' : '"I said \'better\' several times without saying what I meant. At ' + n + ' I will separate symptoms, functioning and what the person wants."'); if (q('adL2')) q('adL2').textContent = 'At ' + n + ' I will'; if ($('adAsk')) $('adAsk').placeholder = r ? 'For example: ask what evidence each decision rests on, before we set a date' : 'For example: separate symptoms, functioning and what the person wants'; return; }
      if (q('adL1')) q('adL1').textContent = r ? 'What was decided' : 'The next time I hear';
      if (q('adH1')) q('adH1').textContent = r ? 'About the study, never about a participant.' : (/^(conf|jc|sem|mock|post)$/.test(k) ? 'A kind of statement or question, not a person.' : 'A kind of sentence, not a patient.');
      if (q('adL2')) q('adL2').textContent = r ? 'Still uncertain, and what I will check next' : 'I will ask';
      if ($('adHear')) $('adHear').placeholder = r ? 'For example: recruit from two wards, not one' : (k === 'jc' ? 'For example: the difference was significant' : 'For example: I am sleeping better');
      if ($('adAsk')) $('adAsk').placeholder = r ? 'For example: whether two wards give enough people. Count last month\'s admissions by Friday' : (k === 'jc' ? 'For example: how large was it, and for whom?' : 'For example: what can you do again that matters to you?');
    }
    function list() {
      var open = L.filter(function (x) { return x.st === 'open'; }), done = L.filter(function (x) { return x.st !== 'open'; });
      $('adList').innerHTML = (open.length ? '<h4 style="margin:14px 0 6px">Carrying now</h4><ul class="qa adl">' + open.map(function (x) {
        return '<li><p style="margin:0">' + line(x) + '</p>' + was(x) + '<p class="small muted" style="margin:4px 0 0">' + esc(setOf(x.set)[1]) + ', ' + esc(fmt(x.d)) + ' <button type="button" class="link" data-adgo="' + x.id + '">What happened?</button> <button type="button" class="link" data-addel="' + x.id + '">Remove</button></p></li>'; }).join('') + '</ul>' : '') +
        (done.length ? '<details class="rxd" style="margin-top:10px"><summary>Closed (' + done.length + ')</summary><ul class="qa adl">' + done.slice().reverse().map(function (x) {
          return '<li><p style="margin:0">' + line(x) + '</p>' + was(x) + '<p class="small muted" style="margin:4px 0 0">' + esc((ansOf(x.st) || ['', ''])[1]) + ' ' + esc(fmt(x.ad || x.d)) + ' <button type="button" class="link" data-addel="' + x.id + '">Remove</button></p></li>'; }).join('') + '</ul></details>' : '');
    }
    /* At the next visit: recall first, then look. */
    function follow() {
      var due = L.filter(function (x) { return x.st === 'open' && (x.d < today() || shown[x.id]); });
      if (!due.length) { $('adFollow').innerHTML = ''; return; }
      $('adFollow').innerHTML = due.map(function (x) {
        var head = '<p style="margin:0 0 6px"><b>From ' + esc(fmt(x.d)) + ', ' + esc(setOf(x.set)[1]) + '.</b> ';
        if (!shown[x.id]) return '<div class="due adf" data-adf="' + x.id + '">' + head + 'Before you look: say aloud the ' + (FA ? 'teaching point you meant to try' : (isRes(x.set) ? 'decision, and the check you meant to make' : 'question you meant to try')) + '.</p><button type="button" class="small" data-adshow="' + x.id + '">Now show it</button></div>';
        if (editing === x.id) return '<div class="due adf" data-adf="' + x.id + '">' + head + 'Correct the line. The earlier wording stays beside it.</p>' +
          (FA ? '' : '<div class="field"><label for="adE1">' + (isRes(x.set) ? 'What was decided' : 'The next time I hear') + '</label><input id="adE1" type="text" maxlength="160" value="' + esc(x.hear) + '"></div>') +
          '<div class="field"><label for="adE2">' + (FA ? 'At ' + nextOf(x.set) + ' I will' : (isRes(x.set) ? 'Still uncertain, and what I will check next' : 'I will ask')) + '</label><input id="adE2" type="text" maxlength="200" value="' + esc(x.ask) + '"></div>' +
          '<div class="row"><button type="button" class="primary small" data-adfix="' + x.id + '">Keep the new wording</button><button type="button" class="small" data-adcancel="1">Leave it as it was</button></div></div>';
        return '<div class="due adf" data-adf="' + x.id + '">' + head + '</p><p style="margin:0 0 8px">' + line(x) + '</p>' + was(x) +
          (x.note ? '<p class="note" style="margin:8px 0">' + esc(x.note) + '</p>' : '<p class="small" style="margin:6px 0">' + (/^(opd|ward|night|cl|emer|psy|cap|add|comm)$/.test(x.set) ? 'At the next suitable encounter' : 'At ' + nextOf(x.set) + ', or the next piece of work of that kind') + ', which of these describes what happened?</p>') +
          '<div class="row adans">' + ANS.map(function (a) { return '<button type="button" class="small" data-adans="' + a[0] + '" data-id="' + x.id + '">' + esc(a[1]) + '</button>'; }).join('') + '</div></div>';
      }).join('');
    }
    var find = function (id) { for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; };
    var text = function (x) { return FA ? 'At ' + nextOf(x.set) + ' I will ' + x.ask : (isRes(x.set) ? 'Decided: ' + x.hear + '. Still uncertain, and the next check: ' + x.ask : 'The next time I hear ' + x.hear + ', I will ask ' + x.ask); };

    $('adCarry').addEventListener('submit', function (e) {
      e.preventDefault();
      var hear = FA ? '' : $('adHear').value.trim(), ask = $('adAsk').value.trim(), msg = $('adMsg');
      if (!ask || (!FA && !hear)) { msg.textContent = FA ? 'Write the one thing you will do.' : (isRes(sel.value) ? 'Fill both boxes, or say them aloud and leave this empty.' : 'Fill both halves of the sentence, or say it aloud and leave this empty.'); return; }
      if (stopId('kept')) return;
      L.push({ id: uid(), d: today(), set: sel.value, hear: hear, ask: ask, st: 'open' }); save();
      if (!FA) $('adHear').value = ''; $('adAsk').value = '';
      list(); follow();
      $('adMsg').textContent = keeps() ? 'Kept. At your next visit this page asks what happened, before it shows you the line.' : 'Held for this visit only. ' + GONE;
    });
    $('adCarry').addEventListener('click', function (e) {
      var t = e.target, x;
      if (t.id === 'adCopy') { var h = FA ? '' : $('adHear').value.trim(), a = $('adAsk').value.trim(); if (!a) { $('adMsg').textContent = 'There is nothing to copy yet.'; return; } if (stopId('copied')) return; D.copy(text({ hear: h, ask: a, set: sel.value })); return; }
      if (t.dataset.addel) { x = find(t.dataset.addel); if (!x) return; L = L.filter(function (y) { return y !== x; }); save(); list(); follow(); D.toast('Removed'); return; }
      if (t.dataset.adgo) { shown[t.dataset.adgo] = 1; follow(); var f = $('adFollow'); if (f.scrollIntoView) f.scrollIntoView({ block: 'center' }); return; }
    });
    $('adFollow').addEventListener('click', function (e) {
      var t = e.target, x;
      if (t.dataset.adshow) { shown[t.dataset.adshow] = 1; follow(); return; }
      if (t.dataset.adcancel) { editing = ''; follow(); return; }
      if (t.dataset.adfix) {
        x = find(t.dataset.adfix); if (!x) return;
        var h = FA ? '' : $('adE1').value.trim(), a = $('adE2').value.trim(); if (!a || (!FA && !h)) return; if (stopId('kept')) return;
        if (h !== x.hear || a !== x.ask) { x.was = (x.was || []).concat([{ d: today(), hear: x.hear, ask: x.ask }]); x.hear = h; x.ask = a; }
        x.d = today(); x.note = ''; editing = ''; delete shown[x.id]; save(); list(); follow(); D.toast(keeps() ? 'Kept. It will come back at your next visit.' : 'Held for this visit only.'); return;
      }
      if (t.dataset.adans) {
        x = find(t.dataset.id); var a = ansOf(t.dataset.adans); if (!x || !a) return;
        x.note = a[2];
        if (a[3] === 'done') { x.st = a[0]; x.ad = today(); save(); list(); $('adFollow').querySelector('[data-adf="' + x.id + '"]').innerHTML = '<p style="margin:0"><b>' + esc(a[1]) + '</b> ' + esc(a[2]) + '</p>'; delete shown[x.id]; return; }
        if (a[3] === 'edit') { save(); editing = x.id; follow(); var b = $('adFollow').querySelector('[data-adf="' + x.id + '"]'); if (b) b.insertAdjacentHTML('afterbegin', '<p class="note" style="margin:0 0 8px">' + esc(a[2]) + '</p>'); return; }
        x.d = today(); save(); delete shown[x.id]; list(); $('adFollow').innerHTML = '<div class="due adf"><p style="margin:0"><b>' + esc(a[1]) + '</b> ' + esc(a[2]) + '</p></div>'; x.note = ''; save();
      }
    });
    form(); follow();
    D.onDevice && D.onDevice(function () { form(); follow(); });
  })();

  /* ====================== 2. PG: the educational handover at the end of a posting ====================== */
  if ($('epBox')) (function () {
    var F = [['s', 'What I can now do', 'Seen or done in this posting. For example: assess a first episode of psychosis and present it in five minutes'],
      ['o', 'Skills that still need to be observed', 'For example: explaining a diagnosis to a family'],
      ['m', 'What this posting could not offer', 'For example: no child cases under 10; no ECT list'],
      ['g', 'One objective we agreed', 'One sentence, with a way to tell it is done'],
      ['n', 'One request for the next posting', 'For example: one interview watched from start to finish in the first month']];
    var POSTS = ['General adult psychiatry', 'Emergency and on-call', 'Child and adolescent psychiatry', 'Addiction psychiatry', 'Consultation-liaison', 'Neurology', 'Old age psychiatry', 'Community psychiatry or district residency', 'Forensic psychiatry', 'Clinical psychology and psychotherapy', 'Another posting'];
    var S = D.store.get('eduhand', null) || { post: '', f: {} };
    $('epBox').innerHTML = '<form class="five" id="epForm" novalidate><div class="field" style="max-width:420px"><label for="epPost">The posting I am finishing</label><select id="epPost"><option value="">Choose</option>' + POSTS.map(function (p) { return '<option' + (S.post === p ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select></div>' +
      F.map(function (f) { return '<div class="field"><label for="ep_' + f[0] + '">' + esc(f[1]) + '<span class="hint">' + esc(f[2]) + '</span></label><textarea id="ep_' + f[0] + '" style="min-height:58px" maxlength="600">' + esc((S.f || {})[f[0]] || '') + '</textarea></div>'; }).join('') +
      '<p class="small muted" id="epMsg" role="status" style="margin:0 0 8px"></p>' +
      '<div class="row noprint"><button type="button" class="primary" id="epWord">Make the Word file</button><button type="button" id="epCopy">Copy as text</button><button type="button" id="epClear">Clear</button></div></form>';
    var msg = function () { $('epMsg').textContent = keeps() ? 'Your draft is kept on this device only. Nothing is sent, and no teacher can see it unless you give them the file.' : 'This device is not keeping work: the draft lasts until this tab closes. Make the file or copy the text before you leave.'; };
    var read = function () { S.post = $('epPost').value; S.f = {}; F.forEach(function (f) { S.f[f[0]] = $('ep_' + f[0]).value.trim(); }); return S; };
    var lines = function () {
      var out = ['Educational handover', (S.post || 'Posting not named') + ', written on ' + fmt(today()), 'Written by the resident, who decides who sees it. It describes learning, not ability: a skill not yet seen may not have been offered.', ''];
      F.forEach(function (f) { out.push(f[1] + ': ' + (S.f[f[0]] || 'Nothing written')); });
      return out;
    };
    var any = function () { return F.some(function (f) { return S.f[f[0]]; }); };
    $('epForm').addEventListener('input', function () { read(); D.store.set('eduhand', S); msg(); });
    $('epForm').addEventListener('change', function () { read(); D.store.set('eduhand', S); msg(); });
    $('epBox').addEventListener('click', function (e) {
      var t = e.target; if (!t.id) return; read();
      if (t.id === 'epClear') { D.confirmBox('Clear the handover?', 'The five lines will be emptied on this device.', 'Clear').then(function (yes) { if (!yes) return; S = { post: '', f: {} }; D.store.set('eduhand', S); F.forEach(function (f) { $('ep_' + f[0]).value = ''; }); $('epPost').value = ''; }); return; }
      if (t.id !== 'epWord' && t.id !== 'epCopy') return;
      if (!any()) { $('epMsg').textContent = 'Fill at least one of the five lines first.'; return; }
      if (stopId(t.id === 'epWord' ? 'made into a file' : 'copied')) return;
      if (t.id === 'epCopy') { D.copy(lines().join('\n')); return; }
      var L = lines(), blocks = [{ h: 1, t: L[0] }, { p: L[1] }, { p: L[2] }];
      F.forEach(function (f) { blocks.push({ h: 2, t: f[1] }); blocks.push({ p: S.f[f[0]] || 'Nothing written' }); });
      try { D.saveFile('Educational handover ' + today() + '.docx', D.docx(blocks), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'); }
      catch (er) { D.copy(lines().join('\n')); $('epMsg').textContent = 'The Word file could not be made here, so the text has been copied instead.'; }
    });
    msg(); D.onDevice && D.onDevice(msg);
  })();

  /* ====================== 3. PG: asking for supervision that was not received ====================== */
  if ($('nrBox')) (function () {
    var O = [['watch', 'watch a senior assess a patient', 'to watch one assessment from start to finish'],
      ['why', 'hear the reasoning behind a senior\'s decisions', 'ten minutes after a clinic to hear the reasoning behind one decision'],
      ['do', 'assess patients myself', 'to assess a new patient myself and present the case'],
      ['obs', 'conduct an interview under direct observation', 'one interview watched from start to finish'],
      ['fb', 'receive specific feedback on what I did', 'feedback on one piece of my work, with one thing to change'],
      ['again', 'try again after feedback', 'a second observed attempt after feedback'],
      ['psy', 'have psychotherapy supervision', 'regular supervision for one psychotherapy case'],
      ['present', 'present at a case conference', 'a date to present a case']];
    $('nrBox').innerHTML = '<p class="small muted" style="margin:0 0 4px">In this posting, an opportunity to:</p>' + O.map(function (o) {
      return '<fieldset class="optrow"><legend>' + esc(o[1].charAt(0).toUpperCase() + o[1].slice(1)) + '</legend><label><input type="radio" name="nr_' + o[0] + '" value="y"> I had this</label><label><input type="radio" name="nr_' + o[0] + '" value="n"> Limited or none</label></fieldset>'; }).join('') +
      '<div class="note" id="nrOut" aria-live="polite" style="max-width:80ch;margin-top:10px">Tick at least one thing that was limited, and the request appears here.</div><div class="row noprint"><button type="button" id="nrCopy" disabled>Copy the request</button></div>';
    var join = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
    var cur = '';
    var draw = function () {
      var had = [], not = [];
      O.forEach(function (o) { var c = document.querySelector('input[name="nr_' + o[0] + '"]:checked'); if (c && c.value === 'y') had.push(o[1]); if (c && c.value === 'n') not.push(o); });
      if (!not.length) { cur = ''; $('nrOut').textContent = 'Tick at least one thing that was limited, and the request appears here.'; $('nrCopy').disabled = true; return; }
      cur = (had.length ? 'During this posting I have had opportunities to ' + join(had) + ', but limited opportunity to ' : 'During this posting I have had limited opportunity to ') + join(not.map(function (o) { return o[1]; })) + '. Could we arrange ' + join(not.slice(0, 2).map(function (o) { return o[2]; })) + ', here or early in my next posting?';
      $('nrOut').textContent = cur; $('nrCopy').disabled = false;
    };
    $('nrBox').addEventListener('change', draw);
    $('nrCopy').addEventListener('click', function () { if (cur) D.copy(cur); });
  })();

  /* ====================== 4. Faculty: the teaching opportunity audit ======================
     Seven things a department may or may not have offered. The output is what to arrange next. It is never a score. */
  if ($('oaBox')) (function () {
    var Q = [['demo', 'An experienced clinician demonstrated the skill.', 'Arrange a demonstration: the resident watches you, or a senior, do it once from start to finish.'],
      ['why', 'The teacher explained the reasoning behind the demonstration.', 'Go back over one demonstration and say aloud why you did what you did.'],
      ['try', 'The resident attempted the skill.', 'Give guided practice: an attempt with you in the room.'],
      ['obs', 'Someone directly observed the attempt.', 'Observe directly, once, before forming a view.'],
      ['fb', 'Specific feedback was given.', 'Give feedback that names one behaviour and one thing to change.'],
      ['again', 'The resident had an opportunity to repeat it.', 'Arrange a second attempt within two weeks of the feedback.'],
      ['diff', 'The skill was observed in a different situation.', 'Observe once more with a different patient or setting before you conclude.']];
    $('oaBox').innerHTML = Q.map(function (q) {
      return '<fieldset class="optrow"><legend>' + esc(q[1]) + '</legend>' + [['y', 'Yes'], ['n', 'No'], ['u', 'Not known']].map(function (v) { return '<label><input type="radio" name="oa_' + q[0] + '" value="' + v[0] + '"> ' + v[1] + '</label>'; }).join('') + '</fieldset>'; }).join('') +
      '<div class="note" id="oaOut" aria-live="polite" style="max-width:80ch;margin-top:10px">Answer the seven lines. What to arrange next appears here.</div><div class="row noprint"><button type="button" id="oaClear">Clear</button></div>';
    var draw = function () {
      var a = Q.map(function (q) { var c = document.querySelector('input[name="oa_' + q[0] + '"]:checked'); return c ? c.value : ''; });
      var n = a.filter(Boolean).length;
      if (n < Q.length) { $('oaOut').innerHTML = n ? esc(n + ' of ' + Q.length + ' answered. Answer the rest to see what to arrange.') : 'Answer the seven lines. What to arrange next appears here.'; return; }
      var no = Q.filter(function (q, i) { return a[i] === 'n'; }), un = Q.filter(function (q, i) { return a[i] === 'u'; });
      var h = '';
      if (no.length) h += '<p style="margin:0 0 6px"><b>Arrange these before any plan about the resident.</b></p><ul>' + no.map(function (q) { return '<li>' + esc(q[2]) + '</li>'; }).join('') + '</ul>';
      if (un.length) h += '<p style="margin:8px 0 6px"><b>Find out first.</b> You marked these as not known. Ask the resident and the colleagues who supervised them:</p><ul>' + un.map(function (q) { return '<li>' + esc(q[1]) + '</li>'; }).join('') + '</ul>';
      if (!no.length && !un.length) h = '<p style="margin:0">All seven were provided. Now it is reasonable to explore an individual difficulty with the resident, and any barriers in the department: workload, language, health or the fit of the posting. <a href="#stalls">When progress stalls</a> has the next steps.</p>';
      else h += '<p class="small muted" style="margin:8px 0 0">Until these are in place, what you have seen is a gap in opportunity. It says nothing yet about the resident\'s ability.</p>';
      $('oaOut').innerHTML = h;
    };
    $('oaBox').addEventListener('change', draw);
    $('oaClear').addEventListener('click', function () { [].forEach.call($('oaBox').querySelectorAll('input:checked'), function (c) { c.checked = false; }); draw(); });
  })();

  /* ====================== 5. Faculty: the revised explanation, the one thing worth keeping from a prediction ====================== */
  if ($('prBox')) (function () {
    var L = D.store.get('revexp', []) || [];
    var draw = function () {
      $('prBox').innerHTML = '<form class="five" id="prForm" novalidate><h3 style="margin-top:0">Keep only the revised explanation <span class="clock">optional</span></h3>' +
        '<div class="fields"><div class="field"><label for="prT">The topic</label><input id="prT" type="text" maxlength="80" autocomplete="off" placeholder="For example: delusion and overvalued idea"></div>' +
        '<div class="field"><label for="prX">What I will say differently next time<span class="hint">About your explanation. Nothing about a resident.</span></label><input id="prX" type="text" maxlength="240" autocomplete="off"></div></div>' +
        '<p class="small muted" id="prMsg" role="status" style="margin:0 0 8px">' + (keeps() ? 'Kept on this device only.' : 'This device is not keeping work: it lasts until this tab closes.') + '</p><button class="primary" type="submit">Keep it</button></form>' +
        (L.length ? '<ul class="qa adl" style="margin-top:10px">' + L.slice().reverse().map(function (x) { return '<li><p style="margin:0"><b>' + esc(x.t) + '.</b> ' + esc(x.x) + '</p><p class="small muted" style="margin:4px 0 0">' + esc(fmt(x.d)) + ' <button type="button" class="link" data-prdel="' + x.id + '">Remove</button></p></li>'; }).join('') + '</ul>' : '');
    };
    $('prBox').addEventListener('submit', function (e) {
      e.preventDefault(); var t = $('prT').value.trim(), x = $('prX').value.trim();
      if (!t || !x) { $('prMsg').textContent = 'Write the topic and the new explanation.'; return; }
      if (stopId('kept')) return;
      L.push({ id: uid(), d: today(), t: t, x: x }); D.store.set('revexp', L); draw();
    });
    $('prBox').addEventListener('click', function (e) { var id = e.target.dataset.prdel; if (!id) return; L = L.filter(function (y) { return y.id !== id; }); D.store.set('revexp', L); draw(); });
    draw(); D.onDevice && D.onDevice(draw);
  })();
})();
