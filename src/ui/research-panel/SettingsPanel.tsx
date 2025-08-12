import * as React from 'react';
import { useState, useEffect } from 'react';
import { ResearchFramework } from '../../research';
import { ResearchFrameworkConfig } from '../../research/framework'; // Corrected import path
import * as vscode from 'vscode'; // Import vscode for notifications

/**
 * Settings Panel Props
 */
interface SettingsPanelProps {
  researchFramework: ResearchFramework;
}

/**
 * Settings Panel
 * 
 * This component provides a user interface for configuring the research framework.
 */
export const SettingsPanel: React.FC<SettingsPanelProps> = ({ researchFramework }) => {
  const [config, setConfig] = useState<ResearchFrameworkConfig | null>(null);

  useEffect(() => {
    setConfig(researchFramework.getConfig());
  }, [researchFramework]);

  const handleSave = async () => {
    if (config) {
      await researchFramework.setConfig(config);
      vscode.window.showInformationMessage('Settings saved successfully!');
    }
  };

  const handleTestConnection = async (providerKey: string) => {
    if (!config) {
      return;
    }
    
    const originalConfig = researchFramework.getConfig();
    try {
      // Temporarily set the new config to test the connection
      await researchFramework.setConfig(config);
      
      const modelsModule = researchFramework.getModelsModule();
      const adapter = modelsModule.getAdapter(providerKey);
      
      if (adapter) {
        const validation = await adapter.validateConfiguration();
        if (validation.valid) {
          vscode.window.showInformationMessage(`${providerKey} connection successful!`);
        } else {
          vscode.window.showErrorMessage(`${providerKey} connection failed: ${validation.error}`);
        }
      } else {
        vscode.window.showErrorMessage(`No adapter found for ${providerKey}`);
      }
    } catch (error) {
      vscode.window.showErrorMessage(`Error testing ${providerKey} connection: ${error.message}`);
    } finally {
      // Revert to original config after testing
      await researchFramework.setConfig(originalConfig);
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = event.target;
    const [section, key] = name.split('.');

    if (config) {
      const newConfig = { ...config };
      (newConfig as any)[section][key] = type === 'checkbox' ? (event.target as HTMLInputElement).checked : value;
      setConfig(newConfig);
    }
  };

  if (!config) {
    return <div>Loading settings...</div>;
  }

  return (
    <div className="settings-panel">
      <h3>Settings</h3>

      <div className="settings-section">
        <h4>Models</h4>
        <div className="form-group">
          <label>Default Provider:</label>
          <select
            name="models.default"
            value={config.models.default}
            onChange={handleInputChange}
          >
            <option value="local">Local</option>
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic</option>
            <option value="kilocode">Kilo Code</option>
            <option value="openrouter">OpenRouter</option>
            <option value="gemini">Gemini</option>
          </select>
        </div>
        {Object.entries(config.models.providers).map(([key, provider]) => (
          <div key={key} className="provider-settings">
            <h5>{key}</h5>
            <div className="form-group">
              <label>Enabled:</label>
              <input
                type="checkbox"
                name={`models.providers.${key}.enabled`}
                checked={(provider as any).enabled}
                onChange={handleInputChange}
              />
            </div>
            {key !== 'local' && ( // API Key is not required for local provider
              <div className="form-group">
                <label>API Key: {key === 'openai' || key === 'anthropic' ? '*' : ''}</label>
                <input
                  type="password"
                  name={`models.providers.${key}.apiKey`}
                  value={(provider as any).apiKey || ''}
                  onChange={handleInputChange}
                  className={
                    (key === 'openai' || key === 'anthropic') && !(provider as any).apiKey
                      ? 'input-error'
                      : ''
                  }
                />
                <button onClick={() => handleTestConnection(key)}>Test Connection</button>
              </div>
            )}
            {/* Add other provider-specific settings here if needed */}
          </div>
        ))}
      </div>

      <div className="settings-section">
        <h4>Privacy</h4>
        <div className="form-group">
          <label>Local-Only Mode:</label>
          <input
            type="checkbox"
            name="localModeEnabled"
            checked={config.localModeEnabled}
            onChange={handleInputChange}
          />
        </div>
      </div>
      
      <button onClick={handleSave}>Save Settings</button>
    </div>
  );
};