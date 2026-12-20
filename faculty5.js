/* Department Without Walls: Faculty Edition. Builders and registers for teaching, supervision, assessment, the department and
   your own learning. Each runs only on the page that holds it. What is kept stays on this device. Data: fdata3.js and fdata4.js. */
{
  const D = window.DWW;
  if (D) {
    const $ = (id) => document.getElementById(id);
    const esc = D.esc;
    const today = D.iso(D.today());
    const fmtD = (v) => (v && D.parseD(v) ? D.fmt(D.parseD(v)) : '');
    const asText = (b) => (D.asText ? D.asText(b) : b.map((x) => x.p || x.t || (x.kv ? x.kv.join(': ') : x.li)).join('\n'));
    const FOOT = { p: 'From Department Without Walls: Faculty Edition. Your department\'s practice comes first. No patient identifiers.' };
    const opt = (list, cur) => list.map((o) => { const v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('');
    const lines = (t) => String(t || '').split('\n').map((s) => s.trim()).filter(Boolean);
    const idBad = (t) => (D.idCheck ? D.idCheck(t) : false);
    const word = (name, b) => D.saveFile(name + '.docx', D.docx(b.concat([FOOT])));
    const T = window.DWWF_T || {};

    /* ======================= teaching: plan a session in five minutes ======================= */
    if ($('sbBox')) {
      const S = D.store.get('sb', null) || {};
      $('sbBox').innerHTML = '<div class="fform"><div class="fgrid">' +
        '<div class="field"><label for="sbTopic">Topic</label><input id="sbTopic" autocomplete="off" value="' + esc(S.topic || '') + '" placeholder="For example: the mental status examination"></div>' +
        '<div class="field"><label for="sbStage">Residents\' stage</label><select id="sbStage">' + opt([['1', 'First year'], ['2', 'Second year'], ['3', 'Third year'], ['m', 'Mixed years']], S.stage || '1') + '</select></div>' +
        '<div class="field"><label for="sbTime">Time you have</label><select id="sbTime">' + opt([['5', '5 minutes'], ['15', '15 minutes'], ['30', '30 minutes'], ['60', '60 minutes']], S.time || '15') + '</select></div>' +
        '<div class="field"><label for="sbN">Number of residents</label><input id="sbN" type="number" min="1" max="60" value="' + esc(S.n || '4') + '"></div>' +
        '<div class="field"><label for="sbFmt">Format</label><select id="sbFmt">' + opt([['case', 'Case discussion'], ['bed', 'At the bedside or in OPD'], ['sem', 'Seminar'], ['jc', 'Journal club'], ['skill', 'Skills practice'], ['role', 'Role-play']], S.fmt || 'case') + '</select></div>' +
        '<div class="field"><label for="sbFac">What you have</label><select id="sbFac">' + opt([['none', 'Nothing but a room'], ['board', 'A whiteboard'], ['proj', 'A projector'], ['sp', 'A colleague or volunteer to play a patient']], S.fac || 'board') + '</select></div>' +
        '<div class="field" style="grid-column:1/-1"><label for="sbObj">What residents should be able to do by the end<span class="hint">One to three lines. Start each with a verb: describe, distinguish, perform, explain, decide</span></label><textarea id="sbObj" style="min-height:70px">' + esc(S.obj || '') + '</textarea></div></div>' +
        '<div class="row"><button type="button" class="primary" id="sbMake">Make the plan</button></div>' +
        '<div class="field" style="margin-top:12px"><label for="sbOut">Your plan<span class="hint">Edit it freely: it is a starting point</span></label><textarea id="sbOut" style="min-height:260px"></textarea></div>' +
        '<div class="row"><button type="button" id="sbWord">Download Word file</button><button type="button" id="sbCopy">Copy</button></div></div>';
      const make = () => {
        const g = (k) => ($('sb' + k).value || '').trim();
        const t = +g('Time'), fmt = g('Fmt'), stage = g('Stage'), n = +g('N') || 1, topic = g('Topic') || 'the topic', fac = g('Fac');
        D.store.set('sb', { topic: g('Topic'), stage, time: String(t), n: String(n), fmt, fac, obj: g('Obj') });
        const objs = lines(g('Obj'));
        const plan = (T.session && T.session(t, fmt, { topic, stage, n, fac, objs })) || [];
        const head = ['SESSION PLAN: ' + topic.toUpperCase(), 'Residents: ' + ({ 1: 'first year', 2: 'second year', 3: 'third year', m: 'mixed years' }[stage]) + ', ' + n + '. Time: ' + t + ' minutes.', '', 'By the end, residents should be able to:'].concat(objs.length ? objs.map((o) => '- ' + o) : ['- (write one to three objectives above)'], ['', 'PLAN']);
        $('sbOut').value = head.concat(plan).join('\n');
        D.autogrow($('sbBox'));
      };
      $('sbMake').addEventListener('click', make);
      $('sbCopy').addEventListener('click', () => { if (idBad($('sbOut').value)) { D.toast('Remove the ID-like number first'); return; } D.copy($('sbOut').value); });
      $('sbWord').addEventListener('click', () => { if (idBad($('sbOut').value)) { D.toast('Remove the ID-like number first'); return; } word('Session plan ' + ($('sbTopic').value || '').replace(/[^\w\s]/g, ' ').trim().slice(0, 40), lines($('sbOut').value).map((l) => (/^[A-Z ,:]+$/.test(l) && l.length > 3 ? { h: 2, t: l } : /^- /.test(l) ? { li: l.slice(2) } : { p: l }))); });
    }

    /* ======================= teaching: one session, eight uses ======================= */
    if ($('ruBox')) {
      const S = D.store.get('ru', null) || {};
      const F = [['Topic', 'Topic', 'input', 'For example: diagnostic formulation'], ['Msg', 'The one message', 'input', 'The sentence you want remembered'], ['Pts', 'Three key points, one on each line', 'area', ''], ['Case', 'A short fictional case, one or two lines', 'area', ''], ['Mis', 'A common misconception', 'input', ''], ['Adv', 'A question for an advanced resident', 'input', '']];
      $('ruBox').innerHTML = '<div class="fform"><div class="fgrid">' + F.map(([k, l, t, ph]) => '<div class="field"' + (t === 'area' ? ' style="grid-column:1/-1"' : '') + '><label for="ru' + k + '">' + esc(l) + '</label>' + (t === 'area' ? '<textarea id="ru' + k + '" style="min-height:70px">' + esc(S[k] || '') + '</textarea>' : '<input id="ru' + k + '" autocomplete="off" value="' + esc(S[k] || '') + '" placeholder="' + esc(ph) + '">') + '</div>').join('') + '</div>' +
        '<div class="row"><button type="button" class="primary" id="ruMake">Make the eight versions</button><button type="button" id="ruEx">Fill a fictional example</button></div><div id="ruOut" style="margin-top:12px"></div></div>';
      let last = [];
      const make = () => {
        const g = (k) => ($('ru' + k).value || '').trim(), o = {}; F.forEach(([k]) => { o[k] = g(k); }); D.store.set('ru', o);
        if (!o.Topic || !o.Msg) { $('ruOut').innerHTML = '<p class="muted">Add at least the topic and the one message.</p>'; return; }
        if (idBad(Object.values(o).join(' '))) { $('ruOut').innerHTML = '<p class="flagbad">That looks like a hospital or ID number. Remove it.</p>'; return; }
        const pts = lines(o.Pts);
        last = (T.reuse ? T.reuse(o, pts) : []);
        $('ruOut').innerHTML = last.map((s) => '<details><summary>' + esc(s.t) + ' <span class="small muted">(' + esc(s.time) + ')</span></summary><div>' + s.body.map((l) => '<p>' + esc(l) + '</p>').join('') + '</div></details>').join('') +
          '<div class="row" style="margin-top:12px"><button type="button" id="ruWord">Download all as Word</button><button type="button" id="ruCopy">Copy all</button></div>';
        $('ruWord').addEventListener('click', () => word('Reusable session ' + o.Topic.replace(/[^\w\s]/g, ' ').slice(0, 40), [{ h: 1, t: 'One session, eight uses: ' + o.Topic }].concat(...last.map((s) => [{ h: 2, t: s.t + ' (' + s.time + ')' }].concat(s.body.map((l) => ({ p: l })))))));
        $('ruCopy').addEventListener('click', () => D.copy(last.map((s) => s.t.toUpperCase() + ' (' + s.time + ')\n' + s.body.join('\n')).join('\n\n')));
      };
      $('ruMake').addEventListener('click', make);
      $('ruEx').addEventListener('click', () => { const E = T.reuseExample || {}; F.forEach(([k]) => { $('ru' + k).value = E[k] || ''; }); make(); });
    }

    /* ======================= teaching: write an objective ======================= */
    if ($('loBox')) {
      const V = T.verbs || [];
      $('loBox').innerHTML = '<div class="fform"><div class="fgrid">' +
        '<div class="field"><label for="loWho">Who</label><select id="loWho">' + opt(['First-year residents', 'Second-year residents', 'Third-year residents', 'All residents', 'Medical students in the posting']) + '</select></div>' +
        '<div class="field"><label for="loVerb">Will be able to</label><select id="loVerb">' + V.map((g) => '<optgroup label="' + esc(g[0]) + '">' + g[1].map((v) => '<option>' + esc(v) + '</option>').join('') + '</optgroup>').join('') + '</select></div>' +
        '<div class="field" style="grid-column:1/-1"><label for="loWhat">What<span class="hint">For example: the mental status findings of a patient with mania</span></label><input id="loWhat" autocomplete="off"></div>' +
        '<div class="field"><label for="loCond">In what situation<span class="hint">Optional. For example: with a real patient on the ward</span></label><input id="loCond" autocomplete="off"></div>' +
        '<div class="field"><label for="loStd">To what standard<span class="hint">Optional. For example: covering all eight domains</span></label><input id="loStd" autocomplete="off"></div></div>' +
        '<p id="loOut" class="rule" style="font-size:17px" aria-live="polite"></p><p id="loLvl" class="small muted"></p><div class="row"><button type="button" class="small" id="loCopy">Copy</button></div></div>';
      const paint = () => {
        const v = $('loVerb').value, w = $('loWhat').value.trim(), c = $('loCond').value.trim(), s = $('loStd').value.trim();
        $('loOut').textContent = $('loWho').value + ' will be able to ' + v + ' ' + (w || '...') + (c ? ', ' + c : '') + (s ? ', ' + s : '') + '.';
        const g = V.find((x) => x[1].indexOf(v) >= 0); $('loLvl').textContent = g ? 'Level: ' + g[0] + '. ' + (g[2] || '') : '';
      };
      $('loBox').addEventListener('input', paint); $('loBox').addEventListener('change', paint);
      $('loCopy').addEventListener('click', () => D.copy($('loOut').textContent));
      paint();
    }

    /* ======================= supervision: one resident's supervision plan ======================= */
    if ($('smBox')) {
      const ACT = T.matrixActs || [], LV = T.levels || [], EV = T.evidence || [];
      let ALL = D.store.get('smatrix', null) || {};
      const who = () => ($('smRes').value || '').trim().toUpperCase();
      $('smBox').innerHTML = '<div class="fform"><div class="fgrid">' +
        '<div class="field"><label for="smRes">Resident (initials)</label><input id="smRes" autocomplete="off" maxlength="6" list="smList"><datalist id="smList"></datalist></div>' +
        '<div class="field"><label for="smYear">Year</label><select id="smYear">' + opt(['', 'First', 'Second', 'Third']) + '</select></div>' +
        '<div class="field"><label for="smPost">Posting or setting</label><input id="smPost" autocomplete="off" placeholder="For example: ward, emergency, CL"></div>' +
        '<div class="field"><label for="smBy">Supervising consultant</label><input id="smBy" autocomplete="off"></div></div>' +
        '<div class="scroll"><table class="stack mtx"><thead><tr><th>Activity</th><th>Supervision now</th><th>Evidence so far</th><th>Review by</th></tr></thead><tbody>' +
        ACT.map((a, i) => '<tr><td data-l="Activity">' + esc(a[0]) + (a[1] ? '<br><span class="small muted">' + esc(a[1]) + '</span>' : '') + '</td><td data-l="Supervision now"><select data-r="' + i + '" data-c="l" aria-label="Supervision for ' + esc(a[0]) + '">' + opt([['', 'Not decided']].concat(LV)) + '</select></td>' +
          '<td data-l="Evidence so far"><select data-r="' + i + '" data-c="e" aria-label="Evidence for ' + esc(a[0]) + '">' + opt([['', 'Not recorded']].concat(EV)) + '</select></td><td data-l="Review by"><input type="date" data-r="' + i + '" data-c="d" aria-label="Review date for ' + esc(a[0]) + '"></td></tr>').join('') +
        '</tbody></table></div><p class="small muted" style="max-width:80ch">Only "Observed by me directly" is your own observation. Notes, a discussion and the team\'s reports are evidence you have read or heard; a resident\'s own report is not verified until someone has checked it; and a simulation is practice, not clinical work.</p><p class="small" role="status" id="smMsg"></p>' +
        '<div class="row"><button type="button" class="primary" id="smSave">Save on this device</button><button type="button" id="smWord">Download Word file</button><button type="button" id="smCopy">Copy</button><button type="button" id="smDel">Delete this resident\'s plan</button></div></div>';
      const list = () => { $('smList').innerHTML = Object.keys(ALL).map((k) => '<option value="' + esc(k) + '">').join(''); };
      const read = () => { const o = { year: $('smYear').value, post: $('smPost').value.trim(), by: $('smBy').value.trim(), rows: {} }; $('smBox').querySelectorAll('[data-r]').forEach((el) => { const r = el.dataset.r; o.rows[r] = o.rows[r] || {}; o.rows[r][el.dataset.c] = el.value; }); return o; };
      const fill = (o) => { o = o || { rows: {} }; $('smYear').value = o.year || ''; $('smPost').value = o.post || ''; $('smBy').value = o.by || ''; $('smBox').querySelectorAll('[data-r]').forEach((el) => { el.value = ((o.rows || {})[el.dataset.r] || {})[el.dataset.c] || ''; }); };
      $('smRes').addEventListener('change', () => { fill(ALL[who()]); $('smMsg').textContent = ALL[who()] ? 'Opened the saved plan for ' + who() + '.' : ''; });
      const blocks = () => { const o = read(); const b = [{ h: 1, t: 'Supervision plan: ' + (who() || 'resident') }, { kv: ['Year', o.year] }, { kv: ['Posting or setting', o.post] }, { kv: ['Supervising consultant', o.by] }, { kv: ['Date', D.fmt(D.today())] }];
        ACT.forEach((a, i) => { const r = o.rows[i] || {}; const l = (LV.find((x) => x[0] === r.l) || [0, 'Not decided'])[1], e = (EV.find((x) => x[0] === r.e) || [0, 'Not recorded'])[1]; b.push({ li: a[0] + ': ' + l + '. Evidence: ' + e + (r.d ? '. Review by ' + fmtD(r.d) : '') }); });
        b.push({ p: 'This plan records the supervising consultant\'s decision for now, based on observed performance, the complexity of the work, patient safety and the department\'s rules. It does not grant clinical privileges or permit unsupervised practice, and it is reviewed as the resident develops.' }); return b; };
      $('smSave').addEventListener('click', () => { if (!who()) { $('smMsg').textContent = 'Add the resident\'s initials first.'; $('smRes').focus(); return; } if (idBad($('smPost').value)) { $('smMsg').textContent = 'Remove the ID-like number first.'; return; } ALL[who()] = read(); D.store.set('smatrix', ALL); list(); $('smMsg').textContent = 'Saved on this device.'; });
      $('smWord').addEventListener('click', () => word('Supervision plan ' + (who() || 'resident'), blocks()));
      $('smCopy').addEventListener('click', () => D.copy(asText(blocks())));
      $('smDel').addEventListener('click', async () => { if (!who() || !ALL[who()]) { D.toast('Nothing saved for these initials'); return; } if (await D.confirmBox('Delete this plan?', 'The saved plan for ' + who() + ' will be removed from this device.', 'Delete')) { delete ALL[who()]; D.store.set('smatrix', ALL); list(); fill(null); } });
      list();
    }

    /* ======================= assessment: from what you see to what the resident practises ======================= */
    if ($('lpBox')) {
      const LOOP = window.DWWF_LOOP || [];
      $('lpBox').innerHTML = '<div class="field" style="max-width:520px"><label for="lpPick">What did you notice?</label><select id="lpPick">' + LOOP.map((x, i) => '<option value="' + i + '">' + esc(x.t) + '</option>').join('') + '</select></div><div id="lpOut" aria-live="polite"></div>';
      const paint = () => {
        const x = LOOP[+$('lpPick').value]; if (!x) return;
        const sec = (h, a) => '<h4>' + esc(h) + '</h4><ul>' + a.map((l) => '<li>' + esc(l) + '</li>').join('') + '</ul>';
        $('lpOut').innerHTML = '<div class="grid2" style="align-items:start"><div class="panel">' + sec('1. Observe', x.observe) + sec('2. Understand the learning need', x.understand) + '</div><div class="panel">' + sec('3. Teach and give feedback', x.teach) + sec('4. The resident practises', x.practise) +
          (x.pg ? '<p class="small"><a class="pg" target="_blank" rel="noopener" href="' + esc((D.CFG && D.CFG.pg ? D.CFG.pg : '') + x.pg[1]) + '">' + esc(x.pg[0]) + '</a> in the PG version: give the resident this link. Nothing is shared between the two sites.</p>' : '') + '</div></div>' +
          '<div class="panel" style="margin-top:14px">' + sec('5. Look again', x.again) + '</div>';
      };
      $('lpPick').addEventListener('change', paint); paint();
    }

    /* ======================= exams: does this paper cover the syllabus? ======================= */
    if ($('pcBox')) {
      const S = D.store.get('pc', null) || {};
      const DEF_W = (T.paperDomains || []).map((d) => d[0] + ', ' + d[1]).join('\n');
      const LEV = ['Recall', 'Understanding', 'Application', 'Analysis', 'Evaluation'];
      $('pcBox').innerHTML = '<div class="fform"><div class="grid2" style="align-items:start"><div class="field"><label for="pcW">Intended share of marks<span class="hint">One area on each line, a comma, and its share in per cent. Use your university\'s pattern</span></label><textarea id="pcW" style="min-height:220px">' + esc(S.w || DEF_W) + '</textarea></div>' +
        '<div class="field"><label for="pcQ">The questions in the paper<span class="hint">One on each line: question number, area, level, marks. For example: 3, Clinical psychiatry, Application, 10</span></label><textarea id="pcQ" style="min-height:220px" placeholder="1, Foundation sciences, Understanding, 10">' + esc(S.q || '') + '</textarea></div></div>' +
        '<p class="small muted">Levels: ' + LEV.join(', ') + '. Areas must match the names on the left.</p><div id="pcOut" aria-live="polite"></div><div class="row"><button type="button" id="pcWord">Download Word file</button><button type="button" id="pcEx">Fill a fictional example</button></div></div>';
      const W = () => lines($('pcW').value).map((l) => { const m = l.match(/^(.*?)[,\t]\s*(\d+(?:\.\d+)?)\s*%?$/); return m ? [m[1].trim(), +m[2]] : null; }).filter(Boolean);
      const Q = () => lines($('pcQ').value).map((l) => { const p = l.split(/\s*,\s*/); return p.length >= 4 ? { n: p[0], a: p[1], lv: p[2], m: p[3] === '' ? NaN : Number(p[3]) } : null; }).filter(Boolean);   /* Faculty 0.22: marks and levels checked */
      const calc = () => {
        const w = W(), q0 = Q(), badm = q0.filter((x) => !(isFinite(x.m) && x.m >= 0)), q = q0.filter((x) => isFinite(x.m) && x.m >= 0), tot = q.reduce((s, x) => s + x.m, 0) || 0, rows = w.map(([a, p]) => { const got = q.filter((x) => x.a.toLowerCase() === a.toLowerCase()).reduce((s, x) => s + x.m, 0); return { a, p, got, gp: tot ? Math.round(got / tot * 1000) / 10 : 0 }; });
        const stray = q.filter((x) => !w.some(([a]) => a.toLowerCase() === x.a.toLowerCase()));
        const lv = LEV.map((l) => [l, q.filter((x) => x.lv.toLowerCase() === l.toLowerCase()).reduce((s, x) => s + x.m, 0)]);
        const unk = q.filter((x) => !LEV.some((l) => l.toLowerCase() === String(x.lv).toLowerCase())), unkM = unk.reduce((s, x) => s + x.m, 0);
        return { w, q, tot, rows, stray, lv, unk, unkM, badm, wsum: w.reduce((s, x) => s + x[1], 0) };
      };
      const paint = () => {
        const c = calc(); D.store.set('pc', { w: $('pcW').value, q: $('pcQ').value });
        if (!c.q.length) { $('pcOut').innerHTML = '<p class="muted">Add the questions to see the coverage.</p>'; return; }
        const flag = (r) => (r.p > 0 && r.got === 0 ? '<span class="flagbad">Missing</span>' : r.gp > r.p * 1.5 && r.gp - r.p >= 5 ? '<span class="flag">Over-represented</span>' : r.gp < r.p * 0.5 && r.p - r.gp >= 5 ? '<span class="flag">Under-represented</span>' : 'Close to plan');
        $('pcOut').innerHTML = '<div class="scroll"><table class="stack"><thead><tr><th>Area</th><th class="num">Planned</th><th class="num">In the paper</th><th>Check</th></tr></thead><tbody>' +
          c.rows.map((r) => '<tr><td data-l="Area">' + esc(r.a) + '</td><td data-l="Planned" class="num">' + r.p + '%</td><td data-l="In the paper" class="num">' + r.gp + '% (' + r.got + ' marks)</td><td data-l="Check">' + flag(r) + '</td></tr>').join('') + '</tbody></table></div>' +
          '<p class="small">' + c.tot + ' marks in all. ' + (c.wsum === 100 ? '' : '<b>The planned shares add up to ' + c.wsum + '%, not 100%.</b> ') + (c.unk.length ? '<b class="badtext">' + c.unkM + ' marks unclassified.</b> ' + c.unk.map((x) => 'Question ' + esc(x.n) + ' ("' + esc(x.lv) + '")').join(', ') + (c.unk.length === 1 ? ' names a level' : ' name levels') + ' not on the list. The balance by level is held back until every question has one of the levels.' : 'By level: ' + c.lv.map(([l, m]) => esc(l) + ' ' + (c.tot ? Math.round(m / c.tot * 100) : 0) + '%').join(', ') + '.' +
          (c.lv[0][1] / (c.tot || 1) > 0.5 ? ' <span class="flag">More than half the marks test recall.</span>' : '')) + '</p>' + (c.badm.length ? '<p class="small"><b class="badtext">These lines have marks that are not a number</b>, and are left out until corrected: ' + c.badm.map((x) => esc(x.n)).join(', ') + '.</p>' : '') +
          (c.stray.length ? '<p class="small flagbad">These questions name an area that is not on the plan: ' + c.stray.map((x) => esc(x.n)).join(', ') + '.</p>' : '') +
          '<p class="small muted">A check of balance, not of quality. Read each question with the quality checker below, and keep real papers in your university\'s secure system, not here.</p>';
      };
      $('pcBox').addEventListener('input', paint);
      $('pcEx').addEventListener('click', () => { $('pcQ').value = (T.paperExample || []).join('\n'); paint(); });
      $('pcWord').addEventListener('click', () => { const c = calc(); word('Paper coverage check', [{ h: 1, t: 'Paper coverage check' }, { p: c.tot + ' marks in all.' }].concat(c.rows.map((r) => ({ li: r.a + ': planned ' + r.p + '%, in the paper ' + r.gp + '% (' + r.got + ' marks)' })), [{ h: 2, t: 'By level' }], c.lv.map(([l, m]) => ({ li: l + ': ' + m + ' marks' })))); });
      paint();
    }

    /* ======================= exams: item analysis after a local test ======================= */
    if ($('iaBox')) {
      $('iaBox').innerHTML = '<div class="fform"><div class="field"><label for="iaData">Marks, pasted from a spreadsheet<span class="hint">First row: a heading, then the question names. Each next row: a candidate code (never a name), then the marks. Commas or tabs.</span></label><textarea id="iaData" style="min-height:180px" placeholder="Code, Q1, Q2, Q3\nA1, 1, 0, 1\nA2, 1, 1, 0"></textarea></div>' +
        '<div class="field" style="max-width:420px"><label for="iaMax">Full marks for each question<span class="hint">One number for all, or one per question separated by commas</span></label><input id="iaMax" value="1" autocomplete="off"></div><div class="field" style="max-width:420px"><label for="iaBlank">A blank mark means<span class="hint">Decide before you analyse: a mark left blank by mistake is not the same as a zero</span></label><select id="iaBlank"><option value="stop">Stop and show me the blanks</option><option value="zero">The candidate scored zero</option><option value="drop">Leave that candidate out</option></select></div>' +
        '<div class="row"><button type="button" class="primary" id="iaRun">Analyse</button><button type="button" id="iaEx">Fill fictional marks</button></div><div id="iaOut" aria-live="polite" style="margin-top:12px"></div>' +
        '<p class="small muted">Nothing here is kept. Use candidate codes, and only for internal or formative tests.</p></div>';
      const run = () => {   /* Faculty 0.22: marks are checked, blanks need a decision, and tied totals never decide a group by their order */
        const out = $('iaOut'), raw = $('iaData').value.trim();
        const rows = raw ? raw.split(/\n+/).map((l) => l.split(/[,\t]/).map((s) => s.trim())) : [];
        if (rows.length < 4 || rows[0].length < 2) { out.innerHTML = '<p class="muted">Add a heading row and at least three candidates.</p>'; return; }
        if (rows.some((r) => /[a-z]{3,}\s+[a-z]{3,}/i.test(r[0]))) { out.innerHTML = '<p class="flagbad">The first column looks like names. Use candidate codes instead.</p>'; return; }
        const items = rows[0].slice(1);
        /* PG 0.31 and Faculty 0.23: the table is checked before any mark is read: every question named, every candidate once, no marks without a question */
        const shape = [];
        items.forEach((it, i) => { if (!it) shape.push('The question in column ' + (i + 2) + ' has no name in the first row.'); });
        items.forEach((it, i) => { if (it && items.findIndex((z) => z.toLowerCase() === it.toLowerCase()) !== i) shape.push('Two questions are both called ' + it + '.'); });
        const seenCode = {};
        rows.slice(1).forEach((r, ri) => {
          const code = (r[0] || '').toLowerCase(), n = ri + 2;
          if (!code) shape.push('Row ' + n + ' has no candidate code.');
          else if (seenCode[code]) shape.push('Rows ' + seenCode[code] + ' and ' + n + ' share the candidate code ' + r[0] + '. Each candidate needs a code of their own.');
          else seenCode[code] = n;
          const extra = r.slice(items.length + 1).filter((c) => c !== '').length;
          if (extra) shape.push('Row ' + n + (r[0] ? ' (' + r[0] + ')' : '') + ' has ' + (r.length - 1) + ' marks for ' + items.length + ' named ' + (items.length === 1 ? 'question' : 'questions') + '.');
        });
        if (shape.length) { out.innerHTML = '<p class="note warn"><b>Correct the table first.</b> Nothing has been analysed.</p><ul class="small">' + shape.slice(0, 12).map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' + (shape.length > 12 ? '<p class="small">And ' + (shape.length - 12) + ' more.</p>' : ''); return; }
        const mx = $('iaMax').value.split(/[,\s]+/).filter(Boolean).map(Number);
        if (!mx.length || mx.some((x) => !(x > 0)) || (mx.length > 1 && mx.length !== items.length)) { out.innerHTML = '<p class="flagbad">Full marks: give one number above 0 for all the questions, or one for each of the ' + items.length + ' questions.</p>'; return; }
        const maxOf = (i) => (mx.length > 1 ? mx[i] : mx[0]), errs = [], blanks = [];
        let C = rows.slice(1).map((r, ri) => ({ id: r[0] || 'row ' + (ri + 2), m: items.map((it, i) => {
          const cell = r[i + 1] === undefined ? '' : r[i + 1];
          if (cell === '') { blanks.push((r[0] || 'row ' + (ri + 2)) + ', ' + it); return null; }
          const x = Number(cell);
          if (!isFinite(x)) errs.push((r[0] || 'row ' + (ri + 2)) + ', ' + it + ': "' + cell + '" is not a number');
          else if (x < 0 || x > maxOf(i)) errs.push((r[0] || 'row ' + (ri + 2)) + ', ' + it + ': ' + x + ' is outside 0 to ' + maxOf(i));
          return x;
        }) }));
        const list = (a) => '<ul class="small">' + a.slice(0, 12).map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' + (a.length > 12 ? '<p class="small">And ' + (a.length - 12) + ' more.</p>' : '');
        if (errs.length) { out.innerHTML = '<p class="note warn"><b>Correct these marks first.</b> Nothing has been analysed.</p>' + list(errs); return; }
        const pol = $('iaBlank').value;
        if (blanks.length && pol === 'stop') { out.innerHTML = '<p class="note warn"><b>' + blanks.length + (blanks.length === 1 ? ' mark is blank.' : ' marks are blank.') + '</b> A blank may be a missed answer or a mark not entered. Fill them in, or choose above what a blank means, then analyse again.</p>' + list(blanks); return; }
        if (pol === 'zero') C.forEach((c) => { c.m = c.m.map((x) => (x === null ? 0 : x)); });
        if (pol === 'drop') C = C.filter((c) => c.m.every((x) => x !== null));
        if (C.length < 3) { out.innerHTML = '<p class="muted">Fewer than three candidates with complete marks are left.</p>'; return; }
        C.forEach((c) => { c.t = c.m.reduce((a, b) => a + b, 0); });
        const k = Math.max(1, Math.round(C.length * 0.27)), tot = C.map((c) => c.t).sort((a, b) => b - a), hiCut = tot[k - 1], loCut = tot[tot.length - k];
        const up = C.filter((c) => c.t >= hiCut), lo = C.filter((c) => c.t <= loCut), sep = hiCut > loCut;
        const res = items.map((it, i) => { const mean = (g) => g.reduce((a, c) => a + c.m[i], 0) / g.length; const p = mean(C) / maxOf(i) * 100; const d = sep ? (mean(up) - mean(lo)) / maxOf(i) : null; return { it, p: Math.round(p), d: d === null ? null : Math.round(d * 100) / 100 }; });
        const note = (r) => [r.p < 30 ? 'Hard: check the key, the wording and whether it was taught' : r.p > 80 ? 'Easy: fine for core knowledge, weak at separating' : '', r.d === null ? '' : r.d < 0 ? 'Negative: stronger candidates did worse. Check the key first' : r.d < 0.2 ? 'Separates poorly' : ''].filter(Boolean).join('. ');
        const partial = mx.some((x) => x > 1), tiny = sep && (up.length < 2 || lo.length < 2);
        out.innerHTML = '<p class="small" id="iaRead">Read as ' + C.length + ' candidates and ' + items.length + (items.length === 1 ? ' question' : ' questions') + ' (' + esc(items.slice(0, 8).join(', ')) + (items.length > 8 ? ', and ' + (items.length - 8) + ' more' : '') + '), full marks ' + esc(mx.join(', ')) + (mx.length === 1 && items.length > 1 ? ' each' : '') + '.</p>' +
          (tiny ? '<p class="note warn"><b>Each comparison group holds one candidate.</b> A discrimination figure from two people moves with a single answer. Read the answers themselves, and treat the figures below as a description of this small group only.</p>' : '') +
          (sep ? '' : '<p class="note warn"><b>Discrimination cannot be estimated from these scores.</b> The totals do not separate an upper and a lower group: the same candidates would be in both. Difficulty is still shown.</p>') +
          '<div class="scroll"><table class="stack iaquest"><thead><tr><th>Question</th><th class="num">' + (partial ? 'Mean mark, as per cent of full marks' : 'Difficulty (per cent correct)') + '</th><th class="num">Discrimination</th><th>Look at</th></tr></thead><tbody>' +
          res.map((r) => '<tr><td data-l="Question">' + esc(r.it) + '</td><td data-l="Difficulty" class="num">' + r.p + '%</td><td data-l="Discrimination" class="num">' + (r.d === null ? 'Not estimable' : r.d.toFixed(2)) + '</td><td data-l="Look at">' + (note(r) ? '<span class="flag">' + esc(note(r)) + '</span>' : 'Nothing unusual') + '</td></tr>').join('') + '</tbody></table></div>' +
          '<p class="small muted">' + C.length + ' candidates. ' + (sep ? 'The upper group is everyone with a total of ' + hiCut + ' or more (' + up.length + '), and the lower group everyone with ' + loCut + ' or less (' + lo.length + ')' + (up.length > k || lo.length > k ? ': candidates tied at the edge of a group are all kept together, so the groups are larger than the usual 27% (' + k + ')' : ', about 27% each') + '. ' : '') +
          (blanks.length ? (pol === 'zero' ? (blanks.length === 1 ? 'One blank mark was counted as zero. ' : blanks.length + ' blank marks were counted as zero. ') : 'Candidates with blank marks were left out. ') : '') +
          'The order of the rows never changes the result. Many teachers treat 30 to 70% correct and a discrimination above about 0.25 as good working ranges for single-best-answer questions; with small groups these numbers move a lot, so use them to decide what to reread, not to judge a question alone.</p>';
      };
      $('iaRun').addEventListener('click', run);
      $('iaEx').addEventListener('click', () => { $('iaData').value = (T.iaExample || []).join('\n'); $('iaMax').value = '1'; run(); });
    }

    /* ======================= exams: an OSCE circuit ======================= */
    if ($('mrBox')) {
      const S = D.store.get('mr', null) || {};
      $('mrBox').innerHTML = '<div class="fform"><div class="fgrid"><div class="field"><label for="mrCand">Candidate codes, one on each line</label><textarea id="mrCand" style="min-height:120px">' + esc(S.c || '') + '</textarea></div>' +
        '<div class="field"><label for="mrSt">Stations, one on each line<span class="hint">Station name, then a comma and the examiner\'s initials</span></label><textarea id="mrSt" style="min-height:120px">' + esc(S.s || '') + '</textarea></div>' +
        '<div class="field"><label for="mrStart">Start time</label><input id="mrStart" type="time" value="' + esc(S.t || '09:30') + '"></div><div class="field"><label for="mrMin">Minutes at each station</label><input id="mrMin" type="number" min="3" max="40" value="' + esc(S.m || '10') + '"></div>' +
        '<div class="field"><label for="mrGap">Minutes to change stations</label><input id="mrGap" type="number" min="0" max="10" value="' + esc(S.g || '2') + '"></div></div>' +
        '<div class="row"><button type="button" class="primary" id="mrRun">Make the circuit</button><button type="button" id="mrEx">Fill a fictional example</button></div><div id="mrOut" style="margin-top:12px"></div></div>';
      let last = null;
      const run = () => {
        const c = lines($('mrCand').value), st = lines($('mrSt').value).map((l) => { const p = l.split(','); return [p[0].trim(), (p[1] || '').trim()]; });
        D.store.set('mr', { c: $('mrCand').value, s: $('mrSt').value, t: $('mrStart').value, m: $('mrMin').value, g: $('mrGap').value });
        if (!c.length || !st.length) { $('mrOut').innerHTML = '<p class="muted">Add candidates and stations.</p>'; return; }
        if (c.some((x) => /[a-z]{3,}\s+[a-z]{3,}/i.test(x))) { $('mrOut').innerHTML = '<p class="flagbad">Use candidate codes, not names.</p>'; return; }
        const n = Math.max(c.length, st.length), m = +$('mrMin').value || 10, gap = +$('mrGap').value || 0, t0 = ($('mrStart').value || '09:30').split(':').map(Number);
        const at = (r) => { const mins = t0[0] * 60 + t0[1] + r * (m + gap); return String(Math.floor(mins / 60) % 24).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'); };
        const rounds = Array.from({ length: n }, (_, r) => ({ time: at(r), cells: st.map((s, i) => { const ci = (i - r + n * 4) % n; return c[ci] || 'Rest'; }) }));
        last = { st, rounds, n, rest: st.length < n };
        $('mrOut').innerHTML = '<div class="scroll"><table><thead><tr><th>Round</th>' + st.map((s) => '<th>' + esc(s[0]) + (s[1] ? '<br><span class="small muted">' + esc(s[1]) + '</span>' : '') + '</th>').join('') + '</tr></thead><tbody>' +
          rounds.map((r, i) => '<tr><td class="num">' + (i + 1) + '. ' + r.time + '</td>' + r.cells.map((x) => '<td>' + esc(x) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' +
          '<p class="small muted">' + n + ' rounds, ending about ' + at(n) + '. ' + (c.length > st.length ? 'There are more candidates than stations: add rest stations so that no one waits standing.' : c.length < st.length ? 'Some stations will be empty in some rounds.' : '') + ' Plan a break for examiners and role players if it runs past ninety minutes.</p>' +
          '<div class="row"><button type="button" id="mrWord">Download Word file</button></div>';
        $('mrWord').addEventListener('click', () => word('OSCE circuit', [{ h: 1, t: 'OSCE circuit' }].concat(rounds.map((r, i) => ({ li: 'Round ' + (i + 1) + ', ' + r.time + ': ' + st.map((s, j) => s[0] + ' ' + r.cells[j]).join('; ') })))));
      };
      $('mrRun').addEventListener('click', run);
      $('mrEx').addEventListener('click', () => { $('mrCand').value = 'C1\nC2\nC3\nC4\nC5\nC6'; $('mrSt').value = 'History of psychosis, AB\nExplaining lithium, CD\nRisk assessment, EF\nMental status, GH\nCapacity, IJ\nRest'; run(); });
    }

    /* ======================= development: explore a difficulty ======================= */
    if ($('edBox')) {
      const EX = window.DWWF_EXPLORE || [];
      $('edBox').innerHTML = '<div class="field" style="max-width:520px"><label for="edPick">What have you noticed?</label><select id="edPick">' + EX.map((x, i) => '<option value="' + i + '">' + esc(x.t) + '</option>').join('') + '</select></div><div id="edOut" aria-live="polite"></div>';
      const paint = () => {
        const x = EX[+$('edPick').value]; if (!x) return;
        const ul = (a) => '<ul>' + a.map((l) => '<li>' + esc(l) + '</li>').join('') + '</ul>';
        $('edOut').innerHTML = '<div class="grid3" style="align-items:start"><div class="panel"><h4 style="margin-top:0">In the resident\'s learning</h4>' + ul(x.learner) + '</div><div class="panel"><h4 style="margin-top:0">In the teaching</h4>' + ul(x.teaching) + '</div><div class="panel"><h4 style="margin-top:0">In the department</h4>' + ul(x.env) + '</div></div>' +
          '<div class="grid2" style="align-items:start;margin-top:14px"><div class="panel"><h4 style="margin-top:0">Ask the resident</h4>' + ul(x.ask) + '</div><div class="panel"><h4 style="margin-top:0">First steps</h4>' + ul(x.steps) + '</div></div>' +
          '<div class="note warn" style="margin-top:14px"><p><b>Do not conclude</b> ' + esc(x.not) + '</p></div>';
      };
      $('edPick').addEventListener('change', paint); paint();
    }

    /* ======================= research: an agenda for each stage of the thesis ======================= */
    if ($('tmBox')) {
      const AG = window.DWWF_THESIS || [];
      $('tmBox').innerHTML = '<div class="field" style="max-width:420px"><label for="tmStage">Stage of the thesis</label><select id="tmStage">' + AG.map((x, i) => '<option value="' + i + '">' + esc(x.s) + '</option>').join('') + '</select></div><div id="tmOut" class="panel" aria-live="polite"></div>';
      const paint = () => {
        const x = AG[+$('tmStage').value]; if (!x) return;
        $('tmOut').innerHTML = '<h4 style="margin-top:0">Agenda for this meeting</h4><ol>' + x.q.map((q) => '<li>' + esc(q) + '</li>').join('') + '</ol>' +
          (x.expert ? '<p class="note" style="margin-bottom:10px"><b>Bring in a specialist when:</b> ' + esc(x.expert) + '</p>' : '') +
          '<div class="row"><button type="button" class="small" id="tmCopy">Copy the agenda</button></div>';
        $('tmCopy').addEventListener('click', () => D.copy('Thesis meeting: ' + x.s + '\n' + x.q.map((q, i) => (i + 1) + '. ' + q).join('\n')));
      };
      $('tmStage').addEventListener('change', paint); paint();
    }

    /* ======================= department: who carries the teaching? ======================= */
    if ($('wlBox')) {
      const ACTS = T.workActs || [];
      let S = D.store.get('workload', null) || { people: ['AB', 'CD', 'EF'], h: {} };
      const paint = () => {
        $('wlBox').innerHTML = '<div class="fform"><div class="field" style="max-width:520px"><label for="wlPeople">Teachers, by initials, separated by commas</label><input id="wlPeople" autocomplete="off" value="' + esc(S.people.join(', ')) + '"></div>' +
          '<p class="small muted">Hours in a usual week. Include preparation and the time feedback really takes.</p><div class="scroll"><table class="stack"><thead><tr><th>Activity</th>' + S.people.map((p) => '<th>' + esc(p) + '</th>').join('') + '</tr></thead><tbody>' +
          ACTS.map((a, i) => '<tr><td data-l="Activity">' + esc(a) + '</td>' + S.people.map((p) => '<td data-l="' + esc(p) + '"><input type="number" min="0" max="60" step="0.5" style="max-width:6em" data-a="' + i + '" data-p="' + esc(p) + '" aria-label="' + esc(a + ', ' + p) + '" value="' + esc(((S.h[p] || {})[i]) || '') + '"></td>').join('') + '</tr>').join('') +
          '<tr><td data-l="Activity"><b>Total</b></td>' + S.people.map((p) => '<td data-l="' + esc(p) + '" class="num" data-tot="' + esc(p) + '"></td>').join('') + '</tr></tbody></table></div><div id="wlSay" aria-live="polite"></div>' +
          '<div class="row"><button type="button" id="wlWord">Download Word file</button><button type="button" id="wlClear">Clear</button></div></div>';
        sums();
      };
      const sums = () => {
        const tot = S.people.map((p) => ACTS.reduce((s, _, i) => s + (+((S.h[p] || {})[i]) || 0), 0));
        S.people.forEach((p, k) => { const c = $('wlBox').querySelector('[data-tot="' + CSS.escape(p) + '"]'); if (c) c.textContent = tot[k]; });
        const sorted = tot.slice().sort((a, b) => a - b), med = sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : 0, all = tot.reduce((a, b) => a + b, 0);
        const say = [];
        S.people.forEach((p, k) => { if (med > 0 && tot[k] > med * 1.5) say.push(p + ' carries ' + tot[k] + ' hours, well above the middle of the department (' + med + ').'); });
        ACTS.forEach((a, i) => { const col = S.people.map((p) => +((S.h[p] || {})[i]) || 0), sum = col.reduce((x, y) => x + y, 0); const mx = Math.max.apply(null, col); if (sum >= 2 && S.people.length > 2 && mx / sum > 0.6) say.push(a + ': ' + S.people[col.indexOf(mx)] + ' does ' + Math.round(mx / sum * 100) + '% of it.'); });
        $('wlSay').innerHTML = all ? '<p>' + all + ' hours a week across ' + S.people.length + ' teachers.</p>' + (say.length ? '<ul>' + say.map((x) => '<li class="flag">' + esc(x) + '</li>').join('') + '</ul>' : '<p class="muted">No one stands far above the others on these numbers.</p>') +
          '<p class="small muted">Hours are not the same as weight: a thesis in trouble or a resident in difficulty costs more than the hours show. Use this to share work fairly and to ask for protected time, never to rank colleagues.</p>' : '';
      };
      $('wlBox').addEventListener('input', (e) => {
        if (e.target.id === 'wlPeople') return;
        const i = e.target.dataset.a, p = e.target.dataset.p; if (i === undefined) return;
        S.h[p] = S.h[p] || {}; S.h[p][i] = e.target.value; D.store.set('workload', S); sums();
      });
      $('wlBox').addEventListener('change', (e) => { if (e.target.id !== 'wlPeople') return; S.people = e.target.value.split(',').map((x) => x.trim().toUpperCase()).filter(Boolean).slice(0, 12); D.store.set('workload', S); paint(); });
      $('wlBox').addEventListener('click', async (e) => {
        if (e.target.id === 'wlWord') { const b = [{ h: 1, t: 'Teaching load in the department' }, { p: 'Hours in a usual week, by teacher. Prepared ' + D.fmt(D.today()) + '.' }]; S.people.forEach((p) => { b.push({ h: 2, t: p }); ACTS.forEach((a, i) => { const v = (S.h[p] || {})[i]; if (+v) b.push({ li: a + ': ' + v + ' hours' }); }); }); word('Teaching load', b); }
        if (e.target.id === 'wlClear' && await D.confirmBox('Clear the table?', 'All the hours will be removed from this device.', 'Clear')) { S = { people: S.people, h: {} }; D.store.set('workload', S); paint(); }
      });
      paint();
    }

    /* ======================= department: the education lost register ======================= */
    if ($('lrBox')) {
      const ACTS = T.lostActs || [];
      let S = D.store.get('lost', null) || {};
      const months = () => Object.keys(S).sort();
      const paint = () => {
        const ms = months().slice(-6);
        $('lrBox').innerHTML = '<div class="fform"><div class="row"><label for="lrMonth" class="lbl" style="margin:0">Month</label><input id="lrMonth" type="month" value="' + today.slice(0, 7) + '" style="max-width:12em"><button type="button" class="small" id="lrAdd">Add or open this month</button></div>' +
          (ms.length ? '<div class="scroll" style="margin-top:12px"><table><thead><tr><th>Activity</th>' + ms.map((m) => '<th>' + esc(D.fmtMY(D.parseD(m + '-01'))) + '<br><span class="small muted">planned / held</span></th>').join('') + '</tr></thead><tbody>' +
            ACTS.map((a, i) => '<tr><td>' + esc(a) + '</td>' + ms.map((m) => { const v = (S[m] || {})[i] || ['', '']; return '<td><span class="row" style="gap:4px;flex-wrap:nowrap"><input type="number" min="0" max="99" style="max-width:4.2em" data-m="' + m + '" data-i="' + i + '" data-k="0" value="' + esc(v[0]) + '" aria-label="' + esc(a + ', ' + m + ', planned') + '"><input type="number" min="0" max="99" style="max-width:4.2em" data-m="' + m + '" data-i="' + i + '" data-k="1" value="' + esc(v[1]) + '" aria-label="' + esc(a + ', ' + m + ', held') + '"></span></td>'; }).join('') + '</tr>').join('') +
            '</tbody></table></div>' : '<p class="muted" style="margin-top:10px">Add a month to start.</p>') +
          '<div id="lrSay" aria-live="polite"></div><div class="row"><button type="button" id="lrWord">Download Word file</button><button type="button" id="lrClear">Clear the register</button></div></div>';
        say();
      };
      const say = () => {
        const ms = months().slice(-3), out = [];
        ACTS.forEach((a, i) => {
          const short = ms.filter((m) => { const v = (S[m] || {})[i]; return v && +v[0] > 0 && (+v[1] || 0) / +v[0] < 0.75; });
          if (short.length >= 2) out.push(a + ': fewer than three in four held in ' + short.length + ' of the last ' + ms.length + ' months.');
        });
        $('lrSay').innerHTML = ms.length ? (out.length ? '<h4>Recurring losses</h4><ul>' + out.map((x) => '<li class="flag">' + esc(x) + '</li>').join('') + '</ul><p><b>For the department to decide:</b> why these keep falling, who protects the time, and how the lost sessions are restored by the department. Residents are not asked to make up teaching the institution did not provide.</p>' : '<p class="muted">No activity fell short in two of the last three months.</p>') : '';
      };
      $('lrBox').addEventListener('input', (e) => { const d = e.target.dataset; if (!d.m) return; S[d.m] = S[d.m] || {}; S[d.m][d.i] = S[d.m][d.i] || ['', '']; S[d.m][d.i][+d.k] = e.target.value; D.store.set('lost', S); say(); });
      $('lrBox').addEventListener('click', async (e) => {
        if (e.target.id === 'lrAdd') { const m = $('lrMonth').value; if (!m) return; S[m] = S[m] || {}; D.store.set('lost', S); paint(); }
        if (e.target.id === 'lrWord') { const b = [{ h: 1, t: 'Education lost register' }]; months().forEach((m) => { b.push({ h: 2, t: D.fmtMY(D.parseD(m + '-01')) }); ACTS.forEach((a, i) => { const v = (S[m] || {})[i]; if (v && (v[0] || v[1])) b.push({ li: a + ': planned ' + (v[0] || 0) + ', held ' + (v[1] || 0) }); }); }); word('Education lost register', b); }
        if (e.target.id === 'lrClear' && await D.confirmBox('Clear the register?', 'Every month will be removed from this device.', 'Clear')) { S = {}; D.store.set('lost', S); paint(); }
      });
      paint();
    }

    /* ======================= department: who gets which opportunities? ======================= */
    if ($('eqBox')) {
      const OPP = T.equityOpps || [];
      let S = D.store.get('equity', null) || { res: ['A', 'B', 'C', 'D'], c: {}, from: '', to: '' };
      const paint = () => {
        $('eqBox').innerHTML = '<div class="fform"><div class="fgrid"><div class="field"><label for="eqRes">Residents, by code, separated by commas<span class="hint">Letters, not names or initials</span></label><input id="eqRes" autocomplete="off" value="' + esc(S.res.join(', ')) + '"></div>' +
          '<div class="field"><label for="eqFrom">From</label><input id="eqFrom" type="date" value="' + esc(S.from) + '"></div><div class="field"><label for="eqTo">To</label><input id="eqTo" type="date" value="' + esc(S.to) + '"></div></div>' +
          '<p class="small muted">How many times each resident was offered each opportunity in this period. This records what the department offered, not how residents performed.</p>' +
          '<div class="scroll"><table class="stack"><thead><tr><th>Opportunity</th>' + S.res.map((r) => '<th>' + esc(r) + '</th>').join('') + '</tr></thead><tbody>' +
          OPP.map((o, i) => '<tr><td data-l="Opportunity">' + esc(o) + '</td>' + S.res.map((r) => '<td data-l="' + esc(r) + '"><input type="number" min="0" max="99" style="max-width:4.5em" data-i="' + i + '" data-r="' + esc(r) + '" aria-label="' + esc(o + ', resident ' + r) + '" value="' + esc(((S.c[r] || {})[i]) || '') + '"></td>').join('') + '</tr>').join('') +
          '</tbody></table></div><div id="eqSay" aria-live="polite"></div><div class="row"><button type="button" id="eqWord">Download for the committee</button><button type="button" id="eqClear">Clear</button></div></div>';
        say();
      };
      const say = () => {
        const out = [];
        OPP.forEach((o, i) => {
          const v = S.res.map((r) => +((S.c[r] || {})[i]) || 0), sum = v.reduce((a, b) => a + b, 0);
          if (!sum) return;
          const zero = S.res.filter((r, k) => v[k] === 0), others = v.filter((x) => x > 0);
          if (zero.length && others.length && Math.min.apply(null, others) >= 2) out.push(o + ': ' + zero.join(', ') + ' had none, while others had two or more.');
        });
        $('eqSay').innerHTML = out.length ? '<h4>Gaps worth a look</h4><ul>' + out.map((x) => '<li class="flag">' + esc(x) + '</li>').join('') + '</ul><p class="small">Ask first whether there is a reason, such as a posting elsewhere or leave. Then offer the opportunity, rather than asking the resident to find it.</p>' : '<p class="muted">No resident has missed an opportunity that the others had at least twice.</p>';
        $('eqSay').insertAdjacentHTML('beforeend', '<p class="small muted">No ranking, no totals by resident, and no names. Review patterns in confidence through the department\'s educational committee. Identical opportunities are not the aim; persistent gaps are what this is for.</p>');
      };
      $('eqBox').addEventListener('input', (e) => { const d = e.target.dataset; if (d.i === undefined) return; S.c[d.r] = S.c[d.r] || {}; S.c[d.r][d.i] = e.target.value; D.store.set('equity', S); say(); });
      $('eqBox').addEventListener('change', (e) => {
        if (e.target.id === 'eqRes') { const v = e.target.value.split(',').map((x) => x.trim().toUpperCase()).filter(Boolean).slice(0, 20); if (v.some((x) => x.length > 3)) { D.toast('Use short codes such as A, B, C'); return; } S.res = v; D.store.set('equity', S); paint(); }
        if (e.target.id === 'eqFrom' || e.target.id === 'eqTo') { S.from = $('eqFrom').value; S.to = $('eqTo').value; D.store.set('equity', S); }
      });
      $('eqBox').addEventListener('click', async (e) => {
        if (e.target.id === 'eqWord') { const b = [{ h: 1, t: 'Educational opportunities: patterns for the committee' }, { p: 'Period: ' + (fmtD(S.from) || 'not set') + ' to ' + (fmtD(S.to) || 'not set') + '. Residents by code. This records what the department offered, not performance.' }]; OPP.forEach((o, i) => { b.push({ li: o + ': ' + S.res.map((r) => r + ' ' + (+((S.c[r] || {})[i]) || 0)).join(', ') }); }); b.push({ p: 'For the committee: are any gaps persistent, and what will the department change?' }); word('Educational opportunities', b); }
        if (e.target.id === 'eqClear' && await D.confirmBox('Clear the table?', 'All the counts will be removed from this device.', 'Clear')) { S = { res: S.res, c: {}, from: '', to: '' }; D.store.set('equity', S); paint(); }
      });
      paint();
    }

    /* ======================= department: meeting packs and the action register ======================= */
    if ($('mpBox')) {
      const MT = window.DWWF_MEETINGS || [];
      let A = D.store.get('actions', null) || [];
      $('mpBox').innerHTML = '<div class="field" style="max-width:460px"><label for="mpType">Meeting</label><select id="mpType">' + MT.map((m, i) => '<option value="' + i + '">' + esc(m.t) + '</option>').join('') + '</select></div><div id="mpAg" class="panel"></div>' +
        '<h3 style="margin-top:22px">Action register</h3><p class="muted">Every meeting ends with actions: what, who, by when. Kept on this device.</p>' +
        '<div class="fform"><div class="fgrid"><div class="field" style="grid-column:1/-1"><label for="arWhat">Action</label><input id="arWhat" autocomplete="off"></div><div class="field"><label for="arWho">Who<span class="hint">Initials or role</span></label><input id="arWho" autocomplete="off"></div><div class="field"><label for="arDue">By when</label><input id="arDue" type="date"></div></div>' +
        '<div class="row"><button type="button" class="primary small" id="arAdd">Add the action</button><button type="button" class="small" id="arWord">Download the register</button></div><ul class="loglist" id="arList" style="margin-top:10px"></ul></div>';
      const ag = () => { const m = MT[+$('mpType').value]; if (!m) return; $('mpAg').innerHTML = '<h4 style="margin-top:0">' + esc(m.t) + '</h4><p class="small muted" style="margin-top:0">' + esc(m.when || '') + '</p><ol>' + m.a.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol><div class="row"><button type="button" class="small" id="mpCopy">Copy the agenda</button><button type="button" class="small" id="mpWord">Agenda as Word</button></div>';
        $('mpCopy').addEventListener('click', () => D.copy(m.t + '\n' + m.a.map((x, i) => (i + 1) + '. ' + x).join('\n') + '\n\nActions: what, who, by when'));
        $('mpWord').addEventListener('click', () => word('Agenda ' + m.t, [{ h: 1, t: m.t }, { p: 'Date: ____________    Present: ______________________' }].concat(m.a.map((x) => ({ li: x })), [{ h: 2, t: 'Actions' }, { p: 'What / Who / By when' }]))); };
      const list = () => {
        const t = D.today();
        $('arList').innerHTML = A.length ? A.map((a, i) => { const late = !a.done && a.due && D.parseD(a.due) < t; return '<li><span' + (a.done ? ' class="muted"' : '') + '>' + (late ? '<span class="flagbad">Overdue. </span>' : '') + esc(a.what) + ' <span class="small muted">' + esc(a.who || '') + (a.due ? ', by ' + fmtD(a.due) : '') + '</span></span><span class="row" style="gap:6px"><button type="button" class="small" data-done="' + i + '">' + (a.done ? 'Reopen' : 'Done') + '</button><button type="button" class="small" data-del="' + i + '">Delete</button></span></li>'; }).join('') : '<li class="muted">No actions yet.</li>';
      };
      $('mpType').addEventListener('change', ag);
      $('mpBox').addEventListener('click', (e) => {
        if (e.target.id === 'arAdd') { const w = $('arWhat').value.trim(); if (!w) { D.toast('Write the action first'); return; } if (idBad(w)) { D.toast('Remove the ID-like number'); return; } A.push({ what: w, who: $('arWho').value.trim(), due: $('arDue').value, done: false }); D.store.set('actions', A); $('arWhat').value = ''; list(); }
        if (e.target.dataset.done !== undefined) { const a = A[+e.target.dataset.done]; a.done = !a.done; D.store.set('actions', A); list(); }
        if (e.target.dataset.del !== undefined) { A.splice(+e.target.dataset.del, 1); D.store.set('actions', A); list(); }
        if (e.target.id === 'arWord') word('Action register', [{ h: 1, t: 'Action register' }].concat(A.map((a) => ({ li: (a.done ? '[done] ' : '') + a.what + ' (' + (a.who || 'no one named') + (a.due ? ', by ' + fmtD(a.due) : '') + ')' }))));
      });
      ag(); list();
    }

    /* ======================= learning: the teaching material register ======================= */
    if ($('urBox')) {
      let L = D.store.get('lectures', null) || [];
      $('urBox').innerHTML = '<div class="fform"><div class="fgrid"><div class="field" style="grid-column:1/-1"><label for="urTopic">Lecture or teaching resource</label><input id="urTopic" autocomplete="off" placeholder="For example: Classification of mood disorders (slides)"></div>' +
        '<div class="field"><label for="urLast">Last revised properly</label><input id="urLast" type="date"></div><div class="field"><label for="urEvery">Review every</label><select id="urEvery">' + opt([['6', '6 months'], ['12', '12 months'], ['24', '2 years'], ['36', '3 years']], '12') + '</select></div>' +
        '<div class="field" style="grid-column:1/-1"><label for="urSrc">Sources it rests on</label><textarea id="urSrc" style="min-height:60px"></textarea></div>' +
        '<div class="field" style="grid-column:1/-1"><label for="urParts">Parts that date quickly<span class="hint">For example: drug doses, classification, the law, statistics on prevalence</span></label><textarea id="urParts" style="min-height:60px"></textarea></div>' +
        '<div class="field" style="grid-column:1/-1"><label for="urOpen">Unresolved questions to mention when you teach it</label><textarea id="urOpen" style="min-height:60px"></textarea></div></div>' +
        '<div class="row"><button type="button" class="primary" id="urAdd">Save on this device</button><button type="button" id="urWord">Download the register</button></div><p class="small" role="status" id="urMsg"></p><ul class="loglist" id="urList"></ul></div>';
      let cur = null;
      const due = (x) => x.last ? D.addMonths(D.parseD(x.last), +x.every || 12) : null;
      const list = () => {
        const t = D.today();
        L.sort((a, b) => (due(a) || 0) - (due(b) || 0));
        $('urList').innerHTML = L.length ? L.map((x, i) => { const d = due(x), late = d && d <= t; return '<li><span>' + (late ? '<span class="flag">Due for review. </span>' : '') + esc(x.topic) + ' <span class="small muted">' + (d ? 'next review ' + D.fmtMY(d) : 'no date') + '</span></span><span class="row" style="gap:6px"><button type="button" class="small" data-open="' + i + '">Open</button><button type="button" class="small" data-rev="' + i + '">Revised today</button><button type="button" class="small" data-del="' + i + '">Delete</button></span></li>'; }).join('') : '<li class="muted">Nothing in the register yet.</li>';
      };
      const f = ['topic', 'last', 'every', 'src', 'parts', 'open'], ids = { topic: 'urTopic', last: 'urLast', every: 'urEvery', src: 'urSrc', parts: 'urParts', open: 'urOpen' };
      $('urBox').addEventListener('click', async (e) => {
        if (e.target.id === 'urAdd') { const o = {}; f.forEach((k) => { o[k] = $(ids[k]).value.trim(); }); if (!o.topic) { $('urMsg').textContent = 'Name the lecture first.'; return; } if (cur !== null) L[cur] = o; else L.push(o); cur = null; D.store.set('lectures', L); f.forEach((k) => { if (k !== 'every') $(ids[k]).value = ''; }); $('urMsg').textContent = 'Saved on this device.'; list(); }
        const d = e.target.dataset;
        if (d.open !== undefined) { cur = +d.open; const o = L[cur]; f.forEach((k) => { $(ids[k]).value = o[k] || (k === 'every' ? '12' : ''); }); $('urTopic').focus(); }
        if (d.rev !== undefined) { L[+d.rev].last = today; D.store.set('lectures', L); list(); }
        if (d.del !== undefined && await D.confirmBox('Delete this entry?', 'It will be removed from this device.', 'Delete')) { L.splice(+d.del, 1); D.store.set('lectures', L); list(); }
        if (e.target.id === 'urWord') word('Teaching material register', [{ h: 1, t: 'Teaching material register' }].concat(...L.map((x) => [{ h: 2, t: x.topic }, { kv: ['Last revised', fmtD(x.last) || 'not recorded'] }, { kv: ['Next review', due(x) ? D.fmtMY(due(x)) : 'not set'] }, { kv: ['Sources', x.src] }, { kv: ['Parts that date quickly', x.parts] }, { kv: ['Unresolved questions', x.open] }])));
      });
      list();
    }

    /* ======================= department: an annual academic programme ======================= */
    if ($('apBox')) {
      let S = D.store.get('programme', null) || {};
      const first = () => { const t = D.today(); return D.iso(new Date(t.getFullYear(), t.getMonth() + 1, 1)); };
      const num = (id, v) => '<div class="field"><label for="' + id + '">' + v[0] + (v[2] ? '<span class="hint">' + esc(v[2]) + '</span>' : '') + '</label><input id="' + id + '" type="number" min="0" max="' + v[3] + '" value="' + esc(S[id] != null ? S[id] : v[1]) + '"></div>';
      $('apBox').innerHTML = '<p class="small muted" id="apNote">The numbers start as an example: four teachers, two residents in each year and three sessions a week. Put in your own, or start from <button type="button" class="link" id="apOne">one teacher and one resident</button> or <button type="button" class="link" id="apZero">an empty form</button>.</p>' +
        '<div class="fform"><div class="fgrid">' +
        '<div class="field"><label for="apStart">The academic year starts</label><input id="apStart" type="date" value="' + esc(S.apStart || first()) + '"></div>' +
        num('apFac', ['Teachers who share the teaching', 4, 'Faculty and senior residents', 40]) + num('apR1', ['First-year residents', 2, '', 40]) + num('apR2', ['Second-year residents', 2, '', 40]) + num('apR3', ['Third-year residents', 2, '', 40]) +
        '<div class="field"><label for="apSlots">Academic sessions a week</label><select id="apSlots">' + opt([['1', 'One'], ['2', 'Two'], ['3', 'Three'], ['4', 'Four'], ['5', 'Five']], S.apSlots || '3') + '</select></div>' +
        '<div class="field"><label for="apExam">Final examination for the senior batch<span class="hint">Month and year, if known</span></label><input id="apExam" type="month" value="' + esc(S.apExam || '') + '"></div>' +
        '<div class="field"><label for="apOut">Teaching from another college</label><select id="apOut">' + opt([['0', 'Not arranged'], ['1', 'A joint session once a month']], S.apOut || '0') + '</select></div></div>' +
        '<div class="row"><button type="button" class="primary" id="apGo">Make the year\'s plan</button></div></div><div id="apRes" style="margin-top:14px"></div>';
      const v = (id) => +($(id).value || 0);
      const build = () => {
        const st = D.parseD($('apStart').value); if (!st) { D.toast('Choose the start date'); return null; }
        const fac = Math.max(1, v('apFac')), r1 = v('apR1'), r2 = v('apR2'), r3 = v('apR3'), res = r1 + r2 + r3, slots = +$('apSlots').value, ex = $('apExam').value, out = $('apOut').value === '1';
        S = { apStart: $('apStart').value, apFac: fac, apR1: r1, apR2: r2, apR3: r3, apSlots: String(slots), apExam: ex, apOut: out ? '1' : '0' }; D.store.set('programme', S);
        const weekly = ['Seminar in weeks 1 to 3 and a journal club in week 4, from the kit calendar', 'Case conference'];
        if (slots >= 3) weekly.push('Psychotherapy tutorial or skills hour, in alternate weeks');
        if (slots >= 4) weekly.push('Grand rounds in week 1, research forum in week 3, an open session in the other weeks');
        if (slots >= 5) weekly.push('Residents teach: a senior resident teaches juniors or interns');
        weekly.push('A supervision hour for each resident, apart from the academic sessions');
        const exD = ex ? D.parseD(ex + '-01') : null, mock = exD ? D.addMonths(exD, -4) : null, mock2 = exD ? D.addDays(exD, -42) : null;
        const months = [];
        for (let i = 0; i < 12; i++) {
          const m = D.addMonths(st, i), ym = D.iso(m).slice(0, 7), add = [];
          if (i === 0) add.push('Induction for new residents: supervision agreements, the night-call agreement and the department\'s shared expectations', 'Match each new resident with a mentor', 'Agree the year\'s roster and post it');
          if (i === 1 || i === 2) add.push('First mentor meetings for new residents, within 8 to 12 weeks of joining');
          if (slots < 4) add.push('Research forum: thesis progress, one or two residents');
          if (slots < 4) add.push(i % 2 ? 'Grand rounds or a joint case conference' : 'A critical appraisal workshop or a debate');
          if (out) add.push('Joint session with another college');
          add.push('Monthly academic review meeting: planned and held, lost teaching, actions');
          add.push('One observed encounter or case-based discussion for each resident, with feedback the same day');
          if (i % 3 === 2) add.push('Quarterly review for each resident', 'Mentoring meeting for each pair', 'Review of opportunities the department cannot offer');
          if (i === 5) add.push('Mid-year look at the programme: what to keep, change or stop', 'Peer observation of teaching: each teacher observed once');
          if (i === 11) add.push('Annual educational review and the department\'s learning report', 'Plan next year\'s calendar from this year\'s memory');
          if (mock && D.iso(mock).slice(0, 7) === ym) add.push('Mock practical examination for the senior batch, about four months before the final');
          if (mock2 && D.iso(mock2).slice(0, 7) === ym) add.push('A second mock, about six weeks before the final, and individual plans for the last weeks');
          if (exD && D.iso(exD).slice(0, 7) === ym) add.push('Final examination for the senior batch');
          months.push({ m: m, add: add });
        }
        const sessPerMonth = Math.round(slots * 52 / 12);
        const hrs = { 'Academic sessions: chairing and preparing (about 2 hours each)': sessPerMonth * 2, 'Clinical supervision (an hour a week for each resident)': Math.round(res * 52 / 12), 'Observation and feedback (about 30 minutes each)': Math.round(res * 0.5 * 10) / 10, 'Thesis guidance (half an hour every two weeks)': Math.round(res * 52 / 24 * 0.5 * 10) / 10, 'Mentoring (an hour each quarter for each pair)': Math.round(res / 3 * 10) / 10 };
        const tot = Object.keys(hrs).reduce((a, k) => a + hrs[k], 0);
        return { st, fac, res, r1, r2, r3, slots, weekly, months, hrs, tot, exD };
      };
      const blocks = (P) => [{ h: 1, t: 'Academic programme, ' + D.fmtMY(P.st) + ' to ' + D.fmtMY(D.addMonths(P.st, 11)) }, { p: P.fac + ' teachers, ' + P.res + ' residents (' + P.r1 + ' first year, ' + P.r2 + ' second, ' + P.r3 + ' third). ' + P.slots + ' academic sessions a week.' }, { h: 2, t: 'Every week' }]
        .concat(P.weekly.map((w) => ({ li: w })), [{ h: 2, t: 'Month by month' }], ...P.months.map((x) => [{ h: 3, t: D.fmtMY(x.m) }].concat(x.add.map((a) => ({ li: a })))),
          [{ h: 2, t: 'Rough teaching load each month' }], Object.keys(P.hrs).map((k) => ({ li: k + ': about ' + P.hrs[k] + ' hours' })), [{ p: 'In all, about ' + Math.round(P.tot) + ' hours a month, or ' + Math.round(P.tot / P.fac) + ' hours for each of ' + P.fac + ' teachers if shared evenly. Planning numbers, not standards.' }, { h: 2, t: 'When things go wrong' }, { li: 'A cancelled session is rescheduled within two weeks by the department, and recorded in the education lost register.' }, { li: 'Each teacher has a named cover for leave.' }, { li: 'In a week of heavy clinical work, run the fifteen-minute version of the session rather than none.' }]);
      $('apBox').addEventListener('click', (e) => {
        if (e.target.id !== 'apGo') return;
        const P = build(); if (!P) return;
        $('apRes').innerHTML = '<div class="panel" id="apSheet"><h3 style="margin-top:0">' + esc(D.fmtMY(P.st)) + ' to ' + esc(D.fmtMY(D.addMonths(P.st, 11))) + '</h3><h4>Every week</h4><ul>' + P.weekly.map((w) => '<li>' + esc(w) + '</li>').join('') + '</ul>' +
          '<div class="scroll"><table class="stack"><thead><tr><th>Month</th><th>Also this month</th></tr></thead><tbody>' + P.months.map((x) => '<tr><td data-l="Month" style="white-space:nowrap">' + esc(D.fmtMY(x.m)) + '</td><td data-l="Also this month"><ul style="margin:0;padding-left:18px">' + x.add.map((a) => '<li>' + esc(a) + '</li>').join('') + '</ul></td></tr>').join('') + '</tbody></table></div>' +
          '<h4>Rough teaching load each month</h4><ul>' + Object.keys(P.hrs).map((k) => '<li>' + esc(k) + ': about ' + P.hrs[k] + ' hours</li>').join('') + '</ul><p>In all, about <b>' + Math.round(P.tot) + ' hours a month</b>, or about ' + Math.round(P.tot / P.fac) + ' hours for each of ' + P.fac + ' teachers if shared evenly. ' + (P.tot / P.fac > 30 ? '<span class="flag">That is a heavy load for clinical teachers. Look at which sessions can be shared with another college, or run as shorter versions.</span>' : '') + '</p>' +
          '<p class="small muted">Planning numbers, not standards. Your university\'s dates, the NMC or NBEMS requirements for your programme, and your posting schedule come first: add them before you share the plan.</p>' +
          '<div class="row"><button type="button" class="primary small" id="apWord">Download Word file</button><button type="button" class="small" id="apCopy">Copy</button><button type="button" class="small" id="apToRo">Make the dated roster</button></div></div>';
        $('apWord').onclick = () => word('Academic programme ' + D.iso(P.st).slice(0, 7), blocks(P));
        $('apCopy').onclick = () => D.copy(asText(blocks(P)));
        $('apToRo').onclick = () => { const r = $('roNames'); if (r) { r.scrollIntoView({ behavior: 'smooth', block: 'center' }); r.focus({ preventScroll: true }); } };
        $('apRes').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    /* ======================= learning: the 52-week teacher ======================= */
    if ($('wkBox')) {
      const WK = window.DWWF_WEEKS || [];
      const MODES = T.weekModes || [];
      let S = D.store.get('weeks', null) || { done: {}, mode: 'five' };
      const paint = () => {
        const next = WK.findIndex((_, i) => !S.done[i + 1]);
        $('wkBox').innerHTML = '<div class="fform"><div class="fgrid"><div class="field"><label for="wkMode">How much time this week</label><select id="wkMode">' + opt(MODES.map((m) => [m[0], m[1]]), S.mode) + '</select></div></div>' +
          '<p class="small muted" id="wkHow">' + esc((MODES.find((m) => m[0] === S.mode) || [0, 0, ''])[2]) + '</p>' +
          '<p>' + (next < 0 ? 'All fifty-two done. Start again with different papers and topics, or choose any week below.' : 'Pick up at week ' + (next + 1) + '. There is no streak to keep: a heavy clinical week is a good week to skip.') + '</p>' +
          '<div>' + WK.map((w, i) => { const n = i + 1, d = S.done[n]; return '<div class="wk' + (d ? ' done' : '') + '"><span class="n">' + n + '</span><div><b class="t">' + esc(w.t) + '</b><div class="small muted">' + esc(w.track) + '</div><div class="small">' + esc(w.d) + '</div></div><button type="button" class="small" data-wk="' + n + '" aria-pressed="' + !!d + '">' + (d ? 'Done ' + esc(D.fmt(D.parseD(d))) : 'Mark done') + '</button></div>'; }).join('') + '</div></div>';
      };
      $('wkBox').addEventListener('change', (e) => { if (e.target.id === 'wkMode') { S.mode = e.target.value; D.store.set('weeks', S); paint(); } });
      $('wkBox').addEventListener('click', (e) => { const b = e.target.closest('[data-wk]'); if (!b) return; const n = b.dataset.wk; if (S.done[n]) delete S.done[n]; else S.done[n] = today; D.store.set('weeks', S); paint(); });
      paint();
    }

    /* ======================= learning: a year of learning and teaching, in one report ======================= */
    if ($('arBox')) {
      $('arBox').innerHTML = '<div class="fform"><div class="fgrid"><div class="field"><label for="arFrom">From</label><input id="arFrom" type="date" value="' + (+today.slice(0, 4) - 1) + today.slice(4) + '"></div><div class="field"><label for="arTo">To</label><input id="arTo" type="date" value="' + today + '"></div></div>' +
        '<div class="row"><button type="button" class="primary" id="arMake">Draft the report from what is on this device</button></div><div class="field" style="margin-top:12px"><label for="arOut">Your report<span class="hint">Edit it before you use it</span></label><textarea id="arOut" style="min-height:300px"></textarea></div>' +
        '<div class="row"><button type="button" id="arWord2">Download Word file</button><button type="button" id="arCopy">Copy</button></div></div>';
      const within = (d) => d && d >= $('arFrom').value && d <= $('arTo').value;
      $('arMake').addEventListener('click', () => {
        const tr = (D.store.get('f.transfer', null) || []).filter((r) => within(r.Date));
        const asked = (D.store.get('f.asked', null) || []).filter((r) => within(r.Date));
        const ev = (D.store.get('f.evnote', null) || []).filter((r) => within(r.Date));
        const lect = (D.store.get('lectures', null) || []).filter((x) => within(x.last));
        const port = (D.store.get('f.portfolio', null) || []).filter((r) => within(r.Date));
        const wk = Object.values((D.store.get('weeks', null) || { done: {} }).done).filter(within).length;
        const L = ['MY LEARNING AND TEACHING, ' + fmtD($('arFrom').value).toUpperCase() + ' TO ' + fmtD($('arTo').value).toUpperCase(), '',
          'CONCEPTS I RECONSIDERED'].concat(tr.length ? tr.map((r) => '- ' + (r.What || 'untitled') + (r.Changed ? ': ' + r.Changed : '')) : ['- (none recorded; add from memory)'],
          ['', 'TEACHING MATERIAL I REVISED'], lect.length ? lect.map((x) => '- ' + x.topic) : ['- (none recorded)'],
          ['', 'QUESTIONS RESIDENTS ASKED THAT I WENT AWAY AND ANSWERED'], asked.length ? asked.map((r) => '- ' + (r.Q || '') + (r.Status ? ' (' + r.Status.toLowerCase() + ')' : '')) : ['- (none recorded)'],
          ['', 'EVIDENCE I BROUGHT INTO TEACHING'], ev.length ? ev.map((r) => '- ' + (r.Paper || '') + (r.Cat ? ' (' + r.Cat.toLowerCase() + ')' : '')) : ['- (none recorded)'],
          ['', 'OTHER EDUCATIONAL WORK'], port.length ? port.map((r) => '- ' + (r.Type ? r.Type + ': ' : '') + (r.What || '')) : ['- (none recorded)'],
          ['', 'WEEKLY LEARNING', '- ' + wk + ' of the fifty-two weekly activities done in this period.', '', 'WHAT I WILL WORK ON NEXT YEAR', '- ', '- ', '',
            'This is a personal record of development. It does not prove clinical competence, carry CPD credits or meet promotion criteria unless the relevant authority recognises it separately.']);
        $('arOut').value = L.join('\n'); D.autogrow($('arBox'));
      });
      $('arCopy').addEventListener('click', () => D.copy($('arOut').value));
      $('arWord2').addEventListener('click', () => word('My learning and teaching report', lines($('arOut').value).map((l) => (/^[A-Z0-9 ,]+$/.test(l) && l.length > 6 ? { h: 2, t: l } : /^- /.test(l) ? { li: l.slice(2) } : { p: l }))));
    }
  }
}
