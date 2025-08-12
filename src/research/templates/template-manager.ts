import { v4 as uuidv4 } from 'uuid';
import {
  Template,
  TemplateType,
  TemplateSection
} from '../types';

/**
 * Template Manager
 * 
 * This class is responsible for managing templates, including creating,
 * updating, and validating templates.
 */
export class TemplateManager {
  /**
   * Create a new template
   * 
   * @param name Template name
   * @param type Template type
   * @param description Template description
   * @param author Template author
   */
  public createTemplate(
    name: string,
    type: TemplateType,
    description: string,
    author: string
  ): Template {
    // Create template ID
    const id = uuidv4();
    
    // Create template
    const template: Template = {
      id,
      name,
      type,
      description,
      sections: [],
      metadata: {
        author,
        version: '1.0.0',
        createdDate: new Date(),
        lastModified: new Date(),
        tags: []
      }
    };
    
    return template;
  }
  
  /**
   * Add a section to a template
   * 
   * @param template Template to add section to
   * @param title Section title
   * @param description Section description
   * @param required Whether the section is required
   * @param placeholder Section placeholder
   * @param parentSectionId Parent section ID (optional)
   */
  public addSection(
    template: Template,
    title: string,
    description: string,
    required: boolean,
    placeholder: string,
    parentSectionId?: string
  ): Template {
    // Create section ID
    const id = uuidv4();
    
    // Create section
    const section: TemplateSection = {
      id,
      title,
      description,
      required,
      placeholder
    };
    
    // If parent section ID is provided, add as subsection
    if (parentSectionId) {
      const parentSection = this.findSection(template.sections, parentSectionId);
      
      if (parentSection) {
        if (!parentSection.subsections) {
          parentSection.subsections = [];
        }
        
        parentSection.subsections.push(section);
      } else {
        // If parent section not found, add as top-level section
        template.sections.push(section);
      }
    } else {
      // Add as top-level section
      template.sections.push(section);
    }
    
    // Update last modified date
    template.metadata.lastModified = new Date();
    
    return template;
  }
  
  /**
   * Update a section in a template
   * 
   * @param template Template to update section in
   * @param sectionId Section ID
   * @param updates Section updates
   */
  public updateSection(
    template: Template,
    sectionId: string,
    updates: Partial<Omit<TemplateSection, 'id'>>
  ): Template {
    // Find section
    const section = this.findSection(template.sections, sectionId);
    
    if (section) {
      // Update section
      Object.assign(section, updates);
      
      // Update last modified date
      template.metadata.lastModified = new Date();
    }
    
    return template;
  }
  
  /**
   * Remove a section from a template
   * 
   * @param template Template to remove section from
   * @param sectionId Section ID
   */
  public removeSection(
    template: Template,
    sectionId: string
  ): Template {
    // Remove section from top-level sections
    template.sections = template.sections.filter(section => section.id !== sectionId);
    
    // Remove section from subsections
    for (const section of template.sections) {
      if (section.subsections) {
        section.subsections = section.subsections.filter(subsection => subsection.id !== sectionId);
      }
    }
    
    // Update last modified date
    template.metadata.lastModified = new Date();
    
    return template;
  }
  
  /**
   * Add a tag to a template
   * 
   * @param template Template to add tag to
   * @param tag Tag to add
   */
  public addTag(
    template: Template,
    tag: string
  ): Template {
    // Add tag if it doesn't already exist
    if (!template.metadata.tags.includes(tag)) {
      template.metadata.tags.push(tag);
      
      // Update last modified date
      template.metadata.lastModified = new Date();
    }
    
    return template;
  }
  
  /**
   * Remove a tag from a template
   * 
   * @param template Template to remove tag from
   * @param tag Tag to remove
   */
  public removeTag(
    template: Template,
    tag: string
  ): Template {
    // Remove tag
    template.metadata.tags = template.metadata.tags.filter(t => t !== tag);
    
    // Update last modified date
    template.metadata.lastModified = new Date();
    
    return template;
  }
  
  /**
   * Update template version
   * 
   * @param template Template to update version for
   * @param version New version
   */
  public updateVersion(
    template: Template,
    version: string
  ): Template {
    // Update version
    template.metadata.version = version;
    
    // Update last modified date
    template.metadata.lastModified = new Date();
    
    return template;
  }
  
  /**
   * Validate a template
   * 
   * @param template Template to validate
   */
  public validateTemplate(template: Template): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Check required fields
    if (!template.id) {
      errors.push('Template ID is required');
    }
    
    if (!template.name) {
      errors.push('Template name is required');
    }
    
    if (!template.type) {
      errors.push('Template type is required');
    }
    
    if (!template.description) {
      errors.push('Template description is required');
    }
    
    if (!template.sections || template.sections.length === 0) {
      errors.push('Template must have at least one section');
    }
    
    if (!template.metadata) {
      errors.push('Template metadata is required');
    } else {
      if (!template.metadata.author) {
        errors.push('Template author is required');
      }
      
      if (!template.metadata.version) {
        errors.push('Template version is required');
      }
      
      if (!template.metadata.createdDate) {
        errors.push('Template created date is required');
      }
      
      if (!template.metadata.lastModified) {
        errors.push('Template last modified date is required');
      }
      
      if (!template.metadata.tags) {
        errors.push('Template tags are required');
      }
    }
    
    // Validate sections
    if (template.sections) {
      for (const section of template.sections) {
        const sectionErrors = this.validateSection(section);
        errors.push(...sectionErrors);
      }
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
  
  /**
   * Validate a section
   * 
   * @param section Section to validate
   */
  private validateSection(section: TemplateSection): string[] {
    const errors: string[] = [];
    
    // Check required fields
    if (!section.id) {
      errors.push(`Section ID is required`);
    }
    
    if (!section.title) {
      errors.push(`Section title is required`);
    }
    
    if (!section.description) {
      errors.push(`Section description is required`);
    }
    
    if (section.required === undefined) {
      errors.push(`Section required flag is required`);
    }
    
    if (!section.placeholder) {
      errors.push(`Section placeholder is required`);
    }
    
    // Validate subsections
    if (section.subsections) {
      for (const subsection of section.subsections) {
        const subsectionErrors = this.validateSection(subsection);
        errors.push(...subsectionErrors);
      }
    }
    
    return errors;
  }
  
  /**
   * Find a section in a template
   * 
   * @param sections Sections to search in
   * @param sectionId Section ID to find
   */
  private findSection(sections: TemplateSection[], sectionId: string): TemplateSection | undefined {
    // Check top-level sections
    for (const section of sections) {
      if (section.id === sectionId) {
        return section;
      }
      
      // Check subsections
      if (section.subsections) {
        const subsection = this.findSection(section.subsections, sectionId);
        if (subsection) {
          return subsection;
        }
      }
    }
    
    return undefined;
  }
}