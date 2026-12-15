(function () {
  var box = document.getElementById('search');
  if (!box) return;
  var q = document.getElementById('q'), out = document.getElementById('results'), browse = document.getElementById('browse');
  var kind = box.getAttribute('data-kind') || '', loading = null;
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function load() {
    if (!loading) loading = fetch('/search.json').then(function (r) { return r.json(); });
    return loading;
  }
  q.addEventListener('input', function () {
    var term = q.value.trim();
    if (browse) browse.hidden = term.length > 0;
    if (!term) { out.innerHTML = ''; return; }
    load().then(function (data) {
      var tokens = norm(term).split(/\s+/);
      var hits = data.filter(function (p) {
        if (kind && p.k !== kind) return false;
        var hay = norm(p.t + ' ' + p.s + ' ' + p.c);
        return tokens.every(function (t) { return hay.indexOf(t) !== -1; });
      });
      out.innerHTML = hits.length ? hits.slice(0, 30).map(function (p) {
        return '<a class="hit" href="' + p.u + '"><span class="tag">' + esc(p.c) + '</span><h3>' + esc(p.t) + '</h3><p>' + esc(p.s) + '</p></a>';
      }).join('') : '<p class="meta">Hakuna matokeo.</p>';
    });
  });
})();
