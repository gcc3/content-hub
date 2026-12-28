#!/bin/bash

# .env comes first: pull.sh reads PAGES_REPO from it to fetch src/pages.
echo "[1/7] Setting up .env..."
if [ ! -f .env ]; then
  cp .env.example .env
  echo "  .env created from .env.example"
else
  echo "  .env already exists, skipping."
fi

# settings.json lists the note folders and the landing pages. A new one starts
# with the lists settings.json.example has, emptied: the example's entries are
# paths that exist on nobody's machine, and an entry that points nowhere stops
# the build. Empty, the site is the content app reading public/note.
echo "[2/7] Setting up settings.json..."
if [ ! -f settings.json ]; then
  node -e '
    const fs = require("fs");
    const example = JSON.parse(fs.readFileSync("settings.json.example", "utf8"));
    const empty = Object.fromEntries(Object.keys(example).map((key) => [key, []]));
    fs.writeFileSync("settings.json", JSON.stringify(empty, null, 2) + "\n");
  ' || { echo "  Could not create settings.json." >&2; exit 1; }
  echo "  settings.json created from settings.json.example, with nothing listed."
else
  echo "  settings.json already exists, skipping."
fi

echo "[3/7] Pulling latest code, pages and content..."
./pull.sh || { echo "  Pull failed." >&2; exit 1; }

echo "[4/7] Installing dependencies..."
# --include=dev is not optional here: when this runs from the gift webhook the
# environment carries NODE_ENV=production, which makes npm omit *and prune*
# devDependencies — taking webpack with them, so the build below cannot run.
npm install --include=dev

# public/note unless the "." entry in settings.json points somewhere else. A folder
# of our own is created; one named there is somebody else's to create, so a
# missing one is said rather than quietly replaced with an empty folder.
notes_dir="$(bash notes-dir.sh)" || { echo "  Could not read settings.json." >&2; exit 1; }
echo "[5/7] Checking note folder ($notes_dir)..."
if [ "$notes_dir" = "$(pwd)/public/note" ]; then
  mkdir -p public/note
elif [ ! -d "$notes_dir" ]; then
  echo "  Warning: the \".\" entry in settings.json points to $notes_dir, which does not exist. The server will not start without it." >&2
fi

echo "[6/7] Checking note command..."
if ! command -v note >/dev/null 2>&1; then
  echo "  Warning: 'note' command not found. note.sh in the note folder requires it." >&2
else
  echo "  'note' command found."
fi

echo "[7/7] Building..."
# Say it here rather than leaving it to be noticed in the output: a build with
# no landing pages is a working site, so it is worth one line that this is what
# was built. List the pages in settings.json to get them.
if ! grep -q '"page_path"' settings.json; then
  echo "  No pages in settings.json, building without landing pages."
fi
npm run build || { echo "  Build failed." >&2; exit 1; }

echo "Setup complete."
