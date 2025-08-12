import * as vscode from 'vscode';
import { ResearchFrameworkOptions, ResearchFeatureFlags } from './types';
import { RetrievalModule } from './retrieval';
import { CitationModule } from './citation';
import { TemplatesModule } from './templates';
import { ModelsModule } from './models';
import { PrivacyModule } from './privacy';
import { WebSearchModule } from './web-search';
import { GenerationEngine } from './generation/generation-engine';

/**
 * Default feature flags
 */
const DEFAULT_FEATURE_FLAGS: ResearchFeatureFlags = {
  enableResearchFramework: true,
  enableCitationManager: true,
  enableLiteratureSearch: true,
  enableTemplates: true,
  enableBibliographyExport: true,
  enableLocalOnlyMode: false
};

/**
 * Research Framework Configuration Interface
 */
export interface ResearchFrameworkConfig {
  localModeEnabled: boolean;
  telemetryEnabled: boolean;
  logLevel: string;
  environment: string;
  storage: {
    type: string;
    path: string;
  };
  models: {
    default: string;
    providers: {
      local: {
        enabled: boolean;
        modelPath: string;
      };
      openai: {
        enabled: boolean;
        apiKey: string;
        defaultModel: string;
      };
      anthropic: {
        enabled: boolean;
        apiKey: string;
        defaultModel: string;
      };
      ollama: {
        enabled: boolean;
        baseUrl: string;
      };
      kilocode: {
        enabled: boolean;
        apiKey: string;
        baseUrl?: string;
        defaultModel: string;
      };
      openrouter: {
        enabled: boolean;
        apiKey: string;
        baseUrl?: string;
        defaultModel: string;
      };
      gemini: {
        enabled: boolean;
        apiKey: string;
        defaultModel: string;
        projectId?: string;
      };
    };
  };
}

/**
 * Main Research Framework class
 * 
 * This is the entry point for the Super Research Writer framework.
 * It initializes and manages all the modules of the framework.
 */
export class ResearchFramework {
  private workspacePath: string;
  private extensionContext: vscode.ExtensionContext | undefined;
  private outputChannel: vscode.OutputChannel | undefined;
  private featureFlags: ResearchFeatureFlags;
  private config: ResearchFrameworkConfig;
  
  private retrievalModule: RetrievalModule | undefined;
  private citationModule: CitationModule | undefined;
  private templatesModule: TemplatesModule | undefined;
  private modelsModule: ModelsModule | undefined;
  private privacyModule: PrivacyModule | undefined;
  private webSearchModule: WebSearchModule | undefined;
  private generationEngine: GenerationEngine | undefined;
  
  /**
   * Constructor
   * 
   * @param configOrOptions Framework initialization options or configuration
   */
  constructor(configOrOptions: ResearchFrameworkConfig | ResearchFrameworkOptions) {
    if ('workspacePath' in configOrOptions) {
      // Handle legacy constructor format (ResearchFrameworkOptions)
      const options = configOrOptions as ResearchFrameworkOptions;
      this.workspacePath = options.workspacePath;
      this.extensionContext = options.extensionContext;
      this.outputChannel = options.outputChannel || vscode.window.createOutputChannel('Super Research Writer');
      this.featureFlags = options.featureFlags || DEFAULT_FEATURE_FLAGS;
      
      // Create default config
      this.config = {
        localModeEnabled: this.featureFlags.enableLocalOnlyMode,
        telemetryEnabled: false,
        logLevel: 'info',
        environment: 'vscode',
        storage: {
          type: 'local',
          path: this.extensionContext?.globalStoragePath || this.workspacePath
        },
        models: {
          default: 'local',
          providers: {
            local: {
              enabled: true,
              modelPath: ''
            },
            openai: {
              enabled: false,
              apiKey: '',
              defaultModel: 'gpt-4'
            },
            anthropic: {
              enabled: false,
              apiKey: '',
              defaultModel: 'claude-3-opus-20240229'
            },
            ollama: {
              enabled: false,
              baseUrl: ''
            },
            kilocode: {
              enabled: false,
              apiKey: '',
              defaultModel: 'kilo-research-v1'
            },
            openrouter: {
              enabled: false,
              apiKey: '',
              defaultModel: 'openai/gpt-4-turbo-preview'
            },
            gemini: {
              enabled: false,
              apiKey: '',
              defaultModel: 'gemini-1.5-pro'
            }
          }
        }
      };
    } else {
      // Handle new constructor format (ResearchFrameworkConfig)
      this.config = configOrOptions as ResearchFrameworkConfig;
      
      // Set workspace path based on storage path
      this.workspacePath = this.config.storage.path;
      
      // Set feature flags based on config
      this.featureFlags = {
        enableResearchFramework: true,
        enableCitationManager: true,
        enableLiteratureSearch: true,
        enableTemplates: true,
        enableBibliographyExport: true,
        enableLocalOnlyMode: this.config.localModeEnabled
      };
      
      // Create output channel if in VS Code environment
      if (this.config.environment === 'vscode') {
        this.outputChannel = vscode.window.createOutputChannel('Super Research Writer');
      }
    }
    
    this.log('Research Framework initialized');
  }
  
  /**
   * Initialize the framework
   * 
   * This method initializes all the modules of the framework.
   */
  public async initialize(): Promise<void> {
    this.log('Initializing Research Framework...');
    
    try {
      // Initialize Privacy Module first as other modules depend on it
      if (this.featureFlags.enableResearchFramework) {
        this.privacyModule = new PrivacyModule({
          workspacePath: this.workspacePath,
        });
        await this.privacyModule.initialize();
        this.log('Privacy Module initialized');
      }
      
      // Initialize Models Module
      if (this.featureFlags.enableResearchFramework) {
        this.log(`Models providers object keys: ${Object.keys(this.config.models.providers).join(', ')}`);
        this.log(`Anthropic provider config (enabled): ${this.config.models.providers.anthropic.enabled}`);
        this.log(`Anthropic provider config (apiKey present): ${!!this.config.models.providers.anthropic.apiKey}`);
        this.log(`Anthropic provider config (full): ${JSON.stringify(this.config.models.providers.anthropic)}`);
        this.modelsModule = new ModelsModule({
          workspacePath: this.workspacePath,
          defaultProvider: this.config.models.default,
          openai: this.config.models.providers.openai.enabled && this.config.models.providers.openai.apiKey ? this.config.models.providers.openai : undefined,
          anthropic: this.config.models.providers.anthropic.enabled && this.config.models.providers.anthropic.apiKey ? this.config.models.providers.anthropic : undefined,
          ollama: this.config.models.providers.ollama.enabled ? this.config.models.providers.ollama : undefined,
          kilocode: this.config.models.providers.kilocode.enabled && this.config.models.providers.kilocode.apiKey ? this.config.models.providers.kilocode : undefined,
          openrouter: this.config.models.providers.openrouter.enabled && this.config.models.providers.openrouter.apiKey ? this.config.models.providers.openrouter : undefined,
          gemini: this.config.models.providers.gemini.enabled && this.config.models.providers.gemini.apiKey ? this.config.models.providers.gemini : undefined
        });
        await this.modelsModule.initialize();
        this.log('Models Module initialized');
      }
      
      // Initialize Retrieval Module
      if (this.featureFlags.enableLiteratureSearch) {
        this.retrievalModule = new RetrievalModule({
          workspacePath: this.workspacePath,
          embedder: this.getEmbedder(),
          vectorStore: this.getVectorStore()
        });
        await this.retrievalModule.initialize();
        this.log('Retrieval Module initialized');
      }
      
      // Initialize Citation Module
      if (this.featureFlags.enableCitationManager) {
        this.citationModule = new CitationModule({
          workspacePath: this.workspacePath
        });
        await this.citationModule.initialize();
        this.log('Citation Module initialized');
      }
      
      // Initialize Templates Module
      if (this.featureFlags.enableTemplates) {
        this.templatesModule = new TemplatesModule({
          workspacePath: this.workspacePath
        }, this);
        await this.templatesModule.initialize();
        this.log('Templates Module initialized');
      }

      // Initialize Web Search Module
      if (this.featureFlags.enableLiteratureSearch) {
        this.webSearchModule = new WebSearchModule({
          apiKey: 'your-google-api-key' // Replace with actual API key from config
        });
        this.log('Web Search Module initialized');
      }
      
      // Initialize Generation Engine
      this.generationEngine = new GenerationEngine(this);
      this.log('Generation Engine initialized');

      this.log('Research Framework initialization complete');
    } catch (error) {
      this.log(`Error initializing Research Framework: ${error}`, true);
      throw error;
    }
  }
  
  /**
   * Get the Retrieval Module
   */
  public getRetrievalModule(): RetrievalModule {
    if (!this.retrievalModule) {
      throw new Error('Retrieval Module not initialized');
    }
    return this.retrievalModule;
  }
  
  /**
   * Get the Citation Module
   */
  public getCitationModule(): CitationModule {
    if (!this.citationModule) {
      throw new Error('Citation Module not initialized');
    }
    return this.citationModule;
  }
  
  /**
   * Get the Templates Module
   */
  public getTemplatesModule(): TemplatesModule {
    if (!this.templatesModule) {
      throw new Error('Templates Module not initialized');
    }
    return this.templatesModule;
  }
  
  /**
   * Get the Models Module
   */
  public getModelsModule(): ModelsModule {
    if (!this.modelsModule) {
      throw new Error('Models Module not initialized');
    }
    return this.modelsModule;
  }
  
  /**
   * Get the Privacy Module
   */
  public getPrivacyModule(): PrivacyModule {
    if (!this.privacyModule) {
      throw new Error('Privacy Module not initialized');
    }
    return this.privacyModule;
  }

  /**
   * Get the Web Search Module
   */
  public getWebSearchModule(): WebSearchModule {
    if (!this.webSearchModule) {
      throw new Error('Web Search Module not initialized');
    }
    return this.webSearchModule;
  }

  /**
   * Get the Generation Engine
   */
  public getGenerationEngine(): GenerationEngine {
    if (!this.generationEngine) {
      throw new Error('Generation Engine not initialized');
    }
    return this.generationEngine;
  }

  /**
   * Get the current framework configuration
   */
  public getConfig(): ResearchFrameworkConfig {
    return this.config;
  }

  /**
   * Set the framework configuration
   *
   * @param config The new configuration
   */
  public async setConfig(config: ResearchFrameworkConfig): Promise<void> {
    this.config = config;
    await this.initialize(); // Re-initialize with the new config
  }
  
  /**
   * Get the embedder from the existing code index service
   * 
   * This method gets the embedder from the existing code index service
   * and adapts it for use with research documents.
   */
  private getEmbedder(): any {
    // TODO: Implement this method to get the embedder from the existing code index service
    // For now, return a placeholder
    return {
      embed: async (text: string) => {
        return new Float32Array(1536); // Placeholder embedding
      }
    };
  }
  
  /**
   * Get the vector store from the existing code index service
   * 
   * This method gets the vector store from the existing code index service
   * and adapts it for use with research documents.
   */
  private getVectorStore(): any {
    // TODO: Implement this method to get the vector store from the existing code index service
    // For now, return a placeholder
    return {
      add: async (id: string, embedding: Float32Array, metadata: any) => {
        // Placeholder
      },
      search: async (embedding: Float32Array, limit: number) => {
        return []; // Placeholder
      }
    };
  }
  
  /**
   * Log a message to the output channel
   * 
   * @param message Message to log
   * @param isError Whether the message is an error
   */
  private log(message: string, isError: boolean = false): void {
    const timestamp = new Date().toISOString();
    const formattedMessage = `[${timestamp}] ${message}`;
    
    if (this.outputChannel) {
      this.outputChannel.appendLine(formattedMessage);
    }
    
    if (isError) {
      console.error(formattedMessage);
    } else {
      console.log(formattedMessage);
    }
  }

  /**
   * Get the extension context
   */
  public getExtensionContext(): vscode.ExtensionContext | undefined {
    return this.extensionContext;
  }
}