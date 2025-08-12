import * as vscode from 'vscode';
import { ResearchFramework } from '../../research';
import { CitationStyle, CitationFormat, ExportFormat, TemplateType } from '../../research/types';

/**
 * Research Tools Class
 * 
 * This class provides a wrapper for the research tools and integrates with the Research Framework.
 */
export class ResearchTools {
  private researchFramework: ResearchFramework;

  /**
   * Constructor
   * 
   * @param researchFramework Research Framework instance
   */
  constructor(researchFramework: ResearchFramework) {
    this.researchFramework = researchFramework;
    console.log('ResearchTools initialized');
  }

  /**
   * Search for research papers and articles
   * 
   * @param query Search query
   * @param filters Optional filters
   */
  public async search(query: string, filters?: any): Promise<any[]> {
    console.log(`Searching for: ${query}`);
    
    try {
      // Get the retrieval module
      const retrievalModule = this.researchFramework.getRetrievalModule();
      
      // Process query
      // Retrieve documents (limit to 10 results)
      const results = await retrievalModule.retrieve(query, 10);
      
      // Transform DocumentChunk[] to the expected format
      return results.map(chunk => ({
        id: chunk.id,
        title: chunk.metadata?.title || 'Untitled',
        authors: chunk.metadata?.authors || ['Unknown'],
        year: chunk.metadata?.year || new Date().getFullYear(),
        content: chunk.text,
        source: 'local-document'
      }));
    } catch (error) {
      console.error(`Error searching: ${error}`);
      vscode.window.showErrorMessage(`Error searching: ${error.message}`);
      return [];
    }
  }

  /**
   * Add a citation to the citation manager
   * 
   * @param citation Citation object or text
   */
  public async addCitation(citation: any): Promise<string> {
    try {
      // Get the citation module
      const citationModule = this.researchFramework.getCitationModule();
      
      // Add citation
      return await citationModule.addCitation(citation);
    } catch (error) {
      console.error(`Error adding citation: ${error}`);
      vscode.window.showErrorMessage(`Error adding citation: ${error.message}`);
      throw error;
    }
  }

  /**
   * Format a citation in a specific style
   * 
   * @param citationId Citation ID
   * @param style Citation style
   * @param format Citation format
   */
  public formatCitation(citationId: string, style: CitationStyle, format: CitationFormat): string {
    try {
      // Get the citation module
      const citationModule = this.researchFramework.getCitationModule();
      
      // Format citation
      return citationModule.formatCitation(citationId, style, format);
    } catch (error) {
      console.error(`Error formatting citation: ${error}`);
      vscode.window.showErrorMessage(`Error formatting citation: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate a bibliography from citations
   * 
   * @param citationIds Citation IDs
   * @param style Citation style
   */
  public generateBibliography(citationIds: string[], style: CitationStyle): string {
    try {
      // Get the citation module
      const citationModule = this.researchFramework.getCitationModule();
      
      // Generate bibliography
      return citationModule.generateBibliography(citationIds, style);
    } catch (error) {
      console.error(`Error generating bibliography: ${error}`);
      vscode.window.showErrorMessage(`Error generating bibliography: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create a template instance
   * 
   * @param templateType Template type
   * @param title Template title
   */
  public async createTemplate(templateType: TemplateType, title: string): Promise<any> {
    try {
      // Get the templates module
      const templatesModule = this.researchFramework.getTemplatesModule();
      
      // Get templates by type
      const templates = templatesModule.getTemplatesByType(templateType);
      
      if (templates.length === 0) {
        throw new Error(`No templates found for type: ${templateType}`);
      }
      
      // Use the first template
      const template = templates[0];
      
      // Create template instance
      return await templatesModule.openTemplateInstance(template.id, title);
    } catch (error) {
      console.error(`Error creating template: ${error}`);
      vscode.window.showErrorMessage(`Error creating template: ${error.message}`);
      throw error;
    }
  }

  /**
   * Export citations in a specific format
   * 
   * @param citationIds Citation IDs
   * @param format Export format
   */
  public exportCitations(citationIds: string[], format: ExportFormat): string {
    try {
      // Get the citation module
      const citationModule = this.researchFramework.getCitationModule();
      
      // Export citations
      return citationModule.exportCitations(citationIds, format);
    } catch (error) {
      console.error(`Error exporting citations: ${error}`);
      vscode.window.showErrorMessage(`Error exporting citations: ${error.message}`);
      throw error;
    }
  }

  /**
   * Enable local-only mode for privacy
   */
  public async enableLocalMode(): Promise<void> {
    try {
      // Get the privacy module
      const privacyModule = this.researchFramework.getPrivacyModule();
      
      // Get the local mode manager
      const localModeManager = privacyModule.getLocalModeManager();
      
      // Enable local mode
      localModeManager.enableLocalMode();
      
      // Update privacy settings
      await privacyModule.updateSettings({
        localModeEnabled: true
      });
    } catch (error) {
      console.error(`Error enabling local mode: ${error}`);
      vscode.window.showErrorMessage(`Error enabling local mode: ${error.message}`);
      throw error;
    }
  }
}