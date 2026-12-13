/* EPS Facile — consentement (Consent Mode v2 + bannière EEE/Royaume-Uni).
   Le mode « refusé » par défaut est posé dans le <head> de chaque page, avant
   tout script Google. Ce fichier ne charge la balise GA4 qu'après un accord. */
(function () {
  'use strict';

  var KEY = 'epsfacile_consent_v1';
  var ID = 'G-8EFJ0PPHT9';
  var MAX_AGE = 183 * 24 * 3600 * 1000; /* six mois */

  var GRANTED = {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
    analytics_storage: 'granted'
  };
  var DENIED = {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  };

  /* Zones européennes qui ne sont ni dans l'EEE, ni au Royaume-Uni, ni en Suisse. */
  var HORS_EEE = {
    'Europe/Istanbul': 1, 'Europe/Moscow': 1, 'Europe/Minsk': 1,
    'Europe/Kiev': 1, 'Europe/Kyiv': 1, 'Europe/Chisinau': 1, 'Europe/Tiraspol': 1,
    'Europe/Simferopol': 1, 'Europe/Kaliningrad': 1, 'Europe/Samara': 1,
    'Europe/Ulyanovsk': 1, 'Europe/Volgograd': 1, 'Europe/Saratov': 1,
    'Europe/Izhevsk': 1, 'Europe/Kirov': 1, 'Europe/Astrakhan': 1,
    'Europe/Zaporozhye': 1, 'Europe/Uzhgorod': 1,
    'Europe/Belgrade': 1, 'Europe/Sarajevo': 1, 'Europe/Skopje': 1,
    'Europe/Podgorica': 1, 'Europe/Tirane': 1, 'Europe/Pristina': 1
  };

  function gtag() {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(arguments);
  }

  function timezone() {
    try {
      return (Intl.DateTimeFormat().resolvedOptions().timeZone || '');
    } catch (e) {
      return '';
    }
  }

  /* EEE + Royaume-Uni + Suisse, déduits du fuseau horaire du navigateur :
     aucune adresse IP n'est envoyée à un service tiers. */
  function isEEA(tz) {
    tz = tz || timezone();
    if (!tz) return true; /* inconnu : on demande l'accord */
    if (HORS_EEE[tz]) return false;
    return tz.indexOf('Europe/') === 0;
  }

  function read() {
    try {
      var v = JSON.parse(window.localStorage.getItem(KEY) || 'null');
      if (!v || !v.choice || !v.at) return null;
      if (Date.now() - v.at > MAX_AGE) {
        window.localStorage.removeItem(KEY);
        return null;
      }
      return v;
    } catch (e) {
      return null;
    }
  }

  function save(choice) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ choice: choice, at: Date.now() }));
    } catch (e) {}
  }

  function loadTag() {
    if (document.querySelector('script[data-ga4]')) return;
    var s = document.createElement('script');
    s.async = true;
    s.setAttribute('data-ga4', '');
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    (document.head || document.documentElement).appendChild(s);
  }

  function grant() {
    window['ga-disable-' + ID] = false;
    gtag('consent', 'update', GRANTED);
    loadTag();
  }

  /* Drapeau officiel de désactivation de Google Analytics pour cette propriété. */
  function disableGa() {
    window['ga-disable-' + ID] = true;
  }

  /* --- bannière --- */

  var CSS =
    '.eps-consent{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;' +
    'background:#fff;border-top:1px solid #d9d0bd;box-shadow:0 -8px 24px rgba(20,30,40,.14);' +
    'font-family:system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif;color:#1b2430}' +
    '.eps-consent-in{max-width:900px;margin:0 auto;padding:16px 18px;display:flex;gap:16px;' +
    'align-items:center;flex-wrap:wrap}' +
    '.eps-consent-txt{flex:1 1 380px;font-size:14px;line-height:1.55;margin:0}' +
    '.eps-consent-txt strong{display:block;font-size:15px;margin-bottom:4px}' +
    '.eps-consent-txt a{color:#0b6f80;text-decoration:underline}' +
    '.eps-consent-btn{border:0;border-radius:8px;padding:10px 20px;font:inherit;font-size:14px;' +
    'font-weight:600;cursor:pointer}' +
    '.eps-consent-ok{background:#12bcd3;color:#08313a}' +
    '.eps-consent-no{background:#eef1f4;color:#1b2430}' +
    '.eps-consent-btn:focus-visible{outline:3px solid #4d9cd5;outline-offset:2px}' +
    '@media(max-width:520px){.eps-consent-btn{flex:1 1 0}}';

  var box = null;

  function showBanner() {
    if (box) return;
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', showBanner);
      return;
    }
    if (!document.getElementById('eps-consent-css')) {
      var st = document.createElement('style');
      st.id = 'eps-consent-css';
      st.appendChild(document.createTextNode(CSS));
      document.head.appendChild(st);
    }
    box = document.createElement('div');
    box.className = 'eps-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Choix sur les cookies');
    box.innerHTML =
      '<div class="eps-consent-in">' +
      '<p class="eps-consent-txt"><strong>Cookies et mesure d\u2019audience</strong>' +
      'Avec votre accord, ce site d\u00e9pose des cookies de mesure d\u2019audience (Google Analytics 4) ' +
      'et de publicit\u00e9 (Google AdSense). Sans accord, le site reste enti\u00e8rement accessible, ' +
      'sans cookie de mesure ni de publicit\u00e9. ' +
      '<a href="/confidentialite.html">En savoir plus</a></p>' +
      '<button type="button" class="eps-consent-btn eps-consent-no">Refuser</button>' +
      '<button type="button" class="eps-consent-btn eps-consent-ok">Accepter</button>' +
      '</div>';
    document.body.appendChild(box);
    var ok = box.querySelector('.eps-consent-ok');
    var no = box.querySelector('.eps-consent-no');
    ok.addEventListener('click', function () { choose('granted'); });
    no.addEventListener('click', function () { choose('denied'); });
    ok.focus();
  }

  function hideBanner() {
    if (box && box.parentNode) box.parentNode.removeChild(box);
    box = null;
  }

  /* Refus : on efface aussi les cookies Google déjà posés sur ce site. */
  function clearGoogleCookies() {
    var prefixes = ['_ga', '_gid', '_gat', '_gcl', '_gads'];
    var names = document.cookie.split(';').map(function (c) {
      return c.split('=')[0].trim();
    }).filter(function (n) {
      if (!n) return false;
      for (var i = 0; i < prefixes.length; i++) {
        if (n.indexOf(prefixes[i]) === 0) return true;
      }
      return false;
    });
    var host = location.hostname;
    var domains = ['', ';domain=' + host];
    var parts = host.split('.');
    if (parts.length > 1) domains.push(';domain=.' + parts.slice(-2).join('.'));
    names.forEach(function (n) {
      domains.forEach(function (d) {
        document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d;
      });
    });
  }

  function choose(choice) {
    save(choice);
    if (choice === 'granted') {
      grant();
    } else {
      disableGa();
      gtag('consent', 'update', DENIED);
      clearGoogleCookies();
      setTimeout(clearGoogleCookies, 900);
    }
    hideBanner();
  }

  /* --- état au chargement --- */

  var saved = read();
  if (saved && saved.choice === 'granted') {
    grant();
  } else if (saved && saved.choice === 'denied') {
    disableGa();
    gtag('consent', 'update', DENIED);
    clearGoogleCookies();
  } else if (!isEEA()) {
    grant(); /* hors EEE/RU/CH : mesure active, sans bannière */
  } else {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showBanner);
    } else {
      showBanner();
    }
  }

  if (window.location.hash === '#cookies') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showBanner);
    } else {
      showBanner();
    }
  }

  window.addEventListener('hashchange', function () {
    if (window.location.hash === '#cookies') showBanner();
  });

  window.epsConsent = {
    open: showBanner,
    close: hideBanner,
    choice: function () { var v = read(); return v ? v.choice : null; },
    reset: function () {
      try { window.localStorage.removeItem(KEY); } catch (e) {}
      showBanner();
    },
    isEEA: isEEA,
    timezone: timezone
  };
})();
