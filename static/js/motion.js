/**
 * motion.js
 * Reveals compartidos para páginas fuera de la de IA: fade + slide sutil al
 * cargar (data-reveal="load") o al hacer scroll en grupo (data-reveal-group
 * + data-reveal-child), con easing consistente. Si prefers-reduced-motion
 * está activo, o GSAP/ScrollTrigger no están disponibles, no hace nada —
 * el contenido ya es visible por su CSS normal (nunca queda en opacity:0).
 */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  var EASE = 'power2.out';
  var DURATION = 0.32;
  var Y_OFFSET = 16;
  var STAGGER = 0.06;

  function revealNow(el) {
    gsap.set(el, { opacity: 0, y: Y_OFFSET });
    gsap.to(el, { opacity: 1, y: 0, duration: DURATION, ease: EASE });
  }

  function revealGroupOnScroll(group, children) {
    gsap.set(children, { opacity: 0, y: Y_OFFSET });
    ScrollTrigger.create({
      trigger: group,
      start: 'top 85%',
      once: true,
      onEnter: function () {
        gsap.to(children, { opacity: 1, y: 0, duration: DURATION, ease: EASE, stagger: STAGGER });
      }
    });
  }

  function init() {
    document.querySelectorAll('[data-reveal="load"]').forEach(revealNow);

    document.querySelectorAll('[data-reveal-group]').forEach(function (group) {
      var children = group.querySelectorAll('[data-reveal-child]');
      if (children.length) revealGroupOnScroll(group, children);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
