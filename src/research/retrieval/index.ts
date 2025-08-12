/**
 * Retrieval Module
 *
 * This module provides RAG (Retrieval-Augmented Generation) capabilities for research documents.
 * It includes document indexing, query processing, and citation tracing.
 */

import * as vscode from 'vscode';
import * as path from 'path';
import { CitationTracer } from './citation-tracer';
import { DocumentProcessor } from './document-processor';
import { Chunker, ChunkingOptions } from './chunker';
import { VectorStore, DocumentChunk } from './vector-store';

/**
 * Search options for retrieval
 */
export interface SearchOptions {
  k?: number;
  useHybridSearch?: boolean;
  chunkingOptions?: ChunkingOptions;
  includeMetadata?: boolean;
  filter?: (chunk: DocumentChunk) => boolean;
}

/**
 * RetrievalModule
 * Orchestrates document processing, chunking, and vector-based semantic search.
 */
export class RetrievalModule {
  private documentProcessor: DocumentProcessor;
  private chunker: Chunker;
  private vectorStore: VectorStore;
  private documentIndex: Map<string, string[]> = new Map(); // Maps document paths to chunk IDs

  constructor() {
    this.documentProcessor = new DocumentProcessor();
    this.chunker = new Chunker();
    this.vectorStore = new VectorStore();
  }

  /**
   * Ingests a document, processes it, chunks it, and stores the chunks in the vector store.
   * @param filePath The path to the document to ingest.
   * @param metadata Optional metadata to associate with the document chunks.
   * @param options Optional chunking options.
   * @returns A promise that resolves when the document has been ingested.
   */
  async ingestDocument(
    filePath: string,
    metadata?: Record<string, any>,
    options?: ChunkingOptions
  ): Promise<string[]> {
    console.log(`Ingesting document: ${filePath}`);
    
    try {
      // Process the document to extract text
      const text = await this.documentProcessor.processDocument(filePath);
      
      // Create chunks from the text
      const chunks = this.chunker.chunkText(text, options);
      console.log(`Created ${chunks.length} chunks from document`);
      
      // Prepare metadata with file information
      const fileMetadata = {
        ...metadata,
        source: filePath,
        fileName: path.basename(filePath),
        fileType: path.extname(filePath).substring(1),
        ingestionDate: new Date().toISOString()
      };
      
      // Store chunks in vector store
      const chunkIds: string[] = [];
      for (const [index, chunkText] of chunks.entries()) {
        // Add chunk index and position metadata
        const chunkMetadata = {
          ...fileMetadata,
          chunkIndex: index,
          chunkPosition: index / chunks.length,
          chunkLength: chunkText.length
        };
        
        const chunk = await this.vectorStore.addChunk(chunkText, chunkMetadata);
        chunkIds.push(chunk.id);
      }
      
      // Update document index
      this.documentIndex.set(filePath, chunkIds);
      
      console.log(`Successfully ingested ${chunks.length} chunks from ${filePath}`);
      return chunkIds;
    } catch (error) {
      console.error(`Error ingesting document ${filePath}:`, error);
      throw new Error(`Failed to ingest document: ${error.message}`);
    }
  }

  /**
   * Ingests all documents in a directory.
   * @param dirPath The path to the directory to ingest.
   * @param recursive Whether to recursively ingest subdirectories.
   * @param fileTypes Array of file extensions to ingest (e.g., ['pdf', 'docx', 'txt']).
   * @returns A promise that resolves with the number of documents ingested.
   */
  async ingestDirectory(
    dirPath: string,
    recursive: boolean = false,
    fileTypes: string[] = ['pdf', 'docx', 'txt', 'md']
  ): Promise<number> {
    try {
      // Get all files in the directory
      const uri = vscode.Uri.file(dirPath);
      const files = await vscode.workspace.fs.readDirectory(uri);
      
      let ingestedCount = 0;
      
      for (const [name, type] of files) {
        const fullPath = path.join(dirPath, name);
        
        if (type === vscode.FileType.Directory && recursive) {
          // Recursively ingest subdirectory
          ingestedCount += await this.ingestDirectory(fullPath, recursive, fileTypes);
        } else if (type === vscode.FileType.File) {
          // Check if file type is in the allowed list
          const ext = path.extname(name).substring(1).toLowerCase();
          if (fileTypes.includes(ext)) {
            await this.ingestDocument(fullPath);
            ingestedCount++;
          }
        }
      }
      
      return ingestedCount;
    } catch (error) {
      console.error(`Error ingesting directory ${dirPath}:`, error);
      throw new Error(`Failed to ingest directory: ${error.message}`);
    }
  }

  /**
   * Performs a semantic search against the ingested documents.
   * @param query The search query.
   * @param options Search options.
   * @returns A promise that resolves with an array of relevant DocumentChunk objects.
   */
  async retrieve(query: string, options: SearchOptions = {}): Promise<DocumentChunk[]> {
    console.log(`Performing search for query: "${query}"`);
    
    const {
      k = 5,
      useHybridSearch = true,
      filter
    } = options;
    
    try {
      let results: DocumentChunk[];
      
      if (useHybridSearch) {
        // Use hybrid search (semantic + keyword)
        results = await this.vectorStore.hybridSearch(query, k * 2); // Get more results for filtering
      } else {
        // Use semantic search only
        results = await this.vectorStore.semanticSearch(query, k * 2); // Get more results for filtering
      }
      
      // Apply filter if provided
      if (filter) {
        results = results.filter(filter);
      }
      
      // Return top k results
      return results.slice(0, k);
    } catch (error) {
      console.error(`Error retrieving results for query "${query}":`, error);
      throw new Error(`Search failed: ${error.message}`);
    }
  }

  /**
   * Removes a document and its chunks from the system.
   * @param filePath The path of the document to remove.
   * @returns A promise that resolves when the document has been removed.
   */
  async removeDocument(filePath: string): Promise<boolean> {
    const chunkIds = this.documentIndex.get(filePath);
    if (!chunkIds || chunkIds.length === 0) {
      return false;
    }
    
    // Remove all chunks for this document
    // Note: This would require adding a removeChunk method to VectorStore
    // For now, we'll just clear the document from our index
    this.documentIndex.delete(filePath);
    
    console.log(`Removed document: ${filePath}`);
    return true;
  }

  /**
   * Clears all ingested documents from the system.
   */
  clearDocuments(): void {
    this.vectorStore.clear();
    this.documentIndex.clear();
    console.log('All documents cleared from the RAG system.');
  }

  /**
   * Returns all chunks currently in the store.
   */
  getAllChunks(): DocumentChunk[] {
    return this.vectorStore.getAllChunks();
  }
  
  /**
   * Gets the number of documents in the index.
   */
  getDocumentCount(): number {
    return this.documentIndex.size;
  }
  
  /**
   * Gets the number of chunks in the store.
   */
  getChunkCount(): number {
    return this.vectorStore.getChunkCount();
  }
  
  /**
   * Gets the list of indexed document paths.
   */
  getIndexedDocuments(): string[] {
    return Array.from(this.documentIndex.keys());
  }
}

export {
  CitationTracer,
  DocumentProcessor,
  Chunker,
  VectorStore,
  DocumentChunk,
};