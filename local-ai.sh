#!/usr/bin/env bash
# Start the no-key, loopback-only BandPilot model service on Linux x86-64.
set -euo pipefail
if [ "$(uname -sm)" != "Linux x86_64" ];then
 echo 'Use a native build of llama.cpp for this platform. See README.md.' >&2
 exit 1
fi
dir="${BANDPILOT_MODEL_DIR:-$HOME/.cache/bandpilot}"
mkdir -p "$dir"
cd "$dir"
get_file(){
 local url="$1" path="$2" checksum="$3"
 if [ ! -f "$path" ];then
  curl --fail --location --retry 3 --continue-at - --output "$path.part" "$url"
  echo "$checksum  $path.part" | sha256sum --check -
  mv "$path.part" "$path"
 else
  echo "$checksum  $path" | sha256sum --check -
 fi
}
get_file https://github.com/ggml-org/llama.cpp/releases/download/b13669/llama-b13669-bin-ubuntu-x64.tar.gz llama.tar.gz 87287bb056f515fed0b15a4613ba8339b918941804a544fdce7323ea39c11192
if [ ! -x llama-b13669/llama-server ]; then tar xzf llama.tar.gz; fi
get_file https://huggingface.co/unsloth/gemma-4-E2B-it-GGUF/resolve/main/gemma-4-E2B-it-Q4_K_M.gguf gemma.gguf 740185b21d22ceb83a11c3aa62ad5842ef32c70f6096d756bbee85a1e4ec34b8
get_file https://huggingface.co/ggml-org/gemma-4-E2B-it-GGUF/resolve/main/mmproj-gemma-4-E2B-it-Q8_0.gguf mmproj-gemma-4-E2B-it-Q8_0.gguf 042cc2561806cd3b5cb5efb25cab76911e3100c43cc09d854904f921924b1429
exec ./llama-b13669/llama-server --model gemma.gguf --mmproj mmproj-gemma-4-E2B-it-Q8_0.gguf --alias bandpilot --threads 1 --threads-batch 2 --poll 0 --parallel 1 --ctx-size 8192 --reasoning off --reasoning-budget 0 --host 127.0.0.1 --port 3952 --no-webui
