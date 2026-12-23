/* Department Without Walls: Faculty Edition, added in 0.12. The home page: a box that filters the tasks as you type,
   an optional role that brings a few tasks to the top, and five tasks shown in each group until more are asked for.
   The role is kept with the display settings on this device. It changes the order of this page and nothing else. */
(function () {
  var D = window.DWW; if (!D) return;
  var lists = [].slice.call(document.querySelectorAll('ul.tasks')), first = document.querySelector('h3.taskh');
  if (!lists.length || !first) return;
  var UI = D.ui || (D.ui = D.store.get('ui', null) || {}), host = first.parentNode;
  var ROLE = {
    sr: ['academy.html#senior', 'teaching.html#time', 'teaching.html#build', 'assessment.html#observe', 'supervision.html#calls', 'teaching.html#watch'],
    early: ['teaching.html#build', 'assessment.html#observe', 'research.html#first', 'mentoring.html#start', 'teaching.html#send', 'academy.html#nmc'],
    senior: ['exams.html#blueprint', 'exams.html#examiner', 'academy.html#session', 'academy.html#peer', 'academy.html#committee', 'mentoring.html#letter'],
    head: ['department.html#programme', 'department.html#induction', 'department.html#duty', 'department.html#upward', 'safe.html#after', 'exams.html#organise']
  };
  var box = document.createElement('div'); box.className = 'homectl';
  box.innerHTML = '<div class="field"><label for="taskQ">Type what you need to do</label><input id="taskQ" type="search" autocomplete="off" placeholder="For example: feedback, thesis, roster"></div>' +
    '<div class="field"><label for="taskRole">I am a</label><select id="taskRole"><option value="">Choose, if you like</option><option value="sr">Senior resident</option><option value="early">Teacher in my first years</option><option value="senior">Senior teacher</option><option value="head">Head of department or PG coordinator</option></select></div>' +
    '<p class="small" id="taskMsg" role="status"></p>';
  host.insertBefore(box, first);
  var sug = document.createElement('div'); sug.id = 'taskSug'; host.insertBefore(sug, first);
  var all = []; lists.forEach(function (ul) { [].forEach.call(ul.children, function (li) { all.push(li); }); });
  var byHref = {}; all.forEach(function (li) { var a = li.querySelector('a'); if (a) byHref[a.getAttribute('href')] = li; });

  lists.forEach(function (ul) {
    var n = ul.children.length; if (n <= 5) return;
    [].forEach.call(ul.children, function (li, i) { if (i >= 5) li.classList.add('more'); });
    var b = document.createElement('button'); b.type = 'button'; b.className = 'showall small'; b.textContent = 'Show all ' + n;
    ul.parentNode.insertBefore(b, ul.nextSibling);
    b.addEventListener('click', function () { ul.classList.add('open'); b.parentNode.removeChild(b); var f = ul.children[5] && ul.children[5].querySelector('a'); if (f) f.focus(); });
  });

  var q = document.getElementById('taskQ'), role = document.getElementById('taskRole'), msg = document.getElementById('taskMsg');
  function drawRole() {
    var r = role.value, L = (ROLE[r] || []).map(function (h) { return byHref[h]; }).filter(Boolean);
    sug.innerHTML = L.length ? '<h3 class="taskh">Suggested for this role</h3><ul class="tasks">' + L.map(function (li) { return '<li>' + li.innerHTML + '</li>'; }).join('') + '</ul><p class="small" style="color:#fff;margin:8px 0 0">Suggestions only, and no judgement of what any role should know. Every task is still below.</p>' : '';
  }
  role.addEventListener('change', function () { UI.role = role.value; D.store.set('ui', UI); drawRole(); });
  if (UI.role && ROLE[UI.role]) { role.value = UI.role; drawRole(); }

  q.addEventListener('input', function () {
    var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), hits = 0;
    host.classList.toggle('filtering', !!words.length);
    all.forEach(function (li) { var t = li.textContent.toLowerCase(), ok = words.every(function (w) { return t.indexOf(w) >= 0; }); li.hidden = !ok; if (ok) hits++; });
    lists.forEach(function (ul) { var any = [].some.call(ul.children, function (li) { return !li.hidden; }), h = ul.previousElementSibling; if (h && h.classList.contains('taskh')) h.hidden = !any; ul.hidden = !any; });
    sug.hidden = !!words.length;
    msg.textContent = !words.length ? '' : (hits ? hits + (hits === 1 ? ' task matches.' : ' tasks match.') : 'Nothing here matches. Try Search, which looks through every section and form.');
    if (words.length && !hits && D.searchReady) { var asked = q.value; D.searchReady().then(function () { if (q.value !== asked) return; var r = D.runSearch(asked); if (!r.length && D.runSearchNear) r = D.runSearchNear(asked); if (!r.length) return; msg.innerHTML = 'No task on this page matches. In the rest of the toolkit: ' + r.slice(0, 5).map(function (e) { return '<a href="' + D.esc(e[1]) + '" style="color:inherit">' + D.esc(e[0]) + '</a>'; }).join(' · '); }); }
  });
})();
