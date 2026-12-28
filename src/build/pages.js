const fs = require("fs");
const os = require("os");
const path = require("path");

// The landing pages, as settings.json lists them:
//
//   "pages": [
//     { "slug": "pob", "page_path": "src/pages/pob" },
//     { "slug": "apps", "page_path": "~/code/somewhere/page" }
//   ]
//
// A page is a folder that holds its own component, styles and meta.json, and it
// can sit anywhere on the machine — in the pages repo cloned into src/pages, or
// in the page/ folder of the project it is about. This repo only drives them:
// the list above is the one place a page is registered, and the modules the
// bundle and the prerender import are generated from it (see writeRegistry).
//
// The order of the list is the order the pages are offered in — the sitemap,
// the front page's structured data and the cards at /apps all follow it.
const ROOT = path.resolve(__dirname, "../..");
const SETTINGS_FILE = path.join(ROOT, "settings.json");
// Generated, git ignored, and what the @pages alias points at.
const REGISTRY_DIR = path.join(ROOT, ".pages");

// A slug is a URL segment, and it cannot be one the site already answers at.
const SLUG = /^[A-Za-z0-9_-]+$/;
const RESERVED = ["api", "notes", "assets", "fonts"];
const ENTRY_FILES = ["index.js", "index.jsx"];
const DEFAULT_HOME = { title: "Content Hub", description: "" };

// Absolute, ~/..., or relative to this project — the same rule NOTES follows.
const resolvePath = (value) => {
  const text = value.trim();
  if (text === "~" || text.startsWith("~/")) {
    return path.join(os.homedir(), text.slice(1));
  }
  return path.resolve(ROOT, text);
};

// settings.json as it is written, or {} when there is none. A file that does
// not parse throws: whoever wrote it should hear about it rather than find the
// site built without its pages.
const readSettings = (file = SETTINGS_FILE) => {
  if (!fs.existsSync(file)) {
    return {};
  }
  let settings;
  try {
    settings = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`settings.json is not valid JSON: ${error.message}`);
  }
  if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
    return {};
  }
  if (settings.pages !== undefined && !Array.isArray(settings.pages)) {
    throw new Error('settings.json: "pages" must be a list of { "slug", "page_path" }');
  }
  return settings;
};

// { pages: [{ slug, dir, meta, list }], errors: [string] }. A bad entry is left
// out and described in errors: the build stops on them, since a page missing
// from a finished build is found out late, and the server only reports them,
// since one wrong path should not take the rest of the site down.
const loadPages = (settings = readSettings()) => {
  const pages = [];
  const errors = [];

  (settings.pages || []).forEach((entry) => {
    const slug = entry && entry.slug;
    const pagePath = entry && entry.page_path;
    const fail = (reason) => errors.push(`settings.json: page ${JSON.stringify(slug)}: ${reason}`);

    if (typeof slug !== "string" || !SLUG.test(slug)) {
      return fail('"slug" may only hold letters, digits, - and _');
    }
    if (RESERVED.includes(slug.toLowerCase())) {
      return fail(`/${slug} is used by the site itself`);
    }
    if (pages.some((page) => page.slug.toLowerCase() === slug.toLowerCase())) {
      return fail("it is listed twice");
    }
    if (typeof pagePath !== "string" || !pagePath.trim()) {
      return fail('"page_path" is missing');
    }
    const resolved = resolvePath(pagePath);
    if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
      return fail(`page folder not found: ${resolved}`);
    }
    // The real path: webpack and node both follow links before they name a
    // file, and the class names and asset URLs are worked out from that name.
    const dir = fs.realpathSync(resolved);
    if (!ENTRY_FILES.some((file) => fs.existsSync(path.join(dir, file)))) {
      return fail(`no index.js or index.jsx in ${dir}`);
    }
    let meta;
    try {
      meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
    } catch (error) {
      return fail(`cannot read meta.json in ${dir}: ${error.message}`);
    }
    // A page is a project unless its meta.json says it is a list of them, such
    // as the card view of every app at /apps.
    return pages.push({ slug, dir, meta, list: meta.type === "list" });
  });

  return { pages, errors };
};

// The front page's title and description: the file "home_path" names, which
// sits with the pages it introduces.
const loadHome = (settings = readSettings()) => {
  if (typeof settings.home_path !== "string" || !settings.home_path.trim()) {
    return DEFAULT_HOME;
  }
  const file = resolvePath(settings.home_path);
  try {
    return { ...DEFAULT_HOME, ...JSON.parse(fs.readFileSync(file, "utf8")) };
  } catch (error) {
    throw new Error(`settings.json: cannot read "home_path" ${file}: ${error.message}`);
  }
};

// Read once per process: the build and the server both ask many times, and
// settings.json is only taken up on a restart either way.
let cache;
const configuredPages = () => {
  if (!cache) {
    cache = loadPages();
  }
  return cache;
};

// The page a file belongs to and its path inside that page, or null for a file
// that is not part of any page. The class names and the asset URLs are both
// named from this, so they stay the same wherever the page's folder is.
const pageOf = (file) => {
  const { pages } = configuredPages();
  for (const page of pages) {
    const relative = path.relative(page.dir, file);
    if (relative && !relative.startsWith("..") && !path.isAbsolute(relative)) {
      return { slug: page.slug, relative };
    }
  }
  return null;
};

const writeIfChanged = (file, contents) => {
  if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === contents) {
    return;
  }
  fs.writeFileSync(file, contents, "utf8");
};

const registryIndex = (pages) => `// Generated from settings.json by src/build/pages.js — do not edit.
import { BASE_PATH } from "@constants";
${pages.map((page, i) => `import Page${i} from ${JSON.stringify(page.dir)};`).join("\n")}

// Landing pages, served at /<slug>.
const PAGES = {
${pages.map((page, i) => `  ${JSON.stringify(page.slug)}: Page${i},`).join("\n")}
};

// The page for a URL path, or null when the path is not a landing page.
const getPage = (pathname = "") => {
  const path = BASE_PATH && pathname.startsWith(BASE_PATH)
    ? pathname.slice(BASE_PATH.length)
    : pathname;
  const slug = path.replace(/^\\/+|\\/+$/g, "");
  return PAGES[slug] || null;
};

export { PAGES, getPage };
`;

// Nothing here imports a page component: this is a list of what exists, and
// the pages themselves read it (the cards at /apps).
const registryProjects = (pages) => {
  const entry = (page, i) => `{ slug: ${JSON.stringify(page.slug)}, path: ${JSON.stringify(`/${page.slug}`)}, name: meta${i}.name, repositories: meta${i}.repositories, ...meta${i}.seo }`;
  const listed = (list) => pages
    .map((page, i) => (page.list === list ? `  ${entry(page, i)},` : null))
    .filter(Boolean)
    .join("\n");

  return `// Generated from settings.json by src/build/pages.js — do not edit.
${pages.map((page, i) => `import meta${i} from ${JSON.stringify(path.join(page.dir, "meta.json"))};`).join("\n")}

// Every project page, in the order settings.json lists them.
const PROJECTS = [
${listed(false)}
];

// Pages that are not a project but a list of them.
const LISTS = [
${listed(true)}
];

export { PROJECTS, LISTS };
`;
};

// Writes the modules behind the @pages alias: index.js (slug → component),
// projects.js (what the sitemap, the heads and /apps are built from) and
// home.json. With no pages in settings.json they are written all the same,
// holding none, so the content app builds and is the whole site.
const writeRegistry = () => {
  const settings = readSettings();
  const { pages, errors } = loadPages(settings);
  if (errors.length) {
    throw new Error(errors.join("\n"));
  }
  cache = { pages, errors };

  fs.mkdirSync(REGISTRY_DIR, { recursive: true });
  writeIfChanged(path.join(REGISTRY_DIR, "index.js"), registryIndex(pages));
  writeIfChanged(path.join(REGISTRY_DIR, "projects.js"), registryProjects(pages));
  writeIfChanged(path.join(REGISTRY_DIR, "home.json"), `${JSON.stringify(loadHome(settings), null, 2)}\n`);
  return pages;
};

module.exports = { ROOT, REGISTRY_DIR, readSettings, loadPages, configuredPages, pageOf, writeRegistry };
