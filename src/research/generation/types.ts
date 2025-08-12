import { Template, Citation } from '../types';

/**
 * Generation Engine Options
 */
export interface GenerationEngineOptions {
  template: Template;
  topic: string;
  requirements: {
    wordCount: number;
    citationStyle: string;
    academicLevel: string;
  };
}

/**
 * Generation Result
 */
export interface GenerationResult {
  title: string;
  abstract: string;
  sections: {
    title: string;
    content: string;
  }[];
  citations: Citation[];
  bibliography: string;
}