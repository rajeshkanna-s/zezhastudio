import { ensureSeeded, query, queryOne, withTx } from "./db";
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

export async function getLive(tenantId: number) {
  return withTx((tx) => getLiveFromDb(tx, tenantId));
}

export async function getDraftSnapshot(tenantId: number) {
  return withTx((tx) => getDraftSnapshotFromDb(tx, tenantId));
}

export async function getLiveBySlug(slug: string) {
  await ensureSeeded();
  return withTx((tx) => getLiveBySlugFromDb(tx, slug), { skipSeed: true });
}

export async function restorePublicationToDraft(tenantId: number, publicationId: number): Promise<boolean> {
  return withTx((tx) => restoreToDraftInDb(tx, tenantId, publicationId));
}

export async function getTenantById(id: number): Promise<TenantRow | null> {
  return queryOne<TenantRow>(`SELECT * FROM tenants WHERE id = $1`, [id]);
}

export async function getTenantBySlug(slug: string): Promise<TenantRow | null> {
  return queryOne<TenantRow>(`SELECT * FROM tenants WHERE slug = $1`, [slug]);
}

export async function listTenants(): Promise<
  Array<TenantRow & { owner_name: string; owner_email: string; live_version: number | null }>
> {
  const res = await query<TenantRow & { owner_name: string; owner_email: string; live_version: number | null }>(
    `SELECT t.*, u.name AS owner_name, u.email AS owner_email, p.version AS live_version
     FROM tenants t
     JOIN users u ON u.id = t.owner_id
     LEFT JOIN tenant_live tl ON tl.tenant_id = t.id
     LEFT JOIN publications p ON p.id = tl.publication_id
     ORDER BY t.created_at DESC`
  );
  return res.rows;
}

export async function getPages(tenantId: number): Promise<PageRow[]> {
  const res = await query<PageRow>(
    `SELECT * FROM pages WHERE tenant_id = $1 ORDER BY is_home DESC, sort ASC, id ASC`,
    [tenantId]
  );
  return res.rows;
}

export async function getPage(tenantId: number, pageId: number): Promise<PageRow | null> {
  return queryOne<PageRow>(`SELECT * FROM pages WHERE tenant_id = $1 AND id = $2`, [tenantId, pageId]);
}

export async function getPublications(tenantId: number): Promise<PublicationRow[]> {
  const res = await query<PublicationRow>(`SELECT * FROM publications WHERE tenant_id = $1 ORDER BY version DESC`, [
    tenantId,
  ]);
  return res.rows;
}

export async function getLivePublicationId(tenantId: number): Promise<number | null> {
  const row = await queryOne<{ publication_id: number }>(
    `SELECT publication_id FROM tenant_live WHERE tenant_id = $1`,
    [tenantId]
  );
  return row ? Number(row.publication_id) : null;
}

export async function publishTenant(tenantId: number, note = ""): Promise<PublicationRow> {
  return withTx((tx) => createPublication(tx, tenantId, note));
}

export async function rollbackLive(tenantId: number, publicationId: number): Promise<PublicationRow> {
  return withTx(async (tx) => {
    const pubRes = await tx.query<PublicationRow>(
      `SELECT * FROM publications WHERE id = $1 AND tenant_id = $2`,
      [publicationId, tenantId]
    );
    const pub = pubRes.rows[0];
    if (!pub) throw new Error("Version not found");
    const verRes = await tx.query<{ v: number | null }>(`SELECT MAX(version) AS v FROM publications WHERE tenant_id = $1`, [
      tenantId,
    ]);
    const version = Number(verRes.rows[0]?.v ?? 0) + 1;
    const inserted = await tx.query<PublicationRow>(
      `INSERT INTO publications (tenant_id, version, note, snapshot, created_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [tenantId, version, `Rolled back to v${pub.version}`, pub.snapshot, new Date().toISOString()]
    );
    const created = inserted.rows[0]!;
    await tx.query(
      `INSERT INTO tenant_live (tenant_id, publication_id) VALUES ($1, $2)
       ON CONFLICT (tenant_id) DO UPDATE SET publication_id = EXCLUDED.publication_id`,
      [tenantId, created.id]
    );
    return created;
  });
}

export async function updateTheme(tenantId: number, theme: Theme): Promise<void> {
  await query(`UPDATE tenants SET theme = $1 WHERE id = $2`, [JSON.stringify(theme), tenantId]);
}

export function getTheme(tenant: TenantRow): Theme {
  return JSON.parse(tenant.theme) as Theme;
}

export async function listEnquiries(tenantId: number, status?: string): Promise<EnquiryRow[]> {
  if (status && ["new", "contacted", "closed"].includes(status)) {
    const res = await query<EnquiryRow>(
      `SELECT * FROM enquiries WHERE tenant_id = $1 AND status = $2 ORDER BY created_at DESC`,
      [tenantId, status]
    );
    return res.rows;
  }
  const res = await query<EnquiryRow>(`SELECT * FROM enquiries WHERE tenant_id = $1 ORDER BY created_at DESC`, [
    tenantId,
  ]);
  return res.rows;
}

export async function getEnquiryCounts(
  tenantId: number
): Promise<{ total: number; new: number; contacted: number; closed: number }> {
  const res = await query<{ status: string; n: string | number }>(
    `SELECT status, COUNT(*) AS n FROM enquiries WHERE tenant_id = $1 GROUP BY status`,
    [tenantId]
  );
  const out = { total: 0, new: 0, contacted: 0, closed: 0 };
  for (const r of res.rows) {
    const n = Number(r.n);
    out.total += n;
    if (r.status === "new") out.new = n;
    if (r.status === "contacted") out.contacted = n;
    if (r.status === "closed") out.closed = n;
  }
  return out;
}

export async function createEnquiry(input: {
  tenantId: number;
  formName: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string | null;
  data: Record<string, string>;
  pageSlug: string | null;
}): Promise<number> {
  const row = await queryOne<{ id: number }>(
    `INSERT INTO enquiries (tenant_id, form_name, name, email, phone, message, data, page_slug, status, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'new', $9)
     RETURNING id`,
    [
      input.tenantId,
      input.formName,
      input.name,
      input.email,
      input.phone,
      input.message,
      JSON.stringify(input.data),
      input.pageSlug,
      new Date().toISOString(),
    ]
  );
  return Number(row!.id);
}

export async function updateEnquiryStatus(tenantId: number, id: number, status: string): Promise<void> {
  if (!["new", "contacted", "closed"].includes(status)) return;
  await query(`UPDATE enquiries SET status = $1 WHERE id = $2 AND tenant_id = $3`, [status, id, tenantId]);
}

export async function deleteEnquiry(tenantId: number, id: number): Promise<void> {
  await query(`DELETE FROM enquiries WHERE id = $1 AND tenant_id = $2`, [id, tenantId]);
}

export async function listNotifications(tenantId: number, limit = 20) {
  const res = await query<{
    id: number;
    tenant_id: number;
    title: string;
    body: string | null;
    read: number;
    created_at: string;
  }>(`SELECT * FROM notifications WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT $2`, [tenantId, limit]);
  return res.rows;
}

export async function countUnreadNotifications(tenantId: number): Promise<number> {
  const row = await queryOne<{ n: string | number }>(
    `SELECT COUNT(*) AS n FROM notifications WHERE tenant_id = $1 AND read = 0`,
    [tenantId]
  );
  return Number(row?.n ?? 0);
}

export async function markNotificationsRead(tenantId: number): Promise<void> {
  await query(`UPDATE notifications SET read = 1 WHERE tenant_id = $1`, [tenantId]);
}

export async function getAdminStats() {
  const one = async (sql: string) => Number((await queryOne<{ n: string | number }>(sql))?.n ?? 0);
  const [tenants, activeTenants, users, pages, publications, enquiries, records] = await Promise.all([
    one(`SELECT COUNT(*) AS n FROM tenants`),
    one(`SELECT COUNT(*) AS n FROM tenants WHERE status = 'active'`),
    one(`SELECT COUNT(*) AS n FROM users`),
    one(`SELECT COUNT(*) AS n FROM pages`),
    one(`SELECT COUNT(*) AS n FROM publications`),
    one(`SELECT COUNT(*) AS n FROM enquiries`),
    one(`SELECT COUNT(*) AS n FROM module_records`),
  ]);
  return { tenants, activeTenants, users, pages, publications, enquiries, records };
}

export function snapshotSummary(snapshot: SiteSnapshot): { pages: number; sections: number } {
  return {
    pages: snapshot.pages.length,
    sections: snapshot.pages.reduce((sum, p) => sum + p.sections.filter((s) => !s.hidden).length, 0),
  };
}
