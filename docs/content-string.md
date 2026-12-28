
Content String
==============


String with format of `[type]category:note` is used to indicate the content to load.  
Example: `http://gcc3.com/?content=[note]projects:simple ai.md`  

Format: `[type]category:note`  
Example:  
`[category]Life:` indicates to load the category `Life`.  
`[note]Life:Note1` indicates to load the note `Note1.md` in the category `Life`.  

1. `type`  
Load types.  
`type` can be `category`, `note`, `categories`.  
`[note]` indicates to load the note.  
`[category]` indicates to load the category.  
`[categories]` indicates to load all categories.  

2. `category`  
`category` is the exact folder name.  

3. `note`  
`note` is the exact relative path of the file, relative to the category folder.  
e,g: `Note1.md` or `.markdown/Note1.md`.  

- `.markdown` is a subfolder in the category folder
Refer [.note](https://github.com/lhypds/.note)  

- Root-level content  
To load the root folder or note in root folder.  
Use `[category]__root__:` or `[note]__root__:note_name`.  
