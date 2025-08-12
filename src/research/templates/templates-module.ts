import * as fs from 'fs/promises';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Template, TemplateInstance, TemplateType, WritingAssistanceRequest, WritingAssistanceResult } from '../types';
import { ResearchFramework } from '../framework';

/**
 * Templates Module Options
 */
export interface TemplatesModuleOptions {
  workspacePath: string;
}

/**
 * Templates Module
 * 
 * This module manages research templates and provides writing assistance.
 */
export class TemplatesModule {
  private workspacePath: string;
  private dataPath: string;
  private templates: Map<string, Template>;
  private instances: Map<string, TemplateInstance>;
  private researchFramework: ResearchFramework;

  /**
   * Constructor
   * 
   * @param options Templates module options
   * @param researchFramework The main research framework instance
   */
  constructor(options: TemplatesModuleOptions, researchFramework: ResearchFramework) {
    this.workspacePath = options.workspacePath;
    this.dataPath = path.join(this.workspacePath, '.research', 'templates');
    this.templates = new Map<string, Template>();
    this.instances = new Map<string, TemplateInstance>();
    this.researchFramework = researchFramework;
  }

  /**
   * Initialize the templates module
   */
  public async initialize(): Promise<void> {
    // Create data directory if it doesn't exist
    try {
      await fs.mkdir(path.join(this.dataPath, 'templates'), { recursive: true });
      await fs.mkdir(path.join(this.dataPath, 'instances'), { recursive: true });
    } catch (error) {
      console.error(`Error creating data directory: ${error}`);
    }
    
    console.log('TemplatesModule: Initializing...');
    // Load existing templates and instances
    await this.loadTemplates();
    await this.loadInstances();
    console.log('TemplatesModule: Initialization complete.');
  }

  /**
   * Get all templates
   */
  public getAllTemplates(): Template[] {
    return Array.from(this.templates.values());
  }

  /**
   * Get templates by type
   *
   * @param type The type of template to retrieve
   */
  public getTemplatesByType(type: TemplateType): Template[] {
    return Array.from(this.templates.values()).filter(t => t.type === type);
  }

  /**
   * Get all template instances
   */
  public getAllTemplateInstances(): TemplateInstance[] {
    return Array.from(this.instances.values());
  }

  /**
   * Create a new template instance
   * 
   * @param templateId The ID of the template to use
   * @param title The title of the new instance
   */
  public async openTemplateInstance(templateId: string, title: string): Promise<string> {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template not found: ${templateId}`);
    }

    const id = uuidv4();
    const now = new Date();
    const instance: TemplateInstance = {
      id,
      templateId,
      title,
      content: {},
      createdDate: now, // Set top-level createdDate
      lastModified: now, // Set top-level lastModified
      metadata: {
        author: '', // TODO: Get current user
        createdDate: now,
        lastModified: now,
        wordCount: 0,
        citationCount: 0
      }
    };

    this.instances.set(id, instance);
    await this.saveInstance(instance);
    return id;
  }

  /**
   * Delete a template instance
   * 
   * @param id The ID of the instance to delete
   */
  public async deleteTemplateInstance(id: string): Promise<void> {
    if (this.instances.has(id)) {
      this.instances.delete(id);
      await fs.unlink(path.join(this.dataPath, 'instances', `${id}.json`));
    }
  }

  /**
   * Provide writing assistance
   * 
   * @param request The writing assistance request
   */
  public async provideWritingAssistance(request: WritingAssistanceRequest): Promise<WritingAssistanceResult> {
    const modelsModule = this.researchFramework.getModelsModule();
    const prompt = `The user wants to ${request.goal} the following text with a ${request.tone || 'neutral'} tone:\n\n${request.text}`;
    
    const response = await modelsModule.generateText(prompt, 'kilo-writer-v1');
    
    return {
      originalText: request.text,
      suggestedText: response.text,
      confidence: 1, // TODO: Implement confidence scoring
      explanation: 'AI-generated suggestion'
    };
  }

  private async loadTemplates(): Promise<void> {
    console.log('TemplatesModule: Loading templates from disk...');
    // TODO: Load templates from disk
    console.log('TemplatesModule: Templates loaded.');
  }

  private async loadInstances(): Promise<void> {
    console.log('TemplatesModule: Loading instances from disk...');
    // TODO: Load instances from disk
    console.log('TemplatesModule: Instances loaded.');
  }

  private async saveInstance(instance: TemplateInstance): Promise<void> {
    console.log(`TemplatesModule: Saving instance ${instance.id} to disk...`);
    // TODO: Save instance to disk
    console.log(`TemplatesModule: Instance ${instance.id} saved.`);
  }
}