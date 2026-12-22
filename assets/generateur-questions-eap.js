/* EPS Facile — générateur de questions pour l'examen d'aptitude professionnelle (EAP), EPS.
   Tout se fait dans la page : aucune requête réseau, aucun compte.
   Répartition de l'épreuve 2 : sciences de l'éducation 20 % (psychologie 40 %,
   sociologie et psychosociologie 40 %, évaluation et soutien 20 %), didactique
   de l'EPS 80 % (quatre quarts) — fiche EPS du CNEE, session 2026. */
(function () {
  'use strict';
  var D = window.EAP_DATA || { qcm: [] };

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var DOMAINES = [
    { key: 'psycho', libelle: 'Psychologie de l\u2019éducation', groupe: 'sci', part: 0.4 },
    { key: 'socio', libelle: 'Sociologie et psychosociologie de l\u2019éducation', groupe: 'sci', part: 0.4 },
    { key: 'evalped', libelle: 'Évaluation et soutien pédagogiques', groupe: 'sci', part: 0.2 },
    { key: 'planif', libelle: 'Planification des apprentissages en EPS', groupe: 'did', part: 0.25 },
    { key: 'gestion', libelle: 'Gestion du processus d\u2019enseignement-apprentissage', groupe: 'did', part: 0.25 },
    { key: 'evalapp', libelle: 'Évaluation des apprentissages en EPS', groupe: 'did', part: 0.25 },
    { key: 'reflexif', libelle: 'Analyse réflexive des pratiques', groupe: 'did', part: 0.25 }
  ];
  function domaineOf(d) {
    var t = (d || '').toLowerCase();
    if (t.indexOf('psychologie') === 0) return 'psycho';
    if (t.indexOf('sociologie') === 0) return 'socio';
    if (t.indexOf('évaluation et soutien') === 0) return 'evalped';
    if (t.indexOf('planification') === 0) return 'planif';
    if (t.indexOf('gestion') === 0) return 'gestion';
    if (t.indexOf('évaluation des apprentissages') === 0) return 'evalapp';
    if (t.indexOf('analyse réflexive') === 0) return 'reflexif';
    return 'planif';
  }
  var POOL = {};
  D.qcm.forEach(function (q) {
    var k = domaineOf(q.d);
    (POOL[k] = POOL[k] || []).push(q);
  });

  function repartition(n) {
    var nSci = Math.round(n * 0.2), nDid = n - nSci;
    var out = {}, resteSci = nSci, resteDid = nDid;
    DOMAINES.forEach(function (d, i) {
      var dernier = (d.groupe === 'sci') ? (i === 2) : (i === 6);
      var base = (d.groupe === 'sci') ? Math.round(nSci * d.part) : Math.round(nDid * d.part);
      if (dernier) base = (d.groupe === 'sci') ? resteSci : resteDid;
      out[d.key] = Math.max(0, base);
      if (d.groupe === 'sci') resteSci -= out[d.key]; else resteDid -= out[d.key];
    });
    return out;
  }


  /* Mélange les quatre options et place la bonne réponse à la lettre demandée.
     Le choix de la lettre est fait par l'appelant pour équilibrer A, B, C et D. */
  function melangerOptions(q, rnd, cible) {
    var box = document.createElement('div');
    box.innerHTML = q.h;
    var spans = Array.prototype.slice.call(box.querySelectorAll('span.opt'));
    if (spans.length !== 4) return { h: q.h, a: q.a };
    var juste = 'ABCD'.indexOf(q.a);
    if (juste < 0) return { h: q.h, a: q.a };
    var textes = spans.map(function (s) { return s.textContent.replace(/^[A-D]\.\s*/, ''); });
    var autres = shuffle([0, 1, 2, 3].filter(function (i) { return i !== juste; }), rnd);
    var ordre = [0, 0, 0, 0], k = 0;
    for (var i = 0; i < 4; i++) {
      ordre[i] = (i === cible) ? juste : autres[k++];
    }
    spans.forEach(function (s, i) { s.textContent = 'ABCD'[i] + '. ' + textes[ordre[i]]; });
    return { h: box.innerHTML, a: 'ABCD'[cible] };
  }

  function tirer(domaine, n, rnd) {
    if (domaine === 'tous') {
      var rep = repartition(n), out = [];
      DOMAINES.forEach(function (d) {
        var pool = POOL[d.key] || [];
        shuffle(pool, rnd).slice(0, Math.min(rep[d.key], pool.length)).forEach(function (q) {
          out.push({ q: q, dom: d });
        });
      });
      return out;
    }
    var d = DOMAINES.filter(function (x) { return x.key === domaine; })[0];
    var pool2 = POOL[domaine] || [];
    return shuffle(pool2, rnd).slice(0, Math.min(n, pool2.length)).map(function (q) { return { q: q, dom: d }; });
  }

  function ecrire() {
    var domaine = document.getElementById('q-domaine').value;
    var n = parseInt(document.getElementById('q-nb').value, 10);
    var seed = Math.floor(Math.random() * 900000) + 100000;
    var rnd = mulberry32(seed);
    var compte = { A: 0, B: 0, C: 0, D: 0 };
    var items = tirer(domaine, n, rnd).map(function (it) {
      var lettres = ['A', 'B', 'C', 'D'];
      var mini = Math.min.apply(null, lettres.map(function (L) { return compte[L]; }));
      var candidates = lettres.filter(function (L) { return compte[L] === mini; });
      var cible = lettres.indexOf(candidates[Math.floor(rnd() * candidates.length)]);
      var m = melangerOptions(it.q, rnd, cible);
      compte[m.a] = (compte[m.a] || 0) + 1;
      return { q: { h: m.h, a: m.a, w: it.q.w }, dom: it.dom };
    });
    var libelle = domaine === 'tous'
      ? 'Tous les domaines, selon la répartition annoncée'
      : DOMAINES.filter(function (x) { return x.key === domaine; })[0].libelle;

    var h = [];
    h.push('<article class="q-paper">');
    h.push('<header class="q-head">');
    h.push('<div class="q-head-txt">');
    h.push('<p class="q-kick">Examen d\u2019aptitude professionnelle · Éducation physique et sportive · Épreuve 2</p>');
    h.push('<h2 class="q-title">Fiche de questions n° ' + seed + '</h2>');
    h.push('<p class="q-meta">' + libelle + ' · ' + items.length + ' question(s) à choix multiple · une seule réponse juste par question</p>');
    h.push('<p class="q-note">Document de travail, non officiel : les questions sont écrites pour l\u2019entraînement et ne reproduisent aucun sujet d\u2019examen. La répartition suit la fiche EPS du CNEE pour la session 2026 (sciences de l\u2019éducation 20 %, didactique 80 %). Ce qui relève de l\u2019organisation des épreuves est à vérifier dans la note ministérielle de votre session.</p>');
    h.push('</div>');
    h.push('<div class="q-qr"><img src="../assets/img/qr-epsfacile.png" alt="QR code vers epsfacile.ma" width="84" height="84"><span>epsfacile.ma</span></div>');
    h.push('</header>');
    h.push('<ol class="q-list">');
    items.forEach(function (it) {
      h.push('<li>' + it.q.h + '</li>');
    });
    h.push('</ol>');
    h.push('<footer class="q-foot">EPS Facile — epsfacile.ma · questions n° ' + seed + ' · document non officiel</footer>');
    h.push('</article>');

    h.push('<article class="q-paper q-corr">');
    h.push('<header class="q-head"><div class="q-head-txt">');
    h.push('<p class="q-kick">Corrigé · fiche de questions n° ' + seed + '</p>');
    h.push('<h2 class="q-title">Réponses et raisons</h2>');
    h.push('<p class="q-meta">Une seule réponse est juste par question. La colonne de droite donne la raison en une ligne.</p>');
    h.push('</div></header>');
    h.push('<div class="table-wrap"><table class="q-key"><thead><tr><th>N°</th><th>Rép.</th><th>Pourquoi</th></tr></thead><tbody>');
    items.forEach(function (it, i) {
      h.push('<tr><td>' + (i + 1) + '</td><td><b>' + it.q.a + '</b></td><td>' + it.q.w + '</td></tr>');
    });
    h.push('</tbody></table></div>');
    h.push('<footer class="q-foot">EPS Facile — epsfacile.ma · corrigé n° ' + seed + '</footer>');
    h.push('</article>');

    var out = document.getElementById('q-out');
    out.innerHTML = h.join('\n');
    out.hidden = false;
    document.getElementById('q-print').hidden = false;
    document.getElementById('q-status').textContent = items.length + ' question(s) tirée(s) — fiche n° ' + seed + '.';
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('q-form').addEventListener('submit', function (e) { e.preventDefault(); ecrire(); });
    document.getElementById('q-print').addEventListener('click', function () { window.print(); });
    var total = D.qcm.length, par = {};
    DOMAINES.forEach(function (d) { par[d.key] = (POOL[d.key] || []).length; });
    document.getElementById('q-count').textContent = total + ' questions dans le vivier : ' +
      DOMAINES.map(function (d) { return par[d.key] + ' en ' + d.libelle; }).join(', ') + '.';
  });
})();
