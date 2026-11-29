# OpenGigaflow project website

Static site for [OpenGigaflow](https://github.com/OpenGigaflow/OpenGigaflow): a landing page and the announcement
post. Plain HTML and CSS, no build step.

## Layout

- `index.html`: landing page.
- `blog/announcing-opengigaflow.html`: the announcement post (draft). Unfinished pieces are marked with
  `class="todo"` and `class="placeholder"`.
- `assets/style.css`, `assets/rollouts.js`: shared styles and the town replay switcher. The replay pages start
  playing by themselves.
- `rollouts/agents_50/`, `rollouts/agents_150/`: one interactive replay page per CARLA town (`Town01.html` ...
  `Town10HD.html`). The post loads the first one (Town 1, 50 agents) by itself as the reader scrolls towards
  it, and the others when selected.
- `videos/scenarios/`, `videos/wheel/`: the clips behind the post's two video galleries, re-encoded to 720p
  H.264 from the originals on the team's "OpenGigaflow : Eval Videos" Notion page. `assets/gallery.js` switches
  the player when a box is clicked.
- `tools/make_rollouts.sh`: regenerates the replay pages.

## Preview

```bash
python3 -m http.server 8000
# open http://127.0.0.1:8000/
```

## Hosting

GitHub Pages serves `main` of this repository at `opengigaflow.github.io` once the repository is public. `.nojekyll`
turns off Jekyll processing.

## Regenerating the replays

The replay pages are the simulator's own evaluation replays: the `selfplay_fast` benchmark settings on the 8 CARLA
towns, one scenario per town, 2 minutes each, with the released seed-1000 model
(`weights/opengigaflow_v_1_0_0_seed_1000`).

1. Check out the `3d-box-renderer` branch of the simulator repository (its replay pages open in a 3D box view that
   follows one car and plays by itself), create its environment and build it as described in its README.
2. Run `tools/make_rollouts.sh /path/to/OpenGigaflow`.

The pages are about 20 MB per town at 50 agents and 58 MB at 150 agents. Each keeps the observations of one car, the
one the page follows when it opens (`eval.capture_observations_agents=first`).

## Benchmark table

The numbers in the post's results table are copied from the Performance section of the simulator repository's README.
