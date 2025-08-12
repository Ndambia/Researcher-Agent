import { ResearchTemplate, TemplateSection, Placeholder } from './template-types';

/**
 * Represents the input data for applying a template.
 */
export interface TemplateApplicationData {
    [key: string]: string | string[] | { [key: string]: any }; // Dynamic content for placeholders and variables
}

/**
 * Applies a research template to generate structured content.
 * This function acts as a bridge to the Automated Paper Generation Engine.
 * @param template The research template to apply.
 * @param data Dynamic data to populate the template placeholders.
 * @returns A structured representation of the generated paper content.
 */
export function applyTemplate(template: ResearchTemplate, data: TemplateApplicationData): any {
    console.log(`Applying template: ${template.name}`);

    const generatedContent: any = {
        title: template.name,
        sections: []
    };

    // Apply global variables
    const resolvedVariables = { ...template.variables, ...data };

    template.sections.forEach(section => {
        generatedContent.sections.push(processSection(section, resolvedVariables));
    });

    // Placeholder for integration with Automated Paper Generation Engine
    // In a real scenario, this would involve calling the engine with the structured content
    // and potentially further processing based on the engine's capabilities.
    console.log("--- Placeholder for Automated Paper Generation Engine Integration ---");
    console.log("Generated structured content (before full engine processing):", JSON.stringify(generatedContent, null, 2));
    console.log("--------------------------------------------------------------------");

    return generatedContent;
}

/**
 * Recursively processes a template section, replacing placeholders with provided data.
 * @param section The template section to process.
 * @param data The dynamic data for placeholders and variables.
 * @returns The processed section content.
 */
function processSection(section: TemplateSection, data: TemplateApplicationData): any {
    let processedContent = section.content;

    // Replace variables in content
    for (const varKey in data) {
        if (typeof data[varKey] === 'string') {
            const regex = new RegExp(`{{\\s*${varKey}\\s*}}`, 'g');
            processedContent = processedContent.replace(regex, data[varKey] as string);
        }
    }

    // Process placeholders
    section.placeholders.forEach(placeholder => {
        const placeholderValue = data[placeholder.key];
        if (placeholderValue !== undefined) {
            // Simple text replacement for now. More complex types (list, citation) would need specific handling.
            const placeholderRegex = new RegExp(`\\[\\[\\s*${placeholder.key}\\s*\\]\\]`, 'g');
            if (typeof placeholderValue === 'string') {
                processedContent = processedContent.replace(placeholderRegex, placeholderValue);
            } else if (Array.isArray(placeholderValue)) {
                // For list types, join array elements
                processedContent = processedContent.replace(placeholderRegex, placeholderValue.join('\n'));
            } else if (typeof placeholderValue === 'object' && placeholder.type === 'dynamic') {
                // For dynamic objects, stringify or handle specifically
                processedContent = processedContent.replace(placeholderRegex, JSON.stringify(placeholderValue, null, 2));
            }
        } else if (placeholder.defaultValue !== undefined) {
            const placeholderRegex = new RegExp(`\\[\\[\\s*${placeholder.key}\\s*\\]\\]`, 'g');
            processedContent = processedContent.replace(placeholderRegex, placeholder.defaultValue);
        }
    });

    const processedSection: any = {
        id: section.id,
        title: section.title,
        content: processedContent,
    };

    if (section.subsections && section.subsections.length > 0) {
        processedSection.subsections = section.subsections.map(sub => processSection(sub, data));
    }

    return processedSection;
}