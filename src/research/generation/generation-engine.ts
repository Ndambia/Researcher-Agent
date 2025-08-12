import { ResearchFramework } from '../framework';
import { GenerationEngineOptions, GenerationResult } from './types';
import { Template, Citation, BibliographyFormat, CitationStyle } from '../types';

/**
 * Generation Engine
 * 
 * This class orchestrates the generation of a research paper based on a template,
 * topic, and specific requirements. It uses the other modules of the research framework
 * to perform tasks like retrieval, web search, and citation management.
 */
export class GenerationEngine {
  private researchFramework: ResearchFramework;

  /**
   * Constructor
   * 
   * @param researchFramework The main research framework instance
   */
  constructor(researchFramework: ResearchFramework) {
    this.researchFramework = researchFramework;
  }

  /**
   * Generate a research paper
   * 
   * @param options The generation options
   */
  public async generate(options: GenerationEngineOptions): Promise<GenerationResult> {
    const { template, topic, requirements } = options;

    // 1. Generate an outline
    const outline = await this.generateOutline(topic, template, requirements);

    // 2. Generate content for each section
    const sections = await Promise.all(
      outline.map(section => this.generateSectionContent(section, topic, requirements))
    );

    // 3. Generate abstract
    const abstract = await this.generateAbstract(sections, topic, requirements);

    // 4. Collect and format citations
    const citations = this.collectCitations(sections);
    const bibliography = await this.formatBibliography(citations, requirements.citationStyle);

    return {
      title: topic,
      abstract,
      sections,
      citations,
      bibliography
    };
  }

  /**
   * Generate an outline for the research paper
   * 
   * @param topic The research topic
   * @param template The template to use
   * @param requirements The generation requirements
   */
  private async generateOutline(
    topic: string,
    template: Template,
    requirements: GenerationEngineOptions['requirements']
  ): Promise<any[]> {
    const modelsModule = this.researchFramework.getModelsModule();
    const prompt = `Generate a detailed outline for a research paper on "${topic}" using the following template and requirements:\n\nTemplate: ${JSON.stringify(template.sections)}\n\nRequirements: ${JSON.stringify(requirements)}`;
    
    const response = await modelsModule.generateText(prompt, 'kilo-research-v1');
    return JSON.parse(response.text);
  }

  /**
   * Generate content for a single section
   * 
   * @param section The section to generate content for
   * @param topic The research topic
   * @param requirements The generation requirements
   */
  private async generateSectionContent(
    section: any,
    topic: string,
    requirements: GenerationEngineOptions['requirements']
  ): Promise<{ title: string; content: string; citations: Citation[] }> {
    const modelsModule = this.researchFramework.getModelsModule();
    const retrievalModule = this.researchFramework.getRetrievalModule();
    const webSearchModule = this.researchFramework.getWebSearchModule();

    // Perform retrieval and web search
    const retrievalResults = await retrievalModule.retrieve(section.prompt, { k: 5, useHybridSearch: true });
    const webSearchResults = await webSearchModule.search(section.prompt);

    const context = `
      Topic: ${topic}
      Section: ${section.title}
      Prompt: ${section.prompt}
      Retrieval Results: ${JSON.stringify(retrievalResults, null, 2)}
      Web Search Results: ${JSON.stringify(webSearchResults, null, 2)}
    `;

    const prompt = `Generate the content for the section "${section.title}" of a research paper on "${topic}".\n\nContext:\n${context}\n\nRequirements: ${JSON.stringify(requirements)}`;
    
    const response = await modelsModule.generateText(prompt, 'kilo-writer-v1');
    const content = response.text;

    // TODO: Extract citations from the generated content
    const citations: Citation[] = [];

    return {
      title: section.title,
      content,
      citations
    };
  }

  /**
   * Generate an abstract for the research paper
   * 
   * @param sections The generated sections
   * @param topic The research topic
   * @param requirements The generation requirements
   */
  private async generateAbstract(
    sections: { title: string; content: string }[],
    topic: string,
    requirements: GenerationEngineOptions['requirements']
  ): Promise<string> {
    const modelsModule = this.researchFramework.getModelsModule();
    const content = sections.map(s => `## ${s.title}\n${s.content}`).join('\n\n');
    const prompt = `Generate an abstract for a research paper on "${topic}" based on the following content:\n\n${content}\n\nRequirements: ${JSON.stringify(requirements)}`;
    
    const response = await modelsModule.generateText(prompt, 'kilo-analyst-v1');
    return response.text;
  }

  /**
   * Collect citations from all sections
   * 
   * @param sections The generated sections
   */
  private collectCitations(sections: { citations: Citation[] }[]): Citation[] {
    return sections.flatMap(s => s.citations);
  }

  /**
   * Format the bibliography
   * 
   * @param citations The citations to format
   * @param style The citation style to use
   */
  private async formatBibliography(citations: Citation[], style: string): Promise<string> {
    const citationModule = this.researchFramework.getCitationModule();
    return citationModule.exportBibliography(citations, { format: BibliographyFormat.PLAIN_TEXT, style: style as CitationStyle });
  }
}