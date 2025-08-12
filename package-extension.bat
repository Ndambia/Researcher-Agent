@echo off
echo Creating VS Code Extension Package...

:: Create a backup of the original package.json
echo Backing up original package.json...
copy package.json package.json.backup

:: Merge necessary fields from extension-package.json into package.json
echo Merging configuration from extension-package.json...
node -e "const fs = require('fs'); const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8')); const extPkg = JSON.parse(fs.readFileSync('extension-package.json', 'utf8')); pkg.displayName = extPkg.displayName || 'Super Research Writer'; pkg.categories = extPkg.categories || pkg.categories || []; pkg.icon = 'resources/icon.png'; fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));"

:: Run vsce package command
echo Running vsce package...
call npx vsce package

:: Restore the original package.json
echo Restoring original package.json...
copy package.json.backup package.json
del package.json.backup

echo Package created successfully!
echo You can install the extension with: code --install-extension super-research-writer-1.0.1.vsix