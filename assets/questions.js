/* EPS Facile — générateur de questions. Tirage aléatoire dans une banque locale, rien n'est envoyé. */
(function () {
  var D = window.QUESTIONS_DATA;
  if (!D) { return; }

  var sportSel = document.getElementById("q-sport");
  var themeSel = document.getElementById("q-theme");
  var nbSel = document.getElementById("q-nb");
  var fmtSel = document.getElementById("q-format");
  var nivSel = document.getElementById("q-niveau");
  var form = document.getElementById("q-form");
  var sujet = document.getElementById("q-sujet");
  var corrige = document.getElementById("q-corrige");
  var zone = document.getElementById("q-zone");
  if (!sportSel || !sujet) { return; }

  sportSel.innerHTML = Object.keys(D.sports).map(function (id) {
    return '<option value="' + id + '">' + D.sports[id].nom + "</option>";
  }).join("");

  themeSel.innerHTML = '<option value="all">Tous les thèmes</option>' + Object.keys(D.themes).map(function (k) {
    return '<option value="' + k + '">' + D.themes[k] + "</option>";
  }).join("");

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function melange(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = r[i]; r[i] = r[j]; r[j] = t;
    }
    return r;
  }

  var dernier = "";

  function tirer(sport, theme, nb, format) {
    var bank = D.sports[sport].questions;
    var filt = function (q, th, fm) {
      if (th !== "all" && q.t !== th) { return false; }
      if (fm !== "mixte" && q.f !== fm) { return false; }
      return true;
    };
    var principal = bank.filter(function (q) { return filt(q, theme, format); });
    var reste = bank.filter(function (q) { return !filt(q, theme, format); });
    var choisis = melange(principal).slice(0, nb);
    if (choisis.length < nb) {
      var complement = melange(reste);
      var besoin = nb - choisis.length;
      for (var i = 0; i < besoin && i < complement.length; i++) { choisis.push(complement[i]); }
    }
    var sig = choisis.map(function (q) { return q.q; }).sort().join("|");
    var essais = 0;
    while (sig === dernier && principal.length > choisis.length && essais < 6) {
      choisis = melange(principal).slice(0, nb);
      sig = choisis.map(function (q) { return q.q; }).sort().join("|");
      essais++;
    }
    dernier = sig;
    return choisis;
  }

  function lettre(i) { return ["A", "B", "C", "D"][i] || "?"; }

  function generer() {
    var id = sportSel.value;
    var sp = D.sports[id];
    var theme = themeSel.value;
    var nb = parseInt(nbSel.value, 10) || 10;
    var format = fmtSel.value;
    var qs = tirer(id, theme, nb, format);
    var themeNom = theme === "all" ? "tous les thèmes" : D.themes[theme];

    var head = '<div class="q-head"><div><b>' + esc(sp.nom) + "</b> — " + esc(nivSel.value) + "</div>"
      + "<div>Thème : " + esc(themeNom) + " · " + qs.length + " questions · Format : "
      + esc(format === "mixte" ? "mixte" : (format === "qcm" ? "QCM" : (format === "vf" ? "vrai / faux" : "questions courtes"))) + "</div>"
      + '<div class="q-nom">Nom : .............................. &nbsp; Classe : .............. &nbsp; Note : ....... / 20</div></div>';

    var s = head + "<h2>Sujet</h2><ol class=\"q-list\">";
    qs.forEach(function (q) {
      s += '<li class="q-item"><p class="q-txt">' + esc(q.q) + "</p>";
      if (q.f === "qcm") {
        s += '<ul class="q-opts">' + q.o.map(function (o, i) {
          return "<li><b>" + lettre(i) + ".</b> " + esc(o) + "</li>";
        }).join("") + "</ul>";
      } else if (q.f === "vf") {
        s += '<p class="q-vf">Vrai &nbsp;☐ &nbsp;&nbsp; Faux &nbsp;☐</p>';
      } else {
        s += '<p class="q-ligne">Réponse : ................................................................................</p>';
      }
      s += "</li>";
    });
    s += "</ol>";

    var c = '<div class="q-head"><div><b>' + esc(sp.nom) + "</b> — corrigé</div><div>Thème : " + esc(themeNom) + "</div></div><h2>Corrigé</h2><ol class=\"q-list\">";
    qs.forEach(function (q) {
      var rep = "";
      if (q.f === "qcm") { rep = lettre(q.r) + ". " + q.o[q.r]; }
      else if (q.f === "vf") { rep = q.r ? "Vrai" : "Faux"; }
      else { rep = q.r; }
      c += '<li class="q-item"><p class="q-txt">' + esc(q.q) + '</p><p class="q-rep"><b>Réponse :</b> ' + esc(rep) + '</p><p class="q-exp">' + esc(q.e) + "</p></li>";
    });
    c += "</ol>";
    c += '<p class="small">' + (qs.length < nb ? "La banque ne contient pas assez de questions pour ce thème : le tirage a été complété avec d\'autres thèmes de la même activité. " : "")
      + "Chaque tirage est différent : deux classes voisines n'ont pas le même sujet.</p>";

    sujet.innerHTML = s;
    corrige.innerHTML = c;
    zone.hidden = false;
    document.getElementById("q-actions").hidden = false;
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); generer(); });

  var bS = document.getElementById("q-print-sujet");
  var bC = document.getElementById("q-print-corrige");
  if (bS) { bS.addEventListener("click", function () { document.body.classList.add("print-sujet"); window.print(); setTimeout(function () { document.body.classList.remove("print-sujet"); }, 500); }); }
  if (bC) { bC.addEventListener("click", function () { document.body.classList.add("print-corrige"); window.print(); setTimeout(function () { document.body.classList.remove("print-corrige"); }, 500); }); }
})();
