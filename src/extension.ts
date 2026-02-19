// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";
import katex from "./vscode-markdown-it-katex";

const markdownMathSetting = "markdown.math";

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
  function isEnabled(): boolean {
    const config = vscode.workspace.getConfiguration("markdown");
    return config.get<boolean>("math.enabled", true);
  }

  function getMacros(): { [key: string]: string } {
    const config = vscode.workspace.getConfiguration("markdown");
    return config.get<{ [key: string]: string }>("math.macros", {});
  }

  vscode.workspace.onDidChangeConfiguration(
    (e) => {
      if (e.affectsConfiguration(markdownMathSetting)) {
        vscode.commands.executeCommand("markdown.api.reloadPlugins");
      }
    },
    undefined,
    context.subscriptions,
  );

  return {
    extendMarkdownIt(md: any) {
      if (isEnabled()) {
        const settingsMacros = getMacros();
        const options = {
          enableFencedBlocks: true,
          globalGroup: true,
          macros: { ...settingsMacros },
        };
        md.core.ruler.push("reset-katex-macros", () => {
          options.macros = { ...settingsMacros };
        });
        return md.use(katex, options);
      }
      return md;
    },
  };
}

// This method is called when your extension is deactivated
export function deactivate() {}
