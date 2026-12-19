import { getDb } from "./db";
import {
  createPublication,
  getDraftSnapshot as getDraftSnapshotFromDb,
  getLive as getLiveFromDb,
  getLiveBySlug as getLiveBySlugFromDb,
  provisionTenant,
  restorePublicationToDraft as restoreToDraftInDb,
} from "./provision";
import type {
  EnquiryRow,
  PageRow,
  PublicationRow,
  SiteSnapshot,
  TenantRow,
  Theme,
} from "./types";

export { provisionTenant };

export function getLive(tenantId: number) {
  return getLiveFromDb(getDb(), tenantId);
}

export function getDraftSnapshot(tenantId: number) {
  return getDraftSnapshotFromDb(getDb(), tenantId);
}

export function getLiveBySlug(slug: string) {
  return getLiveBySlugFromDb(getDb(), slug);
}

export function restorePublicationToDraft(tenantId: number, publicationId: number): boolean {
  return restoreToDraftInDb(getDb(), tenantId, publicationId);
}

export function getTenantById(id: number): TenantRow | null {
  return (getDb().prepare(`SELECT * FROM tenants WHERE id = ?`).get(id) as TenantRow | undefined) ?? null;
}

export function getTenantBySlug(slug: string): TenantRow | null {
  return (getDb().prepare(`SELECT * FROM tenants WHERE slug = ?`).get(slug) as TenantRow | undefined) ?? null;
}

export function listTenants(): Array<TenantRow & { owner_name: string; owner_email: string; live_version: number | null }> {
  return getDb()
    .prepare(
      `SELECT t.*, u.name AS owner_name, u.email AS owner_email, p.version AS live_version
       FROM tenants t
       JOIN users u ON u.id = t.owner_id
       LEFT JOIN tenant_live tl ON tl.tenant_id = t.id
       LEFT JOIN publications p ON p.id = tl.publication_id
       ORDER BY t.created_at DESC`
    )
    .all() as Array<TenantRow & { owner_name: string; owner_email: string; live_version: number | null }>;
}

export function getPages(tenantId: number): PageRow[] {
  return getDb()
    .prepare(`SELECT * FROM pages WHERE tenant_id = ? ORDER BY is_home DESC, sort ASC, id ASC`)
    .all(tenantId) as PageRow[];
}

export function getPage(tenantId: number, pageId: number): PageRow | null {
  return (
    (getDb().prepare(`SELECT * FROM pages WHERE tenant_id = ? AND id = ?`).get(tenantId, pageId) as PageRow | undefined) ??
    null
  );
}

export function getPublications(tenantId: number): PublicationRow[] {
  return getDb()
    .prepare(`SELECT * FROM publications WHERE tenant_id = ? ORDER BY version DESC`)
    .all(tenantId) as PublicationRow[];
}

export function getLivePublicationId(tenantId: number): number | null {
  const row = getDb().prepare(`SELECT publication_id FROM tenant_live WHERE tenant_id = ?`).get(tenantId) as
    | { publication_id: number }
    | undefined;
  return row?.publication_id ?? null;
}

export function publishTenant(tenantId: number, note = ""): PublicationRow {
  return createPublication(getDb(), tenantId, note);
}

export function rollbackLive(tenantId: number, publicationId: number): PublicationRow {
  const db = getDb();
  const pub = db
    .prepare(`SELECT * FROM publications WHERE id = ? AND tenant_id = ?`)
    .get(publicationId, tenantId) as PublicationRow | undefined;
  if (!pub) throw new Error("Version not found");
  const row = db.prepare(`SELECT MAX(version) AS v FROM publications WHERE tenant_id = ?`).get(tenantId) as { v: number | null };
  const version = (row.v ?? 0) + 1;
  const info = db
    .prepare(`INSERT INTO publications (tenant_id, version, note, snapshot, created_at) VALUES (?, ?, ?, ?, ?)`)
    .run(tenantId, version, `Rolled back to v${pub.version}`, pub.snapshot, new Date().toISOString());
  const newId = Number(info.lastInsertRowid);
  db.prepare(
    `INSERT INTO tenant_live (tenant_id, publication_id) VALUES (?, ?)
     ON CONFLICT(tenant_id) DO UPDATE SET publication_id = excluded.publication_id`
  ).run(tenantId, newId);
  return db.prepare(`SELECT * FROM publications WHERE id = ?`).get(newId) as PublicationRow;
}

export function updateTheme(tenantId: number, theme: Theme): void {
  getDb().prepare(`UPDATE tenants SET theme = ? WHERE id = ?`).run(JSON.stringify(theme), tenantId);
}

export function getTheme(tenant: TenantRow): Theme {
  return JSON.parse(tenant.theme) as Theme;
}

export function listEnquiries(tenantId: number, status?: string): EnquiryRow[] {
  const db = getDb();
  if (status && ["new", "contacted", "closed"].includes(status)) {
    return db
      .prepare(`SELECT * FROM enquiries WHERE tenant_id = ? AND status = ? ORDER BY created_at DESC`)
      .all(tenantId, status) as EnquiryRow[];
  }
  return db.prepare(`SELECT * FROM enquiries WHERE tenant_id = ? ORDER BY created_at DESC`).all(tenantId) as EnquiryRow[];
}

export function getEnquiryCounts(tenantId: number): { total: number; new: number; contacted: number; closed: number } {
  const rows = getDb()
    .prepare(`SELECT status, COUNT(*) AS n FROM enquiries WHERE tenant_id = ? GROUP BY status`)
    .all(tenantId) as Array<{ status: string; n: number }>;
  const out = { total: 0, new: 0, contacted: 0, closed: 0 };
  for (const r of rows) {
    out.total += r.n;
    if (r.status === "new") out.new = r.n;
    if (r.status === "contacted") out.contacted = r.n;
    if (r.status === "closed") out.closed = r.n;
  }
  return out;
}

export function createEnquiry(input: {
  tenantId: number;
  formName: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string | null;
  data: Record<string, string>;
  pageSlug: string | null;
}): number {
  const info = getDb()
    .prepare(
      `INSERT INTO enquiries (tenant_id, form_name, name, email, phone, message, data, page_slug, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`
    )
    .run(
      input.tenantId,
      input.formName,
      input.name,
      input.email,
      input.phone,
      input.message,
      JSON.stringify(input.data),
      input.pageSlug,
      new Date().toISOString()
    );
  return Number(info.lastInsertRowid);
}

export function updateEnquiryStatus(tenantId: number, id: number, status: string): void {
  if (!["new", "contacted", "closed"].includes(status)) return;
  getDb().prepare(`UPDATE enquiries SET status = ? WHERE id = ? AND tenant_id = ?`).run(status, id, tenantId);
}

export function deleteEnquiry(tenantId: number, id: number): void {
  getDb().prepare(`DELETE FROM enquiries WHERE id = ? AND tenant_id = ?`).run(id, tenantId);
}

export function listNotifications(tenantId: number, limit = 20) {
  return getDb()
    .prepare(`SELECT * FROM notifications WHERE tenant_id = ? ORDER BY created_at DESC LIMIT ?`)
    .all(tenantId, limit) as Array<{ id: number; tenant_id: number; title: string; body: string | null; read: number; created_at: string }>;
}

export function countUnreadNotifications(tenantId: number): number {
  return (
    getDb().prepare(`SELECT COUNT(*) AS n FROM notifications WHERE tenant_id = ? AND read = 0`).get(tenantId) as {
      n: number;
    }
  ).n;
}

export function markNotificationsRead(tenantId: number): void {
  getDb().prepare(`UPDATE notifications SET read = 1 WHERE tenant_id = ?`).run(tenantId);
}

export function getAdminStats() {
  const db = getDb();
  const one = (sql: string, ...args: unknown[]) => (db.prepare(sql).get(...args) as { n: number }).n;
  return {
    tenants: one(`SELECT COUNT(*) AS n FROM tenants`),
    activeTenants: one(`SELECT COUNT(*) AS n FROM tenants WHERE status = 'active'`),
    users: one(`SELECT COUNT(*) AS n FROM users`),
    pages: one(`SELECT COUNT(*) AS n FROM pages`),
    publications: one(`SELECT COUNT(*) AS n FROM publications`),
    enquiries: one(`SELECT COUNT(*) AS n FROM enquiries`),
    records: one(`SELECT COUNT(*) AS n FROM module_records`),
  };
}

export function snapshotSummary(snapshot: SiteSnapshot): { pages: number; sections: number } {
  return {
    pages: snapshot.pages.length,
    sections: snapshot.pages.reduce((sum, p) => sum + p.sections.filter((s) => !s.hidden).length, 0),
  };
}
