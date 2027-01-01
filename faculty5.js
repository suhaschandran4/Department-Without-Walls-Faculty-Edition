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
      const stale40 = (on) => { const o = $('sbOut'); let n = $('sbStale'); if (!n) { n = document.createElement('p'); n.id = 'sbStale'; n.className = 'note warn'; n.style.margin = '8px 0'; n.hidden = true; n.setAttribute('role', 'status'); n.textContent = 'The plan below was made for earlier settings. It is kept so that your edits are not lost. A copy or a Word file says so on its first line until you make the plan again.'; o.parentElement.insertAdjacentElement('beforebegin', n); } const show = !!on && !!(o.value || '').trim(); n.hidden = !show; if (show) o.setAttribute('data-stale', '1'); else o.removeAttribute('data-stale'); };
      const out40 = () => ($('sbOut').hasAttribute('data-stale') ? 'EARLIER PLAN, made before the settings above were changed. Check it before use.\n\n' : '') + $('sbOut').value;
      const make = () => {
        const g = (k) => ($('sb' + k).value || '').trim();
        const t = +g('Time'), fmt = g('Fmt'), stage = g('Stage'), nRaw = g('N'), n = Number(nRaw), topic = g('Topic') || 'the topic', fac = g('Fac');
        /* 0.35: no plan is made for nobody, and none without an objective: the plan is built round what the residents will be able to do */
        let say = $('sbSay'); if (!say) { say = document.createElement('p'); say.id = 'sbSay'; say.className = 'small'; say.setAttribute('role', 'status'); say.style.margin = '8px 0 0'; $('sbMake').parentElement.insertAdjacentElement('afterend', say); }
        say.textContent = '';
        if (nRaw === '' || !Number.isInteger(n) || n < 1 || n > 60) { say.textContent = 'Enter the number of residents, from 1 to 60. No plan was made.'; stale40(true); $('sbN').focus(); return; }
        if (!lines(g('Obj')).length) { say.textContent = 'Add at least one thing the residents should be able to do by the end, starting with a verb. For example: "Distinguish a delusion from an overvalued idea in a short history." No plan was made.'; stale40(true); $('sbObj').focus(); return; }
        D.store.set('sb', { topic: g('Topic'), stage, time: String(t), n: String(n), fmt, fac, obj: g('Obj') });
        const objs = lines(g('Obj'));
        const plan = (T.session && T.session(t, fmt, { topic, stage, n, fac, objs })) || [];
        const head = ['SESSION PLAN: ' + topic.toUpperCase(), 'Residents: ' + ({ 1: 'first year', 2: 'second year', 3: 'third year', m: 'mixed years' }[stage]) + ', ' + n + '. Time: ' + t + ' minutes.', '', 'By the end, residents should be able to:'].concat(objs.length ? objs.map((o) => '- ' + o) : ['- (write one to three objectives above)'], ['', 'PLAN']);
        stale40(false); $('sbOut').value = head.concat(plan).join('\n');
        D.autogrow($('sbBox'));
      };
      $('sbMake').addEventListener('click', make); ['Topic', 'Stage', 'Time', 'N', 'Fmt', 'Fac', 'Obj'].forEach((k) => { const e = $('sb' + k); if (e) e.addEventListener('input', () => stale40(true)); });
      $('sbCopy').addEventListener('click', () => { if (idBad($('sbOut').value)) { D.toast('Remove the ID-like number first'); return; } D.copy(out40()); });
      $('sbWord').addEventListener('click', () => { if (idBad($('sbOut').value)) { D.toast('Remove the ID-like number first'); return; } word('Session plan ' + ($('sbTopic').value || '').replace(/[^\w\s]/g, ' ').trim().slice(0, 40), lines(out40()).map((l) => (/^[A-Z ,:]+$/.test(l) && l.length > 3 ? { h: 2, t: l } : /^- /.test(l) ? { li: l.slice(2) } : { p: l }))); });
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
      $('smSave').addEventListener('click', () => { if (!who()) { $('smMsg').textContent = 'Add the resident\'s initials first.'; $('smRes').focus(); return; } if (idBad($('smPost').value)) { $('smMsg').textContent = 'Remove the ID-like number first.'; return; } const w50 = who(), had50 = ALL[w50]; ALL[w50] = read(); if (!D.kept50('smatrix', ALL, { near: $('smMsg'), retry: () => $('smSave').click(), text: () => asText(blocks()) })) { if (had50 === undefined) delete ALL[w50]; else ALL[w50] = had50; $('smMsg').textContent = ''; return; } list(); $('smMsg').textContent = D.saved50(); });
      $('smWord').addEventListener('click', () => word('Supervision plan ' + (who() || 'resident'), blocks()));
      $('smCopy').addEventListener('click', () => D.copy(asText(blocks())));
      $('smDel').addEventListener('click', async () => { if (!who() || !ALL[who()]) { D.toast('Nothing saved for these initials'); return; } if (await D.confirmBox('Delete this plan?', 'The saved plan for ' + who() + ' will be removed from this device.', 'Delete')) { const w50 = who(), had50 = ALL[w50]; delete ALL[w50]; if (!D.kept50('smatrix', ALL, { near: $('smMsg'), change: true })) { ALL[w50] = had50; return; } list(); fill(null); } });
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
        /* 0.35: the check is the gap, in percentage points, between the paper's share and the planned share, shown with its sign; within TOL points is close.
           While marks sit in an area that is not on the plan, the plan does not add up to 100%, or an area is on the plan twice, no area is judged: the figures are shown and the verdicts are held back. */
        const v = verdicts(c);
        $('pcOut').innerHTML = '<div class="scroll"><table class="stack"><thead><tr><th>Area</th><th class="num">Planned</th><th class="num">In the paper</th><th class="num">Gap, in points</th><th>Check</th></tr></thead><tbody>' +
          c.rows.map((r) => '<tr><td data-l="Area">' + esc(r.a) + '</td><td data-l="Planned" class="num">' + r.p + '%</td><td data-l="In the paper" class="num">' + r.gp + '% (' + r.got + ' marks)</td><td data-l="Gap, in points" class="num">' + v.sign(v.gap(r)) + '</td><td data-l="Check">' + v.flag(r) + '</td></tr>').join('') +
          (c.stray.length ? '<tr><td data-l="Area"><b>Not on the plan</b></td><td data-l="Planned" class="num">none</td><td data-l="In the paper" class="num">' + (c.tot ? Math.round(v.strayM / c.tot * 1000) / 10 : 0) + '% (' + v.strayM + ' marks)</td><td data-l="Gap, in points" class="num"></td><td data-l="Check"><span class="flagbad">Unassigned</span></td></tr>' : '') + '</tbody></table></div>' +
          (v.held ? '<p class="note warn" id="pcHeld" style="margin:8px 0"><b>No area is judged yet:</b> ' + esc(v.held) + '. The figures are shown so that you can see what to correct. A paper is not called balanced while this stands.</p>' : '') +
          '<p class="small">' + c.tot + ' marks in all. ' + (Math.abs(c.wsum - 100) < 0.01 ? '' : '<b>The planned shares add up to ' + c.wsum + '%, not 100%.</b> ') + (v.dup.length ? '<b>On the plan twice: ' + esc(v.dup.join(', ')) + '.</b> ' : '') + (c.unk.length ? '<b class="badtext">' + c.unkM + ' marks unclassified.</b> ' + c.unk.map((x) => 'Question ' + esc(x.n) + ' ("' + esc(x.lv) + '")').join(', ') + (c.unk.length === 1 ? ' names a level' : ' name levels') + ' not on the list. The balance by level is held back until every question has one of the levels.' : 'By level: ' + c.lv.map(([l, m]) => esc(l) + ' ' + (c.tot ? Math.round(m / c.tot * 100) : 0) + '%').join(', ') + '.' +
          (c.lv[0][1] / (c.tot || 1) > 0.5 ? ' <span class="flag">More than half the marks test recall.</span>' : '')) + '</p>' + (c.badm.length ? '<p class="small"><b class="badtext">These lines have marks that are not a number</b>, and are left out until corrected: ' + c.badm.map((x) => esc(x.n)).join(', ') + '.</p>' : '') +
          (c.stray.length ? '<p class="small flagbad">These questions name an area that is not on the plan: ' + c.stray.map((x) => esc(x.n)).join(', ') + '. Correct the name, or add the area to the plan with its share.</p>' : '') +
          (function () { var seen = {}, d = []; c.q.forEach(function (x) { var k = String(x.n).trim().toLowerCase(); if (!k) return; if (seen[k] && d.indexOf(x.n) < 0) d.push(x.n); seen[k] = 1; }); return d.length ? '<p class="small" id="pcDup"><b class="badtext">More than one line has the question number ' + d.map(esc).join(', ') + '.</b> If they are parts of one question, number them as parts, such as 1a and 1b. If not, a question may have been entered twice, and the balance above counts it twice.</p>' : ''; })() +
          '<p class="small" id="pcTol">The gap is the paper\'s share of the marks minus the planned share. An area is "close to plan" when the gap is within ' + v.TOL + ' percentage points, in either direction; your university may ask for less.</p>' +
          '<p class="small muted">A check of balance, not of quality. Read each question with the quality checker below, and keep real papers in your university\'s secure system, not here.</p>';
      };
      const verdicts = (c) => {
        const TOL = 5, names = c.w.map((x) => x[0].trim().toLowerCase()), dup = c.w.map((x) => x[0]).filter((a, i) => names.indexOf(a.trim().toLowerCase()) !== i);
        const strayM = c.stray.reduce((s, x) => s + x.m, 0);
        const held = c.stray.length ? strayM + ' marks sit in an area that is not on the plan' : (Math.abs(c.wsum - 100) >= 0.01 ? 'the planned shares add up to ' + c.wsum + '%, not 100%' : (dup.length ? 'an area is on the plan twice' : ''));
        const gap = (r) => Math.round((r.gp - r.p) * 10) / 10, sign = (g) => (g > 0 ? '+' : (g < 0 ? '\u2212' : '')) + Math.abs(g);
        const word = (r) => { const g = gap(r); return held ? 'Not judged' : (r.p > 0 && r.got === 0 ? 'Missing' : (g > TOL ? 'Over-represented' : (g < -TOL ? 'Under-represented' : 'Close to plan'))); };
        const flag = (r) => { const w = word(r); return w === 'Missing' ? '<span class="flagbad">Missing</span>' : (w === 'Over-represented' || w === 'Under-represented' ? '<span class="flag">' + w + '</span>' : w); };
        return { TOL, dup, strayM, held, gap, sign, word, flag };
      };
      $('pcBox').addEventListener('input', paint);
      $('pcEx').addEventListener('click', () => { $('pcQ').value = (T.paperExample || []).join('\n'); paint(); });
      $('pcWord').addEventListener('click', () => { const c = calc(), v = verdicts(c);   /* 0.35: the file carries the gaps, the verdicts and every warning that was on the screen */
        word('Paper coverage check', [{ h: 1, t: 'Paper coverage check' }, { p: c.tot + ' marks in all.' }].concat(v.held ? [{ p: 'No area is judged: ' + v.held + '.' }] : [], c.rows.map((r) => ({ li: r.a + ': planned ' + r.p + '%, in the paper ' + r.gp + '% (' + r.got + ' marks), gap ' + v.sign(v.gap(r)) + ' points. ' + v.word(r) })),
          c.stray.length ? [{ li: 'Not on the plan: ' + v.strayM + ' marks (questions ' + c.stray.map((x) => x.n).join(', ') + ')' }] : [], c.unk.length ? [{ p: c.unkM + ' marks have a level that is not on the list (questions ' + c.unk.map((x) => x.n).join(', ') + '), so no balance by level is given.' }] : [{ h: 2, t: 'By level' }].concat(c.lv.map(([l, m]) => ({ li: l + ': ' + m + ' marks' }))),
          c.badm.length ? [{ p: 'Left out, because the marks are not a number: questions ' + c.badm.map((x) => x.n).join(', ') + '.' }] : [], [{ p: 'Close to plan means a gap within ' + v.TOL + ' percentage points.' }])); });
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
        const res = items.map((it, i) => { const mean = (g) => g.reduce((a, c) => a + c.m[i], 0) / g.length; const p = mean(C) / maxOf(i) * 100; const d = sep && items.length > 1 ? (mean(up) - mean(lo)) / maxOf(i) : null; return { it, p: Math.round(p), d: d === null ? null : Math.round(d * 100) / 100 }; });
        const note = (r) => [r.p < 30 ? 'Hard: check the key, the wording and whether it was taught' : r.p > 80 ? 'Easy: fine for core knowledge, weak at separating' : '', r.d === null || (sep && (up.length < 2 || lo.length < 2)) ? '' : r.d < 0 ? 'Negative: stronger candidates did worse. Check the key first' : r.d < 0.2 ? 'Separates poorly' : ''].filter(Boolean).join('. ');
        /* 0.33: a mark between nothing and full marks makes the first figure a mean mark, not a share of candidates who were right; the groups are described by their real sizes; and one or two scripts never give a verdict on a question */
        const partial = mx.some((x) => x > 1) || C.some((c) => c.m.some((x, i) => x > 0 && x < maxOf(i))), tiny = sep && (up.length < 2 || lo.length < 2);
        res.forEach((r, i) => { r.full = C.filter((c) => c.m[i] === maxOf(i)).length; });
        out.innerHTML = '<p class="small" id="iaRead">Read as ' + C.length + ' candidates and ' + items.length + (items.length === 1 ? ' question' : ' questions') + ' (' + esc(items.slice(0, 8).join(', ')) + (items.length > 8 ? ', and ' + (items.length - 8) + ' more' : '') + '), full marks ' + esc(mx.join(', ')) + (mx.length === 1 && items.length > 1 ? ' each' : '') + '.</p>' +
          (tiny ? '<p class="note warn"><b>The comparison groups are very small: ' + up.length + ' in the upper group and ' + lo.length + ' in the lower.</b> A discrimination figure from so few scripts moves with a single answer, so no question is marked as separating well or badly. Read the answers themselves, and treat the figures below as a description of this small group only.</p>' : '') +
          (items.length === 1 ? '<p class="note warn" id="iaOne50"><b>One question only: discrimination is not estimated.</b> The upper and lower groups would be formed from this same question, so it would always seem to separate them. Difficulty is still shown.</p>' : '') +
        (sep || items.length === 1 ? '' : '<p class="note warn"><b>Discrimination cannot be estimated from these scores.</b> The totals do not separate an upper and a lower group: the same candidates would be in both. Difficulty is still shown.</p>') +
          '<div class="scroll"><table class="stack iaquest"><thead><tr><th>Question</th><th class="num">' + (partial ? 'Mean mark, as per cent of full marks' : 'Difficulty (per cent correct)') + '</th><th class="num">Discrimination</th><th>Look at</th></tr></thead><tbody>' +
          res.map((r) => '<tr><td data-l="Question">' + esc(r.it) + '</td><td data-l="' + (partial ? 'Mean mark' : 'Difficulty') + '" class="num">' + r.p + '%' + (partial ? '<br><small>full marks: ' + r.full + ' of ' + C.length + '</small>' : '') + '</td><td data-l="Discrimination" class="num">' + (r.d === null ? 'Not estimable' : r.d.toFixed(2)) + '</td><td data-l="Look at">' + (note(r) ? '<span class="flag">' + esc(note(r)) + '</span>' : (r.d === null || tiny ? 'No verdict: too little to compare' : 'Nothing unusual')) + '</td></tr>').join('') + '</tbody></table></div>' +
          '<p class="small muted">' + C.length + ' candidates. ' + (sep ? 'The upper group is everyone with a total of ' + hiCut + ' or more (' + up.length + '), and the lower group everyone with ' + loCut + ' or less (' + lo.length + ')' + (up.length > k || lo.length > k ? ': candidates tied at the edge of a group are all kept together, so the groups are larger than the usual 27% (' + k + ')' : ', about 27% each') + '. ' : '') +
          (blanks.length ? (pol === 'zero' ? (blanks.length === 1 ? 'One blank mark was counted as zero. ' : blanks.length + ' blank marks were counted as zero. ') : 'Candidates with blank marks were left out. ') : '') +
          'The order of the rows never changes the result. Many teachers treat 30 to 70% correct and a discrimination above about 0.25 as good working ranges for single-best-answer questions; with small groups these numbers move a lot, so use them to decide what to reread, not to judge a question alone.</p>';
      };
      $('iaRun').addEventListener('click', run);
      /* 0.33: the first change to the marks, the full marks or the rule for blanks takes the last result away */
      const iaOld = () => { const o = $('iaOut'); if (o.querySelector('table')) o.innerHTML = '<p class="note" role="status">The marks or the settings have changed since the last analysis, so its result has been taken away. Press Analyse again.</p>'; };
      ['iaData', 'iaMax', 'iaBlank'].forEach((id) => { $(id).addEventListener('input', iaOld); $(id).addEventListener('change', iaOld); });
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
      /* 0.34: a blank is not zero, and a number that cannot be hours is not added up. Until every teacher has an entry for an activity, no share of it is worked out;
         two teachers cannot have one code; taking a teacher out of the list asks first when they have hours. */
      let S = D.store.get('workload', null) || { people: ['AB', 'CD', 'EF'], h: {} };
      const val = (p, i) => { const v = (S.h[p] || {})[i]; return (v === undefined || v === null || String(v).trim() === '') ? null : Number(v); };   // null: not recorded
      const okV = (v) => v !== null && isFinite(v) && v >= 0 && v <= 60;
      const paint = () => {
        $('wlBox').innerHTML = '<div class="fform"><div class="field" style="max-width:520px"><label for="wlPeople">Teachers, by initials, separated by commas</label><input id="wlPeople" autocomplete="off" value="' + esc(S.people.join(', ')) + '"></div><p id="wlMsg" class="small" role="alert" style="margin:0 0 8px"></p>' +
          '<p class="small muted">Hours in a usual week, from 0 to 60, halves and quarters allowed. Include preparation and the time feedback really takes. Leave a box empty where you do not know; enter 0 where the teacher does none.</p><div class="scroll"><table class="stack"><thead><tr><th>Activity</th>' + S.people.map((p) => '<th>' + esc(p) + '</th>').join('') + '</tr></thead><tbody>' +
          ACTS.map((a, i) => '<tr><td data-l="Activity">' + esc(a) + '</td>' + S.people.map((p) => '<td data-l="' + esc(p) + '"><input type="number" min="0" max="60" step="0.25" style="max-width:6em" data-a="' + i + '" data-p="' + esc(p) + '" aria-label="' + esc(a + ', ' + p) + '" value="' + esc((S.h[p] || {})[i] === undefined ? '' : (S.h[p] || {})[i]) + '"></td>').join('') + '</tr>').join('') +
          '<tr><td data-l="Activity"><b>Total of what is entered</b></td>' + S.people.map((p) => '<td data-l="' + esc(p) + '" class="num" data-tot="' + esc(p) + '"></td>').join('') + '</tr></tbody></table></div><div id="wlSay" aria-live="polite"></div>' +
          '<div class="row"><button type="button" id="wlWord">Download Word file</button><button type="button" id="wlClear">Clear</button></div></div>';
        sums();
      };
      const state = () => {
        const bad = []; S.people.forEach((p) => ACTS.forEach((a, i) => { const v = val(p, i); if (v !== null && !okV(v)) bad.push([p, i, (S.h[p] || {})[i]]); }));
        const known = S.people.map((p) => ACTS.filter((_, i) => okV(val(p, i))).length);
        const tot = S.people.map((p) => ACTS.reduce((s, _, i) => s + (okV(val(p, i)) ? val(p, i) : 0), 0));
        return { bad: bad, known: known, tot: tot, full: known.every((k) => k === ACTS.length), some: known.filter((k) => k > 0).length };
      };
      const sums = () => {
        const st = state(), n = S.people.length;
        [].forEach.call($('wlBox').querySelectorAll('input[data-a]'), (el) => { const v = val(el.dataset.p, el.dataset.a); if (v !== null && !okV(v)) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); });
        S.people.forEach((p, k) => { const c = $('wlBox').querySelector('[data-tot="' + CSS.escape(p) + '"]'); if (c) c.textContent = st.known[k] ? (Math.round(st.tot[k] * 100) / 100) + (st.known[k] < ACTS.length ? ' (' + st.known[k] + ' of ' + ACTS.length + ' rows)' : '') + (st.bad.some((b) => b[0] === p) ? ', leaving out the box marked' : '') : (st.bad.some((b) => b[0] === p) ? 'Not added: see the box marked' : 'Not recorded'); });   /* 0.35: a total that leaves a box out says so */
        if (st.bad.length) { $('wlSay').innerHTML = '<p class="note warn"><b>The totals in the table are part-totals for now.</b> ' + esc(st.bad.map((b) => b[0] + ', ' + ACTS[b[1]] + ': ' + b[2]).join('; ')) + (st.bad.length === 1 ? ' is' : ' are') + ' not hours in a week, so ' + (st.bad.length === 1 ? 'it is' : 'they are') + ' left out of the total beside ' + (st.bad.length === 1 ? 'it' : 'them') + ', which says so. No department total, share or comparison is worked out until this is corrected. Enter a number from 0 to 60, or leave the box empty if you do not know.</p>'; return; }
        if (!st.some) { $('wlSay').innerHTML = ''; return; }
        const all = Math.round(st.tot.reduce((a, b) => a + b, 0) * 100) / 100, say = [], over = [];
        S.people.forEach((p, k) => { if (st.tot[k] > 60) over.push(p + ' has ' + st.tot[k] + ' hours of teaching in a week: check whether one piece of work has been entered under two activities.'); });
        let head = '<p>' + all + ' hours a week entered, for ' + st.some + ' of ' + n + (n === 1 ? ' teacher' : ' teachers') + '.</p>';
        if (st.full) {
          const sorted = st.tot.slice().sort((a, b) => a - b), med = sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : 0;
          S.people.forEach((p, k) => { if (med > 0 && st.tot[k] > med * 1.5) say.push(p + ' carries ' + st.tot[k] + ' hours, well above the middle of the department (' + med + ').'); });
        }
        ACTS.forEach((a, i) => { const col = S.people.map((p) => val(p, i)); if (col.some((v) => !okV(v))) return; const sum = col.reduce((x, y) => x + y, 0), mx = Math.max.apply(null, col); if (sum >= 2 && n > 2 && mx / sum > 0.6) say.push(a + ': ' + S.people[col.indexOf(mx)] + ' does ' + Math.round(mx / sum * 100) + '% of it.'); });
        $('wlSay').innerHTML = head + (over.length ? '<ul>' + over.map((x) => '<li class="flag">' + esc(x) + '</li>').join('') + '</ul>' : '') +
          (st.full ? '' : '<p class="note"><b>Some hours are not recorded.</b> A share is worked out only for an activity where every teacher has a number, and no teacher is compared with the department until the table is complete. An empty box means not known; it is never read as none.</p>') +
          (say.length ? '<ul>' + say.map((x) => '<li class="flag">' + esc(x) + '</li>').join('') + '</ul>' : (st.full ? '<p class="muted">No one stands far above the others on these numbers.</p>' : '')) +
          '<p class="small muted">Hours are not the same as weight: a thesis in trouble or a resident in difficulty costs more than the hours show. Use this to share work fairly and to ask for protected time, never to rank colleagues.</p>';
      };
      $('wlBox').addEventListener('input', (e) => {
        if (e.target.id === 'wlPeople') return;
        const i = e.target.dataset.a, p = e.target.dataset.p; if (i === undefined) return;
        S.h[p] = S.h[p] || {}; if (e.target.value === '' && !e.target.validity.badInput) delete S.h[p][i]; else S.h[p][i] = e.target.value === '' ? 'not a number' : e.target.value; D.store.set('workload', S); sums();
      });
      $('wlBox').addEventListener('change', async (e) => {
        if (e.target.id !== 'wlPeople') return;
        const list = e.target.value.split(',').map((x) => x.replace(/\s+/g, '').toUpperCase()).filter(Boolean).slice(0, 12), msg = (m) => { $('wlMsg').textContent = m; };
        const dup = list.filter((c, i) => list.indexOf(c) !== i);
        if (dup.length) { e.target.value = S.people.join(', '); msg('Two teachers cannot share a code (' + Array.from(new Set(dup)).join(', ') + '). Give each a code of their own, such as ' + dup[0] + '1 and ' + dup[0] + '2. The table was not changed.'); return; }
        if (!list.length) { e.target.value = S.people.join(', '); msg('Enter at least one code. The table was not changed.'); return; }
        const gone = S.people.filter((p) => list.indexOf(p) < 0 && Object.keys(S.h[p] || {}).length);
        if (gone.length && !(await D.confirmBox('Take ' + gone.join(', ') + ' out of the table?', 'The hours entered for ' + gone.join(', ') + ' will be removed from this device.', 'Take out'))) { $('wlPeople').value = S.people.join(', '); return; }
        gone.forEach((p) => { delete S.h[p]; }); S.people = list; D.store.set('workload', S); paint();
      });
      $('wlBox').addEventListener('click', async (e) => {
        if (e.target.id === 'wlWord') {
          const st = state(); if (st.bad.length) { D.toast('Correct the entries marked in the table first'); return; }
          const b = [{ h: 1, t: 'Teaching load in the department' }, { p: 'Hours in a usual week, by teacher. Prepared ' + D.fmt(D.today()) + '. Where an activity says not recorded, the hours are not known: it does not mean none.' }];
          S.people.forEach((p, k) => { b.push({ h: 2, t: p + (st.known[k] ? ': ' + st.tot[k] + ' hours entered' + (st.known[k] < ACTS.length ? ' (' + st.known[k] + ' of ' + ACTS.length + ' activities recorded)' : '') : ': not recorded') }); ACTS.forEach((a, i) => { const v = val(p, i); b.push({ li: a + ': ' + (v === null ? 'not recorded' : v + ' hours') }); }); });
          word('Teaching load', b);
        }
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
    /* 0.33, after the third outside review. A blank is unknown and is never read as zero. Every recorded zero is listed whatever the others
       had, so that one resident losing access cannot hide another who has none. A whole group with none is a matter for the programme.
       x marks an opportunity that was not due, or a resident who was not eligible, in the period. An offer is not attendance. */
    if ($('eqBox')) {
      const OPP = T.equityOpps || [];
      let S = D.store.get('equity', null) || { res: ['A', 'B', 'C', 'D'], c: {}, from: '', to: '' };
      const val = (r, i) => { const t = String((S.c[r] || {})[i] === undefined || (S.c[r] || {})[i] === null ? '' : (S.c[r] || {})[i]).trim().toLowerCase(); return t === '' ? null : t === 'x' ? 'x' : (/^\d{1,2}$/.test(t) ? +t : NaN); };
      const read = () => OPP.map((o, i) => { const cells = S.res.map((r) => [r, val(r, i)]); return { o, i, miss: cells.filter((c) => c[1] === null).map((c) => c[0]), na: cells.filter((c) => c[1] === 'x').map((c) => c[0]), bad: cells.filter((c) => typeof c[1] === 'number' && isNaN(c[1])).map((c) => c[0]), num: cells.filter((c) => typeof c[1] === 'number' && !isNaN(c[1])) }; });
      const backwards = () => !!(S.from && S.to && S.from > S.to);
      const paint = () => {
        $('eqBox').innerHTML = '<div class="fform"><div class="fgrid"><div class="field"><label for="eqRes">Residents, by code, separated by commas<span class="hint">Letters, not names or initials. Up to 20, each once</span></label><input id="eqRes" autocomplete="off" value="' + esc(S.res.join(', ')) + '"></div>' +
          '<div class="field"><label for="eqFrom">From</label><input id="eqFrom" type="date" value="' + esc(S.from) + '"></div><div class="field"><label for="eqTo">To</label><input id="eqTo" type="date" value="' + esc(S.to) + '"></div></div>' +
          '<p class="small muted">How many times each resident was offered each opportunity in this period. Type <b>0</b> for none, <b>x</b> where it was not due or the resident was not eligible, and leave a box <b>blank</b> if you do not know. This records what the department offered, not how residents performed, and an offer is not attendance.</p>' +
          '<div class="scroll"><table class="stack"><thead><tr><th>Opportunity</th>' + S.res.map((r) => '<th>' + esc(r) + '</th>').join('') + '</tr></thead><tbody>' +
          OPP.map((o, i) => '<tr><td data-l="Opportunity">' + esc(o) + '</td>' + S.res.map((r) => '<td data-l="' + esc(r) + '"><input type="text" inputmode="numeric" maxlength="2" autocomplete="off" style="max-width:4.5em" data-i="' + i + '" data-r="' + esc(r) + '" aria-label="' + esc(o + ', resident ' + r + ': a number, x for not due, or blank for not known') + '" value="' + esc((S.c[r] || {})[i] === undefined || (S.c[r] || {})[i] === null ? '' : (S.c[r] || {})[i]) + '"></td>').join('') + '</tr>').join('') +
          '</tbody></table></div><div id="eqSay" aria-live="polite"></div><div class="row"><button type="button" id="eqWord">Download for the committee (no codes)</button><button type="button" id="eqWordOrg">Download the organiser\'s copy (with codes)</button><button type="button" id="eqClear">Clear</button></div></div>';
        say();
      };
      const sum = (x) => {   /* one opportunity, in words that do not name a resident */
        const z = x.num.filter((c) => c[1] === 0).length, pos = x.num.filter((c) => c[1] > 0).map((c) => c[1]), due = S.res.length - x.na.length;
        return x.o + ': counts for ' + x.num.length + ' of ' + due + (due === 1 ? ' resident' : ' residents') + ' for whom it was due; ' + z + ' offered none' + (pos.length ? '; among those offered it, ' + (Math.min(...pos) === Math.max(...pos) ? Math.min(...pos) + ' each' : Math.min(...pos) + ' to ' + Math.max(...pos)) : '') + (x.miss.length ? '; ' + x.miss.length + ' not recorded' : '') + '.';
      };
      const say = () => {
        const R = read(), touched = R.filter((x) => x.num.length || x.na.length || x.bad.length), parts = [], ul = (a, cls) => '<ul>' + a.map((t) => '<li' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(t) + '</li>').join('') + '</ul>';
        const bad = R.filter((x) => x.bad.length);
        if (bad.length) parts.push('<p class="note warn"><b>Correct these first.</b> A box takes a whole number from 0 to 99, x for not due, or nothing. ' + esc(bad.map((x) => x.o + ' (' + x.bad.join(', ') + ')').join('; ')) + '.</p>');
        if (backwards()) parts.push('<p class="note warn"><b>The period ends before it begins.</b> Check the two dates.</p>');
        const miss = touched.filter((x) => x.miss.length), zeros = [], cohort = [], spread = [];
        if (miss.length) parts.push('<h4>Not recorded</h4>' + ul(miss.map((x) => x.o + ': no count for ' + x.miss.join(', ') + '.')) + '<p class="small">A blank is unknown, not zero. Ask for the missing counts before concluding anything about these residents.</p>');
        touched.forEach((x) => {
          const z = x.num.filter((c) => c[1] === 0), pos = x.num.filter((c) => c[1] > 0);
          if (x.num.length && !pos.length) { cohort.push(x.o + ': none of the ' + x.num.length + (x.num.length === 1 ? ' resident' : ' residents') + ' with a count was offered this' + (x.miss.length ? ', and ' + x.miss.length + (x.miss.length === 1 ? ' is' : ' are') + ' not recorded' : '') + '.'); return; }
          z.forEach((c) => zeros.push(x.o + ': ' + c[0] + ' was offered none. Others: ' + pos.map((p) => p[0] + ' ' + p[1]).join(', ') + '.'));
          if (pos.length > 1) { const v = pos.map((p) => p[1]), mn = Math.min(...v), mx = Math.max(...v); if (mx - mn >= 3 && mx >= 2 * mn) spread.push(x.o + ': among those offered it, from ' + mn + ' to ' + mx + '.'); }
        });
        if (zeros.length) parts.push('<h4>Offered none</h4>' + ul(zeros, 'flag') + '<p class="small">Each is listed whatever the others had. Check first that the resident was eligible and that it was due in this period (type x if not). Then offer the opportunity, rather than asking the resident to find it.</p>');
        if (cohort.length) parts.push('<h4>Offered to nobody</h4>' + ul(cohort, 'flag') + '<p class="small">If this was due in the period, the whole group needs an opportunity. That is for the programme to arrange, not for any one resident.</p>');
        if (spread.length) parts.push('<h4>Wide differences</h4>' + ul(spread) + '<p class="small">Identical numbers are not the aim. Ask whether the difference has a reason, such as a posting or a thesis topic.</p>');
        if (!parts.length) parts.push(touched.length ? '<p class="muted">Every resident with a count was offered each opportunity entered, and no count is missing.</p>' : '<p class="muted">Nothing entered yet, so nothing can be said about who was offered what.</p>');
        $('eqSay').innerHTML = parts.join('') + '<p class="small muted">An offer is not attendance, and not a piece of observed work. No ranking, no totals by resident, and no names. Review patterns in confidence through the department\'s educational committee.</p>';
      };
      $('eqBox').addEventListener('input', (e) => { const d = e.target.dataset; if (d.i === undefined) return; S.c[d.r] = S.c[d.r] || {}; S.c[d.r][d.i] = e.target.value; D.store.set('equity', S); say(); });
      $('eqBox').addEventListener('change', (e) => {
        if (e.target.id === 'eqRes') {
          const v = e.target.value.split(',').map((x) => x.trim().toUpperCase()).filter(Boolean);
          const stop = v.some((x) => x.length > 3) ? 'Use short codes such as A, B, C' : new Set(v).size !== v.length ? 'A code appears twice: each resident needs a code of their own' : v.length > 20 ? 'Up to 20 residents on one table. The list was not changed: make a second table for the rest' : !v.length ? 'Enter at least one code' : '';
          if (stop) { D.toast(stop); e.target.value = S.res.join(', '); return; }
          S.res = v; D.store.set('equity', S); paint();
        }
        if (e.target.id === 'eqFrom' || e.target.id === 'eqTo') { S.from = $('eqFrom').value; S.to = $('eqTo').value; D.store.set('equity', S); say(); }
      });
      $('eqBox').addEventListener('click', async (e) => {
        if (e.target.id === 'eqWord' || e.target.id === 'eqWordOrg') {
          const R = read(), touched = R.filter((x) => x.num.length || x.na.length), org = e.target.id === 'eqWordOrg';
          if (R.some((x) => x.bad.length) || backwards()) { D.toast('Correct what is marked above first'); return; }
          if (!touched.length) { D.toast('Nothing entered yet'); return; }
          const gaps = touched.reduce((a, x) => a + x.miss.length, 0);
          const b = [{ h: 1, t: 'Educational opportunities: ' + (org ? 'the organiser\'s copy' : 'patterns for the committee') }, { p: 'Period: ' + (fmtD(S.from) || 'not set') + ' to ' + (fmtD(S.to) || 'not set') + '. ' + S.res.length + (S.res.length === 1 ? ' resident' : ' residents') + ' on the table. This records what the department offered, not performance. An offer is not attendance, and not a piece of observed work.' }];
          if (gaps) b.push({ p: 'INCOMPLETE: ' + gaps + (gaps === 1 ? ' count is' : ' counts are') + ' not recorded. A missing count is unknown, not zero. Do not decide from this sheet until they are filled in.' });
          if (org) { b.push({ p: 'For the person who arranges teaching. Codes can point to one resident in a small department: keep this copy, and take the other one to the committee.' }); touched.forEach((x) => { b.push({ li: x.o + ': ' + S.res.map((r) => { const v = val(r, x.i); return r + ' ' + (v === null ? 'not recorded' : v === 'x' ? 'not due' : v); }).join(', ') }); }); }
          else touched.forEach((x) => { b.push({ li: sum(x) }); });
          b.push({ p: 'For the committee: are any gaps persistent, and what will the department change?' }, { kv: ['What the department will do', ''] }, { kv: ['Who will see to it', ''] }, { kv: ['When this will be looked at again', ''] });
          word('Educational opportunities' + (org ? ' organiser copy' : ''), b);
        }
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

/* ---- MORE33 begin: added in PG 0.33 and Faculty 0.25. Four teaching exercises from the outside reviews of 21 December 2026:
   the missing sentence (role sheets to print), a bad performance that passes a checklist, a replay without the supervisor's voice,
   and the last teaching slot. All fictional. Nothing chosen or typed in them is kept, and none of them marks anybody. ---- */
(function () {
  'use strict';
  var D = window.DWW; if (!D) return;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return D.esc ? D.esc(s) : String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* print one piece of the page by itself: it is copied into a holder that is the only thing a print shows */
  D.printSheet = function (html) {
    if (D.idStop && D.idStop('printed')) return;
    var h = $('printHost'); if (!h) { h = document.createElement('div'); h.id = 'printHost'; document.body.appendChild(h); }
    h.innerHTML = html; document.documentElement.classList.add('printhost');
    var done = function () { document.documentElement.classList.remove('printhost'); h.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    if (D.inClaude) { done(); if (D.printPage) D.printPage(); return; }
    try { window.print(); } catch (e) { done(); }
  };

  /* ================= 1. The missing sentence: four role sheets ================= */
  var LINES = function (n) { var s = ''; for (var i = 0; i < n; i++) s += '<div class="rs-line"></div>'; return s; };
  var SHEETS = [
    ['Resident', 'Give the next person one useful sentence',
      '<p>This is a fictional exercise. Use this page alone. Your colleague will be out of earshot and will receive only one sentence. Speak and write in the language that works best for the group.</p>' +
      '<h3>What you know</h3><p>Asha, a 20-year-old apprentice, has missed two follow-up visits. The register says: did not attend twice. A colleague will arrange the next contact. Your task today is to find out what Asha would like them to do.</p>' +
      '<p>The training clinic offers a morning or a late appointment. It can reach a person by a word at the desk, a call or a short message, each only with permission. Your colleague can ask for clarification. You cannot promise a particular appointment.</p>' +
      '<h3>Your three minutes</h3><p>Speak with Asha for up to two minutes. Take up to one minute to write a single sentence on a separate slip. Use no name. Hand only the slip to the colleague. Listen to what they plan to do without explaining what you meant.</p>' +
      '<p>After Asha has heard the plan, invite one change. Ask her permission before you share the revised line. It is fine to keep the first wording if it worked.</p>' +
      '<h3>My first sentence, if I want to rehearse it here</h3>' + LINES(3) + '<h3>What I would now say differently</h3>' + LINES(3)],
    ['The person', 'Asha: a private role sheet',
      '<p>Keep this page to yourself. Play the part in your own words. You never have to act an illness or tell anything from your own life. You may stop, or change roles, at any time.</p>' +
      '<h3>Your opening line</h3><p>"I do want to come back. The last two times just did not work."</p>' +
      '<h3>What matters to you</h3><p>Your workshop has moved you to a morning shift. You want to keep the apprenticeship and to attend the clinic. You can get here after 4 pm on Tuesdays. If that cannot be arranged, you want someone to talk through the options with you before anything is booked.</p>' +
      '<p>The number on file is a phone your family shares. You do not want the clinic to call or message it. You are at the desk today, and you want to talk about a late appointment before you leave. You do not want your employer contacted or told why you attend.</p>' +
      '<p>Offer these details naturally as the resident asks about the plan. If they have not asked, say "One thing about contacting me" before the conversation ends. This is not a memory trap.</p>' +
      '<h3>When you hear the colleague\'s plan</h3><p>Think of tomorrow. What would the colleague actually do? Could you come back? Is anything about the way they would reach you uncomfortable? You decide whether your private reasons need to travel with the request.</p>' +
      '<p>You may confirm the sentence, change it, or ask the resident to take something out. If it helps, begin with "I would like you to keep" or "Please change the part about".</p>' +
      '<h3>One thing I want the colleague to understand</h3>' + LINES(3) + '<p>"That works for me" is a good outcome too.</p>'],
    ['Receiving colleague', 'Read only the slip you are given',
      '<p>Stay out of earshot during the first conversation. Your job is to arrange a next contact in a fictional clinic. Act only in words: contact nobody and book nothing.</p>' +
      '<h3>What the clinic can do</h3><p>Offer a morning or a late appointment, speak at the desk, or reach someone by telephone or a short message, each only with permission. A time that is asked for may not be free. You may stop and ask a question before you act.</p>' +
      '<p>When the first slip arrives, read it silently. Then say exactly what you would do next: who you would speak to, by what means, and what you still need to confirm. Do not ask the resident to explain the case before your first answer.</p>' +
      '<h3>My first action</h3>' + LINES(3) + '<h3>What I assumed, or still need to check</h3>' + LINES(3) +
      '<h3>After the person has reviewed the plan</h3><p>Wait for a second slip, or for word that the first one stands. Say what you will do now. If a detail changed your action, name it. If the first sentence already worked, say which words made that possible.</p>' +
      '<h3>My action after the review</h3>' + LINES(3) + '<p>A question you could not settle is a useful finding. You do not need to finish the booking to have done this well.</p>'],
    ['Facilitator', 'Twelve minutes, then a different case next week',
      '<p>Print on one side. Give each person only their own page, with two blank slips and a pen. The colleague waits outside for the first conversation. Choose a language everyone shares. Agree that anyone may pause or decline. No clinical decision is being made.</p>' +
      '<table><thead><tr><th>Minutes</th><th>What you say</th></tr></thead><tbody>' +
      '<tr><td>0 to 3</td><td>"Asha and the resident have two minutes together. Then the resident sends one line to our colleague."</td></tr>' +
      '<tr><td>3 to 5</td><td>Bring the colleague back. "From this line alone, what will you do next? What is still unclear?" Ask the resident to listen without correcting.</td></tr>' +
      '<tr><td>5 to 8</td><td>"Asha, does that work for you? You can change one sentence, or keep it." Let the resident agree the wording with her before it is sent.</td></tr>' +
      '<tr><td>8 to 10</td><td>"What will happen now? What changed your mind?" If a second reader is free, give them only the revised slip.</td></tr>' +
      '<tr><td>10 to 12</td><td>"Which detail changed the action? Which personal detail could we have left out?" Agree one question to try next week. Destroy the slips.</td></tr></tbody></table>' +
      '<h3>What to listen for</h3><p>A way of making contact that the person agreed to, a time that can work, nothing disclosed without need, and a clear next question if the time is not free. One line that would work, to be read out only afterwards: "Discuss Tuesday after 4 pm with her at the desk today, agree alternatives if needed, and do not call or message."</p>' +
      '<h3>Seven days later: change what the person wants</h3><p>Keep the same opening line and the two missed visits. Tell the role player, in private, that mornings now work, that the desk is too public, and that she wants a call to her own number at an agreed time. These replace the old instructions, and she offers them openly. Does the resident ask again, or copy last week\'s answer?</p>' +
      '<h3>If the group wants to count</h3><p>Count, without names, the attempts in which the action matched what the person wanted, before and after her change. Count requests for clarification separately. A reader who does better the second time may only have heard the discussion.</p>']
  ];
  function sheet(i) {
    var s = SHEETS[i];
    return '<article class="rolesheet"><p class="rs-top">The missing sentence. Department Without Walls: a psychiatry teaching exercise. Sheet ' + (i + 1) + ' of 4: ' + esc(s[0]) + '</p><h2>' + esc(s[1]) + '</h2>' + s[2] +
      '<p class="rs-foot">Fictional. No real cases, no recording, no mark. Give the slips to the facilitator to destroy after the discussion. Not yet checked by a teacher.</p></article>';
  }
  D.missingSheets = function (which) { return (which === 'all' ? [0, 1, 2, 3] : [+which]).map(sheet).join(''); };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-msprint]'); if (!b) return;
    D.printSheet(D.missingSheets(b.getAttribute('data-msprint')));
  });

  /* ================= 2. Try to pass a bad performance ================= */
  var fp = $('fpBox');
  if (fp) {
    var CHECK = ['Greets the person and says who they are', 'Explains the plan in plain words', 'Asks about concerns', 'Checks understanding by asking the person to say the plan back', 'Agrees a next step'];
    Array.prototype.forEach.call(fp.querySelectorAll('.fpticks'), function (f) {
      var n = f.getAttribute('data-fp');
      f.insertAdjacentHTML('beforeend', CHECK.map(function (c, i) { return '<label for="fp' + n + '_' + i + '"><input type="checkbox" id="fp' + n + '_' + i + '"> <span>' + esc(c) + '</span></label>'; }).join(''));
    });
    fp.addEventListener('change', function (e) { if (e.target && e.target.type === 'checkbox' && $('fpOut').innerHTML) $('fpOut').innerHTML = '<p class="small muted" role="status" id="fpStale50">Ticks changed. Compare again.</p>'; });   /* 0.50 */
    $('fpShow').addEventListener('click', function () {
      var n = function (k) { return fp.querySelectorAll('.fpticks[data-fp="' + k + '"] input:checked').length; }, a = n(1), b = n(2);
      $('fpOut').innerHTML = '<div class="note" style="margin-top:12px"><p style="margin:0 0 6px"><b>Your ticks: script 1, ' + a + ' of 5; script 2, ' + b + ' of 5.</b></p>' +
        '<p style="margin:0 0 6px">Script 1 was written to earn every tick. The candidate greets, explains, asks about concerns, has the plan said back and "agrees" a next step. The person says once that he cannot come on Mondays, and is given Monday. He will not come.</p>' +
        '<p style="margin:0 0 6px">Script 2 is hesitant. The candidate never says who they are, never asks about concerns and never has the plan said back. They hear the one thing that decides whether follow-up happens, change the plan, and say what they do not yet know.</p>' +
        '<p style="margin:0">' + (a >= b ? 'On your ticks the checklist rewards the first script at least as well as the second. ' : 'Your ticks favour the second script, which this checklist does not make easy: look at which lines you refused to credit in script 1, and why. ') +
        'Nothing on this list asks whether the candidate acted on what the person said. Add one line that does, for example "Changes the plan when the person gives a reason it cannot work", decide how much it weighs, and try both scripts again. Then write the reverse pair, a fluent script that listens and a halting one that does not, so that the station is not simply rewarding hesitation.</p></div>';
    });
  }

  /* ================= 3. Replay without the supervisor's voice ================= */
  var rp = $('rpBox');
  if (rp) {
    /* [who, line, key]: key for the resident's lines: own, prompt (it followed the supervisor's words), help (asked for help) */
    var T = [
      ['R', 'Thank you for coming. What would you like us to talk about today?', 'own', 'An open start, with nobody\'s help.'],
      ['P', 'I do not know. Things at home are not good.'],
      ['S', 'Perhaps ask what she had hoped would change.'],
      ['R', 'What had you hoped would change by coming here?', 'prompt', 'The question was the supervisor\'s. Asking it well still counts for something: credit it as done after a prompt.'],
      ['P', 'I wanted my daughter to stop missing school.'],
      ['R', 'How many days has she missed this month, and what happens on those mornings?', 'own', 'The follow-up was the resident\'s own: specific, and about a recent morning.'],
      ['P', 'Most days. She says her stomach hurts. Then I shout, and then I feel bad.'],
      ['S', 'So the mornings end with both of you upset.'],
      ['R', 'Yes. Both of you upset.', 'prompt', 'The summary was the supervisor\'s, and the resident repeats it. With the supervisor\'s line hidden it reads like the resident\'s own reflection.'],
      ['P', 'I am the one who is failing her.'],
      ['R', '(to the supervisor) I am not sure whether to stay with that or go back to the school. What would you do?', 'help', 'The resident noticed a choice and asked at the right moment. That is a skill to credit, not a lapse.'],
      ['S', 'Stay with it. Ask what failing means to her.'],
      ['R', 'When you say you are failing her, what do you mean?', 'prompt', 'Again the supervisor\'s question, asked in the resident\'s voice.'],
      ['P', 'My mother never let me miss a day.'],
      ['R', 'So part of this is about the kind of mother you want to be. Would it help to plan tomorrow morning together, one step at a time?', 'own', 'The link to her own mother and the offer of a small plan were not given to the resident.']
    ];
    var WHO = { R: 'Resident', P: 'Mother', S: 'Supervisor' }, LAB = { own: 'Their own', prompt: 'After a prompt', help: 'Asked for help' }, show = false, picks = {}, checked = false;
    var paint = function () {
      rp.innerHTML = T.map(function (t, i) {
        if (t[0] === 'S') return '<p class="sup' + (show ? '' : ' masked') + '"><b>Supervisor:</b> ' + (show ? esc(t[1]) : '(the supervisor says something here)') + '</p>';
        if (t[0] === 'P') return '<p><b>' + WHO.P + ':</b> ' + esc(t[1]) + '</p>';
        return '<div class="res"><p><b>Resident:</b> ' + esc(t[1]) + '</p><div class="pick" role="group" aria-label="This line of the resident\'s">' + ['own', 'prompt', 'help'].map(function (k) { return '<button type="button" data-rp="' + i + '" data-k="' + k + '" aria-pressed="' + (picks[i] === k) + '">' + LAB[k] + '</button>'; }).join('') + '</div>' +
          (checked ? '<p class="verdict33"><b>' + (picks[i] ? (picks[i] === t[2] ? 'The written view agrees: ' : 'The written view differs: ') : 'The written view: ') + LAB[t[2]].toLowerCase() + '.</b> ' + esc(t[3]) + '</p>' : '') + '</div>';
      }).join('');
      $('rpToggle').textContent = show ? 'Hide the supervisor\'s lines' : 'Show the supervisor\'s lines';
    };
    rp.addEventListener('click', function (e) { var b = e.target.closest('[data-rp]'); if (!b) return; picks[b.getAttribute('data-rp')] = b.getAttribute('data-k'); if (checked) { checked = false; $('rpOut').innerHTML = '<p class="small muted" role="status" id="rpStale50">Choices changed. Compare again.</p>'; } paint(); });
    $('rpToggle').addEventListener('click', function () { show = !show; paint(); });
    $('rpCheck').addEventListener('click', function () {
      checked = true; show = true; paint();
      var res = T.map(function (t, i) { return [t, i]; }).filter(function (x) { return x[0][0] === 'R'; }), done = res.filter(function (x) { return picks[x[1]]; }).length, same = res.filter(function (x) { return picks[x[1]] === x[0][2]; }).length;
      $('rpOut').innerHTML = '<div class="note" style="margin-top:12px"><p style="margin:0 0 6px"><b>' + (done ? 'You chose for ' + done + ' of the resident\'s ' + res.length + ' lines, and the written view agrees on ' + same + '.' : 'You made no choices, so the written view is shown beside each line.') + '</b> It is one teacher\'s reading, not a key: where you differ, say which words you heard.</p>' +
        '<p style="margin:0 0 6px">Of seven lines, three were the resident\'s own, three followed the supervisor\'s words, and one was a request for help. Read with the supervisor hidden, the interview seems to show a resident who summarises feeling and explores meaning. Read in full, those two moves were supplied.</p>' +
        '<p style="margin:0">For the next observed interview, agree beforehand what the supervisor will hold back, and write down what was done unprompted, what was done after a prompt, and what help was asked for. All three are worth knowing.</p></div>';
    });
    paint();
  }

  /* ================= 4. The last teaching slot ================= */
  var ls = $('lsBox');
  if (ls) {
    var ST = { slots: ['Mon', 'Tue', 'Wed', 'Thu'], res: [['A', {}], ['B', {}], ['C', {}], ['D', {}]], ex: false };
    var draw = function () {
      ls.innerHTML = (ST.ex ? '<p class="fict">Fictional example: four invented residents' + (ST.edited ? ', changed by hand' : '') + '</p>' : '') +
        '<div class="scroll"><table class="lsgrid"><thead><tr><th scope="col">Code</th>' + ST.slots.map(function (s, j) { return '<th scope="col"><input type="text" data-idok="1" maxlength="10" data-slot="' + j + '" value="' + esc(s) + '" aria-label="Name of slot ' + (j + 1) + '"></th>'; }).join('') + '</tr></thead><tbody>' +
        ST.res.map(function (r, i) { return '<tr><td><input type="text" maxlength="4" data-res="' + i + '" value="' + esc(r[0]) + '" aria-label="Code of resident ' + (i + 1) + '"></td>' + ST.slots.map(function (s, j) { return '<td><input type="checkbox" data-can="' + i + '_' + j + '"' + (r[1][j] ? ' checked' : '') + ' aria-label="Resident ' + esc(r[0] || String(i + 1)) + ' could come to slot ' + esc(s || String(j + 1)) + '"></td>'; }).join('') + '</tr>'; }).join('') +
        '</tbody></table></div><div class="row noprint" style="margin-top:10px"><button type="button" class="primary" id="lsGo">Compare the two ways</button><button type="button" id="lsAddR">Add a resident</button><button type="button" id="lsAddS">Add a slot</button><button type="button" id="lsEx">Fill the example</button><button type="button" id="lsClear">Clear</button></div><div id="lsOut" aria-live="polite"></div>';
    };
    var read = function () {
      Array.prototype.forEach.call(ls.querySelectorAll('[data-slot]'), function (i) { ST.slots[+i.getAttribute('data-slot')] = i.value.trim(); });
      Array.prototype.forEach.call(ls.querySelectorAll('[data-res]'), function (i) { ST.res[+i.getAttribute('data-res')][0] = i.value.trim().toUpperCase(); });
      Array.prototype.forEach.call(ls.querySelectorAll('[data-can]'), function (i) { var p = i.getAttribute('data-can').split('_'); ST.res[+p[0]][1][+p[1]] = i.checked; });
    };
    /* in the order asked: each resident takes the earliest free slot they can manage */
    var inOrder = function (R, nS) { var used = {}, got = {}; R.forEach(function (r, i) { for (var j = 0; j < nS; j++) if (r[1][j] && !used[j]) { used[j] = 1; got[i] = j; break; } }); return got; };
    /* the most that can be reached: each resident in turn looks for a slot, and a resident already placed moves to another of theirs if that frees one (augmenting paths) */
    var best = function (R, nS) {
      var slotOf = {}, resOf = {};
      var tryPlace = function (i, seen) { for (var j = 0; j < nS; j++) { if (!R[i][1][j] || seen[j]) continue; seen[j] = 1; if (resOf[j] === undefined || tryPlace(resOf[j], seen)) { resOf[j] = i; slotOf[i] = j; return true; } } return false; };
      R.map(function (r, i) { return i; }).sort(function (a, b) { var n = function (k) { var c = 0; for (var j = 0; j < nS; j++) if (R[k][1][j]) c++; return c; }; return n(a) - n(b) || a - b; }).forEach(function (i) { tryPlace(i, {}); });
      return slotOf;
    };
    var say = function () {
      read();
      var out = $('lsOut'), R = ST.res.filter(function (r) { return r[0]; }), nS = ST.slots.length, errs = [];
      var codes = R.map(function (r) { return r[0]; });
      if (codes.some(function (c, i) { return codes.indexOf(c) !== i; })) errs.push('Two rows have the same code. Each resident needs a code of their own.');
      if (codes.some(function (c) { return /[a-z]{4,}/i.test(c); })) errs.push('Use short codes, not names.');
      if (R.length < 2) errs.push('Enter at least two residents, each with a code.');
      if (ST.slots.some(function (s) { return !s; })) errs.push('Every slot needs a name, such as a day.');
      if (errs.length) { out.innerHTML = '<p class="note warn" style="margin-top:12px"><b>Correct these first.</b> ' + esc(errs.join(' ')) + '</p>'; return; }
      var a = inOrder(R, nS), b = best(R, nS), list = function (g) { return R.map(function (r, i) { return g[i] === undefined ? null : r[0] + ' on ' + ST.slots[g[i]]; }).filter(Boolean).join(', ') || 'nobody'; };
      var left = function (g) { return R.filter(function (r, i) { return g[i] === undefined; }).map(function (r) { return r[0]; }); }, na = R.length - left(a).length, nb = R.length - left(b).length;
      var never = R.filter(function (r) { return !ST.slots.some(function (s, j) { return r[1][j]; }); }).map(function (r) { return r[0]; });
      out.innerHTML = '<div class="note" style="margin-top:12px">' + (ST.ex ? '<p class="fict" style="margin:0 0 6px">Fictional example: four invented residents' + (ST.edited ? ', changed by hand' : '') + '</p>' : '') +
        '<p style="margin:0 0 6px"><b>In the order asked: ' + na + ' of ' + R.length + ' reached.</b> ' + esc(list(a)) + '.' + (left(a).length ? ' Without a time: ' + esc(left(a).join(', ')) + '.' : '') + '</p>' +
        '<p style="margin:0 0 6px"><b>Placing those with the fewest times first: ' + nb + ' of ' + R.length + ' reached.</b> ' + esc(list(b)) + '.' + (left(b).length ? ' Without a time: ' + esc(left(b).join(', ')) + '.' : '') + '</p>' +
        (nb > na ? '<p style="margin:0 0 6px">The same ' + nS + ' slots reach ' + (nb - na) + ' more ' + (nb - na === 1 ? 'resident' : 'residents') + ' when nobody takes the only time that someone else could manage.</p>' : '<p style="margin:0 0 6px">Here the order makes no difference to how many are reached.</p>') +
        (left(b).length ? '<p style="margin:0 0 6px"><b>Still owed an observation: ' + esc(left(b).join(', ')) + '.</b> ' + (never.length ? esc(never.join(', ')) + (never.length === 1 ? ' has' : ' have') + ' no possible time among these slots. ' : '') + 'No arrangement of these slots reaches everyone, so the department needs another time, and a named person to arrange it by a date. Add it to the lost-teaching register above.</p>' : '') +
        '<p class="small" style="margin:0">A suggestion to check with the people concerned. It moves nobody and changes no roster.</p></div>';
    };
    ls.addEventListener('click', function (e) {
      var id = e.target.id;
      if (id === 'lsGo') { say(); return; }
      if (id === 'lsAddR') { read(); if (ST.res.length < 12) ST.res.push(['', {}]); draw(); return; }
      if (id === 'lsAddS') { read(); if (ST.slots.length < 8) ST.slots.push('Slot ' + (ST.slots.length + 1)); draw(); return; }
      if (id === 'lsEx') { ST = { slots: ['Mon', 'Tue', 'Wed', 'Thu'], res: [['A', { 0: true, 2: true }], ['B', { 1: true, 3: true }], ['C', { 0: true }], ['D', { 1: true }]], ex: true }; draw(); say(); return; }
      if (id === 'lsClear') { ST = { slots: ['Mon', 'Tue', 'Wed', 'Thu'], res: [['A', {}], ['B', {}], ['C', {}], ['D', {}]], ex: false }; draw(); }
    });
    /* a result belongs to the ticks that made it: the first change takes it away */
    var gone = function () { if (ST.ex) ST.edited = true; var o = $('lsOut'); if (o && o.innerHTML) o.innerHTML = '<p class="note" role="status" style="margin-top:12px">The table has changed since the last comparison, so its result has been taken away. Press Compare the two ways again.</p>'; };
    ls.addEventListener('input', gone); ls.addEventListener('change', gone);
    draw();
  }
})();
/* ---- MORE33 end ---- */
