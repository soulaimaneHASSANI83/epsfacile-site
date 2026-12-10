/* EPS Facile — v5. Trois effets, pas plus. Sans dépendance.
   1. en-tête qui prend une ombre quand la page descend ;
   2. apparition douce des blocs au défilement (désactivée si mouvement réduit) ;
   3. bouton d'impression de la fiche. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1 — en-tête */
  var head = document.querySelector('.site-head');
  if (head) {
    var onScroll = function () {
      head.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* 2 — apparition douce */
  if (!reduce && 'IntersectionObserver' in window) {
    var groups = document.querySelectorAll(
      '.hero-txt > *, .band > .shell > *, .page-head .shell > *, .fiche-grid > *'
    );
    var targets = [];
    Array.prototype.forEach.call(groups, function (el) {
      if (el.hasAttribute('data-norv')) return;
      el.setAttribute('data-rv', '');
      targets.push(el);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('rv-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

    Array.prototype.forEach.call(targets, function (el, i) {
      var sibs = el.parentNode ? Array.prototype.filter.call(el.parentNode.children, function (c) {
        return c.hasAttribute && c.hasAttribute('data-rv');
      }) : [];
      var idx = sibs.indexOf(el);
      if (idx > 0 && idx < 5) el.style.setProperty('--i', String(idx));
      io.observe(el);
    });
  }

  /* 3 — impression */
  Array.prototype.forEach.call(document.querySelectorAll('[data-print]'), function (b) {
    b.addEventListener('click', function () { window.print(); });
  });
})();
