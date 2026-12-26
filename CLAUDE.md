# dotfiles: notes for Claude

Nat's personal configuration, tracked so each change can be retraced.
Remote: `git@github.com:natersoz/dotfiles.git`. VS Code is in
`vscode/`; `.zshrc`, `.gitconfig` and `.gdbinit` are in `home/`. macOS
only (Apple silicon, zsh, Homebrew in `/opt/homebrew`).

The repo is public: never put secrets in it. They go in
`~/.zshrc.local`, which `.zshrc` loads and which is not tracked.

## Layout

| File                      | Purpose                                       |
|---------------------------|-----------------------------------------------|
| `vscode/settings.json`    | User settings (JSONC), symlinked into VS Code |
| `vscode/keybindings.json` | Key bindings (JSONC), symlinked into VS Code  |
| `vscode/extensions.txt`   | Extension ids; install.sh installs missing    |
| `vscode/install.sh`       | Links the two files, installs extensions      |
| `vscode/clean_install.sh` | Nat's: moves VS Code's folders aside          |
| `vscode/comment-continuation/` | Our extension; install.sh builds it |
| `vscode/NOTES.md`         | Dated log of every change and its reasons     |
| `home/`                   | `zshrc`, `gitconfig`, `gdbinit`, symlinked as |
|                           | `~/.<name>` by its install.sh; own NOTES.md   |

- VS Code's user folder is `~/Library/Application Support/Code/User/`;
  `settings.json` and `keybindings.json` there are symlinks into this
  repo, so edits here take effect at once, and settings changed in
  the VS Code UI show up in `git diff`.
- VS Code itself writes to `settings.json` (answers to prompts, and it
  reflows lines as it saves). Treat such changes as Nat's: point them
  out, do not revert or commit them unasked.
- `install.sh` moves any real file aside as `.bak.<timestamp>`.
  `clean_install.sh` moves `~/Library/Application Support/Code` and
  `~/.vscode` to `.old`; run neither unless asked.

## How a change goes

1. Nat asks for a change. Make it, and append a dated
   `### YYYY-MM-DD: <subject>` section to the end of `vscode/NOTES.md`
   saying what changed and why: the cause, what it overrides or
   costs, and what was checked. Only what was actually verified.
2. Nat tries it in VS Code and says "Works, commit it". Do not commit
   before that.
3. Commit, then ask whether to push. Push only when Nat says so.

- Stage files by name, only those changed for the request.
- Commit subject: `vscode: <what it does now>`; body: bullets giving
  each change's cause; end with the Co-Authored-By line.
- Nat sometimes commits and pushes directly; check `git status -sb`
  and `git log` before assuming where `main` is.
- Leave other uncommitted work alone and say it is there.

## Key bindings

- Each binding has a comment above it: the keys in Mac names
  (Opt, Cmd, Ctrl, Shift), what it does, and what it takes over.
- Scope every binding with a `when` clause, as narrow as works:
  `editorTextFocus`, `editorFocus`, `textInputFocus`,
  `!terminalFocus`, `!editorReadonly`, `filesExplorerFocus &&
  !inputFocus`, and so on.
- Before binding, check what VS Code and installed extensions already
  use the key for, and say what is lost. The defaults are in
  `/Applications/Visual Studio Code.app/Contents/Resources/app/out/vs/workbench/workbench.desktop.main.js`
  as numeric key codes: Ctrl (WinCtrl) 256, Alt 512, Shift 1024,
  Cmd (CtrlCmd) 2048; KeyA = 31, so a letter is 31 + its index;
  arrows Left 15, Up 16, Right 17, Down 18. Chords appear as
  `an(first,second)`. Extensions' keys are in their `package.json`
  under `~/.vscode/extensions/`.
- Check that every command id exists in that bundle or the
  extension's `package.json` before using it.
- Later entries for the same key win; user bindings beat extension
  bindings, which beat VS Code's own.
- Many Cmd-K defaults in editors are two-key chords that the Cmd-K
  binding (deleteAllRight) blocks while typing.
- macOS shortcuts can swallow keys first (Ctrl-arrows: Spaces,
  Mission Control). They are off on this Mac; install.sh does not
  change them.

## Checking

- Both JSON files are JSONC (comments, trailing commas). Check they
  parse after every edit: strip `//` comment lines and trailing
  commas, then `json.loads` in python3.
- The shell's `grep` is ugrep, which chokes on long patterns in the
  minified bundle; search it with python3 instead.
- `code` is at
  `/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code`
  (`--list-extensions`, `--install-extension <id>`).
- Install a new extension with `code`, then add its id to
  `extensions.txt`, including any dependency it pulled in.

## Style

- ASCII only. Plain, short sentences in comments and notes.
- `cp` and `rm` are interactive aliases in Nat's shell; use
  `command mv` / `command cp` in scripts.
