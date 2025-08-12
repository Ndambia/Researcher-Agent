import { WebSearchResult, WebPageContent } from '../web-search/types';

/**
 * Represents a generated citation.
 */
export interface Citation {
    text: string;
    format: string; // e.g., 'APA', 'MLA', 'Chicago'
}

/**
 * Generates a citation from web source information.
 * This is a simplified APA-like citation generator for demonstration.
 * In a real application, this would be more robust, handling various citation styles
 * and potentially more metadata (authors, specific edition, etc.).
 * @param searchResult The web search result containing basic source info.
 * @param pageContent The extracted content from the web page, including title and URL.
 * @returns A Citation object.
 */
export function generateCitation(searchResult: WebSearchResult, pageContent: WebPageContent): Citation {
    const { title, url, publicationDate, domain } = searchResult;

    // Attempt to parse publication date for formatting
    let formattedDate = 'n.d.'; // no date
    if (publicationDate) {
        try {
            const dateObj = new Date(publicationDate);
            if (!isNaN(dateObj.getTime())) {
                formattedDate = dateObj.getFullYear().toString();
            }
        } catch (e) {
            // Ignore parsing errors, use 'n.d.'
        }
    }

    // APA-like format: Author. (Year). Title of page. Site name. URL
    // Since we don't have author, we'll start with title.
    const citationText = `${pageContent.title}. (${formattedDate}). ${domain}. Retrieved from ${url}`;

    return {
        text: citationText,
        format: 'APA-like',
    };
}