export class animationsScroll {
  
  // Método estático que se puede llamar sin instanciar la clase
  static activate(sectionSelector, animations = {}, threshold = 0.1) {
    
    // 1. Seleccionamos la sección a la que se le aplicarán las animaciones
    const section = document.querySelector(sectionSelector);
    if (!section) {
      console.warn(`No se encontró ninguna sección con el selector '${sectionSelector}'.`);
      return;
    } // Si no se encuentra la sección, muestra una advertencia
    
    // 2. Creamos un objeto para guardar los elementos seleccionados dentro de la sección
    const elements = {};
    
    // 3. Recorremos cada selector dentro de 'animations' y buscamos el elemento correspondiente en la sección
    Object.keys(animations).forEach(key => {
      elements[key] = section.querySelector(key);
      if (!elements[key]) {
        console.warn(`No se encontró ningún elemento para el selector '${key}' dentro de la sección.`);
      }
    });
    
    // 4. Función que quita las animaciones
    function resetAnimations() {
      Object.entries(animations).forEach(([key, animation]) => {
        const element = elements[key];
        if (element) {
          // Quitamos las clases de animación
          element.classList.remove('animate__animated', `animate__${animation}`);
          void element.offsetWidth; // Forzamos un refresh para que se pueda reiniciar la animación
        }
      });
    }
    
    // 5. Función que aplica las animaciones
    function playAnimations() {
      Object.entries(animations).forEach(([key, animation]) => {
        const element = elements[key];
        if (element) {
          // Añadimos las clases de animación de Animate.css
          element.classList.add('animate__animated', `animate__${animation}`);
        }
      });
    }
    
    // 6. Creamos un observador que detecta cuándo la sección entra o sale del viewport
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Si la sección está visible en el viewport, aplicamos las animaciones
          playAnimations();
        } else {
          // Si deja de estar visible, las quitamos
          resetAnimations();
        }
      });
    }, { threshold }); // Usamos el nivel de visibilidad configurado
    
    // 7. Indicamos al observador que observe la sección que seleccionamos
    observer.observe(section);
  }

  // Método estático para hacer scroll a la segunda sección después de un tiempo -Memix
  static scrollToSecondSection(firstSelector, secondSelector, delay = 3000) {
    const firstSection = document.querySelector(firstSelector);
    const secondSection = document.querySelector(secondSelector);

    setTimeout(() => {
      if (window.scrollY < firstSection.offsetHeight) {
        secondSection.scrollIntoView({ behavior: "smooth" });
      }
    }, delay);
  }
}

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

        // El logo mobile (nav-responsive-logo) es más chico y solo se ve en
        // pantallas angostas — sobre esas pantallas el fondo detrás del
        // navbar suele ser el opuesto del desktop en este mismo punto de
        // scroll, así que los íconos sociales invierten su lógica ahí.
        const isResponsive = responsiveLogo && window.getComputedStyle(responsiveLogo).display !== 'none';
        const iconsUseDark = isResponsive ? !isScrolled : isScrolled;

        for (let i = 0; i < icons.length; i++) {
            icons[i].style.filter = iconsUseDark ? 'invert(0)' : 'invert(1)';
        }

        // Arriba (sin scroll): logo rosa, pensado para el glass oscuro de
        // siempre. Tras el scroll (navbar con el lavado claro encima):
        // logo azul/morado primario, que necesita ese fondo más claro para
        // que "Qwerty" (en navy) no se pierda contra el fondo.
        const logoUseNormal = isScrolled;

        logos.forEach(function (logoElement) {
            logoElement.src = logoUseNormal
                ? logoElement.dataset.srcNormal
                : logoElement.dataset.srcRosa;
        });
    }

    updateNavbarIL();
    window.addEventListener('scroll', updateNavbarIL);
  }
}