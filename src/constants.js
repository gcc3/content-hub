const NOTES_LIMIT = 30;
const BASE_PATH = process.env.REACT_APP_BASE_PATH || '';

// A site_path from settings.json is the same app at its own path — /work,
// /docs/abc — reading its notes and its API from under that path. The server
// only sends the app there for a path it knows, so wherever the app finds
// itself is the site_path — nothing here needs the list. Empty at the root, and
// in the build, which has no window.
const SITE_PREFIX = (() => {
  if (typeof window === 'undefined') return '';
  const pathname = window.location.pathname;
  const rest = BASE_PATH && pathname.startsWith(BASE_PATH) ? pathname.slice(BASE_PATH.length) : pathname;
  const match = rest.match(/^((?:\/[A-Za-z0-9_-]+)+)\/?$/);
  return match ? match[1] : '';
})();
// Where the notes and the API are fetched from. BASE_PATH stays what site
// links are built from: those do not move with the site_path.
const NOTES_BASE = BASE_PATH + SITE_PREFIX;

// What this deployment calls itself. One codebase is served under more than one
// name — "simple-ai doc" here, "gcc³" on gcc3.com — so the name belongs in .env
// rather than in the source. SITE_TITLE is the front page's title, in the tab
// and in a search result alike; DEFAULT_TITLE is what it is when .env names
// nothing. SITE_DESCRIPTION is the front page's description for a search
// result, and is left out of the page when it is empty.
const APP_NAME = process.env.REACT_APP_NAME || '';
const APP_SUBTITLE = process.env.REACT_APP_SUBTITLE || '';
const DEFAULT_TITLE = 'Content Hub';
const SITE_TITLE = [APP_NAME, APP_SUBTITLE].filter(Boolean).join(' ') || DEFAULT_TITLE;
const SITE_DESCRIPTION = process.env.REACT_APP_DESCRIPTION || '';

export { NOTES_LIMIT, BASE_PATH, SITE_PREFIX, NOTES_BASE, APP_NAME, APP_SUBTITLE, SITE_TITLE, SITE_DESCRIPTION };
