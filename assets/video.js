/* EPS Facile - lecteur video a la demande.
   La miniature s'affiche d'abord ; le lecteur YouTube (sans cookie) n'est cree
   qu'au clic. Rien ne part vers YouTube avant que le visiteur le demande. */
(function () {
  'use strict';
  var boxes = document.querySelectorAll('.yt[data-yt]');
  Array.prototype.forEach.call(boxes, function (box) {
    var btn = box.querySelector('.yt-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      frame.className = 'yt-frame';
      frame.src = 'https://www.youtube-nocookie.com/embed/' + box.getAttribute('data-yt') + '?autoplay=1&rel=0';
      frame.title = box.getAttribute('data-yt-title') || 'Video YouTube';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.setAttribute('allowfullscreen', '');
      frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      box.replaceChild(frame, btn);
    });
  });
})();
