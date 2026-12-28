const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '../..');

// Turns a "note_path" from settings.json into a folder. It may point
// anywhere on the machine — a notes repo cloned somewhere else, say — and
// public/note is used when it is empty. A relative path is taken from the
// project root rather than from wherever the server was started, and a leading
// ~ is the home folder, which nothing expands for a value read from a file.
function resolveNotesDir(value) {
  const notes = (value || '').trim();
  if (!notes) {
    return path.join(ROOT, 'public/note');
  }
  if (notes === '~' || notes.startsWith('~/')) {
    return path.join(os.homedir(), notes.slice(1));
  }
  return path.resolve(ROOT, notes);
}

module.exports = { resolveNotesDir };
