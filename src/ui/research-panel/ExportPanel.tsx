import * as React from 'react';
import { useState } from 'react';
import { ResearchFramework } from '../../research';
import { Citation, CitationStyle, BibliographyFormat } from '../../research/types';

/**
 * Export Panel Props
 */
interface ExportPanelProps {
  researchFramework: ResearchFramework;
  citations: Citation[];
}

/**
 * Export Panel
 * 
 * This component provides a user interface for exporting bibliographies
 * in various formats.
 */
export const ExportPanel: React.FC<ExportPanelProps> = ({
  researchFramework,
  citations
}) => {
  // State
  const [citationStyle, setCitationStyle] = useState<CitationStyle>(CitationStyle.APA);
  const [exportFormat, setExportFormat] = useState<BibliographyFormat>(BibliographyFormat.PLAIN_TEXT);
  const [selectedCitationIds, setSelectedCitationIds] = useState<string[]>([]);
  const [exportedContent, setExportedContent] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  
  // Handlers
  const handleToggleSelectCitation = (id: string) => {
    if (selectedCitationIds.includes(id)) {
      setSelectedCitationIds(selectedCitationIds.filter(citationId => citationId !== id));
    } else {
      setSelectedCitationIds([...selectedCitationIds, id]);
    }
  };
  
  const handleSelectAll = () => {
    if (selectedCitationIds.length === citations.length) {
      setSelectedCitationIds([]);
    } else {
      setSelectedCitationIds(citations.map(citation => citation.id));
    }
  };
  
  const handleExport = async () => {
    if (selectedCitationIds.length === 0) {
      return;
    }
    
    setIsExporting(true);
    
    try {
      const citationModule = researchFramework.getCitationModule();
      
      const selectedCitations = citations.filter(citation =>
        selectedCitationIds.includes(citation.id)
      );
      
      const content = await citationModule.exportBibliography(
        selectedCitations,
        { style: citationStyle, format: exportFormat }
      );
      
      setExportedContent(content);
    } catch (error) {
      console.error('Error exporting bibliography:', error);
    } finally {
      setIsExporting(false);
    }
  };
  
  const handleCopyExport = () => {
    if (exportedContent) {
      navigator.clipboard.writeText(exportedContent);
    }
  };
  
  const handleDownloadExport = () => {
    if (!exportedContent) {
      return;
    }
    
    let filename = `bibliography.${exportFormat === BibliographyFormat.BIBTEX ? 'bib' : exportFormat}`;
    let mimeType = 'text/plain';
    
    if (exportFormat === BibliographyFormat.HTML) {
      mimeType = 'text/html';
    } else if (exportFormat === BibliographyFormat.CSL_JSON) {
      mimeType = 'application/json';
    } else if (exportFormat === BibliographyFormat.BIBTEX) {
      mimeType = 'application/x-bibtex';
    } else if (exportFormat === BibliographyFormat.RIS) {
      mimeType = 'application/x-research-info-systems';
    } else if (exportFormat === BibliographyFormat.ENDNOTE) {
      mimeType = 'application/x-endnote-refer';
    } else if (exportFormat === BibliographyFormat.LATEX) {
      mimeType = 'application/x-latex';
    }
    
    const blob = new Blob([exportedContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  // Render
  return (
    <div className="export-panel">
      <div className="export-panel-header">
        <h3>Export Bibliography</h3>
      </div>
      
      <div className="export-options">
        <div className="export-option">
          <label htmlFor="citation-style">Citation Style:</label>
          <select
            id="citation-style"
            value={citationStyle}
            onChange={(e) => setCitationStyle(e.target.value as CitationStyle)}
          >
            <option value="apa">APA</option>
            <option value="mla">MLA</option>
            <option value="chicago">Chicago</option>
            <option value="harvard">Harvard</option>
            <option value="ieee">IEEE</option>
          </select>
        </div>
        
        <div className="export-option">
          <label htmlFor="export-format">Export Format:</label>
          <select
            id="export-format"
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as BibliographyFormat)}
          >
            <option value={BibliographyFormat.PLAIN_TEXT}>Plain Text</option>
            <option value={BibliographyFormat.HTML}>HTML</option>
            <option value={BibliographyFormat.MARKDOWN}>Markdown</option>
            <option value={BibliographyFormat.CSL_JSON}>CSL JSON</option>
            <option value={BibliographyFormat.BIBTEX}>BibTeX</option>
            <option value={BibliographyFormat.RIS}>RIS</option>
            <option value={BibliographyFormat.ENDNOTE}>EndNote</option>
            <option value={BibliographyFormat.LATEX}>LaTeX</option>
          </select>
        </div>
      </div>
      
      <div className="citation-selection">
        <div className="selection-header">
          <h4>Select Citations to Export</h4>
          <button
            className="select-all-button"
            onClick={handleSelectAll}
          >
            {selectedCitationIds.length === citations.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>
        
        <div className="citation-list">
          {citations.length === 0 ? (
            <div className="citation-empty">
              No citations found. Add citations to export a bibliography.
            </div>
          ) : (
            citations.map((citation) => (
              <div
                key={citation.id}
                className={`citation-item ${selectedCitationIds.includes(citation.id) ? 'selected' : ''}`}
                onClick={() => handleToggleSelectCitation(citation.id)}
              >
                <input
                  type="checkbox"
                  checked={selectedCitationIds.includes(citation.id)}
                  onChange={() => handleToggleSelectCitation(citation.id)}
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="citation-info">
                  <h4 className="citation-title">{citation.title}</h4>
                  <div className="citation-meta">
                    <span className="citation-authors">{citation.authors.join(', ')}</span>
                    {citation.publishedDate && (
                      <span className="citation-date">{new Date(citation.publishedDate).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      <div className="export-actions">
        <button
          className="export-button"
          onClick={handleExport}
          disabled={isExporting || selectedCitationIds.length === 0}
        >
          {isExporting ? 'Exporting...' : 'Generate Bibliography'}
        </button>
      </div>
      
      {exportedContent && (
        <div className="export-result">
          <h4>Bibliography</h4>
          <div className="export-content">
            <pre>{exportedContent}</pre>
          </div>
          <div className="export-result-actions">
            <button
              className="copy-button"
              onClick={handleCopyExport}
            >
              Copy to Clipboard
            </button>
            <button
              className="download-button"
              onClick={handleDownloadExport}
            >
              Download
            </button>
          </div>
        </div>
      )}
    </div>
  );
};