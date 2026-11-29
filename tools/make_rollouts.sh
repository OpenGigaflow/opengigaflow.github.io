#!/bin/bash
# Regenerates the interactive town replays under rollouts/ from an OpenGigaflow checkout.
#   tools/make_rollouts.sh /path/to/OpenGigaflow
# The checkout must be on the 3d-box-renderer branch (replay pages that open in the 3D box view following one random car),
# with its simulator built (python setup.py build_ext --inplace --force) and its .venv in place.
# Runs on a CPU: about 2 minutes for the 50-agent set and 6 for the 150-agent set on a laptop.
set -eu
REPO=${1:?usage: tools/make_rollouts.sh /path/to/OpenGigaflow}
SITE=$(cd "$(dirname "$0")/.." && pwd)
MODEL=${MODEL:-weights/opengigaflow_v_1_0_0_seed_1000}
EPISODE_STEPS=${EPISODE_STEPS:-1800}   # 2 minutes at the evaluation's 15 Hz
WORKERS=${WORKERS:-8}
OUT=${OUT:-$SITE/rollouts}      # where the pages go
EXTRA_ARGS=${EXTRA_ARGS:-}       # extra evaluation overrides, e.g. eval.goal_speed=30

# a copy of the checkpoint, so the evaluation output does not land in the tracked weights folder
RUN=$(mktemp -d)/run
mkdir -p "$RUN"
cp "$REPO/$MODEL/final_model.pt" "$REPO/$MODEL/config.yaml" "$RUN/"

render_set() {   # $1 agents per town, $2 agent capacity per worker
    local agent_count=$1 worker_capacity=$2 out_name=towns_$1
    (cd "$REPO" && PYTHONPATH=. .venv/bin/python -m opengigaflow.rl eval selfplay_fast \
        load_model_path="$RUN/final_model.pt" train.device=cpu vec.num_envs="$WORKERS" \
        eval.num_scenarios=8 env.scenario_length="$EPISODE_STEPS" env.max_agents_per_env="$agent_count" \
        eval.num_agents="$worker_capacity" eval.render_scenarios=true \
        eval.output_subdir="$out_name" $EXTRA_ARGS)
    mkdir -p "$OUT/agents_$agent_count"
    for page in "$RUN/eval/selfplay_fast/$out_name/rendered_replays"/opendrive__*.html; do
        town=$(basename "$page" | sed -E 's/opendrive__(Town[0-9A-Z]+)__.*/\1/')
        cp "$page" "$OUT/agents_$agent_count/$town.html"
    done
}

render_set 50 64
render_set 150 160
ls -la "$OUT"/*
