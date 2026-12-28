#!/usr/bin/env bash

# Prints the folder the notes at / are read from: the "." entry in
# settings.json, or public/note when there is none. Asks the server's own
# code, so the scripts and the server cannot disagree about where the notes are.

repo_dir="$(cd "$(dirname "$0")" && pwd)"

node -e 'console.log(require(process.argv[1]).rootNotesDir())' "$repo_dir/src/utils/settings.js"
