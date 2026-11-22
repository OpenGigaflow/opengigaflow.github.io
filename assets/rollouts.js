// Town replay switcher: nothing is downloaded until the reader asks for it.
(function () {
  const figure = document.getElementById('rollouts');
  if (!figure) return;

  const ROLLOUT_DIR = '../rollouts';
  const DOWNLOAD_SIZE_LABEL = { agents_50: 'about 12 MB', agents_150: 'about 38 MB' };

  const frame = figure.querySelector('iframe');
  const loadButton = figure.querySelector('.rollout-load');
  const sizeLabel = figure.querySelector('.rollout-load-size');
  const openLink = figure.querySelector('.rollout-open');
  const selection = { density: 'agents_50', town: 'Town01' };
  let replayRequested = false;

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

  loadButton.addEventListener('click', () => {
    replayRequested = true;
    loadButton.hidden = true;
    frame.hidden = false;
    showSelection();
  });

  showSelection();
})();
