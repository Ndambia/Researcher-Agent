/**
 * Local Mode Manager
 * 
 * This class manages the local-only mode functionality, which ensures that
 * all operations are performed locally without sending data to external services.
 */
export class LocalModeManager {
  private localModeEnabled: boolean;
  private allowedOperations: Set<string>;
  
  /**
   * Constructor
   */
  constructor() {
    this.localModeEnabled = false;
    this.allowedOperations = new Set<string>([
      'file_read',
      'file_write',
      'local_model_usage',
      'local_search',
      'local_index'
    ]);
  }
  
  /**
   * Initialize the local mode manager
   */
  public async initialize(): Promise<void> {
    // Nothing to initialize
  }
  
  /**
   * Enable local-only mode
   */
  public enableLocalMode(): void {
    this.localModeEnabled = true;
  }
  
  /**
   * Disable local-only mode
   */
  public disableLocalMode(): void {
    this.localModeEnabled = false;
  }
  
  /**
   * Check if local-only mode is enabled
   */
  public isLocalModeEnabled(): boolean {
    return this.localModeEnabled;
  }
  
  /**
   * Check if an operation is allowed in local-only mode
   * 
   * @param operation Operation to check
   */
  public isOperationAllowed(operation: string): boolean {
    if (!this.localModeEnabled) {
      return true;
    }
    
    return this.allowedOperations.has(operation);
  }
  
  /**
   * Add an allowed operation
   * 
   * @param operation Operation to allow
   */
  public addAllowedOperation(operation: string): void {
    this.allowedOperations.add(operation);
  }
  
  /**
   * Remove an allowed operation
   * 
   * @param operation Operation to disallow
   */
  public removeAllowedOperation(operation: string): void {
    this.allowedOperations.delete(operation);
  }
  
  /**
   * Get all allowed operations
   */
  public getAllowedOperations(): string[] {
    return Array.from(this.allowedOperations);
  }
  
  /**
   * Check if a model provider is allowed in local-only mode
   * 
   * @param provider Model provider to check
   */
  public isModelProviderAllowed(provider: string): boolean {
    if (!this.localModeEnabled) {
      return true;
    }
    
    // Only allow local model providers in local-only mode
    return provider === 'ollama';
  }
  
  /**
   * Check if a data source is allowed in local-only mode
   * 
   * @param source Data source to check
   */
  public isDataSourceAllowed(source: string): boolean {
    if (!this.localModeEnabled) {
      return true;
    }
    
    // Only allow local data sources in local-only mode
    return source === 'local';
  }
}