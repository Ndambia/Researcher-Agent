import * as path from 'path';
import * as fs from 'fs/promises';
import {
  ProcessedDocument,
  RetrievalOptions,
  QueryResult,
  RetrievalResult,
  Citation,
  CitationTrace
} from '../types';
import { CitationTracer } from './citation-tracer';
import { DocumentProcessor } from './document-processor';

/**
 * Retrieval Module Options
 */
export interface RetrievalModuleOptions {
  workspacePath: string;
  embedder: any; // IEmbedder from code-index
  vectorStore: any; // IVectorStore from code-index
}

/**
 * Retrieval Module
 * 
 * This module provides RAG (Retrieval-Augmented Generation) capabilities for research documents.
 * It includes document indexing, query processing, and citation tracing.
 */
export class RetrievalModule {
  private workspacePath: string;
  private dataPath: string;
  private embedder: any;
  private vectorStore: any;
  private documentProcessor: DocumentProcessor;
  private citationTracer: CitationTracer;
  private documents: Map<string, ProcessedDocument>;
  
  /**
   * Constructor
   * 
   * @param options Retrieval module options
   */
  constructor(options: RetrievalModuleOptions) {
    this.workspacePath = options.workspacePath;
    this.dataPath = path.join(this.workspacePath, '.research', 'documents');
    this.embedder = options.embedder;
    this.vectorStore = options.vectorStore;
    this.documentProcessor = new DocumentProcessor();
    this.citationTracer = new CitationTracer();
    this.documents = new Map<string, ProcessedDocument>();
  }
  
  /**
   * Initialize the retrieval module
   */
  public async initialize(): Promise<void> {
    // Create data directory if it doesn't exist
    try {
      await fs.mkdir(this.dataPath, { recursive: true });
    } catch (error) {
      console.error(`Error creating data directory: ${error}`);
    }
    
    // Load existing documents
    await this.loadDocuments();
  }
  
  /**
   * Index a document for retrieval
   * 
   * @param document Processed document to index
   */
  public async indexDocument(document: ProcessedDocument): Promise<void> {
    // Store document
    this.documents.set(document.id, document);
    await this.saveDocument(document);
    
    // Index document chunks
    for (const chunk of document.chunks) {
      const embedding = await this.embedder.embed(chunk.text);
      await this.vectorStore.add(chunk.id, embedding, {
        documentId: document.id,
        ...chunk.metadata
      });
    }
  }
  
  /**
   * Process a research query
   * 
   * @param query Query string
   * @param options Retrieval options
   */
  public async processQuery(
    query: string,
    options: RetrievalOptions = {}
  ): Promise<QueryResult> {
    // Set default options
    const limit = options.limit || 10;
    const minScore = options.minScore || 0.7;
    
    // Embed query
    const queryEmbedding = await this.embedder.embed(query);
    
    // Search vector store
    const searchResults = await this.vectorStore.search(queryEmbedding, limit * 2);
    
    // Filter and format results
    const results: RetrievalResult[] = [];
    
    for (const result of searchResults) {
      // Skip results below minimum score
      if (result.score < minScore) {
        continue;
      }
      
      // Skip results that don't match filters
      if (!this.matchesFilters(result, options.filters)) {
        continue;
      }
      
      // Get document
      const document = this.documents.get(result.metadata.documentId);
      if (!document) {
        continue;
      }
      
      // Find chunk
      const chunk = document.chunks.find(c => c.id === result.id);
      if (!chunk) {
        continue;
      }
      
      // Add result
      results.push({
        chunkId: chunk.id,
        documentId: document.id,
        text: chunk.text,
        score: result.score,
        metadata: chunk.metadata
      });
      
      // Stop if we have enough results
      if (results.length >= limit) {
        break;
      }
    }
    
    // Create query result
    const queryResult: QueryResult = {
      query,
      results
    };
    
    // Expand results if requested
    if (options.expandResults) {
      queryResult.expandedResults = await this.expandResults(results);
    }
    
    // Trace citations if requested
    if (options.traceCitations) {
      queryResult.citationTraces = await this.traceCitations(results);
    }
    
    return queryResult;
  }

  /**
   * Search for documents based on a query.
   * This is a simplified wrapper around processQuery.
   * @param query The search query string.
   * @returns A Promise that resolves to a QueryResult.
   */
  public async search(query: string): Promise<QueryResult> {
    return this.processQuery(query);
  }
  
  /**
   * Trace a citation to its original source
   *
   * @param citation Citation to trace
   */
  public async traceCitation(citation: Citation): Promise<CitationTrace> {
    return this.citationTracer.traceCitation(citation, this.documents);
  }
  
  /**
   * Load documents from disk
   */
  private async loadDocuments(): Promise<void> {
    try {
      const files = await fs.readdir(this.dataPath);
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          const filePath = path.join(this.dataPath, file);
          const content = await fs.readFile(filePath, 'utf-8');
          const document = JSON.parse(content) as ProcessedDocument;
          this.documents.set(document.id, document);
        }
      }
      
      console.log(`Loaded ${this.documents.size} documents`);
    } catch (error) {
      console.error(`Error loading documents: ${error}`);
    }
  }
  
  /**
   * Save a document to disk
   * 
   * @param document Document to save
   */
  private async saveDocument(document: ProcessedDocument): Promise<void> {
    try {
      const filePath = path.join(this.dataPath, `${document.id}.json`);
      await fs.writeFile(filePath, JSON.stringify(document, null, 2));
    } catch (error) {
      console.error(`Error saving document: ${error}`);
    }
  }
  
  /**
   * Check if a search result matches the filters
   * 
   * @param result Search result
   * @param filters Filters
   */
  private matchesFilters(result: any, filters?: RetrievalOptions['filters']): boolean {
    if (!filters) {
      return true;
    }
    
    // Check document ID filter
    if (filters.documentIds && filters.documentIds.length > 0) {
      if (!filters.documentIds.includes(result.metadata.documentId)) {
        return false;
      }
    }
    
    // Check authors filter
    if (filters.authors && filters.authors.length > 0) {
      const resultAuthors = result.metadata.authors || [];
      const hasMatchingAuthor = filters.authors.some(author => 
        resultAuthors.some((resultAuthor: string) => 
          resultAuthor.toLowerCase().includes(author.toLowerCase())
        )
      );
      
      if (!hasMatchingAuthor) {
        return false;
      }
    }
    
    // Check year filter
    if (filters.yearMin !== undefined || filters.yearMax !== undefined) {
      const year = result.metadata.year;
      
      if (filters.yearMin !== undefined && year < filters.yearMin) {
        return false;
      }
      
      if (filters.yearMax !== undefined && year > filters.yearMax) {
        return false;
      }
    }
    
    // Check sections filter
    if (filters.sections && filters.sections.length > 0) {
      const section = result.metadata.section;
      
      if (!section || !filters.sections.some(s => section.toLowerCase().includes(s.toLowerCase()))) {
        return false;
      }
    }
    
    return true;
  }
  
  /**
   * Expand results with additional context
   * 
   * @param results Results to expand
   */
  private async expandResults(results: RetrievalResult[]): Promise<RetrievalResult[]> {
    const expandedResults: RetrievalResult[] = [];
    
    for (const result of results) {
      // Get document
      const document = this.documents.get(result.documentId);
      if (!document) {
        continue;
      }
      
      // Find chunk index
      const chunkIndex = document.chunks.findIndex(c => c.id === result.chunkId);
      if (chunkIndex === -1) {
        continue;
      }
      
      // Get surrounding chunks
      const prevChunk = chunkIndex > 0 ? document.chunks[chunkIndex - 1] : null;
      const nextChunk = chunkIndex < document.chunks.length - 1 ? document.chunks[chunkIndex + 1] : null;
      
      // Add previous chunk if available
      if (prevChunk) {
        expandedResults.push({
          chunkId: prevChunk.id,
          documentId: document.id,
          text: prevChunk.text,
          score: result.score * 0.9, // Slightly lower score
          metadata: prevChunk.metadata
        });
      }
      
      // Add current chunk
      expandedResults.push(result);
      
      // Add next chunk if available
      if (nextChunk) {
        expandedResults.push({
          chunkId: nextChunk.id,
          documentId: document.id,
          text: nextChunk.text,
          score: result.score * 0.9, // Slightly lower score
          metadata: nextChunk.metadata
        });
      }
    }
    
    return expandedResults;
  }
  
  /**
   * Trace citations for results
   * 
   * @param results Results to trace citations for
   */
  private async traceCitations(results: RetrievalResult[]): Promise<CitationTrace[]> {
    const traces: CitationTrace[] = [];
    
    for (const result of results) {
      if (result.citation) {
        const trace = await this.citationTracer.traceCitation(result.citation, this.documents);
        traces.push(trace);
      }
    }
    
    return traces;
  }
}