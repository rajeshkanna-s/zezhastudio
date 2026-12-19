import { getStore } from "@netlify/blobs";

export function getMediaStore() {
  const ctx = (process.env.CONTEXT || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
  const name = !ctx || ctx === "production" ? "zezha-media" : `zezha-media-${ctx}`.slice(0, 64);
  return getStore({ name, consistency: "strong" });
}
