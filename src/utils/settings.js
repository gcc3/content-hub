const fs = require('fs');
const path = require('path');
const { resolvePath, resolveNotesDir } = require('./notes-dir');

const SETTINGS_FILE = path.join(__dirname, '../../settings.json');

// A site_path is a URL, so every segment has to be a plain one, and it cannot
// run into a path the site or another entry already answers at: api and note
// are what every entry serves under its own path (notes too — the old URL of
// the note files, still redirected), and the site's static files sit under
// the other two.
const SEGMENT = /^[A-Za-z0-9_-]+$/;
const RESERVED_ANYWHERE = ['api', 'note', 'notes'];
const RESERVED_FIRST = ['assets', 'fonts'];

// settings.json as it is written, or {} when there is none: "notes" is read
// here, "pages" in src/build/pages.js. A file that does not
// parse throws: the person who wrote it should hear about it rather than find
// their notes replaced by the default ones, or the site built without its
// pages.
function readSettings(file = SETTINGS_FILE) {
  if (!fs.existsSync(file)) {
    return {};
  }
  let settings;
  try {
    settings = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    throw new Error(`settings.json is not valid JSON: ${err.message}`);
  }
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
    return {};
  }
  if (settings.pages !== undefined && !Array.isArray(settings.pages)) {
    throw new Error('settings.json: "pages" must be a list of { "site_path", "page_path" }');
  }
  if (settings.notes !== undefined && !Array.isArray(settings.notes)) {
    throw new Error('settings.json: "notes" must be a list of { "site_path", "note_path" }');
  }
  return settings;
}

// A "site_path" as written — ".", "./", "./docs/abc", "docs/abc", "/docs/abc/" —
// as the URL path below the site root with no slash at either end: "" for the
// root, "docs/abc". null when it is not a string.
function normalizePath(value) {
  if (typeof value !== 'string') {
    return null;
  }
  return value.trim().split('/').filter((segment) => segment && segment !== '.').join('/');
}

// What is wrong with a normalized site_path below the root, or null. Shared by
// the notes and the landing pages: both are served at one.
function sitePathProblem(urlPath) {
  if (urlPath === null) {
    return '"site_path" is missing';
  }
  const segments = urlPath.split('/');
  const lower = segments.map((segment) => segment.toLowerCase());
  if (!segments.every((segment) => SEGMENT.test(segment))) {
    return 'it may only hold letters, digits, - and _ between the slashes';
  }
  if (lower.some((segment) => RESERVED_ANYWHERE.includes(segment)) || RESERVED_FIRST.includes(lower[0])) {
    return `/${urlPath} is used by the site itself`;
  }
  return null;
}

const entriesOf = (settings) => (settings.notes || [])
  .map((entry) => ({ entry, urlPath: normalizePath(entry && entry.site_path) }));

// The folder the notes at / are read from: the entry whose site_path is "." (or
// "./"), or public/note when settings.json has none.
function rootNotesDir(settings = readSettings()) {
  const root = entriesOf(settings).find(({ urlPath }) => urlPath === '');
  const notePath = root && root.entry.note_path;
  return resolveNotesDir(typeof notePath === 'string' ? notePath : '');
}

// The entries of "notes" below the root: [{ sitePath, notesDir }], sitePath as
// normalizePath gives it. Each is one more set of notes, read from its own folder anywhere
// on the machine and served at /<site_path>, next to the root notes at /.
//
// A single bad entry is reported and skipped, so one wrong path does not take
// the rest of the site down with it. The root is not in the list — it is not
// optional, so rootNotesDir answers for it and the server refuses to start
// without it.
function loadNoteSites({ taken = [], settings = readSettings() } = {}) {
  const sites = [];
  const skip = (entry, reason) =>
    console.error(`settings.json: site_path ${JSON.stringify(entry && entry.site_path)} skipped: ${reason}`);

  let hasRoot = false;
  for (const { entry, urlPath } of entriesOf(settings)) {
    if (urlPath === '') {
      if (hasRoot) skip(entry, 'the root is set twice, the first one is used');
      hasRoot = true;
      continue;
    }

    const notePath = entry && entry.note_path;
    const problem = sitePathProblem(urlPath);
    if (problem) {
      skip(entry, problem);
    } else if (taken.some((slug) => slug.toLowerCase() === urlPath.toLowerCase())) {
      skip(entry, `/${urlPath} is a landing page`);
    } else if (sites.some((site) => site.sitePath.toLowerCase() === urlPath.toLowerCase())) {
      skip(entry, 'it is used twice, the first one is used');
    } else if (typeof notePath !== 'string' || !notePath.trim()) {
      skip(entry, '"note_path" is missing');
    } else {
      const notesDir = resolveNotesDir(notePath);
      if (!fs.existsSync(notesDir) || !fs.statSync(notesDir).isDirectory()) {
        skip(entry, `note folder not found: ${notesDir}`);
      } else {
        sites.push({ sitePath: urlPath, notesDir });
      }
    }
  }
  return sites;
}

// The "title" and "subtitle" of every entry of "notes", by site_path as
// normalizePath gives it, lowercased — "" is the root: { "docs/abc": { title:
// "abc", subtitle: "docs" } }. What each set of notes calls itself, in its
// sidebar and in the tab. Either may be left out, and the one left out is then
// what .env says (REACT_APP_NAME, REACT_APP_SUBTITLE); an empty string is a
// value, and shows nothing. Read by the build, which hands the list to the
// app — see webpack.config.js and src/constants.js.
function siteTitles(settings = readSettings()) {
  const titles = {};
  for (const { entry, urlPath } of entriesOf(settings)) {
    const key = urlPath === null ? null : urlPath.toLowerCase();
    if (key === null || key in titles || !entry) continue;
    const own = {};
    if (typeof entry.title === 'string') own.title = entry.title.trim();
    if (typeof entry.subtitle === 'string') own.subtitle = entry.subtitle.trim();
    if (Object.keys(own).length) titles[key] = own;
  }
  return titles;
}

// The "links" of every entry of "notes", by site_path as siteTitles keys them:
// { "docs/abc": [{ name: "GitHub", url: "https://..." }] }. The links listed
// under the notes at that site_path, in place of the ones .env gives the whole
// deployment (REACT_APP_LINKS) — an entry without "links" keeps those, and an
// empty list shows none. Written as a list of { "name", "url" }, or as one
// string the way .env writes it: "name=url;name=url". Read by the build, like
// the titles.
function siteLinks(settings = readSettings()) {
  const links = {};
  for (const { entry, urlPath } of entriesOf(settings)) {
    const key = urlPath === null ? null : urlPath.toLowerCase();
    if (key === null || key in links || !entry || entry.links === undefined) continue;
    let own = entry.links;
    if (typeof own === 'string') {
      own = own.split(';').map((link) => {
        const at = link.indexOf('=');
        return at === -1 ? null : { name: link.slice(0, at), url: link.slice(at + 1) };
      });
    }
    if (!Array.isArray(own)) {
      console.error(`settings.json: "links" of site_path ${JSON.stringify(entry.site_path)} skipped: it must be a list of { "name", "url" }`);
      continue;
    }
    links[key] = own
      .filter((link) => link && typeof link.name === 'string' && typeof link.url === 'string')
      .map((link) => ({ name: link.name.trim(), url: link.url.trim() }))
      .filter((link) => link.name && link.url);
  }
  return links;
}

// The "repo_path" of every entry, pages and notes alike, as folders: the git
// repos pull.sh pulls before a build, so a restart serves what was last pushed
// to each. Optional — an entry without one is left as it is on disk — and
// listed once however many entries share a repo.
function repoDirs(settings = readSettings()) {
  const dirs = [];
  for (const entry of [...(settings.pages || []), ...(settings.notes || [])]) {
    const repoPath = entry && entry.repo_path;
    if (typeof repoPath === 'string' && repoPath.trim()) {
      const dir = resolvePath(repoPath);
      if (!dirs.includes(dir)) dirs.push(dir);
    }
  }
  return dirs;
}

module.exports = { readSettings, normalizePath, sitePathProblem, rootNotesDir, loadNoteSites, siteTitles, siteLinks, repoDirs };
