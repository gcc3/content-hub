const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '../..');

// Where the notes are read from. NOTES in .env points it anywhere on the
// machine — a notes repo cloned somewhere else, say — and public/notes is used
// when it is empty. A relative path is taken from the project root rather than
// from wherever the server was started, and a leading ~ is the home folder,
// which nothing expands for a value that comes out of .env.
//
// notes-dir.sh answers the same question for the shell scripts; keep the two
// in step.
function resolveNotesDir(value = process.env.NOTES) {
  const notes = (value || '').trim();
  if (!notes) {
    return path.join(ROOT, 'public/notes');
  }
  if (notes === '~' || notes.startsWith('~/')) {
    return path.join(os.homedir(), notes.slice(1));
  }
  return path.resolve(ROOT, notes);
}

module.exports = { resolveNotesDir };
