# Visual Restyle — Dirección "Índigo Vívido" (Fase 1 de 3)

## Contexto

Quantum Qwerty va a expandir su sitio con contenido de servicios de IA (automatizaciones n8n, chatbots, generación de contenido, IA generativa con ComfyUI) y una sección de producto propio (SaaS de chatbot de venta por WhatsApp + generador/publicador de contenido, vía Chatwoot). Antes de sumar ese contenido, se necesita una base visual consistente y alineada al Brand Book 2024.

Se evaluaron 3 direcciones de estilo (Corporate Aurora, Vibrant Hybrid, Minimal Mono) y luego 3 variantes fusionando fondo oscuro + energía visual (Aurora Nocturna, Violeta Profundo, Índigo Vívido), todas con los colores y logo reales de la marca. Se eligió **Índigo Vívido**: degradé diagonal entre los dos colores institucionales (`#014276` → `#5A1B84`) con blobs difuminados en rosa/turquesa como acento energético.

Hallazgo clave durante la exploración: el sitio **ya tiene** un fondo oscuro violeta en `body` (`static/css/main.css:56-61`) y ya carga las fuentes de marca (Geometr212, Montserrat). Este restyle no introduce un modo oscuro desde cero — evoluciona el degradé vertical actual al degradé diagonal de la dirección elegida, y limpia colores que se colaron fuera de la paleta oficial (`#a78bfa`, `#00d4ff`, `#00bcd4`, `#646cff`, `#6f42c1`, `#48166a`, `#2d0e42`, `#200636`, `#3b6c6d`, `#2d8285`, `#edbae0`, `#e8abd9`, entre otros).

## Alcance

**Incluye:** sistema de design tokens, navbar, hero (hyper-jump), botones/CTA, secciones de contenido existentes (about-us, services, slider), footer (gooey/bubbles), y el efecto de la sección challenges.

**No incluye (fases 2 y 3, specs separados):** contenido nuevo de servicios de IA, sección/página del SaaS propio, cualquier cambio de copy o de estructura de información.

## 1. Sistema de color (design tokens)

Centralizar la paleta oficial del Brand Book como custom properties en `:root` de `main.css`, reemplazando los usos hardcodeados y fuera de paleta a medida que se toca cada sección:

```css
:root {
  --qq-purple: #5A1B84;       /* color principal */
  --qq-navy: #014276;         /* color principal */
  --qq-pink: #E8A9D8;         /* complementario */
  --qq-teal: #76D7D9;         /* claro */
  --qq-neutral: #EAE7E5;      /* neutro */
  --qq-dark-accent: #022C44;  /* acento oscuro */

  --qq-gradient-bg: linear-gradient(135deg, #011f30 0%, #1b1140 55%, #3a1458 100%);
  --qq-gradient-cta: linear-gradient(90deg, #E8A9D8, #76D7D9);
}
```

Los valores de `--qq-gradient-bg` son los validados en el mockup de la dirección "Índigo Vívido"; se pueden afinar en implementación si el contraste con el texto no es suficiente.

## 2. Tipografía

Sin cambios: `main.css` ya implementa Geometr212 Heavy/Book para `h1-h3`/`h4-h6` y Montserrat para `p`, tal como especifica el Brand Book. Verificar que los textos en mayúscula sostenida (eyebrows tipo "UNIQUE PARTNER") usen Montserrat.

## 3. Navbar

- Fondo: vidrio esmerilado (fondo oscuro semitransparente + `backdrop-filter: blur`) en **todo momento**, reemplazando el flip actual a blanco sólido en `.custom-navbar.scrolled`.
- Logo: versión blanca/positiva sobre fondo oscuro (Brand Book, "Versiones sobre fondos", pág. 7) en todo momento. La versión degradé rosa-turquesa del logo se reserva para usos puntuales grandes (hero, footer), no para el navbar.

## 4. Hero (hyper-jump)

- El degradé vertical violeta actual de `body` pasa a `--qq-gradient-bg` (diagonal índigo-violeta).
- Se agregan 2-3 blobs difuminados (radial-gradient con `--qq-pink`/`--qq-teal`, `filter: blur`) posicionados detrás del `<canvas id="hyperCanvas">`.
- Las partículas del hero (`hyper-jump.js`) son blancas (`rgba(255,255,255,...)`) — no requieren cambios, funcionan sobre cualquier fondo oscuro.

## 5. Botones / CTA

Unificar los distintos estilos de botón existentes (`#00d4ff`, `#76D7D9` plano, `#6f42c1`, etc.) a un único estilo pill con `--qq-gradient-cta`, texto en `--qq-dark-accent`, consistente con el mockup validado.

## 6. Secciones de contenido (about-us, services, slider)

Reemplazar colores fuera de paleta por los tokens correspondientes (`#6f42c1` → `--qq-purple` o variante oscura; gradiente de `card-services-2` → `--qq-gradient-cta` o variante). Sumar blobs sutiles de fondo donde aporte (p. ej. detrás de las cards de servicios). Sin cambios de estructura ni contenido.

## 7. Footer (gooey.js / bubbles.js)

Los "dots" del efecto gooey usan `#a78bfa` (fuera de paleta) — pasan a usar solo violeta/turquesa de marca (`--qq-purple`/`--qq-teal`). Burbujas del footer se recolorean igual, sin cambios de comportamiento.

## 8. Challenges — distorsión líquida real

**Estado actual:** `gooey_challenges.js` ya está inspirado en el mismo repo de referencia (Codrops/Aqro), pero solo implementa un *alpha mask* con ruido simplex (revela la imagen a color donde el ruido supera un umbral) sobre cámara ortográfica y un plano 1×1 sin subdividir.

**Cambio:** con cámara ortográfica y plano sin subdividir, desplazar vértices no se nota — el efecto "líquido" de estos demos se logra distorsionando las **coordenadas UV en el fragment shader** antes de samplear la textura, no la geometría. Se extiende el shader actual (reutilizando la clase `GooeyItem`, el render loop y el progreso animado por GSAP) para:

1. Trackear la velocidad del mouse entre frames (delta de posición / delta de tiempo) en JS, expuesta como uniform adicional (`uVelocity`).
2. En el fragment shader, desplazar `vUv` con ruido simplex ponderado por `uVelocity` antes de samplear `uTexture` (`uv += noise(uv, uTime) * fuerza(uVelocity)`), produciendo el efecto de derretido/líquido sobre la imagen.
3. Mantener el alpha mask existente para la transición gris→color, ahora con el borde distorsionado por el mismo campo de ruido.

No se introduce bundler ni dependencias nuevas — sigue siendo Three.js r128 + GSAP + GLSL inline, consistente con el resto del proyecto (`static/js/`, sin build step).

Se descarta la alternativa de cámara con perspectiva + desplazamiento real de vértices (bulge 3D) por ser significativamente más pesada y compleja para tarjetas planas en un grid, sin aportar una mejora perceptible sobre el UV warp.

## Testing / QA

Al ser un cambio visual/CSS + shader, no hay lógica de negocio nueva que testear con `python manage.py test`. Verificación manual antes de dar por cerrada la implementación:

- Recorrer las 3 páginas (`index.html`, `services.html`, y las páginas de error) en desktop y mobile, confirmar que no queden colores fuera de los tokens definidos.
- Navbar: confirmar que se mantiene oscuro/glass en todo el scroll, en todas las secciones.
- Hero: confirmar contraste de texto legible sobre el nuevo degradé diagonal.
- Challenges: probar el hover en desktop (mouse) y el fallback táctil/CSS en un dispositivo o emulación táctil, confirmar que el warp UV no rompe la imagen a velocidades altas de mouse (clamping de `uVelocity`).
- Footer: confirmar que gooey y burbujas siguen funcionando igual, solo con los colores nuevos.

## Fuera de alcance (próximas fases)

- **Fase 2:** contenido de servicios de IA (n8n, chatbots, generación de contenido, ComfyUI).
- **Fase 3:** sección/página del SaaS propio (chatbot de venta por WhatsApp + generador/publicador de contenido vía Chatwoot).
