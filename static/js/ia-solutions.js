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

  // keepCursor: si es true, el cursor se queda parpadeando al final en vez
  // de desaparecer (usado en el último párrafo de la secuencia de cada card).
  function streamIn(el, speed, onComplete, keepCursor) {
    var text = el.textContent;
    var words = text.split(' ');
    el.textContent = '';

    // El cursor se mantiene siempre como último hijo, y cada palabra se
    // inserta justo ANTES de él — así el cursor visualmente "avanza" junto
    // con el texto en vez de quedarse fijo al final desde el principio.
    var cursor = document.createElement('span');
    cursor.className = 'ia-stream-cursor';
    el.appendChild(cursor);

    var i = 0;
    function next() {
      if (i < words.length) {
        var span = document.createElement('span');
        span.className = 'ia-stream-word';
        span.textContent = words[i];
        el.insertBefore(span, cursor);
        if (i < words.length - 1) {
          el.insertBefore(document.createTextNode(' '), cursor);
        }
        i++;
        setTimeout(next, speed || 45);
      } else if (keepCursor) {
        if (onComplete) onComplete();
      } else {
        setTimeout(function () {
          cursor.remove();
          if (onComplete) onComplete();
        }, 300);
      }
    }
    next();
  }

  // Efecto "terminal": tipeo caracter por caracter con cursor parpadeante.
  // Usado en titulares cortos (hero, OmnivendIA) en vez del stream-in por
  // palabra, que es para bloques de texto más largos (detalle del acordeón).
  // keepCursor: si es true, el cursor se queda parpadeando al final en vez
  // de desaparecer cuando termina de escribir (usado en el hero).
  function typeIn(el, speed, keepCursor) {
    var text = el.textContent;
    el.textContent = '';

    var cursor = document.createElement('span');
    cursor.className = 'ia-stream-cursor';
    el.appendChild(cursor);

    var i = 0;
    function typeNext() {
      if (i < text.length) {
        el.insertBefore(document.createTextNode(text.charAt(i)), cursor);
        i++;
        setTimeout(typeNext, speed || 20);
      } else if (!keepCursor) {
        setTimeout(function () { cursor.remove(); }, 450);
      }
    }
    typeNext();
  }

  function initCard(card) {
    var inner = card.querySelector('.ia-card-detail-inner');
    var streamParagraphs = inner.querySelectorAll('[data-stream]');

    // Ocultos desde ya (antes de que el usuario abra la card por primera
    // vez) para que streamIn() los revele desde cero — si se ocultaran
    // recién al abrir, alcanzaría a verse el texto completo una fracción
    // de segundo antes de que el JS lo borre y empiece a reconstruirlo.
    streamParagraphs.forEach(function (p) { p.style.opacity = '0'; });

    card.addEventListener('toggle', function () {
      // Abrir o cerrar una card cambia el alto de toda la sección de
      // Servicios de IA, lo que corre la posición de OmnivendIA (y su pin)
      // más abajo o más arriba en el documento. Sin este refresh, el pin
      // seguía usando las posiciones calculadas al cargar la página, ya
      // desactualizadas, y el header de OmnivendIA terminaba encimándose
      // con lo que hubiera en esa posición vieja.
      ScrollTrigger.refresh();

      if (!card.open) return;

      document.querySelectorAll('.ia-card[open]').forEach(function (other) {
        if (other !== card) other.removeAttribute('open');
      });

      if (!card.dataset.streamed) {
        card.dataset.streamed = 'true';
        // Los párrafos se revelan en orden, uno después de otro terminar —
        // no los 3 a la vez — para que se lean como una secuencia. Solo el
        // último se queda con el cursor parpadeando al terminar.
        var paragraphs = Array.prototype.slice.call(streamParagraphs);
        (function streamNext(idx) {
          if (idx >= paragraphs.length) {
            // El refresh de arriba (al abrir) mide la sección apenas empieza
            // a revelarse el texto, cuando los párrafos aún están casi
            // vacíos — streamIn() los va llenando palabra por palabra durante
            // varios segundos más, y el alto real de la card sigue creciendo
            // en ese lapso. Sin este segundo refresh, ScrollTrigger se queda
            // con las posiciones de esa medición temprana, ya obsoletas una
            // vez el texto termina de aparecer — y eso es lo que producía el
            // salto al revertir el scroll tiempo después.
            ScrollTrigger.refresh();
            return;
          }
          var p = paragraphs[idx];
          p.style.opacity = '1';
          var isLast = idx === paragraphs.length - 1;
          streamIn(p, 75, function () { streamNext(idx + 1); }, isLast);
        })(0);
      }

      gsap.from(inner, { opacity: 0, y: -8, duration: 0.3, ease: 'expo.out' });
    });
  }

  function initHoverLift(selector) {
    document.querySelectorAll(selector).forEach(function (el) {
      var quickY = gsap.quickTo(el, 'y', { duration: 0.2, ease: 'power2.out' });
      el.addEventListener('mouseenter', function () { quickY(-4); });
      el.addEventListener('mouseleave', function () { quickY(0); });
    });
  }

  function initMagneticHover(selector) {
    // El jalón se normaliza contra el tamaño de CADA elemento (no una
    // distancia fija en px) para que se sienta igual de perceptible en una
    // tarjeta cerrada (compacta) que en una abierta (mucho más alta) — con
    // un multiplicador fijo, mover el cursor de centro a borde en una
    // tarjeta chica apenas generaba jalón, mientras que en una abierta era
    // muy notorio.
    var MAX_PULL = 9;

    document.querySelectorAll(selector).forEach(function (el) {
      var quickX = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3.out' });
      var quickY = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3.out' });

      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var relX = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
        var relY = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
        var pullX = gsap.utils.clamp(-MAX_PULL, MAX_PULL, relX * MAX_PULL);
        var pullY = gsap.utils.clamp(-MAX_PULL, MAX_PULL, relY * MAX_PULL);
        quickX(pullX);
        quickY(pullY);
      });

      el.addEventListener('mouseleave', function () {
        quickX(0);
        quickY(0);
      });
    });
  }

  function initHeroStreamIn() {
    var headline = document.querySelector('.ia-hero-content [data-type]');
    if (headline) typeIn(headline, 45, true);
  }

  function initHeroParallax() {
    var blobs = [
      { el: document.querySelector('.ia-hero .hero-blob-1'), yPercent: -25 },
      { el: document.querySelector('.ia-hero .hero-blob-2'), yPercent: 20 },
      { el: document.querySelector('.ia-hero .hero-blob-3'), yPercent: -15 },
      { el: document.querySelector('.ia-hero .hero-blob-ia-4'), yPercent: 30 }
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

  function initOmnivendiaHeaderReveal() {
    var header = document.querySelector('.omnivendia-header');
    if (!header) return;

    var title = header.querySelector('[data-type]');
    var badge = header.querySelector('.omnivendia-badge');
    var pitch = header.querySelector('.omnivendia-pitch');

    gsap.set([badge, pitch].filter(Boolean), { opacity: 0, y: 16 });

    ScrollTrigger.create({
      trigger: header,
      start: 'top 55%',
      once: true,
      onEnter: function () {
        if (badge) gsap.to(badge, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' });
        if (title) typeIn(title, 60, true);
        if (pitch) gsap.to(pitch, { opacity: 1, y: 0, duration: 0.35, delay: 0.12, ease: 'power2.out' });
      }
    });
  }

  function initOmnivendiaPin() {
    // Se fija SOLO el wrapper de header+features, no la sección completa —
    // #omnivendia también contiene .omnivendia-plans/.omnivendia-closing,
    // que son más altos que un viewport en total; fijar la sección entera
    // los dejaba "escondidos" dentro del cuadro congelado y producían un
    // salto/brinco visual al soltarse el pin y tener que "alcanzarlos".
    var pinWrap = document.querySelector('.omnivendia-pin-wrap');
    var features = document.querySelectorAll('.omnivendia-feature');
    var glow = document.querySelector('.omnivendia-glow');
    if (!pinWrap || !features.length) return;

    // El offset para despejar el navbar NO va en el "start" del ScrollTrigger
    // (offsets tipo 'top top+=N' hacían que, al soltarse el pin, el wrapper
    // "saltara" a una posición distinta a la que tenía fijo — el padding-top
    // de 100px de #omnivendia se ignora por completo mientras el wrap está
    // en position:fixed, pero se vuelve a aplicar de golpe al volver a
    // static, y ESA diferencia era el salto). En vez de eso, el padding va
    // directo en el wrap: al ser parte de su propia caja, se respeta igual
    // fijo o no, así que no hay nada que "reconciliar" al soltar el pin.
    var navbar = document.querySelector('.custom-navbar');
    var navbarHeight = navbar ? navbar.offsetHeight : 0;
    pinWrap.style.paddingTop = navbarHeight + 'px';

    // Solo opacity + scale, SIN desplazamiento en y: un offset vertical en
    // la fila de abajo se acerca temporalmente a la fila de arriba mientras
    // anima (el "gap" efectivo se reduce por esos px), lo que se veía como
    // que las tarjetas de abajo "chocaban" contra las de arriba a mitad de
    // la animación. Sin "y", el espacio del grid nunca se comprime.
    gsap.set(features, { opacity: 0, scale: 0.9 });

    // "back"/"elastic" easings no son monótonos (el valor sobrepasa la meta
    // y luego regresa) — ligados a scrub eso se siente como un salto o un
    // "rebote" al llegar al final del scroll. power2.out sube derecho, sin
    // rebote, y sigue sintiéndose ágil.
    gsap.timeline({
      scrollTrigger: {
        trigger: pinWrap,
        start: 'top top',
        end: '+=100%',
        scrub: 0.4,
        pin: true
      }
    })
      .to(features, { opacity: 1, scale: 1, stagger: 0.08, ease: 'power2.out' })
      .to(glow, { yPercent: -15, ease: 'none' }, '<');

    // Recalcula tan pronto como sea posible: si las fuentes @font-face
    // cargan después de la primera medición, el alto real del pin-wrap
    // cambia y el pin queda mal calculado — lo que puede sentirse como un
    // salto si el usuario ya está a la mitad del scroll cuando se corrige.
    // document.fonts.ready normalmente resuelve mucho antes que "load"
    // (que espera también scripts/iconos externos), así que reduce esa
    // ventana de riesgo. Se deja "load" como respaldo por si el navegador
    // no soporta document.fonts.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
    window.addEventListener('load', function () {
      ScrollTrigger.refresh();
    });
  }

  function initAmbientBackground() {
    var ambient = document.querySelector('.ia-page-ambient');
    if (!ambient) return;

    gsap.to(ambient, {
      rotation: 12,
      scale: 1.12,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6
      }
    });
  }

  function init() {
    initAmbientBackground();
    initHeroStreamIn();
    initHeroParallax();
    document.querySelectorAll('.ia-card').forEach(initCard);
    initMagneticHover('.ia-card');
    initHoverLift('.omnivendia-plan');
    initHoverLift('.omnivendia-feature');
    initOmnivendiaHeaderReveal();
    initOmnivendiaPin();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
