#!/bin/zsh
# Link the tracked VS Code config into place and install missing extensions.
# Safe to run again: an existing real file is moved aside with a timestamp.

set -eu

here=${0:A:h}
user_dir="$HOME/Library/Application Support/Code/User"
code_bin="/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code"

mkdir -p "$user_dir"

for f in settings.json keybindings.json; do
    dst="$user_dir/$f"
    if [[ -L "$dst" && "$(readlink "$dst")" == "$here/$f" ]]; then
        echo "ok      $f already linked"
        continue
    fi
    if [[ -e "$dst" || -L "$dst" ]]; then
        bak="$dst.bak.$(date +%Y%m%d-%H%M%S)"
        command mv "$dst" "$bak"
        echo "backup  $f -> $bak"
    fi
    ln -s "$here/$f" "$dst"
    echo "linked  $f"
done

# No macOS Emoji & Symbols palette in VS Code: drop the item macOS adds
# to its Edit menu, and with it Ctrl-Cmd-Space. Takes effect when VS
# Code next starts.
defaults write com.microsoft.VSCode NSDisabledCharacterPaletteMenuItem -bool true
echo "ok      no Emoji & Symbols menu item"

# Nor from the Globe (Fn) key: set "Press Globe key to" Do Nothing
# (0; 2 is Show Emoji & Symbols). This one is system-wide, for every
# app; it takes effect after logging out and in.
defaults write com.apple.HIToolbox AppleFnUsageType -int 0
echo "ok      Globe key does nothing"

if [[ "${1:-}" == "--no-extensions" ]]; then
    exit 0
fi

installed=$("$code_bin" --list-extensions)
grep -vE '^\s*(#|$)' "$here/extensions.txt" | while read -r ext; do
    if print -r -- "$installed" | grep -qixF "$ext"; then
        echo "ok      $ext"
    else
        "$code_bin" --install-extension "$ext"
    fi
done

# Our own extension, not on the Marketplace: build and install it.
# After changing it, bump the version in its package.json so this
# reinstalls it.
own="natersoz.c-comment-continuation"
version=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["version"])' \
    "$here/comment-continuation/package.json")
if "$code_bin" --list-extensions --show-versions | grep -qixF "$own@$version"; then
    echo "ok      $own"
else
    vsix="${TMPDIR:-/tmp}/c-comment-continuation.vsix"
    "$here/comment-continuation/build.sh" "$vsix"
    "$code_bin" --install-extension "$vsix" --force
fi
