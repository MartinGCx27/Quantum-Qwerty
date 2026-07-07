# Visual Restyle ("Índigo Vívido") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate Quantum Qwerty's existing dark-purple visual style to the approved "Índigo Vívido" direction — a diagonal navy→violet gradient with pink/teal blob accents, a permanently dark/glass navbar, unified gradient CTA buttons, and a true liquid-distortion hover effect on the challenges section — using only the official Brand Book palette.

**Architecture:** All colors are centralized as CSS custom properties in `static/css/main.css:root` (Task 1), then every other task consumes those tokens instead of hardcoded hex values. Structural/behavioral changes (navbar, hero, challenges shader) are separate tasks from the mechanical color-token sweep, so a reviewer can approve the sweep independently of the behavioral changes.

**Tech Stack:** Django templates (no template inheritance), vanilla CSS/JS (no bundler), Three.js r128 + GSAP 3.12.5 (loaded via CDN, already present), Bootstrap 5.3.6.

## Global Constraints

- No build step / bundler may be introduced — all JS stays hand-written vanilla, loaded via `<script>` tags exactly as today.
- No new npm/CDN dependencies — reuse the already-loaded Three.js r128 and GSAP 3.12.5.
- All brand colors must come from the Brand Book palette (`#5A1B84`, `#014276`, `#E8A9D8`, `#76D7D9`, `#EAE7E5`, `#022C44`) or the darker gradient-stop tokens introduced in Task 1 — no new arbitrary hex values.
- This project has no frontend test runner (`python manage.py test core` only covers Django backend logic). Verification for CSS/JS tasks is: (a) grep checks for mechanical color swaps, and (b) manual browser verification via `python manage.py runserver` for anything visual/behavioral, per this repo's UI-change convention.
- Content and page structure are out of scope — only visuals/behavior may change, per the approved spec (`docs/superpowers/specs/2026-07-06-visual-restyle-design.md`).

---

### Task 1: Design tokens

**Files:**
- Modify: `static/css/main.css:543-547`

**Interfaces:**
- Produces: CSS custom properties `--qq-purple`, `--qq-purple-rgb`, `--qq-navy`, `--qq-pink`, `--qq-teal`, `--qq-neutral`, `--qq-dark-accent`, `--qq-dark-accent-rgb`, `--qq-navy-dark`, `--qq-purple-dark`, `--qq-purple-dark-rgb`, `--qq-purple-deep`, `--qq-gradient-bg`, `--qq-gradient-cta` — consumed by every later task.

- [ ] **Step 1: Confirm the tokens don't exist yet**

Run: `grep -c -- "--qq-purple" "static/css/main.css"`
Expected: `0`

- [ ] **Step 2: Add the token block**

The file currently has this `:root` block at line 543-547:

```css
/* Variables CSS: color principal usado en todo el botón */
:root {
  --font: Montserrat;
  --main-clr: #76D7D9; /* color principal para texto, bordes y animaciones #0ebac5*/
} 
```

Replace it with:

```css
/* Variables CSS: color principal usado en todo el botón */
:root {
  --font: Montserrat;
  --main-clr: #76D7D9; /* color principal para texto, bordes y animaciones #0ebac5*/

  /* Brand Book 2024 — paleta oficial */
  --qq-purple: #5A1B84;
  --qq-purple-rgb: 90, 27, 132;
  --qq-navy: #014276;
  --qq-pink: #E8A9D8;
  --qq-teal: #76D7D9;
  --qq-neutral: #EAE7E5;
  --qq-dark-accent: #022C44;
  --qq-dark-accent-rgb: 2, 44, 68;

  /* Tonos oscuros derivados — usados en el degradé de fondo y como base de secciones oscuras */
  --qq-navy-dark: #011f30;
  --qq-purple-dark: #1b1140;
  --qq-purple-dark-rgb: 27, 17, 64;
  --qq-purple-deep: #3a1458;

  --qq-gradient-bg: linear-gradient(135deg, var(--qq-navy-dark) 0%, var(--qq-purple-dark) 55%, var(--qq-purple-deep) 100%);
  --qq-gradient-cta: linear-gradient(90deg, var(--qq-pink), var(--qq-teal));
}
```

- [ ] **Step 3: Verify the tokens are present**

Run: `grep -c -- "--qq-purple" "static/css/main.css"`
Expected: `1` or more

- [ ] **Step 4: Verify the site still renders**

Run: `python manage.py runserver` and open `http://localhost:8000/` in a browser.
Expected: page looks identical to before this change (tokens are defined but not yet used anywhere).

- [ ] **Step 5: Commit**

```bash
git add static/css/main.css
git commit -m "style: add Quantum Qwerty brand design tokens to main.css"
```

---

### Task 2: Navbar — permanent dark/glass, static white logo

**Files:**
- Modify: `static/css/main.css:100-118`, `static/css/main.css:368-396`
- Modify: `static/js/qq-functions.js:77-114`
- Modify: `core/Templates/index.html:37-44`
- Modify: `core/Templates/starter-page.html:42-49`
- Modify: `core/Templates/error-404.html:21-24`
- Modify: `core/Templates/error-500.html:16-18`

**Interfaces:**
- Consumes: `--qq-teal`, `--qq-dark-accent` (Task 1)
- Produces: no new interfaces — this task only removes the scroll-dependent logo/color-swap behavior.

The navbar currently flips from transparent+white-text to solid-white+dark-text on scroll (`main.css:384-396`), and swaps the logo image between a pink-gradient and a plain-color variant (`qq-functions.js:102-108`). Per the approved design, the navbar stays dark/glass and uses the white logo at all times.

- [ ] **Step 1: Confirm current behavior**

Run: `grep -n "background-color: #ffffff" static/css/main.css | head -5`
Expected: one match at (or near) line 385, inside `.custom-navbar.scrolled`.

- [ ] **Step 2: Make the underline indicator color-independent of scroll**

Current (`main.css:100-118`):

```css
.nav-link:before {
  content: "";
  position: absolute;
  width: 0;
  height: 0.2rem;
  /* equivale a 4px si 1rem = 16px */
  bottom: -0.125rem;
  /* equivale a -2px, línea más cerca del texto */
  left: 0;
  background-color: white;
  visibility: visible;
  /* Cambiaré esta para evitar parpadeo */
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 1rem;
}

.scrolled .nav-link::before {
  background-color: black;
}
```

Replace with:

```css
.nav-link:before {
  content: "";
  position: absolute;
  width: 0;
  height: 0.2rem;
  /* equivale a 4px si 1rem = 16px */
  bottom: -0.125rem;
  /* equivale a -2px, línea más cerca del texto */
  left: 0;
  background-color: var(--qq-teal);
  visibility: visible;
  /* Cambiaré esta para evitar parpadeo */
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 1rem;
}
```

(The `.scrolled .nav-link::before` override is deleted — the underline color no longer depends on scroll state.)

- [ ] **Step 3: Make the navbar permanently dark/glass**

Current (`main.css:368-396`):

```css
.custom-navbar {
  background-color: transparent;
  transition: background-color 0.8s ease, color 0.8s ease;
  z-index: 1000;
}

.custom-navbar .nav-link:hover {
  color: #76D7D9;
}

.custom-navbar .nav-link,
.custom-navbar .navbar-brand {
  color: #ffffff;
}


.custom-navbar.scrolled {
  background-color: #ffffff;
  box-shadow: 0 2px 4px #0000001a;
}

.custom-navbar.scrolled .nav-link:hover {
  color: #014276 !important;
}

.custom-navbar.scrolled .nav-link,
.custom-navbar.scrolled .navbar-brand {
  color: #000000 !important;
}
```

Replace with:

```css
.custom-navbar {
  background-color: rgba(var(--qq-dark-accent-rgb), 0.35);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transition: background-color 0.4s ease, box-shadow 0.4s ease;
  z-index: 1000;
}

.custom-navbar .nav-link:hover {
  color: var(--qq-teal);
}

.custom-navbar .nav-link,
.custom-navbar .navbar-brand {
  color: #ffffff;
}

.custom-navbar.scrolled {
  background-color: rgba(var(--qq-dark-accent-rgb), 0.75);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
}
```

- [ ] **Step 4: Simplify `NavbarManager` — drop the logo/icon swap, keep the scrolled class**

Current (`qq-functions.js:77-114`):

```javascript
export class NavbarManager {
  
  static initScrollColors(offset) {
    const navbar = document.getElementById("menu");
    const icons = document.getElementsByClassName('navIcons');
    const logos = document.querySelectorAll('.navbar-logo, .nav-responsive-logo'); 
    const responsiveLogo = document.querySelector('.nav-responsive-logo');

    function updateNavbarIL() {
        const isScrolled = window.scrollY >= window.innerHeight - offset;
        if (navbar) {
            if (isScrolled) {
                navbar.classList.add("scrolled");
            } else {
                navbar.classList.remove("scrolled");
            }
        }

        const isResponsive = responsiveLogo && window.getComputedStyle(responsiveLogo).display !== 'none';
        const iconsUseDark = isResponsive ? !isScrolled : isScrolled;
        
        for (let i = 0; i < icons.length; i++) {
            icons[i].style.filter = iconsUseDark ? 'invert(0)' : 'invert(1)'; 
        }
        
        const logoUseNormal = isScrolled;

        logos.forEach(function(logoElement) {
            logoElement.src = logoUseNormal
            ? logoElement.dataset.srcNormal
            : logoElement.dataset.srcRosa;
        });
    }
    
    updateNavbarIL();
    window.addEventListener('scroll', updateNavbarIL);
  }
}
```

Replace with:

```javascript
export class NavbarManager {

  static initScrollColors(offset) {
    const navbar = document.getElementById("menu");

    function updateNavbarIL() {
        const isScrolled = window.scrollY >= window.innerHeight - offset;
        if (navbar) {
            if (isScrolled) {
                navbar.classList.add("scrolled");
            } else {
                navbar.classList.remove("scrolled");
            }
        }
    }

    updateNavbarIL();
    window.addEventListener('scroll', updateNavbarIL);
  }
}
```

(The logo is now a single static asset set in the template — see Step 5 — and the social icons (`.navIcons`) are always on a dark background now, so their inversion is set once in CSS instead of recalculated on scroll.)

- [ ] **Step 5: Pin `.navIcons` to a permanent white filter**

Add to `static/css/main.css`, right after the `.navIcons:hover` rule (currently ending at line 140):

```css
.navIcons {
  filter: invert(1);
}
```

- [ ] **Step 6: Point the navbar logo at the white asset in every template**

`core/Templates/index.html:37-44` — current:

```html
        <a class="navbar-brand" href="{% url 'index' %}">
          <img src="{% static 'img/logotipo_qq_rosa.png' %}" data-src-normal="{% static 'img/logotipo_qq.png' %}"
            data-src-rosa="{% static 'img/logotipo_qq_rosa.png' %}" alt="Logo"
            class="d-inline-block align-text-top navbar-logo d-none d-md-inline-block">
        </a>
        <a class="navbar-brand" href="{% url 'index' %}">
          <img src="{% static 'img/logo_qq_rosa.png' %}" data-src-normal="{% static 'img/logo_qq.png' %}"
            data-src-rosa="{% static 'img/logo_qq_rosa.png' %}" alt="Logo"
            class="d-inline-block align-text-top d-inline-block d-md-none nav-responsive-logo">
        </a>
```

Replace with:

```html
        <a class="navbar-brand" href="{% url 'index' %}">
          <img src="{% static 'img/logo_blanco_ok.png' %}" alt="Logo"
            class="d-inline-block align-text-top navbar-logo d-none d-md-inline-block">
        </a>
        <a class="navbar-brand" href="{% url 'index' %}">
          <img src="{% static 'img/logo_blanco_ok.png' %}" alt="Logo"
            class="d-inline-block align-text-top d-inline-block d-md-none nav-responsive-logo">
        </a>
```

`core/Templates/starter-page.html:42-49` — apply the same replacement (same before/after markup, same file layout).

`core/Templates/error-404.html:21-24` — current:

```html
                data-src-normal="{% static 'img/logotipo_qq_rosa.png' %}"
                data-src-rosa="{% static 'img/logotipo_qq_rosa.png' %}"
```

(and the corresponding `src="..."` attribute on the same `<img>`) — replace the `src` with `{% static 'img/logo_blanco_ok.png' %}` and delete both `data-src-normal` / `data-src-rosa` attributes.

`core/Templates/error-500.html:16-18` — current:

```html
                    <img src="{% static 'img/logotipo_qq_rosa.png' %}" data-src-normal="{% static 'img/logotipo_qq.png' %}"
                    data-src-rosa="{% static 'img/logotipo_qq_rosa.png' %}" alt="Logo"
                    class="d-inline-block align-text-top navbar-logo">
```

Replace with:

```html
                    <img src="{% static 'img/logo_blanco_ok.png' %}" alt="Logo"
                    class="d-inline-block align-text-top navbar-logo">
```

- [ ] **Step 7: Verify no template still references the retired logo-swap data attributes**

Run: `grep -rn "data-src-normal\|data-src-rosa" core/Templates/`
Expected: no output.

- [ ] **Step 8: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/`.
Expected:
- The navbar is a dark, semi-transparent, blurred bar from the very top of the page (no white flash at any scroll position).
- The logo is the white lockup (`logo_blanco_ok.png`) both before and after scrolling.
- The Facebook/Instagram/GitHub icons in the navbar are white and legible against the dark bar.
- Hovering a nav link shows a teal (`#76D7D9`) underline.

- [ ] **Step 9: Commit**

```bash
git add static/css/main.css static/js/qq-functions.js core/Templates/index.html core/Templates/starter-page.html core/Templates/error-404.html core/Templates/error-500.html
git commit -m "style: make navbar permanently dark/glass with static white logo"
```

---

### Task 3: Hero — diagonal gradient + blob accents

**Files:**
- Modify: `static/css/main.css:143-161`
- Modify: `core/Templates/includes/home/hyper-jump.html:1-18`

**Interfaces:**
- Consumes: `--qq-gradient-bg`, `--qq-teal`, `--qq-pink`, `--qq-purple-rgb` (Task 1)

The hero (`hyperjump-effect`) currently has a flat `background: black` (`main.css:147`), which is what's actually visible behind the particle canvas — not the `body` gradient, which this section's opaque background hides. This task swaps that flat black for the diagonal token gradient and adds three blurred blob accents behind the particle canvas.

- [ ] **Step 1: Confirm current hero background**

Run: `grep -n "background: black" static/css/main.css`
Expected: one match at line 147, inside `.hyperjump-effect`.

- [ ] **Step 2: Update the hero background and add blob styles**

Current (`main.css:143-161`):

```css
/* -------- ESTILOS PRINCIPALES -------- */
.hyperjump-effect {
  position: relative;
  width: 100%;
  height: 100vh;
  background: black;
  overflow: hidden;
  z-index: 1;
}

#hyperCanvas {
  position: absolute;
  width: 100%;
  height: 100%;
  display: block;
  z-index: 0;
  pointer-events: none;
  top: 0;
  left: 0;
}
```

Replace with:

```css
/* -------- ESTILOS PRINCIPALES -------- */
.hyperjump-effect {
  position: relative;
  width: 100%;
  height: 100vh;
  background: var(--qq-gradient-bg);
  overflow: hidden;
  z-index: 1;
}

#hyperCanvas {
  position: absolute;
  width: 100%;
  height: 100%;
  display: block;
  z-index: 0;
  pointer-events: none;
  top: 0;
  left: 0;
}

.hero-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  pointer-events: none;
  z-index: 1;
}

.hero-blob-1 {
  width: 26rem;
  height: 26rem;
  background: radial-gradient(circle, rgba(118, 215, 217, 0.35), transparent 70%);
  top: -8rem;
  right: -6rem;
}

.hero-blob-2 {
  width: 20rem;
  height: 20rem;
  background: radial-gradient(circle, rgba(232, 169, 216, 0.30), transparent 70%);
  bottom: -6rem;
  left: 15%;
}

.hero-blob-3 {
  width: 14rem;
  height: 14rem;
  background: radial-gradient(circle, rgba(var(--qq-purple-rgb), 0.45), transparent 70%);
  bottom: 4rem;
  right: 12%;
}
```

(`.overlay-text.qq-text` has `z-index: 2` and `.scroll-down-indicator` has `z-index: 9999`, so `z-index: 1` on the blobs keeps them above the canvas and below all text/UI.)

- [ ] **Step 3: Add the blob elements to the hero template**

Current (`core/Templates/includes/home/hyper-jump.html`):

```html
{% load static %}
<!-- este es el bueno -->
<section class="hyperjump-effect">
  <canvas id="hyperCanvas"></canvas>
  
  <div class="overlay-text qq-text">
```

Replace with:

```html
{% load static %}
<!-- este es el bueno -->
<section class="hyperjump-effect">
  <canvas id="hyperCanvas"></canvas>
  <div class="hero-blob hero-blob-1"></div>
  <div class="hero-blob hero-blob-2"></div>
  <div class="hero-blob hero-blob-3"></div>

  <div class="overlay-text qq-text">
```

(Everything from `<h1 class="focus-in">` to the end of the file is unchanged.)

- [ ] **Step 4: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/`.
Expected:
- The hero background is a diagonal navy-to-violet gradient (no flat black anywhere).
- Three soft, blurred color blobs (teal top-right, pink bottom-left-of-center, violet lower-right) are visible behind the white hyperspace particles, not covering the readability of the headline text.
- The white particle animation still runs as before.

- [ ] **Step 5: Commit**

```bash
git add static/css/main.css core/Templates/includes/home/hyper-jump.html
git commit -m "style: apply Indigo Vivido gradient and blob accents to the hero"
```

---

### Task 4: Sitewide color-token migration

**Files:**
- Modify: `static/css/main.css`
- Modify: `static/css/content-services.css`
- Modify: `static/css/animation-services.css`

**Interfaces:**
- Consumes: all tokens from Task 1.

This is a mechanical, non-structural sweep: every hardcoded hex color outside the Brand Book palette (and a few in-palette values that should now reference a token instead of being repeated literally) gets replaced with its token equivalent. No selectors, layout, or markup change. The `content-services.css` tab/toggle controls (`.nav-tabs .nav-link`, `.services-temp-nav .nav-link`) already use official brand hex values (`#5a1b84`, `#76D7D9`) and are intentionally left as literal hex in this pass — swapping them for tokens is optional cleanup, not required for the visual outcome, and is skipped to keep this task's diff reviewable.

Two corrections to the approved design spec surfaced while mapping exact file/line locations, applied here instead of re-opening brainstorming:
- The spec's "Footer" section attributed the off-brand `#a78bfa` to the footer's gooey/bubble effect. That color actually belongs to `.gooey .dot` / `.gooey .dots span` in `main.css` (lines ~822, 839), which style the **services-page loading spinner** (`includes/OurServices/animation.html`), not the footer. The footer's bubbles already use the on-brand `#E8A9D8` (`main.css:1349`) and need no change — this task fixes the loader instead.
- `.button-know-us` (the "¿Quieres saber más...?" button, `main.css:550-608`) already uses `var(--main-clr)` which equals the correct brand teal (`#76D7D9`) for its text/border/fill-circle colors. It is intentionally **not** converted to the `--qq-gradient-cta` pill treatment in this pass: `color` and `border-color` cannot hold a `linear-gradient()`, so a true gradient version would require restructuring the button (e.g. a gradient border via an extra wrapper element), which is outside this task's "no structural changes" scope.

- [ ] **Step 1: Snapshot current off-brand color usage**

Run:
```bash
grep -c -- "#a78bfa\|#00e5ff\|#6B3290\|#6b3290\|#6f42c1\|#0ff\b\|#00d4ff\|#00bcd4\|#200636\|#1a5584\|#646cff\|#4ab2e2\|#0088ff" static/css/main.css static/css/content-services.css static/css/animation-services.css
```
Expected: non-zero counts for at least `main.css` and `content-services.css`.

- [ ] **Step 2: Apply the `main.css` replacements**

Run this from the project root (Git Bash / the `Bash` tool — `sed -i` works on the checked-out files in place):

```bash
sed -i \
  -e 's/color: #00e5ff;/color: var(--qq-teal);/g' \
  -e 's/text-shadow: 0 0 10px #00e5ff, 0 0 20px #014276;/text-shadow: 0 0 10px var(--qq-teal), 0 0 20px var(--qq-navy);/' \
  -e 's/background: #6B3290;/background: var(--qq-purple);/' \
  -e 's/background: linear-gradient(0deg, #6b3290 0%, #5a1b84 33%, #48166a 66%, #2d0e42 100%);/background: var(--qq-gradient-bg);/' \
  -e 's/color: #6B3290;/color: var(--qq-purple);/' \
  -e 's/background-color: #6f42c1;/background-color: var(--qq-purple);/' \
  -e 's/background: linear-gradient(328deg, #76d7d9 0%, #2d8285 45%, #200636 66%, #2f0f40 100%);/background: var(--qq-gradient-bg);/' \
  -e 's/border: 2px solid #0ff;/border: 2px solid var(--qq-teal);/g' \
  -e 's/background: linear-gradient(120deg, #76D7D9 35%, #a78bfa 100%);/background: linear-gradient(120deg, var(--qq-teal) 35%, var(--qq-purple) 100%);/' \
  -e 's/background: #a78bfa;/background: var(--qq-purple);/' \
  -e 's/background: linear-gradient(318deg, #e8abd9 0%, #edbae0 33%, #76d7d9 68%, #3b6c6d 100%);/background: var(--qq-gradient-cta);/' \
  -e 's/color: #200636;/color: var(--qq-purple-dark);/' \
  -e "s/border: 2px solid #1a5584 !important;/border: 2px solid var(--qq-navy) !important;/" \
  -e "s/border: 2px solid #646cff !important;/border: 2px solid var(--qq-purple) !important;/" \
  -e 's/background: linear-gradient(318deg,#000d18 0%, #014276 50%, #1a5584 100%);/background: var(--qq-gradient-bg);/' \
  -e "s/background: linear-gradient(120deg, #646cff 0%, #4ab2e2 100%) !important;/background: var(--qq-gradient-cta) !important;/" \
  -e 's/background-color: #00d4ff;/background: var(--qq-gradient-cta);/' \
  -e 's/background-color: #00bcd4;/background: var(--qq-gradient-cta);/' \
  static/css/main.css
```

- [ ] **Step 3: Apply the `content-services.css` replacements**

```bash
sed -i \
  -e 's/background: linear-gradient(135deg, #2d0e42 0%, #48166a 80%, #a78bfa 100%) !important;/background: var(--qq-gradient-bg) !important;/' \
  -e 's/text-shadow: 0 4px 20px #241d3a;/text-shadow: 0 4px 20px var(--qq-purple-dark);/' \
  -e 's/background: #5a1b8473;/background: rgba(var(--qq-purple-rgb), 0.45);/' \
  -e 's/box-shadow: 0 4px 32px #241d3a22;/box-shadow: 0 4px 32px rgba(var(--qq-purple-dark-rgb), 0.13);/' \
  -e 's/background: #2d0e42a6;/background: rgba(var(--qq-purple-dark-rgb), 0.65);/' \
  -e 's/box-shadow: 0 4px 32px #241d3a44;/box-shadow: 0 4px 32px rgba(var(--qq-purple-dark-rgb), 0.27);/' \
  -e 's/box-shadow: 0 2px 10px #241d3a22;/box-shadow: 0 2px 10px rgba(var(--qq-purple-dark-rgb), 0.13);/g' \
  -e 's/background: #48166a;/background: var(--qq-purple);/' \
  -e 's/box-shadow: 0 2px 8px #241d3a22;/box-shadow: 0 2px 8px rgba(var(--qq-purple-dark-rgb), 0.13);/' \
  -e 's/text-shadow: 0 2px 10px #241d3a66;/text-shadow: 0 2px 10px rgba(var(--qq-purple-dark-rgb), 0.4);/' \
  -e 's/background: #2d0e4238;/background: rgba(var(--qq-purple-dark-rgb), 0.22);/' \
  -e 's/background: #a78bfa;/background: var(--qq-purple);/' \
  -e 's/scrollbar-color: #76D7D9 #2d0e42;/scrollbar-color: var(--qq-teal) var(--qq-purple-dark);/' \
  static/css/content-services.css
```

- [ ] **Step 4: Apply the `animation-services.css` replacements**

```bash
sed -i \
  -e 's/background-color: #0088ff !important;/background-color: var(--qq-teal) !important;/' \
  -e 's/color:#0088ff;/color: var(--qq-teal);/' \
  -e 's/text-shadow: 0 0 20px #00e5ff;/text-shadow: 0 0 20px var(--qq-teal);/' \
  -e 's/color: #00e5ff;/color: var(--qq-teal);/' \
  -e 's/text-shadow: 0 0 10px #00e5ff;/text-shadow: 0 0 10px var(--qq-teal);/g' \
  -e 's/text-shadow: 0 0 5px #00e5ff;/text-shadow: 0 0 5px var(--qq-teal);/' \
  static/css/animation-services.css
```

(The `.dg.main` rules — lines 6-18 — are the third-party `dat.GUI` debug panel and are intentionally left untouched: they're dev tooling, not brand UI.)

- [ ] **Step 5: Verify no targeted off-brand colors remain**

Run:
```bash
grep -n -- "#a78bfa\|#6B3290\|#6b3290\|#6f42c1\|#00d4ff\|#00bcd4\|#200636\|#646cff\|#4ab2e2" static/css/main.css static/css/content-services.css static/css/animation-services.css
grep -n "border: 2px solid #0ff" static/css/main.css
grep -n "#00e5ff" static/css/main.css static/css/content-services.css static/css/animation-services.css
```
Expected: no output from any of the three commands.

- [ ] **Step 6: Manual browser verification**

Run: `python manage.py runserver`.
Check, in a browser:
- `http://localhost:8000/` — the "Sobre nosotros" section background is solid brand violet (`#5A1B84`), the services cards use the diagonal gradient / pink-teal gradient backgrounds, the "¿Quieres saber más...?" button and the scroll-to-top button read teal/violet, not cyan.
- `http://localhost:8000/services/` (or the equivalent `services` URL) — the loading animation's title/subtitle glow is teal instead of cyan, the two service buttons and their hover-fill use the new gradient tokens.
Expected: no leftover cyan (`#00e5ff`/`#0088ff`/`#00d4ff`) or lavender (`#a78bfa`/`#646cff`) anywhere on either page.

- [ ] **Step 7: Commit**

```bash
git add static/css/main.css static/css/content-services.css static/css/animation-services.css
git commit -m "style: migrate off-brand colors to Quantum Qwerty design tokens"
```

---

### Task 5: Challenges — remove duplicate effect, add liquid UV-warp distortion

**Files:**
- Delete: `static/js/gooey.js`
- Modify: `core/Templates/index.html:212` (remove the `gooey.js` script tag)
- Modify: `static/js/gooey_challenges.js`

**Interfaces:**
- Consumes: none from earlier tasks (pure JS/shader change).
- Produces: no new public interface — `GooeyItem` keeps the same constructor and DOM contract (`.desafio-item > .fluid-canvas` + `.desafio-img`).

`index.html` currently loads **both** `gooey.js` and `gooey_challenges.js` (lines 212 and 217), and both attach their own Three.js hover effect to the same `.desafio-item` elements — `gooey.js` appends its own extra `<canvas>` via `el.appendChild(this.canvas)`, while `gooey_challenges.js` reuses the `<canvas class="fluid-canvas">` already in the template. This is a pre-existing bug (two competing WebGL contexts per card, duplicate event listeners) that must be fixed before extending the effect, since otherwise the new behavior would be fighting the old one on the same elements.

- [ ] **Step 1: Confirm both scripts currently target the same elements**

Run: `grep -n "desafio-item" static/js/gooey.js static/js/gooey_challenges.js`
Expected: a match in both files.

- [ ] **Step 2: Remove the duplicate script**

Delete `static/js/gooey.js`.

In `core/Templates/index.html`, remove this line (currently at line 212):

```html
  <script src="{% static 'js/gooey.js' %}"></script>
```

- [ ] **Step 3: Verify `gooey_challenges.js` is still the only script targeting `.desafio-item`**

Run: `grep -rln "desafio-item" static/js/`
Expected: only `static/js/gooey_challenges.js` and `static/js/challenges.js` (the latter only handles touch/drag-scroll, not the hover effect).

- [ ] **Step 4: Add velocity tracking and UV warp to the shader**

Current fragment shader in `static/js/gooey_challenges.js` (inside the `FRAGMENT` template literal):

```javascript
  var FRAGMENT = /* glsl */`
    ${NOISE_GLSL}

    uniform sampler2D uTexture;
    uniform float     uProgress;   // 0 = oculto, 1 = revelado
    uniform vec2      uMouse;      // cursor en UV [0,1]^2
    uniform float     uTime;       // tiempo

    varying vec2 vUv;

    void main(){
      // ── Noise multicapa para aspecto orgánico ─────────────────────────
      float n1 = snoise(vUv * 4.0  + uMouse * 0.8  + uTime * 0.10);
      float n2 = snoise(vUv * 9.0  - uMouse * 0.4  + uTime * 0.18) * 0.4;
      float n3 = snoise(vUv * 18.0 + uMouse * 0.2  + uTime * 0.28) * 0.15;
      float n  = n1 + n2 + n3;

      // ── Threshold: avanza con uProgress + desplazamiento por ruido ────
      float threshold = uProgress * 1.80 - 0.40 + n * 0.42;
      float alpha     = smoothstep(0.0, 0.09, threshold);

      // ── Muestra la textura en color solo donde alpha > 0 ──────────────
      vec4 color = texture2D(uTexture, vUv);
      gl_FragColor = vec4(color.rgb, color.a * alpha);
    }
  `;
```

Replace with:

```javascript
  var FRAGMENT = /* glsl */`
    ${NOISE_GLSL}

    uniform sampler2D uTexture;
    uniform float     uProgress;   // 0 = oculto, 1 = revelado
    uniform vec2      uMouse;      // cursor en UV [0,1]^2
    uniform float     uTime;       // tiempo
    uniform float     uVelocity;   // 0..1, velocidad del mouse suavizada

    varying vec2 vUv;

    void main(){
      // ── Noise multicapa para aspecto orgánico ─────────────────────────
      float n1 = snoise(vUv * 4.0  + uMouse * 0.8  + uTime * 0.10);
      float n2 = snoise(vUv * 9.0  - uMouse * 0.4  + uTime * 0.18) * 0.4;
      float n3 = snoise(vUv * 18.0 + uMouse * 0.2  + uTime * 0.28) * 0.15;
      float n  = n1 + n2 + n3;

      // ── Threshold: avanza con uProgress + desplazamiento por ruido ────
      float threshold = uProgress * 1.80 - 0.40 + n * 0.42;
      float alpha     = smoothstep(0.0, 0.09, threshold);

      // ── Distorsión líquida: la velocidad del mouse empuja las UV ──────
      vec2 warp = vec2(
        snoise(vUv * 3.0 + uTime * 0.20),
        snoise(vUv * 3.0 + 5.0 + uTime * 0.20)
      ) * 0.06 * uVelocity;

      // ── Muestra la textura en color solo donde alpha > 0 ──────────────
      vec4 color = texture2D(uTexture, vUv + warp);
      gl_FragColor = vec4(color.rgb, color.a * alpha);
    }
  `;
```

- [ ] **Step 5: Add the `uVelocity` uniform and initial state**

Current, in `GooeyItem` constructor:

```javascript
  function GooeyItem(itemEl) {
    this.item     = itemEl;
    this.canvas   = itemEl.querySelector('.fluid-canvas');
    this.img      = itemEl.querySelector('.desafio-img');
    this._cssMode = false;
    this._raf     = null;
    this._hover   = false;
    this._time    = 0;
    this._prog    = 0;   // proxy que GSAP anima
```

Replace with:

```javascript
  function GooeyItem(itemEl) {
    this.item      = itemEl;
    this.canvas    = itemEl.querySelector('.fluid-canvas');
    this.img       = itemEl.querySelector('.desafio-img');
    this._cssMode  = false;
    this._raf      = null;
    this._hover    = false;
    this._time     = 0;
    this._prog     = 0;   // proxy que GSAP anima
    this._velocity = 0;   // velocidad del mouse suavizada, 0..1
    this._lastMoveTime = 0;
```

Current, in `_initThree`:

```javascript
    this.uniforms = {
      uTexture:  { value: null },
      uProgress: { value: 0.0 },
      uMouse:    { value: new THREE.Vector2(0.5, 0.5) },
      uTime:     { value: 0.0 },
    };
```

Replace with:

```javascript
    this.uniforms = {
      uTexture:  { value: null },
      uProgress: { value: 0.0 },
      uMouse:    { value: new THREE.Vector2(0.5, 0.5) },
      uTime:     { value: 0.0 },
      uVelocity: { value: 0.0 },
    };
```

- [ ] **Step 6: Track velocity on mouse move**

Current `_onMove`:

```javascript
  GooeyItem.prototype._onMove = function (e) {
    var rect   = this.item.getBoundingClientRect();
    var ux     = (e.clientX - rect.left)  / rect.width;
    var uy     = 1.0 - (e.clientY - rect.top) / rect.height; // flip Y WebGL
    this.uniforms.uMouse.value.set(ux, uy);
  };
```

Replace with:

```javascript
  GooeyItem.prototype._onMove = function (e) {
    var rect = this.item.getBoundingClientRect();
    var ux   = (e.clientX - rect.left)  / rect.width;
    var uy   = 1.0 - (e.clientY - rect.top) / rect.height; // flip Y WebGL

    var now = performance.now();
    if (this._lastMoveTime) {
      var dt    = Math.max(now - this._lastMoveTime, 1);
      var dx    = ux - this.uniforms.uMouse.value.x;
      var dy    = uy - this.uniforms.uMouse.value.y;
      var speed = Math.sqrt(dx * dx + dy * dy) / dt * 1000; // UV units por segundo
      var target = Math.min(speed * 0.6, 1.0);
      this._velocity = this._velocity * 0.7 + target * 0.3; // suavizado
    }
    this._lastMoveTime = now;

    this.uniforms.uMouse.value.set(ux, uy);
  };
```

- [ ] **Step 7: Decay velocity every frame and push it to the uniform**

Current `_loop`:

```javascript
  GooeyItem.prototype._loop = function () {
    var self = this;
    this._raf = requestAnimationFrame(function () {
      self._time += 0.016;
      self.uniforms.uTime.value = self._time;
      self.renderer.render(self.scene, self.camera);

      // Continúa mientras haya hover O mientras quede progreso visible
      if (self._hover || self._prog > 0.002) {
        self._loop();
      } else {
        self._raf = null;
      }
    });
  };
```

Replace with:

```javascript
  GooeyItem.prototype._loop = function () {
    var self = this;
    this._raf = requestAnimationFrame(function () {
      self._time += 0.016;
      self._velocity *= 0.90; // decae cuando el mouse deja de moverse
      self.uniforms.uTime.value = self._time;
      self.uniforms.uVelocity.value = self._velocity;
      self.renderer.render(self.scene, self.camera);

      // Continúa mientras haya hover O mientras quede progreso visible
      if (self._hover || self._prog > 0.002) {
        self._loop();
      } else {
        self._raf = null;
      }
    });
  };
```

- [ ] **Step 8: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/`, scroll to "¡Nos encantan los desafíos!".
Expected:
- Only one hover effect fires per card (no flicker/double-canvas artifacts) — confirms `gooey.js` removal didn't break anything and there's no duplicate effect anymore.
- Hovering a card and holding the mouse still reveals the color image with the same organic edge as before (baseline behavior preserved, `uVelocity` near 0).
- Moving the mouse quickly across a hovered card visibly ripples/warps the color image (the new liquid effect) — the faster the movement, the stronger the warp.
- Open the browser console: no WebGL or shader compilation errors.

- [ ] **Step 9: Commit**

```bash
git add -A static/js/gooey.js static/js/gooey_challenges.js core/Templates/index.html
git commit -m "fix: remove duplicate gooey.js hover effect, add liquid UV-warp to challenges"
```

---

### Task 6: Final sitewide QA pass

**Files:** none (verification only).

- [ ] **Step 1: Full off-brand color sweep**

Run:
```bash
grep -rn -- "#a78bfa\|#00e5ff\|#6B3290\|#6b3290\|#6f42c1\|#00d4ff\|#00bcd4\|#200636\|#646cff\|#4ab2e2\|#0088ff" static/css/
```
Expected: no output.

- [ ] **Step 2: Confirm `gooey.js` is gone from both the filesystem and every template**

Run: `find static/js -name "gooey.js"; grep -rn "gooey.js" core/Templates/`
Expected: both commands produce no output.

- [ ] **Step 3: Full manual walkthrough**

Run: `python manage.py runserver`. In a browser, at both desktop and a mobile viewport width (DevTools device toolbar, ~375px):

- `/` (index): dark/glass navbar throughout scroll, diagonal gradient + blobs in the hero, brand-violet "Sobre nosotros" section, gradient service cards, gradient "¿Quieres saber más...?" button, working liquid-warp hover on challenge cards, unchanged logo slider, footer still shows the pink bubble band with the white logo.
- `/services/` (or equivalent URL name — check `core/urls.py` if unsure): navbar consistent with home, loader glow is teal, tab/toggle colors unchanged (still brand violet/teal), service buttons show the gradient.
- A 404 page and the 500 page (`core/Templates/error-404.html`, `error-500.html`): white logo, no leftover `data-src-normal`/`data-src-rosa` attributes, navbar renders the same dark/glass style.

- [ ] **Step 4: Commit (only if Step 3 required fixes)**

If the walkthrough surfaced no changes, there is nothing to commit — Tasks 1-5 already captured everything. If it did require small fixes, stage exactly those files and commit:

```bash
git add <changed files>
git commit -m "style: fix QA findings from visual restyle walkthrough"
```
