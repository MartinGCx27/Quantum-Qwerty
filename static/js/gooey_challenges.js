/**
 * gooey_challenges.js
 * Gooey reveal hover effect — Three.js + GSAP
 * Inspired by: https://github.com/Aqro/gooey-hover-codrops
 *
 * Sin bundler, sin glslify. Shaders y noise GLSL 100% inline.
 * Requiere Three.js r128+ y GSAP 3 cargados antes que este script.
 *
 * Comportamiento:
 *  - La <img> muestra la imagen en escala de grises (via CSS filter)
 *  - El <canvas class="fluid-canvas"> renderiza la versión a COLOR
 *    con un reveal orgánico (noise simplex 2D) al hacer hover
 *  - Si Three.js/WebGL no está disponible, o falla CORS, cae en
 *    el fallback CSS clip-path original
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────────────────────────────────
   *  GLSL: Simplex Noise 2D  (Stefan Gustavson, dominio público)
   * ───────────────────────────────────────────────────────────────────────── */
  var NOISE_GLSL = /* glsl */`
    vec3 _mod289(vec3 x){ return x - floor(x*(1.0/289.0))*289.0; }
    vec2 _mod289(vec2 x){ return x - floor(x*(1.0/289.0))*289.0; }
    vec3 _permute(vec3 x){ return _mod289(((x*34.0)+1.0)*x); }

    float snoise(vec2 v){
      const vec4 C = vec4(
         0.211324865405187,   //  (3.0-sqrt(3.0))/6.0
         0.366025403784439,   //  0.5*(sqrt(3.0)-1.0)
        -0.577350269189626,   // -1.0 + 2.0 * C.x
         0.024390243902439);  //  1.0 / 41.0
      vec2 i  = floor(v + dot(v, C.yy));
      vec2 x0 = v -   i + dot(i, C.xx);
      vec2 i1  = (x0.x > x0.y) ? vec2(1.0,0.0) : vec2(0.0,1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy  -= i1;
      i = _mod289(i);
      vec3 p = _permute(
                 _permute(i.y + vec3(0.0, i1.y, 1.0))
                        + i.x + vec3(0.0, i1.x, 1.0));
      vec3 m = max(0.5 - vec3(
                     dot(x0 ,x0),
                     dot(x12.xy,x12.xy),
                     dot(x12.zw,x12.zw)), 0.0);
      m = m*m; m = m*m;
      vec3 x2  = 2.0*fract(p*C.www) - 1.0;
      vec3 h   = abs(x2) - 0.5;
      vec3 ox  = floor(x2 + 0.5);
      vec3 a0  = x2 - ox;
      m *= 1.79284291400159 - 0.85373472095314*(a0*a0 + h*h);
      vec3 g;
      g.x  = a0.x *x0.x   + h.x *x0.y;
      g.yz = a0.yz*x12.xz + h.yz*x12.yw;
      return 130.0*dot(m,g);
    }
  `;

  /* ─────────────────────────────────────────────────────────────────────────
   *  Vertex shader — pasa UV al fragment
   * ───────────────────────────────────────────────────────────────────────── */
  var VERTEX = /* glsl */`
    varying vec2 vUv;
    void main(){
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
    }
  `;

  /* ─────────────────────────────────────────────────────────────────────────
   *  Fragment shader — gooey noise reveal
   *
   *  uProgress  0→1  controlado por GSAP (mouseenter/mouseleave)
   *  uMouse     posición del cursor en UV [0,1]²
   *  uTime      tiempo acumulado para animar el ruido
   *  uTexture   la imagen en COLOR
   *
   *  La imagen base (escala de grises) la pinta CSS en el <img> debajo.
   *  Este canvas es alpha:true; solo pintamos los píxeles "revelados".
   * ───────────────────────────────────────────────────────────────────────── */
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

  /* ─────────────────────────────────────────────────────────────────────────
   *  Clase GooeyItem  —  una instancia por .desafio-item
   * ───────────────────────────────────────────────────────────────────────── */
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

    if (!this.canvas || !this.img) return;

    // Sin WebGL → fallback CSS directo
    if (!this._webglAvailable()) {
      this._cssMode = true;
      this._bindCSSEvents();
      return;
    }

    this._w = this.item.offsetWidth  || 300;
    this._h = this.item.offsetHeight || 300;

    this._initThree();
    this._loadTexture();
    this._bindEvents();
  }

  /* ── WebGL support check ──────────────────────────────────────────────── */
  GooeyItem.prototype._webglAvailable = function () {
    try {
      var c = document.createElement('canvas');
      return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
    } catch (e) { return false; }
  };

  /* ── Inicializar Three.js ─────────────────────────────────────────────── */
  GooeyItem.prototype._initThree = function () {
    var w = this._w, h = this._h;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas:    this.canvas,
      alpha:     true,
      antialias: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);

    // Cámara ortográfica — coordenadas -0.5..0.5 en cada eje
    this.camera = new THREE.OrthographicCamera(
      -0.5,  0.5,   // left, right
       0.5, -0.5,   // top, bottom  (Y flip para que UV 0,0 quede arriba-izq)
       0.1,   10
    );
    this.camera.position.z = 1;

    // Escena + plano 1×1
    this.scene    = new THREE.Scene();
    this.geometry = new THREE.PlaneGeometry(1, 1);

    this.uniforms = {
      uTexture:  { value: null },
      uProgress: { value: 0.0 },
      uMouse:    { value: new THREE.Vector2(0.5, 0.5) },
      uTime:     { value: 0.0 },
      uVelocity: { value: 0.0 },
    };

    this.material = new THREE.ShaderMaterial({
      vertexShader:   VERTEX,
      fragmentShader: FRAGMENT,
      uniforms:       this.uniforms,
      transparent:    true,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.scene.add(this.mesh);

    // Render inicial vacío (canvas transparente)
    this.renderer.render(this.scene, this.camera);
  };

  /* ── Cargar textura con crossOrigin anonymous ─────────────────────────── */
  GooeyItem.prototype._loadTexture = function () {
    var self   = this;
    var loader = new THREE.TextureLoader();
    loader.crossOrigin = 'anonymous';

    // Obtenemos la URL real del atributo data-src (puesto en el template)
    // o caemos al src normal
    var url = this.img.dataset.src || this.img.src;

    loader.load(
      url,
      function (tex) {
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        self.uniforms.uTexture.value = tex;
      },
      undefined,
      function (err) {
        console.warn('[GooeyEffect] CORS o carga fallida — usando fallback CSS.', err);
        self._cssMode = true;
        self._bindCSSEvents();
        // Limpiamos Three.js para no gastar memoria
        self._disposeThree();
      }
    );
  };

  /* ── Eventos WebGL ────────────────────────────────────────────────────── */
  GooeyItem.prototype._bindEvents = function () {
    var self = this;
    this.item.addEventListener('mouseenter', function () { self._onEnter(); });
    this.item.addEventListener('mousemove',  function (e){ self._onMove(e); });
    this.item.addEventListener('mouseleave', function () { self._onLeave(); });
  };

  GooeyItem.prototype._onEnter = function () {
    if (!this.uniforms.uTexture.value) return; // textura aún no cargada
    this._hover = true;

    var self = this;
    gsap.killTweensOf(this);
    gsap.to(this, {
      _prog:    1,
      duration: 0.85,
      ease:     'power2.inOut',
      onUpdate: function () {
        self.uniforms.uProgress.value = self._prog;
      },
    });

    if (!this._raf) this._loop();
  };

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
      this._velocity = this._velocity * 0.5 + target * 0.5; // suavizado
    }
    this._lastMoveTime = now;

    this.uniforms.uMouse.value.set(ux, uy);
  };

  GooeyItem.prototype._onLeave = function () {
    this._hover = false;

    var self = this;
    gsap.killTweensOf(this);
    gsap.to(this, {
      _prog:    0,
      duration: 0.65,
      ease:     'power2.inOut',
      onUpdate: function () {
        self.uniforms.uProgress.value = self._prog;
      },
      onComplete: function () {
        // Detener el loop cuando ya está completamente oculto
        if (self._raf) {
          cancelAnimationFrame(self._raf);
          self._raf = null;
          // Render final para limpiar el canvas
          self.renderer.render(self.scene, self.camera);
        }
      },
    });
  };

  /* ── Loop de renderizado — solo cuando hay algo que mostrar ──────────── */
  GooeyItem.prototype._loop = function () {
    var self = this;
    this._raf = requestAnimationFrame(function () {
      self._time += 0.016;
      if (!self._hover) {
        self._velocity *= 0.95; // decae solo después de que el mouse sale de la imagen
      }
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

  /* ── Fallback CSS (igual que el original challenges.js) ──────────────── */
  GooeyItem.prototype._bindCSSEvents = function () {
    var img  = this.img;
    var item = this.item;

    item.addEventListener('mousemove', function (e) {
      var rect = item.getBoundingClientRect();
      var x    = e.clientX - rect.left;
      var y    = e.clientY - rect.top;
      img.style.clipPath = 'circle(80px at ' + x + 'px ' + y + 'px)';
      img.style.filter   = 'none';
    });

    item.addEventListener('mouseleave', function () {
      img.style.clipPath = 'circle(0% at 0 0)';
      img.style.filter   = 'grayscale(100%)';
    });
  };

  /* ── Liberar recursos Three.js ────────────────────────────────────────── */
  GooeyItem.prototype._disposeThree = function () {
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    if (this.geometry) this.geometry.dispose();
    if (this.material) this.material.dispose();
    if (this.renderer) this.renderer.dispose();
  };

  /* ─────────────────────────────────────────────────────────────────────────
   *  Bootstrap — inicializar al cargar el DOM
   * ───────────────────────────────────────────────────────────────────────── */
  function init() {
    if (typeof THREE === 'undefined') {
      console.error('[GooeyEffect] Three.js no está cargado. Verifica el orden de scripts.');
      return;
    }
    if (typeof gsap === 'undefined') {
      console.error('[GooeyEffect] GSAP no está cargado. Verifica el orden de scripts.');
      return;
    }

    document.querySelectorAll('.desafio-item').forEach(function (el) {
      new GooeyItem(el);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
