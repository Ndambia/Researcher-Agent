import * as React from 'react';
import { useState, useEffect } from 'react';
import { ResearchFramework } from '../../research';
import { Citation, Template, TemplateInstance } from '../../research/types';
import { SearchPanel } from './SearchPanel';
import { CitationPanel } from './CitationPanel';
import { TemplatePanel } from './TemplatePanel';
import { ExportPanel } from './ExportPanel';
import { GenerationPanel } from './GenerationPanel';
import { SettingsPanel } from './SettingsPanel';

/**
 * Research Panel Props
 */
interface ResearchPanelProps {
  researchFramework: ResearchFramework;
}

/**
 * Research Panel
 * 
 * This component provides a user interface for the research features.
 */
export const ResearchPanel: React.FC<ResearchPanelProps> = ({ researchFramework }) => {
  // State
  const [activeTab, setActiveTab] = useState<'search' | 'citations' | 'templates' | 'export' | 'generate' | 'settings'>('settings');
  const [citations, setCitations] = useState<Citation[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [templateInstances, setTemplateInstances] = useState<TemplateInstance[]>([]);
  const [isLocalModeEnabled, setIsLocalModeEnabled] = useState<boolean>(false);
  
  // Effects
  useEffect(() => {
    // Load citations
    const loadCitations = async () => {
      try {
        const citationModule = researchFramework.getCitationModule();
        const allCitations = citationModule.getAllCitations();
        setCitations(allCitations);
      } catch (error) {
        console.error('Error loading citations:', error);
      }
    };
    
    // Load templates
    const loadTemplates = async () => {
      try {
        const templatesModule = researchFramework.getTemplatesModule();
        const allTemplates = templatesModule.getAllTemplates();
        setTemplates(allTemplates);
        
        const allInstances = templatesModule.getAllTemplateInstances();
        setTemplateInstances(allInstances);
      } catch (error) {
        console.error('Error loading templates:', error);
      }
    };
    
    // Load privacy settings
    const loadPrivacySettings = async () => {
      try {
        const privacyModule = researchFramework.getPrivacyModule();
        const settings = privacyModule.getSettings();
        setIsLocalModeEnabled(settings.localModeEnabled);
      } catch (error) {
        console.error('Error loading privacy settings:', error);
      }
    };
    
    loadCitations();
    loadTemplates();
    loadPrivacySettings();
  }, [researchFramework]);
  
  // Handlers
  const handleAddCitation = async (citation: Omit<Citation, 'id' | 'addedDate' | 'lastModified'>) => {
    try {
      const citationModule = researchFramework.getCitationModule();
      await citationModule.addCitation(citation);
      
      // Reload citations
      const allCitations = citationModule.getAllCitations();
      setCitations(allCitations);
    } catch (error) {
      console.error('Error adding citation:', error);
    }
  };
  
  const handleDeleteCitation = async (id: string) => {
    try {
      const citationModule = researchFramework.getCitationModule();
      await citationModule.deleteCitation(id);
      
      // Reload citations
      const allCitations = citationModule.getAllCitations();
      setCitations(allCitations);
    } catch (error) {
      console.error('Error deleting citation:', error);
    }
  };
  
  const handleCreateTemplateInstance = async (templateId: string, title: string) => {
    try {
      const templatesModule = researchFramework.getTemplatesModule();
      await templatesModule.openTemplateInstance(templateId, title);
      
      // Reload template instances
      const allInstances = templatesModule.getAllTemplateInstances();
      setTemplateInstances(allInstances);
    } catch (error) {
      console.error('Error creating template instance:', error);
    }
  };
  
  const handleDeleteTemplateInstance = async (id: string) => {
    try {
      const templatesModule = researchFramework.getTemplatesModule();
      await templatesModule.deleteTemplateInstance(id);
      
      // Reload template instances
      const allInstances = templatesModule.getAllTemplateInstances();
      setTemplateInstances(allInstances);
    } catch (error) {
      console.error('Error deleting template instance:', error);
    }
  };
  
  const handleToggleLocalMode = async () => {
    try {
      const privacyModule = researchFramework.getPrivacyModule();
      const localModeManager = privacyModule.getLocalModeManager();
      
      if (isLocalModeEnabled) {
        localModeManager.disableLocalMode();
        await privacyModule.updateSettings({
          localModeEnabled: false
        });
      } else {
        localModeManager.enableLocalMode();
        await privacyModule.updateSettings({
          localModeEnabled: true
        });
      }
      
      setIsLocalModeEnabled(!isLocalModeEnabled);
    } catch (error) {
      console.error('Error toggling local mode:', error);
    }
  };
  
  // Render
  return (
    <div className="research-panel">
      <div className="research-panel-header">
        <h2>Research Panel</h2>
        <div className="research-panel-tabs">
          <button
            className={`tab ${activeTab === 'search' ? 'active' : ''}`}
            onClick={() => setActiveTab('search')}
          >
            Search
          </button>
          <button
            className={`tab ${activeTab === 'citations' ? 'active' : ''}`}
            onClick={() => setActiveTab('citations')}
          >
            Citations
          </button>
          <button
            className={`tab ${activeTab === 'templates' ? 'active' : ''}`}
            onClick={() => setActiveTab('templates')}
          >
            Templates
          </button>
          <button
            className={`tab ${activeTab === 'export' ? 'active' : ''}`}
            onClick={() => setActiveTab('export')}
          >
            Export
          </button>
          <button
            className={`tab ${activeTab === 'generate' ? 'active' : ''}`}
            onClick={() => setActiveTab('generate')}
          >
            Generate
          </button>
          <button
            className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>
        <div className="research-panel-actions">
          <button
            className={`local-mode-toggle ${isLocalModeEnabled ? 'enabled' : ''}`}
            onClick={handleToggleLocalMode}
            title={isLocalModeEnabled ? 'Disable Local-Only Mode' : 'Enable Local-Only Mode'}
          >
            {isLocalModeEnabled ? 'Local Mode: On' : 'Local Mode: Off'}
          </button>
        </div>
      </div>
      
      <div className="research-panel-content">
        {activeTab === 'search' && (
          <SearchPanel
            researchFramework={researchFramework}
            onAddCitation={handleAddCitation}
          />
        )}
        
        {activeTab === 'citations' && (
          <CitationPanel
            researchFramework={researchFramework}
            citations={citations}
            onAddCitation={handleAddCitation}
            onDeleteCitation={handleDeleteCitation}
          />
        )}
        
        {activeTab === 'templates' && (
          <TemplatePanel
            researchFramework={researchFramework}
            templates={templates}
            templateInstances={templateInstances}
            onCreateInstance={handleCreateTemplateInstance}
            onDeleteInstance={handleDeleteTemplateInstance}
          />
        )}
        
        {activeTab === 'export' && (
          <ExportPanel
            researchFramework={researchFramework}
            citations={citations}
          />
        )}
        
        {activeTab === 'generate' && (
          <GenerationPanel
            researchFramework={researchFramework}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPanel
            researchFramework={researchFramework}
          />
        )}
      </div>
    </div>
  );
};