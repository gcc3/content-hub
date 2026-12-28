#!/bin/bash
# A failed build must not look like a successful one: public/main.js is
# git-ignored and only ever produced here, so silently skipping past webpack
# leaves the server serving the previous bundle.
set -e

bash pull.sh
npm run build

notes_dir="$(bash notes-dir.sh)"
if [ -f "$notes_dir/note.sh" ]; then
  # Note formatting is content-side; a hiccup there should not block a deploy.
  (cd "$notes_dir" && bash note.sh) || echo "note.sh failed, continuing." >&2
fi
