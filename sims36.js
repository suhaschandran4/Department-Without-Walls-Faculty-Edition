/* Department Without Walls, both editions (PG 0.36, Faculty 0.28): three fixes made from outside the scripts they concern, the three exercises an outside
   reviewer sent as working prototypes on 24 December 2026 (Two interviews, Your first junior, Who did the thinking?), and four small tools.
   Everything here is fictional and written for teaching. Nothing typed here is sent or scored, and none of it is a record of care.
   Each exercise is new and not yet checked by a teacher; with withhold: true in config.js none of them is shown.
   The same file in both editions: a block is drawn only where its box is on the page. */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var esc = D.esc, $ = function (id) { return document.getElementById(id); };
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  var HELD = !!(D.CFG && D.CFG.withhold);
  var stopId = function (what) { return !!(D.idStop && D.idStop(what)); };
  function boxOf(id) {
    var b = $(id); if (!b) return null;
    if (HELD) { b.innerHTML = '<p class="note">This exercise is new and has not yet been checked by a teacher, so this copy of the toolkit holds it back.</p>'; return null; }
    b.classList.add('x36'); return b;
  }
  function focusHead(box) { var h = box.querySelector('h4'); if (!h) return; h.tabIndex = -1; try { h.focus({ preventScroll: true }); } catch (e) {} if (box.scrollIntoView) { var r = box.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * 0.6) box.scrollIntoView({ block: 'start' }); } }
  function printOnly(el) {   /* the sheet alone, by the same means as the pocket cards */
    if (stopId('printed')) return;
    var done = function () { document.body.classList.remove('pk'); el.classList.remove('pk-on'); el.hidden = true; window.removeEventListener('afterprint', done); };
    el.hidden = false; document.body.classList.add('pk'); el.classList.add('pk-on'); window.addEventListener('afterprint', done);
    try { window.print(); } catch (e) { done(); } setTimeout(done, 60000);
  }
  /* written blocks that are new: with withhold on they are replaced by a note, like the exercises this script draws */
  if (HELD) [].forEach.call(document.querySelectorAll('[data-held36]'), function (el) { el.removeAttribute('class'); el.innerHTML = '<p class="note">This part is new and has not yet been checked by a teacher, so this copy of the toolkit holds it back.</p>'; });
  var det = function (t, b) { return '<details class="rxd"><summary>' + t + '</summary><div style="padding:6px 0 10px">' + b + '</div></details>'; };
  var tag = function (t) { return '<p class="tag36">' + t + '</p>'; };
  var card = function (title, body, strong) { return '<div class="card36' + (strong ? ' b36' : '') + '">' + (title ? tag(title) : '') + body + '</div>'; };
  var qq = function (q) { return '"' + esc(String(q).replace(/"/g, "'")) + '"'; };   /* words someone says: one pair of quotation marks, with any inside it made single */
  var said = function (q) { return '<p class="said">' + qq(q) + '</p>'; };
  var steps = function (names, s) { return '<ol class="steps36" aria-label="Where you are">' + names.map(function (k, i) { return '<li' + (i === s ? ' aria-current="step"' : '') + '>' + (i + 1) + '. ' + k + '</li>'; }).join('') + '</ol>'; };
  var row = function () { return '<div class="row" style="margin:12px 0">' + [].slice.call(arguments).join('') + '</div>'; };

  /* ====================== fix: "Form only" keeps a short form that has no form box of its own ======================
     The setting hides everything in a section except its form boxes. The two-minute feedback card is a form written into the page, so it was hidden
     with the explanation. A block marked data-keep36 stays, and what sits beside it is hidden in its place. */
  function keepCards() {
    [].forEach.call(document.querySelectorAll('[data-keep36]'), function (k) {
      var sec = k.closest('section'); if (!sec) return;
      var top = k; while (top.parentNode && top.parentNode !== sec) top = top.parentNode;
      if (!top.classList.contains('fo-x')) return;
      top.classList.remove('fo-x');
      if (top !== k) [].forEach.call(top.children, function (c) { if (c !== k && !c.contains(k) && !c.hasAttribute('data-form') && !c.querySelector('[data-form]')) c.classList.add('fo-x'); });
    });
  }
  keepCards(); document.addEventListener('DOMContentLoaded', keepCards); setTimeout(keepCards, 0);

  /* ====================== fix: a role-play plan places every resident and brings its own scenario ======================
     The plan used to say "in threes" whatever the number, and asked the teacher for a written brief and a checklist. It now gives the exact groups,
     one fictional line to read aloud and one thing to listen for. The lines come from the reviewer's fictional cases in this file. */
  var T = window.DWWF_T;
  if (T && T.session && !T.s36) {
    var s0 = T.session; T.s36 = 1;
    var LINES = [
      [/mood|affect|depress/i, '"Most mornings I feel terribly sad."', 'Whoever plays the person keeps the voice even, and smiles once, briefly, when a niece\'s joke comes up.'],
      [/sleep|insomnia|relapse|recurr|warning sign/i, '"It\'s happening again. Every morning I\'m awake at four."', 'A 38-year-old shopkeeper, treated for depression once before.'],
      [/child|adolesc|school|mutism|young/i, 'A referral for a 14-year-old reads "She\'s stopped speaking." She chooses to type her answers.', 'Whoever plays her answers in writing, on paper or a phone.'],
      [/psychotherap|therap|alliance|homework|rupture/i, '"Much better, doctor. I don\'t think I need to come every week."', 'An adult at a follow-up, in brief psychological treatment.'],
      [/liaison|\bward|refus|capacity|consent|referr/i, 'The referral from a medical ward says "Refusing physiotherapy." The patient, who is 68, says: "They asked me to stand. I said no. Yesterday I felt faint when I tried."', ''],
      [/famil|relative|carer|caregiver|explain|diagnos|bad news|psychoeducat|communicat/i, '"Every appointment we start again. Nobody seems to remember what I said."', 'A family member, at the start of a follow-up.'],
      [/psychos|hallucin|voice|thought|phenomenolog|delusion|mental stat|\bmse\b/i, '"There is a sentence that keeps coming back."', 'The person has not yet said whether it is a thought or something heard.'],
      [/plan|adheren|treatment|medic|follow.?up|discharg/i, '"We keep getting advice we cannot follow."', 'A family member, about a treatment plan.']
    ];
    var words = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
    T.groups36 = function (n, t) {   /* pairs for five minutes; otherwise threes, with pairs taking up the remainder */
      var p = 0, th = 0;
      if (n <= 1) return { pairs: 0, threes: 0, text: 'one resident, with you. You play the patient or the relative.' };
      if (t <= 5) { if (n % 2) { th = 1; p = (n - 3) / 2; } else p = n / 2; }
      else if (n === 2) p = 1;
      else if (n % 3 === 0) th = n / 3;
      else if (n % 3 === 1) { th = (n - 4) / 3; p = 2; }
      else { th = (n - 2) / 3; p = 1; }
      var parts = []; if (t <= 5) { if (p) parts.push(words(p, 'pair', 'pairs')); if (th) parts.push(words(th, 'group of three', 'groups of three')); } else { if (th) parts.push(words(th, 'group of three', 'groups of three')); if (p) parts.push(words(p, 'pair', 'pairs')); }
      return { pairs: p, threes: th, text: parts.join(' and ') + (n === 2 ? ', while you observe.' : '.') };
    };
    T.session = function (t, fmt, c) {
      if (fmt !== 'role') return s0(t, fmt, c);
      var n = c.n, g = T.groups36(n, t), obj = c.objs && c.objs.length ? c.objs[0] : 'the objective', one = n <= 1;
      var sens40 = /abuse|neglect|disclos|assault|\brape|violence|suicid|self-harm|trauma|bereave|pocso|harass/i.test(c.topic || ''), hit = sens40 ? null : LINES.filter(function (l) { return l[0].test(c.topic || ''); })[0], line = sens40 ? [null, 'Write one invented sentence here before the session, and agree it with a second teacher.', (one ? 'With one resident there is nobody else to take the part, so ask first. They may answer the line as the doctor, or talk through what a doctor might say without playing it, or take another subject today. Each is a complete session.' : 'Take volunteers for the parts. Anyone may watch instead.') + ' Nobody plays from their own life. The first step is taught as your hospital\'s process states it, not as an opinion.'] : (hit || LINES[5]);
      var lo = obj.charAt(0).toLowerCase() + obj.slice(1).replace(/\.$/, '');
      var who = one ? 'You say the line as the patient or the relative; the resident answers as the doctor.' : 'One resident answers the line as the doctor and one replies as the person.' + (g.threes ? ' In a group of three, a third observes and listens for the one thing below.' : '') + (g.pairs ? ' In a pair, whoever plays the person also listens for it.' : '');
      var turn = one ? 'Run it once, say what you heard, and run it again.' : (g.threes ? 'Change places after each turn so that everyone is the doctor once: three turns in a group of three, two in a pair.' : 'Change places half-way, so that both have been the doctor.');
      var back = one ? 'The resident speaks first: what went well, and one thing to change. Then you.' : 'Whoever listened speaks first, then the one who played the doctor, then you.';
      /* the earlier plan gives the frame: its questions and its note are kept, and the lines that asked for a brief and a checklist are rewritten */
      var base = s0(t, fmt, c), ni = base.lastIndexOf('NOTE'), noteTail = ni >= 0 ? base.slice(ni + 1).filter(Boolean) : [], plan;
      if (t <= 5) {
        var qi = base.indexOf('QUESTIONS TO ASK');
        plan = ['0 to 1 min: Say the one thing to learn: ' + obj + '. ' + (one ? '' : 'Form the groups. ') + 'Read the line below aloud, once.', '1 to 2.5 min: ' + who, '2.5 to 4 min: ' + (one ? 'Say what you heard, then run it again with the same line.' : 'Change places. The same line, answered in different words.'), '4 to 5 min: ' + (one ? 'The resident names one thing to try with the next patient.' : 'Hear one group. Name the one thing you listened for, and one thing to try with the next patient.')]
          .concat(qi >= 0 && ni > qi ? [''].concat(base.slice(qi, ni - 1)) : []);
      } else {
        plan = base.slice(0, ni > 0 ? ni - 1 : base.length).map(function (l) {
          var a = /^(2 to 7|3 to 13|5 to 20) min: /.exec(l); if (a) return a[0] + 'Read the line below aloud, once. ' + who + ' ' + turn + (one || n <= 3 ? '' : ' Walk round and listen closely to two groups.');
          var b = /^(7 to 11|13 to 23|35 to 45) min: /.exec(l); if (b) return b[0] + back + (/ Ask:$/.test(l) ? ' Ask:' : '');
          return l;
        });
      }
      return ['GROUPS: ' + g.text, one ? 'BEFORE YOU START: ask whether the resident would rather talk it through than play it. Either is a complete session.' : 'BEFORE ANY PART IS GIVEN: say that anyone may watch instead of playing, and that nobody plays from their own life.'].concat(!sens40 ? plan : plan.map(function (l) { return l.replace('Check: a short case or two viva questions, answered aloud.', 'Check: one answer in writing, or questions talked through with whoever offers. On this subject anyone may pass, and the session is still complete.'); }), ['', 'READ ALOUD' + (one ? '' : ' TO EVERY GROUP'), line[1]], line[2] ? [line[2]] : [],
        hit ? [] : sens40 ? ['For this subject the toolkit supplies no ready line.'] : ['No ready line fits this topic, so this is a general opener. Better: before the session, write one sentence a person might say about ' + (c.topic || 'the topic') + ', in their own words, and read that.'],
        ['', 'LISTEN FOR ONE THING', '- Whether the resident can ' + lo + '.', '', 'NOTE'], noteTail, c.fac === 'sp' ? [] : ['- Nothing to print or hand out. The line is fictional and is the whole scenario.']);
    };
  }

  /* ====================== fix: an enrichment plan offers a first step and a finished example ======================
     Choosing a pathway used to leave "The project or activity" blank. A starter is now shown beside the box. It is written into the box only when the
     teacher asks and the box is empty; text already typed is never replaced. */
  var STARTS = {
    'Advanced phenomenology': ['Choose two descriptions of the same experience. Which distinction would change what you ask next? In one protected hour, build a contrasting pair and ask a colleague to check it.', 'A pair on "hearing my thoughts aloud" against "a voice that repeats my thoughts", written as two short fictional accounts with the two questions that tell them apart. Checked by one teacher and tried once at the phenomenology seminar.'],
    'History and philosophy of psychiatry': ['Choose one concept you use every week, such as insight. Find where it came from and what it replaced. In one protected hour, write a page that a first-year resident could read.', 'One page on how insight came to be recorded as present, partial or absent, and what each of those words leaves out. Presented in ten minutes before a case conference.'],
    'Neuroscience': ['Choose one finding you were taught as settled. Find the best recent review and say what it changes at the bedside, if anything. One protected hour of reading, one page of writing.', 'A one-page evidence brief on what brain imaging can and cannot add to a first assessment of psychosis, with a paragraph headed "What I would still do the same". Discussed at journal club.'],
    'Complex diagnostic reasoning': ['Take one fictional case with two explanations that both fit. Write what each predicts next, and the one finding that would separate them.', 'A two-page fictional case, low mood in later life against early dementia, written with three reveals and the question to ask before each. Run once with second-year residents.'],
    'Advanced psychotherapy formulation': ['Write one formulation with no diagnostic label and none of the usual headings. Then remove one factor and say what you would expect to be different.', 'A formulation of a fictional person with panic, in plain words, with each factor tested by the question "If this were absent, what would change?". Reviewed in psychotherapy supervision.'],
    'Critical appraisal': ['Take the last paper presented at journal club. Find the one sentence in the presentation that claimed more than the paper shows, and rewrite it.', 'An appraisal of one trial in which every claim is tied to its table or figure, with three lines on the difference between the results, the authors\' reading and the presenter\'s.'],
    'Educational research': ['Write one answerable question about teaching in your own department, and say what you would count. Ask who must approve it before anything is collected.', 'A one-page plan to compare two ways of running the case conference over eight weeks: what is counted, who consents, who approves. Taken to the head of department and the ethics committee before any data are collected.'],
    'Teaching juniors': ['Teach one rule to a first-year resident. Then change one fact and see whether the rule still holds. Rewrite the rule.', 'Four ten-minute sessions for first-year residents on recording a negative finding, each ending with one changed example. One session watched by a teacher, with a second attempt a week later.'],
    'An academic innovation': ['Name one thing in the programme that wastes residents\' time. Propose the smallest change, who must agree to it, and how you would know in a month.', 'A four-week trial of a five-minute round at the end of OPD on "what I could not ask", with a count of the questions raised and a short report to the academic committee.'],
    'A leadership project': ['Choose one recurring task that depends on a single person. Write it down so that someone else could do it next month.', 'A one-page handover for the weekly seminar rota: who is asked, by when, and what happens when a speaker cancels. Tested by another resident running it for a month.'],
    'Subspecialty mentorship': ['Name the subspecialty and one person who practises it. Prepare three questions about the work, not about the career, and ask for thirty minutes.', 'Three meetings over a term with a child psychiatrist in another unit: one clinic observed with permission, one case discussed, one piece of reading agreed, and a half-page note of what changed.'],
    'Scholarly writing': ['Choose one thing you have already presented. In one protected hour, write its 250-word abstract and the one sentence that says why it matters.', 'A letter to the editor of 400 words on one point in a published paper, drafted in two weeks, read by a mentor, and sent with authorship agreed in writing first.']
  };
  (function () {
    var cur = '';
    function draw() {
      var form = document.querySelector('[data-fid="enrich"]'), ta = form && form.querySelector('textarea'); if (!ta || HELD) return;
      var el = $('enStart');
      if (!el) { el = document.createElement('div'); el.id = 'enStart'; el.className = 'x36'; el.style.gridColumn = '1/-1'; el.setAttribute('aria-live', 'polite'); (ta.closest('.field') || ta).insertAdjacentElement('afterend', el); }
      var s = STARTS[cur];
      el.innerHTML = s ? '<div class="card36"><p class="tag36">A first step for ' + esc(cur) + '</p><p>' + esc(s[0]) + '</p><p class="small"><b>A finished example.</b> ' + esc(s[1]) + '</p>' +
        '<p class="small muted" style="margin-bottom:8px">A suggestion only, and fictional. Extra routine clinical work is not enrichment.</p><button type="button" class="small" data-en="use">Use this first step</button> <span class="small muted" id="enSay" role="status"></span></div>'
        : '<p class="small muted" style="margin:0">Choose a pathway above to see a first step and a finished example for it.</p>';
    }
    document.addEventListener('click', function (e) {
      var form = e.target.closest && e.target.closest('[data-fid="enrich"]'); if (!form) return;
      var chip = e.target.closest('[data-chip]');
      if (chip && STARTS[chip.dataset.chip]) {
        var on = [].filter.call(form.querySelectorAll('[data-chip][aria-pressed="true"]'), function (b) { return STARTS[b.dataset.chip]; }).map(function (b) { return b.dataset.chip; });
        cur = chip.getAttribute('aria-pressed') === 'true' ? chip.dataset.chip : (on[0] || ''); draw(); return;
      }
      if (e.target.closest('[data-en="use"]')) {
        var ta = form.querySelector('textarea'), s = STARTS[cur]; if (!ta || !s) return;
        if (ta.value.trim()) { $('enSay').textContent = 'The box already has your own text, which stays as it is.'; return; }
        ta.value = s[0]; ta.dispatchEvent(new Event('input', { bubbles: true })); $('enSay').textContent = 'Written into the box. Change it freely.';
      }
    });
    if (document.querySelector('[data-fid="enrich"]')) draw(); else setTimeout(draw, 0);
  })();

  /* ====================== 1. Two interviews ======================
     One person, two interviews: how much of the history depends on the questions chosen. The four cases, their replies and the order of play come from a
     prototype sent by an outside reviewer on 24 December 2026, adapted to this toolkit's pages. The idea rests on an experiment in which psychiatrists and
     medical students who searched only for confirming information reached the right diagnosis less often (Mendel and colleagues, 2011). */
  var TI = [{"check":["Did the person report a change in appetite?","This extract never asks about appetite. \"Not explored here\" is accurate. Silence provides no negative finding."],"observe":"Could you listen for how I ask what feels familiar and what is different this time?","fallback":"Try \"I'm getting those headaches again.\" Ask one question about what is similar and one about what has changed.","tag":"Adult outpatient clinic","title":"Awake at four","lead":"A 38-year-old shopkeeper opens with \"It's happening again. Every morning I'm awake at four.\"","q":[["What else has felt different lately?","I'm tired. I used to listen to film songs while I opened the shop. Now I leave the radio off.","Less interest in a usual morning activity."],["What reminds you of the last time?","The hour. Last time I was treated for depression, I woke at four. Then I couldn't open the shop for weeks. I'm still opening it now.","A similar waking time during a past episode, with different functioning."],["Take me through yesterday morning, starting just before four.","I was already awake when the alarm went. I made tea and helped my mother get ready for the hospital bus.","Already awake before a planned early start."],["What changed around the time this started?","Six weeks ago my mother started going for dialysis. The bus comes at five on Mondays and Thursdays. I started setting the alarm then.","An early obligation on two days of the week."],["What happens on days without the alarm?","I still wake up at four. Some days I doze off, some days I lie there checking the clock.","Waking continues on days without the alarm."],["What are you most hoping we can talk about?","Last time we waited until I couldn't work. Can we talk about what to watch for this time?","Wants to discuss early warning signs."]],"repair":"I hear two explanations from people. They say it's the depression again, or it's just the bus. I came because I don't know.","claims":[["The person no longer turns on the radio at the shop.","Leaving the radio off is worth exploring. It does not establish a pervasive loss of interest.",0],["The early waking occurs only on hospital days.","The schedule is relevant. Waking on other days and the earlier episode leave the explanation open.",4],["The person still opens the shop.","The person explicitly contrasts current and previous functioning.",1]],"bad":1,"model":"There is early waking even on days without the alarm, less interest in one routine, and concern about recurrence. A new care responsibility also affects sleep. The person wants help recognising change early.","unknown":"What else distinguishes the current experience from the previous episode, including how the rest of the day goes?","fac":"Did hearing about the bus make you discard the earlier episode? Did hearing about the earlier episode make the bus disappear?","transfer":"When someone says \"again\", ask what is different this time as well as what feels familiar."},{"check":["Did she decline to discuss what happened at school?","She chose a written response and described an event. A communication preference tells us nothing about unwillingness to engage."],"observe":"Could you watch how I offer a choice of how to respond, and how I check the young person's account before summarising it?","fallback":"Imagine a young person says \"I can show you a drawing.\" Offer a choice that keeps their voice in the conversation. At the next posting discussion, ask where to practise this with supervision.","tag":"Adolescent consultation","title":"\"She's stopped speaking\"","lead":"A referral for a 14-year-old reads \"She's stopped speaking.\" She chooses to type to the interviewer. The replies below are hers.","q":[["When is it hardest to speak?","In class. If they call my name, my throat goes tight. I just want the bell to ring.","Distress when called on in class."],["What has this changed for you?","I missed school twice on days when I thought we'd have to read out.","Has missed school in anticipation of reading aloud."],["Where do words come more easily?","I talk to my cousin every evening. We record stories in Kannada and English on her phone.","Enjoys telling stories in two languages with a cousin."],["What happened the last time you read in class?","Some people copied how I pronounced a word. Now even in Kannada I keep thinking it will happen again.","Describes being imitated and worrying about a repeat."],["What would make it easier to tell me more today?","Let me type for now. I want to see what you write down about me too.","Wants to type and see how her account is documented."],["What do you wish the school understood?","I want to stay in the play. I like acting. I find it hard when the teacher suddenly makes me read.","Wants to retain a valued activity."]],"repair":"I didn't say I want to stop doing everything in front of the class. I still want my part in the play.","claims":[["She describes a physical sensation when called on.","She describes throat tightness. Its cause remains open.",0],["She has missed school on days she expected to read aloud.","That is her account. It does not tell us how often this happens at other times.",1],["She would like to withdraw from the school play.","She describes a specific difficulty and wants to continue acting. Ask where, with whom and under what conditions.",5]],"bad":2,"model":"She describes distress when called on unexpectedly, two missed school days and a worry about being imitated. She tells stories with her cousin and wants to keep acting. Today she prefers typing.","unknown":"Which settings have changed, how is she being treated at school now, and how would she like us to discuss this with others?","fac":"Which part of the referral did you inherit in your own wording? What could she have told us if we had insisted on a spoken answer?","transfer":"Replace an absolute such as \"never speaks\" with a setting and a source, and ask about an exception."},{"check":["Did they agree to continue weekly sessions?","They asked to discuss frequency. A request to discuss timing leaves the interval undecided."],"observe":"Could you listen for how I invite criticism without discounting the person's improvement?","fallback":"Try \"It helped, but I don't want to do that exercise again.\" Acknowledge the benefit, then invite a correction.","tag":"Psychotherapy supervision","title":"\"Much better, doctor\"","lead":"At a follow-up, an adult in brief psychological treatment says \"Much better, doctor. I don't think I need to come every week.\"","q":[["What feels better to you?","I took the bus to work three times. For a month I'd been paying for an auto because I was scared.","Has returned to a previously avoided journey."],["What helped you on those journeys?","We planned the first stretch together here. I kept reminding myself I only had to get to the next stop.","Found part of the collaborative work useful."],["How did our last conversation feel once you went home?","I kept thinking about you calling it homework. I'm 42. It felt like being sent back to school.","Felt uncomfortable with the therapist's wording."],["What would you like me to do differently?","Ask what I have time for before we decide. I said yes last week because we were already at the door.","Wants a greater say in the task and timing."],["What is it like to come here each week?","My manager swaps my shift. Now everyone asks where I go on Thursdays. I don't want to explain.","Attending raises a concern about privacy at work."],["What would you like to keep from these meetings?","The planning. Can we do that and then talk about how often to meet?","Wants to retain joint planning and discuss frequency."]],"repair":"I meant it when I said I'm better. I meant it when I said every week is difficult too.","claims":[["The person wants to end the joint planning work.","They want to keep planning together. Discomfort and practical barriers can coexist with genuine improvement.",5],["The person wants more influence over agreed tasks.","They explicitly ask to discuss available time before a decision.",3],["Weekly attendance poses a privacy concern at work.","They describe questions about Thursday absences and wanting privacy.",4]],"bad":0,"model":"The person describes a meaningful change in travel, values joint planning and wants to revisit meeting frequency. They say \"homework\" felt like being back at school and describe privacy concerns at work.","unknown":"What would a useful and workable next meeting look like to this person, and what still feels difficult?","fac":"Did you treat praise as evidence that the relationship was fine? Did you discount improvement as soon as you heard criticism?","transfer":"After hearing what helped, ask what the person would like you to change about how you work together."},{"check":["Did the patient understand the activity being offered?","They describe two possible versions. Clarify what was offered and how it was understood. An unresolved misunderstanding cannot establish incapacity."],"observe":"Could you check whether I specify what the person accepted, what they declined and what remains unclear?","fallback":"Try \"I'll talk with the nurse, but not with everyone standing here.\" Give an account that specifies the conditions of the choice.","tag":"Consultation-liaison psychiatry","title":"The ward says \"refusing\"","lead":"A medical ward requests a review for a 68-year-old recovering from illness. The referral says \"Refusing physiotherapy.\" The patient agrees to speak.","q":[["What happened when the team came this morning?","They asked me to stand. I said no. Yesterday I felt faint when I tried, and I'm frightened I'll fall.","Declined a request to stand after feeling faint the day before."],["What is worrying you most about trying again?","My legs felt weak. I couldn't hear what the person behind me was saying. I didn't know who was holding me.","Reports weakness and difficulty hearing the team."],["What would you like to be able to do again?","Get to the bathroom without everyone having to stop what they're doing.","Wants greater independence."],["Which parts of the session have you been able to try?","I did the movements in bed with the therapist. It's the standing I said no to.","Reports participating in part of the session."],["What did you understand the plan to be?","I thought they wanted me to walk to the corridor today. My daughter says they only meant standing. I'm not sure.","The intended task is unclear to the patient."],["What would you like me to tell the ward team?","Please tell them about yesterday. And ask them to stand where I can see their faces when they speak.","Wants the earlier symptoms conveyed and clearer communication."]],"repair":"No one asked me about yesterday. I want to get up. I'm scared of what happened when I tried.","claims":[["The person reports feeling faint during a previous attempt.","This report warrants attention from the treating team. Its cause cannot be established from this exchange.",0],["The person has declined all contact with physiotherapy.","They describe participating in bed exercises and declining standing. The referral compresses these actions into a label.",3],["The person is unsure what activity the team had intended.","They describe two different understandings of the task.",4]],"bad":1,"model":"The patient reports participating in bed exercises and declining to stand after feeling faint previously. They want more independence and clearer communication. The earlier symptoms need prompt attention from the treating team.","unknown":"What did the ward team observe during the earlier attempt, and what has already been assessed? No decision about fitness or capacity follows from this exercise.","fac":"Which sentence would help the referring team act on the patient's concern? Which sentence would merely return the referral label?","transfer":"Unpack \"refused\" into the specific task offered, what the person understood, what they declined and what they accepted."}];
  (function () {
    var box = boxOf('tiBox'); if (!box) return;
    var role = FA ? 1 : 0, idx = 0, sel = [], group = 16, attempt = -1, shown50 = false, tries50 = 0, swap = -1, extra = -1, blind = false, stage = 'home', showing = 0;
    var ALL = [0, 1, 2, 3, 4, 5], STG = ['Interview', 'Present', 'Compare', 'Check the evidence'];
    var c = function () { return TI[idx]; };
    var btn = function (go, label, cls, x, attr) { return '<button type="button" class="' + (cls || '') + '" data-ti="' + go + '" data-x="' + (x === undefined ? '' : x) + '"' + (attr ? ' ' + attr : '') + '>' + label + '</button>'; };
    var qa = function (i, short) { var q = c().q[i]; return '<p class="q36">' + esc(q[0]) + '</p>' + (short ? '<p>' + esc(q[2]) + '</p>' : said(q[1])); };
    var duo = function (is, short) { return is.map(function (i) { return qa(i, short); }).join(''); };
    var lead = function () { return '<p style="max-width:76ch"><b>' + esc(c().lead) + '</b></p>'; };
    var head = function (title, s) { return steps(STG, s) + '<h4>' + esc(title) + '</h4>'; };
    var opts = function (list) { return '<div class="simopts">' + list.join('') + '</div>'; };
    function other() { var left = ALL.filter(function (i) { return sel.indexOf(i) < 0; }); var g = [[0, 1], [2, 3], [4, 5]].filter(function (p) { return left.indexOf(p[0]) >= 0 && left.indexOf(p[1]) >= 0; })[0]; return g || left.slice(0, 2); }
    function split(n) {
      if (!Number.isInteger(n) || n < 1 || n > 300) return 'Enter a whole number from 1 to 300.';
      if (n === 1) return 'One learner presents A. You present B. Compare after both accounts are ready.';
      if (n === 2) return 'Give A to one learner and B to the other. Each prepares one sentence independently.';
      if (n === 3) return 'One learner takes A, one takes B. The third listens for an inference and asks what supports it.';
      var a = Math.ceil(n / 2), b = n - a;
      var unit = function (k) { var p = (k - 3) / 2; return k % 2 ? (p ? (p === 1 ? 'one pair' : p + ' pairs') + ' and ' : '') + 'one trio' : (k === 2 ? 'one pair' : k / 2 + ' pairs'); };
      return 'Side A has ' + a + ' learners (' + unit(a) + '). Side B has ' + b + ' (' + unit(b) + '). One person in each pair or trio drafts and another checks the evidence.' + (a % 2 || b % 2 ? ' In a trio the third names a missing question.' : '') + ' Hear one sentence from each side.';
    }
    var TIMING = [['0 to 1 min', 'Assign A and B. Read the opening. Each side sees only its own two replies.'], ['1 to 2 min', 'Ask for one presentation sentence and one unknown. Allow a spoken, signed or written answer in any shared language.'],
      ['2 to 3 min', 'Hear both accounts. Reveal that the interviews were with the same person. Ask which words changed.'], ['3 to 4 min', 'Share the last two replies and the person\'s correction. Ask which inference now needs repair.'],
      ['4 to 5 min', 'Get a revised sentence. Ask which question each learner will take into the next supervised interview.']];
    var rundown = function () { return '<ul class="tell">' + TIMING.map(function (t) { return '<li><b>' + t[0] + '.</b> ' + t[1] + '</li>'; }).join('') + '</ul>'; };
    function sheet(i, last) {
      var k = TI[i], pair = function (j) { return '<p style="margin:8px 0 2px"><b>' + esc(k.q[j][0]) + '</b></p><p style="margin:0 0 6px">' + qq(k.q[j][1]) + '</p>'; };
      var slip = function (g, f) { return '<div style="' + (g === 'B' ? 'border-top:1px dashed #000;margin-top:22px;padding-top:16px' : '') + '"><p class="small" style="margin:0">Department Without Walls. Fictional teaching case ' + (i + 1) + '. Slip ' + g + '</p><h3 style="margin:2px 0 4px">' + esc(k.title) + '</h3><p>' + esc(k.lead) + '</p>' + pair(f) + pair(f + 1) +
        '<p style="margin-top:10px"><b>Prepare one sentence for the team. What remains unknown?</b></p><p class="small">Use your own language. Be ready to point to the words that support your account. This is an interview fragment for practice. Real clinical and safety assessments take priority.</p></div>'; };
      return '<div style="page-break-after:always">' + slip('A', 0) + slip('B', 2) + '</div><div' + (last ? '' : ' style="page-break-after:always"') + '><p class="small" style="margin:0">Department Without Walls. Case ' + (i + 1) + '. For the teacher only. Not yet checked by a teacher.</p><h3 style="margin:2px 0 4px">' + esc(k.title) + ': two interviews</h3>' +
        '<p class="small">Cut the previous page in half. Split the room in two. With one learner, the teacher takes B. With a single shared sheet, read the interviews in turn and revise after B.</p>' + rundown() + '<p><b>' + esc(k.fac) + '</b></p>' + pair(4) + pair(5) +
        '<p style="margin-top:8px"><b>The person\'s correction.</b> ' + qq(k.repair) + '</p><p><b>Too strong.</b> ' + esc(k.claims[k.bad][0]) + ' ' + esc(k.claims[k.bad][1]) + '</p><p><b>One defensible revision.</b> ' + esc(k.model) + '</p><p><b>Still open.</b> ' + esc(k.unknown) + '</p>' +
        '<p><b>Take into supervision.</b> ' + qq(k.observe) + '</p><p class="small">With appropriate permission, agree who will observe and when. If that is not possible, arrange another opportunity. Rehearsal alone cannot establish competence.</p></div>';
    }
    var claims = function () { return opts(c().claims.map(function (s, i) { return btn('try', esc(s[0]), '', i, 'aria-pressed="' + (attempt === i) + '"'); })); };
    function explain() {
      var k = c(), right = k.bad === attempt;
      $('tiChoices').innerHTML = claims();
      $('tiExplain').innerHTML = '<div id="tiNote" tabindex="-1">' + card(right ? (shown50 ? 'Worked answer shown: this is the statement that goes beyond the evidence' : tries50 > 1 ? 'Yes, on attempt ' + tries50 + ': this goes beyond the evidence' : 'Yes: this goes beyond the evidence') : 'This statement has support', '<p>' + esc(k.claims[attempt][1]) + '</p>' + qa(k.claims[attempt][2]), right) +
        (right ? card('What I wanted you to understand', said(k.repair)) + '<p><b>One defensible revision.</b> ' + esc(k.model) + '</p><p><b>Still open.</b> ' + esc(k.unknown) + '</p>' +
          det(esc(k.check[0]), '<p>' + esc(k.check[1]) + '</p>') + card('Take this into supervision', '<p>' + esc(k.transfer) + '</p>', true) +
          det('Ask for observation: a script to say aloud', '<p>At the next suitable supervised encounter, follow local consent and privacy procedures. You could ask the teacher this.</p>' + said(k.observe) + '<p>Agree who will review it with you and when, if that is possible. This script sends no request and creates no record.</p>') +
          det('No opportunity yet: practise privately', '<p>' + esc(k.fallback) + '</p><p>Keep this as rehearsal. A missing opportunity says nothing about your ability. Ask your supervisor where an observation could be arranged.</p>') +
          row(btn('home', 'Finish: choose a case', 'primary'), btn('trade', 'Extra minute: trade a question', 'small'))
          : row(btn('again', 'Try another sentence', 'primary'), btn('reveal', 'Explain the overclaim', 'small'))) + '</div>';
      var n = $('tiNote'); try { n.focus({ preventScroll: true }); } catch (e) {} if (n.scrollIntoView) n.scrollIntoView({ block: 'nearest' });
    }
    function draw(focusSel, quiet) {
      var k = c(), s = '', n = sel.length;
      if (stage === 'home') {
        s = '<h4>The history you did not take</h4><p style="max-width:76ch">One person. Two interviews. How much of the history depends on the questions we choose?</p>' +
          '<div class="chips" role="group" aria-label="Choose how to practise">' + ['Practise alone', 'Teach a group'].map(function (t, i) { return btn('role', t, '', i, 'aria-pressed="' + (role === i) + '"'); }).join('') + '</div>' +
          '<p style="margin:12px 0 2px"><b>' + (role ? 'Run a five-minute discussion' : 'Choose a three-minute case') + '</b></p><p class="small muted" style="margin:0 0 8px">' + (role ? 'Give each half of the room a different interview. Use one screen, read aloud or print two slips.' : 'Ask two questions, present what you heard, then compare a colleague\'s interview.') + '</p>' +
          (role ? '' : '<p class="small" style="margin:0 0 8px"><label><input type="checkbox" id="tiBlind"' + (blind ? ' checked' : '') + '> Hide the question choices until I have asked my own</label></p>') +
          opts(TI.map(function (t, i) { return btn('case', '<b>' + (i + 1) + '. ' + esc(t.title) + '</b> <span class="muted">' + esc(t.tag) + '</span>', '', i); })) +
          det('How to use this well', '<p>All voices are fictional. Speak, think or sign your answer in a language you use comfortably. You can use paper privately. There is no timer. Keep the exercise apart from real patient records.</p><p>If you teach, invite two plausible readings before sharing the example. Ask which exact words support each. Finish with one question to try under supervision.</p>' + btn('printall', 'Print all four teaching packs', 'small')) +
          det('About the exercise', '<p>A fictional, formative exercise. Two questions are a limit for the exercise only: in a real assessment, safety checks and supervision come first. Nothing is scored, recorded or kept, and reloading the page clears your choices.</p><p>The idea rests on an experiment with 75 psychiatrists and 75 medical students, in which those who searched only for information that confirmed their first diagnosis reached the right one less often (Mendel R and colleagues. Confirmation bias: why psychiatrists stick to wrong preliminary diagnoses. Psychol Med 2011;41:2651-9). The four cases and the order of play come from a prototype sent by an outside reviewer on 24 December 2026.</p>');
      }
      if (stage === 'pick') {
        var qs = opts(k.q.map(function (q, i) { return sel.indexOf(i) >= 0 ? '' : btn('ask', esc(q[0]), '', i); }));
        s = head(n ? 'What would you ask next?' : k.title, 0) + lead() + (n ? card('First reply', qa(sel[0]), true) : '') +
          '<p style="margin:10px 0 2px"><b>' + (n ? 'Choose your second question.' : 'Choose your first question.') + '</b></p><p class="small muted" style="margin:0 0 6px">' + (n ? 'What could change your first impression?' : 'Try phrasing your own question before looking at these six.') + '</p>' +
          (blind ? det('I have my question: show the six options', '<p class="small muted">Choose the nearest one for this simulation. Which detail might your own wording have brought out?</p>' + qs) : qs) +
          (n ? row(btn('undo', 'Change first question', 'small')) : det('Help me choose', '<p>Try asking for one concrete experience. Then consider which part of your first impression is least well supported. There is no ideal pair.</p>'));
      }
      if (stage === 'present') s = head('Give your opening sentence', 1) + lead() + card('Your interview', duo(sel), true) +
        '<p style="margin-bottom:2px"><b>What can you say with confidence? What remains unknown?</b></p><p class="small muted" style="margin-top:0">Say it in your own language. Take a moment before you compare.</p>' +
        det('Give me a sentence starter', '<p>"The person describes ... . I would still want to ask about ... ."</p><p>Use one detail from a reply. Leave the cause open unless you have evidence.</p>') +
        row(btn('compare', 'See the other interview', 'primary'), btn('undo', 'Change second question', 'small'));
      if (stage === 'compare') s = head('Same person, different history', 2) + '<p>A colleague had the same opening and asked two different questions.</p><div class="g36">' + card('Your interview', duo(sel), true) + card('Your colleague\'s interview', duo(other())) + '</div>' +
        '<p style="margin-bottom:2px"><b>Which words in your opening would you keep, qualify or withdraw?</b></p><p class="small muted" style="margin-top:0">You can keep your first account if the new evidence supports it. Explain why.</p>' +
        row(btn('review', 'Read the remaining replies', 'primary'), btn('present', 'Back to my interview', 'small'));
      if (stage === 'review') {
        var oth = other(), rest = ALL.filter(function (i) { return sel.indexOf(i) < 0 && oth.indexOf(i) < 0; });
        s = head('Which sentence goes too far?', 3) + card('Two questions neither of you asked', duo(rest)) + det('Review the other four replies', duo(sel.concat(oth))) +
          '<p><b>Using all six replies, choose the least defensible claim.</b></p><div id="tiChoices">' + claims() + '</div><div id="tiExplain" aria-live="polite"></div>' + row(btn('compare', 'Back to both interviews', 'small'));
      }
      if (stage === 'trade') s = tag('Optional: one more minute') + '<h4>Trade one question</h4><p>If you had the same time again, which question would you give up? Try to justify the loss as well as the gain.</p><p><b>Let go of one</b></p>' +
        opts(sel.map(function (i) { return btn('swap', esc(k.q[i][0]), '', i, 'aria-pressed="' + (swap === i) + '"'); })) +
        (swap >= 0 ? '<p id="tiReplace" tabindex="-1"><b>Choose a replacement</b></p>' + opts(k.q.map(function (q, i) { return sel.indexOf(i) >= 0 ? '' : btn('extra', esc(q[0]), '', i, 'aria-pressed="' + (extra === i) + '"'); })) : '') +
        (extra >= 0 ? '<div class="g36" id="tiResult" tabindex="-1">' + card('What you lose', qa(swap, true)) + card('What you gain', qa(extra, true), true) + '</div><p><b>Would you make that trade? How would you recover what you lost later?</b></p>' : '') +
        row(btn('home', 'Finish', 'primary'), btn('back', 'Return to the revision', 'small'));
      if (stage === 'plan') s = tag('For the teacher: five minutes of interview practice') + '<h4>' + esc(k.title) + '</h4>' + lead() +
        '<div class="card36"><div class="field" style="max-width:260px;margin:0"><label for="tiSize">Learners in the room</label><input id="tiSize" type="number" value="' + group + '" min="1" max="300" step="1" inputmode="numeric"></div><p class="small" id="tiGroups" aria-live="polite" style="margin:8px 0">' + esc(split(group)) + '</p>' +
        row(btn('print', 'Print the slips and the teaching key', 'primary'), btn('side', 'Show A on screen', 'small', 0)) +
        '<p class="small muted">Print single-sided. Cut the first page into two slips for the groups, or read the parts separately. On a shared projector, show A first, ask everyone to commit to a sentence, then show B for revision. Skip the surprise.</p></div>' +
        '<p style="margin-bottom:4px"><b>Two accounts, one person</b></p>' + rundown() +
        det('What to listen for', '<p>Can the learner point to a reply, avoid filling in a missing fact, and update a sentence fairly? Accept more than one formulation. Do not score confidence, accent or speed.</p>') +
        row(btn('debrief', 'Go to the teaching key', 'small'), btn('side', 'Show B', 'small', 1));
      if (stage === 'side') s = tag('Interview ' + (showing ? 'B' : 'A') + ': a fictional exchange') + '<h4>Present one sentence</h4>' + lead() + card('Two replies', duo(showing ? [2, 3] : [0, 1]), !showing) +
        '<p><b>What would you say to the team? Name one thing you cannot yet say.</b></p>' +
        row(showing ? btn('debrief', 'Compare the accounts', 'primary') : btn('side', 'Next interview', 'primary', 1), showing ? btn('side', 'Show A again', 'small', 0) : '', btn('plan', 'Teaching plan', 'small'));
      if (stage === 'debrief') s = tag('For the teacher: debrief') + '<h4>You heard the same person</h4><div class="g36">' + card('Interview A', duo([0, 1]), true) + card('Interview B', duo([2, 3])) + '</div><p><b>' + esc(k.fac) + '</b></p>' +
        det('Read the two remaining replies and the correction', duo([4, 5]) + tag('What I wanted you to understand') + said(k.repair)) +
        det('After the group revises its sentence', '<p><b>A tempting overstatement.</b> ' + esc(k.claims[k.bad][0]) + '</p><p>' + esc(k.claims[k.bad][1]) + '</p><p><b>One defensible revision.</b> ' + esc(k.model) + '</p><p><b>Still open.</b> ' + esc(k.unknown) + '</p>') +
        card('A question for the teacher', '<p>Which phrase did I reward first? Was it the most fluent, or the best supported? What did I add myself?</p>') +
        card('Next supervised encounter', '<p>' + esc(k.transfer) + '</p><p><b>The resident\'s request.</b> ' + qq(k.observe) + '</p><p>Agree when to review together, with appropriate permission. If no opportunity exists, help to arrange one. Rehearsal alone cannot establish competence.</p>', true) +
        row(btn('home', 'Finish', 'primary'), btn('plan', 'Teaching plan', 'small'), btn('print', 'Print the pack', 'small'));
      box.innerHTML = '<div>' + s + (stage === 'home' ? '' : '<p class="small" style="margin-top:14px">' + btn('home', 'All four cases', 'link') + '</p>') + '</div><div id="tiSheet" hidden></div>';
      if (quiet) return;
      var f = focusSel && box.querySelector(focusSel);
      if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} if (f.scrollIntoView) f.scrollIntoView({ block: 'nearest' }); } else focusHead(box);
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ti]'); if (!b) return;
      var x = Number(b.dataset.x), go = b.dataset.ti;
      if (go === 'role') { role = x; stage = 'home'; return draw('[data-ti="role"][aria-pressed="true"]'); }
      if (go === 'try') { attempt = x; shown50 = false; tries50++; return explain(); }
      if (go === 'reveal') { attempt = c().bad; shown50 = true; return explain(); }
      if (go === 'again') { attempt = -1; $('tiChoices').innerHTML = claims(); $('tiExplain').innerHTML = ''; var fb = $('tiChoices').querySelector('button'); if (fb) fb.focus(); return; }
      if (go === 'swap') { swap = x; extra = -1; return draw('#tiReplace'); }
      if (go === 'extra') { extra = x; return draw('#tiResult'); }
      if (go === 'back') { stage = 'review'; draw(null, true); return explain(); }
      if (go === 'print' || go === 'printall') { var sh = $('tiSheet'); sh.innerHTML = go === 'print' ? sheet(idx, true) : TI.map(function (_, i) { return sheet(i, i === TI.length - 1); }).join(''); return printOnly(sh); }
      if (go === 'home') stage = 'home';
      else if (go === 'case') { idx = x; sel = []; attempt = swap = extra = -1; stage = role ? 'plan' : 'pick'; }
      else if (go === 'ask') { if (sel.length < 2 && sel.indexOf(x) < 0) sel.push(x); stage = sel.length === 1 ? 'pick' : 'present'; }
      else if (go === 'undo') { sel.pop(); stage = 'pick'; }
      else if (go === 'review') { attempt = -1; shown50 = false; tries50 = 0; stage = 'review'; }
      else if (go === 'trade') { swap = extra = -1; stage = 'trade'; }
      else if (go === 'side') { showing = x; stage = 'side'; }
      else stage = go;   /* present, compare, plan, debrief */
      draw();
    });
    box.addEventListener('change', function (e) { if (e.target.id === 'tiBlind') blind = e.target.checked; });
    box.addEventListener('input', function (e) { if (e.target.id !== 'tiSize') return; var v = e.target.valueAsNumber; $('tiGroups').textContent = split(v); if (Number.isInteger(v) && v >= 1 && v <= 300) group = v; });
    draw(null, true);
  })();

  /* ====================== 2. Your first junior ======================
     Learning by teaching: the resident teaches a rule to a first-year who follows it to the letter, sees where it breaks, repairs it, and is then examined
     on the rule they first taught. The four exercises and their changed examples come from the reviewer's prototype of 24 December 2026. */
  var FJ = [{"title":"Four hours of sleep","kind":"Phenomenology","quote":"Compared with my usual eight hours, I now sleep four. I feel rested and I don't catch up later.","claim":"This person describes sleeping less than usual, feeling rested and taking no compensatory naps.","lead":"I want to summarise this pattern in one sentence. What must I establish before I use it again?","bits":["Sleeps less than their own usual amount","Sleeps four hours or fewer","Feels rested the following day","Does not make up the sleep with naps"],"need":[0,2,3],"flips":[["\"Four hours has always been my pattern. I wake rested and never nap.\"","The duration is short, but no change from that person's usual sleep has been described."],["\"I used to sleep nine hours. Now I sleep six, feel rested and never nap.\"","A rigid four-hour threshold drops a genuine example of the relative change described here."],["\"I'm down from eight hours to four. I feel exhausted all day and cannot nap.\"","A shorter night with exhaustion does not support the full sentence. Ask how the person feels and whether they want more sleep."],["\"I'm down from eight hours to four at night. I feel rested, but only after a long catch-up nap each day.\"","The daytime sleep changes the account. Ask about the full 24 hours."]],"rule":"Compare with the person's usual sleep. Ask about next-day tiredness and compensatory sleep. Preserve the actual answers.","probe":"A night-shift worker now sleeps four hours by day instead of eight hours at night. They feel rested. Nobody asked about sleep outside that block. Would you use the whole sentence?","ans":1,"ex":"Ask about sleep over the rest of the 24 hours first. The change of shift also deserves exploration.","boundary":"This tests a description of sleep. No single answer or combination here diagnoses a mood episode. Consider clinical context, causes and other symptoms with a supervisor.","source":"Conceptual background: Practitioner Review on the assessment of bipolar disorder in children and adolescents, PMCID PMC2786990. The wording test is fictional."},{"title":"The negative finding","kind":"Mental state examination","quote":"Today I asked about hearing voices in the past 24 hours. The person answered aloud, \"No, none during that time.\"","claim":"Asked today, the person reported hearing no voices over the previous 24 hours.","lead":"Which details do I need to support every word of that statement?","bits":["The person answered for themselves","The answer was spoken aloud","The question and answer were exchanged today","The negative response covered the previous 24 hours"],"need":[0,2,3],"flips":[["A relative answered aloud today. \"They told me they heard no voices in the past 24 hours.\" The person was not asked.","The relative supplied a second-hand account. Keep the attribution clear."],["The person was asked today. They typed, \"I have heard no voices in the past 24 hours.\"","The person communicated the answer directly in writing. Speech is unnecessary for this claim."],["Yesterday the person answered aloud that they had heard no voices in the preceding 24 hours. There has been no new interview.","The assessment date and its time window cannot be silently advanced."],["Asked aloud today, \"Are you hearing voices right this second?\" the person said, \"No.\" No other period was discussed.","An answer about this moment leaves the rest of the day open."]],"rule":"Preserve who supplied the account, when it was obtained and exactly which interval it covers.","probe":"A person is asked today through a professional interpreter. Their reply is translated as \"I have not heard any voices in the past 24 hours.\" The meaning and source are clear. Is the sentence supported?","ans":0,"ex":"The person supplied the account, with language support. Document the interpreter's involvement separately.","boundary":"This sentence records a specific report. It cannot establish the absence of other perceptual experiences or replace a full assessment.","source":"Fictional exercise in source attribution and precise documentation."},{"title":"Whose plan was it?","kind":"Psychotherapy supervision","quote":"After considering several tasks, I chose the two-minute walk. I said I would try it on Sunday and wrote that in my diary.","claim":"The person chose the activity and agreed when to try it.","lead":"I want to keep a distinction between a task we proposed and a task someone chose. What evidence do I need?","bits":["They personally selected the activity","They put the plan in writing","They agreed to a time for trying it","The proposed time was on a weekend"],"need":[0,2],"flips":[["The therapist chose the walk. The person wrote it down and agreed to Sunday, explaining they had not been offered a choice of activity.","Accepting the timing of an assigned activity does not establish who selected the task."],["The person chose the walk and agreed aloud to try it on Sunday. They did not write it down.","Writing may support recall. It is not required to establish this particular account."],["The person chose the walk. They wrote down the therapist's proposed Sunday slot but said, \"I can't commit to a time yet.\"","Recording a suggested weekend time does not mean it was agreed."],["The person chose the walk, agreed to Tuesday morning and wrote it down.","The day of the week is incidental."]],"rule":"Describe who chose the task and whether the person agreed to a time. Keep proposals distinct from agreements.","probe":"The person proposed the activity and agreed to try it after their next shift. Their rota varies and there is no fixed clock time. Does the sentence fit?","ans":0,"ex":"A specific agreed event can anchor the plan. The sentence does not require a clock time.","boundary":"An agreed activity does not establish completion, consent to other interventions or likely benefit.","source":"Fictional documentation exercise. The task illustrates wording only."},{"title":"The conference abstract","kind":"Journal club","quote":"In a fictional randomised trial the prespecified symptom score was lower in group A at week eight. The direct A minus B estimate was −3, with a 95% interval from −5 to −1. A also improved significantly from baseline.","claim":"At week eight, the reported 95% interval for the direct A minus B difference in mean scores lies entirely below zero.","lead":"What makes that precise statistical sentence defensible?","bits":["The estimate directly compares A with B","The contrast is for week eight","Group A improved significantly from its own baseline","The entire 95% interval for A minus B is negative"],"need":[0,1,3],"flips":[["At week eight A improved significantly. Its mean change from baseline was −3, with a 95% interval of −5 to −1. No A versus B estimate was reported.","The negative interval is for a different comparison. A change within one arm cannot establish the between-arm contrast."],["At week four the direct A minus B interval was −5 to −1. A improved significantly from baseline. Week eight results are pending.","The interval refers to the wrong time point."],["At week eight the direct A minus B 95% interval was −5 to −1, although A's change from its own baseline was not significant.","A separate within-group test is unnecessary to describe the direct contrast."],["At week eight A improved significantly from baseline. The direct A minus B 95% interval ran from −5 to +1.","The interval crosses zero. The within-arm result cannot repair that."]],"rule":"Read the contrast, assessment time and interval together. Keep within-arm and between-arm questions separate.","probe":"At week eight, the trial reports the reverse contrast, B minus A, with a 95% interval of +1 to +5. The units and model are identical. Can the original sentence stand after reversing the signs?","ans":0,"ex":"Yes. Reversing the contrast gives an ordered interval of −5 to −1 for A minus B. The original direction must be clear.","boundary":"This wording establishes neither clinical importance nor whether a lower score is desirable. All estimates are invented.","source":"Statistical background: Bland and Altman, Trials, 2011, PMID 22192231."}];
  (function () {
    var box = boxOf('fjBox'); if (!box) return;
    var ix = 0, step = 0, chosen = [], first = [], miss = -1, retries = 0, last = 0, shownRule50 = false, folio = [];   /* folio: the first rule taught in each finished exercise, for this visit only */
    var d = function () { return FJ[ix]; }, STG = ['Teach', 'Test', 'Your viva', 'Next time'];
    var btn = function (act, label, arg, cls) { return '<button type="button" class="' + (cls === undefined ? 'primary' : cls) + '" data-fj="' + act + '" data-i="' + (arg || 0) + '">' + label + '</button>'; };
    var choices = function (key, arr) { return '<div class="simopts">' + arr.map(function (v, j) { return btn(key, esc(v), j, ''); }).join('') + '</div>'; };
    var recap = function (a, arr) { return arr.map(function (i) { return esc(a.bits[i]); }).join('; '); };
    var done = function (i) { return folio.some(function (f) { return f[0] === i; }); };
    var flips = function (a) { return a.flips.map(function (v, i) { return '<p><b>' + (i + 1) + '.</b> ' + esc(v[0]) + ' ' + esc(v[1]) + '</p>'; }).join(''); };
    function testRule(list) { var a = d(); return a.need.filter(function (i) { return list.indexOf(i) < 0; }).concat(list.filter(function (i) { return a.need.indexOf(i) < 0; })); }
    function reset() { step = 0; chosen = []; first = []; miss = -1; retries = 0; last = 0; shownRule50 = false; }
    function head(title, msg) { return (step < 4 ? steps(STG, step) : '') + '<h4>' + title + '</h4><p style="max-width:76ch">' + msg + '</p>'; }
    function vcard(f) {
      var a = FJ[f[0]], pieces = f[1], wrong = a.need.filter(function (j) { return pieces.indexOf(j) < 0; })[0], strict = pieces.filter(function (j) { return a.need.indexOf(j) < 0; })[0];
      var flip = wrong !== undefined ? wrong : (strict !== undefined ? strict : a.need[a.need.length - 1]);
      var q = wrong !== undefined ? 'Can you invent a completely different example where all your conditions hold, yet the full sentence would overstate the evidence?' : (strict !== undefined ? 'Could your original rule turn away a valid example? Give me a fresh case that breaks just one unnecessary condition.' : 'Your original rule passed. Remove one condition, then invent two examples that differ only on that point. Why should my wording change?');
      return card(esc(a.kind) + ': ' + esc(a.title), '<p class="small muted" style="margin:0">Your first teaching rule</p><p>' + recap(a, pieces) + '</p>' + tag('Your junior asks') + said(q) + '<p><b>The sentence under examination.</b> ' + esc(a.claim) + '</p>' +
        det('One clue if you are stuck', '<p>' + esc(a.bits[flip]) + '</p>') +
        det('Compare after answering', '<p>One way to test the limit is to change this feature alone: ' + esc(a.bits[flip].charAt(0).toLowerCase() + a.bits[flip].slice(1)) + '.</p><p>' + esc(a.flips[flip][0]) + ' ' + esc(a.flips[flip][1]) + '</p><p>Can you change the setting while keeping the reasoning intact?</p>') +
        det('What a good answer does', '<p>Give a new example, identify the one decisive change and say the revised sentence in the words you would teach a junior. ' + esc(a.boundary) + '</p>'), true);
    }
    function draw(quiet) {
      var a = d(), s = '';
      if (step === 0) s = head('Your first junior', 'You have a new first-year resident. Teach them when a sentence is justified. They will follow every condition you choose, even the one you forgot to question.') +
        '<div class="field" style="max-width:420px"><label for="fjCase">Choose an exercise</label><select id="fjCase">' + FJ.map(function (v, j) { return '<option value="' + j + '"' + (ix === j ? ' selected' : '') + '>' + (j + 1) + '. ' + esc(v.title) + ' (' + esc(v.kind.toLowerCase()) + ')</option>'; }).join('') + '</select></div>' +
        card(esc(a.kind) + ': ' + esc(a.title), '<p class="said">' + esc(a.quote) + '</p>' + tag('The sentence your junior wants to write') + '<p><b>' + esc(a.claim) + '</b></p><p><b>Your junior asks:</b> ' + qq(a.lead) + '</p>', true) +
        '<p style="margin:12px 0 2px"><b>Which details must always be true?</b></p><p class="small muted" style="margin:0 0 8px">All four fit this example. Pick only the conditions needed to support the exact sentence. Your junior will require every box you tick.</p>' +
        a.bits.map(function (v, i) { return '<label class="opt36"><input type="checkbox" value="' + i + '"' + (chosen.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + esc(v) + '</span></label>'; }).join('') +
        row(btn('teach', retries ? 'Run the revised rule' : 'Teach this rule')) +
        det('What the junior can do', '<p>The exercise uses a fixed set of fictional examples, each changing one detail. The junior follows your conditions literally. This tests the precision of a sentence, never a clinical decision.</p>') +
        det('Scope and sources', '<p>' + esc(a.boundary) + ' ' + esc(a.source) + '</p><p>The idea of learning by teaching a pupil who follows you to the letter comes from work on teachable agents; no paper on it was read for this page. The four exercises come from a prototype sent by an outside reviewer on 24 December 2026. Nothing is scored or kept.</p>') +
        (folio.length ? row(btn('viva', 'The viva you wrote: ' + folio.length + ' of ' + FJ.length + ' exercises', 0, '')) : '');
      if (step === 1) {
        var too = miss >= 0 && a.need.indexOf(miss) >= 0;
        s = head(miss < 0 ? (shownRule50 ? 'The worked rule, shown to you.' : retries ? 'The rule held up, after a repair.' : 'The rule held up.') : '"I followed your rule."', miss < 0 ? (shownRule50 ? 'These are the worked conditions, not a rule of your own. Against them your junior checked four variations, each with one changed detail.' : 'Your junior checked four variations, each with one changed detail. The sentence was used only where supported in this small set.') : 'One detail changed. Your junior kept every instruction you gave.') +
          card('Your conditions', '<p>' + recap(a, chosen) + '</p>' + tag('The sentence being tested') + '<p><b>' + esc(a.claim) + '</b></p>') +
          (miss >= 0 ? card('Changed example', '<p class="said">' + esc(a.flips[miss][0]) + '</p><div class="note" style="margin:8px 0"><p style="margin:0"><b>The junior\'s decision.</b> ' + (too ? '"I would use the sentence. All your required conditions still hold."' : '"I would leave the sentence out. One of your required conditions no longer holds."') + '</p></div>' +
              '<p><b>What exactly would you change in your teaching?</b> Say the repair aloud before you look at the explanation.</p>' + det('Show why this matters', '<p>' + esc(a.flips[miss][1]) + '</p>') + '<p class="small muted">' + esc(a.boundary) + '</p>', true) + row(btn('edit', 'Repair my rule'), btn('reveal', 'See the worked rule', 0, ''))
            : card('One way to teach it', '<p>' + esc(a.rule) + '</p>', true) + row(btn('probe', 'Try an unfamiliar example')) + det('See all four changes', flips(a)));
      }
      if (step === 2) s = head('Now it is your viva.', 'The junior has brought a different example. Decide whether that same sentence is supported by this information.') + card('The original sentence', '<p><b>' + esc(a.claim) + '</b></p>') +
        card('', '<p>' + esc(a.probe) + '</p>' + choices('final', ['Yes, the sentence is supported.', 'I would leave it open or revise it.']), true) + det('Remind me of the rule', '<p>' + esc(a.rule) + '</p>');
      if (step === 3) s = head('What will you teach next time?', 'Try to give the junior a useful rule in a single breath.') +
        card('Your viva response', '<p>' + (last === 0 ? 'You would use the sentence.' : 'You would qualify or defer the sentence.') + '</p><div class="note" style="margin:8px 0"><p style="margin:0"><b>' + (a.ans === last ? 'The example supports your choice.' : 'Reconsider this detail.') + '</b> ' + esc(a.ex) + '</p></div>' +
          '<p><b>Where you started.</b> ' + recap(a, first) + '</p><p><b>One defensible teaching point.</b> ' + esc(a.rule) + '</p><p class="small muted">' + esc(a.boundary) + '</p>', true) +
        row(btn('viva', 'Let my junior examine me: ' + folio.length + (folio.length === 1 ? ' case' : ' cases'))) + det('Four examples to try with a colleague', flips(a)) + det('Source note', '<p>' + esc(a.source) + '</p>') +
        row(btn('more', 'Next: ' + esc(FJ[(ix + 1) % FJ.length].title), 0, ''), btn('reset', 'Try again', 0, ''));
      if (step === 4) s = '<h4>The viva you wrote</h4><p style="max-width:76ch">One question for each exercise you have finished since opening this page. Use only fictional examples. Answer aloud without hints, then compare.</p>' + folio.map(vcard).join('') +
        '<p class="small muted">Your first rule for each finished exercise stays on this page until you clear the viva or reload. It is kept nowhere else.</p>' + row(btn('more', 'Next exercise'), btn('clear', 'Clear the viva and begin again', 0, ''));
      box.innerHTML = '<div>' + s + (step > 0 && step < 3 ? '<p class="small" style="margin-top:14px">' + btn('reset', 'Start over', 0, 'link') + '</p>' : '') + '</div>';
      if (step === 0) { var sync = function () { chosen = [].map.call(box.querySelectorAll('input[type=checkbox]:checked'), function (x) { return Number(x.value); }); box.querySelector('[data-fj="teach"]').disabled = chosen.length === 0; }; sync(); }
      if (!quiet) focusHead(box);
    }
    box.addEventListener('change', function (e) {
      if (e.target.id === 'fjCase') { ix = Number(e.target.value); reset(); draw(true); $('fjCase').focus(); return; }
      if (e.target.type === 'checkbox') { chosen = [].map.call(box.querySelectorAll('input[type=checkbox]:checked'), function (x) { return Number(x.value); }); box.querySelector('[data-fj="teach"]').disabled = chosen.length === 0; }
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fj]'); if (!b) return; var a = b.dataset.fj, n = Number(b.dataset.i);
      if (a === 'teach') { if (!chosen.length) return; if (!first.length) first = chosen.slice(); var t = testRule(chosen); miss = t.length ? t[0] : -1; step = 1; shownRule50 = false; }
      else if (a === 'edit') { step = 0; retries++; draw(true); var f = box.querySelector('input[type=checkbox]'); if (f) { f.focus(); f.scrollIntoView({ block: 'center' }); } return; }
      else if (a === 'reveal') { chosen = d().need.slice(); miss = -1; step = 1; shownRule50 = true; }
      else if (a === 'probe') step = 2;
      else if (a === 'final') { step = 3; last = n; if (!done(ix)) folio.push([ix, first.slice()]); }
      else if (a === 'viva') step = 4;
      else if (a === 'clear') { folio = []; ix = 0; reset(); }
      else if (a === 'more') { ix = (ix + 1) % FJ.length; reset(); }
      else if (a === 'reset') reset();
      draw();
    });
    draw(true);
  })();

  /* ====================== 3. Who did the thinking? ======================
     Two candidates give the same answer. Only the examiners' prompts show how much of it each candidate produced. For teachers and examiners.
     The four exchanges come from the reviewer's prototype of 24 December 2026; the format draws on Pearce and Chiavaroli's taxonomy of prompting (2020). */
  var WT = [{"kind":"Psychopathology","title":"The fluent viva","target":"Generate a distinction, then suggest how to investigate it.","stem":"The person describes a sentence that \"keeps coming back\". The examiner wants to explore the nature of the experience.","parts":["I would distinguish a recurring thought","from a voice-like experience.","I would ask them to describe the last time it happened in their own words."],"talks":[["What possibilities would you keep open, and how would you explore them?",[],"The prompt sets the task. The candidate supplies both possibilities and the opening question."],["Could this be a recurring thought or a voice-like experience? How would you explore it?",[0,1],"The examiner supplies the two possibilities. The candidate contributes a useful opening question."]],"follow":"A different person says \"My mind goes blank in the middle of conversations.\"","ask":["What could that phrase mean to this person? Give two possibilities and a question that helps distinguish them.","Could this be anxiety or a disruption of thought? How would you distinguish those?","Tell me whether this is a disruption of thought."],"why":["This elicits generation and exploration without naming an explanation.","Useful for teaching a contrast. The examiner has already chosen the two possibilities.","This narrows the task to one explanation. It provides little evidence about generating alternatives."],"best":0,"listen":"Listen for two plausible meanings and an enquiry tied to the actual experience. A sensible opening would ask for one recent example, what happened immediately before the pause and how the conversation resumed.","mark":"The candidate proposed a first question after the two possibilities had been supplied. Independent generation needs a fresh example."},{"kind":"Clinical formulation","title":"The elegant formulation","target":"Identify a possible maintaining process and propose an observation that could challenge it.","stem":"After several missed classes, a student feels much calmer on deciding to stay home. No longer-term pattern has been established.","parts":["Immediate relief may maintain avoidance.","I would compare attending and staying home,","including what happens to anxiety the following morning."],"talks":[["Think about whether immediate relief maintains avoidance. Compare the days the student attends and stays home. What would you check?",[0,1],"The mechanism and comparison were supplied. The follow-up time and outcome came from the candidate."],["What might keep this pattern going? How would you investigate your explanation?",[],"The reasoning is generated in response to a task. It remains a hypothesis, and another example is needed to establish consistency."]],"follow":"Another person repeatedly asks for reassurance before beginning work. They get started soon afterwards.","ask":["How would you prove that reassurance reinforces this pattern?","Suggest one explanation for the pattern. What observation would make you reconsider it?","Ask about anxiety before and after reassurance. What answer do you expect?"],"why":["The mechanism and desired conclusion are both supplied.","This asks for a mechanism and an observation that could weaken it.","A legitimate scaffold, but the observation to collect was supplied."],"best":1,"listen":"Listen for a plausible alternative as well as a test, such as whether reassurance provides genuinely missing instructions. Avoid treating an inferred function as an established fact.","mark":"The candidate added a next-day outcome to a proposed comparison. The ability to generate and challenge a mechanism still needs observation."},{"kind":"Research supervision","title":"The excellent journal club","target":"Spot a mismatch in a trial claim and propose a better analysis to inspect.","stem":"A slide says one group improved significantly, the other did not, so the groups differ. No direct group comparison is displayed.","parts":["Those separate within-group tests do not establish a difference between arms.","I would ask for a direct between-group estimate","and its confidence interval at the planned endpoint."],"talks":[["Which conclusion is unsupported, and what result would you ask to see?",[],"The candidate identified the mistake, the comparison and the need to quantify uncertainty."],["The within-arm tests cannot establish a between-arm difference. What else should we see?",[0],"The candidate still supplied the alternative estimate, its interval and time point. That contribution matters."]],"follow":"A subgroup analysis is significant in younger participants and non-significant in older participants. The slide claims the effects differ by age.","ask":["Ask for an interaction test. How would you interpret it?","Do you agree with the subgroup conclusion?","What does the slide establish about age differences, and what analysis would address the claim?"],"why":["The examiner has supplied the analysis. This tests interpretation.","This allows a yes or no response and may not reveal reasoning.","The learner has to state the inference and generate a way of testing it."],"best":2,"listen":"Listen for direct comparison of the effects, such as an appropriate interaction estimate with uncertainty. Ask whether the analysis was prespecified. Within-group comparison background: Bland and Altman, Trials, 2011, PMID 22192231.","mark":"The candidate generated a direct estimate with uncertainty after the flaw had been identified for them. Independent detection remains unobserved."},{"kind":"Communication skills","title":"The polished reply","target":"Acknowledge the concern, elicit its meaning and negotiate the order of discussion.","stem":"A family member says, \"Every appointment we start again. Nobody seems to remember what I said.\"","parts":["It sounds exhausting to repeat yourself.","What do you most want us to remember?","Shall we start with that today?"],"talks":[["Acknowledge how tiring repetition is, find out what matters most and agree what to cover first. What would you actually say?",[0,1,2],"The examiner supplied the sequence. The candidate still translated it into appropriate everyday language."],["Respond as you would in this conversation. I will play the family member.",[],"The candidate generated the sequence and wording. This is one simulated response, with no evidence yet of adapting to the family's next reply."]],"follow":"A different family member says, \"We keep getting advice we cannot follow.\"","ask":["Try your opening response. I'll answer in role, then you continue.","Start with empathy and ask what makes the plan impractical.","Ask which step is unrealistic, then propose a change."],"why":["The role-play leaves the strategy and wording open. A second turn samples adaptation.","This is a useful rehearsal with explicit support. It supplies part of the strategy.","This gives a sequence and may rush into solving a problem before understanding it."],"best":0,"listen":"Notice whether the learner first understands what is difficult, invites correction and negotiates a priority. If they do, respond in role with a new constraint and listen again.","mark":"The candidate expressed a supplied sequence sensitively. Observe how they select a response when the sequence is left open."}];
  (function () {
    var box = boxOf('wtBox'); if (!box) return;
    var ix = 0, step = 0, view = -1, guess = -1, reply = -1, active = false;
    var d = function () { return WT[ix]; }, STG = ['The answer', 'The examiners', 'Who supplied what', 'A fresh prompt'];
    var btn = function (act, label, arg, cls) { return '<button type="button" class="' + (cls === undefined ? 'primary' : cls) + '" data-wt="' + act + '" data-i="' + (arg || 0) + '">' + label + '</button>'; };
    var choices = function (key, arr) { return '<div class="simopts">' + arr.map(function (v, j) { return btn(key, esc(v), j, ''); }).join('') + '</div>'; };
    function reset() { step = 0; view = guess = reply = -1; active = false; }
    function head(title, msg) { return steps(STG, step) + '<h4>' + title + '</h4><p style="max-width:76ch">' + msg + '</p>'; }
    function draw(quiet, keepScroll) {
      var a = d(), answer = a.parts.join(' '), free = a.talks[0][1].length === 0 ? 0 : 1, assisted = 1 - free, s = '';
      if (step === 0) s = head('Who did the thinking?', 'Two candidates in separate mock vivas give exactly the same answer. First listen to the answer. Then listen to the examiners.') +
        '<div class="field" style="max-width:420px"><label for="wtCase">Choose an exercise</label><select id="wtCase">' + WT.map(function (v, j) { return '<option value="' + j + '"' + (ix === j ? ' selected' : '') + '>' + (j + 1) + '. ' + esc(v.title) + ' (' + esc(v.kind.toLowerCase()) + ')</option>'; }).join('') + '</select></div>' +
        card(esc(a.kind) + ': ' + esc(a.title), '<p>' + esc(a.stem) + '</p>' + tag('Both candidates say') + said(answer) + '<p><b>The skill you hope to see.</b> ' + esc(a.target) + '</p>', true) +
        '<p><b>What can you infer about independent reasoning?</b></p>' + choices('guess', ['Both independently demonstrated the target skill.', 'Neither independently demonstrated it.', 'I need to hear what each examiner asked.']) +
        det('For a faculty meeting', '<p>Ask colleagues to decide privately. Read both examiner prompts aloud, then mark where each idea first appeared. Keep the discussion on the process rather than grading a fictional candidate.</p>');
      if (step === 1) s = head('Now hear the examiners.', guess === 2 ? 'You wanted the question. Which prompt leaves more of the target reasoning for the candidate to generate?' : 'The final words alone cannot settle who generated the ideas. Listen to the prompts and reconsider.') +
        card('The shared answer', said(answer) + '<p><b>Target.</b> ' + esc(a.target) + '</p>') + '<div class="g36">' + a.talks.map(function (v, j) { return card('Examiner ' + (j ? 'B' : 'A'), said(v[0])); }).join('') + '</div>' +
        '<p><b>Which exchange shows more independent generation?</b></p>' + choices('view', ['Exchange A', 'Exchange B', 'They provide equivalent evidence.']);
      if (step === 2) s = head('Who supplied each idea?', view === free ? 'You identified the more open prompt. Compare the evidence line by line.' : 'Look at the first appearance of each idea. Exchange ' + (free ? 'B' : 'A') + ' leaves more of this task to the candidate.') +
        '<p class="small muted">The labels track ideas introduced in the visible conversation. They cannot tell us what either person already knew.</p>' + row(btn('toggle', active ? 'Restore the complete answers' : 'Hide examiner-supplied ideas')) +
        '<div class="g36">' + a.talks.map(function (v, j) { return card('Exchange ' + (j ? 'B' : 'A'), said(v[0]) + a.parts.map(function (ph, i) { return v[1].indexOf(i) >= 0 ? '<p class="part36 given36"><span>Examiner supplied the idea</span>' + (active ? '...' : esc(ph)) + '</p>' : '<p class="part36"><span>Candidate introduced the idea</span>' + esc(ph) + '</p>'; }).join('') + '<p class="small muted">' + esc(v[2]) + '</p>'); }).join('') + '</div>' +
        card('One defensible note for exchange ' + (assisted ? 'B' : 'A'), '<p>' + esc(a.mark) + '</p>', true) + row(btn('next', 'Try a different viva')) +
        det('When a prompt is appropriate', '<p>Coaching and assessment have different purposes. Offer help when it supports learning or safety. In a formal examination follow the agreed examiner guidance, document support appropriately and avoid a retrospective penalty.</p>');
      if (step === 3) s = head('Try a fresh prompt.', 'You want another sample of the same reasoning. Say your next question aloud before making a choice.') + card('New situation', '<p><b>' + esc(a.follow) + '</b></p><p><b>Target.</b> ' + esc(a.target) + '</p>', true) +
        (reply === -1 ? '<p><b>Which opening best samples this skill independently?</b></p>' + choices('reply', a.ask)
          : card('Your opening', said(a.ask[reply]) + '<div class="note" style="margin:8px 0"><p style="margin:0"><b>' + (reply === a.best ? 'What the prompt leaves open.' : 'What you are now testing.') + '</b> ' + esc(a.why[reply]) + '</p></div>' + (reply === a.best ? '' : '<p><b>Try this opening instead.</b> ' + qq(a.ask[a.best]) + '</p>') + '<p><b>What to listen for.</b> ' + esc(a.listen) + '</p>') +
            det('Compare all three openings', a.ask.map(function (q, i) { return '<p><b>' + esc(q) + '</b><br>' + esc(a.why[i]) + '</p>'; }).join('')) +
            card('At the next viva', '<p>Before recording your observation, complete two sentences. "I supplied ..." and "The candidate added ..."</p>', true) +
            row(btn('more', 'Next: ' + esc(WT[(ix + 1) % WT.length].title)), btn('reset', 'Repeat this case', 0, '')));
      s += det('Evidence and limits', '<p>The format draws on a taxonomy of examiner prompting (Pearce J, Chiavaroli N. Prompting candidates in oral assessment contexts: a taxonomy and guiding principles. J Med Educ Curric Dev 2020;7:2382120520948881). These invented exchanges are for examiner practice. The labels on each clause are one reading of these scripts and carry no marks. Never delay clinical intervention to test independence. The four exchanges come from a prototype sent by an outside reviewer on 24 December 2026. Nothing is scored or kept.</p>');
      var y = window.scrollY; box.innerHTML = '<div>' + s + (step ? '<p class="small" style="margin-top:14px">' + btn('reset', 'Start over', 0, 'link') + '</p>' : '') + '</div>';
      if (keepScroll) { window.scrollTo(0, y); var tb = box.querySelector('[data-wt="toggle"]'); if (tb) tb.focus({ preventScroll: true }); return; }
      if (!quiet) focusHead(box);
    }
    box.addEventListener('change', function (e) { if (e.target.id === 'wtCase') { ix = Number(e.target.value); reset(); draw(true); $('wtCase').focus(); } });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-wt]'); if (!b) return; var a = b.dataset.wt, n = Number(b.dataset.i);
      if (a === 'toggle') { active = !active; return draw(true, true); }
      if (a === 'guess') { step = 1; guess = n; } else if (a === 'view') { step = 2; view = n; } else if (a === 'next') step = 3; else if (a === 'reply') reply = n;
      else if (a === 'more') { ix = (ix + 1) % WT.length; reset(); } else if (a === 'reset') reset();
      draw();
    });
    draw(true);
  })();

  /* ====================== 4. Learning in progress (PG, My Record) ======================
     Where a resident has reached with a skill, and what is still needed. The skills, states and next steps are fixed lists, so nothing about a patient or
     another person can be typed. Two of the states say that the opportunity or the observer was missing: that is about access, not ability.
     Kept on this device only. It is a description, in any order; it is not a certificate, and nobody else sees it. */
  (function () {
    var box = boxOf('lpBox36'); if (!box) return;
    var SK = [
      ['Interviewing', [['k01', 'Opening an interview and agreeing what to cover'], ['k02', 'Asking what is different this time'], ['k03', 'Asking about thought interference'], ['k04', 'Asking about suicide and self-harm'], ['k05', 'Taking a history from a family member'], ['k06', 'Interviewing a child or adolescent'], ['k07', 'Working through an interpreter']]],
      ['Describing and formulating', [['k08', 'Describing mood and affect apart'], ['k09', 'Recording a negative finding precisely'], ['k10', 'Presenting a case in two minutes'], ['k11', 'Formulation: defending a causal link'], ['k12', 'Formulation without labels']]],
      ['Explaining', [['k13', 'Explaining a diagnosis'], ['k14', 'Explaining a medicine and its risks'], ['k15', 'Running a family meeting'], ['k16', 'Giving difficult news']]],
      ['Psychotherapy', [['k17', 'Staying with a silence'], ['k18', 'Agreeing a task the person chose'], ['k19', 'Inviting criticism of the therapy']]],
      ['Emergencies and liaison', [['k20', 'Assessing an agitated patient'], ['k21', 'Assessing capacity for one decision'], ['k22', 'Answering the referring team\'s question'], ['k23', 'Handing over at the end of a duty'], ['k24', 'Calling a senior']]],
      ['Research and teaching', [['k25', 'Reading a confidence interval'], ['k26', 'Testing a paper\'s main claim against its tables'], ['k27', 'Teaching a junior one rule'], ['k28', 'Giving feedback to a batchmate']]]
    ];
    var ST = [['u', 'I understand it'], ['r', 'I have rehearsed it'], ['o', 'Someone has observed me'], ['f', 'I have received feedback'], ['a', 'I have attempted it again'], ['t', 'I have applied it in another situation'], ['n', 'I have not had the opportunity'], ['w', 'I could not find someone to observe me']];
    var NX = [['', 'Not decided'], ['solo', 'Practise privately'], ['peer', 'Rehearse with a batchmate'], ['ask', 'Ask someone to watch'], ['post', 'Raise it at the next posting meeting'], ['again', 'Try it again in a different situation']];
    var name = {}; SK.forEach(function (g) { g[1].forEach(function (k) { name[k[0]] = k[1]; }); });
    var L = (D.store.get('lip36', []) || []).filter(function (x) { return x && name[x.k]; }), sure = false;
    var save = function () { D.store.set('lip36', L); };
    var sel = function (id, list, cur, lab) { return '<select id="' + id + '" aria-label="' + lab + '">' + list.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cur ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
    var gap = function (x) { return x.s === 'n' || x.s === 'w'; };
    function gapText() { return ['Opportunities I still need', ''].concat(L.filter(gap).map(function (x) { return '- ' + name[x.k] + ': ' + (x.s === 'n' ? 'no opportunity yet' : 'no observer was available'); }), ['', 'Could we look at where these could be arranged in the next posting?']).join('\n'); }
    function draw() {
      var gaps = L.filter(gap), used = L.map(function (x) { return x.k; });
      var s = '<div class="fields" style="align-items:flex-end"><div class="field" style="min-width:230px;flex:2"><label for="lpSkill">A skill you are still working on</label><select id="lpSkill"><option value="">Choose</option>' +
        SK.map(function (g) { return '<optgroup label="' + esc(g[0]) + '">' + g[1].filter(function (k) { return used.indexOf(k[0]) < 0; }).map(function (k) { return '<option value="' + k[0] + '">' + esc(k[1]) + '</option>'; }).join('') + '</optgroup>'; }).join('') + '</select></div>' +
        '<div class="field" style="min-width:200px;flex:1"><label for="lpState">Where you have reached</label>' + sel('lpState', ST, 'u', 'Where you have reached') + '</div><button type="button" class="primary" data-lp="add">Add</button></div><p class="small" id="lpSay" role="status" style="margin:6px 0 0"></p>';
      if (L.length) {
        s += '<div class="wrap36"><table class="t36"><thead><tr><th scope="col">Skill</th><th scope="col">Where I have reached</th><th scope="col">Next opportunity</th><th scope="col"><span class="small">Remove</span></th></tr></thead><tbody>' +
          L.map(function (x, i) { return '<tr><th scope="row" style="font-weight:600">' + esc(name[x.k]) + '<br><span class="small muted" style="font-weight:400">' + esc(D.fmt(D.parseD(x.d))) + '</span></th><td>' + sel('lpS' + i, ST, x.s, 'Where I have reached: ' + esc(name[x.k])) + '</td><td>' + sel('lpN' + i, NX, x.n || '', 'Next opportunity: ' + esc(name[x.k])) + '</td><td><button type="button" class="small" data-lp="rm" data-i="' + i + '" aria-label="Remove ' + esc(name[x.k]) + '">Remove</button></td></tr>'; }).join('') + '</tbody></table></div>' +
          '<p class="small" id="lpSum">' + L.length + (L.length === 1 ? ' skill' : ' skills') + ' in progress.' + (gaps.length ? ' ' + gaps.length + (gaps.length === 1 ? ' waits' : ' wait') + ' on an opportunity or an observer. That is about access to training, not about your ability.' : '') + '</p>';
        if (gaps.length) s += '<div class="note" style="margin:8px 0"><p style="margin:0 0 8px"><b>A sentence to take to your supervisor or the next posting meeting.</b> "I have not yet had the chance to practise ' + gaps.map(function (x) { return esc(name[x.k].charAt(0).toLowerCase() + name[x.k].slice(1)); }).join('; ') + ' with someone watching. Where could that be arranged?"</p><button type="button" class="small" data-lp="copy">Copy the list of opportunities I need</button></div>';
        s += '<div class="row" style="margin:8px 0"><button type="button" class="small" data-lp="clear">' + (sure ? 'Clear all ' + L.length + '? Press again' : 'Clear the list') + '</button></div>';
      } else s += '<div class="card36" style="margin-top:10px"><p class="tag36">A fictional example</p><p><b>Explaining a diagnosis.</b> I have received feedback. Next: try it again in a different situation.</p><p><b>Interviewing a child or adolescent.</b> I have not had the opportunity. Next: raise it at the next posting meeting.</p><p class="small muted">Nothing is listed yet. Choose a skill above to begin; one is enough.</p></div>';
      box.innerHTML = s;
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lp]'); if (!b) return; var a = b.dataset.lp;
      if (a === 'add') { var k = $('lpSkill').value; if (!name[k]) { $('lpSay').textContent = 'Choose a skill first.'; $('lpSkill').focus(); return; } L.unshift({ k: k, s: $('lpState').value, n: '', d: D.iso(D.today()) }); sure = false; save(); draw(); $('lpSay').textContent = 'Added. Change where you have reached at any time.'; $('lpSkill').focus(); return; }
      if (a === 'rm') { L.splice(Number(b.dataset.i), 1); sure = false; save(); draw(); $('lpSay').textContent = 'Removed.'; $('lpSkill').focus(); return; }
      if (a === 'copy') { D.copy(gapText()); return; }
      if (a === 'clear') { if (!sure) { sure = true; draw(); var c = box.querySelector('[data-lp="clear"]'); if (c) c.focus(); return; } L = []; sure = false; save(); draw(); $('lpSay').textContent = 'Cleared.'; $('lpSkill').focus(); }
    });
    box.addEventListener('change', function (e) {
      var m = /^lp([SN])(\d+)$/.exec(e.target.id || ''); if (!m || !L[+m[2]]) return;
      var x = L[+m[2]]; if (m[1] === 'S') x.s = e.target.value; else x.n = e.target.value; x.d = D.iso(D.today()); save();
      var id = e.target.id; draw(); var el = $(id); if (el) el.focus();
    });
    draw();
  })();

  /* ====================== 5. Who never made it into the dataset? (PG, Thesis Navigator) ======================
     Three numbers show the gap between "of those enrolled" and "of everyone eligible". The bounds are arithmetic, not a confidence interval. */
  (function () {
    var box = boxOf('wnBox'); if (!box) return;
    var f = function (id, lab, v) { return '<div class="field" style="min-width:150px;flex:1"><label for="' + id + '">' + lab + '</label><input id="' + id + '" type="number" min="0" max="100000" step="1" inputmode="numeric" value="' + v + '"></div>'; };
    box.innerHTML = '<p style="max-width:76ch">A fictional study. Of 100 eligible people, 60 enrol. Thirty of those enrolled report the outcome. A slide says: "Half of all eligible people have it." Change the numbers and see what can be said.</p>' +
      '<div class="fields">' + f('wnE', 'Eligible', 100) + f('wnN', 'Enrolled', 60) + f('wnY', 'Enrolled, with the outcome', 30) + '</div><div id="wnOut" aria-live="polite"></div>' +
      '<p class="small muted" style="max-width:76ch">Numbers only, and none is kept. A real analysis plan is agreed with your guide and a statistician.</p>';
    var pct = function (a, b) { return (Math.round(1000 * a / b) / 10) + '%'; };
    function out() {
      var E = $('wnE').valueAsNumber, N = $('wnN').valueAsNumber, Y = $('wnY').valueAsNumber, ok = [E, N, Y].every(function (v) { return Number.isInteger(v) && v >= 0 && v <= 100000; });
      if (!ok || E < 1 || N < 1) { $('wnOut').innerHTML = '<p class="note">Enter whole numbers: at least one person eligible and one enrolled.</p>'; return; }
      if (N > E || Y > N) { $('wnOut').innerHTML = '<p class="note">Those enrolled cannot outnumber those eligible, and those with the outcome cannot outnumber those enrolled.</p>'; return; }
      var miss = E - N;
      $('wnOut').innerHTML = '<div class="card36 b36"><p><b>Among those enrolled:</b> ' + Y + ' of ' + N + ' (' + pct(Y, N) + '). This is what the study observed.</p>' +
        (miss ? '<p><b>Among everyone eligible:</b> somewhere between ' + pct(Y, E) + ' (if none of the ' + miss + ' who did not enrol has the outcome) and ' + pct(Y + miss, E) + ' (if all of them do).</p><p class="small">These are the limits of what is logically possible. They are not a confidence interval, and they assume the outcome is yes or no and is known for everyone enrolled.</p>'
          : '<p>Everyone eligible enrolled, so the two figures are the same.</p>') +
        '<p style="margin-bottom:0"><b>Now repair the slide.</b> Which denominator does its sentence need? And who are the ' + (miss || 'missing') + ': people who were too unwell, too busy, never asked, or who said no?</p></div>';
    }
    box.addEventListener('input', out); out();
  })();

  /* ====================== 6. What the department still owes (Faculty, Education lost register) ======================
     A private count, for a head of department or a programme coordinator, of teaching that was planned and has not yet been given. Numbers and fixed
     choices only: no resident is named. The targets are the department's own; none is a regulatory requirement. Kept on this device only. */
  (function () {
    var box = boxOf('dbBox'); if (!box) return;
    var ROWS = ['Directly observed interviews', 'Psychotherapy supervision sessions', 'Observed family interviews', 'Individual thesis reviews', 'Mock long cases', 'Feedback followed by another attempt', 'Structured debriefs after an emergency'];
    var EX = [[12, 5], [20, 11], [8, 2], [12, 9], [6, 3], [10, 2], [8, 1]];
    var WHY = ['', 'The service was too busy', 'The department lacks the expertise', 'Planned, then cancelled more than once', 'No observer was free', 'It was never planned'];
    var HOW = ['', 'Inside an activity we already run', 'With a protected hour each week', 'With help from another unit or department', 'Needs a decision by the institution', 'Cannot responsibly be replaced by simulation'];
    var S = D.store.get('debt36', null) || { r: ROWS.map(function () { return ['', '', 0, 0]; }), who: '' }, fict = false;
    if (!S.r || S.r.length !== ROWS.length) S = { r: ROWS.map(function () { return ['', '', 0, 0]; }), who: '' };
    var num = function (v) { var n = Number(v); return v !== '' && Number.isInteger(n) && n >= 0 && n <= 9999 ? n : null; };
    var owe = function (r) { var p = num(r[0]), g = num(r[1]); return p === null || g === null ? null : Math.max(0, p - g); };
    var opt = function (list, cur) { return list.map(function (o, i) { return '<option value="' + i + '"' + (i === cur ? ' selected' : '') + '>' + (o || 'Choose') + '</option>'; }).join(''); };
    function text() {
      var rows = S.r.map(function (r, i) { return [ROWS[i], r, owe(r)]; }).filter(function (x) { return x[2]; }).sort(function (a, b) { return b[2] - a[2]; });
      var t = ['WHAT THE DEPARTMENT STILL OWES ITS RESIDENTS' + (fict ? ' (FICTIONAL EXAMPLE)' : ''), D.fmt(D.today()) + '. The targets are the department\'s own and are not regulatory requirements. No resident is named.', ''];
      if (!rows.length) return t.concat(['Nothing is recorded as still to arrange.']).join('\n');
      t = t.concat(rows.map(function (x) { return '- ' + x[0] + ': ' + x[2] + ' still to arrange (planned ' + x[1][0] + ', given ' + x[1][1] + ').' + (x[1][2] ? ' Why: ' + WHY[x[1][2]].charAt(0).toLowerCase() + WHY[x[1][2]].slice(1) + '.' : '') + (x[1][3] ? ' Recover: ' + HOW[x[1][3]].charAt(0).toLowerCase() + HOW[x[1][3]].slice(1) + '.' : ''); }));
      return t.concat(['', 'A RECOVERY PLAN FOR THE NEXT 30 DAYS', '1. This week: choose the two largest gaps above. Name who will arrange each, and by which date.', '2. Within two weeks: fit what can be recovered into activities that already run (rounds, case conference, OPD).', '3. Within 30 days: take what needs staff, time or expertise the department does not have to the institution, in writing.', '4. Say plainly which gaps cannot responsibly be filled by simulation, and what residents will be offered in their place.', '5. Count again in 30 days.', '', 'A resident should not leave carrying the cost of teaching the department did not give, without the gap being recorded.']).join('\n');
    }
    function draw() {
      var tot = 0, any = false;
      var body = S.r.map(function (r, i) { var o = owe(r); if (o !== null) { any = true; tot += o; }
        return '<tr><th scope="row" style="font-weight:600">' + ROWS[i] + '</th><td><input type="number" min="0" max="9999" step="1" inputmode="numeric" id="dbP' + i + '" value="' + esc(String(r[0])) + '" aria-label="Planned: ' + ROWS[i] + '"></td><td><input type="number" min="0" max="9999" step="1" inputmode="numeric" id="dbG' + i + '" value="' + esc(String(r[1])) + '" aria-label="Actually given: ' + ROWS[i] + '"></td><td id="dbO' + i + '">' + (o === null ? '<span class="muted">Not recorded</span>' : '<b>' + o + '</b>') + '</td><td><select id="dbW' + i + '" aria-label="Main reason: ' + ROWS[i] + '">' + opt(WHY, r[2]) + '</select></td><td><select id="dbH' + i + '" aria-label="How to recover: ' + ROWS[i] + '">' + opt(HOW, r[3]) + '</select></td></tr>'; }).join('');
      box.innerHTML = '<div class="row noprint" style="margin-bottom:8px"><button type="button" class="small" data-db="ex">Fill a fictional example</button><button type="button" class="small" data-db="clear">Clear</button></div><p class="fict" id="dbFict"' + (fict ? '' : ' hidden') + '>Fictional example. Clear it to start your own.</p>' +
        '<div class="wrap36"><table class="t36"><thead><tr><th scope="col">For one year group, this year</th><th scope="col">Planned</th><th scope="col">Actually given</th><th scope="col">Still to arrange</th><th scope="col">Main reason</th><th scope="col">How to recover</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
        '<p class="small" id="dbSum" role="status">' + (any ? 'Still to arrange, in all: ' + tot + '. A session that was held but taught nothing counts as not given.' : 'Enter what was planned and what was actually given. A blank is "not recorded", not zero.') + '</p>' +
        '<div class="row"><button type="button" class="primary" data-db="plan">Make a 30-day recovery plan</button><button type="button" data-db="copy">Copy</button></div><div class="field" style="margin-top:10px"><label for="dbOut">The plan<span class="hint">Edit it freely before you share it</span></label><textarea id="dbOut" style="min-height:220px"></textarea></div>' +
        '<p class="small muted" style="max-width:76ch">Numbers and choices only, kept on this device. It is for the department\'s own use: it ranks nobody, it is not sent anywhere, and it is not a return to any regulator.</p>';
    }
    function read() { S.r.forEach(function (r, i) { r[0] = $('dbP' + i).value.trim(); r[1] = $('dbG' + i).value.trim(); r[2] = Number($('dbW' + i).value) || 0; r[3] = Number($('dbH' + i).value) || 0; }); if (!fict) D.store.set('debt36', S); }
    box.addEventListener('change', function (e) { if (!/^db[PGWH]\d$/.test(e.target.id || '')) return; read(); var id = e.target.id, keep = $('dbOut').value; draw(); $('dbOut').value = keep; var el = $(id); if (el) el.focus(); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-db]'); if (!b) return; var a = b.dataset.db;
      if (a === 'ex') { fict = true; S = { r: EX.map(function (x, i) { return [String(x[0]), String(x[1]), [1, 2, 4, 3, 1, 5, 3][i], [1, 3, 2, 2, 1, 1, 4][i]]; }) }; draw(); $('dbOut').value = text(); return; }
      if (a === 'clear') { fict = false; S = { r: ROWS.map(function () { return ['', '', 0, 0]; }) }; D.store.set('debt36', S); draw(); return; }
      if (a === 'plan') { read(); $('dbOut').value = text(); $('dbOut').focus(); return; }
      if (a === 'copy') { var v = $('dbOut').value || text(); if (D.idCheck && D.idCheck(v)) { D.toast('Remove the ID-like number first'); return; } D.copy(v); }
    });
    draw();
  })();
})();
