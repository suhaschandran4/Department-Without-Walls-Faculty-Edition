/* Department Without Walls, faculty version: the sections carried over from the PG version's Faculty room.
   Ported from teachers.js. Each section runs only on the page that holds it. */
{
  const D = window.DWW;
  const $ = (id) => document.getElementById(id);
  const today = D.iso(D.today());
  const kvs = (pairs) => pairs.map((p) => ({ kv: p }));

  const PG = (D.CFG && D.CFG.pg) || 'https://suhaschandran4.github.io/Department-without-walls/';
  /* links into the PG version open in a new tab */
  const lk = (u) => (/^https?:/.test(u) ? 'href="' + u + '" class="pg" target="_blank" rel="noopener"' : 'href="' + u + '"');
  let tgRouteRef = null;
  function blocksText(b) { return b.map((x) => x.h ? (x.h === 1 ? x.t.toUpperCase() : '\n' + x.t.toUpperCase()) : x.kv ? x.kv[0] + ': ' + x.kv[1] : (x.li !== undefined ? '- ' + x.li : x.p)).join('\n'); }
  const X = window.DWW_DATA, CL = window.DWW_CLIN;
  function printOnly(el) {
    if (D.inClaude) { D.printPage(); return; }
    document.body.classList.add('pk'); el.classList.add('pk-on');
    const done = () => { document.body.classList.remove('pk'); el.classList.remove('pk-on'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    try { window.print(); } catch (er) { done(); }
    setTimeout(done, 1500);
  }
  if ($('aRows')) {
    /* ====================== quarterly appraisal ====================== */
    const AROWS = [
      ['Scholastic aptitude and learning', [
        'Knowledge appropriate for the level of training',
        'Participation and contribution to learning activities (journal club, seminars, CME)',
        'Research and other scholarly work assigned (posters, publications)',
        'Documentation of competences acquired (logbook)',
        'Performance in work-based assessments',
        'Self-directed learning']],
      ['Care of the patient', [
        'Patient care appropriate to the level of training',
        'Working with other members of the healthcare team',
        'Communicating appropriately and with empathy with patients, families and carers',
        'Procedures appropriate to the level of training and assigned role',
        'Recording and documenting work accurately',
        'Contribution to healthcare quality improvement']],
      ['Professional attributes', [
        'Responsibility and accountability',
        'Contribution to the team\'s learning',
        'Ethical and respectful conduct at all times']]
    ];
    const ALL = []; AROWS.forEach(([g, rows]) => rows.forEach((r) => ALL.push([g, r])));
    const band = (v) => (!v ? '' : v <= 3 ? 'Less than satisfactory' : v <= 6 ? 'Satisfactory' : 'More than satisfactory');
    let AP = D.store.get('appraisals', null) || [];
    let acur = null;
    $('aRows').innerHTML = AROWS.map(([g, rows], gi) => '<h4 class="agrp">' + D.esc(g) + '</h4>' + rows.map((r, ri) => {
      const k = gi + '_' + ri;
      return '<div class="arow"><label for="ar_' + k + '">' + D.esc(r) + '</label><select id="ar_' + k + '" data-ar="' + k + '"><option value="">Not seen</option>' +
        [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => '<option>' + n + '</option>').join('') + '</select><input id="ac_' + k + '" data-ac="' + k + '" placeholder="Comment (optional)" aria-label="Comment on ' + D.esc(r) + '"></div>';
    }).join('')).join('');
    function aRead() {
      const r = { id: acur || ('a' + Date.now().toString(36)), res: $('aRes').value.trim(), year: $('aYear').value, from: $('aFrom').value, to: $('aTo').value, by: $('aBy').value.trim(), who: $('aWho').value, more: $('aMore').value, disc: $('aDisc').value, why: $('aWhy').value, act: $('aAct').value, sc: {}, cm: {} };
      document.querySelectorAll('[data-ar]').forEach((x) => { if (x.value) r.sc[x.dataset.ar] = +x.value; });
      document.querySelectorAll('[data-ac]').forEach((x) => { if (x.value.trim()) r.cm[x.dataset.ac] = x.value.trim(); });
      return r;
    }
    function aFill(r) {
      acur = r ? r.id : null; r = r || { sc: {}, cm: {} };
      $('aRes').value = r.res || ''; $('aYear').value = r.year || 'First'; $('aFrom').value = r.from || ''; $('aTo').value = r.to || today; $('aBy').value = r.by || ''; $('aWho').value = r.who || 't';
      $('aMore').value = r.more || ''; $('aDisc').value = r.disc || ''; $('aWhy').value = r.why || ''; $('aAct').value = r.act || '';
      document.querySelectorAll('[data-ar]').forEach((x) => { x.value = r.sc[x.dataset.ar] || ''; });
      document.querySelectorAll('[data-ac]').forEach((x) => { x.value = r.cm[x.dataset.ac] || ''; });
      aSum();
    }
    function aSum() {
      const r = aRead();
      const groups = AROWS.map(([g, rows], gi) => { const v = rows.map((_, ri) => r.sc[gi + '_' + ri]).filter(Boolean); return [g, v]; });
      const all = Object.values(r.sc);
      const lows = []; AROWS.forEach(([, rows], gi) => rows.forEach((row, ri) => { const v = r.sc[gi + '_' + ri]; if (v && v <= 3) lows.push(row); }));
      /* 0.34: the summary says first how much was observed. An area is described as a whole only when every one of its rows has a score; an average is given as a number,
         with its lowest and highest row, and is not turned into a word, because the form's bands are for whole scores. */
      const nRows = AROWS.reduce((a, g) => a + g[1].length, 0), few = all.length < nRows;
      const dates = (r.from && r.to && r.from > r.to) ? '<p class="note warn"><b>The period ends before it starts.</b> ' + D.esc(D.fmt(D.parseD(r.from))) + ' to ' + D.esc(D.fmt(D.parseD(r.to))) + '. Correct the dates: until then this appraisal is not saved and no file is made.</p>' : '';
      $('aSum').innerHTML = '<h3 style="margin-top:0">Summary</h3>' + dates + (all.length ? '<p><b>' + (few ? 'Limited coverage: ' : 'Coverage: ') + all.length + ' of ' + nRows + ' rows observed.</b>' + (few ? ' What follows describes those rows only. The rest have not been observed: that is a gap in assessment, not a finding about the resident.' : '') + '</p><dl class="kv">' + groups.map(([g, v]) => { const n = AROWS.find((x) => x[0] === g)[1].length; return '<dt>' + D.esc(g) + '</dt><dd>' + (!v.length ? 'Not observed' : (v.length < n ? v.length + ' of ' + n + ' rows observed (' + (v.length === 1 ? 'score ' : 'scores ') + v.join(', ') + '). Too few to describe this area as a whole: arrange another observation.' : 'Average ' + (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) + ' of 9 across all ' + n + ' rows (lowest ' + Math.min.apply(null, v) + ', highest ' + Math.max.apply(null, v) + ')')) + '</dd>'; }).join('') + '</dl>' +
        (lows.length ? '<p><b>Below satisfactory:</b> ' + D.esc(lows.join('; ')) + '. Agree an action for each, with a date.</p>' : '<p class="muted">' + (few ? all.length + ' of ' + nRows + ' rows recorded. No overall judgement.' : 'No row below satisfactory.') + '</p>') : '<p class="muted">Score the rows and the summary appears here. The averages are a guide for the conversation, not a grade.</p>');
    }
    ($('aRows').closest('section') || document).addEventListener('change', (e) => { if (e.target.dataset.ar !== undefined) aSum(); });
    function aList() {
      $('aList').innerHTML = AP.length ? AP.slice().reverse().map((r) => '<li><button type="button" class="small" data-aopen="' + D.esc(r.id) + '">' + D.esc((r.res || 'Unnamed') + ', ' + r.year + ' year' + (r.to ? ', to ' + D.fmt(D.parseD(r.to)) : '')) + '</button><button type="button" class="small" data-adel="' + D.esc(r.id) + '" aria-label="Delete">Delete</button></li>').join('') : '<li class="muted">None saved yet.</li>';
    }
    $('aList').addEventListener('click', async (e) => {
      const o = e.target.closest('[data-aopen]'); if (o) { aFill(AP.find((r) => r.id === o.dataset.aopen)); $('aRes').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      const d = e.target.closest('[data-adel]'); if (d && await D.confirmBox('Delete this appraisal?', 'It will be removed from this device.', 'Delete')) { const was50 = AP; AP = AP.filter((r) => r.id !== d.dataset.adel); if (!D.kept50('appraisals', AP, { near: $('aSave'), change: true })) { AP = was50; return; } if (acur === d.dataset.adel) aFill(null); aList(); }
    });
    $('aSave').addEventListener('click', () => {
      const r = aRead(); if (!r.res) { D.toast('Add the resident\'s name or roll number'); $('aRes').focus(); return; }
      if (aBadDates(r)) return;
      const was50 = AP; AP = AP.filter((x) => x.id !== r.id).concat([r]);
      if (!D.kept50('appraisals', AP, { near: $('aSave'), retry: () => $('aSave').click(), text: () => blocksText(aBlocks(r)) })) { AP = was50; return; }   /* 0.50: not listed as saved unless it was kept */
      acur = r.id; aList(); D.toast(D.saved50());
    });
    $('aNew').addEventListener('click', () => aFill(null));
    function aBadDates(r) { if (!(r.from && r.to && r.from > r.to)) return false; D.toast('The period ends before it starts. Correct the dates first.'); aSum(); $('aFrom').focus(); return true; }
    ['aFrom', 'aTo'].forEach((id) => $(id).addEventListener('change', aSum));
    function aBlocks(r) {
      const b = [{ h: 1, t: 'Postgraduate appraisal, MD Psychiatry' + (r.who === 's' ? ' (self-appraisal)' : '') }, ...kvs([['Resident', r.res || ''], ['Year of residency', r.year], ['Period', (r.from ? D.fmt(D.parseD(r.from)) : '') + ' to ' + (r.to ? D.fmt(D.parseD(r.to)) : '')], ['Assessor', r.by || '']]),
        { p: 'Scores 1 to 9: 1 to 3 less than satisfactory, 4 to 6 satisfactory, 7 to 9 more than satisfactory.' }];
      const seenN = Object.keys(r.sc).length, allN = AROWS.reduce((a, g) => a + g[1].length, 0);
      b.push({ p: 'Coverage: ' + seenN + ' of ' + allN + ' rows observed.' + (seenN < allN ? ' A row marked not seen has not been observed in this period. It is a gap in assessment, not a finding about the resident.' : '') });
      AROWS.forEach(([g, rows], gi) => { b.push({ h: 2, t: g }); rows.forEach((row, ri) => { const k = gi + '_' + ri, v = r.sc[k]; b.push({ li: row + ': ' + (v ? v + ' (' + band(v).toLowerCase() + ')' : 'not seen') + (r.cm[k] ? '. ' + r.cm[k] : '') }); }); });
      if (r.more) b.push({ h: 2, t: 'Additional comments' }, { p: r.more });
      b.push({ h: 2, t: 'Disposition' }, ...kvs([['Discussed with the resident', r.disc || 'Not yet'], ['If not, why', r.why || '']]));
      if (r.act) b.push({ h: 2, t: 'Agreed actions' }, { p: r.act });
      b.push({ p: 'Signature of resident: ____________________    Signature of assessor: ____________________    Date: ____________' });
      return b;
    }
    $('aWord').addEventListener('click', () => { const r = aRead(); if (aBadDates(r)) return; D.saveFile('Appraisal ' + (r.res || 'resident').replace(/[^\w\s]/g, '').replace(/_+/g, ' ').trim() + '.docx', D.docx(aBlocks(r))); });
    $('aCopy').addEventListener('click', () => { const r = aRead(); if (aBadDates(r)) return; D.copy(blocksText(aBlocks(r))); });

    aFill(null); aList();
  }
  if ($('supStages')) {
    /* ====================== thesis supervision ====================== */
    const SUP = [
      ['The question comes from a real clinical need in your department', 'It passes FINER: feasible, interesting, novel, ethical and relevant', 'Your department sees enough eligible patients', 'You can supervise it, or a co-guide can', 'It does not repeat a recent thesis from the department'],
      ['Sample size worked out with assumptions from published studies', 'Recruitment rate checked against registers, not hope', 'Follow-up realistic for the resident and the patients', 'Tools available, licensed where needed, and usable in local languages'],
      ['One clear primary objective and outcome', 'A design that matches the question', 'An analysis plan written before data collection', 'Consent and assent forms in the languages patients speak', 'Section 99 of the Mental Healthcare Act considered if capacity may be impaired'],
      ['Submitted before the university deadline', 'Every committee comment answered in writing', 'Changes tracked in the protocol'],
      ['Approval letter in hand before the first participant', 'CTRI registration if it is a clinical trial', 'Any later change approved before it is made'],
      ['Forms tried on a few participants and timed', 'Data sheet and coding agreed', 'No change to the protocol without approval'],
      ['Recruitment checked against the plan every month', 'Data entered every week, with source documents kept safely', 'Deviations and dropouts recorded with reasons'],
      ['Data cleaned and frozen before analysis', 'Analysis follows the plan; extra analyses labelled exploratory', 'A statistician consulted where needed', 'Tables before text'],
      ['The university format followed', 'The right reporting guideline used, such as STROBE, CONSORT or STARD', 'A plagiarism check run', 'References in one style', 'The whole draft read by the guide, with time left for changes'],
      ['Submitted at least six months before the exam', 'Certificates signed', 'Copies made as the university requires'],
      ['Authorship agreed early, by the ICMJE criteria', 'A legitimate journal chosen', 'The reporting guideline checklist attached', 'Submitted soon after the exam, while the data are fresh']
    ];
    $('supStages').innerHTML = D.THESIS_STAGES.map((s, i) => '<div class="stage"><h4>' + (i + 1) + '. ' + D.esc(s) + '</h4><ul>' + (SUP[i] || []).map((x) => '<li>' + D.esc(x) + '</li>').join('') + '</ul></div>').join('');
    let MR = D.store.get('supRecords', null) || [];
    /* version 0.2 keeps thesis meeting records in the thesis meeting form (Research Guides' Desk). Records from 0.1 move there once. */
    if (!$('mList')) {
      if (MR.length && !(D.store.get('f.thesismeet', null) || []).length) {
        D.store.set('f.thesismeet', MR.map((r) => ({ id: r.id, Res: r.res || '', Date: r.d || '', Stage: D.THESIS_STAGES[r.st] || '', Dec: [r.done ? 'Progress: ' + r.done : '', r.prob ? 'Problems: ' + r.prob : ''].filter(Boolean).join('\n'), Who: r.agree || '', Exp: [], Next: r.nx || '' })));
      }
    } else {
    $('mStage').innerHTML = D.THESIS_STAGES.map((s, i) => '<option value="' + i + '">' + (i + 1) + '. ' + D.esc(s) + '</option>').join('');
    $('mDate').value = today;
    function mRead() { return { id: 'm' + Date.now().toString(36), res: $('mRes').value.trim(), d: $('mDate').value, st: +$('mStage').value, nx: $('mNext').value, done: $('mDone').value, prob: $('mProb').value, agree: $('mAgree').value }; }
    function mBlocks(r) {
      return [{ h: 1, t: 'Thesis supervision meeting' }, ...kvs([['Resident', r.res || ''], ['Date', r.d ? D.fmt(D.parseD(r.d)) : ''], ['Stage', D.THESIS_STAGES[r.st] || ''], ['Next meeting', r.nx ? D.fmt(D.parseD(r.nx)) : '']]),
        { h: 2, t: 'Progress since the last meeting' }, { p: r.done || '' }, { h: 2, t: 'Problems' }, { p: r.prob || '' }, { h: 2, t: 'Agreed next steps' }, { p: r.agree || '' }];
    }
    function mList() { $('mList').innerHTML = MR.length ? MR.slice(-20).reverse().map((r) => '<li><button type="button" class="small" data-mopen="' + r.id + '">' + D.esc((r.res || 'Unnamed') + ', ' + (r.d ? D.fmt(D.parseD(r.d)) : '') + ', ' + (D.THESIS_STAGES[r.st] || '')) + '</button><button type="button" class="small" data-mdel="' + r.id + '">Delete</button></li>').join('') : '<li class="muted">None saved yet.</li>'; }
    $('mSave').addEventListener('click', () => { const r = mRead(); if (!r.res) { D.toast('Add the resident\'s name'); $('mRes').focus(); return; } MR.push(r); D.store.set('supRecords', MR); mList(); D.toast('Saved on this device'); });
    $('mCopy').addEventListener('click', () => D.copy(blocksText(mBlocks(mRead()))));
    $('mWord').addEventListener('click', () => { const r = mRead(); D.saveFile('Supervision record ' + (r.res || 'resident').replace(/[^\w\s]/g, '').trim() + '.docx', D.docx(mBlocks(r))); });
    $('mList').addEventListener('click', async (e) => {
      const o = e.target.closest('[data-mopen]'); if (o) { const r = MR.find((x) => x.id === o.dataset.mopen); if (r) { $('mRes').value = r.res; $('mDate').value = r.d; $('mStage').value = r.st; $('mNext').value = r.nx; $('mDone').value = r.done; $('mProb').value = r.prob; $('mAgree').value = r.agree; } return; }
      const d = e.target.closest('[data-mdel]'); if (d && await D.confirmBox('Delete this record?', 'It will be removed from this device.', 'Delete')) { MR = MR.filter((x) => x.id !== d.dataset.mdel); D.store.set('supRecords', MR); mList(); }
    });

    mList();
    }
  }
  if ($('oRows')) {
    /* ====================== feedback ====================== */
    const OD = ['History taking and interviewing', 'Mental state examination', 'Risk assessment', 'Clinical judgement', 'Communication with the patient and family', 'Organisation and efficiency', 'Professionalism', 'Overall'];
    $('oRows').innerHTML = '<p class="small muted">Score 1 to 9 for what you saw, or leave as not observed.</p>' + OD.map((d, i) => '<div class="arow" style="grid-template-columns:minmax(0,1fr) 120px"><label for="or_' + i + '">' + D.esc(d) + '</label><select id="or_' + i + '" data-or="' + i + '"><option value="">Not observed</option>' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => '<option>' + n + '</option>').join('') + '</select></div>').join('');
    $('oDate').value = today;
    function oBlocks() {
      const sc = OD.map((d, i) => [d, $('or_' + i).value]);
      return [{ h: 1, t: 'Observed encounter' }, ...kvs([['Resident', $('oRes').value], ['Date', $('oDate').value ? D.fmt(D.parseD($('oDate').value)) : ''], ['Setting', $('oSet').value], ['Observed', $('oTask').value], ['Complexity', $('oCx').value]]),
        { h: 2, t: 'Scores (1 to 9)' }].concat(sc.map(([d, v]) => ({ li: d + ': ' + (v || 'not observed') })), [{ h: 2, t: 'What went well' }, { p: $('oGood').value }, { h: 2, t: 'One change' }, { p: $('oChange').value }, { h: 2, t: 'Agreed action' }, { p: $('oAct').value }]);
    }
    $('oCopy').addEventListener('click', () => D.copy(blocksText(oBlocks())));
    $('oWord').addEventListener('click', () => D.saveFile('Observed encounter ' + ($('oRes').value || 'resident').replace(/[^\w\s]/g, '').trim() + '.docx', D.docx(oBlocks())));
    $('rfCopy').addEventListener('click', () => D.copy(['Feedback on our PG training (anonymous)', 'Rate each from 1 (poor) to 5 (excellent), and add a comment if you wish.', '',
      '1. Academic sessions happened as planned.', '2. Sessions were useful for my clinical work and the exam.', '3. I received feedback on my case presentations.', '4. I could get help with my thesis when I needed it.', '5. I had access to psychotherapy supervision.', '6. My workload left time to learn.', '7. I felt able to raise problems without fear.', '', '8. One thing we should keep:', '9. One thing we should change:'].join('\n')));

  }
  if ($('dcQs')) {
    /* ====================== department self-check ====================== */
    const DC = [
      ['A seminar list for each semester, with a teacher moderating', 'Set the Department cycle in Seminar in a Box. It lists every session with a kit.', PG + 'academics.html'],
      ['Case conferences by rotation, every week', 'Use the case conference guides and the IPS and IToP history format.', PG + 'academics.html#library'],
      ['A journal club at least once a month', 'The calendar puts a journal club in week four, with an appraisal checklist.', PG + 'academics.html#formats'],
      ['A research forum every month', 'Run it with the Thesis Clinic form.', PG + 'thesis.html#clinic'],
      ['A weekly psychotherapy tutorial', 'Use the tutorial plan in Seminar in a Box.', PG + 'academics.html#formats'],
      ['A joint conference with another department each semester', 'Use the joint conference plan.', PG + 'academics.html#formats'],
      ['Every resident has a faculty mentor within 8 to 12 weeks of joining', 'Ask teachers to volunteer. The consensus allows faculty from outside, or retired senior faculty, with ten years of experience.', 'mentoring.html#start'],
      ['No more than 6 to 8 residents to a psychotherapy supervisor', 'Arrange supervision from another institution if you need to.', PG + 'cases.html#therapy'],
      ['A quarterly appraisal, discussed with each resident', 'Use the appraisal form in the Assessment Lab.', 'assessment.html#review'],
      ['The e-logbook checked every month', 'PGMER-2023 asks for a weekly e-logbook that the guide authenticates every month.', ''],
      ['A mock examination before the final', 'Use the mock exam rubric, about four months before the exam.', PG + 'cases.html#mock'],
      ['Each resident attends at least two CME programmes', 'The NMC curriculum asks for at least two in three years.', '']
    ];
    let DS = D.store.get('deptCheck', null) || {};
    function dcRender() {
      $('dcQs').innerHTML = '<h3 style="margin-top:0">Does your department provide this?</h3>' + DC.map(([q], i) => '<div class="dq"><div>' + D.esc(q) + '</div><div class="opts" role="group" aria-label="' + D.esc(q) + '">' +
        [['y', 'Yes'], ['p', 'Partly'], ['n', 'No']].map(([v, l]) => '<button type="button" class="small" data-dc="' + i + '" data-v="' + v + '" aria-pressed="' + (DS[i] === v) + '">' + l + '</button>').join('') + '</div></div>').join('');
      const n = DC.filter((_, i) => DS[i]).length;
      if (!n) { $('dcOut').innerHTML = '<div class="panel"><h3 style="margin-top:0">Your result</h3><p class="muted">Answer the questions and the fixes for each gap appear here.</p></div>'; return; }
      const yes = DC.filter((_, i) => DS[i] === 'y').length; const part43 = DC.filter((_, i) => DS[i] === 'p').length, no43 = DC.filter((_, i) => DS[i] === 'n').length;   /* 0.43: unknown is not absent */
      const gaps = DC.map((d, i) => [d, i]).filter(([, i]) => DS[i] === 'n').concat(DC.map((d, i) => [d, i]).filter(([, i]) => DS[i] === 'p'));
      $('dcOut').innerHTML = '<div class="panel"><h3 style="margin-top:0">Your result</h3><p style="font-size:20px;margin:0"><b>' + n + ' of ' + DC.length + ' answered.</b> ' + yes + ' in place' + (part43 ? ', ' + part43 + ' partly' : '') + (no43 ? ', ' + no43 + ' not in place' : '') + '.' + (n < DC.length ? ' ' + (DC.length - n) + ' still unknown.' : '') + '</p>' + (n < DC.length ? '<p class="small muted" style="margin:6px 0 10px">Unknown is not the same as absent, and one person\'s answers are not an inspection.</p>' : '<div class="meter" style="margin:10px 0"><i style="width:' + Math.round(yes / DC.length * 100) + '%"></i></div>') + '<button type="button" class="small primary" id="dcCopy">Copy for a department meeting</button></div>' +
        gaps.map(([[q, fix, link], i]) => '<div class="gcard ' + (DS[i] === 'p' ? 'p' : '') + '"><h4>' + D.esc(q) + (DS[i] === 'p' ? ' <span class="badge sug">Partly</span>' : '') + '</h4><p>' + D.esc(fix) + (link ? ' <a ' + lk(link) + '>Open</a>' : '') + '</p></div>').join('');
      $('dcCopy').addEventListener('click', () => D.copy(['Department self-check (Department Without Walls)', n + ' of ' + DC.length + ' answered: ' + yes + ' in place, ' + part43 + ' partly, ' + no43 + ' not in place, ' + (DC.length - n) + ' still unknown.', 'One person\'s answers on one day. Not an inspection finding, and not to be quoted as one.', ''].concat(DC.map(([q], i) => '- ' + q + ': ' + ({ y: 'yes', p: 'partly', n: 'no' }[DS[i]] || 'not answered'))).join('\n')));
    }
    $('dcQs').addEventListener('click', (e) => { const b = e.target.closest('[data-dc]'); if (!b) return; const i = b.dataset.dc, v = b.dataset.v; if (DS[i] === v) delete DS[i]; else DS[i] = v; D.store.set('deptCheck', DS); dcRender(); const nb = document.querySelector('[data-dc="' + i + '"][data-v="' + v + '"]'); if (nb) nb.focus(); });


    dcRender();
  }
  if ($('menCopy')) {
    $('menCopy').addEventListener('click', () => D.copy(['Mentor meeting note', 'Date:', 'Resident (initials):   Year:', '', '1. What has gone well:', '2. Thesis, logbook and certificates:', '3. Worries, at work or outside:', '4. One thing to be better at by next quarter:', '5. Before we next meet, the resident will:', '   and the mentor will:', '', 'Next meeting:'].join('\n')));
  }
  if ($('tgKind')) {
    /* ====================== teach a session: facilitator guides ====================== */
    const KIND = { s: ['seminars', 'Seminar'], c: ['cases', 'Case conference'], j: ['journals', 'Journal club'], k: ['skills', 'Skills hour'] };
    function kitOf(id) { const k = KIND[id[0]]; return k && X ? X[k[0]].find((z) => z.id === id) : null; }
    function cardsFor(id) {
      /* with withhold on in config.js, unreviewed key points stay out of the guide, its Word file and its copied text */
      return CL && D.learn && !(D.held && D.held()) ? D.learn.forKit(id).cards.slice(0, 6) : [];
    }
    /* a guide is a list of blocks: {h}, {p}, {li}, {run: [[time, what]]}, {key: [[q, a]]} */
    function guide(id) {
      const x = kitOf(id); if (!x) return null; const t = id[0]; const B = [];
      const cards = cardsFor(id);
      const sens = t === 's' && /abuse|neglect|suicid|self-harm|trauma|bereave/i.test(x.t);   /* 0.35 */
      B.push({ h: 1, t: KIND[t][1] + ': ' + x.t });
      if (t === 's') {
        B.push({ p: 'Month ' + x.m + ' of the calendar. ' + X.papers[x.p] + '.' });
        B.push({ h: 2, t: 'By the end, each resident can' }); x.o.forEach((o) => B.push({ li: o }));
        B.push({ h: 2, t: 'In the week before' });
        ['Name the presenter, chair, timekeeper and scribe, and send them the kit.', 'Ask the presenter to read: ' + x.r + '.', (sens ? 'Write or choose a fictional scenario to open the hour. For this subject do not ask a resident to bring a patient, and never ask anyone about their own life.' : 'Ask one resident to bring a patient seen this month who fits the topic, with no identifiers. That patient opens the hour.'), 'See the slides two days before. No more than twenty, and at least one with Indian data, law or guidelines.'].forEach((l) => B.push({ li: l }));
        B.push({ h: 2, t: 'The hour' });
        B.push({ run: [
          ['0 to 5', (sens ? 'The fictional scenario, in one minute. Give everyone a minute to think on paper. Then ask the room: "' + x.q[0] + '" Take answers from volunteers; anyone may pass.' : 'The opening patient, in one minute. Before any slide, ask the room: "' + x.q[0] + '" Take two answers. Hold back your own view for now.') + ' One exception: an answer that would be unsafe if acted on is corrected at once, with the reason.'],
          ['5 to 30', 'The presentation. Stop the presenter twice, once after each of the first two objectives. Each time, ' + (sens ? 'put this to the room and take a volunteer' : 'ask someone other than the presenter') + ': "' + x.v[0] + '"' + (x.v[1] ? ' and later "' + x.v[1] + '"' : '') + '.'],
          ['30 to 45', 'Discussion. ' + x.q.slice(1).map((q) => '"' + q + '"').join(' Then: ') + (sens ? ' Take volunteers and let anyone pass: on this subject no one is called on by name. Say which questions are matters of judgement, where views may differ, and which have a first step that is not optional.' : ' Give a minute of quiet thinking, then two minutes in pairs, then ask who would like to say what their pair thought. Ask "what would change your mind?" before you give your own view.') + ' Return to the opening question: has anyone changed their answer?'],
          ['45 to 55', sens ? 'Written round, in place of the viva round. Each resident writes an answer to one of the questions below in a minute, for themselves. Then take volunteers to read theirs. Anyone may pass, and no one is called on by name.' : 'Viva round. One question each, answered aloud in under a minute. Use the questions below.'],
          ['55 to 60', 'Feedback to the presenter: two strengths and one change. Then each resident writes one line: what will I do differently on the ward?']
        ] });
        if (sens) {   /* 0.35: the same first step in both editions, and no one put on the spot */
          const nowK = /abuse|neglect/i.test(x.t) ? 'abuse' : (/suicid|self-harm/i.test(x.t) ? 'suic' : ''), nowT = nowK && CL && CL.NOW ? CL.NOW[nowK] : '';
          B.push({ h: 2, t: 'Because this subject can be close to home' });
          ['Say at the start that anyone may step out without giving a reason, and that no one will be asked about their own life or family.',
            'Teach the first step as a minimum, not as an opinion.' + (nowT ? ' The resident pages say this, and the hour should say the same: "' + nowT + '"' : ' Agree its wording with a teacher before the hour, and say it in the same words to every batch.'),
            'Keep interpretation and urgent action apart. What a finding means can be discussed. What is done today to keep someone safe is not put to a vote.',
            'Questions the group cannot settle go to a named teacher in writing, and are answered within the week.',
            'Afterwards, tell residents whom they can speak to in private.'].forEach((l) => B.push({ li: l }));
        }
        (function () {   /* 0.33: a ten-minute insert that draws on a seminar which a course of 24 months does not reach */
          var I = (X.inserts || {})[id]; if (!I || (D.CFG && D.CFG.withhold)) return; var z = kitOf(I[0]); if (!z) return;
          B.push({ h: 2, t: 'A ten-minute insert' });
          B.push({ p: 'Draws on a later seminar, "' + z.t + '", which a course of 24 months does not reach. Give it eight to ten minutes of the recap.' });
          B.push({ p: I[1] }); B.push({ p: 'Listen for: ' + I[2] }); B.push({ p: X.insertNote });
        })();
        B.push({ h: 2, t: 'Check that it worked' });
        /* 0.49: for four broad seminars the objectives cannot be heard in a minute, so the closing check is the small task written for that seminar */
        const small49 = {"s48": "Perinatal psychiatry: keep the timeline", "s52": "Old-age psychiatry: bring the sources into the room", "s73": "Forensic psychiatry: defend one sentence", "s93": "Recent advances in child and adolescent psychiatry: test one claim"}[id];
        if (small49) { B.push({ p: 'Close with one small task, a minute each: "' + small49 + '". The page has the task, a weak answer, two fuller ones and what to listen for: Teaching Studio, Methods, "Four broad seminars, four small tasks". New. Not yet checked by a teacher or by a specialist in this field.' }); B.push({ p: 'The objectives of the hour are wider than a minute can show. They stay as the aim, not as the check:' }); x.o.forEach((o) => B.push({ li: o })); }
        else { B.push({ p: sens ? 'Ask for three volunteers, or collect written answers with no names on them. On this subject no one is picked at random. Can the group do each of these, without notes?' : 'Pick three residents at random. Each does one of these in a minute, without notes:' }); x.o.forEach((o) => B.push({ li: o })); }
        B.push({ h: 2, t: 'Set for next week' });
        B.push({ p: (sens ? 'Each resident writes this answer by hand in 25 minutes and marks their own with the six-line rubric in the Past Paper Atlas. On this subject, swapping scripts is by choice: "' : 'Each resident writes this answer by hand in 25 minutes, then swaps and marks it with the six-line rubric in the Past Paper Atlas: "') + x.e + '"' });
      } else if (t === 'c') {
        B.push({ p: 'A case conference lives or dies by its discussion. Your job is to keep the presenter short and the room thinking.' });
        B.push({ h: 2, t: 'In the week before' });
        ['Choose the patient with the presenter. Ask for the question they want answered.', 'The presenter brings a case record with no identifiers, with the mental status examination, a diagnostic summary, a formulation and a plan. Also: ' + x.b + '.', 'Ask the presenter to write down their diagnosis and plan and hand it to you, sealed, before the meeting.', 'Name a scribe and a timekeeper.'].forEach((l) => B.push({ li: l }));
        B.push({ h: 2, t: 'The hour' });
        B.push({ run: [
          ['0 to 15', 'Presentation: history, mental status examination, diagnostic summary and formulation. Stop it at fifteen minutes, wherever it is.'],
          ['15 to 25', 'Clarifying questions only. Turn away opinions until the next stage.'],
          ['25 to 50', 'Discussion. Before anyone speaks, each resident writes a working diagnosis and one thing that would change it. Then: ' + x.d.map((q) => '"' + q + '"').join(' ')],
          ['50 to 55', 'The scribe reads back the take-home points. Open the presenter\'s sealed diagnosis and compare.'],
          ['55 to 60', 'Feedback to the presenter: two strengths and one change.']
        ] });
        B.push({ h: 2, t: 'The hard part of this case' }); B.push({ p: x.f + '.' });
        B.push({ h: 2, t: 'What examiners look for' }); B.push({ p: x.x });
        B.push({ h: 2, t: 'Check that it worked' }); B.push({ p: 'Ask two residents to give the formulation in ten sentences, and one to name the thinking error the group nearly made.' });
      } else if (t === 'j') {
        B.push({ p: 'Month ' + x.m + '. ' + x.f });
        B.push({ h: 2, t: 'In the week before' });
        ['Send the paper to everyone five days ahead. Everyone reads the methods; the presenter reads it all.', x.n, 'Ask the presenter for ten slides at most, with no slide that only repeats the abstract.'].forEach((l) => B.push({ li: l }));
        B.push({ h: 2, t: 'The hour' });
        B.push({ run: [
          ['0 to 5', 'Why this paper, and for which patient of ours? Ask the presenter to name one.'],
          ['5 to 20', 'Question, design, methods and results. Stop the presenter from reading the abstract aloud.'],
          ['20 to 45', 'Appraisal with the ten-point checklist in the kit. Give each resident one point to lead. Then: ' + x.q.map((q) => '"' + q + '"').join(' ')],
          ['45 to 55', 'Ask each resident in turn: would this change what you do on Monday? Why, or why not?'],
          ['55 to 60', 'One sentence for the logbook, agreed by the group. Feedback to the presenter.']
        ] });
        B.push({ h: 2, t: 'Check that it worked' }); B.push({ p: 'A resident who did not present can state the question, the design and the main result with its confidence interval, and name one source of bias.' });
      } else {
        const KP = (X.kplan || {})[id] || {}; B.push({ p: 'Month ' + x.m + '. ' + x.w });
        B.push({ h: 2, t: 'In the week before' });
        [KP.before || 'Decide who demonstrates. A senior resident who does this well is often better than a lecture.', x.r ? 'Read: ' + x.r + '.' : 'Bring whatever the practice needs: a scale, a timer, a blank form.', KP.room || 'Arrange the room for pairs or threes.'].forEach((l) => B.push({ li: l }));
        B.push({ h: 2, t: 'The hour' });
        B.push({ run: [
          ['0 to 10', KP.demo || 'Demonstrate once, at normal speed, with a running commentary.'],
          ['10 to 40', (KP.prac || 'Practice in pairs or threes: ') + x.d.join('; ') + '.' + (KP.priv ? '' : ' Watch two groups closely; do not try to watch all of them.')],
          ['40 to 55', KP.priv ? 'Take questions about where help is and how to reach it. Nobody is asked what they wrote.' : 'Debrief. Ask what was harder than it looked, before you say what you saw.'],
          ['55 to 60', KP.priv ? 'Each person decides one thing for themselves. Nobody is asked to say it.' : 'Each person names one thing they will do differently this week.']
        ] });
        B.push({ h: 2, t: 'Check that it worked' }); B.push({ p: KP.check || X.kDefault || 'Agree with a second teacher how this skill will be checked. Use an invented case, not a patient.' }); if (KP.check && X.kNote) B.push({ p: X.kNote });
      }
      const norm = (q) => String(q).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
      const own = t === 's' ? x.v.concat(x.q).map(norm) : [];
      const mine = t === 's' ? cards.filter((v) => own.indexOf(norm(v[1])) >= 0) : cards, extra = cards.filter((v) => mine.indexOf(v) < 0);
      const open = t === 's' ? x.v.filter((q) => !cards.some((v) => norm(v[1]) === norm(q))) : [];
      const checked = !!((D.CFG && D.CFG.credits && D.CFG.credits.cards) || {}).r;
      const grave = /abuse|neglect|suicid|self-harm|withdrawal|delirium|emergenc|catatoni|malignant|lithium|clozapine|violence|aggress|restraint|capacity|consent|\blaw\b|\bact\b|forensic/i.test(x.t || '');
      B.push({ h: 2, t: 'Questions with key points' });
      if (cards.length) B.push({ p: 'Review state of these key points: ' + (checked ? 'checked by a teacher' : 'not yet checked by a teacher') + '. They are clinical content' + (grave ? ' on a subject that bears on safety or the law' : '') + ', and are judged apart from the plan of the hour, which is the same template for every seminar and has its own stamp at the foot of this page.' + (checked ? '' : ' Check them against a standard textbook before the session.') });
      if (mine.length) B.push({ key: mine.map((v) => [v[1], v[2]]) });
      if (t === 's' && open.length) B.push({ p: (cards.length ? 'More questions from the kit, for which you supply the key points: ' : 'This kit has no key points yet. Questions from the kit, for which you supply the answers: ') + open.join(' ') + (sens ? ' For this subject, agree the minimum answer with a teacher before the hour. Do not run the viva round on them from memory. If no teacher can be reached in time, make it a reading hour: read the kit\'s source together, write down the questions nobody could answer, and take them to a teacher afterwards.' : '') });
      else if (t !== 's' && !cards.length) B.push({ p: 'This kit has no key points yet. If you write them, send them through the Contribute tab and your name goes on the kit.' });
      if (extra.length) { B.push({ h: 2, t: 'Further practice: related questions' }); B.push({ p: 'From neighbouring topics. Use them if there is time.' }); B.push({ key: extra.map((v) => [v[1], v[2]]) }); }
      B.push({ h: 2, t: 'If no teacher is free' });
      B.push({ p: 'A senior resident chairs with this page. The scribe sends a teacher the two questions the group could not settle, and they are answered in writing, or kept for the Open Clinic if IToP starts one (proposed: not running).' });
      return B;
    }
    function guideHTML(B, id) {
      let h = '', open = false; const close = () => { if (open) { h += '</ul>'; open = false; } };
      B.forEach((b) => {
        if (b.li !== undefined) { if (!open) { h += '<ul>'; open = true; } h += '<li>' + D.esc(b.li) + '</li>'; return; }
        close();
        if (b.h === 1) h += '<h2 style="margin-top:0">' + D.esc(b.t) + '</h2>';
        else if (b.h) h += '<h4>' + D.esc(b.t) + '</h4>';
        else if (b.p !== undefined) h += '<p>' + D.esc(b.p) + '</p>';
        else if (b.run) h += '<table><tbody>' + b.run.map(([a, w]) => '<tr><td class="num" style="width:6.2em;white-space:nowrap">' + D.esc(a) + ' min</td><td>' + D.esc(w) + '</td></tr>').join('') + '</tbody></table>';
        else if (b.key) h += b.key.map(([q, a]) => '<details class="vq"><summary>' + D.esc(q) + '</summary>' + D.kp(a) + '</details>').join('');
      });
      close();
      return '<div class="panel kit" id="tgSheet">' + h + '<div class="row noprint" style="margin-top:16px"><button type="button" class="small primary" id="tgCopy">Copy</button><button type="button" class="small" id="tgWord">Download Word file</button><button type="button" class="small" id="tgPrint">Print</button><a class="btn small pg" target="_blank" rel="noopener" href="' + PG + 'academics.html#' + id + '">Open the kit</a><a class="btn small" href="exchange.html#contribute">Add your key points</a></div>' + D.stamp(id, 'Facilitator guide, the plan of the hour: ' + ((kitOf(id) || {}).t || id)) + '</div>';
    }
    const guideDocx = (B) => { const o = []; B.forEach((b) => { if (b.run) b.run.forEach(([a, w]) => o.push({ kv: [a + ' min', w] })); else if (b.key) b.key.forEach(([q, a]) => { o.push({ p: q }); o.push({ li: a }); }); else o.push(b); }); o.push({ p: 'Facilitator guide from Department Without Walls (Department of Psychiatry, St. John\'s Medical College, and IToP). Your department\'s practice comes first.' }); return o; };
    const guideText = (B) => { const L = []; B.forEach((b) => { if (b.h) L.push('', b.h === 1 ? b.t.toUpperCase() : b.t.toUpperCase()); else if (b.li !== undefined) L.push('- ' + b.li); else if (b.p !== undefined) L.push(b.p); else if (b.run) b.run.forEach(([a, w]) => L.push(a + ' min: ' + w)); else if (b.key) b.key.forEach(([q, a]) => L.push('Q. ' + q, '   ' + a)); }); return L.join('\n').trim(); };
    let tgId = '';
    function tgKits() {
      const t = $('tgKind').value, list = X ? X[KIND[t][0]] : [];
      $('tgKit').innerHTML = list.map((z) => '<option value="' + z.id + '">' + (z.m ? 'Month ' + z.m + ': ' : '') + D.esc(z.t.length > 90 ? z.t.slice(0, 90) + '...' : z.t) + '</option>').join('');
    }
    function tgShow(id) { const B = guide(id); if (!B) { $('tgOut').innerHTML = ''; return; } tgId = id; $('tgOut').innerHTML = guideHTML(B, id); }
    function tgRoute() {
      if (!/^#teach\b/.test(location.hash)) return; const a = D.hashArg();
      if (a && kitOf(a)) { $('tgKind').value = a[0]; tgKits(); $('tgKit').value = a; tgShow(a); }
      else if (!tgId) tgShow($('tgKit').value);
    }
    tgRouteRef = tgRoute;
    if (X) {
      tgKits();
      const tgAddr = () => { try { history.replaceState(null, '', '#teach:' + $('tgKit').value); } catch (er) {} };   /* 0.35: a reload, a saved place or a copied link opens the guide that was on the screen */
      $('tgKind').addEventListener('change', () => { tgKits(); tgShow($('tgKit').value); tgAddr(); });
      $('tgKit').addEventListener('change', () => { tgShow($('tgKit').value); tgAddr(); });
      $('tgOut').addEventListener('click', (e) => {
        const B = guide(tgId); if (!B) return; const name = 'Facilitator guide ' + (kitOf(tgId).t || '').replace(/[^\w\s]/g, ' ').replace(/[_\s]+/g, ' ').trim().slice(0, 60);
        if (e.target.id === 'tgCopy') D.copy(guideText(B));
        if (e.target.id === 'tgWord') D.saveFile(name + '.docx', D.docx(guideDocx(B)));
        if (e.target.id === 'tgPrint') printOnly($('tgSheet'));
      });
      window.addEventListener('hashchange', tgRoute);
    }

  }
  if ($('roFrom')) {
    /* ====================== roster ====================== */
    const RO = D.store.get('roster', null) || {};
    $('roFrom').innerHTML = Array.from({ length: 36 }, (_, i) => '<option value="' + (i + 1) + '">Month ' + (i + 1) + '</option>').join('');
    $('roNames').value = RO.names || ''; $('roTeach').value = RO.teach || ''; if ($('roSkip')) $('roSkip').value = RO.skip || ''; $('roStart').value = RO.start || today; $('roMonths').value = RO.months || '6'; $('roFrom').value = RO.from || '1'; $('roCase').value = RO.cc === '0' ? '0' : '1';
    let ROWS = [];
    function roBuild() {
      const names = $('roNames').value.split('\n').map((s) => s.trim()).filter(Boolean), teach = $('roTeach').value.split('\n').map((s) => s.trim()).filter(Boolean);
      const start = D.parseD($('roStart').value);
      if (names.length < 2) { $('roMsg').textContent = 'Type at least two names, one on each line.'; $('roNames').focus(); return null; }
      if (!start) { $('roMsg').textContent = 'Choose the date of the first session.'; $('roStart').focus(); return null; }
      if (!X) { $('roMsg').textContent = 'The kit calendar did not load. Reload the page.'; return null; }
      const end = D.addMonths(start, +$('roMonths').value), from = +$('roFrom').value, cc = $('roCase').value === '1';
      const rows = []; let pi = 0, ci = Math.floor(names.length / 2), ti = 0, slot = 0, odd = 0;
      const skip = new Set((($('roSkip') || {}).value || '').split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean).map((x) => { const m = x.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/); const dd = m ? D.parseD(m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2)) : D.parseD(x); return dd ? D.iso(dd) : ''; }).filter(Boolean));
      const used = new Set();
      const chair = (pres) => (teach.length ? teach[ti++ % teach.length] : names[(names.indexOf(pres) + 1) % names.length]);
      for (let i = 0, d = start; d < end; i++, d = D.addDays(start, 7 * i)) {
        if (skip.has(D.iso(d))) { used.add(D.iso(d)); rows.push({ d: d, kind: 'No session', topic: 'Holiday or examination. The calendar moves on a week.', id: '', pres: '', chair: '', note: '', km: 0 }); continue; }
        const km = ((from - 1 + Math.floor(slot / 4)) % 36) + 1, w = (slot % 4) + 1; slot++;
        const sems = X.seminars.filter((z) => z.m === km), jc = X.journals.find((z) => z.m === km), sk = X.skills.find((z) => z.m === km);
        let kind, topic, id = '';
        if (km <= 32) { if (w <= 3 && sems[w - 1]) { kind = 'Seminar'; topic = sems[w - 1].t; id = sems[w - 1].id; } else if (w === 4 && jc) { kind = 'Journal club'; topic = jc.t; id = jc.id; } else { kind = 'Open week'; topic = 'A recent paper or a topic the group chooses'; } }
        else if (w === 4 && km >= 34) { kind = 'Mock exam'; topic = 'Long case, short cases and viva'; }
        else { kind = 'Revision'; topic = 'Paper ' + ['I', 'II', 'III', 'IV'][w - 1] + ': timed answers and marking'; }
        const note = w === 2 && sk ? 'Skills hour this week: ' + sk.t : (w === 3 && km <= 33 ? 'Research forum this week' : '');
        const p1 = names[pi++ % names.length];
        rows.push({ d: d, kind: kind, topic: topic, id: id, pres: kind === 'Mock exam' ? 'All third years' : p1, chair: chair(p1), note: note, km: km });
        if (cc) { const cs = X.cases[((km - 1) * 4 + (w - 1)) % X.cases.length]; const p2 = names[ci++ % names.length]; rows.push({ d: d, kind: 'Case conference', topic: cs.t, id: cs.id, pres: p2, chair: chair(p2), note: '', km: km }); }
      }
      D.store.set('roster', { names: $('roNames').value, teach: $('roTeach').value, start: $('roStart').value, months: $('roMonths').value, from: $('roFrom').value, cc: $('roCase').value, skip: ($('roSkip') || {}).value || '' });
      odd = skip.size - used.size;
      $('roMsg').textContent = odd ? odd + (odd === 1 ? ' date was' : ' dates were') + ' not a session day, so ' + (odd === 1 ? 'it was' : 'they were') + ' left out. Use the dates of the sessions themselves.' : ''; return rows;
    }
    function roRender() {
      if (!ROWS.length) { $('roOut').innerHTML = ''; return; }
      const count = {}; ROWS.forEach((r) => { if (r.pres) count[r.pres] = (count[r.pres] || 0) + 1; });
      $('roOut').innerHTML = '<div class="panel kit" id="roSheet"><h3 style="margin-top:0">Academic roster, ' + D.esc(D.fmt(ROWS[0].d)) + ' to ' + D.esc(D.fmt(ROWS[ROWS.length - 1].d)) + '</h3>' +
        '<div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Session</th><th>Topic</th><th>Presenter</th><th>Chair</th></tr></thead><tbody>' +
        ROWS.map((r) => '<tr><td data-l="Date" style="white-space:nowrap">' + D.esc(D.fmt(r.d)) + '</td><td data-l="Session">' + D.esc(r.kind) + '</td><td data-l="Topic">' + (r.id ? '<a href="teaching.html#teach:' + r.id + '">' + D.esc(r.topic) + '</a>' : D.esc(r.topic)) + (r.note ? '<div class="small muted">' + D.esc(r.note) + '</div>' : '') + '</td><td data-l="Presenter">' + D.esc(r.pres) + '</td><td data-l="Chair">' + D.esc(r.chair) + '</td></tr>').join('') +
        '</tbody></table></div><p class="small muted" style="margin:10px 0 0">Turns as presenter: ' + Object.keys(count).map((n) => D.esc(n) + ' ' + count[n]).join(', ') + '.</p>' +
        '<div class="row noprint" style="margin-top:12px"><button type="button" class="small primary" id="roCsv">Download as a spreadsheet</button><button type="button" class="small" id="roWord">Download Word file</button><button type="button" class="small" id="roCopy">Copy</button><button type="button" class="small" id="roPrint">Print</button></div></div>';
    }
    $('roMake').addEventListener('click', () => { const r = roBuild(); if (!r) return; ROWS = r; roRender(); $('roOut').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    $('roOut').addEventListener('click', (e) => {
      const line = (r) => D.fmt(r.d) + ' | ' + r.kind + ' | ' + r.topic + ' | Presenter: ' + r.pres + ' | Chair: ' + r.chair + (r.note ? ' | ' + r.note : '');
      if (e.target.id === 'roCsv') D.saveFile('Academic roster.csv', D.toCSV([['date', 'session', 'topic', 'presenter', 'chair', 'note']].concat(ROWS.map((r) => [D.iso(r.d), r.kind, r.topic, r.pres, r.chair, r.note]))), 'text/csv');
      if (e.target.id === 'roWord') D.saveFile('Academic roster.docx', D.docx([{ h: 1, t: 'Academic roster' }, { p: D.fmt(ROWS[0].d) + ' to ' + D.fmt(ROWS[ROWS.length - 1].d) + '. Topics follow the Seminar in a Box calendar.' }].concat(ROWS.map((r) => ({ li: line(r) })))));
      if (e.target.id === 'roCopy') D.copy(['Academic roster', ''].concat(ROWS.map(line)).join('\n'));
      if (e.target.id === 'roPrint') printOnly($('roSheet'));
    });

  }
  if ($('fgWord')) {
    /* ====================== first-time guide: the agreement ====================== */
    const AGREE = [
      ['We will meet', 'every two weeks for half an hour, on a fixed day. Either of us can ask for an extra meeting.'],
      ['Drafts', 'The resident sends drafts at least three days before a meeting. The guide returns comments within two weeks.'],
      ['Before each meeting', 'The resident sends three lines: done since last time, waiting on, need from you.'],
      ['Data', 'Entered every week, kept in two places, with no identifiers in the data sheet. The guide may ask to see the source documents at any time.'],
      ['Changes to the protocol', 'None without the guide\'s agreement, and none that need ethics approval until it is given.'],
      ['Authorship', 'Agreed now, in writing: who is first author on the main paper, who else is an author and why, and by when the first draft is due after the thesis is submitted.'],
      ['If progress stalls', 'We meet within a week, find the cause and write a recovery plan. If it stalls again, we involve the head of department.'],
      ['If either of us is unhappy', 'We say so to each other first. The mentor or the head of department is the next step.']
    ];
    const agreeBlocks = () => [{ h: 1, t: 'Thesis: guide and resident agreement' }, { p: 'Resident: ____________________    Guide: ____________________    Date: __________' }, { p: 'Working title: ____________________________________________' }].concat(AGREE.map((a) => ({ kv: a })), [{ p: 'Signed (resident): ____________________    Signed (guide): ____________________' }, { p: 'A working agreement between two colleagues, not a legal document. University and institutional rules come first.' }]);
    $('fgWord').addEventListener('click', () => D.saveFile('Thesis guide and resident agreement.docx', D.docx(agreeBlocks())));
    $('fgCopy').addEventListener('click', () => D.copy(blocksText(agreeBlocks())));

  }
  if ($('omCopy')) {
    /* ====================== one-minute feedback note ====================== */
    /* 0.44: when too little was seen, the card offers no place for a strength or a fault */
    const NONE52 = 'I did not observe enough', less52 = () => {
      const no = $('omSrc').value === NONE52; document.querySelectorAll('[data-om="judge"]').forEach((x) => { x.hidden = no; });
      $('omNextL').textContent = no ? 'What to watch next time' : 'The next step'; if (no) $('omMsg').textContent = 'The note will say that you did not see enough, and ask what to watch next time. It says nothing about how the resident did.';
    };
    $('omSrc').addEventListener('change', less52);
    $('omCopy').addEventListener('click', () => {
      if ($('omSrc').value === NONE52) {
        const w = $('omSkill').value.trim(), nx = $('omNext').value.trim();
        if (D.idCheck && D.idCheck(w + ' ' + nx)) { $('omMsg').textContent = 'That looks like a hospital number or ID. Take it out: no patient identifiers.'; return; }
        Promise.resolve(D.copy(['Feedback, ' + D.fmt(D.today()), 'I did not observe enough to comment' + (w ? ' on this: ' + w : '') + '.', 'Shall we rehearse it, or agree what I should watch next time?'].concat(nx ? ['To watch next time: ' + nx] : [], $('omAgain').value ? ['I will look again ' + $('omAgain').value.toLowerCase() + '.'] : []).join('\n')))
        .then((ok) => { $('omMsg').textContent = ok === false ? 'Not copied for you. The text is in the box on the screen: select it and copy it.' : 'Copied. Paste it into a message to the resident.'; });
        return;
      }
      const g = $('omGood').value.trim(), c = $('omChange').value.trim(), n = $('omNext').value.trim(), a = $('omAgain').value, by = $('omBy') ? $('omBy').value : '';
      const sk = $('omSkill') ? $('omSkill').value.trim() : '', pr = $('omPrac') ? $('omPrac').value.trim() : '', src = $('omSrc') ? $('omSrc').value : '';
      if (!g && !c) { $('omMsg').textContent = 'Write at least one of "Done well" and "To change".'; $('omGood').focus(); return; }
      if (D.idCheck && D.idCheck([sk, g, c, n, pr].join(' '))) { $('omMsg').textContent = 'That looks like a hospital number or ID. Take it out: no patient identifiers.'; return; }
      Promise.resolve(D.copy(['Feedback, ' + D.fmt(D.today())].concat(sk ? [(src === 'Case discussion' ? 'From your account, not seen by me: ' : 'What I watched: ') + sk + (src ? ' (' + src.toLowerCase() + ')' : '')] : (src ? ['Seen through: ' + src.toLowerCase()] : []), g ? ['Done well: ' + g] : [], c ? ['To change: ' + c] : [], n ? ['Next step' + (by === 'suggest' ? ' I suggest' : by === 'agreed' ? ' we agreed' : '') + ': ' + n] : [], pr ? ['Where to practise: ' + pr] : [], a ? ['I will look again ' + a.toLowerCase() + '.'] : []).join('\n')))
      .then((ok) => { $('omMsg').textContent = ok === false ? 'Not copied for you. The text is in the box on the screen: select it and copy it.' : 'Copied. Paste it into a message to the resident.'; });
    });
    $('omClear').addEventListener('click', () => { ['omSkill', 'omGood', 'omChange', 'omNext', 'omPrac', 'omSrc', 'omAgain', 'omBy'].forEach((id) => { if ($(id)) $(id).value = ''; }); less52(); $('omMsg').textContent = 'No patient details. Nothing typed here is saved.'; $('omGood').focus(); });

  }
  if ($('ctType')) {
    /* ====================== contribute ====================== */
    const TPL = {
      review: 'KIT REVIEWED:\n\nWHAT IS RIGHT AND SHOULD STAY:\n\nERRORS, WITH THE CORRECTION AND A SOURCE:\n1.\n\nREADING I WOULD ADD OR REMOVE:\n\nKEY POINTS FOR THE VIVA QUESTIONS:\nQ:\nKey points:\n\nA BETTER PRACTICE QUESTION, IF YOU HAVE ONE:\n',
      case: 'TITLE:\n\nTHE THINKING ERROR THIS CASE TEACHES (for example: anchoring, premature closure, accepting the referral\'s label):\n\nOPENING (three or four lines, a composite or invented patient):\n\nSTAGE 1\nQuestion to the resident:\nOptions, each marked best, acceptable or wrong, with one line of feedback:\n-\n-\n-\n-\nNew information revealed after this stage:\n\nSTAGE 2\n\nSTAGE 3\n\nWHAT THE CASE TEACHES (three points):\n1.\n2.\n3.\n\nSOURCES:\n',
      mind: 'A composite or invented scenario, never a real patient.\n\nWHAT I SAW (three lines):\n\nWHAT I ASKED NEXT, AND WHY:\n\nWHAT I NEARLY MISSED:\n\nWHAT CHANGED MY MIND:\n\nWHAT I DECIDED, AND WHAT I LEFT FOR LATER:\n\nWHAT I WOULD TELL A RESIDENT:\n',
      key: 'THE QUESTION, AS A UNIVERSITY WOULD SET IT:\n\nMARKS:\n\nA GOOD ANSWER MUST CONTAIN:\n1.\n2.\n3.\n4.\n5.\n\nCOMMON ERRORS THAT LOSE MARKS:\n\nA TABLE OR DIAGRAM WORTH DRAWING:\n\nSOURCES:\n',
      brief: 'THE QUESTION (one sentence, and what raised it, with no identifiers):\n\nWHAT IS KNOWN:\n\nLANDMARK STUDIES (design, sample, main result with confidence interval):\n1.\n2.\n3.\n\nWHERE THEY DISAGREE:\n\nLIMITS OF THE METHODS:\n\nDOES IT APPLY IN INDIA, AND IN OUR SETTING?\n\nWHAT WE STILL DO NOT KNOW (one research question):\n\nWHAT SHOULD CHANGE ON MONDAY:\n\nREFERENCES (Vancouver style):\n',
      lang: 'LANGUAGE, AND THE REGION WHERE IT IS SPOKEN THIS WAY:\n\nCHECKED BY (a psychiatrist who is a native speaker: name, designation, college):\n\nFOR EACH PHRASE GIVE: the English, the phrase in its own script, the phrase in Roman letters, and a note on tone or on words to avoid.\n\nOPENING, AND ASKING PERMISSION\n1.\n\nMOOD, SLEEP AND APPETITE\n1.\n\nSUICIDAL THOUGHTS (asked plainly, in words patients understand)\n1.\n\nVOICES AND BELIEFS\n1.\n\nALCOHOL AND OTHER SUBSTANCES\n1.\n\nORIENTATION AND MEMORY\n1.\n\nWORDS PATIENTS HERE USE FOR DISTRESS, AND WHAT THEY USUALLY MEAN:\n\nA PHRASE THAT TRANSLATES BADLY, AND WHAT TO SAY INSTEAD:\n',
      other: ''
    };
    const TN = { review: 'Review of a kit', case: 'A reasoning case', mind: 'Inside the consultant\'s mind', key: 'Key points for a question', brief: 'An evidence brief', lang: 'Interview phrases in a language', other: 'Contribution' };
    const CT = D.store.get('contrib', null) || {};
    if (X) $('ctKits').innerHTML = X.seminars.concat(X.cases).map((z) => '<option value="' + D.esc(z.t) + '">').join('');
    $('ctType').value = CT.type || 'review'; $('ctTopic').value = CT.topic || ''; $('ctBody').value = CT.body || TPL[$('ctType').value]; $('ctName').value = CT.name || ''; $('ctCollege').value = CT.college || '';
    $('ctType').addEventListener('change', () => { const cur = $('ctBody').value.trim(); const isTpl = !cur || Object.keys(TPL).some((k) => TPL[k].trim() === cur); if (isTpl) { $('ctBody').value = TPL[$('ctType').value]; D.grow($('ctBody')); } });
    const fb = (D.CFG || {}).feedback || {};
    $('ctWhere').textContent = fb.email ? 'Send it to ' + fb.email + '.' : 'Send it to the toolkit team through your IToP representative. An address will be added here when the review opens.';
    function ctRead() {
      const o = { type: $('ctType').value, topic: $('ctTopic').value.trim(), body: $('ctBody').value.trim(), name: $('ctName').value.trim(), college: $('ctCollege').value.trim() };
      D.store.set('contrib', o);
      if (!o.body || Object.keys(TPL).some((k) => TPL[k].trim() === o.body)) { $('ctMsg').textContent = 'Write your text first.'; $('ctBody').focus(); return null; }
      if (!o.name) { $('ctMsg').textContent = 'Add your name, so that you can be credited.'; $('ctName').focus(); return null; }
      if (!$('ctOk').checked) { $('ctMsg').textContent = 'Tick the box to confirm there are no patient identifiers.'; $('ctOk').focus(); return null; }
      $('ctMsg').textContent = ''; return o;
    }
    const ctBlocks = (o) => [{ h: 1, t: 'Department Without Walls: ' + TN[o.type].toLowerCase() }].concat(kvs([['From', o.name + (o.college ? ', ' + o.college : '')], ['Date', D.fmt(D.today())], ['Kit or topic', o.topic || 'Not stated'], ['Toolkit version', (D.CFG || {}).version || '']]), o.body.split('\n').map((l) => ({ p: l })), [{ p: 'The contributor confirms that this is their own work, that it contains no patient identifiers, and that it may be edited and shared in the toolkit with their name.' }]);
    $('ctCopy').addEventListener('click', () => { const o = ctRead(); if (o) D.copy(['Department Without Walls: ' + TN[o.type].toLowerCase(), 'From: ' + o.name + (o.college ? ', ' + o.college : ''), 'Date: ' + D.fmt(D.today()), 'Kit or topic: ' + (o.topic || 'Not stated'), '', o.body, '', 'I confirm this is my own work, with no patient identifiers, and may be edited and shared in the toolkit with my name.'].join('\n')); });
    $('ctWord').addEventListener('click', () => { const o = ctRead(); if (o) D.saveFile('Toolkit contribution ' + o.name.replace(/[^\w\s]/g, ' ').replace(/[_\s]+/g, ' ').trim().slice(0, 40) + '.docx', D.docx(ctBlocks(o))); });
    $('ctClear').addEventListener('click', async () => { if (!(await D.confirmBox('Clear the form?', 'This empties your draft on this device.', 'Clear'))) return; D.store.del('contrib'); $('ctTopic').value = ''; $('ctBody').value = TPL[$('ctType').value]; $('ctOk').checked = false; $('ctMsg').textContent = ''; });
  }
  if ($('hodNote')) {
    const HOD = 'Dear [Sir or Madam],\n\nI would like to try the Department Without Walls toolkit with our residents for one term. It is a free teaching aid from the Department of Psychiatry, St. John\'s Medical College, and the Indian Teachers of Psychiatry. Its content is still under faculty review.\n\nIt does not replace our programme or our decisions. Where it differs from our practice, residents are told to follow the department. Nothing a resident enters is sent anywhere, and no patient details are entered.\n\nWhat I propose:\n1. Use its seminar kits and roster for our weekly academic hour.\n2. Use its NMC quarterly appraisal form.\n3. Review at the end of term whether to continue.\n\nMay I show it to you for ten minutes this week?\n\nWith regards,\n[Name]';
    $('hodNote').textContent = HOD;
    $('hodCopy').addEventListener('click', () => D.copy(HOD));
  }

  if ($('tabs')) D.tabs($('tabs'), (h) => { if (h === 'teach' && tgRouteRef) tgRouteRef(); D.autogrow(document.querySelector('main')); });
  D.autogrow(document.querySelector('main'));
}
