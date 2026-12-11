#!/bin/bash
# Image -> textured 3D model (GLB) with the free TRELLIS demo on Hugging Face (MIT licence).
# Usage (Git Bash): bash tools/make3d.sh assets/reference/hosa_front.png assets/raw/hosa_trellis.glb
# Uses your free Hugging Face token from ~/.cache/huggingface/token if it exists (more daily GPU time).
# Image tips: one character, full body, front view, arms a little away from the body, plain background.
set -e
IMG="$1"; OUT="${2:-model.glb}"
H=https://trellis-community-trellis.hf.space; B=$H/gradio_api
TMP=$(mktemp -d); J=$TMP/cookies; S=s$RANDOM$RANDOM
TOKF="$HOME/.cache/huggingface/token"; AUTH=()
[ -f "$TOKF" ] && AUTH=(-H "Authorization: Bearer $(tr -d ' \r\n' < "$TOKF")") && echo "Using your Hugging Face token."
c() { curl -s -c "$J" -b "$J" "${AUTH[@]}" "$@"; }
step() {   # step <fn_index> <json data>: run one demo step in our session, print the final message
  c -H "Content-Type: application/json" -d "{\"data\":$2,\"fn_index\":$1,\"trigger_id\":null,\"session_hash\":\"$S\"}" $B/queue/join > /dev/null
  c -N --max-time 900 "$B/queue/data?session_hash=$S" | grep -o '"msg": *"process_completed".*' | tail -1
}
c $H/ -o /dev/null
UP=$(c -F "files=@$IMG" "$B/upload"); P=$(echo "$UP" | sed 's/^\["\(.*\)"\]$/\1/')
step 4 "[]" > /dev/null
echo "Preparing image..."
PRE=$(step 8 "[{\"path\":\"$P\",\"meta\":{\"_type\":\"gradio.FileData\"}}]" | grep -o '"path": *"[^"]*"' | head -1 | sed 's/.*"\([^"]*\)"$/\1/')
echo "Generating 3D model (1-3 minutes)..."
R=$(step 11 "[{\"path\":\"$PRE\",\"meta\":{\"_type\":\"gradio.FileData\"}},[],null,0,7.5,12,3,12,\"stochastic\",0.95,2048]")
if echo "$R" | grep -q '"error"'; then echo "$R" | grep -o '"error":"[^"]*"'; exit 1; fi
URL=$(echo "$R" | grep -o '"url": *"[^"]*\.glb"' | tail -1 | sed 's/.*"\(http[^"]*\)"$/\1/')
mkdir -p "$(dirname "$OUT")"; c -o "$OUT" "$URL"
echo "Saved $OUT ($(wc -c < "$OUT") bytes)"; rm -rf "$TMP"
