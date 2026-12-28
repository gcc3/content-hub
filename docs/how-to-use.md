
How To Use
==========


Setup  
`npm install` to install packages.  
Setup `.env` from `.env.example` and fill in the required values, refer [.env](env.md).  
(Optional) Add `favicon.ico` in the `public/` directory.  

Serve  
Build the project for production:  
`npm run build`  
This generates the bundled `main.js` file in the `public/` directory.  
Serve the project with Express:  
`npm start`  
You can use PM2 to keep the server alive:  
`pm2 start ecosystem.config.js`  

Scripts  
`pull.sh`
pull the source code, the landing pages (`src/pages`, cloned if missing) and  
the content, recursively. Uncommitted edits in a content folder are set aside  
for the pull and put back after it; edits that clash with the pulled version  
stay in `git stash` and the folder is left on the pulled version.  
`notes-push.sh` and `notes-status.sh`  
Push or check status for all notes recursively.  
In case users want to edit the notes directly on the server.  
