// Video gallery: a toggle picks the video type, a rail of clickable boxes switches one looping, muted player.
(function () {
  const VISIBLE_MARGIN = '400px 0px';

  document.querySelectorAll('.gallery').forEach((gallery) => {
    const video = gallery.querySelector('video');
    const caption = gallery.querySelector('.gallery-caption');
    const rails = Array.from(gallery.querySelectorAll('.gallery-rail'));
    const setButtons = Array.from(gallery.querySelectorAll('.gallery-sets button'));
    const selectedBox = new Map(rails.map((rail) => [
      rail, rail.querySelector('button[aria-pressed="true"]') || rail.querySelector('button'),
    ]));
    let activeRail = rails.find((rail) => !rail.hidden) || rails[0];
    let started = false;

    function show(box) {
      selectedBox.set(activeRail, box);
      activeRail.querySelectorAll('button').forEach((other) => {
        other.setAttribute('aria-pressed', String(other === box));
      });
      caption.textContent = box.dataset.caption;
      if (!started) return;
      video.src = box.dataset.src;
      video.play().catch(() => {});
    }

    function showSet(setName) {
      activeRail = rails.find((rail) => rail.dataset.set === setName);
      rails.forEach((rail) => { rail.hidden = rail !== activeRail; });
      setButtons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.set === setName));
      });
      show(selectedBox.get(activeRail));
    }

    rails.forEach((rail) => rail.addEventListener('click', (event) => {
      const box = event.target.closest('button');
      if (box) show(box);
    }));
    setButtons.forEach((button) => button.addEventListener('click', () => showSet(button.dataset.set)));

    function start() {
      if (started) return;
      started = true;
      show(selectedBox.get(activeRail));
    }

    show(selectedBox.get(activeRail));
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
