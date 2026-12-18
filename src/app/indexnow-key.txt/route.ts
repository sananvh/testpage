import { indexNowKey } from "@/lib/indexnow";

export const dynamic = "force-dynamic";

/** IndexNow ownership file: its content must equal the key sent with each notification. */
export function GET() {
  const key = indexNowKey();
  if (!key) return new Response("Not found", { status: 404 });
  return new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
