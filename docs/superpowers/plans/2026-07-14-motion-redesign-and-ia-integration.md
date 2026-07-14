# Rediseño de movimiento + integración de IA en Nuestros Servicios Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the site's Animate.css/IntersectionObserver reveals with a shared GSAP motion module on existing pages, turn `/inteligencia-artificial/` into a full creative-freedom showcase (parallax hero, magnetic hover, one signature scroll-pin on OmnivendIA), and add a visually-distinct "Inteligencia Artificial" tab to `/services`.

**Architecture:** A new `static/js/motion.js` module (vanilla JS + GSAP + ScrollTrigger, no bundler) drives `data-reveal`/`data-reveal-group` attributes on the 3 real usage sites of the old mechanism. The IA page's existing `ia-solutions.js` (already GSAP-based, already reduced-motion-gated) is extended in place with parallax, magnetic hover, and one `ScrollTrigger.pin` sequence. `/services`' `content.html` gains a 7th tab following its existing pattern exactly, with a new highlight class using the already-approved `--ia-signal` accent.

**Tech Stack:** Django templates (no bundler), vanilla CSS/JS, GSAP 3.12.5 + ScrollTrigger plugin (CDN), Bootstrap 5.3.6 tabs.

## Global Constraints

- No build step / bundler — all JS stays hand-written vanilla, loaded via `<script>` tags.
- GSAP 3.12.5 is already on CDN (`https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js`); the ScrollTrigger plugin CDN URL is `https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js` and must be loaded (and `gsap.registerPlugin(ScrollTrigger)` called) on every page that uses scroll-driven motion.
- All new/changed motion must respect `prefers-reduced-motion: reduce` — full no-op (content stays visible via its normal CSS, never stuck at `opacity:0`).
- No new off-palette colors anywhere in Phase 1 or Phase 3. Phase 2 (IA page) may keep using the one already-approved exception, `--ia-signal` (`#F72585`) / `--ia-signal-rgb` — no further new colors.
- This project has no frontend test runner. Verification for CSS/JS/template tasks is (a) grep checks for mechanical sanity, (b) manual browser verification via `python manage.py runserver`, per this repo's established convention (see `docs/superpowers/plans/2026-07-11-ia-solutions-page.md`). No task in this plan changes `core/views.py`, so no new Django tests are added unless a step surfaces a real need.
- Don't touch the Three.js/GSAP gooey hover effect on the "challenges" cards (`static/js/gooey_challenges.js`) — explicitly out of scope.

---

### Task 1: Shared motion module for existing pages

**Files:**
- Create: `static/js/motion.js`

**Interfaces:**
- Produces: reads `data-reveal="load"` (reveal immediately, no scroll gate) and `data-reveal-group` container + `data-reveal-child` (reveal as a scroll-triggered staggered group) attributes — consumed by Tasks 2, 3, 4.

- [ ] **Step 1: Create the module**

Create `static/js/motion.js`:

```javascript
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

  var EASE = 'power1.out';
  var DURATION = 0.45;
  var Y_OFFSET = 16;
  var STAGGER = 0.08;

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
```

- [ ] **Step 2: Grep sanity check**

Run:
```bash
grep -c "prefers-reduced-motion" static/js/motion.js
grep -c "data-reveal" static/js/motion.js
```
Expected: both `1` or more.

- [ ] **Step 3: Commit**

```bash
git add static/js/motion.js
git commit -m "feat: add shared GSAP reveal module for existing-page motion polish"
```

---

### Task 2: Wire motion.js into the home page and convert the "Sobre nosotros" section

**Files:**
- Modify: `core/Templates/index.html`
- Modify: `core/Templates/includes/home/about-us.html`

**Interfaces:**
- Consumes: `data-reveal-group` / `data-reveal-child` (Task 1).

- [ ] **Step 1: Confirm the script insertion point**

Run: `grep -n "gsap.min.js" core/Templates/index.html`
Expected: one match (the existing GSAP core CDN script, used today by `gooey_challenges.js`).

- [ ] **Step 2: Add ScrollTrigger + motion.js after the existing GSAP script**

Current (`core/Templates/index.html`, around line 218):

```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="{% static 'js/gooey_challenges.js' %}"></script>
```

Replace with:

```html
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="{% static 'js/motion.js' %}"></script>
  <script src="{% static 'js/gooey_challenges.js' %}"></script>
```

- [ ] **Step 3: Convert the "Sobre nosotros" home include**

Current (`core/Templates/includes/home/about-us.html`), full file:

```html
{% load static %}

<section id="about-us" class="py-5 section">
    <div class="container">
        <h1 class="text-white mb-4">Sobre nosotros</h1>
        <div class="row align-items-center">
            
            <div class="col-md-6 col-12 mb-4 mb-md-0 card-about">
                <p class="card-text text-white">
                    En Quantum Qwerty, nos especializamos en soluciones web. 
                    Sin embargo, no solo desarrollamos software a medida: conectamos tu negocio con el mundo digital.
                    Creamos soluciones integrales que combinan tecnología, estrategia y creatividad. 
                    Desde la creación de contenido y posicionamiento web, hasta el diseño visual y 
                    la gestión inteligente de datos, te ayudamos a destacar, crecer y evolucionar en el entorno digital.
                </p>
                <div class="text-center text-md-start about-us">
                    <a href="{% url 'about' %}" class="button-know-us button-challenges">
                        <span> Conocenos </span>
                        <div class="span-wrapper">
                            <span class="s1"></span>
                            <span class="s2"></span>
                            <span class="s3"></span>
                        </div>
                    </a>
                </div>
            </div>
            
            <div class="col-md-6 col-12 text-center" style="position: relative;">
                <svg class="img-about" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid meet">
                    <defs>
                        <filter id="turbulent-dissolve" x="0%" y="0%">
                            <feTurbulence type="fractalNoise" baseFrequency=".012"/>
                            <feColorMatrix type="luminanceToAlpha"/>
                            <feComponentTransfer>
                                <feFuncA type="linear" slope="0">
                                    <animate attributeName="slope" values="0;0;0;0;0;0.5;1;1.5;2;2;2;2;2;2;1.5;1;0.5;0" dur="8s" repeatCount="indefinite"/>
                                </feFuncA>
                            </feComponentTransfer>
                            <feComponentTransfer>
                                <feFuncA type="discrete" tableValues="0 1"/>
                            </feComponentTransfer>
                            <feGaussianBlur stdDeviation="1"/>
                            <feComposite operator="in" in="SourceGraphic" result="overlay"/>
                            <feImage width="600px" height="400px" xlink:href="{% static 'img/about_us1.png' %}" result="underlay"/>
                            <feComposite operator="over" in="overlay" in2="underlay"/>
                        </filter>
                    </defs> 
                    <image filter="url(#turbulent-dissolve)" xlink:href="{% static 'img/about_us2.png' %}"/>
                </svg>
                
                <!-- Mensaje temporal -->
                {% comment %} <div class="auto-hide-message mt-3" id="autoMessage">
                    <span>Hola!!! soy QQ te apoyaré con tus dudas</span>
                    <button onclick="closeMessage()">✖</button>
                </div> {% endcomment %}
            </div>
        </div>
    </div>
</section>

<!-- Script para el mensaje temporal -->
{% comment %} <script>
    window.addEventListener('DOMContentLoaded', () => {
        const msg = document.getElementById('autoMessage');
        msg.style.display = 'block';
        setTimeout(() => {
            msg.style.display = 'none';
        }, 4000);
    });
    
    function closeMessage() {
        document.getElementById('autoMessage').style.display = 'none';
    }
</script> {% endcomment %}

<!-- Script para animaciones al hacer scroll -->

<script type="module">
  import { animationsScroll } from "{% static 'js/qq-functions.js' %}";

  animationsScroll.activate('#about-us', 
     {
      'h1': 'fadeInDown',
      '.card-text': 'fadeInLeft',
      '.about-us': 'fadeInUp',
      '.img-about': 'fadeInRight'
    },
    0.1
  );
</script>
```

Replace with (adds `data-reveal-group` on the section and `data-reveal-child` on the 4 elements the old `activate()` call targeted; removes the trailing `<script type="module">` block entirely):

```html
{% load static %}

<section id="about-us" class="py-5 section" data-reveal-group>
    <div class="container">
        <h1 class="text-white mb-4" data-reveal-child>Sobre nosotros</h1>
        <div class="row align-items-center">
            
            <div class="col-md-6 col-12 mb-4 mb-md-0 card-about">
                <p class="card-text text-white" data-reveal-child>
                    En Quantum Qwerty, nos especializamos en soluciones web. 
                    Sin embargo, no solo desarrollamos software a medida: conectamos tu negocio con el mundo digital.
                    Creamos soluciones integrales que combinan tecnología, estrategia y creatividad. 
                    Desde la creación de contenido y posicionamiento web, hasta el diseño visual y 
                    la gestión inteligente de datos, te ayudamos a destacar, crecer y evolucionar en el entorno digital.
                </p>
                <div class="text-center text-md-start about-us" data-reveal-child>
                    <a href="{% url 'about' %}" class="button-know-us button-challenges">
                        <span> Conocenos </span>
                        <div class="span-wrapper">
                            <span class="s1"></span>
                            <span class="s2"></span>
                            <span class="s3"></span>
                        </div>
                    </a>
                </div>
            </div>
            
            <div class="col-md-6 col-12 text-center" style="position: relative;">
                <svg class="img-about" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid meet" data-reveal-child>
                    <defs>
                        <filter id="turbulent-dissolve" x="0%" y="0%">
                            <feTurbulence type="fractalNoise" baseFrequency=".012"/>
                            <feColorMatrix type="luminanceToAlpha"/>
                            <feComponentTransfer>
                                <feFuncA type="linear" slope="0">
                                    <animate attributeName="slope" values="0;0;0;0;0;0.5;1;1.5;2;2;2;2;2;2;1.5;1;0.5;0" dur="8s" repeatCount="indefinite"/>
                                </feFuncA>
                            </feComponentTransfer>
                            <feComponentTransfer>
                                <feFuncA type="discrete" tableValues="0 1"/>
                            </feComponentTransfer>
                            <feGaussianBlur stdDeviation="1"/>
                            <feComposite operator="in" in="SourceGraphic" result="overlay"/>
                            <feImage width="600px" height="400px" xlink:href="{% static 'img/about_us1.png' %}" result="underlay"/>
                            <feComposite operator="over" in="overlay" in2="underlay"/>
                        </filter>
                    </defs> 
                    <image filter="url(#turbulent-dissolve)" xlink:href="{% static 'img/about_us2.png' %}"/>
                </svg>
                
                <!-- Mensaje temporal -->
                {% comment %} <div class="auto-hide-message mt-3" id="autoMessage">
                    <span>Hola!!! soy QQ te apoyaré con tus dudas</span>
                    <button onclick="closeMessage()">✖</button>
                </div> {% endcomment %}
            </div>
        </div>
    </div>
</section>

<!-- Script para el mensaje temporal -->
{% comment %} <script>
    window.addEventListener('DOMContentLoaded', () => {
        const msg = document.getElementById('autoMessage');
        msg.style.display = 'block';
        setTimeout(() => {
            msg.style.display = 'none';
        }, 4000);
    });
    
    function closeMessage() {
        document.getElementById('autoMessage').style.display = 'none';
    }
</script> {% endcomment %}
```

Note: `data-reveal-child` on an `<svg>` element works fine with `gsap.set`/`gsap.to` (GSAP animates `opacity`/`transform` on SVG root elements the same as on HTML elements).

- [ ] **Step 4: Grep verify**

Run:
```bash
grep -n "data-reveal-group" core/Templates/includes/home/about-us.html
grep -n "animationsScroll" core/Templates/includes/home/about-us.html
grep -n "motion.js" core/Templates/index.html
```
Expected: first command 1 match, second command 0 matches, third command 1 match.

- [ ] **Step 5: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/`, scroll to "Sobre nosotros".
Expected: the heading, paragraph, "Conócenos" button, and dissolving image fade + slide in together with a soft, staggered motion (no more Animate.css snap-in). Open DevTools → Rendering → emulate `prefers-reduced-motion: reduce`, reload: all 4 elements are visible immediately with no animation.

- [ ] **Step 6: Commit**

```bash
git add core/Templates/index.html core/Templates/includes/home/about-us.html
git commit -m "feat: replace home Sobre nosotros scroll animation with shared motion module"
```

---

### Task 3: Convert the "Sobre Nosotros" page (aboutUs.html)

**Files:**
- Modify: `core/Templates/aboutUs.html`

**Interfaces:**
- Consumes: `data-reveal="load"`, `data-reveal-group` / `data-reveal-child` (Task 1).

- [ ] **Step 1: Replace the hero section's static Animate.css class**

Current (`core/Templates/aboutUs.html:14`):

```html
<section id="aboutHeader" class="aboutHeader animate__animated animate__fadeIn">
```

Replace with:

```html
<section id="aboutHeader" class="aboutHeader" data-reveal="load">
```

- [ ] **Step 2: Convert #ourFoundation to a scroll-triggered group**

Current (`core/Templates/aboutUs.html:22-109`), the relevant opening/children tags:

```html
<section id="ourFoundation" class="ourFoundation parent">
    
    <div class="philosophy animate__animated animate__fadeInUp">
```
```html
        <div class="card mision animate__animated animate__slideInLeft">
```
```html
        <div class="card vision animate__animated animate__slideInRight">
```
```html
    <div class="values">
        <div class="valuesHead">
```
```html
        <div class="values-grid ">
```

Replace each with (in order of appearance):

```html
<section id="ourFoundation" class="ourFoundation parent" data-reveal-group>
    
    <div class="philosophy" data-reveal-child>
```
```html
        <div class="card mision" data-reveal-child>
```
```html
        <div class="card vision" data-reveal-child>
```
```html
    <div class="values">
        <div class="valuesHead" data-reveal-child>
```
```html
        <div class="values-grid " data-reveal-child>
```

- [ ] **Step 3: Convert #connectWithUs to a scroll-triggered group**

Current (`core/Templates/aboutUs.html:162-163`):

```html
<section id="connectWithUs" class="connectWithUs">
    <div class="connectHead">
```

Replace with:

```html
<section id="connectWithUs" class="connectWithUs" data-reveal-group>
    <div class="connectHead" data-reveal-child>
```

- [ ] **Step 4: Remove the two old `animationsScroll.activate()` script blocks**

Current (`core/Templates/aboutUs.html:177-198`):

```html
<script type="module">
    import { animationsScroll } from "{% static 'js/qq-functions.js' %}";
    
    animationsScroll.activate('#ourFoundation', 
    {
        '.valuesHead': 'slideInDown',
        '.values-grid': 'pulse',
    },
    0.4
    );
</script>

<script type="module">
    import { animationsScroll } from "{% static 'js/qq-functions.js' %}";
    
    animationsScroll.activate('#connectWithUs', 
    {
        '.connectHead': 'heartBeat',
    },
    0.4
    );
</script>
```

Delete both blocks entirely (replace with nothing — the line right before is `</section>` closing `#connectWithUs`, and the line right after is `{% endblock %}`).

- [ ] **Step 5: Add a `js` block that loads GSAP + ScrollTrigger + motion.js**

`aboutUs.html` doesn't currently override `{% block js %}` (it only overrides `js-update-icons`). Add a new block right before the existing `{% block js-update-icons %}` override, at the end of the file.

Current (`core/Templates/aboutUs.html:200-207`, end of file):

```html
{% endblock %}

{% block footer %}
{{ block.super }}
{% endblock %}
{% block js-update-icons %}
<script  type="module" src="{% static 'js/update-icons-scroll-about.js' %}"></script>
{% endblock %}
```

Replace with:

```html
{% endblock %}

{% block footer %}
{{ block.super }}
{% endblock %}

{% block js %}
{{ block.super }}
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="{% static 'js/motion.js' %}"></script>
{% endblock %}

{% block js-update-icons %}
<script  type="module" src="{% static 'js/update-icons-scroll-about.js' %}"></script>
{% endblock %}
```

- [ ] **Step 6: Grep verify**

Run:
```bash
grep -n "animate__" core/Templates/aboutUs.html
grep -n "animationsScroll" core/Templates/aboutUs.html
grep -n "data-reveal" core/Templates/aboutUs.html
```
Expected: first two commands 0 matches, third command 6 matches (1 `data-reveal="load"` + 2 `data-reveal-group` + 5 `data-reveal-child`... wait count is 1 + 2 + 5 = 8, so 8 matches).

- [ ] **Step 7: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/aboutUs/`.
Expected: the hero fades in immediately on load; scrolling down, the philosophy text, mission card, vision card, values header, and values grid fade + slide in together as one staggered group when `#ourFoundation` comes into view; further down, the "¿Listo para comenzar?" block fades in similarly. With `prefers-reduced-motion: reduce` emulated, everything is visible immediately, no animation.

- [ ] **Step 8: Commit**

```bash
git add core/Templates/aboutUs.html
git commit -m "feat: replace Sobre Nosotros page animations with shared motion module"
```

---

### Task 4: Convert the Contact page (ContactUs.html)

**Files:**
- Modify: `core/Templates/ContactUs.html`

**Interfaces:**
- Consumes: `data-reveal="load"` (Task 1).

- [ ] **Step 1: Replace the two static Animate.css classes**

Current (`core/Templates/ContactUs.html:31`):

```html
    <div class="info_contact animate__animated animate__fadeInLeft">
```

Replace with:

```html
    <div class="info_contact" data-reveal="load">
```

Current (`core/Templates/ContactUs.html:69`):

```html
    <div class="form_contact animate__animated animate__fadeIn">
```

Replace with:

```html
    <div class="form_contact" data-reveal="load">
```

- [ ] **Step 2: Load GSAP + ScrollTrigger + motion.js in the existing js block**

Current (`core/Templates/ContactUs.html:142-146`):

```html
{% block js %}
{{ block.super }}
<script src="{% static 'js/Contact-Number.js' %}"></script>

<script src="{% static 'js/form.js' %}"></script>
```

Replace with:

```html
{% block js %}
{{ block.super }}
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="{% static 'js/motion.js' %}"></script>
<script src="{% static 'js/Contact-Number.js' %}"></script>

<script src="{% static 'js/form.js' %}"></script>
```

- [ ] **Step 3: Grep verify**

Run:
```bash
grep -n "animate__" core/Templates/ContactUs.html
grep -c "data-reveal=\"load\"" core/Templates/ContactUs.html
grep -n "motion.js" core/Templates/ContactUs.html
```
Expected: first command 0 matches, second command `2`, third command 1 match.

- [ ] **Step 4: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/ContactUs/`.
Expected: the contact info block and the form both fade + slide in smoothly on load (no Animate.css snap). With `prefers-reduced-motion: reduce` emulated, both are visible immediately. The form still submits and validates normally (this task doesn't touch `form.js`/`Contact-Number.js`).

- [ ] **Step 5: Commit**

```bash
git add core/Templates/ContactUs.html
git commit -m "feat: replace Contact page load animations with shared motion module"
```

---

### Task 5: Refine the `.liquid`/`.liquid-2` button micro-interaction

**Files:**
- Modify: `static/css/main.css:1223-1266`

**Interfaces:**
- Consumes: none. Produces: no new selectors, refines existing `.liquid`/`.liquid-2` timing — affects every `services-button`/`services-button-2` sitewide (home, services, IA page CTAs).

- [ ] **Step 1: Confirm the current block**

Run: `grep -n "cubic-bezier(0.4, 0, 0.2, 1)" static/css/main.css`
Expected: one match, inside `.liquid::before, .liquid-2::before`.

- [ ] **Step 2: Update the easing and add a hover lift**

Current (`static/css/main.css:1223-1266`):

```css
.liquid,
.liquid-2 {
  position: relative;
  overflow: hidden;
  transition: color 0.4s ease;
}

.liquid::before,
.liquid-2::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(120deg, var(--qq-teal), var(--qq-purple));
  background-size: 220% 220%;
  background-position: 0% 50%;

  transition: transform 0.55s cubic-bezier(0.4, 0, 0.2, 1), background-position 0.9s ease;
  z-index: 1;
  transform: scaleX(0);
  transform-origin: left;
}

.liquid-2::before {
  background: linear-gradient(120deg, var(--qq-purple), var(--qq-navy)) !important;
  background-size: 220% 220%;
  background-position: 0% 50%;
}

.liquid:hover::before,
.liquid-2:hover::before {
  transform: scaleX(1);
  background-position: 100% 50%;
}

.liquid-2:hover {
  color: #ffffff;
}

.liquid:hover {
  color: #ffffff;
}
```

Replace with:

```css
.liquid,
.liquid-2 {
  position: relative;
  overflow: hidden;
  transition: color 0.4s ease, transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.liquid::before,
.liquid-2::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(120deg, var(--qq-teal), var(--qq-purple));
  background-size: 220% 220%;
  background-position: 0% 50%;

  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), background-position 0.9s ease;
  z-index: 1;
  transform: scaleX(0);
  transform-origin: left;
}

.liquid-2::before {
  background: linear-gradient(120deg, var(--qq-purple), var(--qq-navy)) !important;
  background-size: 220% 220%;
  background-position: 0% 50%;
}

.liquid:hover::before,
.liquid-2:hover::before {
  transform: scaleX(1);
  background-position: 100% 50%;
}

.liquid-2:hover {
  color: #ffffff;
  transform: translateY(-2px);
}

.liquid:hover {
  color: #ffffff;
  transform: translateY(-2px);
}
```

- [ ] **Step 3: Grep verify**

Run: `grep -c "cubic-bezier(0.16, 1, 0.3, 1)" static/css/main.css`
Expected: `2` or more (appears in both the base transition and the `::before` transition).

- [ ] **Step 4: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/` and hover any "Ver más" button in the services cards.
Expected: the liquid fill wipes in with a slightly softer, more elegant curve than before, and the whole button lifts 2px on hover. Check `/services` and `/inteligencia-artificial/` CTA buttons too — same refined feel everywhere `.liquid`/`.liquid-2` is used.

- [ ] **Step 5: Commit**

```bash
git add static/css/main.css
git commit -m "fix: refine liquid button hover easing and add subtle lift"
```

---

### Task 6: IA page hero — parallax blobs + word-by-word headline reveal

**Files:**
- Modify: `core/Templates/ia-solutions.html`
- Modify: `core/Templates/includes/IA/hero.html`
- Modify: `static/js/ia-solutions.js`
- Modify: `static/css/ia-solutions.css`

**Interfaces:**
- Consumes: `.hero-blob`/`.hero-blob-1/2/3` (existing, `main.css`), `.ia-stream-word`/`.ia-stream-cursor` (existing, `ia-solutions.css`).
- Produces: nothing new consumed elsewhere — internal to the hero.

- [ ] **Step 1: Load the ScrollTrigger plugin on the IA page**

Current (`core/Templates/ia-solutions.html:10-11`):

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="{% static 'js/ia-solutions.js' %}"></script>
```

Replace with:

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="{% static 'js/ia-solutions.js' %}"></script>
```

- [ ] **Step 2: Mark the headline for the stream-in effect**

Current (`core/Templates/includes/IA/hero.html:6-9`):

```html
  <div class="ia-hero-content" data-aos="fade-up">
    <h1>Inteligencia Artificial que trabaja para tu negocio</h1>
    <p>Automatizamos, conversamos y vendemos con IA — desde flujos de trabajo hasta un sistema propio de ventas multicanal.</p>
  </div>
```

Replace with:

```html
  <div class="ia-hero-content" data-aos="fade-up">
    <h1 data-stream>Inteligencia Artificial que trabaja para tu negocio</h1>
    <p>Automatizamos, conversamos y vendemos con IA — desde flujos de trabajo hasta un sistema propio de ventas multicanal.</p>
  </div>
```

- [ ] **Step 3: Register ScrollTrigger and add hero init functions**

Current (`static/js/ia-solutions.js:9-16`):

```javascript
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || typeof gsap === 'undefined') {
    return;
  }
```

Replace with:

```javascript
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
```

Current (`static/js/ia-solutions.js:67-77`, the `init` function and its call):

```javascript
  function init() {
    document.querySelectorAll('.ia-card').forEach(initCard);
    initHoverLift('.ia-card');
    initHoverLift('.omnivendia-plan');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
```

Replace with:

```javascript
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

  function init() {
    initHeroStreamIn();
    initHeroParallax();
    document.querySelectorAll('.ia-card').forEach(initCard);
    initHoverLift('.ia-card');
    initHoverLift('.omnivendia-plan');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
```

- [ ] **Step 4: Add `will-change` for the parallaxed blobs**

Append to `static/css/ia-solutions.css`:

```css
/* ---- Hero parallax perf hint ---- */
.ia-hero .hero-blob {
  will-change: transform;
}
```

- [ ] **Step 5: Grep verify**

Run:
```bash
grep -n "ScrollTrigger.min.js" core/Templates/ia-solutions.html
grep -n "initHeroParallax\|initHeroStreamIn" static/js/ia-solutions.js
grep -n "data-stream" core/Templates/includes/IA/hero.html
```
Expected: 1 match, 2+ matches, 1 match respectively.

- [ ] **Step 6: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/inteligencia-artificial/`.
Expected: on load, the headline streams in word-by-word with the pink blinking cursor (same effect as the accordion detail, now used as the page's first impression); scrolling down through the hero, the 3 background blobs drift at different speeds, giving a subtle depth effect. Open DevTools → Rendering → emulate `prefers-reduced-motion: reduce`, reload: headline appears fully formed immediately, blobs are static.

- [ ] **Step 7: Commit**

```bash
git add core/Templates/ia-solutions.html core/Templates/includes/IA/hero.html static/js/ia-solutions.js static/css/ia-solutions.css
git commit -m "feat: add hero parallax and word-by-word headline reveal to IA page"
```

---

### Task 7: Servicios de IA — magnetic hover + more physical open/close easing

**Files:**
- Modify: `static/js/ia-solutions.js`

**Interfaces:**
- Consumes: `.ia-card` (existing).
- Produces: nothing new consumed elsewhere.

- [ ] **Step 1: Replace the lift-only hover helper with a magnetic one for `.ia-card`**

Current (`static/js/ia-solutions.js`, `initHoverLift` function and its two call sites inside `init`):

```javascript
  function initHoverLift(selector) {
    document.querySelectorAll(selector).forEach(function (el) {
      var quickY = gsap.quickTo(el, 'y', { duration: 0.25, ease: 'power2.out' });
      el.addEventListener('mouseenter', function () { quickY(-4); });
      el.addEventListener('mouseleave', function () { quickY(0); });
    });
  }
```

Replace with:

```javascript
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
```

- [ ] **Step 2: Swap `.ia-card` from lift-only to magnetic in `init`**

Current (`static/js/ia-solutions.js`, inside `init`, added in Task 6):

```javascript
  function init() {
    initHeroStreamIn();
    initHeroParallax();
    document.querySelectorAll('.ia-card').forEach(initCard);
    initHoverLift('.ia-card');
    initHoverLift('.omnivendia-plan');
  }
```

Replace with:

```javascript
  function init() {
    initHeroStreamIn();
    initHeroParallax();
    document.querySelectorAll('.ia-card').forEach(initCard);
    initMagneticHover('.ia-card');
    initHoverLift('.omnivendia-plan');
  }
```

- [ ] **Step 3: Use a more physical easing for the card open animation**

Current (`static/js/ia-solutions.js`, inside `initCard`):

```javascript
      gsap.from(inner, { opacity: 0, y: -8, duration: 0.35, ease: 'power2.out' });
```

Replace with:

```javascript
      gsap.from(inner, { opacity: 0, y: -8, duration: 0.4, ease: 'expo.out' });
```

- [ ] **Step 4: Grep verify**

Run:
```bash
grep -n "initMagneticHover" static/js/ia-solutions.js
grep -c "expo.out" static/js/ia-solutions.js
```
Expected: 2+ matches, `1`.

- [ ] **Step 5: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/inteligencia-artificial/`.
Expected: moving the mouse over any of the 4 "Servicios de IA" cards pulls it very subtly toward the cursor (clamped, not floaty); leaving the card snaps it back smoothly. Opening a card's detail feels a touch snappier/more physical than before. `.omnivendia-plan` cards keep the simple lift-only hover (unchanged). Reduced-motion: no hover effects apply, `<details>` still opens/closes natively.

- [ ] **Step 6: Commit**

```bash
git add static/js/ia-solutions.js
git commit -m "feat: add magnetic hover and physical easing to Servicios de IA cards"
```

---

### Task 8: OmnivendIA — the page's one signature scroll-pin moment

**Files:**
- Modify: `core/Templates/includes/IA/omnivendia.html`
- Modify: `static/js/ia-solutions.js`
- Modify: `static/css/ia-solutions.css`

**Interfaces:**
- Consumes: `#omnivendia`, `.omnivendia-feature` (existing).
- Produces: CSS class `.omnivendia-glow` — internal to this section only.

- [ ] **Step 1: Add the ambient glow layer**

Current (`core/Templates/includes/IA/omnivendia.html:1-3`):

```html
{% load static %}
<section id="omnivendia" class="section omnivendia">
  <div class="omnivendia-header" data-aos="fade-up">
```

Replace with:

```html
{% load static %}
<section id="omnivendia" class="section omnivendia">
  <div class="omnivendia-glow" aria-hidden="true"></div>
  <div class="omnivendia-header" data-aos="fade-up">
```

- [ ] **Step 2: Style the glow layer**

Append to `static/css/ia-solutions.css`:

```css
/* ---- OmnivendIA ambient glow (pinned scroll moment background) ---- */
.omnivendia {
  position: relative;
  overflow: hidden;
}

.omnivendia-glow {
  position: absolute;
  inset: -10% -10% -10% -10%;
  background:
    radial-gradient(circle at 20% 20%, rgba(var(--qq-purple-rgb), 0.35), transparent 55%),
    radial-gradient(circle at 80% 70%, rgba(118, 215, 217, 0.28), transparent 55%);
  filter: blur(60px);
  pointer-events: none;
  z-index: 0;
  will-change: transform;
}

.omnivendia-header,
.omnivendia-features,
.omnivendia-plans,
.omnivendia-closing {
  position: relative;
  z-index: 1;
}
```

- [ ] **Step 3: Add the pinned reveal sequence**

Current (`static/js/ia-solutions.js`, inside `init`, from Task 7):

```javascript
  function init() {
    initHeroStreamIn();
    initHeroParallax();
    document.querySelectorAll('.ia-card').forEach(initCard);
    initMagneticHover('.ia-card');
    initHoverLift('.omnivendia-plan');
  }
```

Replace with:

```javascript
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
```

- [ ] **Step 4: Grep verify**

Run:
```bash
grep -n "initOmnivendiaPin" static/js/ia-solutions.js
grep -c "pin: true" static/js/ia-solutions.js
grep -n "omnivendia-glow" core/Templates/includes/IA/omnivendia.html static/css/ia-solutions.css
```
Expected: 2+ matches, `1`, 1 match in each file.

- [ ] **Step 5: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/inteligencia-artificial/`, scroll to "OmnivendIA".
Expected: the section locks in place while scrolling; the 6 feature cards reveal one after another tied to scroll position, with the background glow drifting slowly behind them; once the sequence finishes, scrolling continues normally into the plans/closing content. Emulate `prefers-reduced-motion: reduce` and reload: the section scrolls normally (no pin), all 6 features are visible immediately with no stagger. Also spot-check `/services` and `/` still work (unrelated pages, sanity check that nothing broke sitewide).

- [ ] **Step 6: Commit**

```bash
git add core/Templates/includes/IA/omnivendia.html static/js/ia-solutions.js static/css/ia-solutions.css
git commit -m "feat: add OmnivendIA scroll-pin as the IA page's signature moment"
```

---

### Task 9: New highlighted "Inteligencia Artificial" tab on /services

**Files:**
- Modify: `core/Templates/includes/OurServices/content.html`
- Modify: `static/css/content-services.css`

**Interfaces:**
- Consumes: `ia_solutions` URL name (existing), `--qq-purple`, `--ia-signal` / `--ia-signal-rgb` (existing).
- Produces: CSS class `.ia-tab-highlight`, `.ia-tab-pulse-dot` — consumed only by this tab.

- [ ] **Step 1: Confirm the existing tab styling this needs to stand out from**

Run: `grep -n "nav-tabs .nav-link" static/css/content-services.css`
Expected: matches showing the existing tabs already use a `linear-gradient(90deg, #5a1b84 40%, #76D7D9 160%)` background with light text — confirms the new tab needs its own accent (not a repeat of the same gradient) to actually stand out.

- [ ] **Step 2: Add the 7th tab link**

Current (`core/Templates/includes/OurServices/content.html:16-23`):

```html
    <ul class="nav nav-tabs justify-content-center mb-5" id="serviceTabs" role="tablist">
      <li class="nav-item"><a class="nav-link active" data-bs-toggle="tab" href="#software">Desarrollo de Software</a></li>
      <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#seo">Marketing Digital y SEO</a></li>
      <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#bd">Bases de Datos</a></li>
      <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#consultoria">Consultoría Digital</a></li>
      <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#datos">Análisis de Datos</a></li>
      <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#marca">Marca y Contenido</a></li>
    </ul>
```

Replace with:

```html
    <ul class="nav nav-tabs justify-content-center mb-5" id="serviceTabs" role="tablist">
      <li class="nav-item"><a class="nav-link active" data-bs-toggle="tab" href="#software">Desarrollo de Software</a></li>
      <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#seo">Marketing Digital y SEO</a></li>
      <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#bd">Bases de Datos</a></li>
      <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#consultoria">Consultoría Digital</a></li>
      <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#datos">Análisis de Datos</a></li>
      <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#marca">Marca y Contenido</a></li>
      <li class="nav-item">
        <a class="nav-link ia-tab-highlight" data-bs-toggle="tab" href="#ia">
          <span class="ia-tab-pulse-dot" aria-hidden="true"></span>
          Inteligencia Artificial
        </a>
      </li>
    </ul>
```

- [ ] **Step 3: Add the 7th tab pane**

Current (`core/Templates/includes/OurServices/content.html:599-606`, the exact end of the file — closing tags of the "marca" tab's carousel, `.row`, `.tab-pane`, `#serviceTabsContent`, `.services-tabs`, and `.section`):

```html
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
```

Replace with (the first 5 lines close the "marca" tab's remaining wrappers exactly as before; the new tab-pane is then inserted as the next sibling inside `#serviceTabsContent`, and only then do `#serviceTabsContent`, `.services-tabs`, and `.section` close):

```html
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- ===== INTELIGENCIA ARTIFICIAL ===== -->
      <div class="tab-pane fade services-temp" id="ia" role="tabpanel">
        <div class="row">
          <div class="services-temp-nav">
            <ul class="nav nav-tabs flex-column">
              <li class="nav-item"><a class="nav-link active show" data-bs-toggle="tab" href="#ia-q1">¿Qué hacemos?</a></li>
              <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#ia-q2">¿Cómo lo hacemos?</a></li>
              <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#ia-q3">¿Qué beneficios tiene para tu empresa?</a></li>
              <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#ia-q4">¿Por qué es importante este servicio<br>en el contexto actual?</a></li>
              <li class="nav-item"><a class="nav-link" data-bs-toggle="tab" href="#ia-q5">¿Qué nos diferencia frente a<br> otras soluciones similares?</a></li>
            </ul>
          </div>
          <div>
            <div class="tab-content tab-content-questions">
              <div class="tab-pane active show" id="ia-q1">
                <h3>¿Qué hacemos?</h3>
                <p>
                  Automatizamos procesos con n8n, creamos chatbots que atienden y venden, generamos contenido para redes con IA, y producimos piezas visuales a la medida con ComfyUI.<br>
                  Además desarrollamos OmnivendIA, nuestro propio sistema de venta multicanal con IA: bandeja unificada, takeover humano y alertas inteligentes para WhatsApp, Messenger, Telegram, correo e Instagram.
                </p>
              </div>
              <div class="tab-pane" id="ia-q2">
                <h3>¿Cómo lo hacemos?</h3>
                <p>
                  Mapeamos tus procesos actuales y construimos flujos de automatización e IA generativa entrenados con la información y la identidad visual de tu negocio.<br>
                  Definimos junto contigo en qué momento un bot debe escalar la conversación a una persona, para que la tecnología nunca se sienta robótica cuando de verdad importa.
                </p>
              </div>
              <div class="tab-pane" id="ia-q3">
                <h3>¿Qué beneficios tiene para tu empresa?</h3>
                <p>
                  Atención inmediata a cualquier hora, menos tareas manuales repetitivas, y presencia constante en redes sin contratar un equipo completo.<br>
                  Tu equipo humano solo interviene donde realmente aporta valor, mientras la IA se encarga de lo repetitivo y de la primera línea de atención.
                </p>
              </div>
              <div class="tab-pane" id="ia-q4">
                <h3>¿Por qué es importante este servicio en el contexto actual?</h3>
                <p>
                  Los negocios que automatizan e integran IA en su atención y ventas responden más rápido que su competencia y escalan sin escalar costos.<br>
                  Quedarse fuera de esta transición significa perder tiempo de respuesta, oportunidades de venta y visibilidad frente a negocios que ya operan así.
                </p>
              </div>
              <div class="tab-pane" id="ia-q5">
                <h3>¿Qué nos diferencia frente a otras soluciones similares?</h3>
                <p>
                  No vendemos una IA genérica: entrenamos cada flujo, bot y pieza de contenido con tu marca real.<br>
                  Y con OmnivendIA vas más allá de la automatización — tienes un sistema de venta propio, con planes de compra, suscripción o pago por resultado, ajustado a cómo vende tu negocio.
                </p>
              </div>
            </div>
            <div class="questions-carousel-wrapper" style="display:none;">
              <div id="questions-carousel-ia" class="questions-carousel">
                <div class="carousel-inner">
                  <div class="carousel-item active">
                    <h3>¿Qué hacemos?</h3>
                    <p>
                      Automatizamos procesos con n8n, creamos chatbots que atienden y venden, generamos contenido para redes con IA, y producimos piezas visuales a la medida con ComfyUI.<br>
                      Además desarrollamos OmnivendIA, nuestro propio sistema de venta multicanal con IA: bandeja unificada, takeover humano y alertas inteligentes para WhatsApp, Messenger, Telegram, correo e Instagram.
                    </p>
                  </div>
                  <div class="carousel-item">
                    <h3>¿Cómo lo hacemos?</h3>
                    <p>
                      Mapeamos tus procesos actuales y construimos flujos de automatización e IA generativa entrenados con la información y la identidad visual de tu negocio.<br>
                      Definimos junto contigo en qué momento un bot debe escalar la conversación a una persona, para que la tecnología nunca se sienta robótica cuando de verdad importa.
                    </p>
                  </div>
                  <div class="carousel-item">
                    <h3>¿Qué beneficios tiene para tu empresa?</h3>
                    <p>
                      Atención inmediata a cualquier hora, menos tareas manuales repetitivas, y presencia constante en redes sin contratar un equipo completo.<br>
                      Tu equipo humano solo interviene donde realmente aporta valor, mientras la IA se encarga de lo repetitivo y de la primera línea de atención.
                    </p>
                  </div>
                  <div class="carousel-item">
                    <h3>¿Por qué es importante este servicio en el contexto actual?</h3>
                    <p>
                      Los negocios que automatizan e integran IA en su atención y ventas responden más rápido que su competencia y escalan sin escalar costos.<br>
                      Quedarse fuera de esta transición significa perder tiempo de respuesta, oportunidades de venta y visibilidad frente a negocios que ya operan así.
                    </p>
                  </div>
                  <div class="carousel-item">
                    <h3>¿Qué nos diferencia frente a otras soluciones similares?</h3>
                    <p>
                      No vendemos una IA genérica: entrenamos cada flujo, bot y pieza de contenido con tu marca real.<br>
                      Y con OmnivendIA vas más allá de la automatización — tienes un sistema de venta propio, con planes de compra, suscripción o pago por resultado, ajustado a cómo vende tu negocio.
                    </p>
                  </div>
                </div>
                <button class="carousel-control-prev" type="button" onclick="prevQuestion('ia')">‹</button>
                <button class="carousel-control-next" type="button" onclick="nextQuestion('ia')">›</button>
              </div>
            </div>
          </div>
        </div>
        <div class="ia-tab-cta">
          <a href="{% url 'ia_solutions' %}" class="ia-tab-cta-link">Ver todo sobre IA →</a>
        </div>
      </div>
    </div>
  </div>
</section>
```

- [ ] **Step 4: Add the highlight styling**

Append to `static/css/content-services.css`:

```css
/* ---- Tab destacado de Inteligencia Artificial ---- */
.nav-tabs .nav-link.ia-tab-highlight {
  background: linear-gradient(90deg, var(--qq-purple) 20%, var(--ia-signal) 160%) !important;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 0 0 2px rgba(var(--ia-signal-rgb), 0.35), 0 4px 16px rgba(var(--ia-signal-rgb), 0.35);
}

.nav-tabs .nav-link.ia-tab-highlight:hover {
  background: linear-gradient(90deg, var(--qq-purple) 20%, var(--ia-signal) 160%) !important;
  color: #EAE7E5 !important;
  box-shadow: 0 0 0 2px rgba(var(--ia-signal-rgb), 0.5), 0 6px 20px rgba(var(--ia-signal-rgb), 0.45) !important;
}

.nav-tabs .nav-link.ia-tab-highlight.active {
  background: linear-gradient(90deg, var(--ia-signal), var(--qq-purple)) !important;
  color: #EAE7E5 !important;
  border: 2px solid var(--ia-signal) !important;
  box-shadow: 0 0 0 3px rgba(var(--ia-signal-rgb), 0.35), 0 6px 24px rgba(var(--ia-signal-rgb), 0.5) !important;
}

.ia-tab-pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #EAE7E5;
  animation: iaTabPulse 1.6s ease-in-out infinite;
}

@keyframes iaTabPulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(var(--ia-signal-rgb), 0.6);
  }
  50% {
    box-shadow: 0 0 0 5px rgba(var(--ia-signal-rgb), 0);
  }
}

.ia-tab-cta {
  text-align: center;
  margin-top: 2rem;
}

.ia-tab-cta-link {
  color: var(--ia-signal);
  font-weight: 600;
  text-decoration: none;
}

.ia-tab-cta-link:hover {
  text-decoration: underline;
}

@media (prefers-reduced-motion: reduce) {
  .ia-tab-pulse-dot {
    animation: none;
  }
}
```

- [ ] **Step 5: Grep verify**

Run:
```bash
grep -n 'id="ia"' core/Templates/includes/OurServices/content.html
grep -n 'href="#ia"' core/Templates/includes/OurServices/content.html
grep -c "ia-tab-highlight" static/css/content-services.css
grep -n "{% url 'ia_solutions' %}" core/Templates/includes/OurServices/content.html
```
Expected: 1 match, 1 match, 3 or more, 1 match.

- [ ] **Step 6: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/services`.
Expected: 7 tabs now appear; the 7th, "Inteligencia Artificial", uses a purple→hot-pink gradient with a small pulsing white dot, clearly distinct from the other 6 purple→teal tabs, both at rest and when active/clicked. Clicking it shows the 5 sub-questions (desktop) with correct content, and a "Ver todo sobre IA →" link at the bottom that navigates to `/inteligencia-artificial/`. Resize to a mobile width (~375px): the carousel version of the same content appears and its prev/next buttons work. Emulate `prefers-reduced-motion: reduce`: the pulsing dot stops animating, everything else still works.

- [ ] **Step 7: Commit**

```bash
git add core/Templates/includes/OurServices/content.html static/css/content-services.css
git commit -m "feat: add highlighted Inteligencia Artificial tab to /services"
```

---

### Task 10: Final sitewide QA pass

**Files:** none (verification only).

- [ ] **Step 1: Confirm no stray off-brand colors leaked in Phase 1/3 files**

Run:
```bash
grep -n "background:\s*#\|background-color:\s*#\|color:\s*#" static/js/motion.js static/css/content-services.css
```
Expected: no matches other than the `--ia-signal`-based hex/rgba already reviewed in Task 9 (the one approved exception) — confirm every hex literal in the output traces back to `--ia-signal`/`--ia-signal-rgb` or `#EAE7E5` (the existing neutral token's literal value, already used elsewhere in this file), nothing else.

- [ ] **Step 2: Confirm the full Django test suite still passes**

Run: `python manage.py test core`
Expected: all existing tests pass (this plan added no new Django logic, so the count should match what it was before this plan).

- [ ] **Step 3: Full manual walkthrough**

Run: `python manage.py runserver`. In a browser, at both desktop and a mobile viewport width (~375px):

- `/` (index): "Sobre nosotros" section fades/slides in as a group on scroll; navbar/banner from the prior IA-solutions-page plan still work.
- `/aboutUs/`: hero fades in on load; foundation block and "¿Listo para comenzar?" block fade in as scroll-triggered groups.
- `/ContactUs/`: both halves fade in on load; form still submits correctly.
- `/services`: all 7 tabs work, including the new highlighted "Inteligencia Artificial" one; existing 6 tabs' liquid/gradient look is unchanged.
- `/inteligencia-artificial/`: hero headline streams in with parallax blobs; Servicios de IA cards show magnetic hover and open with the new easing; OmnivendIA pins and reveals its 6 features on scroll, then releases.
- Toggle "Emulate CSS media feature prefers-reduced-motion: reduce" in DevTools and reload each page above: no animations play, everything is immediately visible and fully functional (forms submit, tabs switch, `<details>` accordion opens/closes).

- [ ] **Step 4: Commit (only if Step 1 or Step 3 required fixes)**

If the walkthrough surfaced no changes, there is nothing to commit — Tasks 1-9 already captured everything. If it did require small fixes, stage exactly those files and commit:

```bash
git add <changed files>
git commit -m "fix: QA findings from motion redesign and IA tab walkthrough"
```
