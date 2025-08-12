/**
 * Defines the structure for a research paper template.
 */
export interface ResearchTemplate {
    id: string;
    name: string;
    description: string;
    sections: TemplateSection[];
    variables: { [key: string]: string }; // Global variables for the template
}

/**
 * Represents a section within a research template.
 */
export interface TemplateSection {
    id: string;
    title: string;
    content: string; // Can contain placeholders
    placeholders: Placeholder[];
    subsections?: TemplateSection[]; // Nested sections
}

/**
 * Represents a dynamic content placeholder within a template section.
 */
export interface Placeholder {
    key: string; // Unique key for the placeholder (e.g., "abstract", "introduction.body")
    type: 'text' | 'list' | 'citation' | 'image' | 'table' | 'dynamic'; // Type of content expected
    description: string; // A brief description of what this placeholder is for
    defaultValue?: string; // Optional default content
}