import React from 'react';

const SettingsPanel: React.FC = () => {
  return (
    <div className="settings-panel">
      <h2>Advanced Settings</h2>
      <section className="ai-model-settings">
        <h3>AI Model Provider Configuration</h3>
        <div className="setting-item">
          <label htmlFor="provider-select">Select Provider:</label>
          <select id="provider-select">
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic</option>
            <option value="google">Google</option>
            {/* More providers can be added here */}
          </select>
        </div>
        <div className="setting-item">
          <label htmlFor="api-key">API Key:</label>
          <input type="password" id="api-key" placeholder="Enter your API key" />
        </div>
        <div className="setting-item">
          <label htmlFor="model-name">Model Name:</label>
          <input type="text" id="model-name" placeholder="e.g., gpt-4, claude-3-opus" />
        </div>
        <button>Save Settings</button>
      </section>
      {/* Other settings sections can be added here */}
    </div>
  );
};

export default SettingsPanel;