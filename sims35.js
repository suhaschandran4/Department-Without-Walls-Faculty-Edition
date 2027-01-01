/* Department Without Walls, both editions (PG 0.35, Faculty 0.27): Three Chairs, four short exercises and two longer simulations.
   Everything here is fictional and written for teaching. Nothing typed here is kept, sent or scored, and none of it is a record of care.
   Each block is new and not yet checked by a teacher; with withhold: true in config.js none of them is shown.
   The same file in both editions: a block is drawn only where its box is on the page. */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var esc = D.esc, $ = function (id) { return document.getElementById(id); };
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  var HELD = !!(D.CFG && D.CFG.withhold);
  var stopId = function (what) { return !!(D.idStop && D.idStop(what)); };
  var NOTE = '<p class="small fict">Fictional, and written for teaching. Not yet checked by a teacher.</p>';
  function boxOf(id) {
    var b = $(id); if (!b) return null;
    if (HELD) { b.innerHTML = '<p class="note">This exercise is new and has not yet been checked by a teacher, so this copy of the toolkit holds it back.</p>'; return null; }
    return b;
  }
  function focusHead(box) { var h = box.querySelector('h4'); if (!h) return; h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) {} if (box.scrollIntoView) { var r = box.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * 0.6) box.scrollIntoView({ block: 'start' }); } }
  function printOnly(el) {   /* the sheet alone, by the same means as the pocket cards */
    if (stopId('printed')) return;
    var done = function () { document.body.classList.remove('pk'); el.classList.remove('pk-on'); el.hidden = true; window.removeEventListener('afterprint', done); };
    el.hidden = false; document.body.classList.add('pk'); el.classList.add('pk-on'); window.addEventListener('afterprint', done);
    try { window.print(); } catch (e) { done(); } setTimeout(done, 60000);
  }

  /* ====================== 1. Three Chairs ======================
     Everyone has read the same summary; each chair holds three true lines and may bring one to the table. The six cases, the order of play and the wording
     come from a prototype sent by an outside reviewer on 23 December 2026, adapted to this toolkit's pages. The format draws on a study of clinical teams
     in which information held by one member was mentioned less often than information everyone had (Christensen and colleagues, 2000). */
  var TC = [{"title":"Back at school","area":"Child psychiatry","pair":4,"brief":"A 14-year-old is returning to school. The register shows ten consecutive days present. Her mother has received no calls asking her to come and collect her daughter.","draft":"She has attended ten full days of classes independently.","query":"What can the team put in the progress note?","roles":[["Interview with the student","Which part of the school day has changed?",1,"\"I pack my school bag and get there in time for assembly every morning.\"","\"My first class was art yesterday. I spent the rest of the morning in the library.\"","\"I look forward to going. Last term I worried about school from Sunday afternoon.\""],["School liaison","What exactly earns a mark in the register?",2,"The teacher confirms a full attendance record for the fortnight.","A named staff member has signed a written return plan and checks in each morning.","Entry to campus counts as present. Lessons have a separate register."],["Family conversation","What is the family doing differently?",0,"\"I wait in the corridor every morning. We go home together at lunch.\"","\"For two weeks I haven't needed to persuade her to put on her uniform.\"","\"Her class teacher says she looks happier when they meet at the gate.\""]],"opts":["Document ten days on campus with partial, supported participation.","Document independent school attendance and check academic attainment separately.","Leave out the school progress until full classroom attendance resumes."],"best":0,"why":["This preserves actual progress and specifies its limits.","Campus entry does not establish duration, classroom participation or independence.","A supported return and one art class are meaningful changes worth recording."],"example":"She has been on campus for ten mornings. She reports joining art once and spending the rest of that morning in the library. Her mother reports waiting nearby and leaving together at lunch.","challenge":"What would count as progress if her next goal were to stay for a second lesson while retaining support?","teacher":"Listen for three separate dimensions of participation. Ask the presenter to name the setting, duration and support without dismissing the gain.","cue":"When someone says \"back\", ask what they do there, for how long and with what support.","tag":"An outcome needs a definition"},{"title":"Three concerns","area":"Faculty supervision","pair":3,"brief":"At quarterly review, three tutors have written that a resident leaves important gaps in case summaries. The committee is discussing the strength of that evidence.","draft":"Three independently observed presentations show a persistent difficulty.","query":"How should the chair summarise the evidence?","roles":[["Observation register","How many performances did we sample?",2,"All three tutors attend and regularly rate residents at case conferences.","All three submitted their own written comments.","All three forms cite the same case on the same day."],["Resident's account","What other performance evidence exists?",0,"\"Since then I've presented twice to a peer, never to a tutor.\"","\"I now rehearse with a timer to keep my opening summary under two minutes.\"","\"I rewrote my history after the conference and kept the three forms.\""],["Faculty discussion","What did each reviewer actually observe?",1,"Three experienced clinicians agreed the sequence of events was difficult to follow.","One tutor heard the case. Two read that tutor's account.","All three suggested a clearer chronology."]],"opts":["Count three observed performances and describe the problem as recurrent.","Discard the concern because the reviews overlap.","Record one observed performance and arrange another direct observation."],"best":2,"why":["The feedback is repeated, but the performance was sampled once.","The first observation still contains a specific, useful concern.","One observation supports feedback now. Persistence needs a further sample."],"example":"One directly observed presentation raised a concern about chronology. Two tutors reviewed the account. Arrange a fresh observation with an agreed focus on sequence.","challenge":"What would your conclusion become if the next presentation were excellent but an intervening written summary were poor?","teacher":"Separate the number of forms, observers and performances. Ask the resident what they practised before deciding what to observe next.","cue":"Before counting feedback, count independently observed events.","tag":"Repetition can look like corroboration"},{"title":"Thirty-four forms","area":"Thesis review","pair":5,"brief":"A fictional study enrolled 40 people. The protocol counts each person once if they completed an eligible outcome assessment in the study window. Both in-person and video assessments are allowed. There are 34 forms.","draft":"Thirty-four of 40 participants completed the outcome assessment within the window.","query":"Which primary follow-up count does the evidence support?","roles":[["Clinic register","What does a clinic form represent?",0,"All 28 clinic forms are for different enrolled people and fall inside the window.","The investigator checked each in-person form against its appointment date.","The last clinic assessment took place in the final week of recruitment."],["Video register","Which video forms qualify?",2,"Six different enrolled participants had video calls.","All six video forms contain the same outcome fields as the clinic forms.","Five video forms qualify. One is late, without a clinic match."],["Linkage check","Do the two lists overlap?",1,"There were 40 distinct study IDs at enrolment.","Exactly two in-window video IDs also appear in the clinic list.","The clinic and video teams used a common study ID system from the first visit."]],"opts":["32 of 40 participants, or 80%","31 of 40 participants, or 77.5%","34 of 40 participants, or 85%"],"best":1,"why":["This removes the two duplicate people but still includes one out-of-window visit.","28 eligible clinic participants plus 5 eligible video participants minus 2 people in both gives 31.","The form count includes duplicate people and one late assessment."],"example":"31 of 40 participants (77.5%) had at least one eligible assessment. The other nine lack an eligible outcome in this count. Their individual reasons remain to be established.","challenge":"Suppose the late video caller is one of the original 28 clinic participants. Would that change the numerator? Explain the logic before doing any arithmetic.","teacher":"Ask for the unit, time window and overlap first. On the variation the count stays at 31 because the same 28 clinic participants and five eligible video participants are counted with the same overlap.","cue":"Ask for distinct people, eligible visits and overlap before discussing percentages.","tag":"A form is not necessarily a person"},{"title":"Three entries","area":"Clinical documentation","pair":1,"brief":"A referral, an admission history and a computer-generated case summary each mention a previous psychiatric admission. During the current interview the person remembers attending the hospital but is unsure which service they saw.","draft":"Three independent sources confirm a previous psychiatric admission.","query":"Which sentence would you defend on rounds?","roles":[["Referral trail","What is the earliest wording?",1,"The referral came from the local hospital on a signed and dated letterhead.","The earliest entry reads \"prior admission?\" without dates or details.","The referral was received before the current visit."],["Admission history","What was checked at admission?",0,"The writer cites the same referral as the only source for this claim.","The writer documented a full timeline of events for the current presentation.","The entry was signed on the day of admission."],["Summary review","What did the automated summary read?",2,"The summary was prepared for a case conference and uses standard clinical terms.","A clinician opened the summary in the ward meeting and discussed the history.","The summary used those two records alone and dropped the question mark."]],"opts":["A previous psychiatric admission is reported as possible in the referral and remains unverified.","A prior admission is sufficiently corroborated by two signed records.","There was no previous admission because the person does not recall one."],"best":0,"why":["The source and its original uncertainty both survive.","Two authors can rely on a single unverified source.","Uncertain recall cannot exclude a previous admission."],"example":"The referral queries a previous admission. Later accounts derive from that referral. The person recalls a hospital visit. Admission status is unverified.","challenge":"Which genuinely independent source could settle this, and what authority would you need to consult it?","teacher":"Draw the chain orally. Ask at which point uncertainty was lost. Invite the most senior person to model correcting their own summary.","cue":"Trace repeated claims back to the earliest source and carry forward its uncertainty.","tag":"Authority can accumulate without new evidence"},{"title":"Back at work","area":"Rehabilitation","pair":0,"brief":"A person returning to work chose a specific goal with the team. Their goal was to complete three paid four-hour shifts at the shop in one week, using travel support if needed. This is a review of that goal alone.","draft":"The agreed three-shift goal was met this week.","query":"What should the progress review say?","roles":[["Conversation at review","What was the goal from the person's viewpoint?",2,"\"I was tired every evening and chose to stay home instead of playing cricket.\"","\"I still need my brother to drop me.\"","\"I did all three shifts at the counter. The lift was in the plan.\""],["Vocational worker","What is the evidence of duration?",1,"The rota guaranteed a colleague would be present to open and close the shop.","This week's log shows four hours each on Monday, Wednesday and Friday at the shop.","The shop is willing to offer a longer shift."],["Employment review","What was counted as paid work?",0,"The pay slip confirms three shifts at the agreed rate.","The shop is a family business and a relative arranges the weekly roster.","The person is not yet working full time."]],"opts":["Wait until travel support ends before counting the shifts.","Confirm the agreed goal and describe continuing support separately.","Record complete occupational recovery based on the three shifts."],"best":1,"why":["This adds a criterion the person never agreed to.","The actual days, duration, payment and permitted support fit the predefined goal.","This evidence concerns one week and one specific goal."],"example":"The person met their chosen goal of three paid four-hour shifts this week with agreed travel support. We have not assessed longer-term sustainability.","challenge":"How would you phrase progress if the person wants to keep exactly this schedule rather than increase their hours?","teacher":"Notice whether the team keeps moving the goalposts. Ask who defined success and which evidence supports the precise claim.","cue":"Identify the person's actual goal before judging improvement.","tag":"Sometimes the first conclusion stands"},{"title":"The quieter ward","area":"Quality improvement","pair":2,"brief":"A ward introduced an evening huddle. The next monthly slide shows 12 incident reports before the huddle and six afterwards. Both periods contain 30 days.","draft":"The huddle halved the incidence of ward events.","query":"Which claim is defensible for the departmental meeting?","roles":[["Ward census","How much time was spent on the ward?",1,"Both 30-day periods covered ordinary working days and weekends.","Occupied bed-days fell from 600 to 300 during repairs.","The same consultant covered both periods."],["Reporting team","Was it equally easy to report?",2,"Each submitted report is linked to an incident number and the location of the event.","Staff received the same written reporting policy.","Four days of downtime in month two. Paper reports await checking."],["Review meeting","What can be inferred from the comparison?",0,"There is no earlier trend or comparison ward.","The huddle was held every evening.","Two people independently counted the electronic reports and reached the same total."]],"opts":["Conclude that the ward became safer because there were six fewer reports.","Conclude that actual event rates were identical in both periods.","Report the counts and recorded rates, flag reporting gaps and avoid attributing causation."],"best":2,"why":["Raw counts ignore the change in exposure and reporting access.","Equal recorded rates cannot establish equal underlying incidence.","Each electronic count corresponds to 20 reports per 1,000 occupied bed-days. Missing reports and the study design limit interpretation."],"example":"Recorded reports fell from 12 to six as occupied bed-days halved. Both electronic rates were 20 per 1,000 occupied bed-days. Reconcile paper reports before further interpretation. The huddle's effect is unresolved.","challenge":"If two unique paper reports are found for the second period, calculate the revised rate. What uncertainty remains?","teacher":"Eight per 300 is about 26.7 per 1,000 occupied bed-days. The causal question remains open. Ask for a better evaluation design.","cue":"Before accepting an improvement claim, check exposure, ascertainment and comparison.","tag":"The denominator changes the story"}];
  (function () {
    var box = boxOf('tcBox'); if (!box) return;
    var L = ['A', 'B', 'C'], ix = 0, mode = 'solo', picks = [], initial = null, fin = null, turn = 0, extra = -1, step = 'home';
    var ACC = ['Keep it', 'Qualify or revise it', 'Withhold judgement'], STAGE = ['First impression', 'Private cards', 'Discussion', 'Full evidence'];
    var c = function () { return TC[ix]; };
    var btn = function (label, act, arg, cls) { return '<button type="button" class="' + (cls || 'small') + '" data-tc="' + act + '" data-id="' + (arg === undefined ? '' : arg) + '">' + label + '</button>'; };
    var quote = function (q) { return '<p class="small muted" style="margin:10px 0 2px">Proposed summary</p><p class="said" style="margin:0 0 10px">"' + esc(q) + '"</p>'; };
    var content = function () { return '<p style="max-width:76ch">' + esc(c().brief) + '</p><div class="rx">' + quote(c().draft) + '</div>'; };
    var steps = function (s) { return '<ol class="tcsteps" aria-label="Where you are">' + STAGE.map(function (k, i) { return '<li' + (i === s ? ' aria-current="step"' : '') + '>' + (i + 1) + '. ' + k + '</li>'; }).join('') + '</ol>'; };
    var choose = function (arr, act) { return '<div class="simopts">' + arr.map(function (s, i) { return btn('<b>' + L[i] + '.</b> ' + esc(s), act, i, ''); }).join('') + '</div>'; };
    var det = function (t, b) { return '<details class="rxd" style="margin:8px 0"><summary>' + t + '</summary><div style="padding-top:6px">' + b + '</div></details>'; };
    var HOW = '<ol><li>Read the shared brief aloud. Take a first position together. The chair can speak last.</li><li>One person on each chair reads their own card in silence. With two people, the second also takes Chair C. Alone, take all three.</li><li>Each reader chooses one line. The other lines stay private until the end. The team can reopen one card before reaching a provisional conclusion.</li><li>Compare the chosen lines with the full evidence and say a better summary aloud. Anyone may pass or watch. Use a different case next time.</li></ol><p class="small muted">The one-line limit is a teaching device. In real care, share everything relevant through the proper channels and raise a concern at once.</p>';
    function sheet(d, i) {
      return '<h3 style="margin:0 0 2px">Three Chairs, case ' + (i + 1) + ': ' + esc(d.title) + '</h3><p class="small">' + esc(d.area) + '. A fictional teaching case. Department Without Walls. Not yet checked by a teacher.</p>' +
        '<p><b>Read together.</b> ' + esc(d.brief) + '</p><p><b>Proposed summary.</b> "' + esc(d.draft) + '"</p><p>Keep, revise or withhold judgement? Give each reader one private slip. Each shares one line. Reopen one slip if needed. ' + esc(d.query) + ' Say it aloud before uncovering the last strip.</p>' +
        d.roles.map(function (v, j) { return '<div style="border-top:1px dashed #999;padding-top:8px;margin-top:10px"><h4 style="margin:0 0 4px">Chair ' + L[j] + ': ' + esc(v[0]) + '</h4><ol style="margin:0">' + v.slice(3).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol></div>'; }).join('') +
        '<div style="border-top:2px solid #000;padding-top:8px;margin-top:14px"><h4 style="margin:0 0 4px">For whoever is leading: keep covered until the end</h4><p>Read the three full slips aloud. Discuss lines ' + d.roles.map(function (v, j) { return L[j] + (v[2] + 1); }).join(', ') + '. Which details reached the group? Say the sentence again.</p><p><b>One possible wording.</b> ' + esc(d.example) + '</p><p><b>Change the circumstances.</b> ' + esc(d.challenge) + '</p><p><b>Listen for.</b> ' + esc(d.teacher) + '</p></div>';
    }
    function draw(move) {
      var d = c(), r = d.roles[turn] || d.roles[0], s = '';
      if (step === 'home') {
        s = '<div class="fields"><div class="field"><label for="tcCase">Choose a case</label><select id="tcCase">' + TC.map(function (b, i) { return '<option value="' + i + '"' + (i === ix ? ' selected' : '') + '>' + (i + 1) + '. ' + esc(b.title) + ' (' + esc(b.area.toLowerCase()) + ')</option>'; }).join('') + '</select></div></div>' +
          '<h4 style="margin:10px 0 4px">' + esc(d.title) + ' <span class="clock">3 to 5 min</span></h4>' + content() +
          '<div class="row" style="margin:12px 0">' + btn('Pass one phone: two or three people', 'start', 'group', 'primary') + btn('Practise alone', 'start', 'solo', '') + btn('Print the cards for this case', 'print', '', 'small') + '</div>' +
          det('How to run it on rounds', HOW) +
          det(FA ? 'For the teacher leading it' : 'If a teacher is leading it', '<p>Read the proposed summary in a neutral voice. Let residents lead. At the end, ask whose evidence changed the sentence, and invite a speaker to say it again. Comment on one change you could see, and offer a second, unmarked attempt.</p><p>The printed sheet has the case, three private slips and an answer strip. Do not project the private cards. For a large group, make three groups and give one slip to each.</p>') +
          det('About the exercise', '<p>A fictional, formative exercise. It cannot assess competence or direct the care of a patient. Passing the phone hides a card from view; it is not a secure way to keep anything private.</p><p>The idea rests on a study of clinical teams in which information that only one member held was mentioned less often than information everyone had, and diagnoses were more often wrong when the answer depended on it (Christensen C, Larson JR, Abbott A, Ardolino A, Franz T, Pfeiffer C. Decision making of clinical teams: communication patterns and diagnostic error. Med Decis Making. 2000;20(1):45-50. doi:10.1177/0272989X0002000106), and the reviewer who proposed it also points to a report on simulation cases with more than one ending in psychiatry residency (Baum ML, Revette A, Gottwals S, Funk MC. Decreasing implementation barriers for development of simulation-based medical education curricula in psychiatry residency training by leveraging cases with multiple endings. Acad Psychiatry. 2026;50(5):615-618. doi:10.1007/s40596-026-02317-9), which has not been read here beyond its title. The six cases and the format were proposed by an outside reviewer of this toolkit. Whether the exercise improves anyone\'s reasoning has not been studied.</p>');
      }
      if (step === 'initial') s = steps(0) + '<h4>Would you sign this sentence?</h4>' + content() + '<p>' + (mode === 'group' ? 'Take a quick view as a group. Let the chair speak last. ' : 'Choose a provisional view. ') + 'You can change it after hearing more.</p>' + choose(ACC, 'position');
      if (step === 'handover') s = steps(1) + '<div class="tcpass"><h4 style="margin-top:0">' + (mode === 'group' ? 'Pass to Chair ' : 'Open Chair ') + L[turn] + '</h4><p>' + (mode === 'group' ? 'Only this reader looks at the screen. Anyone can hand the chair to a colleague.' : 'Read each point of view in turn. Decide which one line you would bring to the meeting.') + '</p>' + btn('Show card ' + L[turn], 'show', '', 'primary') + '</div>';
      if (step === 'card') s = steps(1) + '<p class="small muted" style="margin:0">Chair ' + L[turn] + ', ' + (turn + 1) + ' of 3</p><h4 style="margin-top:2px">' + esc(r[0]) + '</h4><p>All three lines are true. Choose the <b>one</b> you most want the team to hear. The card then closes.</p>' + det('Read the shared brief again', content()) +
        '<div class="simopts">' + r.slice(3).map(function (l, i) { return btn('<b>' + (i + 1) + '.</b> ' + esc(l), 'pick', i, ''); }).join('') + '</div><p class="small muted">Keep the other lines for the end. The limit belongs to this exercise only.</p>';
      if (step === 'join') s = steps(2) + '<div class="tcpass"><h4 style="margin-top:0">Bring the team together</h4><p>Read the three chosen lines aloud. You may ask one chair to show their full card before you decide.</p>' + btn('Show the three lines', 'meet', '', 'primary') + '</div>';
      if (step === 'meeting') {
        s = steps(2) + '<h4>What reached the table?</h4><div class="rx">' + quote(d.draft) + '</div>' + det('Read the shared brief again', '<p>' + esc(d.brief) + '</p>') +
          d.roles.map(function (v, j) { return '<div class="tcseat"><h4>Chair ' + L[j] + ': ' + esc(v[0]) + '</h4><p style="margin:0">' + esc(v[picks[j] + 3]) + '</p></div>'; }).join('');
        if (extra === -1) s += '<p style="margin:10px 0 4px"><b>Whose full card would help most?</b> <span class="small muted">Optional. Reopen one card, or go straight to the question.</span></p><div class="row">' + d.roles.map(function (_, j) { return btn('Chair ' + L[j], 'ask', j, 'small'); }).join('') + '</div>';
        else s += '<div class="note" id="tcFull" tabindex="-1"><p style="margin:0 0 4px"><b>Full card, Chair ' + L[extra] + '</b></p><ol style="margin:0">' + d.roles[extra].slice(3).map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol></div>';
        s += '<div class="row" style="margin-top:12px">' + btn('Discuss the conclusion', 'conclude', '', 'primary') + '</div>';
      }
      if (step === 'decision') s = steps(2) + '<h4>' + esc(d.query) + '</h4><p>Choose the statement you could best defend for now. Say what you still need to check.</p>' +
        det('The brief, and the evidence at the table', content() + d.roles.map(function (v, i) { return '<p><b>' + L[i] + '.</b> ' + esc(i === extra ? v.slice(3).join(' ') : v[3 + picks[i]]) + '</p>'; }).join('')) + choose(d.opts, 'answer') +
        '<div class="row">' + btn('I need more evidence before I decide', 'answer', 3, 'small') + btn('Back to the discussion', 'meet', '', 'small') + '</div>';
      if (step === 'reveal') {
        var gaps = d.roles.map(function (v, i) { return picks[i] !== v[2] && i !== extra; }), lost = gaps.filter(Boolean).length;
        s = steps(3) + '<h4>' + esc(d.tag) + '</h4><p class="small muted">Your first view of the proposed summary: <b>' + ACC[initial] + '</b></p><div class="rx">' + quote(d.draft) + '</div>' +
          '<p><b>' + (fin === 3 ? 'You held the decision open.' : esc(d.opts[fin])) + '</b></p><p>' + (fin === 3 ? (lost ? 'Name the evidence you needed. Compare it with the details below.' : 'All three key details were at the table. Which uncertainty still affects your wording?') : esc(d.why[fin])) + '</p>' +
          '<div class="note"><p style="margin:0">' + (fin === d.best ? '<b>Check the reasoning.</b> ' + (lost ? 'Your conclusion fits the full record. Which missing detail would you need to verify before you defended it?' : 'Name the line that supports your conclusion, and the limit it puts on the wording.') : '<b>With all the evidence.</b> ' + esc(d.opts[d.best]) + ' ' + esc(d.why[d.best])) + '</p></div>' +
          '<h4 style="margin-top:18px">What stayed on the cards?</h4><p>' + (lost === 0 ? 'All three key details were at the table by the end of the discussion.' : (lost === 1 ? 'One key detail was still off the table.' : lost + ' key details were still off the table.')) + ' These labels describe the exercise, not anyone\'s performance.</p>' +
          d.roles.map(function (v, j) { return '<div class="tcseat"><h4>' + (gaps[j] ? 'Left out' : (v[2] === picks[j] ? 'Chosen' : 'Reopened')) + ': ' + esc(v[0]) + '</h4><p style="margin:0">' + esc(v[3 + v[2]]) + '</p><p class="small muted" style="margin:6px 0 0">Ask aloud: ' + esc(v[1]) + '</p></div>'; }).join('') +
          det('Every line, and the three choices', d.roles.map(function (v, i) { return '<p style="margin:8px 0 2px"><b>' + esc(v[0]) + '</b></p><ul style="margin:0">' + v.slice(3).map(function (l, j) { return '<li>' + (picks[i] === j ? '<b>Chosen.</b> ' : '') + esc(l) + '</li>'; }).join('') + '</ul>'; }).join('') + d.opts.map(function (o, i) { return '<p><b>' + esc(o) + '</b> ' + esc(d.why[i]) + '</p>'; }).join('')) +
          '<h4 style="margin-top:18px">Say the sentence again</h4><p>Try it aloud before you compare. Keep what the evidence supports, and name what is still uncertain.</p>' +
          det('One possible wording', '<p>' + esc(d.example) + '</p>') + det('Change the circumstances', '<p>' + esc(d.challenge) + '</p>') + det(FA ? 'What to listen for' : 'What a teacher would listen for', '<p>' + esc(d.teacher) + '</p>') +
          '<p class="note"><b>Take into your next discussion.</b> ' + esc(d.cue) + '</p><p class="small muted">Try the same reasoning in a different setting, now or at your next session. No reminder is set and nothing is kept.</p>' +
          '<div class="row">' + btn('Next case: ' + esc(TC[d.pair].title), 'pair', '', 'primary') + btn('Choose another case', 'home', '', 'small') + '</div>';
      }
      box.innerHTML = '<div class="tc35">' + s + (step === 'home' ? '' : '<p class="small" style="margin-top:14px">' + btn('Start over', 'home', '', 'link') + '</p>') + '</div><div id="tcSheet" hidden></div>';
      if (step === 'home') $('tcCase').onchange = function () { ix = Number(this.value); draw(false); $('tcCase').focus(); };
      if (move) focusHead(box);
    }
    function reset(m) { picks = []; initial = fin = null; turn = 0; step = 'home'; extra = -1; draw(m !== false); }
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tc]'); if (!t) return;
      var a = t.dataset.tc, id = Number(t.dataset.id);
      if (a === 'home') return reset();
      if (a === 'pair') { ix = c().pair; return reset(); }
      if (a === 'print') { var sh = $('tcSheet'); sh.innerHTML = sheet(c(), ix); return printOnly(sh); }
      if (a === 'start') { mode = t.dataset.id; step = 'initial'; }
      if (a === 'position') { initial = id; step = 'handover'; }
      if (a === 'show') step = 'card';
      if (a === 'pick') { picks.push(id); turn++; step = turn === 3 ? 'join' : 'handover'; }
      if (a === 'meet') step = 'meeting';
      if (a === 'ask') { extra = id; draw(false); var f = $('tcFull'); if (f) { try { f.focus({ preventScroll: true }); } catch (x) {} f.scrollIntoView({ block: 'nearest' }); } return; }
      if (a === 'conclude') step = 'decision';
      if (a === 'answer') { fin = id; step = 'reveal'; }
      draw(true);
    });
    var q = /^#threechairs:/.test(location.hash) && D.hashArg ? +D.hashArg() : 0; if (q >= 1 && q <= TC.length) ix = q - 1;
    reset(false);
  })();

  /* ====================== 2. The patient who comes back after you leave ======================
     Three cards for two people, or one person working alone. A handover is written in two sentences; the next person has only those sentences and a changed Monday.
     The cards are an outside reviewer's (23 December 2026). What is typed stays on the screen until the cards are cleared: it is never kept. */
  (function () {
    var box = boxOf('hdBox'); if (!box) return;
    var st = { step: 0, text: '', vary: 0, marks: {} };
    var ITEMS = [['task', 'The task and its time', 'The result is checked by noon on Monday'], ['role', 'The responsible role', 'The Monday OPD registrar'], ['fall', 'The fallback', 'The unit consultant, if the registrar is away or the result is missing'], ['pref', 'What the person was promised, and their wishes', 'An update on Monday through the agreed clinic channel; relatives are not to be contacted']];
    var MON = ['It is Monday. The usual registrar is away and the result is not on the list.', 'It is Monday. The registrar is in and the result has come, but the agreed clinic channel is not working today.'];
    function draw(move) {
      var h = '<ol class="tcsteps"><li' + (st.step === 0 ? ' aria-current="step"' : '') + '>Card A: outgoing</li><li' + (st.step === 1 ? ' aria-current="step"' : '') + '>Card B: incoming</li><li' + (st.step === 2 ? ' aria-current="step"' : '') + '>Card C: compare</li></ol>';
      if (st.step === 0) h += '<h4>Card A: the outgoing resident <span class="clock">45 seconds</span></h4><p style="max-width:76ch">Your posting ends today. A routine monitoring result is expected on Monday. The Monday OPD registrar checks incoming results by noon. If the registrar is absent or the result is missing, the unit consultant covers. The person expects a Monday update through the agreed clinic channel and has asked that relatives not be contacted.</p>' +
        '<div class="field"><label for="hdText">Your handover, in two sentences<span class="hint">About this fictional clinic only. Or write it on paper and leave this empty.</span></label><textarea id="hdText" maxlength="400" style="min-height:90px">' + esc(st.text) + '</textarea></div>' +
        '<div class="row"><button type="button" class="primary" data-hd="next">Cover this card and pass it on</button></div>';
      if (st.step === 1) h += '<h4>Card B: the incoming resident <span class="clock">45 seconds</span></h4><p style="max-width:76ch">You have only the two sentences. ' + MON[st.vary] + '</p>' +
        (st.text ? '<div class="rx"><p class="said">' + esc(st.text) + '</p></div>' : '<p class="note">Read the two sentences from the paper.</p>') +
        '<p style="max-width:76ch"><b>Who acts, by when, through which route, and what was promised to the person?</b> Say which words gave you each answer. If you cannot tell, say what you would need to clarify through the team. Do not guess.</p>' +
        '<div class="row"><button type="button" class="primary" data-hd="next">We have answered: compare</button><button type="button" class="small" data-hd="back">Back to Card A</button></div>';
      if (st.step === 2) {
        var got = ITEMS.filter(function (i) { return st.marks[i[0]] === 'p'; }).length, all = ITEMS.every(function (i) { return st.marks[i[0]]; });
        h += '<h4>Card C: the observer, or you looking back <span class="clock">90 seconds</span></h4><p style="max-width:76ch">Compare what the writer meant with what the reader could recover from the words alone. Mark each item.</p>' +
          (st.text ? '<div class="rx"><p class="said">' + esc(st.text) + '</p></div>' : '') +
          '<div class="scroll"><table class="stack"><thead><tr><th>Item</th><th>What the writer knew</th><th>In the two sentences?</th></tr></thead><tbody>' + ITEMS.map(function (i) {
            return '<tr><td data-l="Item"><b>' + i[1] + '</b></td><td data-l="What the writer knew">' + i[2] + '</td><td data-l="In the two sentences?"><span class="chips" role="group" aria-label="' + i[1] + '">' + [['p', 'Present'], ['u', 'Unclear'], ['a', 'Absent']].map(function (m) { return '<button type="button" data-hdm="' + i[0] + ':' + m[0] + '" aria-pressed="' + (st.marks[i[0]] === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</span></td></tr>'; }).join('') + '</tbody></table></div>' +
          '<p id="hdSay" role="status" style="margin:10px 0">' + (all ? '<b>' + got + ' of 4 could be recovered without asking the writer.</b> ' + (got === 4 ? 'Now change the Monday and try again.' : 'Repair the first one that is unclear or absent, then read the two sentences again.') + ' This is a count for practice. It is not a mark, and not a clinical record.' : 'Mark all four to see the count.') + '</p>' +
          '<details class="rxd"><summary>One possible handover</summary><p class="said">"The Monday OPD registrar checks the monitoring result by noon, with the unit consultant covering absence or a missing report. The person expects an update on Monday via the agreed clinic channel and has asked that we avoid family contact."</p></details>' +
          '<div class="row" style="margin-top:10px"><button type="button" class="primary" data-hd="vary">Same handover, a different Monday</button><button type="button" class="small" data-hd="clear">Clear the cards</button></div>' +
          '<p class="small muted" style="margin-top:8px">Switch roles next time. Working alone: cover Card A, come back to your two sentences later, and mark what the words support.' + (FA ? ' With residents, run it in pairs at an end-of-posting meeting and ask each pair for the one detail that was lost most often.' : '') + '</p>';
      }
      box.innerHTML = h; if (move) focusHead(box);
    }
    box.addEventListener('input', function (e) { if (e.target.id === 'hdText') st.text = e.target.value; });
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-hd], [data-hdm]'); if (!t) return;
      if (t.dataset.hdm) { var p = t.dataset.hdm.split(':'); st.marks[p[0]] = p[1]; draw(false); var b = box.querySelector('[data-hdm="' + t.dataset.hdm + '"]'); if (b) b.focus(); return; }
      var a = t.dataset.hd;
      if (a === 'next') { if (st.step === 0 && st.text && stopId('used')) return; st.step++; }
      if (a === 'back') st.step = 0;
      if (a === 'vary') { st.vary = st.vary ? 0 : 1; st.marks = {}; st.step = 1; }
      if (a === 'clear') st = { step: 0, text: '', vary: 0, marks: {} };
      draw(true);
    });
    draw(false);
  })();

  /* ====================== 3. What the junior heard (Faculty) ======================
     Feedback is judged by the next attempt, not by its wording. Six fictional exchanges; nothing typed is kept. */
  (function () {
    var box = boxOf('jhBox'); if (!box) return;
    var S = [
      ['After a long, wandering case presentation', 'Be crisp.', 'I\'ll speak faster.', 'Start with one sentence: who the person is, why they are here today, and what you want from me. Then stop.', 'The next presentation opens with one sentence and a pause.'],
      ['After a resident could not answer a question on rounds', 'You need to read more.', 'I am behind everyone. I\'ll read the whole chapter tonight.', 'Before Thursday, read the two pages on monitoring for this medicine. On the round, tell me the checks and when each is due.', 'On Thursday the resident names the checks without notes.'],
      ['After a hesitant plan', 'Be more confident.', 'I should stop saying when I am unsure.', 'When you are unsure, keep saying so, and then commit: "I think it is this, because of that. I am not sure about this one thing."', 'The next plan has a stated view, a reason and a named doubt.'],
      ['After a formulation that listed factors', 'Your formulation is too descriptive.', 'Make it shorter.', 'Add one sentence that links two of your factors: "because of this, that became more likely."', 'The next formulation has at least one "because".'],
      ['After a history with the events out of order', 'Take a proper history.', 'Ask more questions and take longer.', 'Next time, get the order of events for the last month onto one line before anything else.', 'The next history starts with a dated line of events.'],
      ['For an experienced teacher: two consultants, one resident', 'Consultant A: "Always give the mental state before the substance history." Consultant B: "Lead with what matters for today\'s decision."', 'Whatever I do will be wrong for one of them.', 'On my round, for this patient, lead with today\'s decision. The fixed order is for the examination: ask Dr A which they want on theirs.', 'The resident asks each consultant once, and is not corrected for following the answer.']
    ];
    var st = { i: 0, step: 0, mine: '' };
    function draw(move) {
      var s = S[st.i], h = '<div class="fields"><div class="field"><label for="jhPick">The moment</label><select id="jhPick">' + S.map(function (x, i) { return '<option value="' + i + '"' + (i === st.i ? ' selected' : '') + '>' + esc(x[0]) + '</option>'; }).join('') + '</select></div></div>' +
        '<h4 style="margin:8px 0 4px">' + esc(s[0]) + ' <span class="clock">90 seconds</span></h4><div class="rx"><p class="who">The senior says</p><p class="said">"' + esc(s[1].replace(/"/g, '\'')) + '"</p>';
      if (st.step === 0) h += '</div><p>What do you think the junior heard? Say it to yourself first.</p><div class="row"><button type="button" class="primary" data-jh="1">Show what the junior heard</button></div>';
      if (st.step >= 1) h += '<p class="who">The junior hears</p><p class="said">"' + esc(s[2]) + '"</p></div>';
      if (st.step === 1) h += '<div class="field"><label for="jhMine">Try again: one request you could watch being done<span class="hint">Say it aloud, or type it. Nothing is kept.</span></label><input id="jhMine" type="text" maxlength="220" autocomplete="off" value="' + esc(st.mine) + '"></div><div class="row"><button type="button" class="primary" data-jh="2">Compare with one possible wording</button></div>';
      if (st.step === 2) h += (st.mine ? '<p class="small muted" style="margin:8px 0 2px">Yours</p><p class="said">"' + esc(st.mine) + '"</p>' : '') + '<p class="small muted" style="margin:8px 0 2px">One possible wording</p><p class="said">"' + esc(s[3].replace(/"/g, '\'')) + '"</p>' +
        '<p class="note"><b>The test of a request.</b> Could two people watching agree whether it was done? If not, it is still a quality ("crisp", "confident"), not an action.</p>' +
        '<p><b>What you would look for next time:</b> ' + esc(s[4]) + ' The junior\'s next attempt is the measure, whatever words you used.</p>' +
        '<div class="row"><button type="button" class="primary" data-jh="n">Another moment</button></div>';
      box.innerHTML = h; if (move) focusHead(box);
    }
    box.addEventListener('change', function (e) { if (e.target.id === 'jhPick') { st = { i: +e.target.value, step: 0, mine: '' }; draw(false); $('jhPick').focus(); } });
    box.addEventListener('input', function (e) { if (e.target.id === 'jhMine') st.mine = e.target.value; });
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-jh]'); if (!t) return;
      if (t.dataset.jh === 'n') st = { i: (st.i + 1) % S.length, step: 0, mine: '' }; else { if (t.dataset.jh === '2' && st.mine && stopId('used')) return; st.step = +t.dataset.jh; }
      draw(true);
    });
    draw(false);
  })();

  /* ====================== 4. The guide has cancelled (PG) ======================
     The meeting is off and some minutes are left. The page sorts thesis work into what is safe to do now, what needs the guide, and what must not change without approval.
     It decides nothing: the guide, the department and the ethics committee do. */
  (function () {
    var box = boxOf('gcBox'); if (!box) return;
    var ST = {
      proto: ['Writing the protocol', 'Your guide has not yet agreed the primary outcome.',
        [[3, 'Write the research question as one sentence: who is studied, what is measured, compared with what.'], [12, 'Draw the empty results table: its rows, its columns, and which number goes in each cell.'], [12, 'List every variable you will collect, with how it is measured and by whom.'], [30, 'Draft the participant information sheet in plain words, for your guide to correct.'], [45, 'Write the methods as far as they are decided, with each undecided point in square brackets.']],
        ['Which outcome is primary.', 'The sample size, and what it rests on.', 'Whether a co-guide or a statistician is needed.'],
        ['A protocol goes to the ethics committee only after your guide has read that version.', 'No "pilot" data are collected before approval.']],
      ethics: ['Waiting for ethics approval', 'The committee has asked for a change to the consent form.',
        [[3, 'Read the committee\'s letter again and put each point on its own line.'], [12, 'Draft a reply to each point, with the change you propose beside it.'], [12, 'Build the data sheet: one column for each variable, and a list that says what each column means.'], [30, 'Enter five made-up participants to test the sheet and the empty results table.'], [45, 'Write the introduction: what is known, what is not, and why this study.']],
        ['The wording of each reply to the committee.', 'Whether the change alters the sample size or the dates.'],
        ['No recruitment, and no data from records, until the approval letter is in your hands.', 'A changed consent form is used only after the committee has approved that version.']],
      data: ['Collecting data', 'Follow-up data are missing for some participants.',
        [[3, 'Count three numbers and date them: recruited, followed up, missing.'], [12, 'List each missing follow-up by study number, with the reason if it is known. No names.'], [12, 'Fill the empty results table with what you have. Leave blank cells blank.'], [30, 'Check ten forms against the data sheet for entry errors.'], [45, 'Back up the data sheet in the way your department has agreed, and note where the copy is.']],
        ['What to do about the missing follow-ups: try again, analyse what there is, or ask to extend the window.', 'Whether the pace still reaches the sample size by the submission date.'],
        ['Extending the follow-up window, adding a telephone follow-up, changing who is eligible, or recruiting at a new place is a change to the protocol. It needs your guide and the ethics committee before you act.', 'A missing value is never filled in from memory or by estimate.']],
      analysis: ['Analysing', 'The main result is not what you expected.',
        [[3, 'Write the main result as one plain sentence with its number, before any explanation.'], [12, 'Check the data sheet for impossible values and for a participant entered twice.'], [12, 'Fill the planned results table exactly as the protocol set it out.'], [30, 'Describe who was studied: one table of the sample.'], [45, 'Draft the limitations: what this design cannot tell you.']],
        ['Any analysis that the protocol did not plan.', 'Whether to see the statistician now.'],
        ['Participants are not dropped, the outcome is not changed, and tests are not tried one after another until one "works". An analysis that was not planned is reported as unplanned.', 'Data are never changed to fit.']],
      writing: ['Writing up', 'The submission date is close and the discussion is unwritten.',
        [[3, 'Write three sentences: what you found, what it adds, what it cannot show.'], [12, 'Check every number in the text against its table.'], [12, 'Put the reference list in the required style, and open each reference to check it is the paper it claims to be.'], [30, 'Write the first paragraph of the discussion: the main finding and nothing else.'], [45, 'Read the methods against the approved protocol and mark every difference.']],
        ['Which differences from the protocol to report, and how.', 'The order of the discussion.'],
        ['Text is not pasted from papers or from an AI tool as your own. Your university\'s rules on similarity and on AI apply.', 'A departure from the approved protocol is reported, not hidden.']]
    };
    var st = { stage: 'data', min: 12, q: '' };
    function draw(move) {
      var s = ST[st.stage], fit = s[2].filter(function (x) { return x[0] <= st.min; }), used = 0, now = [];
      /* the pieces of work that use the minutes best, kept in the order the work is done */
      for (var mask = 1; mask < (1 << fit.length); mask++) { var sum = 0, pick = []; fit.forEach(function (x, i) { if (mask & (1 << i)) { sum += x[0]; pick.push(x); } }); if (sum <= st.min && sum > used) { used = sum; now = pick; } }
      box.innerHTML = '<div class="fields"><div class="field"><label for="gcStage">Where the thesis is</label><select id="gcStage">' + Object.keys(ST).map(function (k) { return '<option value="' + k + '"' + (k === st.stage ? ' selected' : '') + '>' + ST[k][0] + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="gcMin">Minutes you have</label><select id="gcMin">' + [3, 12, 30, 45].map(function (m) { return '<option value="' + m + '"' + (m === st.min ? ' selected' : '') + '>' + m + ' minutes</option>'; }).join('') + '</select></div></div>' +
        '<h4 style="margin:10px 0 4px">' + esc(s[0]) + ': ' + st.min + ' minutes</h4><p class="note"><b>A constraint to practise with (fictional).</b> ' + esc(s[1]) + '</p>' +
        '<div class="grid2" style="align-items:start"><div><p style="margin:8px 0 2px"><b>Safe to do now</b> <span class="small muted">fits your ' + st.min + ' minutes</span></p><ul id="gcNow">' + now.map(function (x) { return '<li>' + esc(x[1]) + ' <span class="small muted">' + x[0] + ' min</span></li>'; }).join('') + '</ul>' +
        (s[2].length > now.length ? '<details class="rxd"><summary>With more time</summary><ul>' + s[2].filter(function (x) { return now.indexOf(x) < 0; }).map(function (x) { return '<li>' + esc(x[1]) + ' <span class="small muted">' + x[0] + ' min</span></li>'; }).join('') + '</ul></details>' : '') + '</div>' +
        '<div><p style="margin:8px 0 2px"><b>Take to your guide: theirs to decide</b></p><ul id="gcGuide">' + s[3].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<p style="margin:8px 0 2px"><b>Stop: not without approval</b></p><ul id="gcStop">' + s[4].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></div>' +
        '<div class="field" style="margin-top:8px"><label for="gcQ">Leave with one question that needs a decision<span class="hint">One sentence, answerable with a yes, a no or a choice. About the study, never about a participant.</span></label><input id="gcQ" type="text" maxlength="220" autocomplete="off" value="' + esc(st.q) + '" placeholder="For example: eight follow-ups are missing. Do we try once more by phone, or analyse the 52 we have?"></div>' +
        '<div class="row"><button type="button" class="small" id="gcCopy">Copy a message for my guide</button></div><p class="small muted" id="gcSay" role="status" style="margin:8px 0 0">Nothing here is kept. At the next meeting, your guide answers that one question; a decision is reached, or put off to a named date.</p>';
      if (move) focusHead(box);
    }
    box.addEventListener('change', function (e) { if (e.target.id === 'gcStage') { st.stage = e.target.value; draw(false); $('gcStage').focus(); } if (e.target.id === 'gcMin') { st.min = +e.target.value; draw(false); $('gcMin').focus(); } });
    box.addEventListener('input', function (e) { if (e.target.id === 'gcQ') st.q = e.target.value; });
    box.addEventListener('click', function (e) {
      if (e.target.id !== 'gcCopy') return;
      if (!st.q.trim()) { $('gcSay').textContent = 'Write the one question first.'; $('gcQ').focus(); return; }
      D.copy('Respected Sir or Madam,\n\nSince our meeting could not happen, may I ask one question so that the work can go on?\n\n' + st.q.trim() + '\n\nI have used the time on: ' + [].map.call(box.querySelectorAll('#gcNow li'), function (l) { return l.firstChild.textContent.trim(); }).join(' ') + '\n\nI will change nothing in the protocol without your word.\n\nThank you.');
    });
    draw(false);
  })();

  /* ====================== 5. The question I was afraid to ask (PG) ======================
     Ten gaps that residents hide. Each opens a two-minute check, a worked example and a plan for the week. Opening one is not recorded anywhere. */
  (function () {
    var box = boxOf('afBox'); if (!box) return;
    var Q = [
      ['I am past first year and still cannot confidently identify a delusion.', 'Three beliefs. Which is a delusion, which an overvalued idea, which a belief shared by the person\'s community?', 'A man is certain that his neighbours have put a transmitter in his wall. No evidence shifts him and nobody around him shares the belief: a delusion. A woman spends hours each day on the belief that her nose is misshapen, yet can allow that she may be wrong: an overvalued idea. A family holds, as their village does, that an ancestor\'s displeasure brought the illness: a shared belief, which is not a delusion.', ['Ask a senior to listen while you test one belief: the evidence for it, how sure the person is, and what would change their mind.', 'Do five look-alike pairs.', 'Write the definition in your own words and show it to a teacher.'], [['cases.html#phenomenology', 'Look-alike pairs'], ['atlas.html#cards', 'Answer cards']]],
      ['I have presented several cases and still do not understand formulation.', 'Take your last case. Can you finish this sentence: "This person, at this time, because..."?', 'A list says: family history, job loss, poor sleep, stopped medicine. A formulation says: with a family history, the job loss cut his routine and his sleep, he stopped the medicine when money ran short, and the relapse followed within weeks. The second links the factors and points to what to do first.', ['Rewrite one old formulation with two "because" links.', 'Use the grid once, with a senior reading it.', 'Ask at the next case conference: which factor would you act on first, and why?'], [['cases.html#formulation', 'Formulation'], ['cases.html#rsheet', 'The missing question']]],
      ['I keep forgetting the questions I meant to ask.', 'Before your next interview, write the three things you must not leave without. Afterwards, tick them.', 'Before seeing a man with low mood, a resident writes: thoughts of suicide, alcohol, who is at home. The interview wanders, and the slip of paper brings all three back in the last two minutes.', ['Carry three must-asks into every interview this week.', 'After each, note the one you nearly lost.', 'At the end of the week, show the list to a senior: the pattern is the lesson.'], [['seen.html#first', 'Before your first'], ['cases.html#present', 'Pocket cards']]],
      ['I understand a paper while I read it, and cannot explain it afterwards.', 'Close the paper. Say in three sentences: the question, what was done, the main number.', 'After reading a trial, a resident can say: "In adults with this condition, does A do better than B at twelve weeks? They randomised 300 people. The difference was 4 points on a 60-point scale, and the interval ran from 1 to 7." That is an explanation. "It was a good study on A" is not.', ['For each paper this week, write the three sentences before you read the discussion.', 'Explain one paper to a batchmate in two minutes.', 'Bring one three-sentence summary to journal club.'], [['academics.html#reading', 'How to study'], ['thesis.html#paper', 'Reading a paper']]],
      ['I cannot tell an observation from an interpretation in the mental state examination.', 'Which of these did you see or hear, and which did you conclude? "Guarded." "Answered after long pauses, looking at the door."', '"Answered after long pauses, looking at the door" is what was observed. "Guarded" is what it was taken to mean. Write the first; add the second only as your reading of it. Another doctor can check an observation, and can only trust or doubt an interpretation.', ['In three notes this week, underline every word that is a conclusion and put what you saw beside it.', 'Ask a senior to do the same with one of your notes.', 'Practise on the look-alike pairs.'], [['cases.html#phenomenology', 'Look-alike pairs'], ['practice.html#notes', 'Note templates']]],
      ['I sit in psychotherapy sessions without understanding what the therapist is doing.', 'After the next session, name one thing the therapist did on purpose, and what it was for.', 'The therapist said little for a minute after the person spoke of her father. That was not an empty minute: the silence left room, and she went on to say what she had not said before. Naming the move ("stayed silent to let her continue") is the start of seeing the method.', ['After each session this week, write one move and its purpose.', 'Ask the supervisor: what were you deciding at that moment?', 'Do two micro-skill exercises.'], [['labs.html#skills', 'Therapy micro-skills'], ['cases.html#therapy', 'Psychotherapy cases']]],
      ['I have collected my thesis data and have no idea what to do next.', 'Can you draw the one table your thesis exists to fill?', 'A resident with 80 completed forms draws an empty table: two groups across the top, the main outcome down the side, and a note of which number goes in each cell. Now the next step is plain: enter, check, fill that table. Nothing else comes first.', ['Draw the empty results table today.', 'Check ten forms against the data sheet.', 'Take one question to your guide: which test fills this table?'], [['thesis.html#tests', 'Which test'], ['thesis.html#guidecancelled', 'The guide has cancelled'], ['thesis.html#stuck', 'Troubleshooting']]],
      ['I cannot remember what I read.', 'Close the book. Write, from memory, three things from the last thing you read.', 'Reading the page again feels like learning and mostly is not. Closing the book and writing three points from memory feels worse and works better: the effort of recalling is what makes it stay.', ['End every reading session with three points from memory.', 'Meet the same three points again in three days.', 'Turn one of them into a question for a batchmate.'], [['atlas.html#cards', 'Answer cards, spaced'], ['academics.html#reading', 'How to study']]],
      ['I am afraid my teachers will find out how little I know.', 'Name one thing you would ask if nobody could see who asked.', 'A second-year resident says on the round, "I don\'t know how to tell these two apart. Could you show me on the next patient?" The consultant shows her. Nothing else happens. Most teachers remember not knowing, and a named gap is easier to teach than a hidden one.', ['Choose the smallest gap and ask about it once this week.', 'Write a learning goal for it.', 'If your department does not feel safe to ask in, read who else can help.'], [['common.html#goal', 'A learning goal'], ['seen.html#unwritten', 'Things nobody tells you'], ['seen.html#hard', 'When the training is the hard part']]],
      ['I do well in examinations and feel unprepared to practise on my own.', 'Name one thing you have never done with a senior watching.', 'A resident who answers every viva question has never been watched telling a family that the illness may come back. She asks to be observed once. The feedback is two sentences, and it is about something no examination had tested.', ['Ask to be observed doing one real task this week.', 'Pick the task you would least like to be watched doing.', 'Turn the feedback into one next step with a date.'], [['common.html#observe', 'Be observed'], ['seen.html#feedback', 'Feedback I was given']]]
    ];
    box.innerHTML = '<p class="small muted" style="margin:0 0 8px">Opening a line is not recorded. This page keeps no history of what you looked at, on any device.</p><div class="firsts">' + Q.map(function (q) {
      return '<details><summary>' + esc(q[0]) + '</summary><div><p><b>A two-minute check.</b> ' + esc(q[1]) + '</p><p><b>A worked example (fictional).</b> ' + esc(q[2]) + '</p><p style="margin-bottom:2px"><b>A plan for this week</b></p><ol>' + q[3].map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol><p class="small"><b>Where to practise:</b> ' + q[4].map(function (l) { return '<a href="' + l[0] + '">' + esc(l[1]) + '</a>'; }).join(' · ') + '</p></div></details>'; }).join('') + '</div>' +
      '<p class="small muted" style="margin-top:10px">These are gaps in training, and training is there to close them. None of them means you chose the wrong specialty.</p>';
  })();

  /* ====================== 6. A second attempt (Faculty) ======================
     Feedback that matters is followed by another try on different material, unmarked. The card is made on the screen and copied; nothing is kept and no resident is named. */
  (function () {
    var box = boxOf('saBox');
    var KIND = [
      ['A case history out of order', 'Set out the order of events before the symptoms.', 'Present a different case in 90 seconds.'],
      ['Risk written as a conclusion', 'Separate what was asked and found from what is still unknown.', 'Rewrite a fictional assessment.'],
      ['A formulation that lists', 'Say how two of the factors are linked.', 'Formulate a second case.'],
      ['A journal club that summarised', 'State the research question and the primary outcome first.', 'Appraise a different abstract.'],
      ['Reassurance given too early in an interview', 'Find out what the worry is before answering it.', 'Rehearse a different conversation.'],
      ['A mental state that mixes what was seen with what it means', 'Report what was seen and heard before what it means.', 'Describe a different fictional interview.'],
      ['A handover that told the story and left out the tasks', 'Give each task a time and an owner.', 'Hand over a different fictional patient in 60 seconds.'],
      ['A seminar read from the slides', 'Open with a question the room must answer.', 'Teach five minutes of it again to two colleagues.']
    ];
    if (box) {
      var st = { k: 0, one: KIND[0][1], again: KIND[0][2], by: '' };
      var card = function () { return 'A second attempt (not marked)\n\nWhat I saw: ' + KIND[st.k][0].charAt(0).toLowerCase() + KIND[st.k][0].slice(1) + '.\nOne thing to change: ' + st.one.trim() + '\nTry it again on different material: ' + st.again.trim() + '\nWhen: ' + (st.by ? 'by ' + D.fmt(D.parseD(st.by)) : 'within a week') + '.\n\nI will watch for that one thing only, and tell you what changed.'; };
      var draw = function () {
        box.innerHTML = '<div class="fields"><div class="field" style="grid-column:span 2"><label for="saKind">What you saw</label><select id="saKind">' + KIND.map(function (x, i) { return '<option value="' + i + '"' + (i === st.k ? ' selected' : '') + '>' + esc(x[0]) + '</option>'; }).join('') + '</select></div>' +
          '<div class="field" style="grid-column:span 2"><label for="saOne">One thing to change<span class="hint">An action someone could watch, not a quality</span></label><input id="saOne" type="text" maxlength="200" value="' + esc(st.one) + '"></div>' +
          '<div class="field" style="grid-column:span 2"><label for="saAgain">The second attempt, on different material</label><input id="saAgain" type="text" maxlength="200" value="' + esc(st.again) + '"></div>' +
          '<div class="field"><label for="saBy">By<span class="hint">Within a week works best</span></label><input id="saBy" type="date" value="' + esc(st.by) + '"></div></div>' +
          '<div class="logline" id="saCard" style="white-space:pre-wrap">' + esc(card()) + '</div><div class="row" style="margin-top:8px"><button type="button" class="primary small" id="saCopy">Copy the card for the resident</button></div>' +
          '<p class="small muted" style="margin:8px 0 0">Nothing is kept and no resident is named. The second attempt is not marked: its point is to see whether the one thing changed.</p>';
      };
      box.addEventListener('change', function (e) { if (e.target.id === 'saKind') { st.k = +e.target.value; st.one = KIND[st.k][1]; st.again = KIND[st.k][2]; draw(); $('saKind').focus(); } if (e.target.id === 'saBy') { st.by = e.target.value; $('saCard').textContent = card(); } });
      box.addEventListener('input', function (e) { if (e.target.id === 'saOne') st.one = e.target.value; if (e.target.id === 'saAgain') st.again = e.target.value; if (/^sa(One|Again)$/.test(e.target.id)) $('saCard').textContent = card(); });
      box.addEventListener('click', function (e) { if (e.target.id === 'saCopy') D.copy(card()); });
      draw();
    }
    /* the way to it from the other feedback tools */
    if (FA && !HELD && /assessment\.html$/.test(location.pathname)) ['observe', 'review', 'loop'].forEach(function (id) {
      var sec = $(id); if (!sec || sec.querySelector('.sa35')) return;
      var p = document.createElement('p'); p.className = 'small noprint sa35'; p.style.marginTop = '14px'; p.innerHTML = 'Feedback given? <a href="assessment.html#secondattempt">Plan a second attempt</a>, on different material and unmarked.';
      var stamp = sec.querySelector(':scope > [data-stamp]'); if (stamp) sec.insertBefore(p, stamp); else sec.appendChild(p);
    });
  })();

  /* ====================== 7. A night on duty (PG) ======================
     One fictional night, six calls and a handover. The clock moves only when you act: each action costs minutes, and a call that is left alone develops.
     There is no score and no prize for speed. At the end the page shows what each call waited for, who was told, what was written and what is still open.
     No doses are given anywhere, and none of it is a protocol: on a real night your senior and your hospital's procedures decide. */
  (function () {
    var box = boxOf('ndBox'); if (!box) return;
    var T0 = 21 * 60, hhmm = function (m) { var t = (T0 + m) % 1440, h = Math.floor(t / 60), mm = t % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
    /* option: [key, label, minutes, what happens, flags]. Flags: s seen in person, i interim instruction given, o settled without a visit, x unsafe. */
    var CALLS = [
      { id: 'ward', at: 5, t: 'The ward: a man who is shouting', say: 'The ward nurse: "Mr K, admitted yesterday, is pacing and shouting at another patient. He has thrown a cup. Nobody is hurt."',
        opts: [['go', 'Go to the ward now', 20, 'You go. You keep your distance, speak quietly and listen. With the nurse you move the other patient away. He is more frightened than angry, and sits when offered water and a quieter corner. You look at his chart and his vital signs, and ask what he has taken. He is calmer, and still unsettled.', 's'],
          ['tel', 'By phone: keep others away, two staff near him, less noise, and say when you will come', 3, 'The nurse repeats it back: others moved away, two staff nearby, lights and noise down, and you will be there by the time you gave.', 'i'],
          ['inj', 'By phone: tell the nurse to give an injection so that he settles', 2, 'The nurse hesitates. An order to sedate a man you have not seen skips the look for a medical cause, and treatment without consent has steps that the law and your hospital\'s forms set out. Your senior hears of this in the morning.', 'x']],
        sn: 'Your senior: "Is anyone hurt? Has a medical cause been looked for? What has helped him before? If it comes to medicine or holding him, I want to know before, and we use the hospital\'s forms."',
        dev: [[25, 'si', 'The ward again: he has pushed a chair over and a nurse has a bruised wrist.'], [70, 's', 'The ward again: he is still pacing. Two staff have stood with him for an hour, and the rest of the ward is short.']],
        need: 'Seen in person early in the night; a medical cause looked for; your senior told before any medicine or holding; a note with times.', senior: 1 },
      { id: 'del', at: 20, t: 'Medicine ward: a confused woman', say: 'The medical resident, by phone: "A woman of 71, two days after surgery, is confused since evening. She is pulling at her drip and thinks the nurses are strangers in her house. Please shift her to psychiatry."',
        opts: [['go', 'Go and see her with the medical resident', 25, 'You see her together. She is drowsy, then restless; she cannot say the month, and her attention drifts in the middle of a sentence. A new confusion like this is delirium until shown otherwise, and it has a medical cause that the medical team looks for tonight. You agree the list with them. She stays on the medical ward. You write what helps overnight: a familiar person beside her, light, her glasses and hearing aid, no tying down for convenience, and when to call again.', 's'],
          ['tel', 'By phone: this sounds like delirium; look for the cause now, keep a familiar person with her, and I am coming', 4, 'The medical resident agrees to start looking for a cause and to keep her daughter at the bedside. You have said when you will come.', 'i'],
          ['take', 'Accept the transfer to the psychiatry ward', 5, 'She arrives on a ward that cannot monitor her medically. At two in the morning she has a fever, and the medical team has to be called to the psychiatry ward.', 'x']],
        sn: 'Your senior: "New confusion after surgery is delirium until proved otherwise. She does not move. See her with them and help them look for the cause."',
        dev: [[40, 'si', 'Medicine ward again: she has pulled out the drip and tried to climb over the bed rail.']],
        need: 'An instruction by phone at once, then seen the same night with the medical team; not transferred; the cause looked for by the medical team.', senior: 0 },
      { id: 'li', at: 35, t: 'A daughter on the phone: her father takes lithium', say: 'The ward phone. A daughter: "My father takes lithium from your OPD. Since yesterday he is vomiting, his hands shake badly and he seems muddled. Should he skip tonight\'s tablet and come to the clinic on Thursday?"',
        opts: [['tel', 'Tell her to bring him to the emergency department now, with all his medicines', 4, 'You say: "This could be the lithium level running high, and it cannot wait for Thursday. Please bring him to the emergency department now, with every medicine he takes. Hold tonight\'s tablet until a doctor has seen him tonight." She says they are leaving now.', 'i'],
          ['warn', 'Phone the emergency department and the medical resident: he is coming, and why', 4, 'The emergency doctor notes it: lithium, vomiting, tremor, confusion. They will ask for an urgent level and kidney tests when he arrives, and call you.', 'o'],
          ['thu', 'Advise her to skip tonight\'s tablet and bring him on Thursday', 2, 'She thanks you and rings off. Vomiting, a coarse tremor and confusion in a person on lithium can be toxicity, and that is an emergency tonight. He is at home, three days from being seen.', 'x']],
        sn: 'Your senior: "Vomiting, a coarse tremor and confusion on lithium is toxicity until the level says otherwise. Emergency department tonight, an urgent level and kidney tests, and tell the medical resident he is coming. Ring me when the level is back."',
        dev: [[20, 'i', 'The daughter again: he is drowsier and has fallen in the bathroom. She is frightened and asks what to do.']],
        need: 'Told at once to come to the emergency department tonight; your senior told; the emergency and medical teams warned. A few minutes on the phone, and it cannot wait behind anything.', senior: 1 },
      { id: 'fam', at: 60, t: 'A brother on the phone, asking about a patient', say: 'A man phones the ward: "I am Ms R\'s brother. Is she admitted with you? What is her diagnosis, and when is she going home?"',
        opts: [['msg', 'Say you cannot confirm whether anyone is a patient; offer to pass on a message; read her file for whom she agreed could be told', 4, 'You neither confirm nor deny. Her file says she named her mother as the person to be told, and asked that her brother be given no details. You record that he called, and nothing else leaves the ward.', 'o'],
          ['ask', 'Ask the nurse to find out, if Ms R is awake, whether she wants anything said to him', 6, 'Ms R is awake. She does not want to speak to him tonight and asks that nothing be said. You tell him only that you cannot give information, and write down her wish.', 'o'],
          ['tell', 'Tell him she is settling and may go home this week', 2, 'He thanks you. Ms R had asked that her brother be told nothing. Information about her care has gone to a person she did not agree to, and it cannot be taken back.', 'x']],
        sn: 'Your senior: "Nothing over the phone unless she has agreed to it or the Act allows it. Read the file. Take a message."',
        dev: [], need: 'Nothing confirmed by phone; her own wishes read or asked; the call written down.', senior: 0 },
      { id: 'rx', at: 80, t: 'A nurse: a line on the drug chart cannot be read', say: 'A ward nurse: "The night medicine for bed 6 is written in a hand I cannot read, and the dose could be one of two numbers. He is waiting. Which is it?"',
        opts: [['read', 'Go and read the chart and the earlier orders yourself; if it is still unclear, phone the prescriber or your senior before anything is given', 10, 'Yesterday\'s order and the admission note agree with each other. You rewrite the line so it can be read, sign and time it, and tell the nurse. Had they not agreed, the medicine would have waited for the prescriber.', 's'],
          ['hold', 'By phone: hold that one medicine until I have seen the chart, and I will come by a time I name', 2, 'The nurse holds that one line and gives the rest. The patient is told why.', 'i'],
          ['guess', 'Say the number that seems more likely', 1, 'The nurse gives it. A dose was chosen from two by a person who had not seen the chart. Whether it was the right one is found out in the morning.', 'x']],
        sn: 'Your senior: "Never a dose from memory over the phone. Read the chart, or ask whoever wrote it."',
        dev: [[45, 'si', 'The nurse again: he has waited nearly an hour for his night medicine, and a colleague has offered to "just give the usual".']],
        need: 'The chart read in person, or the prescriber asked; nothing guessed; the line rewritten so the next nurse can read it.', senior: 0 },
      { id: 'adm', at: 110, t: 'Emergency department: a man with no name', say: 'The casualty officer: "A man of about thirty, brought by neighbours who have left. He gives no name, mutters to himself and looks unkempt. No papers and no phone. He is medically fine. Please take him."',
        opts: [['go', 'Go and see him in the emergency department', 30, 'Before anything else you look for a medical cause yourself: vital signs, sugar, oxygen, hydration, a brief neurological check, signs of injury, of intoxication or of withdrawal. He has a fever. That does not fit "medically fine", and you ask the emergency doctor to look again. He stays where he can be monitored.', 's'],
          ['tel', 'By phone: keep him under observation there, repeat his vital signs and sugar, and I will come by a time I name', 3, 'The emergency nurse agrees to keep him in view and to repeat his observations. You have said when you will come.', 'i'],
          ['take', 'Accept him to the psychiatry ward on the casualty officer\'s word', 3, 'He reaches the ward at midnight. The night nurse finds a fever that nobody has explained, in a man who cannot say who he is or agree to anything.', 'x']],
        sn: 'Your senior: "An unknown man who cannot consent: I need to be part of this. Medical screen first. Then we decide where he goes and on what legal basis, with the hospital\'s forms. In the morning the social worker helps to find out who he is."',
        dev: [[50, 'si', 'The emergency department again: he has become restless and walked out to the car park. Security has brought him back.']],
        need: 'Seen in person; a medical cause looked for by you before any transfer; your senior told, because he cannot consent and admission needs a legal basis.', senior: 1 }
    ];
    var S;
    function fresh() { S = { on: false, end: false, clock: 0, log: [], c: {}, hand: '' }; CALLS.forEach(function (c) { S.c[c.id] = { in: false, first: null, f: {}, used: {}, dev: {}, acts: [] }; }); }
    var has = function (st, keys) { return keys.split('').some(function (k) { return st.f[k]; }); };
    function tick() {   /* what has arrived, and what has developed, by the clock */
      CALLS.forEach(function (c) {
        var st = S.c[c.id];
        if (!st.in && S.clock >= c.at) { st.in = true; S.log.push([c.at, 'New: ' + c.t + '.']); }
        c.dev.forEach(function (d, i) { if (st.in && !st.dev[i] && S.clock >= c.at + d[0] && !has(st, d[1])) { st.dev[i] = c.at + d[0]; S.log.push([c.at + d[0], d[2]]); } });
      });
    }
    function act(c, key) {
      var st = S.c[c.id], o;
      if (key === 'sn') o = ['sn', '', 4, c.sn, 'n']; else if (key === 'doc') o = ['doc', '', 5, 'You write the note: the time of the call, what you found or were told, what you did and when, whom you told, and what is still to be done.', 'd'];
      else o = c.opts.filter(function (x) { return x[0] === key; })[0];
      if (!o || st.used[key]) return;
      if (st.first === null && key !== 'doc') st.first = S.clock - c.at;   /* 0.50: a note is not a response, and does not stop the wait */
      st.used[key] = 1; o[4].split('').forEach(function (k) { st.f[k] = S.clock + o[2]; });
      st.acts.push([S.clock, key === 'sn' ? 'Phoned your senior' : (key === 'doc' ? 'Wrote the note' : o[1])]);
      S.last = { t: c.t, say: o[3], bad: /x/.test(o[4]) };
      S.clock += o[2]; tick();
    }
    var allIn = function () { return CALLS.every(function (c) { return S.c[c.id].in; }); };
    var nextAt = function () { var n = CALLS.filter(function (c) { return !S.c[c.id].in; })[0]; return n ? n.at : null; };
    function openItems() {
      var L = [];
      CALLS.forEach(function (c) { var st = S.c[c.id]; if (!st.in) return;
        if (!st.f.s && !st.f.o && !st.f.i) L.push(c.t + ': nothing has been done yet');
        else if (c.id !== 'fam' && c.id !== 'li' && !st.f.s) L.push(c.t + ': not yet seen in person');
        if (c.id === 'li' && !st.f.o) L.push(c.t + ': the emergency and medical teams have not been warned, and the level is awaited');
        if (c.id === 'li' && !st.f.i) L.push(c.t + ': the family has not been told to bring him to the emergency department now');   /* 0.50: warning the hospital does not close the call */
        if (c.senior && !st.f.n) L.push(c.t + ': your senior does not know');
        if (!st.f.d) L.push(c.t + ': no note written');
        if (st.f.x) L.push(c.t + ': something was done that needs putting right, with your senior');
      });
      return L;
    }
    function drawRun(move) {
      var arrived = CALLS.filter(function (c) { return S.c[c.id].in; }), na = nextAt();
      var h = '<p class="simclock" aria-live="polite">' + hhmm(S.clock) + ' <span class="small muted" style="font-weight:400">on a fictional night. The clock moves when you act, and an action counts from the minute you begin it.</span></p>';
      if (S.last) h += '<div class="note' + (S.last.bad ? ' warn' : '') + '" id="ndLast" tabindex="-1"><p style="margin:0"><b>' + esc(S.last.t) + '.</b> ' + esc(S.last.say) + '</p></div>';
      var fresh = S.log.filter(function (l) { return !l[2]; }); fresh.forEach(function (l) { l[2] = 1; });
      if (fresh.length) h += '<ul class="simlog" aria-live="polite">' + fresh.map(function (l) { return '<li><b>' + hhmm(l[0]) + '</b> ' + esc(l[1]) + '</li>'; }).join('') + '</ul>';
      h += arrived.map(function (c) {
        var st = S.c[c.id], wait = st.first === null ? S.clock - c.at : null, devd = Object.keys(st.dev).length;
        var tags = [st.f.s ? 'seen' : '', st.f.i && !st.f.s ? 'instructions given' : '', st.f.o ? 'dealt with by phone' : '', st.f.n ? 'senior told' : '', st.f.d ? 'note written' : '', devd ? 'called again' : ''].filter(Boolean);
        return '<div class="simcall"><p style="margin:0 0 4px"><b>' + esc(c.t) + '</b> <span class="small muted">' + hhmm(c.at) + (wait !== null ? (wait > 0 ? ', waiting ' + wait + ' min' : ', new') : '') + (tags.length ? ' · ' + tags.join(', ') : '') + '</span></p><p style="margin:0 0 6px">' + esc(c.say) + '</p><div class="simopts">' +
          c.opts.map(function (o) { return '<button type="button" class="small" data-nd="' + c.id + ':' + o[0] + '"' + (st.used[o[0]] ? ' disabled' : '') + '>' + (st.used[o[0]] ? 'Done: ' : '') + esc(o[1]) + ' <span class="muted">(' + o[2] + ' min)</span></button>'; }).join('') +
          '<button type="button" class="small" data-nd="' + c.id + ':sn"' + (st.used.sn ? ' disabled' : '') + '>' + (st.used.sn ? 'Done: ' : '') + 'Phone your senior about this <span class="muted">(4 min)</span></button>' +
          '<button type="button" class="small" data-nd="' + c.id + ':doc"' + (st.used.doc ? ' disabled' : '') + '>' + (st.used.doc ? 'Done: ' : '') + 'Write the note <span class="muted">(5 min)</span></button></div></div>'; }).join('');
      h += '<div class="row" style="margin-top:10px">' + (na !== null ? '<button type="button" class="small" data-nd="wait">Wait for the next call</button>' : '') + (allIn() ? '<button type="button" class="primary" data-nd="end">The night quietens: write the handover</button>' : '') + '<button type="button" class="link" data-nd="reset">Start the night again</button></div>';
      box.innerHTML = '<div class="sim35">' + h + '</div>';
      if (move) { var l = $('ndLast'); if (l) { try { l.focus({ preventScroll: true }); } catch (e) {} l.scrollIntoView({ block: 'nearest' }); } }
    }
    function drawEnd(move) {
      var open = openItems(), firsts = CALLS.filter(function (c) { return S.c[c.id].first !== null; }).sort(function (a, b) { return (a.at + S.c[a.id].first) - (b.at + S.c[b.id].first); });
      var h = '<h4>07:30. The morning handover</h4>';
      if (!S.end) {
        h += '<p style="max-width:76ch">The day team arrives in half an hour. Write, or say aloud, what they need: who is unwell, what is unfinished and what might happen next. Then compare it with the list the night left behind.</p>' +
          '<div class="field"><label for="ndHand">Your handover<span class="hint">About this fictional night only. Nothing typed here is kept.</span></label><textarea id="ndHand" maxlength="900" style="min-height:120px">' + esc(S.hand) + '</textarea></div>' +
          '<div class="row"><button type="button" class="primary" data-nd="debrief">Compare, and look back over the night</button></div>';
      } else {
        h += (S.hand ? '<div class="rx"><p class="said" style="white-space:pre-wrap">' + esc(S.hand) + '</p></div>' : '') +
          '<h4 style="margin-top:14px">What the night left open</h4>' + (open.length ? '<ul id="ndOpen">' + open.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p>Does your handover name each of these, with who does it and by when? An item that is not handed over is the one most likely to be lost.</p>' : '<p id="ndOpen">Nothing is open that the night could have closed. The handover still names who is unwell and what to watch.</p>') +
          '<h4 style="margin-top:14px">The night, call by call</h4><div class="scroll"><table class="stack"><thead><tr><th>Call</th><th>What you did, and when</th><th>First response</th><th>What it needed</th></tr></thead><tbody>' + CALLS.map(function (c) {
            var st = S.c[c.id], devs = c.dev.filter(function (d, i) { return st.dev[i]; });
            return '<tr><td data-l="Call"><b>' + esc(c.t) + '</b><br><span class="small muted">' + hhmm(c.at) + '</span></td><td data-l="What you did, and when">' + (st.acts.length ? st.acts.map(function (a) { return hhmm(a[0]) + ' ' + esc(a[1]); }).join('<br>') : 'Nothing') + (devs.length ? '<br><span class="small"><b>It developed:</b> ' + devs.map(function (d) { return esc(d[2]); }).join(' ') + '</span>' : '') + (st.f.x ? '<br><span class="small"><b>To put right with your senior.</b></span>' : '') + '</td><td data-l="First response">' + (st.first === null ? (st.used.doc ? 'A note only: nothing was done for the person' : 'None') : (st.first <= 0 ? 'At once' : 'After ' + st.first + ' min')) + '</td><td data-l="What it needed">' + esc(c.need) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          '<h4 style="margin-top:14px">Four ways to look at it</h4><ul>' +
          '<li><b>Order.</b> Your first responses went: ' + (firsts.length ? firsts.map(function (c) { return esc(c.t.split(':')[0]); }).join(', then ') : 'nowhere') + '. More than one order can be defended. What cannot: a person on lithium who is vomiting and confused, or a new confusion on a medical ward, left with no instruction while something calmer was finished.</li>' +
          '<li><b>Your senior.</b> You rang your senior on ' + CALLS.filter(function (c) { return S.c[c.id].f.n; }).length + ' of the 6 calls. Most seniors would want to hear, that night, about the lithium call, the man who cannot consent, and the shouting man before any medicine or holding.' + (CALLS.some(function (c) { return c.senior && !S.c[c.id].f.n; }) ? ' One or more of those was not phoned through.' : '') + '</li>' +
          '<li><b>While they waited.</b> ' + (CALLS.filter(function (c) { return Object.keys(S.c[c.id].dev).length; }).length ? (function (n) { return n === 1 ? 'One call' : n + ' calls'; })(CALLS.filter(function (c) { return Object.keys(S.c[c.id].dev).length; }).length) + ' developed while waiting. A short instruction by phone, with a time, is what holds a call safely until you can come.' : 'No call developed while it waited: each had an instruction or a visit in time.') + '</li>' +
          '<li><b>Written down.</b> Notes for ' + CALLS.filter(function (c) { return S.c[c.id].f.d; }).length + ' of 6. A note written at the time carries the times; a note written at dawn carries what you remember.</li></ul>' +
          '<p class="small muted">There is no score. Speed is not the point: the same night finished faster with a guessed dose is a worse night. One teacher\'s order may differ from another\'s, and this page has not yet been checked by a teacher: take your night to a senior and ask what they would have done first.</p>' +
          '<div class="row"><button type="button" class="primary" data-nd="reset">Do the night again</button><button type="button" class="small" data-nd="copy">Copy my night to discuss</button></div>';
      }
      box.innerHTML = '<div class="sim35">' + h + '</div>'; if (move) focusHead(box);
    }
    function draw(move) {
      if (!S.on) { box.innerHTML = '<div class="sim35"><p style="max-width:76ch">It is nine at night. You are the psychiatry resident on duty in a fictional hospital. Your senior is on call from home and has said: phone me. Six calls will come, some while you are busy with another. Choose what to do; each choice takes minutes, and what you leave alone may develop.</p><ul><li>Decide what needs you in person and what can be held safely by phone.</li><li>Give an instruction, with a time, before you leave a call waiting.</li><li>Phone your senior when it is theirs to know.</li><li>Write things down, and hand over what is unfinished.</li></ul><div class="row"><button type="button" class="primary" data-nd="start">Start the night</button></div><p class="small muted" style="margin-top:8px">About fifteen minutes. Nothing is scored or kept. No doses appear, and nothing here is a protocol.</p></div>'; return; }
      if (S.done) drawEnd(move); else drawRun(move);
    }
    box.addEventListener('input', function (e) { if (e.target.id === 'ndHand') S.hand = e.target.value; });
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-nd]'); if (!t || t.disabled) return; var a = t.dataset.nd;
      if (a === 'start') { fresh(); S.on = true; S.clock = 5; tick(); return draw(true); }
      if (a === 'reset') { fresh(); return draw(true); }
      if (a === 'wait') { var n = nextAt(); if (n !== null) { S.clock = Math.max(S.clock, n); S.last = null; tick(); } return draw(false); }
      if (a === 'end') {
        /* 0.50: ending the night early no longer skips what would still have happened: each thing left unprotected develops, and the morning shows it */
        CALLS.forEach(function (c) { var st = S.c[c.id]; if (!st.in) return; c.dev.forEach(function (d, i) { if (!st.dev[i] && !has(st, d[1])) { st.dev[i] = c.at + d[0]; S.log.push([c.at + d[0], d[2]]); } }); });
        S.done = true; return draw(true); }
      if (a === 'debrief') { if (S.hand && stopId('used')) return; S.end = true; return draw(true); }
      if (a === 'copy') { return D.copy('A night on duty (fictional exercise, Department Without Walls)\n\n' + CALLS.map(function (c) { var st = S.c[c.id]; return c.t + '\n' + (st.acts.length ? st.acts.map(function (x) { return '  ' + hhmm(x[0]) + ' ' + x[1]; }).join('\n') : '  Nothing') ; }).join('\n') + '\n\nLeft open:\n' + (openItems().map(function (x) { return '- ' + x; }).join('\n') || '- nothing')); }
      var p = a.split(':'), c = CALLS.filter(function (x) { return x.id === p[0]; })[0]; if (c) { act(c, p[1]); draw(true); }
    });
    fresh(); draw(false);
  })();

  /* ====================== 8. The department under pressure (Faculty) ======================
     A fictional department, eight events and three choices for each. There is no score. At the end the page shows who is carrying the extra hours,
     what each choice did for residents and teachers, and what was put off. A different head of department could defend different choices. */
  (function () {
    var box = boxOf('dpBox'); if (!box) return;
    var WHO = { you: 'You', a: 'Dr A', b: 'Dr B', c: 'Dr C', sr: 'The senior resident', res: 'The residents' };
    var DIM = { opp: 'Training opportunities', load: 'Who carries the work', sup: 'Supervision', safe: 'Residents\' safety', acad: 'The academic programme', fdev: 'Teachers\' own development', inst: 'What the institution owes' };
    /* option: [label, hours added a week by person, consequences by heading, what is put off] */
    var EV = [
      ['Dr B goes on leave for three months, from Monday.', 'Dr B supervises psychotherapy for six residents and takes a weekly seminar.',
        [['Take Dr B\'s supervision and seminar yourself', { you: 5 }, [['sup', 'Psychotherapy supervision continues, with one supervisor for twelve residents.'], ['load', 'Your week grows by about five hours. Your own OPD teaching is the first thing likely to give.']], []],
          ['Share it: the seminar to Dr C, supervision in groups of three with you', { you: 2, c: 2 }, [['sup', 'Supervision continues in groups: less time for each resident, and they hear one another\'s cases.'], ['fdev', 'Dr C takes a seminar series for the first time, with no time set aside to prepare.']], []],
          ['Pause psychotherapy supervision until Dr B is back', {}, [['sup', 'Six residents have no psychotherapy supervision for three months.'], ['opp', 'The third-years among them will not get those months back.']], ['Three months of psychotherapy supervision for six residents']]]],
      ['Two first-year residents do badly in the internal assessment.', 'Both scored far below their batch.',
        [['Ask the senior resident to coach them twice a week', { sr: 3 }, [['load', 'The senior resident\'s teaching load grows again.'], ['sup', 'Nobody on the faculty has asked why the two first-years are struggling.']], ['Finding out whether the two had the same opportunities as their batch']],
          ['Meet each of them yourself, and look at their postings, duties and supervision before deciding anything', { you: 2 }, [['opp', 'One of the two first-years turns out to have done twice the night duties of the batch and missed most seminars. The other has had no feedback since joining.'], ['safe', 'The two first-years hear that the first question was about their training, not about their ability.']], []],
          ['Tell them to work harder, and test them again in a month', {}, [['safe', 'Two first-years learn that doing badly brings a warning and no help.'], ['opp', 'Whatever kept the two first-years from learning is still there.']], ['The reason two residents are struggling']]]],
      ['The Thursday seminar has been cancelled four weeks running.', 'Each time, the OPD overran and the residents could not leave.',
        [['Move the seminar to eight in the morning, before the OPD', { res: 1 }, [['acad', 'The Thursday seminar happens, at eight in the morning.'], ['load', 'Residents coming off night duty either attend the early seminar exhausted or miss it. The OPD overrun itself is untouched.']], ['Why the OPD overruns every Thursday']],
          ['Protect the slot: one teacher, by rota, sees the overflow so that residents can leave', { you: 1, a: 1, c: 1 }, [['acad', 'The Thursday seminar happens in working hours.'], ['load', 'Teachers absorb an hour of clinic each on their rota week, so that residents can leave for the seminar.']], []],
          ['Leave it. The examinations are near and they can read', {}, [['acad', 'The department has had no seminar for a month, and now has none planned.'], ['opp', 'With no seminar, the first-years lose most: they are not preparing for an examination.']], ['A seminar programme that has stopped meeting']]]],
      ['A second-year resident tells you that Dr A humiliated her in front of patients and relatives.', 'She is close to tears, and says it is not the first time.',
        [['Listen in private, ask what she wants to happen, and speak to Dr A yourself this week', { you: 1 }, [['safe', 'The resident who reported humiliation is heard the same day, and is not asked to settle it with Dr A herself.'], ['fdev', 'Dr A hears, in private, what was said and what it did. Whether it changes is not yet known.']], []],
          ['Tell her that Dr A is like that with everyone and means well', {}, [['safe', 'The resident who reported humiliation does not report again. Neither does anyone she tells.']], ['A resident\'s report of humiliation by a teacher']],
          ['Raise feedback in general at the next faculty meeting, naming nobody', { you: 0.5 }, [['fdev', 'The faculty hear a principle about feedback once, with no example.'], ['safe', 'The resident who reported humiliation was not asked what she wanted, and Dr A may not know that the point was about him.']], ['What happens for this resident']]]],
      ['Dr C resigns, with one month\'s notice.', 'Dr C runs the peripheral posting and guides three theses.',
        [['Reassign the three theses now, and ask the institution in writing for a replacement', { you: 1, a: 1 }, [['sup', 'Three theses have a guide before Dr C leaves.'], ['inst', 'The request for a replacement post is on record, with the date.']], []],
          ['Wait and see whether the post is filled', {}, [['sup', 'From next month three residents have no thesis guide.'], ['inst', 'Nothing in writing says the department is a teacher short.']], ['Three thesis students without a guide', 'A written request for a replacement post']],
          ['Ask the senior resident to look after the peripheral posting', { sr: 4 }, [['sup', 'Residents at the peripheral posting are supervised by a senior resident, with no consultant named.'], ['load', 'The senior resident now carries a consultant\'s responsibility without the post.']], ['A named consultant for the peripheral posting']]]],
      ['The hospital asks psychiatry for a daily liaison round in the new oncology block, from next week.', 'No new post comes with it.',
        [['Accept. The residents will cover it', { res: 5 }, [['opp', 'Residents\' liaison experience grows.'], ['load', 'Five resident hours a week go to the new liaison round and come out of something, and nobody has said what.'], ['sup', 'Who supervises the liaison round is not decided.']], ['What the liaison round displaces, and who supervises it']],
          ['Accept on conditions, in writing: a named consultant, a start after the examinations, and one thing that stops', { you: 1, a: 2 }, [['inst', 'The liaison round starts with a supervisor, a date and a stated cost.'], ['opp', 'Residents gain liaison experience that is supervised.']], []],
          ['Decline until the department is back to strength, and say why in writing', {}, [['inst', 'The hospital has, on paper, the reason the liaison round was declined.'], ['opp', 'Residents get no oncology liaison this year.']], []]]],
      ['You notice that the senior resident has run 14 of the last 16 teaching sessions.', 'The residents say the teaching is good.',
        [['Thank them, and carry on until the examinations', {}, [['load', 'One senior resident carries the programme.'], ['fdev', 'The teachers are not teaching, and nobody has watched the senior resident teach.']], ['The teachers\' absence from the teaching rota']],
          ['Put teachers\' names back on the rota; the senior resident takes one session in four, and you watch one', { you: 1, a: 1, sr: -3 }, [['fdev', 'The senior resident gets feedback on teaching for the first time.'], ['acad', 'The programme no longer rests on one person.']], []],
          ['Make it official: name the senior resident "academic coordinator"', { sr: 1 }, [['load', 'Naming the senior resident coordinator makes the imbalance permanent.'], ['fdev', 'A senior resident near the end of a contract now holds the teaching programme.']], ['Who teaches when the senior resident leaves']]]],
      ['A third-year resident, eight weeks from the examination, has never seen ECT given and has had no child psychiatry posting.', 'She mentions it only when you ask about her logbook.',
        [['Arrange two weeks in child psychiatry now and three ECT mornings; her batch covers her duties', { res: 2, you: 0.5 }, [['opp', 'The third-year\'s gaps are partly closed before the examination.'], ['load', 'The third-year\'s batch covers her duties for two weeks.']], ['Whether others in her batch have the same gaps']],
          ['Tell her to read it up', {}, [['opp', 'A third-year is examined, and later practises, on what she has never seen.']], ['A resident examined on what she has not seen']],
          ['Check the whole batch\'s exposure against the logbooks before deciding', { you: 2 }, [['opp', 'Three more residents turn out to have the same gaps as the third-year.'], ['inst', 'The posting rota is the cause of the gaps, and the rota is yours to change.']], []]]]
    ];
    var S;
    function fresh() { S = { i: -1, pick: [] }; }
    function ledger() {
      var H = {}, N = {}, Dn = []; Object.keys(WHO).forEach(function (k) { H[k] = 0; }); Object.keys(DIM).forEach(function (k) { N[k] = []; });
      S.pick.forEach(function (p, i) { var o = EV[i][2][p]; Object.keys(o[1]).forEach(function (k) { H[k] += o[1][k]; }); o[2].forEach(function (n) { N[n[0]].push(n[1]); }); o[3].forEach(function (d) { Dn.push(d); }); });
      return { H: H, N: N, D: Dn };
    }
    function bars(H) {
      var max = Math.max(6, Math.max.apply(null, Object.keys(H).map(function (k) { return Math.abs(H[k]); })));
      return '<div class="simbars" role="img" aria-label="Hours a week added, by person">' + Object.keys(WHO).map(function (k) { var v = H[k]; return '<div><span>' + WHO[k] + '</span><span class="track"><i style="width:' + Math.max(0, Math.round(v / max * 100)) + '%"></i></span><span>' + (v > 0 ? '+' : '') + v + '</span></div>'; }).join('') + '</div>';
    }
    function draw(move) {
      var h = '';
      if (S.i < 0) h = '<p style="max-width:76ch">You are head of a fictional department of psychiatry: four teachers (you, Dr A, Dr B and Dr C), one senior resident and twelve residents, a busy OPD, two psychotherapy supervisors (you and Dr B), two peripheral postings, and university examinations in ten weeks. Eight things happen. For each, choose what you would do.</p><p style="max-width:76ch">There is no score. At the end you see who is carrying the extra hours, what each choice did, and what was put off.</p><div class="row"><button type="button" class="primary" data-dp="go">Begin</button></div><p class="small muted" style="margin-top:8px">About ten minutes. Nothing is kept. The people and events are invented.</p>';
      else if (S.i < EV.length) {
        var e = EV[S.i], L = ledger();
        h = '<p class="small muted" style="margin:0">Event ' + (S.i + 1) + ' of ' + EV.length + '</p><h4 style="margin-top:2px">' + esc(e[0]) + '</h4><p>' + esc(e[1]) + '</p><div class="simopts">' + e[2].map(function (o, i) { return '<button type="button" data-dp="' + i + '"><b>' + 'ABC'.charAt(i) + '.</b> ' + esc(o[0]) + '</button>'; }).join('') + '</div>' +
          (S.pick.length ? '<details class="rxd" style="margin-top:10px"><summary>So far: hours a week added, and ' + L.D.length + ' put off</summary>' + bars(L.H) + (L.D.length ? '<ul>' + L.D.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' : '') + '</details>' : '');
      } else {
        var Z = ledger(), top = Object.keys(Z.H).sort(function (a, b) { return Z.H[b] - Z.H[a]; })[0];
        h = '<h4>Ten weeks later</h4><p style="max-width:76ch">Nothing here is a mark. These are the consequences of the eight choices, set side by side.</p>' +
          '<p style="margin:10px 0 4px"><b>Hours a week added, by person</b></p>' + bars(Z.H) + '<p class="small">' + (Z.H[top] > 0 ? esc(WHO[top]) + (top === 'you' ? ' carry' : (top === 'res' ? ' carry' : ' carries')) + ' the most: about ' + Z.H[top] + ' more hours a week. Was that decided, or did it happen?' : 'No one carries more hours than before. Look at what was put off instead.') + '</p>' +
          '<p style="margin:12px 0 4px"><b>Put off, not solved</b> (' + Z.D.length + ')</p>' + (Z.D.length ? '<ul id="dpDef">' + Z.D.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' : '<p id="dpDef">Nothing was put off. Look at who paid for that, above.</p>') +
          Object.keys(DIM).map(function (k) { return Z.N[k].length ? '<p style="margin:12px 0 4px"><b>' + DIM[k] + '</b></p><ul>' + Z.N[k].map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : ''; }).join('') +
          '<details class="rxd" style="margin-top:10px"><summary>Your eight choices</summary><ol>' + EV.map(function (e, i) { return '<li>' + esc(e[0]) + ' <b>' + esc(e[2][S.pick[i]][0]) + '.</b></li>'; }).join('') + '</ol></details>' +
          '<p style="margin:12px 0 4px"><b>Three questions to end on</b></p><ol><li>Which of the things put off would reach a resident first?</li><li>Whose extra hours did nobody agree to?</li><li>Which of these eight has happened in your own department, and what was done?</li></ol>' +
          '<p class="small muted">A different head of department could defend different choices, and every option here has a cost. Not yet checked by a teacher.</p><div class="row"><button type="button" class="primary" data-dp="again">Run it again, choosing differently</button><button type="button" class="small" data-dp="copy">Copy the outcome to discuss</button></div>';
      }
      box.innerHTML = '<div class="sim35">' + h + '</div>'; if (move) focusHead(box);
    }
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-dp]'); if (!t) return; var a = t.dataset.dp;
      if (a === 'go') S.i = 0; else if (a === 'again') { fresh(); }
      else if (a === 'copy') { var Z = ledger(); return D.copy('The department under pressure (fictional exercise, Department Without Walls)\n\n' + EV.map(function (e, i) { return (i + 1) + '. ' + e[0] + '\n   ' + e[2][S.pick[i]][0]; }).join('\n') + '\n\nHours a week added: ' + Object.keys(WHO).map(function (k) { return WHO[k] + ' ' + (Z.H[k] > 0 ? '+' : '') + Z.H[k]; }).join('; ') + '\n\nPut off:\n' + (Z.D.map(function (d) { return '- ' + d; }).join('\n') || '- nothing')); }
      else { S.pick[S.i] = +a; S.i++; }
      draw(true);
    });
    fresh(); draw(false);
  })();

  /* the way to Three Chairs from the debrief after a clinic */
  if (!HELD) (function () {
    var ad = $('afterclinic'); if (!ad || document.querySelector('.tc35link')) return;
    var host = ad.closest('section') || ad.parentNode, p = document.createElement('p'); p.className = 'small tc35link noprint'; p.style.marginTop = '10px';
    p.innerHTML = 'To practise this as a team: <a href="' + (FA ? 'lab.html#threechairs' : 'labs.html#threechairs') + '">Three Chairs</a>, six fictional cases in which each person holds something the others have not heard.';
    var stamp = host.querySelector(':scope > [data-stamp]'); if (stamp) host.insertBefore(p, stamp); else host.appendChild(p);
  })();
})();
