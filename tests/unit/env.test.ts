import { describe, expect, it } from "vitest";
import { validateServerEnv, assertTestDatabaseUrl } from "@/lib/env/server";

describe("environment validation", () => {
  it("accepts a valid mysql DATABASE_URL", () => {
    const env = validateServerEnv({
      DATABASE_URL: "mysql://root@127.0.0.1:3306/anokhagift_db",
      NODE_ENV: "development",
    });
    expect(env.DATABASE_URL).toContain("anokhagift_db");
  });

  it("rejects missing DATABASE_URL", () => {
    expect(() =>
      validateServerEnv({
        NODE_ENV: "development",
      } as NodeJS.ProcessEnv),
    ).toThrow(/DATABASE_URL/);
  });

  it("refuses destructive tests against development database", () => {
    expect(() =>
      assertTestDatabaseUrl("mysql://root@127.0.0.1:3306/anokhagift_db"),
    ).toThrow(/anokhagift_test_db/);
  });
});
