/* Department Without Walls, PG 0.40 and Faculty 0.32, 29 December 2026. One file for both editions; each block draws only where its box is on the page.
   PG:      A poster and an oral paper (Academics, Conferences). Drawn from two teaching sessions given in this department and at the Brief Course in Psychiatric
            Research, with additions from published guides. The slides' pictures and other people's posters are not used.
   Faculty: Organising a CME or a conference (Teachers' Academy, On a scientific committee). A plan worked back from the date, a run sheet, and what to settle first.
   Nothing typed here is kept or sent: the date and the minutes are used on the page and forgotten. No score is given.
   Not yet checked by a second teacher. With withhold: true in config.js neither part is shown. */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var esc = D.esc, $ = function (id) { return document.getElementById(id); };
  var HELD = !!(D.CFG && D.CFG.withhold);
  function boxOf(id) {
    var b = $(id); if (!b) return null;
    if (HELD) { b.innerHTML = '<p class="note">This part is new and has not yet been checked by a teacher, so this copy of the toolkit holds it back.</p>'; return null; }
    b.classList.add('x36'); b.classList.add('x37'); b.classList.add('x38'); b.classList.add('x40'); return b;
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
  var tbl = function (heads, rows) { return '<div class="tablewrap"><table class="stack"><thead><tr>' + heads.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td data-l="' + esc(heads[i]) + '">' + (i ? c : '<b>' + c + '</b>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; };
  var ref = function (who, title, where, doi, read) { return '<li>' + esc(who) + ' ' + esc(title) + ' ' + esc(where) + ' <a href="https://doi.org/' + doi + '" target="_blank" rel="noopener">doi:' + esc(doi) + '</a> <span class="small muted">(' + esc(read) + ')</span></li>'; };
  var NOTREAD = 'record checked; paper not read', ABS = 'abstract read';

  /* ================================================================== PG: a poster and an oral paper ================================================================== */
  (function () {
    var box = boxOf('ppBox40'); if (!box) return;
    var TABS = ['Before you design', 'The poster', 'E-poster', 'The oral paper', 'Questions', 'Afterwards'], at = 0, mins = 8;
    var PLAN = [['Title', 10, 1], ['Introduction', 60, 2], ['Aims and objectives', 30, 1], ['Methods', 135, 5], ['Results', 135, 5], ['Discussion', 90, 3], ['Limitations', 20, 1], ['Conclusion', 10, 1]];
    var CHECK = ['A colleague who has not seen it can say what it found after ten seconds', 'The title is under about fifteen words, and states the finding or asks the question', 'Title and content match the accepted abstract',
      'No more than about 800 words, and each section within its budget', 'About a third of the area is empty', 'Every word can be read from five feet', 'Dark text on a light ground, or light on dark. Nothing is told apart by red and green alone',
      'One clean font, and no line set in capitals', 'Each figure has one highlighted finding, and a title that states it', 'A conclusion box', 'Two or three references only', 'Acknowledgements and funding',
      'No person can be recognised: no name, no face, no telling date or place', 'Size, orientation and file type are exactly what the conference asked for', 'A contact address, or a QR code to the full paper', 'Shown in the department first, and one change made because of it'];
    function clock(s) { s = Math.max(5, Math.round(s / 5) * 5); var m = Math.floor(s / 60), r = s % 60; return m ? (m + ' min' + (r ? ' ' + r + ' s' : '')) : (r + ' s'); }
    function slides() {
      var k = mins * 60 / 490, n = 0;
      var rows = PLAN.map(function (p) { var t = p[1] * k, s = Math.max(1, Math.round(t / 30)); n += s; return [esc(p[0]), clock(t), String(s)]; });
      return '<div class="row" role="group" aria-label="Length of your slot" style="margin:6px 0 10px">' + [5, 6, 8, 10, 12, 15].map(function (m) { return btn('mins', m, m + ' min', 'small', m === mins); }).join('') + '</div>' +
        tbl(['Part', 'About', 'Slides'], rows) + '<p class="small muted" id="ppSum">About ' + n + ' slides for ' + mins + ' minutes. Scaled from the eight-minute plan taught in the session, which works out at about two slides a minute. Rehearse against a clock and cut until you finish early.</p>';
    }
    function sheet() {
      return '<div class="sheet38"><h2>Poster check, before you print</h2><p class="s38top">Tick each line with someone who has not seen the poster. A line you cannot tick is the next thing to change.</p>' +
        '<table class="t38"><thead><tr><th scope="col">No.</th><th scope="col">Check</th><th scope="col">Yes</th></tr></thead><tbody>' + CHECK.map(function (t, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(t) + '</td><td></td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="s38top"><b>For an e-poster as well:</b> the shape and file type the organisers asked for; nothing that moves; the file under their size limit; opened full screen on a laptop before it was sent.</p>' +
        '<p class="s38foot">From Department Without Walls, PG Edition: A poster and an oral paper. Not yet checked by a second teacher. The conference\'s own instructions come first.</p></div>';
    }
    var BODY = [
      function () {
        return card('Five questions before you open any software', ul(['What is your goal: an award, or feedback on the work?', 'Who will stand in front of it: generalists, psychiatrists, or people in one subspecialty?', 'What is the most compelling part of the work: the method, or the key finding?', 'How will you make it interesting: a story, an analogy, a picture?', 'What is the theme of the conference, and how does your work speak to it?'])) +
          card('The abstract comes first', '<p>The poster is step two. You are accepted on an abstract that is reviewed blind, so write that first and write it well.</p>' + ul(['The poster must match the abstract. Visitors plan their route from the abstract book.', 'Do not change your title after acceptance. People will not find your work.', 'Word limits and the required headings differ from one society to the next. Read the call, then use the <a href="#conf">abstract counter</a> on this page.']), true) +
          card('A poster or an oral paper?', tbl(['', 'Poster', 'Oral paper'], [['Who you speak to', 'One person, or a small group, in conversation', 'A hall that sits and listens'], ['What carries it', 'The picture. An overview in about 800 words at most', 'The full account: methods, statistics and conclusions, carried by slides and rehearsal'], ['What you say', 'A sixty-second summary, then as much depth as each visitor wants', 'One prepared talk, timed to the second']]) + '<p>Do not choose a poster over a paper because the stage frightens you. Speaking, telling a scientific story and keeping to time are skills, and a paper is where they are learnt.</p>');
      },
      function () {
        return card('The ten-second rule', '<p>Can someone walking past grasp your finding in ten seconds? A poster is not a paper pinned to a wall. The title and one figure should carry the message by themselves, and everything else rewards the reader who chooses to stay. Design for the person who scans, and then for the person who reads.</p>', true) +
          card('Two tests before you print', ul(['<b>Ten seconds.</b> Show the draft to a colleague who has not seen it, take it away, and ask what it found.', '<b>Thirty seconds.</b> Show it again for thirty seconds, cover it, and ask what was done, with whom, and what it means for practice.']) + '<p>If they cannot say, change the poster. The colleague is not the problem.</p>') +
          card('The title', '<p>If they read one thing, it is the title. Keep it under about fifteen words.</p>' + ul(['<b>States the finding.</b> The strongest pull.', '<b>Asks the question.</b> Draws the curious.', '<b>Names the topic.</b> The classic form, the safest and the weakest.']) + '<p>A weak title can waste a good study.</p>') +
          card('A budget of words', tbl(['Section', 'Words'], [['Title', '10 to 15'], ['Background', '100 to 150'], ['Methods', '100 to 150'], ['Results', '100 to 150'], ['Conclusions', '50 to 100'], ['The whole poster', '300 to 800']]) + '<p class="small muted">Use short points, not paragraphs. Keep two or three references, the ones the work rests on, and credit contributors and funding.</p>') +
          card('What it looks like', ul(['Leave about a third of the area empty. Eyes need somewhere to rest.', 'Every word readable from about five feet.', 'Dark text on a light ground, or light on dark.', 'One clean font such as Arial or Calibri, and no line in capitals.', 'Plain words in place of jargon.', 'A box that holds the conclusion and nothing else.'])) +
          card('Figures', ul(['Match the chart to the data: bars for groups, a line for a trend, a survival curve for time to an event.', 'No 3-D, no heavy grid lines, no tiny tick marks. Labels at 18 point or more.', 'One highlight in each figure: a circle, an arrow or a contrasting colour on the result that matters.', 'A graph beats a large table. If a table must stay, enlarge the cells that carry the finding.', 'Give the figure a title that says what it shows, with the number in it.'])) +
          card('Colour that works for everyone', ul(['The session puts colour vision deficiency at about 8 in 100 men. Never use red against green to tell two things apart.', 'Never rely on colour alone. Add a label, a symbol or a pattern, so that the meaning survives a black and white photocopy.', 'Check the contrast of text against its ground with a free contrast checker; the session suggests aiming for a ratio of 7 to 1.'])) +
          card('The common mistakes', ul(['A wall of text.', 'A crowded layout with no order to follow.', 'Text too small to read, poor contrast, or a font that is hard to make out.', 'Blurred pictures.', 'Jargon.', 'No clear message to take away.'])) +
          card('A poster of a case, or a few cases', ul(['Tell it as a story: why this case matters, what happened (in the past tense), how it compares with what is known, and what another clinician can take from it.', 'Teaching points count for more than striking detail.', 'No name, no face, and no date or place that would let a neighbour recognise the person. Ask your guide what consent your hospital and the conference require, and get it before you write.'])) +
          card('Tools', '<p>Any slide program with a custom page size will do, with a free diagram tool for flow charts and a free image editor for pictures. There are apps that will produce a whole poster for you. Do not use them. The heart of the poster has to come from you.</p>') +
          row(btn('print', 0, 'Print the poster check', 'small primary')) + '<div id="ppSheet40" hidden></div>';
      },
      function () {
        return card('Settle these early', ul(['The format the organisers ask for: often one wide page as a PDF, sometimes up to three slides. Their email is the rule.', 'Set the page shape before you design anything. A common size is 1920 by 1080 pixels.', 'Pictures at 150 dots per inch or more, and body text at 24 point or more, readable without zooming.', 'Nothing that moves. If you have a video, link to it with a QR code.', 'A file under their size limit, with a simple name such as your abstract number and surname.']) + '<p>Treat the specifications like dosage instructions. Many good posters, some by senior teachers, have been disqualified for the wrong size or for arriving late.</p>', true) +
          card('On the screen', ul(['One clear focal point, and a high-contrast palette.', 'Text that still reads when someone zooms to 200%, and a short description for each figure where the system allows one.', 'Your contact address on the page, and a QR code to the paper or a short video.', 'Open it full screen on a laptop and on a desktop before you send it.'])) +
          card('On the day', ul(['Arrive fifteen minutes early, load the file and test how it moves from page to page.', 'Have a two-minute summary ready. Many people browse the gallery when you are not there, so the page must also speak without you.', 'Carry a second copy: the PDF on a tablet, or a small printout.']));
      },
      function () {
        return card('Why give a paper', ul(['It is the last stop before publication: the questions you are asked are an early peer review.', 'It is where you learn to speak in public, tell a scientific story and keep to time.', 'It is how your thesis work reaches people who may work with you later.'])) +
          card('How many slides?', slides(), true) +
          card('What the slides look like', ul(['A sans serif font for slides, which are read from a distance. Serif fonts are for manuscripts, which are read close.', 'One font throughout, two at most. Headings at 30 to 40 point, text at 20 to 24.', 'No line in capitals.', 'Cite on the slide where the claim is made, with the author and year at the foot. Keep the full list for the last slide or a QR code.'])) +
          card('The same paper, made twice', '<p>In the session one award paper is shown as first drafted and as presented. What changed between them:</p>' + ul(['The title was shortened, with the study design in brackets.', 'The introduction became four labelled points in place of paragraphs.', 'Each objective began with a verb.', 'The methods became one table, or one flow diagram.', 'The results kept the tables that carry the finding, with the primary outcome marked.', 'The discussion ran in one order: what was found, why it might be so, and what follows for practice.', 'Strengths and limits were set side by side on one slide.', 'Three key references stayed on the slide, with a QR code to the rest, and the last slide gave a contact address.'])) +
          card('Before the day', ul(['Typing errors are common. Print the slides and read them on paper.', 'Record yourself giving the talk, and watch it once.', 'Give it in the department before you give it at the conference.', 'Sessions often start late. Expect it, and do not let the wait tire you.']));
      },
      function () {
        return card('At the podium', ul(['Say the question back in your own words before you answer it.', 'Answer briefly and to the point.', 'If you do not know, say so.', 'Do not defend yourself, even when the comment is sharp.', 'Keep a few extra slides after the conclusion for the detailed questions you expect.']), true) +
          card('At the poster', ul(['Stand beside it for the whole of your allotted time. A poster with nobody beside it tells visitors the work is not worth discussing.', 'Welcome questions: they mean interest. Use the poster as a prop, and point.', 'Fit the depth to the visitor, and stop now and then to ask "Does that make sense?"', 'Keep out of long technical byways. This is not a thesis defence.', 'Write down every question and every suggestion. They are the limitations and the future work of your manuscript.', 'Dress one notch above casual. For that hour you speak for the study.'])) +
          card('Practise the questions', '<p>Before the conference, ask two colleagues for the three questions they would least like to be asked about your work, and answer them aloud.</p>');
      },
      function () {
        return card('Turn the feedback into the paper', '<ol class="l38"><li>Use what you were asked and told to write the paper.</li><li>Let the writing deepen your own view of the work.</li><li>Go back to the feedback with fresh eyes, and use it to design a harder and better study next.</li></ol><p>Even a poster that was poorly received can become a manuscript, with the right feedback.</p>', true) +
          card('Three things the session ends on', ul(['There are stories around you that need to be told.', 'Take critical feedback from your peers. You are better off with it than without it.', 'Nobody is too senior to present a poster.']) + '<p>Before you close this page, name three things you will do differently in your next poster or paper.</p>') +
          card('What published work adds', '<p><b>Stand by it, and design for the glance.</b> A review of fifteen studies found none that compared posters with other ways of teaching, and concluded that posters did most when they were combined with something else. In a small survey of poster presenters, most thought that a poster\'s look drew viewers more than its content, and that a poster needs its author beside it to be understood.</p><ul class="l38">' +
            ref('Ilic D, Rowe N.', 'What is the evidence that poster presentations are effective in promoting knowledge transfer? A state of the art review.', 'Health Info Libr J 2013;30:4-12.', '10.1111/hir.12015', ABS) +
            ref('Rowe N, Ilic D.', 'What impact do posters have on academic knowledge transfer? A pilot survey on author attitudes and experiences.', 'BMC Med Educ 2009;9:71.', '10.1186/1472-6920-9-71', ABS) +
            ref('Andrade C.', 'How to write a good abstract for a scientific paper or conference presentation.', 'Indian J Psychiatry 2011;53:172.', '10.4103/0019-5545.82558', ABS) + '</ul>' +
            '<p><b>Further reading.</b> Each record was checked on 29 December 2026. The papers themselves were not read for this page.</p><ul class="l38">' +
            ref('Erren TC, Bourne PE.', 'Ten simple rules for a good poster presentation.', 'PLoS Comput Biol 2007;3:e102.', '10.1371/journal.pcbi.0030102', NOTREAD) +
            ref('Bourne PE.', 'Ten simple rules for making good oral presentations.', 'PLoS Comput Biol 2007;3:e77.', '10.1371/journal.pcbi.0030077', NOTREAD) +
            ref('Gundogan B, Koshy K, Kurar L, Whitehurst K.', 'How to make an academic poster.', 'Ann Med Surg 2016;11:69-71.', '10.1016/j.amsu.2016.09.001', NOTREAD) +
            ref('Alexandrov AV, Hennerici MG.', 'How to prepare and deliver a scientific presentation.', 'Cerebrovasc Dis 2013;35:202-208.', '10.1159/000346077', NOTREAD) +
            ref('Morrison M, Merlo K, Woessner Z.', 'How to boost the impact of scientific conferences.', 'Cell 2020;182:1067-1071.', '10.1016/j.cell.2020.07.029', 'record checked; paper not read. The session describes the layout this group proposes: one finding in large type in the middle, a short summary to one side and the detail to the other') +
            ref('Wong B.', 'Points of view: Color blindness.', 'Nat Methods 2011;8:441.', '10.1038/nmeth.1618', 'record checked; paper not read. The source of the palette the session names. A correction to it was published in 2023 and was not read') + '</ul>');
      }];
    function draw(focus) {
      box.innerHTML = '<div class="row" role="group" aria-label="Parts of this guide" style="margin:10px 0 14px">' + TABS.map(function (t, i) { return btn('tab', i, t, 'small', i === at); }).join('') + '</div><div id="ppBody40"><h4 tabindex="-1" style="margin:0 0 8px">' + esc(TABS[at]) + '</h4>' + BODY[at]() + '</div>' +
        '<p class="small muted" style="margin-top:12px">From a teaching session on posters and oral papers given to residents of this department in March 2025, and to early-career faculty at the Brief Course in Psychiatric Research in June 2026. The words are from the sessions; the pictures, and other people\'s posters, are not used here. Nothing on this page is kept.</p>';
      if (focus) { var h = box.querySelector('#ppBody40 h4'); if (h) h.focus(); }
    }
    wire(box, function (a, n) {
      if (a === 'tab') { at = n; draw(true); }
      if (a === 'mins') { mins = n; draw(false); var b = box.querySelector('button[data-a="mins"][data-n="' + n + '"]'); if (b) b.focus(); }
      if (a === 'print') { var s = $('ppSheet40'); s.innerHTML = sheet(); printOnly(s); }
    });
    draw(false);
  })();

  /* ================================================================== Faculty: organising a CME or a conference ================================================================== */
  (function () {
    var box = boxOf('orgBox40'); if (!box) return;
    var KIND = [['half', 'A half-day CME'], ['day', 'A one-day CME or workshop'], ['conf', 'A conference of two days or more'], ['online', 'An online meeting']], kind = 'day', when = '';
    /* weeks before the day at which each stage begins, by kind of meeting; a minus sign is after it */
    var LEAD = { half: [8, 6, 5, 2, 1, 0, -1, -4, -12], day: [12, 10, 8, 3, 1, 0, -1, -4, -12], conf: [26, 20, 16, 4, 1, 0, -1, -4, -12], online: [6, 5, 4, 2, 1, 0, -1, -4, -12] };
    var STAGE = ['Start', 'Programme', 'Open', 'Final check', 'The week before', 'On the day', 'A week after', 'A month after', 'Three months after'];
    var S = 'Organising secretary', C = 'Scientific chair', T = 'Treasurer', H = 'Organising chair';
    var TASKS = [
      [0, H, 'Write, in two lines, who the meeting is for and the one thing they should be able to do afterwards. Every later choice is tested against those two lines.'],
      [0, H, 'Name an organising secretary, a scientific chair and a treasurer. No one holds two of the three.'],
      [0, H, 'Clear the date with the head of the institution, and check it against examinations, festivals and the calendars of your societies.'],
      [0, T, 'List the heads of spending and where the money will come from. Decide what support you will and will not accept before anyone offers it.'],
      [0, S, 'Ask your state medical council how to apply for credit hours, what it costs and how long it takes. If that takes longer than this plan allows, start there.'],
      [0, S, 'Book the hall. Walk it: a way in without steps, toilets, sound, light, enough seats, and a quiet room.', 'inperson'],
      [0, S, 'Choose the platform and test it from a phone on mobile data. Decide who lets people in, who watches the chat and who can mute.', 'online'],
      [1, C, 'Fix the shape of the programme before you invite anyone: how much is talk, how much is practice and how much is discussion. <a href="#committee">The shape of the programme</a>, above, is the sheet for it.'],
      [1, C, 'Invite each speaker in writing, with a brief: who will be listening, the time, the one thing the audience should take away, and the rules for slides (no patient who could be recognised; interests declared on the second slide).'],
      [1, C, 'Look at who is speaking: women, early-career teachers, colleges outside the large cities, other professions. Where the subject belongs to patients and families, invite them as speakers who are paid, prepared and free to withdraw.'],
      [1, C, 'Open the call for abstracts, with the limits, blind review and the judging criteria published.', 'conf'],
      [2, S, 'Open registration, with a lower fee or none for residents. Ask about access and food on the form. Ask nothing about health.'],
      [2, T, 'Close every decision on support. Whatever is accepted is printed on the programme, and no supporter chooses a speaker or a topic.'],
      [2, C, 'Calibrate the abstract reviewers on made-up abstracts before the real ones are opened. The sheets are above on this page.', 'conf'],
      [3, C, 'Publish the final programme. Brief every chairperson (<a href="#session">Chairing a conference session</a>) and every judge (<a href="#judge">Judging papers and posters</a>).'],
      [3, S, 'Draft the run sheet: time, item, who speaks, who chairs, the room, and who keeps time.'],
      [3, S, 'Prepare certificates, badges and signs, and a feedback form of three questions.'],
      [3, S, 'Test the sound, the projector, the clicker and the internet in the hall itself.', 'inperson'],
      [3, S, 'Hold a full rehearsal on the platform with every speaker\'s own device.', 'online'],
      [4, C, 'Collect the slides. Check each set for a patient who could be recognised and for an interest that has not been declared.'],
      [4, S, 'Brief the volunteers. Name one person for any problem of conduct or access, and print how to reach them on the badge.'],
      [4, S, 'First aid, exits, the count for food, and what happens if the power fails.', 'inperson'],
      [5, S, 'Open the desk forty-five minutes before the first session, and start on time.'],
      [5, C, 'A timekeeper with cards in every session. Photographs and recording only where speakers have agreed in writing, and say so from the stage.'],
      [5, S, 'Hand out the feedback form before the last session, not after it.'],
      [6, S, 'Thank speakers and volunteers in writing, send the certificates, and pay what is owed.'],
      [6, C, 'Read the feedback and write down three things to change.'],
      [7, T, 'Close the accounts and show them to the committee.'],
      [7, H, 'Write a one-page report: what was planned, what happened, the money, and what to change. File it where the next organiser will find it: <a href="department.html#memory">The department\'s memory</a>.'],
      [8, C, 'Ask ten people who came one question: what do you do differently because of it? If the answer is "nothing", change the format next time.']];
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    function day(w) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(when)) return w === 0 ? 'The day' : (w > 0 ? w + (w === 1 ? ' week before' : ' weeks before') : (-w) + (w === -1 ? ' week after' : ' weeks after'));
      var p = when.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); d.setDate(d.getDate() - w * 7);
      return (w === 0 ? '' : 'By ') + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear();
    }
    function fits(t) { return !t[3] || (t[3] === 'conf' ? kind === 'conf' : t[3] === 'online' ? kind === 'online' : kind !== 'online'); }
    function plan() {
      var L = LEAD[kind], rows = [];
      STAGE.forEach(function (st, i) { TASKS.filter(function (t) { return t[0] === i && fits(t); }).forEach(function (t, j) { rows.push([j ? '' : esc(st) + '<br><span class="small muted">' + esc(day(L[i])) + '</span>', esc(t[1]), t[2]]); }); });
      return rows;
    }
    function planTable() { return tbl(['When', 'Who', 'What'], plan()); }
    function planSheet() {
      var name = KIND.filter(function (k) { return k[0] === kind; })[0][1];
      return '<div class="sheet38"><h2>' + esc(name) + ': the plan, worked back from the day</h2><p class="s38top">A starting list. Your institution\'s procedures, your society\'s rules and your state council\'s requirements come first.</p>' +
        '<table class="t38"><thead><tr><th scope="col">When</th><th scope="col">Who</th><th scope="col">What</th><th scope="col">Done</th></tr></thead><tbody>' + plan().map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2].replace(/<a [^>]*>|<\/a>/g, '') + '</td><td></td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="s38foot">From Department Without Walls, Faculty Edition: Organising a CME or a conference. Not yet checked by a second teacher.</p></div>';
    }
    function runSheet() {
      var r = ''; for (var i = 0; i < 14; i++) r += '<tr><td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td></tr>';
      return '<div class="sheet38"><h2>Run sheet</h2><p class="s38top">Meeting ______________________________ &nbsp; Date ____________ &nbsp; Person to call if something goes wrong ______________________</p>' +
        '<table class="t38"><thead><tr><th scope="col">Time</th><th scope="col">Item</th><th scope="col">Who speaks</th><th scope="col">Who chairs</th><th scope="col">Room</th><th scope="col">Who keeps time</th></tr></thead><tbody>' + r + '</tbody></table>' +
        '<p class="s38foot">One copy for every chairperson, the desk and the person at the projector. From Department Without Walls, Faculty Edition.</p></div>';
    }
    function draw(focusId) {
      box.innerHTML =
        card('What a meeting can and cannot do', '<p>A meeting changes practice a little. A Cochrane review of 215 studies concluded that educational meetings probably improve what professionals do slightly, and what happens to patients slightly, and that the evidence was too uncertain to say whether interactive meetings do better than lectures. An earlier synthesis of eight systematic reviews found that continuing education did more when it was interactive, used more than one method, was met more than once, ran longer, and dealt with outcomes that doctors thought mattered.</p><p>So plan for a small change, build in practice and a second contact, and ask three months later whether anything is done differently.</p>', true) +
        card('Plan it back from the day', '<div class="fields"><div class="field"><label for="orgKind">What are you organising?</label><select id="orgKind">' + KIND.map(function (k) { return '<option value="' + k[0] + '"' + (k[0] === kind ? ' selected' : '') + '>' + esc(k[1]) + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label for="orgDate">Its date<span class="hint">Optional. Used on this page only; it is not kept</span></label><input type="date" id="orgDate" value="' + esc(when) + '"></div></div>' +
          '<div id="orgPlan" aria-live="polite">' + planTable() + '</div><p class="small muted">The intervals are a starting point from ordinary practice. They are not a rule of any society or council.</p>' +
          row(btn('printplan', 0, 'Print this plan', 'small primary'), btn('printrun', 0, 'Print a blank run sheet', 'small')) + '<div id="orgSheet40" hidden></div>') +
        card('Money, and who decides', ul(['Heads of spending: the hall, sound and projection, food, travel, printing, certificates, the fee for credit hours, and a tenth held back for what you did not foresee.', 'Two signatures on every payment, and neither is the person being paid.', 'Before you accept or acknowledge support from any company, read the rules now in force: the professional conduct regulations that bind registered doctors, and the Uniform Code for Pharmaceutical Marketing Practices, issued in 2024 and amended since. Ask your institution\'s legal cell if you are unsure.', 'Print every source of support on the programme. A supporter does not choose a speaker, a topic or a slide.']) + '<p class="small muted">This toolkit names the rules and does not interpret them. It takes no sponsor itself.</p>') +
        card('People in the room', ul(['One paragraph on conduct in the programme, with the name of the person to go to.', 'No patient who could be recognised in any slide, poster or case, and no case presented as a surprise to the person it is about.', 'Residents get real work: a session chaired beside a senior, a report of a session, a place on the desk. Not only carrying bags.', 'Ask speakers to declare their interests on their second slide, and say so in the brief.'])) +
        '<p><b>Read from.</b> Abstracts read on 29 December 2026 through PubMed:</p><ul class="l38">' +
        ref('Forsetlund L, O\'Brien MA, Forsén L, et al.', 'Continuing education meetings and workshops: effects on professional practice and healthcare outcomes.', 'Cochrane Database Syst Rev 2021;9:CD003030.', '10.1002/14651858.CD003030.pub3', ABS) +
        ref('Cervero RM, Gaines JK.', 'The impact of CME on physician performance and patient health outcomes: an updated synthesis of systematic reviews.', 'J Contin Educ Health Prof 2015;35:131-138.', '10.1002/chp.21290', ABS) + '</ul>' +
        '<p><b>Further reading.</b> Each record was checked on 29 December 2026. The papers themselves were not read for this page.</p><ul class="l38">' +
        ref('Corpas M, Gehlenborg N, Janga SC, Bourne PE.', 'Ten simple rules for organizing a scientific meeting.', 'PLoS Comput Biol 2008;4:e1000080.', '10.1371/journal.pcbi.1000080', NOTREAD) +
        ref('Martin JL.', 'Ten simple rules to achieve conference speaker gender balance.', 'PLoS Comput Biol 2014;10:e1003903.', '10.1371/journal.pcbi.1003903', NOTREAD) +
        ref('Sarabipour S, Khan A, Seah YFS, et al.', 'Changing scientific meetings for the better.', 'Nat Hum Behav 2021;5:296-300.', '10.1038/s41562-021-01067-y', NOTREAD) +
        ref('Davis D, O\'Brien MAT, Freemantle N, et al.', 'Impact of formal continuing medical education.', 'JAMA 1999;282:867-874.', '10.1001/jama.282.9.867', NOTREAD) + '</ul>';
      $('orgKind').addEventListener('change', function () { kind = this.value; $('orgPlan').innerHTML = planTable(); });
      $('orgDate').addEventListener('change', function () { when = this.value; $('orgPlan').innerHTML = planTable(); });
      if (focusId && $(focusId)) $(focusId).focus();
    }
    wire(box, function (a) {
      var s = $('orgSheet40');
      if (a === 'printplan') { s.innerHTML = planSheet(); printOnly(s); }
      if (a === 'printrun') { s.innerHTML = runSheet(); printOnly(s); }
    });
    draw('');
  })();
  /* ================================================================== PG: who depends on this person? ================================================================== */
  /* Asked for three times: by the outside review of 29 December 2026 ("The patient who is also a parent"), and twice before in this project's own notes. Six invented moments.
     It says what to ask, whom to tell and what to write. It does not say when anyone must be reported to an authority: that is for the consultant and the hospital's procedure. */
  (function () {
    var box = boxOf('depBox40'); if (!box) return;
    var S = [
      ['Eleven at night, in the emergency room', 'Mrs K, 34, is brought by a neighbour and needs to be admitted tonight. Her husband works in another state. Nobody has mentioned children.',
        '"Who is at home tonight? Is anyone waiting for you to feed them, give them a medicine or fetch them?"',
        'If a child or a dependent adult is alone, or soon will be, tell your senior before the bed is arranged. Your hospital has someone for this at night. Find out who, before the night you need them.',
        'Who depends on her, who is with them tonight, until when, and who told you.'],
      ['A follow-up in the OPD', 'Mr S, 41, says the new medicine makes him heavy in the mornings. On the way out he mentions that he drives his two children to school at seven.',
        '"What does a morning ask of you? Who do you drive, lift, cook for or watch?"',
        'Take it to your consultant today, as a question about this medicine and this man\'s mornings. It is not something to settle on your own at the door.',
        'What he does for others each day, and what was decided about it.'],
      ['The third day on the ward', 'Ms L, 29, was admitted on Monday. Her mother, who is 72 and forgetful, lives with her. A neighbour has been "looking in".',
        '"Who gives your mother her medicines and her meals this week? Can the neighbour go on doing it?"',
        'The person who depends on her is an adult. Ask Ms L whom she would like called, and tell the team\'s social worker, or your senior where there is none.',
        'The arrangement as it stands, who agreed to it, and the day it runs out.'],
      ['"Do not tell my family"', 'Mr D, 38, asks that nobody at home be told he is in a psychiatric ward. His children, 9 and 12, are with their grandmother, who thinks he is travelling for work.',
        '"I hear that you want this kept private. Before we go further I will explain the limits of that, so that nothing I do later surprises you. Then can we talk about who is looking after the children, for how long, and what, if anything, you want said to anyone?"',
        'Do not promise secrecy before its limits have been explained. What those limits are is for your consultant and your hospital\'s procedure: this page does not state them, so ask before you are in the room. Within them, what the family is told is his to decide. Whether the children are looked after is a separate question, and you can ask it without telling anyone anything. Tell your consultant what he asked for, the same day.',
        'That he asked for this, what he was told about its limits and by whom, what he agreed could be said and to whom, and that the children are with their grandmother.'],
      ['Going home on Friday', 'Mrs A, 52, is to be discharged. At home she is the only carer for her son of 19, who has a disability. She says she is fine.',
        '"What will the first week ask of you? Who shares it with you? What happens to him on a day you cannot manage?"',
        'Bring the answers to the discharge discussion. A plan that works only if she is well every day is not yet a plan.',
        'In the discharge summary, under follow-up: whom she cares for, who shares the care, and whom she can call.'],
      ['What the child said', 'Mrs R, 31, comes for follow-up with her daughter, who is ten. While her mother is at the pharmacy the girl tells the nurse, "Amma has not cooked for a week."',
        'Of Mrs R, on her own: "How have meals and school been at home this week? Who has been helping?" Then, about today: "Has she eaten today? Who is with her when you are resting or out? Is there anything at home that worries you for her?"',
        'Before they leave, know three things about today: whether the girl has eaten, who is looking after her, and whether she is safe at home tonight. Do not question the child at length, and do not treat what she said as an accusation: a parent who is unwell is not a neglectful parent, and a concern is not an allegation. Tell your senior before the family goes home, with the child\'s words as she said them. What happens next is your consultant\'s decision, by your hospital\'s procedure.',
        'The child\'s words and who heard them; what you learnt about food, supervision and safety today; and what your senior decided.']];
    box.innerHTML = card('Three questions for every adult you admit, or see in an emergency', '<ol class="l38"><li>Who depends on you at home?</li><li>Who is with them now, and until when?</li><li>Whom may we call?</li></ol><p>Asking is not accusing. Some people are relieved to be asked and some are not; ask plainly either way, and say why you are asking.</p>', true) +
      S.map(function (x, i) { return card((i + 1) + '. ' + x[0], '<p>' + esc(x[1]) + '</p><p class="small muted" style="margin:0 0 6px">Decide what you would ask. Then open the line below.</p><details class="d40"><summary>What to ask, what to do and what to write</summary><p><b>Ask.</b> ' + esc(x[2]) + '</p><p><b>Then.</b> ' + esc(x[3]) + '</p><p><b>Write.</b> ' + esc(x[4]) + '</p></details>'); }).join('') +
      card('What this page does not say', '<p>It does not say when a child or an adult must be reported to an authority, or to whom. That is for your consultant and your hospital\'s procedure, the same day. It also gives no rule about a medicine. It is here so that the question is asked.</p><p class="small muted">The admission note and the emergency note in the notes tool above now each have a line for this.</p>');
  })();

  /* ================================================================== Faculty: six questions about one conflict ================================================================== */
  /* From a note the author brought on 29 December 2026: thirty patterns between residents and teachers, and one exercise. The words here are rewritten. Nothing is typed. */
  (function () {
    var box = boxOf('sixBox40'); if (!box) return;
    var CASE = 'A resident has not submitted a thesis chapter for two months, since her guide criticised a draft in front of the unit. The guide reads the silence as disrespect, and has held back a signature she needs. The resident says she is being singled out. Two other teachers have begun to take sides.';
    var Q = [['The task', 'What exactly is unfinished, and by when does it have to be done?'], ['The standard', 'What in the work does need to change, whoever says so?'], ['Power', 'Who holds the signature, the assessment, the leave and the reference? Is the person hearing the complaint also the one who decides them?'],
      ['What each may be protecting', 'What might each person be guarding against? Ask it of both. Do not diagnose either.'], ['The group', 'Who has become a rescuer, a critic or a messenger? Who is talking about a person and not to them?'], ['Repair', 'What needs a conversation, what needs a clear date, and what needs someone independent?']];
    var ROUTES = [['A direct question', 'Two people, one matter, asked plainly. Most things end here.'], ['Structured feedback', 'The work, against a standard both can see, in private.'], ['A repair conversation', 'The eight steps above, with the repair plan.'], ['Someone independent', 'A teacher who does not assess the resident and is not a party to it.'], ['The institution\'s formal process', 'Harassment, discrimination, retaliation, romantic or sexual attention from a person who holds power over the other, and serious misconduct. Nobody is asked to reconcile first, and none of these belongs in this exercise.']];
    var P = [['When roles tangle', ['A clinical question is heard as disloyalty.', 'The resident who seeks reassurance is called sincere, and the independent one arrogant.', '"My door is always open", with no safe way to disagree once inside.', 'Feedback is put off because too much else depends on the relationship.', 'The person who hears a concern also controls what follows from it.']],
      ['Shame, comparison and being seen', ['A correction that is right in content becomes a humiliation because of who is watching.', 'Residents perform competence and hide what they are unsure of, so teachers overestimate them.', 'A favourite changes who speaks, who takes risks and who stops trying.', 'One resident comes to carry the blame for delays that belong to the service.', 'A resident whom nobody feels strongly about is observed, mentored and sponsored less.']],
      ['Three people where two are needed', ['People talk about someone and not to them, until both sides are answering a reputation.', 'A second supervisor becomes the rescuer, the first becomes the villain, and the direct conversation never happens.', 'Casual remarks teach residents which seniors may be praised or criticised.', 'In the message group, speed of reply and silence are read as commitment or attitude.', 'A story follows a resident from posting to posting, with no record and no reply.']],
      ['What is seldom named', ['Envy runs both ways: of freedom and what lies ahead, and of authority and security.', 'A supervisor rescues, and later resents the dependence.', 'A teacher confides personal distress in a resident who depends on them and cannot easily refuse.', 'A personal favour creates a debt that makes a later professional "no" feel like ingratitude.', 'Romantic or sexual attention is mistaken for mentorship. Where one person assesses the other this is a matter for the formal process. It is not a private choice.']],
      ['Who is read how', ['Mentoring is handed out at social events that not everyone can or wishes to attend.', 'Accent and polish are mistaken for reasoning, and directness is called confidence in one person and rudeness in another.', 'The same assertiveness is read differently according to who shows it.', 'Teasing tests the hierarchy: the junior who objects is called humourless.', '"Commitment" and "boundaries" can each be a fear speaking: of standards slipping, and of being used up.']],
      ['Afterwards', ['A clinical error is used to settle another score.', 'Reconciliation is urged, to keep the peace, before anything has been put right.', 'The apology is expected of the weaker person.', 'A reputation outlives the change in the person.', 'The patient drops out of the conversation while the department talks about personalities.']]];
    function sheet() {
      return '<div class="sheet38"><h2>Six questions about one conflict</h2><p class="s38top"><b>An invented conflict.</b> ' + esc(CASE) + '</p><p class="s38top">Keep the six apart. Twenty minutes. Use this invented case: a real dispute between people in the room does not belong on this sheet.</p>' +
        '<table class="t38"><thead><tr><th scope="col">Question</th><th scope="col">Ask</th><th scope="col">What the group said</th></tr></thead><tbody>' + Q.map(function (q) { return '<tr><td><b>' + esc(q[0]) + '</b></td><td>' + esc(q[1]) + '</td><td style="width:38%">&nbsp;<br>&nbsp;</td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="s38top"><b>Then choose a route for each part:</b> ' + ROUTES.map(function (r) { return esc(r[0].charAt(0).toLowerCase() + r[0].slice(1)); }).join('; ') + '. Not every conflict is for mediation.</p><p class="s38top"><b>Last question:</b> where is the patient, or the thesis, in all this?</p>' +
        '<p class="s38foot">From Department Without Walls, Faculty Edition: Safe Learning, Repair. Fictional. Not yet checked by a teacher.</p></div>';
    }
    box.innerHTML = card('One teacher, several relationships', '<p>To one resident you may be, at the same time, the clinician who supervises their patients, their teacher, their examiner, the person who approves their leave, their thesis guide and the person who will one day write their reference. A disagreement in any one of these can feel dangerous in all of them.</p><p>So a resident who will not disagree with you about a diagnosis may not be avoiding the diagnosis. They may be protecting an assessment, a thesis or a week of leave. It helps to say which chair you are speaking from, and to say it only when it is true: "I am asking as your teacher. This does not go into your assessment."</p>', true) +
      card('An invented conflict', '<p>' + esc(CASE) + '</p><p class="small fict">Fictional, and written for teaching.</p>') +
      card('Six questions, kept apart', tbl(['Question', 'Ask'], Q.map(function (q) { return [esc(q[0]), esc(q[1])]; })) + '<p>Most conflicts feel like one thing. Taken apart, the parts seldom need the same answer.</p>') +
      card('Five routes. Not every conflict is for mediation', tbl(['Route', 'For'], ROUTES.map(function (r) { return [esc(r[0]), esc(r[1])]; })) + '<p>End with one more question: where is the patient, or the thesis, in all this?</p>') +
      card('To run it', ul(['Twenty minutes, at a meeting of teachers, or of teachers and senior residents.', 'Use the invented conflict. A real dispute between people in the room does not belong in this exercise, and nobody is asked about their own.', 'Take the six questions in order, and do not let the fourth swallow the rest.', 'Finish by choosing a route for each part, and saying who would have to act.']) + row(btn('print', 0, 'Print the sheet', 'small primary')) + '<div id="sixSheet40" hidden></div>') +
      '<details class="d40"><summary>Thirty patterns worth a name</summary><p class="small muted">From a list the author brought on 29 December 2026, reworded. Each names something that happens between people. None is a description of a person, and none is a diagnosis. Choose one, and write your own invented case around it.</p>' + P.map(function (g) { return '<p style="margin:12px 0 4px"><b>' + esc(g[0]) + '</b></p>' + ul(g[1].map(esc)); }).join('') + '</details>';
    wire(box, function (a) { if (a === 'print') { var s = $('sixSheet40'); s.innerHTML = sheet(); printOnly(s); } });
  })();

  /* ================================================================== both: The Long Round, and the last grand round ================================================================== */
  /* The story is a working prototype made with an AI tool and brought by the author on 29 December 2026 (longround.html), read whole and walked through before it was placed here. The last grand round
     is the same reviewer's proposal: ten questions, on paper, in private. Nothing is typed here, handed in or kept. */
  (function () {
    var box = boxOf('lrBox40'); if (!box) return;
    var FAC = /faculty/i.test((document.querySelector('.top .edition') || {}).textContent || '');
    var RES = ['What did a patient teach you that no textbook could?', 'What did you once believe with confidence that you now question?', 'Which habit of a teacher have you taken on without meaning to?', 'What will you deliberately do differently when you are the teacher?', 'What kind of psychiatrist are you still afraid of becoming?'];
    var TEA = ['What did this batch teach me?', 'Which resident did I misunderstand?', 'What did I reward without meaning to?', 'What do I need to unlearn before the next batch arrives?', 'What would I change if I had these three years with them again?'];
    var LINE = 'Every psychiatrist carries an invisible faculty of patients, teachers, colleagues and students. Choose carefully what you become in someone else\'s.';
    function sheet(who) {
      var one = function (title, list) { return '<h3 style="margin:14px 0 6px">' + esc(title) + '</h3><table class="t38"><tbody>' + list.map(function (q, i) { return '<tr><td style="width:6%">' + (i + 1) + '</td><td>' + esc(q) + '<br>&nbsp;<br>&nbsp;<br>&nbsp;</td></tr>'; }).join('') + '</tbody></table>'; };
      return '<div class="sheet38"><h2>The last grand round</h2><p class="s38top">One protected hour on the last day. Answer in private, or share what you choose. Nothing is handed in, marked or kept, and no name goes on this paper: not yours, not a patient\'s, not a colleague\'s.</p>' +
        (who !== 'tea' ? one('For the resident who is leaving', RES) : '') + (who !== 'res' ? one('For the teacher', TEA) : '') +
        '<p class="s38top" style="font-style:italic">' + esc(LINE) + '</p><p class="s38foot">From Department Without Walls. Proposed in a note the author brought on 29 December 2026. No department has run it yet.</p></div>';
    }
    box.innerHTML = card('The Long Round: a story in three minutes', '<p>' + (FAC ? 'A first-year resident is presenting a follow-up in a crowded OPD in Bengaluru, and you have time for one more question. Then ten years pass.' : 'You are a first-year resident in a crowded OPD in Bengaluru, with time for one more question. Then ten years pass.') + ' It can be read from the resident\'s chair or the teacher\'s, alone or with a colleague, and it has a page for running it in a group. Anyone may pass. Nothing is typed, scored or kept.</p><p><a href="longround.html"><b>Open The Long Round</b></a></p><p class="small muted">A working prototype made with an AI tool and brought by the author on 29 December 2026, placed here as it came, with its own look. Fictional. Not yet checked by a teacher.</p>', true) +
      '<h4 style="margin:18px 0 8px">The last grand round</h4>' +
      card('', '<p>' + (FAC ? 'On a batch\'s last day, one protected hour. Each graduating resident is invited to answer five questions, and each teacher five of their own.' : 'On your last day in the department, one protected hour and five questions.') + ' Answer in private, or share what you choose. Nothing is handed in, nothing is marked, and nothing goes into a portfolio.</p>' +
        '<p><b>' + (FAC ? 'For the resident who is leaving' : 'Five questions') + '</b></p><ol class="l38">' + RES.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>' +
        (FAC ? '<p><b>For the teacher</b></p><ol class="l38">' + TEA.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol><p class="small muted">The second question is for you alone. No resident\'s name is written down or said aloud.</p>' : '<p class="small muted">Your teachers have five questions of their own for the same hour, in the Faculty Edition.</p>') +
        row(btn('print', FAC ? 2 : 0, FAC ? 'Print both sets' : 'Print the five questions', 'small primary'), FAC ? btn('print', 1, 'Print the teacher\'s five', 'small') : '') + '<div id="lgrSheet40" hidden></div>' +
        '<p class="small muted">Proposed as a tradition in a note the author brought on 29 December 2026. No department has run it yet.</p>');
    wire(box, function (a, n) { if (a === 'print') { var s = $('lgrSheet40'); s.innerHTML = sheet(n === 2 ? 'both' : n === 1 ? 'tea' : 'res'); printOnly(s); } });
  })();
})();
