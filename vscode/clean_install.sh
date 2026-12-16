#!/bin/zsh
# Move vscode configuration files and directory into a backup location.
# Restarting vscode will recreate the default working environment.
# Note: This does not affect workspace related configurations.
# Project specific settings are contained in project_dir/.vscode
mv ~/Library/Application\ Support/Code ~/Library/Application\ Support/Code.old
mv ~/.vscode ~/.vscode.old

