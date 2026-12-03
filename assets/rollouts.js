// Town replay switcher: the first replay loads by itself with the page.
(function () {
  const figure = document.getElementById('rollouts');
  if (!figure) return;

  const ROLLOUT_DIR = '../rollouts';
  const DOWNLOAD_SIZE_LABEL = { agents_50: 'about 12 MB', agents_150: 'about 39 MB' };

  const frame = figure.querySelector('iframe');
  const loadingNote = figure.querySelector('.rollout-load');
  const sizeLabel = figure.querySelector('.rollout-load-size');
  const openLink = figure.querySelector('.rollout-open');
  const selection = { density: 'agents_150', town: 'Town10HD' };
  let replayRequested = false;

  function replayUrl() {
    return `${ROLLOUT_DIR}/${selection.density}/${selection.town}.html?v=5`;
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
    showSelection();
  }

  frame.addEventListener('load', () => {
    loadingNote.hidden = true;
    frame.hidden = false;
  });
  showSelection();

  startReplay();
})();
