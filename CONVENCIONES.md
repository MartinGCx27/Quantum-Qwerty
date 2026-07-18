# CONVENCIONES.md

> Este documento describe las convenciones **tal como existen hoy en el
> código** de quantumqwerty.com, verificadas directamente contra los
> archivos del repo — no son reglas aspiracionales. Donde el código es
> inconsistente, se muestra la mezcla real y se da una recomendación
> explícita para código nuevo, en vez de fingir una convención única que
> no existe. Sirve como referencia para cualquier desarrollador (o para
> mí en una sesión futura) que escriba código nuevo en este proyecto.

## 1. Naming

### 1.1 Python (backend)

| Elemento | Convención | Ejemplos reales |
|---|---|---|
| Funciones/vistas (base) | `snake_case` (estándar PEP8) | `index`, `services`, `error_500`, `error404_view`, `handling_500`, `handling_404`, `ia_solutions` |
| Funciones/vistas (excepción reciente) | `camelCase` | `contactUs`, `aboutUs` |
| Clases | `PascalCase` | `Contact` (modelo, `core/models.py`), `FormContact` (`core/forms.py`) |
| Constantes | `UPPER_SNAKE_CASE` | `SEEN_CHOICES`, `STATUS_CHOICES` |
| Campos de modelo | `snake_case`, sufijados con el dominio del modelo (no solo `name`/`email` a secas) | `id_contact`, `name_contact`, `lastname_contact`, `email_contact`, `phone_contact`, `status_contact` |

**Por qué la mezcla en vistas:** el proyecto empezó en `snake_case` (estándar
Python), pero el cliente pidió explícitamente renombrar `ContactUs`→`contactUs`
y confirmó `aboutUs` para alinear los nombres de **páginas/rutas públicas**
con `camelCase`. Esto es una decisión activa, no un descuido.

**Regla para código nuevo:** `snake_case` para lógica interna de Python
(helpers, utilidades, funciones que no representan una página); `camelCase`
específicamente para el par vista+nombre de URL cuando representan una
página pública, siguiendo el precedente de `contactUs`/`aboutUs`.

### 1.2 JavaScript (frontend)

| Elemento | Convención | Ejemplos reales |
|---|---|---|
| Funciones y variables | `camelCase` | `initCard`, `streamIn`, `refreshAllTriggers`, `reduceMotion`, `equalizeCardHeights` |
| Clases | `PascalCase` (con una excepción histórica) | `NavbarManager` ✓ — pero `animationsScroll` quedó en camelCase desde su creación original y no se corrigió |
| Declaración de variables | `var`, no `let`/`const` | Consistente en todo `static/js/`, incluso en archivos nuevos de esta sesión (`ia-solutions.js`, `motion.js`) — es el estilo establecido del proyecto, no legado a migrar |
| Nombres de archivo | `kebab-case` | `ia-solutions.js`, `scroll-section-services.js`, `carrousel-services.js`, `update-icons-scroll.js` |
| Módulos ES (`import`/`export`) | Solo donde es necesario, no por defecto | La mayoría de los scripts son IIFEs planos (`(function () { 'use strict'; ... })()`) sin import/export; solo `qq-functions.js` exporta clases consumidas por otros scripts vía `<script type="module">` |

**Regla para código nuevo:** `camelCase` para todo excepto nombres de
archivo (`kebab-case`); usar `var` para mantener consistencia con el resto
del código (no introducir `let`/`const` a medias); envolver cada script en
un IIFE con `'use strict'` salvo que necesite exportar algo a otros
scripts, en cuyo caso usar `type="module"` + `import`/`export` explícito.

### 1.3 Nombres de URL y rutas Django

Ver tabla completa en `core/urls.py`. Patrón real:

```python
path('', views.index, name='index'),
path('contactUs/', views.contactUs, name='contactUs'),
path('aboutUs/', views.aboutUs, name='about'),          # nombre de URL no coincide con el path (legacy)
path('services', views.services, name='services'),      # sin slash final (inconsistencia menor, no corregida)
path('artificialInteligence/', views.ia_solutions, name='ia_solutions'),
```

**Regla para rutas nuevas:** path en `camelCase` con slash final
(`nombrePagina/`), nombre de URL (`name=`) igual al nombre de la vista.

### 1.4 CSS

| Elemento | Convención | Ejemplos reales |
|---|---|---|
| Clases | `kebab-case`, prefijadas por componente/sección | `.ia-card`, `.ia-card-detail-inner`, `.ia-card-toggle`, `.omnivendia-feature`, `.omnivendia-plans` |
| Variables CSS (custom properties) | `kebab-case`, prefijadas por marca | `--qq-purple`, `--qq-teal`, `--qq-gradient-bg`, `--ia-signal` (única excepción de color fuera de paleta, ver `docs/saas-context/BRANDING.md`) |

No es BEM estricto (no hay `__`/`--` de modificador) — es descriptivo,
plano, unido por guiones.

### 1.5 Archivos y carpetas de templates

**Mezcla real, sin convención única:** `ia-solutions.html`, `error-404.html`,
`starter-page.html` (kebab-case) conviven con `aboutUs.html`, `contactUs.html`
(camelCase). Mismo patrón mixto en subcarpetas de `includes/`: `home/`
(minúscula), `IA/` (sigla en mayúsculas), `OurServices/` (PascalCase en
inglés). Ver sección 2 para el detalle completo y la recomendación.

## 2. Estructura de carpetas

```
QUANTUM QWERTY/
├── Quantum_qwerty/          # Proyecto Django: settings.py, urls.py raíz, wsgi.py, asgi.py
├── core/                    # La única app Django — TODA la lógica del sitio vive aquí
│   ├── models.py            # Modelos (hoy: solo Contact)
│   ├── forms.py             # ModelForms (hoy: solo FormContact)
│   ├── views.py             # Vistas basadas en función, una por página
│   ├── urls.py               # Rutas de la app
│   ├── admin.py
│   ├── tests.py
│   └── Templates/           # OJO: mayúscula — así está declarado en TEMPLATES.DIRS
│       ├── *.html            # Una página por archivo, sin herencia salvo starter-page.html
│       ├── starter-page.html  # Base que SÍ se extiende (navbar, footer, bloques)
│       ├── home/              # Carpeta legacy/huérfana — ver nota abajo
│       └── includes/          # Fragmentos incluidos vía {% include %}, agrupados por página/sección
│           ├── home/           # Secciones del home (about-us, services, challenges, slider, hyper-jump)
│           ├── IA/              # Secciones de la página de Inteligencia Artificial
│           └── OurServices/     # Secciones de /services
├── static/                  # Fuente de los assets — lo que se edita
│   ├── css/                  # Una hoja por página + main.css global con los tokens de marca
│   ├── js/                    # Módulos vanilla JS, sin bundler, uno por dominio de funcionalidad
│   ├── img/  font/  video/
├── staticfiles/              # SALIDA de `collectstatic` — no se edita a mano, se regenera
├── docs/
│   └── saas-context/         # Contexto para el futuro proyecto del SaaS OmnivendIA (gitignored)
├── qqvenv/                    # Entorno virtual (gitignored)
└── manage.py, requirements.txt, .env, CLAUDE.md, CONVENCIONES.md
```

**Regla para decidir dónde vive un archivo nuevo:**
- ¿Es una página completa? → `core/Templates/<nombre>.html`.
- ¿Es una sección/fragmento de una página, incluido vía `{% include %}`?
  → `core/Templates/includes/<carpeta-de-la-página>/<nombre>.html`.
- ¿Es CSS/JS/imagen? → la subcarpeta correspondiente de `static/`, nunca
  directo en la raíz de `static/`.
- **Nunca editar nada dentro de `staticfiles/` a mano** — es el resultado
  de `python manage.py collectstatic`, se sobreescribe.

**Inconsistencia real a tener en cuenta (no corregida, documentada tal
cual):** no hay una sola convención de mayúsculas/minúsculas para las
subcarpetas de `includes/` — es una mezcla orgánica (`home` minúscula,
`IA` en mayúsculas, `OurServices` en PascalCase-inglés). **Para carpetas
nuevas: usar minúscula simple**, consistente con `static/`, en vez de
continuar esa mezcla.

**Carpeta huérfana encontrada:** `core/Templates/home/challenges.html`
existe fuera de `includes/`, con contenido desactualizado y sin ninguna
referencia real en el código — remanente muerto de una reorganización
anterior. No usar como referencia; el archivo vigente es
`core/Templates/includes/home/challenges.html`.

## 3. Stack tecnológico

| Capa | Tecnología | Versión | Para qué se usa |
|---|---|---|---|
| Lenguaje backend | Python | 3.13.5 | — |
| Framework backend | Django | **5.2.1** (ver nota) | Framework principal — vistas, templates, ORM, forms |
| Base de datos (prod) | MySQL | vía `mysqlclient`/`PyMySQL` | Persistencia en producción |
| Base de datos (dev) | SQLite | `db.sqlite3` | Desarrollo local |
| Config de entorno | `django-environ` | 0.11.2 | Lee variables de `.env` (`SECRET_KEY`, `DEBUG`, credenciales, etc.) |
| Servir estáticos en prod | WhiteNoise | 6.9.0 | `CompressedManifestStaticFilesStorage` |
| Servidor WSGI | gunicorn | 23.0.0 | Proceso de producción |
| Forms | `django-betterforms` | 2.0.0 | — |
| UI/Bootstrap | `django-bootstrap5` | 24.3 | — |
| CSS framework (CDN) | Bootstrap | 5.3.6 | Grid, componentes base |
| Iconos (CDN) | Bootstrap Icons | 1.13.1 | Íconos de navbar, cards |
| Animaciones CSS (CDN) | Animate.css | 4.1.1 | Motion language "de producción" del sitio (`animate__fadeIn`, `slideInLeft`, `pulse`, `heartBeat`, etc.) |
| Scroll reveal (CDN) | AOS | 2.3.4 | `data-aos="fade-up"` en secciones estáticas |
| 3D/WebGL (CDN) | Three.js | r128 | Efectos gooey de las cards de "Nuestros Desafíos" |
| Animación JS (CDN) | GSAP + ScrollTrigger | 3.12.5 | Motion avanzado: parallax, pin de scroll, reveals de la página de IA |
| reCAPTCHA | Google reCAPTCHA | v2 | Validación del formulario de contacto |
| Email | Gmail SMTP | — | Envío de notificaciones del formulario de contacto |

**Nota sobre la versión de Django:** el `CLAUDE.md` de este repo describe
el proyecto como "Django 4.2", pero `requirements.txt` y el entorno
activo confirman **Django 5.2.1** instalado y en uso — la descripción
existente parece desactualizada.

Sin bundler ni npm en el frontend del sitio — todo JS/CSS es vanilla,
servido directo, dependencias de terceros vía CDN.

## 4. Patrones de código

- **Vistas basadas en función**, una por página, sin class-based views.
  El contenido de marketing (ej. la lista `ia_services` en
  `views.py:ia_solutions`) a veces vive **hardcodeado en la vista** como
  listas de diccionarios, no en la base de datos — el contenido operativo
  real (formularios de contacto) sí usa modelos.
- **Manejo de errores en AJAX:** respuesta JSON con forma consistente
  `{'success': bool, 'errors': {...}}`, con *early returns* (guard
  clauses) en vez de anidar el flujo — ver `contactUs` en `views.py` como
  referencia de patrón (valida método+header AJAX → valida form → valida
  reCAPTCHA → guarda → responde).
- **Comentarios explican el PORQUÉ, no el QUÉ** — de una decisión no
  obvia (por qué un `!important`, por qué un refresh en un punto
  específico), no una descripción de lo que ya es obvio por el código.
- **Firma de autor en comentarios (`-LGS`, `-Memix`, `-Fer`, `-Zox`):**
  patrón real y frecuente en código más antiguo (`views.py`,
  `qq-functions.js`) — cada desarrollador firmaba sus comentarios con sus
  iniciales. **No es una regla a seguir obligatoriamente en código nuevo**
  (el código de sesiones recientes, incluido el trabajo asistido por IA,
  no lo continuó) — se documenta como patrón histórico observado, no como
  convención vigente.
- **JS: guard universal de `prefers-reduced-motion`.** Todo módulo de
  animación (`motion.js`, `ia-solutions.js`) empieza revisando
  `window.matchMedia('(prefers-reduced-motion: reduce)').matches` y hace
  `return` inmediato si es verdadero o si GSAP/ScrollTrigger no están
  disponibles — la página debe funcionar sin JS de animación (ej. el
  acordeón de servicios usa `<details>` nativo, funcional sin JS).
- **JS: inicialización consistente.** Cada módulo revisa
  `document.readyState === 'loading'` y usa `DOMContentLoaded` o corre
  inmediato si el DOM ya cargó — patrón repetido en todos los scripts de
  animación.
- **Si un elemento de UI puede cambiar de alto en tiempo real** (texto que
  se escribe progresivamente, contenido async, etc.), la solución
  establecida en este proyecto es **reservar de antemano el alto máximo
  posible** (`min-height` compartido, medido de todas las variantes al
  cargar) en vez de refrescar/recalcular repetidamente — ver
  `equalizeCardHeights`/`equalizeTabHeights` en `ia-solutions.js` y
  `carrousel-services.js` como referencia.
- **Metodología de diagnóstico:** medir con Playwright antes de asumir la
  causa de un bug visual/de layout (`getBoundingClientRect`,
  `getComputedStyle`, introspección de `ScrollTrigger.getAll()`) — no es
  parte del stack de producción, es la técnica usada para depurar bugs de
  animación/scroll durante el desarrollo.

## 5. Git

### Nombres de branch

**Convención vigente (confirmada en el trabajo reciente):**
`feature/<descripción-en-kebab-case>` — ej. `feature/ia-motion-redesign`,
`feature/ia-solutions-page`.

Historial más antiguo es inconsistente (`ClaudePrev`, `fluid_last`,
`footChallNative`, `footJs`, `gooey-effect`, `temp`) — no se sigue
usando ese estilo; `feature/kebab-case` es la convención a seguir para
ramas nuevas.

### Mensajes de commit

**Convención vigente: [Conventional Commits](https://www.conventionalcommits.org/)**
— prefijo + dos puntos + resumen en tiempo presente/imperativo,
frecuencia real observada en el historial reciente:

| Prefijo | Uso |
|---|---|
| `fix:` | Corrección de un bug (el más frecuente) |
| `feat:` | Funcionalidad nueva |
| `style:` | Cambios puramente visuales/CSS sin cambiar comportamiento |
| `docs:` | Documentación (planes, specs, este mismo archivo) |
| `refactor:` | Reestructurar código sin cambiar comportamiento externo |
| `chore:` | Mantenimiento (dependencias, `.gitignore`, limpieza) |

El cuerpo del commit (debajo del resumen) suele explicar la causa raíz
del bug o la razón de la decisión, no solo listar los archivos tocados —
seguir ese mismo nivel de detalle en commits nuevos.

Historial más antiguo (previo a esta convención) no sigue este formato
(mensajes libres, a veces con iniciales de autor al final, ej. `-LGS`,
`-Memix`) — no se corrigió retroactivamente; la convención de Conventional
Commits aplica hacia adelante, no como reescritura de historia.
