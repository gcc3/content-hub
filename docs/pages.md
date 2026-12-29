
Landing Pages
=============


A landing page is a folder that holds its own components, styles, `strings.js`  
and `meta.json`. This project only drives them: the pages are listed in  
`settings.json`, and each is served at its `site_path`, e.g. `/pob` or `/docs/apps`.  

settings.json  
Copy `settings.json.example` to `settings.json` and list the pages  
(the same file as the `notes`, which sit next to `pages` in it, see [Notes](notes.md)):  

    {
      "pages": [
        { "site_path": "./pob", "page_path": "src/pages/pob" },
        { "site_path": "./docs/apps", "page_path": "~/code/rab/page", "repo_path": "~/code/rab" }
      ]
    }

`site_path` is the URL the page is served at, written like the one of a note  
folder: `./pob` for `/pob`, `./docs/apps` for `/docs/apps`. It cannot be the  
root (`.`), which is the content app. `page_path` is the page's folder, anywhere on the machine: absolute, `~/...`, or  
relative to this project. `repo_path` is optional: the git repo the page comes  
from, written like `page_path`. When it is set, `pull.sh` pulls that repo, so  
every restart builds the page as it was last pushed. The order of the list is the order the pages are  
offered in: the sitemap, the front page's structured data and the list pages  
follow it. `settings.json` is git ignored; rebuild and restart after  
changing it.  

The build writes the modules behind the `@pages` alias into `.pages/` from that  
list (`src/build/pages.js`), so nothing is registered by hand. A page reads the  
list of projects with `import { PROJECTS } from "@pages/projects"`. An entry  
that cannot be used (folder not found, no `index.js` or `meta.json`, a `site_path`  
listed twice) stops the build. Without a `settings.json`, or with no `pages` in  
it, the content app builds and is the whole site.  

Pages repo  
`PAGES_REPO` in `.env` is a repo of pages that `pull.sh` clones into  
`src/pages/` (git ignored here) and pulls on every deploy. Its folders are  
listed in `settings.json` like any other page, e.g. `src/pages/pob`. A  
`src/pages` that is on disk but is not a clone stops `pull.sh`. Page edits are  
committed and pushed in that repo, not this one.  

Prerendering  
`npm run build` bundles the app and then runs `npm run prerender`, which renders  
every page once with React and writes the HTML to `public/.prerender/`.  
The server sends that file, so a URL arrives with its title, description and  
words already in it — the bundle then boots and takes the page over.  
Nothing is hydrated: the file on disk is the first frame, not a contract.  

The prerender also writes `public/sitemap.xml` and `public/robots.txt`.  
All three are git ignored and rebuilt on every deploy.  

Styles  
Production extracts the CSS modules into `public/main.css` so the prerendered  
HTML arrives styled. Class names come from `src/build/local-ident.js`, which  
webpack and the prerender both call, so the two agree on every name.  
Development keeps `style-loader` and hot reloading.  

Adding a page  
1. Create the page's folder with an `index.js` (or `index.jsx`) that exports the  
   component, and a `meta.json`.  
2. Add `{ "site_path", "page_path" }` to `pages` in `settings.json`, then rebuild.  

A page that lists the others instead of being a project, such as `/apps`, says  
so with `"type": "list"` in its `meta.json`.  

Search metadata  
The `seo` block in a page's `meta.json` is what a search result is made of:  

    "seo": {
      "blurb": "AI eyes and hands ...",  // one line, for the front page's ItemList
      "title": "Pob — desktop ...",      // <title>, and the English page title
      "description": "...",              // <meta name="description">, ~155 chars
      "category": "DeveloperApplication",// schema.org applicationCategory
      "os": "Windows, macOS, Linux",
      "image": "/note/.../pob.webp",    // optional, the link preview image
      "keywords": "..."
    }

`title` is also the English title in `strings.js`, so the browser tab and the  
search result cannot disagree. The other languages keep their own.  
The front page's title is the `title` and `subtitle` of the `.` entry of `notes` in `settings.json`  
(`REACT_APP_NAME` and `REACT_APP_SUBTITLE` from `.env` for the one it leaves out), and its  
description is `REACT_APP_DESCRIPTION`.  
