/**
 * Enhanced logging utility for the frontend
 * Frontend uygulaması için gelişmiş logging sistemi
 */

/**
 * Log entry interface
 * Log kaydı için veri yapısı
 */
export interface LogEntry {
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  timestamp: string;
  context?: any;
  stack?: string;
}

/**
 * Logger sınıfı
 * Singleton pattern ile logging işlemlerini yönetir
 */
export class Logger {
  private static instance: Logger;
  private logs: LogEntry[] = [];
  private maxLogs = 1000;

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private createLogEntry(level: LogEntry['level'], message: string, context?: any): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      stack: level === 'error' ? new Error().stack : undefined
    };
  }

  debug(message: string, context?: any): void {
    const entry = this.createLogEntry('debug', message, context);
    this.addLog(entry);
    console.debug(`[DEBUG] ${message}`, context);
  }

  info(message: string, context?: any): void {
    const entry = this.createLogEntry('info', message, context);
    this.addLog(entry);
    console.info(`[INFO] ${message}`, context);
  }

  warn(message: string, context?: any): void {
    const entry = this.createLogEntry('warn', message, context);
    this.addLog(entry);
    console.warn(`[WARN] ${message}`, context);
  }

  error(message: string, context?: any): void {
    const entry = this.createLogEntry('error', message, context);
    this.addLog(entry);
    console.error(`[ERROR] ${message}`, context);
  }

  private addLog(entry: LogEntry): void {
    this.logs.push(entry);
    
    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // In production, you might want to send logs to a server
    if (import.meta.env.PROD) {
      this.sendToServer(entry);
    }
  }

  private async sendToServer(entry: LogEntry): Promise<void> {
    try {
      // In production, send logs to server
      await fetch('/api/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(entry),
      });
    } catch (error) {
      // Silently fail if server is not available
      console.debug('Failed to send log to server:', error);
    }
  }

  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  clearLogs(): void {
    this.logs = [];
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  downloadLogs(): void {
    const logs = this.exportLogs();
    const blob = new Blob([logs], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frontend-logs-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

// Global logger instance
export const logger = Logger.getInstance();

// Enhanced error logging for API calls
export class ApiLogger {
  private logger = Logger.getInstance();

  logRequest(method: string, url: string, data?: any): void {
    this.logger.info(`API Request: ${method} ${url}`, { data });
  }

  logResponse(method: string, url: string, status: number, data?: any): void {
    this.logger.info(`API Response: ${method} ${url} - ${status}`, { data });
  }

  logError(method: string, url: string, error: any): void {
    this.logger.error(`API Error: ${method} ${url}`, { 
      error: error.message,
      stack: error.stack,
      response: error.response?.data 
    });
  }
}

// Global API logger instance
export const apiLogger = new ApiLogger();
