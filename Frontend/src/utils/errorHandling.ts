/**
 * Enhanced error handling utilities for the frontend
 */

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: any;
  timestamp?: string;
}

export interface NetworkError {
  type: 'NETWORK_ERROR' | 'TIMEOUT_ERROR' | 'OFFLINE_ERROR' | 'SERVER_ERROR';
  message: string;
  retryable: boolean;
  retryAfter?: number;
}

/**
 * Enhanced error handler for API calls
 */
export class ErrorHandler {
  private static instance: ErrorHandler;
  private retryAttempts: Map<string, number> = new Map();
  private maxRetries = 3;

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  /**
   * Handle API errors with retry logic
   */
  async handleApiError(error: any, operation: string): Promise<ApiError> {
    const apiError: ApiError = {
      message: error.message || 'Unknown error occurred',
      status: error.response?.status,
      code: error.code,
      details: error.response?.data,
      timestamp: new Date().toISOString()
    };

    // Log error for debugging
    console.error(`API Error in ${operation}:`, {
      error: apiError,
      originalError: error,
      stack: error.stack
    });

    // Check if error is retryable
    if (this.isRetryableError(error)) {
      const retryKey = `${operation}_${apiError.status}`;
      const attempts = this.retryAttempts.get(retryKey) || 0;
      
      if (attempts < this.maxRetries) {
        this.retryAttempts.set(retryKey, attempts + 1);
        
        // Exponential backoff
        const delay = Math.pow(2, attempts) * 1000;
        await this.delay(delay);
        
        throw new RetryableError(apiError, delay);
      }
    }

    return apiError;
  }

  /**
   * Handle network errors
   */
  handleNetworkError(error: any): NetworkError {
    if (!navigator.onLine) {
      return {
        type: 'OFFLINE_ERROR',
        message: 'You are currently offline. Please check your internet connection.',
        retryable: true
      };
    }

    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return {
        type: 'TIMEOUT_ERROR',
        message: 'Request timed out. Please try again.',
        retryable: true,
        retryAfter: 5
      };
    }

    if (error.response?.status >= 500) {
      return {
        type: 'SERVER_ERROR',
        message: 'Server error occurred. Please try again later.',
        retryable: true,
        retryAfter: 30
      };
    }

    return {
      type: 'NETWORK_ERROR',
      message: 'Network error occurred. Please check your connection.',
      retryable: true
    };
  }

  /**
   * Check if error is retryable
   */
  private isRetryableError(error: any): boolean {
    // Network errors
    if (!error.response && error.request) return true;
    
    // Server errors (5xx)
    if (error.response?.status >= 500) return true;
    
    // Rate limiting
    if (error.response?.status === 429) return true;
    
    // Timeout errors
    if (error.code === 'ECONNABORTED') return true;
    
    return false;
  }

  /**
   * Delay utility
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Reset retry attempts for an operation
   */
  resetRetryAttempts(operation: string): void {
    this.retryAttempts.delete(operation);
  }

  /**
   * Clear all retry attempts
   */
  clearAllRetryAttempts(): void {
    this.retryAttempts.clear();
  }
}

/**
 * Custom error classes
 */
export class RetryableError extends Error {
  public apiError: ApiError;
  public retryAfter: number;

  constructor(apiError: ApiError, retryAfter: number) {
    super(`Retryable error: ${apiError.message}`);
    this.name = 'RetryableError';
    this.apiError = apiError;
    this.retryAfter = retryAfter;
  }
}

export class OfflineError extends Error {
  constructor() {
    super('You are currently offline. Please check your internet connection.');
    this.name = 'OfflineError';
  }
}

export class TimeoutError extends Error {
  public timeout: number;

  constructor(timeout: number) {
    super(`Request timed out after ${timeout}ms`);
    this.name = 'TimeoutError';
    this.timeout = timeout;
  }
}

/**
 * Enhanced API service with better error handling
 */
export class EnhancedApiService {
  private errorHandler = ErrorHandler.getInstance();

  /**
   * Make API request with enhanced error handling
   */
  async request<T>(
    operation: () => Promise<T>,
    operationName: string,
    options: {
      retries?: number;
      timeout?: number;
      offlineCheck?: boolean;
    } = {}
  ): Promise<T> {
    const { retries = 3, timeout = 30000, offlineCheck = true } = options;

    // Check if offline
    if (offlineCheck && !navigator.onLine) {
      throw new OfflineError();
    }

    let lastError: any;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        // Set timeout if specified
        if (timeout > 0) {
          return await Promise.race([
            operation(),
            this.timeoutPromise(timeout)
          ]);
        }

        return await operation();
      } catch (error) {
        lastError = error;

        // Handle different error types
        if (error instanceof RetryableError) {
          if (attempt < retries) {
            console.warn(`Retry ${attempt}/${retries} for ${operationName}:`, error.message);
            await this.delay(error.retryAfter);
            continue;
          }
        }

        if (error instanceof OfflineError) {
          throw error;
        }

        // Handle API errors
        if ((error as any).response || (error as any).request) {
          const apiError = await this.errorHandler.handleApiError(error, operationName);
          throw apiError;
        }

        // Handle network errors
        const networkError = this.errorHandler.handleNetworkError(error);
        if (networkError.retryable && attempt < retries) {
          console.warn(`Network error, retrying ${attempt}/${retries}:`, networkError.message);
          await this.delay(networkError.retryAfter || 1000);
          continue;
        }

        throw error;
      }
    }

    throw lastError;
  }

  /**
   * Timeout promise
   */
  private timeoutPromise(ms: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => reject(new TimeoutError(ms)), ms);
    });
  }

  /**
   * Delay utility
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Global error handler for unhandled errors
 */
export class GlobalErrorHandler {
  private static instance: GlobalErrorHandler;

  static getInstance(): GlobalErrorHandler {
    if (!GlobalErrorHandler.instance) {
      GlobalErrorHandler.instance = new GlobalErrorHandler();
    }
    return GlobalErrorHandler.instance;
  }

  /**
   * Initialize global error handling
   */
  initialize(): void {
    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
      this.logError('Unhandled Promise Rejection', event.reason);
    });

    // Handle uncaught errors
    window.addEventListener('error', (event) => {
      console.error('Uncaught error:', event.error);
      this.logError('Uncaught Error', event.error);
    });
  }

  /**
   * Log error with context
   */
  private logError(type: string, error: any): void {
    const errorInfo = {
      type,
      message: error?.message || 'Unknown error',
      stack: error?.stack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    // In production, you might want to send this to a logging service
    console.error('Error logged:', errorInfo);
  }
}

// Initialize global error handler
const globalErrorHandler = GlobalErrorHandler.getInstance();
globalErrorHandler.initialize();
