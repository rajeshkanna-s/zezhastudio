import type Database from "better-sqlite3";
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

export function provisionTenant(db: Database.Database, opts: ProvisionOptions): { tenantId: number; homePageId: number } {
  const tpl = getTemplate(opts.templateId);
  if (!tpl) throw new Error("Template not found");

  const theme: Theme = { ...tpl.theme };
  const now = opts.createdAt ?? new Date().toISOString();

  const info = db
    .prepare(
      `INSERT INTO tenants (owner_id, name, slug, category, template_id, tagline, phone, email, address, theme, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`
    )
    .run(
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
      now
    );
  const tenantId = Number(info.lastInsertRowid);

  const insertPage = db.prepare(
    `INSERT INTO pages (tenant_id, title, slug, is_home, sort, sections, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  let homePageId = 0;
  tpl.pages.forEach((p, i) => {
    const res = insertPage.run(tenantId, p.title, p.slug, p.isHome ? 1 : 0, i, JSON.stringify(p.sections), now);
    if (p.isHome) homePageId = Number(res.lastInsertRowid);
  });

  const starter = STARTER_MODULES[opts.category];
  if (starter) {
    const modInfo = db
      .prepare(`INSERT INTO modules (tenant_id, name, singular, description, created_at) VALUES (?, ?, ?, ?, ?)`)
      .run(tenantId, starter.name, starter.singular, starter.description, now);
    const moduleId = Number(modInfo.lastInsertRowid);
    const insertField = db.prepare(
      `INSERT INTO module_fields (module_id, key, label, type, required, options, sort) VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    starter.fields.forEach((f, i) => {
      insertField.run(moduleId, f.key, f.label, f.type, f.required ? 1 : 0, null, i);
    });
    const insertRecord = db.prepare(
      `INSERT INTO module_records (tenant_id, module_id, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`
    );
    starter.records.forEach((rec) => {
      insertRecord.run(tenantId, moduleId, JSON.stringify(rec), now, now);
    });
  }

  return { tenantId, homePageId };
}

export function getDraftSnapshot(db: Database.Database, tenantId: number): SiteSnapshot | null {
  const tenant = db.prepare(`SELECT * FROM tenants WHERE id = ?`).get(tenantId) as TenantRow | undefined;
  if (!tenant) return null;
  const pages = db
    .prepare(`SELECT * FROM pages WHERE tenant_id = ? ORDER BY is_home DESC, sort ASC, id ASC`)
    .all(tenantId) as PageRow[];
  let theme: Theme;
  try {
    theme = JSON.parse(tenant.theme);
  } catch {
    return null;
  }
  return {
    theme,
    pages: pages.map((p) => ({
      title: p.title,
      slug: p.slug,
      isHome: !!p.is_home,
      sort: p.sort,
      sections: JSON.parse(p.sections || "[]") as Section[],
    })),
  };
}

export function createPublication(db: Database.Database, tenantId: number, note = ""): PublicationRow {
  const snapshot = getDraftSnapshot(db, tenantId);
  if (!snapshot) throw new Error("Tenant not found");
  if (!snapshot.pages.some((p) => p.isHome)) throw new Error("Add a home page before publishing");
  if (snapshot.pages.every((p) => p.sections.filter((s) => !s.hidden).length === 0)) {
    throw new Error("Add at least one visible section before publishing");
  }

  const row = db.prepare(`SELECT MAX(version) AS v FROM publications WHERE tenant_id = ?`).get(tenantId) as { v: number | null };
  const version = (row.v ?? 0) + 1;
  const now = new Date().toISOString();
  const info = db
    .prepare(`INSERT INTO publications (tenant_id, version, note, snapshot, created_at) VALUES (?, ?, ?, ?, ?)`)
    .run(tenantId, version, note || null, JSON.stringify(snapshot), now);
  const publicationId = Number(info.lastInsertRowid);
  db.prepare(
    `INSERT INTO tenant_live (tenant_id, publication_id) VALUES (?, ?)
     ON CONFLICT(tenant_id) DO UPDATE SET publication_id = excluded.publication_id`
  ).run(tenantId, publicationId);
  return db.prepare(`SELECT * FROM publications WHERE id = ?`).get(publicationId) as PublicationRow;
}

export function getLive(db: Database.Database, tenantId: number): { publication: PublicationRow; snapshot: SiteSnapshot } | null {
  const pub = db
    .prepare(
      `SELECT p.* FROM tenant_live tl JOIN publications p ON p.id = tl.publication_id WHERE tl.tenant_id = ?`
    )
    .get(tenantId) as PublicationRow | undefined;
  if (!pub) return null;
  try {
    return { publication: pub, snapshot: JSON.parse(pub.snapshot) as SiteSnapshot };
  } catch {
    return null;
  }
}

export function getLiveBySlug(db: Database.Database, slug: string): { tenant: TenantRow; publication: PublicationRow; snapshot: SiteSnapshot } | null {
  const tenant = db.prepare(`SELECT * FROM tenants WHERE slug = ?`).get(slug) as TenantRow | undefined;
  if (!tenant) return null;
  const live = getLive(db, tenant.id);
  if (!live) return null;
  return { tenant, publication: live.publication, snapshot: live.snapshot };
}

export function restorePublicationToDraft(db: Database.Database, tenantId: number, publicationId: number): boolean {
  const pub = db.prepare(`SELECT * FROM publications WHERE id = ? AND tenant_id = ?`).get(publicationId, tenantId) as PublicationRow | undefined;
  if (!pub) return false;
  const snap = JSON.parse(pub.snapshot) as SiteSnapshot;
  const now = new Date().toISOString();
  db.prepare(`UPDATE tenants SET theme = ? WHERE id = ?`).run(JSON.stringify(snap.theme), tenantId);
  db.prepare(`DELETE FROM pages WHERE tenant_id = ?`).run(tenantId);
  const insertPage = db.prepare(
    `INSERT INTO pages (tenant_id, title, slug, is_home, sort, sections, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  snap.pages.forEach((p, i) => {
    insertPage.run(tenantId, p.title, p.slug, p.isHome ? 1 : 0, p.sort ?? i, JSON.stringify(p.sections), now);
  });
  return true;
}
