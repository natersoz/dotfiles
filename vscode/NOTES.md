# VS Code setup notes

A log of what was changed and why, newest last. Git history has the
exact diffs; this file has the reasons.

## Layout

| File               | Purpose                                            |
|--------------------|----------------------------------------------------|
| `settings.json`    | User settings, symlinked into VS Code              |
| `keybindings.json` | Key bindings, symlinked into VS Code               |
| `extensions.txt`   | Extension ids that install.sh installs if missing  |
| `install.sh`       | Links the files and installs extensions            |
| `clean_install.sh` | Moves VS Code's folders aside for a clean install  |
| `comment-continuation/` | Our extension: ` * ` on Enter in C comments, function jumps |

VS Code keeps user config in `~/Library/Application Support/Code/User/`.
Settings edited in the VS Code UI land in the symlinked file, so
`git diff` here shows them.

## Rebuild on a new Mac

```bash
git clone <this repo> ~/src/dotfiles
~/src/dotfiles/vscode/install.sh
```

## Reset to a clean install

VS Code keeps all its state in two folders:

| Folder                                 | Holds                                   |
|----------------------------------------|-----------------------------------------|
| `~/Library/Application Support/Code`   | Settings, key bindings, snippets,       |
|                                        | window and workspace state, caches,     |
|                                        | the links to this repo                  |
| `~/.vscode`                            | Installed extensions                    |

Quit VS Code, move both aside, and the next launch is a clean install:

```bash
mv ~/Library/Application\ Support/Code ~/Library/Application\ Support/Code.old
mv ~/.vscode ~/.vscode.old
```

Run `install.sh` to restore this setup. What is not in this repo stays
gone: bookmarks, clipboard history, recent folders. Delete the `.old`
folders when happy, or move them back to undo.

To look at a clean VS Code without touching the real one:

- A throwaway instance with its own folders (delete them afterwards):

  ```bash
  code --user-data-dir /tmp/vsc-clean --extensions-dir /tmp/vsc-clean-ext
  ```

- An empty profile: Settings (gear) > Profiles > New Profile > Empty.
  Stock settings and key bindings, no extensions; switch back to
  Default at any time.

## Log

### 2026-12-15: starting point

- Fresh VS Code 1.151.0 (arm64). Its only setting was
  `security.workspace.trust.untrustedFiles: open`, kept.
- Already installed: cmake-tools, cpp-devtools, cpptools,
  cpptools-extension-pack, cpptools-themes, makefile-tools.

### 2026-12-15: first config

- Choices: stock keymap; clangd for C/C++ code intelligence; Cortex-Debug
  for J-Link/GDB debugging of the nRF52 boards.
- clangd uses `/usr/bin/clangd` (Apple Command Line Tools). cpptools'
  IntelliSense is disabled so it does not compete; its debugger stays.
- `--query-driver` lets clangd ask arm-none-eabi-gcc for its system
  include paths, so cross-compiled code resolves `<stdint.h>` and friends.
- CMake Tools copies `compile_commands.json` to the workspace root, where
  clangd finds it.
- Editor: rulers at 80 and 100, trim trailing whitespace, final newline,
  no format on save, no minimap, no preview tabs, telemetry off.

### 2026-12-15: nrf compile commands

- nrf's CMakeLists.txt and unit_tests/CMakeLists.txt now set
  CMAKE_EXPORT_COMPILE_COMMANDS, and a `.clangd` file in each points
  clangd at its `_build/compile_commands.json`.
- `/opt/gcc-arm-none-eabi` is a link to
  `/Applications/ArmGNUToolchain/16.2.rel1`, and CMake records the
  resolved path, so `--query-driver` now names both places.

### 2026-12-16: hide the Restricted Mode banner

- `git difftool` runs `~/bin/vsdiff.sh`, which opens a new window with
  `code --new-window --diff --wait`. Git writes the old side of each file
  to `$TMPDIR`, outside any trusted folder, so every diff window opened
  in Restricted Mode with a banner.
- `security.workspace.trust.banner: never` hides the banner. Restricted
  Mode still applies; it does not matter for viewing a diff. Trusting
  `$TMPDIR` or turning workspace trust off would also work, but would
  trust far more than diffs.

### 2026-12-16: Ctrl-Left/Right move by word

- keybindings.json: Ctrl-Left/Right run cursorWordLeft and
  cursorWordEndRight, the same commands as Option-Left/Right; with Shift
  they select. Bound only while a text input has focus, so the
  terminal keeps its own handling.
- macOS's own "Move left/right a space" shortcuts use Ctrl-Left/Right;
  they are off on this Mac (System Settings > Keyboard > Keyboard
  Shortcuts > Mission Control). On a new Mac, turn them off first.

### 2026-12-16: Opt-Ctrl-C toggles column selection

- keybindings.json: Opt-Ctrl-C runs editor.action.toggleColumnSelection
  while an editor has focus. In column mode, Shift-arrows and mouse
  drags select a rectangle; press it again to go back. No installed
  extension binds this key.

### 2026-12-16: Ctrl-M selection mark with a moving highlight

- Built in, no extension. VS Code has a selection anchor
  (editor.action.setSelectionAnchor, selectFromAnchorToCursor,
  cancelSelectionAnchor) and a `selectionAnchorSet` context key while
  one exists. The Select By extension's `selectby.mark` was the other
  choice, but it shows no highlight until the second press.
- keybindings.json:
  - Ctrl-M with no anchor sets one; Ctrl-M with an anchor selects from
    it to the cursor and drops it.
  - While the anchor is set, the movement keys (arrows, Home/End,
    Page Up/Down, Option-, Ctrl- and Cmd-arrows) run their Select
    variants, so the highlight follows the cursor. Up/Down and the
    Page keys yield to the completion list when it is open.
  - Escape drops the anchor and the selection (runCommands).
  - These entries come last in the file: for the same key, a later
    entry wins, so they override the Ctrl-Left/Right word bindings.
- Clicks, Find and Go to Definition move the cursor without extending
  the highlight; the second Ctrl-M still selects from the anchor.

### 2026-12-16: Ctrl-Backspace and Ctrl-Delete delete by word

- keybindings.json: Ctrl-Backspace runs deleteWordLeft and Ctrl-Delete
  runs deleteWordRight, the commands Option-Backspace and Option-Delete
  run on macOS. Bound while a text input has focus and the editor is
  not read-only; no installed extension binds these keys.
- A Mac keyboard without a forward Delete key sends it as
  Fn-Backspace, so Ctrl-Delete there is Fn-Ctrl-Backspace.

### 2026-12-16: Cmd-K deletes to end of line

- keybindings.json: Cmd-K runs deleteAllRight while a writable text
  input has focus. VS Code already binds this command to Ctrl-K and
  Cmd-Delete on macOS; Cmd-K is an extra, by choice.
- Cost: VS Code uses Cmd-K as the first key of many two-key shortcuts
  (Cmd-K Cmd-C comment, Cmd-K Cmd-U uncomment, Cmd-K Cmd-0/Cmd-J fold,
  Cmd-K Cmd-S Keyboard Shortcuts, Cmd-K Cmd-T theme, Cmd-K M language,
  Cmd-K V Markdown preview). With this binding they no longer work
  while typing in an editor; they still work from the file list, the
  terminal and read-only editors. Rebind any that are missed, or remove
  this entry to get them back.
- At the end of a line, deleteAllRight deletes the newline and joins
  the next line (Ctrl-K does the same). Accepted as is. A version that
  does nothing there (cursorEndSelect, then `paste` with empty text)
  was written but never tried, and not kept; plain deleteAllRight is
  simpler.

### 2026-12-16: Ctrl-Opt-R reverts the file

- keybindings.json: Ctrl-Opt-R runs workbench.action.files.revert
  (File: Revert File) anywhere but the terminal. VS Code's code calls
  revert with force set: no prompt, unsaved changes are discarded, and
  a file with no changes is reloaded from disk anyway. Untitled files
  are skipped.
- VS Code binds Ctrl-Opt-R only in the terminal (run recent command),
  so the binding excludes terminalFocus. No installed extension uses it.

### 2026-12-16: Cmd-D deletes the current line

- keybindings.json: Cmd-D runs editor.action.deleteLines (Delete Line,
  also Shift-Cmd-K) while typing in a writable editor. With several
  cursors or a selection, every line they touch is deleted.
- Cost: Cmd-D was "Add Selection to Next Find Match" (select the word,
  then add the next match as another cursor). It no longer works from
  the keyboard in editors; it is still in the Selection menu, and can
  be bound to another key.

### 2026-12-16: Ctrl-Up/Down page up and down

- keybindings.json: Ctrl-Up/Down run cursorPageUp and cursorPageDown in
  editors; with Shift they select. While a Ctrl-M anchor is set they
  extend the selection, like the other movement keys.
- macOS uses Ctrl-Up for Mission Control and Ctrl-Down for application
  windows; both are off on this Mac (System Settings > Keyboard >
  Keyboard Shortcuts > Mission Control). On a new Mac, turn them off
  first. VS Code and the installed extensions do not use these keys.

### 2026-12-16: Ctrl-H splits the editor top and bottom

- keybindings.json: Ctrl-H runs workbench.action.splitEditorDown
  anywhere but the terminal: the current file opens again in a new
  pane below, with the cursor there.
- Cost: on macOS, VS Code binds Ctrl-H as a second Backspace
  (deleteLeft) in text fields; that is gone. The terminal keeps Ctrl-H,
  which shells read as Backspace. No installed extension uses Ctrl-H.

### 2026-12-16: Ctrl-V splits the editor side by side

- keybindings.json: Ctrl-V runs workbench.action.splitEditorRight
  anywhere but the terminal: the current file opens again in a new
  pane to the right. Pairs with Ctrl-H, which splits top and bottom.
- VS Code and the installed extensions do not use Ctrl-V. The terminal
  keeps it, since shells use Ctrl-V to type the next key literally.

### 2026-12-16: Opt-arrows move between editor panes

- keybindings.json: Opt-Up/Down/Left/Right run
  workbench.action.focusAbove/Below/Left/RightGroup while typing in an
  editor: the cursor moves to the pane in that direction (from Ctrl-H
  and Ctrl-V splits). With no pane there, nothing happens.
- Cost, in editors only:
  - Opt-Up/Down were Move Line Up/Down (editor.action.moveLinesUp/
    DownAction); gone from the keyboard.
  - Opt-Left/Right were word left/right; Ctrl-Left/Right still do that.
  - Opt-Left/Right no longer select by word while a Ctrl-M mark is set;
    those two entries were removed from the mark block so the keys
    always move between panes. Ctrl-Left/Right still select by word
    there.
- Outside editors, Opt-arrows keep their other uses (Find history,
  lists, word moves in the terminal).

### 2026-12-16: clipboard history (Clipboard Manager)

- VS Code has one clipboard. Installed Clipboard Manager
  (EdgardMessias.clipboard-manager 1.8.1), listed in extensions.txt.
  Every copy and cut in VS Code goes onto a history list, newest first;
  defaults: 100 entries, duplicates moved to the top, kept across
  restarts, copies from other apps not recorded (onlyWindowFocused).
- Keys, the extension's own, while typing in a writable editor:
  - Cmd-Shift-V: Pick and Paste (clipboard-manager.editor.pickAndPaste),
    a list with preview to choose what to paste.
  - Cmd-Shift-C: Copy to Clipboard History (copyToHistory), adds the
    selection to the history only.
- Cost: extension bindings outrank VS Code's own, so while typing
  Cmd-Shift-V no longer toggles the Markdown preview in .md files, and
  Cmd-Shift-C no longer opens macOS Terminal. In the terminal both keys
  keep their copy and paste.

### 2026-12-16: bookmarks (Bookmarks)

- VS Code has no bookmarks. Installed Bookmarks (alefragnani.Bookmarks
  14.2.0), listed in extensions.txt. Bookmarks show in the margin, move
  with their line as you edit, and are kept per project; the Bookmarks
  view in the side bar lists them all.
- Keys, the extension's own, while typing in an editor:
  - Cmd-Opt-K: toggle a bookmark on the line (bookmarks.toggle).
  - Cmd-Opt-L / Cmd-Opt-J: next / previous bookmark.
  - Shift-Opt-L / Shift-Opt-J: extend the selection to the next /
    previous bookmark; Shift-Opt-K shrinks it.
  - Labeled bookmarks and lists (bookmarks.toggleLabeled,
    bookmarks.list, bookmarks.listFromAllFiles) are in the Command
    Palette, no keys.
- No clashes: VS Code uses Cmd-Opt-K only in the Keyboard Shortcuts
  editor and Cmd-Opt-L only in the Find box (Find in Selection); none
  of these keys is in keybindings.json or another extension.

### 2026-12-16: Cmd-R opens Find/Replace

- keybindings.json: Cmd-R runs editor.action.startFindReplaceAction
  (the Find box with the Replace field open, also Cmd-Opt-F) while an
  editor or its Find box has focus. A selection is used as the search
  text.
- VS Code uses Cmd-R only outside editors: in the terminal (run a
  recent command), in its browser view (reload) and to reload the
  window in developer builds. Those keep it. No extension uses it.

### 2026-12-16: Opt-Shift-Cmd-C copies the relative path in editors

- VS Code binds Copy Relative Path (copyRelativeFilePath) to
  Opt-Shift-Cmd-C only when an editor does not have focus; in editors
  its key is the two-key Cmd-K Opt-Shift-Cmd-C, which the Cmd-K
  binding blocks while typing. So the key did nothing in an editor.
- keybindings.json: Opt-Shift-Cmd-C runs copyRelativeFilePath while an
  editor has focus, copying the active file's path relative to the
  workspace folder.
- Copy Path (absolute, Opt-Cmd-C) has the same split: in editors it is
  Cmd-K Opt-Cmd-C. Fixed in the next entry.

### 2026-12-16: Opt-Cmd-C copies the absolute path in editors

- Copy Path (copyFilePath) has the same split as Copy Relative Path:
  Opt-Cmd-C outside editors, Cmd-K Opt-Cmd-C in them.
- In editors VS Code also binds Opt-Cmd-C to Toggle Find Case
  Sensitive (when editorFocus, which includes the Find box).
- keybindings.json: Opt-Cmd-C runs copyFilePath when editorTextFocus,
  that is with the cursor in the text. In the Find box (editorFocus
  but not editorTextFocus) Opt-Cmd-C still toggles case sensitivity;
  from the text, use the Find box's Aa button or click into the box.

### 2026-12-16: swap the copy-path keys in editors

- The relative path is the one used most, and adding Shift is awkward,
  so in editors the two keys are swapped from VS Code's defaults:
  - Opt-Cmd-C: copyRelativeFilePath, when editorTextFocus (the Find
    box keeps Opt-Cmd-C for case sensitivity, as before).
  - Opt-Shift-Cmd-C: copyFilePath (absolute), when editorFocus.
- The Explorer gets the same swap (when filesExplorerFocus &&
  !inputFocus, so not while renaming); it copies the selected file's
  or folder's path. Only the copy-path commands use these keys there.
- Elsewhere outside editors (tabs, other views) VS Code's defaults
  still apply: Opt-Cmd-C absolute, Opt-Shift-Cmd-C relative.

### 2026-12-16: PlantUML extension

- extensions.txt: jebbs.plantuml (preview with Opt-D, export to SVG or
  PNG from the Command Palette). For the .puml diagrams such as
  nrf's docs/uml.
- It needs Java, the PlantUML jar and Graphviz; Homebrew's plantuml
  package brings all three (brew install plantuml).
- settings.json: render locally, with full paths to Homebrew's Java,
  jar and dot. /usr/bin/java is only Apple's stub, which finds no Java
  runtime here, and VS Code started from the Dock does not have
  /opt/homebrew/bin in its PATH, so plain "java" and "dot" fail.
- Checked: that Java, jar and dot render nrf's ble_gap.puml to SVG.

### 2026-12-16: turn off Copilot and Chat

- VS Code kept asking to sign in to GitHub, for Copilot and the Chat
  view. Nothing here needs that sign-in: the git remotes are SSH
  (git@github.com:...) and use SSH keys, and this repo does the job
  of Settings Sync.
- settings.json: "chat.disableAIFeatures": true, which turns off
  Copilot and the Chat features and their sign-in prompts.
- If a badge on the Accounts icon (bottom of the activity bar) still
  shows, right-click the activity bar and untick Accounts. That is
  window state, not a setting, so this repo does not carry it.

### 2026-12-16: Python extensions

- extensions.txt: Python (ms-python.python), Pylance
  (ms-python.vscode-pylance, completion and type checking), Python
  Debugger (ms-python.debugpy) and Python Environments
  (ms-python.vscode-python-envs, picks venvs and interpreters).
- ms-python.python is listed too: Python Debugger requires it and
  installed it here as a dependency, and it in turn installed Python
  Environments. Listing it keeps install.sh's result explicit.
- No settings changed.

### 2026-12-16: Makefile Tools configures on open

- settings.json: "makefile.configureOnOpen": true, written by VS Code
  when its Makefile Tools prompt to configure a project was accepted.
  Makefile Tools then configures a folder with a Makefile when it
  opens. VS Code also reflowed plantuml.commandArgs onto three lines
  as it saved; no change in value.

### 2026-12-17: Pylint extension

- extensions.txt: Pylint (ms-python.pylint), which lints Python files
  as they are opened and saved and lists the findings in Problems.
- It runs its own bundled pylint (4.0.9 here; pylint.importStrategy
  defaults to useBundled), so no pip install is needed. To use a
  project's own pylint instead, set pylint.importStrategy to
  fromEnvironment.
- No settings changed.

### 2026-12-18: no "too many active changes" warning

- git difftool windows (~/bin/vsdiff.sh, `code --new-window --diff`)
  showed: The git repository at "/var/folders/.../T/git-blob-XXXX"
  has too many active changes, only a subset of Git features will be
  enabled. VS Code's Git extension takes the temp folder git writes
  the old file version into for a repository with every file
  changed. Why it sees a repository there was not confirmed.
- settings.json: "git.ignoreLimitWarning": true (the setting the
  warning's Don't Show Again button writes). The warning no longer
  shows for any repository, including a real one over git.statusLimit
  (10000 changes); Git features are still limited there.

### 2026-12-18: Ctrl-N/P go to the next/previous change in diffs

- keybindings.json: in a diff editor (textCompareEditorActive, with
  the cursor in its text), Ctrl-N runs
  workbench.action.compareEditor.nextChange and Ctrl-P
  previousChange. VS Code's own keys for these, Opt-F5 and
  Shift-Opt-F5, still work.
- Lost in diff editors: Ctrl-N/P as cursor down/up (macOS emacs-style
  keys). Elsewhere they are unchanged.
- Kept: while a suggestion, code action or parameter hint list is
  open, Ctrl-N/P still step through it (the bindings exclude
  suggestWidgetVisible, codeActionMenuVisible, parameterHintsVisible).
  Quick Open and other lists are outside the editor text, so they keep
  Ctrl-N/P too.
- Checked: no extension and no other binding here uses Ctrl-N/P.

### 2026-12-18: Find and Replace do not wrap around

- settings.json: "editor.find.loop": false (VS Code's default is
  true). In an editor's Find box, Next and Previous match (Enter,
  Shift-Enter, Cmd-G, Shift-Cmd-G) stop at the last or first match
  instead of wrapping to the other end of the file. Replace (one at a
  time) should move on the same way; not checked.
- Replace All still replaces every match in the file, or in the
  selection when Find in Selection is on (not checked either).
- Applies to editors' Find box only; the Search view (Shift-Cmd-F)
  searches across files and has no wrap.
- Diff editors' next/previous change (Ctrl-N/P, Opt-F5) still wrap
  from one end to the other: that is built into the diff editor's
  goToDiff, and no setting changes it. Only an extension of our own
  could stop it; not wanted.

### 2026-12-19: Cmd-. opens the declaration to the side

- keybindings.json: Cmd-. runs runCommands with
  workbench.action.splitEditorToRightGroup, then
  editor.action.revealDeclaration. The current file is copied into
  the group on the right (or a new one), and the cursor there jumps
  to the declaration of the symbol under it.
- Why two commands: VS Code has no "open declaration to the side".
  editor.action.openDeclarationToTheSide exists, but it is only an
  alias of revealDefinitionAside, which goes to the definition.
- Scope: editorTextFocus && editorHasDeclarationProvider &&
  !isInEmbeddedEditor.
- Takes over: Quick Fix (editor.action.quickFix, Cmd-. when text
  input has focus) in editors, and "change paste/drop type" right
  after a paste or drop. Cmd-. keeps its other jobs outside editors
  (terminal and Problems view quick fixes, chat agent picker).
  Quick Fix stays on the light bulb.
- Checked: both command ids, runCommands and the context keys exist
  in the VS Code bundle; no installed extension binds Cmd-.; the file
  parses. Not checked in VS Code itself.

### 2026-12-20: Enter continues /* */ comments in C and C++

- Cause: Enter inside a /** */ comment did not start the next line
  with " * ". cpptools adds those Enter rules (its setting
  C_Cpp.commentContinuationPatterns), but only when its language
  server runs. settings.json has C_Cpp.intelliSenseEngine "disabled"
  for clangd, so the rules were never installed. VS Code's built-in
  C++ rules continue only "//" comments. clangd adds none.
- Fix: comment-continuation/, a small extension of our own
  (natersoz.c-comment-continuation). On opening a C or C++ file it
  sets onEnterRules: cpptools' rules for comments that begin "/*"
  (covers "/**" too) and continue " * ", plus VS Code's two built-in
  C++ rules, since setting onEnterRules replaces the built-in list.
- build.sh zips it into a .vsix (no Node or vsce needed); install.sh
  builds and installs it when that version is not installed. Bump
  its version after any change.
- Checked: the rules, run under VS Code's own Node against sample
  lines, give " * " after "/**" and after " * text" lines, step back
  out after " */", and leave code lines and one-line /* */ alone.
  The .vsix installed with code --install-extension. Not checked in
  the editor; needs a window reload (or restart) first.

### 2026-12-20: Arm Assembly Support extension

- extensions.txt: arm.armls (Arm Assembly Support 0.16.0, Arm's ArmLS
  language server: highlighting, hover docs, completion, go to
  definition, diagnostics). Installed from VS Code's Extensions view;
  installing there does not change this repo, so it is listed by hand.
- It provides the language arm.aarch64-assembly for .s and .asm, for
  A-profile code (armls.defaultArchitecture A64 or A32). The nRF52's
  Cortex-M4 code is Thumb (gcc_startup_nrf52.s has .syntax unified,
  .thumb), which it does not name.
- settings.json mapped *.s and *.S to the language "arm", which no
  installed extension provides, so .s files opened as plain text and
  ArmLS never ran on them (that mapping wins over the extension's).
  Now they map to arm.aarch64-assembly, the extension's language id
  (it covers A32 too, despite the name), and
  armls.defaultArchitecture is "A32" instead of A64.
- Not checked in VS Code. Its diagnostics may flag valid Thumb code;
  armls.diagnostics.enable turns them off.

### 2026-12-20: no emoji picker in VS Code

- VS Code has no emoji picker of its own; the pop-up is macOS's Emoji
  & Symbols palette. macOS adds it to every app's Edit menu, with the
  key Ctrl-Cmd-Space.
- `defaults write com.microsoft.VSCode NSDisabledCharacterPaletteMenuItem
  -bool true` removes that menu item, and its key, from VS Code only.
  install.sh now sets it. It takes effect when VS Code next starts.
- The Fn/Globe key can open the same palette, depending on System
  Settings > Keyboard > "Press Globe key to" (com.apple.HIToolbox
  AppleFnUsageType: 0 Do Nothing, 1 Change Input Source, 2 Show Emoji
  & Symbols, 3 Start Dictation). It was unset here, so the macOS
  default applied. Now 0, Do Nothing; install.sh sets it too. This is
  system-wide, for every app, and takes effect after logging out and
  in (or at once if picked in System Settings).
- Checked: both defaults read back (1 and 0). Not checked in VS Code
  or after a new login.

### 2026-12-23: Shift-Cmd-F finds the previous match

- keybindings.json: Shift-Cmd-F runs
  editor.action.previousMatchFindAction (Find Previous) when
  editorFocus: in an editor's text or its Find box. Shift-Cmd-G, VS
  Code's own key for it, still works.
- Takes over Find in Files (workbench.action.findInFiles) while an
  editor has focus. Elsewhere, such as the Explorer or the terminal,
  Shift-Cmd-F still searches files. From an editor, use Edit > Find
  in Files or the Search icon in the activity bar.
- Checked: the command id exists in the VS Code bundle, no installed
  extension binds Shift-Cmd-F, and the file parses. Not checked in VS
  Code itself.

### 2026-12-25: Ctrl-N / Ctrl-P step through errors too

- keybindings.json: outside diff editors, Ctrl-N runs
  editor.action.marker.nextInFiles and Ctrl-P
  editor.action.marker.prevInFiles, the same as F8 and Shift-F8. In a
  diff editor (textCompareEditorActive) they still go to the next and
  previous change. The two pairs' when clauses cannot both hold.
- They step through what the Problems panel lists: warnings and infos
  as well as errors, from clangd and from builds run as a VS Code task
  with a problem matcher ($gcc). Errors from make typed in a terminal
  are not listed there.
- Costs Ctrl-N/P as cursor down/up in all editors; the arrow keys
  remain. Open suggestion, code action and parameter hint lists still
  use them.
- Checked: both command ids exist in the VS Code bundle, no installed
  extension binds Ctrl-N or Ctrl-P, and the file parses. Not checked
  in VS Code itself.

### 2026-12-25: Opt-Up / Opt-Down go to function starts

- keybindings.json: in editors, Opt-Up goes to the start of the
  previous function and Opt-Down to the start of the next. From inside
  a function, Opt-Up goes to its own start first. No wrapping at
  either end of the file.
- Neither VS Code nor an installed extension has such a command, so
  our own extension (comment-continuation/, now 0.0.2) adds two:
  natersoz.nextFunction and natersoz.previousFunction. They use the
  language server's symbols (clangd for C and C++), so they do nothing
  in files that have none. Declarations count when the server lists
  them as functions.
- Costs Opt-Up/Down as moves to the editor pane above/below, which now
  have no key of ours. Opt-Left/Right still move between panes.
- Checked: under VS Code's own Node, with clangd's symbols for nrf's
  nordic_ble_gattc_discovery_observable.cc, both commands stop at each
  of its three functions and stay put at the ends. The .vsix
  installed, and keybindings.json parses. Not checked in the editor;
  needs a window reload first.

### 2026-12-25: Cmd-I goes to a line number

- keybindings.json: Cmd-I runs workbench.action.gotoLine when
  editorTextFocus. Ctrl-G, VS Code's own key for it, still works.
- Takes over Trigger Suggest and the suggestion list's details toggle,
  which keep Ctrl-Space, and Inline Chat, which is unused here
  (chat.disableAIFeatures). The Markdown visual editor's italic is a
  different editor and is not affected.
- Checked: the command id exists in the VS Code bundle, no installed
  extension binds Cmd-I in text editors, and the file parses. Not
  checked in VS Code itself.
