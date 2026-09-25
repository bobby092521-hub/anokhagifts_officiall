import { NextResponse } from "next/server";
import {
  getInstagramFeed,
  parseInstagramUsername,
  syncInstagramFeed,
} from "@/lib/instagram/feed";
import { getPublicSiteSettings } from "@/features/content/queries";

export const dynamic = "force-dynamic";

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7) : "";
  const query = new URL(request.url).searchParams.get("secret") ?? "";
  return bearer === secret || query === secret;
}

export async function GET(request: Request) {
  const settings = await getPublicSiteSettings();
  const username = parseInstagramUsername(settings.social_instagram);
  const wantSync = new URL(request.url).searchParams.get("sync") === "1";

  if (wantSync) {
    if (!authorized(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const feed = await syncInstagramFeed({ username, limit: 6 });
    return NextResponse.json({
      ok: true,
      source: feed.source,
      count: feed.items.length,
      updatedAt: feed.updatedAt,
      username: feed.username,
    });
  }

  const feed = await getInstagramFeed({
    username,
    limit: 6,
    refreshIfStaleHours: 24,
  });
  return NextResponse.json({
    username: feed.username,
    profileUrl: feed.profileUrl,
    updatedAt: feed.updatedAt,
    source: feed.source,
    items: feed.items,
  });
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getPublicSiteSettings();
  const username = parseInstagramUsername(settings.social_instagram);
  const feed = await syncInstagramFeed({ username, limit: 6 });
  return NextResponse.json({
    ok: true,
    source: feed.source,
    count: feed.items.length,
    updatedAt: feed.updatedAt,
    username: feed.username,
  });
}
