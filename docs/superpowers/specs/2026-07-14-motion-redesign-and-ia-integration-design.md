# Rediseño de movimiento (sitio) + integración de IA en Nuestros Servicios — Design Spec

**Fecha:** 2026-07-14
**Skills usadas para la dirección de diseño:** `frontend-design`, `ui-ux-pro-max` (dominios `gsap` y `--design-system` consultados para timings/easing concretos y dirección estética).

## Contexto

El sitio hoy anima con dos mecanismos separados:
- `qq-functions.js` (`animationsScroll.activate`) aplica clases de Animate.css cuando una sección entra al viewport (`IntersectionObserver`). Usado en 3 sitios: `includes/home/about-us.html`, y dos veces en `aboutUs.html` (`#ourFoundation`, `#connectWithUs`). `aboutUs.html` y `ContactUs.html` también tienen clases `animate__animated` estáticas aplicadas al cargar (sin scroll-trigger).
- La página `/inteligencia-artificial/` (recién construida) ya usa GSAP + `prefers-reduced-motion` de forma aislada (`static/js/ia-solutions.js`).
- Los botones de servicio (`.liquid`/`.liquid-2`, en `main.css:1223-1266`) usan un efecto de "relleno líquido" con `cubic-bezier` puro en CSS — ya usa `transform`/`background-position`, no anima layout.

El usuario pidió: (1) un pase de movimiento más elegante y "tipo Apple" en el resto del sitio, pero restringido a transiciones suaves + micro-interacciones (sin parallax/pinning fuera de la página de IA); (2) libertad creativa total en la página de IA, con paleta de marca respetada salvo el acento ya aprobado `--ia-signal`; (3) un nuevo tab de IA en `/services`, visualmente resaltado.

Se excluye explícitamente de este trabajo el efecto gooey/Three.js de las tarjetas de "challenges" (`gooey_challenges.js`) — queda igual.

---

## Fase 1 — Sistema de movimiento restringido (páginas existentes)

**Alcance:** `includes/home/about-us.html`, `aboutUs.html`, `ContactUs.html` (los 3 puntos reales que usan Animate.css hoy — no hay más).

**Arquitectura:** Nuevo módulo `static/js/motion.js` (vanilla JS + GSAP, sin bundler, mismo patrón que `ia-solutions.js`): expone una función `revealOnScroll(selector, { y, stagger })` que usa `ScrollTrigger` con `opacity: 0, y: 12-24px, duration: 0.35-0.5s, ease: 'power1.out'` (offsets pequeños — se lee como fade, no como slide, según la guía de motion consultada). Reemplaza las 3 llamadas a `animationsScroll.activate(...)` y las clases `animate__animated` estáticas por atributos `data-reveal` en el HTML, inicializados por `motion.js` en `DOMContentLoaded`. Respeta `prefers-reduced-motion` (no-op total, contenido visible de inmediato — igual que ya hace `ia-solutions.js`).

`qq-functions.js` y sus usos de Animate.css quedan intactos donde no se tocan (por si algo más los referencia) — `motion.js` es aditivo, no un reemplazo de esa clase.

**Botones (`.liquid`/`.liquid-2`):** El mecanismo de relleno actual (CSS puro, `transform: scaleX`) ya es performante — no se reescribe. Se ajusta solo el timing/easing a `cubic-bezier(0.16, 1, 0.3, 1)` (curva "expo-out", más suave que la actual `cubic-bezier(0.4,0,0.2,1)`) y se agrega un lift sutil (`translateY(-2px)`, 200ms) al hover, unificando el mismo token de easing en toda la Fase 1.

---

## Fase 2 — Página de IA como showcase (libertad creativa)

**Alcance:** `core/Templates/includes/IA/hero.html`, `services-ia.html`, `omnivendia.html`, `static/js/ia-solutions.js`, `static/css/ia-solutions.css`.

- **Hero:** los 3 blobs existentes ganan parallax sutil por scroll (`yPercent` distinto por blob, `scrub: true`). El `<h1>` se revela palabra por palabra al cargar (reutiliza el concepto de "stream-in" ya construido para el acordeón, aplicado aquí como primera impresión de la página).
- **Servicios de IA:** se mantiene el comportamiento single-open existente; se agrega hover magnético sutil (`gsap.quickTo`, fuerza limitada, según guía: max 1-2 elementos focales por pantalla — aquí son 4 tarjetas de una sección, tratadas como un solo grupo focal) y se cambia la curva del `gsap.from` de apertura a `expo.out` para que se sienta más física.
- **Momento estrella (único pin de la página):** la sección `#omnivendia` se fija en pantalla (`ScrollTrigger` con `pin: true`, `scrub: 1`, altura `+=150%` aprox.) mientras las 6 `.omnivendia-feature` se revelan en stagger sincronizado al scroll, y el fondo ambiental (glow, usando `--qq-purple`/`--qq-teal` con blur) se desplaza detrás a menor velocidad. `ScrollTrigger.refresh()` tras cargar para recalcular alturas.
- **Color:** ningún acento nuevo — `--ia-signal` sigue siendo el único fuera de paleta. El efecto "glass/glow" usa los tokens de marca existentes con opacidad.
- **Reduced motion:** igual que hoy — el bloque completo de mejora (`ia-solutions.js`) ya hace no-op bajo `prefers-reduced-motion`; el pin/parallax nuevo se agrega dentro de ese mismo guard, así que con reduced-motion activo la página se ve estática pero 100% funcional (el `<details>` nativo del acordeón no depende de JS).

---

## Fase 3 — Nuevo tab "Inteligencia Artificial" en /services

**Alcance:** `core/Templates/includes/OurServices/content.html`, `static/css/content-services.css` (o `main.css` si no existe selector adecuado ahí).

Se agrega un 7° `<li class="nav-item">` al final de `#serviceTabs`, con un nuevo `<div class="tab-pane ... services-temp" id="ia">` siguiendo el patrón exacto de los 6 existentes: 5 sub-preguntas (¿Qué hacemos? / ¿Cómo lo hacemos? / Beneficios / Por qué importante / Qué nos diferencia) en versión desktop (`.tab-content-questions`) y carrusel mobile (`.questions-carousel-wrapper` con `id="questions-carousel-ia"`) — el JS de `carrousel-services.js` es genérico por `id`, no requiere cambios. El contenido se redacta condensando lo que ya existe en `ia_services` (vista `ia_solutions`) + OmnivendIA en un solo panel de servicio. Al final del panel, un botón/enlace a `{% url 'ia_solutions' %}` ("Ver todo sobre IA →").

**Resaltado visual:** el `<a class="nav-link">` de este tab recibe una clase nueva (p. ej. `.ia-tab-highlight`) con el mismo lenguaje visual ya validado en el navbar (`.ia-nav-highlight`: degradado `--qq-purple`→`--qq-teal`, texto `--qq-neutral`), para que se distinga de los otros 6 tabs de texto plano, tanto en estado inactivo como activo.

---

## Verificación

Sin bundler ni test runner de frontend — igual que el plan de la página de IA: (a) greps de sanidad mecánica (selectores nuevos existen, tokens de color no se filtran fuera de lo aprobado), (b) verificación manual en navegador vía `python manage.py runserver` en desktop + mobile viewport, con y sin `prefers-reduced-motion`. No hay lógica de backend nueva (Fase 3 no toca `views.py`, el tab es contenido estático), así que no se agregan tests de Django nuevos salvo que la implementación lo amerite.
