# Página "Inteligencia Artificial" — Design Spec

## Contexto

El spec original de la Fase 1 (`2026-07-06-visual-restyle-design.md`) dejó fuera de alcance, como fases futuras:

- **Fase 2:** contenido de servicios de IA (automatizaciones n8n, chatbots, generación de contenido, IA generativa con ComfyUI).
- **Fase 3:** sección/página del SaaS propio (chatbot de venta por WhatsApp + generador/publicador de contenido, vía Chatwoot).

Este spec cubre ambas fases juntas, como **una sola página nueva** en vez de repartirlas en dos lugares distintos (p. ej. tabs sueltos en `/services/` + una página de producto separada). Razón: ambas cuentan la misma historia — "hacemos IA para ti" (servicios) y "construimos nuestro propio producto de IA" (el SaaS, como prueba de capacidad) — y separar esa historia en dos ubicaciones la diluye.

**Incluye:** una página nueva `/inteligencia-artificial/`, un enlace destacado en el navbar, y una card nueva en el home que enlaza a la página. Contenido nuevo (copy), estructura de página nueva, y sistema de motion específico para esta página.

**No incluye:** funcionalidad real del SaaS (no hay backend de Chatwoot, WhatsApp API, etc. — es contenido de presentación/marketing, tal como aclaraba el spec original), ni cambios a los 6 tabs existentes de `/services/`.

## 1. Alcance de contenido

### 1.1 Servicios de IA (4 líneas)

Cuatro cards, cada una con el mismo nivel de detalle (formato "¿Qué hacemos? / ¿Cómo? / Beneficios") que ya usan los servicios existentes en `content.html`, pero presentado en formato **card híbrida expandible** (ver sección 3) en vez de tabs:

1. Automatizaciones con n8n
2. Chatbots Inteligentes
3. Generación de Contenido con IA
4. IA Generativa (ComfyUI)

### 1.2 OmnivendIA (producto SaaS propio)

Nombre del producto: **OmnivendIA**.

Pitch central: una "máquina de venta con IA" — genera publicaciones de redes sociales que atraen mensajes, y bots que atienden esos mensajes, en cualquier canal donde el negocio venda.

Features a destacar (en tarjetas/íconos, no como Q&A):
- **Multicanal**: WhatsApp, Messenger, Telegram, correo, Instagram — un solo sistema para todos los canales de venta.
- **Bandeja unificada**: todas las conversaciones, de todos los canales, en una sola plataforma.
- **Takeover humano**: se puede pausar el bot en cualquier momento para que una persona tome el chat directamente.
- **Alertas inteligentes**: notifica cuando se necesita intervención humana (cliente molesto, venta importante, etc.).
- **Clasificación de clientes**: etiquetas automáticas por tipo/estado de chat.
- **Contenido automatizado**: generación y publicación de contenido en redes, integrada al mismo flujo que alimenta los bots de venta.

Modelos de negocio (mostrados como 3 tarjetas tipo "planes", sin importe de precio numérico ya que aún no está definido):
1. **Compra del sistema** — instalación y capacitación de personal incluidas, pago único.
2. **Suscripción mensual** — modelo recurrente.
3. **Sin costo de instalación** — comisión sobre cada venta generada por el sistema.

Después de las 3 tarjetas, un párrafo de cierre ("hablemos de qué modelo se ajusta a ti") + CTA a contacto. (Cómo se detecta/atribuye una venta para el modelo 3 es un problema de producto pendiente — no se expone en la página, no bloquea este spec.)

## 2. Estructura de la página

Nueva ruta: `path('inteligencia-artificial/', views.ia_solutions, name='ia_solutions')` en `core/urls.py`. Vista simple (sin contexto dinámico, igual que `services()`), template `core/Templates/ia-solutions.html` extendiendo `starter-page.html` (mismo patrón que `services.html`).

Secciones, en orden:

1. **Hero** — tesis de la página ("Inteligencia Artificial aplicada a tu negocio" o similar). Reutiliza `--qq-gradient-bg` + blobs difuminados (mismo tratamiento que el hero del home, Task 3 de la Fase 1), para que la página se sienta parte del mismo sitio desde el primer scroll.
2. **Servicios de IA** — grid 2×2 (desktop) de las 4 cards híbridas expandibles.
3. **OmnivendIA** — sección de producto destacado: intro (pitch), grid de features (con íconos), 3 tarjetas de modelo de negocio, párrafo de cierre + CTA.
4. **CTA final** — enlace a `ContactUs`, consistente con el resto del sitio.

### 2.1 Navegación

- **Navbar** (`index.html` y `starter-page.html`, ambos comparten estructura): se agrega un nuevo `<li>` "Inteligencia Artificial" **visualmente destacado** frente a los demás nav-links — no un `.nav-link` plano, sino un pill/badge con `background: var(--qq-gradient-cta)` (el mismo tratamiento que ya usan los botones "Ver más"), para que el ojo lo distinga de inmediato como la oferta más nueva/importante.
- **Home**: se agrega **1 card nueva** (7ª) a `includes/home/services.html`, con el mismo estilo `card-services-2`/`liquid-2` que las últimas 3 cards existentes, enlazando a `/inteligencia-artificial/`. Copy breve tipo "Soluciones de Inteligencia Artificial" — no se listan las 4 líneas ni OmnivendIA en el home, el home es vitrina, no índice.

## 3. Componente: card híbrida expandible

Cada una de las 4 cards de servicios de IA:

- **Colapsada**: ícono + título + 1 línea de resumen (el "feature" visual, ligero).
- **Al hacer click/tap**: la card se expande in-place (no modal, no navegación — el resto de la página se reacomoda con `scroll-margin` para mantener la card visible), revelando el detalle: ¿Qué hacemos? / ¿Cómo lo hacemos? / Beneficios (versión condensada de 3 preguntas, no las 5 que usa `content.html` — esto es una vitrina, no una página de servicio dedicada).
- Solo una card expandida a la vez por sección (acordeón), para no generar un scroll gigante con las 4 abiertas.

## 4. Sistema de color

**Regla base: se reutiliza el 100% de los tokens de marca existentes** (`--qq-purple`, `--qq-navy`, `--qq-pink`, `--qq-teal`, `--qq-neutral`, `--qq-gradient-bg`, `--qq-gradient-cta`, y los tonos oscuros derivados). Ningún fondo de sección, botón, o card usa un color fuera de estos tokens.

**Excepción moderada aprobada por el cliente:** un único acento fuera de paleta, reservado exclusivamente para momentos que representan "la IA está generando/activa" — no decorativo, funcional:

```css
--ia-signal: #F72585; /* acento único, fuera de paleta, uso moderado */
```

Usos permitidos de `--ia-signal` (y ningún otro):
1. El cursor parpadeante al final del texto en el efecto "stream-in" (sección 5).
2. Un punto pulsante pequeño junto al título de OmnivendIA ("producto en desarrollo activo" / sensación de "sistema vivo").

No se usa en fondos, bordes de cards, botones, ni en ningún elemento de gran superficie — un solo acento, dos usos puntuales, para no diluir la identidad de marca ya establecida.

## 5. Sistema de motion

Reutiliza las librerías ya cargadas en el sitio (AOS para reveals, GSAP para interacciones puntuales) — no se agrega ninguna librería nueva.

- **Entrada de secciones/cards**: `data-aos="fade-up"` con stagger (mismo patrón que ya usa `content.html`), consistente con el resto del sitio.
- **Hover en cards** (desktop): GSAP, lift sutil `translateY(-4px) scale(1.02)` + sombra suave, 200-300ms, `power2.out` — mismo lenguaje de motion que ya se usó en el rediseño de los botones "Ver más".
- **Expand/collapse de card**: se implementa con `<details>/<summary>` nativo — funciona sin JavaScript (accesible por defecto, sin bugs de altura animada). GSAP solo añade una capa de pulido: fade sutil del contenido interno al abrir (~350ms `power2.out`) y fuerza que solo una card esté abierta a la vez.
- **Stream-in del texto** (la firma visual de la página): al expandirse una card, el texto del detalle se divide en palabras (spans generados en el momento por JS — sin plugins de pago tipo SplitText) y aparece con stagger de ~20-30ms por palabra, simulando texto siendo generado. El cursor parpadeante (`--ia-signal`) marca el punto de "escritura" y desaparece al terminar.
- **`prefers-reduced-motion`**: se respeta en todo — sin stagger, sin stream-in (el texto aparece completo de inmediato), transiciones reducidas a un fade simple.

## 6. Archivos (referencia para el plan de implementación)

- `core/urls.py` — nueva ruta.
- `core/views.py` — nueva vista `ia_solutions`.
- `core/Templates/ia-solutions.html` — nuevo, extiende `starter-page.html`.
- `core/Templates/includes/IA/hero.html`, `includes/IA/services-ia.html`, `includes/IA/omnivendia.html` — nuevos includes (mismo patrón que `includes/home/*` e `includes/OurServices/*`).
- `static/css/ia-solutions.css` — nuevo (sigue el patrón de un CSS por página: `content-services.css`, `aboutUs.css`, `contact.css`).
- `static/js/ia-solutions.js` — nuevo (lógica de expand/collapse + stream-in).
- `static/css/main.css` — modificado: nuevo `<li>` destacado en navbar (compartido por `index.html`/`starter-page.html`).
- `core/Templates/index.html`, `core/Templates/starter-page.html` — modificados: nuevo link de navbar.
- `core/Templates/includes/home/services.html` — modificado: 7ª card nueva.

## Fuera de alcance

- Cualquier integración real (Chatwoot API, WhatsApp Business API, envío de mensajes reales) — solo contenido/presentación.
- Definir precios numéricos para los 3 modelos de negocio de OmnivendIA.
- Resolver la atribución de ventas para el modelo de comisión (problema de producto, no de esta página).
- Cambios a los 6 tabs existentes de `/services/`.
