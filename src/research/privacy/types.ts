/**
 * Privacy Module Options
 */
export interface PrivacyModuleOptions {
  workspacePath: string;
  localModeEnabled?: boolean;
  telemetryEnabled?: boolean;
  encryptionEnabled?: boolean;
  dataRetentionDays?: number;
}

/**
 * Privacy Settings
 */
export interface PrivacySettings {
  localModeEnabled: boolean;
  encryptionEnabled: boolean;
  telemetryEnabled: boolean;
  dataRetentionDays: number;
  allowedModelProviders: string[];
}