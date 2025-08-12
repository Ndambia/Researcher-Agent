import * as fs from 'fs';
import * as path from 'path';
import { ResearchTemplate } from './template-types';

const TEMPLATES_DIR = path.join(__dirname, '..', '..', '..', 'templates'); // Adjust path as needed

/**
 * Ensures the templates directory exists.
 */
function ensureTemplatesDirectory() {
    if (!fs.existsSync(TEMPLATES_DIR)) {
        fs.mkdirSync(TEMPLATES_DIR, { recursive: true });
    }
}

/**
 * Saves a research template to a file.
 * @param template The template to save.
 */
export function saveTemplate(template: ResearchTemplate): void {
    ensureTemplatesDirectory();
    const filePath = path.join(TEMPLATES_DIR, `${template.id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(template, null, 2), 'utf-8');
    console.log(`Template '${template.name}' saved to ${filePath}`);
}

/**
 * Loads a research template from a file.
 * @param templateId The ID of the template to load.
 * @returns The loaded ResearchTemplate or null if not found.
 */
export function loadTemplate(templateId: string): ResearchTemplate | null {
    const filePath = path.join(TEMPLATES_DIR, `${templateId}.json`);
    if (fs.existsSync(filePath)) {
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(fileContent) as ResearchTemplate;
    }
    return null;
}

/**
 * Deletes a research template file.
 * @param templateId The ID of the template to delete.
 * @returns True if deleted, false if not found.
 */
export function deleteTemplate(templateId: string): boolean {
    const filePath = path.join(TEMPLATES_DIR, `${templateId}.json`);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`Template '${templateId}' deleted.`);
        return true;
    }
    return false;
}

/**
 * Lists all available research templates.
 * @returns An array of ResearchTemplate metadata (id, name, description).
 */
export function listTemplates(): Array<Pick<ResearchTemplate, 'id' | 'name' | 'description'>> {
    ensureTemplatesDirectory();
    const templates: Array<Pick<ResearchTemplate, 'id' | 'name' | 'description'>> = [];
    const files = fs.readdirSync(TEMPLATES_DIR);
    for (const file of files) {
        if (file.endsWith('.json')) {
            const templateId = path.basename(file, '.json');
            const template = loadTemplate(templateId);
            if (template) {
                templates.push({
                    id: template.id,
                    name: template.name,
                    description: template.description,
                });
            }
        }
    }
    return templates;
}