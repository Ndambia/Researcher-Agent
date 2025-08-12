import * as path from 'path';
import * as fs from 'fs/promises';
import * as fsSync from 'fs';
import { v4 as uuidv4 } from 'uuid';
import {
  Citation,
  CitationStyle,
  CitationFormat,
  ExportFormat,
  BibliographyFormat
} from '../types';
import { CitationFormatter } from './citation-formatter';
import { CitationExporter } from './citation-exporter';
const CSL = require('citeproc');

/**
 * Citation Module Options
 */
export interface CitationModuleOptions {
  workspacePath: string;
}

/**
 * Citation Collection
 */
export interface CitationCollection {
  id: string;
  name: string;
  description?: string;
  citationIds: string[];
  createdDate: Date;
  lastModified: Date;
}

/**
 * Citation Module
 * 
 * This module provides citation management capabilities, including
 * adding, retrieving, formatting, and exporting citations.
 */
export class CitationModule {
  private workspacePath: string;
  private dataPath: string;
  private citations: Map<string, Citation>;
  private collections: Map<string, CitationCollection>;
  private formatter: CitationFormatter;
  private exporter: CitationExporter;
  
  /**
   * Constructor
   * 
   * @param options Citation module options
   */
  constructor(options: CitationModuleOptions) {
    this.workspacePath = options.workspacePath;
    this.dataPath = path.join(this.workspacePath, '.research', 'citations');
    this.citations = new Map<string, Citation>();
    this.collections = new Map<string, CitationCollection>();
    this.formatter = new CitationFormatter();
    this.exporter = new CitationExporter();
  }
  
  /**
   * Initialize the citation module
   */
  public async initialize(): Promise<void> {
    // Create data directory if it doesn't exist
    try {
      await fs.mkdir(path.join(this.dataPath, 'collections'), { recursive: true });
      await fs.mkdir(path.join(this.dataPath, 'citations'), { recursive: true });
    } catch (error) {
      console.error(`Error creating data directory: ${error}`);
    }
    
    // Load existing citations and collections
    await this.loadCitations();
    await this.loadCollections();
  }
  
  /**
   * Add a citation
   * 
   * @param citation Citation to add
   */
  public async addCitation(citation: Omit<Citation, 'id' | 'addedDate' | 'lastModified'>): Promise<string> {
    // Create citation ID
    const id = uuidv4();
    
    // Create full citation
    const fullCitation: Citation = {
      ...citation,
      id,
      addedDate: new Date(),
      lastModified: new Date()
    };
    
    // Store citation
    this.citations.set(id, fullCitation);
    await this.saveCitation(fullCitation);
    
    return id;
  }
  
  /**
   * Get a citation by ID
   * 
   * @param id Citation ID
   */
  public getCitation(id: string): Citation | undefined {
    return this.citations.get(id);
  }
  
  /**
   * Get all citations
   */
  public getAllCitations(): Citation[] {
    return Array.from(this.citations.values());
  }
  
  /**
   * Update a citation
   * 
   * @param id Citation ID
   * @param citation Updated citation
   */
  public async updateCitation(id: string, citation: Partial<Omit<Citation, 'id' | 'addedDate' | 'lastModified'>>): Promise<boolean> {
    // Get existing citation
    const existingCitation = this.citations.get(id);
    if (!existingCitation) {
      return false;
    }
    
    // Update citation
    const updatedCitation: Citation = {
      ...existingCitation,
      ...citation,
      lastModified: new Date()
    };
    
    // Store updated citation
    this.citations.set(id, updatedCitation);
    await this.saveCitation(updatedCitation);
    
    return true;
  }
  
  /**
   * Delete a citation
   * 
   * @param id Citation ID
   */
  public async deleteCitation(id: string): Promise<boolean> {
    // Check if citation exists
    if (!this.citations.has(id)) {
      return false;
    }
    
    // Remove citation from collections
    for (const collection of this.collections.values()) {
      const index = collection.citationIds.indexOf(id);
      if (index !== -1) {
        collection.citationIds.splice(index, 1);
        collection.lastModified = new Date();
        await this.saveCollection(collection);
      }
    }
    
    // Delete citation file
    try {
      await fs.unlink(path.join(this.dataPath, 'citations', `${id}.json`));
    } catch (error) {
      console.error(`Error deleting citation file: ${error}`);
    }
    
    // Remove citation from memory
    this.citations.delete(id);
    
    return true;
  }
  
  /**
   * Format a citation
   * 
   * @param id Citation ID
   * @param style Citation style
   * @param format Citation format
   */
  public formatCitation(id: string, style: CitationStyle, format: CitationFormat): string {
    // Get citation
    const citation = this.citations.get(id);
    if (!citation) {
      throw new Error(`Citation not found: ${id}`);
    }
    
    // Format citation
    return this.formatter.formatCitation(citation, style, format);
  }
  
  /**
   * Generate a bibliography
   * 
   * @param citationIds Citation IDs
   * @param style Citation style
   */
  public generateBibliography(citationIds: string[], style: CitationStyle): string {
    // Get citations
    const citations = citationIds
      .map(id => this.citations.get(id))
      .filter((citation): citation is Citation => citation !== undefined);
    
    // Generate bibliography
    return this.formatter.generateBibliography(citations, style);
  }
  
  /**
   * Export citations
   *
   * @param citationIds Citation IDs
   * @param format Export format
   */
  public exportCitations(citationIds: string[], format: ExportFormat): string {
    // Get citations
    const citations = citationIds
      .map(id => this.citations.get(id))
      .filter((citation): citation is Citation => citation !== undefined);
    
    // Export citations
    return this.exporter.exportCitations(citations, format);
  }

  /**
   * Get the citation exporter instance.
   * @returns The CitationExporter instance.
   */
  public getExporter(): CitationExporter {
    return this.exporter;
  }

  /**
   * Get the citation formatter instance.
   * @returns The CitationFormatter instance.
   */
  public getFormatter(): CitationFormatter {
    return this.formatter;
  }

  /**
   * Export a bibliography
   *
   * @param citations The citations to include in the bibliography
   * @param options The export options
   */
  public async exportBibliography(
    citations: Citation[],
    options: {
      format: BibliographyFormat;
      style?: CitationStyle;
      customStyle?: string;
    }
  ): Promise<string> {
    const style = options.style || CitationStyle.APA;
    const format = options.format; // Use the provided format directly

    // Get CSL style
    const styleAsText = await this.getStyle(style, options.customStyle);

    // Create citeproc engine
    const citeproc = new CSL.Engine(
      {
        retrieveLocale: (lang: string) => {
          // You can cache locales to avoid multiple reads
          return fsSync.readFileSync(path.join(__dirname, 'locales', `locales-${lang}.xml`), 'utf-8');
        },
        retrieveItem: (id: string) => {
          return citations.find(c => c.id === id);
        }
      },
      styleAsText
    );

    // Update citations
    citeproc.updateItems(citations.map(c => c.id));

    // Make bibliography
    const bibliography = citeproc.makeBibliography();

    // Return in the requested format
    if (bibliography) {
      return bibliography[1].join('\n');
    }

    return '';
  }

  private async getStyle(style: CitationStyle, customStyle?: string): Promise<string> {
    if (style === CitationStyle.CUSTOM && customStyle) {
      return customStyle;
    }
    
    const stylePath = path.join(__dirname, 'styles', `${style}.csl`);
    return fsSync.readFileSync(stylePath, 'utf-8');
  }
  
  /**
   * Create a collection
   * 
   * @param name Collection name
   * @param description Collection description
   */
  public async createCollection(name: string, description?: string): Promise<string> {
    // Create collection ID
    const id = uuidv4();
    
    // Create collection
    const collection: CitationCollection = {
      id,
      name,
      description,
      citationIds: [],
      createdDate: new Date(),
      lastModified: new Date()
    };
    
    // Store collection
    this.collections.set(id, collection);
    await this.saveCollection(collection);
    
    return id;
  }
  
  /**
   * Get a collection by ID
   * 
   * @param id Collection ID
   */
  public getCollection(id: string): CitationCollection | undefined {
    return this.collections.get(id);
  }
  
  /**
   * Get all collections
   */
  public getAllCollections(): CitationCollection[] {
    return Array.from(this.collections.values());
  }
  
  /**
   * Update a collection
   * 
   * @param id Collection ID
   * @param collection Updated collection
   */
  public async updateCollection(id: string, collection: Partial<Omit<CitationCollection, 'id' | 'createdDate' | 'lastModified'>>): Promise<boolean> {
    // Get existing collection
    const existingCollection = this.collections.get(id);
    if (!existingCollection) {
      return false;
    }
    
    // Update collection
    const updatedCollection: CitationCollection = {
      ...existingCollection,
      ...collection,
      lastModified: new Date()
    };
    
    // Store updated collection
    this.collections.set(id, updatedCollection);
    await this.saveCollection(updatedCollection);
    
    return true;
  }
  
  /**
   * Delete a collection
   * 
   * @param id Collection ID
   */
  public async deleteCollection(id: string): Promise<boolean> {
    // Check if collection exists
    if (!this.collections.has(id)) {
      return false;
    }
    
    // Delete collection file
    try {
      await fs.unlink(path.join(this.dataPath, 'collections', `${id}.json`));
    } catch (error) {
      console.error(`Error deleting collection file: ${error}`);
    }
    
    // Remove collection from memory
    this.collections.delete(id);
    
    return true;
  }
  
  /**
   * Add a citation to a collection
   * 
   * @param collectionId Collection ID
   * @param citationId Citation ID
   */
  public async addCitationToCollection(collectionId: string, citationId: string): Promise<boolean> {
    // Get collection
    const collection = this.collections.get(collectionId);
    if (!collection) {
      return false;
    }
    
    // Check if citation exists
    if (!this.citations.has(citationId)) {
      return false;
    }
    
    // Check if citation is already in collection
    if (collection.citationIds.includes(citationId)) {
      return true;
    }
    
    // Add citation to collection
    collection.citationIds.push(citationId);
    collection.lastModified = new Date();
    
    // Save collection
    await this.saveCollection(collection);
    
    return true;
  }
  
  /**
   * Remove a citation from a collection
   * 
   * @param collectionId Collection ID
   * @param citationId Citation ID
   */
  public async removeCitationFromCollection(collectionId: string, citationId: string): Promise<boolean> {
    // Get collection
    const collection = this.collections.get(collectionId);
    if (!collection) {
      return false;
    }
    
    // Find citation index
    const index = collection.citationIds.indexOf(citationId);
    if (index === -1) {
      return false;
    }
    
    // Remove citation from collection
    collection.citationIds.splice(index, 1);
    collection.lastModified = new Date();
    
    // Save collection
    await this.saveCollection(collection);
    
    return true;
  }
  
  /**
   * Get citations in a collection
   * 
   * @param collectionId Collection ID
   */
  public getCitationsInCollection(collectionId: string): Citation[] {
    // Get collection
    const collection = this.collections.get(collectionId);
    if (!collection) {
      return [];
    }
    
    // Get citations
    return collection.citationIds
      .map(id => this.citations.get(id))
      .filter((citation): citation is Citation => citation !== undefined);
  }
  
  /**
   * Load citations from disk
   */
  private async loadCitations(): Promise<void> {
    try {
      const citationsDir = path.join(this.dataPath, 'citations');
      const files = await fs.readdir(citationsDir);
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          const filePath = path.join(citationsDir, file);
          const content = await fs.readFile(filePath, 'utf-8');
          const citation = JSON.parse(content) as Citation;
          
          // Convert date strings to Date objects
          citation.addedDate = new Date(citation.addedDate);
          citation.lastModified = new Date(citation.lastModified);
          if (citation.accessDate) {
            citation.accessDate = new Date(citation.accessDate);
          }
          
          this.citations.set(citation.id, citation);
        }
      }
      
      console.log(`Loaded ${this.citations.size} citations`);
    } catch (error) {
      console.error(`Error loading citations: ${error}`);
    }
  }
  
  /**
   * Load collections from disk
   */
  private async loadCollections(): Promise<void> {
    try {
      const collectionsDir = path.join(this.dataPath, 'collections');
      const files = await fs.readdir(collectionsDir);
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          const filePath = path.join(collectionsDir, file);
          const content = await fs.readFile(filePath, 'utf-8');
          const collection = JSON.parse(content) as CitationCollection;
          
          // Convert date strings to Date objects
          collection.createdDate = new Date(collection.createdDate);
          collection.lastModified = new Date(collection.lastModified);
          
          this.collections.set(collection.id, collection);
        }
      }
      
      console.log(`Loaded ${this.collections.size} collections`);
    } catch (error) {
      console.error(`Error loading collections: ${error}`);
    }
  }
  
  /**
   * Save a citation to disk
   * 
   * @param citation Citation to save
   */
  private async saveCitation(citation: Citation): Promise<void> {
    try {
      const filePath = path.join(this.dataPath, 'citations', `${citation.id}.json`);
      await fs.writeFile(filePath, JSON.stringify(citation, null, 2));
    } catch (error) {
      console.error(`Error saving citation: ${error}`);
    }
  }
  
  /**
   * Save a collection to disk
   * 
   * @param collection Collection to save
   */
  private async saveCollection(collection: CitationCollection): Promise<void> {
    try {
      const filePath = path.join(this.dataPath, 'collections', `${collection.id}.json`);
      await fs.writeFile(filePath, JSON.stringify(collection, null, 2));
    } catch (error) {
      console.error(`Error saving collection: ${error}`);
    }
  }
}