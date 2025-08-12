import {
  WebviewViewProvider,
  WebviewView,
  WebviewViewResolveContext,
  CancellationToken,
  Uri,
  Webview,
  ExtensionContext,
  TreeDataProvider,
  EventEmitter,
  Event,
  TreeItem,
  Command,
  TreeItemCollapsibleState
} from 'vscode';
import * as path from 'path';
import { ResearchFramework } from '../../research';
import * as React from 'react';
import { SettingsPanel } from './SettingsPanel';
import { ResearchPanel } from './ResearchPanel';

/**
 * Research Panel View Provider
 * 
 * This class provides the data for the Research Panel view.
 */
export class ResearchPanelViewProvider implements TreeDataProvider<ResearchItem> {
  private _onDidChangeTreeData: EventEmitter<ResearchItem | undefined | null> = new EventEmitter<ResearchItem | undefined | null>();
  readonly onDidChangeTreeData: Event<ResearchItem | undefined | null> = this._onDidChangeTreeData.event;

  constructor(private researchFramework: ResearchFramework) {}

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: ResearchItem): TreeItem {
    return element;
  }

  async getChildren(element?: ResearchItem): Promise<ResearchItem[]> {
    if (!this.researchFramework) {
      return Promise.resolve([]);
    }

    if (element) {
      return Promise.resolve([]);
    } else {
      // Root items
      return Promise.resolve([
        new ResearchItem('Search', 'Search for research papers', TreeItemCollapsibleState.None, {
          command: 'superResearchWriter.search',
          title: 'Search',
          arguments: []
        }),
        new ResearchItem('Recent Searches', 'View recent searches', TreeItemCollapsibleState.Collapsed)
      ]);
    }
  }
}

/**
 * Citations View Provider
 * 
 * This class provides the data for the Citations view.
 */
export class CitationsViewProvider implements TreeDataProvider<CitationItem> {
  private _onDidChangeTreeData: EventEmitter<CitationItem | undefined | null> = new EventEmitter<CitationItem | undefined | null>();
  readonly onDidChangeTreeData: Event<CitationItem | undefined | null> = this._onDidChangeTreeData.event;

  constructor(private researchFramework: ResearchFramework) {}

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: CitationItem): TreeItem {
    return element;
  }

  async getChildren(element?: CitationItem): Promise<CitationItem[]> {
    if (!this.researchFramework) {
      return Promise.resolve([]);
    }

    try {
      const citationModule = this.researchFramework.getCitationModule();
      const citations = citationModule.getAllCitations();

      if (element) {
        return Promise.resolve([]);
      } else {
        // Root items
        return Promise.resolve(
          citations.map(citation => 
            new CitationItem(
              citation.title,
              `${citation.authors.join(', ')} (${citation.year})`,
              TreeItemCollapsibleState.None,
              {
                command: 'superResearchWriter.manageCitations',
                title: 'Manage Citations',
                arguments: [citation.id]
              }
            )
          )
        );
      }
    } catch (error) {
      console.error('Error getting citations:', error);
      return Promise.resolve([]);
    }
  }
}

/**
 * Templates View Provider
 * 
 * This class provides the data for the Templates view.
 */
export class TemplatesViewProvider implements TreeDataProvider<TemplateItem> {
  private _onDidChangeTreeData: EventEmitter<TemplateItem | undefined | null> = new EventEmitter<TemplateItem | undefined | null>();
  readonly onDidChangeTreeData: Event<TemplateItem | undefined | null> = this._onDidChangeTreeData.event;

  constructor(private researchFramework: ResearchFramework) {}

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: TemplateItem): TreeItem {
    return element;
  }

  async getChildren(element?: TemplateItem): Promise<TemplateItem[]> {
    if (!this.researchFramework) {
      return Promise.resolve([]);
    }

    try {
      const templatesModule = this.researchFramework.getTemplatesModule();
      const templates = templatesModule.getAllTemplates();
      const instances = templatesModule.getAllTemplateInstances();

      if (element) {
        if (element.contextValue === 'templates') {
          // Template types
          return Promise.resolve(
            templates.map(template => 
              new TemplateItem(
                template.name,
                template.description,
                TreeItemCollapsibleState.None,
                {
                  command: 'superResearchWriter.manageTemplates',
                  title: 'Manage Templates',
                  arguments: [template.id]
                },
                'template'
              )
            )
          );
        } else if (element.contextValue === 'instances') {
          // Template instances
          return Promise.resolve(
            instances.map(instance => 
              new TemplateItem(
                instance.title,
                `Template: ${instance.templateId}`,
                TreeItemCollapsibleState.None,
                {
                  command: 'superResearchWriter.manageTemplates',
                  title: 'Manage Templates',
                  arguments: [instance.id]
                },
                'instance'
              )
            )
          );
        }
        return Promise.resolve([]);
      } else {
        // Root items
        return Promise.resolve([
          new TemplateItem('Templates', 'Available templates', TreeItemCollapsibleState.Collapsed, undefined, 'templates'),
          new TemplateItem('My Documents', 'Your research documents', TreeItemCollapsibleState.Collapsed, undefined, 'instances')
        ]);
      }
    } catch (error) {
      console.error('Error getting templates:', error);
      return Promise.resolve([]);
    }
  }
}

/**
 * Research Item
 * 
 * This class represents an item in the Research Panel view.
 */
class ResearchItem extends TreeItem {
  constructor(
    public readonly label: string,
    public readonly description: string,
    public readonly collapsibleState: TreeItemCollapsibleState,
    public readonly command?: Command
  ) {
    super(label, collapsibleState);
    this.tooltip = description;
    this.description = description;
  }
}

/**
 * Citation Item
 * 
 * This class represents an item in the Citations view.
 */
class CitationItem extends TreeItem {
  constructor(
    public readonly label: string,
    public readonly description: string,
    public readonly collapsibleState: TreeItemCollapsibleState,
    public readonly command?: Command
  ) {
    super(label, collapsibleState);
    this.tooltip = description;
    this.description = description;
  }
}

/**
 * Template Item
 * 
 * This class represents an item in the Templates view.
 */
class TemplateItem extends TreeItem {
  constructor(
    public readonly label: string,
    public readonly description: string,
    public readonly collapsibleState: TreeItemCollapsibleState,
    public readonly command?: Command,
    public readonly contextValue?: string
  ) {
    super(label, collapsibleState);
    this.tooltip = description;
    this.description = description;
    this.contextValue = contextValue;
  }
}

/**
 * Base Webview View Provider
 */
abstract class BaseWebviewViewProvider implements WebviewViewProvider {
  public _view?: WebviewView;

  constructor(
    private readonly viewId: string,
    protected readonly researchFramework: ResearchFramework
  ) {}

  public resolveWebviewView(
    webviewView: WebviewView,
    context: WebviewViewResolveContext,
    _token: CancellationToken,
  ) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [(this.researchFramework.getExtensionContext() as ExtensionContext).extensionUri],
    };

    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    webviewView.webview.onDidReceiveMessage(async (data: any) => {
      console.log(`Received message in ${this.viewId}:`, data);
      switch (data.type) {
        case 'ready':
          console.log(`Webview ${this.viewId} is ready, sending init data`);
          webviewView.webview.postMessage({
            type: 'init',
            data: this.researchFramework.getConfig(),
            componentType: this.constructor.name,
            viewId: this.viewId
          });
          break;
        case 'updateConfig':
          console.log('Updating config:', data.config);
          await this.researchFramework.setConfig(data.config);
          break;
        case 'error':
          console.error(`Error in webview ${this.viewId}:`, data.message);
          break;
        case 'switchTab':
          console.log(`Switching to tab: ${data.tab}`);
          // Handle tab switching
          break;
        default:
          console.log(`Unhandled message type: ${data.type}`);
      }
    });
  }

  protected abstract getComponent(researchFramework: ResearchFramework): React.ReactElement;
  protected abstract getPanelTitle(): string;

  private _getHtmlForWebview(webview: Webview): string {
    const extensionUri = (this.researchFramework.getExtensionContext() as ExtensionContext).extensionUri;
    const scriptUri = webview.asWebviewUri(
      Uri.file(path.join(extensionUri.fsPath, 'dist', 'webview', 'webview.js'))
    );
    const styleUri = webview.asWebviewUri(
      Uri.file(path.join(extensionUri.fsPath, 'dist', 'webview', 'webview.css'))
    );

    const nonce = getNonce();

    // Pass the component type to the webview script
    const componentType = this.constructor.name;

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}' 'unsafe-eval'; connect-src ${webview.cspSource} https:;">
        <link href="${styleUri}" rel="stylesheet">
        <title>${this.getPanelTitle()}</title>
      </head>
      <body>
        <div id="root" data-component-type="${componentType}"></div>
        <script nonce="${nonce}">
          // Store the view ID and component type in the window object
          window.viewId = "${this.viewId}";
          window.componentType = "${componentType}";
          
          // Create a global acquireVsCodeApi function if it doesn't exist
          if (typeof acquireVsCodeApi !== 'function') {
            acquireVsCodeApi = function() {
              return {
                postMessage: function(msg) {
                  window.parent.postMessage(msg, '*');
                }
              };
            };
          }
          
          // Initialize the vscode API
          const vscode = acquireVsCodeApi();
          
          // Send a ready message when the page loads
          window.addEventListener('load', function() {
            vscode.postMessage({ type: 'ready' });
          });
        </script>
        <script nonce="${nonce}" src="${scriptUri}"></script>
      </body>
      </html>
    `;
  }
}

function getNonce() {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}

/**
 * Settings View Provider
 *
 * This class provides the webview for the Settings panel.
 */
export class SettingsViewProvider extends BaseWebviewViewProvider {
  constructor(researchFramework: ResearchFramework) {
    super('superResearchWriter.settings', researchFramework);
  }

  protected getComponent(researchFramework: ResearchFramework): React.ReactElement {
    // Assuming SettingsPanel is a React component that takes researchFramework as a prop
    return React.createElement(SettingsPanel, { researchFramework });
  }

  protected getPanelTitle(): string {
    return 'Super Research Writer Settings';
  }
}

/**
 * Research Panel Webview View Provider
 *
 * This class provides the webview for the main Research panel.
 */
export class ResearchPanelWebviewViewProvider extends BaseWebviewViewProvider {
  constructor(researchFramework: ResearchFramework) {
    super('superResearchWriter.researchPanel', researchFramework);
  }

  protected getComponent(researchFramework: ResearchFramework): React.ReactElement {
    return React.createElement(ResearchPanel, { researchFramework });
  }

  protected getPanelTitle(): string {
    return 'Super Research Writer';
  }
}