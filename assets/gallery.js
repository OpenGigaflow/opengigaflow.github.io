// Video galleries: a rail of clickable boxes that switch one looping, muted player.
(function () {
  const VISIBLE_MARGIN = '400px 0px';

  document.querySelectorAll('.gallery').forEach((gallery) => {
    const video = gallery.querySelector('video');
    const caption = gallery.querySelector('.gallery-caption');
    const boxes = Array.from(gallery.querySelectorAll('.gallery-rail button'));
    let selected = boxes.find((box) => box.getAttribute('aria-pressed') === 'true') || boxes[0];
    let started = false;

    function show(box) {
      selected = box;
      boxes.forEach((other) => other.setAttribute('aria-pressed', String(other === box)));
      caption.textContent = box.dataset.caption;
      if (!started) return;
      video.src = box.dataset.src;
      video.play().catch(() => {});
    }

    gallery.querySelector('.gallery-rail').addEventListener('click', (event) => {
      const box = event.target.closest('button');
      if (box) show(box);
    });

    function start() {
      if (started) return;
      started = true;
      show(selected);
    }

    show(selected);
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
