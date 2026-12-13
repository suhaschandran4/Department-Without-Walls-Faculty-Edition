/* Department Without Walls, both editions: the awards of the Indian Psychiatric Society.
   The same file serves the PG Edition (Planning office, IPS awards) and the Faculty Edition (Teacher's Academy, IPS awards): keep the two copies the same.

   EDIT THIS LIST EVERY YEAR. Every line below was read from the Society's own pages on the day in `read`, through a web reader, and reworded.
   Nothing here is the Society's text. When you check it again, change `read`, and change the date for this fact in config.js (facts).
   Rules read: the national awards page (read twice); the fellowship notice; the zonal pages named in `zones`. Not read: state branches. */
(function () {
  var IPS = window.DWW_IPS = {
    read: '2026-12-13',
    page: 'https://indianpsychiatricsociety.org/awards/',
    /* g: where each award sits in each edition. PG: now (while a resident), soon (first years after the course), later. Faculty: work, nom, res. */
    awards: [
      { id: 'murugappan', n: 'Professor M. Murugappan Poster Session II Award', k: 'Poster', pg: 'now', fac: 'res',
        f: 'The best poster on original work done in India.',
        w: 'The principal author did the work during the first three years of a postgraduate course in psychiatry, and enters it within three years of finishing the course. The principal author and at least half of the authors must be Life Fellows or Life Ordinary Members of the Society.',
        s: 'A structured abstract of up to 300 words, the membership numbers, and a certificate from the head of department giving the dates of the course.',
        np: 'This is the one national award written for postgraduates. You must be a member before you send it in.',
        nf: 'Your resident needs your certificate of the course dates, and membership of the Society, before the closing date.' },
      { id: 'dube', n: 'Professor K. C. Dube Poster Session I Award', k: 'Poster', pg: 'now', fac: 'work',
        f: 'The best poster on original work in psychiatry done in India.',
        w: 'The principal author and at least half of the authors must be Life Fellows or Life Ordinary Members. No age limit is stated.',
        s: 'A structured abstract of up to 300 words, with the membership numbers. The work must not have been published or have won a Society award, and cannot enter another Society award in the same year. A member may enter two papers a year at most.' },
      { id: 'bhagwat', n: 'Bhagwat Award', k: 'Paper presented', pg: 'now', fac: 'work',
        f: 'The best paper presented at the annual conference by a younger member.',
        w: 'The presenter must not be over 35 on 30 September of the year of entry, and nor may any author or co-author. The principal author and at least half of the authors must be members.',
        s: 'The full paper, an abstract of up to 200 words, and proof of age for the authors. The written paper must score at least 24 out of 60 to be presented.',
        np: 'No author may be over 35, so a paper with an older co-author cannot enter. Settle the authors with your guide before you plan for this one.',
        nf: 'No author may be over 35, so a paper on which you are a co-author cannot enter once you are past that age.' },
      { id: 'bpss', n: 'Bombay Psychiatric Society Silver Jubilee Year Award', k: 'Paper presented', pg: 'now', fac: 'work',
        f: 'The paper judged best at each zonal conference competes at the national conference that follows, in a session of its own.',
        w: 'The principal author and at least half of the authors must be members of the Society in the same zone. No age limit is stated.',
        s: 'The full paper, an abstract of up to 200 words, and a letter from the President or Secretary of the zone saying it was the best paper there. The written paper must score at least 24 out of 60 to be presented.',
        np: 'The way in is the best paper award of your own zone. See your zonal branch, further down.' },
      { id: 'kirpal', n: 'Col. Kirpal Singh Award for Military / Industrial Psychiatry', k: 'Paper presented', pg: 'now', fac: 'work',
        f: 'The best paper in military or industrial psychiatry presented at the annual conference.',
        w: 'The principal author and at least half of the authors must be members. No age limit is stated.',
        s: 'The full paper and an abstract of up to 200 words. The work must have been done in India and must not have been published.' },
      { id: 'ypa', n: 'Indian Psychiatric Society Young Psychiatrists Award', k: 'Abstract and CV, then a presentation', pg: 'soon', fac: 'work',
        f: 'A presentation of original research by a young psychiatrist.',
        w: 'A member of the Society at the time of applying, working in India, and under 35 on the last date for applications. It can be won once in a lifetime.',
        s: 'A curriculum vitae, a statement of your contribution to psychiatric services and to the Society, and a structured abstract of up to 250 words. Three judges shortlist three to five people, who present at the national conference. At least half marks are needed to win.',
        np: 'The page does not say whether a postgraduate still in training may apply. Ask the Awards Committee before you write.' },
      { id: 'ppa', n: 'Poona Psychiatrists Association Awards I and II', k: 'Published paper', pg: 'soon', fac: 'work',
        f: 'The best published article on original work in psychiatry done in India.',
        w: 'Award I: the principal author is a Life Fellow. Award II: the first author is a member who had not reached 40 when the paper was published. For both, the principal author and at least half of the authors must be members.',
        s: 'Reprints of a paper published in the two years before, counted from July to June, with the first author\'s membership status and, for Award II, proof of age. A member may enter two papers a year at most.',
        np: 'Award II is the one to remember when the paper from your thesis is published.' },
      { id: 'tvr', n: 'Tilak Venkoba Rao Oration Award', k: 'Oration, by nomination', pg: 'soon', fac: 'nom',
        f: 'An oration on any aspect of mental health at the annual conference.',
        w: 'Any member not over 40 on 30 September of the year of entry, proposed by a Life Fellow. It can be received once.',
        s: 'The proposal, with the titles proposed, an outline, the nominee\'s bio-data and written consent, and proof of age.' },
      { id: 'marfatia', n: 'Marfatia Award', k: 'Paper presented', pg: 'later', fac: 'work', e: 'The principal author must be a Life Fellow.',
        f: 'The best paper presented at the annual conference.',
        w: 'The principal author must be a Life Fellow, and at least half of the authors must be members.',
        s: 'The full paper and an abstract of up to 200 words. The work must have been done in India, and must not have been published or have won a Society award. The manuscript carries 60 per cent of the marks and the presentation 40. The best three papers are presented.' },
      { id: 'meel', n: 'Dr. V. D. Meel Poster Session III Award', k: 'Poster', pg: 'later', fac: 'work', e: 'The principal author must be above 35.',
        f: 'The best poster on original work done in India, on the theme of that year\'s annual conference.',
        w: 'The principal author must be above 35. The principal author and at least half of the authors must be Life Fellows or Life Ordinary Members.',
        s: 'A structured abstract of up to 300 words, the membership numbers, and a certificate from the head of department.' },
      { id: 'sharma', n: 'Dr. Shridhar Sharma Psychiatric Education Award', k: 'Award, by nomination', pg: 'later', fac: 'nom', e: 'For a teacher: a Life Fellow with ten years of postgraduate teaching.',
        f: 'Excellence as a teacher of undergraduate and postgraduate students of psychiatry in a medical college or institution.',
        w: 'A Life Fellow with at least 10 years of postgraduate teaching, at least 2 of them as head of department, proposed by any Life Fellow. Office bearers and members of the Awards Committee cannot compete.',
        s: 'The proposal, with the nominee\'s bio-data and written consent. Three judges mark teaching experience, research, guidance of postgraduate students and administration. At least 60 marks are needed.',
        nf: 'This is the Society\'s award for teaching. It is declared a year in advance.' },
      { id: 'murthyrao', n: 'D. L. N. Murthy Rao Oration Award', k: 'Oration, by nomination', pg: 'later', fac: 'nom', e: 'A Life Fellow, proposed by another Life Fellow.',
        f: 'An oration at each annual conference.',
        w: 'A Life Fellow, proposed by another Life Fellow. It can be received once.',
        s: 'The proposal, with the nominee\'s bio-data and written consent.' },
      { id: 'jkt', n: 'Dr. JKT Life Time Achievement Award', k: 'Award, by nomination', pg: 'later', fac: 'nom', e: 'A Fellow of more than 20 years.',
        f: 'Exemplary work in academics, research or social service for mental health, with an oration at the annual conference. Given in memory of Dr. J. K. Trivedi.',
        w: 'A member who has been a Fellow for more than 20 years, proposed by another Fellow. It can be received once.',
        s: 'The proposal, with six copies of the nominee\'s bio-data and written consent.' }
    ],
    jspn: { n: 'Japanese Society of Psychiatry and Neurology Fellowship Award', url: 'https://indianpsychiatricsociety.org/japanese-society-of-psychiatry-and-neurology-fellowship-award-2/',
      t: 'Each year the Society\'s Executive Council nominates two of its members, and the Japanese society makes the final choice. It is for early-career psychiatrists: 40 or younger, or with 10 or fewer years in psychiatry, at the time of the meeting, who have not received it before. For the meeting of June 2027 in Nagoya, applications to the Society closed on 20 September 2026. The award covers the registration fee and accommodation, and carries a cash prize.' },
    zones: [
      { n: 'South Zone', url: 'https://ipsszb.org/awards/', how: 'Rules read for five awards, from documents on the zone\'s website dated 2023.', a: [
        ['Dr. S. M. Channabasavanna Spandana PG Quiz Award', 'Postgraduate students of psychiatry (DPM, MD, DNB) in the zone, in teams of two, at the zone\'s postgraduate teaching programme.', 1],
        ['Dr. D. S. Raju Memorial PG Award for Best Paper', 'The first author is a postgraduate trainee in psychiatry in a state of the zone. Papers presented at the state conferences are sent in by the secretaries of the state branches.', 1],
        ['Shatavahana Best PG Poster Award', 'Postgraduate students of colleges in the zone, with a certificate from the head of department. The abstract goes in at least 60 days before the zonal conference.', 1],
        ['Dr. S. S. Jayaram Award for Best Paper', 'The first author must be below 40. The first author and at least half of the co-authors must be paid-up members of the zone.', 0],
        ['Dr. P. Raghurami Reddy Best Research Award', 'Any psychiatrist who is a member of the zone, for a paper published in the three years before in the Indian Journal of Psychological Medicine, the Indian Journal of Psychiatry or an indexed state journal of the zone.', 0],
        ['Visakha Psychiatric Society Oration Award', '', 0], ['Athma Endowment Award for the Women Psychiatrist', '', 0], ['Financial Aid for the Best Research Proposal', '', 0], ['South Zone Quiz Competition', '', 0]] },
      { n: 'North Zone', url: 'https://ipsnz.org/awards-fellowship/', how: 'The zone\'s awards page was read. For papers, the principal author, at least half of the authors and the presenter must be members of the zone.', a: [
        ['Dr. V. D. Meel Poster Award', 'The first author must be under 35 on the last day for submission. The presenter must be a member of the Society and of the zone.', 0],
        ['Dr. R. K. Solanki Award', 'A paper. No age limit.', 0],
        ['Dr. G. D. Koolwal Award', 'Original research in biological psychiatry. No age limit.', 0],
        ['Dr. N. N. Wig Oration Award', 'A Fellow of the zone for at least 10 years, aged over 50, proposed by a Fellow.', 0]] },
      { n: 'Central Zone', url: 'https://cpscentralzone.org/awards/', how: 'The zone\'s awards page was read. The zone is registered as the Central Psychiatric Society.', a: [
        ['Best Paper Award', 'Research done in India by members of the zone, presented by the first author. The winner can go on to the Bombay Psychiatric Society Silver Jubilee Year Award.', 0],
        ['Taranaidu Award', 'A paper presented in the free paper sessions of the zonal conference, not yet published.', 0],
        ['B. B. Sethi Oration Award', 'A Fellow of the Society who is a member of the zone, proposed and seconded by Fellows.', 0]] },
      { n: 'East Zone', url: 'https://ipseastzone.org/awards.php?award_id=1', how: 'Names only. The rules were read for the first one alone.', a: [
        ['The BPSS Award', 'The zone\'s best paper, which goes on to the national conference.', 0], ['The Leelabati Bholanath Award', '', 0], ['The Siddhartha Memorial Award', '', 0],
        ['Dr. L. P. Verma Oration', '', 0], ['Dr. R. B. Davis Oration', '', 0], ['Dr. Deepali Dutta Memorial East Zone Oration', '', 0], ['Dr. Gopal Chandra Kar Lifetime Achievement Award', '', 0]] },
      { n: 'West Zone', url: 'https://ipswzb.in/testimonials/awards-papers/', how: 'Names only. The rules were not read.', a: [
        ['Dr. Govind Bang PG Quiz Endowment Award', 'By its name, a quiz for postgraduates.', 1], ['Dr. Anil V. Shah Best Paper Award', '', 0], ['I. P. S. Nagpur Branch and Dr. I. K. Mujawar Poster Session Award', '', 0],
        ['Dr. V. N. Bagadia Endowment Award', '', 0], ['Dr. L. P. Shah Oration Award', '', 0]] }
    ]
  };

  var D = window.DWW, box = document.getElementById('ipsBox'); if (!D || !box) return;
  var esc = D.esc, view = box.getAttribute('data-view') === 'fac' ? 'fac' : 'pg', other = box.getAttribute('data-other') || '';
  var by = function (g) { return IPS.awards.filter(function (a) { return a[view] === g; }); };
  var ext = function (url, text) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(text) + '</a>'; };
  var card = function (a) {
    var note = view === 'pg' ? a.np : a.nf;
    return '<div class="awcard" id="aw-' + a.id + '"><h4>' + esc(a.n) + ' <span class="awk">' + esc(a.k) + '</span></h4><dl>' +
      '<dt>Given for</dt><dd>' + esc(a.f) + '</dd><dt>Who may enter</dt><dd>' + esc(a.w) + '</dd><dt>What is sent</dt><dd>' + esc(a.s) + '</dd>' +
      (note ? '<dt>Note</dt><dd>' + esc(note) + '</dd>' : '') + '</dl></div>';
  };
  var group = function (title, lead, g) { var L = by(g); return L.length ? '<h3>' + esc(title) + '</h3>' + (lead ? '<p class="muted" style="max-width:76ch">' + lead + '</p>' : '') + L.map(card).join('') : ''; };
  var rd = D.parseD(IPS.read), when = rd ? D.fmt(rd) : IPS.read, h = '';

  h += '<p class="awmeta small"><b>' + IPS.awards.length + ' national awards</b>, as listed on ' + ext(IPS.page, 'the Society\'s awards page') + ' on ' + esc(when) + '.</p>';
  if (view === 'pg') {
    h += group('While you are a resident', 'Each of these asks for membership of the Society. Read the note on membership further down first.', 'now');
    h += group('In the first years after your course', 'Worth knowing now, because each has an age limit.', 'soon');
    var late = by('later');
    h += '<h3>Later in a career</h3><p class="muted" style="max-width:76ch">For Life Fellows and senior members. Your teachers can enter these, and nominate each other.' + (other ? ' The Faculty Edition gives each in full: <a class="pg" target="_blank" rel="noopener" href="' + esc(other) + '">IPS awards for teachers</a>.' : '') + '</p><ul class="awlate">' +
      late.map(function (a) { return '<li><b>' + esc(a.n) + '.</b> ' + esc(a.e || a.w) + '</li>'; }).join('') + '</ul>';
  } else {
    h += group('For a paper, a poster or a published article of yours', 'Papers sent for an award are judged apart from free papers. Each award has its own rule on who the authors may be.', 'work');
    h += group('By nomination', 'A Fellow proposes, and the nominee consents in writing. Nobody applies for these alone.', 'nom');
    h += group('For your residents', (other ? 'What a resident sees is in the PG Edition, to send as a link: <a class="pg" target="_blank" rel="noopener" href="' + esc(other) + '">IPS awards for residents</a>. ' : '') + 'A resident who is a member can also enter the K. C. Dube poster award above and, if no author is over 35, the Bhagwat Award.', 'res');
  }

  h += '<h3>How the awards work</h3><ul class="awhow">' +
    '<li><b>Where entries go.</b> To the Chairperson of the Awards Committee, by a date the Society\'s Council fixes each year. The awards page itself gives no date, no form and no address for entries.</li>' +
    '<li><b>The date.</b> For the conference of January 2027 in Madurai, the conference website gave 30 September 2026 as the last date for awards, though one line on the same page said 20 October. Both dates have passed. Read the call for the next conference when it opens.</li>' +
    '<li><b>An award entry is a separate submission.</b> On the website of the January 2027 conference, free papers and e-posters did not compete for awards.</li>' +
    '<li><b>Membership.</b> Nearly every award asks that the main author and half of the authors are members. The three poster awards count only Life Fellows and Life Ordinary Members. ' +
      'The Society\'s membership form for 2026 says that a person still doing the postgraduate course in psychiatry can apply to be a Life Ordinary Member. That line was read from a copy of the form whose text came through damaged, so read ' + ext('https://indianpsychiatricsociety.org/wp-content/uploads/2026/06/Unified-Membership-Form-IPS-2026.pdf', 'the form itself') + '.</li>' +
    '<li><b>Once only.</b> For the awards judged on a paper or a poster at the conference, the work must not have been published or have won a Society award. The Poona awards are the exception: they are for published papers. The orations, the Life Time Achievement Award and the Young Psychiatrists Award can each be received once.</li></ul>';

  h += '<h3>A fellowship through the Society</h3><div class="awcard"><h4>' + esc(IPS.jspn.n) + ' <span class="awk">Fellowship</span></h4><p style="margin:.3em 0 0">' + esc(IPS.jspn.t) + ' ' + ext(IPS.jspn.url, 'The Society\'s notice') + '.</p></div>' +
    '<p class="small muted" style="max-width:80ch">Not found as an open call on the day of reading: the Society\'s travel fellowship, last announced for 2022, and its call for a multicentric study, last seen for 2024. Watch ' + ext('https://indianpsychiatricsociety.org/announcements/', 'the Society\'s announcements') + '. ' +
    'The website of the January 2027 conference also lists competitions named Mind Masters, Blitz and a short film contest. Their rules were not on the pages read: look on ' + ext('https://ancips2027.com/', 'the conference website') + '.</p>';

  h += '<h3>Your zonal branch</h3><p class="muted" style="max-width:78ch">' + (view === 'pg' ? 'The zonal conferences have awards of their own, some of them for postgraduates only, and the zone\'s best paper goes on to the national conference.' : 'The zonal conferences have awards of their own, some of them for postgraduates only, and the zone\'s best paper goes on to the national conference.') +
    ' Each zone keeps its own rules. ' + ext('https://indianpsychiatricsociety.org/organization/', 'Which zone is my state in?') + '</p><div class="awzones">' +
    IPS.zones.map(function (z) {
      var L = z.a.slice(); if (view === 'pg') L.sort(function (x, y) { return y[2] - x[2]; });
      return '<details class="awzone"><summary><b>' + esc(z.n) + '</b> <span class="small muted">' + L.length + ' named' + (L.some(function (x) { return x[2]; }) ? ', ' + L.filter(function (x) { return x[2]; }).length + ' for postgraduates' : '') + '</span></summary><div><p class="small muted" style="margin-top:0">' + esc(z.how) + ' ' + ext(z.url, 'The zone\'s awards page') + '.</p><ul>' +
        L.map(function (x) { return '<li><b>' + esc(x[0]) + '</b>' + (x[2] ? ' <span class="awk">Postgraduates</span>' : '') + (x[1] ? '<br><span>' + esc(x[1]) + '</span>' : '') + '</li>'; }).join('') + '</ul></div></details>';
    }).join('') + '</div><p class="small muted" style="max-width:80ch">State branches give awards of their own, many of them for postgraduates. They were not read for this list: ask your state branch.</p>';

  box.innerHTML = h;
  /* a link such as planner.html#awards:murugappan opens with that award in view */
  var hit = function () {
    var want = (location.hash || '').split(':')[1], el = want && document.getElementById('aw-' + want.replace(/[^a-z]/g, ''));
    [].forEach.call(box.querySelectorAll('.awhit'), function (x) { x.classList.remove('awhit'); });
    if (el) setTimeout(function () { el.scrollIntoView({ block: 'center' }); el.classList.add('awhit'); }, 150);
  };
  hit(); window.addEventListener('hashchange', hit);
})();
