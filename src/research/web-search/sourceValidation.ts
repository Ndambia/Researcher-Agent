import { WebSearchResult } from './types';

/**
 * Represents the validation status of a web source.
 */
export interface SourceValidationResult {
    isValid: boolean;
    reason?: string;
}

/**
 * Validates the credibility and relevance of a web source.
 * This is a simplified implementation for demonstration.
 * In a real application, this would involve more sophisticated heuristics,
 * potentially external APIs for domain reputation, or machine learning models.
 * @param result The web search result to validate.
 * @returns A SourceValidationResult indicating if the source is valid and why.
 */
export function validateSource(result: WebSearchResult): SourceValidationResult {
    // Heuristic 1: Check for common irrelevant domains (e.g., ad sites, known spam)
    const irrelevantDomains = ['irrelevant.net', 'adserver.com', 'spam.info'];
    if (irrelevantDomains.includes(result.domain)) {
        return { isValid: false, reason: `Domain '${result.domain}' is considered irrelevant or untrustworthy.` };
    }

    // Heuristic 2: Check publication date (e.g., must be within the last 5 years)
    const fiveYearsAgo = new Date();
    fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
    const publicationDate = new Date(result.publicationDate);

    if (isNaN(publicationDate.getTime())) {
        return { isValid: false, reason: `Invalid publication date: '${result.publicationDate}'.` };
    }

    if (publicationDate < fiveYearsAgo) {
        return { isValid: false, reason: `Publication date '${result.publicationDate}' is too old.` };
    }

    // Heuristic 3: Check snippet for keywords (simple relevance check)
    const keywords = ['research', 'study', 'analysis', 'report', 'data'];
    const snippetLower = result.snippet.toLowerCase();
    const isRelevant = keywords.some(keyword => snippetLower.includes(keyword));

    if (!isRelevant) {
        return { isValid: false, reason: `Snippet does not contain relevant keywords.` };
    }

    return { isValid: true };
}