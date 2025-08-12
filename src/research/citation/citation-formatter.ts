import {
  Citation,
  CitationStyle,
  CitationFormat,
  Person
} from '../types';

/**
 * Citation Formatter
 * 
 * This class is responsible for formatting citations in various styles and formats.
 */
export class CitationFormatter {
  /**
   * Format a citation
   * 
   * @param citation Citation to format
   * @param style Citation style
   * @param format Citation format
   */
  public formatCitation(
    citation: Citation,
    style: CitationStyle,
    format: CitationFormat
  ): string {
    switch (style) {
      case CitationStyle.APA:
        return this.formatAPA(citation, format);
      case CitationStyle.MLA:
        return this.formatMLA(citation, format);
      case CitationStyle.CHICAGO:
        return this.formatChicago(citation, format);
      case CitationStyle.HARVARD:
        return this.formatHarvard(citation, format);
      case CitationStyle.IEEE:
        return this.formatIEEE(citation, format);
      case CitationStyle.VANCOUVER:
        return this.formatVancouver(citation, format);
      default:
        throw new Error(`Unsupported citation style: ${style}`);
    }
  }
  
  /**
   * Generate a bibliography
   * 
   * @param citations Citations to include in the bibliography
   * @param style Citation style
   */
  public generateBibliography(citations: Citation[], style: CitationStyle): string {
    // Sort citations by first author's last name and year
    const sortedCitations = [...citations].sort((a, b) => {
      // Sort by first author's last name
      const aLastName = a.authors[0]?.lastName.toLowerCase() || '';
      const bLastName = b.authors[0]?.lastName.toLowerCase() || '';
      
      if (aLastName !== bLastName) {
        return aLastName.localeCompare(bLastName);
      }
      
      // If last names are the same, sort by year
      return a.year - b.year;
    });
    
    // Format each citation
    const formattedCitations = sortedCitations.map(citation => 
      this.formatCitation(citation, style, CitationFormat.FULL)
    );
    
    // Join citations with line breaks
    return formattedCitations.join('\n\n');
  }
  
  /**
   * Format a citation in APA style
   * 
   * @param citation Citation to format
   * @param format Citation format
   */
  private formatAPA(citation: Citation, format: CitationFormat): string {
    switch (format) {
      case CitationFormat.IN_TEXT:
        return this.formatAPAInText(citation);
      case CitationFormat.PARENTHETICAL:
        return this.formatAPAParenthetical(citation);
      case CitationFormat.FOOTNOTE:
        return this.formatAPAFootnote(citation);
      case CitationFormat.FULL:
        return this.formatAPAFull(citation);
      default:
        throw new Error(`Unsupported citation format: ${format}`);
    }
  }
  
  /**
   * Format a citation in MLA style
   * 
   * @param citation Citation to format
   * @param format Citation format
   */
  private formatMLA(citation: Citation, format: CitationFormat): string {
    switch (format) {
      case CitationFormat.IN_TEXT:
        return this.formatMLAInText(citation);
      case CitationFormat.PARENTHETICAL:
        return this.formatMLAParenthetical(citation);
      case CitationFormat.FOOTNOTE:
        return this.formatMLAFootnote(citation);
      case CitationFormat.FULL:
        return this.formatMLAFull(citation);
      default:
        throw new Error(`Unsupported citation format: ${format}`);
    }
  }
  
  /**
   * Format a citation in Chicago style
   * 
   * @param citation Citation to format
   * @param format Citation format
   */
  private formatChicago(citation: Citation, format: CitationFormat): string {
    switch (format) {
      case CitationFormat.IN_TEXT:
        return this.formatChicagoInText(citation);
      case CitationFormat.PARENTHETICAL:
        return this.formatChicagoParenthetical(citation);
      case CitationFormat.FOOTNOTE:
        return this.formatChicagoFootnote(citation);
      case CitationFormat.FULL:
        return this.formatChicagoFull(citation);
      default:
        throw new Error(`Unsupported citation format: ${format}`);
    }
  }
  
  /**
   * Format a citation in Harvard style
   * 
   * @param citation Citation to format
   * @param format Citation format
   */
  private formatHarvard(citation: Citation, format: CitationFormat): string {
    switch (format) {
      case CitationFormat.IN_TEXT:
        return this.formatHarvardInText(citation);
      case CitationFormat.PARENTHETICAL:
        return this.formatHarvardParenthetical(citation);
      case CitationFormat.FOOTNOTE:
        return this.formatHarvardFootnote(citation);
      case CitationFormat.FULL:
        return this.formatHarvardFull(citation);
      default:
        throw new Error(`Unsupported citation format: ${format}`);
    }
  }
  
  /**
   * Format a citation in IEEE style
   * 
   * @param citation Citation to format
   * @param format Citation format
   */
  private formatIEEE(citation: Citation, format: CitationFormat): string {
    switch (format) {
      case CitationFormat.IN_TEXT:
        return this.formatIEEEInText(citation);
      case CitationFormat.PARENTHETICAL:
        return this.formatIEEEParenthetical(citation);
      case CitationFormat.FOOTNOTE:
        return this.formatIEEEFootnote(citation);
      case CitationFormat.FULL:
        return this.formatIEEEFull(citation);
      default:
        throw new Error(`Unsupported citation format: ${format}`);
    }
  }
  
  /**
   * Format a citation in Vancouver style
   * 
   * @param citation Citation to format
   * @param format Citation format
   */
  private formatVancouver(citation: Citation, format: CitationFormat): string {
    switch (format) {
      case CitationFormat.IN_TEXT:
        return this.formatVancouverInText(citation);
      case CitationFormat.PARENTHETICAL:
        return this.formatVancouverParenthetical(citation);
      case CitationFormat.FOOTNOTE:
        return this.formatVancouverFootnote(citation);
      case CitationFormat.FULL:
        return this.formatVancouverFull(citation);
      default:
        throw new Error(`Unsupported citation format: ${format}`);
    }
  }
  
  // APA Style Formatters
  
  private formatAPAInText(citation: Citation): string {
    if (citation.authors.length === 1) {
      return `${citation.authors[0].lastName} (${citation.year})`;
    } else if (citation.authors.length === 2) {
      return `${citation.authors[0].lastName} and ${citation.authors[1].lastName} (${citation.year})`;
    } else {
      return `${citation.authors[0].lastName} et al. (${citation.year})`;
    }
  }
  
  private formatAPAParenthetical(citation: Citation): string {
    if (citation.authors.length === 1) {
      return `(${citation.authors[0].lastName}, ${citation.year})`;
    } else if (citation.authors.length === 2) {
      return `(${citation.authors[0].lastName} & ${citation.authors[1].lastName}, ${citation.year})`;
    } else {
      return `(${citation.authors[0].lastName} et al., ${citation.year})`;
    }
  }
  
  private formatAPAFootnote(citation: Citation): string {
    return this.formatAPAFull(citation);
  }
  
  private formatAPAFull(citation: Citation): string {
    let result = '';
    
    // Authors
    result += this.formatAuthorsAPA(citation.authors);
    
    // Year
    result += ` (${citation.year}).`;
    
    // Title
    result += ` ${citation.title}.`;
    
    // Source information based on citation type
    switch (citation.type) {
      case 'article':
        if (citation.journal) {
          result += ` ${this.italicize(citation.journal)}`;
          
          if (citation.volume) {
            result += `, ${citation.volume}`;
            
            if (citation.issue) {
              result += `(${citation.issue})`;
            }
          }
          
          if (citation.pages) {
            result += `, ${citation.pages}`;
          }
          
          result += '.';
        }
        break;
        
      case 'book':
        if (citation.publisher) {
          result += ` ${this.italicize(citation.publisher)}.`;
        }
        break;
        
      case 'chapter':
        if (citation.bookTitle) {
          result += ` In `;
          
          if (citation.editors && citation.editors.length > 0) {
            result += `${this.formatEditorsAPA(citation.editors)}, `;
          }
          
          result += `${this.italicize(citation.bookTitle)}`;
          
          if (citation.pages) {
            result += ` (pp. ${citation.pages})`;
          }
          
          result += '.';
          
          if (citation.publisher) {
            result += ` ${citation.publisher}.`;
          }
        }
        break;
        
      case 'conference':
        if (citation.conferenceName) {
          result += ` In ${this.italicize(citation.conferenceName)}`;
          
          if (citation.pages) {
            result += ` (pp. ${citation.pages})`;
          }
          
          result += '.';
          
          if (citation.conferenceLocation) {
            result += ` ${citation.conferenceLocation}.`;
          }
        }
        break;
        
      case 'website':
        if (citation.website) {
          result += ` ${this.italicize(citation.website)}.`;
        }
        
        if (citation.url) {
          result += ` ${citation.url}`;
        }
        
        if (citation.accessDate) {
          result += ` Retrieved ${this.formatDate(citation.accessDate)}`;
        }
        break;
        
      case 'thesis':
        if (citation.thesisType) {
          result += ` [${citation.thesisType}].`;
        }
        
        if (citation.university) {
          result += ` ${citation.university}.`;
        }
        break;
    }
    
    // DOI
    if (citation.doi) {
      result += ` https://doi.org/${citation.doi}`;
    }
    
    return result;
  }
  
  // MLA Style Formatters
  
  private formatMLAInText(citation: Citation): string {
    return citation.authors[0].lastName;
  }
  
  private formatMLAParenthetical(citation: Citation): string {
    return `(${citation.authors[0].lastName} ${citation.pages ? citation.pages : ''})`;
  }
  
  private formatMLAFootnote(citation: Citation): string {
    return this.formatMLAFull(citation);
  }
  
  private formatMLAFull(citation: Citation): string {
    let result = '';
    
    // Authors
    result += this.formatAuthorsMLA(citation.authors);
    
    // Title
    result += ` "${citation.title}."`;
    
    // Source information based on citation type
    switch (citation.type) {
      case 'article':
        if (citation.journal) {
          result += ` ${this.italicize(citation.journal)}`;
          
          if (citation.volume) {
            result += `, vol. ${citation.volume}`;
          }
          
          if (citation.issue) {
            result += `, no. ${citation.issue}`;
          }
          
          result += `, ${citation.year}`;
          
          if (citation.pages) {
            result += `, pp. ${citation.pages}`;
          }
          
          result += '.';
        }
        break;
        
      case 'book':
        result += ` ${this.italicize(citation.title)}.`;
        
        if (citation.publisher) {
          result += ` ${citation.publisher}, ${citation.year}.`;
        }
        break;
        
      case 'chapter':
        if (citation.bookTitle) {
          result += ` ${this.italicize(citation.bookTitle)}`;
          
          if (citation.editors && citation.editors.length > 0) {
            result += `, edited by ${this.formatEditorsMLA(citation.editors)}`;
          }
          
          if (citation.publisher) {
            result += `, ${citation.publisher}`;
          }
          
          result += `, ${citation.year}`;
          
          if (citation.pages) {
            result += `, pp. ${citation.pages}`;
          }
          
          result += '.';
        }
        break;
        
      case 'website':
        if (citation.website) {
          result += ` ${this.italicize(citation.website)}`;
        }
        
        result += `, ${citation.year}`;
        
        if (citation.url) {
          result += `, ${citation.url}`;
        }
        
        if (citation.accessDate) {
          result += `. Accessed ${this.formatDate(citation.accessDate, 'mla')}`;
        }
        
        result += '.';
        break;
    }
    
    return result;
  }
  
  // Chicago Style Formatters
  
  private formatChicagoInText(citation: Citation): string {
    return citation.authors[0].lastName;
  }
  
  private formatChicagoParenthetical(citation: Citation): string {
    return `(${citation.authors[0].lastName} ${citation.year})`;
  }
  
  private formatChicagoFootnote(citation: Citation): string {
    let result = '';
    
    // Authors
    result += this.formatAuthorsChicago(citation.authors, true);
    
    // Title
    result += `, "${citation.title}"`;
    
    // Source information based on citation type
    switch (citation.type) {
      case 'article':
        if (citation.journal) {
          result += `, ${this.italicize(citation.journal)}`;
          
          if (citation.volume) {
            result += ` ${citation.volume}`;
            
            if (citation.issue) {
              result += `, no. ${citation.issue}`;
            }
          }
          
          result += ` (${citation.year})`;
          
          if (citation.pages) {
            result += `: ${citation.pages}`;
          }
        }
        break;
        
      case 'book':
        result += ` (${citation.publisher}, ${citation.year})`;
        break;
    }
    
    result += '.';
    
    return result;
  }
  
  private formatChicagoFull(citation: Citation): string {
    let result = '';
    
    // Authors
    result += this.formatAuthorsChicago(citation.authors, false);
    
    // Title
    if (citation.type === 'book') {
      result += `. ${this.italicize(citation.title)}`;
    } else {
      result += `. "${citation.title}"`;
    }
    
    // Source information based on citation type
    switch (citation.type) {
      case 'article':
        if (citation.journal) {
          result += `. ${this.italicize(citation.journal)}`;
          
          if (citation.volume) {
            result += ` ${citation.volume}`;
            
            if (citation.issue) {
              result += `, no. ${citation.issue}`;
            }
          }
          
          result += ` (${citation.year})`;
          
          if (citation.pages) {
            result += `: ${citation.pages}`;
          }
        }
        break;
        
      case 'book':
        result += `. ${citation.publisher}, ${citation.year}`;
        break;
    }
    
    result += '.';
    
    return result;
  }
  
  // Harvard Style Formatters
  
  private formatHarvardInText(citation: Citation): string {
    if (citation.authors.length === 1) {
      return `${citation.authors[0].lastName} (${citation.year})`;
    } else if (citation.authors.length === 2) {
      return `${citation.authors[0].lastName} and ${citation.authors[1].lastName} (${citation.year})`;
    } else {
      return `${citation.authors[0].lastName} et al. (${citation.year})`;
    }
  }
  
  private formatHarvardParenthetical(citation: Citation): string {
    if (citation.authors.length === 1) {
      return `(${citation.authors[0].lastName}, ${citation.year})`;
    } else if (citation.authors.length === 2) {
      return `(${citation.authors[0].lastName} and ${citation.authors[1].lastName}, ${citation.year})`;
    } else {
      return `(${citation.authors[0].lastName} et al., ${citation.year})`;
    }
  }
  
  private formatHarvardFootnote(citation: Citation): string {
    return this.formatHarvardFull(citation);
  }
  
  private formatHarvardFull(citation: Citation): string {
    let result = '';
    
    // Authors
    result += this.formatAuthorsHarvard(citation.authors);
    
    // Year
    result += ` (${citation.year})`;
    
    // Title
    result += ` '${citation.title}'`;
    
    // Source information based on citation type
    switch (citation.type) {
      case 'article':
        if (citation.journal) {
          result += `, ${this.italicize(citation.journal)}`;
          
          if (citation.volume) {
            result += `, vol. ${citation.volume}`;
            
            if (citation.issue) {
              result += `, no. ${citation.issue}`;
            }
          }
          
          if (citation.pages) {
            result += `, pp. ${citation.pages}`;
          }
        }
        break;
        
      case 'book':
        if (citation.publisher) {
          result += `, ${citation.publisher}`;
        }
        break;
    }
    
    result += '.';
    
    return result;
  }
  
  // IEEE Style Formatters
  
  private formatIEEEInText(citation: Citation): string {
    return `[${citation.id}]`;
  }
  
  private formatIEEEParenthetical(citation: Citation): string {
    return `[${citation.id}]`;
  }
  
  private formatIEEEFootnote(citation: Citation): string {
    return this.formatIEEEFull(citation);
  }
  
  private formatIEEEFull(citation: Citation): string {
    let result = '';
    
    // Authors
    result += this.formatAuthorsIEEE(citation.authors);
    
    // Title
    result += `, "${citation.title}"`;
    
    // Source information based on citation type
    switch (citation.type) {
      case 'article':
        if (citation.journal) {
          result += `, ${this.italicize(citation.journal)}`;
          
          if (citation.volume) {
            result += `, vol. ${citation.volume}`;
            
            if (citation.issue) {
              result += `, no. ${citation.issue}`;
            }
          }
          
          if (citation.pages) {
            result += `, pp. ${citation.pages}`;
          }
          
          result += `, ${citation.year}`;
        }
        break;
        
      case 'book':
        if (citation.publisher) {
          result += `, ${citation.publisher}, ${citation.year}`;
        }
        break;
    }
    
    result += '.';
    
    return result;
  }
  
  // Vancouver Style Formatters
  
  private formatVancouverInText(citation: Citation): string {
    return `(${citation.id})`;
  }
  
  private formatVancouverParenthetical(citation: Citation): string {
    return `(${citation.id})`;
  }
  
  private formatVancouverFootnote(citation: Citation): string {
    return this.formatVancouverFull(citation);
  }
  
  private formatVancouverFull(citation: Citation): string {
    let result = '';
    
    // Authors
    result += this.formatAuthorsVancouver(citation.authors);
    
    // Title
    result += ` ${citation.title}.`;
    
    // Source information based on citation type
    switch (citation.type) {
      case 'article':
        if (citation.journal) {
          result += ` ${this.italicize(citation.journal)}`;
          
          result += ` ${citation.year}`;
          
          if (citation.volume) {
            result += `;${citation.volume}`;
            
            if (citation.issue) {
              result += `(${citation.issue})`;
            }
          }
          
          if (citation.pages) {
            result += `:${citation.pages}`;
          }
          
          result += '.';
        }
        break;
        
      case 'book':
        if (citation.publisher) {
          result += ` ${citation.publisher}; ${citation.year}.`;
        }
        break;
    }
    
    return result;
  }
  
  // Helper Methods
  
  private formatAuthorsAPA(authors: Person[]): string {
    if (authors.length === 0) {
      return '';
    }
    
    if (authors.length === 1) {
      return `${authors[0].lastName}, ${authors[0].firstName.charAt(0)}.`;
    }
    
    if (authors.length < 8) {
      const lastAuthor = authors[authors.length - 1];
      const otherAuthors = authors.slice(0, -1).map(author => 
        `${author.lastName}, ${author.firstName.charAt(0)}.`
      ).join(', ');
      
      return `${otherAuthors}, & ${lastAuthor.lastName}, ${lastAuthor.firstName.charAt(0)}.`;
    }
    
    // If there are 8 or more authors, list the first 6, then ellipsis, then the last author
    const firstSixAuthors = authors.slice(0, 6).map(author => 
      `${author.lastName}, ${author.firstName.charAt(0)}.`
    ).join(', ');
    
    const lastAuthor = authors[authors.length - 1];
    
    return `${firstSixAuthors}, ... ${lastAuthor.lastName}, ${lastAuthor.firstName.charAt(0)}.`;
  }
  
  private formatEditorsAPA(editors: Person[]): string {
    if (editors.length === 0) {
      return '';
    }
    
    if (editors.length === 1) {
      return `${editors[0].lastName}, ${editors[0].firstName.charAt(0)}. (Ed.)`;
    }
    
    const formattedEditors = editors.map(editor => 
      `${editor.lastName}, ${editor.firstName.charAt(0)}.`
    ).join(', ');
    
    return `${formattedEditors} (Eds.)`;
  }
  
  private formatAuthorsMLA(authors: Person[]): string {
    if (authors.length === 0) {
      return '';
    }
    
    if (authors.length === 1) {
      return `${authors[0].lastName}, ${authors[0].firstName}.`;
    }
    
    if (authors.length === 2) {
      return `${authors[0].lastName}, ${authors[0].firstName}, and ${authors[1].firstName} ${authors[1].lastName}.`;
    }
    
    if (authors.length === 3) {
      return `${authors[0].lastName}, ${authors[0].firstName}, ${authors[1].firstName} ${authors[1].lastName}, and ${authors[2].firstName} ${authors[2].lastName}.`;
    }
    
    return `${authors[0].lastName}, ${authors[0].firstName}, et al.`;
  }
  
  private formatEditorsMLA(editors: Person[]): string {
    if (editors.length === 0) {
      return '';
    }
    
    if (editors.length === 1) {
      return `${editors[0].firstName} ${editors[0].lastName}`;
    }
    
    if (editors.length === 2) {
      return `${editors[0].firstName} ${editors[0].lastName} and ${editors[1].firstName} ${editors[1].lastName}`;
    }
    
    return `${editors[0].firstName} ${editors[0].lastName}, et al.`;
  }
  
  private formatAuthorsChicago(authors: Person[], firstNameFirst: boolean): string {
    if (authors.length === 0) {
      return '';
    }
    
    if (authors.length === 1) {
      if (firstNameFirst) {
        return `${authors[0].firstName} ${authors[0].lastName}`;
      } else {
        return `${authors[0].lastName}, ${authors[0].firstName}`;
      }
    }
    
    if (authors.length < 4) {
      if (firstNameFirst) {
        const firstAuthor = `${authors[0].firstName} ${authors[0].lastName}`;
        const otherAuthors = authors.slice(1).map(author => 
          `${author.firstName} ${author.lastName}`
        ).join(', ');
        
        return `${firstAuthor}, ${otherAuthors}`;
      } else {
        const firstAuthor = `${authors[0].lastName}, ${authors[0].firstName}`;
        const otherAuthors = authors.slice(1).map(author => 
          `${author.firstName} ${author.lastName}`
        ).join(', ');
        
        return `${firstAuthor}, ${otherAuthors}`;
      }
    }
    
    if (firstNameFirst) {
      return `${authors[0].firstName} ${authors[0].lastName} et al.`;
    } else {
      return `${authors[0].lastName}, ${authors[0].firstName}, et al.`;
    }
  }
  
  private formatAuthorsHarvard(authors: Person[]): string {
    if (authors.length === 0) {
      return '';
    }
    
    if (authors.length === 1) {
      return `${authors[0].lastName}, ${authors[0].firstName.charAt(0)}.`;
    }
    
    if (authors.length === 2) {
      return `${authors[0].lastName}, ${authors[0].firstName.charAt(0)}. and ${authors[1].lastName}, ${authors[1].firstName.charAt(0)}.`;
    }
    
    if (authors.length === 3) {
      return `${authors[0].lastName}, ${authors[0].firstName.charAt(0)}., ${authors[1].lastName}, ${authors[1].firstName.charAt(0)}. and ${authors[2].lastName}, ${authors[2].firstName.charAt(0)}.`;
    }
    
    return `${authors[0].lastName}, ${authors[0].firstName.charAt(0)}. et al.`;
  }
  
  private formatAuthorsIEEE(authors: Person[]): string {
    if (authors.length === 0) {
      return '';
    }
    
    if (authors.length === 1) {
      return `${authors[0].firstName.charAt(0)}. ${authors[0].lastName}`;
    }
    
    if (authors.length < 7) {
      return authors.map(author => 
        `${author.firstName.charAt(0)}. ${author.lastName}`
      ).join(', ');
    }
    
    const firstSixAuthors = authors.slice(0, 6).map(author => 
      `${author.firstName.charAt(0)}. ${author.lastName}`
    ).join(', ');
    
    return `${firstSixAuthors}, et al.`;
  }
  
  private formatAuthorsVancouver(authors: Person[]): string {
    if (authors.length === 0) {
      return '';
    }
    
    if (authors.length === 1) {
      return `${authors[0].lastName} ${authors[0].firstName.charAt(0)}`;
    }
    
    if (authors.length < 7) {
      return authors.map(author => 
        `${author.lastName} ${author.firstName.charAt(0)}`
      ).join(', ');
    }
    
    const firstSixAuthors = authors.slice(0, 6).map(author => 
      `${author.lastName} ${author.firstName.charAt(0)}`
    ).join(', ');
    
    return `${firstSixAuthors}, et al.`;
  }
  
  private formatDate(date: Date, style: string = 'apa'): string {
    const month = date.toLocaleString('en-US', { month: 'long' });
    const day = date.getDate();
    const year = date.getFullYear();
    
    if (style === 'mla') {
      return `${day} ${month} ${year}`;
    }
    
    return `${month} ${day}, ${year}`;
  }
  
  private italicize(text: string): string {
    return `_${text}_`;
  }
}