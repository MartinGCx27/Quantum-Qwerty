function nextQuestion(tabId) {
  const carousel = document.getElementById('questions-carousel-' + tabId);
  const items = carousel.querySelectorAll('.carousel-item');
  let activeIndex = Array.from(items).findIndex(it => it.classList.contains('active'));
  items[activeIndex].classList.remove('active');
  let nextIndex = (activeIndex + 1) % items.length;
  items[nextIndex].classList.add('active');
}
function prevQuestion(tabId) {
  const carousel = document.getElementById('questions-carousel-' + tabId);
  const items = carousel.querySelectorAll('.carousel-item');
  let activeIndex = Array.from(items).findIndex(it => it.classList.contains('active'));
  items[activeIndex].classList.remove('active');
  let prevIndex = (activeIndex - 1 + items.length) % items.length;
  items[prevIndex].classList.add('active');
}

// Cada tab tiene una cantidad de texto distinta, así que su alto natural
// varía — al cambiar de un tab más alto a uno más corto, el documento se
// achica de golpe, y si el usuario ya había hecho scroll más allá de lo
// que el nuevo tab (más corto) permite, el navegador recorta la posición
// de scroll automáticamente: eso se sentía como "la página salta hacia
// arriba" al hacer click en un tab. Reservando de antemano el alto del
// tab más alto como min-height del contenedor, el documento nunca se
// achica al cambiar de tab, así que no hay nada que el navegador necesite
// corregir.
function equalizeTabHeights() {
  var container = document.getElementById('serviceTabsContent');
  if (!container) return;

  container.style.minHeight = '';
  var panes = container.querySelectorAll(':scope > .tab-pane');
  var maxHeight = 0;

  panes.forEach(function (pane) {
    var prevCssText = pane.style.cssText;
    pane.style.cssText = 'display:block !important; position:absolute; visibility:hidden; width:' + container.clientWidth + 'px;';
    maxHeight = Math.max(maxHeight, pane.scrollHeight);
    pane.style.cssText = prevCssText;
  });

  container.style.minHeight = maxHeight + 'px';
}
window.addEventListener('load', equalizeTabHeights);
window.addEventListener('resize', equalizeTabHeights);

function toggleCarouselOnMobile() {
  const isMobile = window.innerWidth <= 600;
  document.querySelectorAll('.services-temp').forEach(function(tabPane) {
    const carousel = tabPane.querySelector('.questions-carousel-wrapper');
    const questions = tabPane.querySelector('.tab-content-questions');
    if (carousel && questions) {
      if (isMobile) {
        carousel.style.display = 'block';
        questions.style.display = 'none';
      } else {
        carousel.style.display = 'none';
        questions.style.display = 'block';
      }
    }
  });
}
window.addEventListener('resize', toggleCarouselOnMobile);
window.addEventListener('DOMContentLoaded', toggleCarouselOnMobile);


document.querySelectorAll('.nav-tabs .nav-link').forEach(function(tab) {
  tab.addEventListener('shown.bs.tab', function(e) {

    var tabId = e.target.getAttribute('href').replace('#', '');
    var carousel = document.getElementById('questions-carousel-' + tabId);
    if (carousel) {
      var items = carousel.querySelectorAll('.carousel-item');
      items.forEach(function(it, idx) {
        it.classList.toggle('active', idx === 0);
      });
    }
    toggleCarouselOnMobile();
  });
});