import { syncInstagramFeed, getInstagramFeed } from "../src/lib/instagram/feed";

async function main() {
  const synced = await syncInstagramFeed({ username: "anokhagifts", limit: 6 });
  console.log(
    JSON.stringify(
      {
        syncSource: synced.source,
        syncCount: synced.items.length,
        items: synced.items.map((i) => ({
          id: i.id,
          imageUrl: i.imageUrl,
          permalink: i.permalink,
        })),
      },
      null,
      2,
    ),
  );

  const cached = await getInstagramFeed({
    username: "anokhagifts",
    limit: 6,
    refreshIfStaleHours: 999,
  });
  console.log("cacheCount", cached.items.length, "cacheSource", cached.source);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
