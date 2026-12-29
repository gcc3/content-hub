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

// What this set of notes calls itself: a title and a subtitle, "abc" and
// "docs", shown side by side. Each entry of "notes" in settings.json names its
// own — the build hands them over as REACT_APP_SITE_TITLES, keyed by site_path,
// see siteTitles in src/utils/settings.js — and what an entry leaves out is
// what .env says for the whole deployment. SITE_TITLE is the two together, the
// title in the tab and in a search result alike; DEFAULT_TITLE is what it is
// when nothing is named. SITE_DESCRIPTION is the front page's description for
// a search result, and is left out of the page when it is empty.
const OWN_TITLES = (() => {
  try {
    const titles = JSON.parse(process.env.REACT_APP_SITE_TITLES || '{}');
    return titles[SITE_PREFIX.slice(1).toLowerCase()] || {};
  } catch {
    return {};
  }
})();
const APP_NAME = OWN_TITLES.title ?? (process.env.REACT_APP_NAME || '');
const APP_SUBTITLE = OWN_TITLES.subtitle ?? (process.env.REACT_APP_SUBTITLE || '');
const DEFAULT_TITLE = 'Content Hub';
const SITE_TITLE = [APP_NAME, APP_SUBTITLE].filter(Boolean).join(' ') || DEFAULT_TITLE;
const SITE_DESCRIPTION = process.env.REACT_APP_DESCRIPTION || '';

// The links listed under the notes: name and url, in order. REACT_APP_LINKS in
// .env — name=url;name=url — is what every set of notes shows unless its entry
// in settings.json has "links" of its own, which the build hands over as
// REACT_APP_SITE_LINKS, keyed like the titles (see siteLinks in
// src/utils/settings.js). A url starting with "/" is a page of this site, such
// as /apps, and opens in the same tab; any other opens in a new one.
const LINKS = (() => {
  let links = null;
  try {
    const own = JSON.parse(process.env.REACT_APP_SITE_LINKS || '{}')[SITE_PREFIX.slice(1).toLowerCase()];
    if (Array.isArray(own)) links = own;
  } catch {
    links = null;
  }
  if (!links) {
    links = (process.env.REACT_APP_LINKS || '').split(';').map((link) => {
      const at = link.indexOf('=');
      return at === -1 ? {} : { name: link.slice(0, at).trim(), url: link.slice(at + 1).trim() };
    });
  }
  return links
    .filter((link) => link && link.name && link.url)
    .map(({ name, url }) => {
      const local = url.startsWith('/');
      return { name, url: local ? `${BASE_PATH}${url}` : url, local };
    });
})();

export { LINKS, NOTES_LIMIT, BASE_PATH, SITE_PREFIX, NOTES_BASE, APP_NAME, APP_SUBTITLE, SITE_TITLE, SITE_DESCRIPTION };
