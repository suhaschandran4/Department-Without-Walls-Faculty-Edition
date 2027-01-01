/* Department Without Walls, PG 0.38 and Faculty 0.30: parts built on 28 December 2026 from a note, a catalogue of 500 ideas and its companion, chosen where they met a gap the
   day's audit had found. One file for both editions; each block draws only where its box is on the page.
   Every person is invented. Nothing has been checked by a teacher. With withhold: true in config.js none of it is shown. Nothing typed is kept, because nothing is typed. No score is given. */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var esc = D.esc, $ = function (id) { return document.getElementById(id); };
  var HELD = !!(D.CFG && D.CFG.withhold);
  var FA = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
  var PGB = 'https://suhaschandran4.github.io/Department-without-walls/', FAB = 'https://suhaschandran4.github.io/Department-Without-Walls-Faculty-Edition/';
  function boxOf(id) {
    var b = $(id); if (!b) return null;
    if (HELD) { b.innerHTML = '<p class="note">This part is new and has not yet been checked by a teacher, so this copy of the toolkit holds it back.</p>'; return null; }
    b.classList.add('x36'); b.classList.add('x37'); b.classList.add('x38'); return b;
  }
  function printOnly(el) {
    if (D.idStop && D.idStop('printed')) return;
    var done = function () { document.body.classList.remove('pk'); el.classList.remove('pk-on'); el.hidden = true; window.removeEventListener('afterprint', done); };
    el.hidden = false; document.body.classList.add('pk'); el.classList.add('pk-on'); window.addEventListener('afterprint', done);
    try { window.print(); } catch (e) { done(); } setTimeout(done, 60000);
  }
  function wire(box, fn) { box.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-a]') : null; if (b && box.contains(b)) fn(b.getAttribute('data-a'), +b.getAttribute('data-n'), b); }); }
  var ord50 = {}, mix50 = function (n) { var a = [], j, k, t; for (j = 0; j < n; j++) a.push(j); for (j = n - 1; j > 0; j--) { k = Math.floor(Math.random() * (j + 1)); t = a[j]; a[j] = a[k]; a[k] = t; } return a; };   /* 0.50 */
  var btn = function (a, n, label, cls, pressed, m) { return '<button type="button" data-a="' + a + '" data-n="' + n + '"' + (m === undefined ? '' : ' data-m="' + m + '"') + (cls ? ' class="' + cls + '"' : '') + (pressed === undefined ? '' : ' aria-pressed="' + (pressed ? 'true' : 'false') + '"') + '>' + esc(label) + '</button>'; };
  var row = function () { return '<div class="row" style="margin:12px 0">' + [].slice.call(arguments).join('') + '</div>'; };
  var card = function (title, body, strong) { return '<div class="card36' + (strong ? ' b36' : '') + '">' + (title ? '<p class="tag36">' + esc(title) + '</p>' : '') + body + '</div>'; };
  var said = function (who, t) { return '<p class="said38"><b>' + esc(who) + '</b> ' + esc(t) + '</p>'; };
  var R = 'r', T = 't', P = 'p';

  /* ---- engine one: a few moments, three answers each, then what it was. L names the words; a case may carry html in "more". */
  function choose(id, CASES, L) {
    var box = boxOf(id); if (!box) return;
    var at = 0, pick = -1;
    function draw(focus) {
      var c = CASES[at], h = CASES.length > 1 ? '<div class="row" role="group" aria-label="' + esc(L.group) + '" style="margin:10px 0">' + CASES.map(function (x, i) { return btn('go', i, String(i + 1), 'small', i === at); }).join('') + '</div>' : '';
      h += card((CASES.length > 1 ? (at + 1) + ' of ' + CASES.length + ': ' : '') + c.t, (c.pre || '') + '<p>' + esc(c.who) + '</p><p><b>' + esc(c.q || L.ask) + '</b></p><div class="opts38">' + (ord50[id + at] || (ord50[id + at] = mix50(c.o.length))).map(function (i) { return btn('pick', i, c.o[i][0], 'opt38', pick < 0 ? undefined : i === pick); }).join('') + '</div>');
      if (pick >= 0) {
        var k = c.o[pick][1];
        h += card(k === R ? L.r : k === T ? L.t : L.p, '<h4 tabindex="-1" style="margin:0 0 6px">' + esc(c.was) + '</h4><p>' + esc(c.why) + '</p>' + (c.o[pick][2] ? '<p><b>On your choice.</b> ' + esc(c.o[pick][2]) + '</p>' : '') +
          (k === R ? '' : '<p><b>' + esc(L.first) + '</b> ' + esc(c.o.filter(function (o) { return o[1] === R; })[0][0]) + '.</p>') + (c.more || ''), true) +
          row(at < CASES.length - 1 ? btn('next', 0, L.next || 'The next one', 'primary small') : '', btn('again', 0, 'Choose again', 'small'));
        if (at === CASES.length - 1 && L.end) h += card(L.end[0], L.end[1]);
      }
      box.innerHTML = h;
      var f = focus === 'head' ? box.querySelector('h4') : focus === 'case' ? (box.querySelector('button[data-a="go"][aria-pressed="true"]') || box.querySelector('.opt38')) : null; if (f) { try { f.focus(); } catch (e) {} }
    }
    wire(box, function (a, n) {
      if (a === 'go') { at = n; pick = -1; draw('case'); } else if (a === 'pick') { pick = n; draw('head'); }
      else if (a === 'next') { at = Math.min(CASES.length - 1, at + 1); pick = -1; draw('case'); } else if (a === 'again') { pick = -1; draw('case'); }
    });
    draw();
  }

  /* ---- engine two: lines to sort into a few kinds; the key opens only after every line is marked. No total is shown. */
  function sort(id, S) {
    var box = boxOf(id); if (!box) return;
    var a = [], open = false;
    function draw(focus) {
      var h = (S.lead || '') + card(S.ask, S.rows.map(function (r, i) {
        return '<p style="margin:12px 0 4px"><b>' + esc(r[0]) + '</b></p><div class="row" role="group" aria-label="' + esc(r[0]).slice(0, 60) + '" style="margin:0">' + S.cats.map(function (c, n) { return btn('mark', i, c, 'small', a[i] === n, n); }).join('') + '</div>' +
          (open ? '<p class="small" style="margin:6px 0 0"><b>' + esc(S.cats[r[1]]) + '.</b> ' + esc(r[2]) + '</p>' : ''); }).join('') +
        '<p class="small" role="status" data-msg style="min-height:1.2em"></p>' + (open ? '' : row(btn('key', 0, 'I have marked them. Show the key', 'primary small'))));
      if (open) h += card(S.key[0], '<h4 tabindex="-1" style="margin:0 0 6px">' + esc(S.key[1]) + '</h4>' + S.key[2], true) + (S.after || '') + row(btn('reset', 0, 'Start again', 'small'));
      box.innerHTML = h; var f = focus === 'head' ? box.querySelector('h4') : null; if (f) { try { f.focus(); } catch (e) {} }
    }
    wire(box, function (act, n, b) {
      if (act === 'mark') { if (open) return; a[n] = +b.getAttribute('data-m'); draw(); var x = box.querySelector('button[data-a="mark"][data-n="' + n + '"][data-m="' + a[n] + '"]'); if (x) x.focus(); }
      else if (act === 'key') { var left = S.rows.filter(function (r, i) { return a[i] === undefined; }).length; if (left) { box.querySelector('[data-msg]').textContent = 'Mark all ' + S.rows.length + ' first. ' + left + ' to go.'; return; } open = true; draw('head'); }
      else if (act === 'reset') { a = []; open = false; draw(); }
    });
    draw();
  }

  /* ---------------------------------------------------------------- who supplied the answer? (both editions) */
  sort('whoBox38', {
    lead: card('A minute of teaching in the OPD', said('Resident', '"He has kept all three appointments and takes the tablets. I think he is doing well."') + said('Senior', '"Has he gone back to the workshop?"') +
      said('Resident', '"That matters, yes. I would ask about his hours there, and what he wants to take up again."') + said('Senior', '"Good. A thorough assessment of recovery."')),
    ask: 'Who first brought each of these in?', cats: ['The resident', 'The senior', 'Nobody said it'],
    rows: [['The question of whether he is back at work', 1, 'It arrived in the senior\'s question.'], ['His hours there, and what he wants to take up again', 0, 'The resident built this on the question, and built it well.'],
      ['That kept appointments do not show recovery', 2, 'The question implies it. Nobody said it, so nobody can tell whether the resident saw it.'], ['What is still uncertain about him', 2, 'Nobody asked, and nobody said.'],
      ['The verdict that the assessment was thorough', 1, 'The senior gave it, to an assessment the senior had completed.']],
    key: ['What was seen, and what was not', 'The senior supplied the missing outcome. The resident worked it out well.',
      '<p>Both are real contributions. What nobody has seen yet is the resident choosing that outcome without the hint. To give the hint was right. The one mistake is to record the help as the resident\'s own thinking.</p>'],
    after: card('Try it again, now', '<p>In place of the question about the workshop, ask: <i>"What do three kept appointments tell us, and what do they leave open?"</i> Then wait. If nothing comes, give a narrower prompt, and call it a prompt when you write about it.</p><p class="small muted">This is for rehearsal. Never hold back help that a patient needs in order to see what a resident can do alone.</p>') +
      card('A new one, a week later, with no hint', '<p>A referral reads: "Independent travel restored. She no longer asks her brother to come with her on the bus." Ask the resident for the questions at follow-up.</p><p class="small"><b>Only if asked:</b> she stopped going out when the bus route changed.</p>' +
        '<p><b>What to listen for.</b> Does the resident question the stand-in measure, ask what she actually does, and ask what matters to her? Note the first hint that was needed, if any: none, one, or the answer itself. One rehearsal shows one rehearsal.</p>')
  });

  /* ---------------------------------------------------------------- the correction that never travelled (PG) */
  sort('corrBox38', {
    lead: card('What happened', '<p>Last week your note on Mrs Shanthi read: <i>"Declines psychological therapy."</i> Today she says:</p>' + said('Mrs Shanthi', '"I said I cannot come on Tuesday mornings. I would still like to know what happens in a session. I have not decided."') + '<p>You correct today\'s note. Six pieces of paper now exist.</p>'),
    ask: 'Where does each one stand?', cats: ['Corrected', 'Still carries the error', 'Never said it', 'A new error'],
    rows: [['Today\'s progress note', 0, 'You changed it. It is the only one.'], ['Last week\'s referral: "No interest in counselling; no appointment requested"', 1, 'It left the ward before she corrected you. The service that received it still believes it.'],
      ['The discharge summary in draft, copied from last week\'s note', 1, 'A copy does not follow its source when the source is corrected.'], ['The case conference slide: "Barriers to treatment: low motivation"', 1, 'It carries the error, and adds a conclusion about her that nothing supported.'],
      ['The nursing sheet: "Comes on Tuesday mornings for blood tests"', 2, 'It never said she declined. It also explains her Tuesdays.'], ['Your new referral, as first drafted: "Has agreed to therapy"', 3, 'She has not agreed. She has asked to hear more. The opposite mistake is still a mistake.']],
    key: ['What the evidence supports', 'A difficulty with Tuesday mornings, a wish to know more, and no decision yet.',
      '<p>It does not support "declines", "low motivation" or "has agreed". One sentence was corrected in one place after it had travelled to three others.</p>'],
    after: card('Two sentences to write', '<p><b>To her:</b> <i>"I took a problem with Tuesday mornings to mean you did not want therapy. I am sorry. Would you like to hear what a session involves, and talk about times, before you decide?"</i></p><p><b>To the service:</b> <i>"Cannot attend on Tuesday mornings. Wants to know what the sessions involve. Has not decided."</i></p>' +
      '<p><b>The test.</b> Give the new referral to someone who has read nothing else. Ask what she has decided, what she wants, and who will contact her next. If they can say all three, it travelled.</p>') +
      card('In a real record', '<p>A correction follows your hospital\'s procedure for amending a record. An earlier entry is never silently overwritten. Ask your senior who can correct a referral that has already gone.</p>')
  });

  /* ---------------------------------------------------------------- improved, by whose account? (PG) */
  var IMP = { group: 'The four follow-ups', ask: 'Which question do you ask first?', r: 'That question finds it', t: 'That question would not find it', p: 'A fair question, and it would not find it', first: 'The question that finds it.',
    end: ['Three questions that travel', '<p>What was the target when treatment began? What has getting there cost? What does the person want now? A note that answers all three can say "improved" and mean it.</p>'] };
  choose('impBox38', [
    { t: 'Markedly improved, family satisfied', who: 'Mr Venkat, 41, a bank clerk, was treated for a severe depressive episode. He comes with his elder brother. Last visit\'s note: "Markedly improved, family satisfied. Sleep and appetite normal. Continue the same."',
      o: [['Ask his brother how the family finds him now', T], ['Ask Mr Venkat what he has stopped doing since he fell ill, and what he wants back', R], ['Ask Mr Venkat about sleep, appetite and mood', P]],
      was: 'He sleeps better. He has stopped taking the bus to work, and he wants to go back to it.', why: 'His brother drives him now and is glad to. The note recorded the family\'s relief and his sleep. Nobody had asked him. Why he stopped is not yet known, and the note should say so.' },
    { t: 'No panic for six weeks', who: 'Ms Nazia, 29, has panic disorder. Today\'s summary from the junior: "Anxiety much reduced. No panic attacks for six weeks. Doing well."',
      o: [['Ask where she has been in those six weeks, and where she has not', R], ['Ask whether she has had any attacks at night', P], ['Record the six weeks and lengthen the gap to the next visit', T]],
      was: 'She resigned from the call centre and no longer goes to the market alone.', why: 'The attacks stopped because the situations stopped. The count improved and her life grew smaller. What she wants is her job back.' },
    { t: 'Calmer at home', who: 'Mr Thomas, 63, a retired proof-reader, came after months of irritability and quarrels. His daughter reports: "He is much calmer. No quarrels at all now."',
      o: [['Thank the daughter and continue the plan', T], ['Ask the daughter how often the quarrels came before', P], ['Ask Mr Thomas how he spends his mornings now, and how he used to', R]],
      was: 'He no longer goes to the reading room or meets his friends there. He sits in his room.', why: 'The house is calmer for those who live in it. For him the day is emptier. He would like his mornings at the reading room back. Calm was the family\'s target; nobody had asked for his.' },
    { t: 'Back at work three days a week', who: 'Mrs Kamala, 52, a tailor, was treated for depression. The note: "Improved. Back at the tailoring unit three days a week."',
      o: [['Ask why only three days, and plan to increase them', P, 'It assumes five days is the goal. It may be yours and not hers.'], ['Ask her whether three days is what she wants, and what else she would like back', R], ['Repeat every rating scale before believing it', T]],
      was: 'Three days is her choice. She is content, and there is nothing else she is missing.', why: 'Not every good report hides a loss. Asking took a minute and changed nothing, and now the note can say that the improvement is hers.' }
  ], IMP);

  /* ---------------------------------------------------------------- the ordinary visit (PG) */
  var ORD = { group: 'The six visits', ask: 'What do you do?', r: 'That fits this visit', t: 'Not this time', p: 'Reasonable, and not what this visit needed', first: 'What fitted.',
    end: ['What the six have in common', '<p>None of them would be chosen for a case conference. Four held something that one question found. Two held nothing, and the skill there was to do no more than was needed. Most of your working life will be visits like these, and almost nobody will watch you do them. Ask a senior to sit in on one.</p>'] };
  choose('ordBox38', [
    { t: 'Everything is fine', who: 'Mr Ravi, 38, has been well for two years. He comes for his prescription and says everything is fine. He works, sleeps and has no questions.',
      o: [['Repeat every rating scale and order a set of tests, to be thorough', T], ['Ask what he wants from today, do that, and see him as planned', R], ['Go through sleep, appetite and mood again in detail', P]],
      was: 'Nothing was hidden.', why: 'He came for a prescription and that was all he needed. Doing more would have cost him his morning and found nothing. Restraint is a skill, and it starts with asking what the visit is for.' },
    { t: 'I was busy', who: 'Mrs Lata, 45, missed her last two appointments. Asked why, she says, "I was busy."',
      o: [['Write "poor adherence, counselled" and move on', T], ['Ask what made those two days hard to come', R], ['Since she looks well, see her less often', P, 'It may suit her. You would be guessing at the reason.']],
      was: 'Each visit costs her the bus fare and a day\'s wage.', why: 'A missed appointment was about money, and the note was about to call it something else. Once you know, the interval and the day of the week become things to decide with her and your senior.' },
    { t: 'His wife answers', who: 'Mr Gopal, 57, comes with his wife. She answers each question quickly and kindly. He nods.',
      o: [['Thank her and carry on: the account is clear', T], ['Ask her to wait outside', P, 'It may be right, and it may not be what he wants. He has not been asked.'], ['Ask him how he would like the visit to go, then put one question to him and wait', R]],
      was: 'He prefers her to speak. He had one thing to add that she did not know.', why: 'Some people want a relative to speak for them. The mistake is to decide for him, either way. One question put to him directly, with time to answer, was enough.' },
    { t: 'At the door', who: 'Ms Priya, 27, is well and has no new symptoms. With her hand on the door she asks, "Doctor, how long will I have to take these?"',
      o: [['"We will see. Carry on for now."', T], ['Ask her to sit down again, and ask what brings the question up today', R], ['Explain in general how long treatment usually lasts', P, 'True, and not an answer to her. You do not yet know why she asks.']],
      was: 'Her family is arranging her marriage, and she does not know what to tell them or what it means for the tablets.', why: 'The most important thing in the visit was said last. It needs a visit of its own, planned, with your consultant. It nearly left with her.' },
    { t: 'The same plan, eight times', who: 'Mr Karim, 49, runs a shop. His file shows the same plan copied for eight visits. He says he is well and wants nothing changed.',
      o: [['Change something: eight identical visits look like neglect', T], ['Ask what he would like the next year to hold. If the answer is "this", leave the plan alone', R], ['Repeat the rating scales first', P]],
      was: 'Nothing was hidden. He has the life he wants.', why: 'Sameness in a file can be neglect or it can be stability. One question told you which. Changing a plan to look busy is for the doctor, not the patient.' },
    { t: 'Monthly, because it is the routine', who: 'Ms Anita, 20, a college student, has been well for a year. She is seen every month "because that is the routine".',
      o: [['Keep it monthly: it has worked', P], ['Discharge her today', T], ['Ask what the monthly visits cost her and what they give her, and take the interval to your senior', R]],
      was: 'Each visit costs her a morning of classes, and she has been afraid to say so.', why: 'The visits had become the burden of the treatment. How often to see her is a decision for you, her and your senior. It had been made by habit.' }
  ], ORD);

  /* ---------------------------------------------------------------- things to reconsider (both editions) */
  (function () {
    var box = boxOf('reconsBox38'); if (!box) return;
    var A = [['Two of us agree on the diagnosis, so it is right', 'both examined the person separately.', 'the second read the first one\'s note before going in.', 'who saw what, without the other\'s account.'],
      ['She comes to every appointment, so she is engaged', 'coming takes effort, and she makes it.', 'a relative brings her, or she comes for the certificate.', 'what she does between visits, and what she asks for.'],
      ['The logbook is complete, so the skill is there', 'it shows that the chance arose.', 'an entry says a thing happened. It does not say how well, or that anyone watched.', 'one attempt that was watched, and a second somewhere else.'],
      ['The presentation was confident, so the reasoning was the resident\'s own', 'you heard the reasoning before any hint was given.', 'the deciding idea came from a senior\'s question or from the last note.', 'who first said the thing that mattered.'],
      ['The family came with him, so he wants them involved', 'he has said so.', 'nobody asked him.', 'his own answer, given with room to say no.'],
      ['He missed the appointment, so he is not interested', 'he has told you so.', 'the fare, the wage lost, the day of the week or the last conversation kept him away.', 'what made that day hard.'],
      ['The score fell, so she has recovered', 'the life she wanted has come back with it.', 'the symptoms went because she stopped doing what set them off.', 'what she has stopped doing, and what she wants.'],
      ['The seminar went well, so they learned it', 'it is used on a new case a week later.', 'it was clear, enjoyable and never needed again.', 'a question next week that cannot be answered without it.'],
      ['She asks fewer questions now, so she needs less help', 'her work shows it.', 'the last question she asked was met badly.', 'what happened the last time she asked.']];
    box.innerHTML = A.map(function (x) { return '<details class="rxd"><summary>' + esc(x[0]) + '</summary><div style="padding:6px 2px 10px"><p style="margin:4px 0"><b>Fair when</b> ' + esc(x[1]) + '</p><p style="margin:4px 0"><b>Fails when</b> ' + esc(x[2]) + '</p><p style="margin:4px 0"><b>Look for</b> ' + esc(x[3]) + '</p></div></details>'; }).join('');
  })();

  /* ---------------------------------------------------------------- from resident to teacher (both editions) */
  (function () {
    var box = boxOf('pathBox38'); if (!box) return;
    var L = function (ed, href, t) { var here = (ed === 'fa') === FA; return '<a href="' + (here ? '' : (ed === 'fa' ? FAB : PGB)) + href + '"' + (here ? '' : ' target="_blank" rel="noopener"') + '>' + esc(t) + '</a>' + (here ? '' : ' <span class="small muted">(' + (ed === 'fa' ? 'Faculty' : 'PG') + ' Edition)</span>'); };
    var who = FA ? L('fa', 'teaching.html#whosupplied', 'Who supplied the answer?') : L('pg', 'cases.html#whosupplied', 'Who supplied the answer?');
    var S = [['The first week', 'You answer for someone else\'s work as well as your own.', [L('pg', 'academics.html#firstjunior', 'Your first junior'), L('fa', 'academy.html#senior', 'Twelve weeks for a senior resident')]],
      ['The first month', 'With each junior: what they may do alone, and when they must call.', [L('fa', 'supervision.html#matrix', 'Task-specific supervision'), L('fa', 'supervision.html#calls', 'When a resident calls you')]],
      ['The first three months', 'Teaching reasoning, and feedback on what you saw.', [who, L('fa', 'assessment.html#feedback', 'Feedback that helps'), L('fa', 'teaching.html#time', 'How much time do you have?')]],
      ['The first six months', 'Assessing, and mentoring.', [L('fa', 'assessment.html#observe', 'Observation forms'), L('fa', 'mentoring.html#start', 'Starting as a mentor')]],
      ['The first year', 'Your own practice, and a direction for your academic work.', [L('fa', 'academy.html#first100', 'Your first 100 days as a teacher'), L('fa', 'academy.html#portfolio', 'Your teaching portfolio')]],
      ['Becoming an assistant professor', 'A part of the curriculum is yours, and so is a thesis student.', [L('fa', 'research.html#first', 'Your first thesis student'), L('fa', 'department.html#programme', 'A teaching programme for the department')]]];
    box.innerHTML = '<div class="tablewrap"><table class="stack"><thead><tr><th scope="col">When</th><th scope="col">What changes</th><th scope="col">Open</th></tr></thead><tbody>' + S.map(function (r) { return '<tr><td data-l="When"><b>' + esc(r[0]) + '</b></td><td data-l="What changes">' + esc(r[1]) + '</td><td data-l="Open">' + r[2].join('<br>') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<p class="small muted">The six periods are a way of ordering what is already in the two editions. They are not a rule about how long anything takes.</p>';
  })();

  /* ---------------------------------------------------------------- the resident everybody borrows (Faculty) */
  var TAB = '<div class="tablewrap"><table class="stack"><thead><tr><th scope="col">Resident</th><th scope="col">Clinics planned</th><th scope="col">Lost to ward cover</th><th scope="col">Replaced</th><th scope="col">Attended</th><th scope="col">Observed</th></tr></thead><tbody>' +
    [['Meera', 4, 3, 0, 1, 0], ['Farhan', 4, 1, 1, 4, 1], ['Joel', 4, 0, 0, 4, 3]].map(function (r) { return '<tr><td data-l="Resident"><b>' + r[0] + '</b></td><td data-l="Clinics planned">' + r[1] + '</td><td data-l="Lost to ward cover">' + r[2] + '</td><td data-l="Replaced">' + r[3] + '</td><td data-l="Attended">' + r[4] + '</td><td data-l="Observed">' + r[5] + '</td></tr>'; }).join('') + '</tbody></table></div>';
  choose('borrowBox38', [
    { t: 'The report says everyone had the same', who: 'Three invented residents, Meera, Farhan and Joel, each had four specialist clinics on last month\'s rota. All three logbooks are in order. The monthly report says that opportunity was equal.',
      q: 'What do you ask to see before you agree?', o: [['The rota as it was published', P, 'It shows what was planned. The report was written from it.'], ['Each resident\'s logbook count', P, 'A count of entries will not show which clinics never happened.'], ['For each resident: what was lost to ward cover, what was replaced, what was attended and what was observed', R]],
      was: 'Nine of the twelve clinics were attended, and four were observed.', why: 'Meera attended one and was observed in none. She is the resident the ward borrows. The figures show unequal access. They do not rank anyone\'s ability, explain every difference or show that anyone intended it.', more: TAB },
    { t: 'One more slot', who: 'One more supervised clinic is free next month. On that morning Meera is again the only resident listed for ward cover.',
      q: 'What do you do?', o: [['Give Meera the clinic and move another resident from theirs to cover the ward', T, 'The loss has moved to someone else, and nobody decided that it should.'], ['Find cover that someone has the authority to give, then give her the clinic and name who will observe her', R], ['Leave the rota as it stands and note the shortfall as hers to make up', T, 'She did not cause it. A shortfall the department made is not a remedial need.'], ['Give the clinic to whoever is free that morning', T]],
      was: 'The clinic is hers once the ward is covered by someone with the authority to cover it.', why: 'If cover cannot be found, the programme lead owns that fact, in writing. It is a staffing decision. A website cannot make it and a resident should not carry it. Next month, check: did the clinic happen, who covered, and what did they lose?' }
  ], { group: 'The two steps', ask: 'What do you do?', r: 'That is what the figures need', t: 'That leaves the problem where it was', p: 'Useful, and it would not show it', first: 'What would.', next: 'The next step',
    end: ['Five things a rota does not show', '<ul class="l38"><li>Who gives up teaching again and again to cover the service.</li><li>Who gets a replacement, and who does not.</li><li>Who is watched.</li><li>Who is always free for clerical work.</li><li>Who is put forward for the work that builds a career.</li></ul><p class="small muted">For rehearsal with invented residents. Real rosters stay in your department\'s own records, and no list here ranks anyone.</p>'] });

  /* ---------------------------------------------------------------- the answer key on trial (Faculty) */
  choose('keyBox38', [
    { t: 'A mark of nought', who: 'A mock examination asks: "The brother of an adult in-patient, who can decide for himself, asks you for the diagnosis. What do you do?" The key reads: "Declines, and explains confidentiality: 2 marks." One candidate wrote: "I would ask the patient whether he wants his brother told, and what, and then speak to them together if he agrees." She was given nought, and has asked for the question to be looked at.',
      q: 'What do you ask first?', o: [['Was her answer safe and defensible, and what was the question meant to test?', R], ['Was it proper for a candidate to question the key?', T, 'That is a question about her. The complaint is about the question.'], ['What did the other candidates write?', P, 'Worth knowing later. It does not tell you whether her answer was sound.']],
      was: 'Her answer was sound. The question was testing respect for the patient\'s say over what is told, and the key had written down one way of showing it.', why: 'The key rewarded a single route and the marker took a different route for not knowing. Disagreeing with a key is not the same as being wrong.' },
    { t: 'Your ruling', who: 'You agree that her answer was defensible. Forty scripts were marked with this key.',
      q: 'What do you rule?', o: [['The key stands. Only the listed answer scores', T], ['Give her the two marks and say no more', P, 'Fair to one candidate. The key stays wrong for the next batch, and others who wrote the same were marked down.'], ['Rewrite the key around what was being tested, mark all forty scripts again on that question, and keep the old and the new question side by side', R]],
      was: 'The question is repaired, and every script is marked again.', why: 'A challenge to a question is not an appeal against a grade. It is settled by someone who did not write the key, and its result belongs to every candidate.' }
  ], { group: 'The two steps', ask: 'What do you do?', r: 'That is the examiner\'s question', t: 'That protects the key', p: 'Part of it', first: 'The better course.', next: 'The ruling',
    end: ['Six questions for any challenged item', '<ol class="l38"><li>What was this question meant to test?</li><li>Was the answer clinically defensible?</li><li>Was the question open to two readings?</li><li>Did the key reward one preferred route?</li><li>Did the marker take disagreement for not knowing?</li><li>Should the question be rewritten?</li></ol><p>Keep the questions that were challenged and repaired. A dozen of them teach question-writing better than a lecture on it.</p>'] });

  /* ---------------------------------------------------------------- taking back something you taught (Faculty) */
  choose('retractBox38', [
    { t: 'You find it', who: 'Six months ago, in a seminar, you gave a rule about a rating scale as though it held for every patient. You have now read that it does not hold for one group. Twelve residents heard you. The rule is on your slides, in a handout and in a model answer.',
      o: [['Correct the slide before next year\'s batch', T, 'The twelve who heard it still carry it.'], ['Find the exact sentence you taught, and the source that changes it', R], ['Mention it in passing on the next round', P, 'Some will hear it. None will know what it replaces.']],
      was: 'You need your own words, and the source, before you can correct either.', why: 'A vague correction ("I may have overstated that") leaves the old rule standing. A precise one names the sentence.' },
    { t: 'You tell them', who: 'You have the sentence and the source.',
      o: [['Send the corrected slide to the group without comment', T], ['Tell the same group plainly: what I said, what is right, what it changes on the ward, and where I read it', R], ['Ask the chief resident to pass it on', P, 'It will arrive as hearsay, and without the reason.']],
      was: 'Said aloud, to the people who heard the error, with the reason.', why: 'An error taught aloud is corrected aloud. Residents watch how a teacher is wrong more closely than how a teacher is right, and they will copy it.' },
    { t: 'What is left', who: 'The group has been told. Three residents were away that day.',
      o: [['Nothing. It has been corrected', T], ['Ask whether anyone has questions', P], ['The handout, the model answer, the three who were away, and any junior the twelve have since taught', R]],
      was: 'Four places still hold the old rule.', why: 'A rule travels in copies. Trace each one, and withdraw any copy you cannot correct.' }
  ], { group: 'The three steps', ask: 'What do you do first?', r: 'That is the next step', t: 'That leaves the old rule in place', p: 'Something, and not enough', first: 'The step that corrects it.', next: 'The next step',
    end: ['For your own teaching', '<p>Pick one thing you taught this year that you would now qualify. Write the sentence as you said it. That is the first step, and for most of us the hardest.</p>'] });

  /* ---------------------------------------------------------------- four kinds of not yet (Faculty) */
  sort('kindsBox38', {
    ask: 'Six invented residents. Which kind of "not yet" is each?', cats: ['Never taught', 'Taught, no chance to do it', 'Did it, nobody watched', 'Showed it once, not again elsewhere'],
    rows: [['Has never presented a capacity assessment. The seminar on it fell in her leave and was not repeated.', 0, 'The department owes a session.'], ['Attended the teaching on ECT twice. Was on OPD duty every ECT morning of the posting.', 1, 'The department owes a morning, and cover for it.'],
      ['Has written forty discharge summaries. No senior has read one with him.', 2, 'The department owes one summary read together.'], ['Explained a diagnosis to a family well, once, with the consultant beside her. With another family, in the next posting, she could not begin.', 3, 'The department owes a second family, and someone to watch.'],
      ['The logbook lists six family meetings. Asked what she said in them, she says the senior resident did the talking.', 1, 'She was present six times and led none. A logbook counts both the same.'], ['Breaks bad news clearly whenever the senior resident is in the room. Nobody has seen him do it on a night alone.', 3, 'Shown with help at hand. Not yet shown without it.']],
    key: ['What the four kinds are for', 'None of the six is a statement about ability.',
      '<p>Each names what the department has not yet done: teach, make room, watch, or ask again somewhere new. Write the department\'s next step before any word about the resident.</p><ul class="l38"><li><b>Never taught:</b> a session.</li><li><b>No chance:</b> a slot, and cover for it.</li><li><b>Nobody watched:</b> one attempt, observed.</li><li><b>Once only:</b> a second case, different on the surface, a week or more later.</li></ul>'],
    after: card('With a real resident', '<p>This is a conversation with the resident, who usually knows which of the four it is. It is not a label, and nothing here keeps one.</p>')
  });

  /* ---------------------------------------------------------------- what I supervise and no longer do (Faculty): a sheet to print */
  (function () {
    var box = boxOf('renewBox38'); if (!box) return;
    var Q = ['When did I last do this myself?', 'When did I last watch it done well?', 'What has changed in the evidence since?', 'What do I still teach because it is how I was taught?', 'What would I need to show before supervising it with confidence?'];
    var AREAS = ['Perinatal psychiatry', 'Eating disorders', 'Intellectual disability', 'Neuropsychiatry', 'Child safeguarding', 'Addiction', 'A psychotherapy I supervise', 'Research methods', '', ''];
    box.innerHTML = card('Five questions for each skill you supervise', '<ol class="l38">' + Q.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol><p class="small muted">Private. The sheet prints blank, with eight areas named and two rows left for your own. Nothing is typed here and nothing is kept.</p>') + row(btn('print', 0, 'Print the sheet', 'small')) + '<div id="renewSheet38" hidden></div>';
    wire(box, function (a) { if (a !== 'print') return; var s = $('renewSheet38');
      s.innerHTML = '<div class="sheet38"><h2>What I supervise and no longer do: a private sheet</h2><table class="t38 r38"><thead><tr><th scope="col">Skill or field</th>' + Q.map(function (q) { return '<th scope="col">' + esc(q) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        AREAS.map(function (x) { return '<tr><td>' + esc(x) + '</td><td></td><td></td><td></td><td></td><td></td></tr>'; }).join('') + '</tbody></table><p class="s38foot">For your own use. Not an appraisal form, and not for anyone else to collect. Department Without Walls, Faculty Edition.</p></div>'; printOnly(s); });
  })();
  /* ---------------------------------------------------------------- one term, three things: a trial in one unit (Faculty 0.31) */
  (function () {
    var box = boxOf('pilotBox39'); if (!box) return;
    var W = [['Before week 1', 'Name a teacher, a resident and a nurse who will lead it. Choose one unit. Say which existing activity will be shortened or dropped to make the time.', 'Is there enough supervision and time to try this safely? If not, make it smaller or wait.'],
      ['Weeks 1 and 2', 'Choose three parts of the toolkit. Check that each fits how your unit works, and that every case in it is invented.', 'Are they accurate here, and understood?'],
      ['Weeks 3 and 4', 'Rehearse all three, with invented cases only.', 'Which steps confuse, repeat something you already do, or are unwelcome?'],
      ['Weeks 5 to 8', 'Use them briefly in ordinary teaching. Keep a short note of minutes added and work displaced.', 'Are residents doing something differently when watched? What has been pushed out?'],
      ['Weeks 9 to 11', 'Repeat with a different observer or in a different setting, on a new case. Ask those who did not use it why. Rank nobody.', 'Did it carry over to a new case? Did anyone lose out?'],
      ['Week 12', 'Teachers, residents and nurses meet once. For each of the three: keep, change or stop.', 'What earns a place next term, and what is removed to make room?']];
    box.innerHTML = card('Three to start with', '<p>If nobody can see who did the thinking, begin with <a href="teaching.html#whosupplied">Who supplied the answer?</a> If notes keep changing their meaning, begin with <a href="' + PGB + 'practice.html#travelled" target="_blank" rel="noopener">The correction that never travelled</a> <span class="small muted">(PG Edition)</span>. If the trouble is time and access, begin with <a href="department.html#borrowed">The resident everybody borrows</a>.</p>') +
      '<div class="tablewrap"><table class="stack"><thead><tr><th scope="col">When</th><th scope="col">What to do</th><th scope="col">What to decide</th></tr></thead><tbody>' + W.map(function (r) { return '<tr><td data-l="When"><b>' + esc(r[0]) + '</b></td><td data-l="What to do">' + esc(r[1]) + '</td><td data-l="What to decide">' + esc(r[2]) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      card('What counts as working', '<p>A change in what a resident or a teacher does, seen by someone other than the person who taught it, on a case they had not met. Attendance does not count, and neither does liking it.</p>', true) +
      card('Stop, and think again, if', '<ul class="l38"><li>advice differs from one shift to the next;</li><li>a resident puts off calling for help in order to consult a card;</li><li>anyone is pressed to take part, or to disclose something;</li><li>it adds a form and changes no conversation.</li></ul>') +
      card('Taking part is a choice', '<p>A resident who would rather not take part says so to someone who does not assess them, and nothing follows from it. Nothing a resident does in the trial goes into an assessment. If you mean to write it up for others, or to use anyone\'s observed work or marks, ask your ethics committee before week 1: see <a href="edresearch.html#ethics">the ethics of education research</a>.</p>') +
      '<p class="small muted">Adapted from the twelve-week pilot in "Psychiatry Residency: 500 Innovation Catalogue" and the trial in its companion, both received on 28 December 2026. No department has run it, and nothing here reports a result.</p>';
  })();
})();
