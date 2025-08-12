import {
  Citation,
  CitationTrace,
  ProcessedDocument
} from '../types';

/**
 * Citation Tracer
 * 
 * This class is responsible for tracing citations to their original sources.
 * It uses various methods to trace citations, including direct matching,
 * indirect matching (through references), and inference.
 */
export class CitationTracer {
  /**
   * Trace a citation to its original source
   * 
   * @param citation Citation to trace
   * @param documents Map of documents to search in
   */
  public async traceCitation(
    citation: Citation,
    documents: Map<string, ProcessedDocument>
  ): Promise<CitationTrace> {
    // Initialize trace
    const trace: CitationTrace = {
      originalCitation: citation,
      tracedCitations: [],
      confidence: 0,
      traceMethod: 'direct'
    };
    
    // Try direct matching first
    const directMatches = await this.findDirectMatches(citation, documents);
    
    if (directMatches.length > 0) {
      trace.tracedCitations = directMatches;
      trace.confidence = 1.0;
      trace.traceMethod = 'direct';
      return trace;
    }
    
    // Try indirect matching
    const indirectMatches = await this.findIndirectMatches(citation, documents);
    
    if (indirectMatches.length > 0) {
      trace.tracedCitations = indirectMatches;
      trace.confidence = 0.8;
      trace.traceMethod = 'indirect';
      return trace;
    }
    
    // Try inference
    const inferredMatches = await this.inferMatches(citation, documents);
    
    if (inferredMatches.length > 0) {
      trace.tracedCitations = inferredMatches;
      trace.confidence = 0.6;
      trace.traceMethod = 'inferred';
      return trace;
    }
    
    // No matches found
    return trace;
  }
  
  /**
   * Find direct matches for a citation
   * 
   * @param citation Citation to match
   * @param documents Map of documents to search in
   */
  private async findDirectMatches(
    citation: Citation,
    documents: Map<string, ProcessedDocument>
  ): Promise<Citation[]> {
    const matches: Citation[] = [];
    
    // Create a citation key for matching
    const citationKey = this.createCitationKey(citation);
    
    // Check each document
    for (const document of documents.values()) {
      // Skip documents that don't match basic criteria
      if (document.year !== citation.year) {
        continue;
      }
      
      // Check if authors match
      const authorsMatch = this.authorsMatch(citation.authors, document.authors);
      if (!authorsMatch) {
        continue;
      }
      
      // Check if title matches
      const titleMatch = this.titleMatch(citation.title, document.title);
      if (!titleMatch) {
        continue;
      }
      
      // Create a citation from the document
      const matchCitation: Citation = {
        id: document.id,
        type: citation.type,
        title: document.title,
        authors: document.authors,
        year: document.year,
        addedDate: new Date(),
        lastModified: new Date()
      };
      
      matches.push(matchCitation);
    }
    
    return matches;
  }
  
  /**
   * Find indirect matches for a citation
   * 
   * @param citation Citation to match
   * @param documents Map of documents to search in
   */
  private async findIndirectMatches(
    citation: Citation,
    documents: Map<string, ProcessedDocument>
  ): Promise<Citation[]> {
    const matches: Citation[] = [];
    
    // Check each document for references to the citation
    for (const document of documents.values()) {
      // Skip documents that are older than the citation
      if (document.year < citation.year) {
        continue;
      }
      
      // Check if the document references the citation
      const referencesMatch = this.documentReferences(document, citation);
      if (!referencesMatch) {
        continue;
      }
      
      // Create a citation from the document
      const matchCitation: Citation = {
        id: document.id,
        type: citation.type,
        title: document.title,
        authors: document.authors,
        year: document.year,
        addedDate: new Date(),
        lastModified: new Date()
      };
      
      matches.push(matchCitation);
    }
    
    return matches;
  }
  
  /**
   * Infer matches for a citation
   * 
   * @param citation Citation to match
   * @param documents Map of documents to search in
   */
  private async inferMatches(
    citation: Citation,
    documents: Map<string, ProcessedDocument>
  ): Promise<Citation[]> {
    const matches: Citation[] = [];
    
    // Check each document for similarity to the citation
    for (const document of documents.values()) {
      // Skip documents that don't match basic criteria
      if (Math.abs(document.year - citation.year) > 2) {
        continue;
      }
      
      // Calculate similarity score
      const similarityScore = this.calculateSimilarity(citation, document);
      
      // Add document if similarity is high enough
      if (similarityScore > 0.7) {
        // Create a citation from the document
        const matchCitation: Citation = {
          id: document.id,
          type: citation.type,
          title: document.title,
          authors: document.authors,
          year: document.year,
          addedDate: new Date(),
          lastModified: new Date()
        };
        
        matches.push(matchCitation);
      }
    }
    
    return matches;
  }
  
  /**
   * Create a citation key for matching
   * 
   * @param citation Citation to create key for
   */
  private createCitationKey(citation: Citation): string {
    // Create a key in the format "Author1LastName_Author2LastName_Year_FirstTitleWord"
    const authorPart = citation.authors
      .slice(0, 2)
      .map(author => author.lastName.toLowerCase())
      .join('_');
    
    const yearPart = citation.year.toString();
    
    const titlePart = citation.title
      .split(' ')[0]
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    
    return `${authorPart}_${yearPart}_${titlePart}`;
  }
  
  /**
   * Check if authors match
   * 
   * @param citationAuthors Authors from the citation
   * @param documentAuthors Authors from the document
   */
  private authorsMatch(
    citationAuthors: { firstName: string; lastName: string }[],
    documentAuthors: { firstName: string; lastName: string }[]
  ): boolean {
    // If there are no authors, return false
    if (citationAuthors.length === 0 || documentAuthors.length === 0) {
      return false;
    }
    
    // Check if at least the first author matches
    const citationFirstAuthor = citationAuthors[0];
    const documentFirstAuthor = documentAuthors[0];
    
    // Check if last names match
    const lastNameMatch = citationFirstAuthor.lastName.toLowerCase() === 
      documentFirstAuthor.lastName.toLowerCase();
    
    // Check if first initials match
    const citationInitial = citationFirstAuthor.firstName.charAt(0).toLowerCase();
    const documentInitial = documentFirstAuthor.firstName.charAt(0).toLowerCase();
    const initialMatch = citationInitial === documentInitial;
    
    return lastNameMatch && initialMatch;
  }
  
  /**
   * Check if titles match
   * 
   * @param citationTitle Title from the citation
   * @param documentTitle Title from the document
   */
  private titleMatch(citationTitle: string, documentTitle: string): boolean {
    // Normalize titles
    const normalizedCitationTitle = citationTitle
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, '')
      .trim();
    
    const normalizedDocumentTitle = documentTitle
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, '')
      .trim();
    
    // Check for exact match
    if (normalizedCitationTitle === normalizedDocumentTitle) {
      return true;
    }
    
    // Check if one title contains the other
    if (normalizedCitationTitle.includes(normalizedDocumentTitle) ||
        normalizedDocumentTitle.includes(normalizedCitationTitle)) {
      return true;
    }
    
    // Check for word overlap
    const citationWords = normalizedCitationTitle.split(' ');
    const documentWords = normalizedDocumentTitle.split(' ');
    
    // Count matching words
    let matchingWords = 0;
    for (const word of citationWords) {
      if (word.length > 3 && documentWords.includes(word)) {
        matchingWords++;
      }
    }
    
    // Calculate overlap ratio
    const overlapRatio = matchingWords / Math.min(citationWords.length, documentWords.length);
    
    return overlapRatio > 0.7;
  }
  
  /**
   * Check if a document references a citation
   * 
   * @param document Document to check
   * @param citation Citation to look for
   */
  private documentReferences(document: ProcessedDocument, citation: Citation): boolean {
    // Check if the document content contains a reference to the citation
    const content = document.content.toLowerCase();
    
    // Create reference patterns
    const patterns: string[] = [];
    
    // Author-year pattern (e.g., "Smith, 2020")
    if (citation.authors.length > 0) {
      const authorLastName = citation.authors[0].lastName.toLowerCase();
      const year = citation.year.toString();
      patterns.push(`${authorLastName},?\\s+${year}`);
      
      // Multiple authors pattern (e.g., "Smith et al., 2020")
      if (citation.authors.length > 1) {
        patterns.push(`${authorLastName}\\s+et\\s+al\\.?,?\\s+${year}`);
      }
    }
    
    // Check each pattern
    for (const pattern of patterns) {
      const regex = new RegExp(pattern, 'i');
      if (regex.test(content)) {
        return true;
      }
    }
    
    return false;
  }
  
  /**
   * Calculate similarity between a citation and a document
   * 
   * @param citation Citation to compare
   * @param document Document to compare
   */
  private calculateSimilarity(citation: Citation, document: ProcessedDocument): number {
    let score = 0;
    
    // Compare authors
    if (this.authorsMatch(citation.authors, document.authors)) {
      score += 0.4;
    }
    
    // Compare titles
    const titleSimilarity = this.calculateTitleSimilarity(citation.title, document.title);
    score += titleSimilarity * 0.4;
    
    // Compare years
    const yearDifference = Math.abs(citation.year - document.year);
    if (yearDifference === 0) {
      score += 0.2;
    } else if (yearDifference === 1) {
      score += 0.1;
    }
    
    return score;
  }
  
  /**
   * Calculate similarity between two titles
   * 
   * @param title1 First title
   * @param title2 Second title
   */
  private calculateTitleSimilarity(title1: string, title2: string): number {
    // Normalize titles
    const normalizedTitle1 = title1
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, '')
      .trim();
    
    const normalizedTitle2 = title2
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, '')
      .trim();
    
    // Check for exact match
    if (normalizedTitle1 === normalizedTitle2) {
      return 1.0;
    }
    
    // Check for word overlap
    const words1 = normalizedTitle1.split(' ');
    const words2 = normalizedTitle2.split(' ');
    
    // Count matching words
    let matchingWords = 0;
    for (const word of words1) {
      if (word.length > 3 && words2.includes(word)) {
        matchingWords++;
      }
    }
    
    // Calculate overlap ratio
    const overlapRatio = matchingWords / Math.min(words1.length, words2.length);
    
    return overlapRatio;
  }
}