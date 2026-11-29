// Town replay switcher: the first replay loads by itself once the figure is about to scroll into view.
(function () {
  const figure = document.getElementById('rollouts');
  if (!figure) return;

  const ROLLOUT_DIR = '../rollouts';
  const DOWNLOAD_SIZE_LABEL = { agents_50: 'about 12 MB', agents_150: 'about 38 MB' };
  const AUTOLOAD_MARGIN = '800px 0px';
  const READY_POLL_MILLISECONDS = 200;
  const READY_POLL_MAX_ATTEMPTS = 900;

  const frame = figure.querySelector('iframe');
  const loadButton = figure.querySelector('.rollout-load');
  const sizeLabel = figure.querySelector('.rollout-load-size');
  const openLink = figure.querySelector('.rollout-open');
  const selection = { density: 'agents_50', town: 'Town01' };
  let replayRequested = false;
  let readyPollTimer = null;

  function replayUrl() {
    return `${ROLLOUT_DIR}/${selection.density}/${selection.town}.html`;
  }

  function showSelection() {
    openLink.href = replayUrl();
    sizeLabel.textContent = DOWNLOAD_SIZE_LABEL[selection.density];
    if (replayRequested) frame.src = replayUrl();
  }

  figure.querySelectorAll('.segmented').forEach((group) => {
    group.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      group.querySelectorAll('button').forEach((other) => {
        other.setAttribute('aria-pressed', String(other === button));
      });
      selection[group.dataset.group] = button.dataset.value;
      showSelection();
    });
  });

  // The replay page opens paused; it is same-origin, so press its play control once it has decoded.
  function playWhenDecoded() {
    clearInterval(readyPollTimer);
    let attemptCount = 0;
    readyPollTimer = setInterval(() => {
      attemptCount += 1;
      const replayWindow = frame.contentWindow;
      const overlay = frame.contentDocument && frame.contentDocument.getElementById('loading-overlay');
      const decoded = overlay && overlay.style.display === 'none' && typeof replayWindow.toggle === 'function';
      if (!decoded && attemptCount < READY_POLL_MAX_ATTEMPTS) return;
      clearInterval(readyPollTimer);
      if (decoded) replayWindow.toggle();
    }, READY_POLL_MILLISECONDS);
  }
  frame.addEventListener('load', playWhenDecoded);

  function startReplay() {
    if (replayRequested) return;
    replayRequested = true;
    loadButton.hidden = true;
    frame.hidden = false;
    showSelection();
  }

  loadButton.addEventListener('click', startReplay);
  showSelection();

  if (!('IntersectionObserver' in window)) {
    startReplay();
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    startReplay();
  }, { rootMargin: AUTOLOAD_MARGIN });
  observer.observe(figure);
})();
