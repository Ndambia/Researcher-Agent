import { ProcessedDocument } from "../types";

/**
 * Document Analysis
 */
export interface DocumentAnalysis {
  documentId: string;
  structure: {
    title: string;
    sections: {
      title: string;
      level: number;
    }[];
  };
  summary: string;
  keywords: string[];
}

/**
 * Context
 */
export interface Context {
  topic: string;
  documents: ProcessedDocument[];
  analysis: DocumentAnalysis[];
  userQuery: string;
}