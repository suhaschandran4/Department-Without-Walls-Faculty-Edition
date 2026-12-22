/* Department Without Walls, both editions: a counter for a conference abstract.
   The text is counted in the open tab. Nothing typed here is stored or sent anywhere. */
(function () {
  var D = window.DWW, $ = function (id) { return document.getElementById(id); };
  if (!D || !$('absBox')) return;
  var esc = D.esc;
  var IDS = /\b(\d{6,}|uhid|mrn|ip no|op no|cr no|mrd|aadhaar)\b/i;
  var HEADS = /^\s*(background|introduction|aims? and objectives?|aims?|objectives?|materials? and methods?|methods?|methodology|results?|findings|conclusions?|discussion)\s*[:.\-]?\s*/i;
  var words = function (t) { return (t.trim().match(/\S+/g) || []).length; };

  function run() {
    var text = $('absText').value, title = $('absTitle').value.trim(), unit = $('absUnit').value;
    var lim = parseInt($('absLim').value, 10), tl = parseInt($('absTL').value, 10);
    var out = $('absOut');
    if (!text.trim() && !title) { out.innerHTML = ''; return; }
    var w = words(text), c = text.length, n = text.replace(/\s/g, '').length;
    var have = unit === 'w' ? w : (unit === 'c' ? c : n), name = unit === 'w' ? 'words' : (unit === 'c' ? 'characters with spaces' : 'characters without spaces');
    var h = '<p class="abscount"><b>' + w + '</b> words <span>|</span> <b>' + c + '</b> characters with spaces <span>|</span> <b>' + n + '</b> without</p>';
    var notes = [];
    if (lim > 0) {
      if (have > lim) notes.push(['flag', 'Over the limit by ' + (have - lim) + ' ' + name + '. The limit you entered is ' + lim + '.']);
      else notes.push(['', (lim - have) + ' ' + name + ' left of ' + lim + '.']);
    } else notes.push(['', 'Enter the limit from the organisers\' page to see how much room is left.']);
    if (title) {
      var tw = words(title);
      notes.push(['', 'Title: ' + tw + ' words, ' + title.length + ' characters.']);
      if (tl > 0 && title.length > tl) notes.push(['flag', 'The title is over its limit by ' + (title.length - tl) + ' characters.']);
      if (/^(a |an )?(study|evaluation|assessment|analysis|survey) (of|on)\b/i.test(title)) notes.push(['flag', 'The title names the kind of study. Try naming the question or the finding.']);
    }
    /* sections, where the draft uses headings at the start of a line */
    var secs = [], cur = null;
    text.split(/\n/).forEach(function (line) {
      var m = line.match(HEADS);
      if (m) { cur = { h: m[1].replace(/\b\w/, function (x) { return x.toUpperCase(); }), t: line.slice(m[0].length) }; secs.push(cur); }
      else if (cur) cur.t += ' ' + line;
    });
    if (secs.length >= 2) {
      h += '<table class="stack abssec"><thead><tr><th>Section</th><th>Words</th></tr></thead><tbody>' + secs.map(function (s) { return '<tr><td data-l="Section">' + esc(s.h) + '</td><td data-l="Words">' + words(s.t) + '</td></tr>'; }).join('') + '</tbody></table>';
      var res = secs.filter(function (s) { return /^(results?|findings)$/i.test(s.h); })[0];
      if (res && !/\d/.test(res.t)) notes.push(['flag', 'The results have no numbers in them.']);
      if (res && /\b(will be|are awaited|is awaited|is ongoing|are ongoing|is under way|in progress|will be presented|to be analysed|to be analyzed)\b/i.test(res.t)) notes.push(['flag', 'The results read as work not yet done. An abstract reports what you have found.']);
      var hasM = secs.some(function (s) { return /method/i.test(s.h); }), hasC = secs.some(function (s) { return /^conclusion/i.test(s.h); });
      if (!hasM) notes.push(['flag', 'No Methods heading was found.']);
      if (!hasC) notes.push(['flag', 'No Conclusion heading was found.']);
    } else if (text.trim()) notes.push(['', 'No section headings were found at the start of lines. If the organisers ask for a structured abstract, begin each part with its heading, for example "Methods:".']);
    if (!secs.length && /\b(will be|are awaited|is ongoing|will be presented)\b/i.test(text)) notes.push(['flag', 'Part of this reads as work not yet done. An abstract reports what you have found.']);
    /* abbreviations never given in brackets */
    var abbr = {}, m2, re = /\b[A-Z][A-Z0-9]{1,6}\b/g;
    while ((m2 = re.exec(text))) abbr[m2[0]] = 1;
    var loose = Object.keys(abbr).filter(function (a) { return text.indexOf('(' + a + ')') < 0 && !/^(I|II|III|IV|SD|CI|OR|RR|HR)$/.test(a); });
    if (loose.length) notes.push(['', 'Abbreviations not spelt out in brackets: ' + loose.slice(0, 12).join(', ') + '. Check that the organisers allow them.']);
    if (IDS.test(text) || IDS.test(title)) notes.push(['flag', 'This looks like a hospital or ID number. Remove it.']);
    h += '<ul class="absnotes">' + notes.map(function (x) { return '<li' + (x[0] ? ' class="flag"' : '') + '>' + esc(x[1]) + '</li>'; }).join('') + '</ul>';
    out.innerHTML = h;
  }
  ['absText', 'absTitle', 'absLim', 'absTL'].forEach(function (id) { $(id).addEventListener('input', run); });
  $('absUnit').addEventListener('change', run);
  $('absClear').addEventListener('click', function () { $('absText').value = ''; $('absTitle').value = ''; run(); $('absText').focus(); });
})();
