1. Navigate to the target folder in the Explorer sidebar
2. Hover over the folder name to reveal the "New File" icon (📄+)
3. Enter the filename including the appropriate extension (`style.css`, `script.js`, `index.html`)
4. Press Enter to create the file

![Creating a new file](../images/create-new-file.png)

**Naming conventions:**
- Use descriptive names that indicate file purpose
- Include file extensions for proper syntax highlighting
- Follow consistent naming patterns throughout projects
- Use lowercase letters and hyphens instead of spaces

### Editing and Saving Files

This is where the real fun begins! VSCode.dev's editor is packed with helpful features that make coding feel smooth and intuitive. It's like having a really smart writing assistant, but for code.

**Your editing workflow:**

1. Click on any file in the Explorer to open it in the main area
2. Start typing and watch VSCode.dev help you out with colors, suggestions, and error spotting
3. Save your work with Ctrl+S (Windows/Linux) or Cmd+S (Mac) – though it auto-saves too!

![Editing files in VSCode.dev](../images/edit-a-file.png)

**The cool stuff that happens while you code:**
- Your code gets beautifully color-coded so it's easy to read
- VSCode.dev suggests completions as you type (like autocorrect, but way smarter)
- It catches typos and errors before you even save
- You can have multiple files open in tabs, just like in a browser
- Everything saves automatically in the background

> ⚠️ **Quick tip**: Even though auto-save has your back, hitting Ctrl+S or Cmd+S is still a good habit. It immediately saves everything and triggers some extra helpful features like error checking.

### Version Control with Git

Like how archaeologists create detailed records of excavation layers, Git tracks changes in your code over time. This system preserves project history and enables you to revert to previous versions when needed. VSCode.dev includes integrated Git functionality.

**Source Control interface:**

1. Access the Source Control panel via the 🌿 icon in the Activity Bar
2. Modified files appear in the "Changes" section
3. Color coding indicates change types: green for additions, red for deletions

![Viewing changes in Source Control](../images/working-tree.png)

**Saving your work (the commit workflow):**

```mermaid
flowchart TD
    A[Make changes to files] --> B[View changes in Source Control]
    B --> C[Stage changes by clicking +]
    C --> D[Write descriptive commit message]
    D --> E[Click checkmark to commit]
    E --> F[Changes pushed to GitHub]
```

```mermaid
stateDiagram-v2
    [*] --> Modified: Edit files
    Modified --> Staged: Click + to stage
    Staged --> Modified: Click - to unstage
    Staged --> Committed: Add message & commit
    Committed --> [*]: Sync to GitHub

    state Committed {
        [*] --> LocalCommit
        LocalCommit --> RemotePush: Auto-sync
    }
```

**Here's your step-by-step process:**
- Click the "+" icon next to files you want to save (this "stages" them)
- Double-check that you're happy with all your staged changes
- Write a short note explaining what you did (this is your "commit message")
- Click the checkmark button to save everything to GitHub
- If you change your mind about something, the undo icon lets you discard changes


Cancel the monthly donation and open a new one to the account listed below.