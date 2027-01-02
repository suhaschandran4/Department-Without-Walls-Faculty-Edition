/* Department Without Walls: Faculty Edition. The forms engine, the tools library and three plain text checkers.
   A form is data in window.DWWF_FORMS (fdata1.js). This file draws it wherever a page has <div data-form="id">,
   fills a fictional example, copies it, makes a Word file (filled or blank), prints it, and keeps a draft or a log
   on this device only when the form says so. No AI: the checkers below are simple rules, shown as such. */
{
  const D = window.DWW;
  if (D) {
    const $ = (id) => document.getElementById(id);
    const esc = D.esc;
    const FORMS = window.DWWF_FORMS || {};
    const TOOLS = window.DWWF_TOOLS || [];
    const IDS = /\b(\d{6,}|uhid|mrn|ip no|op no|cr no|mrd|aadhaar)\b/i;   /* numbers that look like hospital or ID numbers */
    const fn2 = (s) => String(s || '').replace(/[:\/\\?*"<>|]/g, '').replace(/\s+/g, ' ').trim();   /* a file name without characters that turn into underscores */
    const fname = (s) => String(s || '').replace(/[^\w\s]/g, ' ').replace(/[_\s]+/g, ' ').trim().slice(0, 60);
    const fmtD = (v) => (v && D.parseD(v) ? D.fmt(D.parseD(v)) : '');
    const today = D.iso(D.today());
    const FOOT = 'From Department Without Walls: Faculty Edition. Your department\'s practice comes first. No patient identifiers.';
    const asText = (b) => b.map((x) => x.h ? '\n' + x.t.toUpperCase() : x.kv ? x.kv[0] + ': ' + x.kv[1] : (x.li !== undefined ? '- ' + x.li : x.p)).join('\n').trim();
    const opt = (list, cur) => list.map((o) => { const v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('');
    function printOnly(el) {
      if (D.inClaude) { D.printPage(); return; }
      document.body.classList.add('pk'); el.classList.add('pk-on');
      const done = () => { document.body.classList.remove('pk'); el.classList.remove('pk-on'); window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done); try { window.print(); } catch (e) { done(); } setTimeout(done, 60000);
    }
    D.printOnly = printOnly;
    D.asText = asText;
    D.idCheck = (text) => IDS.test(String(text || ''));

    /* ---------- one form ---------- */
    function mount(box, id) {
      const F = FORMS[id];
      if (!F || box.dataset.mounted) return;
      box.dataset.mounted = '1';
      const P = 'f' + id.replace(/[^\w]/g, '') + '_';
      const keep = F.keep || 'none';
      const key = 'f.' + id;
      const fields = F.fields.filter((x) => x.k);
      let L = keep === 'log' ? (D.store.get(key, null) || []) : [];
      /* 0.49: the list is read again from the device before every write, and when another tab changes it, so that one tab cannot write over another's entry.
         base49 is the entry as this tab opened or last saved it: a save over a version that has since changed elsewhere asks first. */
      let base49 = null;
      const fresh49 = () => { if (keep === 'log') { const v = D.store.get(key, null); L = Array.isArray(v) ? v : []; } return L; };
      try { window.addEventListener('storage', (e) => { if (keep !== 'log' || (e.key !== null && String(e.key).slice(-(key.length + 1)) !== '.' + key)) return; fresh49(); try { list(); } catch (x) {} }); } catch (x) {}
      let cur = null, fict = false;   /* PG 0.31 and Faculty 0.23: a fictional example marks everything made from it until the form is cleared */
      const fid = (k) => P + (k === 'Msg' || k === 'List' ? k + 'Field' : k);   /* PG 0.30 and Faculty 0.22: a field called Msg or List keeps an id of its own */
      const field = (x) => {
        if (x.h) return '<h4 class="fh" style="grid-column:1/-1;margin:8px 0 0">' + esc(x.h) + '</h4>';
        if (x.p) return '<p class="small muted" style="grid-column:1/-1;margin:0">' + esc(x.p) + '</p>';
        const i = fid(x.k), hint = x.hint ? '<span class="hint">' + esc(x.hint) + '</span>' : '';
        const lab = '<label for="' + i + '">' + esc(x.l) + hint + '</label>';
        const wide = x.t === 'area' || x.t === 'chips' || x.t === 'check' || x.t === 'rows' || x.w === 'full';
        const wrap = (inner) => '<div class="field"' + (wide ? ' style="grid-column:1/-1"' : '') + '>' + inner + '</div>';
        if (x.t === 'area') return wrap(lab + '<textarea id="' + i + '" style="min-height:' + (x.rows ? x.rows * 26 : 84) + 'px"' + (x.ph ? ' placeholder="' + esc(x.ph) + '"' : '') + '></textarea>');
        if (x.t === 'select') return wrap(lab + '<select id="' + i + '">' + opt([''].concat(x.o).map((o) => (o === '' ? ['', 'Choose'] : o))) + '</select>');
        if (x.t === 'chips') return wrap('<span class="lbl" id="' + i + 'L">' + esc(x.l) + '</span>' + hint + '<div class="chips" role="group" aria-labelledby="' + i + 'L" id="' + i + '">' + x.o.map((o) => '<button type="button" data-chip="' + esc(o) + '" aria-pressed="false">' + esc(o) + '</button>').join('') + '</div>');
        if (x.t === 'check') return wrap('<span class="lbl" id="' + i + 'L">' + esc(x.l) + '</span>' + hint + '<div role="group" aria-labelledby="' + i + 'L" id="' + i + '">' + x.o.map((o, n) => '<label class="chk"><input type="checkbox" data-n="' + n + '"><span>' + esc(o) + '</span></label>').join('') + '</div>');
        if (x.t === 'rows') return wrap('<span class="lbl" id="' + i + 'L">' + esc(x.l) + '</span>' + hint + '<div class="scroll"><table class="stack mtx" aria-labelledby="' + i + 'L" id="' + i + '"><thead><tr><th>' + esc(x.rl || 'Item') + '</th><th>' + esc(x.cl || 'Rating') + '</th></tr></thead><tbody>' +
          x.rows.map((r, n) => '<tr><td data-l="' + esc(x.rl || 'Item') + '">' + esc(r) + '</td><td data-l="' + esc(x.cl || 'Rating') + '"><select data-n="' + n + '" aria-label="' + esc(r) + '">' + opt([['', 'Not rated']].concat(x.o)) + '</select></td></tr>').join('') + '</tbody></table></div>');
        return wrap(lab + '<input id="' + i + '" type="' + (x.t === 'date' ? 'date' : x.t === 'num' ? 'number' : 'text') + '"' + (x.t === 'date' || x.t === 'num' ? '' : ' autocomplete="off"') + (x.ph ? ' placeholder="' + esc(x.ph) + '"' : '') + '>');
      };
      const exBtns = (F.ex || []).map((e, n) => '<button type="button" class="small" data-ex="' + n + '">' + esc(e.label || 'Fill a fictional example') + '</button>').join('');
      box.innerHTML = '<div class="fform" data-fid="' + esc(id) + '">' +
        (F.lead ? '<p style="margin-top:0">' + esc(F.lead) + '</p>' : '') +
        (exBtns ? '<div class="row noprint" style="margin-bottom:10px">' + exBtns + '</div><p class="fict" id="' + P + 'Fict" hidden>Fictional example. It is not kept, and everything made from it says so. Clear the form to start your own.</p>' : '') +
        '<div class="fgrid">' + F.fields.map(field).join('') + '</div>' +
        '<p class="small muted" style="margin:8px 0">' + esc(F.note || (keep === 'none' ? 'Nothing you type here is kept after you leave the page. Use initials, never patient details.' : keep === 'draft' ? 'Your draft is kept on this device only. Use initials, never patient details.' : 'Saved entries are kept only in this browser. Use initials, never patient details.')) + '</p>' +
        '<p class="small" role="status" id="' + P + 'Msg" style="min-height:1.3em;margin:0 0 8px"></p>' +
        '<div class="row noprint">' + (keep === 'log' ? '<button type="button" class="primary" data-act="save">Save on this device</button>' : '') +
        '<button type="button"' + (keep === 'log' ? '' : ' class="primary"') + ' data-act="word">Download Word file</button><button type="button" data-act="copy">Copy</button>' +
        (F.blank === false ? '' : '<button type="button" data-act="blank">Blank form as Word</button>') + '<button type="button" data-act="print">Print</button>' +
        (F.share ? '<button type="button" data-act="share">Save as a file to share</button><button type="button" data-act="open">Open a shared file</button><input type="file" accept=".json,application/json" hidden data-openfile aria-label="Open a shared file">' : '') +
        (keep === 'log' ? '<button type="button" data-act="new">New entry</button>' : '<button type="button" data-act="clear">Clear</button>') + '</div>' +
        (keep === 'log' ? '<div class="panel" style="margin-top:14px"><h4 style="margin-top:0">' + esc(F.listTitle || 'Saved on this device') + '</h4><ul class="loglist" id="' + P + 'List"></ul><div class="row" style="margin-top:10px"><button type="button" class="small" data-act="all">Download all as one Word file</button></div></div>' : '') +
        '</div>';
      const el = (k) => $(fid(k));
      const read = () => {
        const r = {};
        fields.forEach((x) => {
          const e = el(x.k); if (!e) return;
          if (x.t === 'chips') r[x.k] = Array.from(e.querySelectorAll('[aria-pressed=true]')).map((b) => b.dataset.chip);
          else if (x.t === 'check') r[x.k] = Array.from(e.querySelectorAll('input')).map((c) => c.checked);
          else if (x.t === 'rows') r[x.k] = Array.from(e.querySelectorAll('select')).map((s) => s.value);
          else r[x.k] = e.value.trim();
        });
        return r;
      };
      const fill = (r) => {
        r = r || {};
        fields.forEach((x) => {
          const e = el(x.k); if (!e) return;
          const v = r[x.k];
          if (x.t === 'chips') e.querySelectorAll('[data-chip]').forEach((b) => b.setAttribute('aria-pressed', (v || []).indexOf(b.dataset.chip) >= 0));
          else if (x.t === 'check') e.querySelectorAll('input').forEach((c, n) => { c.checked = !!(v || [])[n]; });
          else if (x.t === 'rows') e.querySelectorAll('select').forEach((s, n) => { s.value = (v || [])[n] || ''; });
          else e.value = v !== undefined ? v : (x.t === 'date' && x.today ? today : (x.def || ''));
        });
        $(P + 'Msg').textContent = '';
        D.autogrow(box);
      };
      const textOf = (r) => fields.filter((x) => !x.t || x.t === 'text' || x.t === 'area').map((x) => r[x.k] || '').join(' ');
      const FICT = 'FICTIONAL EXAMPLE. Not a record of a real resident, patient or observation.';
      const FA_ED = /Faculty Edition/.test(FOOT), HERE = FA_ED ? 'Faculty Edition' : 'PG Edition', OTHER = FA_ED ? 'PG Edition' : 'Faculty Edition';
      const isEmpty = (r) => !fields.some((x) => { const v = r[x.k]; return Array.isArray(v) ? v.some(Boolean) : (x.t === 'date' ? false : (v || '') !== (x.def || '')); });
      const setFict = (on) => { fict = !!on; const b = $(P + 'Fict'); if (b) b.hidden = !fict; };
      const keepDraft = () => {   /* a draft is kept only while it holds nothing that looks like a hospital or ID number, and a fictional example is never kept as one */
        if (keep !== 'draft') return;
        const r = read();
        if (IDS.test(textOf(r))) { $(P + 'Msg').textContent = 'That looks like a hospital or ID number. What you type now is not kept on this device until you take it out. Describe a case by its type, never by who the patient is.'; return; }
        if (!fict) D.store.set(key, isEmpty(r) ? null : r);
      };
      const label = (r) => {
        const t = fields.find((x) => (!x.t || x.t === 'text') && r[x.k]);
        const d = fields.find((x) => x.t === 'date' && r[x.k]);
        return (t ? r[t.k] : F.t) + (d ? ', ' + fmtD(r[d.k]) : '');
      };
      const blocks = (r, blank) => {
        const b = [{ h: 1, t: F.doc || F.t }];
        if (!blank && r && r._ex) b.push({ p: FICT });
        if (blank && F.lead) b.push({ p: F.lead });
        F.fields.forEach((x) => {
          if (x.h) { b.push({ h: 2, t: x.h }); return; }
          if (x.p) { if (blank) b.push({ p: x.p }); return; }
          const v = blank ? undefined : r[x.k];
          if (x.t === 'area') { b.push({ kv: [x.l, ''] }); b.push({ p: blank ? '\n\n' : (v || '') }); return; }
          if (x.t === 'chips') { b.push({ kv: [x.l, blank ? x.o.join(' / ') : (v || []).join(', ')] }); return; }
          if (x.t === 'check') { b.push({ kv: [x.l, ''] }); x.o.forEach((o, n) => b.push({ li: (blank ? '[ ] ' : ((v || [])[n] ? '[x] ' : '[ ] ')) + o })); return; }
          if (x.t === 'rows') {
            b.push({ kv: [x.l, blank ? 'Choose one for each: ' + x.o.map((o) => (Array.isArray(o) ? o[1] : o)).join(' / ') : ''] });
            x.rows.forEach((row, n) => { const val = blank ? '' : (v || [])[n]; const o = x.o.find((z) => (Array.isArray(z) ? z[0] : z) === val); b.push({ li: row + ': ' + (val ? (Array.isArray(o) ? o[1] : o) : (blank ? '____' : 'Not rated')) }); });
            return;
          }
          if (x.t === 'date') { b.push({ kv: [x.l, blank ? '' : fmtD(v)] }); return; }
          b.push({ kv: [x.l, blank ? '' : (v || '')] });
        });
        if (F.foot) b.push({ p: F.foot });
        b.push({ p: FOOT });
        return b;
      };
      const list = () => {
        const ul = $(P + 'List'); if (!ul) return;
        ul.innerHTML = L.length ? L.slice().reverse().map((r) => '<li><span>' + esc((r._ex ? 'Fictional example: ' : '') + label(r)) + '</span><span class="row" style="gap:6px"><button type="button" class="small" data-lopen="' + esc(r.id) + '">Open</button><button type="button" class="small" data-ldel="' + esc(r.id) + '">Delete</button></span></li>').join('') : '<li class="muted">' + esc(F.empty || 'Nothing saved yet.') + '</li>';
      };
      const msg = (t) => { $(P + 'Msg').textContent = t; };
      const guard = (r) => { if (IDS.test(textOf(r))) { msg('That looks like a hospital or ID number. Remove it: describe a case by its type, never by who the patient is.'); return false; } return true; };
      box.addEventListener('click', async (e) => {
        const chip = e.target.closest('[data-chip]'); if (chip) { chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') !== 'true'); keepDraft(); return; }
        const ex = e.target.closest('[data-ex]'); if (ex) {
          if (!fict && !isEmpty(read()) && !(await D.confirmBox('Replace what is typed here?', 'The fictional example will take the place of everything in this form.', 'Replace'))) return;
          cur = null; fill(F.ex[+ex.dataset.ex].v); setFict(true); if (keep === 'draft') D.store.set(key, null);
          msg('Fictional example filled in. Everything made from it is marked as a fictional example. Clear the form to start your own.'); return;
        }
        const o = e.target.closest('[data-lopen]'); if (o) { fresh49(); const r = L.find((z) => z.id === o.dataset.lopen); cur = r ? r.id : null; base49 = r ? JSON.stringify(r) : null; if (!r) { list(); msg('That entry is no longer on this device: it was deleted in another tab.'); } fill(r); setFict(r && r._ex); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
        const dl = e.target.closest('[data-ldel]');
        if (dl && await D.confirmBox('Delete this entry?', 'It will be removed from this device.', 'Delete')) { const next49 = fresh49().filter((z) => z.id !== dl.dataset.ldel); if (D.store.set(key, next49) === false) { list(); msg('This entry was not deleted: this device refused the change. Keep this page open and try again.'); return; } L = next49; if (cur === dl.dataset.ldel) { cur = null; base49 = null; fill(null); } list(); return; }
        const a = e.target.closest('[data-act]'); if (!a) return;
        const act = a.dataset.act, r = read();
        if (fict) r._ex = 1;
        if ((act === 'word' || act === 'copy' || act === 'print' || act === 'share') && isEmpty(r)) { msg('Nothing is filled in yet.' + (F.blank === false ? '' : ' For an empty sheet to print or hand out, use Blank form as Word.')); return; }
        if (act === 'save') {
          const miss = fields.find((x) => x.req && !(Array.isArray(r[x.k]) ? r[x.k].some(Boolean) : r[x.k]));
          if (miss) { msg('Add ' + miss.l.toLowerCase() + ' first.'); const m = el(miss.k); if (m && m.focus) m.focus(); return; }
          if (!guard(r)) return;
          if (isEmpty(r)) { msg('Nothing is filled in yet, so nothing was saved.'); return; }   /* 0.49 */
          fresh49();
          if (cur && base49) {
            const there49 = L.find((z) => z.id === cur);
            if (!there49) { if (!(await D.confirmBox('This entry was deleted in another tab', 'Saving now would bring it back. Save what is on this screen as a new entry instead?', 'Save as a new entry'))) { list(); msg('Not saved. The entry stays deleted.'); return; } cur = null; }
            else if (JSON.stringify(there49) !== base49) {
              if (await D.confirmBox('This entry was changed in another tab', 'A different version was saved after you opened this one. Keep both: save what is on this screen as a separate entry?', 'Save as a separate entry')) cur = null;
              else if (!(await D.confirmBox('Replace the other version?', 'What is on this screen will take the place of the version saved in the other tab.', 'Replace it'))) { list(); msg('Not saved. Both versions are as they were.'); return; }
            }
          }
          r.id = cur || ('e' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36));   /* r._ex travels with an entry saved from a fictional example */
          const next49 = L.filter((z) => z.id !== r.id).concat([r]), ok49 = D.store.set(key, next49) !== false, back49 = ok49 ? D.store.get(key, null) : null;
          if (!(ok49 && Array.isArray(back49) && back49.some((z) => z.id === r.id))) { fresh49(); list(); msg('This entry was not saved. Keep this page open and try again.'); D.toast('Not saved: keep this page open and try again'); return; }
          L = next49; cur = r.id; base49 = JSON.stringify(r); list();
          { const own49 = !D.device || D.device() === 'own'; msg(own49 ? 'Saved on this device.' : 'Saved in this tab until it closes.'); D.toast(own49 ? 'Saved on this device' : 'Saved in this tab until it closes'); }
        } else if (act === 'word') { if (!guard(r)) return; D.saveFile(fn2(F.file || F.t) + (fict ? ' fictional example' : (label(r) !== F.t ? ' ' + fname(label(r)) : '')) + '.docx', D.docx(blocks(r, false))); }
        else if (act === 'blank') { D.saveFile(fn2(F.file || F.t) + ' blank.docx', D.docx(blocks({}, true))); }
        else if (act === 'copy') { if (!guard(r)) return; D.copy(asText(blocks(r, false))); }
        else if (act === 'print') { if (!guard(r)) return; if (D.printBlocks49) D.printBlocks49(blocks(r, false), box); else printOnly(box); }   /* 0.49: the entry on the screen, with its title, and nothing else from the page */
        else if (act === 'clear') { if (await D.confirmBox('Clear this form?', 'Everything typed here will be removed.', 'Clear')) { fill(null); setFict(false); if (keep === 'draft') D.store.set(key, null); } }
        else if (act === 'new') { cur = null; base49 = null; fill(null); setFict(false); }
        else if (act === 'share') {
          if (!guard(r)) return;
          D.saveFile(fn2(F.file || F.t) + (fict ? ' fictional example' : '') + ' shared.json', JSON.stringify({ app: 'dww-form', v: 1, form: id, title: F.t, saved: today, made: HERE, fictional: fict || undefined, values: r }, null, 1), 'application/json');
          msg((D.FORM_PEERS || []).indexOf(id) >= 0 ? 'File made. Send it to the person you are working with. It opens in this same form, in the PG Edition or the Faculty Edition, with Open a shared file.'
            : 'File made. It opens in this same form in the ' + HERE + ' only, with Open a shared file. The ' + OTHER + ' has no reader for this form: for comments from a ' + (FA_ED ? 'resident' : 'teacher or guide') + ', send the Word file instead.');
        } else if (act === 'open') { const pick = box.querySelector('[data-openfile]'); if (pick) pick.click(); }
        else if (act === 'all') {
          if (!L.length) { D.toast('Nothing saved yet'); return; }
          const b = [{ h: 1, t: F.listTitle || F.t }, { p: 'Kept on the teacher\'s own device. Printed ' + D.fmt(D.today()) + '.' }];
          L.forEach((z) => { blocks(z, false).forEach((x, n) => { if (n === 0) b.push({ h: 2, t: label(z) }); else if (x.p !== FOOT) b.push(x); }); });
          b.push({ p: FOOT });
          D.saveFile(fn2(F.listTitle || F.t) + '.docx', D.docx(b));
        }
      });
      const pickFile = box.querySelector('[data-openfile]');
      if (pickFile) pickFile.addEventListener('change', async () => {
        try {
          const o = JSON.parse(await D.readFile(pickFile));
          if (!o || o.app !== 'dww-form' || !o.values || typeof o.values !== 'object') throw new Error('not a form');
          if (o.form !== id) { msg('That file is a shared copy of another form' + (typeof o.title === 'string' ? ' (' + o.title.slice(0, 80) + ')' : '') + '. Open it from that form.'); pickFile.value = ''; return; }
          if (!isEmpty(read()) && !(await D.confirmBox('Replace what is typed here?', 'The shared copy will take the place of everything in this form.', 'Replace'))) { pickFile.value = ''; return; }
          cur = null; fill(o.values); setFict(!!(o.fictional || o.values._ex)); keepDraft();
          msg('Opened' + (o.made === 'PG Edition' || o.made === 'Faculty Edition' ? ', made in the ' + o.made : '') + (fict ? '. It is a fictional example' : '') + '. Read it through, then save, print or share it.');
        } catch (err) { msg('That file is not a shared copy of a Department Without Walls form.'); }
        pickFile.value = '';
      });
      if (keep === 'draft') {
        box.addEventListener('input', keepDraft);
        box.addEventListener('change', keepDraft);
        const d0 = D.store.get(key, null); fill(d0);
        if (d0 && IDS.test(textOf(d0))) { D.store.set(key, null); msg('This draft holds what looks like a hospital or ID number, so it is no longer kept on this device. Take the number out to keep the draft.'); }
      } else fill(null);
      list();
    }
    D.mountForm = mount;
    const mountAll = (root) => (root || document).querySelectorAll('[data-form]').forEach((b) => mount(b, b.dataset.form));
    mountAll();

    /* ---------- the tools desk: every form and tool, searchable ---------- */
    const lib = $('toolsLib');
    if (lib) {
      const ROOM = {}; (D.ROOMS || []).forEach((r) => { ROOM[r[0]] = r[1]; });
      const all = Object.keys(FORMS).map((id) => ({ id, t: FORMS[id].t, d: FORMS[id].d || FORMS[id].lead || '', cat: FORMS[id].cat || 'Other', url: '#f:' + id, room: FORMS[id].room || '' }))
        .concat(TOOLS.map((x) => ({ id: '', t: x.t, d: x.d || '', cat: x.cat || 'Other', url: x.url, room: (x.url || '').split('#')[0] })));
      const CATS = (window.DWWF_CATS || []).concat(Array.from(new Set(all.map((x) => x.cat))).filter((c) => (window.DWWF_CATS || []).indexOf(c) < 0));
      lib.innerHTML = '<div class="field" style="max-width:520px"><label for="tlQ">Find a tool<span class="hint">For example: feedback, night call, thesis, blueprint, mentor</span></label><input id="tlQ" type="search" autocomplete="off"></div>' +
        '<div class="chips" id="tlCats" role="group" aria-label="Show one group">' + ['All'].concat(CATS).map((c, n) => '<button type="button" data-cat="' + esc(c) + '" aria-pressed="' + (n === 0) + '">' + esc(c) + '</button>').join('') + '</div>' +
        '<p class="small muted" id="tlN" role="status" style="margin:10px 0"></p><div id="tlOut"></div>';
      let cat = 'All';
      const paint = () => {
        const q = ($('tlQ').value || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
        const hit = all.filter((x) => (cat === 'All' || x.cat === cat) && q.every((w) => (D.searchAlts ? D.searchAlts(w) : [w]).some((t) => (x.t + ' ' + x.d + ' ' + x.cat).toLowerCase().indexOf(t) >= 0)));   /* the same other words as the search at the top */
        /* 0.50: the tool whose name is what was typed comes first, once. When this list has nothing, it gives no count of zero, so that what was found elsewhere leads. */
        const n50 = (s) => String(s || '').toLowerCase().replace(/[\u2018\u2019']/g, '').replace(/[^a-z0-9]+/g, ' ').trim(), nq50 = n50($('tlQ').value), ex50 = nq50 ? hit.find((x) => n50(x.t) === nq50) : null, rest50 = ex50 ? hit.filter((x) => x !== ex50) : hit;
        const card50 = (x) => '<a class="tcard" href="' + esc(x.url) + '"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span>' + (x.room && ROOM[x.room] && x.url.charAt(0) !== '#' ? '<small>In ' + esc(/^The /.test(ROOM[x.room]) ? ROOM[x.room].replace(/^The /, 'the ') : 'the ' + ROOM[x.room]) + '</small>' : '<small>' + (x.id && FORMS[x.id].keep === 'log' ? 'Form, saved on this device' : x.id ? 'Form' : 'Tool') + '</small>') + '</a>';
        $('tlN').textContent = hit.length ? hit.length + (hit.length === 1 ? ' tool' : ' tools') : '';
        $('tlOut').innerHTML = (ex50 ? '<h3 style="margin:22px 0 8px">The tool with this name</h3><div class="tgrid" id="tlExact50">' + card50(ex50) + '</div>' : '') + CATS.filter((c) => rest50.some((x) => x.cat === c)).map((c) => '<h3 style="margin:22px 0 8px">' + esc(c) + '</h3><div class="tgrid">' +
          rest50.filter((x) => x.cat === c).map(card50).join('') + '</div>').join('') ||
          (q.join('').length < 2 ? '<p class="muted">Nothing found. Try a shorter word.</p>' : '');
        if (!hit.length && cat !== 'All' && q.length) { const n50b = all.filter((x) => q.every((w) => (D.searchAlts ? D.searchAlts(w) : [w]).some((t) => (x.t + ' ' + x.d + ' ' + x.cat).toLowerCase().indexOf(t) >= 0))).length; if (n50b) $('tlOut').innerHTML = '<p id="tlAll50">Nothing in ' + esc(cat) + ' for these words. <button type="button" class="small" data-catall="1">Show the ' + n50b + (n50b === 1 ? ' match' : ' matches') + ' in all groups</button></p>'; }
      };
      $('tlOut').addEventListener('click', (e) => { if (!e.target.closest('[data-catall]')) return; cat = 'All'; $('tlCats').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.cat === 'All')); paint(); });
      $('tlQ').addEventListener('input', paint);
      $('tlCats').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; $('tlCats').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); paint(); });
      paint();
      const view = $('toolView');
      const show = () => {
        const h = (location.hash || '').slice(1);
        if (h.indexOf('f:') !== 0 || !FORMS[h.slice(2)]) { if (view) { view.hidden = true; view.innerHTML = ''; } return; }
        const id = h.slice(2), F = FORMS[id];
        view.hidden = false;
        view.innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:8px"><h2 style="margin:0">' + esc(F.t) + '</h2><a class="btn small" href="#">Back to all tools</a></div>' +
          (F.room && ROOM[F.room.split('#')[0]] ? '<p class="small muted" style="margin-top:0">Also in the <a href="' + esc(F.room) + '">' + esc(ROOM[F.room.split('#')[0]]) + '</a>, with guidance around it.</p>' : '') +
          '<div data-form="' + esc(id) + '"></div>';
        mountAll(view);
        view.scrollIntoView({ block: 'start' });
      };
      window.addEventListener('hashchange', show); show();
    }

    /* ---------- three plain text checkers (rules, not judgement) ---------- */
    const words = (t) => (t.match(/[A-Za-z][A-Za-z'-]*/g) || []);
    const sentences = (t) => t.replace(/([.!?])\s+/g, '$1\n').split(/\n+/).map((s) => s.trim()).filter(Boolean);
    const report = (items) => '<ul class="plainlist" style="padding-left:0;list-style:none;margin:8px 0">' + items.map(([ok, t]) => '<li style="padding:6px 0;border-top:1px solid var(--line)"><b class="' + (ok === true ? 'verdict good' : ok === false ? 'verdict poor' : 'verdict mixed') + '">' + (ok === true ? 'Good: ' : ok === false ? 'Look again: ' : 'Consider: ') + '</b>' + esc(t) + '</li>').join('') + '</ul>';

    /* feedback quality */
    D.checkFeedback = (t) => {
      const s = t.trim(), out = [], lw = s.toLowerCase(), n = words(s).length;
      if (!s) return [[false, 'Type one piece of feedback first.']];
      if (IDS.test(s)) return [[false, 'That looks like a hospital or ID number. Remove it.']];
      /* 0.34: a put-down is named first and nothing is praised beside it; what the rules find is reported as found, never as good. The judgement stays with the teacher. */
      const down = lw.match(/\b(hopeless|useless|stupid|idiot|idiotic|dumb|pathetic|worthless|lazy|incompetent|a waste|good for nothing|shameful|disgrace|keep quiet|shut up|stay silent|don'?t (speak|talk|open your mouth)|not fit|unfit to|should not be a doctor|what kind of doctor)\b/g);
      if (down) return [[false, 'It puts the resident down ("' + Array.from(new Set(down)).join('", "') + '"). Rewrite it before anything else: say what you saw, and what to do next.'], [null, 'Nothing else is checked while those words are in it.']];
      const person = /\byou(?:'re| are| were| have been| seem| seemed)\s+(?:so\s+|very\s+|a\s+|an\s+|too\s+|just\s+|really\s+)?(lazy|careless|poor|weak|bad|hopeless|useless|slow|arrogant|rude|incompetent|immature|not serious|not interested|disorganised|disorganized|unprofessional|sloppy|casual|irresponsible|not confident|not good)\b/;
      if (person.test(lw) || /\byour (attitude|personality|nature) is\b/.test(lw)) out.push([false, 'It describes the person, not what they did. Name the behaviour you saw instead.']);
      if (/\b(always|never|every time)\b/.test(lw)) out.push([false, 'Words like "always" and "never" invite argument. Describe one occasion you saw.']);
      if (/\b(other residents|your batch|batchmates?|unlike (him|her|them)|compared to (him|her|others))\b/.test(lw)) out.push([false, 'It compares the resident with others. Compare what they did with the standard you expect.']);
      const seen = /\b(you (asked|did|didn'?t|missed|described|presented|started|stopped|said|wrote|examined|checked|explained|interrupted|summari[sz]ed|forgot|listed|used|took|gave|made|went|began|chose|told|left|spoke|kept|drew|found|held|led|put|read|ran|sat|saw|stood|thought|[a-z]{3,}ed)|when you|i (noticed|saw|heard|watched)|in (the|your) (history|mse|mental status|presentation|interview|notes|formulation|differential|plan|summary))\b/;
      out.push(seen.test(lw) ? [true, 'A phrase that points to something seen or heard ("' + lw.match(seen)[0] + '"). Check that it is what the resident did, not what you concluded.'] : [false, 'No phrase that says what you saw. Start with "When you ..." or "In your history, ...".']);
      const next = /\b(next (time|week|case|presentation)|try|before (the|our|you)|by (monday|tuesday|wednesday|thursday|friday|saturday|sunday|next|tomorrow)|practi[sc]e|bring|prepare|aim to|let'?s|let us|agree|for your next)\b/;
      out.push(next.test(lw) ? [true, 'A phrase that looks like a next step ("' + lw.match(next)[0] + '"). Check that the resident could do it this week.'] : [false, 'No next step was found. Add one thing to do, and when.']);
      if (/\b(read more|work harder|be more (confident|careful|serious)|improve (yourself|your knowledge)|study more|put more effort)\b/.test(lw)) out.push([false, 'Advice such as "read more" is too general to act on. Say what to read or practise, and why.']);
      if (/\b(good job|well done|nice work|good work|excellent|very good)\b/.test(lw) && n < 12) out.push([null, 'Praise helps more when it says what was good, so the resident can do it again.']);
      if (sentences(s).length > 4 || (lw.match(/\balso\b/g) || []).length > 2) out.push([null, 'Several points at once are hard to act on. Choose the one or two that matter most.']);
      if (n < 8) out.push([null, 'Very short feedback is easy to give and hard to use. Add what you saw and what to do next.']);
      return out;
    };
    D.feedbackFrame = 'When you [what you saw or heard], [the effect it had]. Next time, [one specific thing to do], and let us look at it again [when].';

    /* examination question quality */
    D.checkQuestion = (t, kind) => {
      const s = t.trim(), lw = s.toLowerCase(), out = [], n = words(s).length;
      if (!s) return [[false, 'Paste or type one question first.']];
      if (/\b(write (a )?(short )?notes? on|write about|discuss|describe|elaborate on|comment on|what do you know about|write in detail)\b/.test(lw)) out.push([false, 'The task is vague ("write notes on", "discuss"). Say exactly what the answer must do: list, compare, justify, plan, interpret.']);
      if (kind === 'sba') {
        const q50 = lw.split(/[.!]\s+/).filter(Boolean).pop() || lw;   /* 0.50: the sentence that asks, in capitals or not */
      if (/\b(NOT|EXCEPT|LEAST)\b/.test(s) || /\b(except|least likely|least appropriate|incorrect|false)\b/.test(q50) || /\b(is|are|was|were|does|do|would|should|could|can|will) not\b|\bnot (a|an|one|true|correct|seen|found|used|indicated|recommended|part|associated|included)\b/.test(q50)) out.push([false, 'A negatively worded stem ("not", "except", "least") tests reading as much as knowledge. Rewrite it positively if you can.']);
        if (/\b(all of the above|none of the above)\b/.test(lw)) out.push([false, '"All of the above" or "None of the above" lets a candidate answer by elimination.']);
        if (/\b(always|never|only|all|none)\b/.test(lw)) out.push([null, 'Absolute words in options are often wrong for that reason alone, and test-wise candidates know it.']);
        if (!/\?\s*$|which of the following|what is the (most|best)|most likely|best next/.test(lw)) out.push([null, 'An SBA stem should end in a clear question, so it can be answered before the options are read.']);
      }
      if ((s.match(/\?/g) || []).length > 1 || /\b(and|also) (discuss|describe|explain|list|outline)\b/.test(lw)) out.push([null, 'It asks several things. Split it, or give marks for each part in the marking guide.']);
      if (/\b(who first|first described|in which year|eponym|named after)\b/.test(lw)) out.push([false, 'It tests recall of names or dates, which says little about clinical practice.']);
      if (/\b(recent advances|newer drugs|latest)\b/.test(lw)) out.push([null, '"Recent advances" changes meaning from year to year. Name the advance and the time frame.']);
      const vign = /\b(\d{1,2}[- ]?(year|yr)[- ]?old|presents with|is brought|was admitted|a (man|woman|boy|girl|patient|resident))\b/.test(lw);
      out.push(vign ? [null, 'Case-like wording found. Check that the answer cannot be given without the case: if it can, the case is decoration and the question still tests recall.'] : [null, 'No case or context. If you want to test application, add a two- or three-line case.']);
      const long = sentences(s).filter((x) => words(x).length > 30).length;
      if (long) out.push([null, 'Some sentences are over thirty words. Shorter sentences are fairer to candidates reading in a second language.']);
      if (n > 90 && kind !== 'case') out.push([null, 'The question is long. Check that every line is needed to answer it.']);
      out.push([null, 'Check the marking guide says what earns each mark, and that two examiners would give the same mark to the same answer.']);
      return out;
    };

    /* explaining a concept to a chosen learner */
    const JARGON = ['anhedonia', 'alogia', 'avolition', 'abulia', 'echopraxia', 'echolalia', 'neologism', 'tangentiality', 'circumstantiality', 'derailment', 'perseveration', 'transference', 'countertransference', 'ego-dystonic', 'ego-syntonic', 'egodystonic', 'egosyntonic', 'formication', 'apophany', 'catathymic', 'parapraxis', 'alexithymia', 'psychomotor', 'pseudohallucination', 'depersonalisation', 'depersonalization', 'derealisation', 'derealization', 'overvalued', 'confabulation', 'heritability', 'pharmacodynamic', 'pharmacokinetic', 'confounding', 'specificity', 'sensitivity', 'heterogeneity', 'endophenotype', 'nosology', 'phenomenology', 'hermeneutic', 'dialectical', 'mentalisation', 'mentalization', 'anosognosia', 'akathisia', 'catatonia', 'dysphoria', 'euthymia', 'hypomania', 'cyclothymia', 'somatisation', 'somatization'];
    const IDIOM = ['rule of thumb', 'ballpark', 'on the same page', 'red flag', 'grey area', 'gray area', 'game changer', 'tip of the iceberg', 'in a nutshell', 'bottom line', 'ring a bell', 'piece of cake', 'off the top of my head', 'jump the gun'];
    D.checkExplanation = (t, aud) => {
      const s = t.trim(), lw = s.toLowerCase(), out = [], W = words(s), S = sentences(s);
      if (!s) return [[false, 'Type your explanation first, as you would say it.']];
      const avg = W.length / Math.max(1, S.length), longS = S.filter((x) => words(x).length > 25).length;
      out.push([null, 'About ' + W.length + ' words: roughly ' + Math.max(1, Math.round(W.length / 130 * 2) / 2) + ' minute' + (W.length > 195 ? 's' : '') + ' spoken.']);
      out.push(avg <= 20 && !longS ? [true, 'Sentences are short enough to follow by ear.'] : [false, (longS ? longS + ' sentence' + (longS > 1 ? 's are' : ' is') + ' over 25 words. ' : '') + 'Spoken explanations work best in short sentences.']);
      const caps = Array.from(new Set((s.match(/\b[A-Z]{2,6}s?\b/g) || []).filter((x) => !/^(I|OK|II|III|IV)$/.test(x))));
      const unexp = caps.filter((a) => !new RegExp('\\(' + a + '\\)|' + a + ' \\(|' + a + ' (means|stands for|is short for)').test(s));
      if (unexp.length) out.push([aud === 'adv' ? null : false, 'Abbreviations not spelt out: ' + unexp.slice(0, 6).join(', ') + '. Say the full term the first time.']);
      const jar = JARGON.filter((j) => lw.indexOf(j) >= 0);
      const defined = /\b(means|is when|refers to|in other words|that is,|i\.e\.)/.test(lw);
      if (jar.length && (aud === 'new' || aud === 'lang' || aud === 'basic')) out.push([defined ? null : false, 'Technical words for this learner: ' + jar.slice(0, 6).join(', ') + '. ' + (defined ? 'You define at least one; check you define each the first time.' : 'Define each in plain words the first time you use it.')]);
      out.push(/\b(for example|for instance|e\.g\.|imagine|say a patient|a patient who|consider a|picture a|suppose)\b/.test(lw) ? [true, 'It has an example.'] : [false, 'No example. One short case or image usually does more than another definition.']);
      out.push(/\b(unlike|whereas|compared with|not the same as|differs from|the difference between|but not)\b/.test(lw) ? [true, 'It contrasts the idea with something nearby, which helps learners place it.'] : [null, 'Consider a contrast: what the idea is not, or how it differs from the thing it is confused with.']);
      out.push(/\?/.test(s) ? [true, 'It asks the learner something, so you can check understanding.'] : [false, 'No question to the learner. Add one that shows whether they have understood.']);
      out.push(/\b(so,|in short|to sum up|the key point|in summary|the main thing|remember this)\b/.test(lw) ? [true, 'It ends with the main point.'] : [null, 'Close with the one sentence you want them to remember.']);
      if (aud === 'adv') out.push(/\b(however|evidence|debate|uncertain|limitation|controvers|disagree)\b/.test(lw) ? [true, 'It opens the debate or the limits of the evidence, which stretches an advanced learner.'] : [null, 'For an advanced learner, add where the evidence is weak or where experts disagree.']);
      if (aud === 'lang') { const id = IDIOM.filter((i) => lw.indexOf(i) >= 0); out.push(id.length ? [false, 'Idioms that may not translate: ' + id.join(', ') + '. Use plain words.'] : [true, 'No common idioms found.']); }
      if (aud === 'final') out.push([null, 'For a final-year resident, link the idea to how it is examined and to a decision they will make alone soon.']);
      return out;
    };

    /* wire up checkers where a page has them */
    const wire = (btn, run) => { const b = $(btn); if (b) b.addEventListener('click', run); };
    const reportFb = (items) => '<ul class="plainlist" style="padding-left:0;list-style:none;margin:8px 0">' + items.map(([ok, t]) => '<li style="padding:6px 0;border-top:1px solid var(--line)"><b class="' + (ok === false ? 'verdict poor' : 'verdict mixed') + '">' + (ok === true ? 'Found: ' : ok === false ? 'Look again: ' : 'Note: ') + '</b>' + esc(t) + '</li>').join('') + '</ul>';
    wire('fqRun', () => { $('fqOut').innerHTML = reportFb(D.checkFeedback($('fqText').value)) + '<div class="note" style="margin-top:8px"><p style="margin:0 0 6px"><b>Only you can check these.</b> A list of phrases cannot tell whether feedback is fair or kind.</p><ul style="margin:0"><li>Does it describe something the resident can change?</li><li>Could they act on it this week?</li><li>Would you be comfortable hearing it said to you?</li><li>Will they get a real chance to try again, and will you look?</li></ul></div><p class="small muted">A frame that usually works: ' + esc(D.feedbackFrame) + '</p>'; });
    if ($('fqText')) $('fqText').addEventListener('input', () => { if ($('fqOut').innerHTML) $('fqOut').innerHTML = '<p class="small muted" role="status">The text has changed, so the last result has been taken away. Check again when you are ready.</p>'; });
    wire('qqRun', () => { $('qqOut').innerHTML = report(D.checkQuestion($('qqText').value, $('qqKind').value)); });
    wire('rhRun', () => { $('rhOut').innerHTML = report(D.checkExplanation($('rhText').value, $('rhAud').value)); });
    D.reportHTML = report;

    /* ---------- any guide on a page can be printed, copied or saved as Word: buttons with data-print, data-copy or data-word="file name" and data-of="element id" ---------- */
    const blocksOf = (el) => {
      const b = [];
      el.querySelectorAll('h2,h3,h4,p,li,tr').forEach((x) => {
        if (x.closest('.noprint,.row,.stamp,button')) return;
        const t = x.tagName, txt = (x.innerText || x.textContent || '').replace(/\s+/g, ' ').trim(); if (!txt) return;
        if (t === 'H2') b.push({ h: 1, t: txt }); else if (t === 'H3') b.push({ h: 2, t: txt }); else if (t === 'H4') b.push({ h: 3, t: txt });
        else if (t === 'LI') { if (!x.querySelector('li')) b.push({ li: txt }); }
        else if (t === 'TR') b.push({ li: Array.from(x.children).map((c) => (c.innerText || c.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(': ') });
        else if (!x.closest('li,td,th')) b.push({ p: txt });
      });
      return b;
    };
    D.blocksOf = blocksOf;
    document.addEventListener('click', (e) => {
      const btn = e.target.closest && e.target.closest('[data-of]'); if (!btn) return;
      const el = document.getElementById(btn.dataset.of); if (!el) return;
      if (btn.hasAttribute('data-print')) printOnly(el);
      else if (btn.hasAttribute('data-copy')) D.copy(asText(blocksOf(el).concat([{ p: 'From Department Without Walls: Faculty Edition. Your department\'s practice comes first.' }])));
      else if (btn.hasAttribute('data-word')) D.saveFile((btn.dataset.word || 'Guide') + '.docx', D.docx(blocksOf(el).concat([{ p: 'From Department Without Walls: Faculty Edition. Your department\'s practice comes first.' }])));
    });
  }
}
