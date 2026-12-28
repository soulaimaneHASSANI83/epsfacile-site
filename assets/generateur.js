/* EPS Facile — générateur de séance. Tout se calcule dans le navigateur, rien n'est envoyé. */
(function () {
  var D = window.GEN_DATA;
  if (!D) { return; }

  var cadre = document.getElementById("g-cadre");
  var niveau = document.getElementById("g-niveau");
  var sport = document.getElementById("g-sport");
  var seance = document.getElementById("g-seance");
  var duree = document.getElementById("g-duree");
  var effectif = document.getElementById("g-effectif");
  var espace = document.getElementById("g-espace");
  var objectif = document.getElementById("g-objectif");
  var out = document.getElementById("g-out");
  var form = document.getElementById("g-form");
  if (!cadre || !out) { return; }

  /* ---------- listes ---------- */
  function fillNiveaux() {
    var cadreKey = cadre.value;
    var list = D.grilles[cadreKey].niveaux;
    niveau.innerHTML = list.map(function (n) {
      return '<option value="' + n + '">' + n + " — " + D.niveaux[n].long + "</option>";
    }).join("");
  }

  function fillSports() {
    var groupes = { athle: "Athlétisme", collectif: "Sports collectifs", gym: "Gymnastique" };
    var par = { athle: [], collectif: [], gym: [] };
    Object.keys(D.sports).forEach(function (id) { par[D.sports[id].famille].push(id); });
    sport.innerHTML = Object.keys(groupes).map(function (f) {
      if (!par[f].length) { return ""; }
      return '<optgroup label="' + groupes[f] + '">' + par[f].map(function (id) {
        return '<option value="' + id + '">' + D.sports[id].nom + "</option>";
      }).join("") + "</optgroup>";
    }).join("");
  }

  fillNiveaux();
  fillSports();
  cadre.addEventListener("change", fillNiveaux);

  /* ---------- outils ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function arrondi5(n) { return Math.max(5, Math.round(n / 5) * 5); }

  function phases(total) {
    var mise = Math.min(8, Math.max(5, arrondi5(total * 0.12)));
    var s1 = arrondi5(total * 0.30);
    var s2 = arrondi5(total * 0.33);
    var reste = total - mise - s1 - s2;
    if (reste < 10) { s2 = Math.max(10, s2 - (10 - reste)); reste = total - mise - s1 - s2; }
    return { mise: mise, s1: s1, s2: s2, fin: reste };
  }

  function etape(n) {
    if (n === 1) { return { code: "diagnostic", titre: "Séance 1 — diagnostic", idx: [0],
      obj: "Établir les repères de départ de chaque élève dans l'activité, sans note, pour savoir d'où part la classe.",
      note: "Séance non notée. On observe, on ne corrige presque pas." }; }
    if (n <= 3) { return { code: "entree", titre: "Séance " + n + " — entrée dans l'activité", idx: [0, 1],
      obj: "Découvrir l'activité et installer les premières conduites : ce que l'élève doit faire pour que ça marche.",
      note: "Deux situations courtes, beaucoup de répétitions, peu de consignes à la fois." }; }
    if (n <= 6) { return { code: "apprentissage", titre: "Séance " + n + " — apprentissage", idx: [1, 2],
      obj: "Construire le geste ou le choix tactique visé par le cycle, avec un seul point de correction par séance.",
      note: "Une seule variable change par rapport à la séance précédente." }; }
    if (n <= 9) { return { code: "consolidation", titre: "Séance " + n + " — consolidation", idx: [1, 2],
      obj: "Stabiliser les acquis en situation proche du jeu ou de la performance de référence, avec de moins en moins de consignes.",
      note: "On retire les aides : moins de plots, moins de rappels, plus d'autonomie." }; }
    return { code: "sommative", titre: "Séance 10 — évaluation sommative", idx: [2],
      obj: "Évaluer chaque élève sur la situation de référence du cycle, avec la grille sur 20.",
      note: "Séance notée. Un élève par atelier, un observateur par élève, l'enseignant ne corrige plus." };
  }

  function pointsGrille(cadreKey, niveauIdx, famille) {
    var g = D.grilles[cadreKey];
    var fam = g.familles[famille];
    var rows = fam.map(function (f) {
      return { nom: f[0], max: f[1][niveauIdx] };
    });
    rows.push({ nom: "Connaissances", max: g.cognitif[niveauIdx] });
    rows.push({ nom: "Comportement", max: g.comportement[niveauIdx] });
    return rows;
  }

  function blocSituation(s, i, minutes, niveau, place, espaceTxt) {
    return '<div class="gen-situ">'
      + '<h4>Situation ' + (i + 1) + " — " + esc(s.titre) + ' <span class="gen-temps">' + minutes + " min</span></h4>"
      + '<p class="gen-but"><b>But :</b> ' + esc(s.but) + "</p>"
      + '<p><b>Dispositif :</b> ' + esc(s.dispositif) + "</p>"
      + (s.plein && espaceTxt && espaceTxt !== "Terrain entier"
        ? '<p class="gen-ph">[Espace indiqué : ' + esc(espaceTxt) + '. Cette situation demande un terrain entier. Version réduite sur cet espace : ' + esc(s.demi) + ']</p>'
        : "")
      + '<p><b>Ce que dit l\'enseignant :</b> « ' + esc(s.consigne) + ' »</p>'
      + '<p><b>Ce qu\'il regarde :</b> ' + esc(s.observe) + "</p>"
      + (place ? '<p class="gen-ph">' + place + "</p>" : "")
      + "</div>";
  }

  function generer() {
    var cadreKey = cadre.value;
    var g = D.grilles[cadreKey];
    var niv = niveau.value;
    var nivIdx = g.niveaux.indexOf(niv);
    var sp = D.sports[sport.value];
    var n = Math.min(10, Math.max(1, parseInt(seance.value, 10) || 1));
    var total = parseInt(duree.value, 10) || 55;
    var eff = parseInt(effectif.value, 10) || 0;
    var esp = espace.value;
    var ph = phases(total);
    var st = etape(n);
    var nivInfo = D.niveaux[niv];
    var objCycle = objectif.value.trim();

    var html = "";

    /* en-tête */
    html += '<div class="gen-head">'
      + "<div><b>" + esc(sp.nom) + "</b> — " + esc(g.label) + " · " + esc(nivInfo.long) + "</div>"
      + "<div>Séance " + n + " sur 10 · " + total + " min · " + (eff ? eff + " élèves" : "[effectif à préciser]") + " · " + esc(esp) + "</div>"
      + "<div class=\"gen-date\">Date : ...................... &nbsp; Classe : ...................... &nbsp; Lieu : ......................</div>"
      + "</div>";

    /* objectifs */
    html += "<h3>Objectif de la séance</h3>";
    html += '<p contenteditable="true">' + esc(st.obj) + "</p>";
    html += "<h3>Objectifs opérationnels</h3><ul>";
    var ops = sp.criteres.slice(0, 3).map(function (c) { return "<li>" + esc(c.texte) + "</li>"; });
    html += ops.join("") + "</ul>";

    /* compétence / OTI / OTC */
    html += "<h3>Compétence, OTI et OTC</h3>";
    html += '<p><b>Modules du niveau :</b> ' + esc(nivInfo.modules) + "</p>";
    html += '<p><b>Objectif terminal d\'intégration (OTI) :</b> « ' + esc(nivInfo.oti) + ' » <span class="small">' + esc(nivInfo.src) + "</span></p>";
    html += '<p><b>Objectif terminal du cycle (OTC) :</b> ' + (objCycle ? esc(objCycle)
      : '<span class="gen-ph">[à compléter : l\'objectif du cycle, en une phrase, du type « À la fin du cycle, l\'élève est capable de … »]</span>') + "</p>";

    /* déroulement */
    html += "<h3>Déroulement</h3>";
    html += '<div class="table-wrap"><table><thead><tr><th>Phase</th><th>Durée</th><th>Contenu</th></tr></thead><tbody>';
    html += "<tr><td>Mise en train</td><td class=\"num\">" + ph.mise + " min</td><td>Course progressive, mobilisation des chevilles, genoux, hanches, épaules, puis deux mouvements dynamiques de l'activité.</td></tr>";
    html += "<tr><td>Situation " + (st.idx[0] + 1) + "</td><td class=\"num\">" + ph.s1 + " min</td><td>" + esc(sp.situations[st.idx[0]].titre) + " — voir ci-dessous.</td></tr>";
    if (st.idx.length > 1) {
      html += "<tr><td>Situation " + (st.idx[1] + 1) + "</td><td class=\"num\">" + ph.s2 + " min</td><td>" + esc(sp.situations[st.idx[1]].titre) + " — voir ci-dessous.</td></tr>";
    } else {
      html += "<tr><td>Retour au calme</td><td class=\"num\">" + ph.s2 + " min</td><td>Marche, étirements lents, retour sur les repères de la séance.</td></tr>";
    }
    html += "<tr><td>Bilan</td><td class=\"num\">" + ph.fin + " min</td><td>Deux questions à la classe : qu'est-ce qui a marché, qu'est-ce qu'on change la prochaine fois.</td></tr>";
    html += "</tbody></table></div>";
    html += '<p class="small">' + esc(st.note) + "</p>";

    /* situations */
    html += "<h3>Situations</h3>";
    st.idx.forEach(function (i) {
      var minutes = (i === st.idx[0] ? ph.s1 : ph.s2);
      var place = "";
      if (eff && eff > 24 && i === st.idx[0]) {
        place = '<span class="gen-ph">[à organiser pour ' + eff + " élèves : deux vagues, un observateur par élève qui attend.]</span>";
      }
      html += blocSituation(sp.situations[i], i, minutes, niv, place, esp);
    });

    /* différenciation */
    html += "<h3>Différenciation</h3><ul>";
    html += sp.diff.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("");
    html += "<li>Élève dispensé : rôle d'observateur avec la fiche de trois critères, et compte rendu à la classe.</li>";
    html += "</ul>";

    /* sécurité */
    html += "<h3>Sécurité</h3><ul>";
    html += sp.securite.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    html += "</ul>";

    /* /20 */
    html += "<h3>Points d'observation et note sur 20</h3>";
    html += '<div class="table-wrap"><table><thead><tr><th>Composante de la note</th><th>Maximum</th><th>Ce qu\'on observe dans cette séance</th></tr></thead><tbody>';
    var rows = pointsGrille(cadreKey, nivIdx, sp.famille);
    var obsMoteur = sp.criteres.filter(function (c) { return c.part === "moteur"; }).map(function (c) { return c.texte; }).join(" · ");
    var obsCogn = sp.criteres.filter(function (c) { return c.part === "cognitif"; }).map(function (c) { return c.texte; }).join(" · ");
    var obsComp = sp.criteres.filter(function (c) { return c.part === "comportement"; }).map(function (c) { return c.texte; }).join(" · ");
    rows.forEach(function (r) {
      var obs = "";
      if (/Connaissances/.test(r.nom)) { obs = obsCogn || '[à préciser : la connaissance travaillée dans ce cycle]'; }
      else if (/Comportement/.test(r.nom)) { obs = obsComp || '[à préciser]'; }
      else { obs = obsMoteur || '[à préciser]'; }
      html += "<tr><td>" + esc(r.nom) + '</td><td class="num">' + r.max + "/20</td><td>" + esc(obs) + "</td></tr>";
    });
    html += '<tr><td><b>Total</b></td><td class="num"><b>20/20</b></td><td class="small">La note du cycle porte sur une seule famille d\'activités ; les connaissances et le comportement s\'ajoutent à chaque fois.</td></tr>';
    html += "</tbody></table></div>";
    html += '<p class="small">Maxima de la grille officielle : ' + esc(g.label) + ". À reporter dans la fiche de notation de l'établissement.</p>";

    /* honnêteté */
    html += '<div class="panel gen-note"><p><b>Ce que ce document est, et ce qu\'il n\'est pas.</b> Une base de travail construite à partir des orientations officielles et du contenu publié sur ce site pour cette activité. Ce n\'est pas un document officiel : chaque champ reste modifiable, et c\'est l\'enseignant qui adapte la séance à sa classe, à son installation et à son matériel. Les champs entre crochets sont ceux que le site ne peut pas remplir à sa place.</p></div>';

    out.innerHTML = html;
    out.hidden = false;
    var btn = document.getElementById("g-print");
    if (btn) { btn.hidden = false; }
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); generer(); });
  var pb = document.getElementById("g-print");
  if (pb) { pb.addEventListener("click", function () { window.print(); }); }
})();
