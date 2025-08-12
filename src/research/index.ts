/**
 * Super Research Writer Framework
 * 
 * A production-ready, modular research writing framework built on top of Kilo Code VS Code extension.
 * This framework provides advanced research capabilities including RAG retrieval, citation management,
 * bibliography export, and more.
 */

import { ResearchFramework } from './framework';
import { RetrievalModule } from './retrieval';
import { CitationModule } from './citation';
import { TemplatesModule } from './templates';
import { ModelsModule } from './models';
import { PrivacyModule } from './privacy';

export {
  ResearchFramework,
  RetrievalModule,
  CitationModule,
  TemplatesModule,
  ModelsModule,
  PrivacyModule
};

// Export types
export * from './types';