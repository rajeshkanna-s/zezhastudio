import { getDb } from "./db";
import { slugify } from "./utils";
import type { ModuleFieldRow, ModuleRow } from "./types";

export interface ModuleRecordRow {
  id: number;
  tenant_id: number;
  module_id: number;
  data: string;
  created_at: string;
  updated_at: string;
}

export interface FieldInput {
  key?: string;
  label: string;
  type: ModuleFieldRow["type"];
  required?: boolean;
  options?: string | null;
}

export function listModules(tenantId: number): Array<ModuleRow & { record_count: number; field_count: number }> {
  return getDb()
    .prepare(
      `SELECT m.*,
        (SELECT COUNT(*) FROM module_records r WHERE r.module_id = m.id) AS record_count,
        (SELECT COUNT(*) FROM module_fields f WHERE f.module_id = m.id) AS field_count
       FROM modules m WHERE m.tenant_id = ? ORDER BY m.id ASC`
    )
    .all(tenantId) as Array<ModuleRow & { record_count: number; field_count: number }>;
}

export function getModuleRow(tenantId: number, moduleId: number): ModuleRow | null {
  return (
    (getDb().prepare(`SELECT * FROM modules WHERE tenant_id = ? AND id = ?`).get(tenantId, moduleId) as ModuleRow | undefined) ??
    null
  );
}

export function getModuleFields(moduleId: number): ModuleFieldRow[] {
  return getDb().prepare(`SELECT * FROM module_fields WHERE module_id = ? ORDER BY sort ASC, id ASC`).all(moduleId) as ModuleFieldRow[];
}

export function getModuleDetail(tenantId: number, moduleId: number): {
  module: ModuleRow;
  fields: ModuleFieldRow[];
  records: ModuleRecordRow[];
} | null {
  const module = getModuleRow(tenantId, moduleId);
  if (!module) return null;
  const fields = getModuleFields(moduleId);
  const records = getDb()
    .prepare(`SELECT * FROM module_records WHERE tenant_id = ? AND module_id = ? ORDER BY created_at DESC, id DESC`)
    .all(tenantId, moduleId) as ModuleRecordRow[];
  return { module, fields, records };
}

export function listRecords(
  tenantId: number,
  moduleId: number,
  opts: { search?: string; limit?: number } = {}
): ModuleRecordRow[] {
  const db = getDb();
  const limit = Math.max(1, Math.min(opts.limit ?? 200, 500));
  const search = (opts.search ?? "").trim().toLowerCase();
  if (search) {
    return db
      .prepare(
        `SELECT * FROM module_records WHERE tenant_id = ? AND module_id = ? AND lower(data) LIKE ? ORDER BY created_at DESC, id DESC LIMIT ?`
      )
      .all(tenantId, moduleId, `%${search}%`, limit) as ModuleRecordRow[];
  }
  return db
    .prepare(`SELECT * FROM module_records WHERE tenant_id = ? AND module_id = ? ORDER BY created_at DESC, id DESC LIMIT ?`)
    .all(tenantId, moduleId, limit) as ModuleRecordRow[];
}

export function firstModuleWithData(tenantId: number): { module: ModuleRow; fields: ModuleFieldRow[]; records: ModuleRecordRow[] } | null {
  const db = getDb();
  const mod = db
    .prepare(
      `SELECT m.* FROM modules m WHERE m.tenant_id = ?
       ORDER BY (SELECT COUNT(*) FROM module_records r WHERE r.module_id = m.id) DESC, m.id ASC LIMIT 1`
    )
    .get(tenantId) as ModuleRow | undefined;
  if (!mod) return null;
  return {
    module: mod,
    fields: getModuleFields(mod.id),
    records: listRecords(tenantId, mod.id, { limit: 24 }),
  };
}

function normalizeFields(input: FieldInput[]): Array<{ key: string; label: string; type: ModuleFieldRow["type"]; required: number; options: string | null }> {
  const seen = new Set<string>();
  const out: Array<{ key: string; label: string; type: ModuleFieldRow["type"]; required: number; options: string | null }> = [];
  for (const f of input) {
    const label = (f.label || "").trim();
    if (!label) continue;
    let key = (f.key || slugify(label) || "field").replace(/-/g, "_");
    if (!/^[a-z][a-z0-9_]*$/.test(key)) key = `field_${out.length + 1}`;
    let candidate = key;
    let n = 2;
    while (seen.has(candidate)) candidate = `${key}_${n++}`;
    seen.add(candidate);
    out.push({
      key: candidate,
      label,
      type: f.type,
      required: f.required ? 1 : 0,
      options: f.options ? f.options.trim() : null,
    });
  }
  return out;
}

export function createModule(
  tenantId: number,
  input: { name: string; singular?: string; description?: string; fields: FieldInput[] }
): number {
  const db = getDb();
  const fields = normalizeFields(input.fields);
  if (!input.name.trim()) throw new Error("Module name is required");
  if (fields.length === 0) throw new Error("Add at least one field");
  const work = db.transaction(() => {
    const info = db
      .prepare(`INSERT INTO modules (tenant_id, name, singular, description, created_at) VALUES (?, ?, ?, ?, ?)`)
      .run(tenantId, input.name.trim(), (input.singular || "").trim() || null, (input.description || "").trim() || null, new Date().toISOString());
    const moduleId = Number(info.lastInsertRowid);
    const ins = db.prepare(
      `INSERT INTO module_fields (module_id, key, label, type, required, options, sort) VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    fields.forEach((f, i) => ins.run(moduleId, f.key, f.label, f.type, f.required, f.options, i));
    return moduleId;
  });
  return work();
}

export function updateModule(
  tenantId: number,
  moduleId: number,
  input: { name: string; singular?: string; description?: string; fields: FieldInput[] }
): void {
  const db = getDb();
  const module = getModuleRow(tenantId, moduleId);
  if (!module) throw new Error("Module not found");
  const fields = normalizeFields(input.fields);
  if (!input.name.trim()) throw new Error("Module name is required");
  if (fields.length === 0) throw new Error("Add at least one field");
  const work = db.transaction(() => {
    db.prepare(`UPDATE modules SET name = ?, singular = ?, description = ? WHERE id = ? AND tenant_id = ?`).run(
      input.name.trim(),
      (input.singular || "").trim() || null,
      (input.description || "").trim() || null,
      moduleId,
      tenantId
    );
    db.prepare(`DELETE FROM module_fields WHERE module_id = ?`).run(moduleId);
    const ins = db.prepare(
      `INSERT INTO module_fields (module_id, key, label, type, required, options, sort) VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    fields.forEach((f, i) => ins.run(moduleId, f.key, f.label, f.type, f.required, f.options, i));
  });
  work();
}

export function deleteModule(tenantId: number, moduleId: number): void {
  getDb().prepare(`DELETE FROM modules WHERE id = ? AND tenant_id = ?`).run(moduleId, tenantId);
}

// Fields that exist on the module at this moment, used to keep record data tidy.
function cleanRecordData(moduleId: number, data: Record<string, unknown>): Record<string, string> {
  const fields = getModuleFields(moduleId);
  const out: Record<string, string> = {};
  for (const f of fields) {
    const raw = data[f.key];
    if (f.type === "checkbox") {
      out[f.key] = raw === true || raw === "true" || raw === "on" || raw === "1" ? "Yes" : "No";
    } else {
      out[f.key] = raw == null ? "" : String(raw).trim();
    }
  }
  return out;
}

export function createRecord(tenantId: number, moduleId: number, data: Record<string, unknown>): number {
  const module = getModuleRow(tenantId, moduleId);
  if (!module) throw new Error("Module not found");
  const fields = getModuleFields(moduleId);
  for (const f of fields) {
    if (f.required && !String(data[f.key] ?? "").trim() && !(f.type === "checkbox")) {
      throw new Error(`${f.label} is required`);
    }
  }
  const now = new Date().toISOString();
  const info = getDb()
    .prepare(`INSERT INTO module_records (tenant_id, module_id, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`)
    .run(tenantId, moduleId, JSON.stringify(cleanRecordData(moduleId, data)), now, now);
  return Number(info.lastInsertRowid);
}

export function updateRecord(tenantId: number, recordId: number, data: Record<string, unknown>): void {
  const db = getDb();
  const rec = db.prepare(`SELECT * FROM module_records WHERE id = ? AND tenant_id = ?`).get(recordId, tenantId) as ModuleRecordRow | undefined;
  if (!rec) throw new Error("Record not found");
  const fields = getModuleFields(rec.module_id);
  for (const f of fields) {
    if (f.required && f.type !== "checkbox" && !String(data[f.key] ?? "").trim()) {
      throw new Error(`${f.label} is required`);
    }
  }
  db.prepare(`UPDATE module_records SET data = ?, updated_at = ? WHERE id = ? AND tenant_id = ?`).run(
    JSON.stringify(cleanRecordData(rec.module_id, data)),
    new Date().toISOString(),
    recordId,
    tenantId
  );
}

export function deleteRecord(tenantId: number, recordId: number): void {
  getDb().prepare(`DELETE FROM module_records WHERE id = ? AND tenant_id = ?`).run(recordId, tenantId);
}

export function recordTitle(fields: ModuleFieldRow[], data: Record<string, string>): string {
  const first = fields[0];
  const value = first ? data[first.key] : "";
  return value || fields.map((f) => data[f.key]).find(Boolean) || "Untitled";
}

export function recordPrice(fields: ModuleFieldRow[], data: Record<string, string>): string {
  const f = fields.find((x) => /price|fee|cost|amount/i.test(x.key) || /price|fee|cost|amount/i.test(x.label));
  return f ? data[f.key] || "" : "";
}
