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
  url: string;
  snippet: string;
  domain: string;
  publicationDate: string;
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