type LogLevel = "info" | "warn" | "error";
type LogContext = Record<string, unknown>;

/** Server-side logging: readable in development, one JSON line in production. */
function log(level: LogLevel, message: string, context?: LogContext) {
  if (process.env.NODE_ENV === "development") {
    console.log(`[${level.toUpperCase()}]`, message, context ?? "");
    return;
  }
  const timestamp = new Date().toISOString();
  console.log(JSON.stringify({ timestamp, level, message, ...context }));
}

export const logger = {
  info: (message: string, context?: LogContext) =>
    log("info", message, context),
  warn: (message: string, context?: LogContext) =>
    log("warn", message, context),
  error: (message: string, error?: Error) =>
    log("error", message, {
      error: error && {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
    }),
};
