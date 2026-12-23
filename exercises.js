/* Department Without Walls, both editions: the list of resident exercises that a teacher can send (Faculty Edition, Send an exercise),
   and the card on the PG Edition's front door that shows a set of them. A set travels in the address as short names only. */
(function () {
  window.DWW_EX = [
    ['Start', [['start.html', 'The whole toolkit: the front door', 'Opens the page where a resident or a teacher chooses an edition.', 0]]],
    ['Clinical reasoning', [
      ['cases.html#chart', 'The fragmented chart', 'Six notes that disagree. Sort the sources, list what does not fit and write the story in a paragraph.', 25],
      ['practice.html#oneline', 'The one-line summary', 'Three cases to put into one or two sentences before calling a senior.', 10],
      ['cases.html#change', 'A case that changes', 'One case, one fact changed at a time: what moves in the reasoning?', 20],
      ['cases.html#reasoning', 'Reasoning cases', 'A case in stages, built around a common thinking error.', 20],
      ['cases.html#phenomenology', 'Phenomenology lab', 'Pairs of look-alike phenomena, and what separates them.', 15],
      ['cases.html#formulation', 'Formulation', 'Build a formulation for a patient you will present.', 20]]],
    ['After the clinic', [
      ['seen.html#afterclinic', 'After the clinic', 'One moment from today: the question to ask differently next time, in 20 seconds, 90 seconds or three minutes with a teacher.', 3],
      ['seen.html#firstbatch', 'The first batch', 'A fictional follow-up visit: one question to choose before presenting, and a one-line update to rewrite.', 5],
      ['cases.html#ending', 'Before you knew the ending', 'Judge a note before the next interview shows how the story ends. The teacher has the same exchange.', 10],
      ['cases.html#origin', 'Where did this conclusion come from?', 'Four entries from a fictional record in which one phrase is copied forward.', 5],
      ['cases.html#sameday', 'The same case on a different day', 'One short case on five different days: what changes the reading when the facts do not?', 5],
      ['cases.html#interpreter', 'What did the interpreter leave out?', 'A mock long case drill with two accounts of the same sentence.', 5]]],
    ['Interviewing', [
      ['cases.html#play', 'Play the patient', 'In threes: one interviews, one plays a scripted patient, one observes.', 30],
      ['labs.html#sensitive', 'Sensitive interviewing', 'Opening lines for sex, violence at home, childhood, money and confidentiality, to practise aloud.', 15],
      ['labs.html#talk', 'Hard conversations', 'Two versions of a difficult conversation, and a five-minute exercise in pairs.', 15],
      ['labs.html#skills', 'Therapy micro-skills', 'Small skills of listening and responding, one at a time.', 15],
      ['practice.html#phrases', 'Unit phrasebook', 'The questions of the history in your patients\' language, for the unit to write and a teacher to check.', 20]]],
    ['Ward work and judgement', [
      ['labs.html#ward', 'A ward morning', 'A busy morning, and deciding what comes first.', 20],
      ['labs.html#year', 'One patient, one year', 'A patient followed across a year of decisions.', 30],
      ['labs.html#rx', 'Prescribing reasoning', 'Why this medicine, for this patient, now?', 20],
      ['labs.html#exam', 'Beyond the interview', 'The body, the nervous system, bedside thinking tests, the laboratory sheet and the psychologist\'s report.', 20],
      ['labs.html#ethics', 'Ethics in ten situations', 'Ten requests that reach a resident, to decide on before opening each.', 20],
      ['practice.html#compress', 'One case, four notes', 'The same patient written for four different readers.', 20]]],
    ['Examinations', [
      ['cases.html#viva', 'Viva practice', 'Five questions, answered aloud before looking.', 10],
      ['atlas.html#writing', 'Answer-writing practice', 'One timed answer, planned for two minutes and then marked against a checklist.', 30],
      ['cases.html#timer', 'Long-case timer', 'A long case against the clock, in the examination\'s stages.', 45],
      ['thesis.html#viva', 'Thesis viva', 'Five questions examiners ask about a thesis, two minutes each.', 15]]],
    ['Research and academic work', [
      ['academics.html#stats', 'The statistics in a paper', 'Find the numbers in this week\'s paper and say what they mean, on one sheet.', 20],
      ['labs.html#research', 'Research in miniature', 'A small made-up dataset, from a question to a table.', 30],
      ['thesis.html#feasibility', 'Feasibility check', 'Is the thesis idea possible in the time and with the patients available?', 15],
      ['thesis.html#small', 'First poster, letter or case report', 'A sheet for each, to fill before writing.', 20],
      ['academics.html#conf', 'Conferences, and the abstract counter', 'A plan for one conference, and a counter for the abstract.', 15]]],
    ['Shared routines', [
      ['common.html#goal', 'A learning goal', 'One thing to practise, agreed with a teacher, with a date to be watched again.', 10],
      ['common.html#observe', 'Be observed', 'What an observed interview is, and the sheet the teacher will use.', 10],
      ['common.html#first30', 'My first 30 days', 'What a new resident should have been shown and should know by day 30.', 10],
      ['seen.html#restart', 'A focused week', 'Five small steps for a resident who has fallen behind.', 10]]]
  ];
  /* the short name of an exercise in a set link: cases.html#chart travels as cases.chart */
  window.DWW_EXID = function (path) { return String(path).replace('.html#', '.').replace('.html', ''); };

  var box = document.getElementById('setBox'), D = window.DWW; if (!box || !D) return;
  var m = /[?&]set=([a-z0-9.,\-]+)/i.exec(location.search || ''); if (!m) return;
  var T = {}; window.DWW_EX.forEach(function (g) { g[1].forEach(function (a) { T[window.DWW_EXID(a[0])] = a; }); });
  var seen = {}, items = m[1].toLowerCase().split(',').filter(function (id) { if (seen[id] || !T[id] || id === 'start') return false; seen[id] = 1; return true; }).slice(0, 5).map(function (id) { return T[id]; });
  if (!items.length) return;
  box.innerHTML = '<div class="setcard"><h2>A set of ' + items.length + (items.length === 1 ? ' exercise' : ' exercises') + ' for you</h2><p>These were chosen for you, most likely by a teacher. Do them in this order. Nothing you type in them is sent to your teacher or to anyone else.</p><ol>' +
    items.map(function (a) { return '<li><a href="' + D.esc(a[0]) + '"><b>' + D.esc(a[1]) + '</b></a>' + (a[3] ? ' <span class="small">about ' + a[3] + ' minutes</span>' : '') + '<br><span>' + D.esc(a[2]) + '</span></li>'; }).join('') + '</ol></div>';
})();
