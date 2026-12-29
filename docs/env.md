
.env
====


PORT  
Used to set the web and content server port.  
Default is 3180.  

PAGES_REPO  
Used to set the landing pages repo, cloned into `src/pages` by `pull.sh`.  
For example `https://github.com/gcc3/gcc3-pages`.  
Empty by default, and pages are skipped when it is unset.  

REACT_APP_BASE_PATH  
Used to set the base path for the app.  
For example, 
If the app is served at `https://example.com/docs/`, set `REACT_APP_BASE_PATH=/docs`.  

REACT_APP_NAME  
Used to set the site name.  
The title of every set of notes that has no `title` of its own in `settings.json`, see [Notes](notes.md).  

REACT_APP_SUBTITLE  
Used to set the site subtitle.  
The subtitle of every set of notes that has no `subtitle` of its own in `settings.json`.  

REACT_APP_DESCRIPTION  
Used to set the front page's description, the text under the title in a search result.  
Empty by default, and the front page then has no description.  

REACT_APP_SITE_URL  
Used to set the site URL.  
Every canonical URL, sitemap entry and link preview is built from it.  
Defaults to `https://gcc3.com` when it is empty.  

REACT_APP_COPYRIGHT  
Used to set the site copyright information.  

REACT_APP_LINKS  
Used to set the site links in the format of `name1=url1;name2=url2`.  
The links of every set of notes that has no `links` of its own in `settings.json`, see [Notes](notes.md).  

REACT_APP_USE_SEARCH  
Enable search.  

REACT_APP_USE_REALTIME  
Enable realtime update with SSE.  

REACT_APP_DEFAULT_CONTENT  
Used to set the default load content.  
