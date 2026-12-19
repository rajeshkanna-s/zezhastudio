"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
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
  const db = getDb();
  const taken = db.prepare(`SELECT id FROM pages WHERE tenant_id = ? AND slug = ?`).get(tenant.id, slug);
  if (taken) slug = `${slug}-${Date.now().toString(36).slice(-3)}`;
  const order = db.prepare(`SELECT COALESCE(MAX(sort), 0) AS m FROM pages WHERE tenant_id = ?`).get(tenant.id) as { m: number };
  db.prepare(
    `INSERT INTO pages (tenant_id, title, slug, is_home, sort, sections, updated_at) VALUES (?, ?, ?, 0, ?, ?, ?)`
  ).run(tenant.id, title, slug, order.m + 1, JSON.stringify([]), new Date().toISOString());
  revalidatePath("/dashboard/pages");
}

export async function deletePageAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const pageId = Number(formData.get("pageId"));
  if (!pageId) return;
  getDb().prepare(`DELETE FROM pages WHERE id = ? AND tenant_id = ? AND is_home = 0`).run(pageId, tenant.id);
  revalidatePath("/dashboard/pages");
}

export async function makeHomeAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const pageId = Number(formData.get("pageId"));
  if (!pageId) return;
  const db = getDb();
  const page = db.prepare(`SELECT id FROM pages WHERE id = ? AND tenant_id = ?`).get(pageId, tenant.id);
  if (!page) return;
  const work = db.transaction(() => {
    db.prepare(`UPDATE pages SET is_home = 0 WHERE tenant_id = ?`).run(tenant.id);
    db.prepare(`UPDATE pages SET is_home = 1 WHERE id = ? AND tenant_id = ?`).run(pageId, tenant.id);
  });
  work();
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
  const db = getDb();
  const clash = db.prepare(`SELECT id FROM pages WHERE tenant_id = ? AND slug = ? AND id != ?`).get(tenant.id, slug, pageId);
  if (clash) return { ok: false, error: `Another page already uses “${slug}”.` };
  const res = db.prepare(`UPDATE pages SET title = ?, slug = ?, updated_at = ? WHERE id = ? AND tenant_id = ?`).run(
    cleanTitle,
    slug,
    new Date().toISOString(),
    pageId,
    tenant.id
  );
  if (res.changes === 0) return { ok: false, error: "Page not found." };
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
  const clash = getTenantBySlug(slug);
  if (clash && clash.id !== tenant.id) return { error: `The address “${slug}” is already taken.` };

  getDb()
    .prepare(`UPDATE tenants SET name = ?, slug = ?, tagline = ?, phone = ?, email = ?, address = ? WHERE id = ?`)
    .run(name, slug, tagline, phone, email, address, tenant.id);
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

export async function markNotificationsReadAction(): Promise<void> {
  const { tenant } = await requireTenant();
  markNotificationsRead(tenant.id);
  revalidatePath("/dashboard");
}

export async function updateEnquiryStatusAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  updateEnquiryStatus(tenant.id, Number(formData.get("id")), String(formData.get("status") || ""));
  revalidatePath("/dashboard/enquiries");
  revalidatePath("/dashboard");
}

export async function deleteEnquiryAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  deleteEnquiry(tenant.id, Number(formData.get("id")));
  revalidatePath("/dashboard/enquiries");
  revalidatePath("/dashboard");
}

export async function publishFromDashboardAction(formData: FormData): Promise<void> {
  const { tenant } = await requireTenant();
  const note = String(formData.get("note") || "").trim().slice(0, 140);
  try {
    publishTenant(tenant.id, note);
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
    rollbackLive(tenant.id, publicationId);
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
  restorePublicationToDraft(tenant.id, publicationId);
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/pages");
}
