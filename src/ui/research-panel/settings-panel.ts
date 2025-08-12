import * as vscode from 'vscode';
import { ResearchFramework } from '../../research';

/**
 * Settings Panel
 * 
 * This class provides a webview panel for configuring the Super Research Writer settings.
 */
export class SettingsPanel {
  public static currentPanel: SettingsPanel | undefined;
  private readonly _panel: vscode.WebviewPanel;
  private readonly _extensionUri: vscode.Uri;
  private _disposables: vscode.Disposable[] = [];
  private _researchFramework: ResearchFramework;

  /**
   * Create or show the settings panel
   * 
   * @param extensionUri Extension URI
   * @param researchFramework Research Framework
   */
  public static createOrShow(extensionUri: vscode.Uri, researchFramework: ResearchFramework) {
    const column = vscode.window.activeTextEditor
      ? vscode.window.activeTextEditor.viewColumn
      : undefined;

    // If we already have a panel, show it
    if (SettingsPanel.currentPanel) {
      SettingsPanel.currentPanel._panel.reveal(column);
      return;
    }

    // Otherwise, create a new panel
    const panel = vscode.window.createWebviewPanel(
      'superResearchWriterSettings',
      'Super Research Writer Settings',
      column || vscode.ViewColumn.One,
      {
        enableScripts: true,
        localResourceRoots: [
          vscode.Uri.file(extensionUri.fsPath + '/media'),
          vscode.Uri.file(extensionUri.fsPath + '/dist')
        ]
      }
    );

    SettingsPanel.currentPanel = new SettingsPanel(panel, extensionUri, researchFramework);
  }

  /**
   * Constructor
   * 
   * @param panel Webview panel
   * @param extensionUri Extension URI
   * @param researchFramework Research Framework
   */
  private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri, researchFramework: ResearchFramework) {
    this._panel = panel;
    this._extensionUri = extensionUri;
    this._researchFramework = researchFramework;

    // Set the webview's initial html content
    this._update();

    // Listen for when the panel is disposed
    // This happens when the user closes the panel or when the panel is closed programmatically
    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

    // Update the content based on view changes
    this._panel.onDidChangeViewState(
      e => {
        if (this._panel.visible) {
          this._update();
        }
      },
      null,
      this._disposables
    );

    // Handle messages from the webview
    this._panel.webview.onDidReceiveMessage(
      async message => {
        switch (message.command) {
          case 'saveSettings':
            await this._saveSettings(message.settings);
            break;
          case 'getSettings':
            this._sendSettings();
            break;
        }
      },
      null,
      this._disposables
    );
  }

  /**
   * Dispose the panel
   */
  public dispose() {
    SettingsPanel.currentPanel = undefined;

    // Clean up our resources
    this._panel.dispose();

    while (this._disposables.length) {
      const x = this._disposables.pop();
      if (x) {
        x.dispose();
      }
    }
  }

  /**
   * Update the webview content
   */
  private _update() {
    const webview = this._panel.webview;
    this._panel.title = 'Super Research Writer Settings';
    this._panel.webview.html = this._getHtmlForWebview(webview);
    this._sendSettings();
  }

  /**
   * Send settings to the webview
   */
  private async _sendSettings() {
    try {
      const config = vscode.workspace.getConfiguration('superResearchWriter');
      const settings = {
        localModeEnabled: config.get('localModeEnabled', true),
        telemetryEnabled: config.get('telemetryEnabled', false),
        logLevel: config.get('logLevel', 'info'),
        defaultModelProvider: config.get('defaultModelProvider', 'local'),
        localModelsEnabled: config.get('localModelsEnabled', true),
        localModelPath: config.get('localModelPath', ''),
        openaiApiKey: config.get('openaiApiKey', ''),
        openaiModel: config.get('openaiModel', 'gpt-4'),
        anthropicApiKey: config.get('anthropicApiKey', ''),
        anthropicModel: config.get('anthropicModel', 'claude-3-opus-20240229')
      };

      this._panel.webview.postMessage({
        command: 'settings',
        settings
      });
    } catch (error) {
      console.error('Error sending settings:', error);
    }
  }

  /**
   * Save settings
   * 
   * @param settings Settings to save
   */
  private async _saveSettings(settings: any) {
    try {
      const config = vscode.workspace.getConfiguration('superResearchWriter');
      
      // Update configuration
      await config.update('localModeEnabled', settings.localModeEnabled, vscode.ConfigurationTarget.Global);
      await config.update('telemetryEnabled', settings.telemetryEnabled, vscode.ConfigurationTarget.Global);
      await config.update('logLevel', settings.logLevel, vscode.ConfigurationTarget.Global);
      await config.update('defaultModelProvider', settings.defaultModelProvider, vscode.ConfigurationTarget.Global);
      await config.update('localModelsEnabled', settings.localModelsEnabled, vscode.ConfigurationTarget.Global);
      await config.update('localModelPath', settings.localModelPath, vscode.ConfigurationTarget.Global);
      await config.update('openaiApiKey', settings.openaiApiKey, vscode.ConfigurationTarget.Global);
      await config.update('openaiModel', settings.openaiModel, vscode.ConfigurationTarget.Global);
      await config.update('anthropicApiKey', settings.anthropicApiKey, vscode.ConfigurationTarget.Global);
      await config.update('anthropicModel', settings.anthropicModel, vscode.ConfigurationTarget.Global);

      // Update privacy module settings
      const privacyModule = this._researchFramework.getPrivacyModule();
      await privacyModule.updateSettings({
        localModeEnabled: settings.localModeEnabled,
        telemetryEnabled: settings.telemetryEnabled
      });

      // Show success message
      vscode.window.showInformationMessage('Super Research Writer settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      vscode.window.showErrorMessage(`Error saving settings: ${error.message}`);
    }
  }

  /**
   * Get HTML for the webview
   * 
   * @param webview Webview
   */
  private _getHtmlForWebview(webview: vscode.Webview) {
    return `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Super Research Writer Settings</title>
      <style>
        body {
          font-family: var(--vscode-font-family);
          padding: 20px;
          color: var(--vscode-foreground);
          background-color: var(--vscode-editor-background);
        }
        .container {
          max-width: 800px;
          margin: 0 auto;
        }
        h1 {
          color: var(--vscode-editor-foreground);
          font-size: 24px;
          margin-bottom: 20px;
        }
        .section {
          margin-bottom: 30px;
          padding: 15px;
          border: 1px solid var(--vscode-panel-border);
          border-radius: 5px;
        }
        .section h2 {
          margin-top: 0;
          font-size: 18px;
          color: var(--vscode-editor-foreground);
        }
        .form-group {
          margin-bottom: 15px;
        }
        label {
          display: block;
          margin-bottom: 5px;
          font-weight: bold;
        }
        input[type="text"],
        input[type="password"],
        select {
          width: 100%;
          padding: 8px;
          border: 1px solid var(--vscode-input-border);
          background-color: var(--vscode-input-background);
          color: var(--vscode-input-foreground);
          border-radius: 3px;
        }
        input[type="checkbox"] {
          margin-right: 5px;
        }
        button {
          background-color: var(--vscode-button-background);
          color: var(--vscode-button-foreground);
          border: none;
          padding: 8px 16px;
          border-radius: 3px;
          cursor: pointer;
          font-weight: bold;
        }
        button:hover {
          background-color: var(--vscode-button-hoverBackground);
        }
        .provider-section {
          margin-top: 10px;
          padding: 10px;
          border: 1px solid var(--vscode-panel-border);
          border-radius: 3px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Super Research Writer Settings</h1>
        
        <div class="section">
          <h2>General Settings</h2>
          <div class="form-group">
            <label>
              <input type="checkbox" id="localModeEnabled"> Enable Local-Only Mode
            </label>
            <p>When enabled, all operations will be performed locally without sending data to external services.</p>
          </div>
          <div class="form-group">
            <label>
              <input type="checkbox" id="telemetryEnabled"> Enable Telemetry
            </label>
            <p>When enabled, anonymous usage data will be collected to improve the extension.</p>
          </div>
          <div class="form-group">
            <label for="logLevel">Log Level</label>
            <select id="logLevel">
              <option value="error">Error</option>
              <option value="warn">Warning</option>
              <option value="info">Info</option>
              <option value="debug">Debug</option>
            </select>
          </div>
        </div>
        
        <div class="section">
          <h2>Model Settings</h2>
          <div class="form-group">
            <label for="defaultModelProvider">Default Model Provider</label>
            <select id="defaultModelProvider">
              <option value="local">Local</option>
              <option value="openai">OpenAI</option>
              <option value="anthropic">Anthropic</option>
            </select>
          </div>
          
          <div id="localProviderSection" class="provider-section">
            <h3>Local Models</h3>
            <div class="form-group">
              <label>
                <input type="checkbox" id="localModelsEnabled"> Enable Local Models
              </label>
            </div>
            <div class="form-group">
              <label for="localModelPath">Local Model Path</label>
              <input type="text" id="localModelPath" placeholder="Path to local model">
            </div>
          </div>
          
          <div id="openaiProviderSection" class="provider-section">
            <h3>OpenAI</h3>
            <div class="form-group">
              <label for="openaiApiKey">API Key</label>
              <input type="password" id="openaiApiKey" placeholder="OpenAI API Key">
            </div>
            <div class="form-group">
              <label for="openaiModel">Model</label>
              <select id="openaiModel">
                <option value="gpt-4">GPT-4</option>
                <option value="gpt-4-turbo">GPT-4 Turbo</option>
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
              </select>
            </div>
          </div>
          
          <div id="anthropicProviderSection" class="provider-section">
            <h3>Anthropic</h3>
            <div class="form-group">
              <label for="anthropicApiKey">API Key</label>
              <input type="password" id="anthropicApiKey" placeholder="Anthropic API Key">
            </div>
            <div class="form-group">
              <label for="anthropicModel">Model</label>
              <select id="anthropicModel">
                <option value="claude-3-opus-20240229">Claude 3 Opus</option>
                <option value="claude-3-sonnet-20240229">Claude 3 Sonnet</option>
                <option value="claude-3-haiku-20240307">Claude 3 Haiku</option>
              </select>
            </div>
          </div>
        </div>
        
        <button id="saveButton">Save Settings</button>
      </div>
      
      <script>
        (function() {
          const vscode = acquireVsCodeApi();
          
          // DOM elements
          const localModeEnabledCheckbox = document.getElementById('localModeEnabled');
          const telemetryEnabledCheckbox = document.getElementById('telemetryEnabled');
          const logLevelSelect = document.getElementById('logLevel');
          const defaultModelProviderSelect = document.getElementById('defaultModelProvider');
          const localModelsEnabledCheckbox = document.getElementById('localModelsEnabled');
          const localModelPathInput = document.getElementById('localModelPath');
          const openaiApiKeyInput = document.getElementById('openaiApiKey');
          const openaiModelSelect = document.getElementById('openaiModel');
          const anthropicApiKeyInput = document.getElementById('anthropicApiKey');
          const anthropicModelSelect = document.getElementById('anthropicModel');
          const saveButton = document.getElementById('saveButton');
          
          // Request settings from extension
          vscode.postMessage({ command: 'getSettings' });
          
          // Handle messages from the extension
          window.addEventListener('message', event => {
            const message = event.data;
            
            switch (message.command) {
              case 'settings':
                // Update UI with settings
                const settings = message.settings;
                localModeEnabledCheckbox.checked = settings.localModeEnabled;
                telemetryEnabledCheckbox.checked = settings.telemetryEnabled;
                logLevelSelect.value = settings.logLevel;
                defaultModelProviderSelect.value = settings.defaultModelProvider;
                localModelsEnabledCheckbox.checked = settings.localModelsEnabled;
                localModelPathInput.value = settings.localModelPath;
                openaiApiKeyInput.value = settings.openaiApiKey;
                openaiModelSelect.value = settings.openaiModel;
                anthropicApiKeyInput.value = settings.anthropicApiKey;
                anthropicModelSelect.value = settings.anthropicModel;
                break;
            }
          });
          
          // Save settings
          saveButton.addEventListener('click', () => {
            const settings = {
              localModeEnabled: localModeEnabledCheckbox.checked,
              telemetryEnabled: telemetryEnabledCheckbox.checked,
              logLevel: logLevelSelect.value,
              defaultModelProvider: defaultModelProviderSelect.value,
              localModelsEnabled: localModelsEnabledCheckbox.checked,
              localModelPath: localModelPathInput.value,
              openaiApiKey: openaiApiKeyInput.value,
              openaiModel: openaiModelSelect.value,
              anthropicApiKey: anthropicApiKeyInput.value,
              anthropicModel: anthropicModelSelect.value
            };
            
            vscode.postMessage({
              command: 'saveSettings',
              settings
            });
          });
          
          // Show/hide provider sections based on selected provider
          defaultModelProviderSelect.addEventListener('change', () => {
            updateProviderSections();
          });
          
          function updateProviderSections() {
            const selectedProvider = defaultModelProviderSelect.value;
            
            document.getElementById('localProviderSection').style.display = 
              selectedProvider === 'local' ? 'block' : 'none';
            
            document.getElementById('openaiProviderSection').style.display = 
              selectedProvider === 'openai' ? 'block' : 'none';
            
            document.getElementById('anthropicProviderSection').style.display = 
              selectedProvider === 'anthropic' ? 'block' : 'none';
          }
          
          // Initialize provider sections
          updateProviderSections();
        })();
      </script>
    </body>
    </html>`;
  }
}