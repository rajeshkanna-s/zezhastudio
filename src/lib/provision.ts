import type { SqlExecutor } from "./db";
import { getTemplate, STARTER_MODULES } from "./templates";
import type { PageRow, PublicationRow, Section, SiteSnapshot, TenantRow, Theme } from "./types";

export interface ProvisionOptions {
  ownerId: number;
  name: string;
  slug: string;
  category: string;
  templateId: string;
  tagline?: string;
  phone?: string;
  email?: string;
  address?: string;
  createdAt?: string;
}

export async function provisionTenant(
  db: SqlExecutor,
  opts: ProvisionOptions
): Promise<{ tenantId: number; homePageId: number }> {
  const tpl = getTemplate(opts.templateId);
  if (!tpl) throw new Error("Template not found");

  const theme: Theme = { ...tpl.theme };
  const now = opts.createdAt ?? new Date().toISOString();

  const info = await db.query<{ id: number }>(
    `INSERT INTO tenants (owner_id, name, slug, category, template_id, tagline, phone, email, address, theme, status, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'active', $11)
     RETURNING id`,
    [
      opts.ownerId,
      opts.name,
      opts.slug,
      opts.category,
      opts.templateId,
      opts.tagline ?? tpl.tagline,
      opts.phone ?? "",
      opts.email ?? "",
      opts.address ?? "",
      JSON.stringify(theme),
      now,
    ]
  );
  const tenantId = Number(info.rows[0]!.id);

  let homePageId = 0;
  for (let i = 0; i < tpl.pages.length; i += 1) {
    const p = tpl.pages[i]!;
    const res = await db.query<{ id: number }>(
      `INSERT INTO pages (tenant_id, title, slug, is_home, sort, sections, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [tenantId, p.title, p.slug, p.isHome ? 1 : 0, i, JSON.stringify(p.sections), now]
    );
    if (p.isHome) homePageId = Number(res.rows[0]!.id);
  }

  const starter = STARTER_MODULES[opts.category];
  if (starter) {
    const modInfo = await db.query<{ id: number }>(
      `INSERT INTO modules (tenant_id, name, singular, description, created_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [tenantId, starter.name, starter.singular, starter.description, now]
    );
    const moduleId = Number(modInfo.rows[0]!.id);
    for (let i = 0; i < starter.fields.length; i += 1) {
      const f = starter.fields[i]!;
      await db.query(
        `INSERT INTO module_fields (module_id, key, label, type, required, options, sort)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [moduleId, f.key, f.label, f.type, f.required ? 1 : 0, null, i]
      );
    }
    for (const rec of starter.records) {
      await db.query(
        `INSERT INTO module_records (tenant_id, module_id, data, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5)`,
        [tenantId, moduleId, JSON.stringify(rec), now, now]
      );
    }
  }

  return { tenantId, homePageId };
}

export async function getDraftSnapshot(db: SqlExecutor, tenantId: number): Promise<SiteSnapshot | null> {
  const tenantRes = await db.query<TenantRow>(`SELECT * FROM tenants WHERE id = $1`, [tenantId]);
  const tenant = tenantRes.rows[0];
  if (!tenant) return null;
  const pagesRes = await db.query<PageRow>(
    `SELECT * FROM pages WHERE tenant_id = $1 ORDER BY is_home DESC, sort ASC, id ASC`,
    [tenantId]
  );
  let theme: Theme;
  try {
    theme = JSON.parse(tenant.theme);
  } catch {
    return null;
  }
  return {
    theme,
    pages: pagesRes.rows.map((p) => ({
      title: p.title,
      slug: p.slug,
      isHome: !!p.is_home,
      sort: p.sort,
      sections: JSON.parse(p.sections || "[]") as Section[],
    })),
  };
}

export async function createPublication(db: SqlExecutor, tenantId: number, note = ""): Promise<PublicationRow> {
  const snapshot = await getDraftSnapshot(db, tenantId);
  if (!snapshot) throw new Error("Tenant not found");
  if (!snapshot.pages.some((p) => p.isHome)) throw new Error("Add a home page before publishing");
  if (snapshot.pages.every((p) => p.sections.filter((s) => !s.hidden).length === 0)) {
    throw new Error("Add at least one visible section before publishing");
  }

  const verRes = await db.query<{ v: number | null }>(`SELECT MAX(version) AS v FROM publications WHERE tenant_id = $1`, [
    tenantId,
  ]);
  const version = Number(verRes.rows[0]?.v ?? 0) + 1;
  const now = new Date().toISOString();
  const info = await db.query<PublicationRow>(
    `INSERT INTO publications (tenant_id, version, note, snapshot, created_at)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [tenantId, version, note || null, JSON.stringify(snapshot), now]
  );
  const pub = info.rows[0]!;
  await db.query(
    `INSERT INTO tenant_live (tenant_id, publication_id) VALUES ($1, $2)
     ON CONFLICT (tenant_id) DO UPDATE SET publication_id = EXCLUDED.publication_id`,
    [tenantId, pub.id]
  );
  return pub;
}

export async function getLive(
  db: SqlExecutor,
  tenantId: number
): Promise<{ publication: PublicationRow; snapshot: SiteSnapshot } | null> {
  const res = await db.query<PublicationRow>(
    `SELECT p.* FROM tenant_live tl JOIN publications p ON p.id = tl.publication_id WHERE tl.tenant_id = $1`,
    [tenantId]
  );
  const pub = res.rows[0];
  if (!pub) return null;
  try {
    return { publication: pub, snapshot: JSON.parse(pub.snapshot) as SiteSnapshot };
  } catch {
    return null;
  }
}

export async function getLiveBySlug(
  db: SqlExecutor,
  slug: string
): Promise<{ tenant: TenantRow; publication: PublicationRow; snapshot: SiteSnapshot } | null> {
  const tenantRes = await db.query<TenantRow>(`SELECT * FROM tenants WHERE slug = $1`, [slug]);
  const tenant = tenantRes.rows[0];
  if (!tenant) return null;
  const live = await getLive(db, tenant.id);
  if (!live) return null;
  return { tenant, publication: live.publication, snapshot: live.snapshot };
}

export async function restorePublicationToDraft(
  db: SqlExecutor,
  tenantId: number,
  publicationId: number
): Promise<boolean> {
  const pubRes = await db.query<PublicationRow>(`SELECT * FROM publications WHERE id = $1 AND tenant_id = $2`, [
    publicationId,
    tenantId,
  ]);
  const pub = pubRes.rows[0];
  if (!pub) return false;
  const snap = JSON.parse(pub.snapshot) as SiteSnapshot;
  const now = new Date().toISOString();
  await db.query(`UPDATE tenants SET theme = $1 WHERE id = $2`, [JSON.stringify(snap.theme), tenantId]);
  await db.query(`DELETE FROM pages WHERE tenant_id = $1`, [tenantId]);
  for (let i = 0; i < snap.pages.length; i += 1) {
    const p = snap.pages[i]!;
    await db.query(
      `INSERT INTO pages (tenant_id, title, slug, is_home, sort, sections, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [tenantId, p.title, p.slug, p.isHome ? 1 : 0, p.sort ?? i, JSON.stringify(p.sections), now]
    );
  }
  return true;
}
