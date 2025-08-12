import * as React from 'react';
import { useState } from 'react';
import { ResearchFramework } from '../../research';
import { Citation, CitationStyle, CitationFormat, CitationType, Person } from '../../research/types';

/**
 * Citation Panel Props
 */
interface CitationPanelProps {
  researchFramework: ResearchFramework;
  citations: Citation[];
  onAddCitation: (citation: Omit<Citation, 'id' | 'addedDate' | 'lastModified'>) => Promise<void>;
  onDeleteCitation: (id: string) => Promise<void>;
}

/**
 * Citation Panel
 * 
 * This component provides a user interface for managing citations.
 */
export const CitationPanel: React.FC<CitationPanelProps> = ({
  researchFramework,
  citations,
  onAddCitation,
  onDeleteCitation
}) => {
  // State
  const [selectedCitationId, setSelectedCitationId] = useState<string | null>(null);
  const [citationStyle, setCitationStyle] = useState<CitationStyle>(CitationStyle.APA);
  const [formattedCitation, setFormattedCitation] = useState<string>('');
  const [isAddingCitation, setIsAddingCitation] = useState<boolean>(false);
  const [newCitation, setNewCitation] = useState<Omit<Citation, 'id' | 'addedDate' | 'lastModified'>>({
    type: CitationType.ARTICLE, // Default type
    title: '',
    authors: [],
    year: new Date().getFullYear(), // Default year
    publishedDate: undefined,
    doi: '',
    url: '',
    content: '',
    tags: [],
    notes: ''
  });
  
  // Computed
  const selectedCitation = citations.find(citation => citation.id === selectedCitationId);
  
  // Handlers
  const handleSelectCitation = (id: string) => {
    setSelectedCitationId(id);
    
    const citation = citations.find(citation => citation.id === id);
    if (citation) {
      const citationModule = researchFramework.getCitationModule();
      const formatter = citationModule.getFormatter();
      const formatted = formatter.formatCitation(citation, citationStyle, CitationFormat.FULL);
      setFormattedCitation(formatted);
    }
  };
  
  const handleChangeCitationStyle = (style: CitationStyle) => {
    setCitationStyle(style);
    
    if (selectedCitation) {
      const citationModule = researchFramework.getCitationModule();
      const formatter = citationModule.getFormatter();
      const formatted = formatter.formatCitation(selectedCitation, style, CitationFormat.FULL);
      setFormattedCitation(formatted);
    }
  };
  
  const handleCopyCitation = () => {
    if (formattedCitation) {
      navigator.clipboard.writeText(formattedCitation);
    }
  };
  
  const handleToggleAddCitation = () => {
    setIsAddingCitation(!isAddingCitation);
    setNewCitation({
      type: CitationType.ARTICLE, // Reset type
      title: '',
      authors: [],
      year: new Date().getFullYear(), // Reset year
      publishedDate: undefined,
      doi: '',
      url: '',
      content: '',
      tags: [],
      notes: ''
    });
  };
  
  const handleAddCitation = async () => {
    if (!newCitation.title || newCitation.authors.length === 0) {
      return;
    }
    
    await onAddCitation(newCitation);
    setIsAddingCitation(false);
    setNewCitation({
      type: CitationType.ARTICLE, // Reset type
      title: '',
      authors: [],
      year: new Date().getFullYear(), // Reset year
      publishedDate: undefined,
      doi: '',
      url: '',
      content: '',
      tags: [],
      notes: ''
    });
  };
  
  const handleUpdateNewCitationField = (field: keyof Omit<Citation, 'id' | 'addedDate' | 'lastModified'>, value: any) => {
    setNewCitation(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUpdatePublishedDate = (dateString: string) => {
    setNewCitation(prev => ({
        ...prev,
        publishedDate: dateString ? new Date(dateString) : undefined
    }));
  };
  
  const handleUpdateAuthors = (authorsString: string) => {
    const authors = authorsString.split(',').map(author => {
      const parts = author.trim().split(' ');
      const lastName = parts.pop() || '';
      const firstName = parts.join(' ');
      return { firstName, lastName };
    }).filter(a => a.firstName || a.lastName);
    setNewCitation(prev => ({
      ...prev,
      authors
    }));
  };
  
  const handleUpdateTags = (tagsString: string) => {
    const tags = tagsString.split(',').map(tag => tag.trim()).filter(Boolean);
    setNewCitation(prev => ({
      ...prev,
      tags: tags || [] // Ensure tags is always an array
    }));
  };
  
  // Render
  return (
    <div className="citation-panel">
      <div className="citation-panel-header">
        <h3>Citations</h3>
        <div className="citation-panel-actions">
          <button
            className="add-citation-button"
            onClick={handleToggleAddCitation}
          >
            {isAddingCitation ? 'Cancel' : 'Add Citation'}
          </button>
        </div>
      </div>
      
      {isAddingCitation ? (
        <div className="add-citation-form">
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              value={newCitation.title}
              onChange={(e) => handleUpdateNewCitationField('title', e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="authors">Authors (comma-separated)</label>
            <input
              type="text"
              id="authors"
              value={newCitation.authors.map(a => `${a.firstName} ${a.lastName}`).join(', ')}
              onChange={(e) => handleUpdateAuthors(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="publishedDate">Published Date</label>
            <input
              type="date"
              id="publishedDate"
              value={newCitation.publishedDate?.toISOString().split('T')[0] || ''}
              onChange={(e) => handleUpdatePublishedDate(e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="doi">DOI</label>
            <input
              type="text"
              id="doi"
              value={newCitation.doi}
              onChange={(e) => handleUpdateNewCitationField('doi', e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="url">URL</label>
            <input
              type="url"
              id="url"
              value={newCitation.url}
              onChange={(e) => handleUpdateNewCitationField('url', e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              value={newCitation.content}
              onChange={(e) => handleUpdateNewCitationField('content', e.target.value)}
              rows={4}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="tags">Tags (comma-separated)</label>
            <input
              type="text"
              id="tags"
              value={newCitation.tags?.join(', ') || ''}
              onChange={(e) => handleUpdateTags(e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              value={newCitation.notes}
              onChange={(e) => handleUpdateNewCitationField('notes', e.target.value)}
              rows={4}
            />
          </div>
          
          <div className="form-actions">
            <button
              className="cancel-button"
              onClick={handleToggleAddCitation}
            >
              Cancel
            </button>
            <button
              className="save-button"
              onClick={handleAddCitation}
              disabled={!newCitation.title || newCitation.authors.length === 0}
            >
              Save Citation
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="citation-list">
            {citations.length === 0 ? (
              <div className="citation-empty">
                No citations found. Add a citation to get started.
              </div>
            ) : (
              citations.map((citation) => (
                <div
                  key={citation.id}
                  className={`citation-item ${selectedCitationId === citation.id ? 'selected' : ''}`}
                  onClick={() => handleSelectCitation(citation.id)}
                >
                  <h4 className="citation-title">{citation.title}</h4>
                  <div className="citation-meta">
                    <span className="citation-authors">{citation.authors.map(a => `${a.firstName} ${a.lastName}`).join(', ')}</span>
                    {citation.publishedDate && (
                      <span className="citation-date">{new Date(citation.publishedDate).toLocaleDateString()}</span>
                    )}
                  </div>
                  {citation.tags && citation.tags.length > 0 && (
                    <div className="citation-tags">
                      {citation.tags.map((tag: string, index: number) => (
                        <span key={index} className="citation-tag">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
          
          {selectedCitation && (
            <div className="citation-details">
              <h3 className="citation-title">{selectedCitation.title}</h3>
              <div className="citation-meta">
                <div className="citation-authors">
                  <strong>Authors:</strong> {selectedCitation.authors.map(a => `${a.firstName} ${a.lastName}`).join(', ')}
                </div>
                {selectedCitation.publishedDate && (
                  <div className="citation-date">
                    <strong>Published:</strong> {new Date(selectedCitation.publishedDate).toLocaleDateString()}
                  </div>
                )}
                {selectedCitation.doi && (
                  <div className="citation-doi">
                    <strong>DOI:</strong> {selectedCitation.doi}
                  </div>
                )}
                {selectedCitation.url && (
                  <div className="citation-url">
                    <strong>URL:</strong> <a href={selectedCitation.url} target="_blank" rel="noopener noreferrer">{selectedCitation.url}</a>
                  </div>
                )}
              </div>
              
              {selectedCitation.content && (
                <div className="citation-content">
                  <h4>Content</h4>
                  <p>{selectedCitation.content}</p>
                </div>
              )}
              
              {selectedCitation.notes && (
                <div className="citation-notes">
                  <h4>Notes</h4>
                  <p>{selectedCitation.notes}</p>
                </div>
              )}
              
              <div className="citation-format">
                <h4>Formatted Citation</h4>
                <div className="citation-style-selector">
                  <label htmlFor="citation-style">Style:</label>
                  <select
                    id="citation-style"
                    value={citationStyle}
                    onChange={(e) => handleChangeCitationStyle(e.target.value as CitationStyle)}
                  >
                    <option value={CitationStyle.APA}>APA</option>
                    <option value={CitationStyle.MLA}>MLA</option>
                    <option value={CitationStyle.CHICAGO}>Chicago</option>
                    <option value={CitationStyle.HARVARD}>Harvard</option>
                    <option value={CitationStyle.IEEE}>IEEE</option>
                  </select>
                </div>
                
                <div className="formatted-citation">
                  <p>{formattedCitation}</p>
                  <button
                    className="copy-citation-button"
                    onClick={handleCopyCitation}
                  >
                    Copy
                  </button>
                </div>
              </div>
              
              <div className="citation-actions">
                <button
                  className="delete-citation-button"
                  onClick={() => onDeleteCitation(selectedCitation.id)}
                >
                  Delete Citation
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};