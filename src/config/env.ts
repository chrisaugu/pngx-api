import path from "path";
import dotenv from "dotenv";
import { z } from "zod";

type Environment = "development" | "test" | "staging" | "production";

const dotEnvDefault = ".env";
const dotEnvTest = ".env.test";
const dotEnvDevelopment = ".env.development";
const dotEnvProduction = ".env.production";
const dotEnvStaging = ".env.staging";

// const env = process.env.NODE_ENV || "development";

// let envPath;
// if (env === "production") {
//   envPath = path.resolve(process.cwd(), `.env.${env}`);
// } else {
//   envPath = path.resolve(process.cwd(), `.env`);
// }

// const result = dotenv.config({ path: envPath });
dotenv.config();
// if (result.error) {
//   throw result.error;
// }

// const { parsed: envs } = result;

// Load environment variables from .env file
// and get the environment specified
const environment = getEnvironment();

// then load the name of the specific environment file
const envFile = getEnvFile(environment!);

// and the last, re-configure dotenv with environment we send
const envVar = dotenv.config({
  path: path.resolve(process.cwd(), envFile),
});
// dotenv.config();

// Define the environment schema using Zod
const envSchema = z.object({
  PORT: z
    .string()
    .refine((port) => {
      const portNum = parseInt(port, 10);
      return portNum > 0 && portNum < 65536;
    }, "PORT must be a valid port number between 1 and 65535")
    .transform((val) => Number(val))
    .default(5000),
  HOST: z.string(),
  APP_URL: z.string(),
  APP_NAME: z.string(),
  APP_ENV: z
    .enum(["development", "production", "staging", "test"])
    .default("development"),
  NODE_ENV: z
    .enum(["development", "production", "staging", "test"])
    .default("development"),
  DEBUG_MODE: z.string().transform((val) => Boolean(val)),

  DB_URL: z.string().min(1, "DB_URL is required").optional(),
  DB_HOST: z.string().optional(),
  DB_PORT: z
    .string()
    .transform((val) => Number(val))
    .optional(),
  DB_USER: z.string().optional(),
  DB_PASSWORD: z.string().optional(),
  DB_NAME: z.string().optional(),

  REDIS_URL: z.string().optional(),
  REDIS_BACKEND_URL: z.string().optional(),
  REDIS_HOST: z.string().optional(),
  REDIS_PORT: z
    .string()
    .transform((val) => Number(val))
    .optional(),
  REDIS_USER: z.string().optional(),
  REDIS_PASS: z.string().optional(),

  MONGODB_URI: z.string().optional(),
  MONGODB_URI_LOCAL: z.string().optional(),
  MONGODB_URI_REMOTE: z.string().optional(),
  MONGODB_NAME: z.string().optional(),

  SESSION_SECRET: z.string().optional(),
  API_KEY: z.string().optional(),

  MAX_TIME_DIFFERENCE: z
    .string()
    .transform((val) => Number(val))
    .optional(),
  WEBHOOK_TOKEN: z.string().optional(),
  CACHE_DURATION: z.string().optional(),
});

// Infer the TypeScript type from the schema
export type Env = z.infer<typeof envSchema>;

// Validate and parse the environment variables
const parseResult = envSchema.safeParse(process.env);

if (!parseResult.success) {
  console.error(
    "❌ Invalid environment variables:",
    parseResult.error.flatten().fieldErrors,
  );
  throw new Error("Invalid environment variables");
}

// Export the validated environment variables
export const env: Env = parseResult.data;

function getEnvFile(environment: Environment): string {
  switch (environment) {
    case "development":
      return dotEnvDevelopment;
    case "test":
      return dotEnvTest;
    case "staging":
      return dotEnvStaging;
    case "production":
      return dotEnvProduction;
    default:
      return dotEnvDefault;
  }
}

export function getEnvironmentVariable(variable: string): string | undefined {
  return process.env[variable];
}

export function getEnvironment(): Environment | null {
  return getEnvironmentVariable("NODE_ENV") as Environment;
}

// check which environment is set up
export function isDevelopment() {
  return getEnvironment() === "development";
}

export function isTest() {
  return getEnvironment() === "test";
}

export function isProduction() {
  return getEnvironment() === "production";
}

const Env: Record<string, any> = {
  PORT: env.PORT,
  HOST: env.HOST,
  NODE_ENV: env.NODE_ENV,
  redis: {
    broker: env.REDIS_URL,
    backend: env.REDIS_BACKEND_URL,
    url: env.REDIS_URL || "redis://redis:secret@localhost:6379",
    host: env.REDIS_HOST || "localhost",
    port: env.REDIS_PORT || 6379,
    user: env.REDIS_USER || "redis",
    password: env.REDIS_PASS || "secret",
  },
  mongodb: {
    uri: env.MONGODB_URI || "mongodb://localhost:27017/pngx-db",
    remote: env.MONGODB_URI_REMOTE || "mongodb://localhost:27017/pngx-db",
    local: env.MONGODB_URI_LOCAL || "mongodb://localhost:27017/pngx-db",
    name: env.MONGODB_NAME || "pngx-db",
  },
  MAX_TIME_DIFFERENCE: env.MAX_TIME_DIFFERENCE || 60,
  WEBHOOK_TOKEN: env.WEBHOOK_TOKEN,
  CACHE_DURATION: env.CACHE_DURATION,
};

export default Env;
