import * as vscode from 'vscode';
import { ResearchFramework } from './research';
import { ResearchMode } from './core/prompts/sections/research-mode';
import { ResearchTools } from './core/tools/research-tools';
import { CitationsViewProvider, TemplatesViewProvider, SettingsViewProvider, ResearchPanelWebviewViewProvider } from './ui/research-panel/view-providers';
import { SettingsPanel } from './ui/research-panel/SettingsPanel';
// ResearchPanel is now rendered by ResearchPanelWebviewViewProvider, no direct import needed here

let debugChannel: vscode.OutputChannel; // Declare debugChannel outside to make it accessible to deactivate

// This method is called when the extension is activated
export async function activate(context: vscode.ExtensionContext) {
  console.log('Kilo Code: Entering activate function for Super Research Writer extension.');
  console.log('Super Research Writer extension is now active');
  console.log('Extension path:', context.extensionPath);
  console.log('Global storage path:', context.globalStoragePath);
  
  // Create a dedicated output channel for debugging
  debugChannel = vscode.window.createOutputChannel('Super Research Writer Debug');
  debugChannel.appendLine('Starting extension activation with debug logging');
  debugChannel.appendLine(`Extension path: ${context.extensionPath}`);
  debugChannel.appendLine(`Global storage path: ${context.globalStoragePath}`);
  debugChannel.show();

  // Initialize Research Framework
  // Get configuration with debug logging
  const config = vscode.workspace.getConfiguration('superResearchWriter');
  debugChannel.appendLine('Configuration loaded:');
  debugChannel.appendLine(`- localModeEnabled: ${config.get('localModeEnabled', true)}`);
  debugChannel.appendLine(`- telemetryEnabled: ${config.get('telemetryEnabled', false)}`);
  debugChannel.appendLine(`- logLevel: ${config.get('logLevel', 'info')}`);
  
  // Create ResearchFramework with extension context
  const researchFramework = new ResearchFramework({
    localModeEnabled: config.get('localModeEnabled', true),
    telemetryEnabled: config.get('telemetryEnabled', false),
    logLevel: config.get('logLevel', 'info'),
    environment: 'vscode',
    storage: {
      type: 'local',
      path: context.globalStoragePath
    },
    extensionContext: context, // Pass the extension context explicitly
    models: {
      default: vscode.workspace.getConfiguration('superResearchWriter').get('defaultModelProvider', 'local'),
      providers: {
        local: {
          enabled: config.get('localModelsEnabled', true),
          modelPath: config.get('localModelPath', '')
        },
        openai: {
          enabled: !!config.get('openaiApiKey', ''),
          apiKey: config.get('openaiApiKey', ''),
          defaultModel: config.get('openaiModel', 'gpt-4')
        },
        anthropic: {
          enabled: !!config.get('anthropicApiKey', ''),
          apiKey: config.get('anthropicApiKey', ''),
          defaultModel: config.get('anthropicModel', 'claude-3-opus-20240229')
        },
        ollama: {
          enabled: config.get('ollamaEnabled', false),
          baseUrl: config.get('ollamaBaseUrl', '')
        },
        kilocode: {
          enabled: !!config.get('kilocodeApiKey', ''),
          apiKey: config.get('kilocodeApiKey', ''),
          defaultModel: config.get('kilocodeModel', 'kilo-research-v1')
        },
        openrouter: {
          enabled: !!config.get('openrouterApiKey', ''),
          apiKey: config.get('openrouterApiKey', ''),
          defaultModel: config.get('openrouterModel', 'openai/gpt-4-turbo-preview')
        },
        gemini: {
          enabled: !!config.get('geminiApiKey', ''),
          apiKey: config.get('geminiApiKey', ''),
          defaultModel: config.get('geminiModel', 'gemini-1.5-pro')
        }
      }
    }
  });

  // We'll instantiate view providers after registering all commands
  debugChannel.appendLine('Will instantiate view providers after registering all commands.');

  // Initialize the Research Framework
  try {
    debugChannel.appendLine('Initializing Research Framework...');
    await researchFramework.initialize();
    debugChannel.appendLine('Research Framework initialized successfully');
    debugChannel.appendLine(`OpenAI API Key configured: ${!!config.get('openaiApiKey', '')}`);
    console.log('Research Framework initialized successfully');
    console.log('OpenAI API Key configured:', !!config.get('openaiApiKey', ''));
  } catch (error) {
    debugChannel.appendLine(`ERROR: Failed to initialize Research Framework: ${error}`);
    debugChannel.appendLine(`ERROR message: ${error.message}`);
    debugChannel.appendLine(`ERROR stack: ${error.stack}`);
    console.error('Failed to initialize Research Framework:', error);
    console.error('Error message:', error.message);
    
    // Check if the error is related to API key configuration
    if (error.message && error.message.includes('API key is required')) {
      vscode.window.showErrorMessage(
        'API key configuration is required for the selected model provider',
        'Configure API Keys'
      ).then(selection => {
        if (selection === 'Configure API Keys') {
          vscode.commands.executeCommand('superResearchWriter.configureApiKeys');
        }
      });
    } else {
      vscode.window.showErrorMessage(`Failed to initialize Research Framework: ${error.message}`);
    }
  }

  // Initialize Research Mode with debug logging
  debugChannel.appendLine('Initializing Research Mode...');
  const researchMode = new ResearchMode();
  debugChannel.appendLine('Research Mode initialized.');

  // Initialize Research Tools with debug logging
  debugChannel.appendLine('Initializing Research Tools...');
  const researchTools = new ResearchTools(researchFramework);
  debugChannel.appendLine('Research Tools initialized.');

  // 1. Register all commands first
  debugChannel.appendLine('Registering commands...');
  context.subscriptions.push(
    vscode.commands.registerCommand('superResearchWriter.activateResearchMode', () => {
      debugChannel.appendLine('Activating Research Mode...');
      console.log('Activating Research Mode...');
      vscode.window.showInformationMessage('Research Mode activated');
      // Logic to activate Research Mode
      researchMode.activate();
    }),
    
    vscode.commands.registerCommand('superResearchWriter.search', async () => {
      debugChannel.appendLine('superResearchWriter.search command executed.');
      const query = await vscode.window.showInputBox({
        prompt: 'Enter your research query',
        placeHolder: 'e.g., climate change impacts on agriculture'
      });
      
      if (query) {
        debugChannel.appendLine(`Search query: ${query}`);
        vscode.window.withProgress({
          location: vscode.ProgressLocation.Notification,
          title: 'Searching...',
          cancellable: false
        }, async (progress) => {
          try {
            const results = await researchTools.search(query);
            debugChannel.appendLine(`Search results: ${JSON.stringify(results)}`);
            // Send results to the webview
            if (researchPanelWebviewViewProvider._view) {
              debugChannel.appendLine('Sending searchResults to webview.');
              researchPanelWebviewViewProvider._view.webview.postMessage({
                type: 'searchResults',
                results: results
              });
              researchPanelWebviewViewProvider._view.show(true); // Ensure the panel is visible
            } else {
              debugChannel.appendLine('ERROR: Research Panel not active for search results.');
              vscode.window.showErrorMessage('Research Panel not active. Please open the Super Research Writer panel first.');
            }
          } catch (error) {
            debugChannel.appendLine(`ERROR: Error searching: ${error}`);
            vscode.window.showErrorMessage(`Error searching: ${error}`);
          }
          return Promise.resolve();
        });
      } else {
        debugChannel.appendLine('Search query was empty.');
      }
    }),
    
    vscode.commands.registerCommand('superResearchWriter.manageCitations', async () => {
      debugChannel.appendLine('superResearchWriter.manageCitations command executed.');
      // Reveal the research panel and switch to citations tab
      await vscode.commands.executeCommand('workbench.view.extension.super-research-writer');
      if (researchPanelWebviewViewProvider._view) {
        debugChannel.appendLine('Switching webview tab to citations.');
        researchPanelWebviewViewProvider._view.webview.postMessage({ type: 'switchTab', tab: 'citations' });
        researchPanelWebviewViewProvider._view.show(true);
      } else {
        debugChannel.appendLine('ERROR: Research Panel not active for managing citations.');
      }
    }),
    
    vscode.commands.registerCommand('superResearchWriter.manageTemplates', async () => {
      debugChannel.appendLine('superResearchWriter.manageTemplates command executed.');
      // Reveal the research panel and switch to templates tab
      await vscode.commands.executeCommand('workbench.view.extension.super-research-writer');
      if (researchPanelWebviewViewProvider._view) {
        debugChannel.appendLine('Switching webview tab to templates.');
        researchPanelWebviewViewProvider._view.webview.postMessage({ type: 'switchTab', tab: 'templates' });
        researchPanelWebviewViewProvider._view.show(true);
      } else {
        debugChannel.appendLine('ERROR: Research Panel not active for managing templates.');
      }
    }),
    
    vscode.commands.registerCommand('superResearchWriter.exportBibliography', async () => {
      debugChannel.appendLine('superResearchWriter.exportBibliography command executed.');
      // Reveal the research panel and switch to export tab
      await vscode.commands.executeCommand('workbench.view.extension.super-research-writer');
      if (researchPanelWebviewViewProvider._view) {
        debugChannel.appendLine('Switching webview tab to export.');
        researchPanelWebviewViewProvider._view.webview.postMessage({ type: 'switchTab', tab: 'export' });
        researchPanelWebviewViewProvider._view.show(true);
      } else {
        debugChannel.appendLine('ERROR: Research Panel not active for exporting bibliography.');
      }
    }),
    
    vscode.commands.registerCommand('superResearchWriter.openSettings', () => {
      debugChannel.appendLine('superResearchWriter.openSettings command executed.');
      // Create a URI for the extension
      const extensionUri = vscode.Uri.file(context.extensionPath);
      const settingsViewProvider = new SettingsViewProvider(researchFramework);
      context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('superResearchWriter.settings', settingsViewProvider)
      );
      vscode.commands.executeCommand('workbench.view.extension.super-research-writer');
      debugChannel.appendLine('Settings view provider registered and panel opened.');
    }),
    
    vscode.commands.registerCommand('superResearchWriter.configureApiKeys', () => {
      debugChannel.appendLine('superResearchWriter.configureApiKeys command executed.');
      // First, make sure the Super Research Writer view container is visible
      vscode.commands.executeCommand('workbench.view.extension.super-research-writer').then(() => {
        // Then register and show the settings view
        const settingsViewProvider = new SettingsViewProvider(researchFramework);
        context.subscriptions.push(
          vscode.window.registerWebviewViewProvider('superResearchWriter.settings', settingsViewProvider)
        );
        debugChannel.appendLine('Settings view provider registered for API key configuration.');
        
        // Show a notification guiding the user
        vscode.window.showInformationMessage(
          'Please configure your API keys in the settings panel. Required fields are marked with an asterisk (*)',
          'OK'
        );
      });
    }),
    
    vscode.commands.registerCommand('superResearchWriter.openResearchPanel', async () => {
      debugChannel.appendLine('superResearchWriter.openResearchPanel command executed. Attempting to open panel.');
      console.log('Kilo Code: superResearchWriter.openResearchPanel command executed.');
      
      try {
        // First, reveal the view container
        debugChannel.appendLine('Revealing view container: workbench.view.extension.super-research-writer');
        await vscode.commands.executeCommand('workbench.view.extension.super-research-writer');
        
        // Then, focus on the specific view
        debugChannel.appendLine('Focusing on view: superResearchWriter.researchPanel');
        
        // Use a more direct approach to show the view
        const viewId = 'superResearchWriter.researchPanel';
        await vscode.commands.executeCommand(`${viewId}.focus`);
        
        debugChannel.appendLine('Research Panel revealed successfully using focus command.');
      } catch (error) {
        debugChannel.appendLine(`ERROR: Failed to open Research Panel: ${error.message}`);
        console.error('Failed to open Research Panel:', error);
        vscode.window.showErrorMessage(`Failed to open Research Panel: ${error.message}`);
      }
    })
  );
  debugChannel.appendLine('All commands registered successfully.');

  // 2. Create status bar item after commands are registered
  debugChannel.appendLine('Creating status bar item...');
  const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusBarItem.text = "$(book) Research";
  statusBarItem.tooltip = "Open Super Research Writer";
  statusBarItem.command = 'superResearchWriter.openResearchPanel';
  statusBarItem.show();
  context.subscriptions.push(statusBarItem);
  debugChannel.appendLine('Status bar item created and shown.');

  // 3. Instantiate view providers after commands are registered
  debugChannel.appendLine('Instantiating view providers...');
  const researchPanelWebviewViewProvider = new ResearchPanelWebviewViewProvider(researchFramework);
  const citationsViewProvider = new CitationsViewProvider(researchFramework);
  const templatesViewProvider = new TemplatesViewProvider(researchFramework);
  const settingsViewProvider = new SettingsViewProvider(researchFramework);
  debugChannel.appendLine('View providers instantiated (research panel, citations, templates, settings).');

  // 4. Register view providers last
  debugChannel.appendLine('Registering view providers...');
  vscode.window.registerTreeDataProvider('superResearchWriter.citations', citationsViewProvider);
  vscode.window.registerTreeDataProvider('superResearchWriter.templates', templatesViewProvider);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('superResearchWriter.settings', settingsViewProvider),
    vscode.window.registerWebviewViewProvider('superResearchWriter.researchPanel', researchPanelWebviewViewProvider)
  );
  debugChannel.appendLine('Tree data providers and webview view providers registered.');

  // Export the research framework for use by other extensions
  return {
    researchFramework
  };
}

// This method is called when the extension is deactivated
export function deactivate() {
  console.log('Super Research Writer extension is now deactivated');
  // Dispose of the debug channel when the extension deactivates
  if (debugChannel) {
    debugChannel.dispose();
  }
}