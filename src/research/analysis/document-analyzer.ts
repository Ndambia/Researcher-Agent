import { ResearchFramework } from '../framework';
import { ProcessedDocument } from '../types';
import { DocumentAnalysis } from './types';

/**
 * Document Analyzer
 * 
 * This class analyzes a processed document to extract its structure, summary, and keywords.
 */
export class DocumentAnalyzer {
  private researchFramework: ResearchFramework;

  constructor(researchFramework: ResearchFramework) {
    this.researchFramework = researchFramework;
  }

  public async analyze(document: ProcessedDocument): Promise<DocumentAnalysis> {
    const modelsModule = this.researchFramework.getModelsModule();
    
    const summaryPrompt = `Summarize the following document:\n\n${document.content}`;
    const summaryResponse = await modelsModule.generateText(summaryPrompt, 'kilo-analyst-v1');

    const keywordsPrompt = `Extract the keywords from the following document:\n\n${document.content}`;
    const keywordsResponse = await modelsModule.generateText(keywordsPrompt, 'kilo-analyst-v1');

    return {
      documentId: document.id,
      structure: {
        title: document.title,
        sections: document.chunks.map(chunk => ({
          title: chunk.metadata.section,
          level: 1 // TODO: Determine section level
        }))
      },
      summary: summaryResponse.text,
      keywords: keywordsResponse.text.split(',').map(k => k.trim())
    };
  }
}