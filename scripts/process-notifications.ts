/**
 * Process pending notification outbox rows.
 *
 * Usage: npx tsx scripts/process-notifications.ts
 */
import "dotenv/config";
import { runNotificationOutboxJob } from "../src/lib/jobs/runner";

async function main() {
  const result = await runNotificationOutboxJob({ limit: 50 });
  console.log(JSON.stringify({ runId: result.runId, ok: true }, null, 2));
}

main().catch((err) => {
  console.error("[process-notifications] Failed:", err);
  process.exit(1);
});
