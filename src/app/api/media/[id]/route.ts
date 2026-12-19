import { queryOne } from "@/lib/db";
import { getMediaStore } from "@/lib/mediaStore";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const mediaId = Number(id);
  if (!Number.isFinite(mediaId) || mediaId <= 0) return new Response("Not found", { status: 404 });

  const row = await queryOne<{ mime: string; blob_key: string; filename: string | null }>(
    `SELECT mime, blob_key, filename FROM media WHERE id = $1`,
    [mediaId]
  );
  if (!row) return new Response("Not found", { status: 404 });

  const store = getMediaStore();
  const data = await store.get(row.blob_key, { type: "arrayBuffer" });
  if (data === null) return new Response("Not found", { status: 404 });

  const body = new Uint8Array(data);
  const safeName = (row.filename || "media").replace(/[^\w.\-]+/g, "_");
  return new Response(body, {
    headers: {
      "content-type": row.mime,
      "content-length": String(body.byteLength),
      "cache-control": "public, max-age=31536000, immutable",
      "content-disposition": `inline; filename="${safeName}"`,
    },
  });
}
