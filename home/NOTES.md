# Home folder config

Files linked into the home folder, and a dated log of changes.

| File         | Purpose                                             |
|--------------|-----------------------------------------------------|
| `zshrc`      | `~/.zshrc`                                          |
| `gitconfig`  | `~/.gitconfig`; `git config --global` writes here   |
| `gdbinit`    | `~/.gdbinit`                                        |
| `install.sh` | Links the three; moves real files aside as `.bak.*` |

This repo is public. Secrets go in `~/.zshrc.local`, which `.zshrc`
loads and which is not tracked. On a new Mac, run `home/install.sh`,
then create that file (mode 600) with:

```bash
export GH_TOKEN=<token>
```

## Log

### 2026-12-25: track .zshrc, .gitconfig and .gdbinit

- Copied from this Mac and replaced by symlinks. The only edit: the
  GH_TOKEN line moved from .zshrc to ~/.zshrc.local.
- .zshrc names Impinj hosts and paths, and .gitconfig has Nat's Gmail
  address; both become public with a push.
- They point at things not in this repo: scripts in ~/bin (vsdiff.sh,
  meld_diff.sh and others), and files missing on this Mac: ~/.gitignore
  (core.excludesfile), ~/.stCommitMsg (commit.template) and ~/.zsh.
- Checked: GH_TOKEN, the aliases, PATH and git's global settings are
  the same before and after linking; a second install.sh run changes
  nothing; a search for tokens and passwords in the three files found
  none.
