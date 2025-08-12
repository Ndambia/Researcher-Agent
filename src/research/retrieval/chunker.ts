export interface ChunkingOptions {
    chunkSize: number;
    chunkOverlap: number;
}

export class Chunker {
    private defaultOptions: ChunkingOptions = {
        chunkSize: 1000,
        chunkOverlap: 200,
    };

    constructor(options?: Partial<ChunkingOptions>) {
        this.defaultOptions = { ...this.defaultOptions, ...options };
    }

    /**
     * Splits a given text into chunks of a specified size with a defined overlap.
     * @param text The input text to be chunked.
     * @param options Optional chunking options (chunkSize, chunkOverlap).
     * @returns An array of text chunks.
     */
    chunkText(text: string, options?: Partial<ChunkingOptions>): string[] {
        const { chunkSize, chunkOverlap } = { ...this.defaultOptions, ...options };
        const chunks: string[] = [];
        let i = 0;
        while (i < text.length) {
            const end = Math.min(i + chunkSize, text.length);
            let chunk = text.substring(i, end);

            // Adjust chunk to end at a natural break (e.g., end of sentence or paragraph)
            // This is a basic approach; more advanced methods would use NLP.
            if (end < text.length) {
                const lastPeriod = chunk.lastIndexOf('.');
                const lastNewline = chunk.lastIndexOf('\n');
                const lastSpace = chunk.lastIndexOf(' ');

                let breakPoint = -1;
                if (lastPeriod > i + chunkSize * 0.8) { // Prefer sentence end if close to chunk end
                    breakPoint = lastPeriod + 1;
                } else if (lastNewline > i + chunkSize * 0.8) { // Prefer paragraph end
                    breakPoint = lastNewline + 1;
                } else if (lastSpace > i + chunkSize * 0.8) { // Fallback to word end
                    breakPoint = lastSpace + 1;
                }

                if (breakPoint !== -1 && breakPoint > i) {
                    chunk = text.substring(i, breakPoint);
                }
            }

            chunks.push(chunk.trim());
            i += chunkSize - chunkOverlap;
            if (i >= text.length && chunk.length < chunkSize) {
                break; // Prevent infinite loop if last chunk is smaller than overlap
            }
        }
        return chunks;
    }
}