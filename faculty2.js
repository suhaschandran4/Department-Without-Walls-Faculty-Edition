/* Department Without Walls, faculty version: tools that are new in the faculty version.
   Each tool runs only on the page that holds it. Everything is kept on the teacher's own device. */
{
  const D = window.DWW;
  const $ = (id) => document.getElementById(id);
  const today = D.iso(D.today());
  const esc = D.esc;
  const fname = (s) => String(s || '').replace(/[^\w\s]/g, ' ').replace(/[_\s]+/g, ' ').trim().slice(0, 60);
  const asText = (b) => b.map((x) => x.h ? (x.h === 1 ? x.t.toUpperCase() : '\n' + x.t.toUpperCase()) : x.kv ? x.kv[0] + ': ' + x.kv[1] : (x.li !== undefined ? '- ' + x.li : x.p)).join('\n');
  const fmtD = (v) => (v && D.parseD(v) ? D.fmt(D.parseD(v)) : '');
  const YEARS = ['First', 'Second', 'Third'];
  const opt = (list, cur) => list.map((o) => { const v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('');
  const SCORE = [['', 'Not seen'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6'], ['7', '7'], ['8', '8'], ['9', '9']];
  const IDS = /\b(\d{6,}|uhid|mrn|ip no|op no|cr no|mrd|aadhaar)\b/i;   /* a quick check for numbers that look like hospital or ID numbers */

  /* review stamps for the sections new in the faculty version: <div data-stamp="id" data-what="..."></div> */
  document.querySelectorAll('[data-stamp]').forEach((el) => { el.outerHTML = D.stamp(el.dataset.stamp, el.dataset.what); });

  /* ---------- a private log: entries kept on this device, one Word file per entry or for all ---------- */
  function makeLog(c) {
    const box = $(c.box); if (!box) return;
    let L = D.store.get(c.key, null) || [], cur = null;
    const f = (k) => c.prefix + k;
    const field = (x) => {
      const id = f(x.k), lab = '<label for="' + id + '">' + esc(x.l) + (x.hint ? '<span class="hint">' + esc(x.hint) + '</span>' : '') + '</label>';
      if (x.t === 'area') return '<div class="field" style="grid-column:1/-1">' + lab + '<textarea id="' + id + '" style="min-height:84px"></textarea></div>';
      if (x.t === 'select') return '<div class="field">' + lab + '<select id="' + id + '">' + opt(x.o) + '</select></div>';
      if (x.t === 'chips') return '<div class="field" style="grid-column:1/-1"><span class="lbl" id="' + id + 'L">' + esc(x.l) + '</span><div class="chips" role="group" aria-labelledby="' + id + 'L" id="' + id + '">' + x.o.map((o) => '<button type="button" class="small" data-chip="' + esc(o) + '" aria-pressed="false">' + esc(o) + '</button>').join('') + '</div></div>';
      return '<div class="field">' + lab + '<input id="' + id + '" type="' + (x.t || 'text') + '"' + (x.t === 'date' ? '' : ' autocomplete="off"') + '></div>';
    };
    box.innerHTML = '<div class="fform"><div class="fgrid">' + c.fields.map(field).join('') + '</div>' +
      (c.note ? '<p class="small muted" style="margin:6px 0 10px">' + c.note + '</p>' : '') +
      '<p class="small" role="status" id="' + f('Msg') + '" style="min-height:1.3em;margin:0 0 8px"></p>' +
      '<div class="row"><button type="button" class="primary" id="' + f('Save') + '">Save on this device</button><button type="button" id="' + f('Word') + '">Download Word file</button><button type="button" id="' + f('Copy') + '">Copy</button><button type="button" id="' + f('New') + '">New entry</button></div></div>' +
      '<div class="panel" style="margin-top:14px"><h3 style="margin-top:0">' + esc(c.listTitle) + '</h3><ul class="loglist" id="' + f('List') + '"></ul>' +
      '<div class="row" style="margin-top:10px"><button type="button" class="small" id="' + f('All') + '">Download all as one Word file</button></div></div>';
    const read = () => {
      const r = { id: cur || (c.prefix + Date.now().toString(36)) };
      c.fields.forEach((x) => {
        const el = $(f(x.k));
        r[x.k] = x.t === 'chips' ? Array.from(el.querySelectorAll('[aria-pressed=true]')).map((b) => b.dataset.chip) : el.value.trim();
      });
      return r;
    };
    const fill = (r) => {
      cur = r ? r.id : null; r = r || {};
      c.fields.forEach((x) => {
        const el = $(f(x.k));
        if (x.t === 'chips') el.querySelectorAll('[data-chip]').forEach((b) => b.setAttribute('aria-pressed', (r[x.k] || []).indexOf(b.dataset.chip) >= 0));
        else el.value = r[x.k] !== undefined ? r[x.k] : (x.t === 'date' && x.today ? today : (x.t === 'select' ? (Array.isArray(x.o[0]) ? x.o[0][0] : x.o[0]) : ''));
      });
      $(f('Msg')).textContent = '';
      D.autogrow(box);
    };
    const list = () => {
      $(f('List')).innerHTML = L.length ? L.slice().reverse().map((r) => '<li><span>' + esc(c.label(r)) + '</span><span class="row" style="gap:6px"><button type="button" class="small" data-lopen="' + esc(r.id) + '">Open</button><button type="button" class="small" data-ldel="' + esc(r.id) + '">Delete</button></span></li>').join('') : '<li class="muted">' + esc(c.empty) + '</li>';
    };
    box.addEventListener('click', async (e) => {
      const chip = e.target.closest('[data-chip]'); if (chip) { chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') !== 'true'); return; }
      const o = e.target.closest('[data-lopen]'); if (o) { fill(L.find((r) => r.id === o.dataset.lopen)); $(f(c.fields[0].k)).scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      const d = e.target.closest('[data-ldel]');
      if (d && await D.confirmBox('Delete this entry?', 'It will be removed from this device.', 'Delete')) { const was50 = L; L = L.filter((r) => r.id !== d.dataset.ldel); if (!D.kept50(c.key, L, { near: $(f('Msg')), change: true })) { L = was50; return; } if (cur === d.dataset.ldel) fill(null); list(); }
    });
    $(f('Save')).addEventListener('click', () => {
      const r = read(), miss = c.fields.find((x) => x.req && !r[x.k]);
      if (miss) { $(f('Msg')).textContent = 'Add ' + miss.l.toLowerCase() + ' first.'; $(f(miss.k)).focus(); return; }
      const all = c.fields.filter((x) => x.t === 'area' || x.t === 'text' || !x.t).map((x) => r[x.k]).join(' ');
      if (IDS.test(all)) { $(f('Msg')).textContent = 'That looks like a hospital or ID number. Remove it: describe the case by its type, never by who the patient is.'; return; }
      const was50 = L; L = L.filter((x) => x.id !== r.id).concat([r]);
      if (!D.kept50(c.key, L, { near: $(f('Msg')), retry: () => $(f('Save')).click(), text: () => asText(c.blocks(r)) })) { L = was50; $(f('Msg')).textContent = ''; return; }   /* 0.50: the list and the message follow the write, not the click */
      cur = r.id; list();
      $(f('Msg')).textContent = D.saved50(); D.toast(D.saved50());
    });
    $(f('New')).addEventListener('click', () => fill(null));
    $(f('Copy')).addEventListener('click', () => D.copy(asText(c.blocks(read()))));
    $(f('Word')).addEventListener('click', () => { const r = read(); D.saveFile(c.file + ' ' + fname(c.label(r)) + '.docx', D.docx(c.blocks(r))); });
    $(f('All')).addEventListener('click', () => {
      if (!L.length) { D.toast('Nothing saved yet'); return; }
      const b = [{ h: 1, t: c.listTitle }, { p: 'Kept on the teacher\'s own device. Printed ' + D.fmt(D.today()) + '.' }];
      L.slice().sort((a, z) => String(a[c.dateKey] || '').localeCompare(String(z[c.dateKey] || ''))).forEach((r) => { c.blocks(r).forEach((x, i) => b.push(i === 0 ? { h: 2, t: c.label(r) } : x)); });
      D.saveFile(c.listTitle + '.docx', D.docx(b));
    });
    fill(null); list();
  }

  /* ---------- the weekly supervision log ---------- */
  makeLog({
    box: 'slBox', key: 'supLog', prefix: 'sl', file: 'Supervision note', listTitle: 'Supervision log', empty: 'No supervision notes saved yet.', dateKey: 'Date',
    note: 'Cases as types, never names or numbers. Record what you discussed and agreed, not judgements about the resident. Kept on this device only: anyone who can open this device, or a backup file made from it, can read it.',
    fields: [
      { k: 'Date', l: 'Date', t: 'date', today: true, req: true },
      { k: 'Res', l: 'Resident (initials)', req: true },
      { k: 'Year', l: 'Year', t: 'select', o: YEARS },
      { k: 'Set', l: 'Setting', t: 'select', o: ['Outpatients', 'Ward', 'Emergency', 'Consultation-liaison', 'Community or district', 'Psychotherapy', 'Other'] },
      { k: 'Disc', l: 'What we discussed', t: 'area', hint: 'For example: first-episode psychosis refusing medication; a family asking for discharge' },
      { k: 'Agree', l: 'What we agreed', t: 'area', hint: 'Who does what, by when' },
      { k: 'Next', l: 'Next supervision', t: 'date' }
    ],
    label: (r) => (r.Res || 'Resident') + ', ' + (fmtD(r.Date) || 'no date') + (r.Set ? ', ' + r.Set.toLowerCase() : ''),
    blocks: (r) => [{ h: 1, t: 'Supervision note' }, { kv: ['Resident', r.Res || ''] }, { kv: ['Year', r.Year || ''] }, { kv: ['Date', fmtD(r.Date)] }, { kv: ['Setting', r.Set || ''] },
      { h: 2, t: 'What we discussed' }, { p: r.Disc || '' }, { h: 2, t: 'What we agreed' }, { p: r.Agree || '' }, { kv: ['Next supervision', fmtD(r.Next) || 'Not set'] }]
  });

  /* ---------- the mentor's notes ---------- */
  makeLog({
    box: 'mnBox', key: 'mentorNotes', prefix: 'mn', file: 'Mentor note', listTitle: 'Mentor notes', empty: 'No mentor notes saved yet.', dateKey: 'Date',
    note: 'Write down what you agreed. Leave out health details, family matters and complaints about colleagues: they are the resident\'s to tell, not yours to keep. Kept on this device only: anyone who can open this device, or a backup file made from it, can read it.',
    fields: [
      { k: 'Date', l: 'Date', t: 'date', today: true, req: true },
      { k: 'Res', l: 'Resident (initials)', req: true },
      { k: 'Year', l: 'Year', t: 'select', o: YEARS },
      { k: 'Topics', l: 'What we talked about', t: 'chips', o: ['Work and postings', 'Thesis', 'Examinations', 'Coping and rest', 'Career', 'Something else'] },
      { k: 'Agree', l: 'What we agreed', t: 'area', hint: 'Who does what, by when' },
      { k: 'Next', l: 'Next meeting', t: 'date' }
    ],
    label: (r) => (r.Res || 'Resident') + ', ' + (fmtD(r.Date) || 'no date'),
    blocks: (r) => [{ h: 1, t: 'Mentor meeting' }, { kv: ['Resident', r.Res || ''] }, { kv: ['Year', r.Year || ''] }, { kv: ['Date', fmtD(r.Date)] },
      { kv: ['We talked about', (r.Topics || []).join(', ') || ''] }, { h: 2, t: 'What we agreed' }, { p: r.Agree || '' }, { kv: ['Next meeting', fmtD(r.Next) || 'Not set'] }]
  });

  /* ---------- graded responsibility: the department decides each row ---------- */
  if ($('grtBox')) {
    const TASKS = [
      'Admit a patient who agrees to admission',
      'Admit a patient under the Mental Healthcare Act without their consent (supported admission)',
      'Discharge a patient',
      'Discharge when the patient or family asks to leave against advice',
      'Start or change an antipsychotic or antidepressant',
      'Start lithium or clozapine',
      'Prescribe for a child or adolescent',
      'Restrain a patient, and review it',
      'Recommend ECT',
      'Decide that a patient seen after self-harm can go home from the emergency department',
      'Respond to violence or threats on the ward',
      'Sign a certificate (fitness, disability, leave)',
      'Speak to the police, a court or the media',
      'Give a new diagnosis to a patient or family',
      'Reply to a referral from another department',
      'Meet a family who wants to complain'
    ];
    const CODES = [['', 'Not decided'], ['A', 'A: alone, tell the consultant later'], ['B', 'B: discuss before acting'], ['C', 'C: the consultant sees the patient']];
    const S = D.store.get('grt', null) || { dept: '', g: {} };
    /* The Mental Healthcare Act 2017 asks for a psychiatrist for these two (sections 89 and 97), so "alone" is not offered for them. */
    const noA = (t) => /supported admission|^Restrain a patient/.test(t);
    TASKS.forEach((t, i) => { if (noA(t)) YEARS.forEach((y, j) => { if ((S.g || {})[i + '_' + j] === 'A') delete S.g[i + '_' + j]; }); });
    /* 0.50: "alone" chosen for a first-year resident on a task where a mistake is hard to undo is pointed out, on the screen and in the copy. The choice stays the department's. */
    const HIGH50 = /against advice|lithium or clozapine|child or adolescent|Recommend ECT|after self-harm|certificate|police, a court or the media/;
    const risky50 = () => TASKS.filter((t, i) => HIGH50.test(t) && (S.g || {})[i + '_0'] === 'A');
    const warn50 = () => { const w = $('grtWarn'); if (!w) return; const r = risky50(); w.hidden = !r.length; w.innerHTML = r.length ? '<b>Check before this is agreed.</b> "A: alone, tell the consultant later" is chosen for a first-year resident for: ' + r.map(esc).join('; ') + '. This table is a discussion draft and does not authorise independent clinical practice.' : ''; };
    const draw = () => {
      $('grtBox').innerHTML = '<div class="field" style="max-width:520px"><label for="grtDept">Department and college</label><input id="grtDept" value="' + esc(S.dept || '') + '"></div>' +
        '<div class="scroll"><table class="stack grt"><thead><tr><th>Task</th>' + YEARS.map((y) => '<th>' + y + ' year</th>').join('') + '</tr></thead><tbody>' +
        TASKS.map((t, i) => '<tr><td data-l="Task">' + esc(t) + (noA(t) ? '<br><span class="small muted">A is not offered here: the Mental Healthcare Act 2017 asks for a psychiatrist (' + (/^Restrain/.test(t) ? 'section 97; seclusion is not permitted' : 'section 89: two independent examinations, one by a psychiatrist') + ').</span>' : '') + '</td>' + YEARS.map((y, j) => '<td data-l="' + y + ' year"><select data-g="' + i + '_' + j + '" aria-label="' + esc(t) + ', ' + y.toLowerCase() + ' year">' + opt(noA(t) ? CODES.filter((c) => c[0] !== 'A') : CODES, (S.g || {})[i + '_' + j] || '') + '</select></td>').join('') + '</tr>').join('') +
        '</tbody></table></div><p class="note warn" id="grtWarn" role="status" hidden style="margin:10px 0 0"></p>'; warn50();
    };
    draw();
    $('grtBox').addEventListener('change', (e) => {
      if (e.target.id === 'grtDept') S.dept = e.target.value.trim();
      if (e.target.dataset.g) { if (e.target.value) S.g[e.target.dataset.g] = e.target.value; else delete S.g[e.target.dataset.g]; }
      D.store.set('grt', S); warn50();
    });
    const blocks = () => {
      const b = [{ h: 1, t: 'Graded responsibility: what residents may do' }, { p: (S.dept ? S.dept + '. ' : '') + (Object.keys(S.g || {}).length ? 'Discussion draft of ' + D.fmt(D.today()) + ': ' + Object.keys(S.g).length + ' of ' + (TASKS.length * YEARS.length) + ' choices made.' : 'Nothing has been decided in this table yet.') },
        { p: 'Discussion draft. This document does not authorise independent clinical practice. It becomes the department\'s agreement only when it is signed and dated below.' },
        { p: 'A: alone, tell the consultant later. B: discuss with a consultant before acting. C: a consultant sees the patient. The Mental Healthcare Act 2017 and the hospital\'s own rules come first.' }];
      TASKS.forEach((t, i) => b.push({ li: t + '. ' + YEARS.map((y, j) => y + ' year: ' + ((S.g || {})[i + '_' + j] || '_')).join('; ') }));
      { const r50 = risky50(); if (r50.length) b.push({ p: 'To check before this is agreed: "A: alone" is chosen for a first-year resident for ' + r50.join('; ') + '.' }); }
      b.push({ p: 'Signed for the department: ____________________    Date: ____________' });
      return b;
    };
    $('grtWord').addEventListener('click', () => D.saveFile('Graded responsibility' + (S.dept ? ' ' + fname(S.dept) : '') + '.docx', D.docx(blocks())));
    $('grtCopy').addEventListener('click', () => D.copy(asText(blocks())));
    $('grtClear').addEventListener('click', async () => { if (await D.confirmBox('Clear the table?', 'Every choice in it is removed from this device.', 'Clear')) { S.g = {}; S.dept = ''; D.store.set('grt', S); draw(); } });
  }

  /* ---------- a rated form, copied or saved as Word, never kept ---------- */
  function ratedForm(c) {
    const box = $(c.box); if (!box) return;
    const f = (k) => c.prefix + k;
    box.innerHTML = '<div class="fform"><div class="fgrid">' + c.fields.map((x) => '<div class="field"><label for="' + f(x.k) + '">' + esc(x.l) + '</label>' +
        (x.o ? '<select id="' + f(x.k) + '">' + opt(x.o) + '</select>' : '<input id="' + f(x.k) + '" type="' + (x.t || 'text') + '" autocomplete="off">') + '</div>').join('') + '</div>' +
      (c.rows ? '<h4 style="margin:14px 0 4px">' + esc(c.rowsTitle) + '</h4><p class="small muted" style="margin:0 0 6px">1 to 3 below what is expected for the year, 4 to 6 as expected, 7 to 9 above. Score only what you saw.</p>' +
        c.rows.map((r, i) => '<div class="arow"><label for="' + f('r' + i) + '">' + esc(r) + '</label><select id="' + f('r' + i) + '">' + opt(SCORE) + '</select></div>').join('') : '') +
      c.areas.map((x) => '<div class="field"><label for="' + f(x.k) + '">' + esc(x.l) + (x.hint ? '<span class="hint">' + esc(x.hint) + '</span>' : '') + '</label><textarea id="' + f(x.k) + '" style="min-height:70px"></textarea></div>').join('') +
      '<div class="row"><button type="button" class="primary" id="' + f('Word') + '">Download Word file</button><button type="button" id="' + f('Copy') + '">Copy</button><button type="button" id="' + f('Clear') + '">Clear</button></div>' +
      '<p class="small muted" style="margin:10px 0 0">Not kept on this device. Give the resident a copy, and file one where your department keeps assessments.</p></div>';
    const v = (k) => ($(f(k)).value || '').trim();
    const blocks = () => {
      const b = [{ h: 1, t: c.title }].concat(c.fields.map((x) => ({ kv: [x.l, x.t === 'date' ? fmtD(v(x.k)) : v(x.k)] })));
      if (c.rows) { b.push({ h: 2, t: c.rowsTitle + ' (1 to 9)' }); c.rows.forEach((r, i) => b.push({ li: r + ': ' + (v('r' + i) || 'not seen') })); }
      c.areas.forEach((x) => b.push({ h: 2, t: x.l }, { p: v(x.k) }));
      b.push({ p: 'Assessor: ____________________    Resident: ____________________    Date: ____________' });
      return b;
    };
    $(f('Word')).addEventListener('click', () => D.saveFile(c.title + ' ' + fname(v(c.fields[0].k) || 'resident') + '.docx', D.docx(blocks())));
    $(f('Copy')).addEventListener('click', () => D.copy(asText(blocks())));
    $(f('Clear')).addEventListener('click', () => { box.querySelectorAll('input,textarea').forEach((x) => { x.value = ''; }); box.querySelectorAll('select').forEach((x) => { x.selectedIndex = 0; }); const dt = box.querySelector('input[type=date]'); if (dt) dt.value = today; });
    const dt = box.querySelector('input[type=date]'); if (dt) dt.value = today;
  }

  ratedForm({
    box: 'cbdBox', prefix: 'cb', title: 'Case-based discussion',
    fields: [{ k: 'Res', l: 'Resident (initials)' }, { k: 'Date', l: 'Date', t: 'date' }, { k: 'Year', l: 'Year', o: YEARS }, { k: 'Case', l: 'Type of case, never who' }, { k: 'Cx', l: 'How complex', o: ['Low', 'Moderate', 'High'] }],
    rowsTitle: 'What the discussion showed',
    rows: ['Assessment and history', 'Mental state examination as recorded', 'Risk: how it was assessed and managed', 'Diagnosis and formulation', 'Investigations and referrals', 'Treatment plan and its reasons', 'Legal and ethical issues', 'The case record', 'Overall clinical judgement'],
    areas: [{ k: 'Good', l: 'What went well' }, { k: 'Change', l: 'One thing to do differently' }, { k: 'Act', l: 'Agreed action, and when you will look again' }]
  });

  ratedForm({
    box: 'dopsBox', prefix: 'dp', title: 'Observed procedure',
    fields: [{ k: 'Res', l: 'Resident (initials)' }, { k: 'Date', l: 'Date', t: 'date' }, { k: 'Year', l: 'Year', o: YEARS }, { k: 'Proc', l: 'Procedure or task' }, { k: 'Set', l: 'Setting' },
      { k: 'Help', l: 'What I observed', o: ['', 'Needed prompting at most steps', 'Needed prompting at some steps', 'Needed no prompting'] }],
    areas: [{ k: 'Steps', l: 'Steps observed', hint: 'Your department\'s own checklist for this procedure, one step on each line' }, { k: 'Good', l: 'What went well' }, { k: 'Change', l: 'One thing to do differently' }, { k: 'Act', l: 'Agreed action' }]
  });

  /* ---------- an observership request, head of department to head of department ---------- */
  if ($('obsBox')) {
    const AREAS = ['child and adolescent psychiatry', 'addiction psychiatry', 'geriatric psychiatry', 'consultation-liaison psychiatry', 'psychotherapy', 'forensic psychiatry', 'community psychiatry', 'neuromodulation (ECT and rTMS)'];
    const O = D.store.get('obs', null) || {};
    const F = [['Name', 'Your name'], ['Desig', 'Your designation'], ['College', 'Your college'], ['To', 'Name of the head of department you are writing to'], ['Their', 'Their department and college']];
    $('obsBox').innerHTML = '<div class="fform"><div class="fgrid">' + F.map(([k, l]) => '<div class="field"><label for="ob' + k + '">' + esc(l) + '</label><input id="ob' + k + '" value="' + esc(O[k] || '') + '"></div>').join('') +
      '<div class="field"><label for="obArea">Service</label><select id="obArea">' + opt(AREAS.map((a) => [a, a.charAt(0).toUpperCase() + a.slice(1)]), O.Area || AREAS[0]) + '</select></div>' +
      '<div class="field"><label for="obN">Number of residents</label><input id="obN" type="number" min="1" max="10" value="' + esc(O.N || '2') + '"></div>' +
      '<div class="field"><label for="obW">Weeks</label><input id="obW" type="number" min="1" max="12" value="' + esc(O.W || '2') + '"></div>' +
      '<div class="field"><label for="obWhen">When</label><input id="obWhen" placeholder="For example: March 2027" value="' + esc(O.When || '') + '"></div>' +
      '<div class="field" style="grid-column:1/-1"><label for="obBack">What you can offer in return<span class="hint">Optional. For example: a place for their residents in our joint conferences</span></label><input id="obBack" value="' + esc(O.Back || '') + '"></div></div>' +
      '<pre class="letter" id="obOut" style="white-space:pre-wrap;font-family:inherit;background:var(--soft);border-radius:10px;padding:14px 16px;margin:12px 0"></pre>' +
      '<div class="row"><button type="button" class="primary" id="obCopy">Copy the letter</button><button type="button" id="obWord">Download Word file</button></div>' +
      '<p class="small muted" style="margin:10px 0 0">Check first whether your university or the NMC needs approval for postings outside your institution, and what the other institution asks for, such as a memorandum of understanding.</p></div>';
    const g = (k) => ($('ob' + k).value || '').trim();
    const letter = () => {
      const n = +g('N') || 1, w = +g('W') || 1;
      return ['Dear Dr ' + (g('To') || '[name]') + ',', '',
        'I am writing from the Department of Psychiatry, ' + (g('College') || '[college]') + ', to ask whether ' + n + ' of our MD Psychiatry resident' + (n === 1 ? '' : 's') + ' could observe in your ' + g('Area') + ' service for ' + w + ' week' + (w === 1 ? '' : 's') + (g('When') ? ', around ' + g('When') : '') + '.', '',
        'Our department does not have a ' + g('Area') + ' service, and our residents need this exposure during their training. They would observe clinical work and teaching, follow your department\'s rules and keep all patient information confidential. They will carry a letter from our department and their identity cards, and we will arrange their travel and accommodation.' + (g('Back') ? ' In return, ' + g('Back').replace(/^./, (c) => c.toLowerCase()).replace(/\.?$/, '.') : ''), '',
        'If this is possible, please let me know the dates that suit you and any formalities your institution needs.', '',
        'With thanks and regards,', '', g('Name') || '[your name]', g('Desig') || '[designation]', 'Department of Psychiatry, ' + (g('College') || '[college]')].join('\n');
    };
    const paint = () => { $('obOut').textContent = letter(); };
    $('obsBox').addEventListener('input', () => { const o = {}; F.forEach(([k]) => { o[k] = g(k); }); o.Area = g('Area'); o.N = g('N'); o.W = g('W'); o.When = g('When'); o.Back = g('Back'); D.store.set('obs', o); paint(); });
    $('obsBox').addEventListener('change', () => paint());
    $('obCopy').addEventListener('click', () => D.copy(letter()));
    $('obWord').addEventListener('click', () => D.saveFile('Observership request ' + fname(g('Area')) + '.docx', D.docx(letter().split('\n').filter((l, i, a) => l || (a[i - 1] && a[i - 1] !== '')).map((l) => ({ p: l })))));
    paint();
  }

  /* ---------- an OSCE station ---------- */
  if ($('osceBox')) {
    const EX = {
      Title: 'Explain a new diagnosis of schizophrenia to a family member',
      Comp: 'Communication with a family; explaining a diagnosis in plain words',
      Time: '10',
      Cand: 'You are the resident on the ward. The patient, Mr R, 24, has agreed that you may speak to his mother about his diagnosis. Explain the diagnosis and the plan, and answer her questions. You do not need to take a history.',
      Role: 'You are Mr R\'s mother. You are worried, and you think his illness is your fault because you were strict with him. Ask whether he will ever work again. Become calmer if the doctor listens and explains without jargon.',
      Obj: 'Explain a diagnosis of schizophrenia to a family member clearly and kindly, and respond to guilt without blame.',
      Exam: 'Observe without prompting. If the candidate asks you a question, say: "Please carry on as you would on the ward." Stop the station at ten minutes. Rate the checklist first, then the global rating, separately.',
      Anchors: 'Clear pass: plain words, checks understanding, responds to the guilt, honest about work.\nBorderline: accurate but uses jargon, or lectures without checking understanding; safe overall.\nClear fail: blames the family, gives false certainty about cure or about never working, or breaks confidentiality.',
      Err: 'Starting with a history the task did not ask for\nUsing "schizophrenia" without explaining it\nReassuring the mother that it is "nobody\'s fault" before hearing her\nPromising that he will certainly work again',
      Debrief: 'What did the mother most need to hear?\nWhere did the conversation change, and why?\nWhat would you say differently about work?',
      Calib: 'Before the examination, examiners watch or role-play one strong and one borderline performance, rate them separately, then agree what each anchor looks like.',
      Check: ['Introduces self and checks who the person is', 'Confirms the patient has agreed to this conversation', 'Asks what she already knows and what worries her most', 'Explains the diagnosis in plain words, without jargon', 'Checks her understanding along the way', 'Responds to her guilt without blame', 'Explains treatment and that recovery is possible', 'Answers the question about work honestly', 'Invites questions and agrees the next step'].join('\n')
    };
    const O = D.store.get('osce', null) || {};
    const F = [['Title', 'Station title', 'input'], ['Comp', 'What it tests', 'input'], ['Time', 'Minutes', 'number'], ['Obj', 'Learning objective', 'area'], ['Cand', 'Instructions to the candidate', 'area'], ['Exam', 'Instructions to the examiner', 'area'], ['Role', 'Brief for the role player', 'area'], ['Check', 'Examiner\'s checklist, one item on each line', 'area'], ['Anchors', 'What a clear pass, a borderline and a clear fail look like', 'area'], ['Err', 'Common errors, one on each line', 'area'], ['Debrief', 'Debriefing questions', 'area'], ['Calib', 'Notes for calibrating examiners', 'area']];
    $('osceBox').innerHTML = '<div class="fform">' + F.map(([k, l, t]) => '<div class="field"><label for="os' + k + '">' + esc(l) + '</label>' + (t === 'area' ? '<textarea id="os' + k + '" style="min-height:90px">' + esc(O[k] || '') + '</textarea>' : '<input id="os' + k + '" type="' + (t === 'number' ? 'number' : 'text') + '" value="' + esc(O[k] || (k === 'Time' ? '10' : '')) + '">') + '</div>').join('') +
      '<div class="row"><button type="button" class="primary" id="osWord">Download Word file</button><button type="button" id="osCopy">Copy</button><button type="button" id="osEx">Fill an example</button><button type="button" id="osClear">Clear</button></div>' +
      '<p class="small muted" style="margin:10px 0 0">For practice and formative use. A station used in a high-stakes examination needs piloting, review by colleagues, standard setting and your institution\'s approval.</p></div>';
    const g = (k) => ($('os' + k).value || '').trim();
    const save = () => { const o = {}; F.forEach(([k]) => { o[k] = g(k); }); D.store.set('osce', o); };
    $('osceBox').addEventListener('input', save);
    const items = () => g('Check').split('\n').map((s) => s.trim()).filter(Boolean);
    const blocks = () => {
      const b = [{ h: 1, t: 'OSCE station: ' + (g('Title') || 'untitled') }, { kv: ['Tests', g('Comp')] }, { kv: ['Time', (g('Time') || '10') + ' minutes'] }];
      if (g('Obj')) b.push({ h: 2, t: 'Learning objective' }, { p: g('Obj') });
      b.push({ h: 2, t: 'Instructions to the candidate' }, { p: g('Cand') });
      if (g('Exam')) b.push({ h: 2, t: 'Instructions to the examiner' }, { p: g('Exam') });
      b.push({ h: 2, t: 'Brief for the role player' }, { p: g('Role') }, { h: 2, t: 'Examiner\'s checklist' });
      items().forEach((x) => b.push({ li: x + ':   Done  /  Partly  /  Not done' }));
      b.push({ h: 2, t: 'Global rating' }, { p: 'Clear fail  /  Borderline  /  Clear pass  /  Excellent' });
      if (g('Anchors')) { b.push({ h: 3, t: 'What each rating looks like' }); g('Anchors').split('\n').filter(Boolean).forEach((x) => b.push({ li: x })); }
      b.push({ p: 'Examiner: ____________________    Candidate number: ________    Date: ____________' });
      if (g('Err')) { b.push({ h: 2, t: 'Common errors' }); g('Err').split('\n').filter(Boolean).forEach((x) => b.push({ li: x })); }
      if (g('Debrief')) { b.push({ h: 2, t: 'Debriefing questions' }); g('Debrief').split('\n').filter(Boolean).forEach((x) => b.push({ li: x })); }
      if (g('Calib')) b.push({ h: 2, t: 'Calibrating examiners' }, { p: g('Calib') });
      b.push({ p: 'For practice and formative use. High-stakes use needs piloting, review, standard setting and institutional approval.' });
      return b;
    };
    $('osWord').addEventListener('click', () => D.saveFile('OSCE station ' + fname(g('Title') || 'untitled') + '.docx', D.docx(blocks())));
    $('osCopy').addEventListener('click', () => D.copy(asText(blocks())));
    $('osEx').addEventListener('click', () => { F.forEach(([k]) => { $('os' + k).value = EX[k] || ''; }); save(); D.autogrow($('osceBox')); });
    $('osClear').addEventListener('click', () => { F.forEach(([k]) => { $('os' + k).value = k === 'Time' ? '10' : ''; }); save(); });
  }

  /* ---------- a test blueprint ---------- */
  if ($('bpBox')) {
    const DEF = (window.DWWF_T && (window.DWWF_T.paperDomains || []).length) ? window.DWWF_T.paperDomains.map((d) => d[0] + ', ' + d[1]).join('\n') : 'Psychoses, 20\nMood disorders, 20\nAnxiety and related disorders, 15\nSubstance use, 15\nPersonality and behaviour, 10\nEmergencies and the law, 10\nOther areas, 10';   /* the same areas as the paper check */
    const O = D.store.get('blueprint', null) || {};
    $('bpBox').innerHTML = '<div class="fform"><div class="fgrid"><div class="field"><label for="bpTotal">Total marks</label><input id="bpTotal" type="number" min="10" max="400" value="' + esc(O.total || '100') + '"></div>' +
      '<div class="field"><label for="bpQ">Number of questions</label><input id="bpQ" type="number" min="1" max="60" value="' + esc(O.q || '10') + '"></div></div>' +
      '<div class="field"><label for="bpAreas">Areas and their weight in the syllabus<span class="hint">One area on each line, then a comma and its share in per cent</span></label><textarea id="bpAreas" style="min-height:150px">' + esc(O.areas || DEF) + '</textarea></div>' +
      '<div id="bpOut"></div><div class="row"><button type="button" class="primary" id="bpWord">Download Word file</button><button type="button" id="bpCopy">Copy</button></div></div>';
    const rows = () => $('bpAreas').value.split('\n').map((l) => { const m = l.match(/^(.*?)[,\t]\s*(\d+(?:\.\d+)?)\s*%?\s*$/); return m ? [m[1].trim(), +m[2]] : null; }).filter(Boolean);
    const lr = (total, ws) => { const s = ws.reduce((a, b) => a + b, 0) || 1, raw = ws.map((w) => total * w / s), fl = raw.map(Math.floor); let left = total - fl.reduce((a, b) => a + b, 0);
      raw.map((x, i) => [x - fl[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (left > 0) { fl[i]++; left--; } }); return fl; };   /* Faculty 0.22: whole numbers that keep the totals */
    const calc = () => {
      const R = rows(), tot = Math.round(+$('bpTotal').value || 0), q = Math.round(+$('bpQ').value || 0), sum = R.reduce((a, r) => a + r[1], 0), ws = R.map((r) => r[1]);
      const mk = lr(tot, ws), qs = q ? lr(q, ws) : ws.map(() => 0);
      let worst = ['', 0]; R.forEach(([a, w], i) => { const gap = q ? Math.abs(qs[i] / q * 100 - w / (sum || 1) * 100) : 0; if (gap > worst[1]) worst = [a, gap]; });
      return { R: R.map(([a, w], i) => [a, w, mk[i], qs[i]]), sum, tot, q, worst };
    };
    let lastWarn = [];
    const paint = () => {
      const c = calc();
      /* 0.35: the table is checked in both directions. An area named twice, a question that would carry no mark, more questions than whole marks,
         an area left with nothing, and weights that do not add up to 100% are each said in words; while the weights are wrong the comparison with the plan is held back. */
      const names = c.R.map((x) => x[0].trim().toLowerCase()), dup = c.R.map((x) => x[0]).filter((a, i) => names.indexOf(a.trim().toLowerCase()) !== i);
      const noMark = c.R.filter((x) => x[3] > 0 && x[2] === 0), noQ = c.R.filter((x) => x[2] > 0 && x[3] === 0), nothing = c.R.filter((x) => x[1] > 0 && x[2] === 0 && x[3] === 0);
      const list = (a, f) => esc(a.map(f).join('; '));
      const warn = [];
      if (dup.length) warn.push('<b>An area is listed twice.</b> ' + esc(dup.join('; ')) + '. Merge the lines or rename one: the paper check matches areas by name, whatever the capitals or spaces.');
      if (c.q > c.tot && c.tot > 0) warn.push('<b>More questions than marks.</b> ' + c.q + ' questions share ' + c.tot + ' marks, so with whole marks at least ' + (c.q - c.tot) + ' would carry none. Use fewer questions, or write down that questions share a stem, have parts, or carry part marks, if your rules allow it.');
      if (noMark.length) warn.push('<b>A question without marks.</b> ' + list(noMark, (x) => x[0] + ' (' + x[3] + (x[3] === 1 ? ' question' : ' questions') + ', 0 marks)') + '. Give the area marks, make it a named part of another question, or take its question away. Write down which you chose.');
      if (noQ.length) warn.push('<b>Marks without a question.</b> ' + list(noQ, (x) => x[0] + ' (' + x[2] + ' marks)') + (noQ.length === 1 ? ' has' : ' have') + ' marks and no question. Give the area a named part of another question, raise the number of questions, or move its marks. Write down which you chose.');
      if (nothing.length) warn.push('<b>An area with nothing.</b> ' + list(nothing, (x) => x[0] + ' (' + x[1] + '%)') + (nothing.length === 1 ? ' is' : ' are') + ' on the plan and ' + (nothing.length === 1 ? 'gets' : 'get') + ' neither a mark nor a question at this size of paper. Say where it will be assessed instead, or change the paper.');
      const okSum = Math.abs(c.sum - 100) < 0.01;
      $('bpOut').innerHTML = '<div class="scroll"><table class="stack"><thead><tr><th>Area</th><th>Weight</th><th>Marks</th><th>Questions</th></tr></thead><tbody>' +
        c.R.map(([a, w, m, n]) => '<tr><td data-l="Area">' + esc(a) + '</td><td data-l="Weight">' + w + '%</td><td data-l="Marks">' + m + '</td><td data-l="Questions">' + n + '</td></tr>').join('') + '</tbody></table></div>' +
        '<p class="small ' + (okSum ? 'muted' : '') + '" style="margin:8px 0 12px">' + (okSum ? 'The weights add up to 100%.' : '<b>The weights add up to ' + c.sum + '%, not 100%.</b> Until they do, the marks and questions below are shared in proportion to the weights as typed, and no comparison with the plan is made. Adjust them before you set the paper.') + ' Marks and questions are whole numbers that add up to the totals (the largest remainder method).' + (okSum && c.q && c.worst[1] >= 0.5 ? ' With ' + c.q + ' questions, the share of questions differs from the plan by up to ' + (Math.round(c.worst[1] * 10) / 10) + ' percentage points (' + esc(c.worst[0]) + '); change the number of questions or the weights if that matters.' : '') + ' Check every paper against this table before you use it.</p>' +
        (warn.length ? '<div class="note warn" id="bpWarn" style="margin:0 0 12px">' + warn.map((w) => '<p style="margin:0 0 6px">' + w + '</p>').join('') + '</div>' : '') + '<div class="row" style="margin:0 0 8px"><button type="button" class="small" id="bpCheck">Check a paper against this blueprint</button></div>';
      lastWarn = warn.map((w) => w.replace(/<[^>]+>/g, ''));
      D.store.set('blueprint', { total: $('bpTotal').value, q: $('bpQ').value, areas: $('bpAreas').value });
    };
    $('bpBox').addEventListener('input', paint);
    $('bpBox').addEventListener('click', (e) => { if (e.target.id !== 'bpCheck') return; const pw = $('pcW'); if (!pw) return; pw.value = calc().R.map(([a, w]) => a + ', ' + w).join('\n'); pw.dispatchEvent(new Event('input', { bubbles: true })); pw.scrollIntoView({ block: 'center' }); D.toast('The areas and weights are now in the paper check'); });
    const blocks = () => { const c = calc(); return [{ h: 1, t: 'Blueprint for an internal assessment' }, { kv: ['Total marks', String(c.tot)] }, { kv: ['Questions', String(c.q)] }].concat(c.R.map(([a, w, m, n]) => ({ li: a + ': ' + w + '% of the syllabus, ' + m + ' marks, ' + n + (n === 1 ? ' question' : ' questions') })), [{ p: 'Weights add up to ' + c.sum + '%.' }], (paint(), lastWarn).map((w) => ({ p: 'To settle: ' + w }))); };
    $('bpWord').addEventListener('click', () => D.saveFile('Assessment blueprint.docx', D.docx(blocks())));
    $('bpCopy').addEventListener('click', () => D.copy(asText(blocks())));
    paint();
  }
}
