import * as vscode from 'vscode';

/**
 * Research Framework Options
 */
export interface ResearchFrameworkOptions {
  workspacePath: string;
  extensionContext: vscode.ExtensionContext;
  outputChannel?: vscode.OutputChannel;
  featureFlags?: ResearchFeatureFlags;
}

/**
 * Research Feature Flags
 */
export interface ResearchFeatureFlags {
  enableResearchFramework: boolean;
  enableCitationManager: boolean;
  enableLiteratureSearch: boolean;
  enableTemplates: boolean;
  enableBibliographyExport: boolean;
  enableLocalOnlyMode: boolean;
}

/**
 * Research Framework Configuration
 */
export interface ResearchFrameworkConfig {
  localModeEnabled: boolean;
  telemetryEnabled: boolean;
  logLevel: string;
  environment: string;
  storage: {
    type: string;
    path: string;
  };
  models: {
    default: string;
    providers: {
      local: {
        enabled: boolean;
        modelPath: string;
      };
      openai: {
        enabled: boolean;
        apiKey: string;
        defaultModel: string;
      };
      anthropic: {
        enabled: boolean;
        apiKey: string;
        defaultModel: string;
      };
      kilocode: {
        enabled: boolean;
        apiKey: string;
        baseUrl?: string;
        defaultModel: string;
      };
      openrouter: {
        enabled: boolean;
        apiKey: string;
        baseUrl?: string;
        defaultModel: string;
      };
      gemini: {
        enabled: boolean;
        apiKey: string;
        defaultModel: string;
        projectId?: string;
      };
    };
  };
}

/**
 * Model Provider Types
 */
export enum ModelProvider {
  LOCAL = 'local',
  OPENAI = 'openai',
  ANTHROPIC = 'anthropic',
  KILOCODE = 'kilocode',
  OPENROUTER = 'openrouter',
  GEMINI = 'gemini'
}

/**
 * Model Capabilities
 */
export interface ModelCapabilities {
  maxTokens: number;
  supportsStreaming: boolean;
  supportsImages: boolean;
  supportsTools: boolean;
  costPerToken: {
    input: number;
    output: number;
  };
}

/**
 * Model Information
 */
export interface ModelInfo {
  id: string;
  name: string;
  provider: ModelProvider;
  description: string;
  capabilities: ModelCapabilities;
  isAvailable: boolean;
}

/**
 * Provider Configuration Base
 */
export interface ProviderConfigBase {
  enabled: boolean;
  apiKey?: string;
  baseUrl?: string;
  timeout?: number;
  maxRetries?: number;
}

/**
 * Kilo Code Provider Configuration
 */
export interface KiloCodeProviderConfig extends ProviderConfigBase {
  defaultModel: string;
  organization?: string;
}

/**
 * OpenRouter Provider Configuration
 */
export interface OpenRouterProviderConfig extends ProviderConfigBase {
  defaultModel: string;
  siteName?: string;
  siteUrl?: string;
}

/**
 * Gemini Provider Configuration
 */
export interface GeminiProviderConfig extends ProviderConfigBase {
  defaultModel: string;
  projectId?: string;
  location?: string;
}

/**
 * Privacy Module Options
 */
export interface PrivacyModuleOptions {
  workspacePath: string;
  localModeEnabled?: boolean;
  telemetryEnabled?: boolean;
  encryptionEnabled?: boolean;
  dataRetentionDays?: number;
}

/**
 * Models Module Options
 */
export interface ModelsModuleOptions {
  workspacePath: string;
  defaultProvider: string;
  providers?: {
    local: {
      enabled: boolean;
      modelPath: string;
    };
    openai: {
      enabled: boolean;
      apiKey: string;
      defaultModel: string;
    };
    anthropic: {
      enabled: boolean;
      apiKey: string;
      defaultModel: string;
    };
    kilocode: {
      enabled: boolean;
      apiKey: string;
      baseUrl?: string;
      defaultModel: string;
    };
    openrouter: {
      enabled: boolean;
      apiKey: string;
      baseUrl?: string;
      defaultModel: string;
    };
    gemini: {
      enabled: boolean;
      apiKey: string;
      defaultModel: string;
      projectId?: string;
    };
  };
}

/**
 * Retrieval Module Options
 */
export interface RetrievalModuleOptions {
  workspacePath: string;
  embedder: any;
  vectorStore: any;
}

/**
 * Citation Module Options
 */
export interface CitationModuleOptions {
  workspacePath: string;
}

/**
 * Templates Module Options
 */
export interface TemplatesModuleOptions {
  workspacePath: string;
}

/**
 * Person (Author/Editor)
 */
export interface Person {
  firstName: string;
  middleName?: string;
  lastName: string;
  suffix?: string;
}

/**
 * Citation Type Enum
 */
export enum CitationType {
  ARTICLE = "article",
  BOOK = "book",
  CHAPTER = "chapter",
  CONFERENCE = "conference",
  WEBSITE = "website",
  THESIS = "thesis",
  REPORT = "report",
  OTHER = "other"
}

/**
 * Citation Style Enum
 */
export enum CitationStyle {
  APA = "apa",
  MLA = "mla",
  CHICAGO = "chicago",
  HARVARD = "harvard",
  IEEE = "ieee",
  VANCOUVER = "vancouver",
  CUSTOM = "custom"
}

/**
 * Citation Format Enum
 */
export enum CitationFormat {
  IN_TEXT = "in_text",
  PARENTHETICAL = "parenthetical",
  FOOTNOTE = "footnote",
  FULL = "full"
}

/**
 * Export Format Enum
 */
export enum ExportFormat {
  BIBTEX = "bibtex",
  RIS = "ris",
  ENDNOTE = "endnote",
  CSL_JSON = "csl_json",
  PLAIN_TEXT = "plain_text",
  MARKDOWN = "markdown",
  HTML = "html",
  LATEX = "latex"
}

/**
 * Citation Interface
 */
export interface Citation {
  id: string;
  type: CitationType;
  title: string;
  authors: Person[];
  year: number;
  journal?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  publisher?: string;
  edition?: string;
  bookTitle?: string;
  editors?: Person[];
  conferenceName?: string;
  conferenceLocation?: string;
  website?: string;
  accessDate?: Date;
  university?: string;
  thesisType?: string;
  doi?: string;
  url?: string;
  abstract?: string;
  keywords?: string[];
  source?: string; // Added for UI consistency (e.g., "web", "local-document")
  addedDate: Date;
  lastModified: Date;
  notes?: string;
  customFields?: Record<string, string>;
  publishedDate?: Date; // Added for UI consistency
  content?: string; // Added for UI consistency
  tags?: string[]; // Added for UI consistency
}


/**
 * Processed Document Interface
 */
export interface ProcessedDocument {
  id: string;
  title: string;
  authors: Person[];
  year: number;
  content: string;
  chunks: DocumentChunk[];
  metadata: Record<string, any>;
}

/**
 * Document Chunk Interface
 */
export interface DocumentChunk {
  id: string;
  documentId: string;
  text: string;
  metadata: {
    title: string;
    authors: string[];
    year: number;
    page: number;
    section: string;
  };
}

/**
 * Retrieval Options Interface
 */
export interface RetrievalOptions {
  limit?: number;
  minScore?: number;
  filters?: {
    documentIds?: string[];
    authors?: string[];
    yearMin?: number;
    yearMax?: number;
    sections?: string[];
  };
  expandResults?: boolean;
  traceCitations?: boolean;
}

/**
 * Query Result Interface
 */
export interface QueryResult {
  query: string;
  results: RetrievalResult[];
  expandedResults?: RetrievalResult[];
  citationTraces?: CitationTrace[];
}

/**
 * Retrieval Result Interface
 */
export interface RetrievalResult {
  chunkId: string;
  documentId: string;
  text: string;
  score: number;
  metadata: {
    title: string;
    authors: string[];
    year: number;
    page: number;
    section: string;
  };
  citation?: Citation;
}

/**
 * Citation Trace Interface
 */
export interface CitationTrace {
  originalCitation: Citation;
  tracedCitations: Citation[];
  confidence: number;
  traceMethod: "direct" | "indirect" | "inferred";
}

/**
 * Model Request Options Interface
 */
export interface ModelRequestOptions {
  temperature?: number;
  maxTokens?: number;
  stopSequences?: string[];
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  timeout?: number;
  stream?: boolean;
}

/**
 * Model Response Interface
 */
export interface ModelResponse {
  text: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  finishReason?: string;
}

/**
 * Streaming Model Response Interface
 */
export interface StreamingModelResponse {
  text: string;
  isComplete: boolean;
}

/**
 * Privacy Settings Interface
 */
export interface PrivacySettings {
  localModeEnabled: boolean;
  encryptionEnabled: boolean;
  telemetryEnabled: boolean;
  dataRetentionDays: number;
  allowedModelProviders: string[];
}

/**
 * Template Type Enum
 */
export enum TemplateType {
  LITERATURE_REVIEW = "literature_review",
  METHODS = "methods",
  RESULTS = "results",
  ABSTRACT = "abstract",
  FULL_PAPER = "full_paper",
  CUSTOM = "custom"
}

/**
 * Template Section Interface
 */
export interface TemplateSection {
  id: string;
  title: string;
  description: string;
  required: boolean;
  placeholder: string;
  wordCountMin?: number;
  wordCountMax?: number;
  citationsRequired?: boolean;
  subsections?: TemplateSection[];
}

/**
 * Template Interface
 */
export interface Template {
  id: string;
  type: TemplateType;
  name: string;
  description: string;
  sections: TemplateSection[];
  metadata: {
    author: string;
    version: string;
    createdDate: Date;
    lastModified: Date;
    tags: string[];
  };
}

/**
 * Template Instance Interface
 */
export interface TemplateInstance {
  id: string;
  templateId: string;
  title: string;
  content: Record<string, string>;
  createdDate: Date; // Added for UI consistency
  lastModified: Date; // Added for UI consistency
  metadata: {
    author: string;
    createdDate: Date;
    lastModified: Date;
    wordCount: number;
    citationCount: number;
  };
}

/**
 * Writing Assistance Request
 */
export interface WritingAssistanceRequest {
  text: string;
  goal: 'improve' | 'expand' | 'summarize' | 'fix_grammar';
  tone?: 'academic' | 'formal' | 'casual';
  options?: {
    wordLimit?: number;
    usePassiveVoice?: boolean;
  };
}

/**
 * Writing Assistance Result
 */
export interface WritingAssistanceResult {
  originalText: string;
  suggestedText: string;
  confidence: number;
  explanation: string;
}

/**
 * Bibliography Format Enum
 */
export enum BibliographyFormat {
  BIBTEX = "bibtex",
  RIS = "ris",
  ENDNOTE = "endnote",
  CSL_JSON = "csl_json",
  PLAIN_TEXT = "plain_text",
  MARKDOWN = "markdown",
  HTML = "html",
  LATEX = "latex"
}

/**
 * Search Result Interface (for UI)
 */
export interface SearchResult {
  id: string;
  title: string;
  authors: string[];
  year: number;
  content: string;
  source: string; // e.g., "web", "local-document"
  url?: string;
  citationId?: string; // If indexed as a citation
  doi?: string; // Added to match usage in SearchPanel.tsx
  publishedDate?: Date; // Added to match usage in SearchPanel.tsx
}