import { v4 as uuidv4 } from 'uuid';
import {
  ProcessedDocument,
  DocumentChunk,
  Person
} from '../types';
import { marked } from 'marked';
import { JSDOM } from 'jsdom';

/**
 * Document Processor
 * 
 * This class is responsible for processing research documents, including
 * parsing, chunking, and extracting metadata.
 */
export class DocumentProcessor {
  // Default chunk size in characters
  private readonly DEFAULT_CHUNK_SIZE = 1000;
  
  // Default chunk overlap in characters
  private readonly DEFAULT_CHUNK_OVERLAP = 200;
  
  /**
   * Process a document
   * 
   * @param content Document content
   * @param metadata Document metadata
   * @param options Processing options
   */
  public async processDocument(
    content: string,
    metadata: {
      title: string;
      authors: Person[];
      year: number;
      [key: string]: any;
    },
    options: {
      chunkSize?: number;
      chunkOverlap?: number;
      extractionMethod?: 'smart' | 'simple';
    } = {}
  ): Promise<ProcessedDocument> {
    // Set options
    const chunkSize = options.chunkSize || this.DEFAULT_CHUNK_SIZE;
    const chunkOverlap = options.chunkOverlap || this.DEFAULT_CHUNK_OVERLAP;
    
    // Create document ID
    const documentId = uuidv4();
    
    // Create processed document
    const processedDocument: ProcessedDocument = {
      id: documentId,
      title: metadata.title,
      authors: metadata.authors,
      year: metadata.year,
      content: content,
      chunks: [],
      metadata: { ...metadata }
    };
    
    // Extract sections
    const sections = this.extractSections(content, options.extractionMethod);
    
    // Process each section
    for (const section of sections) {
      // Create chunks for the section
      const sectionChunks = this.createChunks(
        section.content,
        chunkSize,
        chunkOverlap
      );
      
      // Add metadata to chunks
      const chunksWithMetadata = sectionChunks.map((chunk, index) => {
        const chunkId = `${documentId}-${section.title}-${index}`;
        
        return {
          id: chunkId,
          documentId: documentId,
          text: chunk,
          metadata: {
            title: metadata.title,
            authors: metadata.authors.map(author => `${author.firstName} ${author.lastName}`),
            year: metadata.year,
            page: section.page || 0,
            section: section.title
          }
        } as DocumentChunk;
      });
      
      // Add chunks to document
      processedDocument.chunks.push(...chunksWithMetadata);
    }
    
    return processedDocument;
  }
  
  /**
   * Extract sections from document content
   * 
   * @param content Document content
   */
  private extractSections(
    content: string,
    extractionMethod: 'smart' | 'simple' = 'smart'
  ): Array<{
    title: string;
    content: string;
    page?: number;
  }> {
    if (extractionMethod === 'simple') {
      return [{ title: 'Content', content }];
    }
    // Split content into lines
    const lines = content.split('\n');
    
    // Initialize sections
    const sections: Array<{
      title: string;
      content: string;
      page?: number;
    }> = [];
    
    // Initialize current section
    let currentSection = {
      title: 'Introduction',
      content: '',
      page: 1
    };
    
    // Regular expression for section headers
    const sectionHeaderRegex = /^(#+\s+|[A-Z][A-Za-z\s]+:|\d+\.\s+[A-Z])/;
    
    // Regular expression for page numbers
    const pageNumberRegex = /\[page\s+(\d+)\]/i;
    
    // Process each line
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Check for page number
      const pageMatch = line.match(pageNumberRegex);
      if (pageMatch) {
        currentSection.page = parseInt(pageMatch[1], 10);
        continue;
      }
      
      // Check for section header
      if (sectionHeaderRegex.test(line) && line.length < 100) {
        // Save current section if it has content
        if (currentSection.content.trim().length > 0) {
          sections.push({ ...currentSection });
        }
        
        // Start new section
        currentSection = {
          title: line.replace(/^#+\s+/, '').trim(),
          content: '',
          page: currentSection.page
        };
      } else {
        // Add line to current section
        currentSection.content += line + '\n';
      }
    }
    
    // Add the last section
    if (currentSection.content.trim().length > 0) {
      sections.push(currentSection);
    }
    
    // If no sections were found, create a single section with the entire content
    if (sections.length === 0) {
      sections.push({
        title: 'Content',
        content: content,
        page: 1
      });
    }
    
    return sections;
  }
  
  /**
   * Create chunks from text
   * 
   * @param text Text to chunk
   * @param chunkSize Size of each chunk
   * @param chunkOverlap Overlap between chunks
   */
  private createChunks(
    text: string,
    chunkSize: number,
    chunkOverlap: number
  ): string[] {
    const chunks: string[] = [];
    
    // If text is shorter than chunk size, return it as a single chunk
    if (text.length <= chunkSize) {
      chunks.push(text);
      return chunks;
    }
    
    // Split text into sentences
    const sentences = this.splitIntoSentences(text);
    
    // Initialize current chunk
    let currentChunk = '';
    
    // Process each sentence
    for (const sentence of sentences) {
      // If adding the sentence would exceed chunk size, save current chunk and start a new one
      if (currentChunk.length + sentence.length > chunkSize && currentChunk.length > 0) {
        chunks.push(currentChunk);
        
        // Start new chunk with overlap
        const overlapStart = Math.max(0, currentChunk.length - chunkOverlap);
        currentChunk = currentChunk.substring(overlapStart) + sentence;
      } else {
        // Add sentence to current chunk
        currentChunk += sentence;
      }
    }
    
    // Add the last chunk if it has content
    if (currentChunk.length > 0) {
      chunks.push(currentChunk);
    }
    
    return chunks;
  }
  
  /**
   * Split text into sentences
   * 
   * @param text Text to split
   */
  private splitIntoSentences(text: string): string[] {
    // Regular expression for sentence boundaries
    const sentenceRegex = /[.!?](?:\s+|$)/;
    
    // Split text into sentences
    const sentences = text.split(sentenceRegex);
    
    // Add sentence terminators back to sentences
    const result: string[] = [];
    let currentIndex = 0;
    
    for (const sentence of sentences) {
      if (sentence.trim().length === 0) {
        continue;
      }
      
      // Find the end of the sentence in the original text
      const sentenceEndIndex = text.indexOf(sentence, currentIndex) + sentence.length;
      
      // Get the sentence terminator
      const terminator = sentenceEndIndex < text.length ? text[sentenceEndIndex] : '';
      
      // Add sentence with terminator
      result.push(sentence + (terminator.match(/[.!?]/) ? terminator : '.') + ' ');
      
      // Update current index
      currentIndex = sentenceEndIndex + 1;
    }
    
    return result;
  }
  
  /**
   * Parse PDF content
   *
   * @param pdfContent PDF content
   */
  public async parsePdf(pdfContent: Buffer): Promise<string> {
    return pdfContent.toString();
  }
  
  /**
   * Parse DOCX content
   *
   * @param docxContent DOCX content
   */
  public async parseDocx(docxContent: Buffer): Promise<string> {
    return docxContent.toString();
  }

  /**
   * Parse HTML content
   *
   * @param htmlContent HTML content
   */
  public parseHtml(htmlContent: string): string {
    try {
      const dom = new JSDOM(htmlContent);
      return dom.window.document.body.textContent || '';
    } catch (error) {
      console.warn('jsdom not available, falling back to basic text extraction');
      return htmlContent.replace(/<[^>]*>/g, '');
    }
  }

  /**
   * Parse Markdown content
   *
   * @param markdownContent Markdown content
   */
  public parseMarkdown(markdownContent: string): string {
    const html = marked(markdownContent);
    return this.parseHtml(html);
  }
  
  /**
   * Extract metadata from document content
   * 
   * @param content Document content
   */
  public extractMetadata(content: string): {
    title?: string;
    authors?: Person[];
    year?: number;
    abstract?: string;
    keywords?: string[];
  } {
    // Initialize metadata
    const metadata: {
      title?: string;
      authors?: Person[];
      year?: number;
      abstract?: string;
      keywords?: string[];
    } = {};
    
    // Extract title
    const titleMatch = content.match(/^#\s+(.+)$/m) || content.match(/^Title:\s+(.+)$/mi);
    if (titleMatch) {
      metadata.title = titleMatch[1].trim();
    }
    
    // Extract authors
    const authorsMatch = content.match(/^Authors?:\s+(.+)$/mi);
    if (authorsMatch) {
      const authorsText = authorsMatch[1];
      const authorNames = authorsText.split(/,\s+|;\s+|and\s+/);
      
      metadata.authors = authorNames.map(name => {
        const parts = name.trim().split(/\s+/);
        
        if (parts.length === 1) {
          return {
            firstName: '',
            lastName: parts[0]
          };
        } else if (parts.length === 2) {
          return {
            firstName: parts[0],
            lastName: parts[1]
          };
        } else {
          return {
            firstName: parts[0],
            middleName: parts.slice(1, -1).join(' '),
            lastName: parts[parts.length - 1]
          };
        }
      });
    }
    
    // Extract year
    const yearMatch = content.match(/\b(19|20)\d{2}\b/);
    if (yearMatch) {
      metadata.year = parseInt(yearMatch[0], 10);
    }
    
    // Extract abstract
    const abstractMatch = content.match(/^Abstract:\s+(.+?)(?=\n\n|\n#)/mis);
    if (abstractMatch) {
      metadata.abstract = abstractMatch[1].trim();
    }
    
    // Extract keywords
    const keywordsMatch = content.match(/^Keywords:\s+(.+)$/mi);
    if (keywordsMatch) {
      metadata.keywords = keywordsMatch[1].split(/,\s+|;\s+/).map(k => k.trim());
    }
    
    return metadata;
  }
}