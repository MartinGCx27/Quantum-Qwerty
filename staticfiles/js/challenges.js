/**
 * challenges.js
 * Touch button behavior + drag-to-scroll en desktop para el grid de desafíos.
 */

document.querySelectorAll('.button-challenges').forEach(function (button) {
  button.addEventListener('touchstart', function () {
    button.classList.add('hover');
    setTimeout(function () { button.classList.remove('hover'); }, 1000);
  });
});

(function () {
  var grid = document.querySelector('.desafios-grid');
  if (!grid) return;

  var dragging = false;
  var startX, scrollLeft;

  grid.addEventListener('mousedown', function (e) {
    dragging  = true;
    startX    = e.pageX - grid.offsetLeft;
    scrollLeft = grid.scrollLeft;
    e.preventDefault();
  });

  document.addEventListener('mouseup', function () {
    dragging = false;
  });

  document.addEventListener('mousemove', function (e) {
    if (!dragging) return;
    var x = e.pageX - grid.offsetLeft;
    grid.scrollLeft = scrollLeft - (x - startX) * 1.5;
  });
})();
