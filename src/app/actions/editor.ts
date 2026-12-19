"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { requireTenant } from "@/lib/auth";
import { normalizeSection } from "@/lib/sections";
import { sanitizeTheme } from "@/lib/theme";
import { getPage, getTheme, publishTenant, updateTheme } from "@/lib/site";
import type { Section, TenantRow } from "@/lib/types";

export async function savePageAction(pageId: number, sections: unknown): Promise<{ ok: boolean; error?: string }> {
  try {
    const { tenant } = await requireTenant();
    const page = getPage(tenant.id, pageId);
    if (!page) return { ok: false, error: "Page not found." };
    const clean: Section[] = Array.isArray(sections) ? sections.slice(0, 60).map(normalizeSection) : [];
    getDb()
      .prepare(`UPDATE pages SET sections = ?, updated_at = ? WHERE id = ? AND tenant_id = ?`)
      .run(JSON.stringify(clean), new Date().toISOString(), pageId, tenant.id);
    return { ok: true };
  } catch (err) {
    console.error("savePageAction", err);
    return { ok: false, error: "Could not save your changes." };
  }
}

export async function saveThemeAction(theme: unknown): Promise<{ ok: boolean; error?: string }> {
  try {
    const { tenant } = await requireTenant();
    const fallback = getTheme(tenant as TenantRow);
    updateTheme(tenant.id, sanitizeTheme(theme, fallback));
    return { ok: true };
  } catch (err) {
    console.error("saveThemeAction", err);
    return { ok: false, error: "Could not save the theme." };
  }
}

export async function publishAction(note?: string): Promise<{ ok: boolean; version?: number; error?: string }> {
  try {
    const { tenant } = await requireTenant();
    const pub = publishTenant(tenant.id, (note || "").trim().slice(0, 140));
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/publish");
    return { ok: true, version: pub.version };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not publish." };
  }
}

export async function uploadMediaAction(formData: FormData): Promise<{ ok: boolean; url?: string; error?: string }> {
  try {
    const { tenant } = await requireTenant();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose an image to upload." };
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
    if (!allowed.includes(file.type)) return { ok: false, error: "Please upload a JPG, PNG, WebP, GIF or AVIF image." };
    if (file.size > 4 * 1024 * 1024) return { ok: false, error: "Images must be 4 MB or smaller." };
    const buf = Buffer.from(await file.arrayBuffer());
    const info = getDb()
      .prepare(`INSERT INTO media (tenant_id, filename, mime, size, data, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
      .run(tenant.id, file.name.slice(0, 120) || "image", file.type, buf.length, buf, new Date().toISOString());
    return { ok: true, url: `/api/media/${Number(info.lastInsertRowid)}` };
  } catch (err) {
    console.error("uploadMediaAction", err);
    return { ok: false, error: "Upload failed. Please try again." };
  }
}

export async function listMediaAction(): Promise<Array<{ id: number; filename: string; url: string }>> {
  try {
    const { tenant } = await requireTenant();
    const rows = getDb()
      .prepare(`SELECT id, filename FROM media WHERE tenant_id = ? ORDER BY id DESC LIMIT 24`)
      .all(tenant.id) as Array<{ id: number; filename: string }>;
    return rows.map((r) => ({ id: r.id, filename: r.filename, url: `/api/media/${r.id}` }));
  } catch {
    return [];
  }
}
