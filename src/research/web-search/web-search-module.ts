import axios, { AxiosInstance } from 'axios';
import { JSDOM } from 'jsdom';
import { WebSearchModuleOptions, WebSearchResult, WebPageContent } from './types';

/**
 * Web Search Module
 * 
 * This module provides capabilities for searching the web and extracting content from web pages.
 */
export class WebSearchModule {
  private client: AxiosInstance;
  private options: WebSearchModuleOptions;

  /**
   * Constructor
   * 
   * @param options Web search module options
   */
  constructor(options: WebSearchModuleOptions) {
    this.options = options;
    console.log(`WebSearchModule: Initializing with apiKey: ${options.apiKey ? 'provided' : 'NOT PROVIDED'} and cx: 'your-custom-search-engine-id'`);
    this.client = axios.create({
      baseURL: 'https://www.googleapis.com/customsearch/v1',
      params: {
        key: options.apiKey,
        cx: 'your-custom-search-engine-id', // Replace with your Google Custom Search Engine ID
        safe: options.safeSearch || 'active',
        num: options.maxResults || 10
      }
    });
    console.log('WebSearchModule: Initialization complete.');
  }

  /**
   * Search the web for a query
   * 
   * @param query The search query
   */
  public async search(query: string): Promise<WebSearchResult[]> {
    console.log(`WebSearchModule: Searching for query: "${query}"`);
    try {
      const response = await this.client.get('', {
        params: {
          q: query
        }
      });
      console.log('WebSearchModule: Search successful.');

      if (response.data && response.data.items) {
        return response.data.items.map((item: any) => ({
          title: item.title,
          link: item.link,
          snippet: item.snippet,
          source: item.displayLink,
          relevance: item.searchTerms ? 1 : 0
        }));
      }

      return [];
    } catch (error: any) {
      console.error('Web search failed:', error.message);
      throw new Error('Failed to perform web search');
    }
  }

  /**
   * Fetch and process a web page
   * 
   * @param url The URL of the web page
   */
  public async fetchWebPage(url: string): Promise<WebPageContent> {
    console.log(`WebSearchModule: Fetching web page: ${url}`);
    try {
      const response = await axios.get(url);
      const dom = new JSDOM(response.data);
      const { document } = dom.window;
      console.log(`WebSearchModule: Successfully fetched web page: ${url}`);

      const title = document.title;
      const content = document.body.textContent || '';
      
      const sections = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))
        .map((heading: Element) => ({
          title: heading.textContent || '',
          content: heading.nextElementSibling ? heading.nextElementSibling.textContent || '' : ''
        }));

      return {
        url,
        title,
        content,
        sections
      };
    } catch (error: any) {
      console.error(`WebSearchModule: Failed to fetch web page: ${url}`, error.message);
      throw new Error('Failed to fetch web page content');
    }
  }
}