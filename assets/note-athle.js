/* Conversion locale de la performance brute en athlétisme. */
(function () {
  'use strict';
  const el = id => document.getElementById(id);
  const box = el('athle-raw');
  if (!box) return;
  const cadre = el('cadre'), niveau = el('niveau'), famille = el('famille');
  const sexe = el('athle-sexe'), aps = el('athle-aps'), perf = el('athle-perf');
  const format = el('athle-format'), result = el('athle-result');
  const manual = el('athle-manual'), ref = el('athle-ref');
  const niveaux = {college: ['1AC', '2AC', '3AC'], lycee: ['TC', '1BAC', '2BAC']};
  const hints = {'min:s': 'Format min:s, par ex. 4:30.', s: 'En secondes, par ex. 10,5.', cm: 'En centimètres.', m: 'En mètres, par ex. 3,25.'};
  const fr = new Intl.NumberFormat('fr-MA', {useGrouping: false, maximumFractionDigits: 2});
  let data, failed = false;

  const table = () => data?.tableaux[niveaux[cadre.value]?.[niveau.value]];
  const events = () => table()?.groupes[sexe.value] || [];
  const event = () => aps.value === '' ? null : events()[Number(aps.value)];
  const stamp = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  const parse = (text, unit) => {
    text = text.trim();
    if (unit === 'min:s') {
      const match = /^(\d+):([0-5]\d)$/.exec(text);
      return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
    }
    return /^\d+(?:[.,]\d+)?$/.test(text) ? Number(text.replace(',', '.')) : NaN;
  };
  const put = value => {
    const input = el('c0');
    if (!input) return;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };
  const refresh = () => {
    const input = el('c0'), t = table(), e = event();
    box.hidden = famille.value !== 'athle';
    if (box.hidden || !input) return;
    input.readOnly = !manual.checked;
    input.step = manual.checked ? '0.25' : 'any';
    sexe.disabled = manual.checked || !t;
    aps.disabled = manual.checked || !t || !sexe.value;
    perf.disabled = manual.checked || !e;
    perf.inputMode = e?.unite === 'min:s' ? 'text' : 'decimal';
    perf.placeholder = e ? {'min:s': '4:30', s: '10,5', cm: '450', m: '3,25'}[e.unite] : '';
    ref.hidden = !t;
    if (t) {
      ref.href = t.ref.href;
      ref.textContent = t.ref.label;
    }
    format.textContent = manual.checked ? 'Saisissez la capacité sportive ci-dessous.' : e ? hints[e.unite] : "Choisissez d'abord le sexe et l'épreuve.";
    result.textContent = failed ? 'Le tableau est indisponible. Vous pouvez saisir la note directement.' : '';
    perf.removeAttribute('aria-invalid');
    if (manual.checked) return;
    if (!e || !perf.value.trim()) { put(''); return; }
    const value = parse(perf.value, e.unite);
    if (!Number.isFinite(value) || value <= 0) {
      perf.setAttribute('aria-invalid', 'true');
      result.textContent = 'Vérifiez le format et saisissez une performance supérieure à zéro.';
      put(''); return;
    }
    const palier = e.paliers.find(row => e.temps ? value <= row[1] : value >= row[1]);
    if (!palier) {
      result.textContent = 'Aucun palier atteint. Vous pouvez saisir la note directement.';
      put(''); return;
    }
    const threshold = e.unite === 'min:s' ? stamp(palier[1]) : fr.format(palier[1]) + ' ' + e.unite;
    result.textContent = 'Palier retenu : ' + threshold + ' → ' + fr.format(palier[0]) + ' / ' + t.max + '.';
    put(String(palier[0]));
  };
  const fillEvents = () => {
    aps.replaceChildren(new Option('Choisir une épreuve', ''));
    events().forEach((e, i) => aps.add(new Option(e.nom, String(i))));
    perf.value = '';
    refresh();
  };
  const reset = () => {
    sexe.value = '';
    manual.checked = false;
    fillEvents();
  };
  [cadre, niveau, famille].forEach(select => select.addEventListener('change', reset));
  sexe.addEventListener('change', fillEvents);
  aps.addEventListener('change', () => { perf.value = ''; refresh(); });
  perf.addEventListener('input', refresh);
  manual.addEventListener('change', () => {
    put('');
    refresh();
    if (manual.checked) el('c0').focus();
  });
  reset();
  fetch('../assets/baremes-athle.json')
    .then(response => {
      if (!response.ok) throw new Error('Barème indisponible');
      return response.json();
    })
    .then(json => { data = json; fillEvents(); })
    .catch(() => { failed = true; refresh(); });
})();
