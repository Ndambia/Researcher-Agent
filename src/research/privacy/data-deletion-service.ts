import * as path from 'path';
import * as fs from 'fs/promises';

/**
 * Data Deletion Service
 * 
 * This service provides functionality for securely deleting research data.
 */
export class DataDeletionService {
  private workspacePath: string;
  private researchPath: string;
  
  /**
   * Constructor
   * 
   * @param workspacePath Workspace path
   */
  constructor(workspacePath: string) {
    this.workspacePath = workspacePath;
    this.researchPath = path.join(this.workspacePath, '.research');
  }
  
  /**
   * Delete all research data
   */
  public async deleteAllData(): Promise<void> {
    try {
      // Check if research directory exists
      try {
        await fs.access(this.researchPath);
      } catch (error) {
        // Directory doesn't exist, nothing to delete
        return;
      }
      
      // Delete all subdirectories
      await this.deleteDirectory(this.researchPath, false);
      
      console.log('All research data deleted');
    } catch (error) {
      console.error(`Error deleting research data: ${error}`);
      throw error;
    }
  }
  
  /**
   * Delete citation data
   */
  public async deleteCitationData(): Promise<void> {
    try {
      const citationsPath = path.join(this.researchPath, 'citations');
      await this.deleteDirectory(citationsPath);
      
      console.log('Citation data deleted');
    } catch (error) {
      console.error(`Error deleting citation data: ${error}`);
      throw error;
    }
  }
  
  /**
   * Delete template data
   */
  public async deleteTemplateData(): Promise<void> {
    try {
      const templatesPath = path.join(this.researchPath, 'templates');
      await this.deleteDirectory(templatesPath);
      
      console.log('Template data deleted');
    } catch (error) {
      console.error(`Error deleting template data: ${error}`);
      throw error;
    }
  }
  
  /**
   * Delete vector store data
   */
  public async deleteVectorStoreData(): Promise<void> {
    try {
      const vectorStorePath = path.join(this.researchPath, 'vector-store');
      await this.deleteDirectory(vectorStorePath);
      
      console.log('Vector store data deleted');
    } catch (error) {
      console.error(`Error deleting vector store data: ${error}`);
      throw error;
    }
  }
  
  /**
   * Delete embeddings data
   */
  public async deleteEmbeddingsData(): Promise<void> {
    try {
      const embeddingsPath = path.join(this.researchPath, 'embeddings');
      await this.deleteDirectory(embeddingsPath);
      
      console.log('Embeddings data deleted');
    } catch (error) {
      console.error(`Error deleting embeddings data: ${error}`);
      throw error;
    }
  }
  
  /**
   * Delete privacy data
   */
  public async deletePrivacyData(): Promise<void> {
    try {
      const privacyPath = path.join(this.researchPath, 'privacy');
      await this.deleteDirectory(privacyPath);
      
      console.log('Privacy data deleted');
    } catch (error) {
      console.error(`Error deleting privacy data: ${error}`);
      throw error;
    }
  }
  
  /**
   * Delete a directory and its contents
   * 
   * @param directoryPath Directory path
   * @param deleteDirectory Whether to delete the directory itself
   */
  private async deleteDirectory(directoryPath: string, deleteDirectory: boolean = true): Promise<void> {
    try {
      // Check if directory exists
      try {
        await fs.access(directoryPath);
      } catch (error) {
        // Directory doesn't exist, nothing to delete
        return;
      }
      
      // Get directory contents
      const entries = await fs.readdir(directoryPath, { withFileTypes: true });
      
      // Delete each entry
      for (const entry of entries) {
        const entryPath = path.join(directoryPath, entry.name);
        
        if (entry.isDirectory()) {
          // Recursively delete subdirectory
          await this.deleteDirectory(entryPath);
        } else {
          // Securely delete file
          await this.securelyDeleteFile(entryPath);
        }
      }
      
      // Delete the directory itself if requested
      if (deleteDirectory) {
        await fs.rmdir(directoryPath);
      }
    } catch (error) {
      console.error(`Error deleting directory ${directoryPath}: ${error}`);
      throw error;
    }
  }
  
  /**
   * Securely delete a file
   * 
   * @param filePath File path
   */
  private async securelyDeleteFile(filePath: string): Promise<void> {
    try {
      // Get file stats
      const stats = await fs.stat(filePath);
      const fileSize = stats.size;
      
      // Open file for writing
      const fileHandle = await fs.open(filePath, 'w');
      
      try {
        // Overwrite file with random data
        const buffer = Buffer.alloc(8192); // 8KB buffer
        
        for (let offset = 0; offset < fileSize; offset += buffer.length) {
          // Fill buffer with random data
          for (let i = 0; i < buffer.length; i++) {
            buffer[i] = Math.floor(Math.random() * 256);
          }
          
          // Write buffer to file
          const bytesToWrite = Math.min(buffer.length, fileSize - offset);
          await fileHandle.write(buffer, 0, bytesToWrite, offset);
        }
        
        // Flush changes to disk
        await fileHandle.sync();
      } finally {
        // Close file
        await fileHandle.close();
      }
      
      // Delete file
      await fs.unlink(filePath);
    } catch (error) {
      console.error(`Error securely deleting file ${filePath}: ${error}`);
      throw error;
    }
  }
}