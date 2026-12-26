#!/bin/zsh
# Link the tracked shell, git and gdb config into the home folder.
# Safe to run again: an existing real file is moved aside with a timestamp.

set -eu

here=${0:A:h}

for f in zshrc gitconfig gdbinit; do
    dst="$HOME/.$f"
    if [[ -L "$dst" && "$(readlink "$dst")" == "$here/$f" ]]; then
        echo "ok      .$f already linked"
        continue
    fi
    if [[ -e "$dst" || -L "$dst" ]]; then
        bak="$dst.bak.$(date +%Y%m%d-%H%M%S)"
        command mv "$dst" "$bak"
        # An old .zshrc may hold secrets.
        [[ -L "$bak" ]] || chmod 600 "$bak"
        echo "backup  .$f -> $bak"
    fi
    ln -s "$here/$f" "$dst"
    echo "linked  .$f"
done

if [[ ! -e "$HOME/.zshrc.local" ]]; then
    echo "note    no ~/.zshrc.local: put secrets such as GH_TOKEN there"
fi
