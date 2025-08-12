/**
 * Web Search Module Options
 */
export interface WebSearchModuleOptions {
  apiKey: string;
  searchEngine?: 'google' | 'bing' | 'duckduckgo';
  maxResults?: number;
  safeSearch?: 'strict' | 'moderate' | 'off';
}

/**
 * Web Search Result
 */
export interface WebSearchResult {
  title: string;
  link: string;
  snippet: string;
  source: string;
  relevance: number;
}

/**
 * Web Page Content
 */
export interface WebPageContent {
  url: string;
  title: string;
  content: string;
  sections: {
    title: string;
    content: string;
  }[];
}