
Notes
=====


Content  
Simply write and put the markdown files in the `notes/[category]/*.md` directory.  
The notes are loaded from `public/note`, or from the folders set in `settings.json`.  

settings.json  
Copy `settings.json.example` to `settings.json` to load notes from other folders.  
The same file lists the landing pages (`pages`, see [Landing Pages](pages.md)); `notes` is the part read here:  
```json
{
  "notes": [
    { "site_path": ".", "note_path": "/path/to/notes", "title": "content-hub", "subtitle": "" },
    { "site_path": "./work", "note_path": "/path/to/work-notes" },
    {
      "site_path": "./docs/abc", "note_path": "~/abc-docs", "repo_path": "~/abc-docs", "title": "abc", "subtitle": "docs",
      "links": [{ "name": "abc", "url": "/abc" }, { "name": "GitHub", "url": "https://github.com/gcc3/abc" }]
    }
  ]
}
```
Each entry is one note folder: `site_path` is the URL it is served at, `note_path` the folder it is read from.  
`site_path` is `.` (or `./`) for the root, and `./work` or `./docs/abc` for `/work` and `/docs/abc`.  
Without a `.` entry, or without a `settings.json`, the root is read from `public/note`.  
`note_path` is any folder on the machine: absolute, `~/...`, or relative to this project.  
`repo_path` is optional: the git repo the notes come from, written like `note_path`.  
When it is set, `pull.sh` pulls that repo, so every restart serves what was last pushed to it.  
`title` and `subtitle` are optional: what the notes at that `site_path` are called, shown side by side  
in the sidebar and in the browser tab, e.g. `abc` `docs`. Clicking the title opens that `site_path`. The one left out is taken from `.env`  
(`REACT_APP_NAME`, `REACT_APP_SUBTITLE`); `""` shows nothing. They are built into the app, so rebuild after changing them.  
`links` is optional: the links listed under the notes at that `site_path`, each a `name` and a `url`, in the order written.  
They take the place of the ones in `.env` (`REACT_APP_LINKS`), which stay the links of every entry that has none of its own; `[]` shows no links.  
A `url` starting with `/` is a page of this site and opens in the same tab, any other opens in a new one.  
The same string as in `.env`, `"name=url;name=url"`, is read too. They are built into the app like the titles.  
A link to a note at another `site_path` ends with the note's link id: `/docs/abc#Category:Note`, see [Content String](content-string.md).  
A `site_path` may hold letters, digits, `-` and `_` between the slashes. It cannot be a landing page,  
contain `api`, `note` or `notes`, or start with `assets` or `fonts`.
The note files are served under `/note/...` (`/work/note/...` for a `site_path`); the old `/notes/...` redirects there.    
Restart the server after changing `settings.json`.  
Category folders and note files will be loaded to index.  

To link to a note or a category, see [Content String](content-string.md).  
