
Content Hub
===========


Light weight content hub, originally developed for [gcc³.com](https://gcc3.com) web.  
It can be used as a blog system, content server , document server, etc...  

It serves two kinds of content, both listed in `settings.json`:  
Notes are for plain text. A note is a Markdown file in a note folder; the folder is indexed and shown in the content app.  
Pages are for HTML. A page is a landing page with its own layout and styles, written as a React component and served as prerendered HTML.  

Features:  
Use Markdown to write text files, auto indexing.  
Load in realtime.  


Docs
----

[How To Use](docs/how-to-use.md)  
Setup, build, serve, and the scripts.  

[Notes](docs/notes.md)  
Where the notes are read from, and the `notes` part of `settings.json`.  

[Landing Pages](docs/pages.md)  
The `pages` part of `settings.json`, prerendering, adding a page, search metadata.  

[Content String](docs/content-string.md)  
The `[type]category:note` format used to link to a note or a category.  

[Development](docs/development.md)  
Dependencies and the dev server.  

[.env](docs/env.md)  
Every setting in `.env`.  
