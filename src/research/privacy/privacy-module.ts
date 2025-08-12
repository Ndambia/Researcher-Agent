import * as fs from 'fs/promises';
import * as path from 'path';
import { PrivacyModuleOptions, PrivacySettings } from './types';
import { EncryptionService } from './encryption-service';
import { DataDeletionService } from './data-deletion-service';
import { LocalModeManager } from './local-mode-manager';
import { PrivacySettingsManager } from './privacy-settings-manager';

/**
 * Privacy Module
 * 
 * This module provides privacy and security features for the research framework.
 */
export class PrivacyModule {
  private workspacePath: string;
  private options: PrivacyModuleOptions;
  private settingsManager: PrivacySettingsManager;
  private encryptionService: EncryptionService;
  private dataDeletionService: DataDeletionService;
  private localModeManager: LocalModeManager;

  constructor(options: PrivacyModuleOptions) {
    this.workspacePath = options.workspacePath;
    this.options = options;
    this.settingsManager = new PrivacySettingsManager(path.join(this.workspacePath, '.research'));
    this.encryptionService = new EncryptionService();
    this.dataDeletionService = new DataDeletionService(this.workspacePath);
    this.localModeManager = new LocalModeManager();
  }

  public async initialize(): Promise<void> {
    await this.settingsManager.initialize();
    if (this.settingsManager.getSettings().encryptionEnabled) {
      await this.encryptionService.initialize();
    }
    if (this.settingsManager.getSettings().localModeEnabled) {
      this.localModeManager.enableLocalMode();
    }
  }

  public getSettings(): PrivacySettings {
    return this.settingsManager.getSettings();
  }

  public async updateSettings(settings: Partial<PrivacySettings>): Promise<void> {
    await this.settingsManager.updateSettings(settings);
  }

  public getEncryptionService(): EncryptionService {
    return this.encryptionService;
  }

  public getDataDeletionService(): DataDeletionService {
    return this.dataDeletionService;
  }

  public getLocalModeManager(): LocalModeManager {
    return this.localModeManager;
  }
}