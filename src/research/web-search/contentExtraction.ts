import { WebPageContent } from './types';

/**
 * Simulates extracting relevant text content from an HTML string.
 * In a real application, this would involve a robust HTML parsing library (e.g., Cheerio, JSDOM)
 * to accurately identify and extract main content, filtering out navigation, ads, and other boilerplate.
 * For this demonstration, it extracts text from <p> tags and ignores <script> and <style> tags.
 * @param htmlContent The full HTML content of the web page.
 * @param url The URL of the web page (for context in WebPageContent).
 * @param title The title of the web page (for context in WebPageContent).
 * @returns A promise that resolves to WebPageContent containing the extracted content.
 */
export async function extractContent(htmlContent: string, url: string, title: string): Promise<WebPageContent> {
    let extractedText = '';
    const sections: { title: string; content: string }[] = [];

    // Simple regex to find content within <p> tags, ignoring script and style tags
    // This is a very basic approach and would need to be more sophisticated for real-world use.
    const paragraphRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    const scriptStyleRegex = /<(script|style)[^>]*>[\s\S]*?<\/(script|style)>/gi;

    // Remove script and style tags first
    let cleanHtml = htmlContent.replace(scriptStyleRegex, '');

    let match;
    while ((match = paragraphRegex.exec(cleanHtml)) !== null) {
        // Basic text cleaning: remove HTML tags within the paragraph content
        const paragraphText = match[1].replace(/<[^>]*>/g, '').trim();
        if (paragraphText) {
            extractedText += paragraphText + '\n\n';
            sections.push({ title: `Paragraph ${sections.length + 1}`, content: paragraphText });
        }
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 200));

    return {
        url,
        title,
        content: extractedText.trim(),
        sections: sections,
    };
}