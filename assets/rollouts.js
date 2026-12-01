// Town replay switcher: the first replay loads by itself once the figure is about to scroll into view.
(function () {
  const figure = document.getElementById('rollouts');
  if (!figure) return;

  const ROLLOUT_DIR = '../rollouts';
  const DOWNLOAD_SIZE_LABEL = { agents_50: 'about 12 MB', agents_150: 'about 39 MB' };
  const AUTOLOAD_MARGIN = '800px 0px';

  const frame = figure.querySelector('iframe');
  const loadButton = figure.querySelector('.rollout-load');
  const sizeLabel = figure.querySelector('.rollout-load-size');
  const openLink = figure.querySelector('.rollout-open');
  const selection = { density: 'agents_150', town: 'Town10HD' };
  let replayRequested = false;

  function replayUrl() {
    return `${ROLLOUT_DIR}/${selection.density}/${selection.town}.html?v=2`;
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
