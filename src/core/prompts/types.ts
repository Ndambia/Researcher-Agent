/**
 * Prompt Section Interface
 * 
 * This interface defines a section of a prompt.
 */
export interface PromptSection {
  /**
   * The name of the prompt section
   */
  name: string;
  
  /**
   * The content of the prompt section
   */
  content: string;
}

/**
 * Prompt Interface
 * 
 * This interface defines a complete prompt.
 */
export interface Prompt {
  /**
   * The sections of the prompt
   */
  sections: PromptSection[];
  
  /**
   * Get the complete prompt text
   */
  getText(): string;
}

/**
 * Prompt Builder Interface
 * 
 * This interface defines a builder for prompts.
 */
export interface PromptBuilder {
  /**
   * Add a section to the prompt
   * 
   * @param section The section to add
   */
  addSection(section: PromptSection): PromptBuilder;
  
  /**
   * Build the prompt
   */
  build(): Prompt;
}