/* Department Without Walls, PG 0.41 and Faculty 0.33, 29 December 2026. One file for both editions; each block draws only where its box is on the page.
   From a hypothetical exercise and three notes that the author brought on 29 December 2026. No resident, graduate or teacher was surveyed: the reviewer's
   paper says so, and every first-person line in these parts is invented.
   Both:    Two sides of the same room; What-ifs for a meeting.
   PG:      The last 100 days; Where would they have stopped me?
   Faculty: My own clinical practice; The design studio; My thesis students on one page.
   Only the ticks of The last 100 days are kept, on this device. Nothing else typed or chosen here is kept, and nothing is sent. No score is given.
   Not yet checked by a teacher. With withhold: true in config.js none of these parts is shown. */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var esc = D.esc, $ = function (id) { return document.getElementById(id); };
  var HELD = !!(D.CFG && D.CFG.withhold);
  var FAC = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  function boxOf(id) {
    var b = $(id); if (!b) return null;
    if (HELD) { b.innerHTML = '<p class="note">This part is new and has not yet been checked by a teacher, so this copy of the toolkit holds it back.</p>'; return null; }
    ['x36', 'x37', 'x38', 'x40', 'x41'].forEach(function (c) { b.classList.add(c); }); return b;
  }
  function printOnly(el) {
    if (D.idStop && D.idStop('printed')) return;
    var done = function () { document.body.classList.remove('pk'); el.classList.remove('pk-on'); el.hidden = true; window.removeEventListener('afterprint', done); };
    el.hidden = false; document.body.classList.add('pk'); el.classList.add('pk-on'); window.addEventListener('afterprint', done);
    try { window.print(); } catch (e) { done(); } setTimeout(done, 60000);
  }
  function wire(box, fn) { box.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-a]') : null; if (b && box.contains(b)) fn(b.getAttribute('data-a'), +b.getAttribute('data-n'), b); }); }
  var btn = function (a, n, label, cls, pressed) { return '<button type="button" data-a="' + a + '" data-n="' + n + '"' + (cls ? ' class="' + cls + '"' : '') + (pressed === undefined ? '' : ' aria-pressed="' + (pressed ? 'true' : 'false') + '"') + '>' + esc(label) + '</button>'; };
  var row = function () { return '<div class="row" style="margin:12px 0">' + [].slice.call(arguments).join('') + '</div>'; };
  var card = function (title, body, strong) { return '<div class="card36' + (strong ? ' b36' : '') + '">' + (title ? '<p class="tag36">' + esc(title) + '</p>' : '') + body + '</div>'; };
  var ul = function (a) { return '<ul class="l38">' + a.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; };
  var ol = function (a) { return '<ol class="l38">' + a.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>'; };
  var tbl = function (heads, rows) { return '<div class="tablewrap"><table class="stack"><thead><tr>' + heads.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td data-l="' + esc(heads[i]) + '">' + (i ? c : '<b>' + c + '</b>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; };
  var links = function (a) { return a.map(function (l) { return '<a href="' + l[1] + '">' + esc(l[0]) + '</a>'; }).join(' · '); };
  var SENT = 'From a note the author brought on 29 December 2026, reworded.';   /* 0.42: these notes were not a review by a teacher, and the words no longer suggest one */

  /* ================================================================== both: two sides of the same room ================================================================== */
  /* Eleven moments that a resident and a teacher share and seldom describe the same way. Each edition reads its own chair first. Nothing is typed, chosen or kept. */
  (function () {
    var box = boxOf('twoBox41'); if (!box) return;
    var first = FAC ? 'f' : 'r', open = {};
    /* 0.42: each moment has an address of its own, the page and a number and nothing else, so that a resident and a teacher can open the same one. No words of the reader's go into a link. */
    var OTHER = FAC ? ((D.CFG && D.CFG.pg) || 'https://suhaschandran4.github.io/Department-without-walls/') + 'common.html#twosides' : 'https://suhaschandran4.github.io/Department-Without-Walls-Faculty-Edition/supervision.html#twosides';
    function hashed() { var m = /^#twosides:(\d+)$/.exec(location.hash || ''); return m && +m[1] >= 1 ? +m[1] - 1 : -1; }
    var M = [
      { t: "The first supervision meeting",
        r: ["I do not know what is expected of me.", "You are waiting to be told what a good first month looks like. You do not want your first question to sound like a complaint."],
        f: ["I assumed this was clear by now.", "You have explained it to so many batches that it feels said. You are waiting to see what this resident asks."],
        gap: "Each waits for the other to begin. The expectations stay in the teacher's head, and the resident is later judged against them.",
        rs: "Could you tell me three things you expect of me this month, and one thing I should not do alone?",
        ts: "Here is what I expect this month, and here is when to call me. Tell me in a week which part was unclear.",
        pg: [["My first 30 days", "common.html#first30"], ["Good supervision", "common.html#super"]], fa: [["The supervision agreement", "supervision.html#agreement"], ["Induction", "department.html#induction"]] },
      { t: "The first interview alone",
        r: ["My consultant takes over every interview.", "You were three questions from where you were going. Now the patient is looking at the consultant, and you are not sure the interview was ever yours."],
        f: ["I do not know how long to let an interview go wrong.", "The patient is in front of you and the clinic is full. Waiting feels like neglect, and stepping in feels like teaching."],
        gap: "A rescue is felt as a verdict. Nobody agreed beforehand what stepping in would mean.",
        rs: "Before we start: if you need to step in, could you give me a sign first, and hand the interview back to me afterwards?",
        ts: "I will let you run it. If I come in, it is for the patient's time, and I will hand it back to you. We will talk for two minutes afterwards.",
        pg: [["Things nobody tells you: a signal for wait, help and take over", "seen.html#unwritten"], ["Be observed", "common.html#observe"]], fa: [["Senior residents: supervising without taking over", "academy.html#senior"], ["Observe", "assessment.html#observe"]] },
      { t: "The difficult night call",
        r: ["If I call, I am asked why I am calling. If I wait, I am asked why I did not call earlier.", "You rehearse the call twice before you make it. Part of you is still deciding whether to make it at all."],
        f: ["I wish the resident would tell me when they are unsure.", "You would rather be woken ten times for nothing than once too late. You may not know how your voice sounded at two in the morning last week."],
        gap: "A resident learns when to call from how the last call ended, far more than from any rule.",
        rs: "I am calling because I am not sure. This is what I see, this is what I think, and this is what I need from you.",
        ts: "Thank you for calling. What do you think is happening, and what would you like to do?",
        safe: "When there is doubt about safety or a medical cause, the resident calls. No card here changes that.",
        pg: [["Calls and referrals", "practice.html#calls"], ["Before your first night duty", "seen.html#first"]], fa: [["When a resident calls you", "supervision.html#calls"]] },
      { t: "The case presentation that went badly",
        r: ["I was taken apart in front of everyone.", "You remember the room more than the point. Next time you will prepare harder, and you will also say less."],
        f: ["I was trying to make the resident think.", "You asked the questions your own teachers asked you. You saw a resident who had not prepared. You did not see what the room did to the answer."],
        gap: "Questions meant as teaching are received as exposure. What the resident learns is to hide what they are unsure of.",
        rs: "Could you tell me the one thing to change next time? I would like to try it again with you before the next round.",
        ts: "The standard stays where it is. The correction comes in private, with one thing to change and a date for a second try.",
        pg: [["After a presentation that went badly", "seen.html#unwritten"], ["Presentations", "cases.html#present"]], fa: [["Repair", "safe.html#repair"], ["Feedback, and a second attempt", "assessment.html#feedback"]] },
      { t: "The thesis that has stalled",
        r: ["My guide is never available.", "You have stopped sending drafts, because the last one came back after six weeks, rewritten."],
        f: ["My student comes with nothing specific.", "You have several students. The ones who bring a question get an answer. This one brings a silence, and you learn of the trouble when three weeks are left."],
        gap: "Each waits for the other's move. The meeting ends with a general word of encouragement and no decision.",
        rs: "I have one decision for today, two ways I could go, and what it costs me to wait.",
        ts: "Before you leave: what is decided, who does what next, including me, and by when.",
        pg: [["Thesis Clinic form", "thesis.html#clinic"], ["Troubleshooting", "thesis.html#stuck"]], fa: [["Thesis meetings", "research.html#meeting"], ["How much should a guide do?", "research.html#howmuch"]] },
      { t: "The psychotherapy session that went nowhere",
        r: ["Eight sessions, and I cannot tell whether either of us is getting anywhere.", "You are afraid to say so in supervision, in case the answer is that you are the reason."],
        f: ["I cannot find residents who will keep a therapy case going.", "You have watched cases end at every change of posting. You hold back the next case, and the resident reads that as a judgement."],
        gap: "Without a case there is nothing to supervise, and without supervision the case does not last. Each reads the other's caution as a lack of interest.",
        rs: "I would like to bring one moment from the last session: what was said, what I said next, and what I wish I had said.",
        ts: "Bring the minute that felt worst. We will look at what you could say next, and none of it is marked.",
        pg: [["Psychotherapy log", "cases.html#therapy"], ["Therapy micro-skills", "labs.html#skills"]], fa: [["The alliance, ruptures and reactions", "therapy.html#alliance"], ["A session together", "therapy.html#transcript"]] },
      { t: "The feedback that changed nothing",
        r: ["Nobody gives me feedback I can use.", "You were told to read more and to be more confident. You cannot tell what to do differently on Monday."],
        f: ["I have said the same thing five times.", "You gave the feedback and saw no change. You did not arrange to watch again, so you cannot tell whether it was tried."],
        gap: "Feedback with no second attempt. One side hears a verdict, the other sees no change, and both stop.",
        rs: "What exactly did you see me do? And when could you watch me try it again?",
        ts: "This is what I saw, and this is one thing to change. I will watch again, on a different case, by this date.",
        pg: [["Feedback and meetings", "seen.html#feedback"], ["Be observed", "common.html#observe"]], fa: [["Feedback, and a second attempt", "assessment.html#feedback"], ["Mixed results", "development.html#discordant"]] },
      { t: "The first serious mistake",
        r: ["If I tell them, it will follow me for three years.", "You have already made sure the patient is safe. What is left is the telling, and you are working out who will hear it first."],
        f: ["I would rather hear it tonight than find it in the notes tomorrow.", "You are frightened too: for the patient, for the resident, and for what you will have to report. That fear can come out as anger."],
        gap: "The resident's silence looks like concealment, and the teacher's alarm looks like blame. The patient needs both of them to be quick and plain.",
        rs: "I think I have made an error. This is how the patient is now, this is what happened, and this is what I have done so far.",
        ts: "Thank you for telling me now. First the patient. Afterwards we will look at how it happened, and that part is about learning.",
        safe: "The patient's safety comes first, and your hospital's procedure decides what is reported and to whom. This card is only about the conversation between two people.",
        pg: [["After a mistake", "seen.html#unwritten"], ["After a serious event", "common.html#after"]], fa: [["Learning from a clinical error", "safe.html#errors"], ["After a serious incident", "safe.html#after"]] },
      { t: "Coming back after leave",
        r: ["I was given the old rota and left to catch up quietly.", "You do not want to explain why you were away, and you do not know what you missed."],
        f: ["I did not want to pry, so I asked nothing.", "You meant it as respect. It was received as not having been noticed."],
        gap: "Tact on both sides turns into silence, and the resident does the catching up alone.",
        rs: "I would rather not say why I was away. Could we go through what I missed, and what my first two weeks should look like?",
        ts: "You need not tell me why. Let us list what was missed, what can wait, and when we will check how it is going.",
        pg: [["Leave and hours", "seen.html#rules"], ["Plans for the weeks ahead", "planner.html#catchup"]], fa: [["Three years of meetings: returning after leave", "mentoring.html#plan"]] },
      { t: "The final examination",
        r: ["I know how to pass. I am not sure I can practise.", "You can answer on a complicated case. You have seldom been the one who decided, alone, on an ordinary one."],
        f: ["I cannot tell whether this resident is ready.", "You have heard them present for three years. You have seldom watched them decide."],
        gap: "Both are looking at the examination, and it measures only part of what each is worried about.",
        rs: "Before I leave, could you watch me see one patient from start to finish, and tell me what you would not yet trust me with?",
        ts: "This month you decide first and I speak second. Then I will tell you plainly what I would hand to you, and what I would not, yet.",
        pg: [["The last 100 days", "planner.html#last100"], ["Mock exam rubric", "cases.html#mock"]], fa: [["Supervision by task", "supervision.html#matrix"], ["Ready for more", "development.html#stretch"]] },
      { t: "From resident to teacher", rl: "From the junior's chair", fl: "From the new senior's chair",
        r: ["Last month we shared the duty room. Now you sign my notes.", "You are not sure whether you may still say \"I do not know\" to this person."],
        f: ["Yesterday these residents were my friends.", "You have to tell one of them that their work is not good enough, and nobody has shown you how to do that, or this job."],
        gap: "The new senior says nothing, to keep the friendship, or is harsher than with a stranger, to prove the role. The junior loses a friend and gains no teacher.",
        rs: "Tell me as my senior what to change. We can still be friends afterwards.",
        ts: "I am saying this as your senior: this is what I saw, and this is one thing to change. Ask me next week how it looked.",
        pg: [["Teaching as a resident", "academics.html#teach"], ["The Long Round", "planner.html#longround"]], fa: [["Supervising people who were your batchmates", "academy.html#batchmates"], ["Senior residents: twelve weeks", "academy.html#senior"]] }
    ];
    function side(who, m) {
      var x = who === 'r' ? m.r : m.f, lab = who === 'r' ? (m.rl || "From the resident's chair") : (m.fl || "From the teacher's chair");
      return '<div class="panel"><p class="tag36">' + esc(lab) + '</p><p><b>"' + esc(x[0]) + '"</b></p><p style="margin-bottom:0">' + esc(x[1]) + '</p></div>';
    }
    function one(m, i) {
      var b = first === 'r' ? 'f' : 'r';
      return '<details class="d40" data-i="' + i + '"' + (open[i] ? ' open' : '') + '><summary>' + (i + 1) + '. ' + esc(m.t) + '</summary><div class="grid2" style="align-items:start;margin-top:10px">' + side(first, m) + side(b, m) + '</div>' +
        '<p style="margin-top:12px"><b>Where it goes wrong.</b> ' + esc(m.gap) + '</p><p style="margin-bottom:4px"><b>One sentence each.</b></p>' +
        ul([(m.rl ? 'The junior' : 'The resident') + ': "' + esc(m.rs) + '"', (m.fl ? 'The new senior' : 'The teacher') + ': "' + esc(m.ts) + '"']) +
        (m.safe ? '<p class="note">' + esc(m.safe) + '</p>' : '') + '<p class="small">Open next: ' + links(FAC ? m.fa : m.pg) + '</p>' +
        '<p class="small" style="margin-bottom:0">' + btn('link', i, 'Copy a link to this moment', 'link') + ' · <a target="_blank" rel="noopener" href="' + OTHER + ':' + (i + 1) + '">The same moment in the ' + (FAC ? 'PG' : 'Faculty') + ' Edition</a></p></details>';
    }
    function draw(focus) {
      box.innerHTML = card('Both people may be telling the truth', '<p>Eleven moments that a resident and a teacher live through together and seldom describe the same way. ' + (FAC ? 'The teacher\'s chair is shown first here, and the resident\'s first in the PG Edition.' : 'The resident\'s chair is shown first here, and the teacher\'s first in the Faculty Edition.') + '</p>' +
        '<p>Every line is invented. No resident and no teacher was asked, and nothing here is a finding about any department. Nothing is typed, and nothing is kept.</p>', true) +
        '<div class="row" role="group" aria-label="Which chair is read first" style="margin:10px 0 12px">' + btn('first', 0, 'Resident\'s chair first', 'small', first === 'r') + btn('first', 1, 'Teacher\'s chair first', 'small', first === 'f') + '</div>' +
        M.map(one).join('') +
        card('Three ways to use it', ul(['Alone, before a meeting you are not looking forward to: read the other chair, and choose your one sentence.',
          'As a pair: each reads the other chair aloud, and says one thing they had not seen from their own.',
          'In a meeting of ' + (FAC ? 'teachers' : 'residents') + ': one moment, ten minutes. Ask what would have to be true for both lines to be honest.']) +
          '<p class="small muted" style="margin-bottom:0">A real dispute between two people in the room does not belong here, and nobody is asked about their own. The paired lines come from a hypothetical exercise that the author ran with an AI tool on 29 December 2026. No resident and no teacher was asked. The wording, the middle and the sentences are this toolkit\'s.</p>');
      if (focus !== undefined) { var f = box.querySelector('button[data-a="first"][data-n="' + focus + '"]'); if (f) f.focus(); }
    }
    function arrive(wait) {
      var i = hashed(); if (i < 0 || !M[i]) return;
      open[i] = true; draw();
      setTimeout(function () { var d = box.querySelector('details[data-i="' + i + '"]'), sm = d && d.querySelector('summary'); if (!d) return; d.scrollIntoView(); if (sm) sm.focus({ preventScroll: true }); }, wait);
    }
    draw(); arrive(700);
    window.addEventListener('hashchange', function () { arrive(60); });
    box.addEventListener('toggle', function (e) { var d = e.target; if (d && d.getAttribute && d.getAttribute('data-i') !== null) open[+d.getAttribute('data-i')] = d.open; }, true);
    wire(box, function (a, n, el) {
      if (a === 'first') { first = n ? 'f' : 'r'; draw(n); }
      if (a === 'link') {
        var url = location.href.split('#')[0].split('?')[0] + '#twosides:' + (n + 1), pr = D.copy(url);
        var say = function () { el.textContent = 'Link copied: moment ' + (n + 1); setTimeout(function () { el.textContent = 'Copy a link to this moment'; }, 4000); };
        if (pr && pr.then) pr.then(say); else say();
      }
    });
  })();

  /* ================================================================== PG: the last 100 days ================================================================== */
  /* What can only be done while you are still inside the hospital. Ticks are kept on this device under the key last100, like the list above it. No text is typed. */
  (function () {
    var box = boxOf('lastBox41'); if (!box) return;
    var G = [
      ["Work I have not yet done on my own", "Ask to do each one once, with a teacher watching.", [
        "Seen a new patient from the first question to the plan, and said my decision before my consultant spoke.",
        "Led a meeting with a family, and checked afterwards what each person had understood.",
        "Planned one discharge myself: the summary, the prescription, the follow-up and whom the family calls.",
        "Taken a call from a junior as the senior, with my consultant listening.",
        "Handed over a ward, and received one.",
        "Explained a diagnosis and a treatment to a patient, watched by a teacher."]],
      ["Only possible while I am still here", "These people and these rooms will not be down the corridor next year.", [
        "Asked the social worker to show me what they do before a discharge.",
        "Sat through one assessment with the psychologist, and one session run by a nurse or an occupational therapist.",
        "Watched once more what I may not see elsewhere, such as ECT from consent to recovery.",
        "Asked two teachers to watch one whole interview, and to name one habit I should drop.",
        "Asked for my references early, and told each person what I am applying for.",
        "Collected my own work: logbook, certificates, thesis and presentations. No patient's record, photograph or list leaves with me."]],
      ["What I have been avoiding", "Nothing is written here. Name them to yourself.", [
        "Named three things I have kept away from: a kind of patient, a conversation, a procedure or a subject.",
        "Chosen one of them, and asked for it this month.",
        "Told one teacher which it is."]],
      ["Conversations before I go", "", [
        "Asked a teacher: what should I unlearn?",
        "Asked someone who finished in the last two years what their first job expected that they had never rehearsed.",
        "Agreed with my guide what happens to the thesis after I leave.",
        "Named two people I can still call next year, and asked them."]],
      ["The first week alone, rehearsed", "", [
        "Taken one familiar case and planned it again with one support removed: no social worker, no psychologist, or the nearest colleague far away.",
        "Read what the first post asks of me that a consultant used to carry.",
        "Read The Long Round, from the teacher's chair this time."]]
    ];
    var MORE = [["Change the setting, in the reasoning sheet", "cases.html#rsheet"], ["Your first post after residency", "seen.html#first"], ["Before you move on: the thesis after you leave", "thesis.html#movingon"], ["Your first junior", "academics.html#teach"], ["The Long Round", "#longround"]];
    var N = G.reduce(function (n, g) { return n + g[2].length; }, 0);
    function count(A) { var k = 0, key; for (key in A) if (A.hasOwnProperty(key) && A[key]) k++; return k; }
    function draw() {
      var A = D.store.get('last100', null) || {};
      box.innerHTML = card('', '<p>The list above looks six months ahead and a hundred days past the result. This one is for the last hundred days inside the department: the things that are easy here and hard anywhere else.</p><p class="small muted" style="margin-bottom:0">Your ticks are kept only in this browser. Nothing else is typed, and no teacher sees the list unless you show it.</p>', true) +
        '<div class="grid2" style="align-items:start">' + G.map(function (g, k) {
          return '<div class="panel"><h4 style="margin:0 0 4px">' + esc(g[0]) + '</h4>' + (g[1] ? '<p class="small muted" style="margin:0 0 6px">' + esc(g[1]) + '</p>' : '') + '<ul class="ticks">' + g[2].map(function (x, i) {
            var id = k + '_' + i; return '<li class="' + (A[id] ? 'done' : '') + '"><input type="checkbox" id="l1_' + id + '" data-l1="' + id + '"' + (A[id] ? ' checked' : '') + '><label for="l1_' + id + '" style="font-weight:400;margin:0"><span>' + esc(x) + '</span></label></li>';
          }).join('') + '</ul></div>';
        }).join('') + '</div>' +
        '<p id="l1Count" class="small" role="status" style="margin:12px 0 4px">' + count(A) + ' of ' + N + ' ticked.</p>' + row(btn('clear', 0, 'Clear my ticks', 'small')) +
        '<p class="small">Open next: ' + links(MORE) + '</p>' +
        '<p class="small muted">From a note the author brought on 29 December 2026, proposing a last hundred days of residency. The items are this toolkit\'s, and no department has run the list yet.</p>';
    }
    draw();
    box.addEventListener('change', function (e) {
      var c = e.target.closest ? e.target.closest('[data-l1]') : null; if (!c) return;
      var B = D.store.get('last100', null) || {}; if (c.checked) B[c.getAttribute('data-l1')] = 1; else delete B[c.getAttribute('data-l1')];
      D.store.set('last100', B); c.closest('li').classList.toggle('done', c.checked); $('l1Count').textContent = count(B) + ' of ' + N + ' ticked.';
    });
    wire(box, function (a) { if (a === 'clear') { D.store.set('last100', {}); draw(); var b = box.querySelector('button[data-a="clear"]'); if (b) b.focus(); } });
  })();

  /* ================================================================== Faculty: my own clinical practice ================================================================== */
  /* Ten private questions about the teacher's own clinic, a look at what one's practice has narrowed to, and a way to ask one colleague to watch. Nothing is typed. */
  (function () {
    var box = boxOf('ownBox41'); if (!box) return;
    var Q = ["Which condition have I become uneasy about managing?", "Which treatment decision do I now make mostly from habit?", "What did I change my mind about, clinically, in the past year?",
      "Which kind of consultation do I find myself dreading, and what do those consultations have in common?", "What do my patients take away that differs from what I meant?", "Which skill have I let slip?",
      "Which statement do I teach that I have never checked for myself?", "When did someone last watch me conduct a whole interview?", "What would I do differently if a colleague I respect sat through my whole OPD?", "Who is still in a position to correct me?"];
    function sheet() {
      return '<div class="sheet38"><h2>My own clinical practice</h2><p class="s38top">Ten questions for yourself. Private: nothing is handed in, and no patient\'s or colleague\'s name goes on this paper.</p>' +
        '<table class="t38"><tbody>' + Q.map(function (q, i) { return '<tr><td style="width:6%">' + (i + 1) + '</td><td>' + esc(q) + '<br>&nbsp;<br>&nbsp;</td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="s38top"><b>One thing I will ask a colleague to watch:</b></p><p class="s38foot">From Department Without Walls, Faculty Edition: The Learning Faculty. Not yet checked by a teacher.</p></div>';
    }
    box.innerHTML = card('', '<p>The rest of this room is about what you know and how you teach. This part is about your own clinic. With seniority there may be fewer people who will correct you, and working quickly can be mistaken for still improving. That is a prompt to look, not a finding about you or about any department.</p><p class="small muted" style="margin-bottom:0">Nothing is typed here and nothing is kept. The sheet prints blank.</p>', true) +
      card('Ten questions, for yourself', ol(Q.map(esc)) + '<p class="small muted">The last question matters most. If the answer is nobody, the card below is one way to change it.</p>' + row(btn('print', 0, 'Print the ten questions', 'small primary')) + '<div id="ownSheet41" hidden></div>') +
      card('Twice a year: what has my practice narrowed to?', ul(['Think over the mix of your own work in the last six months: who you see, what you treat, what you now pass on to others.', 'Name one thing you seldom do any more and may still be asked to do, or to teach.', 'Decide which it is: something to refresh beside a colleague who does it often, or something to refer and to say plainly that you refer.']) +
        '<p class="small muted" style="margin-bottom:0">Your own recollection is enough for this. No record is opened and no list of patients is made.</p>') +
      card('Ask one colleague to watch one clinic', ul(['You choose the one thing to be watched: how you open, how you explain a medicine, how you end.', 'They sit in as any colleague might. Each patient is told who they are, and may say no.', 'They write nothing about any patient.', 'Afterwards you speak first. They describe what they saw on your chosen point only, and you settle on one thing to try.', 'Nothing is rated, reported or filed. Next month, change places.']) +
        '<p class="small">The same rules, set out in full: ' + links([["Peer coaching between colleagues", "commons.html#coach"], ["A knowledge check, with confidence", "#check"], ["No longer taught", "#unlearn"]]) + '</p>') +
      '<p class="small muted">The ten questions are from a note the author brought on 29 December 2026, reworded. No department has tried the sheet yet.</p>';
    wire(box, function (a) { if (a === 'print') { var s = $('ownSheet41'); s.innerHTML = sheet(); printOnly(s); } });
  })();

  /* ================================================================== PG: where would they have stopped me? ================================================================== */
  /* One invented presentation in twelve sentences. The resident marks where a listener has enough to decide what happens next, and then sees where two invented seniors
     stopped, and why. It is about the order and length of a presentation. It suggests no treatment. Nothing is typed or kept. */
  (function () {
    var box = boxOf('stopBox41'); if (!box) return;
    var S = [
      ["This is Mr S, 34, married, educated to the tenth standard, living with his wife and two children in a rented house.", 0],
      ["He was born at full term by a normal delivery, and his milestones were normal.", 2],
      ["He was brought last evening by his wife, and I consider her account reliable.", 0],
      ["He has not slept for five nights, and for three days he has said that his neighbours are planning to harm him.", 1],
      ["Last night he sat by the door until morning with a kitchen knife. He has not been to work for a week.", 1],
      ["He has taken very little food or water for two days.", 1],
      ["There has been no fever, head injury or fit, and no use of alcohol or other substances that his wife knows of.", 1],
      ["He had a similar episode six years ago, was treated for some months and stopped the medicine himself. We do not have those records.", 1],
      ["His father's brother had a mental illness. We do not know which.", 2],
      ["He was an average student at a government school, and has worked as a bus conductor for nine years.", 2],
      ["On examination he is watchful and answers after long pauses. He says the nurse's telephone is recording him. He denies any wish to die, and says he would defend himself if they came.", 1],
      ["My impression is a psychotic episode. I would like to discuss where he is treated, his food and fluids today, and who stays with him.", 1]
    ];
    var A = 6, B = 7, pick = -1, shown = false;   /* the two seniors stop after the seventh and the eighth sentence: index 6 and 7 */
    /* 0.42: what a listener has not yet heard, by the sentence that carries it, in the order that matters today. The feedback after a mark is built from this list,
       so a mark after the fourth sentence is told about the knife and the food and fluids, which it used to miss. */
    var NEED = [[4, 'that he sat by the door all night with a kitchen knife, frightened'], [5, 'that he has taken very little food or water for two days'], [3, 'why he was brought now: five nights without sleep, and three days of believing his neighbours mean him harm'],
      [6, 'what his wife was asked about fever, head injury, fits and substances'], [7, 'the earlier episode, and the treatment he stopped']];
    var CUES = ['Who he is, and why now', 'What is dangerous or urgent today', 'What has been asked about a medical cause or a substance', 'What happened before', 'What you found', 'What you are asking'];
    var SHORT = "Mr S, 34, a bus conductor, was brought by his wife last evening. He has not slept for five nights, and for three days has believed that his neighbours mean to harm him; last night he sat by the door with a kitchen knife. He has hardly eaten or drunk for two days. His wife reports no fever, head injury, fit or substance use that she knows of. One similar episode six years ago, treated for some months; he stopped the medicine, and we have no records. Today he is watchful, slow to answer, believes he is being recorded, has no wish to die and says he would defend himself. I think this is a psychotic episode. My questions are where he is treated, his food and fluids today, and who stays with him.";
    function verdict() {
      var miss = NEED.filter(function (x) { return x[0] > pick; }).map(function (x) { return x[1]; });
      if (pick < A) return '<p>You stopped earlier than both, after sentence ' + (pick + 1) + '. A listener who stopped you there would not yet have heard:</p>' + ol(miss) +
        '<p>The first two decide what happens today. A presentation can be short and still be too early.</p>';
      if (pick > B) return '<p>You let it run further than both, to sentence ' + (pick + 1) + '. Look at the sentences marked as able to wait: each is true, and none changes what happens today.</p>';
      return '<p>You stopped ' + (pick === A ? 'where the first senior did' : 'where the second senior did') + '. By then a listener has heard who he is, why he came now, the knife, the food and fluids, and what his wife was asked about a medical cause' + (pick === B ? ', and the earlier episode.' : '. The earlier episode comes in the next sentence.') + '</p>';
    }
    function draw() {
      var done = pick >= 0;
      var list = '<ol class="l38" id="stopList41">' + S.map(function (s, i) {
        var tags = '';
        if (done) {
          if (i === pick) tags += ' <b>[You stopped here]</b>';
          if (i === A) tags += ' <b>[The first senior stopped here]</b>';
          if (i === B) tags += ' <b>[The second senior stopped here]</b>';
          if (s[1] === 2) tags += ' <span class="small muted">[could have waited to be asked]</span>';
        }
        /* 0.42: twelve buttons shared one name. Each now says which sentence it follows, and keeps the words that are on it. */
        return '<li style="margin-bottom:8px">' + esc(s[0]) + tags + (done ? '' : ' ' + btn('stop', i, 'Enough here', 'small').replace('<button ', '<button aria-label="Enough here, after sentence ' + (i + 1) + ' of ' + S.length + '" ')) + '</li>';
      }).join('') + '</ol>';
      var out = '';
      if (done) {
        out = '<div id="stopOut41" tabindex="-1">' + card('Where two seniors stopped', verdict() +
          '<p><b>The first senior, on a busy round, after sentence ' + (A + 1) + '.</b> "By here I know who he is, why he came now, and the three things that decide today: he is frightened and had a knife, he is not sleeping, and he is not eating or drinking. I have also heard what his wife reports: no fever, head injury, fit or substance use that she knows of. That is one person\'s account. He has not been examined in front of me and nothing has been tested, so a medical cause is still open. I would stop you and ask for the examination and your question."</p>' +
          '<p><b>The second senior, on a teaching round, after sentence ' + (B + 1) + '.</b> "I let you reach the earlier episode, because a past episode and a stopped treatment change what I expect. The family history I would have asked for if I needed it. Then I would ask you to go straight to the examination."</p>' +
          '<p>They stopped a sentence apart, and neither is wrong. What they agree on is the order: who and why now, what is dangerous or urgent today, what has been asked about a medical cause, what happened before, what you found, and what you are asking.</p>', true) +
          card('Now say it again, in under a minute', '<p>Look away from the sentences. Say the case aloud from these six cues, to a colleague or to yourself, and time it.</p>' + ol(CUES) +
            (shown ? '<p id="stopShort41" tabindex="-1"><b>One way of saying it.</b> ' + esc(SHORT) + '</p><p class="small muted" style="margin-bottom:0">Yours need not match it. Nothing was removed from the record: the birth history, the schooling and the uncle are still in the notes, ready if someone asks.</p>' : row(btn('short', 0, 'I have tried. Show one way of saying it', 'small primary')))) +
          card('With your own teachers', ul(['Give this presentation, or one of yours with every identifying detail removed, to two seniors separately. Ask each to mark where they had enough.', 'The gap between their marks is the thing to talk about. It tells you what each of them listens for.', 'Then present the next case to the earlier mark, and keep the rest ready.']) + row(btn('again', 0, 'Mark it again', 'small'))) + '</div>';
      }
      box.innerHTML = card('', '<p>"Your presentation is too long" is hard to act on. This shows one invented presentation, sentence by sentence. Press <b>Enough here</b> on the sentence where you think a listener has enough to decide what happens next. Then see where two seniors stopped, and why.</p><p class="small fict" style="margin-bottom:0">Fictional, and written for teaching. It is about the order and length of a presentation, and suggests no treatment. The two seniors are invented too: where your own consultant would stop you is theirs to say. Nothing is kept.</p>', true) + list + out;
    }
    draw();
    wire(box, function (a, n) {
      if (a === 'stop') { pick = n; shown = false; draw(); var o = $('stopOut41'); if (o) o.focus(); }
      if (a === 'short') { shown = true; draw(); var t = $('stopShort41'); if (t) t.focus(); }
      if (a === 'again') { pick = -1; shown = false; draw(); var b = box.querySelector('button[data-a="stop"]'); if (b) b.focus(); }
    });
  })();

  /* ================================================================== Faculty: my thesis students on one page ================================================================== */
  /* A layout to copy into a page the guide keeps where the department keeps thesis papers. Nothing is typed or kept here, and the two rows shown are invented. */
  (function () {
    var box = boxOf('allBox41'); if (!box) return;
    var H = ['Resident (a code, not a name)', 'Stage', 'The next decision', 'Who owes it', 'Waiting since', 'Next meeting'];
    var EX = [['A', 'Data collection', 'Whether to add a second site', 'Me, the guide', '3 weeks', '12 January'], ['B', 'Analysis', 'Which outcome is the main one', 'The statistician', '6 days', '9 January'], ['C', 'Writing', 'Who reads the discussion first', 'The resident', '2 days', '16 January']];
    box.innerHTML = card('', '<p>A guide with several students usually hears of a failing project when three weeks are left. One line for each student, read once a week, shows which decision has waited longest and who owes it. Include what is waiting on you.</p>' +
      tbl(H, EX.map(function (r) { return r.map(esc); })) +
      '<p class="small fict">The three lines are invented.</p>' +
      ul(['A line that has waited more than a month is the one to open first.', 'Write a code for each resident, and nothing about any participant.', 'Keep the page where your department keeps thesis papers. Nothing is typed or kept here.']) +
      row(btn('copy', 0, 'Copy the headings', 'small primary')) + '<p class="small muted" id="allSay41" role="status" style="min-height:1.2em;margin:0"></p>', true);
    wire(box, function (a) { if (a === 'copy') { var p = D.copy(H.join('\t')); var say = function () { $('allSay41').textContent = 'Copied. Paste into the first row of a sheet you keep with the department\'s thesis papers.'; }; if (p && p.then) p.then(say); else say(); } });
  })();

  /* ================================================================== both: what-ifs for a meeting ================================================================== */
  /* Faculty: twenty-four about the department and ten about patients. PG: six about your own training and the same ten about patients.
     A what-if gives a hypothesis, never a finding. Nothing is typed, and the one chosen is not kept. */
  (function () {
    var box = boxOf('ifBox41'); if (!box) return;
    var GF = ["Work that nobody sees", "Who decides what good training is", "Without the usual reasons for doing nothing", "Power, and judgement nobody states", "Consequences, and how the system copes", "Across time"];
    var CL = "Ten about patients, for a case conference", RS = "Six about your own training";
    /* [group, title, the what-if, what to ask, what may come into view, one step to consider, a note] */
    var DEPT = [
      [0, "The resident who was away for a fortnight", "Imagine your most dependable resident is simply not there for two weeks. No illness and no fault: an imaginary absence.",
        ["Which clinical, administrative and teaching work would stop?", "Which tasks would move, and to whom?", "Which of them show that this resident has been making up for a gap in the system?", "How much of what they do is learning, how much is service, and how much is holding people and arrangements together?"],
        "Hidden dependence, uneven work, knowledge that nobody wrote down. Being called an excellent resident can mean being the one who is easiest to lean on.",
        "Move one task, write down one unwritten process, and teach someone else one thing that only this resident knows."],
      [0, "The senior who could not be reached", "Imagine one senior teacher cannot be contacted for a month.",
        ["Which decisions truly need another expert?", "Which would stall only because nobody else feels allowed to decide?", "What clinical knowledge, history and outside contacts would go with them?", "Who could stand in today?"],
        "The difference between expertise and authority held in one place. No succession, and unclear delegation.",
        "Name one person who decides in their absence, and write down the reasoning behind one decision this senior makes again and again."],
      [0, "The newcomer who was given only the official papers", "Imagine a capable resident transfers in and receives the handbook, the timetable and the policies. No friendly advice and no private warnings.",
        ["Where would they struggle?", "What would they not know about getting leave, finding supervision, approaching particular seniors or reaching opportunities?", "Which rules are written and not followed?", "Which are followed and never written?"],
        "The unwritten curriculum, uneven access to informal knowledge, and dependence on having someone to sponsor you.",
        "Make one hidden process explicit, without turning every human exchange into a form."],
      [0, "The department at two in the morning", "Imagine the whole programme were judged only by what happens at 2 a.m.",
        ["Which daytime supports are gone?", "What may the resident decide alone?", "Who answers the telephone, and with what authority?", "How are a nurse's concern, physical illness, a family's distress and an unclear diagnosis handled?", "What does the resident learn at that hour about what the institution values?"],
        "The distance between what the department is by day and how it runs at night.",
        "Make one threshold for calling at night clear, and one source of backup that can be relied on."],
      [1, "Patients and families write a fifth of the curriculum", "Imagine patients and families set one-fifth of the teaching. They cannot set diagnostic content. They can name what clinicians repeatedly get wrong.",
        ["What would they put in that teachers seldom do?", "Would it be privacy, cost, being believed, coercion, waiting, seeing the same doctor, or explanations?", "What would they call a good consultation?", "Which professional achievements would matter little to them?"],
        "The difference between finishing a curriculum and the care people receive.",
        "Add one learning objective set by a patient or a family who has agreed to do so, and let them decide how their experience is told."],
      [1, "Nurses and colleagues in other professions write the logbook", "Imagine nurses, psychologists, social workers, occupational therapists and emergency staff set what a resident must be able to do before graduating.",
        ["What would they want a psychiatrist to notice, to say and to do?", "Which present logbook entries would they call weak evidence?", "What behaviour makes their work safer, and what makes it harder?", "What do they see every day that teachers see only now and then?"],
        "Blind spots between professions, and abilities that a teacher's assessment cannot easily see.",
        "Add one specific, observable ability that another profession names, without growing another long checklist."],
      [1, "Graduates come back after ten years", "Imagine meeting your residents ten years on, when examinations and loyalty no longer shape what they say.",
        ["What from training is still useful?", "What did you have to unlearn?", "Which teacher's behaviour shaped your practice most?", "What did you find out only once you were responsible alone?", "Which hardship of residency now looks unnecessary?"],
        "Late consequences, habits that last, and what was missing for independent practice.",
        "Change one present teaching practice for what it will mean in ten years, not at the next examination."],
      [1, "The council of those who left", "Imagine a council of residents who transferred, took long leave, failed, went quiet or left psychiatry, with teachers who stopped teaching and patients who stopped coming.",
        ["What would they understand that those present cannot easily tell us?", "Which difficulties could be seen before they left?", "At what point could it have gone differently?", "Why did the institution explain their leaving as it did?"],
        "A department learns mostly from those who stayed, did well and still feel safe to speak.",
        "Look at one way in which people drift away.", "For this exercise nobody is identified and nobody is contacted."],
      [2, "No new tools allowed", "Imagine that for six months the department may make no new form, checklist, handbook, app or module. Change can come only through who decides, how work flows, the rota, supervision and space.",
        ["Which problems could still be solved?", "Which proposed tools were a way of avoiding a hard conversation?", "What work could stop?", "Who needs permission or resources, not information?"],
        "Problems of structure dressed as problems of teaching material.",
        "Make one change to workflow or authority before designing anything to support it.", "This applies to this toolkit as much as to any other."],
      [2, "The subtraction rule", "Imagine every new educational activity had to replace one that takes at least as long.",
        ["What would go first?", "Which activities continue only because nobody remembers why they began?", "Which produce proof of activity, not of learning?", "What would residents and teachers defend hardest?"],
        "A curriculum that only grows, and habit kept as if it were value.",
        "Stop one low-value activity, and watch what happens before putting anything in its place."],
      [2, "Nobody may publish for three years", "Imagine research goes on, but for three years nobody gains a paper, a citation or a line in a CV.",
        ["Which questions would still be worth studying?", "Which projects would lose their appeal at once?", "What would patients and services want studied?", "How would mentoring and collaboration change?"],
        "The difference between inquiry that helps care and activity that is rewarded.",
        "Ask every proposed study to state what it would be worth if it were never published."],
      [2, "No examinations for a year", "Imagine final examinations are suspended for one year. Clinical safety and supervised practice go on.",
        ["Which learning would residents still choose?", "How would teachers recognise growing ability?", "What happens to residents who now learn mainly under examination pressure?", "Which teaching would become more useful?", "What evidence of progress could still be trusted?"],
        "Learning driven by assessment, abilities that are neglected, and the difference between showing knowledge and using it.",
        "Watch one ability directly, and talk about how it is developing without turning it into a mark at once."],
      [3, "The same recommendation, from five people", "Imagine one clinical recommendation, word for word, made in turn by an intern, a senior resident, a professor, a nurse and a member of the patient's family.",
        ["Would its reasoning get the same hearing each time?", "What would each of them be asked?", "How would a mistake be read?", "Who would have to justify themselves most?"],
        "Judgement coloured by rank, and unequal assumptions about who is credible.",
        "For a few invented recommendations, judge the reasoning before the source is shown."],
      [3, "A refusal that costs nothing", "Imagine any resident or teacher could decline any optional request with no effect on assessment, references, promotion or goodwill.",
        ["Which activities would people still join?", "Which voluntary work would vanish?", "What is kept going by its value, and what by fear?", "Would some service arrangements be shown not to work?"],
        "Quiet pressure, and work that depends on people being unable to say no.",
        "Make one truly optional activity safe to refuse, say so, and see what happens."],
      [3, "One concern, four people", "Imagine the same concern about supervision, raised by a resident who is doing well, a resident in academic difficulty, a woman on the faculty and a senior man on the faculty.",
        ["Would each be believed equally?", "Which would be called feedback, which attitude, which sensitivity and which misconduct?", "What evidence would be asked of each?", "What might each of them fear?"],
        "Unequal credibility, and the habit of reading a concern through an existing opinion of the person who raises it.",
        "Use one standard first response to any concern, before anyone's reputation is weighed."],
      [3, "Every decision in plain words", "Imagine teachers had to explain chosen decisions separately to a patient, a resident and an independent colleague, without appeal to tradition or rank: a restriction, a failed assessment, an authorship decision, a refusal of leave.",
        ["Which explanations still convince?", "Which become awkward or circular?", "Where does \"this is how we do it\" stand in for a reason?", "Which decisions are explained differently to different listeners?"],
        "Practices that are kept because they have never had to be justified aloud.",
        "Rewrite the reason for one decision in plain words, and note what evidence or authority it still lacks."],
      [4, "The worst ordinary day", "Imagine a hard but entirely likely day: one resident is ill, a senior is delayed, two emergencies arrive, a family is angry and no bed is free. No disaster.",
        ["What happens in the first sixty minutes?", "Who coordinates?", "Which decisions are put off?", "Where does information fail?", "Who absorbs the pressure and appears in no record?"],
        "Thin backup, unclear authority, and systems that work only on good days.",
        "Fix one ordinary bottleneck. Do not write a new emergency protocol."],
      [4, "A bad outcome with no villain", "Imagine a poor outcome when everyone involved meant well and worked with reasonable care.",
        ["What conditions made it more likely?", "Which uncertainty was not passed on?", "What did each person reasonably think someone else was handling?", "Which safeguard rested on memory, or on one person's extra effort?", "What would learning look like if blame were not available as an explanation?"],
        "Weak points in the system, hidden by the search for a faulty person.",
        "Change one condition that could lead many different clinicians to the same outcome.", "Use an invented outcome. A real event has its own process, and it is not this one."],
      [4, "The decision that comes back six months later", "Imagine every important decision returned to its maker six months on: a prescription, a discharge, a formulation, a piece of public feedback, a recommendation about a thesis.",
        ["What benefits and harms showed only later?", "Who dealt with consequences that the decision-maker never saw?", "What looked right and proved a problem?", "Which apparent failures proved reasonable?"],
        "Ownership in fragments, and training that teaches decisions without their consequences.",
        "Arrange limited follow-up of a few suitable decisions, with consent and with clinical responsibility clear."],
      [4, "The pilot that succeeded and did harm", "Imagine a new scheme met every target: attendance rose, satisfaction was high and more assessments were completed. Now imagine it still did harm.",
        ["What work grew elsewhere?", "Who became less visible because they did not take part?", "Did people start performing for the scheme?", "What clinical or personal time was displaced?", "What new information made someone vulnerable?", "What would be missed if only participation were measured?"],
        "Harm from putting something in place, hidden by good numbers about the process.",
        "Before widening any pilot, review its burden, whom it left out and what it caused that nobody intended."],
      [5, "Everyone leaves within five years", "Imagine every present teacher will be gone in five years, and the department must go on.",
        ["What knowledge would remain?", "Which processes could not be rebuilt?", "Who is being prepared to teach, supervise and lead?", "What is kept alive only by one person's enthusiasm?", "Which links with outside services rest on one person?"],
        "A department that forgets, and no deliberate succession.",
        "Write down one essential process, and give one colleague real responsibility for it."],
      [5, "Today's resident is tomorrow's teacher", "Imagine your residents will supervise exactly as they were supervised, with no changes.",
        ["Which behaviours would you be proud to see repeated?", "Which would residents swear never to repeat, and perhaps repeat under pressure?", "How will they behave when tired, criticised or responsible for the service?", "What other models have they actually seen?"],
        "The hidden curriculum of supervision, and the gap between what teachers recommend and what residents live.",
        "Show one piece of supervision, aloud and on purpose, that a resident could reuse."],
      [5, "A machine answers every factual question", "Imagine factual medical knowledge were instantly and reliably available to everyone. Then reverse it: the machine is fluent, and sometimes wrong.",
        ["What would still be worth teaching?", "How would residents learn judgement, observation, the therapeutic relationship and responsibility?", "Which roles of a teacher would matter more?", "If it were sometimes wrong, would residents spot the error, and could they justify disagreeing?", "Who remains accountable?"],
        "Which parts of training build independent judgement, and which only pass on information.",
        "Assess how a resident checks an answer and acts on it, not only whether the answer is right."],
      [5, "The historian of 2046", "Imagine a historian in 2046 studying how we train today, without access to our private reasons.",
        ["Which accepted practices might look plainly harmful?", "What will they find hard to believe we thought normal?", "Which inequalities will show in the records?", "Which kind practices will be forgotten because nobody wrote them down?", "Which of today's arguments will look like distractions from deeper problems?"],
        "Moral blind spots that feel ordinary because everyone takes part in them.",
        "Choose one practice that would be hard to defend later, and put it to careful ethical review now."]
    ];
    var CLIN = [
      [6, "Everyone was accurate, and nobody had the whole picture", "An invented patient says he feels safe at home. His family describes danger. The nurses see improvement. The resident records continuing risk.",
        ["In what setting, and when, was each thing seen?", "What is each person in a position to notice that the others are not?", "What might each want to protect, avoid or stress?", "Which observations agree, even where the conclusions differ?", "Whose voice is missing?"],
        "Disagreement between accounts is information. The task is to understand how each became plausible, not to name a winner at once.",
        "At the next case with conflicting accounts, write where and when each was observed before deciding which to believe."],
      [6, "The symptoms improved, and the patient called the treatment a failure", "Sleep and agitation got better. Sedation cost him his job, and he stopped coming.",
        ["Which things improved and which got worse: symptoms, daily functioning, relationships, freedom to choose, physical health, the burden of treatment, his own goals, the family's load?", "Who decides whether treatment worked?", "What would he trade, and what would he not?"],
        "A narrow idea of what counts as working.",
        "At one follow-up, ask what better would mean to the person, and write it in their words.", "", ["Better in what?", "labs.html#betterinwhat"]],
      [6, "The safest decision today made tomorrow less safe", "An admission against a person's wishes dealt with the crisis. Afterwards the person avoided every service.",
        ["What was explained at the time, and what afterwards?", "What did the person experience?", "What aftercare, and what repair of trust, might reduce the later harm without pretending the danger was not real?", "Whose task was that repair?"],
        "Safety today and willingness to seek help later can pull against each other.",
        "After any restrictive step, name who will talk it through with the person afterwards, and when.", "What the law allows is in the Act and in your hospital's procedure, not in this exercise."],
      [6, "The family agreed on everything, and the patient went quiet", "A brisk family meeting produced a plan that suited everyone except the person it was for.",
        ["Who spoke, and for how long?", "What was the patient asked directly, and what was answered on their behalf?", "What did the agreement amount to: consent, tiredness, or giving up?", "What became of the patient's privacy?"],
        "The difference between agreement in the room and taking part.",
        "At the next family meeting, give the patient the first word and the last.", "", ["When a relative answers every question", "labs.html#relative"]],
      [6, "The prescription was reasonable every time it was reviewed", "Each doctor sensibly continued what was already there. Years later the list is long and heavy to live with, and nobody can say why each item was started.",
        ["Who started each medicine, and for what?", "What benefit was seen?", "What does the person experience now?", "Who is responsible for continuing it?"],
        "Decisions that are each reasonable alone can add up to a problem that belongs to nobody.",
        "For one long-term medicine, find out why it was started. Any change is your consultant's decision.", "", ["A medicine you inherited: nine questions", "labs.html#inherited"]],
      [6, "The resident who understood the patient perfectly", "A resident is sure that they alone understand a patient, and has begun to make exceptions to the ordinary limits: longer sessions, a personal number, visits after duty.",
        ["Is this empathy, seeing oneself in the patient, a wish to rescue, a failure of the institution, or a real gap in the team's understanding?", "What did the resident see that others missed?", "What would be gained and lost by bringing it to supervision?"],
        "A strong feeling carries information. It is not a plan.",
        "Bring one such conviction to supervision, as a question.", "", ["What your reaction may be telling you", "labs.html#myreaction"]],
      [6, "It was treated as psychiatric until the physical problem was found", "A person with intellectual disability becomes aggressive, which is new. Over some weeks several clinicians add behavioural and psychiatric treatment. Then someone asks about pain.",
        ["What was this person like before, and who knows?", "What changed, and when?", "Who asked about pain, or about a change in hearing, sight or sleep?", "Why did each step seem reasonable when it was taken?"],
        "A known diagnosis can hide a new problem. What is new for this person matters more than what the label explains.",
        "For any new behaviour, ask what is new for this person before asking what the diagnosis explains."],
      [6, "The formulation that explained everything", "A beautifully written formulation brings in childhood, personality, family, culture and diagnosis. It leads to no decision, no prediction, no change in treatment and no point at which it would be revised.",
        ["What would be done differently if one part were removed?", "What does it predict?", "What would show it to be wrong?"],
        "A formulation can satisfy as a story and do no work.",
        "Add one line to a formulation: so today we will.", "", ["Diagnostic formulation", "cases.html#formulation"]],
      [6, "The words stayed in the record after the situation changed", "A provisional description from one admission shapes every later meeting, although the evidence has moved on.",
        ["Was it an observation, an interpretation or a judgement?", "Would a later reader take it as settled fact?", "Does the record keep the person's own account?", "What would it take to correct it?"],
        "Words in a psychiatric record become permanent more easily than the situation they described.",
        "Rewrite one judgement in your notes as what was seen and what was said.", "", ["Say what you saw", "practice.html#words"]],
      [6, "Treatment ended because the clinician needed it to end", "The patient is improving, and attached to the treatment. The service wants discharges, and the clinician is tired.",
        ["Is ending right for this person now, or has continuing become hard to talk about?", "What has the treatment come to mean to them?", "Who fears the ending?", "How would you tell apart a good clinical ending, pressure from the service, and your own wish to stop?"],
        "An ending is a clinical event, not a piece of paperwork.",
        "Plan one ending three sessions ahead, with the person.", "", ["A good ending", "cases.html#goodending"]]
    ];
    var RES = [
      [7, "The newcomer who was given only the official papers", "Imagine a capable resident joins your batch from another college and is given the handbook, the timetable and the rules. Nobody tells them anything else.",
        ["Where would they struggle in the first month?", "What would they not know about leave, finding a supervisor, or how to ask a particular senior?", "Which rules are written and not followed, and which are followed and never written?"],
        "How much of what you know was told to you by a friend.",
        "Write down one unwritten thing for the batch that comes after you.", "", ["Handbook", "common.html#handbook"]],
      [7, "No examinations for a year", "Imagine the final examination is suspended for one year. Clinical work and supervision go on.",
        ["What would you still choose to learn?", "How would you know that you were improving?", "Which of your present study habits would stop at once?"],
        "How much of your learning is for the examination, and what it leaves out.",
        "Ask to be watched doing one thing, with no mark attached."],
      [7, "The decision that comes back six months later", "Imagine each decision you made returned to you six months on: a discharge, a prescription, a formulation, a referral.",
        ["What happened afterwards that you never saw?", "Who dealt with it?", "Which of your decisions would you most like to hear about?"],
        "Residency teaches decisions, and seldom shows their consequences.",
        "Find out what happened after one decision of yours, through your team and within your hospital's rules. Take no patient's details out of the record to do it."],
      [7, "You become the teacher you had", "Imagine you will supervise exactly as you were supervised, with no changes.",
        ["Which habits of your teachers would you repeat on purpose?", "Which would you repeat only when tired or criticised?", "What other ways of teaching have you actually seen?"],
        "What you are learning about teaching, without being taught it.",
        "Choose one thing a teacher did that you will reuse, and one that you will not."],
      [7, "A machine answers every factual question", "Imagine every fact in psychiatry were instantly and reliably available. Then reverse it: the machine is fluent, and sometimes wrong.",
        ["What would be left for you to learn?", "Would you spot the wrong answer?", "Could you explain, without the machine, why you disagree?", "Who answers for the decision?"],
        "Which parts of your training are building your own judgement.",
        "Take one answer you got from a tool this week, and check its main claim in a source you trust. Put no patient's detail into any tool.", "", ["Check the claim", "labs.html#claims"]],
      [7, "Ten years from now", "Imagine yourself ten years after the examination, asked what residency gave you.",
        ["What will still be useful?", "What will you have had to unlearn?", "Which hardship will look unnecessary?", "What will you wish you had asked for while you were here?"],
        "The difference between what helps at the next examination and what lasts.",
        "Start one thing this month for the psychiatrist you will be then.", "", ["The last 100 days", "planner.html#last100"]]
    ];
    var W = FAC ? DEPT.concat(CLIN) : RES.concat(CLIN), GR = GF.concat([CL, RS]), at = -1;
    var COLS = ['What assumption does this challenge?', 'What gap comes into view?', 'What would we need to find out?', 'What is the smallest safe step worth trying?'];
    var RULE = 'A what-if gives a hypothesis, never a finding. If one points to favouritism, unsafe cover or hidden pressure, that is a reason to look at the evidence through the proper route. It proves nothing.';
    function groupsIn() { var g = []; W.forEach(function (w) { if (g.indexOf(w[0]) < 0) g.push(w[0]); }); return g; }
    function options() {
      return '<option value="-1">Choose a what-if</option>' + groupsIn().map(function (g) {
        return '<optgroup label="' + esc(GR[g]) + '">' + W.map(function (w, i) { return w[0] === g ? '<option value="' + i + '"' + (i === at ? ' selected' : '') + '>' + esc(w[1]) + '</option>' : ''; }).join('') + '</optgroup>';
      }).join('');
    }
    function shown() {
      if (at < 0) return '<p class="muted">Choose one from the list, or draw one. One what-if is enough for a meeting.</p>';
      var w = W[at];
      return card(GR[w[0]], '<h4 style="margin:0 0 6px" id="ifHead41" tabindex="-1">' + esc(w[1]) + '</h4><p>' + esc(w[2]) + '</p><p style="margin-bottom:4px"><b>Ask</b></p>' + ul(w[3].map(esc)) +
        '<p><b>What may come into view.</b> ' + esc(w[4]) + '</p><p><b>One step to consider.</b> ' + esc(w[5]) + '</p>' + (w[6] ? '<p class="note">' + esc(w[6]) + '</p>' : '') +
        (!FAC && w[7] ? '<p class="small">In this toolkit: ' + links([w[7]]) + '</p>' : '') + row(btn('print', 0, 'Print it with the four columns', 'small primary')), true);
    }
    function sheet() {
      var w = W[at];
      return '<div class="sheet38"><h2>' + esc(w[1]) + '</h2><p class="s38top"><b>The what-if.</b> ' + esc(w[2]) + '</p><p class="s38top"><b>Ask:</b> ' + w[3].map(esc).join(' ') + '</p>' +
        '<p class="s38top">Everyone writes alone for five minutes before anyone speaks. No resident, teacher or patient is named.</p>' +
        '<table class="t38"><thead><tr>' + COLS.map(function (c) { return '<th scope="col" style="width:25%">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody><tr>' + COLS.map(function () { return '<td>&nbsp;<br>&nbsp;<br>&nbsp;<br>&nbsp;<br>&nbsp;<br>&nbsp;<br>&nbsp;<br>&nbsp;</td>'; }).join('') + '</tr></tbody></table>' +
        '<p class="s38top"><b>What would change our minds?</b></p><p class="s38top">&nbsp;</p><p class="s38top"><b>One question we still have, and one action:</b></p><p class="s38top">&nbsp;</p>' +
        '<p class="s38top">' + esc(RULE) + '</p><p class="s38foot">From Department Without Walls. ' + esc(SENT) + ' Not yet checked by a teacher.</p></div>';
    }
    function draw() {
      box.innerHTML = card('', (FAC ? '<p>Thirty-four thought experiments for a meeting of teachers. Twenty-four are about the department, and ten are about patients and fit a case conference. Each changes the question from what should we add to what are we unable, or unwilling, to see.</p>' :
        '<p>Sixteen thought experiments for a batch circle or a study group. Six are about your own training and ten are about patients. Each is a way of noticing something that ordinary days hide.</p>') +
        '<p class="small muted" style="margin-bottom:0">Invented and bounded: no ' + (FAC ? 'resident, teacher' : 'teacher, colleague') + ' or patient is named, and a real dispute or a real event does not belong here. Nothing is typed, and your choice is not kept.</p>', true) +
        '<div class="fields"><div class="field"><label for="ifSel41">A what-if for this meeting</label><select id="ifSel41">' + options() + '</select></div></div>' + row(btn('draw', 0, 'Draw one', 'small')) +
        '<div id="ifOut41">' + shown() + '</div><div id="ifSheet41" hidden></div>' +
        card('Forty-five minutes', ol(['State the what-if. Keep it invented and bounded.', 'Everyone writes alone for five minutes before anyone speaks, so that the most senior or most fluent person does not settle the answer.', 'Fill four columns together: ' + COLS.map(function (c) { return esc(c.replace(/\?$/, '').toLowerCase()); }).join('; ') + '.', 'Ask what would change your minds.', 'Keep three kinds of statement apart: what you have seen, what you inferred, and what you only imagined.', 'End with one question and one action. Not thirty recommendations.']) +
          '<p class="note" style="margin-bottom:0">' + esc(RULE) + (FAC ? '' : ' Take the question to your teachers; it is not a verdict on them.') + '</p>') +
        '<details class="d40"><summary>All ' + W.length + ', by group</summary>' + groupsIn().map(function (g) { return '<p style="margin:12px 0 4px"><b>' + esc(GR[g]) + '</b></p>' + ul(W.filter(function (w) { return w[0] === g; }).map(function (w) { return '<b>' + esc(w[1]) + '.</b> ' + esc(w[2]); })); }).join('') + '</details>' +
        '<p class="small muted">' + esc(SENT) + (FAC ? ' Where a what-if meets a part of this toolkit: <a href="safe.html#dependable">the resident everyone relies on</a>, <a href="department.html#whoelse">who else can teach this?</a>, <a href="department.html#rounds">alternative rounds</a>, <a href="department.html#studio">the design studio</a>.' : '') + '</p>';
      $('ifSel41').addEventListener('change', function () { at = +this.value; $('ifOut41').innerHTML = shown(); });
    }
    draw();
    wire(box, function (a) {
      if (a === 'draw') { var n = Math.floor(Math.random() * W.length); if (n === at) n = (n + 1) % W.length; at = n; $('ifSel41').value = String(at); $('ifOut41').innerHTML = shown(); var h = $('ifHead41'); if (h) h.focus(); }
      if (a === 'print' && at >= 0) { var s = $('ifSheet41'); s.innerHTML = sheet(); printOnly(s); }
    });
  })();

  /* ================================================================== Faculty: the design studio ================================================================== */
  /* Before a department adds a tool: fourteen ways to look at the problem, four cards, six routes and one worked example. Nothing is typed or kept. */
  (function () {
    var box = boxOf('studioBox41'); if (!box) return;
    var RULES = ['Decisions before content.', 'Observation before explanation.', 'The mechanism before the feature.', 'Those who do not use it before those who like it.', 'Taking away before adding.', 'Tests that can be undone before large commitments.', 'Counting the work before starting.', 'Upkeep before launch.', 'Evidence against before growth.', 'Closing and learning before going on for ever.'];
    var EX = [['What did not happen', 'Are residents unsure, uninterested, unprepared, or protecting themselves?'], ['Trace one decision back', 'What happened after the last few questions that were asked?'], ['Work as planned, and as done', 'Is there time on the round to talk about reasoning at all?'],
      ['Who decides, and who bears the risk', 'Does the teacher who asks the questions later assess the resident?'], ['Draw the loop', 'Public correction brings silence. Silence hides uncertainty. Hidden uncertainty invites more public testing.'], ['A ledger of assumptions', 'We are assuming that asking is safe, and that the teacher\'s answers produce learning.'],
      ['Which unknown would change the decision?', 'Not whether residents want more interaction, but why it now feels costly.'], ['The mechanism before the feature', 'Private preparation, and a senior who voices uncertainty aloud, may lower the cost of showing incomplete knowledge.'],
      ['A test that is safe to fail', 'One unit, four weeks: a short preparation before the round, no trick questions, and one uncertainty voiced by a senior at each round.'], ['What to look at', 'The quality of reasoning, whether it helped the clinical work, the teachers\' time, and whether residents could still decline.'],
      ['When to stop', 'If rounds grow longer with no gain in learning, or if what is said is used to label a resident.'], ['What to keep', 'The conditions under which it helped, and those under which it did not.']];
    /* [name, what it is, what to ask, what you end with] */
    var SEE = [
      ['Trace one decision back', 'Choose one decision and rebuild it backwards: why a session took the form it did, why a thesis topic was approved, why a rota was set as it was.', ['What was decided, and by whom?', 'What was known, and what was missing?', 'Whose account weighed most?', 'What limits shaped the choices?', 'Who lived with the result?', 'What would have changed it?'], 'A map of gaps in knowledge, gaps in authority and limits of the system. In a group, use a decision about a session or a process. A decision about a named resident or patient has its own route, and it is not this one.'],
      ['Work as planned, and work as done', 'Put the official account beside what happens. A case presentation is planned as a full formulation with feedback, and done as a short account under clinical pressure. Supervision is planned as scheduled guidance, and done as advice between service demands. Thesis guidance is planned as an apprenticeship, and done as contact that gathers near deadlines.', ['Which shortcuts are sound clinical sense?', 'Which are dangerous workarounds?', 'Who has learned to make up the difference?', 'What would happen to a newcomer who followed only the official process?'], 'The gaps between policy, teaching and practice. Sometimes it is the official process that should change.'],
      ['What did not happen', 'Questions that were not asked. Patients who did not return. Teachers who no longer volunteer. Residents who never seek supervision. Leave that nobody takes. A route for reporting that has no reports. A resource used by a confident few.', ['Is the absence a sign of success, irrelevance, fear or poor design?', 'Who is missing from our evaluation?', 'What happened just before people stopped?', 'What do they do instead?'], 'A map of silent non-use. A resource can please its users and still fail the people who need it most.'],
      ['Work that exists because something earlier failed', 'Repeated telephone calls after an unclear referral letter. Extra supervision after contradictory instructions. Repeated thesis corrections because expectations were never explained. A family conflict after a poor first explanation.', ['Which work would vanish if an earlier step worked?', 'How much time does it take, and whose?', 'Are we rewarding people for managing failure, not for preventing it?'], 'Work to remove, not work to speed up.'],
      ['Where it already goes well', 'Find where good results occur under much the same limits: a unit where residents ask freely, a guide whose students finish without a crisis, a handover that holds across shifts.', ['What exactly is done differently?', 'What makes that possible?', 'Could it travel?', 'Does it depend on unpaid extra effort?', 'Would copying what is visible work without the relationships beneath it?'], 'Mechanisms that are plausible here. Do not turn one person\'s sacrifice into a standard for everyone.'],
      ['Who decides, who does the work, who gains, who bears the risk', 'For any proposal, name four positions: who can approve or change it, who does the added work, who is meant to gain, and who is harmed if it fails.', ['Who can refuse?', 'Who can appeal?', 'Who owns the information?', 'Who gets the credit?', 'Who is responsible when the pilot ends?'], 'A map of accountability. Often one group designs, another does the work, a third supplies the data and a fourth lives with the consequences.']
    ];
    var CHG = [
      ['Draw the loop', 'Some problems feed themselves. Public correction leads to silence, silence hides uncertainty, hidden uncertainty leads to weaker decisions, and weaker decisions bring harder questioning. Or: a dependable resident is given more work, tires, makes an error, is watched more closely, and ends with more work and less discretion.', ['What keeps it going?', 'What interrupts it now?', 'Where is the smallest safe place to interrupt it?', 'Could our change strengthen the loop?'], 'An explanation in terms of the system, not of a personality.'],
      ['The mechanism before the feature', 'Complete this sentence: I expect this to help because it changes ____, for ____, when ____. A form is a feature. Feeling safe enough to show uncertainty is a mechanism.', ['What has to change in people, between people or in the organisation?', 'What conditions does it need?', 'For whom might it not work?', 'Could the same be had more simply?'], 'An explanation that can be tested, in place of a hopeful description.'],
      ['A ledger of assumptions', 'Every proposal rests on assumptions. For each, write why it might be false and how you could check. Teachers have time: service load may make replies hurried, so map how much time there is now. Written entries are safe: residents may fear later use in assessment, so trace where the information goes. Residents can tell when they need help: uncertainty may have become normal, so watch a few supervision decisions.', ['What are we taking for granted?', 'Which assumption, if false, ends the idea?'], 'A list of what must be learned before much is spent.'],
      ['Which unknown would change the decision?', 'Not every uncertainty deserves a study. Before a large tool, whether five teachers can reliably give the supervision it needs matters more than whether fifty people say they are interested.', ['What are we deciding, and what are the options?', 'Which unknown would change our choice?', 'What is the cheapest safe way to reduce it?', 'What would be interesting and change nothing?'], 'A narrow inquiry, and no building too soon.'],
      ['Assume it failed', 'Six months after it began, the scheme has failed. Say why: it added work, people did not trust it, the wrong residents gained, clinical responsibility blurred, teachers stopped replying, information was used for another purpose, the problem changed, or nobody kept it up. Then ask one person to argue that it should not be done at all.', ['Which of these is most likely here?', 'What would guard against it?', 'Is the honest answer not to go ahead?'], 'Ways it can fail, safeguards, and perhaps a decision not to proceed. The person arguing against examines the proposal, never its author.'],
      ['A test that is safe to fail', 'Small: one unit, one decision or one pathway. Able to be undone. Able to change the next decision. Bounded in time, with someone responsible. Voluntary where it should be, with no academic penalty for refusing. Alert to harm. Paid for by taking something away.', ['What would count as better?', 'What would count as no real difference?', 'What unexpected effect would worry us?', 'What would make us stop at once?', 'What evidence would stop us widening it?'], 'A pilot built to learn from, not to launch a favourite idea.'],
      ['The work it adds', 'For each benefit claimed, write the work needed to get it: who does it, how long it takes, and what is removed to make room. Count the hidden work too: emotional exposure, effort of thought, reminders, technical trouble, cleaning data, teaching newcomers and upkeep.', ['Who does the added work?', 'How many minutes, how often?', 'What is taken away in exchange?'], 'The true cost. If nothing is removed, the new thing is one more demand.'],
      ['Upkeep, and closing', 'Settle this before the start.', ['Who owns it when its first enthusiast leaves?', 'What needs updating, and how often?', 'What happens when contacts or clinical guidance change?', 'What would make it out of date?', 'When should it close, and what is then archived or deleted?'], 'A plan for upkeep and for ending. Closing can be good stewardship, not a failure.']
    ];
    var ROUTES = [['An important problem, reasonable evidence, a feasible answer', 'Put it in place, carefully.'], ['An important problem, much uncertainty, an answer that can be undone', 'Run a small pilot that can teach you something.'], ['An important problem whose answer depends on authority or resources', 'Take it to whoever holds them. No tool will do it.'],
      ['Uncertain importance, heavy burden or a weak reason', 'Put it off, or drop it.'], ['Already done well here', 'Protect it, and learn from it.'], ['Attractive, and not worth doing now', 'Keep it in a written list of ideas.']];
    var CARDS = [['Problem brief', ['What happened, or failed to happen?', 'Who is affected?', 'Which decision or activity matters?', 'What is the present workaround?', 'What is observed, what is inferred, and what is still unknown?', 'Who has the authority to change the conditions?']],
      ['Design candidate', ['The proposed answer.', 'The mechanism it relies on.', 'The conditions it needs.', 'Who may not benefit?', 'Which assumptions could be wrong?', 'What work does it add?', 'What work does it remove?', 'What is deliberately left outside it?']],
      ['Pilot and harm', ['The setting and the length of time.', 'The change expected.', 'The evidence that would count against the idea.', 'The burden on residents, teachers and others.', 'Safeguards for privacy and for those with less power.', 'The conditions for stopping.', 'The date of review.']],
      ['What another department could take', ['Where it was tried.', 'The problem it addressed.', 'What was actually done.', 'The apparent mechanism.', 'Benefits and harms.', 'The resources it needed.', 'What stayed uncertain.', 'What another centre must adapt, not copy.']]];
    function tool(t, i) { return '<details class="d40"><summary>' + (i + 1) + '. ' + esc(t[0]) + '</summary><p>' + esc(t[1]) + '</p>' + ul(t[2].map(esc)) + '<p><b>You end with.</b> ' + esc(t[3]) + '</p></details>'; }
    function sheet() {
      return '<div class="sheet38"><h2>Four cards, from a concern to a test</h2><p class="s38top">Write for a session, a rota or a process. No resident, teacher or patient is named on these cards.</p>' +
        CARDS.map(function (c, k) { return '<h3 style="margin:14px 0 6px">' + (k + 1) + '. ' + esc(c[0]) + '</h3><table class="t38"><tbody>' + c[1].map(function (q) { return '<tr><td style="width:42%">' + esc(q) + '</td><td>&nbsp;<br>&nbsp;</td></tr>'; }).join('') + '</tbody></table>'; }).join('') +
        '<p class="s38foot">From Department Without Walls, Faculty Edition: Small improvements. ' + esc(SENT) + ' Not yet checked by a teacher.</p></div>';
    }
    function text() { return CARDS.map(function (c, k) { return (k + 1) + '. ' + c[0].toUpperCase() + '\n' + c[1].map(function (q) { return '- ' + q + '\n  '; }).join('\n'); }).join('\n\n') + '\n\nNo resident, teacher or patient is named on these cards.'; }
    box.innerHTML = card('', '<p>The steps above begin with naming the problem. This part is for the stage before that, when a department is about to add something. It offers ways to look at a concern until it is clear what the problem is, and whether the answer is a tool at all. Many concerns end with a change in who decides or how work flows, and with nothing new to fill in.</p>' +
        '<p class="small muted" style="margin-bottom:0">Nothing is typed or kept here. The cards print blank, or copy as plain text.</p>', true) +
      card('Ten rules of thumb', ul(RULES.map(esc))) +
      card('A worked example: "Residents do not ask enough questions on rounds"', '<p>A weak answer would be to make the teaching material more interactive. Taken through the studio, the concern looks like this.</p>' + tbl(['Way of looking', 'What it asks here'], EX.map(function (r) { return [esc(r[0]), esc(r[1])]; })) + '<p style="margin-bottom:0">The change is now much smaller, and the thinking behind it is deeper.</p>') +
      '<h4 style="margin:18px 0 8px">Six ways to see the real problem</h4>' + SEE.map(tool).join('') +
      '<h4 style="margin:18px 0 8px">Eight ways to reason about a change</h4>' + CHG.map(function (t, i) { return tool(t, i + SEE.length); }).join('') +
      '<h4 style="margin:18px 0 8px">Where an idea goes</h4>' + card('', tbl(['The situation', 'The route'], ROUTES.map(function (r) { return [esc(r[0]), esc(r[1])]; })) + '<p class="small muted" style="margin-bottom:0">Not every idea is an instruction to build.</p>') +
      '<h4 style="margin:18px 0 8px">Four cards</h4>' + '<div class="grid2" style="align-items:start">' + CARDS.map(function (c, k) { return '<div class="panel"><p class="tag36">' + (k + 1) + '. ' + esc(c[0]) + '</p>' + ul(c[1].map(esc)) + '</div>'; }).join('') + '</div>' +
      row(btn('print', 0, 'Print the four cards', 'small primary'), btn('copy', 0, 'Copy them as text', 'small')) + '<p class="small muted" id="stSay41" role="status" style="min-height:1.2em;margin:0"></p><div id="stSheet41" hidden></div>' +
      '<p class="small">In this toolkit: ' + links([["One term, three things: a trial in one unit", "#pilot"], ["Learning from what went well", "#improve"], ["What-ifs for a meeting of teachers", "commons.html#whatif"], ["Does it work?", "edresearch.html#toolkit"]]) + '</p>' +
      '<p class="small muted">' + esc(SENT) + ' No paper was read for it, and none is cited.</p>';
    wire(box, function (a) {
      if (a === 'print') { var s = $('stSheet41'); s.innerHTML = sheet(); printOnly(s); }
      if (a === 'copy') { var p = D.copy(text()), say = function () { $('stSay41').textContent = 'Copied. Paste it into a document your department keeps.'; }; if (p && p.then) p.then(say); else say(); }
    });
  })();
})();
