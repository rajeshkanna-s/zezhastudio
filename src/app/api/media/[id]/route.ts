import { getDb } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const mediaId = Number(id);
  if (!Number.isFinite(mediaId)) return new Response("Not found", { status: 404 });
  const row = getDb()
    .prepare(`SELECT mime, data, filename FROM media WHERE id = ?`)
    .get(mediaId) as { mime: string; data: Buffer; filename: string } | undefined;
  if (!row) return new Response("Not found", { status: 404 });
  const body = new Uint8Array(row.data);
  return new Response(body, {
    headers: {
      "content-type": row.mime,
      "content-length": String(body.byteLength),
      "cache-control": "public, max-age=31536000, immutable",
      "content-disposition": `inline; filename="${row.filename.replace(/[^\w.\-]+/g, "_")}"`,
    },
  });
}
