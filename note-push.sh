#!/usr/bin/env bash

set -euo pipefail

repo_dir="$(cd "$(dirname "$0")" && pwd)"

notes_dir="$(bash "$repo_dir/notes-dir.sh")"
pull_script="$notes_dir/pull.sh"
push_script="$notes_dir/push.sh"

if [[ ! -f "$pull_script" ]]; then
  echo "Warning: $pull_script not found." >&2
  exit 1
fi

if [[ ! -f "$push_script" ]]; then
  echo "Warning: $push_script not found." >&2
  exit 1
fi

cd "$notes_dir"
bash "$pull_script"
bash "$push_script"
