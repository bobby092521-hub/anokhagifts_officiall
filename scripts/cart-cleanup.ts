/**
 * Cart lifecycle maintenance — expire carts, mark abandoned, prune stale uploads/previews.
 *
 * Usage:
 *   npx tsx scripts/cart-cleanup.ts
 *   npx tsx scripts/cart-cleanup.ts --dry-run
 */
import "dotenv/config";
import { runCartLifecycle } from "../src/lib/cart/lifecycle";

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const result = await runCartLifecycle({ dryRun });
  console.log(
    JSON.stringify(
      {
        ...result,
        note: dryRun
          ? "Dry run — no database or filesystem mutations applied."
          : "Lifecycle batch completed.",
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error("[cart-cleanup] Failed:", err);
  process.exit(1);
});
