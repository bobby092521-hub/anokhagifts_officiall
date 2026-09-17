import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine(
      (value) => value.startsWith("mysql://"),
      "DATABASE_URL must be a mysql:// connection string",
    ),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  SEED_ADMIN_EMAIL: z.string().email().optional().or(z.literal("")),
  SEED_ADMIN_PASSWORD: z.string().optional().or(z.literal("")),
  DATABASE_URL_TEST: z.string().optional().or(z.literal("")),
});

export type ServerEnv = z.infer<typeof envSchema>;

export function validateServerEnv(
  source: NodeJS.ProcessEnv = process.env,
): ServerEnv {
  const parsed = envSchema.safeParse({
    DATABASE_URL: source.DATABASE_URL,
    NODE_ENV: source.NODE_ENV ?? "development",
    SEED_ADMIN_EMAIL: source.SEED_ADMIN_EMAIL ?? "",
    SEED_ADMIN_PASSWORD: source.SEED_ADMIN_PASSWORD ?? "",
    DATABASE_URL_TEST: source.DATABASE_URL_TEST ?? "",
  });

  if (!parsed.success) {
    const message = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid server environment: ${message}`);
  }

  return parsed.data;
}

export function assertTestDatabaseUrl(url: string | undefined): string {
  if (!url) {
    throw new Error("DATABASE_URL_TEST is required for database integration tests");
  }
  if (url.includes("anokhagift_db") && !url.includes("anokhagift_test_db")) {
    throw new Error(
      "Refusing to run destructive tests against anokhagift_db. Use anokhagift_test_db.",
    );
  }
  if (!url.includes("anokhagift_test_db") && !url.includes("_test")) {
    throw new Error(
      "DATABASE_URL_TEST must target a dedicated test database (recommended: anokhagift_test_db).",
    );
  }
  return url;
}
