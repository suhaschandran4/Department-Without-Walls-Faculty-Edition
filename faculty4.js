/* Department Without Walls: Faculty Edition. Practice engines: fictional scenarios, rating calibration and the private knowledge check.
   Content is data (fdata2.js, fdata3.js). Scenarios and calibration keep nothing. The knowledge check keeps your own answers on this device
   so it can bring back the ones you got wrong while sure. Nothing is scored for anyone else, and nothing is compared with other teachers. */
{
  const D = window.DWW;
  if (D) {
    const $ = (id) => document.getElementById(id);
    const esc = D.esc;
    const held = (id) => (D.heldFor ? D.heldFor(id) : false);
    const reviewed = (id) => !!(D.credit && D.credit(id).r);
    const HELDNOTE = '<div class="note warn"><p><b>Held back until a teacher has checked it.</b> This part states clinical facts. It is switched off in this copy of the toolkit until a reviewer is recorded.</p></div>';
    const VERDICT = { good: 'A sound first step', mixed: 'Defensible, with care', poor: 'Likely to make things worse' };
  /* 0.50: seven responses describe something that may be right later and leaves the urgent part undone. Each one's own commentary says so, and the heading now does too. For a teacher to confirm. */
  const FIRST50 = { calls3: [3], examiner2: [2], cc5: [3], resident9: [2, 3], calls4: [0, 3] };
  const verdict50 = (x, i) => ((FIRST50[x.id] || []).indexOf(i) >= 0 ? 'Not as the first step' : VERDICT[x.o[i].k]);
    const para = (t) => String(t || '').split(/\n+/).map((x) => '<p>' + esc(x) + '</p>').join('');

    /* ---------- scenarios: choose a response, see why ---------- */
    const SC = window.DWWF_SCEN || [];
    document.querySelectorAll('[data-scen]').forEach((box) => {
      const set = box.dataset.scen, list = SC.filter((x) => x.set === set);
      if (!list.length) { box.innerHTML = '<p class="muted">The scenarios did not load. Reload the page.</p>'; return; }
      const uid = 'sc' + set;
      box.innerHTML = '<p class="fict">Fictional scenarios. Illustrative formative exercises for teachers, not real residents or patients. Real educational decisions need context and your institution\'s processes.</p>' +
        '<div class="field" style="max-width:560px"><label for="' + uid + 'Pick">Choose a scenario</label><select id="' + uid + 'Pick">' + list.map((x, n) => '<option value="' + n + '">' + (n + 1) + '. ' + esc(x.t) + '</option>').join('') + '</select></div>' +
        '<div id="' + uid + 'View" aria-live="polite"></div>';
      const view = $(uid + 'View');
      const show = (n) => {
        const x = list[n]; if (!x) return;
        view.innerHTML = '<article class="scen"><h3 style="margin-top:0">' + esc(x.t) + '</h3>' + (x.who ? '<p class="small muted" style="margin-top:0">' + esc(x.who) + '</p>' : '') +
          '<div class="sit">' + para(x.s) + '</div><p><b>' + esc(x.q || 'What would you do first?') + '</b></p>' +
          '<div class="opts" role="group" aria-label="Possible responses">' + D.mix(x.o.map((o, i) => [o, i])).map(([o, i]) => '<button type="button" data-o="' + i + '" aria-pressed="false">' + esc(o.t) + '</button>').join('') + '</div>' +
          '<div class="fbx"></div>' +
          '<div class="row noprint" style="margin-top:12px"><button type="button" class="small" data-all="1">Show every response and the commentary</button>' + (n + 1 < list.length ? '<button type="button" class="small" data-next="1">Next scenario</button>' : '') + '</div>' +
          '<div class="allx" hidden></div></article>';
      };
      view.addEventListener('click', (e) => {
        const n = +$(uid + 'Pick').value, x = list[n];
        const b = e.target.closest('[data-o]');
        if (b) {
          view.querySelectorAll('[data-o]').forEach((z) => z.setAttribute('aria-pressed', z === b));
          const o = x.o[+b.dataset.o];
          view.querySelector('.fbx').innerHTML = '<div class="fb ' + o.k + '"><p class="verdict ' + o.k + '" style="margin:0 0 4px">' + verdict50(x, +b.dataset.o) + '</p>' + para(o.f) + '</div>';
          return;
        }
        if (e.target.closest('[data-all]')) {
          const a = view.querySelector('.allx'); a.hidden = false;
          a.innerHTML = '<h4>Every response</h4>' + x.o.map((o, i50) => '<div class="fb ' + o.k + '"><p style="margin:0 0 4px"><b>' + esc(o.t) + '</b></p><p class="verdict ' + o.k + '" style="margin:0 0 4px">' + verdict50(x, i50) + '</p>' + para(o.f) + '</div>').join('') +
            (x.p && x.p.length ? '<h4>Principles</h4><ul>' + x.p.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
            (x.a && x.a.length ? '<h4>Avoid</h4><ul>' + x.a.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
            (x.c ? '<h4>Commentary</h4><div class="note">' + para(x.c) + '<p class="small muted">Written by the toolkit team. Experienced teachers\' commentary will replace it after review.</p></div>' : '') +
            (x.l && x.l.length ? '<p class="small">' + x.l.map((l) => { const pg = /^pg:/.test(l[1]), u = pg ? ((D.CFG && D.CFG.pg) || '') + l[1].slice(3) : l[1]; return '<a href="' + esc(u) + '"' + (pg || /^https?:/.test(u) ? ' class="pg" target="_blank" rel="noopener"' : '') + '>' + esc(l[0]) + (pg ? ' (PG version)' : '') + '</a>'; }).join(' · ') + '</p>' : '');
          return;
        }
        if (e.target.closest('[data-next]')) { $(uid + 'Pick').value = String(n + 1); show(n + 1); view.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      });
      $(uid + 'Pick').addEventListener('change', () => show(+$(uid + 'Pick').value));
      show(0);
      const go50 = () => { const a = (location.hash || '').split(':')[1] || '', n = a ? list.findIndex((x) => x.id === a) : -1; if (n < 0) return; $(uid + 'Pick').value = String(n); show(n); setTimeout(() => { try { const r = view.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 110), behavior: 'auto' }); } catch (e) {} }, 500); };
      go50(); window.addEventListener('hashchange', go50);
    });

    /* ---------- calibration: rate first, then see what the case was written to test ---------- */
    const CAL = window.DWWF_CAL || [];
    document.querySelectorAll('[data-cal]').forEach((box) => {
      const set = box.dataset.cal, list = CAL.filter((x) => x.set === set), uid = 'cl' + set;
      if (box.dataset.held && held(box.dataset.held)) { box.innerHTML = HELDNOTE; return; }
      if (!list.length) { box.innerHTML = '<p class="muted">The cases did not load. Reload the page.</p>'; return; }
      box.innerHTML = '<p class="fict">Fictional performances, written for practice. Nothing here is a real resident or candidate, and no score here counts for anything.</p>' +
        '<div class="field" style="max-width:560px"><label for="' + uid + 'Pick">Choose a case</label><select id="' + uid + 'Pick">' + list.map((x, n) => '<option value="' + n + '">' + (n + 1) + '. ' + esc(x.t) + '</option>').join('') + '</select></div><div id="' + uid + 'View"></div>' +
        '<details style="margin-top:16px"><summary>Rating together as a department</summary><div><p>Ask each teacher to rate the same case alone, without discussion. Then type the ratings here, separated by commas, and talk about the spread before you look at what the case tests.</p>' +
        '<div class="field" style="max-width:420px"><label for="' + uid + 'Grp">Ratings from your group</label><input id="' + uid + 'Grp" inputmode="numeric" placeholder="For example: 4, 6, 5, 3, 6"></div><p id="' + uid + 'GrpOut" role="status" class="small"></p></div></details>';
      const view = $(uid + 'View');
      const show = (n) => {
        const x = list[n];
        view.innerHTML = '<article class="scen"><h3 style="margin-top:0">' + esc(x.t) + '</h3><p><b>What you are rating:</b> ' + esc(x.task) + '</p>' +
          '<div class="perf">' + esc(x.perf) + '</div>' +
          '<div class="fgrid" style="margin-top:12px"><div class="field"><label for="' + uid + 'R">Your rating</label><select id="' + uid + 'R"><option value="">Choose</option>' + x.scale.map((s) => '<option value="' + esc(s[0]) + '">' + esc(s[1]) + '</option>').join('') + '</select></div>' +
          '<div class="field"><label for="' + uid + 'Why">One line on why<span class="hint">Write it before you look</span></label><input id="' + uid + 'Why" autocomplete="off"></div></div>' +
          '<div class="row"><button type="button" class="primary small" data-rev="1">See what this case was written to test</button></div><div class="revx" hidden></div></article>';
      };
      view.addEventListener('click', (e) => {
        if (!e.target.closest('[data-rev]')) return;
        const x = list[+$(uid + 'Pick').value], r = $(uid + 'R').value;
        if (!r) { D.toast('Rate it first, then look'); $(uid + 'R').focus(); return; }
        const a = view.querySelector('.revx'); a.hidden = false;
        a.innerHTML = '<div class="note"><p><b>Written to test:</b> ' + esc(x.written) + '</p>' +
          (x.evidence && x.evidence.length ? '<p style="margin-bottom:4px"><b>What the description supports</b></p><ul>' + x.evidence.map((v) => '<li>' + esc(v) + '</li>').join('') + '</ul>' : '') +
          (x.ask && x.ask.length ? '<p style="margin-bottom:4px"><b>Talk about</b></p><ul>' + x.ask.map((v) => '<li>' + esc(v) + '</li>').join('') + '</ul>' : '') +
          '<p class="small muted">There is no official score for this case. The point is to agree criteria you can defend, not to give identical marks.</p></div>';
      });
      $(uid + 'Pick').addEventListener('change', () => show(+$(uid + 'Pick').value));
      $(uid + 'Grp').addEventListener('input', () => {
        const v = $(uid + 'Grp').value.split(/[,;\s]+/).filter(Boolean).map(Number).filter((z) => !isNaN(z));
        const o = $(uid + 'GrpOut');
        if (v.length < 2) { o.textContent = 'Type at least two ratings.'; return; }
        const s = v.slice().sort((p, q) => p - q), med = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2, range = s[s.length - 1] - s[0];
        o.innerHTML = esc(v.length + ' ratings. Lowest ' + s[0] + ', highest ' + s[s.length - 1] + ', middle ' + med + '. ') + (range >= 3 ? '<b>A spread of ' + range + ' points.</b> Ask the highest and the lowest rater to say what they saw, then agree what would justify each score.' : esc('A spread of ' + range + (range === 1 ? ' point' : ' points') + '. Check you agree for the same reasons, not by chance.'));
      });
      show(0);
    });

    /* ---------- the knowledge check: private, with confidence ---------- */
    const KQ = window.DWWF_KQ;
    const kc = $('kcBox');
    if (kc) {
      if (held('learning.check')) { kc.innerHTML = HELDNOTE; if ($('kmBox')) $('kmBox').innerHTML = '<p class="muted">Your map appears here when the knowledge check is available.</p>'; }
      else if (!KQ) kc.innerHTML = '<p class="muted">The questions did not load. Reload the page.</p>';
      else {
        const DOM = KQ.domains, ITEMS = KQ.items;
        const S = () => D.store.get('kc', null) || {};
        const CONF = [['sure', 'Sure'], ['fair', 'Fairly sure'], ['guess', 'Guessing']];
        const GAP = { 'true.sure': 90, 'true.fair': 30, 'true.guess': 10, 'false.sure': 2, 'false.fair': 4, 'false.guess': 4 };
        const cat = (ok, conf) => ok ? (conf === 'sure' ? 'Correct and sure: reinforce now and then.' : 'Correct but unsure: consolidate it.') : (conf === 'sure' ? 'Wrong but sure: a possible misconception. It will come back first.' : 'Wrong and unsure: an acknowledged learning need.');
        kc.innerHTML = '<div class="fform"><span class="lbl" id="kcDL">Areas</span><div class="chips" role="group" aria-labelledby="kcDL" id="kcDom">' + DOM.map((d) => '<button type="button" data-d="' + esc(d[0]) + '" aria-pressed="true">' + esc(d[1]) + '</button>').join('') + '</div>' +
          '<div class="fgrid" style="margin-top:10px"><div class="field"><label for="kcN">How many</label><select id="kcN"><option value="5">5 questions</option><option value="10" selected>10 questions</option><option value="999">All in these areas</option></select></div>' +
          '<div class="field"><label for="kcMode">Which first</label><select id="kcMode"><option value="due">Due for review, then new</option><option value="mis">Wrong but sure, first</option><option value="new">New questions only</option></select></div></div>' +
          '<div class="row"><button type="button" class="primary" id="kcGo">Start</button></div><p class="small muted" style="margin:8px 0 0">A round draws from each chosen area in turn, and the answers come in a new order each time.</p></div><div id="kcQ" style="margin-top:14px" aria-live="polite"></div>';
        $('kcDom').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
        let round = [], at = 0, tally = { 'true.sure': 0, 'true.fair': 0, 'true.guess': 0, 'false.sure': 0, 'false.fair': 0, 'false.guess': 0 };
        /* 0.33: a round draws from each chosen area in turn, so ten questions are a mixed sample and not the first ten in the file */
        const spread = (L) => { const by = {}, order = []; L.forEach((q) => { if (!by[q.d]) { by[q.d] = []; order.push(q.d); } by[q.d].push(q); }); const out = []; for (let i = 0; out.length < L.length; i++) order.forEach((d) => { if (by[d][i]) out.push(by[d][i]); }); return out; };
        const pick = () => {
          const doms = Array.from($('kcDom').querySelectorAll('[aria-pressed=true]')).map((b) => b.dataset.d), st = S(), t = D.today(), mode = $('kcMode').value;
          let pool = ITEMS.filter((q) => doms.indexOf(q.d) >= 0 && !(D.heldName && D.heldName(q.id)));   /* 0.52 */
          const due = (q) => st[q.id] && D.parseD(st[q.id].due) <= t;
          if (mode === 'new') pool = pool.filter((q) => !st[q.id]);
          else if (mode === 'mis') pool.sort((p, q) => ((st[q.id] && !st[q.id].c && st[q.id].f === 'sure') ? 1 : 0) - ((st[p.id] && !st[p.id].c && st[p.id].f === 'sure') ? 1 : 0));
          else pool = spread(pool.filter(due)).concat(spread(pool.filter((q) => !st[q.id]))).concat(pool.filter((q) => st[q.id] && !due(q)));
          if (mode === 'new') pool = spread(pool);
          return pool.slice(0, +$('kcN').value);
        };
        const draft = reviewed('learning.check') ? '' : '<p class="small" style="color:var(--warn);font-weight:600;margin:6px 0 0">Draft explanation: not yet checked by a teacher.</p>';
        const showQ = () => {
          const q = round[at];
          if (!q) {
            const n = round.length;
            $('kcQ').innerHTML = '<div class="panel"><h3 style="margin-top:0">This round</h3><p>' + n + ' question' + (n === 1 ? '' : 's') + '. Nobody else sees this.</p><div class="cal2">' +
              [['true.sure', 'Correct and sure'], ['true.fair', 'Correct, fairly sure'], ['true.guess', 'Correct, guessing'], ['false.sure', 'Wrong but sure'], ['false.fair', 'Wrong, fairly sure'], ['false.guess', 'Wrong, guessing']].map((c) => '<div' + (c[0] === 'false.sure' && tally[c[0]] ? ' class="hot"' : '') + '><b>' + tally[c[0]] + '</b>' + esc(c[1]) + '</div>').join('') +
              '</div><p class="small muted" style="margin-bottom:0">Answers given wrongly but with confidence come back first, because a misconception taught with confidence travels furthest. See your map in <a href="#check">Your learning map</a> below.</p></div>';
            paintMap(); return;
          }
          const s50 = S()[q.id], early50 = !!(s50 && s50.due && D.parseD(s50.due) > D.today());   /* 0.50: a question brought back before its date says so */
    $('kcQ').innerHTML = '<article class="scen kq"><p class="small muted" style="margin-top:0">Question ' + (at + 1) + ' of ' + round.length + ' · ' + esc((DOM.find((d) => d[0] === q.d) || [0, ''])[1]) + (early50 ? ' · <b id="kcEarly50">Early practice: not due until ' + esc(D.fmt(D.parseD(s50.due))) + '</b>' : '') + '</p><p style="font-size:17px"><b>' + esc(q.q) + '</b></p>' +
            '<div class="opts" role="group" aria-label="Options">' + D.mix(q.o.map((o, i) => [o, i])).map(([o, i]) => '<button type="button" data-k="' + i + '" aria-pressed="false">' + esc(o) + '</button>').join('') + '</div>' +
            '<span class="lbl" id="kcCL">How sure are you?</span><div class="conf chips" role="group" aria-labelledby="kcCL">' + CONF.map((c) => '<button type="button" data-c="' + c[0] + '" aria-pressed="false">' + c[1] + '</button>').join('') + '</div>' +
            '<div class="row"><button type="button" class="primary small" id="kcChk">Check</button></div><div id="kcFb"></div></article>';
        };
        $('kcGo').addEventListener('click', () => {
          round = pick(); at = 0; Object.keys(tally).forEach((k) => { tally[k] = 0; });
          if (!round.length) { $('kcQ').innerHTML = '<p class="muted">Nothing to show with these choices. Choose more areas, or "Due for review, then new".</p>'; return; }
          showQ();
        });
        $('kcQ').addEventListener('click', (e) => {
          const k = e.target.closest('[data-k]'); if (k && !$('kcQ').dataset.done) { $('kcQ').querySelectorAll('[data-k]').forEach((z) => z.setAttribute('aria-pressed', z === k)); return; }
          const c = e.target.closest('[data-c]'); if (c) { $('kcQ').querySelectorAll('[data-c]').forEach((z) => z.setAttribute('aria-pressed', z === c)); return; }
          if (e.target.id === 'kcChk') {
            const ch = $('kcQ').querySelector('[data-k][aria-pressed=true]'), cf = $('kcQ').querySelector('[data-c][aria-pressed=true]');
            if (!ch || !cf) { D.toast(!ch ? 'Choose an answer first' : 'Say how sure you are'); return; }
            const q = round[at], ok = +ch.dataset.k === q.a, conf = cf.dataset.c, kk = ok + '.' + conf;
            tally[kk]++;
            const st = S(), o = st[q.id] || { n: 0 };
            /* 0.50: a right answer on the same day as a wrong one, after the answer was shown, is a correction with feedback: the first answer and its review date stand */
        const fb50 = !!st[q.id] && o.d === D.iso(D.today()) && o.c === false && ok;
        o.n++; if (fb50) o.fb = o.d; else { o.c = ok; o.f = conf; o.d = D.iso(D.today()); o.due = D.iso(D.addDays(D.today(), GAP[kk])); if (!ok && conf === 'sure') o.m = (o.m || 0) + 1; }
            st[q.id] = o; D.store.set('kc', st);
            $('kcQ').querySelectorAll('[data-k]').forEach((z) => { z.disabled = true; if (+z.dataset.k === q.a) z.style.boxShadow = 'inset 0 0 0 2px var(--ok)'; });
        $('kcQ').querySelectorAll('[data-c]').forEach((z) => { z.disabled = true; });   /* 0.50: how sure you were is fixed with the answer */
            $('kcChk').remove();
            $('kcFb').innerHTML = '<div class="fb ' + (ok ? 'good' : (conf === 'sure' ? 'poor' : 'mixed')) + '"><p class="verdict ' + (ok ? 'good' : 'poor') + '" style="margin:0 0 4px">' + (ok ? 'Correct.' : 'Not this one. The answer is: ' + esc(q.o[q.a])) + '</p><p style="margin:0 0 6px">' + esc(cat(ok, conf)) + '</p>' + (fb50 ? '<p class="small" id="kcFb50" style="margin:0 0 6px"><b>Corrected after seeing the answer.</b> Your first answer today stands on your map, and the question comes back on the date it set.</p>' : '') + para(q.why) + draft +
              (q.src ? '<p class="small muted" style="margin-bottom:0">Source: ' + esc(q.src) + '</p>' : '') + '</div><div class="row" style="margin-top:10px"><button type="button" class="small primary" id="kcNext">' + (at + 1 < round.length ? 'Next question' : 'Finish') + '</button></div>';
            return;
          }
          if (e.target.id === 'kcNext') { at++; showQ(); }
        });
        const paintMap = () => {
          const box = $('kmBox'); if (!box) return;
          const st = S(), mine = D.store.get('kcMine', null) || [];
          box.innerHTML = '<p>Mark the areas you know best, so the map can tell depth from breadth. This is your own view, not a rating by anyone.</p><div class="chips" role="group" aria-label="My principal areas" id="kmMine">' +
            DOM.map((d) => '<button type="button" data-m="' + esc(d[0]) + '" aria-pressed="' + (mine.indexOf(d[0]) >= 0) + '">' + esc(d[1]) + '</button>').join('') + '</div>' +
            '<div class="scroll" style="margin-top:12px"><table class="stack"><thead><tr><th>Area</th><th>Path</th><th>Answered</th><th>What it suggests</th></tr></thead><tbody>' +
            DOM.map((d) => {
              const its = ITEMS.filter((q) => q.d === d[0]).filter((q) => st[q.id]), n = its.length;
              const mis = its.filter((q) => !st[q.id].c && st[q.id].f === 'sure').length, wrong = its.filter((q) => !st[q.id].c).length, unsure = its.filter((q) => st[q.id].c && st[q.id].f !== 'sure').length;
              const say = n < 3 ? 'Not enough answered yet to say anything.' : mis ? mis + ' confident error' + (mis > 1 ? 's' : '') + ' to revisit first.' : wrong ? 'An acknowledged learning need: ' + wrong + ' answered wrongly.' : unsure ? 'Mostly right; consolidate the ' + unsure + ' answered without confidence.' : 'Correct and sure so far. Revisit now and then.';
              return '<tr><td data-l="Area">' + esc(d[1]) + '</td><td data-l="Path">' + (mine.indexOf(d[0]) >= 0 ? 'Depth' : 'Breadth') + '</td><td data-l="Answered">' + n + ' of ' + ITEMS.filter((q) => q.d === d[0]).length + '</td><td data-l="What it suggests"' + (mis ? ' class="flagbad"' : '') + '>' + esc(say) + '</td></tr>';
            }).join('') + '</tbody></table></div><p class="small muted">Based only on the questions you chose to answer here. A short check cannot rate knowledge, and an area with few answers is unknown, not weak.</p>' +
            '<div class="row"><button type="button" class="small" id="kmClear">Erase my answers</button></div>';
          $('kmMine').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; const m = D.store.get('kcMine', null) || []; const i = m.indexOf(b.dataset.m); if (i >= 0) m.splice(i, 1); else m.push(b.dataset.m); D.store.set('kcMine', m); paintMap(); });
          $('kmClear').addEventListener('click', async () => { if (await D.confirmBox('Erase your answers?', 'Your knowledge-check answers on this device will be removed.', 'Erase')) { D.store.set('kc', null); paintMap(); } });
        };
        paintMap();
      }
    }
  }
}
