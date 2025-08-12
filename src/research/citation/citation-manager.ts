import { Citation, Person } from '../types';
import { CitationFormatter } from './citation-formatter';
import Cite from 'citation-js'; // Import citation-js

type NewCitationData = Omit<Citation, 'id'>;

export class CitationManager {
  private citations: Citation[] = [];
  private formatter: CitationFormatter;

  constructor() {
    this.formatter = new CitationFormatter();
  }

  addCitation(citationData: NewCitationData): Citation {
    const newCitation: Citation = { ...citationData, id: this.generateId() };
    this.citations.push(newCitation);
    return newCitation;
  }

  getCitation(id: string): Citation | undefined {
    return this.citations.find(c => c.id === id);
  }

  getAllCitations(): Citation[] {
    return [...this.citations];
  }

  updateCitation(id: string, updates: Partial<Citation>): Citation | undefined {
    const index = this.citations.findIndex(c => c.id === id);
    if (index > -1) {
      this.citations[index] = { ...this.citations[index], ...updates };
      return this.citations[index];
    }
    return undefined;
  }

  deleteCitation(id: string): boolean {
    const initialLength = this.citations.length;
    this.citations = this.citations.filter(c => c.id !== id);
    return this.citations.length < initialLength;
  }

  exportToBibTeX(citations: Citation[]): string {
    // Convert internal Citation format to CSL-JSON for citation-js
    const cslJsonItems = citations.map(c => this.formatter['convertCitationToCslJson'](c));
    const cite = new Cite(cslJsonItems);
    return cite.format('bibtex');
  }

  exportToPlainText(citations: Citation[]): string {
    return citations.map(c => {
      const authors = c.authors.map((p: Person) => `${p.firstName} ${p.lastName}`).join(', ');
      const year = c.publishedDate ? new Date(c.publishedDate).getFullYear() : c.year;
      let text = `${authors}. (${year}). ${c.title}.`;
      if (c.journal) {
        text += ` ${c.journal}.`;
      } else if (c.publisher) {
        text += ` ${c.publisher}.`;
      }
      if (c.url) {
        text += ` Retrieved from ${c.url}`;
      }
      return text;
    }).join('\n\n');
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}