import * as React from 'react';
import { useState } from 'react';
import { ResearchFramework } from '../../research';
import { Template, TemplateInstance } from '../../research/types';

/**
 * Template Panel Props
 */
interface TemplatePanelProps {
  researchFramework: ResearchFramework;
  templates: Template[];
  templateInstances: TemplateInstance[];
  onCreateInstance: (templateId: string, title: string) => Promise<void>;
  onDeleteInstance: (id: string) => Promise<void>;
}

/**
 * Template Panel
 * 
 * This component provides a user interface for managing research templates.
 */
export const TemplatePanel: React.FC<TemplatePanelProps> = ({
  researchFramework,
  templates,
  templateInstances,
  onCreateInstance,
  onDeleteInstance
}) => {
  // State
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [isCreatingInstance, setIsCreatingInstance] = useState<boolean>(false);
  const [newInstanceTitle, setNewInstanceTitle] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'templates' | 'instances'>('templates');
  
  // Computed
  const selectedTemplate = templates.find(template => template.id === selectedTemplateId);
  const selectedInstance = templateInstances.find(instance => instance.id === selectedInstanceId);
  
  // Handlers
  const handleSelectTemplate = (id: string) => {
    setSelectedTemplateId(id);
    setSelectedInstanceId(null);
  };
  
  const handleSelectInstance = (id: string) => {
    setSelectedInstanceId(id);
    
    const instance = templateInstances.find(instance => instance.id === id);
    if (instance) {
      const template = templates.find(template => template.id === instance.templateId);
      if (template) {
        setSelectedTemplateId(template.id);
      }
    }
  };
  
  const handleToggleCreateInstance = () => {
    setIsCreatingInstance(!isCreatingInstance);
    setNewInstanceTitle('');
  };
  
  const handleCreateInstance = async () => {
    if (!selectedTemplateId || !newInstanceTitle.trim()) {
      return;
    }
    
    await onCreateInstance(selectedTemplateId, newInstanceTitle);
    setIsCreatingInstance(false);
    setNewInstanceTitle('');
    setActiveTab('instances');
  };
  
  const handleOpenInstance = (id: string) => {
    const instance = templateInstances.find(instance => instance.id === id);
    if (instance) {
      const templatesModule = researchFramework.getTemplatesModule();
      templatesModule.openTemplateInstance(instance.templateId, instance.title);
    }
  };
  
  // Render
  return (
    <div className="template-panel">
      <div className="template-panel-header">
        <h3>Research Templates</h3>
        <div className="template-panel-tabs">
          <button
            className={`tab ${activeTab === 'templates' ? 'active' : ''}`}
            onClick={() => setActiveTab('templates')}
          >
            Templates
          </button>
          <button
            className={`tab ${activeTab === 'instances' ? 'active' : ''}`}
            onClick={() => setActiveTab('instances')}
          >
            My Documents
          </button>
        </div>
      </div>
      
      {activeTab === 'templates' ? (
        <div className="templates-tab">
          <div className="template-list">
            {templates.length === 0 ? (
              <div className="template-empty">
                No templates available.
              </div>
            ) : (
              templates.map((template) => (
                <div
                  key={template.id}
                  className={`template-item ${selectedTemplateId === template.id ? 'selected' : ''}`}
                  onClick={() => handleSelectTemplate(template.id)}
                >
                  <h4 className="template-name">{template.name}</h4>
                  <p className="template-description">{template.description}</p>
                </div>
              ))
            )}
          </div>
          
          {selectedTemplate && (
            <div className="template-details">
              <h3 className="template-name">{selectedTemplate.name}</h3>
              <p className="template-description">{selectedTemplate.description}</p>
              
              <div className="template-sections">
                <h4>Template Sections</h4>
                <ul>
                  {selectedTemplate.sections.map((section, index) => (
                    <li key={index}>
                      <strong>{section.title}</strong>
                      {section.description && (
                        <p>{section.description}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="template-actions">
                <button
                  className="create-instance-button"
                  onClick={handleToggleCreateInstance}
                >
                  Use This Template
                </button>
              </div>
              
              {isCreatingInstance && (
                <div className="create-instance-form">
                  <div className="form-group">
                    <label htmlFor="instance-title">Document Title</label>
                    <input
                      type="text"
                      id="instance-title"
                      value={newInstanceTitle}
                      onChange={(e) => setNewInstanceTitle(e.target.value)}
                      placeholder="Enter a title for your document"
                      required
                    />
                  </div>
                  
                  <div className="form-actions">
                    <button
                      className="cancel-button"
                      onClick={handleToggleCreateInstance}
                    >
                      Cancel
                    </button>
                    <button
                      className="create-button"
                      onClick={handleCreateInstance}
                      disabled={!newInstanceTitle.trim()}
                    >
                      Create Document
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="instances-tab">
          <div className="instance-list">
            {templateInstances.length === 0 ? (
              <div className="instance-empty">
                No documents found. Create a document from a template to get started.
              </div>
            ) : (
              templateInstances.map((instance) => {
                const template = templates.find(t => t.id === instance.templateId);
                return (
                  <div
                    key={instance.id}
                    className={`instance-item ${selectedInstanceId === instance.id ? 'selected' : ''}`}
                    onClick={() => handleSelectInstance(instance.id)}
                  >
                    <h4 className="instance-title">{instance.title}</h4>
                    {template && (
                      <p className="instance-template">Template: {template.name}</p>
                    )}
                    <p className="instance-date">
                      Created: {new Date(instance.createdDate).toLocaleDateString()}
                    </p>
                    {instance.lastModified && (
                      <p className="instance-date">
                        Modified: {new Date(instance.lastModified).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
          
          {selectedInstance && (
            <div className="instance-details">
              <h3 className="instance-title">{selectedInstance.title}</h3>
              
              {selectedTemplate && (
                <div className="instance-template">
                  <p>Based on template: {selectedTemplate.name}</p>
                </div>
              )}
              
              <div className="instance-dates">
                <p>Created: {new Date(selectedInstance.createdDate).toLocaleDateString()}</p>
                {selectedInstance.lastModified && (
                  <p>Last modified: {new Date(selectedInstance.lastModified).toLocaleDateString()}</p>
                )}
              </div>
              
              <div className="instance-actions">
                <button
                  className="open-instance-button"
                  onClick={() => handleOpenInstance(selectedInstance.id)}
                >
                  Open Document
                </button>
                <button
                  className="delete-instance-button"
                  onClick={() => onDeleteInstance(selectedInstance.id)}
                >
                  Delete Document
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};