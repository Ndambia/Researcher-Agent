/**
 * Citation Module
 * 
 * This module provides citation management capabilities, including
 * adding, retrieving, formatting, and exporting citations.
 */

import { CitationModule } from './citation-module';
import { CitationFormatter } from './citation-formatter';
import { CitationExporter } from './citation-exporter';
import { generateCitation, Citation } from './citationGenerator';

export {
  CitationModule,
  CitationFormatter,
  CitationExporter,
  generateCitation,
  Citation
};