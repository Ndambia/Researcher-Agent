import { ProcessedDocument } from '../types';
import { DocumentAnalysis, Context } from './types';
import { DocumentAnalyzer } from './document-analyzer';
import { ResearchFramework } from '../framework';

/**
 * Context Manager
 * 
 * This class manages the context for the research generation process, including
 * the topic, documents, analysis, and user query.
 */
export class ContextManager {
  private researchFramework: ResearchFramework;
  private documentAnalyzer: DocumentAnalyzer;
  private context: Context;

  constructor(researchFramework: ResearchFramework) {
    this.researchFramework = researchFramework;
    this.documentAnalyzer = new DocumentAnalyzer(researchFramework);
    this.context = {
      topic: '',
      documents: [],
      analysis: [],
      userQuery: ''
    };
  }

  public async addDocument(document: ProcessedDocument): Promise<void> {
    this.context.documents.push(document);
    const analysis = await this.documentAnalyzer.analyze(document);
    this.context.analysis.push(analysis);
  }

  public setTopic(topic: string): void {
    this.context.topic = topic;
  }

  public setUserQuery(query: string): void {
    this.context.userQuery = query;
  }

  public getContext(): Context {
    return this.context;
  }
}