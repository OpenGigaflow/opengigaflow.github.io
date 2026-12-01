// Video gallery: a row of buttons above one looping, muted player; the video loads once the figure is near.
(function () {
  const VISIBLE_MARGIN = '400px 0px';

  document.querySelectorAll('.gallery').forEach((gallery) => {
    const video = gallery.querySelector('video');
    const buttons = Array.from(gallery.querySelectorAll('.gallery-rail button'));
    let selected = buttons.find((button) => button.getAttribute('aria-pressed') === 'true') || buttons[0];
    let started = false;

    function show(button) {
      selected = button;
      buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      if (!started) return;
      video.src = button.dataset.src;
      video.play().catch(() => {});
    }

    buttons.forEach((button) => button.addEventListener('click', () => show(button)));

    function start() {
      if (started) return;
      started = true;
      show(selected);
    }

    if (!('IntersectionObserver' in window)) {
      start();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      start();
    }, { rootMargin: VISIBLE_MARGIN });
    observer.observe(gallery);
  });
})();
