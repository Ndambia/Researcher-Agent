export interface DocumentChunk {
    id: string;
    text: string;
    embedding: number[];
    metadata?: Record<string, any>;
    score?: number; // Similarity score for search results
}

export class VectorStore {
    private chunks: DocumentChunk[] = [];
    private nextId: number = 0;
    private dimensions: number = 128; // Default embedding dimensions

    /**
     * Generates an embedding for a given text.
     * This is an improved mock implementation that creates more realistic embeddings.
     * @param text The text to embed.
     * @returns A mock embedding vector.
     */
    private generateEmbedding(text: string): number[] {
        // Create a more realistic embedding with the specified dimensions
        const embedding: number[] = new Array(this.dimensions).fill(0);
        
        // Generate values based on text features
        const words = text.toLowerCase().split(/\s+/);
        const uniqueWords = new Set(words);
        
        // Use text features to influence the embedding values
        for (let i = 0; i < this.dimensions; i++) {
            // Use different text features for different dimensions
            if (i % 4 === 0) {
                // Character-based features
                embedding[i] = Math.sin(text.length / 100) * 0.5;
            } else if (i % 4 === 1) {
                // Word-based features
                embedding[i] = Math.cos(words.length / 50) * 0.5;
            } else if (i % 4 === 2) {
                // Unique word features
                embedding[i] = Math.sin(uniqueWords.size / 30) * 0.5;
            } else {
                // Sentence-based features
                const sentences = text.split(/[.!?]+/).length;
                embedding[i] = Math.cos(sentences / 10) * 0.5;
            }
            
            // Add some randomness for variety
            embedding[i] += (Math.random() - 0.5) * 0.1;
        }
        
        // Normalize the embedding to unit length
        const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
        return embedding.map(val => val / (magnitude || 1));
    }

    /**
     * Calculates the cosine similarity between two vectors.
     * @param a First vector.
     * @param b Second vector.
     * @returns Cosine similarity score between -1 and 1.
     */
    private cosineSimilarity(a: number[], b: number[]): number {
        if (a.length !== b.length) {
            throw new Error('Vectors must have the same dimensions');
        }
        
        let dotProduct = 0;
        let magnitudeA = 0;
        let magnitudeB = 0;
        
        for (let i = 0; i < a.length; i++) {
            dotProduct += a[i] * b[i];
            magnitudeA += a[i] * a[i];
            magnitudeB += b[i] * b[i];
        }
        
        magnitudeA = Math.sqrt(magnitudeA);
        magnitudeB = Math.sqrt(magnitudeB);
        
        if (magnitudeA === 0 || magnitudeB === 0) {
            return 0;
        }
        
        return dotProduct / (magnitudeA * magnitudeB);
    }

    /**
     * Adds a document chunk to the vector store.
     * @param text The text content of the chunk.
     * @param metadata Optional metadata for the chunk.
     * @returns The added DocumentChunk object.
     */
    async addChunk(text: string, metadata?: Record<string, any>): Promise<DocumentChunk> {
        const id = `chunk-${this.nextId++}`;
        const embedding = this.generateEmbedding(text);
        const chunk: DocumentChunk = { id, text, embedding, metadata };
        this.chunks.push(chunk);
        return chunk;
    }

    /**
     * Performs a semantic search to retrieve relevant chunks.
     * @param query The search query.
     * @param k The number of top relevant chunks to return.
     * @returns An array of relevant DocumentChunk objects with similarity scores.
     */
    async semanticSearch(query: string, k: number = 5): Promise<DocumentChunk[]> {
        if (this.chunks.length === 0) {
            return [];
        }
        
        // Generate embedding for the query
        const queryEmbedding = this.generateEmbedding(query);
        
        // Calculate similarity scores for all chunks
        const scoredChunks = this.chunks.map(chunk => {
            const score = this.cosineSimilarity(queryEmbedding, chunk.embedding);
            return { ...chunk, score };
        });
        
        // Sort by similarity score (descending)
        scoredChunks.sort((a, b) => (b.score || 0) - (a.score || 0));
        
        // Return top k results
        return scoredChunks.slice(0, k);
    }

    /**
     * Performs a hybrid search combining semantic search and keyword matching.
     * @param query The search query.
     * @param k The number of top relevant chunks to return.
     * @returns An array of relevant DocumentChunk objects with similarity scores.
     */
    async hybridSearch(query: string, k: number = 5): Promise<DocumentChunk[]> {
        // Get semantic search results
        const semanticResults = await this.semanticSearch(query, k * 2);
        
        // Get keyword search results
        const lowerCaseQuery = query.toLowerCase();
        const keywordResults = this.chunks
            .filter(chunk => chunk.text.toLowerCase().includes(lowerCaseQuery))
            .map(chunk => ({ ...chunk, keywordScore: 1.0 }));
        
        // Combine results with a weighted score
        const combinedResults = new Map<string, DocumentChunk>();
        
        // Add semantic results
        for (const result of semanticResults) {
            combinedResults.set(result.id, {
                ...result,
                score: (result.score || 0) * 0.7 // 70% weight for semantic search
            });
        }
        
        // Add or update with keyword results
        for (const result of keywordResults) {
            if (combinedResults.has(result.id)) {
                // Update existing result
                const existing = combinedResults.get(result.id)!;
                existing.score = (existing.score || 0) + 0.3; // Add 30% weight for keyword match
            } else {
                // Add new result
                combinedResults.set(result.id, {
                    ...result,
                    score: 0.3 // 30% weight for keyword-only match
                });
            }
        }
        
        // Convert to array, sort by score, and return top k
        return Array.from(combinedResults.values())
            .sort((a, b) => (b.score || 0) - (a.score || 0))
            .slice(0, k);
    }

    /**
     * Clears all chunks from the store.
     */
    clear(): void {
        this.chunks = [];
        this.nextId = 0;
    }

    /**
     * Returns all chunks currently in the store.
     */
    getAllChunks(): DocumentChunk[] {
        return this.chunks;
    }
    
    /**
     * Returns the number of chunks in the store.
     */
    getChunkCount(): number {
        return this.chunks.length;
    }
}