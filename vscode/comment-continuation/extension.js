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

// Next/previous function start, which VS Code has no command for. The
// functions come from the language server's document symbols (clangd for
// C and C++), so this works in any language that has them.
const functionKinds = new Set([
    vscode.SymbolKind.Function,
    vscode.SymbolKind.Method,
    vscode.SymbolKind.Constructor,
    vscode.SymbolKind.Operator,
]);

function functionStarts(symbols) {
    const starts = [];
    for (const s of symbols || []) {
        if (functionKinds.has(s.kind)) {
            starts.push((s.range || s.location.range).start);
        }
        starts.push(...functionStarts(s.children));
    }
    return starts;
}

// Move the cursor to the nearest function start after (or before) it.
// Past the last (or first) one it stays put: no wrapping.
async function goToFunction(next) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        return;
    }
    const symbols = await vscode.commands.executeCommand(
        "vscode.executeDocumentSymbolProvider", editor.document.uri);
    const from = editor.selection.active;
    const starts = functionStarts(symbols)
        .filter((p) => (next ? p.isAfter(from) : p.isBefore(from)))
        .sort((a, b) => a.compareTo(b));
    const target = next ? starts[0] : starts[starts.length - 1];
    if (target) {
        editor.selection = new vscode.Selection(target, target);
        editor.revealRange(new vscode.Range(target, target),
            vscode.TextEditorRevealType.InCenterIfOutsideViewport);
    }
}

function activate(context) {
    context.subscriptions.push(
        vscode.commands.registerCommand("natersoz.nextFunction", () => goToFunction(true)),
        vscode.commands.registerCommand("natersoz.previousFunction", () => goToFunction(false)));
    for (const id of ["c", "cpp"]) {
        context.subscriptions.push(
            vscode.languages.setLanguageConfiguration(id, { onEnterRules: rules }));
    }
}

module.exports = { activate };
