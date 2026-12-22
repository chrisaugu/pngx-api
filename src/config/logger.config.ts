import "winston-daily-rotate-file";
import pino from "pino";
import chalk from "chalk";
import { format, transports, config, addColors } from "winston";
import path from "node:path";
import fs from "node:fs";

const logsDirectory = path.resolve(process.cwd(), "logs");
fs.mkdirSync(logsDirectory, { recursive: true });

const consoleFormat = format.printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level.toString()}]: ${stack || message}`;
});

// Custom log format for files (more detailed)
const fileFormat = format.printf(
  ({ level, message, timestamp, stack, ...metadata }) => {
    let msg = `${timestamp} [${level.toUpperCase()}]: ${stack || message}`;
    if (Object.keys(metadata).length > 0) {
      msg += ` | ${JSON.stringify(metadata)}`;
    }
    return msg;
  },
);

// Define log levels
const customLevels = {
  levels: {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    verbose: 4,
    debug: 5,
  },
  colors: {
    critical: "red",
    error: "red",
    warn: "yellow",
    info: "green",
    debug: "blue",
  },
};

const winstonConfig = {
  levels: customLevels.levels, //config.syslog.levels,
  level: process.env.LOG_LEVEL || "debug",
  transports: [
    new transports.Console({
      format: format.combine(
        format.colorize(),
        format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        format.errors({ stack: true }),
        consoleFormat,
      ),
    }),
    // Error log (only errors)
    new transports.File({
      filename: path.join(logsDirectory, "error.log"),
      level: "error",
      format: format.combine(
        format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        format.errors({ stack: true }),
        fileFormat,
      ),
    }),
    // new transports.File({ filename: "./logs/combined.log" }),
    // Daily rotating file transport
    new transports.DailyRotateFile({
      filename: path.join(logsDirectory, "application-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      zippedArchive: true,
      maxSize: "20m",
      maxFiles: "14d",
      format: format.combine(
        format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        format.errors({ stack: true }),
        fileFormat,
      ),
    }),
  ],
  exitOnError: false,
  format: format.combine(
    format.colorize(/*{ all: true }*/),
    format.timestamp(),
    format.errors({ stack: true }),
    format.json(),
    // format.cli(),
    // format.align(),
    format.printf(
      (info) => `[${info.timestamp}] ${info.level}: ${info.message}`,
    ),
  ),
  exceptionHandlers: [
    new transports.File({
      filename: path.join(logsDirectory, "exception.log"),
    }),
  ],
  rejectionHandlers: [
    new transports.File({
      filename: path.join(logsDirectory, "rejections.log"),
    }),
  ],
};
addColors(customLevels.colors);

const apiUsageConfig = {
  level: "info",
  format: format.combine(
    format.colorize(),
    format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    // format.errors({ stack: true }),
    // format.json(),
    format.printf(
      (info) => `${info.timestamp} [${info.level}]: ${info.message}`,
    ),
  ),
  transports: [
    new transports.Console({
      // format: format.combine(
      //   format.colorize(),
      //   format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
      //   format.errors({ stack: true }),
      //   consoleFormat
      // ),
    }),
    new transports.File({
      filename: path.join(logsDirectory, "api-usage.log"),
    }),
  ],
};

const pinoConfig = {
  level: process.env.LOG_LEVEL || "debug",
  transport: {
    // target: "./pino-pretty-transport.js",
    target: "pino-pretty",
    options: {
      colorize: true,
      translateTime: "SYS:standard",
      ignore: "pid,hostname",
    },
  },
  serializers: {
    err: pino.stdSerializers.err,
  },
};

export { winstonConfig, pinoConfig, apiUsageConfig };
