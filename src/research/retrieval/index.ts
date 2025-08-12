/**
 * Retrieval Module
 * 
 * This module provides RAG (Retrieval-Augmented Generation) capabilities for research documents.
 * It includes document indexing, query processing, and citation tracing.
 */

import { RetrievalModule } from './retrieval-module';
import { CitationTracer } from './citation-tracer';
import { DocumentProcessor } from './document-processor';

export {
  RetrievalModule,
  CitationTracer,
  DocumentProcessor
};