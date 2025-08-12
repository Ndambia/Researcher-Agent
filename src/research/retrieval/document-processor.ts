import * as fs from 'fs/promises';
import * as path from 'path';
import * as vscode from 'vscode';

// Import required libraries dynamically to avoid dependency issues
let pdfParse: any;
let mammoth: any;

export class DocumentProcessor {
    constructor() {
        // Try to load the document processing libraries
        try {
            pdfParse = require('pdf-parse');
        } catch (error) {
            console.warn('pdf-parse library not available. PDF processing will be limited.');
        }

        try {
            mammoth = require('mammoth');
        } catch (error) {
            console.warn('mammoth library not available. DOCX processing will be limited.');
        }
    }

    async processDocument(filePath: string): Promise<string> {
        try {
            // Check if file exists and is accessible
            await fs.access(filePath);
            
            const ext = path.extname(filePath).toLowerCase();
            switch (ext) {
                case '.pdf':
                    return this.processPdf(filePath);
                case '.docx':
                    return this.processDocx(filePath);
                case '.txt':
                case '.md':
                case '.json':
                case '.csv':
                    return this.processTxt(filePath);
                default:
                    throw new Error(`Unsupported document format: ${ext}`);
            }
        } catch (error) {
            if (error.code === 'ENOENT') {
                // File not found, try to use VSCode API to access workspace files
                return this.processVSCodeFile(filePath);
            }
            throw error;
        }
    }

    private async processVSCodeFile(filePath: string): Promise<string> {
        try {
            // Try to use VSCode API to access the file
            const uri = vscode.Uri.file(filePath);
            const document = await vscode.workspace.openTextDocument(uri);
            return document.getText();
        } catch (error) {
            console.error(`Error accessing file via VSCode API: ${error.message}`);
            throw new Error(`Could not access file: ${filePath}`);
        }
    }

    private async processPdf(filePath: string): Promise<string> {
        if (pdfParse) {
            try {
                const dataBuffer = await fs.readFile(filePath);
                const data = await pdfParse(dataBuffer);
                return data.text;
            } catch (error) {
                console.error(`Error processing PDF: ${error.message}`);
                throw new Error(`Failed to process PDF file: ${filePath}`);
            }
        } else {
            // Fallback to basic file reading if pdf-parse is not available
            console.warn(`PDF processing library not available. Using basic file reading for ${filePath}.`);
            try {
                // Try to read the file as binary and extract any text content
                const buffer = await fs.readFile(filePath);
                // Extract text from binary data (very basic approach)
                return buffer.toString('utf-8').replace(/[^\x20-\x7E\r\n]/g, ' ').trim();
            } catch (error) {
                console.error(`Error reading PDF file: ${error.message}`);
                throw new Error(`Failed to read PDF file: ${filePath}`);
            }
        }
    }

    private async processDocx(filePath: string): Promise<string> {
        if (mammoth) {
            try {
                const result = await mammoth.extractRawText({ path: filePath });
                return result.value;
            } catch (error) {
                console.error(`Error processing DOCX: ${error.message}`);
                throw new Error(`Failed to process DOCX file: ${filePath}`);
            }
        } else {
            // Fallback to basic file reading if mammoth is not available
            console.warn(`DOCX processing library not available. Using basic file reading for ${filePath}.`);
            try {
                // Try to read the file as binary and extract any text content
                const buffer = await fs.readFile(filePath);
                // Extract text from binary data (very basic approach)
                return buffer.toString('utf-8').replace(/[^\x20-\x7E\r\n]/g, ' ').trim();
            } catch (error) {
                console.error(`Error reading DOCX file: ${error.message}`);
                throw new Error(`Failed to read DOCX file: ${filePath}`);
            }
        }
    }

    private async processTxt(filePath: string): Promise<string> {
        try {
            return await fs.readFile(filePath, 'utf-8');
        } catch (error) {
            console.error(`Error reading text file: ${error.message}`);
            throw new Error(`Failed to read text file: ${filePath}`);
        }
    }
}