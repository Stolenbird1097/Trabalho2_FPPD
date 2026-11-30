// Navegação dos slides: ← → (ou PageUp/PageDown, espaço), Home/End, f = tela cheia.
(function () {
  var slides = [].slice.call(document.querySelectorAll('.slide'));
  var i = 0;

  try {
    var h = parseInt(location.hash.slice(1), 10);
    if (h >= 1 && h <= slides.length) i = h - 1;
  } catch (e) {}

  function fit() {
    var s = Math.min(window.innerWidth / 1280, window.innerHeight / 720) * 0.96;
    slides.forEach(function (el) { el.style.transform = 'scale(' + s + ')'; });
  }

  function show(n) {
    i = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach(function (el, k) { el.classList.toggle('on', k === i); });
    document.getElementById('pos').textContent = (i + 1) + ' / ' + slides.length;
    try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) {}
  }

  document.addEventListener('keydown', function (e) {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].indexOf(e.key) > -1) { e.preventDefault(); show(i + 1); }
    if (['ArrowLeft', 'PageUp', 'Backspace'].indexOf(e.key) > -1) { e.preventDefault(); show(i - 1); }
    if (e.key === 'Home') show(0);
    if (e.key === 'End') show(slides.length - 1);
    if (e.key === 'f' && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  });

  document.getElementById('prev').onclick = function () { show(i - 1); };
  document.getElementById('next').onclick = function () { show(i + 1); };
  window.addEventListener('resize', fit);
  fit();
  show(i);
})();
