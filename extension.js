// Aero Language VS Code Extension
const vscode = require('vscode');
const { exec } = require('child_process');
const path = require('path');

function activate(context) {
    console.log('Aero Language extension activated');
    
    // Register compile command
    let compileCommand = vscode.commands.registerCommand('aerolang.compile', () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No active editor');
            return;
        }
        
        const filePath = editor.document.fileName;
        if (!filePath.endsWith('.aer')) {
            vscode.window.showErrorMessage('Not an Aero file (.aer)');
            return;
        }
        
        // Get compiler path from config
        const config = vscode.workspace.getConfiguration('aerolang');
        const compilerPath = config.get('compilerPath') || 'AeroLang.exe';
        
        // Compile the file
        vscode.window.showInformationMessage(`Compiling ${path.basename(filePath)}...`);
        
        exec(`"${compilerPath}" "${filePath}"`, (error, stdout, stderr) => {
            if (error) {
                vscode.window.showErrorMessage(`Compilation failed: ${error.message}`);
                console.error(stderr);
            } else {
                vscode.window.showInformationMessage('Compilation successful!');
                console.log(stdout);
            }
        });
    });
    
    // Register show reference command
    let referenceCommand = vscode.commands.registerCommand('aerolang.showReference', () => {
        vscode.env.openExternal(vscode.Uri.parse(
            'https://github.com/aerolang/aerolang/blob/main/AERO_FULL_REFERENCE.md'
        ));
    });
    
    // Register run command
    let runCommand = vscode.commands.registerCommand('aerolang.runProgram', () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No active editor');
            return;
        }
        
        const filePath = editor.document.fileName;
        const exePath = filePath.replace('.aer', '.exe');
        
        if (!require('fs').existsSync(exePath)) {
            vscode.window.showErrorMessage('Executable not found. Compile first.');
            return;
        }
        
        exec(`"${exePath}"`, (error, stdout, stderr) => {
            if (error) {
                vscode.window.showErrorMessage(`Execution failed: ${error.message}`);
            } else {
                // Show output in terminal
                const terminal = vscode.window.createTerminal('Aero Program');
                terminal.show();
                terminal.sendText(stdout);
            }
        });
    });
    
    // Auto-compile on save if enabled
    let disposable = vscode.workspace.onDidSaveTextDocument((document) => {
        if (document.languageId === 'aero') {
            const config = vscode.workspace.getConfiguration('aerolang');
            if (config.get('autoCompile')) {
                vscode.commands.executeCommand('aerolang.compile');
            }
        }
    });
    
    // Add commands to context
    context.subscriptions.push(compileCommand, referenceCommand, runCommand, disposable);
    
    // Show welcome message
    vscode.window.showInformationMessage(
        'Aero Language extension loaded! Use Command Palette: "Aero: Compile"'
    );
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
};