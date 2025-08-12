import {
  Citation,
  ExportFormat,
  Person
} from '../types';

/**
 * Citation Exporter
 * 
 * This class is responsible for exporting citations in various formats
 * like BibTeX, RIS, EndNote, etc.
 */
export class CitationExporter {
  /**
   * Format authors for BibTeX
   * 
   * @param authors Authors to format
   */
  private formatAuthorsBibTeX(authors: Person[]): string {
    return authors.map(author => 
      `${author.lastName}, ${author.firstName}${author.middleName ? ` ${author.middleName}` : ''}`
    ).join(' and ');
  }
  
  /**
   * Format authors for plain text
   * 
   * @param authors Authors to format
   */
  private formatAuthorsPlainText(authors: Person[]): string {
    if (authors.length === 0) {
      return '';
    }
    
    if (authors.length === 1) {
      return `${authors[0].lastName}, ${authors[0].firstName.charAt(0)}.`;
    }
    
    if (authors.length === 2) {
      return `${authors[0].lastName}, ${authors[0].firstName.charAt(0)}., & ${authors[1].lastName}, ${authors[1].firstName.charAt(0)}.`;
    }
    
    return `${authors[0].lastName}, ${authors[0].firstName.charAt(0)}., et al.`;
  }
  
  /**
   * Format a date
   * 
   * @param date Date to format
   * @param style Format style
   */
  private formatDate(date: Date, style: string = 'default'): string {
    const month = date.toLocaleString('en-US', { month: 'long' });
    const day = date.getDate();
    const year = date.getFullYear();
    
    if (style === 'mla') {
      return `${day} ${month} ${year}`;
    }
    
    return `${month} ${day}, ${year}`;
  }
  
  /**
   * Format a date for RIS format
   * 
   * @param date Date to format
   */
  private formatDateRIS(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    return `${year}/${month}/${day}`;
  }
  
  /**
   * Create a citation key for BibTeX and LaTeX
   * 
   * @param citation Citation to create key for
   */
  private createCitationKey(citation: Citation): string {
    // Create a key in the format "Author1LastName_Year_FirstTitleWord"
    const authorPart = citation.authors.length > 0 
      ? citation.authors[0].lastName.toLowerCase().replace(/[^a-z0-9]/g, '')
      : 'noauthor';
    
    const yearPart = citation.year.toString();
    
    const titlePart = citation.title
      .split(' ')[0]
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    
    return `${authorPart}${yearPart}${titlePart}`;
  }
  
  /**
   * Format a citation in BibTeX format
   * 
   * @param citation Citation to format
   */
  private formatBibTeX(citation: Citation): string {
    const key = this.createCitationKey(citation);
    let result = '';
    
    // Entry type
    switch (citation.type) {
      case 'article':
        result += '@article{';
        break;
      case 'book':
        result += '@book{';
        break;
      case 'chapter':
        result += '@inbook{';
        break;
      case 'conference':
        result += '@inproceedings{';
        break;
      case 'website':
        result += '@misc{';
        break;
      case 'thesis':
        result += '@phdthesis{';
        break;
      case 'report':
        result += '@techreport{';
        break;
      default:
        result += '@misc{';
    }
    
    // Citation key
    result += `${key},\n`;
    
    // Authors
    if (citation.authors.length > 0) {
      result += `  author = {${this.formatAuthorsBibTeX(citation.authors)}},\n`;
    }
    
    // Title
    result += `  title = {${citation.title}},\n`;
    
    // Year
    result += `  year = {${citation.year}},\n`;
    
    // Type-specific fields
    switch (citation.type) {
      case 'article':
        if (citation.journal) {
          result += `  journal = {${citation.journal}},\n`;
        }
        
        if (citation.volume) {
          result += `  volume = {${citation.volume}},\n`;
        }
        
        if (citation.issue) {
          result += `  number = {${citation.issue}},\n`;
        }
        
        if (citation.pages) {
          result += `  pages = {${citation.pages}},\n`;
        }
        break;
        
      case 'book':
        if (citation.publisher) {
          result += `  publisher = {${citation.publisher}},\n`;
        }
        
        if (citation.edition) {
          result += `  edition = {${citation.edition}},\n`;
        }
        break;
        
      case 'chapter':
        if (citation.bookTitle) {
          result += `  booktitle = {${citation.bookTitle}},\n`;
        }
        
        if (citation.editors && citation.editors.length > 0) {
          result += `  editor = {${this.formatAuthorsBibTeX(citation.editors)}},\n`;
        }
        
        if (citation.publisher) {
          result += `  publisher = {${citation.publisher}},\n`;
        }
        
        if (citation.pages) {
          result += `  pages = {${citation.pages}},\n`;
        }
        break;
        
      case 'website':
        if (citation.website) {
          result += `  howpublished = {${citation.website}},\n`;
        }
        
        if (citation.url) {
          result += `  url = {${citation.url}},\n`;
        }
        
        if (citation.accessDate) {
          result += `  note = {Accessed: ${this.formatDate(citation.accessDate)}},\n`;
        }
        break;
    }
    
    // Remove trailing comma and newline
    result = result.slice(0, -2);
    
    // Close entry
    result += '\n}';
    
    return result;
  }
  
  /**
   * Format a citation in RIS format
   * 
   * @param citation Citation to format
   */
  private formatRIS(citation: Citation): string {
    let result = '';
    
    // Type
    switch (citation.type) {
      case 'article':
        result += 'TY  - JOUR\n';
        break;
      case 'book':
        result += 'TY  - BOOK\n';
        break;
      default:
        result += 'TY  - GEN\n';
    }
    
    // Title
    result += `TI  - ${citation.title}\n`;
    
    // Authors
    for (const author of citation.authors) {
      result += `AU  - ${author.lastName}, ${author.firstName}\n`;
    }
    
    // Year
    result += `PY  - ${citation.year}\n`;
    
    // End record
    result += 'ER  - ';
    
    return result;
  }
  
  /**
   * Format a citation in EndNote format
   * 
   * @param citation Citation to format
   */
  private formatEndNote(citation: Citation): string {
    let result = '';
    
    // Reference Type
    switch (citation.type) {
      case 'article':
        result += '%0 Journal Article\n';
        break;
      case 'book':
        result += '%0 Book\n';
        break;
      default:
        result += '%0 Generic\n';
    }
    
    // Authors
    for (const author of citation.authors) {
      result += `%A ${author.lastName}, ${author.firstName}\n`;
    }
    
    // Year
    result += `%D ${citation.year}\n`;
    
    // Title
    result += `%T ${citation.title}\n`;
    
    return result;
  }
  
  /**
   * Format a citation in CSL JSON format
   * 
   * @param citation Citation to format
   */
  private formatCSLJSON(citation: Citation): any {
    return {
      id: citation.id,
      title: citation.title,
      author: citation.authors.map(author => ({
        family: author.lastName,
        given: author.firstName
      })),
      issued: {
        'date-parts': [[citation.year]]
      },
      type: 'article'
    };
  }
  
  /**
   * Format a citation in plain text format
   * 
   * @param citation Citation to format
   */
  private formatPlainText(citation: Citation): string {
    let result = '';
    
    // Authors
    if (citation.authors.length > 0) {
      result += this.formatAuthorsPlainText(citation.authors) + '. ';
    }
    
    // Year
    result += `(${citation.year}). `;
    
    // Title
    result += `${citation.title}. `;
    
    return result.trim();
  }
  
  /**
   * Format a citation in Markdown format
   * 
   * @param citation Citation to format
   */
  private formatMarkdown(citation: Citation): string {
    let result = '';
    
    // Authors
    if (citation.authors.length > 0) {
      result += this.formatAuthorsPlainText(citation.authors) + '. ';
    }
    
    // Year
    result += `(${citation.year}). `;
    
    // Title
    result += `**${citation.title}**. `;
    
    return result.trim();
  }
  
  /**
   * Format a citation in HTML format
   * 
   * @param citation Citation to format
   */
  private formatHTML(citation: Citation): string {
    let result = '';
    
    // Authors
    if (citation.authors.length > 0) {
      result += this.formatAuthorsPlainText(citation.authors) + '. ';
    }
    
    // Year
    result += `(${citation.year}). `;
    
    // Title
    result += `<strong>${citation.title}</strong>. `;
    
    return result.trim();
  }
  
  /**
   * Format a citation in LaTeX format
   * 
   * @param citation Citation to format
   */
  private formatLaTeX(citation: Citation): string {
    let result = '';
    
    // Authors
    if (citation.authors.length > 0) {
      result += this.formatAuthorsPlainText(citation.authors) + '. ';
    }
    
    // Year
    result += `(${citation.year}). `;
    
    // Title
    result += `\\textit{${citation.title}}. `;
    
    return result.trim();
  }
  
  /**
   * Export citations
   * 
   * @param citations Citations to export
   * @param format Export format
   */
  public exportCitations(citations: Citation[], format: ExportFormat): string {
    switch (format) {
      case ExportFormat.BIBTEX:
        return this.exportBibTeX(citations);
      case ExportFormat.RIS:
        return this.exportRIS(citations);
      case ExportFormat.ENDNOTE:
        return this.exportEndNote(citations);
      case ExportFormat.CSL_JSON:
        return this.exportCSLJSON(citations);
      case ExportFormat.PLAIN_TEXT:
        return this.exportPlainText(citations);
      case ExportFormat.MARKDOWN:
        return this.exportMarkdown(citations);
      case ExportFormat.HTML:
        return this.exportHTML(citations);
      case ExportFormat.LATEX:
        return this.exportLaTeX(citations);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }
  
  /**
   * Export citations in BibTeX format
   * 
   * @param citations Citations to export
   */
  private exportBibTeX(citations: Citation[]): string {
    return citations.map(citation => this.formatBibTeX(citation)).join('\n\n');
  }
  
  /**
   * Export citations in RIS format
   * 
   * @param citations Citations to export
   */
  private exportRIS(citations: Citation[]): string {
    return citations.map(citation => this.formatRIS(citation)).join('\n\n');
  }
  
  /**
   * Export citations in EndNote format
   * 
   * @param citations Citations to export
   */
  private exportEndNote(citations: Citation[]): string {
    return citations.map(citation => this.formatEndNote(citation)).join('\n\n');
  }
  
  /**
   * Export citations in CSL JSON format
   * 
   * @param citations Citations to export
   */
  private exportCSLJSON(citations: Citation[]): string {
    return JSON.stringify(citations.map(citation => this.formatCSLJSON(citation)), null, 2);
  }
  
  /**
   * Export citations in plain text format
   * 
   * @param citations Citations to export
   */
  private exportPlainText(citations: Citation[]): string {
    return citations.map(citation => this.formatPlainText(citation)).join('\n\n');
  }
  
  /**
   * Export citations in Markdown format
   * 
   * @param citations Citations to export
   */
  private exportMarkdown(citations: Citation[]): string {
    return citations.map(citation => this.formatMarkdown(citation)).join('\n\n');
  }
  
  /**
   * Export citations in HTML format
   * 
   * @param citations Citations to export
   */
  private exportHTML(citations: Citation[]): string {
    const citationItems = citations.map(citation => 
      `<li>${this.formatHTML(citation)}</li>`
    ).join('\n');
    
    return `<ul class="bibliography">\n${citationItems}\n</ul>`;
  }
  
  /**
   * Export citations in LaTeX format
   * 
   * @param citations Citations to export
   */
  private exportLaTeX(citations: Citation[]): string {
    const citationItems = citations.map(citation => 
      `\\bibitem{${this.createCitationKey(citation)}}\n${this.formatLaTeX(citation)}`
    ).join('\n\n');
    
    return `\\begin{thebibliography}{${citations.length}}\n${citationItems}\n\\end{thebibliography}`;
  }
}