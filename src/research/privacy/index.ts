/**
 * Privacy Module
 * 
 * This module provides security, privacy, and compliance features for the
 * research framework, including encryption, local-only mode, and data deletion.
 */

import { PrivacyModule } from './privacy-module';
import { EncryptionService } from './encryption-service';
import { LocalModeManager } from './local-mode-manager';
import { DataDeletionService } from './data-deletion-service';
import { PrivacySettingsManager } from './privacy-settings-manager';
import { ComplianceGenerator } from './compliance-generator';

export {
  PrivacyModule,
  EncryptionService,
  LocalModeManager,
  DataDeletionService,
  PrivacySettingsManager,
  ComplianceGenerator
};