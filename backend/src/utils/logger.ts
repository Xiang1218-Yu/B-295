type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  [key: string]: unknown;
}

function formatLog(level: LogLevel, message: string, meta?: Record<string, unknown>): string {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta,
  };
  return JSON.stringify(entry);
}

export const logger = {
  info: (message: string, meta?: Record<string, unknown>) => {
    process.stdout.write(formatLog('info', message, meta) + '\n');
  },
  warn: (message: string, meta?: Record<string, unknown>) => {
    process.stdout.write(formatLog('warn', message, meta) + '\n');
  },
  error: (message: string, meta?: Record<string, unknown>) => {
    process.stderr.write(formatLog('error', message, meta) + '\n');
  },
  debug: (message: string, meta?: Record<string, unknown>) => {
    if (process.env.LOG_LEVEL === 'debug') {
      process.stdout.write(formatLog('debug', message, meta) + '\n');
    }
  },
};
