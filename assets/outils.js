/* Outils EPS Facile — calculs locaux, aucune donnée envoyée */
(function(){
  var GRILLES = {"college": {"label": "Collège — OP 2009 (p. 16)", "niveaux": ["1AC", "2AC", "3AC"], "niveaux_long": ["1re année collégiale", "2e année collégiale", "3e année collégiale"], "familles": {"athle": [["Capacité sportive (performance)", [6, 6, 6]], ["Comportement moteur (technique)", [8, 7, 6]]], "collectif": [["Capacité sportive (individuelle)", [6, 6, 6]], ["Habiletés motrices (collectives)", [8, 7, 6]]], "gym": [["Capacité et habiletés motrices", [14, 13, 12]]]}, "cognitif": [3, 3, 3], "comportement": [3, 4, 5]}, "lycee": {"label": "Lycée — OP 2007 (p. 16)", "niveaux": ["TC", "1BAC", "2BAC"], "niveaux_long": ["Tronc commun", "1re année baccalauréat", "2e année baccalauréat"], "familles": {"athle": [["Capacité sportive (performance)", [6, 7, 7]], ["Comportement moteur (technique)", [6, 6, 7]]], "collectif": [["Capacité sportive (individuelle)", [6, 6, 7]], ["Habiletés motrices (collectives)", [6, 7, 7]]], "gym": [["Capacité et habiletés motrices", [12, 13, 14]]]}, "cognitif": [3, 3, 3], "comportement": [5, 4, 3]}};

  /* ---------- VMA ---------- */
  var testSel = document.getElementById('test');
  var distIn = document.getElementById('dist');
  var vmaOut = document.getElementById('vma-out');
  if (testSel && distIn && vmaOut) {
    var calcVma = function(){
      var d = parseFloat(distIn.value.replace(',', '.'));
      var t = parseFloat(testSel.value);
      if (!isFinite(d) || d <= 0) {
        vmaOut.innerHTML = '<p class="small">Entrez une distance pour obtenir la VMA et le tableau des allures.</p>';
        return;
      }
      var vma = d / (t === 6 ? 100 : 200);      /* km/h */
      var vms = vma / 3.6;                       /* m/s */
      var pcts = [100, 95, 90, 85, 80, 75, 70];
      var dists = [200, 400, 500, 1000];
      var fmt = function(sec){
        var m = Math.floor(sec / 60), s = Math.round(sec - m * 60);
        if (s === 60) { m += 1; s = 0; }
        return m + "'" + (s < 10 ? '0' : '') + s;
      };
      var head = '<tr><th>% VMA</th><th>Vitesse</th>' + dists.map(function(x){ return '<th>' + x + ' m</th>'; }).join('') + '</tr>';
      var body = pcts.map(function(p){
        var v = vms * p / 100;
        var cells = dists.map(function(D){ return '<td class="num">' + fmt(D / v) + '</td>'; }).join('');
        return '<tr><td class="num">' + p + ' %</td><td class="num">' + (v * 3.6).toFixed(1).replace('.', ',') + ' km/h</td>' + cells + '</tr>';
      }).join('');
      vmaOut.innerHTML = '<p>VMA estimée : <span class="big">' + vma.toFixed(1).replace('.', ',') + ' km/h</span></p>'
        + '<table><caption>Allures de travail</caption>' + head + body + '</table>'
        + '<p class="small">Temps arrondis à la seconde. Une VMA estimée sur un test de terrain sert à fixer des allures, pas à classer les élèves.</p>';
    };
    testSel.addEventListener('change', calcVma);
    distIn.addEventListener('input', calcVma);
  }

  /* ---------- Note sur 20 ---------- */
  var cadreSel = document.getElementById('cadre');
  var nivSel = document.getElementById('niveau');
  var famSel = document.getElementById('famille');
  var champs = document.getElementById('champs');
  var formule = document.getElementById('formule');
  var noteOut = document.getElementById('note-out');

  if (cadreSel && nivSel && famSel && champs && noteOut) {

    var fillNiveaux = function(){
      var g = GRILLES[cadreSel.value];
      nivSel.innerHTML = g.niveaux.map(function(n, i){
        return '<option value="' + i + '">' + n + ' — ' + g.niveaux_long[i] + '</option>';
      }).join('');
    };

    var composantes = function(){
      var g = GRILLES[cadreSel.value];
      var i = parseInt(nivSel.value, 10) || 0;
      var list = g.familles[famSel.value].map(function(f){
        return { nom: f[0], max: f[1][i] };
      });
      list.push({ nom: 'Connaissances', max: g.cognitif[i] });
      list.push({ nom: 'Comportement', max: g.comportement[i] });
      return list;
    };

    var render = function(){
      var list = composantes();
      var g = GRILLES[cadreSel.value];
      var i = parseInt(nivSel.value, 10) || 0;
      champs.innerHTML = '<div class="field-row">' + list.map(function(c, i){
        return '<div class="field"><label for="c' + i + '">' + c.nom + '</label>'
          + '<div class="with-max"><input id="c' + i + '" type="number" min="0" max="' + c.max + '" step="0.25" inputmode="decimal" autocomplete="off"><span class="max">/ ' + c.max + '</span></div></div>';
      }).join('') + '</div>';
      list.forEach(function(c, i){
        var inp = document.getElementById('c' + i);
        inp.addEventListener('input', update);
      });
      formule.innerHTML = '<code>Maxima : ' + list.map(function(c){ return c.max; }).join(' + ') + ' = ' + list.reduce(function(s, c){ return s + c.max; }, 0) + '</code>'
        + '<span class="formule-src">' + g.label + ' — ' + g.niveaux_long[i] + '</span>';
      update();
    };

    var update = function(){
      var list = composantes();
      var total = 0, max = 0, bad = [], saisi = 0;
      list.forEach(function(c, i){
        var inp = document.getElementById('c' + i);
        var brut = (inp.value || '').trim();
        if (brut === '') return;
        saisi += 1;
        var v = parseFloat(brut.replace(',', '.'));
        if (!isFinite(v) || v < 0) v = 0;
        if (v > c.max) { bad.push(c.nom); v = c.max; }
        total += v;
      });
      list.forEach(function(c){ max += c.max; });
      var html;
      var manual = document.getElementById('athle-manual');
      if (manual && famSel.value === 'athle' && !manual.checked && !document.getElementById('c0').value) {
        noteOut.innerHTML = '<p>Note : <span class="big">—/' + max + '</span></p>'
          + '<p class="small">Sélectionnez une épreuve et renseignez la performance pour calculer la note.</p>';
        return;
      }
      if (!saisi) {
        html = '<p>Note : <span class="big">—/' + max + '</span></p>'
          + '<p class="small">Entrez chaque composante : les maxima de la grille choisie sont rappelés à côté de chaque champ et repris dans le tableau.</p>';
        noteOut.innerHTML = html;
        return;
      }
      var arrondi = Math.round(total * 100) / 100;
      html = '<p>Note : <span class="big">' + String(arrondi).replace('.', ',') + '/' + max + '</span></p>';
      if (bad.length) {
        html += '<p class="warn">Valeur supérieure au maximum officiel pour : ' + bad.join(', ') + '. Le calcul retient le maximum.</p>';
      }
      if (max !== 20) {
        html += '<p class="warn">La grille choisie totalise ' + max + ' et non 20 : vérifiez le niveau.</p>';
      }
      html += '<table><thead><tr><th>Composante</th><th>Note</th><th>Maximum</th></tr></thead><tbody>'
        + list.map(function(c, i){
            var brut = (document.getElementById('c' + i).value || '').trim();
            var v = brut === '' ? null : parseFloat(brut.replace(',', '.'));
            var cell = (v === null || !isFinite(v)) ? '—' : String(Math.min(Math.max(v, 0), c.max)).replace('.', ',');
            return '<tr><td>' + c.nom + '</td><td class="num">' + cell + '</td><td class="num">' + c.max + '</td></tr>';
          }).join('')
        + '</tbody></table>';
      noteOut.innerHTML = html;
    };

    cadreSel.addEventListener('change', function(){ fillNiveaux(); render(); });
    nivSel.addEventListener('change', render);
    famSel.addEventListener('change', render);
    fillNiveaux();
    render();
  }
})();
