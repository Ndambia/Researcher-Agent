import * as crypto from 'crypto';

/**
 * Encryption Service
 * 
 * This service provides encryption and decryption capabilities for sensitive data.
 * It uses AES-256-GCM encryption for secure data protection.
 */
export class EncryptionService {
  private keys: Map<string, Buffer>;
  private algorithm: string = 'aes-256-gcm';
  
  /**
   * Constructor
   */
  constructor() {
    this.keys = new Map<string, Buffer>();
  }
  
  /**
   * Initialize the encryption service
   */
  public async initialize(): Promise<void> {
    // Generate a default key if none exists
    if (this.keys.size === 0) {
      this.generateKey('default');
    }
  }
  
  /**
   * Generate a new encryption key
   * 
   * @param keyId ID for the new key
   */
  public generateKey(keyId: string): string {
    // Generate a random 32-byte key (256 bits)
    const key = crypto.randomBytes(32);
    this.keys.set(keyId, key);
    
    // Return the key as a hex string
    return key.toString('hex');
  }
  
  /**
   * Import an existing key
   * 
   * @param keyId ID for the key
   * @param keyHex Key as a hex string
   */
  public importKey(keyId: string, keyHex: string): void {
    const key = Buffer.from(keyHex, 'hex');
    this.keys.set(keyId, key);
  }
  
  /**
   * Export a key
   * 
   * @param keyId ID of the key to export
   */
  public exportKey(keyId: string): string | undefined {
    const key = this.keys.get(keyId);
    if (!key) {
      return undefined;
    }
    
    return key.toString('hex');
  }
  
  /**
   * Encrypt data
   * 
   * @param data Data to encrypt
   * @param keyId ID of the key to use
   */
  public encrypt(data: string, keyId: string): { encryptedData: string; iv: string } {
    const key = this.keys.get(keyId);
    if (!key) {
      throw new Error(`Key not found: ${keyId}`);
    }
    
    // Generate a random initialization vector
    const iv = crypto.randomBytes(16);
    
    // Create cipher
    const cipher = crypto.createCipheriv(this.algorithm, key, iv) as crypto.CipherGCM;
    
    // Encrypt data
    let encryptedData = cipher.update(data, 'utf8', 'hex');
    encryptedData += cipher.final('hex');
    
    // Get authentication tag
    const authTag = cipher.getAuthTag();
    
    // Combine encrypted data and authentication tag
    const combinedData = encryptedData + ':' + authTag.toString('hex');
    
    return {
      encryptedData: combinedData,
      iv: iv.toString('hex')
    };
  }
  
  /**
   * Decrypt data
   * 
   * @param encryptedData Encrypted data
   * @param iv Initialization vector
   * @param keyId ID of the key to use
   */
  public decrypt(encryptedData: string, iv: string, keyId: string): string {
    const key = this.keys.get(keyId);
    if (!key) {
      throw new Error(`Key not found: ${keyId}`);
    }
    
    // Split encrypted data and authentication tag
    const parts = encryptedData.split(':');
    if (parts.length !== 2) {
      throw new Error('Invalid encrypted data format');
    }
    
    const encryptedText = parts[0];
    const authTag = Buffer.from(parts[1], 'hex');
    
    // Create decipher
    const decipher = crypto.createDecipheriv(
      this.algorithm,
      key,
      Buffer.from(iv, 'hex')
    ) as crypto.DecipherGCM;
    
    // Set authentication tag
    decipher.setAuthTag(authTag);
    
    // Decrypt data
    let decryptedData = decipher.update(encryptedText, 'hex', 'utf8');
    decryptedData += decipher.final('utf8');
    
    return decryptedData;
  }
  
  /**
   * Check if a key exists
   * 
   * @param keyId ID of the key to check
   */
  public hasKey(keyId: string): boolean {
    return this.keys.has(keyId);
  }
  
  /**
   * Delete a key
   * 
   * @param keyId ID of the key to delete
   */
  public deleteKey(keyId: string): boolean {
    return this.keys.delete(keyId);
  }
  
  /**
   * Get all key IDs
   */
  public getKeyIds(): string[] {
    return Array.from(this.keys.keys());
  }
  
  /**
   * Generate a secure hash of data
   * 
   * @param data Data to hash
   */
  public hash(data: string): string {
    return crypto
      .createHash('sha256')
      .update(data)
      .digest('hex');
  }
}