enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  metadata?: Record<string, unknown>;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development';

  private log(level: LogLevel, message: string, metadata?: Record<string, unknown>) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(metadata && { metadata }),
    };

    const output = this.isDevelopment
      ? this.formatDevOutput(entry)
      : JSON.stringify(entry);

    if (level === LogLevel.ERROR) {
      console.error(output);
    } else {
      console.log(output);
    }
  }

  private formatDevOutput(entry: LogEntry): string {
    const { timestamp, level, message, metadata } = entry;
    const time = new Date(timestamp).toLocaleTimeString();
    const meta = metadata ? ` ${JSON.stringify(metadata)}` : '';
    return `[${time}] ${level}: ${message}${meta}`;
  }

  info(message: string, metadata?: Record<string, unknown>) {
    this.log(LogLevel.INFO, message, metadata);
  }

  warn(message: string, metadata?: Record<string, unknown>) {
    this.log(LogLevel.WARN, message, metadata);
  }

  error(message: string, error?: unknown, metadata?: Record<string, unknown>) {
    const errorInfo = error instanceof Error
      ? { errorMessage: error.message, errorStack: error.stack }
      : { error: String(error) };
    this.log(LogLevel.ERROR, message, { ...errorInfo, ...metadata });
  }

  debug(message: string, metadata?: Record<string, unknown>) {
    if (this.isDevelopment) {
      this.log(LogLevel.DEBUG, message, metadata);
    }
  }
}

export const logger = new Logger();
