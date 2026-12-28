#!/usr/bin/env bash

# Prints the folder the notes are read from: NOTES from the environment or
# .env, or public/notes when it is empty. A relative path is taken from this
# folder, and a leading ~ is the home folder.
#
# src/utils/notes-dir.js answers the same question for the server; keep the
# two in step.

repo_dir="$(cd "$(dirname "$0")" && pwd)"

notes="${NOTES:-}"
if [ -z "$notes" ] && [ -f "$repo_dir/.env" ]; then
  notes="$(sed -n 's/^NOTES=//p' "$repo_dir/.env" | head -n 1 | tr -d '\r' | sed -e 's/^["'\'']//' -e 's/["'\'']$//')"
fi

case "$notes" in
  "") notes="$repo_dir/public/notes" ;;
  "~") notes="$HOME" ;;
  "~/"*) notes="$HOME/${notes#\~/}" ;;
  /*) ;;
  *) notes="$repo_dir/$notes" ;;
esac

echo "${notes%/}"
