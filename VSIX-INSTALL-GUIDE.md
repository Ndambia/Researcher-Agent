# Super Research Writer Extension Installation Guide

This guide provides instructions for packaging and installing the Super Research Writer VS Code extension.

## Packaging the Extension

The extension has been packaged into a VSIX file that can be installed directly in VS Code. If you need to repackage the extension, follow these steps:

1. Ensure you have Node.js installed on your system
2. Open a terminal in the extension's root directory
3. Run the packaging script:
   ```
   .\package-extension.bat
   ```
4. The script will create a file named `super-research-writer-1.0.1.vsix` in the root directory

## Installing the Extension

### Method 1: Using VS Code UI

1. Open VS Code
2. Go to the Extensions view by clicking on the Extensions icon in the Activity Bar or pressing `Ctrl+Shift+X`
3. Click on the "..." (More Actions) button at the top of the Extensions view
4. Select "Install from VSIX..."
5. Navigate to and select the `super-research-writer-1.0.1.vsix` file
6. VS Code will install the extension and prompt you to reload

### Method 2: Using Command Line

1. Open a terminal
2. Navigate to the directory containing the VSIX file
3. Run the following command:
   ```
   code --install-extension super-research-writer-1.0.1.vsix
   ```
4. VS Code will install the extension and may need to be restarted

## Troubleshooting

### Extension Not Found After Installation

If you encounter an error like `Extension 'super-research-writer-team.super-research-writer' not found` when trying to install via command line:

1. Make sure VS Code is in your PATH
2. Try installing using the VS Code UI method instead
3. Check if there are any error messages in the VS Code Developer Tools (Help > Toggle Developer Tools)

### Canvas Module Warning

The warning about the missing 'canvas' module during packaging is expected and won't affect the extension's functionality in VS Code.

### Large Extension Size

The extension is quite large (~578MB) due to the inclusion of many files. This is normal for this extension and won't affect its functionality, but may take longer to install.

## Verifying Installation

After installation:

1. Open VS Code
2. Go to the Extensions view
3. Search for "Super Research Writer" in the installed extensions
4. You should see the extension listed with version 1.0.1

## Using the Extension

Once installed, you can access the extension features through:

1. The Super Research Writer icon in the Activity Bar
2. The command palette (`Ctrl+Shift+P`) by typing "Super Research Writer"
3. Right-click context menu options when editing text files