#!/usr/bin/env bash
# Edyta's clips for "Widzę, widzę" (pl, en): npm run voice-manifest → assets/voice/<lang>/<id>.m4a + src/voice/files.ts
# + assets/voice/durations.json. Same pipeline and voice as Kolorowanki's Edyta (Chatterbox Multilingual cloning
# tools/voice/ref/heart.wav: exaggeration 0.3, cfg 0.25, temperature 0.55, "!" spoken as ".", chain soft, −20.5 LUFS,
# AAC 64k mono). Renders on Jacek (ssh $GPU_HOST, ~/pastelki-voice); the job queues with gpu_lease.py (prio 20, voices
# have priority; Ollama is unloaded by the lease) under gpu_capped.py 0.29. If Jacek is down: stop, do not force.
#   tools/voice/build.sh
#   KEYS=colour.red,sound.moo LANGS=pl SEED=20000 TAKES=6 FRESH="pl-colour.red" tools/voice/build.sh   # redo lines
set -euo pipefail
cd "$(dirname "$0")/../.."
GPU_HOST=${GPU_HOST:-jacek}
TAKES=${TAKES:-4}
CB_ARGS=${CB_ARGS:---exaggeration 0.3 --cfg-weight 0.25 --temperature 0.55 --soften}
FINISH_ARGS=${FINISH_ARGS:---chain soft --pace natural --lufs -20.5}
R=pastelki-voice/widze
SEED=${SEED:-1000}
KEYS=${KEYS:-}
FRESH=${FRESH:-}
npx tsx scripts/voice-manifest.ts > tools/.out/lines.json
ssh "$GPU_HOST" "mkdir -p ~/$R/tools/voice/ref ~/$R/work ~/$R/assets/voice ~/$R/src/voice"
scp -q tools/voice/*.py "$GPU_HOST:$R/tools/voice/"
scp -q tools/voice/ref/heart.wav "$GPU_HOST:$R/tools/voice/ref/"
scp -q tools/.out/lines.json "$GPU_HOST:$R/work/lines.json"
for c in $FRESH; do
  ssh "$GPU_HOST" "cd ~/$R && rm -f work/raw/$c.wav work/raw/$c.t*.wav work/trimmed/$c.wav assets/voice/${c%%-*}/${c#*-}.m4a"
done
ssh "$GPU_HOST" "bash -s" <<REMOTE
set -euo pipefail
source ~/pastelki-voice/env.sh
cd ~/$R
export PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True
cat > work/gpu.sh <<GPU
set -e
nice -n 15 \$PY ../gpu_capped.py 0.29 tools/voice/render_chatterbox.py work/lines.json work/raw ${LANGS:-pl,en} --takes $TAKES --seed $SEED ${KEYS:+--keys $KEYS} $CB_ARGS --ref tools/voice/ref/heart.wav > work/render.log 2>&1
nice -n 15 \$PY ../gpu_capped.py 0.29 tools/voice/trim_check.py work/lines.json work/raw work/trimmed > work/trim.log 2>&1
GPU
python3 ~/pastelki-voice/bin/gpu_lease.py run --name widze-edyta --prio 20 --wait-s 7200 -- bash work/gpu.sh
OMP_NUM_THREADS=4 nice -n 15 \$PY tools/voice/finish.py work/lines.json work/trimmed work/raw $FINISH_ARGS > work/finish.log 2>&1
nice -n 15 \$PY tools/voice/trim_check.py work/lines.json --verify assets/voice > work/verify.log 2>&1 || echo "VERIFY FLAGGED (see work/verify.log)"
tail -8 work/finish.log
REMOTE
mkdir -p assets/voice
scp -qr "$GPU_HOST:$R/assets/voice/pl" "$GPU_HOST:$R/assets/voice/en" "$GPU_HOST:$R/assets/voice/durations.json" assets/voice/
scp -q "$GPU_HOST:$R/src/voice/files.ts" src/voice/files.ts
ssh "$GPU_HOST" "tail -15 ~/$R/work/verify.log"
echo "clips: $(find assets/voice -name '*.m4a' | wc -l | tr -d ' ')"
python3 tools/voice/envelopes.py
