/**
 * Expire stale inventory reservations.
 *
 * Usage: npx tsx scripts/inventory-expire.ts
 */
import "dotenv/config";
import { runInventoryExpiryJob } from "../src/lib/jobs/runner";

async function main() {
  const result = await runInventoryExpiryJob();
  console.log(JSON.stringify({ runId: result.runId, ok: true }, null, 2));
}

main().catch((err) => {
  console.error("[inventory-expire] Failed:", err);
  process.exit(1);
});
