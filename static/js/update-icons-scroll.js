const icons = document.getElementsByClassName('navIcons');
const logos = document.querySelectorAll('.navbar-logo, .nav-responsive-logo'); 
const responsiveLogo = document.querySelector('.nav-responsive-logo');

function updateNavbarIL() {
    // 1. Verificamos si pasamos el umbral del scroll
    const isScrolled = window.scrollY >= window.innerHeight - 80;
    
    // 2. Comprobamos si el logo responsive está visible (asumiendo que en escritorio tiene display: none)
    const isResponsive = responsiveLogo && window.getComputedStyle(responsiveLogo).display !== 'none';

    // 3. Determinamos el color: si es responsive, invertimos la lógica del scroll
    // Escritorio: arriba = blanco, abajo = negro
    // Móvil (responsive): arriba = negro, abajo = blanco
    const useColorDark = isResponsive ? !isScrolled : isScrolled;
    
    // Bucle para los iconos 
    for (let i = 0; i < icons.length; i++) {
        icons[i].style.filter = useColorDark
        ? 'invert(0)'  // negro
        : 'invert(1)'; // blanco
    }
    
    // Bucle para actualizar logos al mismo tiempo
    logos.forEach(function(logoElement) {
        logoElement.src = useColorDark
        ? logoElement.dataset.srcNormal
        : logoElement.dataset.srcRosa;
    });
}

window.addEventListener('load', updateNavbarIL);
window.addEventListener('scroll', updateNavbarIL);