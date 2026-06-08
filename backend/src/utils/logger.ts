type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  [key: string]: any;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  trace: 0,
  debug: 1,
  info: 2,
  warn: 3,
  error: 4,
  fatal: 5
};

class Logger {
  private level: LogLevel;
  private service: string;

  constructor(service = 'mini-blender', level?: LogLevel) {
    this.service = service;
    this.level = level || (process.env.LOG_LEVEL as LogLevel) || 'info';
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[this.level];
  }

  private formatError(error: Error): object {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
      ...(error as any).code ? { code: (error as any).code } : {}
    };
  }

  private log(level: LogLevel, message: string, meta: Record<string, any> = {}): void {
    if (!this.shouldLog(level)) return;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      service: this.service,
      ...meta
    };

    if (entry.error instanceof Error) {
      entry.error = this.formatError(entry.error);
    }

    const serialized = JSON.stringify(entry);

    switch (level) {
      case 'trace':
      case 'debug':
      case 'info':
        process.stdout.write(`${serialized}\n`);
        break;
      case 'warn':
      case 'error':
      case 'fatal':
        process.stderr.write(`${serialized}\n`);
        break;
    }
  }

  trace(message: string, meta?: Record<string, any>): void {
    this.log('trace', message, meta);
  }

  debug(message: string, meta?: Record<string, any>): void {
    this.log('debug', message, meta);
  }

  info(message: string, meta?: Record<string, any>): void {
    this.log('info', message, meta);
  }

  warn(message: string, meta?: Record<string, any>): void {
    this.log('warn', message, meta);
  }

  error(message: string, meta?: Record<string, any>): void {
    this.log('error', message, meta);
  }

  fatal(message: string, meta?: Record<string, any>): void {
    this.log('fatal', message, meta);
  }

  child(bindings: Record<string, any>): Logger {
    const childLogger = new Logger(this.service, this.level);
    const originalLog = childLogger.log.bind(childLogger);
    childLogger.log = (level: LogLevel, message: string, meta: Record<string, any> = {}) => {
      originalLog(level, message, { ...bindings, ...meta });
    };
    return childLogger;
  }
}

export const logger = new Logger();
