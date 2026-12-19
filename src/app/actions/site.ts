"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { query, queryOne, withTx } from "@/lib/db";
import { requireTenant } from "@/lib/auth";
import {
  deleteEnquiry,
  getTenantBySlug,
  markNotificationsRead,
  publishTenant,
  restorePublicationToDraft,
  rollbackLive,
  updateEnquiryStatus,
} from "@/lib/site";
import { slugify } from "@/lib/utils";

const RESERVED = new Set([
  "www", "builder", "app", "admin", "s", "api", "static", "stock", "icons", "templates",
  "dashboard", "login", "register", "onboarding", "mail", "support", "help", "status",
]);

export async function addPageAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const title = String(formData.get("title") || "").trim().slice(0, 60);
  if (!title) return;
  let slug = slugify(String(formData.get("slug") || "") || title) || `page-${Date.now().toString(36).slice(-4)}`;
  const taken = await queryOne<{ id: number }>(`SELECT id FROM pages WHERE tenant_id = $1 AND slug = $2`, [
    tenant.id,
    slug,
  ]);
  if (taken) slug = `${slug}-${Date.now().toString(36).slice(-3)}`;
  const order = await queryOne<{ m: number }>(`SELECT COALESCE(MAX(sort), 0) AS m FROM pages WHERE tenant_id = $1`, [
    tenant.id,
  ]);
  await query(
    `INSERT INTO pages (tenant_id, title, slug, is_home, sort, sections, updated_at)
     VALUES ($1, $2, $3, 0, $4, $5, $6)`,
    [tenant.id, title, slug, Number(order?.m ?? 0) + 1, JSON.stringify([]), new Date().toISOString()]
  );
  revalidatePath("/dashboard/pages");
}

export async function deletePageAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const pageId = Number(formData.get("pageId"));
  if (!pageId) return;
  await query(`DELETE FROM pages WHERE id = $1 AND tenant_id = $2 AND is_home = 0`, [pageId, tenant.id]);
  revalidatePath("/dashboard/pages");
}

export async function makeHomeAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const pageId = Number(formData.get("pageId"));
  if (!pageId) return;
  const page = await queryOne<{ id: number }>(`SELECT id FROM pages WHERE id = $1 AND tenant_id = $2`, [
    pageId,
    tenant.id,
  ]);
  if (!page) return;
  await withTx(async (tx) => {
    await tx.query(`UPDATE pages SET is_home = 0 WHERE tenant_id = $1`, [tenant.id]);
    await tx.query(`UPDATE pages SET is_home = 1 WHERE id = $1 AND tenant_id = $2`, [pageId, tenant.id]);
  });
  revalidatePath("/dashboard/pages");
}

export async function updatePageMetaAction(
  pageId: number,
  title: string,
  slugRaw: string
): Promise<{ ok: boolean; error?: string; slug?: string }> {
  const { tenant } = await requireTenant();
  const cleanTitle = title.trim().slice(0, 60);
  const slug = slugify(slugRaw);
  if (!cleanTitle) return { ok: false, error: "Page title is required." };
  if (!slug) return { ok: false, error: "Page URL slug is required." };
  const clash = await queryOne<{ id: number }>(
    `SELECT id FROM pages WHERE tenant_id = $1 AND slug = $2 AND id != $3`,
    [tenant.id, slug, pageId]
  );
  if (clash) return { ok: false, error: `Another page already uses “${slug}”.` };
  const res = await query(
    `UPDATE pages SET title = $1, slug = $2, updated_at = $3 WHERE id = $4 AND tenant_id = $5`,
    [cleanTitle, slug, new Date().toISOString(), pageId, tenant.id]
  );
  if ((res.rowCount ?? 0) === 0) return { ok: false, error: "Page not found." };
  revalidatePath("/dashboard/pages");
  return { ok: true, slug };
}

export interface SettingsState {
  ok?: boolean;
  error?: string;
}

export async function updateSiteSettingsAction(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const { tenant } = await requireTenant();
  const name = String(formData.get("name") || "").trim().slice(0, 80);
  const slug = slugify(String(formData.get("slug") || ""));
  const tagline = String(formData.get("tagline") || "").trim().slice(0, 160);
  const phone = String(formData.get("phone") || "").trim().slice(0, 40);
  const email = String(formData.get("contactEmail") || "").trim().slice(0, 120);
  const address = String(formData.get("address") || "").trim().slice(0, 240);

  if (name.length < 2) return { error: "Business name must be at least 2 characters." };
  if (slug.length < 3) return { error: "Site address must be at least 3 characters." };
  if (slug.length > 48) return { error: "Site address is too long." };
  if (RESERVED.has(slug)) return { error: `“${slug}” is reserved. Pick another address.` };
  const clash = await getTenantBySlug(slug);
  if (clash && clash.id !== tenant.id) return { error: `The address “${slug}” is already taken.` };

  await query(
    `UPDATE tenants SET name = $1, slug = $2, tagline = $3, phone = $4, email = $5, address = $6 WHERE id = $7`,
    [name, slug, tagline, phone, email, address, tenant.id]
  );
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

export async function markNotificationsReadAction(): Promise<void> {
  const { tenant } = await requireTenant();
  await markNotificationsRead(tenant.id);
  revalidatePath("/dashboard");
}

export async function updateEnquiryStatusAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  await updateEnquiryStatus(tenant.id, Number(formData.get("id")), String(formData.get("status") || ""));
  revalidatePath("/dashboard/enquiries");
  revalidatePath("/dashboard");
}

export async function deleteEnquiryAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  await deleteEnquiry(tenant.id, Number(formData.get("id")));
  revalidatePath("/dashboard/enquiries");
  revalidatePath("/dashboard");
}

export async function publishFromDashboardAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const note = String(formData.get("note") || "").trim().slice(0, 140);
  try {
    await publishTenant(tenant.id, note);
  } catch {
    // Validation errors are surfaced on the publish page itself.
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/publish");
}

export async function rollbackAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const publicationId = Number(formData.get("publicationId"));
  if (!publicationId) return;
  try {
    await rollbackLive(tenant.id, publicationId);
  } catch {
    // ignore invalid id
  }
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/publish");
}

export async function restoreDraftAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const publicationId = Number(formData.get("publicationId"));
  if (!publicationId) return;
  await restorePublicationToDraft(tenant.id, publicationId);
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/pages");
}
