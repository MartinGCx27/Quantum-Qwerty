/**
 * ia-solutions.js
 * Mejora progresiva de los acordeones <details> de Servicios de IA:
 * un solo abierto a la vez, fade de entrada, y efecto stream-in del texto.
 * Si prefers-reduced-motion está activo, no se aplica ninguna mejora —
 * el <details> nativo ya funciona sin JS (ver services-ia.html).
 */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  function streamIn(el) {
    var text = el.textContent;
    var words = text.split(' ');
    el.textContent = '';

    words.forEach(function (word, i) {
      var span = document.createElement('span');
      span.className = 'ia-stream-word';
      span.textContent = word + (i < words.length - 1 ? ' ' : '');
      span.style.animationDelay = (i * 25) + 'ms';
      el.appendChild(span);
    });

    var cursor = document.createElement('span');
    cursor.className = 'ia-stream-cursor';
    el.appendChild(cursor);

    setTimeout(function () {
      cursor.remove();
    }, words.length * 25 + 300);
  }

  function initCard(card) {
    var inner = card.querySelector('.ia-card-detail-inner');

    card.addEventListener('toggle', function () {
      if (!card.open) return;

      document.querySelectorAll('.ia-card[open]').forEach(function (other) {
        if (other !== card) other.removeAttribute('open');
      });

      if (!card.dataset.streamed) {
        card.dataset.streamed = 'true';
        inner.querySelectorAll('[data-stream]').forEach(streamIn);
      }

      gsap.from(inner, { opacity: 0, y: -8, duration: 0.4, ease: 'expo.out' });
    });
  }

  function initHoverLift(selector) {
    document.querySelectorAll(selector).forEach(function (el) {
      var quickY = gsap.quickTo(el, 'y', { duration: 0.25, ease: 'power2.out' });
      el.addEventListener('mouseenter', function () { quickY(-4); });
      el.addEventListener('mouseleave', function () { quickY(0); });
    });
  }

  function initMagneticHover(selector) {
    document.querySelectorAll(selector).forEach(function (el) {
      var quickX = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
      var quickY = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });

      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var relX = e.clientX - rect.left - rect.width / 2;
        var relY = e.clientY - rect.top - rect.height / 2;
        quickX(relX * 0.06);
        quickY(relY * 0.06);
      });

      el.addEventListener('mouseleave', function () {
        quickX(0);
        quickY(0);
      });
    });
  }

  function initHeroStreamIn() {
    var headline = document.querySelector('.ia-hero-content [data-stream]');
    if (headline) streamIn(headline);
  }

  function initHeroParallax() {
    var blobs = [
      { el: document.querySelector('.ia-hero .hero-blob-1'), yPercent: -25 },
      { el: document.querySelector('.ia-hero .hero-blob-2'), yPercent: 20 },
      { el: document.querySelector('.ia-hero .hero-blob-3'), yPercent: -15 }
    ];

    blobs.forEach(function (blob) {
      if (!blob.el) return;
      gsap.to(blob.el, {
        yPercent: blob.yPercent,
        ease: 'none',
        scrollTrigger: {
          trigger: '.ia-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    });
  }

  function initOmnivendiaPin() {
    var section = document.querySelector('#omnivendia');
    var features = document.querySelectorAll('.omnivendia-feature');
    var glow = document.querySelector('.omnivendia-glow');
    if (!section || !features.length) return;

    gsap.set(features, { opacity: 0, y: 24 });

    gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=150%',
        scrub: 1,
        pin: true
      }
    })
      .to(features, { opacity: 1, y: 0, stagger: 0.15, ease: 'power1.out' })
      .to(glow, { yPercent: -15, ease: 'none' }, '<');

    window.addEventListener('load', function () {
      ScrollTrigger.refresh();
    });
  }

  function init() {
    initHeroStreamIn();
    initHeroParallax();
    document.querySelectorAll('.ia-card').forEach(initCard);
    initMagneticHover('.ia-card');
    initHoverLift('.omnivendia-plan');
    initOmnivendiaPin();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
