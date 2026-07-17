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
    // Si el grupo ya está dentro del viewport al cargar la página (pasa en
    // pantallas altas, ej. 1920x1080, con secciones que quedan cerca del
    // top), 'top 85%' se cumple de inmediato — el reveal se dispara en el
    // mismo frame de carga, antes de que el usuario haga scroll siquiera
    // una vez. Eso se percibía como "no hay animación on scroll": el texto
    // ya estaba en su estado final la primera vez que se veía. En ese caso
    // se revela igual que el hero (data-reveal="load"): con el mismo fade +
    // slide, pero disparado al cargar en vez de fingir un reveal "on
    // scroll" que nunca llega a percibirse como tal.
    var rect = group.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.85) {
      gsap.set(children, { opacity: 0, y: Y_OFFSET });
      gsap.to(children, { opacity: 1, y: 0, duration: DURATION, ease: EASE, stagger: STAGGER });
      return;
    }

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
