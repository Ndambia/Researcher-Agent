import * as React from 'react';
import { useState } from 'react';
import { ResearchFramework } from '../../research';
import { SearchResult, Citation, CitationType } from '../../research/types';

/**
 * Search Panel Props
 */
interface SearchPanelProps {
  researchFramework: ResearchFramework;
  onAddCitation: (citation: Omit<Citation, 'id' | 'addedDate' | 'lastModified'>) => Promise<void>;
}

/**
 * Search Panel
 * 
 * This component provides a user interface for searching through research documents
 * using the RAG retrieval system.
 */
export const SearchPanel: React.FC<SearchPanelProps> = ({ researchFramework, onAddCitation }) => {
  // State
  const [query, setQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Handlers
  const handleSearch = async () => {
    if (!query.trim()) {
      return;
    }
    
    setIsSearching(true);
    setError(null);
    
    try {
      const retrievalModule = researchFramework.getRetrievalModule();
      const results = await retrievalModule.search(query);
      setSearchResults(results.results.map(result => ({
        id: result.documentId, // Using documentId as id for SearchResult
        title: result.metadata.title,
        authors: result.metadata.authors,
        year: result.metadata.year,
        content: result.text,
        source: 'local-document', // Default source, can be refined
        url: result.citation?.url || undefined,
        doi: result.citation?.doi || undefined,
        publishedDate: result.citation?.publishedDate ? new Date(result.citation.publishedDate) : undefined
      })));
    } catch (error) {
      console.error('Error searching:', error);
      setError('An error occurred while searching. Please try again.');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };
  
  const handleAddCitation = (result: SearchResult) => {
    const citation: Omit<Citation, 'id' | 'addedDate' | 'lastModified'> = {
      type: CitationType.ARTICLE, // Default type
      title: result.title,
      authors: result.authors.map(author => {
        const parts = author.trim().split(' ');
        const lastName = parts.pop() || '';
        const firstName = parts.join(' ');
        return { firstName, lastName };
      }),
      year: result.year, // Use year from SearchResult
      source: result.source,
      url: result.url,
      doi: result.doi,
      publishedDate: result.publishedDate,
      content: result.content,
      tags: [],
      notes: ''
    };
    
    onAddCitation(citation);
  };
  
  // Render
  return (
    <div className="search-panel">
      <div className="search-form">
        <input
          type="text"
          className="search-input"
          placeholder="Enter your research query..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button
          className="search-button"
          onClick={handleSearch}
          disabled={isSearching || !query.trim()}
        >
          {isSearching ? 'Searching...' : 'Search'}
        </button>
      </div>
      
      {error && (
        <div className="search-error">
          {error}
        </div>
      )}
      
      <div className="search-results">
        {searchResults.length === 0 && !isSearching && !error && (
          <div className="search-empty">
            {query.trim() ? 'No results found. Try a different query.' : 'Enter a query to search for research documents.'}
          </div>
        )}
        
        {searchResults.map((result, index) => (
          <div key={index} className="search-result">
            <h3 className="result-title">{result.title}</h3>
            <div className="result-meta">
              <span className="result-authors">{result.authors.join(', ')}</span>
              {result.publishedDate && (
                <span className="result-date">{new Date(result.publishedDate).toLocaleDateString()}</span>
              )}
              {result.source && (
                <span className="result-source">{result.source}</span>
              )}
            </div>
            <div className="result-content">
              <p>{result.content}</p>
            </div>
            <div className="result-actions">
              <button
                className="add-citation-button"
                onClick={() => handleAddCitation(result)}
              >
                Add to Citations
              </button>
              {result.url && (
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="view-source-link"
                >
                  View Source
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};