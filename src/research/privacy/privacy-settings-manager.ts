import * as path from 'path';
import * as fs from 'fs/promises';
import { PrivacySettings } from '../types';

/**
 * Default privacy settings
 */
const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  localModeEnabled: false,
  encryptionEnabled: false,
  telemetryEnabled: true,
  dataRetentionDays: 90,
  allowedModelProviders: ['openai', 'anthropic', 'ollama']
};

/**
 * Privacy Settings Manager
 * 
 * This class manages the privacy settings for the research framework.
 */
export class PrivacySettingsManager {
  private dataPath: string;
  private settingsPath: string;
  private settings: PrivacySettings;
  
  /**
   * Constructor
   * 
   * @param dataPath Data path
   */
  constructor(dataPath: string) {
    this.dataPath = dataPath;
    this.settingsPath = path.join(this.dataPath, 'settings.json');
    this.settings = { ...DEFAULT_PRIVACY_SETTINGS };
  }
  
  /**
   * Initialize the privacy settings manager
   */
  public async initialize(): Promise<void> {
    try {
      // Create data directory if it doesn't exist
      try {
        await fs.mkdir(this.dataPath, { recursive: true });
      } catch (error) {
        console.error(`Error creating data directory: ${error}`);
      }
      
      // Load settings if they exist
      try {
        await fs.access(this.settingsPath);
        const content = await fs.readFile(this.settingsPath, 'utf-8');
        const loadedSettings = JSON.parse(content) as Partial<PrivacySettings>;
        
        // Merge loaded settings with defaults
        this.settings = {
          ...DEFAULT_PRIVACY_SETTINGS,
          ...loadedSettings
        };
      } catch (error) {
        // Settings file doesn't exist, use defaults
        this.settings = { ...DEFAULT_PRIVACY_SETTINGS };
        
        // Save default settings
        await this.saveSettings();
      }
    } catch (error) {
      console.error(`Error initializing privacy settings: ${error}`);
    }
  }
  
  /**
   * Get the current privacy settings
   */
  public getSettings(): PrivacySettings {
    return { ...this.settings };
  }
  
  /**
   * Update the privacy settings
   * 
   * @param settings New privacy settings
   */
  public async updateSettings(settings: Partial<PrivacySettings>): Promise<void> {
    // Update settings
    this.settings = {
      ...this.settings,
      ...settings
    };
    
    // Save settings
    await this.saveSettings();
  }
  
  /**
   * Reset privacy settings to defaults
   */
  public async resetSettings(): Promise<void> {
    // Reset settings
    this.settings = { ...DEFAULT_PRIVACY_SETTINGS };
    
    // Save settings
    await this.saveSettings();
  }
  
  /**
   * Check if local mode is enabled
   */
  public isLocalModeEnabled(): boolean {
    return this.settings.localModeEnabled;
  }
  
  /**
   * Check if encryption is enabled
   */
  public isEncryptionEnabled(): boolean {
    return this.settings.encryptionEnabled;
  }
  
  /**
   * Check if telemetry is enabled
   */
  public isTelemetryEnabled(): boolean {
    return this.settings.telemetryEnabled;
  }
  
  /**
   * Get the data retention period in days
   */
  public getDataRetentionDays(): number {
    return this.settings.dataRetentionDays;
  }
  
  /**
   * Get the allowed model providers
   */
  public getAllowedModelProviders(): string[] {
    return [...this.settings.allowedModelProviders];
  }
  
  /**
   * Check if a model provider is allowed
   * 
   * @param provider Model provider to check
   */
  public isModelProviderAllowed(provider: string): boolean {
    return this.settings.allowedModelProviders.includes(provider);
  }
  
  /**
   * Add an allowed model provider
   * 
   * @param provider Model provider to allow
   */
  public async addAllowedModelProvider(provider: string): Promise<void> {
    if (!this.settings.allowedModelProviders.includes(provider)) {
      this.settings.allowedModelProviders.push(provider);
      await this.saveSettings();
    }
  }
  
  /**
   * Remove an allowed model provider
   * 
   * @param provider Model provider to disallow
   */
  public async removeAllowedModelProvider(provider: string): Promise<void> {
    const index = this.settings.allowedModelProviders.indexOf(provider);
    if (index !== -1) {
      this.settings.allowedModelProviders.splice(index, 1);
      await this.saveSettings();
    }
  }
  
  /**
   * Save settings to disk
   */
  private async saveSettings(): Promise<void> {
    try {
      await fs.writeFile(
        this.settingsPath,
        JSON.stringify(this.settings, null, 2),
        'utf-8'
      );
    } catch (error) {
      console.error(`Error saving privacy settings: ${error}`);
    }
  }
}