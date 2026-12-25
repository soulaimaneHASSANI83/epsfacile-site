/*!
 * epstb-notes-cc.js  v1.0.0
 * Module « Notes de contrôle continu (Massar) » pour epsTB.
 * Autonome : aucune dépendance, aucun réseau, tout reste sur l'appareil.
 * API : window.EPSTB_NotesCC.mount(element, options)
 *   options.getClasses()  -> [{name, level, pupils:[{name, massar}]}]   (facultatif)
 *   options.parseXlsx(buf)-> Promise<rows[][]>                          (facultatif)
 */
(function (global) {
  "use strict";

  var VERSION = "1.0.0";
  var STORE = "epstb.notescc.v1";
  var DEF_SPORTS = ["Basket-ball", "Saut en longueur", "Volley-ball", "Course de vitesse", "Handball", "Course en durée"];

  var DB = { classes: [], active: null };
  var root = null, opts = {}, mode = "notes", saveTimer = null, mounted = false;

  /* ---------------------------------------------------------------- utils */
  function uid(p) { return (p || "c") + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function norm(s) {
    return String(s == null ? "" : s).toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f\u064b-\u0655]/g, "")
      .replace(/[\u0625\u0623\u0622]/g, "\u0627")
      .replace(/[\s_'’.\-\/()°:]+/g, "");
  }
  function fm(x) { return x == null || isNaN(x) ? "—" : (Math.round(x * 100) / 100).toString().replace(".", ","); }
  function mean(arr) {
    var v = arr.filter(function (x) { return x != null && !isNaN(x); });
    return v.length ? v.reduce(function (s, x) { return s + x; }, 0) / v.length : null;
  }
  function defSports() {
    return DEF_SPORTS.map(function (n, i) { return { id: uid("s"), name: n, dev: (i % 3) + 1 }; });
  }

  /* ------------------------------------------------------------ storage */
  function load() {
    try {
      var j = localStorage.getItem(STORE);
      DB = j ? JSON.parse(j) : { classes: [], active: null };
    } catch (e) { DB = { classes: [], active: null }; }
    if (!DB.classes) DB.classes = [];
    DB.classes.forEach(function (c) {
      if (!c.sports || !c.sports.length) c.sports = defSports();
      if (!c.grades) c.grades = {};
      (c.pupils || []).forEach(function (p, i) { if (!p.key) p.key = p.massar || ("n" + i); });
    });
    if (!DB.active || !DB.classes.some(function (c) { return c.id === DB.active; })) {
      DB.active = DB.classes.length ? DB.classes[0].id : null;
    }
  }
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(STORE, JSON.stringify(DB)); } catch (e) { }
    }, 200);
  }
  function cur() {
    var c = DB.classes.filter(function (x) { return x.id === DB.active; })[0];
    return c || DB.classes[0] || null;
  }

  /* ------------------------------------------------------- xlsx reading */
  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }

  function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined") {
      return Promise.reject(new Error("Ce navigateur ne décompresse pas le xlsx hors ligne. Utilisez Chrome, Edge ou Safari récent, ou un export CSV."));
    }
    var ds = new DecompressionStream("deflate-raw");
    var stream = new Blob([bytes]).stream().pipeThrough(ds);
    return new Response(stream).arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
  }

  function unzip(buf) {
    var b = buf, i, eocd = -1;
    for (i = b.length - 22; i >= 0 && i >= b.length - 65558; i--) {
      if (u32(b, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return Promise.reject(new Error("Fichier zip illisible."));
    var count = u16(b, eocd + 10), cdOff = u32(b, eocd + 16), p = cdOff, out = {}, jobs = [];
    for (i = 0; i < count; i++) {
      if (u32(b, p) !== 0x02014b50) break;
      var method = u16(b, p + 10), csize = u32(b, p + 20), nlen = u16(b, p + 28),
        elen = u16(b, p + 30), clen = u16(b, p + 32), lho = u32(b, p + 42);
      var name = "";
      for (var k = 0; k < nlen; k++) name += String.fromCharCode(b[p + 46 + k]);
      var lname = u16(b, lho + 26), lextra = u16(b, lho + 28), start = lho + 30 + lname + lextra;
      var data = b.subarray(start, start + csize);
      (function (nm, m, d) {
        if (m === 0) { out[nm] = Promise.resolve(d); }
        else if (m === 8) { out[nm] = inflateRaw(d); }
        else { out[nm] = Promise.resolve(new Uint8Array(0)); }
      })(name, method, data);
      jobs.push(name);
      p += 46 + nlen + elen + clen;
    }
    return Promise.all(jobs.map(function (n) { return out[n]; })).then(function (parts) {
      var files = {};
      jobs.forEach(function (n, idx) { files[n] = parts[idx]; });
      return files;
    });
  }

  function utf8(bytes) { return new TextDecoder("utf-8").decode(bytes); }

  function colIdx(ref) {
    var m = /^([A-Z]+)/.exec(ref || "");
    if (!m) return 0;
    var n = 0;
    for (var i = 0; i < m[1].length; i++) n = n * 26 + m[1].charCodeAt(i) - 64;
    return n - 1;
  }

  function readXlsxRows(arrayBuffer) {
    var bytes = new Uint8Array(arrayBuffer);
    return unzip(bytes).then(function (z) {
      var P = new DOMParser(), ss = [], TD = new TextDecoder("utf-8");
      function txt(u8) { return TD.decode(u8).replace(/^\ufeff/, ""); }
      var sx = z["xl/sharedStrings.xml"];
      if (sx) {
        var d = P.parseFromString(txt(sx), "application/xml");
        ss = Array.prototype.map.call(d.getElementsByTagNameNS("*", "si"), function (si) {
          return Array.prototype.map.call(si.getElementsByTagNameNS("*", "t"), function (t) { return t.textContent; }).join("");
        });
      }
      var sheets = Object.keys(z).filter(function (k) { return /^xl\/worksheets\/[^\/]+\.xml$/.test(k); }).sort();
      var pick = null, best = -1;
      sheets.forEach(function (k) { if (z[k].length > best) { best = z[k].length; pick = k; } });
      if (!pick) throw new Error("Aucune feuille de calcul dans ce fichier.");
      var sd = P.parseFromString(txt(z[pick]), "application/xml");
      var rows = [];
      Array.prototype.forEach.call(sd.getElementsByTagNameNS("*", "row"), function (r) {
        var row = [];
        Array.prototype.forEach.call(r.getElementsByTagNameNS("*", "c"), function (c) {
          var i = colIdx(c.getAttribute("r")), t = c.getAttribute("t"), val = "";
          if (t === "inlineStr") {
            val = Array.prototype.map.call(c.getElementsByTagNameNS("*", "t"), function (x) { return x.textContent; }).join("");
          } else {
            var ve = c.getElementsByTagNameNS("*", "v")[0];
            val = ve ? ve.textContent : "";
            if (t === "s") val = ss[+val] || "";
          }
          row[i] = String(val).trim();
        });
        var rn = +r.getAttribute("r") || rows.length + 1;
        while (rows.length < rn - 1) rows.push([]);
        rows[rn - 1] = row;
      });
      return rows.map(function (r) {
        var o = [];
        for (var i = 0; i < r.length; i++) o.push(r[i] == null ? "" : r[i]);
        return o;
      });
    });
  }

  /* ------------------------------------------- Massar export -> class */
  var LABELS = {
    academie: ["اكاديمية", "academie"],
    direction: ["مالاقليمية", "direction"],
    etablissement: ["مؤسسة", "etablissement"],
    niveau: ["المستوى", "niveau"],
    classe: ["القسم", "classe"],
    prof: ["الاستاذ", "professeur"],
    session: ["الدورة", "session"],
    matiere: ["المادة", "matiere"],
    annee: ["السنةالدراسية", "annee"]
  };

  function parseMassar(rows) {
    var meta = { academie: "", direction: "", etablissement: "", niveau: "", classe: "", prof: "", session: "", matiere: "", annee: "" };
    var i, j, r, n, v;
    for (i = 0; i < Math.min(rows.length, 25); i++) {
      r = rows[i] || [];
      for (j = 0; j < r.length; j++) {
        n = norm(r[j]);
        if (!n) continue;
        for (var key in LABELS) {
          if (!meta[key] && labelHit(LABELS[key], n)) {
            for (var k = j + 1; k < Math.min(r.length, j + 12); k++) {
              v = String(r[k] || "").trim();
              if (v && norm(v) && !isLabel(v)) { meta[key] = v.replace(/^[\s:]+/, "").replace(/[\s:]+$/, ""); break; }
            }
          }
        }
      }
    }
    var pupils = [], seen = {}, headerAt = -1, strict = [], loose = [];
    var named = 0, skippedHeader = 0, skippedDup = 0;
    var HEAD = /النقطة|التغيب|الفرض|ملاحظات|رقمالتلميذ|اسمالتلميذ|المعدل/;
    for (i = 0; i < Math.min(rows.length, 40); i++) {
      if ((rows[i] || []).some(function (c) { return /التلميذ|eleve|اسم/.test(norm(c)); })) { headerAt = i; break; }
    }
    var start = headerAt >= 0 ? headerAt + 1 : 0;
    for (i = start; i < rows.length; i++) {
      r = rows[i] || [];
      var massar = "", birth = "", name = "", bestLen = 0;
      for (j = 0; j < r.length; j++) {
        v = String(r[j] || "").trim();
        if (!v) continue;
        if (!massar && /^[A-Za-z]\d{8,12}$/.test(v)) { massar = v; continue; }
        if (!birth && /^\d{1,2}[-\/.]\d{1,2}[-\/.]\d{4}$/.test(v)) { birth = v; continue; }
        var ar = (v.match(/[\u0621-\u064A]/g) || []).length;
        if (ar >= 3 && ar > bestLen && !/^[\d\s\-\/.:]+$/.test(v)) { name = v; bestLen = ar; }
      }
      if (!name) continue;
      named++;
      if (isHeaderLabel(name) && !massar) { skippedHeader++; continue; }
      var key = massar || ("x" + i);
      if (seen[key]) { skippedDup++; continue; }
      seen[key] = 1;
      var rec = { key: key, massar: massar, name: name, birth: birth };
      if (massar) strict.push(rec); else loose.push(rec);
    }
    pupils = strict.length ? strict : loose;
    return { meta: meta, pupils: pupils, stats: { rows: rows.length, named: named, kept: pupils.length, skippedHeader: skippedHeader, skippedDup: skippedDup, loose: strict.length ? 0 : loose.length } };
  }

  var HEADERS = ["اسمالتلميذ", "التلميذ", "الاسم", "الاسمالكامل", "اسم", "eleve", "nomeleve", "nomprenom", "nom"];
  function isHeaderLabel(v) {
    var n = norm(v);
    for (var i = 0; i < HEADERS.length; i++) if (n === HEADERS[i]) return true;
    return false;
  }

  function labelHit(list, n) {
    for (var i = 0; i < list.length; i++) if (norm(list[i]) === n) return true;
    return false;
  }

  function isLabel(v) {
    var n = norm(v);
    for (var k in LABELS) if (labelHit(LABELS[k], n)) return true;
    return false;
  }

  function classFromMassar(parsed, fileName) {
    var m = parsed.meta;
    var name = m.classe || (fileName || "").replace(/^export_notesCC_|_\d{4}-[0-9a-f]+\.xlsx$|\.xlsx$/gi, "") || "Classe";
    var existing = DB.classes.filter(function (c) { return norm(c.name) === norm(name); })[0];
    if (existing) {
      existing.meta = m;
      existing.level = m.niveau || existing.level || "";
      existing.src = "massar";
      var have = {};
      existing.pupils.forEach(function (p) { have[p.key] = 1; });
      parsed.pupils.forEach(function (p) {
        if (!have[p.key]) { existing.pupils.push(p); have[p.key] = 1; }
        else { existing.pupils.forEach(function (q) { if (q.key === p.key) { q.name = p.name; q.birth = p.birth || q.birth; } }); }
      });
      DB.active = existing.id;
      return existing;
    }
    var c = {
      id: uid(), name: name, level: m.niveau || "", src: "massar", meta: m,
      pupils: parsed.pupils, sports: defSports(), grades: {}, created: new Date().toISOString()
    };
    DB.classes.push(c);
    DB.active = c.id;
    return c;
  }

  function classesFromHost() {
    var list = [];
    if (typeof opts.getClasses !== "function") return list;
    try { list = opts.getClasses() || []; } catch (e) { list = []; }
    return list.filter(function (c) { return c && c.pupils && c.pupils.length; });
  }

  function importHostClass(hostCls) {
    var name = hostCls.name || "Classe";
    var existing = DB.classes.filter(function (c) { return norm(c.name) === norm(name); })[0];
    var pupils = hostCls.pupils.map(function (p, i) {
      return { key: p.massar || ("n" + i), massar: p.massar || "", name: p.name || "", birth: "" };
    });
    if (existing) {
      existing.pupils = pupils; existing.level = hostCls.level || existing.level; existing.src = "app";
      DB.active = existing.id; return existing;
    }
    var c = { id: uid(), name: name, level: hostCls.level || "", src: "app", meta: {}, pupils: pupils, sports: defSports(), grades: {}, created: new Date().toISOString() };
    DB.classes.push(c); DB.active = c.id; return c;
  }

  /* ------------------------------------------------------- computation */
  function cellOf(c, p, sp) {
    var g = c.grades[p.key];
    return g && g[sp.id] ? g[sp.id] : null;
  }
  function pupilMoy(c, p) {
    var vals = [];
    c.sports.forEach(function (sp) {
      var g = cellOf(c, p, sp);
      if (g && !g.a && typeof g.v === "number" && !isNaN(g.v)) vals.push(g.v);
    });
    return mean(vals);
  }
  function devMoy(c, p, d) {
    var vals = [];
    c.sports.forEach(function (sp) {
      if (+sp.dev !== d) return;
      var g = cellOf(c, p, sp);
      if (g && !g.a && typeof g.v === "number" && !isNaN(g.v)) vals.push(g.v);
    });
    return mean(vals);
  }
  function absCount(c, p, d) {
    var n = 0;
    c.sports.forEach(function (sp) {
      if (d && +sp.dev !== d) return;
      var g = cellOf(c, p, sp);
      if (g && g.a) n++;
    });
    return n;
  }
  function classStats(c) {
    var moys = [], noted = 0, absent = 0;
    c.pupils.forEach(function (p) {
      var m = pupilMoy(c, p);
      if (m != null) { moys.push(m); noted++; }
      if (absCount(c, p)) absent++;
    });
    return {
      moy: mean(moys),
      max: moys.length ? Math.max.apply(null, moys) : null,
      min: moys.length ? Math.min.apply(null, moys) : null,
      under10: moys.filter(function (x) { return x < 10; }).length,
      absent: absent,
      noted: noted,
      total: c.pupils.length
    };
  }

  /* ----------------------------------------------------------- rendering */
  function mount(el, options) {
    root = el;
    opts = options || {};
    if (!mounted) { load(); mounted = true; }
    if (!DB.active && DB.classes.length) DB.active = DB.classes[0].id;
    bindOnce();
    renderAll();
  }

  function bindOnce() {
    if (root.__nccBound) return;
    root.__nccBound = true;
    root.addEventListener("input", onInput);
    root.addEventListener("change", onChange);
    root.addEventListener("click", onClick);
    root.addEventListener("keydown", onKey);
    root.addEventListener("paste", onPaste);
  }

  function renderAll() {
    if (!root) return;
    var c = cur();
    root.innerHTML = '<div class="ncc">' + barHtml(c) + (c ? metaHtml(c) + statsHtml(c) + tableHtml(c) + footHtml(c) : emptyHtml()) + "</div>";
  }

  function barHtml(c) {
    var host = classesFromHost();
    var h = '<div class="ncc-bar">' +
      '<div class="ncc-title"><b>Notes de contrôle continu — EPS</b><span class="ncc-sub">Saisie par sport, moyenne /20, statistiques de classe. Données conservées sur cet appareil.</span></div>' +
      '<div class="ncc-tools">';
    h += '<label class="ncc-btn ncc-pri" title="Export Massar au format .xlsx">Importer un export Massar (.xlsx)' +
      '<input type="file" id="nccFile" accept=".xlsx,.xls" multiple hidden></label>';
    if (host.length) {
      h += '<select id="nccHost" class="ncc-sel" title="Classes déjà importées dans l’application">' +
        '<option value="">Classe de l’application…</option>' +
        host.map(function (k, i) { return '<option value="' + i + '">' + esc(k.name) + " (" + k.pupils.length + ")</option>"; }).join("") +
        "</select>";
    }
    if (DB.classes.length > 1) {
      h += '<select id="nccCls" class="ncc-sel">' + DB.classes.map(function (k) {
        return '<option value="' + k.id + '"' + (c && k.id === c.id ? " selected" : "") + ">" + esc(k.name) + "</option>";
      }).join("") + "</select>";
    }
    if (c) {
      h += '<button class="ncc-btn" data-act="addSport">+ Sport</button>' +
        '<button class="ncc-btn ncc-sec" data-act="xls">Exporter (.xlsx)</button>' +
        '<button class="ncc-btn" data-act="print">Imprimer</button>' +
        '<button class="ncc-btn ncc-dan" data-act="delClass" title="Retirer cette classe du module">×</button>';
    }
    h += "</div></div>";
    return h;
  }

  function emptyHtml() {
    return '<div class="ncc-empty"><p><b>Aucune classe chargée.</b></p>' +
      '<p>Importez un export Massar « Notes de contrôle continu » (.xlsx) : la classe, le niveau, l’établissement, le professeur et la liste des élèves (nom, numéro Massar, date de naissance) sont lus directement dans le fichier.</p>' +
      '<p class="ncc-small">Vous pouvez importer plusieurs fichiers à la fois. Rien n’est envoyé sur Internet : tout reste sur cet appareil.</p></div>';
  }

  function metaHtml(c) {
    var m = c.meta || {};
    var items = [
      ["Établissement", m.etablissement], ["Niveau", c.level || m.niveau], ["Classe", c.name],
      ["Professeur", m.prof], ["Session", m.session], ["Année scolaire", m.annee], ["Matière", m.matiere]
    ].filter(function (x) { return x[1]; });
    if (!items.length) return "";
    return '<div class="ncc-meta">' + items.map(function (x) {
      return '<div><span>' + esc(x[0]) + "</span><b>" + esc(x[1]) + "</b></div>";
    }).join("") + '<div><span>Élèves</span><b>' + c.pupils.length + "</b></div></div>";
  }

  function statsHtml(c) {
    var s = classStats(c);
    var cards = [
      ["Moyenne de classe", fm(s.moy), "/20"],
      ["Note maximale", fm(s.max), "/20"],
      ["Note minimale", fm(s.min), "/20"],
      ["Élèves sous 10", String(s.under10), "/ " + s.noted + " notés"],
      ["Élèves absents", String(s.absent), "/ " + s.total]
    ];
    return '<div class="ncc-stats">' + cards.map(function (x) {
      return '<div class="ncc-card"><span>' + esc(x[0]) + '</span><b>' + x[1] + '</b><i>' + esc(x[2]) + "</i></div>";
    }).join("") + "</div>";
  }

  function tableHtml(c) {
    var h = '<div class="ncc-modebar"><span>Saisie :</span>' +
      '<button class="ncc-mb' + (mode === "notes" ? " on" : "") + '" data-act="mode" data-m="notes">Notes</button>' +
      '<button class="ncc-mb' + (mode === "abs" ? " on" : "") + '" data-act="mode" data-m="abs">Absences</button>' +
      '<span class="ncc-hint">' + (mode === "notes"
        ? "Tapez la note sur 20 (0 à 20). Entrée passe à l’élève suivant, les flèches se déplacent."
        : "Cliquez une case pour marquer l’absence, cliquez encore pour l’annuler.") + "</span></div>";
    h += '<div class="ncc-scroll"><table class="ncc-t"><thead>';
    h += '<tr class="ncc-h1"><th rowspan="2" class="ncc-n">#</th><th rowspan="2" class="ncc-el">Élève</th>' +
      '<th rowspan="2" class="ncc-ma">Massar</th><th rowspan="2" class="ncc-bd">Naissance</th>' +
      '<th colspan="' + c.sports.length + '" class="ncc-sports">Notes par sport (/20)</th>' +
      '<th colspan="3" class="ncc-dev">Devoirs</th>' +
      '<th rowspan="2" class="ncc-moyh">Moyenne</th><th rowspan="2" class="ncc-absh">Abs.</th></tr>';
    h += "<tr>" + c.sports.map(function (sp) {
      return '<th class="ncc-sph"><input class="ncc-spn" data-sport="' + sp.id + '" value="' + esc(sp.name) + '" title="Nom du sport (modifiable)">' +
        '<span class="ncc-spd"><select data-dev="' + sp.id + '" title="Devoir Massar">' +
        [1, 2, 3].map(function (d) { return '<option value="' + d + '"' + (+sp.dev === d ? " selected" : "") + ">D" + d + "</option>"; }).join("") +
        '</select><button class="ncc-x" data-act="delSport" data-sport="' + sp.id + '" title="Supprimer ce sport">×</button></span></th>';
    }).join("") + '<th class="ncc-dh">D1</th><th class="ncc-dh">D2</th><th class="ncc-dh">D3</th></tr>';
    h += "</thead><tbody>";
    c.pupils.forEach(function (p, i) {
      h += '<tr data-key="' + esc(p.key) + '">' +
        '<td class="ncc-n">' + (i + 1) + "</td>" +
        '<td class="ncc-el" dir="rtl">' + esc(p.name) + "</td>" +
        '<td class="ncc-ma">' + esc(p.massar || "—") + "</td>" +
        '<td class="ncc-bd">' + esc(p.birth || "—") + "</td>" +
        c.sports.map(function (sp) {
          var g = cellOf(c, p, sp);
          var val = g ? (g.a ? "A" : (typeof g.v === "number" ? String(g.v).replace(".", ",") : "")) : "";
          var cls = "ncc-in" + (g && g.a ? " ncc-abs" : "");
          return '<td class="ncc-cell"><input class="' + cls + '" data-p="' + esc(p.key) + '" data-s="' + sp.id + '" inputmode="decimal" value="' + esc(val) + '" aria-label="note"></td>';
        }).join("") +
        '<td class="ncc-dc">' + fm(devMoy(c, p, 1)) + "</td>" +
        '<td class="ncc-dc">' + fm(devMoy(c, p, 2)) + "</td>" +
        '<td class="ncc-dc">' + fm(devMoy(c, p, 3)) + "</td>" +
        '<td class="ncc-moy">' + fm(pupilMoy(c, p)) + "</td>" +
        '<td class="ncc-absn">' + (absCount(c, p) || "") + "</td></tr>";
    });
    h += "</tbody></table></div>";
    return h;
  }

  function footHtml(c) {
    var s = classStats(c);
    return '<div class="ncc-foot">Moyenne de l’élève = moyenne des notes saisies, sur 20. Une absence à un sport retire cette note du calcul et se reporte dans la colonne d’absence du devoir correspondant (feuille « Massar »). ' +
      'Chaque sport est rattaché à un devoir Massar (D1, D2, D3) : la note du devoir est la moyenne des sports de ce devoir. ' +
      '<span class="ncc-small">' + s.noted + " élève(s) noté(s) sur " + s.total + ".</span></div>";
  }

  /* ------------------------------------------------------------- events */
  function onInput(e) {
    var t = e.target;
    if (!t) return;
    if (t.classList.contains("ncc-in")) { setCell(t); return; }
    if (t.classList.contains("ncc-spn")) {
      var c = cur(); if (!c) return;
      var sp = c.sports.filter(function (x) { return x.id === t.getAttribute("data-sport"); })[0];
      if (sp) { sp.name = t.value; save(); }
    }
  }

  function setCell(input) {
    var c = cur(); if (!c) return;
    var key = input.getAttribute("data-p"), sid = input.getAttribute("data-s");
    var raw = input.value.trim();
    c.grades[key] = c.grades[key] || {};
    if (!raw) { delete c.grades[key][sid]; input.classList.remove("ncc-abs", "ncc-bad"); refresh(c); save(); return; }
    if (/^(a|abs|غ)$/i.test(raw)) {
      c.grades[key][sid] = { a: true, v: null };
      input.classList.add("ncc-abs"); input.classList.remove("ncc-bad"); input.value = "A";
      refresh(c); save(); return;
    }
    var num = parseFloat(raw.replace(",", "."));
    if (isNaN(num) || num < 0 || num > 20) {
      input.classList.add("ncc-bad"); return;
    }
    c.grades[key][sid] = { a: false, v: Math.round(num * 100) / 100 };
    input.classList.remove("ncc-bad", "ncc-abs");
    refresh(c); save();
  }

  function refresh(c) {
    if (!c) return;
    var rows = root.querySelectorAll("tbody tr[data-key]");
    Array.prototype.forEach.call(rows, function (tr) {
      var p = c.pupils.filter(function (x) { return x.key === tr.getAttribute("data-key"); })[0];
      if (!p) return;
      var cells = tr.querySelectorAll("td");
      var moyTd = tr.querySelector(".ncc-moy"), absTd = tr.querySelector(".ncc-absn");
      var dcs = tr.querySelectorAll(".ncc-dc");
      if (moyTd) moyTd.textContent = fm(pupilMoy(c, p));
      if (absTd) absTd.textContent = absCount(c, p) || "";
      dcs.forEach(function (td, i) { td.textContent = fm(devMoy(c, p, i + 1)); });
    });
    var st = root.querySelector(".ncc-stats");
    if (st) st.outerHTML = statsHtml(c);
  }

  function onChange(e) {
    var t = e.target;
    if (t.id === "nccCls") { DB.active = t.value; save(); renderAll(); return; }
    if (t.id === "nccHost") {
      var host = classesFromHost();
      if (t.value !== "" && host[+t.value]) { importHostClass(host[+t.value]); save(); renderAll(); }
      return;
    }
    if (t.id === "nccFile") { handleFiles(t.files); return; }
    if (t.hasAttribute && t.hasAttribute("data-dev")) {
      var c = cur(); if (!c) return;
      var sp = c.sports.filter(function (x) { return x.id === t.getAttribute("data-dev"); })[0];
      if (sp) { sp.dev = +t.value; save(); refresh(c); }
    }
  }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest("[data-act]") : null;
    if (t) {
      var act = t.getAttribute("data-act");
      if (act === "mode") { mode = t.getAttribute("data-m"); renderAll(); return; }
      if (act === "addSport") { addSport(); return; }
      if (act === "delSport") { delSport(t.getAttribute("data-sport")); return; }
      if (act === "xls") { exportXlsx(); return; }
      if (act === "print") { printSheet(); return; }
      if (act === "delClass") { delClass(); return; }
    }
    if (mode === "abs") {
      var cell = e.target.closest ? e.target.closest("td.ncc-cell") : null;
      if (cell) {
        var input = cell.querySelector("input");
        if (input) { toggleAbs(input); }
      }
    }
  }

  function toggleAbs(input) {
    var c = cur(); if (!c) return;
    var key = input.getAttribute("data-p"), sid = input.getAttribute("data-s");
    c.grades[key] = c.grades[key] || {};
    var g = c.grades[key][sid];
    if (g && g.a) { delete c.grades[key][sid]; input.value = ""; input.classList.remove("ncc-abs"); }
    else { c.grades[key][sid] = { a: true, v: null }; input.value = "A"; input.classList.add("ncc-abs"); }
    refresh(c); save();
  }

  function onKey(e) {
    var t = e.target;
    if (!t.classList || !t.classList.contains("ncc-in")) return;
    if (e.key === "Enter" || e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      var cell = t.closest("td"), row = cell.parentNode, rows = Array.prototype.slice.call(row.parentNode.children);
      var idx = rows.indexOf(row), colIdx2 = Array.prototype.slice.call(row.children).indexOf(cell);
      var target = rows[idx + (e.key === "ArrowUp" ? -1 : 1)];
      if (!target) return;
      var nc = target.children[colIdx2];
      if (nc && nc.querySelector("input")) nc.querySelector("input").focus();
      return;
    }
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      var cell2 = t.closest("td"), row2 = cell2.parentNode;
      var cells = Array.prototype.slice.call(row2.children).filter(function (td) { return td.querySelector("input.ncc-in"); });
      var ci = cells.indexOf(cell2), ni = ci + (e.key === "ArrowLeft" ? 1 : -1);
      if (cells[ni]) { e.preventDefault(); cells[ni].querySelector("input").focus(); }
    }
  }

  function onPaste(e) {
    var t = e.target;
    if (!t.classList || !t.classList.contains("ncc-in")) return;
    var txt = (e.clipboardData || window.clipboardData).getData("text");
    if (!txt || txt.indexOf("\t") < 0 && txt.indexOf("\n") < 0) return;
    e.preventDefault();
    var c = cur(); if (!c) return;
    var startKey = t.getAttribute("data-p"), startSid = t.getAttribute("data-s");
    var rows = txt.replace(/\r/g, "").split("\n").filter(function (r) { return r.trim() !== ""; });
    var pi = c.pupils.map(function (p) { return p.key; }).indexOf(startKey);
    var si = c.sports.map(function (s) { return s.id; }).indexOf(startSid);
    rows.forEach(function (line, ri) {
      line.split("\t").forEach(function (val, ci) {
        var p = c.pupils[pi + ri], sp = c.sports[si + ci];
        if (!p || !sp) return;
        var v = val.trim();
        c.grades[p.key] = c.grades[p.key] || {};
        if (!v) { delete c.grades[p.key][sp.id]; return; }
        if (/^(a|abs|غ)$/i.test(v)) { c.grades[p.key][sp.id] = { a: true, v: null }; return; }
        var n = parseFloat(v.replace(",", "."));
        if (!isNaN(n) && n >= 0 && n <= 20) c.grades[p.key][sp.id] = { a: false, v: Math.round(n * 100) / 100 };
      });
    });
    save(); renderAll();
  }

  function addSport() {
    var c = cur(); if (!c) return;
    var name = window.prompt("Nom du nouveau sport :", "");
    if (!name) return;
    c.sports.push({ id: uid("s"), name: name.trim(), dev: 1 });
    save(); renderAll();
  }
  function delSport(sid) {
    var c = cur(); if (!c) return;
    var sp = c.sports.filter(function (x) { return x.id === sid; })[0];
    if (!sp) return;
    var used = c.pupils.some(function (p) { return c.grades[p.key] && c.grades[p.key][sid]; });
    if (used && !window.confirm("Des notes existent pour « " + sp.name + " ». Supprimer quand même ?")) return;
    c.sports = c.sports.filter(function (x) { return x.id !== sid; });
    c.pupils.forEach(function (p) { if (c.grades[p.key]) delete c.grades[p.key][sid]; });
    save(); renderAll();
  }
  function delClass() {
    var c = cur(); if (!c) return;
    if (!window.confirm("Retirer la classe « " + c.name + " » et ses notes de ce module ?")) return;
    DB.classes = DB.classes.filter(function (x) { return x.id !== c.id; });
    DB.active = DB.classes.length ? DB.classes[0].id : null;
    save(); renderAll();
  }

  function handleFiles(files) {
    if (!files || !files.length) return;
    var list = Array.prototype.slice.call(files), done = 0, msgs = [];
    list.forEach(function (f) {
      var reader = new FileReader();
      reader.onload = function () {
        var pr = (typeof opts.parseXlsx === "function") ? Promise.resolve(opts.parseXlsx(reader.result)) : readXlsxRows(reader.result);
        pr.then(function (rows) {
          var parsed = parseMassar(rows);
          if (!parsed.pupils.length) { msgs.push(f.name + " : aucun élève reconnu."); }
          else {
            var avant = 0, ex = DB.classes.filter(function (x) { return norm(x.name) === norm(parsed.meta.classe || ""); })[0];
            if (ex) avant = ex.pupils.length;
            var c = classFromMassar(parsed, f.name);
            msgs.push(c.name + " : " + c.pupils.length + " élèves.");
            var st = parsed.stats || {};
            var lus = st.named || c.pupils.length, gardes = c.pupils.length;
            if (lus > gardes) {
              msgs.push("ATTENTION — " + f.name + " : " + lus + " ligne(s) avec un nom lue(s), " + gardes + " élève(s) retenu(s). " +
                (lus - gardes) + " ligne(s) écartée(s) comme en-tête ou doublon. Vérifiez la liste des élèves avant de saisir les notes.");
            }
            if (avant && c.pupils.length !== avant) {
              msgs.push("ATTENTION — " + c.name + " : " + avant + " élève(s) dans l’application, " + c.pupils.length + " dans ce fichier.");
            }
            if (st.loose) {
              msgs.push("Remarque — " + c.name + " : " + st.loose + " élève(s) sans numéro Massar reconnu ; vérifiez les numéros dans le fichier.");
            }
          }
          if (++done === list.length) { save(); renderAll(); window.alert(msgs.join("\n")); }
        }).catch(function (err) {
          msgs.push(f.name + " : " + err.message);
          if (++done === list.length) { renderAll(); window.alert(msgs.join("\n")); }
        });
      };
      reader.readAsArrayBuffer(f);
    });
  }

  /* -------------------------------------------------------- xlsx writing */
  function colName(i) {
    var s = "", n = i + 1;
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }
  function xmlEsc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  }
  var CRC_TABLE = (function () {
    var t = [], c, n, k;
    for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(u8) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function zipStore(files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    var now = new Date();
    var dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF;
    var dosDate = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;
    files.forEach(function (f) {
      var nb = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
      var lh = new Uint8Array(30 + nb.length), dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true); dv.setUint16(10, dosTime, true); dv.setUint16(12, dosDate, true);
      dv.setUint32(14, crc, true); dv.setUint32(18, data.length, true); dv.setUint32(22, data.length, true);
      dv.setUint16(26, nb.length, true); dv.setUint16(28, 0, true);
      lh.set(nb, 30);
      parts.push(lh, data);
      var cd = new Uint8Array(46 + nb.length), dv2 = new DataView(cd.buffer);
      dv2.setUint32(0, 0x02014b50, true); dv2.setUint16(4, 20, true); dv2.setUint16(6, 20, true);
      dv2.setUint16(8, 0x0800, true); dv2.setUint16(10, 0, true); dv2.setUint16(12, dosTime, true);
      dv2.setUint16(14, dosDate, true); dv2.setUint32(16, crc, true); dv2.setUint32(20, data.length, true);
      dv2.setUint32(24, data.length, true); dv2.setUint16(28, nb.length, true); dv2.setUint16(30, 0, true);
      dv2.setUint16(32, 0, true); dv2.setUint16(34, 0, true); dv2.setUint16(36, 0, true);
      dv2.setUint32(38, 0, true); dv2.setUint32(42, offset, true);
      cd.set(nb, 46);
      central.push(cd);
      offset += lh.length + data.length;
    });
    var cdSize = central.reduce(function (s, c) { return s + c.length; }, 0);
    var eocd = new Uint8Array(22), dv3 = new DataView(eocd.buffer);
    dv3.setUint32(0, 0x06054b50, true); dv3.setUint16(8, files.length, true); dv3.setUint16(10, files.length, true);
    dv3.setUint32(12, cdSize, true); dv3.setUint32(16, offset, true);
    var all = parts.concat(central, [eocd]);
    var total = all.reduce(function (s, p) { return s + p.length; }, 0);
    var out = new Uint8Array(total), pos = 0;
    all.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }

  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="4">' +
    '<font><sz val="11"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="11"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="13"/><color rgb="FF1F3A5F"/><name val="Calibri"/></font>' +
    '</fonts>' +
    '<fills count="4">' +
    '<fill><patternFill patternType="none"/></fill>' +
    '<fill><patternFill patternType="gray125"/></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FF1F3A5F"/><bgColor indexed="64"/></patternFill></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FFE8EDF3"/><bgColor indexed="64"/></patternFill></fill>' +
    '</fills>' +
    '<borders count="2"><border/><border>' +
    '<left style="thin"><color rgb="FFB9C2CD"/></left><right style="thin"><color rgb="FFB9C2CD"/></right>' +
    '<top style="thin"><color rgb="FFB9C2CD"/></top><bottom style="thin"><color rgb="FFB9C2CD"/></bottom></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="7">' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
    '<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
    '<xf numFmtId="2" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>' +
    '<xf numFmtId="2" fontId="1" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>' +
    '<xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>' +
    '</cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
    '</styleSheet>';

  function sheetXml(sh) {
    var maxC = 1;
    sh.rows.forEach(function (r) { if (r.length > maxC) maxC = r.length; });
    var o = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      (sh.landscape ? '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' : "") +
      '<dimension ref="A1:' + colName(maxC - 1) + sh.rows.length + '"/>' +
      '<sheetViews><sheetView' + (sh.rtl ? ' rightToLeft="1"' : '') + ' workbookViewId="0">' +
      (sh.freeze ? '<pane ySplit="' + sh.freeze + '" topLeftCell="A' + (sh.freeze + 1) + '" activePane="bottomLeft" state="frozen"/>' : "") +
      '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>';
    if (sh.cols) {
      o += "<cols>" + sh.cols.map(function (w, i) {
        return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>';
      }).join("") + "</cols>";
    }
    o += "<sheetData>";
    var rowHeights = sh.rowHeights || {};
    sh.rows.forEach(function (row, ri) {
      var ht = rowHeights[ri + 1];
      o += '<row r="' + (ri + 1) + '"' + (ht ? ' ht="' + ht + '" customHeight="1"' : "") + ">";
      row.forEach(function (cell, ci) {
        if (cell == null) return;
        var ref = colName(ci) + (ri + 1), st = cell.s == null ? 0 : cell.s;
        if (cell.v === "" || cell.v == null) {
          if (cell.s != null) o += '<c r="' + ref + '" s="' + st + '"/>';
          return;
        }
        if (typeof cell.v === "number" && isFinite(cell.v)) {
          o += '<c r="' + ref + '" s="' + st + '"><v>' + cell.v + "</v></c>";
        } else {
          o += '<c r="' + ref + '" t="inlineStr" s="' + st + '"><is><t xml:space="preserve">' + xmlEsc(cell.v) + "</t></is></c>";
        }
      });
      o += "</row>";
    });
    o += "</sheetData>";
    if (sh.merges && sh.merges.length) {
      o += '<mergeCells count="' + sh.merges.length + '">' + sh.merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join("") + "</mergeCells>";
    }
    o += '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>' +
      (sh.landscape ? '<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>' : "") +
      "</worksheet>";
    return o;
  }

  function buildXlsx(sheets) {
    var files = [], ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="\x2fxl\x2fworkbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="\x2fxl\x2fstyles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>';
    sheets.forEach(function (s, i) {
      ct += '<Override PartName="\x2fxl\x2fworksheets\x2fsheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    });
    ct += "</Types>";
    files.push({ name: "[Content_Types].xml", text: ct });
    files.push({
      name: "_rels/.rels", text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl\x2fworkbook.xml"/>' +
        "</Relationships>"
    });
    var wb = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>';
    var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
    sheets.forEach(function (s, i) {
      wb += '<sheet name="' + xmlEsc(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
      rels += '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
      files.push({ name: "xl/worksheets/sheet" + (i + 1) + ".xml", text: sheetXml(s) });
    });
    wb += "</sheets></workbook>";
    rels += '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
    files.push({ name: "xl\x2fworkbook.xml", text: wb });
    files.push({ name: "xl/_rels/workbook.xml.rels", text: rels });
    files.push({ name: "xl\x2fstyles.xml", text: STYLES });
    return zipStore(files);
  }

  function download(bytes, filename, mime) {
    var blob = new Blob([bytes], { type: mime || "application/octet-stream" });
    if (window.navigator && window.navigator.msSaveOrOpenBlob) { window.navigator.msSaveOrOpenBlob(blob, filename); return; }
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = filename; a.style.display = "none";
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
  }

  /* ------------------------------------------------------------ export */
  function notesSheet(c) {
    var m = c.meta || {}, rows = [];
    function row(cells) { rows.push(cells); }
    function info(label, value) { row([null, { v: label, s: 6 }, { v: value || "" }]); }
    row([null, { v: "Notes de contrôle continu — EPS", s: 1 }]);
    info("Établissement", m.etablissement);
    info("Niveau", c.level || m.niveau);
    info("Classe", c.name);
    info("Professeur", m.prof);
    info("Session", m.session);
    info("Année scolaire", m.annee);
    info("Matière", m.matiere || "Éducation physique et sportive");
    info("Édité le", new Date().toLocaleDateString("fr-FR"));
    row([]);
    var head = [{ v: "N°", s: 2 }, { v: "Élève", s: 2 }, { v: "Massar", s: 2 }, { v: "Naissance", s: 2 }];
    c.sports.forEach(function (sp) { head.push({ v: sp.name + " (D" + sp.dev + ")", s: 2 }); });
    head.push({ v: "D1 /20", s: 2 }, { v: "D2 /20", s: 2 }, { v: "D3 /20", s: 2 }, { v: "Moyenne /20", s: 2 }, { v: "Absences", s: 2 });
    row(head);
    var hdrRow = rows.length;
    c.pupils.forEach(function (p, i) {
      var cells = [{ v: i + 1, s: 4 }, { v: p.name, s: 4 }, { v: p.massar || "", s: 4 }, { v: p.birth || "", s: 4 }];
      c.sports.forEach(function (sp) {
        var g = cellOf(c, p, sp);
        if (g && g.a) cells.push({ v: "A", s: 4 });
        else if (g && typeof g.v === "number") cells.push({ v: g.v, s: 3 });
        else cells.push({ v: "", s: 4 });
      });
      [1, 2, 3].forEach(function (d) { var x = devMoy(c, p, d); cells.push({ v: x == null ? "" : Math.round(x * 100) / 100, s: 3 }); });
      var mv = pupilMoy(c, p);
      cells.push({ v: mv == null ? "" : Math.round(mv * 100) / 100, s: 5 });
      cells.push({ v: absCount(c, p) || "", s: 4 });
      row(cells);
    });
    var st = classStats(c);
    row([]);
    row([null, { v: "Statistiques de classe", s: 1 }]);
    row([null, { v: "Moyenne de classe", s: 6 }, { v: st.moy == null ? "" : Math.round(st.moy * 100) / 100, s: 3 }]);
    row([null, { v: "Note maximale", s: 6 }, { v: st.max == null ? "" : Math.round(st.max * 100) / 100, s: 3 }]);
    row([null, { v: "Note minimale", s: 6 }, { v: st.min == null ? "" : Math.round(st.min * 100) / 100, s: 3 }]);
    row([null, { v: "Élèves sous 10", s: 6 }, { v: st.under10, s: 4 }]);
    row([null, { v: "Élèves absents", s: 6 }, { v: st.absent, s: 4 }]);
    row([null, { v: "Élèves notés", s: 6 }, { v: st.noted + " / " + st.total, s: 4 }]);
    var widths = [5, 32, 16, 13];
    c.sports.forEach(function () { widths.push(13); });
    widths = widths.concat([9, 9, 9, 11, 11]);
    var heights = {};
    heights[1] = 22;
    heights[hdrRow] = 34;
    return { name: "Notes", cols: widths, rows: rows, landscape: true, rtl: false, rowHeights: heights };
  }

  function massarSheet(c) {
    var rows = [], head = [
      { v: "رقم التلميذ", s: 2 }, { v: "إسم التلميذ", s: 2 }, { v: "تاريخ الإزدياد", s: 2 },
      { v: "الفرض الأول النقطة", s: 2 }, { v: "الفرض الأول التغيب", s: 2 },
      { v: "الفرض الثاني النقطة", s: 2 }, { v: "الفرض الثاني التغيب", s: 2 },
      { v: "الفرض الثالث النقطة", s: 2 }, { v: "الفرض الثالث التغيب", s: 2 }
    ];
    rows.push(head);
    c.pupils.forEach(function (p) {
      var r = [{ v: p.massar || "", s: 4 }, { v: p.name, s: 4 }, { v: p.birth || "", s: 4 }];
      [1, 2, 3].forEach(function (d) {
        var x = devMoy(c, p, d), a = absCount(c, p, d);
        r.push({ v: x == null ? "" : Math.round(x * 100) / 100, s: 3 });
        r.push({ v: a ? a : "", s: 4 });
      });
      rows.push(r);
    });
    return { name: "Massar", cols: [15, 28, 14, 12, 11, 12, 11, 12, 11], rows: rows, freeze: 1, rtl: true };
  }

  function exportXlsx() {
    var c = cur(); if (!c) return;
    try {
      var bytes = buildXlsx([notesSheet(c), massarSheet(c)]);
      var safe = String(c.name).replace(/[^\w\u0600-\u06FF-]+/g, "_");
      download(bytes, "notesCC_" + safe + ".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    } catch (e) {
      window.alert("Export impossible : " + e.message);
    }
  }

  /* ------------------------------------------------------------- print */
  function printHtml(c) {
    var m = c.meta || {}, st = classStats(c);
    var head = ["Établissement", "Niveau", "Classe", "Session", "Année scolaire", "Matière", "Professeur"];
    var vals = [m.etablissement, c.level || m.niveau, c.name, m.session, m.annee, m.matiere, m.prof];
    var info = head.map(function (h, i) {
      return vals[i] ? '<div><span>' + esc(h) + "</span><b>" + esc(vals[i]) + "</b></div>" : "";
    }).join("");
    var h = '<div class="ncc-print"><h1>Notes de contrôle continu — Éducation physique et sportive</h1>' +
      '<div class="ncc-pinfo">' + info + "</div>" +
      '<table class="ncc-pt"><thead><tr><th>#</th><th>Élève</th><th>Massar</th><th>Naissance</th>' +
      c.sports.map(function (sp) { return "<th>" + esc(sp.name) + "<br><small>D" + sp.dev + "</small></th>"; }).join("") +
      "<th>D1</th><th>D2</th><th>D3</th><th>Moyenne /20</th><th>Abs.</th></tr></thead><tbody>" +
      c.pupils.map(function (p, i) {
        return "<tr><td>" + (i + 1) + '</td><td class="ncc-pn" dir="rtl">' + esc(p.name) + "</td><td>" + esc(p.massar || "") +
          "</td><td>" + esc(p.birth || "") + "</td>" +
          c.sports.map(function (sp) {
            var g = cellOf(c, p, sp);
            return "<td>" + (g ? (g.a ? "A" : (typeof g.v === "number" ? fm(g.v) : "")) : "") + "</td>";
          }).join("") +
          "<td>" + fm(devMoy(c, p, 1)) + "</td><td>" + fm(devMoy(c, p, 2)) + "</td><td>" + fm(devMoy(c, p, 3)) + "</td>" +
          "<td><b>" + fm(pupilMoy(c, p)) + "</b></td><td>" + (absCount(c, p) || "") + "</td></tr>";
      }).join("") + "</tbody></table>" +
      '<div class="ncc-pfoot"><span>Moyenne de classe : <b>' + fm(st.moy) + "</b> /20</span>" +
      "<span>Note maximale : <b>" + fm(st.max) + "</b></span><span>Note minimale : <b>" + fm(st.min) + "</b></span>" +
      "<span>Élèves sous 10 : <b>" + st.under10 + "</b></span><span>Élèves absents : <b>" + st.absent + "</b></span>" +
      "<span>Élèves notés : <b>" + st.noted + " / " + st.total + "</b></span>" +
      "<span>Édité le " + new Date().toLocaleDateString("fr-FR") + "</span></div></div>";
    return h;
  }

  function printSheet() {
    var c = cur(); if (!c) return;
    var area = document.getElementById("ncc-print-area");
    if (!area) { area = document.createElement("div"); area.id = "ncc-print-area"; document.body.appendChild(area); }
    area.innerHTML = printHtml(c);
    document.body.classList.add("ncc-printing");
    var done = function () { document.body.classList.remove("ncc-printing"); };
    window.addEventListener("afterprint", done, { once: true });
    setTimeout(function () { window.print(); }, 80);
  }

  /* --------------------------------------------------------------- API */
  function screen() { return '<div id="ncc-root" class="ncc-root"></div>'; }
  function after() {
    var el = document.getElementById("ncc-root");
    if (!el) return;
    mount(el, { getClasses: (typeof window.__nccGetClasses === "function") ? window.__nccGetClasses : null });
  }
  function unmount() {
    var area = document.getElementById("ncc-print-area");
    if (area && area.parentNode) area.parentNode.removeChild(area);
    document.body.classList.remove("ncc-printing");
    if (root) { root.innerHTML = ""; root.__nccBound = false; }
    root = null; mounted = false;
  }

  global.EPSTB_NotesCC = {
    version: VERSION,
    mount: mount,
    screen: screen,
    after: after,
    unmount: unmount,
    parseMassar: parseMassar,
    stats: function () { var c = cur(); return c ? classStats(c) : null; },
    _readRows: readXlsxRows,
    _parse: parseMassar,
    state: function () { return DB; }
  };

})(window);
