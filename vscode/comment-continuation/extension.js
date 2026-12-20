// Enter inside a /* */ or /** */ comment in C and C++ starts the next
// line with " * ", as cpptools does. cpptools installs these rules only
// when its IntelliSense is on, and settings.json turns it off for clangd.
// The rules are cpptools' own (comment begin "/*", continue " * "), plus
// the two from VS Code's built-in cpp language-configuration.json:
// setLanguageConfiguration replaces the built-in onEnterRules.
const vscode = require("vscode");

const None = vscode.IndentAction.None;
const IndentOutdent = vscode.IndentAction.IndentOutdent;

const rules = [
    // "/*" or "/**" with "*/" right after the cursor: open the comment.
    {
        beforeText: /^\s*\/\*(?!\/)([^\*]|\*(?!\/))*$/,
        afterText: /^\s*\*\/$/,
        action: { indentAction: IndentOutdent, appendText: " * " },
    },
    // First line of an open comment.
    {
        beforeText: /^\s*\/\*(?!\/)([^\*]|\*(?!\/))*$/,
        action: { indentAction: None, appendText: " * " },
    },
    // A " * " line, below "/*" or another " * " line.
    {
        beforeText: /^(\t|[ ])*[ ]\*([ ]([^\*]|\*(?!\/))*)?$/,
        previousLineText: /(?=^(\s*(\/\*|\*)).*)(?=(?!(\s*\*\/)))/,
        action: { indentAction: None, appendText: "* " },
    },
    // After " */": back out the one-space indent.
    {
        beforeText: /^(\t|[ ])*\*\/\s*$/,
        action: { indentAction: None, removeText: 1 },
    },
    // After " * text */": the same.
    {
        beforeText: /^(\t|[ ])*\*[^/]*\*\/\s*$/,
        action: { indentAction: None, removeText: 1 },
    },
    // Built-in: outdent after a braceless if/for/while/else body.
    {
        previousLineText: /^\s*(((else ?)?if|for|while)\s*\(.*\)\s*|else\s*)$/,
        beforeText: /^\s+([^{i\s]|i(?!f\b))/,
        action: { indentAction: vscode.IndentAction.Outdent },
    },
    // Built-in: continue a "// " comment when text follows the cursor.
    {
        beforeText: /^\s*\/\/\s*\S|\s\/\/\s+\S/,
        afterText: /^(?!\s*$)/,
        action: { indentAction: None, appendText: "// " },
    },
];

function activate(context) {
    for (const id of ["c", "cpp"]) {
        context.subscriptions.push(
            vscode.languages.setLanguageConfiguration(id, { onEnterRules: rules }));
    }
}

module.exports = { activate };
