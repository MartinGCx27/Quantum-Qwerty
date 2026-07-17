# Página "Inteligencia Artificial" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a new page at `/inteligencia-artificial/` presenting Quantum Qwerty's AI services (n8n automations, chatbots, AI content generation, ComfyUI generative AI) and the OmnivendIA SaaS product, reachable from a highlighted navbar link and a new home page banner.

**Architecture:** A new Django view/URL/template following the existing `services()`/`services.html` pattern (extends `starter-page.html`, no template inheritance beyond that one level). Content is split into three includes (`includes/IA/hero.html`, `services-ia.html`, `omnivendia.html`) mirroring the existing `includes/home/*` and `includes/OurServices/*` convention. The 4 AI-service cards use native `<details>/<summary>` for a fully-functional, accessible baseline (works with zero JS), progressively enhanced by a new `ia-solutions.js` (GSAP-based: single-open accordion, fade-in, and a "stream-in" text reveal) — enhancement is skipped entirely under `prefers-reduced-motion`. A single new CSS custom property, `--ia-signal`, is the one deliberately-approved off-brand accent, used only for the stream-in cursor and a pulsing "active" dot.

**Tech Stack:** Django templates (no bundler), vanilla CSS/JS, GSAP 3.12.5 (already on CDN, not yet loaded on `starter-page.html`), AOS 2.3.4 (already loaded on `starter-page.html`), Bootstrap 5.3.6.

## Global Constraints

- No build step / bundler — all JS stays hand-written vanilla, loaded via `<script>` tags.
- No new npm/CDN dependencies beyond adding the already-used GSAP 3.12.5 CDN script to this page (it's already used elsewhere in the site, just not yet on `starter-page.html`-based pages).
- All colors must come from the existing Brand Book tokens in `static/css/main.css:root` (`--qq-purple`, `--qq-navy`, `--qq-pink`, `--qq-teal`, `--qq-neutral`, `--qq-gradient-bg`, `--qq-gradient-cta`, and derived dark tones) — **except** one approved new token, `--ia-signal: #F72585`, used only for the stream-in cursor and the OmnivendIA pulsing dot (never for backgrounds, borders, or buttons).
- No functional SaaS integration (no Chatwoot/WhatsApp API calls) — the OmnivendIA section is presentation/marketing content only.
- This project has no frontend test runner. Verification for CSS/JS/template tasks is (a) grep checks for mechanical sanity, and (b) manual browser verification via `python manage.py runserver`, per this repo's established UI-change convention (see the Fase 1 visual-restyle plan). The one piece of real backend logic (the new view/URL) gets an actual Django test via `python manage.py test core`.
- Respect `prefers-reduced-motion`: all custom motion (stream-in, hover lift, GSAP fade) must no-op under it; the underlying `<details>` accordion must remain fully functional either way.

---

### Task 1: Route, view, and page skeleton

**Files:**
- Modify: `core/urls.py`
- Modify: `core/views.py`
- Modify: `core/tests.py`
- Create: `core/Templates/ia-solutions.html`

**Interfaces:**
- Produces: URL name `ia_solutions` (path `inteligencia-artificial/`), view function `views.ia_solutions`, template `ia-solutions.html` with a `{% block content %}` that later tasks append includes into.

- [ ] **Step 1: Write the failing test**

Append to `core/tests.py`:

```python
from django.test import TestCase
from django.urls import reverse


class IaSolutionsViewTests(TestCase):
    def test_ia_solutions_returns_200(self):
        response = self.client.get(reverse('ia_solutions'))
        self.assertEqual(response.status_code, 200)

    def test_ia_solutions_uses_expected_template(self):
        response = self.client.get(reverse('ia_solutions'))
        self.assertTemplateUsed(response, 'ia-solutions.html')
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `python manage.py test core.tests.IaSolutionsViewTests`
Expected: FAIL — `NoReverseMatch` (`ia_solutions` is not a registered URL name yet).

- [ ] **Step 3: Add the URL route**

Current `core/urls.py`:

```python
from django.urls import path
from . import views
urlpatterns = [
        path('', views.index, name='index'),
        path('contactUs/', views.contactUs, name='contactUs'),
        path('aboutUs/', views.aboutUs, name='about'),
        path('services', views.services, name='services'),
        path('error500/', views.error_500, name='error500'),
        path('error404/', views.error404_view, name='error 404'),
    ]
```

Replace with:

```python
from django.urls import path
from . import views
urlpatterns = [
        path('', views.index, name='index'),
        path('contactUs/', views.contactUs, name='contactUs'),
        path('aboutUs/', views.aboutUs, name='about'),
        path('services', views.services, name='services'),
        path('inteligencia-artificial/', views.ia_solutions, name='ia_solutions'),
        path('error500/', views.error_500, name='error500'),
        path('error404/', views.error404_view, name='error 404'),
    ]
```

- [ ] **Step 4: Add the view function**

Add to `core/views.py`, right after the `services` view:

```python
def ia_solutions(request):
    return render(request, 'ia-solutions.html')
```

- [ ] **Step 5: Create the page skeleton template**

Create `core/Templates/ia-solutions.html`:

```html
{% extends 'starter-page.html' %}
{% load static %}
{% block title %}Inteligencia Artificial{% endblock %}

{% block content %}
<link href="{% static 'css/ia-solutions.css' %}" rel="stylesheet">
{% endblock %}
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `python manage.py test core.tests.IaSolutionsViewTests`
Expected: `OK` (2 tests pass).

- [ ] **Step 7: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/inteligencia-artificial/`.
Expected: page loads with no server error, showing the standard navbar/footer from `starter-page.html` and an otherwise empty content area.

- [ ] **Step 8: Commit**

```bash
git add core/urls.py core/views.py core/tests.py core/Templates/ia-solutions.html
git commit -m "feat: add empty /inteligencia-artificial/ page skeleton with route and test"
```

---

### Task 2: Highlighted navbar link

**Files:**
- Modify: `static/css/main.css`
- Modify: `core/Templates/index.html:73-79`
- Modify: `core/Templates/starter-page.html:80-86`

**Interfaces:**
- Consumes: `ia_solutions` URL name (Task 1), `--qq-gradient-cta` / `--qq-purple-dark` tokens (existing).
- Produces: CSS class `.ia-nav-highlight`, reused by nothing else.

- [ ] **Step 1: Confirm the nav-link block to extend**

Run: `grep -n "Contactanos" core/Templates/index.html core/Templates/starter-page.html`
Expected: one match per file, inside the `<li class="nav-item ...">` for the Contact link.

- [ ] **Step 2: Add the highlighted link to `index.html`**

Current (`core/Templates/index.html:73-79`):

```html
          <li class="nav-item d-flex align-items-center">
            <a href="{% url 'contactUs' %}" class="nav-link d-flex align-items-center">
              <img class="nav-icon" src="{% static 'img/contact-icon.png' %}" alt="Contactanos"
                style="margin-right: 6px;" />
              Contactanos
            </a>
          </li>
```

Replace with:

```html
          <li class="nav-item d-flex align-items-center">
            <a href="{% url 'contactUs' %}" class="nav-link d-flex align-items-center">
              <img class="nav-icon" src="{% static 'img/contact-icon.png' %}" alt="Contactanos"
                style="margin-right: 6px;" />
              Contactanos
            </a>
          </li>
          <li class="nav-item d-flex align-items-center">
            <a href="{% url 'ia_solutions' %}" class="nav-link ia-nav-highlight d-flex align-items-center">
              Inteligencia Artificial
            </a>
          </li>
```

- [ ] **Step 3: Add the same link to `starter-page.html`**

Current (`core/Templates/starter-page.html:80-86`):

```html
        <li class="nav-item d-flex align-items-center">
          <a href="{% url 'contactUs' %}" class="nav-link d-flex align-items-center">
            <img class="nav-icon" src="{% static 'img/contact-icon.png' %}" alt="Contactanos"
              style="margin-right: 6px;" />
            Contactanos
          </a>
        </li>
```

Replace with:

```html
        <li class="nav-item d-flex align-items-center">
          <a href="{% url 'contactUs' %}" class="nav-link d-flex align-items-center">
            <img class="nav-icon" src="{% static 'img/contact-icon.png' %}" alt="Contactanos"
              style="margin-right: 6px;" />
            Contactanos
          </a>
        </li>
        <li class="nav-item d-flex align-items-center">
          <a href="{% url 'ia_solutions' %}" class="nav-link ia-nav-highlight d-flex align-items-center">
            Inteligencia Artificial
          </a>
        </li>
```

- [ ] **Step 4: Add the highlight styling**

Add to `static/css/main.css`, right after the `.nav-icon` rule block (after the `.navIcons:hover` rule, before `.custom-navbar`):

```css
.ia-nav-highlight {
  background: var(--qq-gradient-cta);
  color: var(--qq-purple-dark) !important;
  padding: 0.4rem 1rem;
  border-radius: 999px;
  font-weight: 700;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.ia-nav-highlight:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
  color: var(--qq-purple-dark) !important;
}

.ia-nav-highlight::before {
  display: none;
}
```

- [ ] **Step 5: Verify both templates reference the new URL name**

Run: `grep -rn "ia_solutions" core/Templates/index.html core/Templates/starter-page.html`
Expected: one match in each file.

- [ ] **Step 6: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/` and `http://localhost:8000/services`.
Expected: on both pages, a pill-shaped "Inteligencia Artificial" link (gradient pink→teal background) appears after "Contactanos" in the navbar, distinct from the plain nav-links, and clicking it navigates to `/inteligencia-artificial/`.

- [ ] **Step 7: Commit**

```bash
git add static/css/main.css core/Templates/index.html core/Templates/starter-page.html
git commit -m "feat: add highlighted Inteligencia Artificial navbar link"
```

---

### Task 3: Home featured banner card

**Files:**
- Modify: `static/css/main.css`
- Modify: `core/Templates/includes/home/services.html`

**Interfaces:**
- Consumes: `ia_solutions` URL name (Task 1), existing `.services-button-2 liquid-2` component (already styled).
- Produces: CSS class `.ia-home-banner`, reused by nothing else.

- [ ] **Step 1: Confirm the insertion point**

Run: `grep -n "Card 6" core/Templates/includes/home/services.html`
Expected: one match, right before the closing `</div>` of the last card.

- [ ] **Step 2: Add the banner markup**

Current (`core/Templates/includes/home/services.html:79-91`, end of "Card 6"):

```html
      <!-- Card 6 -->
      <div class="card card-services-2 col-12 col-md-6 col-lg-4" style="width: 18rem;">
        <img src="{% static 'img/consultancy-services.jpg' %}" class="card-img-top" id="consultancy-img-services" alt="Persona explicando un proceso de consultoría digital">
        <div class="card-body">
          <h2 class="title-card-services">Consultoría y Optimización Digital</h2>
          <p class="card-text">Consultoría especializada para mejorar procesos empresariales, automatizar tareas recurrentes y potenciar resultados digitales.</p>
        </div>
        <a href="{% url 'services' %}" class="services-hv click-btn btn-style504">
          <button class="services-button-2 liquid-2">
            <span class="span-services">Ver más</span>
          </button>
        </a>
      </div>
    </div>
  </div>
</section>
```

Replace with:

```html
      <!-- Card 6 -->
      <div class="card card-services-2 col-12 col-md-6 col-lg-4" style="width: 18rem;">
        <img src="{% static 'img/consultancy-services.jpg' %}" class="card-img-top" id="consultancy-img-services" alt="Persona explicando un proceso de consultoría digital">
        <div class="card-body">
          <h2 class="title-card-services">Consultoría y Optimización Digital</h2>
          <p class="card-text">Consultoría especializada para mejorar procesos empresariales, automatizar tareas recurrentes y potenciar resultados digitales.</p>
        </div>
        <a href="{% url 'services' %}" class="services-hv click-btn btn-style504">
          <button class="services-button-2 liquid-2">
            <span class="span-services">Ver más</span>
          </button>
        </a>
      </div>

      <div class="ia-home-banner col-12" data-aos="fade-up">
        <div class="ia-home-banner-text">
          <h3>Soluciones de Inteligencia Artificial</h3>
          <p>Automatizaciones, chatbots, generación de contenido y nuestro propio sistema de venta con IA: OmnivendIA.</p>
        </div>
        <a href="{% url 'ia_solutions' %}" class="services-hv">
          <button class="services-button liquid">
            <span class="span-services">Ver más</span>
          </button>
        </a>
      </div>
    </div>
  </div>
</section>
```

- [ ] **Step 3: Add the banner styling**

Add to `static/css/main.css`, right after the closing brace of `.card-services-2` (the rule that sets `background: var(--qq-gradient-cta); box-shadow: #E8A9D8 ...; color: #000000 !important;`):

```css
.ia-home-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  background: var(--qq-gradient-bg);
  border: 2px solid var(--qq-teal);
  border-radius: 16px;
  padding: 2rem;
  margin: 2rem auto 4.125rem;
  max-width: 1100px;
}

.ia-home-banner-text h3 {
  color: var(--qq-teal);
  margin-bottom: 0.5rem;
}

.ia-home-banner-text p {
  margin: 0;
  max-width: 560px;
}

@media (max-width: 576px) {
  .ia-home-banner {
    flex-direction: column;
    text-align: center;
  }
}
```

- [ ] **Step 4: Verify the banner references the new URL**

Run: `grep -n "ia_solutions" core/Templates/includes/home/services.html`
Expected: one match.

- [ ] **Step 5: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/`, scroll to "Nuestros servicios".
Expected: below the 6 existing cards, a full-width banner reading "Soluciones de Inteligencia Artificial" with a teal-bordered dark background and a "Ver más" button that navigates to `/inteligencia-artificial/`.

- [ ] **Step 6: Commit**

```bash
git add static/css/main.css core/Templates/includes/home/services.html
git commit -m "feat: add Inteligencia Artificial banner card to home services section"
```

---

### Task 4: Hero section

**Files:**
- Create: `core/Templates/includes/IA/hero.html`
- Create: `static/css/ia-solutions.css`
- Modify: `core/Templates/ia-solutions.html`

**Interfaces:**
- Consumes: `--qq-gradient-bg` (existing), `.hero-blob`/`.hero-blob-1`/`.hero-blob-2`/`.hero-blob-3` (existing, defined in `main.css` for the home hero — reused as-is, not redefined).
- Produces: CSS class `.ia-hero`, `.ia-hero-content` — consumed only within this file; `static/css/ia-solutions.css` is the file every later task in this plan appends to.

- [ ] **Step 1: Confirm the reusable blob classes exist**

Run: `grep -n "hero-blob-1\|hero-blob-2\|hero-blob-3" static/css/main.css`
Expected: 2 matches each (definition + no duplicate), from the Fase 1 hero work.

- [ ] **Step 2: Create the hero include**

Create `core/Templates/includes/IA/hero.html`:

```html
{% load static %}
<section class="ia-hero">
  <div class="hero-blob hero-blob-1"></div>
  <div class="hero-blob hero-blob-2"></div>
  <div class="hero-blob hero-blob-3"></div>
  <div class="ia-hero-content" data-aos="fade-up">
    <h1>Inteligencia Artificial que trabaja para tu negocio</h1>
    <p>Automatizamos, conversamos y vendemos con IA — desde flujos de trabajo hasta un sistema propio de ventas multicanal.</p>
  </div>
</section>
```

- [ ] **Step 3: Create the page stylesheet with the hero rules**

Create `static/css/ia-solutions.css`:

```css
/* ---- Hero ---- */
.ia-hero {
  position: relative;
  overflow: hidden;
  background: var(--qq-gradient-bg);
  padding: 140px 20px 80px;
  text-align: center;
}

.ia-hero-content {
  position: relative;
  z-index: 2;
  max-width: 720px;
  margin: 0 auto;
}

.ia-hero-content h1 {
  color: var(--qq-neutral);
  margin-bottom: 1rem;
}

.ia-hero-content p {
  color: var(--qq-neutral);
  font-size: 1.1rem;
}
```

- [ ] **Step 4: Include the hero in the page**

Current (`core/Templates/ia-solutions.html`):

```html
{% extends 'starter-page.html' %}
{% load static %}
{% block title %}Inteligencia Artificial{% endblock %}

{% block content %}
<link href="{% static 'css/ia-solutions.css' %}" rel="stylesheet">
{% endblock %}
```

Replace with:

```html
{% extends 'starter-page.html' %}
{% load static %}
{% block title %}Inteligencia Artificial{% endblock %}

{% block content %}
<link href="{% static 'css/ia-solutions.css' %}" rel="stylesheet">
{% include 'includes/IA/hero.html' %}
{% endblock %}
```

- [ ] **Step 5: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/inteligencia-artificial/`.
Expected: a hero section with the diagonal navy→violet gradient background, three soft blurred color blobs, and the headline/subhead text, matching the visual language of the home hero.

- [ ] **Step 6: Commit**

```bash
git add core/Templates/includes/IA/hero.html static/css/ia-solutions.css core/Templates/ia-solutions.html
git commit -m "feat: add hero section to Inteligencia Artificial page"
```

---

### Task 5: Servicios de IA — content and accordion markup (no JS yet)

**Files:**
- Modify: `core/views.py`
- Create: `core/Templates/includes/IA/services-ia.html`
- Modify: `static/css/ia-solutions.css`
- Modify: `core/Templates/ia-solutions.html`

**Interfaces:**
- Consumes: none from earlier tasks besides the page shell.
- Produces: context variable `ia_services` (list of dicts with keys `title`, `summary`, `que_hacemos`, `como_lo_hacemos`, `beneficios`), consumed only by `services-ia.html`. CSS classes `.ia-card`, `.ia-card-toggle`, `.ia-card-title`, `.ia-card-summary`, `.ia-card-icon`, `.ia-card-detail-inner` — `.ia-card` and `.ia-card-detail-inner` are also targeted by Task 6's JS.

Uses native `<details>`/`<summary>` so the accordion works with zero JavaScript (each card opens/closes independently, natively accessible) — Task 6 layers GSAP polish and single-open behavior on top.

- [ ] **Step 1: Add the `ia_services` context to the view**

Current (`core/views.py`, the `ia_solutions` view added in Task 1):

```python
def ia_solutions(request):
    return render(request, 'ia-solutions.html')
```

Replace with:

```python
def ia_solutions(request):
    ia_services = [
        {
            'title': 'Automatizaciones con n8n',
            'summary': 'Conectamos tus herramientas y automatizamos procesos repetitivos sin que nadie tenga que hacerlo a mano.',
            'que_hacemos': 'Diseñamos flujos de automatización con n8n que conectan tus aplicaciones, formularios, bases de datos y APIs, eliminando tareas manuales repetitivas.',
            'como_lo_hacemos': 'Mapeamos tus procesos actuales, identificamos los pasos automatizables y construimos flujos visuales que se ejecutan solos ante cada evento, sin depender de que alguien lo recuerde hacer.',
            'beneficios': 'Menos errores humanos, respuestas instantáneas y equipos que dedican su tiempo a decisiones, no a copiar y pegar información entre sistemas.',
        },
        {
            'title': 'Chatbots Inteligentes',
            'summary': 'Bots que atienden, responden y venden por ti, las 24 horas, en el canal donde esté tu cliente.',
            'que_hacemos': 'Creamos chatbots con IA que atienden consultas, califican clientes potenciales y acompañan el proceso de venta en WhatsApp, redes sociales y tu sitio web.',
            'como_lo_hacemos': 'Entrenamos al bot con la información real de tu negocio y definimos en qué momento debe escalar la conversación a una persona, para que nunca se sienta robótico cuando importa.',
            'beneficios': 'Atención inmediata a cualquier hora, más conversaciones atendidas al mismo tiempo, y un equipo humano que solo interviene donde realmente aporta valor.',
        },
        {
            'title': 'Generación de Contenido con IA',
            'summary': 'Contenido para redes sociales creado y programado con IA, sin que tengas que sentarte a producirlo cada semana.',
            'que_hacemos': 'Generamos publicaciones, copys y piezas visuales para tus redes sociales con IA, y automatizamos su publicación según el calendario que definamos juntos.',
            'como_lo_hacemos': 'Partimos de tu identidad de marca y tono de comunicación, generamos variaciones de contenido y las programamos directamente en tus plataformas, sin depender de que alguien lo suba manualmente cada vez.',
            'beneficios': 'Presencia constante en redes sin contratar un equipo de contenido completo, y más tiempo para enfocarte en atender lo que ese contenido genera: mensajes y ventas.',
        },
        {
            'title': 'IA Generativa (ComfyUI)',
            'summary': 'Imágenes y piezas visuales generadas con IA, adaptadas a tu marca, sin depender de un banco de imágenes genérico.',
            'que_hacemos': 'Usamos ComfyUI para generar imágenes y piezas gráficas personalizadas, desde material publicitario hasta variaciones de producto, entrenadas para respetar tu identidad visual.',
            'como_lo_hacemos': 'Construimos flujos de generación específicos para tu marca, controlando estilo, composición y consistencia entre piezas, en vez de depender de resultados genéricos de una IA pública.',
            'beneficios': 'Contenido visual a la medida, más rápido y a menor costo que una producción tradicional, sin perder consistencia de marca.',
        },
    ]
    return render(request, 'ia-solutions.html', {'ia_services': ia_services})
```

- [ ] **Step 2: Create the services-ia include**

Create `core/Templates/includes/IA/services-ia.html`:

```html
{% load static %}
<section id="servicios-ia" class="section ia-services">
  <h2 data-aos="fade-up">Servicios de Inteligencia Artificial</h2>
  <div class="ia-cards-grid">
    {% for servicio in ia_services %}
    <details class="ia-card" data-aos="fade-up" data-aos-delay="{% cycle '0' '100' '200' '300' %}">
      <summary class="ia-card-toggle">
        <span class="ia-card-title">{{ servicio.title }}</span>
        <span class="ia-card-summary">{{ servicio.summary }}</span>
        <span class="ia-card-icon" aria-hidden="true">+</span>
      </summary>
      <div class="ia-card-detail-inner">
        <h3>¿Qué hacemos?</h3>
        <p data-stream>{{ servicio.que_hacemos }}</p>
        <h3>¿Cómo lo hacemos?</h3>
        <p data-stream>{{ servicio.como_lo_hacemos }}</p>
        <h3>Beneficios</h3>
        <p data-stream>{{ servicio.beneficios }}</p>
      </div>
    </details>
    {% endfor %}
  </div>
</section>
```

- [ ] **Step 3: Append the card styling**

Append to `static/css/ia-solutions.css`:

```css
/* ---- Servicios de IA ---- */
.ia-services {
  text-align: center;
  padding: 100px 20px;
}

.ia-cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2rem;
  max-width: 900px;
  margin: 3rem auto 0;
  text-align: left;
}

@media (max-width: 768px) {
  .ia-cards-grid {
    grid-template-columns: 1fr;
  }
}

.ia-card {
  background: var(--qq-gradient-bg);
  border: 2px solid var(--qq-teal);
  border-radius: 16px;
  overflow: hidden;
}

.ia-card-toggle {
  list-style: none;
  cursor: pointer;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  position: relative;
}

.ia-card-toggle::-webkit-details-marker {
  display: none;
}

.ia-card-toggle::marker {
  content: '';
}

.ia-card-title {
  font-family: "Geometr212-heavy";
  font-size: 1.25rem;
  color: var(--qq-teal);
}

.ia-card-summary {
  font-family: "Montserrat-regular";
  font-size: 0.95rem;
  opacity: 0.85;
  padding-right: 2rem;
  color: var(--qq-neutral);
}

.ia-card-icon {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  font-size: 1.5rem;
  color: var(--qq-teal);
  transition: transform 0.3s ease;
}

.ia-card[open] .ia-card-icon {
  transform: rotate(45deg);
}

.ia-card-detail-inner {
  padding: 0 1.5rem 1.5rem;
}

.ia-card-detail-inner h3 {
  font-size: 1rem;
  color: var(--qq-pink);
  margin-top: 1rem;
  margin-bottom: 0.4rem;
}

.ia-card-detail-inner h3:first-child {
  margin-top: 0;
}

.ia-card-detail-inner p {
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--qq-neutral);
}
```

- [ ] **Step 4: Include the services section in the page**

Current (`core/Templates/ia-solutions.html`):

```html
{% extends 'starter-page.html' %}
{% load static %}
{% block title %}Inteligencia Artificial{% endblock %}

{% block content %}
<link href="{% static 'css/ia-solutions.css' %}" rel="stylesheet">
{% include 'includes/IA/hero.html' %}
{% endblock %}
```

Replace with:

```html
{% extends 'starter-page.html' %}
{% load static %}
{% block title %}Inteligencia Artificial{% endblock %}

{% block content %}
<link href="{% static 'css/ia-solutions.css' %}" rel="stylesheet">
{% include 'includes/IA/hero.html' %}
{% include 'includes/IA/services-ia.html' %}
{% endblock %}
```

- [ ] **Step 5: Manual browser verification (works with JS disabled)**

Run: `python manage.py runserver`, open `http://localhost:8000/inteligencia-artificial/` in a browser with JavaScript disabled (DevTools → Cmd/Ctrl+Shift+P → "Disable JavaScript" in Chrome).
Expected: the 4 AI service cards render in a 2×2 grid (desktop) / stacked (mobile), each opens independently on click showing the 3-question detail — fully functional with zero JS, since `<details>` is native.

- [ ] **Step 6: Commit**

```bash
git add core/views.py core/Templates/includes/IA/services-ia.html static/css/ia-solutions.css core/Templates/ia-solutions.html
git commit -m "feat: add Servicios de IA accordion cards (native details, no JS yet)"
```

---

### Task 6: Servicios de IA — GSAP enhancement (single-open, fade, stream-in)

**Files:**
- Create: `static/js/ia-solutions.js`
- Modify: `static/css/main.css`
- Modify: `static/css/ia-solutions.css`
- Modify: `core/Templates/ia-solutions.html`

**Interfaces:**
- Consumes: `.ia-card` / `.ia-card-detail-inner` / `[data-stream]` (Task 5), GSAP global (loaded via CDN in this task).
- Produces: CSS custom property `--ia-signal` (Global Constraints token), CSS classes `.ia-stream-word`/`.ia-stream-cursor` — consumed only within this page.

- [ ] **Step 1: Add the `--ia-signal` token**

Current (`static/css/main.css`, inside the brand tokens `:root` block):

```css
  --qq-gradient-bg: linear-gradient(135deg, var(--qq-navy-dark) 0%, var(--qq-purple-dark) 55%, var(--qq-purple-deep) 100%);
  --qq-gradient-cta: linear-gradient(90deg, var(--qq-pink), var(--qq-teal));
}
```

Replace with:

```css
  --qq-gradient-bg: linear-gradient(135deg, var(--qq-navy-dark) 0%, var(--qq-purple-dark) 55%, var(--qq-purple-deep) 100%);
  --qq-gradient-cta: linear-gradient(90deg, var(--qq-pink), var(--qq-teal));

  /* Único acento fuera de paleta, aprobado con moderación para la página de IA:
     usado solo para el cursor del efecto "stream-in" y el punto pulsante de OmnivendIA. */
  --ia-signal: #F72585;
}
```

- [ ] **Step 2: Append the stream-in styling**

Append to `static/css/ia-solutions.css`:

```css
/* ---- Stream-in text effect (Servicios de IA detail reveal) ---- */
.ia-stream-word {
  display: inline-block;
  opacity: 0;
  animation: iaStreamWordIn 0.3s ease forwards;
}

@keyframes iaStreamWordIn {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ia-stream-cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  background: var(--ia-signal);
  margin-left: 2px;
  vertical-align: text-bottom;
  animation: iaCursorBlink 0.8s steps(1) infinite;
}

@keyframes iaCursorBlink {
  0%, 50% {
    opacity: 1;
  }
  50.01%, 100% {
    opacity: 0;
  }
}
```

- [ ] **Step 3: Create the enhancement script**

Create `static/js/ia-solutions.js`:

```javascript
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

  if (reduceMotion || typeof gsap === 'undefined') {
    return;
  }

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

      gsap.from(inner, { opacity: 0, y: -8, duration: 0.35, ease: 'power2.out' });
    });
  }

  function initHoverLift(selector) {
    document.querySelectorAll(selector).forEach(function (el) {
      var quickY = gsap.quickTo(el, 'y', { duration: 0.25, ease: 'power2.out' });
      el.addEventListener('mouseenter', function () { quickY(-4); });
      el.addEventListener('mouseleave', function () { quickY(0); });
    });
  }

  function init() {
    document.querySelectorAll('.ia-card').forEach(initCard);
    initHoverLift('.ia-card');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
```

- [ ] **Step 4: Load GSAP and the new script on the page**

Current (`core/Templates/ia-solutions.html`):

```html
{% extends 'starter-page.html' %}
{% load static %}
{% block title %}Inteligencia Artificial{% endblock %}

{% block content %}
<link href="{% static 'css/ia-solutions.css' %}" rel="stylesheet">
{% include 'includes/IA/hero.html' %}
{% include 'includes/IA/services-ia.html' %}
{% endblock %}
```

Replace with:

```html
{% extends 'starter-page.html' %}
{% load static %}
{% block title %}Inteligencia Artificial{% endblock %}

{% block content %}
<link href="{% static 'css/ia-solutions.css' %}" rel="stylesheet">
{% include 'includes/IA/hero.html' %}
{% include 'includes/IA/services-ia.html' %}
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="{% static 'js/ia-solutions.js' %}"></script>
{% endblock %}
```

- [ ] **Step 5: Verify the token and script wiring**

Run:
```bash
grep -c -- "--ia-signal" static/css/main.css
grep -n "ia-solutions.js" core/Templates/ia-solutions.html
```
Expected: first command outputs `1` or more; second outputs one match.

- [ ] **Step 6: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/inteligencia-artificial/` with JavaScript enabled.
Expected:
- Opening a card reveals its detail text word-by-word with a small pink blinking cursor at the end, which disappears once the text finishes.
- Opening a second card automatically closes the first (only one open at a time).
- Hovering a card lifts it slightly.
- Open DevTools → Rendering → "Emulate CSS media feature prefers-reduced-motion: reduce", reload: cards still open/close (native `<details>`), but with no stream-in and no hover lift.

- [ ] **Step 7: Commit**

```bash
git add static/js/ia-solutions.js static/css/main.css static/css/ia-solutions.css core/Templates/ia-solutions.html
git commit -m "feat: add GSAP stream-in and single-open accordion behavior to Servicios de IA"
```

---

### Task 7: OmnivendIA section

**Files:**
- Create: `core/Templates/includes/IA/omnivendia.html`
- Modify: `static/css/ia-solutions.css`
- Modify: `static/js/ia-solutions.js`
- Modify: `core/Templates/ia-solutions.html`

**Interfaces:**
- Consumes: `.services-button.liquid` (existing button component), `--ia-signal` (Task 6), `initHoverLift` helper (Task 6, extended to a new selector).
- Produces: nothing consumed elsewhere.

- [ ] **Step 1: Create the OmnivendIA include**

Create `core/Templates/includes/IA/omnivendia.html`:

```html
{% load static %}
<section id="omnivendia" class="section omnivendia">
  <div class="omnivendia-header" data-aos="fade-up">
    <span class="omnivendia-badge">
      <span class="ia-pulse-dot" aria-hidden="true"></span>
      Nuestro producto
    </span>
    <h2>OmnivendIA</h2>
    <p class="omnivendia-pitch">
      Una máquina de venta con IA.<br>
      Publica contenido que genera conversaciones, y bots que las atienden — en cualquier canal donde vendas.
    </p>
  </div>

  <div class="omnivendia-features" data-aos="fade-up">
    <div class="omnivendia-feature">
      <h3>Multicanal</h3>
      <p>WhatsApp, Messenger, Telegram, correo e Instagram, todo desde un mismo sistema.</p>
    </div>
    <div class="omnivendia-feature">
      <h3>Bandeja unificada</h3>
      <p>Todas las conversaciones de todos los canales, en una sola plataforma.</p>
    </div>
    <div class="omnivendia-feature">
      <h3>Takeover humano</h3>
      <p>Pausa el bot en cualquier momento y toma la conversación tú mismo.</p>
    </div>
    <div class="omnivendia-feature">
      <h3>Alertas inteligentes</h3>
      <p>Te avisamos cuando un cliente necesita atención humana — molestia, urgencia o una venta importante.</p>
    </div>
    <div class="omnivendia-feature">
      <h3>Clasificación de clientes</h3>
      <p>Etiquetas automáticas para saber en qué punto está cada conversación.</p>
    </div>
    <div class="omnivendia-feature">
      <h3>Contenido automatizado</h3>
      <p>El mismo sistema que genera tus publicaciones alimenta a los bots que atienden lo que esas publicaciones provocan.</p>
    </div>
  </div>

  <div class="omnivendia-plans" data-aos="fade-up">
    <div class="omnivendia-plan">
      <h3>Compra del sistema</h3>
      <p>Un solo pago. Instalamos el sistema y capacitamos a tu equipo para que lo operen de inmediato.</p>
    </div>
    <div class="omnivendia-plan">
      <h3>Suscripción mensual</h3>
      <p>Sin inversión inicial grande: pagas mes a mes mientras el sistema trabaja para ti.</p>
    </div>
    <div class="omnivendia-plan">
      <h3>Sin costo de instalación</h3>
      <p>Solo pagas un porcentaje de cada venta que el sistema genere para tu negocio.</p>
    </div>
  </div>

  <div class="omnivendia-closing" data-aos="fade-up">
    <p>Cada negocio vende distinto — hablemos de qué modelo se ajusta mejor al tuyo.</p>
    <a href="{% url 'contactUs' %}" class="services-hv">
      <button class="services-button liquid">
        <span class="span-services">Hablemos</span>
      </button>
    </a>
  </div>
</section>
```

- [ ] **Step 2: Append the OmnivendIA styling**

Append to `static/css/ia-solutions.css`:

```css
/* ---- OmnivendIA ---- */
.omnivendia {
  text-align: center;
  padding: 100px 20px;
}

.omnivendia-badge {
  display: inline-flex;
  align-items: center;
  background: rgba(var(--qq-purple-rgb), 0.35);
  border: 1px solid var(--qq-purple);
  border-radius: 999px;
  padding: 0.35rem 1rem;
  font-size: 0.85rem;
  color: var(--qq-teal);
  margin-bottom: 1rem;
}

.ia-pulse-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ia-signal);
  margin-right: 6px;
  animation: iaPulse 1.6s ease-in-out infinite;
}

@keyframes iaPulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(247, 37, 133, 0.5);
  }
  50% {
    box-shadow: 0 0 0 6px rgba(247, 37, 133, 0);
  }
}

.omnivendia-pitch {
  max-width: 640px;
  margin: 1rem auto 0;
  font-size: 1.1rem;
  color: var(--qq-neutral);
}

.omnivendia-features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  max-width: 1000px;
  margin: 3rem auto;
  text-align: left;
}

@media (max-width: 768px) {
  .omnivendia-features {
    grid-template-columns: 1fr;
  }
}

.omnivendia-feature {
  background: rgba(var(--qq-dark-accent-rgb), 0.35);
  border: 1px solid var(--qq-navy);
  border-radius: 12px;
  padding: 1.25rem;
}

.omnivendia-feature h3 {
  font-size: 1.05rem;
  color: var(--qq-teal);
  margin-bottom: 0.5rem;
}

.omnivendia-feature p {
  font-size: 0.9rem;
  line-height: 1.5;
  color: var(--qq-neutral);
}

.omnivendia-plans {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  max-width: 1000px;
  margin: 0 auto;
  text-align: left;
}

@media (max-width: 768px) {
  .omnivendia-plans {
    grid-template-columns: 1fr;
  }
}

.omnivendia-plan {
  background: var(--qq-gradient-cta);
  border-radius: 12px;
  padding: 1.5rem;
  color: var(--qq-purple-dark);
}

.omnivendia-plan h3 {
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
}

.omnivendia-plan p {
  font-size: 0.9rem;
  line-height: 1.5;
}

.omnivendia-closing {
  margin-top: 3rem;
}

.omnivendia-closing p {
  font-size: 1.05rem;
  margin-bottom: 1rem;
  color: var(--qq-neutral);
}

@media (prefers-reduced-motion: reduce) {
  .ia-pulse-dot {
    animation: none;
  }
}
```

- [ ] **Step 3: Extend the hover lift to the plan cards**

Current (`static/js/ia-solutions.js`, inside `init`):

```javascript
  function init() {
    document.querySelectorAll('.ia-card').forEach(initCard);
    initHoverLift('.ia-card');
  }
```

Replace with:

```javascript
  function init() {
    document.querySelectorAll('.ia-card').forEach(initCard);
    initHoverLift('.ia-card');
    initHoverLift('.omnivendia-plan');
  }
```

- [ ] **Step 4: Include the OmnivendIA section in the page**

Current (`core/Templates/ia-solutions.html`):

```html
{% extends 'starter-page.html' %}
{% load static %}
{% block title %}Inteligencia Artificial{% endblock %}

{% block content %}
<link href="{% static 'css/ia-solutions.css' %}" rel="stylesheet">
{% include 'includes/IA/hero.html' %}
{% include 'includes/IA/services-ia.html' %}
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="{% static 'js/ia-solutions.js' %}"></script>
{% endblock %}
```

Replace with:

```html
{% extends 'starter-page.html' %}
{% load static %}
{% block title %}Inteligencia Artificial{% endblock %}

{% block content %}
<link href="{% static 'css/ia-solutions.css' %}" rel="stylesheet">
{% include 'includes/IA/hero.html' %}
{% include 'includes/IA/services-ia.html' %}
{% include 'includes/IA/omnivendia.html' %}
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="{% static 'js/ia-solutions.js' %}"></script>
{% endblock %}
```

- [ ] **Step 5: Manual browser verification**

Run: `python manage.py runserver`, open `http://localhost:8000/inteligencia-artificial/`, scroll to "OmnivendIA".
Expected: badge with a small pulsing pink dot + "Nuestro producto", title "OmnivendIA", pitch paragraph, a 3×2 feature grid, 3 pricing-style plan cards (gradient pink→teal background), closing paragraph, and a "Hablemos" button that navigates to the contact page. Hovering a plan card lifts it slightly.

- [ ] **Step 6: Commit**

```bash
git add core/Templates/includes/IA/omnivendia.html static/css/ia-solutions.css static/js/ia-solutions.js core/Templates/ia-solutions.html
git commit -m "feat: add OmnivendIA product section to Inteligencia Artificial page"
```

---

### Task 8: Final sitewide QA pass

**Files:** none (verification only).

- [ ] **Step 1: Confirm no off-brand colors leaked beyond the approved exception**

Run:
```bash
grep -n "background:\s*#\|background-color:\s*#\|color:\s*#" static/css/ia-solutions.css
```
Expected: no matches other than the `#F72585`-based `--ia-signal` usages already reviewed in Tasks 6-7 (the rule check is manual: confirm every hex literal in the output traces back to `--ia-signal` or `rgba(247, 37, 133, ...)`, nothing else).

- [ ] **Step 2: Confirm the full test suite still passes**

Run: `python manage.py test core`
Expected: all tests pass, including `IaSolutionsViewTests` from Task 1.

- [ ] **Step 3: Full manual walkthrough**

Run: `python manage.py runserver`. In a browser, at both desktop and a mobile viewport width (DevTools device toolbar, ~375px):

- `/` (index): the new "Soluciones de Inteligencia Artificial" banner appears below the 6 service cards; the navbar shows the highlighted "Inteligencia Artificial" pill link.
- `/inteligencia-artificial/`: hero renders with gradient + blobs; all 4 Servicios de IA cards open/close correctly (only one at a time) with the stream-in effect; OmnivendIA section shows features, 3 plans, and the "Hablemos" CTA links to `/contactUs/`.
- `/services`: navbar still shows the highlighted link consistently (this page also extends `starter-page.html`).
- Toggle "Emulate CSS media feature prefers-reduced-motion: reduce" in DevTools and reload `/inteligencia-artificial/`: accordion still works, no stream-in, no pulsing dot, no hover lift.

- [ ] **Step 4: Commit (only if Step 1 or Step 3 required fixes)**

If the walkthrough surfaced no changes, there is nothing to commit — Tasks 1-7 already captured everything. If it did require small fixes, stage exactly those files and commit:

```bash
git add <changed files>
git commit -m "fix: QA findings from Inteligencia Artificial page walkthrough"
```
