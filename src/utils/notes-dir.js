const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '../..');

// A path as settings.json writes one — a note_path, a page_path, home_path. It
// may point anywhere on the machine. A relative path is taken from the project
// root rather than from wherever the server was started, and a leading ~ is
// the home folder, which nothing expands for a value read from a file.
function resolvePath(value) {
  const text = value.trim();
  if (text === '~' || text.startsWith('~/')) {
    return path.join(os.homedir(), text.slice(1));
  }
  return path.resolve(ROOT, text);
}

// Turns a "note_path" from settings.json into a folder — a notes repo cloned
// somewhere else, say. public/note is used when it is empty.
function resolveNotesDir(value) {
  const notes = (value || '').trim();
  return notes ? resolvePath(notes) : path.join(ROOT, 'public/note');
}

module.exports = { ROOT, resolvePath, resolveNotesDir };
