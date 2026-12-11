/* EPS Facile — recherche dans le site, sans dépendance et sans réseau.
   L'index (search-index.json) est produit à la construction du site et chargé
   une seule fois ; tout le classement se fait dans le navigateur. */
(function () {
  'use strict';

  var out = document.getElementById('out');
  var input = document.getElementById('q');
  var form = document.getElementById('searchform');
  var hint = document.getElementById('hint');
  var chips = document.getElementById('chips');
  if (!out || !input) return;

  var pages = null;
  var ready = false;

  /* ---- pliage : minuscules, accents français, voyelles et formes arabes ---- */
  function foldChar(c) {
    var m = { '\u0623': '\u0627', '\u0625': '\u0627', '\u0622': '\u0627', '\u0671': '\u0627',
              '\u0649': '\u064a', '\u0626': '\u064a', '\u0624': '\u0648', '\u0629': '\u0647' };
    return m[c] || c;
  }
  function fold(s) {
    s = String(s || '').toLowerCase();
    if (s.normalize) {
      s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    var o = '', i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if ((c >= '\u064b' && c <= '\u065f') || c === '\u0670' || c === '\u0640' ||
          (c >= '\u06d6' && c <= '\u06ed')) continue;
      o += foldChar(c);
    }
    return o.replace(/[\u2019\u2018']/g, ' ').replace(/[^0-9a-z\u0600-\u06ff]+/g, ' ').replace(/^\s+|\s+$/g, '');
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---- chargement de l'index ---- */
  function load(cb) {
    if (ready) return cb();
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'search-index.json', true);
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300) {
        try { pages = JSON.parse(xhr.responseText).pages; } catch (e) { pages = null; }
      }
      if (pages) {
        pages.forEach(function (p) {
          p._t = fold(p.t + ' ' + p.h1 + ' ' + p.k);
          p._h = fold(p.h);
          p._d = fold(p.d);
          p._x = fold(p.x);
        });
        ready = true;
        cb();
      } else {
        out.innerHTML = '<p class="res-count">L\u2019index de recherche n\u2019a pas pu \u00eatre charg\u00e9. R\u00e9essayez en rechargeant la page.</p>';
      }
    };
    xhr.onerror = function () {
      out.innerHTML = '<p class="res-count">L\u2019index de recherche n\u2019a pas pu \u00eatre charg\u00e9. R\u00e9essayez en rechargeant la page.</p>';
    };
    xhr.send();
  }

  /* ---- classement ---- */
  function search(q) {
    var terms = fold(q).split(' ').filter(function (t) { return t.length > 1 || /[0-9]/.test(t); });
    if (!terms.length) return [];
    var res = [];
    var phrase = terms.join(' ');
    /* un mot courant (note, sur, 20) pese moins qu'un mot rare (VMA, haies) */
    var idf = terms.map(function (t) {
      var df = 0;
      pages.forEach(function (p) {
        if (p._t.indexOf(t) > -1 || p._h.indexOf(t) > -1 || p._d.indexOf(t) > -1 || p._x.indexOf(t) > -1) df++;
      });
      return Math.log(1 + pages.length / Math.max(df, 1));
    });
    pages.forEach(function (p) {
      var score = 0, i, t, w;
      for (i = 0; i < terms.length; i++) {
        t = terms[i];
        w = 0;
        if (p._t.indexOf(t) > -1) w += 12;
        if (p._t.indexOf(t) === 0) w += 8;
        if (p._h.indexOf(t) > -1) w += 5;
        if (p._d.indexOf(t) > -1) w += 3;
        if (p._x.indexOf(t) > -1) w += 2;
        if (!w) return;
        score += w * idf[i];
      }
      if (terms.length > 1 && p._t.indexOf(phrase) > -1) score += 30;
      if (terms.length > 1 && p._x.indexOf(phrase) > -1) score += 8;
      res.push({ p: p, s: score, len: p.t.length });
    });
    res.sort(function (a, b) { return b.s - a.s || a.len - b.len; });
    return { list: res.slice(0, 20), total: res.length };
  }

  /* ---- extrait : la première phrase où le mot apparaît ---- */
  function snippet(p, terms) {
    var words = p.x.split(' '), i, j, k, hit = -1, w;
    for (i = 0; i < words.length && hit < 0; i++) {
      w = fold(words[i]);
      if (!w) continue;
      for (j = 0; j < terms.length; j++) {
        if (w.indexOf(terms[j]) === 0 || (terms[j].length > 4 && w.indexOf(terms[j]) > -1)) { hit = i; break; }
      }
    }
    if (hit < 0) hit = 0;
    var from = Math.max(0, hit - 12), to = Math.min(words.length, hit + 22);
    var txt = (from > 0 ? '\u2026 ' : '') + words.slice(from, to).join(' ') + (to < words.length ? ' \u2026' : '');
    var html = esc(txt);
    terms.forEach(function (t) {
      if (t.length < 3) return;
      html = html.replace(new RegExp('([^\\s>]*' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\s<]*)', 'gi'),
        '<mark>$1</mark>');
    });
    return html.replace(/<mark>(<mark>)+/g, '<mark>').replace(/<\/mark>(<\/mark>)+/g, '</mark>');
  }

  function render(q) {
    if (!ready) { load(function () { render(q); }); return; }
    var terms = fold(q).split(' ').filter(function (t) { return t.length > 1 || /[0-9]/.test(t); });
    if (!terms.length) { out.innerHTML = ''; return; }
    var found = search(q), res = found.list, total = found.total;
    var head = '<p class="res-count">' + (total ? total + (total > 1 ? ' r\u00e9sultats' : ' r\u00e9sultat')
      : 'Aucun r\u00e9sultat') + ' pour \u00ab\u00a0' + esc(q) + '\u00a0\u00bb' +
      (total > res.length ? ' \u2014 les 20 plus pertinents' : '') + '</p>';
    if (!res.length) {
      out.innerHTML = head + '<div class="res-empty"><p>Essayez un mot plus court, le nom d\u2019un sport, d\u2019un niveau (1AC, 2AC, tronc commun, 1re Bac\u2026) ou d\u2019un texte officiel.</p></div>';
      return;
    }
    var li = res.map(function (r) {
      var p = r.p;
      var k = (p.k || p.s || '').trim();
      return '<li><p class="res-k">' + esc(k) + '</p>' +
        '<h2 class="res-t"><a dir="auto" href="' + esc(p.u) + '">' + esc(p.t) + '</a></h2>' +
        '<p class="res-x" dir="auto">' + snippet(p, terms) + '</p></li>';
    }).join('');
    out.innerHTML = head + '<ol class="res-list">' + li + '</ol>';
  }

  /* ---- interactions ---- */
  var timer = null;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    var v = input.value;
    timer = setTimeout(function () { render(v); }, 160);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    render(input.value);
    if (window.history && history.replaceState) {
      history.replaceState(null, '', 'recherche.html' + (input.value ? '?q=' + encodeURIComponent(input.value) : ''));
    }
  });
  if (chips) {
    chips.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-q]') : null;
      if (!b) return;
      input.value = b.getAttribute('data-q');
      input.focus();
      render(input.value);
    });
  }

  var initial = '';
  try {
    var m = /[?&]q=([^&]*)/.exec(window.location.search);
    if (m) initial = decodeURIComponent(m[1].replace(/\+/g, ' '));
  } catch (e2) {}
  if (initial) { input.value = initial; }
  load(function () { if (initial) render(initial); });
  if (hint) hint.setAttribute('data-ready', '1');
})();
